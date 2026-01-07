/**
 * Auth controller:
 * - register: validate input, create user
 * - login: validate, verify password, set httpOnly cookies for access + refresh
 * - logout: clear cookies and revoke refresh token
 * - refresh: validate refresh cookie, issue new access token
 *
 * All responses are JSON. Errors are forwarded to error middleware.
 */

const Joi = require('joi');
const User = require('../models/User');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  // access token will be set with short expiry
};

const REGISTER_SCHEMA = Joi.object({
  email: Joi.string().email().required(),
  username: Joi.string().min(2).max(32).required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid('customer', 'admin', 'shop_owner').optional(),
});

const LOGIN_SCHEMA = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

exports.register = async (req, res, next) => {
  try {
    const { error, value } = REGISTER_SCHEMA.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const { email, username, password, role } = value;

    // Prevent revealing whether email exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'Invalid input' });
    }

    const user = new User({ email, username, password, role });
    await user.save();

    // Do not return sensitive fields
    return res.status(201).json({
      message: 'User registered',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { error, value } = LOGIN_SCHEMA.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const { email, password } = value;

    const user = await User.findOne({ email });
    // Generic message to avoid leaking existence
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const passwordMatch = await user.comparePassword(password);
    if (!passwordMatch) return res.status(401).json({ error: 'Invalid credentials' });

    // Create tokens
    const payload = { sub: user.id, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken({ sub: user.id });

    // Persist hashed refresh token for revocation support
    await user.setRefreshTokenHash(refreshToken);

    // Set cookies: access (short-lived) and refresh (longer)
    res.cookie('token', accessToken, {
      ...COOKIE_OPTIONS,
      maxAge: 15 * 60 * 1000, // 15 minutes
    });
    res.cookie('refreshToken', refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.json({
      message: 'Logged in',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    // Clear cookies and remove refresh token from DB
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken && req.user) {
      // if user is attached, revoke stored refresh token
      try {
        const user = await User.findById(req.user.sub);
        if (user) {
          await user.setRefreshTokenHash(null);
        }
      } catch (e) {
        // ignore internal errors during revocation
      }
    }

    res.clearCookie('token');
    res.clearCookie('refreshToken');
    return res.json({ message: 'Logged out' });
  } catch (err) {
    return next(err);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) return res.status(401).json({ error: 'Unauthorized' });

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (e) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const user = await User.findById(decoded.sub);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const valid = await user.verifyRefreshToken(refreshToken);
    if (!valid) return res.status(401).json({ error: 'Unauthorized' });

    // Issue new access token (and optionally rotate refresh token)
    const newAccess = signAccessToken({ sub: user.id, role: user.role });

    // Optionally rotate refresh token for improved security
    const newRefresh = signRefreshToken({ sub: user.id });
    await user.setRefreshTokenHash(newRefresh);

    res.cookie('token', newAccess, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
    });
    res.cookie('refreshToken', newRefresh, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({ message: 'Token refreshed' });
  } catch (err) {
    return next(err);
  }
};
