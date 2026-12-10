const express = require('express');
const Cart = require('../models/Cart');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

const getCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  cart.items = cart.items.filter(i => i.product);
  await cart.save();
  const totalItems = cart.items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = cart.items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  return { _id: cart._id, items: cart.items, totalItems, subtotal };
};

router.get('/', protect, async (req, res) => res.json(await getCart(req.user._id)));

router.post('/add', protect, async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  let cart = await Cart.findOne({ user: req.user._id }) || new Cart({ user: req.user._id, items: [] });
  const idx = cart.items.findIndex(i => i.product.toString() === productId);
  if (idx > -1) cart.items[idx].quantity += Number(quantity);
  else cart.items.push({ product: productId, quantity: Number(quantity) });
  await cart.save();
  res.json(await getCart(req.user._id));
});

router.put('/update', protect, async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  const idx = cart.items.findIndex(i => i.product.toString() === productId);
  if (idx > -1) {
    if (Number(quantity) <= 0) cart.items.splice(idx, 1);
    else cart.items[idx].quantity = Number(quantity);
    await cart.save();
  }
  res.json(await getCart(req.user._id));
});

router.delete('/remove/:productId', protect, async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
  await cart.save();
  res.json(await getCart(req.user._id));
});

module.exports = router;
