const prisma = require('../config/database');
const auditService = require('./auditService');
const emailService = require('./emailService');
const { ACTION_TYPES, TICKET_STATUS, STATUS_TRANSITIONS, ROLES } = require('../utils/constants');
const logger = require('../utils/logger');

/**
 * Ticket Service
 * Core business logic for ticket management
 */
class TicketService {
    /**
     * Generate unique ticket number
     * Format: WRLDC-YYYY-Mon-NNN (e.g., WRLDC-2026-Jan-001)
     * Counter resets every month
     */
    async generateTicketNumber() {
        const now = new Date();
        const year = now.getFullYear();
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const month = monthNames[now.getMonth()];

        // Get count of tickets created this month
        const startOfMonth = new Date(year, now.getMonth(), 1);
        const endOfMonth = new Date(year, now.getMonth() + 1, 0, 23, 59, 59, 999);

        const count = await prisma.ticket.count({
            where: {
                createdAt: {
                    gte: startOfMonth,
                    lte: endOfMonth,
                },
            },
        });

        const number = String(count + 1).padStart(3, '0');
        return `WRLDC-${year}-${month}-${number}`;
    }

    /**
     * Create new ticket
     */
    async createTicket(ticketData, createdBy, req) {
        const { subject, description, categoryId, departmentId, priority } = ticketData;

        // Generate ticket number
        const ticketNumber = await this.generateTicketNumber();

        // Get category to validate it exists
        const category = await prisma.category.findUnique({
            where: { id: categoryId },
            include: { department: true },
        });

        if (!category) {
            throw new Error('Category not found');
        }

        // Use provided departmentId or fall back to category's department
        const finalDepartmentId = departmentId || category.departmentId;

        // Create ticket
        const ticket = await prisma.ticket.create({
            data: {
                ticketNumber,
                subject,
                description,
                status: TICKET_STATUS.SUBMITTED,
                priority: priority || 'MEDIUM',
                departmentId: finalDepartmentId,
                categoryId,
                createdBy: createdBy.empId,
            },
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
            },
        });

        // Create ticket history entry
        await prisma.ticketHistory.create({
            data: {
                ticketId: ticket.id,
                action: 'CREATED',
                fieldName: 'status',
                previousValue: null,
                newValue: TICKET_STATUS.SUBMITTED,
                performedBy: createdBy.empId,
            },
        });

        // Log ticket creation
        await auditService.createAuditLog(
            {
                userId: createdBy.empId,
                action: ACTION_TYPES.CREATE_TICKET,
                targetId: ticket.id,
                description: `Created ticket: ${ticket.ticketNumber} - ${ticket.subject}`,
            },
            req
        );

        // Send email to Department Admin
        const departmentAdmins = await prisma.user.findMany({
            where: {
                departmentId,
                role: ROLES.DEPARTMENT_ADMIN,
                isActive: true,
            },
        });

        for (const admin of departmentAdmins) {
            await emailService.sendTicketSubmittedEmail(ticket, admin);
        }

        logger.info('Ticket created', { ticketId: ticket.id, ticketNumber: ticket.ticketNumber });

        return ticket;
    }

    /**
     * Assign ticket to employee
     */
    async assignTicket(ticketId, assigneeId, assignedBy, req) {
        // Get ticket
        const ticket = await prisma.ticket.findUnique({
            where: { id: ticketId },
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
            },
        });

        if (!ticket) {
            throw new Error('Ticket not found');
        }
        const parsedAssigneeId = parseInt(assigneeId, 10);

        // Get assignee
        const assignee = await prisma.user.findUnique({
            where: { empId: parsedAssigneeId },
        });

        if (!assignee) {
            throw new Error('Assignee not found');
        }

        // Validate assignee is not the ticket creator
        if (parsedAssigneeId === ticket.createdBy) {
            throw new Error('Cannot assign ticket to the person who created it');
        }

        // Validate assignee is in same department
        if (assignee.departmentId !== ticket.departmentId) {
            throw new Error('Can only assign tickets to employees in the same department');
        }

        // Validate status transition
        if (ticket.status !== TICKET_STATUS.SUBMITTED && ticket.status !== TICKET_STATUS.REJECTED) {
            throw new Error('Can only assign tickets with SUBMITTED or REJECTED status');
        }

        // Update ticket
        const updatedTicket = await prisma.ticket.update({
            where: { id: ticketId },
            data: {
                assignedTo: parsedAssigneeId,
                status: TICKET_STATUS.ASSIGNED,
                rejectionReason: null,
            },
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

        // Create ticket history
        await prisma.ticketHistory.createMany({
            data: [
                {
                    ticketId,
                    action: 'ASSIGNED',
                    fieldName: 'assignedTo',
                    previousValue: null,
                    newValue: assignee.name,
                    performedBy: assignedBy.empId,
                },
                {
                    ticketId,
                    action: 'STATUS_CHANGE',
                    fieldName: 'status',
                    previousValue: ticket.status,
                    newValue: TICKET_STATUS.ASSIGNED,
                    performedBy: assignedBy.empId,
                },
            ],
        });

        // Log assignment
        await auditService.createAuditLog(
            {
                userId: assignedBy.empId,
                action: ACTION_TYPES.ASSIGN_TICKET,
                targetId: ticketId,
                description: `Assigned ticket ${ticket.ticketNumber} to ${assignee.name}`,
            },
            req
        );

        // Send email to assignee
        await emailService.sendTicketAssignedEmail(updatedTicket, assignee, assignedBy);

        logger.info('Ticket assigned', { ticketId, assigneeId, assignedBy: assignedBy.empId });

        return updatedTicket;
    }

    /**
     * Reassign ticket to different employee
     */
    async reassignTicket(ticketId, newAssigneeId, reassignedBy, reason, req) {
        // Get ticket with current assignee
        const ticket = await prisma.ticket.findUnique({
            where: { id: ticketId },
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

        if (!ticket) {
            throw new Error('Ticket not found');
        }

        if (!ticket.assignedTo) {
            throw new Error('Ticket is not currently assigned');
        }

        const previousAssignee = ticket.assignee;
        const parsedNewAssigneeId = parseInt(newAssigneeId, 10);

        // Get new assignee
        const newAssignee = await prisma.user.findUnique({
            where: { empId: parsedNewAssigneeId },
        });

        if (!newAssignee) {
            throw new Error('New assignee not found');
        }

        // Validate new assignee is not the ticket creator
        if (parsedNewAssigneeId === ticket.createdBy) {
            throw new Error('Cannot assign ticket to the person who created it');
        }

        // Validate new assignee is in same department
        if (newAssignee.departmentId !== ticket.departmentId) {
            throw new Error('Can only reassign to employees in the same department');
        }

        // Update ticket
        const updatedTicket = await prisma.ticket.update({
            where: { id: ticketId },
            data: {
                assignedTo: parsedNewAssigneeId,
                status: TICKET_STATUS.ASSIGNED,
                rejectionReason: null,
            },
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

        // Create ticket history
        const historyEntries = [
            {
                ticketId,
                action: 'REASSIGNED',
                fieldName: 'assignedTo',
                previousValue: ticket.assignedTo ? String(ticket.assignedTo) : null,
                newValue: newAssignee.name,
                performedBy: reassignedBy.empId,
                reason,
            }
        ];

        // Add status change history if moving from REJECTED to ASSIGNED
        if (ticket.status !== TICKET_STATUS.ASSIGNED) {
            historyEntries.push({
                ticketId,
                action: 'STATUS_CHANGE',
                fieldName: 'status',
                previousValue: ticket.status,
                newValue: TICKET_STATUS.ASSIGNED,
                performedBy: reassignedBy.empId,
                reason,
            });
        }

        await prisma.ticketHistory.createMany({
            data: historyEntries,
        });

        // Log reassignment
        await auditService.createAuditLog(
            {
                userId: reassignedBy.empId,
                action: ACTION_TYPES.REASSIGN_TICKET,
                targetId: ticketId,
                description: `Reassigned ticket ${ticket.ticketNumber} from ${previousAssignee.name} to ${newAssignee.name}`,
            },
            req
        );

        // Send emails to both employees
        await emailService.sendTicketReassignedEmail(
            updatedTicket,
            newAssignee,
            previousAssignee,
            reassignedBy,
            reason
        );

        logger.info('Ticket reassigned', { ticketId, newAssigneeId, previousAssigneeId: ticket.assignedTo });

        return updatedTicket;
    }

    /**
     * Update ticket status
     */
    async updateTicketStatus(ticketId, newStatus, updatedBy, comment, req) {
        // Get ticket
        const ticket = await prisma.ticket.findUnique({
            where: { id: ticketId },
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

        if (!ticket) {
            throw new Error('Ticket not found');
        }

        const oldStatus = ticket.status;

        // Validate status transition
        if (!STATUS_TRANSITIONS[oldStatus]?.includes(newStatus)) {
            throw new Error(`Invalid status transition from ${oldStatus} to ${newStatus}`);
        }

        // Validate permissions for status change
        if (updatedBy.role === ROLES.EMPLOYEE) {
            // Employees can only update their assigned tickets
            if (ticket.assignedTo !== updatedBy.empId) {
                throw new Error('You can only update status of tickets assigned to you');
            }

            // Employees can only move to IN_PROGRESS or RESOLVED
            if (![TICKET_STATUS.IN_PROGRESS, TICKET_STATUS.RESOLVED].includes(newStatus)) {
                throw new Error('You can only change status to IN_PROGRESS or RESOLVED');
            }
        }

        // Prepare update data
        const updateData = { status: newStatus };

        if (newStatus === TICKET_STATUS.RESOLVED && !ticket.resolvedAt) {
            updateData.resolvedAt = new Date();
        }

        if (newStatus === TICKET_STATUS.CLOSED && !ticket.closedAt) {
            updateData.closedAt = new Date();
        }

        if (comment) {
            updateData.adminReply = comment;
        }

        // If moving away from REJECTED status, clear rejectionReason
        if (newStatus !== TICKET_STATUS.REJECTED) {
            updateData.rejectionReason = null;
        }

        // Update ticket
        const updatedTicket = await prisma.ticket.update({
            where: { id: ticketId },
            data: updateData,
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

        // Create ticket history
        await prisma.ticketHistory.create({
            data: {
                ticketId,
                action: 'STATUS_CHANGE',
                fieldName: 'status',
                previousValue: oldStatus,
                newValue: newStatus,
                performedBy: updatedBy.empId,
                reason: comment,
            },
        });

        // Log status update
        const actionType = newStatus === TICKET_STATUS.CLOSED
            ? ACTION_TYPES.CLOSE_TICKET
            : ACTION_TYPES.UPDATE_TICKET_STATUS;

        await auditService.createAuditLog(
            {
                userId: updatedBy.empId,
                action: actionType,
                targetId: ticketId,
                description: `Updated ticket ${ticket.ticketNumber} status from ${oldStatus} to ${newStatus}`,
            },
            req
        );

        // Send email to ticket creator
        await emailService.sendStatusChangedEmail(
            updatedTicket,
            ticket.creator,
            updatedBy,
            oldStatus,
            newStatus,
            comment
        );

        logger.info('Ticket status updated', { ticketId, oldStatus, newStatus });

        return updatedTicket;
    }

    /**
     * Reject ticket
     */
    async rejectTicket(ticketId, rejectedBy, reason, req) {
        if (!reason) {
            throw new Error('Rejection reason is required');
        }

        // Get ticket
        const ticket = await prisma.ticket.findUnique({
            where: { id: ticketId },
            include: {
                creator: {
                    select: {
                        empId: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!ticket) {
            throw new Error('Ticket not found');
        }

        // Validate permissions
        if (rejectedBy.role === ROLES.EMPLOYEE) {
            if (ticket.assignedTo !== rejectedBy.empId) {
                throw new Error('You can only provide a closing remark for tickets assigned to you');
            }
        }

        const oldStatus = ticket.status;

        // Update ticket
        const updatedTicket = await prisma.ticket.update({
            where: { id: ticketId },
            data: {
                status: TICKET_STATUS.REJECTED,
                rejectionReason: reason,
            },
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
            },
        });

        // Create ticket history
        await prisma.ticketHistory.create({
            data: {
                ticketId,
                action: 'REJECTED',
                fieldName: 'status',
                previousValue: oldStatus,
                newValue: TICKET_STATUS.REJECTED,
                performedBy: rejectedBy.empId,
                reason,
            },
        });

        // Log rejection
        await auditService.createAuditLog(
            {
                userId: rejectedBy.empId,
                action: ACTION_TYPES.REJECT_TICKET,
                targetId: ticketId,
                description: `Sent back ticket ${ticket.ticketNumber}: ${reason}`,
            },
            req
        );

        // Send email to creator
        await emailService.sendTicketRejectedEmail(updatedTicket, ticket.creator, rejectedBy, reason);

        logger.info('Ticket rejected', { ticketId, reason });

        return updatedTicket;
    }

    /**
     * Update ticket priority
     */
    async updateTicketPriority(ticketId, newPriority, updatedBy, req) {
        const ticket = await prisma.ticket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            throw new Error('Ticket not found');
        }

        const oldPriority = ticket.priority;

        const updatedTicket = await prisma.ticket.update({
            where: { id: ticketId },
            data: { priority: newPriority },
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

        // Create ticket history
        await prisma.ticketHistory.create({
            data: {
                ticketId,
                action: 'PRIORITY_CHANGE',
                fieldName: 'priority',
                previousValue: oldPriority,
                newValue: newPriority,
                performedBy: updatedBy.empId,
            },
        });

        // Log priority update
        await auditService.createAuditLog(
            {
                userId: updatedBy.empId,
                action: ACTION_TYPES.UPDATE_TICKET_PRIORITY,
                targetId: ticketId,
                description: `Updated ticket ${ticket.ticketNumber} priority from ${oldPriority} to ${newPriority}`,
            },
            req
        );

        logger.info('Ticket priority updated', { ticketId, oldPriority, newPriority });

        return updatedTicket;
    }

    /**
     * Get tickets with filters and pagination
     */
    async getTickets(filters = {}, user, page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const where = {};

        // Role-based filtering
        if (user.role === ROLES.EMPLOYEE) {
            // Employees see tickets created by them OR assigned to them
            where.OR = [
                { createdBy: user.empId },
                { assignedTo: user.empId },
            ];
        } else if (user.role === ROLES.DEPARTMENT_ADMIN) {
            // Department Admin sees only their department's tickets
            where.departmentId = user.departmentId;
        }
        // Super Admin sees all tickets (no filter)

        // Apply additional filters
        if (filters.status) {
            where.status = filters.status;
        }

        if (filters.priority) {
            where.priority = filters.priority;
        }

        if (filters.departmentId && user.role === ROLES.SUPER_ADMIN) {
            where.departmentId = filters.departmentId;
        }

        if (filters.categoryId) {
            where.categoryId = filters.categoryId;
        }

        if (filters.assignedTo) {
            where.assignedTo = filters.assignedTo;
        }

        if (filters.search) {
            where.OR = [
                { ticketNumber: { contains: filters.search, mode: 'insensitive' } },
                { subject: { contains: filters.search, mode: 'insensitive' } },
                { description: { contains: filters.search, mode: 'insensitive' } },
            ];
        }

        if (filters.startDate || filters.endDate) {
            where.createdAt = {};
            if (filters.startDate) {
                where.createdAt.gte = new Date(filters.startDate);
            }
            if (filters.endDate) {
                where.createdAt.lte = new Date(filters.endDate);
            }
        }

        const [tickets, total] = await Promise.all([
            prisma.ticket.findMany({
                where,
                include: {
                    department: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    category: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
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
                    _count: {
                        select: {
                            attachments: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.ticket.count({ where }),
        ]);

        return {
            data: tickets,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get ticket by ID
     */
    async getTicketById(ticketId, user) {
        const ticket = await prisma.ticket.findUnique({
            where: { id: ticketId },
            include: {
                department: true,
                category: true,
                creator: {
                    select: {
                        empId: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
                assignee: {
                    select: {
                        empId: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
                attachments: true,
                history: {
                    include: {
                        performer: {
                            select: {
                                empId: true,
                                name: true,
                                role: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 50,
                },
            },
        });

        if (!ticket) {
            throw new Error('Ticket not found');
        }

        // Validate access
        if (user.role === ROLES.EMPLOYEE) {
            if (ticket.createdBy !== user.empId && ticket.assignedTo !== user.empId) {
                throw new Error('You do not have permission to view this ticket');
            }
        } else if (user.role === ROLES.DEPARTMENT_ADMIN) {
            if (ticket.departmentId !== user.departmentId) {
                throw new Error('You can only view tickets in your department');
            }
        }

        return ticket;
    }

    /**
     * Get ticket history
     */
    async getTicketHistory(ticketId) {
        const history = await prisma.ticketHistory.findMany({
            where: { ticketId },
            include: {
                performer: {
                    select: {
                        empId: true,
                        name: true,
                        role: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return history;
    }
}

module.exports = new TicketService();
