const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 1 },
  originalPrice: { type: Number, default: 0 },
  category: {
    type: String,
    required: true,
    enum: ['Textbooks & Notes', 'Electronics & Gadgets', 'Lab & Engineering Kits', 'Hostel & Study Essentials', 'Bags & Accessories']
  },
  image: { type: String, required: true },
  stock: { type: Number, required: true, default: 15, min: 0 },
  badge: { type: String, default: 'Student Deal' },
  rating: { type: Number, default: 4.6 },
  reviews: [reviewSchema],
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  sellerName: { type: String, default: 'StudentMart Official' },
  condition: { type: String, enum: ['New', 'Used - Like New', 'Used - Good'], default: 'New' },
  isApproved: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
