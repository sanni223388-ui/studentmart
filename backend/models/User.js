const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  phone: { type: String, default: '' },
  college: { type: String, default: 'Atria Institute of Technology, Bengaluru' },
  usn: { type: String, default: '' },
  address: {
    street: { type: String, default: '' },
    city: { type: String, default: 'Bengaluru' },
    state: { type: String, default: 'Karnataka' },
    pincode: { type: String, default: '' }
  },
  profilePicture: { type: String, default: '' },
  role: { type: String, enum: ['student', 'admin'], default: 'student' }
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);
