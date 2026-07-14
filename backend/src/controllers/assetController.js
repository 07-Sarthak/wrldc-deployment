const assetService = require('../services/assetService');

/**
 * Asset Controller
 * Handles HTTP requests for asset management
 */
class AssetController {
    // ========================
    // ASSET CATEGORIES
    // ========================

    /**
     * Get all asset categories
     * GET /api/assets/categories
     */
    async getCategories(req, res, next) {
        try {
            const categories = await assetService.getAssetCategories();
            res.json({ success: true, data: categories });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create asset category
     * POST /api/assets/categories
     */
    async createCategory(req, res, next) {
        try {
            const category = await assetService.createAssetCategory(req.body);
            res.status(201).json({
                success: true,
                message: 'Asset category created successfully',
                data: category,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update asset category
     * PUT /api/assets/categories/:id
     */
    async updateCategory(req, res, next) {
        try {
            const { id } = req.params;
            const category = await assetService.updateAssetCategory(id, req.body);
            res.json({
                success: true,
                message: 'Asset category updated successfully',
                data: category,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete asset category
     * DELETE /api/assets/categories/:id
     */
    async deleteCategory(req, res, next) {
        try {
            const { id } = req.params;
            const result = await assetService.deleteAssetCategory(id);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    // ========================
    // ASSETS
    // ========================

    /**
     * Get all assets
     * GET /api/assets
     */
    async getAssets(req, res, next) {
        try {
            const { categoryId, status, search, page, limit } = req.query;
            const filters = {};

            // Department Admin sees only their department's assets
            if (req.user.departmentId) {
                filters.departmentId = req.user.departmentId;
            }

            if (categoryId) filters.categoryId = categoryId;
            if (status) filters.status = status;
            if (search) filters.search = search;

            const result = await assetService.getAssets(
                filters,
                parseInt(page) || 1,
                parseInt(limit) || 50
            );

            res.json({ success: true, ...result });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get single asset by ID
     * GET /api/assets/:id
     */
    async getAssetById(req, res, next) {
        try {
            const { id } = req.params;
            const asset = await assetService.getAssetById(id);
            res.json({ success: true, data: asset });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create asset
     * POST /api/assets
     */
    async createAsset(req, res, next) {
        try {
            const assetData = {
                ...req.body,
                departmentId: req.user.departmentId,
            };
            const asset = await assetService.createAsset(assetData, req.user.empId);
            res.status(201).json({
                success: true,
                message: 'Asset created successfully',
                data: asset,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update asset
     * PUT /api/assets/:id
     */
    async updateAsset(req, res, next) {
        try {
            const { id } = req.params;
            const asset = await assetService.updateAsset(id, req.body, req.user.empId);
            res.json({
                success: true,
                message: 'Asset updated successfully',
                data: asset,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete asset
     * DELETE /api/assets/:id
     */
    async deleteAsset(req, res, next) {
        try {
            const { id } = req.params;
            const result = await assetService.deleteAsset(id, req.user.empId);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Assign asset to employee
     * POST /api/assets/:id/assign
     */
    async assignAsset(req, res, next) {
        try {
            const { id } = req.params;
            const { assignToEmpId, notes } = req.body;
            const asset = await assetService.assignAsset(id, assignToEmpId, req.user.empId, notes);
            res.json({
                success: true,
                message: 'Asset assigned successfully',
                data: asset,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Return asset
     * POST /api/assets/:id/return
     */
    async returnAsset(req, res, next) {
        try {
            const { id } = req.params;
            const { notes } = req.body;
            const asset = await assetService.returnAsset(id, req.user.empId, notes);
            res.json({
                success: true,
                message: 'Asset returned successfully',
                data: asset,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get asset dashboard
     * GET /api/assets/dashboard
     */
    async getDashboard(req, res, next) {
        try {
            const departmentId = req.user.departmentId;
            const dashboard = await assetService.getAssetDashboard(departmentId);
            res.json({ success: true, data: dashboard });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get assignments (active and past)
     * GET /api/assets/assignments
     */
    async getAssignments(req, res, next) {
        try {
            const departmentId = req.user.departmentId;
            const assignments = await assetService.getAssignments(departmentId);
            res.json({ success: true, data: assignments });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get all asset history logs for the department
     * GET /api/assets/history
     */
    async getAssetHistory(req, res, next) {
        try {
            const departmentId = req.user.departmentId;
            const page = parseInt(req.query.page, 10) || 1;
            const limit = parseInt(req.query.limit, 10) || 50;
            const history = await assetService.getAssetHistory(departmentId, page, limit);
            res.json({ success: true, ...history });
        } catch (error) {
            next(error);
        }
    }
    /**
     * Export all assets as CSV/Excel
     * GET /api/assets/export
     */
    async exportAssets(req, res, next) {
        try {
            const filters = {};
            if (req.user.departmentId) {
                filters.departmentId = req.user.departmentId;
            }
            const result = await assetService.getAssets(filters, 1, 10000);
            const assets = result.data || [];

            // Build CSV
            const headers = ['Name', 'Asset No.', 'Serial No.', 'Finance Asset No.', 'Assigned To', 'Assign Date & Time', 'Cost (₹)', 'Status', 'Category', 'Location'];
            const rows = assets.map(a => [
                `"${(a.name || '').replace(/"/g, '""')}"`,
                `"${(a.assetNo || a.assetTag || '').replace(/"/g, '""')}"`,
                `"${(a.serialNumber || '').replace(/"/g, '""')}"`,
                `"${(a.financeAssetNo || '').replace(/"/g, '""')}"`,
                `"${a.assignee ? a.assignee.name : ''}"`,
                `"${a.updatedAt ? new Date(a.updatedAt).toLocaleString('en-IN') : ''}"`,
                a.purchaseCost || '',
                `"${(a.status || '').replace('_', ' ')}"`,
                `"${a.category ? a.category.name : ''}"`,
                `"${(a.location || '').replace(/"/g, '""')}"`,
            ]);

            const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename=assets_export.csv');
            res.send('\uFEFF' + csv); // BOM for Excel UTF-8
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AssetController();
