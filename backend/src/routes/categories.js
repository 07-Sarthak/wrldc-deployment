const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authenticate = require('../middleware/auth');
const { authorizeSuperAdmin } = require('../middleware/authorize');
const { body } = require('express-validator');
const { validate, validators } = require('../utils/validators');

/**
 * @route   GET /api/categories
 * @desc    Get all categories (optionally filtered by department)
 * @access  Private (All authenticated users)
 */
router.get('/', authenticate, categoryController.getCategories);

/**
 * @route   GET /api/categories/:id
 * @desc    Get category by ID
 * @access  Private (Super Admin only)
 */
router.get(
    '/:id',
    authenticate,
    authorizeSuperAdmin,
    [validators.uuid('id'), validate],
    categoryController.getCategoryById
);

/**
 * @route   POST /api/categories
 * @desc    Create new category
 * @access  Private (Super Admin only)
 */
router.post(
    '/',
    authenticate,
    authorizeSuperAdmin,
    [
        body('name')
            .trim()
            .isLength({ min: 2, max: 100 })
            .withMessage('Category name must be between 2 and 100 characters'),
        validators.optionalString('description', 500),
        body('departmentId')
            .isUUID()
            .withMessage('Invalid department ID'),
        validate,
    ],
    categoryController.createCategory
);

/**
 * @route   PUT /api/categories/:id
 * @desc    Update category
 * @access  Private (Super Admin only)
 */
router.put(
    '/:id',
    authenticate,
    authorizeSuperAdmin,
    [
        validators.uuid('id'),
        validators.optionalString('name', 100),
        validators.optionalString('description', 500),
        body('isActive')
            .optional()
            .isBoolean()
            .withMessage('isActive must be boolean'),
        validate,
    ],
    categoryController.updateCategory
);

/**
 * @route   DELETE /api/categories/:id
 * @desc    Delete category
 * @access  Private (Super Admin only)
 */
router.delete(
    '/:id',
    authenticate,
    authorizeSuperAdmin,
    [validators.uuid('id'), validate],
    categoryController.deleteCategory
);

module.exports = router;
