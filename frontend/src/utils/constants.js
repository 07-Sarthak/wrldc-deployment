// Role constants
export const ROLES = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    DEPARTMENT_ADMIN: 'DEPARTMENT_ADMIN',
    EMPLOYEE: 'EMPLOYEE',
};

// Ticket status
export const TICKET_STATUS = {
    SUBMITTED: 'SUBMITTED',
    ASSIGNED: 'ASSIGNED',
    IN_PROGRESS: 'IN_PROGRESS',
    RESOLVED: 'RESOLVED',
    CLOSED: 'CLOSED',
    REJECTED: 'REJECTED',
};

// Ticket priority
export const TICKET_PRIORITY = {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
    CRITICAL: 'CRITICAL',
};

// Status colors
export const STATUS_COLORS = {
    SUBMITTED: 'bg-blue-100 text-blue-800',
    ASSIGNED: 'bg-purple-100 text-purple-800',
    IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
    RESOLVED: 'bg-green-100 text-green-800',
    CLOSED: 'bg-gray-100 text-gray-800',
    REJECTED: 'bg-red-100 text-red-800',
};

// Priority colors
export const PRIORITY_COLORS = {
    LOW: 'bg-gray-100 text-gray-800',
    MEDIUM: 'bg-blue-100 text-blue-800',
    HIGH: 'bg-orange-100 text-orange-800',
    CRITICAL: 'bg-red-100 text-red-800',
};

// File upload constraints
export const FILE_CONSTRAINTS = {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    MAX_COUNT: 3,
    ALLOWED_TYPES: ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'],
};

// Status display labels (maps internal status to user-facing text)
export const STATUS_LABELS = {
    SUBMITTED: 'Submitted',
    ASSIGNED: 'Assigned',
    IN_PROGRESS: 'In Progress',
    RESOLVED: 'Resolved',
    CLOSED: 'Closed',
    REJECTED: 'Sent Back',
};

// Pagination
export const PAGINATION = {
    DEFAULT_PAGE_SIZE: 20,
    PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
};
