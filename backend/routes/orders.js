const express = require('express');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// Validate Promo Coupon Code
router.post('/validate-coupon', protect, async (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = await Coupon.findOne({ code: (code || '').toUpperCase().trim(), isActive: true });
  if (!coupon) return res.status(404).json({ message: 'Invalid or expired promo code' });
  if (subtotal < coupon.minOrder) return res.status(400).json({ message: `Minimum order ₹${coupon.minOrder} required for ${coupon.code}` });
  const discountAmount = coupon.discountType === 'percent'
    ? Math.round((subtotal * coupon.discountValue) / 100)
    : Math.min(coupon.discountValue, subtotal);
  res.json({ code: coupon.code, discountAmount, description: coupon.discountType === 'percent' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF` });
});

// Place Order with Coupon Support
router.post('/', protect, async (req, res) => {
  const { customerDetails, deliveryAddress, paymentMethod, couponCode } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || !cart.items.length) return res.status(400).json({ message: 'Cart is empty' });

  const items = cart.items.filter(i => i.product).map(i => ({
    product: i.product._id,
    name: i.product.name,
    price: i.product.price,
    quantity: i.quantity,
    image: i.product.image
  }));
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  let discountAmount = 0;
  let appliedCode = '';
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase().trim(), isActive: true });
    if (coupon && subtotal >= coupon.minOrder) {
      appliedCode = coupon.code;
      discountAmount = coupon.discountType === 'percent'
        ? Math.round((subtotal * coupon.discountValue) / 100)
        : Math.min(coupon.discountValue, subtotal);
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const deliveryFee = discountedSubtotal >= 499 ? 0 : 40;
  const totalAmount = discountedSubtotal + deliveryFee;

  const order = await Order.create({
    user: req.user._id,
    customerDetails,
    deliveryAddress,
    items,
    subtotal,
    discountAmount,
    couponCode: appliedCode,
    deliveryFee,
    totalAmount,
    paymentMethod,
    trackingHistory: [{ status: 'Placed', note: 'Order placed at StudentMart' }]
  });

  for (const it of items) {
    await Product.findByIdAndUpdate(it.product, { $inc: { stock: -it.quantity } });
  }
  cart.items = [];
  await cart.save();
  res.status(201).json({ order });
});

// Student Order History
router.get('/my-orders', protect, async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

// Student Cancel Order + Restore Product Stock
router.put('/:id/cancel', protect, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (!['Placed', 'Confirmed'].includes(order.status)) {
    return res.status(400).json({ message: 'Order can only be cancelled before shipping' });
  }
  order.status = 'Cancelled';
  order.trackingHistory.push({ status: 'Cancelled', note: 'Cancelled by student; stock restored' });
  await order.save();

  for (const it of order.items) {
    if (it.product) await Product.findByIdAndUpdate(it.product, { $inc: { stock: it.quantity } });
  }
  res.json({ message: 'Order cancelled and stock restored', order });
});


// Track order by Order Number (public or authenticated lookup)
router.get("/track/:orderNumber", async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber.trim().toUpperCase() });
    if (!order) return res.status(404).json({ message: "Order ID not found. Please check your Order Number (e.g. SM-1001)." });
    res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      customerName: order.customerDetails?.fullName,
      city: order.deliveryAddress?.city,
      pincode: order.deliveryAddress?.pincode,
      items: (order.items || []).map(i => ({ name: i.name, quantity: i.quantity, price: i.price, image: i.image }))
    });
  } catch (err) {
    res.status(500).json({ message: "Error tracking order" });
  }
});

module.exports = router;
