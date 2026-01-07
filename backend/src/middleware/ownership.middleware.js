/**
 * ownership.middleware.js
 * Centralized ownership checks for resources.
 * - ensureProductOwnerOrAdmin: allows admin or the product's shop owner to proceed.
 *
 * Middleware reduces duplication and provides consistent 403/404 handling.
 */

const mongoose = require('mongoose');
const Product = require('../models/Product');

exports.ensureProductOwnerOrAdmin = async (req, res, next) => {
  try {
    const requester = req.user;
    if (!requester) return res.status(401).json({ error: 'Unauthorized' });

    // Admins bypass ownership check
    if (requester.role === 'admin') return next();

    const id = req.params.id;
    if (!id || !mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid product id' });

    const product = await Product.findById(id).select('shopId').lean();
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // If product has no shopId or doesn't match requester, forbid
    if (!product.shopId || product.shopId.toString() !== requester.sub) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // attach resource for downstream use if desired
    req.resource = product;
    return next();
  } catch (err) {
    return next(err);
  }
};