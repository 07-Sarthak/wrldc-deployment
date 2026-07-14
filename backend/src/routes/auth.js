const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const { authRateLimiter } = require('../middleware/rateLimiter');
const { body } = require('express-validator');
const { validate, validators } = require('../utils/validators');

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post(
    '/login',
    authRateLimiter, // Rate limit login attempts
    [
        validators.identifier(),
        body('password').notEmpty().withMessage('Password is required'),
        validate,
    ],
    authController.login
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @route   GET /api/auth/session
 * @desc    Get current session
 * @access  Public (checks session internally)
 */
router.get('/session', authController.getSession);

module.exports = router;
