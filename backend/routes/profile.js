const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => cb(null, `avatar-${req.user._id}-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage });

router.get('/', protect, async (req, res) => res.json(await User.findById(req.user._id).select('-password')));

router.put('/', protect, async (req, res) => {
  try {
    const { name, phone, college, usn, address } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (college !== undefined) user.college = college.trim();
    if (usn !== undefined) user.usn = usn.trim();
    if (address) user.address = { ...user.address, ...address };
    await user.save();
    res.json({ message: 'Profile updated', user: await User.findById(user._id).select('-password') });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) return res.status(400).json({ message: 'Min 6 characters' });
  const user = await User.findById(req.user._id);
  if (!(await bcrypt.compare(currentPassword, user.password))) return res.status(400).json({ message: 'Wrong current password' });
  user.password = await bcrypt.hash(newPassword, await bcrypt.genSalt(10));
  await user.save();
  res.json({ message: 'Password updated' });
});

router.post('/avatar', protect, upload.single('avatar'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file selected' });
  const profilePicture = `/uploads/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user._id, { profilePicture }, { new: true }).select('-password');
  res.json({ message: 'Uploaded', profilePicture, user });
});

module.exports = router;
