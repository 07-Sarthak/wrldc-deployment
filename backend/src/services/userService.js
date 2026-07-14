const bcrypt = require('bcrypt');
const prisma = require('../config/database');
const auditService = require('../services/auditService');
const { ACTION_TYPES, ROLES } = require('../utils/constants');
const logger = require('../utils/logger');

/**
 * User Service
 * Business logic for user management
 */

const EMP_ID_RANGES = {
    SUPER_ADMIN: { fixed: 999999 },
    DEPARTMENT_ADMIN: { min: 100000, max: 101000 },
};

class UserService {
    /**
     * Hash password using bcrypt
     */
    async hashPassword(password) {
        const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
        return bcrypt.hash(password, saltRounds);
    }

    /**
     * Auto-generate the next Emp ID for the given role
     */
    async generateEmpId(role) {
        const range = EMP_ID_RANGES[role];
        if (!range) throw new Error(`Unknown role for auto-generation: ${role}`);

        // Super Admin always gets fixed ID
        if (range.fixed !== undefined) {
            const existing = await prisma.user.findFirst({ where: { empId: range.fixed } });
            if (existing) throw new Error(`Super Admin Emp ID ${range.fixed} is already assigned`);
            return range.fixed;
        }

        // Find the highest currently assigned empId in range for this role
        const usersInRange = await prisma.user.findMany({
            where: {
                role,
            },
            select: { empId: true },
        });

        // Parse to numbers, filter to valid range, find max
        const usedIds = usersInRange
            .map(u => u.empId)
            .filter(n => !isNaN(n) && n >= range.min && n <= range.max);

        const next = usedIds.length === 0 ? range.min : Math.max(...usedIds) + 1;

        if (next > range.max) {
            throw new Error(`Emp ID limit reached for role ${role} (max: ${range.max})`);
        }

        return next;
    }

    /**
     * Create new user
     * Emp ID is manually provided for Employees, but auto-generated for Department Admins and Super Admins
     */
    async createUser(userData, createdBy, req) {
        const { email, password, name, role, departmentId, phone, designation, empId } = userData;

        let parsedEmpId;
        if (role === ROLES.EMPLOYEE) {
            // Validate empId is provided
            parsedEmpId = parseInt(empId, 10);
            if (!empId || isNaN(parsedEmpId) || parsedEmpId <= 0) {
                throw new Error('Employee ID is required and must be a positive integer for employees');
            }
        } else {
            // Auto generate for other roles
            parsedEmpId = await this.generateEmpId(role);
        }

        // Validate role-based creation rules
        if (createdBy.role === ROLES.DEPARTMENT_ADMIN) {
            // Department Admin can only create EMPLOYEE in their department
            if (role !== ROLES.EMPLOYEE) {
                throw new Error('Department Admin can only create Employee users');
            }

            if (departmentId !== createdBy.departmentId) {
                throw new Error('Department Admin can only create users in their own department');
            }
        }

        // Check if email already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new Error('Email already exists');
        }

        // empId uniqueness check
        const existingEmp = await prisma.user.findUnique({ where: { empId: parsedEmpId } });
        if (existingEmp) {
            throw new Error(`Employee ID ${parsedEmpId} is already in use. Please choose a different one.`);
        }

        // Hash password
        const hashedPassword = await this.hashPassword(password);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                empId: parsedEmpId,
                password: hashedPassword,
                name,
                role,
                departmentId,
                phone,
                designation,
                isActive: true,
            },
            include: {
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        // Log user creation
        await auditService.createAuditLog(
            {
                userId: createdBy.empId,
                action: ACTION_TYPES.CREATE_USER,
                targetId: String(user.empId),
                description: `Created user: ${user.name} (${user.email}) with role ${user.role}`,
            },
            req
        );

        logger.info('User created', { userId: user.empId, createdBy: createdBy.empId });

        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    /**
     * Update user
     */
    async updateUser(userId, updateData, updatedBy, req) {
        const { name, email, phone, designation, role, departmentId, isActive, empId } = updateData;
        const oldEmpId = parseInt(userId, 10);

        // Fetch existing user
        const existingUser = await prisma.user.findUnique({
            where: { empId: oldEmpId },
        });

        if (!existingUser) {
            throw new Error('User not found');
        }

        // Validate permissions
        if (updatedBy.role === ROLES.DEPARTMENT_ADMIN) {
            // Department Admin can only update users in their department
            if (existingUser.departmentId !== updatedBy.departmentId) {
                throw new Error('You can only update users in your department');
            }

            // Department Admin cannot change roles
            if (role && role !== existingUser.role) {
                throw new Error('You cannot change user roles');
            }

            // Department Admin cannot move users to other departments
            if (departmentId && departmentId !== updatedBy.departmentId) {
                throw new Error('You cannot move users to other departments');
            }
        }

        // Check if email is being changed and if it's already in use
        if (email && email !== existingUser.email) {
            const emailExists = await prisma.user.findUnique({
                where: { email },
            });
            if (emailExists) {
                throw new Error('Email already in use');
            }
        }

        // Prepare update data
        const data = {};
        if (name) data.name = name;
        if (email) data.email = email;
        if (phone !== undefined) data.phone = phone;
        if (designation !== undefined) data.designation = designation;
        if (role && updatedBy.role === ROLES.SUPER_ADMIN) data.role = role;
        if (departmentId !== undefined) data.departmentId = departmentId;
        if (isActive !== undefined) data.isActive = isActive;

        // Handle password update
        if (updateData.password) {
            data.password = await this.hashPassword(updateData.password);
        }

        const isChangingEmpId = empId !== undefined && parseInt(empId, 10) !== oldEmpId;

        if (isChangingEmpId) {
            if (existingUser.role !== ROLES.EMPLOYEE) {
                throw new Error('Employee ID cannot be edited for Department Admins or Super Admins');
            }
            const parsedNewEmpId = parseInt(empId, 10);
            if (isNaN(parsedNewEmpId) || parsedNewEmpId <= 0) {
                throw new Error('Employee ID must be a positive integer');
            }
            const existingEmp = await prisma.user.findUnique({ where: { empId: parsedNewEmpId } });
            if (existingEmp) {
                throw new Error(`Employee ID ${parsedNewEmpId} is already in use`);
            }

            // Swap User Record Transaction
            const resultUser = await prisma.$transaction(async (tx) => {
                // 1. Temporarily rename old email to bypass uniqueness constraint
                const tempEmail = `temp_${Date.now()}_${existingUser.email}`;
                await tx.user.update({
                    where: { empId: oldEmpId },
                    data: { email: tempEmail },
                });

                // 2. Create the new user with new empId and updated/old fields
                const newUser = await tx.user.create({
                    data: {
                        empId: parsedNewEmpId,
                        email: email || existingUser.email,
                        password: data.password || existingUser.password,
                        name: name || existingUser.name,
                        phone: phone !== undefined ? phone : existingUser.phone,
                        designation: designation !== undefined ? designation : existingUser.designation,
                        role: (role && updatedBy.role === ROLES.SUPER_ADMIN) ? role : existingUser.role,
                        departmentId: departmentId !== undefined ? departmentId : existingUser.departmentId,
                        isActive: isActive !== undefined ? isActive : existingUser.isActive,
                        createdAt: existingUser.createdAt,
                    },
                    include: {
                        department: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                });

                // 3. Update references in related tables
                await tx.ticket.updateMany({
                    where: { createdBy: oldEmpId },
                    data: { createdBy: parsedNewEmpId },
                });
                await tx.ticket.updateMany({
                    where: { assignedTo: oldEmpId },
                    data: { assignedTo: parsedNewEmpId },
                });
                await tx.ticketHistory.updateMany({
                    where: { performedBy: oldEmpId },
                    data: { performedBy: parsedNewEmpId },
                });
                await tx.auditLog.updateMany({
                    where: { userId: oldEmpId },
                    data: { userId: parsedNewEmpId },
                });
                await tx.asset.updateMany({
                    where: { assignedTo: oldEmpId },
                    data: { assignedTo: parsedNewEmpId },
                });
                await tx.assetHistory.updateMany({
                    where: { performedBy: oldEmpId },
                    data: { performedBy: parsedNewEmpId },
                });

                // 4. Delete old user record
                await tx.user.delete({
                    where: { empId: oldEmpId },
                });

                return newUser;
            });

            // Log user update
            await auditService.createAuditLog(
                {
                    userId: updatedBy.empId,
                    action: role && role !== existingUser.role ? ACTION_TYPES.UPDATE_USER_ROLE : ACTION_TYPES.UPDATE_USER,
                    targetId: String(resultUser.empId),
                    description: `Updated user: ${resultUser.name} (Changed Emp ID from ${oldEmpId} to ${parsedNewEmpId})`,
                },
                req
            );

            logger.info('User updated (with Emp ID change)', { oldEmpId, newEmpId: resultUser.empId, updatedBy: updatedBy.empId });

            const { password: _, ...userWithoutPassword } = resultUser;
            return userWithoutPassword;
        } else {
            // Standard update if Emp ID is not changing
            const user = await prisma.user.update({
                where: { empId: oldEmpId },
                data,
                include: {
                    department: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            });

            // Log user update
            await auditService.createAuditLog(
                {
                    userId: updatedBy.empId,
                    action: role && role !== existingUser.role ? ACTION_TYPES.UPDATE_USER_ROLE : ACTION_TYPES.UPDATE_USER,
                    targetId: String(user.empId),
                    description: `Updated user: ${user.name}`,
                },
                req
            );

            logger.info('User updated', { userId: user.empId, updatedBy: updatedBy.empId });

            // Remove password from response
            const { password: _, ...userWithoutPassword } = user;
            return userWithoutPassword;
        }
    }

    /**
     * Delete user (soft delete)
     */
    async deleteUser(userId, deletedBy, req) {
        // Check if user has assigned tickets
        const parsedUserId = parseInt(userId, 10);
        const assignedTickets = await prisma.ticket.count({
            where: {
                assignedTo: parsedUserId,
                status: {
                    notIn: ['CLOSED', 'REJECTED'],
                },
            },
        });

        // Fetch existing user
        const existingUser = await prisma.user.findUnique({
            where: { empId: parsedUserId },
        });

        if (!existingUser) {
            throw new Error('User not found');
        }

        if (assignedTickets > 0) {
            throw new Error(`Cannot delete user. User has ${assignedTickets} active assigned tickets. Please reassign them first.`);
        }

        // Soft delete by deactivating and altering email to free uniqueness
        const deletedTag = `deleted_${Date.now()}_`;
        const user = await prisma.user.update({
            where: { empId: parsedUserId },
            data: {
                isActive: false,
                email: `${deletedTag}${existingUser.email}`,
            },
        });

        // Log user deletion
        await auditService.createAuditLog(
            {
                userId: deletedBy.empId,
                action: ACTION_TYPES.DELETE_USER,
                targetId: String(parsedUserId),
                description: `Deleted user: ${user.name} (${user.email})`,
            },
            req
        );

        logger.info('User deleted', { userId: parsedUserId, deletedBy: deletedBy.empId });

        return { success: true, message: 'User deleted successfully' };
    }

    /**
     * Get users by department
     */
    async getUsersByDepartment(departmentId, includeInactive = false) {
        const where = { departmentId };
        if (!includeInactive) {
            where.isActive = true;
        }

        const users = await prisma.user.findMany({
            where,
            select: {
                empId: true,
                email: true,
                name: true,
                phone: true,
                designation: true,
                role: true,
                empId: true,
                departmentId: true,
                isActive: true,
                createdAt: true,
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: { name: 'asc' },
        });

        return users;
    }

    /**
     * Get all users with pagination and filters
     */
    async getUsers(filters = {}, page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const where = {};

        if (filters.role) {
            where.role = filters.role;
        }

        if (filters.departmentId) {
            where.departmentId = filters.departmentId;
        }

        if (filters.isActive !== undefined) {
            where.isActive = filters.isActive;
        }

        if (filters.search) {
            const searchInt = parseInt(filters.search, 10);
            where.OR = [
                { name: { contains: filters.search, mode: 'insensitive' } },
                { email: { contains: filters.search, mode: 'insensitive' } },
            ];
            if (!isNaN(searchInt)) {
                where.OR.push({ empId: searchInt });
            }
        }

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                select: {
                    empId: true,
                    email: true,
                    name: true,
                    phone: true,
                    designation: true,
                    role: true,
                    empId: true,
                    departmentId: true,
                    isActive: true,
                    createdAt: true,
                    department: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.user.count({ where }),
        ]);

        return {
            data: users,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get user by ID
     */
    async getUserById(userId) {
        const user = await prisma.user.findUnique({
            where: { empId: parseInt(userId, 10) },
            select: {
                empId: true,
                email: true,
                name: true,
                role: true,
                departmentId: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        if (!user) {
            throw new Error('User not found');
        }

        return user;
    }

    /**
     * Change user password
     */
    async changePassword(userId, oldPassword, newPassword, req) {
        const parsedId = parseInt(userId, 10);
        const user = await prisma.user.findUnique({
            where: { empId: parsedId },
        });

        if (!user) {
            throw new Error('User not found');
        }

        // Verify old password
        const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
        if (!isPasswordValid) {
            throw new Error('Current password is incorrect');
        }

        // Hash new password
        const hashedPassword = await this.hashPassword(newPassword);

        // Update password
        await prisma.user.update({
            where: { empId: parsedId },
            data: { password: hashedPassword },
        });

        // Log password change
        await auditService.createAuditLog(
            {
                userId: parsedId,
                action: ACTION_TYPES.UPDATE_USER,
                targetId: String(parsedId),
                description: 'Password changed',
            },
            req
        );

        logger.info('Password changed', { userId: parsedId });

        return { success: true, message: 'Password changed successfully' };
    }

    /**
     * Check if Employee ID is already in use
     */
    async checkEmpId(empId) {
        const parsedId = parseInt(empId, 10);
        if (isNaN(parsedId)) return { available: true };

        const user = await prisma.user.findFirst({
            where: {
                empId: parsedId,
                isActive: true
            },
        });

        return { available: !user };
    }
}

module.exports = new UserService();
