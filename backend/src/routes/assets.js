const express = require('express');
const router = express.Router();
const assetController = require('../controllers/assetController');
const authenticate = require('../middleware/auth');
const { authorizeITAdmin } = require('../middleware/authorize');
const { body, param } = require('express-validator');
const { validate, validators } = require('../utils/validators');

// All routes require authentication and IT admin role
router.use(authenticate, authorizeITAdmin);

// ========================
// ASSET CATEGORIES (must be before /:id routes)
// ========================

/**
 * @route   GET /api/assets/categories
 * @desc    Get all asset categories
 */
router.get('/categories', assetController.getCategories);

/**
 * @route   POST /api/assets/categories
 * @desc    Create asset category
 */
router.post(
    '/categories',
    [
        body('name')
            .trim()
            .isLength({ min: 2, max: 100 })
            .withMessage('Category name must be between 2 and 100 characters'),
        validators.optionalString('description', 500),
        validate,
    ],
    assetController.createCategory
);

/**
 * @route   PUT /api/assets/categories/:id
 * @desc    Update asset category
 */
router.put(
    '/categories/:id',
    [
        validators.intParam('id'),
        validators.optionalString('name', 100),
        validators.optionalString('description', 500),
        validate,
    ],
    assetController.updateCategory
);

/**
 * @route   DELETE /api/assets/categories/:id
 * @desc    Delete asset category
 */
router.delete(
    '/categories/:id',
    [validators.intParam('id'), validate],
    assetController.deleteCategory
);

// ========================
// ASSET DASHBOARD & ASSIGNMENTS
// ========================

/**
 * @route   GET /api/assets/dashboard
 * @desc    Get asset dashboard stats
 */
router.get('/dashboard', assetController.getDashboard);

/**
 * @route   GET /api/assets/assignments
 * @desc    Get assignment history
 */
router.get('/assignments', assetController.getAssignments);

/**
 * @route   GET /api/assets/history
 * @desc    Get all asset history logs
 */
router.get('/history', assetController.getAssetHistory);

/**
 * @route   GET /api/assets/export
 * @desc    Export all assets as Excel
 */
router.get('/export', assetController.exportAssets);

// ========================
// ASSETS CRUD
// ========================

/**
 * @route   GET /api/assets
 * @desc    Get all assets with filters
 */
router.get('/', assetController.getAssets);

/**
 * @route   GET /api/assets/:id
 * @desc    Get single asset by ID
 */
router.get(
    '/:id',
    [validators.uuid('id'), validate],
    assetController.getAssetById
);

/**
 * @route   POST /api/assets
 * @desc    Create new asset
 */
router.post(
    '/',
    [
        body('name')
            .trim()
            .isLength({ min: 2, max: 200 })
            .withMessage('Asset name must be between 2 and 200 characters'),
        body('assetNo')
            .trim()
            .notEmpty()
            .withMessage('Asset No. is required'),
        body('serialNumber')
            .trim()
            .notEmpty()
            .withMessage('Serial number is required'),
        body('categoryId')
            .notEmpty()
            .withMessage('Category is required')
            .isInt({ min: 1 })
            .withMessage('Invalid category'),
        body('status')
            .optional()
            .isIn(['AVAILABLE', 'ASSIGNED', 'UNDER_MAINTENANCE', 'RETIRED', 'EOL'])
            .withMessage('Invalid status'),
        validators.optionalString('financeAssetNo', 200),
        validators.optionalString('location', 200),
        validators.optionalString('description', 1000),
        body('purchaseDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid date format'),
        body('purchaseCost').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Purchase cost must be a positive number'),
        validate,
    ],
    assetController.createAsset
);

/**
 * @route   PUT /api/assets/:id
 * @desc    Update asset
 */
router.put(
    '/:id',
    [
        validators.uuid('id'),
        validators.optionalString('name', 200),
        validators.optionalString('assetNo', 200),
        validators.optionalString('serialNumber', 200),
        body('categoryId').optional().isInt({ min: 1 }).withMessage('Invalid category'),
        body('status')
            .optional()
            .isIn(['AVAILABLE', 'ASSIGNED', 'UNDER_MAINTENANCE', 'RETIRED', 'EOL'])
            .withMessage('Invalid status'),
        body('assignedTo')
            .optional({ nullable: true })
            .isInt({ min: 1 })
            .withMessage('Employee ID must be a positive integer'),
        validators.optionalString('financeAssetNo', 200),
        validators.optionalString('location', 200),
        validators.optionalString('description', 1000),
        validate,
    ],
    assetController.updateAsset
);

/**
 * @route   DELETE /api/assets/:id
 * @desc    Delete asset
 */
router.delete(
    '/:id',
    [validators.uuid('id'), validate],
    assetController.deleteAsset
);

/**
 * @route   POST /api/assets/:id/assign
 * @desc    Assign asset to employee
 */
router.post(
    '/:id/assign',
    [
        validators.uuid('id'),
        body('assignToEmpId')
            .notEmpty()
            .withMessage('Employee ID is required')
            .isInt({ min: 1 })
            .withMessage('Invalid Employee ID'),
        validators.optionalString('notes', 500),
        validate,
    ],
    assetController.assignAsset
);

/**
 * @route   POST /api/assets/:id/return
 * @desc    Return asset
 */
router.post(
    '/:id/return',
    [
        validators.uuid('id'),
        validators.optionalString('notes', 500),
        validate,
    ],
    assetController.returnAsset
);

module.exports = router;
