/**
 * Product model
 * Fields: name, description, price, category, images, stock, shopId, timestamps
 * - shopId references the User who created the product (shop_owner)
 * - Basic indexes for category and text search on name/description for pagination/filtering
 */

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
    index: true,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 5000,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  category: {
    type: String,
    index: true,
    trim: true,
  },
  images: {
    type: [String],
    default: [],
  },
  stock: {
    type: Number,
    default: 0,
    min: 0,
  },
  shopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true,
  },
}, { timestamps: true });

// Optional text index for basic search
productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);