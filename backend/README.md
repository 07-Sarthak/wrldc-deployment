# WRLDC Ticket Management System - Backend

Production-grade REST API for managing tickets and complaints at WRLDC Grid India.

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-blue)](https://www.postgresql.org/)
[![Express](https://img.shields.io/badge/Express-4.x-lightgrey)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.x-2D3748)](https://www.prisma.io/)

---

## 🎯 Overview

The WRLDC Ticket Management System is an enterprise-grade, on-premises application designed for WRLDC Grid India to manage internal tickets and complaints. The system provides role-based access control, comprehensive audit logging, email notifications, and secure file attachments.

### Key Features

✅ **Session-Based Authentication** - Secure, PostgreSQL-backed sessions (NO JWT)
✅ **Role-Based Access Control** - Super Admin, Department Admin, Employee
✅ **Complete Ticket Workflow** - Create, assign, track, resolve, close
✅ **Email Notifications** - 5 professional HTML templates for all ticket events
✅ **File Attachments** - Secure uploads (max 3 files, 5MB each, PNG/JPG/JPEG/PDF)
✅ **Comprehensive Audit Trail** - Every action logged with IP and user agent
✅ **Dashboard Analytics** - Role-specific statistics and insights
✅ **Production-Ready** - PM2, Nginx, HTTPS, error handling, logging

---

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Documentation](#documentation)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [Security](#security)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## 🚀 Quick Start

### Prerequisites

- Node.js v18+ or v20 LTS
- PostgreSQL v14+
- npm v8+

### Installation

```bash
# Clone repository
git clone <repository-url>
cd WRLDC/backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Setup database
npm run prisma:generate
npm run prisma:migrate
npm run seed

# Start development server
npm run dev
```

Server will start at `http://localhost:5000`

### Default Credentials

**Super Admin:**
- Email: `sujalchalke99@gmail.com`
- Password: `Admin@123`

**Sample Users:**
- IT Admin: `it.admin@wrldc.in` / `Password@123`
- Operations Admin: `ops.admin@wrldc.in` / `Password@123`
- Employees: `*.emp*@wrldc.in` / `Password@123`

⚠️ **Change all default passwords in production!**

---

## 📚 Documentation

Comprehensive documentation is available in the `docs/` folder:

- **[API.md](docs/API.md)** - Complete API reference with examples
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - System architecture and design
- **[DATABASE.md](docs/DATABASE.md)** - Database schema and relationships
- **[SETUP.md](docs/SETUP.md)** - Setup guide for development and production
- **[deployment.md](../deployment.md)** - Detailed deployment procedures

---

## 🛠️ Tech Stack

### Core
- **Runtime:** Node.js v18/v20 LTS
- **Framework:** Express.js v4.x
- **Database:** PostgreSQL v14+
- **ORM:** Prisma v5.x

### Authentication & Security
- **Session Management:** express-session + connect-pg-simple
- **Password Hashing:** bcrypt (10 salt rounds)
- **Security Headers:** Helmet
- **Rate Limiting:** express-rate-limit
- **Input Validation:** express-validator

### Features
- **Email:** nodemailer (SMTP)
- **File Upload:** multer
- **Logging:** Winston (file rotation)
- **Process Manager:** PM2 (cluster mode)

---

## 📁 Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── migrations/            # Database migrations
│   └── seed.js                # Seed script
├── src/
│   ├── config/                # Configuration files
│   ├── controllers/           # HTTP request handlers (8 controllers)
│   ├── middleware/            # Express middleware (4 middleware)
│   ├── routes/                # API routes (8 route files)
│   ├── services/              # Business logic (9 services)
│   ├── utils/                 # Utility functions
│   └── app.js                 # Express app
├── docs/                      # Documentation
├── logs/                      # Application logs
├── uploads/                   # File uploads
├── .env.example               # Environment variables template
├── ecosystem.config.js        # PM2 configuration
├── package.json
└── README.md                  # This file
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/session` - Get current session

### Users
- `GET /api/users` - Get all users (Admin)
- `POST /api/users` - Create user (Admin)
- `PUT /api/users/:id` - Update user (Admin)
- `DELETE /api/users/:id` - Delete user (Super Admin)
- `PUT /api/users/:id/password` - Change password

### Tickets
- `GET /api/tickets` - Get tickets (filtered by role)
- `POST /api/tickets` - Create ticket
- `GET /api/tickets/:id` - Get ticket details
- `PUT /api/tickets/:id/assign` - Assign ticket (Admin)
- `PUT /api/tickets/:id/reassign` - Reassign ticket (Admin)
- `PUT /api/tickets/:id/status` - Update status
- `PUT /api/tickets/:id/reject` - Reject ticket (Admin)
- `PUT /api/tickets/:id/priority` - Update priority (Admin)
- `POST /api/tickets/:id/reply` - Add admin reply (Admin)
- `GET /api/tickets/:id/history` - Get ticket history
- `GET /api/tickets/:id/attachments/:attachmentId` - Download attachment

### Departments, Categories, Ticket Types
- Full CRUD operations (Super Admin only)

### Dashboard
- `GET /api/dashboard/stats` - Role-based statistics
- `GET /api/dashboard/super-admin/stats` - Super Admin dashboard
- `GET /api/dashboard/dept-admin/stats` - Department Admin dashboard
- `GET /api/dashboard/employee/stats` - Employee dashboard

### Audit
- `GET /api/audit` - Get audit logs (Super Admin)
- `GET /api/audit/recent` - Get recent activity (Super Admin)

**Full API documentation:** [docs/API.md](docs/API.md)

---

## 🔐 Environment Variables

Create `.env` file from `.env.example`:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/database"

# Session
SESSION_SECRET="your-secret-key"

# SMTP
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_USER="user@example.com"
SMTP_PASS="password"
SMTP_FROM="noreply@wrlc.in"

# Application
NODE_ENV="development"
PORT="5000"
FRONTEND_URL="http://localhost:5173"

# Super Admin
SUPER_ADMIN_EMAIL="admin@wrldc.in"
SUPER_ADMIN_PASSWORD="Admin@123"
SUPER_ADMIN_NAME="Super Admin"

# File Uploads
UPLOADS_PATH="./uploads"
MAX_FILE_SIZE="5242880"
MAX_FILE_COUNT="3"

# Security
BCRYPT_SALT_ROUNDS="10"
SESSION_MAX_AGE="28800000"

# CORS
CORS_ORIGIN="http://localhost:5173"
```

See [docs/SETUP.md](docs/SETUP.md) for detailed configuration.

---

## 📜 Scripts

```bash
# Development
npm run dev              # Start with nodemon (auto-restart)

# Production
npm start                # Start server
pm2 start ecosystem.config.js --env production

# Database
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations (dev)
npm run prisma:deploy    # Run migrations (prod)
npm run prisma:studio    # Open Prisma Studio
npm run seed             # Seed database

# Utilities
npm run lint             # Lint code (if configured)
npm test                 # Run tests (if configured)
```

---

## 🔒 Security

### Implemented Security Features

✅ **Authentication**
- Session-based (NO JWT)
- PostgreSQL-backed sessions
- bcrypt password hashing (10 salt rounds)
- Rate limiting on auth endpoints (5 attempts/15 min)

✅ **Authorization**
- Role-based access control (RBAC)
- Middleware-based authorization
- Department-scoped data access

✅ **Input Validation**
- express-validator on all endpoints
- Type checking and sanitization
- File upload validation

✅ **Security Headers**
- Helmet middleware
- CORS configuration
- Content Security Policy

✅ **Data Protection**
- SQL injection prevention (Prisma ORM)
- XSS prevention
- CSRF protection ready
- No stack traces in production

✅ **Audit & Compliance**
- Comprehensive audit logging
- IP address tracking
- User agent tracking
- Immutable audit trail

### Security Best Practices

- Change all default passwords
- Use strong SESSION_SECRET (32+ random bytes)
- Enable HTTPS in production
- Configure firewall
- Regular security updates
- Monitor audit logs
- Daily database backups

---

## 🚀 Deployment

### Development

```bash
npm run dev
```

### Production with PM2

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Setup PM2 startup
pm2 startup
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name tickets.wrldc.in;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

**Full deployment guide:** [docs/SETUP.md](docs/SETUP.md)

---

## 📊 Database Schema

### Tables (9)
- `users` - System users
- `departments` - Organizational departments
- `categories` - Ticket categories (department-specific)
- `ticket_types` - Ticket types (global or department-specific)
- `tickets` - Main ticket table
- `ticket_history` - Ticket change history
- `attachments` - File attachment metadata
- `sessions` - User sessions
- `audit_logs` - Comprehensive audit trail

### Indexes (13)
Strategic indexes for optimal query performance on frequently accessed fields.

**Full schema documentation:** [docs/DATABASE.md](docs/DATABASE.md)

---

## 🎯 Business Rules

### User Management
- Super Admin can create any user
- Department Admin can only create Employees in their department
- Users cannot be deleted if they have active assigned tickets
- Passwords must be 8+ characters with uppercase, lowercase, number, and special character

### Ticket Workflow
- Tickets auto-assigned to employee's department
- Ticket numbers auto-generated (TKT-YYYY-NNNN)
- Initial status: SUBMITTED
- Assignment changes status to ASSIGNED
- Only assigned employee can update to IN_PROGRESS or RESOLVED
- Only Admin can CLOSE or REJECT tickets
- Rejection requires mandatory reason
- Reassignment requires mandatory reason

### File Attachments
- Max 3 files per ticket
- Max 5MB per file
- Allowed types: PNG, JPG, JPEG, PDF
- UUID filenames to prevent collisions

### Email Notifications
- Ticket submitted → Department Admin
- Ticket assigned → Assigned Employee
- Ticket reassigned → Both old and new assignees
- Status changed → Ticket Creator
- Ticket rejected → Ticket Creator

---

## 📈 Performance

### Targets
- **Backend API:** < 200ms response time (p95)
- **Database:** < 100ms query time (p95)
- **Concurrent Users:** 100+

### Optimizations
- 13 strategic database indexes
- Connection pooling via Prisma
- Pagination on all list endpoints
- PM2 cluster mode for multi-core utilization
- Efficient query generation

---

## 🧪 Testing

### Health Check

```bash
curl http://localhost:5000/api/health
```

### Test Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sujalchalke99@gmail.com","password":"Admin@123"}'
```

---

## 📝 Logging

### Winston Logger
- **Development:** Console + file logging
- **Production:** File logging only
- **Log Rotation:** 5 files, 5MB each
- **Log Levels:** error, warn, info, debug

### Log Files
- `logs/app.log` - All logs
- `logs/error.log` - Error logs only

### Audit Logs
- Stored in database (`audit_logs` table)
- Never automatically deleted
- Queryable via API (Super Admin only)

---

## 🤝 Contributing

This is a proprietary project for WRLDC Grid India.

**Development Team:** K J Somaiya Development Team

---

## 📄 License

**PROPRIETARY** - All rights reserved by WRLDC Grid India.

This software is for internal use only and may not be distributed, modified, or used outside of WRLDC Grid India without explicit permission.

---

## 📞 Support

For issues or questions:
- Check documentation in `docs/` folder
- Review logs: `logs/error.log`, `logs/app.log`
- Check audit logs in database
- Contact: K J Somaiya Development Team

---

## 🎉 Acknowledgments

- WRLDC Grid India for project requirements
- K J Somaiya Development Team for implementation
- Open source community for excellent tools and libraries

---

**Version:** 1.0.0
**Last Updated:** 2026-01-12
**Status:** Production Ready ✅
