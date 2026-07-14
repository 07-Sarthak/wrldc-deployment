const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const authenticate = require('../middleware/auth');
const { authorizeAll, authorizeAdmin } = require('../middleware/authorize');
const fileService = require('../services/fileService');
const { body, param } = require('express-validator');
const { validate, validators } = require('../utils/validators');

/**
 * @route   GET /api/tickets
 * @desc    Get all tickets (with filters and pagination)
 * @access  Private (All roles)
 */
router.get('/', authenticate, authorizeAll, ticketController.getTickets);

/**
 * @route   GET /api/tickets/:id
 * @desc    Get ticket by ID
 * @access  Private (All roles)
 */
router.get(
    '/:id',
    authenticate,
    authorizeAll,
    [validators.uuid('id'), validate],
    ticketController.getTicketById
);

/**
 * @route   POST /api/tickets
 * @desc    Create new ticket
 * @access  Private (All roles)
 */
router.post(
    '/',
    authenticate,
    authorizeAll,
    fileService.getUploadMiddleware('files'),
    [
        body('subject')
            .trim()
            .isLength({ min: 5, max: 200 })
            .withMessage('Subject must be between 5 and 200 characters'),
        body('description')
            .trim()
            .isLength({ min: 10, max: 2000 })
            .withMessage('Description must be between 10 and 2000 characters'),
        body('categoryId')
            .isUUID()
            .withMessage('Invalid category ID'),
        body('departmentId')
            .isUUID()
            .withMessage('Invalid department ID'),
        body('priority')
            .isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
            .withMessage('Invalid priority'),
        validate,
    ],
    ticketController.createTicket
);

/**
 * @route   PUT /api/tickets/:id/assign
 * @desc    Assign ticket to employee
 * @access  Private (Admin only)
 */
router.put(
    '/:id/assign',
    authenticate,
    authorizeAdmin,
    [
        validators.uuid('id'),
        validators.empId('assigneeId'),
        validate,
    ],
    ticketController.assignTicket
);

/**
 * @route   PUT /api/tickets/:id/reassign
 * @desc    Reassign ticket to different employee
 * @access  Private (Admin only)
 */
router.put(
    '/:id/reassign',
    authenticate,
    authorizeAdmin,
    [
        validators.uuid('id'),
        validators.empId('assigneeId'),
        body('reason')
            .trim()
            .isLength({ min: 5, max: 500 })
            .withMessage('Reason must be between 5 and 500 characters'),
        validate,
    ],
    ticketController.reassignTicket
);

/**
 * @route   PUT /api/tickets/:id/status
 * @desc    Update ticket status
 * @access  Private (All roles)
 */
router.put(
    '/:id/status',
    authenticate,
    authorizeAll,
    [
        validators.uuid('id'),
        body('status')
            .isIn(['SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'])
            .withMessage('Invalid status'),
        validators.optionalString('comment', 1000),
        validate,
    ],
    ticketController.updateStatus
);

/**
 * @route   PUT /api/tickets/:id/reject
 * @desc    Reject ticket
 * @access  Private (Admin only)
 */
router.put(
    '/:id/reject',
    authenticate,
    authorizeAll,
    [
        validators.uuid('id'),
        body('reason')
            .trim()
            .isLength({ min: 10, max: 500 })
            .withMessage('Rejection reason must be between 10 and 500 characters'),
        validate,
    ],
    ticketController.rejectTicket
);

/**
 * @route   PUT /api/tickets/:id/priority
 * @desc    Update ticket priority
 * @access  Private (Admin only)
 */
router.put(
    '/:id/priority',
    authenticate,
    [
        validators.uuid('id'),
        body('priority')
            .isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
            .withMessage('Invalid priority'),
        validate,
    ],
    ticketController.updatePriority
);

/**
 * @route   POST /api/tickets/:id/reply
 * @desc    Add admin reply to ticket
 * @access  Private (Admin only)
 */
router.post(
    '/:id/reply',
    authenticate,
    [
        validators.uuid('id'),
        body('reply')
            .trim()
            .isLength({ min: 5, max: 2000 })
            .withMessage('Reply must be between 5 and 2000 characters'),
        validate,
    ],
    ticketController.addReply
);

/**
 * @route   GET /api/tickets/:id/history
 * @desc    Get ticket history
 * @access  Private (All roles)
 */
router.get(
    '/:id/history',
    authenticate,
    authorizeAll,
    [validators.uuid('id'), validate],
    ticketController.getHistory
);

/**
 * @route   GET /api/tickets/:id/attachments/:attachmentId
 * @desc    Download attachment
 * @access  Private (All roles)
 */
router.get(
    '/:id/attachments/:attachmentId',
    authenticate,
    authorizeAll,
    [
        validators.uuid('id'),
        validators.uuid('attachmentId'),
        validate,
    ],
    ticketController.downloadAttachment
);

module.exports = router;
