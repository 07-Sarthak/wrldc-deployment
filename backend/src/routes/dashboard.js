const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authenticate = require('../middleware/auth');
const { authorizeSuperAdmin, authorizeAdmin, authorizeAll } = require('../middleware/authorize');

/**
 * @route   GET /api/dashboard/stats
 * @desc    Get dashboard statistics (role-based)
 * @access  Private (All roles)
 */
router.get('/stats', authenticate, authorizeAll, dashboardController.getStats);

/**
 * @route   GET /api/dashboard/super-admin/stats
 * @desc    Get Super Admin dashboard statistics
 * @access  Private (Super Admin only)
 */
router.get(
    '/super-admin/stats',
    authenticate,
    authorizeSuperAdmin,
    dashboardController.getSuperAdminStats
);

/**
 * @route   GET /api/dashboard/dept-admin/stats
 * @desc    Get Department Admin dashboard statistics
 * @access  Private (Department Admin only)
 */
router.get(
    '/dept-admin/stats',
    authenticate,
    authorizeAdmin,
    dashboardController.getDepartmentAdminStats
);

/**
 * @route   GET /api/dashboard/employee/stats
 * @desc    Get Employee dashboard statistics
 * @access  Private (Employee only)
 */
router.get(
    '/employee/stats',
    authenticate,
    authorizeAll,
    dashboardController.getEmployeeStats
);

module.exports = router;
