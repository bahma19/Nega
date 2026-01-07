/**
 * seedAdmin.js
 * Create an initial admin user if one does not exist.
 *
 * Usage:
 *   NODE_ENV=development node src/scripts/seedAdmin.js
 *
 * Reads ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_USERNAME from env (or uses defaults).
 * IMPORTANT: Do not commit secrets; use secure secrets management in CI/CD.
 */

const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const mongoose = require('mongoose');
const User = require('../models/User');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeMeStrong!123';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';

(async () => {
  try {
    await connectDB();

    // Check existing admin by email
    let admin = await User.findOne({ email: ADMIN_EMAIL });
    if (admin) {
      // eslint-disable-next-line no-console
      console.log(`Admin user already exists: ${ADMIN_EMAIL}`);
      process.exit(0);
    }

    admin = new User({
      email: ADMIN_EMAIL,
      username: ADMIN_USERNAME,
      password: ADMIN_PASSWORD,
      role: 'admin',
    });

    await admin.save();
    // eslint-disable-next-line no-console
    console.log('Admin user created:', { email: ADMIN_EMAIL, username: ADMIN_USERNAME });
    // advise to rotate password if using default
    if (process.env.ADMIN_PASSWORD === undefined) {
      // eslint-disable-next-line no-console
      console.warn('ADMIN_PASSWORD was not provided via env; a default password was used. Rotate immediately.');
    }
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Seeding admin failed:', err);
    try { await mongoose.disconnect(); } catch (e) { /* ignore */ }
    process.exit(1);
  }
})();