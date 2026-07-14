const userService = require('../services/userService');
const { ROLES } = require('../utils/constants');

/**
 * User Controller
 * Handles HTTP requests for user management
 */
class UserController {
    /**
     * Get all users
     * GET /api/users
     */
    async getUsers(req, res, next) {
        try {
            const { role, departmentId, isActive, search, page, limit } = req.query;

            const filters = {};
            if (role) filters.role = role;
            if (departmentId) filters.departmentId = departmentId;
            if (isActive !== undefined) {
                if (isActive !== 'all') {
                    filters.isActive = isActive === 'true';
                }
            } else {
                // Default to showing only active users
                filters.isActive = true;
            }
            if (search) filters.search = search;

            // Department Admin can only see users in their department
            if (req.user.role === ROLES.DEPARTMENT_ADMIN) {
                const isITAdmin = req.user.department?.name === 'IT Department';
                if (!isITAdmin || req.query.ignoreDepartment !== 'true') {
                    filters.departmentId = req.user.departmentId;
                }
            }

            const result = await userService.getUsers(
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
     * Get user by ID
     * GET /api/users/:id
     */
    async getUserById(req, res, next) {
        try {
            const { id } = req.params;

            const user = await userService.getUserById(id);

            // Department Admin can only view users in their department
            if (req.user.role === ROLES.DEPARTMENT_ADMIN) {
                if (user.departmentId !== req.user.departmentId) {
                    return res.status(403).json({
                        success: false,
                        message: 'You can only view users in your department',
                    });
                }
            }

            res.json({
                success: true,
                data: user,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create new user
     * POST /api/users
     */
    async createUser(req, res, next) {
        try {
            const userData = req.body;

            const user = await userService.createUser(userData, req.user, req);

            res.status(201).json({
                success: true,
                message: 'User created successfully',
                data: user,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update user
     * PUT /api/users/:id
     */
    async updateUser(req, res, next) {
        try {
            const { id } = req.params;
            const updateData = req.body;

            const user = await userService.updateUser(id, updateData, req.user, req);

            res.json({
                success: true,
                message: 'User updated successfully',
                data: user,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete user
     * DELETE /api/users/:id
     */
    async deleteUser(req, res, next) {
        try {
            const { id } = req.params;

            // Prevent self-deletion
            if (parseInt(id, 10) === req.user.empId) {
                return res.status(400).json({
                    success: false,
                    message: 'You cannot delete your own account',
                });
            }

            const result = await userService.deleteUser(id, req.user, req);

            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get users by department
     * GET /api/users/department/:departmentId
     */
    async getUsersByDepartment(req, res, next) {
        try {
            const { departmentId } = req.params;

            // Department Admin can only view their own department
            if (req.user.role === ROLES.DEPARTMENT_ADMIN) {
                if (departmentId !== req.user.departmentId) {
                    return res.status(403).json({
                        success: false,
                        message: 'You can only view users in your department',
                    });
                }
            }

            const users = await userService.getUsersByDepartment(departmentId);

            res.json({
                success: true,
                data: users,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Change password
     * PUT /api/users/:id/password
     */
    async changePassword(req, res, next) {
        try {
            const { id } = req.params;
            const { oldPassword, newPassword } = req.body;

            // Users can only change their own password
            if (parseInt(id, 10) !== req.user.empId) {
                return res.status(403).json({
                    success: false,
                    message: 'You can only change your own password',
                });
            }

            const result = await userService.changePassword(id, oldPassword, newPassword, req);

            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Check Employee ID availability
     * GET /api/users/check-empid/:empId
     */
    async checkEmpId(req, res, next) {
        try {
            const { empId } = req.params;
            const result = await userService.checkEmpId(empId);
            res.json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new UserController();
