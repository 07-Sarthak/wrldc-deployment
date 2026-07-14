const ticketService = require('../services/ticketService');
const fileService = require('../services/fileService');
const prisma = require('../config/database');
const auditService = require('../services/auditService');
const { ACTION_TYPES } = require('../utils/constants');

/**
 * Ticket Controller
 * Handles HTTP requests for ticket management
 */
class TicketController {
    /**
     * Get all tickets
     * GET /api/tickets
     */
    async getTickets(req, res, next) {
        try {
            const {
                status,
                priority,
                departmentId,
                categoryId,
                assignedTo,
                search,
                startDate,
                endDate,
                page,
                limit,
            } = req.query;

            const filters = {};
            if (status) filters.status = status;
            if (priority) filters.priority = priority;
            if (departmentId) filters.departmentId = departmentId;
            if (categoryId) filters.categoryId = categoryId;
            if (assignedTo) filters.assignedTo = assignedTo;
            if (search) filters.search = search;
            if (startDate) filters.startDate = startDate;
            if (endDate) filters.endDate = endDate;

            const result = await ticketService.getTickets(
                filters,
                req.user,
                parseInt(page) || 1,
                parseInt(limit) || 20
            );

            res.json({
                success: true,
                ...result,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get ticket by ID
     * GET /api/tickets/:id
     */
    async getTicketById(req, res, next) {
        try {
            const { id } = req.params;

            const ticket = await ticketService.getTicketById(id, req.user);

            res.json({
                success: true,
                data: ticket,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create new ticket
     * POST /api/tickets
     */
    async createTicket(req, res, next) {
        try {
            const ticketData = req.body;

            // Handle file uploads if present
            const files = req.files || [];

            // Validate files
            const fileValidation = fileService.validateFiles(files);
            if (!fileValidation.valid) {
                return res.status(400).json({
                    success: false,
                    message: fileValidation.error,
                });
            }

            // Create ticket
            const ticket = await ticketService.createTicket(ticketData, req.user, req);

            // Save file attachments if any
            if (files.length > 0) {
                const attachments = await Promise.all(
                    files.map((file) =>
                        prisma.attachment.create({
                            data: {
                                ticketId: ticket.id,
                                originalName: file.originalname,
                                storedName: file.filename,
                                mimeType: file.mimetype,
                                size: file.size,
                                uploadedBy: String(req.user.empId),
                            },
                        })
                    )
                );

                // Log file uploads
                await auditService.createAuditLog(
                    {
                        userId: req.user.empId,
                        action: ACTION_TYPES.UPLOAD_ATTACHMENT,
                        targetId: ticket.id,
                        description: `Uploaded ${files.length} file(s) to ticket ${ticket.ticketNumber}`,
                    },
                    req
                );

                ticket.attachments = attachments;
            }

            res.status(201).json({
                success: true,
                message: 'Ticket created successfully',
                data: ticket,
            });
        } catch (error) {
            // Clean up uploaded files if ticket creation fails
            if (req.files) {
                req.files.forEach((file) => {
                    fileService.deleteFile(file.filename);
                });
            }
            next(error);
        }
    }

    /**
     * Assign ticket
     * PUT /api/tickets/:id/assign
     */
    async assignTicket(req, res, next) {
        try {
            const { id } = req.params;
            const { assigneeId } = req.body;

            const ticket = await ticketService.assignTicket(id, assigneeId, req.user, req);

            res.json({
                success: true,
                message: 'Ticket assigned successfully',
                data: ticket,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Reassign ticket
     * PUT /api/tickets/:id/reassign
     */
    async reassignTicket(req, res, next) {
        try {
            const { id } = req.params;
            const { assigneeId, reason } = req.body;

            const ticket = await ticketService.reassignTicket(id, assigneeId, req.user, reason, req);

            res.json({
                success: true,
                message: 'Ticket reassigned successfully',
                data: ticket,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update ticket status
     * PUT /api/tickets/:id/status
     */
    async updateStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { status, comment } = req.body;

            const ticket = await ticketService.updateTicketStatus(id, status, req.user, comment, req);

            res.json({
                success: true,
                message: 'Ticket status updated successfully',
                data: ticket,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Reject ticket
     * PUT /api/tickets/:id/reject
     */
    async rejectTicket(req, res, next) {
        try {
            const { id } = req.params;
            const { reason } = req.body;

            const ticket = await ticketService.rejectTicket(id, req.user, reason, req);

            res.json({
                success: true,
                message: 'Ticket sent back',
                data: ticket,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update ticket priority
     * PUT /api/tickets/:id/priority
     */
    async updatePriority(req, res, next) {
        try {
            const { id } = req.params;
            const { priority } = req.body;

            const ticket = await ticketService.updateTicketPriority(id, priority, req.user, req);

            res.json({
                success: true,
                message: 'Ticket priority updated successfully',
                data: ticket,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Add admin reply
     * POST /api/tickets/:id/reply
     */
    async addReply(req, res, next) {
        try {
            const { id } = req.params;
            const { reply } = req.body;

            const ticket = await prisma.ticket.update({
                where: { id },
                data: { adminReply: reply },
                include: {
                    department: true,
                    category: true,
                    creator: {
                        select: {
                            empId: true,
                            name: true,
                            email: true,
                        },
                    },
                    assignee: {
                        select: {
                            empId: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });

            // Log admin reply
            await auditService.createAuditLog(
                {
                    userId: req.user.empId,
                    action: ACTION_TYPES.ADD_ADMIN_REPLY,
                    targetId: id,
                    description: `Added reply to ticket ${ticket.ticketNumber}`,
                },
                req
            );

            res.json({
                success: true,
                message: 'Reply added successfully',
                data: ticket,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get ticket history
     * GET /api/tickets/:id/history
     */
    async getHistory(req, res, next) {
        try {
            const { id } = req.params;

            const history = await ticketService.getTicketHistory(id);

            res.json({
                success: true,
                data: history,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Download attachment
     * GET /api/tickets/:id/attachments/:attachmentId
     */
    async downloadAttachment(req, res, next) {
        try {
            const { id, attachmentId } = req.params;

            // Get attachment
            const attachment = await prisma.attachment.findUnique({
                where: { id: attachmentId },
                include: {
                    ticket: true,
                },
            });

            if (!attachment) {
                return res.status(404).json({
                    success: false,
                    message: 'Attachment not found',
                });
            }

            // Validate access to ticket
            await ticketService.getTicketById(id, req.user);

            // Check if file exists
            if (!fileService.fileExists(attachment.storedName)) {
                return res.status(404).json({
                    success: false,
                    message: 'File not found',
                });
            }

            // Send file
            const filePath = fileService.getFilePath(attachment.storedName);
            res.download(filePath, attachment.originalName);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new TicketController();
