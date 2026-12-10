const express = require('express');
const multer = require('multer');
const path = require('path');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => cb(null, `product-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage });

// GET approved products for storefront
router.get('/', async (req, res) => {
  const { search, category, sort, includePending } = req.query;
  const query = includePending === 'true' ? {} : { isApproved: true };
  if (search) query.name = { $regex: search.trim(), $options: 'i' };
  if (category && category !== 'All') query.category = category;
  let sortOpt = { createdAt: -1 };
  if (sort === 'price_asc') sortOpt = { price: 1 };
  if (sort === 'price_desc') sortOpt = { price: -1 };
  res.json(await Product.find(query).sort(sortOpt));
});

// GET my peer-to-peer student listings
router.get('/my-listings', protect, async (req, res) => {
  res.json(await Product.find({ seller: req.user._id }).sort({ createdAt: -1 }));
});

router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id);
  p ? res.json(p) : res.status(404).json({ message: 'Not found' });
});

// Student P2P Listing Submission (pending admin approval)
router.post('/student-listing', protect, upload.single('imageFile'), async (req, res) => {
  try {
    const { name, description, price, category, image, condition, stock } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : (image || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80');
    const product = await Product.create({
      name,
      description,
      price: Number(price),
      originalPrice: Math.round(Number(price) * 1.4),
      category,
      image: imageUrl,
      stock: Number(stock) || 1,
      badge: condition || 'Used - Like New',
      condition: condition || 'Used - Like New',
      seller: req.user._id,
      sellerName: `${req.user.name} (${req.user.usn || 'Student'})`,
      isApproved: false
    });
    res.status(201).json({ message: 'Listing submitted for Admin approval!', product });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// Verified Product Review & Rating
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) return res.status(400).json({ message: 'Rating and review comment are required' });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const existing = product.reviews.find(r => r.user.toString() === req.user._id.toString());
    if (existing) {
      existing.rating = Number(rating);
      existing.comment = comment.trim();
      existing.createdAt = new Date();
    } else {
      product.reviews.push({ user: req.user._id, userName: req.user.name, rating: Number(rating), comment: comment.trim() });
    }
    const avg = product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length;
    product.rating = Number(avg.toFixed(1));
    await product.save();
    res.json({ message: 'Review submitted!', product });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Admin Add Product
router.post('/', protect, adminOnly, upload.single('imageFile'), async (req, res) => {
  try {
    const { name, description, price, originalPrice, category, image, stock, badge } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : image;
    const product = await Product.create({
      name,
      description,
      price: Number(price),
      originalPrice: Number(originalPrice) || Math.round(Number(price) * 1.25),
      category,
      image: imageUrl,
      stock: Number(stock) || 20,
      badge: badge || 'Campus Pick',
      isApproved: true
    });
    res.status(201).json({ product });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// Admin Update Product / Restock / Approve P2P Listing
router.put('/:id', protect, adminOnly, upload.single('imageFile'), async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Not found' });
  Object.assign(p, req.body);
  if (req.body.price !== undefined) p.price = Number(req.body.price);
  if (req.body.stock !== undefined) p.stock = Number(req.body.stock);
  if (req.body.isApproved !== undefined) p.isApproved = req.body.isApproved === true || req.body.isApproved === 'true';
  if (req.file) p.image = `/uploads/${req.file.filename}`;
  await p.save();
  res.json({ product: p });
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
