require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/test';

async function run() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const email = 'dev_admin@example.com';
  const password = 'password123';
  let user = await User.findOne({ email });
  if (!user) {
    const hashed = await bcrypt.hash(password, 12);
    user = new User({ name: 'Dev Admin', email, password: hashed, role: 'admin' });
    await user.save();
    console.log('Created admin user:', user._id.toString());
  } else {
    let changed = false;
    if (user.role !== 'admin') { user.role = 'admin'; changed = true; }
    // ensure password is set to known value
    const pwMatch = await bcrypt.compare(password, user.password);
    if (!pwMatch) { user.password = await bcrypt.hash(password, 12); changed = true; }
    if (changed) await user.save();
    console.log('Using existing admin user:', user._id.toString());
  }

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'your_jwt_secret_key_here_make_it_very_long_and_secure_123456789', { expiresIn: '24h' });
  console.log('Admin JWT (use as Authorization: Bearer <token>):');
  console.log(token);
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
