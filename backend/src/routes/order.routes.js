/**
 * Order routes
 * - POST /checkout -> create order from cart
 * - GET /         -> list orders (user or admin)
 * - GET /:id      -> get order details
 *
 * All routes require authentication.
 */

const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.post('/checkout', requireAuth, orderController.checkout);
router.get('/', requireAuth, orderController.listOrders);
router.get('/:id', requireAuth, orderController.getOrder);

module.exports = router;