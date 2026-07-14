const prisma = require('../config/database');
const { ROLES, TICKET_STATUS } = require('../utils/constants');

/**
 * Dashboard Service
 * Provides statistics and analytics for role-based dashboards
 */
class DashboardService {
    /**
     * Get Super Admin dashboard statistics
     */
    async getSuperAdminStats() {
        // Total counts
        const [totalTickets, totalUsers, totalDepartments, totalCategories] = await Promise.all([
            prisma.ticket.count(),
            prisma.user.count({ where: { isActive: true } }),
            prisma.department.count({ where: { isActive: true } }),
            prisma.category.count({ where: { isActive: true } }),
        ]);

        // Tickets by status
        const ticketsByStatus = await prisma.ticket.groupBy({
            by: ['status'],
            _count: true,
        });

        // Tickets by priority
        const ticketsByPriority = await prisma.ticket.groupBy({
            by: ['priority'],
            _count: true,
        });

        // Tickets by department
        const ticketsByDepartment = await prisma.ticket.groupBy({
            by: ['departmentId'],
            _count: true,
        });

        // Get department names
        const departments = await prisma.department.findMany({
            select: { id: true, name: true },
        });

        const departmentMap = {};
        departments.forEach((dept) => {
            departmentMap[dept.id] = dept.name;
        });

        const ticketsByDepartmentWithNames = ticketsByDepartment.map((item) => ({
            departmentId: item.departmentId,
            departmentName: departmentMap[item.departmentId] || 'Unknown',
            count: item._count,
        }));

        // Tickets created this month vs last month
        const now = new Date();
        const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

        const [ticketsThisMonth, ticketsLastMonth] = await Promise.all([
            prisma.ticket.count({
                where: {
                    createdAt: {
                        gte: firstDayThisMonth,
                    },
                },
            }),
            prisma.ticket.count({
                where: {
                    createdAt: {
                        gte: firstDayLastMonth,
                        lt: firstDayThisMonth,
                    },
                },
            }),
        ]);

        // Average resolution time (in hours)
        const resolvedTickets = await prisma.ticket.findMany({
            where: {
                status: { in: [TICKET_STATUS.RESOLVED, TICKET_STATUS.CLOSED] },
                resolvedAt: { not: null },
            },
            select: {
                createdAt: true,
                resolvedAt: true,
            },
        });

        let avgResolutionTime = 0;
        if (resolvedTickets.length > 0) {
            const totalTime = resolvedTickets.reduce((sum, ticket) => {
                const diff = ticket.resolvedAt.getTime() - ticket.createdAt.getTime();
                return sum + diff;
            }, 0);
            avgResolutionTime = Math.round(totalTime / resolvedTickets.length / (1000 * 60 * 60)); // Convert to hours
        }

        // Recent activity (last 10 audit logs)
        const recentActivity = await prisma.auditLog.findMany({
            take: 10,
            orderBy: { timestamp: 'desc' },
            include: {
                user: {
                    select: {
                        empId: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return {
            totalTickets,
            totalUsers,
            totalDepartments,
            totalCategories,
            ticketsByStatus: ticketsByStatus.map((item) => ({
                status: item.status,
                count: item._count,
            })),
            ticketsByPriority: ticketsByPriority.map((item) => ({
                priority: item.priority,
                count: item._count,
            })),
            ticketsByDepartment: ticketsByDepartmentWithNames,
            ticketsThisMonth,
            ticketsLastMonth,
            avgResolutionTimeHours: avgResolutionTime,
            recentActivity,
        };
    }

    /**
     * Get Department Admin dashboard statistics
     */
    async getDepartmentAdminStats(departmentId) {
        // Total tickets in department
        const totalTickets = await prisma.ticket.count({
            where: { departmentId },
        });

        // Tickets by status (department-specific)
        const ticketsByStatus = await prisma.ticket.groupBy({
            by: ['status'],
            where: { departmentId },
            _count: true,
        });

        // Tickets by priority (department-specific)
        const ticketsByPriority = await prisma.ticket.groupBy({
            by: ['priority'],
            where: { departmentId },
            _count: true,
        });

        // Unassigned tickets count
        const unassignedTickets = await prisma.ticket.count({
            where: {
                departmentId,
                status: TICKET_STATUS.SUBMITTED,
                assignedTo: null,
            },
        });

        // Tickets assigned to each employee
        const ticketsByEmployee = await prisma.ticket.groupBy({
            by: ['assignedTo'],
            where: {
                departmentId,
                assignedTo: { not: null },
                status: { notIn: [TICKET_STATUS.CLOSED, TICKET_STATUS.REJECTED] },
            },
            _count: true,
        });

        // Get employee names
        const employeeIds = ticketsByEmployee.map((item) => item.assignedTo).filter(Boolean);
        const employees = await prisma.user.findMany({
            where: { empId: { in: employeeIds } },
            select: { empId: true, name: true },
        });

        const employeeMap = {};
        employees.forEach((emp) => {
            employeeMap[emp.empId] = emp.name;
        });

        const ticketsByEmployeeWithNames = ticketsByEmployee.map((item) => ({
            employeeId: item.assignedTo,
            employeeName: employeeMap[item.assignedTo] || 'Unknown',
            count: item._count,
        }));

        // Recent tickets (last 10)
        const recentTickets = await prisma.ticket.findMany({
            where: { departmentId },
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
                creator: {
                    select: {
                        empId: true,
                        name: true,
                    },
                },
                assignee: {
                    select: {
                        empId: true,
                        name: true,
                    },
                },
                category: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        // Average response time (time from submission to assignment)
        const assignedTickets = await prisma.ticket.findMany({
            where: {
                departmentId,
                status: { not: TICKET_STATUS.SUBMITTED },
                assignedTo: { not: null },
            },
            include: {
                history: {
                    where: {
                        action: 'ASSIGNED',
                    },
                    orderBy: {
                        createdAt: 'asc',
                    },
                    take: 1,
                },
            },
        });

        let avgResponseTime = 0;
        const ticketsWithAssignment = assignedTickets.filter((t) => t.history.length > 0);
        if (ticketsWithAssignment.length > 0) {
            const totalTime = ticketsWithAssignment.reduce((sum, ticket) => {
                const diff = ticket.history[0].createdAt.getTime() - ticket.createdAt.getTime();
                return sum + diff;
            }, 0);
            avgResponseTime = Math.round(totalTime / ticketsWithAssignment.length / (1000 * 60 * 60)); // Convert to hours
        }

        // SLA compliance (tickets resolved within 48 hours)
        const resolvedTickets = await prisma.ticket.findMany({
            where: {
                departmentId,
                status: { in: [TICKET_STATUS.RESOLVED, TICKET_STATUS.CLOSED] },
                resolvedAt: { not: null },
            },
            select: {
                createdAt: true,
                resolvedAt: true,
            },
        });

        let slaCompliance = 0;
        if (resolvedTickets.length > 0) {
            const within48Hours = resolvedTickets.filter((ticket) => {
                const diff = ticket.resolvedAt.getTime() - ticket.createdAt.getTime();
                const hours = diff / (1000 * 60 * 60);
                return hours <= 48;
            }).length;
            slaCompliance = Math.round((within48Hours / resolvedTickets.length) * 100);
        }

        return {
            totalTickets,
            ticketsByStatus: ticketsByStatus.map((item) => ({
                status: item.status,
                count: item._count,
            })),
            ticketsByPriority: ticketsByPriority.map((item) => ({
                priority: item.priority,
                count: item._count,
            })),
            unassignedTickets,
            ticketsByEmployee: ticketsByEmployeeWithNames,
            recentTickets,
            avgResponseTimeHours: avgResponseTime,
            slaCompliancePercent: slaCompliance,
        };
    }

    /**
     * Get Employee dashboard statistics
     */
    async getEmployeeStats(userId) {
        // Tickets created by me
        const parsedUserId = parseInt(userId, 10);
        const ticketsCreatedByMe = await prisma.ticket.count({
            where: { createdBy: parsedUserId },
        });

        // Tickets assigned to me
        const ticketsAssignedToMe = await prisma.ticket.count({
            where: { assignedTo: parsedUserId },
        });

        // My tickets by status
        const myTicketsByStatus = await prisma.ticket.groupBy({
            by: ['status'],
            where: {
                OR: [{ createdBy: parsedUserId }, { assignedTo: parsedUserId }],
            },
            _count: true,
        });

        // My tickets by priority
        const myTicketsByPriority = await prisma.ticket.groupBy({
            by: ['priority'],
            where: {
                OR: [{ createdBy: parsedUserId }, { assignedTo: parsedUserId }],
            },
            _count: true,
        });

        // Recent tickets (last 10)
        const recentTickets = await prisma.ticket.findMany({
            where: {
                OR: [{ createdBy: parsedUserId }, { assignedTo: parsedUserId }],
            },
            take: 10,
            orderBy: { createdAt: 'desc' },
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
            },
        });

        // Pending action items (tickets assigned to me that need action)
        const pendingActionItems = await prisma.ticket.count({
            where: {
                assignedTo: parsedUserId,
                status: { in: [TICKET_STATUS.ASSIGNED, TICKET_STATUS.IN_PROGRESS] },
            },
        });

        return {
            ticketsCreatedByMe,
            ticketsAssignedToMe,
            myTicketsByStatus: myTicketsByStatus.map((item) => ({
                status: item.status,
                count: item._count,
            })),
            myTicketsByPriority: myTicketsByPriority.map((item) => ({
                priority: item.priority,
                count: item._count,
            })),
            recentTickets,
            pendingActionItems,
        };
    }
}

module.exports = new DashboardService();
