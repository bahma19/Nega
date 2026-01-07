/**
 * Auth middleware:
 * - attachUserFromToken: if access token present in cookie, verify and attach user info to req.user
 * - requireAuth: require valid access token (used for protected routes)
 * - requireRole: role-based guard
 */

const { verifyAccessToken } = require('../utils/jwt');

exports.attachUserFromToken = (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) return next();
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    return next();
  } catch (err) {
    // If token invalid, don't attach; downstream can decide
    return next();
  }
};

exports.requireAuth = (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
};

// role can be single string or array of roles
exports.requireRole = (role) => (req, res, next) => {
  const user = req.user;
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const allowed = Array.isArray(role) ? role : [role];
  if (!allowed.includes(user.role)) return res.status(403).json({ error: 'Forbidden' });
  return next();
};