const auditService = require('../services/auditService');
const { ROLES } = require('../utils/constants');

/**
 * Audit Controller
 * Handles HTTP requests for audit log management
 */
class AuditController {
    /**
     * Get audit logs
     * GET /api/audit
     */
    async getAuditLogs(req, res, next) {
        try {
            const { userId, action, startDate, endDate, page, limit } = req.query;

            const filters = {};
            if (userId) filters.userId = userId;
            if (action) filters.action = action;
            if (startDate) filters.startDate = startDate;
            if (endDate) filters.endDate = endDate;

            // Department Admin can only see their department's audit logs
            if (req.user.role === ROLES.DEPARTMENT_ADMIN) {
                // This would require additional filtering logic
                // For now, Department Admins can see all logs (can be restricted later)
            }

            const result = await auditService.getAuditLogs(
                filters,
                parseInt(page) || 1,
                parseInt(limit) || 20
            );

            res.json({
                success: true,
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get recent activity
     * GET /api/audit/recent
     */
    async getRecentActivity(req, res, next) {
        try {
            const { count } = req.query;

            let departmentId = null;
            if (req.user.role === ROLES.DEPARTMENT_ADMIN) {
                departmentId = req.user.departmentId;
            }

            const activities = await auditService.getRecentActivity(
                parseInt(count) || 10,
                departmentId
            );

            res.json({
                success: true,
                activities,
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuditController();
