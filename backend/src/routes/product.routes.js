/**
 * Product routes
 * - GET /         -> listProducts (public)
 * - GET /:id      -> getProduct (public)
 * - POST /        -> createProduct (admin/shop_owner)
 * - PUT /:id      -> updateProduct (admin/shop_owner or owner)
 * - DELETE /:id   -> deleteProduct (admin/shop_owner or owner)
 *
 * Uses auth.middleware to protect create/update/delete.
 */

const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');
const { ensureProductOwnerOrAdmin } = require('../middleware/ownership.middleware');

// Public routes
router.get('/', productController.listProducts);
router.get('/:id', productController.getProduct);

// Protected routes
router.post('/', requireAuth, requireRole(['admin', 'shop_owner']), productController.createProduct);

// For update/delete: requireAuth + ownership middleware (admin bypasses in middleware)
router.put('/:id', requireAuth, ensureProductOwnerOrAdmin, productController.updateProduct);
router.delete('/:id', requireAuth, ensureProductOwnerOrAdmin, productController.deleteProduct);

module.exports = router;