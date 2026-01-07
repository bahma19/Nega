/**
 * Auth routes:
 * - POST /register
 * - POST /login
 * - POST /logout
 * - POST /refresh
 *
 * Routes are intentionally small; logic lives in controller for testability.
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { attachUserFromToken } = require('../middleware/auth.middleware');

// Public
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected-ish: logout should attempt to clear tokens; allow attaching user when token present
router.post('/logout', attachUserFromToken, authController.logout);

// Refresh uses refresh token cookie
router.post('/refresh', authController.refresh);

module.exports = router;