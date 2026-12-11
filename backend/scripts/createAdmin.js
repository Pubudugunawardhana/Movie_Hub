/**
 * Creates (or promotes) an admin account.
 * Usage: npm run create-admin
 * Optional env: ADMIN_EMAIL, ADMIN_PASSWORD
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const email = process.env.ADMIN_EMAIL || 'admin@moviehub.com';
const password = process.env.ADMIN_PASSWORD || 'admin123';

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const existing = await User.findOne({ email });

    if (existing) {
      existing.isAdmin = true;
      existing.isActive = true;
      await existing.save();
      console.log(`${email} already exists - ensured it has admin rights.`);
    } else {
      await User.create({
        name: 'Admin',
        email,
        password: await bcrypt.hash(password, 10),
        isAdmin: true,
        subscribed: true,
        plan: 'premium',
      });
      console.log(`Admin created: ${email} / ${password}`);
    }
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
