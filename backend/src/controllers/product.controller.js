/**
 * Product controller
 * - listProducts: pagination, optional category filter, optional text search
 * - getProduct: single product by id
 * - createProduct: admin/shop_owner only
 * - updateProduct: admin or shop owner owning the product
 * - deleteProduct: admin or shop owner owning the product
 *
 * Uses Joi for input validation and centralized error handling via next(err).
 *
 * Note: cache is async (Redis or in-memory) — controller awaits cache calls.
 */

const Joi = require('joi');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const cache = require('../utils/cache');

// Validation schemas (unchanged)
const LIST_SCHEMA = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(12),
  category: Joi.string().optional(),
  q: Joi.string().optional(),
  sort: Joi.string().valid('price_asc', 'price_desc', 'newest').optional(),
});

const CREATE_SCHEMA = Joi.object({
  name: Joi.string().max(200).required(),
  description: Joi.string().max(5000).allow('', null),
  price: Joi.number().min(0).required(),
  category: Joi.string().max(100).allow('', null),
  images: Joi.array().items(Joi.string().uri()).default([]),
  stock: Joi.number().integer().min(0).default(0),
  shopId: Joi.string().optional(),
});

const UPDATE_SCHEMA = Joi.object({
  name: Joi.string().max(200).optional(),
  description: Joi.string().max(5000).allow('', null).optional(),
  price: Joi.number().min(0).optional(),
  category: Joi.string().max(100).optional(),
  images: Joi.array().items(Joi.string().uri()).optional(),
  stock: Joi.number().integer().min(0).optional(),
}).min(1);

// Helper to build cache key for list queries (explicit prefix "products")
const listCacheKey = (q) => `products:${JSON.stringify(q)}`;

exports.listProducts = async (req, res, next) => {
  try {
    const { error, value } = LIST_SCHEMA.validate(req.query);
    if (error) return res.status(400).json({ error: error.message });

    const { page, limit, category, q, sort } = value;
    const skip = (page - 1) * limit;

    // Try cache first (async)
    const cacheKey = listCacheKey(value);
    let cached = null;
    try {
      cached = await cache.get(cacheKey);
    } catch (e) {
      cached = null;
    }
    if (cached) {
      return res.json(cached);
    }

    const filter = {};
    if (category) filter.category = category;
    if (q) filter.$text = { $search: q };

    // Sorting
    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    if (sort === 'price_desc') sortObj = { price: -1 };

    const [total, results] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    const response = {
      meta: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
      results,
    };

    // Cache list responses for short TTL (configurable)
    try {
      await cache.set(cacheKey, response, 30_000); // 30s TTL
    } catch (e) {
      // ignore cache set errors
    }

    return res.json(response);
  } catch (err) {
    return next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid product id' });

    const product = await Product.findById(id).lean();
    if (!product) return res.status(404).json({ error: 'Product not found' });

    return res.json({ product });
  } catch (err) {
    return next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { error, value } = CREATE_SCHEMA.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const requester = req.user;
    if (!requester) return res.status(401).json({ error: 'Unauthorized' });

    if (requester.role === 'shop_owner') {
      value.shopId = requester.sub;
    }

    if (value.shopId && !mongoose.isValidObjectId(value.shopId)) {
      return res.status(400).json({ error: 'Invalid shopId' });
    }

    const product = new Product(value);
    await product.save();

    // Invalidate product list caches
    try {
      await cache.clear();
    } catch (e) {
      // ignore cache clear errors
    }

    return res.status(201).json({ message: 'Product created', product });
  } catch (err) {
    return next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid product id' });

    const { error, value } = UPDATE_SCHEMA.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const requester = req.user;
    if (!requester) return res.status(401).json({ error: 'Unauthorized' });

    if (requester.role === 'shop_owner') {
      if (!product.shopId || product.shopId.toString() !== requester.sub) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    const allowed = ['name', 'description', 'price', 'category', 'images', 'stock'];
    allowed.forEach((k) => {
      if (Object.prototype.hasOwnProperty.call(value, k)) {
        product[k] = value[k];
      }
    });

    await product.save();

    // Invalidate cache
    try {
      await cache.clear();
    } catch (e) {
      // ignore
    }

    return res.json({ message: 'Product updated', product });
  } catch (err) {
    return next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid product id' });

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const requester = req.user;
    if (!requester) return res.status(401).json({ error: 'Unauthorized' });

    if (requester.role === 'shop_owner') {
      if (!product.shopId || product.shopId.toString() !== requester.sub) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    } // admin can delete any

    await product.remove();

    // Invalidate cache
    try {
      await cache.clear();
    } catch (e) {
      // ignore
    }

    // Return 204 No Content for DELETE success
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};