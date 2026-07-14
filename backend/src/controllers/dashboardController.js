const dashboardService = require('../services/dashboardService');
const { ROLES } = require('../utils/constants');

/**
 * Dashboard Controller
 * Handles HTTP requests for dashboard statistics
 */
class DashboardController {
    /**
     * Get dashboard statistics based on user role
     * GET /api/dashboard/stats
     */
    async getStats(req, res, next) {
        try {
            let stats;

            switch (req.user.role) {
                case ROLES.SUPER_ADMIN:
                    stats = await dashboardService.getSuperAdminStats();
                    break;

                case ROLES.DEPARTMENT_ADMIN:
                    if (!req.user.departmentId) {
                        return res.status(400).json({
                            success: false,
                            message: 'Department Admin must be assigned to a department',
                        });
                    }
                    stats = await dashboardService.getDepartmentAdminStats(req.user.departmentId);
                    break;

                case ROLES.EMPLOYEE:
                    stats = await dashboardService.getEmployeeStats(req.user.empId);
                    break;

                default:
                    return res.status(403).json({
                        success: false,
                        message: 'Invalid user role',
                    });
            }

            res.json({
                success: true,
                data: stats,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get Super Admin dashboard statistics
     * GET /api/dashboard/super-admin/stats
     */
    async getSuperAdminStats(req, res, next) {
        try {
            const stats = await dashboardService.getSuperAdminStats();

            res.json({
                success: true,
                data: stats,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get Department Admin dashboard statistics
     * GET /api/dashboard/dept-admin/stats
     */
    async getDepartmentAdminStats(req, res, next) {
        try {
            if (!req.user.departmentId) {
                return res.status(400).json({
                    success: false,
                    message: 'Department Admin must be assigned to a department',
                });
            }

            const stats = await dashboardService.getDepartmentAdminStats(req.user.departmentId);

            res.json({
                success: true,
                data: stats,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get Employee dashboard statistics
     * GET /api/dashboard/employee/stats
     */
    async getEmployeeStats(req, res, next) {
        try {
            const stats = await dashboardService.getEmployeeStats(req.user.empId);

            res.json({
                success: true,
                data: stats,
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new DashboardController();
