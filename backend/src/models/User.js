/**
 * User model
 * - email, username, password (hashed)
 * - role: one of customer/admin/shop_owner
 * - googleId (optional)
 * - refreshTokenHash: hashed refresh token stored for refresh flow
 *
 * Passwords are hashed with bcrypt (12 salt rounds).
 * Includes comparePassword method for login.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 12;

const roles = ['customer', 'admin', 'shop_owner'];

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  username: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 32,
  },
  password: {
    type: String,
    required: function () {
      // allow null if using google OAuth
      return !this.googleId;
    },
  },
  role: {
    type: String,
    enum: roles,
    default: 'customer',
  },
  googleId: {
    type: String,
  },
  // store a hashed version of refresh token to allow revocation
  refreshTokenHash: {
    type: String,
  },
}, { timestamps: true });

// Hash password before saving if modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (err) {
    return next(err);
  }
});

// Compare raw password with hashed
userSchema.methods.comparePassword = async function (candidate) {
  if (!this.password) {
    return false;
  }
  return bcrypt.compare(candidate, this.password);
};

// Save hashed refresh token
userSchema.methods.setRefreshTokenHash = async function (token) {
  if (!token) {
    this.refreshTokenHash = undefined;
    return this.save();
  }
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  this.refreshTokenHash = await bcrypt.hash(token, salt);
  return this.save();
};

// Verify refresh token against stored hash
userSchema.methods.verifyRefreshToken = async function (token) {
  if (!this.refreshTokenHash || !token) return false;
  return bcrypt.compare(token, this.refreshTokenHash);
};

module.exports = mongoose.model('User', userSchema);