/**
 * Cart controller
 * - getCart: return current user's cart (create empty if missing)
 * - addItem: add or update item quantity (checks product existence and stock)
 * - removeItem: remove a product from cart
 * - clearCart: remove all items
 *
 * Uses Joi for input validation and requireAuth middleware for authentication.
 */

const Joi = require('joi');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const ADD_SCHEMA = Joi.object({
  productId: Joi.string().required(),
  qty: Joi.number().integer().min(1).required(),
});

const REMOVE_SCHEMA = Joi.object({
  productId: Joi.string().required(),
});

exports.getCart = async (req, res, next) => {
  try {
    const userId = req.user.sub;
    let cart = await Cart.findOne({ userId }).lean();
    if (!cart) {
      // Create an empty cart document
      cart = await Cart.create({ userId, items: [] });
      cart = cart.toObject();
    }
    return res.json({ cart });
  } catch (err) {
    return next(err);
  }
};

exports.addItem = async (req, res, next) => {
  try {
    const { error, value } = ADD_SCHEMA.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const { productId, qty } = value;
    if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ error: 'Invalid productId' });

    const product = await Product.findById(productId).lean();
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (product.stock < qty) return res.status(400).json({ error: 'Insufficient stock' });

    const userId = req.user.sub;

    // Upsert cart and item
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      const newCart = new Cart({
        userId,
        items: [{
          productId,
          qty,
          priceSnapshot: product.price,
          nameSnapshot: product.name,
          imageSnapshot: product.images?.[0] || '',
        }],
      });
      await newCart.save();
      return res.status(201).json({ cart: newCart });
    }

    // Find existing item
    const idx = cart.items.findIndex((it) => it.productId.toString() === productId);
    if (idx === -1) {
      cart.items.push({
        productId,
        qty,
        priceSnapshot: product.price,
        nameSnapshot: product.name,
        imageSnapshot: product.images?.[0] || '',
      });
    } else {
      // update quantity (set to new qty)
      cart.items[idx].qty = qty;
      // refresh price snapshot in case of price changes
      cart.items[idx].priceSnapshot = product.price;
    }

    await cart.save();
    return res.json({ cart });
  } catch (err) {
    return next(err);
  }
};

exports.removeItem = async (req, res, next) => {
  try {
    const { error, value } = REMOVE_SCHEMA.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const { productId } = value;
    if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ error: 'Invalid productId' });

    const userId = req.user.sub;
    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });

    cart.items = cart.items.filter((it) => it.productId.toString() !== productId);
    await cart.save();
    return res.json({ cart });
  } catch (err) {
    return next(err);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    const userId = req.user.sub;
    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(200).json({ cart: { userId, items: [], totalPrice: 0 } });

    cart.items = [];
    await cart.save();
    return res.json({ cart });
  } catch (err) {
    return next(err);
  }
};