/**
 * Order controller
 * - checkout: create order from cart, decrement product stock atomically, clear cart
 * - listOrders: list orders for authenticated user (admins can pass userId query)
 * - getOrder: get single order if owner or admin
 *
 * Uses Mongoose transactions when available. Payment capture is out of scope;
 * assume payment succeeded and mark order as 'paid' if paymentInfo provided.
 */

const Joi = require('joi');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Order = require('../models/Order');

const CHECKOUT_SCHEMA = Joi.object({
  shippingAddress: Joi.object().required(),
  paymentInfo: Joi.object().optional(),
});

const LIST_SCHEMA = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(12),
});

exports.checkout = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { error, value } = CHECKOUT_SCHEMA.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const userId = req.user.sub;

    let cart = await Cart.findOne({ userId }).lean();
    if (!cart || !cart.items.length) return res.status(400).json({ error: 'Cart is empty' });

    // Start transaction to decrement stock and create order atomically
    let orderDoc = null;
    await session.withTransaction(async () => {
      // Re-fetch products with session for consistent reads
      const productIds = cart.items.map((it) => it.productId);
      const products = await Product.find({ _id: { $in: productIds } }).session(session);

      // Verify stock
      const prodMap = new Map(products.map((p) => [p._id.toString(), p]));
      for (const it of cart.items) {
        const prod = prodMap.get(it.productId.toString());
        if (!prod) throw Object.assign(new Error('Product not found during checkout'), { status: 400 });
        if (prod.stock < it.qty) throw Object.assign(new Error(`Insufficient stock for ${prod.name}`), { status: 400 });
      }

      // Decrement stock
      for (const it of cart.items) {
        const prod = prodMap.get(it.productId.toString());
        prod.stock -= it.qty;
        await prod.save({ session });
      }

      // Create order document
      const total = cart.items.reduce((acc, it) => acc + (it.priceSnapshot * it.qty), 0);
      const order = new Order({
        userId,
        items: cart.items,
        total,
        status: value.paymentInfo ? 'paid' : 'pending',
        shippingAddress: value.shippingAddress,
        paymentInfo: value.paymentInfo ? { method: value.paymentInfo.method || 'unknown' } : undefined,
      });

      orderDoc = await order.save({ session });

      // Clear cart
      await Cart.findOneAndUpdate({ userId }, { items: [] }, { session });
    });

    await session.endSession();

    return res.status(201).json({ message: 'Order created', order: orderDoc });
  } catch (err) {
    await session.endSession();
    return next(err);
  }
};

exports.listOrders = async (req, res, next) => {
  try {
    const { error, value } = LIST_SCHEMA.validate(req.query);
    if (error) return res.status(400).json({ error: error.message });

    const { page, limit } = value;
    const skip = (page - 1) * limit;

    const requester = req.user;
    if (!requester) return res.status(401).json({ error: 'Unauthorized' });

    const filter = {};
    // admins can list all; others only their orders
    if (requester.role !== 'admin') {
      filter.userId = requester.sub;
    } else if (req.query.userId && mongoose.isValidObjectId(req.query.userId)) {
      filter.userId = req.query.userId;
    }

    const [total, results] = await Promise.all([
      Order.countDocuments(filter),
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ]);

    return res.json({
      meta: { total, page, limit, pages: Math.ceil(total / limit) || 1 },
      results,
    });
  } catch (err) {
    return next(err);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid order id' });

    const order = await Order.findById(id).lean();
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const requester = req.user;
    if (!requester) return res.status(401).json({ error: 'Unauthorized' });

    if (requester.role !== 'admin' && order.userId.toString() !== requester.sub) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    return res.json({ order });
  } catch (err) {
    return next(err);
  }
};