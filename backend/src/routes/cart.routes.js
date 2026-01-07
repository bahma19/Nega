/**
 * Cart routes
 * - GET /        -> get cart
 * - POST /add    -> add/update item { productId, qty }
 * - POST /remove -> remove item { productId }
 * - POST /clear  -> clear cart
 *
 * All routes require authentication.
 */

const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.get('/', requireAuth, cartController.getCart);
router.post('/add', requireAuth, cartController.addItem);
router.post('/remove', requireAuth, cartController.removeItem);
router.post('/clear', requireAuth, cartController.clearCart);

module.exports = router;