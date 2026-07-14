# WRLDC Ticket Management System - Architecture Documentation

## System Overview

The WRLDC Ticket Management System is an on-premises, production-grade enterprise application for managing tickets and complaints within WRLDC Grid India. The system follows a traditional three-tier architecture with clear separation of concerns.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │          React Frontend (Vite)                        │  │
│  │  - Role-based dashboards                              │  │
│  │  - Form validation                                     │  │
│  │  - Session management                                  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                      │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  Nginx Reverse Proxy                  │  │
│  │  - TLS termination                                     │  │
│  │  - Static file serving                                 │  │
│  │  - Load balancing                                      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                        │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Node.js + Express.js                     │  │
│  │                                                         │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │           Middleware Stack                      │  │  │
│  │  │  - Helmet (Security headers)                    │  │  │
│  │  │  - CORS                                          │  │  │
│  │  │  - Session (PostgreSQL-backed)                  │  │  │
│  │  │  - Authentication                                │  │  │
│  │  │  - Authorization                                 │  │  │
│  │  │  - Rate Limiting                                 │  │  │
│  │  │  - Error Handling                                │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                                                         │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │              Controllers                        │  │  │
│  │  │  - Auth, User, Ticket, Department, etc.        │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                                                         │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │           Business Logic (Services)            │  │  │
│  │  │  - User, Ticket, Audit, Email, File, etc.     │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                                                         │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │           Data Access (Prisma ORM)             │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                               │
│  Managed by PM2 (Cluster Mode)                               │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ TCP
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                       DATA LAYER                             │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              PostgreSQL Database                      │  │
│  │  - User data                                           │  │
│  │  - Tickets & history                                   │  │
│  │  - Sessions                                             │  │
│  │  - Audit logs                                           │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              File System                              │  │
│  │  - Ticket attachments (uploads/)                      │  │
│  │  - Application logs (logs/)                            │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                         │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              SMTP Server                              │  │
│  │  - Email notifications                                 │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Backend
- **Runtime:** Node.js v18/v20 LTS
- **Framework:** Express.js v4.x
- **Database:** PostgreSQL v14+
- **ORM:** Prisma v5.x
- **Session Store:** connect-pg-simple
- **Password Hashing:** bcrypt
- **Email:** nodemailer
- **File Upload:** multer
- **Logging:** Winston
- **Process Manager:** PM2

### Frontend
- **Framework:** React v18+
- **Build Tool:** Vite
- **Routing:** React Router DOM v6+
- **HTTP Client:** Axios
- **Styling:** CSS Modules / Tailwind CSS
- **Form Handling:** React Hook Form

### Infrastructure
- **Web Server:** Nginx
- **OS:** Ubuntu Server / RHEL
- **Protocol:** HTTPS (TLS 1.2+)

---

## Directory Structure

```
backend/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── migrations/            # Database migrations
│   └── seed.js                # Seed script
├── src/
│   ├── config/                # Configuration files
│   │   ├── database.js        # Prisma client
│   │   ├── session.js         # Session config
│   │   └── email.js           # Email config
│   ├── controllers/           # HTTP request handlers
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── ticketController.js
│   │   ├── departmentController.js
│   │   ├── categoryController.js
│   │   ├── ticketTypeController.js
│   │   ├── dashboardController.js
│   │   └── auditController.js
│   ├── middleware/            # Express middleware
│   │   ├── auth.js            # Authentication
│   │   ├── authorize.js       # Authorization
│   │   ├── errorHandler.js    # Error handling
│   │   └── rateLimiter.js     # Rate limiting
│   ├── routes/                # API routes
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── tickets.js
│   │   ├── departments.js
│   │   ├── categories.js
│   │   ├── ticketTypes.js
│   │   ├── dashboard.js
│   │   └── audit.js
│   ├── services/              # Business logic
│   │   ├── userService.js
│   │   ├── ticketService.js
│   │   ├── departmentService.js
│   │   ├── categoryService.js
│   │   ├── ticketTypeService.js
│   │   ├── dashboardService.js
│   │   ├── auditService.js
│   │   ├── emailService.js
│   │   └── fileService.js
│   ├── utils/                 # Utility functions
│   │   ├── logger.js          # Winston logger
│   │   ├── constants.js       # Application constants
│   │   └── validators.js      # Validation helpers
│   └── app.js                 # Express app
├── docs/                      # Documentation
│   ├── API.md                 # API documentation
│   ├── ARCHITECTURE.md        # This file
│   ├── DATABASE.md            # Database schema
│   └── SETUP.md               # Setup guide
├── logs/                      # Application logs
├── uploads/                   # File uploads
├── .env.example               # Environment variables template
├── .gitignore
├── ecosystem.config.js        # PM2 configuration
├── package.json
└── README.md
```

---

## Core Components

### 1. Authentication & Authorization

**Authentication:**
- Session-based authentication (NO JWT)
- Sessions stored in PostgreSQL via connect-pg-simple
- Session cookie: HTTP-only, Secure (production), SameSite=Strict
- Session expiry: 8 hours of inactivity
- Password hashing: bcrypt with 10 salt rounds

**Authorization:**
- Role-based access control (RBAC)
- Three roles: SUPER_ADMIN, DEPARTMENT_ADMIN, EMPLOYEE
- Middleware-based authorization checks
- Fine-grained permissions per endpoint

### 2. Ticket Management

**Workflow:**
1. Employee creates ticket → Status: SUBMITTED
2. Department Admin assigns to employee → Status: ASSIGNED
3. Employee works on ticket → Status: IN_PROGRESS
4. Employee resolves ticket → Status: RESOLVED
5. Department Admin closes ticket → Status: CLOSED

**Alternative flows:**
- Admin can reject ticket at any stage → Status: REJECTED
- Admin can reassign tickets with reason

**Features:**
- Auto-generated ticket numbers (TKT-YYYY-NNNN)
- Priority levels: LOW, MEDIUM, HIGH, CRITICAL
- File attachments (max 3, 5MB each, PNG/JPG/JPEG/PDF)
- Ticket history tracking
- Email notifications at each stage

### 3. Audit Logging

**Captured Information:**
- User ID
- Action type (40+ action types)
- Target resource ID
- Description
- IP address
- User agent
- Timestamp

**Logged Actions:**
- All authentication attempts (success/failure)
- All CRUD operations
- Ticket lifecycle events
- User management actions
- Department/category/ticket type changes

**Retention:**
- Audit logs are never automatically deleted
- Can be filtered and searched by Super Admin

### 4. Email Notifications

**SMTP Configuration:**
- Development: Ethereal/Mailtrap for testing
- Production: WRLDC internal SMTP server

**Email Templates:**
1. **Ticket Submitted** → Sent to Department Admin
2. **Ticket Assigned** → Sent to assigned employee
3. **Ticket Reassigned** → Sent to both old and new assignees
4. **Status Changed** → Sent to ticket creator
5. **Ticket Rejected** → Sent to ticket creator

**Email Features:**
- Professional HTML templates
- Ticket details included
- Direct links to ticket pages
- Sender: noreply@wrlc.in

### 5. File Management

**Upload Constraints:**
- Max 3 files per ticket
- Max 5MB per file
- Allowed types: PNG, JPG, JPEG, PDF
- UUID filenames to prevent collisions

**Storage:**
- Development: `./uploads`
- Production: `/var/lib/wrldc/uploads`
- Metadata stored in database
- Files served via Express static middleware

### 6. Dashboard & Analytics

**Super Admin Dashboard:**
- Total tickets, users, departments, categories
- Tickets by status, priority, department
- Monthly trends
- Average resolution time
- Recent activity

**Department Admin Dashboard:**
- Department-specific ticket counts
- Tickets by status, priority
- Unassigned tickets count
- Employee workload distribution
- Average response time
- SLA compliance percentage

**Employee Dashboard:**
- Tickets created by me
- Tickets assigned to me
- My tickets by status, priority
- Pending action items
- Recent tickets

---

## Security Features

### 1. Authentication Security
- ✅ Session-based (NO JWT)
- ✅ PostgreSQL-backed sessions
- ✅ bcrypt password hashing (10 salt rounds)
- ✅ Rate limiting on auth endpoints (5 attempts/15 min)
- ✅ HTTP-only, Secure, SameSite cookies

### 2. Authorization Security
- ✅ Role-based access control
- ✅ Middleware-based authorization
- ✅ Department-scoped data access
- ✅ Fine-grained permissions

### 3. Input Validation
- ✅ express-validator on all endpoints
- ✅ Type checking
- ✅ Length validation
- ✅ Format validation
- ✅ Sanitization

### 4. Security Headers
- ✅ Helmet middleware
- ✅ CORS configuration
- ✅ Content Security Policy
- ✅ X-Frame-Options
- ✅ X-Content-Type-Options

### 5. Data Protection
- ✅ SQL injection prevention (Prisma ORM)
- ✅ XSS prevention (input sanitization)
- ✅ CSRF protection ready
- ✅ No stack traces in production
- ✅ Secure file uploads

### 6. Audit & Compliance
- ✅ Comprehensive audit logging
- ✅ IP address tracking
- ✅ User agent tracking
- ✅ Action timestamps
- ✅ Immutable audit trail

---

## Scalability

### Horizontal Scaling
- PM2 cluster mode for multi-core utilization
- PostgreSQL session store enables stateless backend
- No sticky sessions required
- Load balancing via Nginx

### Vertical Scaling
- Efficient database queries with indexes
- Connection pooling via Prisma
- Pagination on all list endpoints
- Lazy loading of relationships

### Performance Targets
- **Backend API:** < 200ms response time (p95)
- **Frontend:** < 2s initial load, < 500ms navigation
- **Database:** < 100ms query time (p95)

---

## Deployment Architecture

### Development
```
Developer Machine
├── Node.js (dev server)
├── PostgreSQL (local)
├── React (Vite dev server)
└── Ethereal (email testing)
```

### Production
```
On-Premises Server
├── Nginx (reverse proxy, TLS termination)
├── PM2 (Node.js cluster)
├── PostgreSQL (internal network)
├── File Storage (/var/lib/wrldc/uploads)
└── SMTP Server (internal)
```

---

## Error Handling

### Error Flow
1. Error occurs in controller/service
2. Passed to next() middleware
3. Caught by global error handler
4. Logged via Winston
5. Sanitized response sent to client

### Error Types
- Validation errors (400)
- Authentication errors (401)
- Authorization errors (403)
- Not found errors (404)
- Conflict errors (409)
- Rate limit errors (429)
- Server errors (500)

### Logging
- All errors logged to `logs/error.log`
- All requests logged to `logs/app.log`
- Audit logs stored in database
- Log rotation: 5 files, 5MB each

---

## Data Flow Examples

### Example 1: Create Ticket
```
1. Employee submits ticket via frontend
2. POST /api/tickets with multipart/form-data
3. Authentication middleware validates session
4. Authorization middleware checks role
5. File upload middleware processes attachments
6. Validation middleware checks input
7. Ticket controller calls ticket service
8. Ticket service:
   - Generates ticket number
   - Creates ticket in database
   - Saves file metadata
   - Creates history entry
   - Logs to audit trail
9. Email service sends notification to Dept Admin
10. Response sent to frontend
11. Frontend redirects to ticket details
```

### Example 2: Assign Ticket
```
1. Dept Admin assigns ticket via frontend
2. PUT /api/tickets/:id/assign
3. Authentication middleware validates session
4. Authorization middleware checks admin role
5. Validation middleware checks assigneeId
6. Ticket controller calls ticket service
7. Ticket service:
   - Validates assignee is in same department
   - Validates ticket status is SUBMITTED
   - Updates ticket (assignedTo, status)
   - Creates history entries (2)
   - Logs to audit trail
8. Email service sends notification to assignee
9. Response sent to frontend
10. Frontend updates ticket list
```

---

## Monitoring & Maintenance

### Application Monitoring
- PM2 process monitoring
- Winston log files
- Database connection pool metrics
- Session count monitoring

### Database Maintenance
- Daily backups via pg_dump
- WAL archiving for PITR
- Vacuum and analyze schedules
- Index maintenance

### Security Monitoring
- Audit log review
- Failed login attempt monitoring
- Rate limit breach alerts
- Session anomaly detection

---

## Future Enhancements

### Potential Improvements
- Real-time notifications (WebSocket)
- Advanced reporting and analytics
- SLA management automation
- Mobile application
- Integration with existing systems
- Advanced search (Elasticsearch)
- Ticket templates
- Automated ticket routing
- Knowledge base integration

---

**Last Updated:** 2026-01-12
**Version:** 1.0.0
**Author:** K J Somaiya Development Team
