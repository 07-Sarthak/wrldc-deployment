const prisma = require('../config/database');
const logger = require('../utils/logger');

/**
 * Authentication middleware
 * Checks if user is authenticated via session
 * Attaches user object to req.user
 */
const authenticate = async (req, res, next) => {
    try {
        // Check if session exists and has userId
        if (!req.session || !req.session.userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please login.',
            });
        }

        // Fetch user from database
        const user = await prisma.user.findUnique({
            where: { empId: req.session.userId },
            select: {
                empId: true,
                email: true,
                name: true,
                role: true,
                departmentId: true,
                isActive: true,
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        // Check if user exists and is active
        if (!user) {
            // Clear invalid session
            req.session.destroy();
            return res.status(401).json({
                success: false,
                message: 'User not found. Please login again.',
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Your account has been deactivated. Please contact administrator.',
            });
        }

        // Attach user to request object
        req.user = user;
        next();
    } catch (error) {
        logger.error('Authentication error:', error);
        return res.status(500).json({
            success: false,
            message: 'Authentication failed. Please try again.',
        });
    }
};

module.exports = authenticate;
