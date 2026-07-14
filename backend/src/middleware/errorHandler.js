const logger = require('../utils/logger');

/**
 * Centralized error handling middleware
 * Catches all errors and sends appropriate response
 * Never exposes stack traces to client in production
 */
const errorHandler = (err, req, res, next) => {
    // Log error details
    logger.error('Error occurred:', {
        message: err.message,
        stack: err.stack,
        url: req.originalUrl,
        method: req.method,
        ip: req.ip,
        userId: req.user?.id,
    });

    // Default error status and message
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal server error';

    // Handle specific error types
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Validation error';
    }

    if (err.name === 'UnauthorizedError') {
        statusCode = 401;
        message = 'Unauthorized access';
    }

    if (err.code === 'P2002') {
        // Prisma unique constraint violation
        statusCode = 409;
        message = 'Resource already exists';
    }

    if (err.code === 'P2025') {
        // Prisma record not found
        statusCode = 404;
        message = 'Resource not found';
    }

    // Send error response
    const response = {
        success: false,
        message,
    };

    // Include error details only in development
    if (process.env.NODE_ENV === 'development') {
        response.error = err.message;
        response.stack = err.stack;
    }

    res.status(statusCode).json(response);
};

/**
 * 404 Not Found handler
 * Should be placed after all routes
 */
const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
};

module.exports = {
    errorHandler,
    notFoundHandler,
};
