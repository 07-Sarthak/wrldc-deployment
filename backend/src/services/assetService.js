const prisma = require('../config/database');
const logger = require('../utils/logger');

/**
 * Asset Service
 * Business logic for asset management
 */
class AssetService {
    async _populateAsset(asset) {
        if (!asset) return asset;
        if (asset.departmentId) {
            asset.department = await prisma.department.findUnique({ where: { id: asset.departmentId }, select: { id: true, name: true } });
        } else {
            asset.department = null;
        }
        if (asset.assignedTo) {
            asset.assignee = await prisma.user.findUnique({ where: { empId: asset.assignedTo }, select: { empId: true, name: true } });
        } else {
            asset.assignee = null;
        }
        if (asset.history) {
            for (const h of asset.history) {
                if (h.performedBy) {
                    h.performer = await prisma.user.findUnique({ where: { empId: h.performedBy }, select: { empId: true, name: true } });
                }
            }
        }
        return asset;
    }

    async _populateAssets(assets) {
        if (!assets || assets.length === 0) return assets;
        const deptIds = [...new Set(assets.map(a => a.departmentId).filter(Boolean))];
        const userIds = [...new Set(assets.map(a => a.assignedTo).filter(Boolean))];
        
        const [depts, users] = await Promise.all([
            deptIds.length > 0 ? prisma.department.findMany({ where: { id: { in: deptIds } }, select: { id: true, name: true } }) : [],
            userIds.length > 0 ? prisma.user.findMany({ where: { empId: { in: userIds } }, select: { empId: true, name: true } }) : []
        ]);
        
        const deptMap = {}; depts.forEach(d => deptMap[d.id] = d);
        const userMap = {}; users.forEach(u => userMap[u.empId] = u);
        
        for (const asset of assets) {
            asset.department = asset.departmentId ? deptMap[asset.departmentId] : null;
            asset.assignee = asset.assignedTo ? userMap[asset.assignedTo] : null;
        }
        return assets;
    }

    async _populateHistories(histories) {
        if (!histories || histories.length === 0) return histories;
        const userIds = [...new Set(histories.map(h => h.performedBy).filter(Boolean))];
        const users = userIds.length > 0 ? await prisma.user.findMany({ where: { empId: { in: userIds } }, select: { empId: true, name: true } }) : [];
        const userMap = {}; users.forEach(u => userMap[u.empId] = u);
        for (const h of histories) {
            h.performer = h.performedBy ? userMap[h.performedBy] : null;
        }
        return histories;
    }

    /**
     * Generate unique asset tag: AST-YYYY-NNNN
     */
    async generateAssetTag() {
        const year = new Date().getFullYear();
        const prefix = `AST-${year}-`;

        const lastAsset = await prisma.asset.findFirst({
            where: {
                assetTag: { startsWith: prefix },
            },
            orderBy: { assetTag: 'desc' },
        });

        let nextNum = 1;
        if (lastAsset) {
            const lastNum = parseInt(lastAsset.assetTag.split('-').pop(), 10);
            if (!isNaN(lastNum)) {
                nextNum = lastNum + 1;
            }
        }

        return `${prefix}${String(nextNum).padStart(4, '0')}`;
    }

    // ========================
    // ASSET CATEGORIES
    // ========================

    /**
     * Get all asset categories with asset counts
     */
    async getAssetCategories() {
        const categories = await prisma.assetCategory.findMany({
            where: { isActive: true },
            include: {
                _count: {
                    select: { assets: true },
                },
            },
            orderBy: { name: 'asc' },
        });

        return categories;
    }

    /**
     * Create asset category
     */
    async createAssetCategory(data) {
        const { name, description } = data;

        const existing = await prisma.assetCategory.findUnique({
            where: { name },
        });

        if (existing) {
            throw new Error('Asset category name already exists');
        }

        const category = await prisma.assetCategory.create({
            data: { name, description },
        });

        logger.info('Asset category created', { categoryId: category.id, name: category.name });
        return category;
    }

    /**
     * Update asset category
     */
    async updateAssetCategory(id, data) {
        const { name, description } = data;
        const parsedId = parseInt(id, 10);

        const existing = await prisma.assetCategory.findUnique({
            where: { id: parsedId },
        });

        if (!existing) {
            throw new Error('Asset category not found');
        }

        if (name && name !== existing.name) {
            const duplicate = await prisma.assetCategory.findUnique({
                where: { name },
            });
            if (duplicate) {
                throw new Error('Asset category name already exists');
            }
        }

        const updateData = {};
        if (name) updateData.name = name;
        if (description !== undefined) updateData.description = description;

        const category = await prisma.assetCategory.update({
            where: { id: parsedId },
            data: updateData,
        });

        logger.info('Asset category updated', { categoryId: category.id });
        return category;
    }

    /**
     * Delete asset category
     */
    async deleteAssetCategory(id) {
        const parsedId = parseInt(id, 10);

        const assetCount = await prisma.asset.count({
            where: { categoryId: parsedId },
        });

        if (assetCount > 0) {
            throw new Error(`Cannot delete category. It has ${assetCount} assets. Please reassign them first.`);
        }

        const category = await prisma.assetCategory.findUnique({
            where: { id: parsedId },
        });

        if (!category) {
            throw new Error('Asset category not found');
        }

        await prisma.assetCategory.delete({
            where: { id: parsedId },
        });

        logger.info('Asset category deleted', { categoryId: parsedId, name: category.name });
        return { success: true, message: 'Asset category deleted successfully' };
    }

    // ========================
    // ASSETS
    // ========================

    /**
     * Create a new asset
     */
    async createAsset(data, performedBy) {
        const {
            name, serialNumber, categoryId, status, location,
            description, purchaseDate, purchaseCost, departmentId,
            assetNo, financeAssetNo
        } = data;

        // Check serial number uniqueness
        const existingSerial = await prisma.asset.findUnique({
            where: { serialNumber },
        });
        if (existingSerial) {
            throw new Error('Serial number already exists');
        }

        // Check assetNo uniqueness
        if (!assetNo) {
            throw new Error('Asset No. is required');
        }
        const existingAssetNo = await prisma.asset.findUnique({
            where: { assetNo },
        });
        if (existingAssetNo) {
            throw new Error('Asset No. already exists. Please use a unique Asset No.');
        }

        // Verify category exists
        const category = await prisma.assetCategory.findUnique({
            where: { id: parseInt(categoryId, 10) },
        });
        if (!category) {
            throw new Error('Asset category not found');
        }

        const assetTag = await this.generateAssetTag();

        const asset = await prisma.asset.create({
            data: {
                assetTag,
                assetNo,
                name,
                serialNumber,
                financeAssetNo: financeAssetNo || null,
                categoryId: parseInt(categoryId, 10),
                status: status || 'AVAILABLE',
                location,
                description,
                purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
                purchaseCost: purchaseCost ? parseFloat(purchaseCost) : null,
                departmentId,
            },
            include: { category: true },
        });
        await this._populateAsset(asset);

        // Log history
        await prisma.assetHistory.create({
            data: {
                assetId: asset.id,
                action: 'CREATED',
                newValue: `Asset ${asset.name} created with tag ${asset.assetTag}`,
                performedBy,
            },
        });

        logger.info('Asset created', { assetId: asset.id, assetTag: asset.assetTag });
        return await this._populateAsset(asset);
    }

    /**
     * Update an asset
     */
    async updateAsset(assetId, data, performedBy) {
        const existing = await prisma.asset.findUnique({
            where: { id: assetId },
        });

        if (!existing) {
            throw new Error('Asset not found');
        }

        // Check serial number uniqueness if changed
        if (data.serialNumber && data.serialNumber !== existing.serialNumber) {
            const dupSerial = await prisma.asset.findUnique({
                where: { serialNumber: data.serialNumber },
            });
            if (dupSerial) {
                throw new Error('Serial number already exists');
            }
        }

        // Check assetNo uniqueness if changed
        if (data.assetNo && data.assetNo !== existing.assetNo) {
            const dupAssetNo = await prisma.asset.findUnique({
                where: { assetNo: data.assetNo },
            });
            if (dupAssetNo) {
                throw new Error('Asset No. already exists. Please use a unique Asset No.');
            }
        }

        const updateData = {};
        const historyEntries = [];

        const fields = ['name', 'serialNumber', 'location', 'description', 'status', 'financeAssetNo'];
        for (const field of fields) {
            if (data[field] !== undefined && data[field] !== existing[field]) {
                historyEntries.push({
                    assetId,
                    action: 'UPDATED',
                    fieldName: field,
                    previousValue: String(existing[field] || ''),
                    newValue: String(data[field] || ''),
                    performedBy,
                });
                updateData[field] = data[field];
            }
        }

        if (data.categoryId !== undefined && parseInt(data.categoryId, 10) !== existing.categoryId) {
            updateData.categoryId = parseInt(data.categoryId, 10);
            historyEntries.push({
                assetId,
                action: 'UPDATED',
                fieldName: 'categoryId',
                previousValue: String(existing.categoryId),
                newValue: String(data.categoryId),
                performedBy,
            });
        }

        // Handle assignment/return status changes
        const currentStatus = data.status !== undefined ? data.status : existing.status;

        if (currentStatus === 'ASSIGNED') {
            const targetAssignedTo = data.assignedTo !== undefined ? data.assignedTo : existing.assignedTo;
            if (!targetAssignedTo) {
                throw new Error('Employee assignment is required when asset status is ASSIGNED');
            }
            const parsedAssignedTo = parseInt(targetAssignedTo, 10);
            if (isNaN(parsedAssignedTo)) {
                throw new Error('Invalid Employee ID');
            }

            // Check if assignee is changing
            if (parsedAssignedTo !== existing.assignedTo) {
                // Verify user exists
                const employee = await prisma.user.findUnique({
                    where: { empId: parsedAssignedTo },
                });
                if (!employee) {
                    throw new Error('Assigned employee not found');
                }

                updateData.assignedTo = parsedAssignedTo;
                historyEntries.push({
                    assetId,
                    action: 'ASSIGNED',
                    fieldName: 'assignedTo',
                    previousValue: existing.assignedTo ? String(existing.assignedTo) : null,
                    newValue: `${employee.name} (${employee.empId})`,
                    performedBy,
                });
            }
        } else {
            // Clear assignee if status is not ASSIGNED
            if (existing.assignedTo !== null) {
                updateData.assignedTo = null;
                historyEntries.push({
                    assetId,
                    action: 'RETURNED',
                    fieldName: 'assignedTo',
                    previousValue: String(existing.assignedTo),
                    newValue: null,
                    performedBy,
                });
            }
        }

        if (data.purchaseDate !== undefined) {
            updateData.purchaseDate = data.purchaseDate ? new Date(data.purchaseDate) : null;
        }
        if (data.purchaseCost !== undefined) {
            updateData.purchaseCost = data.purchaseCost ? parseFloat(data.purchaseCost) : null;
        }

        const asset = await prisma.asset.update({
            where: { id: assetId },
            data: updateData,
            include: { category: true },
        });
        await this._populateAsset(asset);

        // Log history entries
        if (historyEntries.length > 0) {
            await prisma.assetHistory.createMany({ data: historyEntries });
        }

        logger.info('Asset updated', { assetId: asset.id });
        return asset;
    }

    /**
     * Delete an asset
     */
    async deleteAsset(assetId, performedBy) {
        const asset = await prisma.asset.findUnique({
            where: { id: assetId },
        });

        if (!asset) {
            throw new Error('Asset not found');
        }

        if (asset.status === 'ASSIGNED') {
            throw new Error('Cannot delete an assigned asset. Please return it first.');
        }

        await prisma.asset.delete({
            where: { id: assetId },
        });

        logger.info('Asset deleted', { assetId, assetTag: asset.assetTag });
        return { success: true, message: 'Asset deleted successfully' };
    }

    /**
     * Get all assets with filters, search, pagination
     */
    async getAssets(filters = {}, page = 1, limit = 50) {
        const skip = (page - 1) * limit;
        const where = {};

        if (filters.departmentId) {
            where.departmentId = filters.departmentId;
        }

        if (filters.categoryId) {
            where.categoryId = parseInt(filters.categoryId, 10);
        }

        if (filters.status && filters.status !== 'All') {
            where.status = filters.status;
        }

        if (filters.search) {
            where.OR = [
                { name: { contains: filters.search, mode: 'insensitive' } },
                { assetTag: { contains: filters.search, mode: 'insensitive' } },
                { assetNo: { contains: filters.search, mode: 'insensitive' } },
                { serialNumber: { contains: filters.search, mode: 'insensitive' } },
                { financeAssetNo: { contains: filters.search, mode: 'insensitive' } },
                { location: { contains: filters.search, mode: 'insensitive' } },
            ];
        }

        const [assets, total] = await Promise.all([
            prisma.asset.findMany({
                where,
                include: { category: true },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.asset.count({ where }),
        ]);

        return {
            data: await this._populateAssets(assets),
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get asset by ID with history
     */
    async getAssetById(assetId) {
        const asset = await prisma.asset.findUnique({
            where: { id: assetId },
            include: {
                category: true,
                department: { select: { id: true, name: true } },
                assignee: { select: { empId: true, name: true } },
                history: {
                    include: {
                        performer: { select: { empId: true, name: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!asset) {
            throw new Error('Asset not found');
        }

        return asset;
    }

    /**
     * Assign asset to an employee
     */
    async assignAsset(assetId, assignToEmpId, performedBy, notes) {
        const asset = await prisma.asset.findUnique({
            where: { id: assetId },
        });

        if (!asset) {
            throw new Error('Asset not found');
        }

        if (asset.status === 'ASSIGNED') {
            throw new Error('Asset is already assigned. Return it first before reassigning.');
        }

        if (asset.status === 'RETIRED' || asset.status === 'EOL') {
            throw new Error('Cannot assign a retired/EOL asset.');
        }

        // Verify employee exists
        const employee = await prisma.user.findUnique({
            where: { empId: parseInt(assignToEmpId, 10) },
        });
        if (!employee) {
            throw new Error('Employee not found');
        }

        const updatedAsset = await prisma.asset.update({
            where: { id: assetId },
            data: {
                assignedTo: parseInt(assignToEmpId, 10),
                status: 'ASSIGNED',
            },
            include: { category: true },
        });
        await this._populateAsset(updatedAsset);

        // Log history
        await prisma.assetHistory.create({
            data: {
                assetId,
                action: 'ASSIGNED',
                fieldName: 'assignedTo',
                previousValue: null,
                newValue: `${employee.name} (${employee.empId})`,
                performedBy,
                notes,
            },
        });

        logger.info('Asset assigned', { assetId, assignedTo: assignToEmpId });
        return updatedAsset;
    }

    /**
     * Return an asset (unassign)
     */
    async returnAsset(assetId, performedBy, notes) {
        const asset = await prisma.asset.findUnique({
            where: { id: assetId },
            
        });

        if (!asset) {
            throw new Error('Asset not found');
        }

        if (asset.status !== 'ASSIGNED' || !asset.assignedTo) {
            throw new Error('Asset is not currently assigned.');
        }

        await this._populateAsset(asset);
        const previousAssignee = asset.assignee;

        const updatedAsset = await prisma.asset.update({
            where: { id: assetId },
            data: {
                assignedTo: null,
                status: 'AVAILABLE',
            },
            include: { category: true },
        });
        await this._populateAsset(updatedAsset);

        // Log history
        await prisma.assetHistory.create({
            data: {
                assetId,
                action: 'RETURNED',
                fieldName: 'assignedTo',
                previousValue: previousAssignee ? `${previousAssignee.name} (${previousAssignee.empId})` : null,
                newValue: null,
                performedBy,
                notes,
            },
        });

        logger.info('Asset returned', { assetId });
        return updatedAsset;
    }

    /**
     * Get asset dashboard stats
     */
    async getAssetDashboard(departmentId) {
        const where = departmentId ? { departmentId } : {};

        const [totalAssets, assigned, available, underMaintenance, recentAssets] = await Promise.all([
            prisma.asset.count({ where }),
            prisma.asset.count({ where: { ...where, status: 'ASSIGNED' } }),
            prisma.asset.count({ where: { ...where, status: 'AVAILABLE' } }),
            prisma.asset.count({ where: { ...where, status: 'UNDER_MAINTENANCE' } }),
            prisma.asset.findMany({
                where,
                include: { category: true },
                orderBy: { createdAt: 'desc' },
                take: 10,
            }),
        ]);

        return {
            stats: {
                totalAssets,
                assigned,
                available,
                underMaintenance,
            },
            recentAssets: await this._populateAssets(recentAssets),
        };
    }

    /**
     * Get assignment history (for AssetAssignments page)
     */
    async getAssignments(departmentId) {
        const where = departmentId ? { departmentId } : {};

        // Active assignments - assets currently assigned
        const activeAssignments = await prisma.asset.findMany({
            where: { ...where, status: 'ASSIGNED', assignedTo: { not: null } },
            include: { category: true },
            orderBy: { updatedAt: 'desc' },
        });

        // Past assignments from history
        const pastAssignments = await prisma.assetHistory.findMany({
            where: {
                action: 'RETURNED',
                asset: where.departmentId ? { departmentId: where.departmentId } : undefined,
            },
            include: {
                asset: {
                    select: { id: true, assetTag: true, name: true },
                },
                performer: { select: { empId: true, name: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });

        return {
            activeAssignments: await this._populateAssets(activeAssignments),
            pastAssignments: await this._populateHistories(pastAssignments),
        };
    }

    /**
     * Get all asset history logs (creation, updates, assignment, return, delete) for department
     */
    async getAssetHistory(departmentId, page = 1, limit = 50) {
        const skip = (page - 1) * limit;
        const where = departmentId ? { asset: { departmentId } } : {};

        const [history, total] = await Promise.all([
            prisma.assetHistory.findMany({
                where,
                include: {
                    asset: {
                        select: { id: true, assetTag: true, name: true },
                    },
                    performer: { select: { empId: true, name: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.assetHistory.count({ where }),
        ]);

        return {
            history: await this._populateHistories(history),
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            }
        };
    }
}

module.exports = new AssetService();
