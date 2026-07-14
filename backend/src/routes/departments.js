const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const authenticate = require('../middleware/auth');
const { authorizeSuperAdmin } = require('../middleware/authorize');
const { body } = require('express-validator');
const { validate, validators } = require('../utils/validators');

/**
 * @route   GET /api/departments
 * @desc    Get all departments
 * @access  Private (All authenticated users)
 */
router.get('/', authenticate, departmentController.getDepartments);

/**
 * @route   GET /api/departments/:id
 * @desc    Get department by ID
 * @access  Private (Super Admin only)
 */
router.get(
    '/:id',
    authenticate,
    authorizeSuperAdmin,
    [validators.uuid('id'), validate],
    departmentController.getDepartmentById
);

/**
 * @route   POST /api/departments
 * @desc    Create new department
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
            .withMessage('Department name must be between 2 and 100 characters'),
        validators.optionalString('description', 500),
        validate,
    ],
    departmentController.createDepartment
);

/**
 * @route   PUT /api/departments/:id
 * @desc    Update department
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
    departmentController.updateDepartment
);

/**
 * @route   DELETE /api/departments/:id
 * @desc    Delete department
 * @access  Private (Super Admin only)
 */
router.delete(
    '/:id',
    authenticate,
    authorizeSuperAdmin,
    [validators.uuid('id'), validate],
    departmentController.deleteDepartment
);

module.exports = router;
