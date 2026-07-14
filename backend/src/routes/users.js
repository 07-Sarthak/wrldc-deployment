const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authenticate = require('../middleware/auth');
const { authorize, authorizeSuperAdmin, authorizeAdmin } = require('../middleware/authorize');
const { body, param } = require('express-validator');
const { validate, validators } = require('../utils/validators');

/**
 * @route   GET /api/users
 * @desc    Get all users (with filters and pagination)
 * @access  Private (Admin only)
 */
router.get('/', authenticate, authorizeAdmin, userController.getUsers);
router.get('/check-empid/:empId', authenticate, authorizeAdmin, userController.checkEmpId);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private (Admin only)
 */
router.get(
    '/:id',
    authenticate,
    authorizeAdmin,
    [validators.intParam('id'), validate],
    userController.getUserById
);

/**
 * @route   POST /api/users
 * @desc    Create new user
 * @access  Private (Admin only)
 */
router.post(
    '/',
    authenticate,
    authorizeAdmin,
    [
        validators.email(),
        validators.password(),
        validators.name(),
        body('empId')
            .if((value, { req }) => req.body.role === 'EMPLOYEE')
            .notEmpty()
            .withMessage('Employee ID is required')
            .isInt({ min: 1 })
            .withMessage('Employee ID must be a positive integer'),
        body('role')
            .isIn(['SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'EMPLOYEE'])
            .withMessage('Invalid role'),
        body('departmentId')
            .optional({ checkFalsy: true })
            .isUUID()
            .withMessage('Invalid department ID'),
        validate,
    ],
    userController.createUser
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private (Admin only)
 */
router.put(
    '/:id',
    authenticate,
    authorizeAdmin,
    [
        validators.intParam('id'),
        validators.optionalString('name', 100),
        body('empId')
            .optional({ checkFalsy: true })
            .isInt({ min: 1 })
            .withMessage('Employee ID must be a positive integer'),
        body('role')
            .optional()
            .isIn(['SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'EMPLOYEE'])
            .withMessage('Invalid role'),
        body('departmentId')
            .optional({ checkFalsy: true })
            .isUUID()
            .withMessage('Invalid department ID'),
        body('isActive')
            .optional()
            .isBoolean()
            .withMessage('isActive must be boolean'),
        validate,
    ],
    userController.updateUser
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user (soft delete)
 * @access  Private (Super Admin only)
 */
router.delete(
    '/:id',
    authenticate,
    authorizeSuperAdmin,
    [validators.intParam('id'), validate],
    userController.deleteUser
);

/**
 * @route   GET /api/users/department/:departmentId
 * @desc    Get users by department
 * @access  Private (Admin only)
 */
router.get(
    '/department/:departmentId',
    authenticate,
    authorizeAdmin,
    [validators.uuid('departmentId'), validate],
    userController.getUsersByDepartment
);

/**
 * @route   PUT /api/users/:id/password
 * @desc    Change user password
 * @access  Private (Own account only)
 */
router.put(
    '/:id/password',
    authenticate,
    [
        validators.intParam('id'),
        body('oldPassword').notEmpty().withMessage('Current password is required'),
        validators.password().withMessage('New password must meet requirements'),
        validate,
    ],
    userController.changePassword
);

module.exports = router;
