import { Router } from 'express';
import { createOrder, getUserOrders } from '../controllers/order.controller';

const router = Router();

// Route to create a new order
router.post('/', createOrder);

// Route to get orders for a specific user
router.get('/:userId', getUserOrders);

export default router;