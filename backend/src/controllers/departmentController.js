const departmentService = require('../services/departmentService');

/**
 * Department Controller
 * Handles HTTP requests for department management
 */
class DepartmentController {
    /**
     * Get all departments
     * GET /api/departments
     */
    async getDepartments(req, res, next) {
        try {
            const { includeInactive } = req.query;

            const departments = await departmentService.getDepartments(
                includeInactive === 'true'
            );

            res.json({
                success: true,
                data: departments,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get department by ID
     * GET /api/departments/:id
     */
    async getDepartmentById(req, res, next) {
        try {
            const { id } = req.params;

            const department = await departmentService.getDepartmentById(id);

            res.json({
                success: true,
                data: department,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create new department
     * POST /api/departments
     */
    async createDepartment(req, res, next) {
        try {
            const departmentData = req.body;

            const department = await departmentService.createDepartment(
                departmentData,
                req.user,
                req
            );

            res.status(201).json({
                success: true,
                message: 'Department created successfully',
                data: department,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update department
     * PUT /api/departments/:id
     */
    async updateDepartment(req, res, next) {
        try {
            const { id } = req.params;
            const updateData = req.body;

            const department = await departmentService.updateDepartment(
                id,
                updateData,
                req.user,
                req
            );

            res.json({
                success: true,
                message: 'Department updated successfully',
                data: department,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete department
     * DELETE /api/departments/:id
     */
    async deleteDepartment(req, res, next) {
        try {
            const { id } = req.params;

            const result = await departmentService.deleteDepartment(id, req.user, req);

            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new DepartmentController();
