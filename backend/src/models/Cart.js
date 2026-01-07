/**
 * Cart model
 * - userId: reference to User
 * - items: array of { productId, qty, priceSnapshot, nameSnapshot, imageSnapshot }
 * - totalPrice: denormalized snapshot for quick reads (kept in sync on updates)
 *
 * Cart is user-scoped and updated by APIs. No payment handling here.
 */

const mongoose = require('mongoose');

const CartItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  qty: { type: Number, required: true, min: 1 },
  priceSnapshot: { type: Number, required: true, min: 0 },
  nameSnapshot: { type: String, required: true },
  imageSnapshot: { type: String },
}, { _id: false });

const CartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: { type: [CartItemSchema], default: [] },
  totalPrice: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

// Recalculate total before save
CartSchema.pre('save', function (next) {
  this.totalPrice = this.items.reduce((acc, it) => acc + (it.priceSnapshot * it.qty), 0);
  next();
});

module.exports = mongoose.model('Cart', CartSchema);