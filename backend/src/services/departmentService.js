const prisma = require('../config/database');
const auditService = require('./auditService');
const { ACTION_TYPES } = require('../utils/constants');
const logger = require('../utils/logger');

/**
 * Department Service
 * Business logic for department management
 */
class DepartmentService {
    /**
     * Create new department
     */
    async createDepartment(departmentData, createdBy, req) {
        const { name, description } = departmentData;

        // Check if department name already exists
        const existing = await prisma.department.findUnique({
            where: { name },
        });

        if (existing) {
            throw new Error('Department name already exists');
        }

        // Create department
        const department = await prisma.department.create({
            data: {
                name,
                description,
                isActive: true,
            },
        });

        // Log department creation
        await auditService.createAuditLog(
            {
                userId: createdBy.empId,
                action: ACTION_TYPES.CREATE_DEPARTMENT,
                targetId: department.id,
                description: `Created department: ${department.name}`,
            },
            req
        );

        logger.info('Department created', { departmentId: department.id, name: department.name });

        return department;
    }

    /**
     * Update department
     */
    async updateDepartment(departmentId, updateData, updatedBy, req) {
        const { name, description, isActive } = updateData;

        // Check if department exists
        const existing = await prisma.department.findUnique({
            where: { id: departmentId },
        });

        if (!existing) {
            throw new Error('Department not found');
        }

        // If changing name, check for duplicates
        if (name && name !== existing.name) {
            const duplicate = await prisma.department.findUnique({
                where: { name },
            });

            if (duplicate) {
                throw new Error('Department name already exists');
            }
        }

        // Prepare update data
        const data = {};
        if (name) data.name = name;
        if (description !== undefined) data.description = description;
        if (isActive !== undefined) data.isActive = isActive;

        // Update department
        const department = await prisma.department.update({
            where: { id: departmentId },
            data,
        });

        // Log department update
        await auditService.createAuditLog(
            {
                userId: updatedBy.empId,
                action: ACTION_TYPES.UPDATE_DEPARTMENT,
                targetId: department.id,
                description: `Updated department: ${department.name}`,
            },
            req
        );

        logger.info('Department updated', { departmentId: department.id });

        return department;
    }

    /**
     * Delete department
     */
    async deleteDepartment(departmentId, deletedBy, req) {
        // Check if department has tickets
        const ticketCount = await prisma.ticket.count({
            where: { departmentId },
        });

        if (ticketCount > 0) {
            throw new Error(`Cannot delete department. It has ${ticketCount} tickets. Please reassign or close them first.`);
        }

        // Check if department has users
        const userCount = await prisma.user.count({
            where: { departmentId },
        });

        if (userCount > 0) {
            throw new Error(`Cannot delete department. It has ${userCount} users. Please reassign them first.`);
        }

        // Get department name before deletion
        const department = await prisma.department.findUnique({
            where: { id: departmentId },
        });

        if (!department) {
            throw new Error('Department not found');
        }

        // Delete department (will cascade delete categories)
        await prisma.department.delete({
            where: { id: departmentId },
        });

        // Log department deletion
        await auditService.createAuditLog(
            {
                userId: deletedBy.empId,
                action: ACTION_TYPES.DELETE_DEPARTMENT,
                targetId: departmentId,
                description: `Deleted department: ${department.name}`,
            },
            req
        );

        logger.info('Department deleted', { departmentId, name: department.name });

        return { success: true, message: 'Department deleted successfully' };
    }

    /**
     * Get all departments
     */
    async getDepartments(includeInactive = false) {
        const where = {};
        if (!includeInactive) {
            where.isActive = true;
        }

        const departments = await prisma.department.findMany({
            where,
            include: {
                _count: {
                    select: {
                        users: true,
                        tickets: true,
                        categories: true,
                    },
                },
            },
            orderBy: { name: 'asc' },
        });

        return departments;
    }

    /**
     * Get department by ID
     */
    async getDepartmentById(departmentId) {
        const department = await prisma.department.findUnique({
            where: { id: departmentId },
            include: {
                _count: {
                    select: {
                        users: true,
                        tickets: true,
                        categories: true,
                    },
                },
            },
        });

        if (!department) {
            throw new Error('Department not found');
        }

        return department;
    }
}

module.exports = new DepartmentService();
