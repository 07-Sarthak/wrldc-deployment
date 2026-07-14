const bcrypt = require('bcrypt');
const prisma = require('../config/database');
const auditService = require('../services/auditService');
const { ACTION_TYPES } = require('../utils/constants');
const logger = require('../utils/logger');

/**
 * Authentication Controller
 * Handles login, logout, and session management
 */
class AuthController {
    /**
     * Login user
     * POST /api/auth/login
     */
    async login(req, res, next) {
        try {
            const { email, password } = req.body;

            // Trim inputs to handle accidental whitespace
            const identifier = typeof email === 'string' ? email.trim() : email;
            const trimmedPassword = typeof password === 'string' ? password.trim() : password;

            if (!identifier || !trimmedPassword) {
                return res.status(400).json({
                    success: false,
                    message: 'Email/Employee ID and password are required',
                });
            }

            // Find user by email or employee ID (which is now Int)
            const identifierInt = parseInt(identifier, 10);
            const orConditions = [{ email: identifier }];
            if (!isNaN(identifierInt)) {
                orConditions.push({ empId: identifierInt });
            }

            const user = await prisma.user.findFirst({
                where: { OR: orConditions },
                select: {
                    empId: true,
                    email: true,
                    password: true,
                    name: true,
                    phone: true,
                    designation: true,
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

            if (!user) {
                logger.warn('Failed login attempt: user not found', { identifier });
                // Log failed login attempt
                await auditService.createAuditLog(
                    {
                        userId: null,
                        action: ACTION_TYPES.LOGIN_FAILED,
                        targetId: null,
                        description: `Failed login attempt - user not found: ${identifier}`,
                    },
                    req
                );

                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password',
                });
            }

            // Check if user is active
            if (!user.isActive) {
                logger.warn('Failed login attempt: deactivated account', { userId: user.empId, email: user.email });
                await auditService.createAuditLog(
                    {
                        userId: user.empId,
                        action: ACTION_TYPES.LOGIN_FAILED,
                        targetId: String(user.empId),
                        description: `Failed login attempt - deactivated account: ${user.email}`,
                    },
                    req
                );
                return res.status(403).json({
                    success: false,
                    message: 'Your account has been deactivated. Please contact administrator.',
                });
            }

            // Verify password
            const isPasswordValid = await bcrypt.compare(trimmedPassword, user.password);

            if (!isPasswordValid) {
                logger.warn('Failed login attempt: incorrect password', { userId: user.empId, email: user.email });
                // Log failed login attempt
                await auditService.createAuditLog(
                    {
                        userId: user.empId,
                        action: ACTION_TYPES.LOGIN_FAILED,
                        targetId: String(user.empId),
                        description: `Failed login attempt - incorrect password for user: ${user.email}`,
                    },
                    req
                );

                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password',
                });
            }

            // Create session
            req.session.userId = user.empId;

            // Log successful login
            await auditService.createAuditLog(
                {
                    userId: user.empId,
                    action: ACTION_TYPES.LOGIN,
                    targetId: String(user.empId),
                    description: `User logged in successfully`,
                },
                req
            );

            // Remove password from response
            const { password: _, ...userWithoutPassword } = user;

            logger.info('User logged in', { userId: user.empId, email: user.email });

            res.json({
                success: true,
                message: 'Login successful',
                data: userWithoutPassword,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Logout user
     * POST /api/auth/logout
     */
    async logout(req, res, next) {
        try {
            const userId = req.user?.empId;

            // Log logout
            if (userId) {
                await auditService.createAuditLog(
                    {
                        userId,
                        action: ACTION_TYPES.LOGOUT,
                        targetId: String(userId),
                        description: 'User logged out',
                    },
                    req
                );
            }

            // Destroy session
            req.session.destroy((err) => {
                if (err) {
                    logger.error('Session destruction error:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Logout failed',
                    });
                }

                res.clearCookie('wrldc.sid');
                logger.info('User logged out', { userId });

                res.json({
                    success: true,
                    message: 'Logout successful',
                });
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get current session
     * GET /api/auth/session
     */
    async getSession(req, res, next) {
        try {
            // Check if user is authenticated
            if (!req.session || !req.session.userId) {
                return res.status(401).json({
                    success: false,
                    message: 'Not authenticated',
                });
            }

            // Fetch user details
            const user = await prisma.user.findUnique({
                where: { empId: req.session.userId },
                select: {
                    empId: true,
                    email: true,
                    name: true,
                    phone: true,
                    designation: true,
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

            if (!user || !user.isActive) {
                req.session.destroy();
                return res.status(401).json({
                    success: false,
                    message: 'Session invalid',
                });
            }

            res.json({
                success: true,
                data: user,
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();
