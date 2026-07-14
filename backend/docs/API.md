# WRLDC Ticket Management System - API Documentation

## Base URL
- **Development:** `http://localhost:5000/api`
- **Production:** `https://tickets.wrldc.in/api`

## Authentication
All API endpoints (except `/auth/login` and `/health`) require authentication via session cookies.

### Session Cookie
- **Name:** `wrldc.sid`
- **Type:** HTTP-only, Secure (production), SameSite=Strict
- **Expiry:** 8 hours of inactivity

---

## Table of Contents
1. [Authentication](#authentication-endpoints)
2. [Users](#user-endpoints)
3. [Departments](#department-endpoints)
4. [Categories](#category-endpoints)
5. [Ticket Types](#ticket-type-endpoints)
6. [Tickets](#ticket-endpoints)
7. [Dashboard](#dashboard-endpoints)
8. [Audit Logs](#audit-endpoints)

---

## Authentication Endpoints

### POST /api/auth/login
Login user and create session.

**Access:** Public

**Request Body:**
```json
{
  "email": "user@wrldc.in",
  "password": "Password@123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "user@wrldc.in",
    "name": "User Name",
    "role": "EMPLOYEE",
    "departmentId": "uuid",
    "isActive": true,
    "department": {
      "id": "uuid",
      "name": "IT Department"
    }
  }
}
```

**Rate Limit:** 5 attempts per 15 minutes

---

### POST /api/auth/logout
Logout user and destroy session.

**Access:** Private (All roles)

**Response (200):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

### GET /api/auth/session
Get current session information.

**Access:** Public (checks session internally)

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@wrldc.in",
    "name": "User Name",
    "role": "EMPLOYEE",
    "departmentId": "uuid",
    "isActive": true,
    "department": {
      "id": "uuid",
      "name": "IT Department"
    }
  }
}
```

---

## User Endpoints

### GET /api/users
Get all users with filters and pagination.

**Access:** Private (Admin only)

**Query Parameters:**
- `role` (optional): Filter by role (SUPER_ADMIN, DEPARTMENT_ADMIN, EMPLOYEE)
- `departmentId` (optional): Filter by department
- `isActive` (optional): Filter by active status (true/false)
- `search` (optional): Search by name or email
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)

**Response (200):**
```json
{
  "success": true,
  "users": [
    {
      "id": "uuid",
      "email": "user@wrldc.in",
      "name": "User Name",
      "role": "EMPLOYEE",
      "departmentId": "uuid",
      "isActive": true,
      "createdAt": "2026-01-12T10:00:00.000Z",
      "department": {
        "id": "uuid",
        "name": "IT Department"
      }
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

---

### GET /api/users/:id
Get user by ID.

**Access:** Private (Admin only)

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@wrldc.in",
    "name": "User Name",
    "role": "EMPLOYEE",
    "departmentId": "uuid",
    "isActive": true,
    "createdAt": "2026-01-12T10:00:00.000Z",
    "updatedAt": "2026-01-12T10:00:00.000Z",
    "department": {
      "id": "uuid",
      "name": "IT Department"
    }
  }
}
```

---

### POST /api/users
Create new user.

**Access:** Private (Admin only)

**Request Body:**
```json
{
  "email": "newuser@wrldc.in",
  "password": "Password@123",
  "name": "New User",
  "role": "EMPLOYEE",
  "departmentId": "uuid"
}
```

**Business Rules:**
- Department Admin can only create EMPLOYEE users in their own department
- Password must be at least 8 characters with uppercase, lowercase, number, and special character

**Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "user": {
    "id": "uuid",
    "email": "newuser@wrldc.in",
    "name": "New User",
    "role": "EMPLOYEE",
    "departmentId": "uuid",
    "isActive": true,
    "department": {
      "id": "uuid",
      "name": "IT Department"
    }
  }
}
```

---

### PUT /api/users/:id
Update user.

**Access:** Private (Admin only)

**Request Body:**
```json
{
  "name": "Updated Name",
  "role": "DEPARTMENT_ADMIN",
  "departmentId": "uuid",
  "isActive": true
}
```

**Business Rules:**
- Department Admin can only update users in their department
- Department Admin cannot change roles
- Department Admin cannot move users to other departments

**Response (200):**
```json
{
  "success": true,
  "message": "User updated successfully",
  "user": { /* updated user object */ }
}
```

---

### DELETE /api/users/:id
Delete user (soft delete).

**Access:** Private (Super Admin only)

**Business Rules:**
- Cannot delete user with active assigned tickets
- Cannot delete own account

**Response (200):**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

### PUT /api/users/:id/password
Change user password.

**Access:** Private (Own account only)

**Request Body:**
```json
{
  "oldPassword": "OldPassword@123",
  "newPassword": "NewPassword@123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

## Department Endpoints

### GET /api/departments
Get all departments.

**Access:** Private (Super Admin only)

**Query Parameters:**
- `includeInactive` (optional): Include inactive departments (true/false)

**Response (200):**
```json
{
  "success": true,
  "departments": [
    {
      "id": "uuid",
      "name": "IT Department",
      "description": "Information Technology",
      "isActive": true,
      "createdAt": "2026-01-12T10:00:00.000Z",
      "updatedAt": "2026-01-12T10:00:00.000Z",
      "_count": {
        "users": 10,
        "tickets": 50,
        "categories": 5
      }
    }
  ]
}
```

---

### POST /api/departments
Create new department.

**Access:** Private (Super Admin only)

**Request Body:**
```json
{
  "name": "New Department",
  "description": "Department description"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Department created successfully",
  "department": { /* department object */ }
}
```

---

### PUT /api/departments/:id
Update department.

**Access:** Private (Super Admin only)

**Request Body:**
```json
{
  "name": "Updated Name",
  "description": "Updated description",
  "isActive": true
}
```

---

### DELETE /api/departments/:id
Delete department.

**Access:** Private (Super Admin only)

**Business Rules:**
- Cannot delete department with tickets
- Cannot delete department with users

---

## Category Endpoints

### GET /api/categories
Get all categories.

**Access:** Private (Super Admin only)

**Query Parameters:**
- `departmentId` (optional): Filter by department
- `includeInactive` (optional): Include inactive categories

**Response (200):**
```json
{
  "success": true,
  "categories": [
    {
      "id": "uuid",
      "name": "Hardware Issue",
      "description": "Hardware problems",
      "departmentId": "uuid",
      "isActive": true,
      "department": {
        "id": "uuid",
        "name": "IT Department"
      },
      "_count": {
        "tickets": 25
      }
    }
  ]
}
```

---

### POST /api/categories
Create new category.

**Access:** Private (Super Admin only)

**Request Body:**
```json
{
  "name": "New Category",
  "description": "Category description",
  "departmentId": "uuid"
}
```

**Business Rules:**
- Category name must be unique within department

---

## Ticket Type Endpoints

### GET /api/ticket-types
Get all ticket types.

**Access:** Private (Super Admin only)

**Query Parameters:**
- `departmentId` (optional): Get global and department-specific types
- `includeInactive` (optional): Include inactive types

**Response (200):**
```json
{
  "success": true,
  "ticketTypes": [
    {
      "id": "uuid",
      "name": "Complaint",
      "description": "Formal complaint",
      "departmentId": null,
      "isActive": true,
      "department": null,
      "_count": {
        "tickets": 100
      }
    }
  ]
}
```

---

### POST /api/ticket-types
Create new ticket type.

**Access:** Private (Super Admin only)

**Request Body:**
```json
{
  "name": "New Type",
  "description": "Type description",
  "departmentId": null
}
```

**Note:** `departmentId` = null creates global ticket type

---

## Ticket Endpoints

### GET /api/tickets
Get all tickets with filters.

**Access:** Private (All roles)

**Query Parameters:**
- `status`: Filter by status
- `priority`: Filter by priority
- `departmentId`: Filter by department (Super Admin only)
- `categoryId`: Filter by category
- `ticketTypeId`: Filter by ticket type
- `assignedTo`: Filter by assignee
- `search`: Search in ticket number, subject, description
- `startDate`: Filter by creation date (from)
- `endDate`: Filter by creation date (to)
- `page`: Page number
- `limit`: Items per page

**Role-Based Filtering:**
- **Employee:** Sees tickets created by them OR assigned to them
- **Department Admin:** Sees only their department's tickets
- **Super Admin:** Sees all tickets

**Response (200):**
```json
{
  "success": true,
  "tickets": [
    {
      "id": "uuid",
      "ticketNumber": "TKT-2026-0001",
      "subject": "Printer not working",
      "description": "Printer issue description",
      "status": "SUBMITTED",
      "priority": "HIGH",
      "departmentId": "uuid",
      "categoryId": "uuid",
      "ticketTypeId": "uuid",
      "createdBy": "uuid",
      "assignedTo": null,
      "createdAt": "2026-01-12T10:00:00.000Z",
      "department": { /* department object */ },
      "category": { /* category object */ },
      "ticketType": { /* ticket type object */ },
      "creator": { /* user object */ },
      "assignee": null,
      "_count": {
        "attachments": 2
      }
    }
  ],
  "pagination": { /* pagination object */ }
}
```

---

### GET /api/tickets/:id
Get ticket by ID.

**Access:** Private (All roles)

**Response (200):**
```json
{
  "success": true,
  "ticket": {
    "id": "uuid",
    "ticketNumber": "TKT-2026-0001",
    "subject": "Printer not working",
    "description": "Detailed description",
    "status": "ASSIGNED",
    "priority": "HIGH",
    "adminReply": "We are working on it",
    "rejectionReason": null,
    "createdAt": "2026-01-12T10:00:00.000Z",
    "resolvedAt": null,
    "closedAt": null,
    "department": { /* full department object */ },
    "category": { /* full category object */ },
    "ticketType": { /* full ticket type object */ },
    "creator": { /* full user object */ },
    "assignee": { /* full user object */ },
    "attachments": [
      {
        "id": "uuid",
        "originalName": "screenshot.png",
        "storedName": "uuid.png",
        "mimeType": "image/png",
        "size": 1024000,
        "uploadedAt": "2026-01-12T10:00:00.000Z"
      }
    ],
    "history": [
      {
        "id": "uuid",
        "action": "ASSIGNED",
        "fieldName": "assignedTo",
        "previousValue": null,
        "newValue": "uuid",
        "performedBy": "uuid",
        "reason": null,
        "createdAt": "2026-01-12T10:05:00.000Z"
      }
    ]
  }
}
```

---

### POST /api/tickets
Create new ticket.

**Access:** Private (All roles)

**Content-Type:** `multipart/form-data`

**Form Fields:**
- `subject` (required): Ticket subject (5-200 chars)
- `description` (required): Ticket description (10-2000 chars)
- `categoryId` (required): Category UUID
- `ticketTypeId` (required): Ticket type UUID
- `priority` (required): LOW, MEDIUM, HIGH, CRITICAL
- `files` (optional): Max 3 files, 5MB each, PNG/JPG/JPEG/PDF only

**Response (201):**
```json
{
  "success": true,
  "message": "Ticket created successfully",
  "ticket": { /* ticket object with attachments */ }
}
```

**Business Rules:**
- Ticket number auto-generated (TKT-YYYY-NNNN)
- Initial status = SUBMITTED
- Department = employee's department
- Email sent to Department Admin

---

### PUT /api/tickets/:id/assign
Assign ticket to employee.

**Access:** Private (Admin only)

**Request Body:**
```json
{
  "assigneeId": "uuid"
}
```

**Business Rules:**
- Can only assign to employees in same department
- Status must be SUBMITTED
- Status changes to ASSIGNED
- Email sent to assignee

---

### PUT /api/tickets/:id/reassign
Reassign ticket to different employee.

**Access:** Private (Admin only)

**Request Body:**
```json
{
  "assigneeId": "uuid",
  "reason": "Reassignment reason (min 5 chars)"
}
```

**Business Rules:**
- Reason is mandatory
- Emails sent to both old and new assignees

---

### PUT /api/tickets/:id/status
Update ticket status.

**Access:** Private (All roles)

**Request Body:**
```json
{
  "status": "IN_PROGRESS",
  "comment": "Optional comment"
}
```

**Status Transitions:**
- SUBMITTED → ASSIGNED, REJECTED
- ASSIGNED → IN_PROGRESS, REJECTED
- IN_PROGRESS → RESOLVED, REJECTED
- RESOLVED → CLOSED, REJECTED
- CLOSED → (final state)
- REJECTED → (final state)

**Role Permissions:**
- **Employee:** Can only update own assigned tickets to IN_PROGRESS or RESOLVED
- **Admin:** Can update to any valid status

---

### PUT /api/tickets/:id/reject
Reject ticket.

**Access:** Private (Admin only)

**Request Body:**
```json
{
  "reason": "Rejection reason (min 10 chars)"
}
```

**Business Rules:**
- Reason is mandatory
- Email sent to ticket creator

---

### PUT /api/tickets/:id/priority
Update ticket priority.

**Access:** Private (Admin only)

**Request Body:**
```json
{
  "priority": "CRITICAL"
}
```

---

### POST /api/tickets/:id/reply
Add admin reply to ticket.

**Access:** Private (Admin only)

**Request Body:**
```json
{
  "reply": "Admin reply text (5-2000 chars)"
}
```

---

### GET /api/tickets/:id/history
Get ticket history.

**Access:** Private (All roles)

**Response (200):**
```json
{
  "success": true,
  "history": [
    {
      "id": "uuid",
      "ticketId": "uuid",
      "action": "STATUS_CHANGE",
      "fieldName": "status",
      "previousValue": "ASSIGNED",
      "newValue": "IN_PROGRESS",
      "performedBy": "uuid",
      "reason": null,
      "createdAt": "2026-01-12T10:00:00.000Z"
    }
  ]
}
```

---

### GET /api/tickets/:id/attachments/:attachmentId
Download attachment.

**Access:** Private (All roles)

**Response:** File download

---

## Dashboard Endpoints

### GET /api/dashboard/stats
Get role-based dashboard statistics.

**Access:** Private (All roles)

**Response varies by role:**

**Super Admin:**
```json
{
  "success": true,
  "stats": {
    "totalTickets": 500,
    "totalUsers": 50,
    "totalDepartments": 5,
    "totalCategories": 15,
    "ticketsByStatus": [
      { "status": "SUBMITTED", "count": 10 },
      { "status": "ASSIGNED", "count": 20 }
    ],
    "ticketsByPriority": [
      { "priority": "HIGH", "count": 15 }
    ],
    "ticketsByDepartment": [
      {
        "departmentId": "uuid",
        "departmentName": "IT Department",
        "count": 100
      }
    ],
    "ticketsThisMonth": 50,
    "ticketsLastMonth": 45,
    "avgResolutionTimeHours": 24,
    "recentActivity": [ /* audit logs */ ]
  }
}
```

**Department Admin:**
```json
{
  "success": true,
  "stats": {
    "totalTickets": 100,
    "ticketsByStatus": [ /* ... */ ],
    "ticketsByPriority": [ /* ... */ ],
    "unassignedTickets": 5,
    "ticketsByEmployee": [
      {
        "employeeId": "uuid",
        "employeeName": "Employee Name",
        "count": 10
      }
    ],
    "recentTickets": [ /* last 10 tickets */ ],
    "avgResponseTimeHours": 2,
    "slaCompliancePercent": 85
  }
}
```

**Employee:**
```json
{
  "success": true,
  "stats": {
    "ticketsCreatedByMe": 20,
    "ticketsAssignedToMe": 5,
    "myTicketsByStatus": [ /* ... */ ],
    "myTicketsByPriority": [ /* ... */ ],
    "recentTickets": [ /* last 10 tickets */ ],
    "pendingActionItems": 3
  }
}
```

---

## Audit Endpoints

### GET /api/audit
Get audit logs with filters.

**Access:** Private (Super Admin only)

**Query Parameters:**
- `userId`: Filter by user
- `action`: Filter by action type
- `startDate`: Filter by date (from)
- `endDate`: Filter by date (to)
- `page`: Page number
- `limit`: Items per page

**Response (200):**
```json
{
  "success": true,
  "logs": [
    {
      "id": "uuid",
      "userId": "uuid",
      "action": "CREATE_TICKET",
      "targetId": "uuid",
      "description": "Created ticket: TKT-2026-0001",
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0...",
      "timestamp": "2026-01-12T10:00:00.000Z",
      "user": {
        "id": "uuid",
        "name": "User Name",
        "email": "user@wrldc.in",
        "role": "EMPLOYEE"
      }
    }
  ],
  "pagination": { /* pagination object */ }
}
```

---

### GET /api/audit/recent
Get recent activity.

**Access:** Private (Super Admin only)

**Query Parameters:**
- `count`: Number of recent activities (default: 10)

**Response (200):**
```json
{
  "success": true,
  "activities": [ /* array of audit log objects */ ]
}
```

---

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error message"
}
```

**Common HTTP Status Codes:**
- `400` - Bad Request (validation error)
- `401` - Unauthorized (not authenticated)
- `403` - Forbidden (not authorized)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

---

## Rate Limiting

- **Auth endpoints:** 5 requests per 15 minutes
- **All API endpoints:** 100 requests per minute

---

## File Upload Constraints

- **Max files per ticket:** 3
- **Max file size:** 5MB per file
- **Allowed types:** PNG, JPG, JPEG, PDF
- **Storage:** UUID filenames to prevent collisions

---

## Pagination

All list endpoints support pagination:

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response:**
```json
{
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```
