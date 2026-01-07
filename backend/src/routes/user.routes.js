/**
 * User admin routes
 * - GET /api/users      -> list users (admin)
 * - DELETE /api/users/:id -> delete user (admin)
 */

const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

router.get('/', requireAuth, requireRole('admin'), userController.listUsers);
router.delete('/:id', requireAuth, requireRole('admin'), userController.deleteUser);

module.exports = router;