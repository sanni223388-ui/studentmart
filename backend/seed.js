require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Coupon = require('./models/Coupon');

const products = [
  { name: 'Full-Stack React & Node.js Lab Manual + Handwritten Notes', description: 'Complete semester exam revision guide covering React Hooks, Express REST APIs, MongoDB CRUD, JWT Authentication, and viva questions.', price: 249, originalPrice: 399, category: 'Textbooks & Notes', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80', stock: 40, badge: 'Bestseller', rating: 4.9 },
  { name: 'Casio FX-991CW Scientific Calculator (Engineering Edition)', description: 'High-resolution natural textbook display scientific calculator approved for engineering examinations.', price: 1295, originalPrice: 1595, category: 'Electronics & Gadgets', image: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=800&q=80', stock: 25, badge: 'Exam Essential', rating: 4.8 },
  { name: 'Arduino Uno R3 + IoT Sensor Starter Kit (37 Modules)', description: 'Complete microcontroller kit with breadboard, ultrasonic sensor, jumper wires, LEDs, relays, and USB cable.', price: 1450, originalPrice: 1999, category: 'Lab & Engineering Kits', image: 'https://images.unsplash.com/photo-1553406830-ef2513450d76?auto=format&fit=crop&w=800&q=80', stock: 4, badge: 'Low Stock', rating: 4.7 },
  { name: '65% Mechanical Coding Keyboard (Red Switches)', description: 'Compact tactile mechanical keyboard with anti-ghosting, white LED backlight, and detachable USB-C cable.', price: 2199, originalPrice: 2999, category: 'Electronics & Gadgets', image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80', stock: 15, badge: 'Coder Favorite', rating: 4.9 },
  { name: 'Rechargeable LED Study Desk Lamp with Pen Holder', description: 'Eye-care 3-color temperature touch desk lamp with flexible gooseneck and USB charging port.', price: 499, originalPrice: 799, category: 'Hostel & Study Essentials', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80', stock: 30, badge: 'Hostel Must-Have', rating: 4.6 },
  { name: 'Anti-Theft 15.6" Laptop Backpack with USB Port', description: 'Water-resistant commuter backpack with padded laptop compartment and ergonomic back support.', price: 899, originalPrice: 1499, category: 'Bags & Accessories', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80', stock: 22, badge: '25% Off', rating: 4.7 },
  { name: 'Data Structures & Algorithms in Java Handbook', description: 'Placement-focused DSA workbook featuring 250+ LeetCode patterns, recursion trees, and dynamic programming.', price: 349, originalPrice: 499, category: 'Textbooks & Notes', image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80', stock: 3, badge: 'Placement Prep', rating: 4.9 },
  { name: 'Engineering Drawing & Geometry Drafter Kit', description: 'Heavy-duty mini drafter, compass set, French curves, and waterproof A2 sheet container tube.', price: 599, originalPrice: 850, category: 'Lab & Engineering Kits', image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80', stock: 28, badge: 'Lab Approved', rating: 4.5 }
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const salt = await bcrypt.genSalt(10);
  await User.findOneAndUpdate({ email: 'admin@studentmart.in' }, { name: 'StudentMart Admin', email: 'admin@studentmart.in', password: await bcrypt.hash('Admin@123', salt), phone: '9876543210', usn: 'ADMIN001', role: 'admin', address: { street: 'ASKB Campus, Hebbal', city: 'Bengaluru', state: 'Karnataka', pincode: '560024' } }, { upsert: true });
  await User.findOneAndUpdate({ email: 'student@studentmart.in' }, { name: 'Sanni Kumar', email: 'student@studentmart.in', password: await bcrypt.hash('Student@123', salt), phone: '9123456789', usn: '1AT24CS085', role: 'student', address: { street: '1st Main, Hebbal', city: 'Bengaluru', state: 'Karnataka', pincode: '560024' } }, { upsert: true });

  await Product.deleteMany({});
  await Product.insertMany(products);

  await Coupon.deleteMany({});
  await Coupon.insertMany([
    { code: 'STUDENT10', discountType: 'percent', discountValue: 10, minOrder: 200 },
    { code: 'ATRIA50', discountType: 'flat', discountValue: 50, minOrder: 250 },
    { code: 'LAB20', discountType: 'percent', discountValue: 20, minOrder: 500 }
  ]);

  console.log('Seeded Admin, Student, 8 Products & 3 Promo Coupons (STUDENT10, ATRIA50, LAB20)!');
  process.exit(0);
})();
