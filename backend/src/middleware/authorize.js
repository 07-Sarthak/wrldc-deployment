const { ROLES } = require('../utils/constants');

/**
 * Authorization middleware factory
 * Creates middleware to check if user has required role(s)
 * @param {Array<string>} allowedRoles - Array of allowed roles
 * @returns {Function} Express middleware function
 */
const authorize = (allowedRoles = []) => {
    return (req, res, next) => {
        // Check if user is authenticated (should be called after authenticate middleware)
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
        }

        // Check if user's role is in allowed roles
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to perform this action.',
            });
        }

        next();
    };
};

// Convenience functions for common role checks
const authorizeSuperAdmin = authorize([ROLES.SUPER_ADMIN]);

const authorizeAdmin = authorize([ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN]);

const authorizeITAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required.',
        });
    }
    if (
        req.user.role === ROLES.SUPER_ADMIN ||
        (req.user.role === ROLES.DEPARTMENT_ADMIN && req.user.department?.name === 'IT Department')
    ) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: 'Access restricted to IT Admin only.',
    });
};

const authorizeAll = authorize([ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN, ROLES.EMPLOYEE]);

module.exports = {
    authorize,
    authorizeSuperAdmin,
    authorizeAdmin,
    authorizeITAdmin,
    authorizeAll,
};
