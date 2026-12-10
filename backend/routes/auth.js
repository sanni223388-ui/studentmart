const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();
const genToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, college, usn } = req.body;
    if (!name || name.trim().length < 2) return res.status(400).json({ message: 'Name must be at least 2 characters' });
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Valid email required' });
    if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (await User.findOne({ email: email.toLowerCase().trim() })) return res.status(409).json({ message: 'Email already registered' });
    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password: hashedPassword, phone: phone || '', college: college || 'Atria Institute of Technology, Bengaluru', usn: usn || '' });
    const u = user.toObject(); delete u.password;
    res.status(201).json({ message: 'Registered', token: genToken(user._id), user: u });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, adminOnlyLogin } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Invalid email or password' });
    if (adminOnlyLogin && user.role !== 'admin') return res.status(403).json({ message: 'Admin privileges required' });
    const u = user.toObject(); delete u.password;
    res.json({ message: 'Logged in', token: genToken(user._id), user: u });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/logout', protect, (req, res) => res.json({ message: 'Logged out' }));
module.exports = router;
