const categoryService = require('../services/categoryService');

/**
 * Category Controller
 * Handles HTTP requests for category management
 */
class CategoryController {
    /**
     * Get all categories
     * GET /api/categories
     */
    async getCategories(req, res, next) {
        try {
            const { departmentId, includeInactive } = req.query;

            let categories;
            if (departmentId) {
                categories = await categoryService.getCategoriesByDepartment(
                    departmentId,
                    includeInactive === 'true'
                );
            } else {
                categories = await categoryService.getCategories(includeInactive === 'true');
            }

            res.json({
                success: true,
                data: categories,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get category by ID
     * GET /api/categories/:id
     */
    async getCategoryById(req, res, next) {
        try {
            const { id } = req.params;

            const category = await categoryService.getCategoryById(id);

            res.json({
                success: true,
                data: category,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create new category
     * POST /api/categories
     */
    async createCategory(req, res, next) {
        try {
            const categoryData = req.body;

            const category = await categoryService.createCategory(
                categoryData,
                req.user,
                req
            );

            res.status(201).json({
                success: true,
                message: 'Category created successfully',
                data: category,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update category
     * PUT /api/categories/:id
     */
    async updateCategory(req, res, next) {
        try {
            const { id } = req.params;
            const updateData = req.body;

            const category = await categoryService.updateCategory(
                id,
                updateData,
                req.user,
                req
            );

            res.json({
                success: true,
                message: 'Category updated successfully',
                data: category,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete category
     * DELETE /api/categories/:id
     */
    async deleteCategory(req, res, next) {
        try {
            const { id } = req.params;

            const result = await categoryService.deleteCategory(id, req.user, req);

            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new CategoryController();
