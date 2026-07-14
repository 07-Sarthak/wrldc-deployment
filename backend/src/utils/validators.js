const { body, param, query, validationResult } = require('express-validator');

// Validation middleware to check for errors
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array(),
        });
    }
    next();
};

// Common validation rules
const validators = {
    // Email validation
    email: () =>
        body('email')
            .trim()
            .isEmail()
            .withMessage('Invalid email address')
            .normalizeEmail(),

    // Identifier validation (email or employee ID)
    identifier: () =>
        body('email')
            .trim()
            .notEmpty()
            .withMessage('Email or Employee ID is required'),

    // Password validation
    password: () =>
        body('password')
            .isLength({ min: 8 })
            .withMessage('Password must be at least 8 characters long')
            .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
            .withMessage('Password must contain uppercase, lowercase, number, and special character'),

    // Name validation
    name: () =>
        body('name')
            .trim()
            .isLength({ min: 2, max: 100 })
            .withMessage('Name must be between 2 and 100 characters')
            .matches(/^[a-zA-Z\s]+$/)
            .withMessage('Name can only contain letters and spaces'),

    // UUID validation
    uuid: (field = 'id') =>
        param(field)
            .isUUID()
            .withMessage(`Invalid ${field} format`),

    // Required field
    required: (field) =>
        body(field)
            .notEmpty()
            .withMessage(`${field} is required`),

    // Integer parameter validation
    intParam: (field = 'id') =>
        param(field)
            .isInt()
            .withMessage(`Invalid ${field} format, must be an integer`),


    // Optional string
    optionalString: (field, maxLength = 500) =>
        body(field)
            .optional()
            .trim()
            .isLength({ max: maxLength })
            .withMessage(`${field} must not exceed ${maxLength} characters`),

    // Pagination
    pagination: () => [
        query('page')
            .optional()
            .isInt({ min: 1 })
            .withMessage('Page must be a positive integer'),
        query('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Limit must be between 1 and 100'),
    ],

    // Employee ID validation (Int)
    empId: (field = 'empId') =>
        body(field)
            .isInt()
            .withMessage(`Invalid ${field} format, must be an integer`),
};

module.exports = {
    validate,
    validators,
};
