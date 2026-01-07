/**
 * Order model
 * - userId: who placed the order
 * - items: snapshot of cart items at time of order
 * - total: total price paid (denormalized)
 * - status: order lifecycle
 * - shippingAddress & paymentInfo are optional and flexible objects
 *
 * Keep simple for now; extend with payment/provider integrations later.
 */

const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  qty: { type: Number, required: true, min: 1 },
  priceSnapshot: { type: Number, required: true, min: 0 },
  nameSnapshot: { type: String, required: true },
  imageSnapshot: { type: String },
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: { type: [OrderItemSchema], required: true },
  total: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'pending',
    index: true,
  },
  shippingAddress: { type: Object }, // keep flexible; validate upstream if needed
  paymentInfo: { type: Object }, // store minimal, avoid sensitive data
  placedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);