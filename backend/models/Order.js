const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customerDetails: { fullName: String, email: String, phone: String },
  deliveryAddress: { street: String, city: String, state: String, pincode: String },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    price: Number,
    quantity: Number,
    image: String
  }],
  subtotal: Number,
  discountAmount: { type: Number, default: 0 },
  couponCode: { type: String, default: '' },
  deliveryFee: { type: Number, default: 0 },
  totalAmount: Number,
  paymentMethod: { type: String, default: 'Cash on Delivery' },
  status: {
    type: String,
    enum: ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Placed'
  },
  trackingHistory: [{ status: String, note: String, timestamp: { type: Date, default: Date.now } }]
}, { timestamps: true });

orderSchema.pre('save', function (next) {
  if (!this.orderNumber) this.orderNumber = `SM-${Math.floor(100000 + Math.random() * 900000)}`;
  next();
});

module.exports = mongoose.model('Order', orderSchema);
