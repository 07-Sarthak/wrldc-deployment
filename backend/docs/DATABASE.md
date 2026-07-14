# WRLDC Ticket Management System - Database Schema Documentation

## Database Overview

- **Database:** PostgreSQL 14+
- **ORM:** Prisma 5.x
- **Total Tables:** 9
- **Total Indexes:** 13
- **Relationships:** 15 foreign keys

---

## Entity Relationship Diagram

```
┌──────────────┐
│     User     │
└──────────────┘
       │
       │ 1:N
       ▼
┌──────────────┐       ┌──────────────┐
│  Department  │◄──────│   Category   │
└──────────────┘  1:N  └──────────────┘
       │                      │
       │ 1:N                  │ 1:N
       ▼                      ▼
┌──────────────┐       ┌──────────────┐
│ TicketType   │       │    Ticket    │
└──────────────┘       └──────────────┘
       │                      │
       │ 1:N                  │ 1:N
       └──────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
                ▼                           ▼
        ┌──────────────┐          ┌──────────────┐
        │ TicketHistory│          │  Attachment  │
        └──────────────┘          └──────────────┘

┌──────────────┐          ┌──────────────┐
│   Session    │          │  AuditLog    │
└──────────────┘          └──────────────┘
```

---

## Tables

### 1. users

Stores all system users (Super Admin, Department Admin, Employee).

| Column       | Type      | Constraints           | Description                    |
|--------------|-----------|-----------------------|--------------------------------|
| id           | UUID      | PK                    | Unique user identifier         |
| email        | VARCHAR   | UNIQUE, NOT NULL      | User email (login)             |
| password     | VARCHAR   | NOT NULL              | Bcrypt hashed password         |
| name         | VARCHAR   | NOT NULL              | Full name                      |
| role         | ENUM      | NOT NULL, DEFAULT     | SUPER_ADMIN/DEPARTMENT_ADMIN/EMPLOYEE |
| departmentId | UUID      | FK, NULL              | Reference to departments       |
| isActive     | BOOLEAN   | NOT NULL, DEFAULT     | Soft delete flag               |
| createdAt    | TIMESTAMP | NOT NULL, DEFAULT     | Creation timestamp             |
| updatedAt    | TIMESTAMP | NOT NULL              | Last update timestamp          |

**Indexes:**
- `idx_user_department` on `departmentId`
- `idx_user_role` on `role`
- `idx_user_email` on `email`

**Relationships:**
- `department` → departments (N:1)
- `createdTickets` → tickets (1:N) as creator
- `assignedTickets` → tickets (1:N) as assignee
- `auditLogs` → audit_logs (1:N)

---

### 2. departments

Stores organizational departments.

| Column      | Type      | Constraints           | Description                    |
|-------------|-----------|-----------------------|--------------------------------|
| id          | UUID      | PK                    | Unique department identifier   |
| name        | VARCHAR   | UNIQUE, NOT NULL      | Department name                |
| description | TEXT      | NULL                  | Department description         |
| isActive    | BOOLEAN   | NOT NULL, DEFAULT     | Active status                  |
| createdAt   | TIMESTAMP | NOT NULL, DEFAULT     | Creation timestamp             |
| updatedAt   | TIMESTAMP | NOT NULL              | Last update timestamp          |

**Relationships:**
- `users` → users (1:N)
- `tickets` → tickets (1:N)
- `categories` → categories (1:N)
- `ticketTypes` → ticket_types (1:N)

---

### 3. categories

Stores ticket categories (department-specific).

| Column       | Type      | Constraints           | Description                    |
|--------------|-----------|-----------------------|--------------------------------|
| id           | UUID      | PK                    | Unique category identifier     |
| name         | VARCHAR   | NOT NULL              | Category name                  |
| description  | TEXT      | NULL                  | Category description           |
| departmentId | UUID      | FK, NOT NULL          | Reference to departments       |
| isActive     | BOOLEAN   | NOT NULL, DEFAULT     | Active status                  |
| createdAt    | TIMESTAMP | NOT NULL, DEFAULT     | Creation timestamp             |
| updatedAt    | TIMESTAMP | NOT NULL              | Last update timestamp          |

**Unique Constraint:** `(name, departmentId)` - Category name unique per department

**Indexes:**
- `idx_category_department` on `departmentId`

**Relationships:**
- `department` → departments (N:1)
- `tickets` → tickets (1:N)

---

### 4. ticket_types

Stores ticket types (global or department-specific).

| Column       | Type      | Constraints           | Description                    |
|--------------|-----------|-----------------------|--------------------------------|
| id           | UUID      | PK                    | Unique ticket type identifier  |
| name         | VARCHAR   | NOT NULL              | Ticket type name               |
| description  | TEXT      | NULL                  | Ticket type description        |
| departmentId | UUID      | FK, NULL              | NULL = global, else dept-specific |
| isActive     | BOOLEAN   | NOT NULL, DEFAULT     | Active status                  |
| createdAt    | TIMESTAMP | NOT NULL, DEFAULT     | Creation timestamp             |
| updatedAt    | TIMESTAMP | NOT NULL              | Last update timestamp          |

**Unique Constraint:** `(name, departmentId)` - Type name unique per scope

**Indexes:**
- `idx_ticket_type_department` on `departmentId`

**Relationships:**
- `department` → departments (N:1, optional)
- `tickets` → tickets (1:N)

---

### 5. tickets

Main ticket table storing all tickets.

| Column          | Type      | Constraints           | Description                    |
|-----------------|-----------|-----------------------|--------------------------------|
| id              | UUID      | PK                    | Unique ticket identifier       |
| ticketNumber    | VARCHAR   | UNIQUE, NOT NULL      | TKT-YYYY-NNNN format           |
| subject         | VARCHAR   | NOT NULL              | Ticket subject                 |
| description     | TEXT      | NOT NULL              | Detailed description           |
| status          | ENUM      | NOT NULL, DEFAULT     | SUBMITTED/ASSIGNED/IN_PROGRESS/RESOLVED/CLOSED/REJECTED |
| priority        | ENUM      | NOT NULL, DEFAULT     | LOW/MEDIUM/HIGH/CRITICAL       |
| departmentId    | UUID      | FK, NOT NULL          | Reference to departments       |
| categoryId      | UUID      | FK, NOT NULL          | Reference to categories        |
| ticketTypeId    | UUID      | FK, NOT NULL          | Reference to ticket_types      |
| createdBy       | UUID      | FK, NOT NULL          | Reference to users (creator)   |
| assignedTo      | UUID      | FK, NULL              | Reference to users (assignee)  |
| adminReply      | TEXT      | NULL                  | Admin's reply                  |
| rejectionReason | TEXT      | NULL                  | Reason for rejection           |
| createdAt       | TIMESTAMP | NOT NULL, DEFAULT     | Creation timestamp             |
| updatedAt       | TIMESTAMP | NOT NULL              | Last update timestamp          |
| resolvedAt      | TIMESTAMP | NULL                  | Resolution timestamp           |
| closedAt        | TIMESTAMP | NULL                  | Closure timestamp              |

**Indexes:**
- `idx_ticket_status` on `status`
- `idx_ticket_priority` on `priority`
- `idx_ticket_department` on `departmentId`
- `idx_ticket_created_by` on `createdBy`
- `idx_ticket_assigned_to` on `assignedTo`
- `idx_ticket_type` on `ticketTypeId`
- `idx_ticket_created_at` on `createdAt`

**Relationships:**
- `department` → departments (N:1)
- `category` → categories (N:1)
- `ticketType` → ticket_types (N:1)
- `creator` → users (N:1)
- `assignee` → users (N:1, optional)
- `attachments` → attachments (1:N)
- `history` → ticket_history (1:N)

---

### 6. ticket_history

Tracks all changes to tickets.

| Column        | Type      | Constraints           | Description                    |
|---------------|-----------|-----------------------|--------------------------------|
| id            | UUID      | PK                    | Unique history entry ID        |
| ticketId      | UUID      | FK, NOT NULL          | Reference to tickets           |
| action        | VARCHAR   | NOT NULL              | Action type (STATUS_CHANGE, ASSIGNED, etc.) |
| fieldName     | VARCHAR   | NULL                  | Field that was changed         |
| previousValue | TEXT      | NULL                  | Previous value                 |
| newValue      | TEXT      | NULL                  | New value                      |
| performedBy   | VARCHAR   | NOT NULL              | User ID who performed action   |
| reason        | TEXT      | NULL                  | Reason (for reassignment, etc.)|
| createdAt     | TIMESTAMP | NOT NULL, DEFAULT     | Action timestamp               |

**Indexes:**
- `idx_ticket_history_ticket` on `ticketId`
- `idx_ticket_history_created` on `createdAt`

**Relationships:**
- `ticket` → tickets (N:1)

---

### 7. attachments

Stores file attachment metadata.

| Column       | Type      | Constraints           | Description                    |
|--------------|-----------|-----------------------|--------------------------------|
| id           | UUID      | PK                    | Unique attachment identifier   |
| ticketId     | UUID      | FK, NOT NULL          | Reference to tickets           |
| originalName | VARCHAR   | NOT NULL              | Original filename              |
| storedName   | VARCHAR   | NOT NULL              | UUID filename on disk          |
| mimeType     | VARCHAR   | NOT NULL              | File MIME type                 |
| size         | INTEGER   | NOT NULL              | File size in bytes             |
| uploadedBy   | VARCHAR   | NOT NULL              | User ID who uploaded           |
| uploadedAt   | TIMESTAMP | NOT NULL, DEFAULT     | Upload timestamp               |

**Indexes:**
- `idx_attachment_ticket` on `ticketId`

**Relationships:**
- `ticket` → tickets (N:1)

---

### 8. sessions

Stores user sessions (managed by connect-pg-simple).

| Column | Type      | Constraints           | Description                    |
|--------|-----------|-----------------------|--------------------------------|
| sid    | VARCHAR   | PK                    | Session ID                     |
| sess   | JSON      | NOT NULL              | Session data                   |
| expire | TIMESTAMP | NOT NULL              | Expiration timestamp           |

**Indexes:**
- `idx_session_expire` on `expire`

---

### 9. audit_logs

Comprehensive audit trail for all actions.

| Column      | Type      | Constraints           | Description                    |
|-------------|-----------|-----------------------|--------------------------------|
| id          | UUID      | PK                    | Unique audit log identifier    |
| userId      | UUID      | FK, NULL              | User who performed action (NULL for failed login) |
| action      | ENUM      | NOT NULL              | Action type (40+ types)        |
| targetId    | VARCHAR   | NULL                  | ID of affected resource        |
| description | TEXT      | NOT NULL              | Human-readable description     |
| ipAddress   | VARCHAR   | NULL                  | IP address                     |
| userAgent   | TEXT      | NULL                  | User agent string              |
| timestamp   | TIMESTAMP | NOT NULL, DEFAULT     | Action timestamp               |

**Indexes:**
- `idx_audit_user` on `userId`
- `idx_audit_action` on `action`
- `idx_audit_timestamp` on `timestamp`

**Relationships:**
- `user` → users (N:1, optional)

---

## Enums

### Role
```
SUPER_ADMIN
DEPARTMENT_ADMIN
EMPLOYEE
```

### TicketStatus
```
SUBMITTED
ASSIGNED
IN_PROGRESS
RESOLVED
CLOSED
REJECTED
```

### TicketPriority
```
LOW
MEDIUM
HIGH
CRITICAL
```

### ActionType
```
LOGIN
LOGOUT
LOGIN_FAILED
CREATE_TICKET
ASSIGN_TICKET
REASSIGN_TICKET
UPDATE_TICKET_STATUS
UPDATE_TICKET_PRIORITY
REJECT_TICKET
CLOSE_TICKET
CREATE_USER
UPDATE_USER
DELETE_USER
UPDATE_USER_ROLE
CREATE_DEPARTMENT
UPDATE_DEPARTMENT
DELETE_DEPARTMENT
CREATE_CATEGORY
UPDATE_CATEGORY
DELETE_CATEGORY
CREATE_TICKET_TYPE
UPDATE_TICKET_TYPE
DELETE_TICKET_TYPE
UPLOAD_ATTACHMENT
DELETE_ATTACHMENT
ADD_ADMIN_REPLY
```

---

## Migrations

### Initial Migration
Creates all tables, indexes, and constraints.

**File:** `prisma/migrations/YYYYMMDDHHMMSS_init/migration.sql`

### Running Migrations

**Development:**
```bash
npm run prisma:migrate
```

**Production:**
```bash
npm run prisma:deploy
```

---

## Seeding

The seed script creates:
- 1 Super Admin (from .env)
- 3 Departments (IT, Operations, Maintenance)
- 9 Categories (3 per department)
- 5 Global Ticket Types (Complaint, Request, Incident, Query, Suggestion)
- 6 Sample Users (2 admins, 4 employees)
- 5 Sample Tickets (various statuses)

**Run seed:**
```bash
npm run seed
```

---

## Backup & Recovery

### Daily Backup
```bash
pg_dump -U wrldc_prod -d wrldc_tickets_prod > backup_$(date +%Y%m%d).sql
```

### Restore
```bash
psql -U wrldc_prod -d wrldc_tickets_prod < backup_20260112.sql
```

### WAL Archiving
Configured for Point-in-Time Recovery (PITR).

---

## Performance Optimization

### Indexes
13 strategic indexes for optimal query performance:
- User lookups by email, department, role
- Ticket filtering by status, priority, department, assignee, date
- Audit log filtering by user, action, timestamp
- Session cleanup by expiration

### Query Optimization
- Prisma's efficient query generation
- Selective field inclusion
- Pagination on all list queries
- Connection pooling

### Maintenance
- Regular VACUUM ANALYZE
- Index rebuild when needed
- Statistics update

---

## Data Integrity

### Foreign Key Constraints
- All relationships enforced at database level
- Cascade delete for dependent records
- Restrict delete for referenced records

### Unique Constraints
- Email uniqueness
- Ticket number uniqueness
- Category name per department
- Ticket type name per scope

### Check Constraints
- Enum validation
- Positive integers for counts

---

## Security

### Password Storage
- bcrypt hashing with 10 salt rounds
- Never stored in plain text
- Never returned in API responses

### Session Security
- Stored in PostgreSQL
- HTTP-only cookies
- Automatic expiration (8 hours)
- Secure flag in production

### Audit Trail
- Immutable logs
- IP address tracking
- User agent tracking
- Never deleted

---

**Last Updated:** 2026-01-12
**Schema Version:** 1.0.0
**Total Tables:** 9
**Total Indexes:** 13
