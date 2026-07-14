const prisma = require('../config/database');
const logger = require('../utils/logger');

/**
 * Audit Service
 * Handles all audit logging for the application
 * All actions must be logged for compliance
 */
class AuditService {
    /**
     * Create audit log entry
     * @param {Object} data - Audit log data
     * @param {string} data.userId - User who performed the action (null for failed login)
     * @param {string} data.action - Action type from ACTION_TYPES
     * @param {string} data.targetId - ID of affected resource (ticket, user, etc.)
     * @param {string} data.description - Human-readable description
     * @param {Object} req - Express request object for IP and user agent
     */
    async createAuditLog({ userId, action, targetId, description }, req) {
        try {
            await prisma.auditLog.create({
                data: {
                    userId,
                    action,
                    targetId: targetId ? String(targetId) : null,
                    description,
                    ipAddress: req.ip || req.connection.remoteAddress,
                    userAgent: req.get('user-agent'),
                },
            });

            logger.info('Audit log created', { userId, action, targetId });
        } catch (error) {
            // Audit logging should never break the application
            // Log error but don't throw
            logger.error('Failed to create audit log:', error);
        }
    }

    /**
     * Get audit logs with pagination and filters
     * @param {Object} filters - Filter criteria
     * @param {number} page - Page number
     * @param {number} limit - Items per page
     */
    async getAuditLogs(filters = {}, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        const where = {};

        if (filters.userId) {
            where.userId = filters.userId;
        }

        if (filters.action) {
            where.action = filters.action;
        }

        if (filters.startDate || filters.endDate) {
            where.timestamp = {};
            if (filters.startDate) {
                where.timestamp.gte = new Date(filters.startDate);
            }
            if (filters.endDate) {
                where.timestamp.lte = new Date(filters.endDate);
            }
        }

        const [logs, total] = await Promise.all([
            prisma.auditLog.findMany({
                where,
                include: {
                    user: {
                        select: {
                            empId: true,
                            name: true,
                            email: true,
                            role: true,
                        },
                    },
                },
                orderBy: { timestamp: 'desc' },
                skip,
                take: limit,
            }),
            prisma.auditLog.count({ where }),
        ]);

        return {
            logs,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get recent activity for dashboard
     * @param {number} count - Number of recent activities to fetch
     * @param {string} departmentId - Optional department filter
     */
    async getRecentActivity(count = 10, departmentId = null) {
        const where = {};

        if (departmentId) {
            where.user = {
                departmentId,
            };
        }

        const activities = await prisma.auditLog.findMany({
            where,
            include: {
                user: {
                    select: {
                        empId: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
            },
            orderBy: { timestamp: 'desc' },
            take: count,
        });

        return activities;
    }
}

module.exports = new AuditService();
