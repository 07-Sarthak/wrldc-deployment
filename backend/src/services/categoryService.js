const prisma = require('../config/database');
const auditService = require('./auditService');
const { ACTION_TYPES } = require('../utils/constants');
const logger = require('../utils/logger');

/**
 * Category Service
 * Business logic for category management
 */
class CategoryService {
    /**
     * Create new category
     */
    async createCategory(categoryData, createdBy, req) {
        const { name, description, departmentId } = categoryData;

        // Check if category name already exists in this department
        const existing = await prisma.category.findFirst({
            where: {
                name,
                departmentId,
            },
        });

        if (existing) {
            throw new Error('Category name already exists in this department');
        }

        // Verify department exists
        const department = await prisma.department.findUnique({
            where: { id: departmentId },
        });

        if (!department) {
            throw new Error('Department not found');
        }

        // Create category
        const category = await prisma.category.create({
            data: {
                name,
                description,
                departmentId,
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

        // Log category creation
        await auditService.createAuditLog(
            {
                userId: createdBy.empId,
                action: ACTION_TYPES.CREATE_CATEGORY,
                targetId: category.id,
                description: `Created category: ${category.name} in ${department.name}`,
            },
            req
        );

        logger.info('Category created', { categoryId: category.id, name: category.name });

        return category;
    }

    /**
     * Update category
     */
    async updateCategory(categoryId, updateData, updatedBy, req) {
        const { name, description, isActive } = updateData;

        // Check if category exists
        const existing = await prisma.category.findUnique({
            where: { id: categoryId },
            include: {
                department: true,
            },
        });

        if (!existing) {
            throw new Error('Category not found');
        }

        // If changing name, check for duplicates in same department
        if (name && name !== existing.name) {
            const duplicate = await prisma.category.findFirst({
                where: {
                    name,
                    departmentId: existing.departmentId,
                    id: { not: categoryId },
                },
            });

            if (duplicate) {
                throw new Error('Category name already exists in this department');
            }
        }

        // Prepare update data
        const data = {};
        if (name) data.name = name;
        if (description !== undefined) data.description = description;
        if (isActive !== undefined) data.isActive = isActive;

        // Update category
        const category = await prisma.category.update({
            where: { id: categoryId },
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

        // Log category update
        await auditService.createAuditLog(
            {
                userId: updatedBy.empId,
                action: ACTION_TYPES.UPDATE_CATEGORY,
                targetId: category.id,
                description: `Updated category: ${category.name}`,
            },
            req
        );

        logger.info('Category updated', { categoryId: category.id });

        return category;
    }

    /**
     * Delete category
     */
    async deleteCategory(categoryId, deletedBy, req) {
        // Check if category has tickets
        const ticketCount = await prisma.ticket.count({
            where: { categoryId },
        });

        if (ticketCount > 0) {
            throw new Error(`Cannot delete category. It has ${ticketCount} tickets. Please reassign them first.`);
        }

        // Get category name before deletion
        const category = await prisma.category.findUnique({
            where: { id: categoryId },
            include: {
                department: true,
            },
        });

        if (!category) {
            throw new Error('Category not found');
        }

        // Delete category
        await prisma.category.delete({
            where: { id: categoryId },
        });

        // Log category deletion
        await auditService.createAuditLog(
            {
                userId: deletedBy.empId,
                action: ACTION_TYPES.DELETE_CATEGORY,
                targetId: categoryId,
                description: `Deleted category: ${category.name} from ${category.department.name}`,
            },
            req
        );

        logger.info('Category deleted', { categoryId, name: category.name });

        return { success: true, message: 'Category deleted successfully' };
    }

    /**
     * Get categories by department
     */
    async getCategoriesByDepartment(departmentId, includeInactive = false) {
        const where = { departmentId };
        if (!includeInactive) {
            where.isActive = true;
        }

        const categories = await prisma.category.findMany({
            where,
            include: {
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        tickets: true,
                    },
                },
            },
            orderBy: { name: 'asc' },
        });

        return categories;
    }

    /**
     * Get all categories
     */
    async getCategories(includeInactive = false) {
        const where = {};
        if (!includeInactive) {
            where.isActive = true;
        }

        const categories = await prisma.category.findMany({
            where,
            include: {
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        tickets: true,
                    },
                },
            },
            orderBy: [{ department: { name: 'asc' } }, { name: 'asc' }],
        });

        return categories;
    }

    /**
     * Get category by ID
     */
    async getCategoryById(categoryId) {
        const category = await prisma.category.findUnique({
            where: { id: categoryId },
            include: {
                department: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        tickets: true,
                    },
                },
            },
        });

        if (!category) {
            throw new Error('Category not found');
        }

        return category;
    }
}

module.exports = new CategoryService();
