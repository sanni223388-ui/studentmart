const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const router = express.Router();
router.use(protect, adminOnly);

router.get('/stats', async (req, res) => {
  const [totalUsers, totalProducts, orders, lowStockCount, pendingApprovals] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments({ isApproved: true }),
    Order.find(),
    Product.countDocuments({ stock: { $lte: 5 }, isApproved: true }),
    Product.countDocuments({ isApproved: false })
  ]);
  const totalRevenue = orders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);
  res.json({ totalUsers, totalProducts, totalOrders: orders.length, totalRevenue, lowStockCount, pendingApprovals });
});

router.get('/users', async (req, res) => res.json(await User.find().select('-password').sort({ createdAt: -1 })));
router.put('/users/:id/role', async (req, res) => res.json(await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password')));
router.delete('/users/:id', async (req, res) => { await User.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); });

router.get('/orders', async (req, res) => res.json(await Order.find().sort({ createdAt: -1 })));
router.put('/orders/:id/status', async (req, res) => {
  const order = await Order.findById(req.params.id);
  order.status = req.body.status;
  order.trackingHistory.push({ status: req.body.status, note: `Updated to ${req.body.status}` });
  await order.save();
  res.json({ order });
});

// Admin Coupon Management
router.get('/coupons', async (req, res) => res.json(await Coupon.find().sort({ createdAt: -1 })));
router.post('/coupons', async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json(coupon);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete('/coupons/:id', async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
