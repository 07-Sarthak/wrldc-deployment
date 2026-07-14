const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const authenticate = require('../middleware/auth');
const { authorizeSuperAdmin } = require('../middleware/authorize');

/**
 * @route   GET /api/audit
 * @desc    Get audit logs with filters
 * @access  Private (Super Admin only)
 */
router.get('/', authenticate, authorizeSuperAdmin, auditController.getAuditLogs);

/**
 * @route   GET /api/audit/recent
 * @desc    Get recent activity
 * @access  Private (Super Admin only)
 */
router.get('/recent', authenticate, authorizeSuperAdmin, auditController.getRecentActivity);

module.exports = router;
