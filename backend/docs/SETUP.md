# WRLDC Ticket Management System - Setup Guide

This guide covers local development setup and production deployment.

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Environment Configuration](#environment-configuration)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [Testing](#testing)
7. [Production Deployment](#production-deployment)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- **Node.js:** v18.0.0 or v20.0.0 LTS
- **npm:** v8.0.0 or higher
- **PostgreSQL:** v14 or higher
- **Git:** Latest version

### Optional (for production)
- **PM2:** Process manager
- **Nginx:** Web server
- **Ubuntu Server** or **RHEL:** Operating system

---

## Local Development Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd WRLDC/backend
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Express.js
- Prisma
- bcrypt
- nodemailer
- multer
- Winston
- And all other dependencies

### 3. Create Environment File

```bash
cp .env.example .env
```

Edit `.env` with your local configuration (see [Environment Configuration](#environment-configuration)).

---

## Environment Configuration

### Development `.env`

```env
# Database
DATABASE_URL="postgresql://wrldc_dev:dev_password_123@localhost:5432/wrldc_tickets_dev"

# Session
SESSION_SECRET="devsecret123"

# SMTP (Ethereal for testing)
SMTP_HOST="smtp.ethereal.email"
SMTP_PORT="587"
SMTP_USER="your-ethereal-username"
SMTP_PASS="your-ethereal-password"
SMTP_FROM="noreply@wrlc.in"

# File Uploads
UPLOADS_PATH="./uploads"
MAX_FILE_SIZE="5242880"
MAX_FILE_COUNT="3"

# Application
NODE_ENV="development"
PORT="5000"
FRONTEND_URL="http://localhost:5173"

# Super Admin Seed
SUPER_ADMIN_EMAIL="sujalchalke99@gmail.com"
SUPER_ADMIN_PASSWORD="Admin@123"
SUPER_ADMIN_NAME="Super Admin"

# Security
BCRYPT_SALT_ROUNDS="10"
SESSION_MAX_AGE="28800000"
RATE_LIMIT_WINDOW_MS="900000"
RATE_LIMIT_MAX_REQUESTS="5"

# CORS
CORS_ORIGIN="http://localhost:5173"
```

### Production `.env`

```env
# Database
DATABASE_URL="postgresql://wrldc_prod:STRONG_PASSWORD@localhost:5432/wrldc_tickets_prod"

# Session (Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
SESSION_SECRET="GENERATE_RANDOM_SECRET_HERE"

# SMTP (WRLDC Server)
SMTP_HOST="smtp.wrldc.in"
SMTP_PORT="587"
SMTP_USER="tickets@wrldc.in"
SMTP_PASS="PROVIDED_BY_IT"
SMTP_FROM="noreply@wrlc.in"

# File Uploads
UPLOADS_PATH="/var/lib/wrldc/uploads"
MAX_FILE_SIZE="5242880"
MAX_FILE_COUNT="3"

# Application
NODE_ENV="production"
PORT="5000"
FRONTEND_URL="https://tickets.wrldc.in"

# Super Admin Seed
SUPER_ADMIN_EMAIL="admin@wrldc.in"
SUPER_ADMIN_PASSWORD="STRONG_PASSWORD_HERE"
SUPER_ADMIN_NAME="System Administrator"

# Security
BCRYPT_SALT_ROUNDS="10"
SESSION_MAX_AGE="28800000"
RATE_LIMIT_WINDOW_MS="900000"
RATE_LIMIT_MAX_REQUESTS="5"

# CORS
CORS_ORIGIN="https://tickets.wrldc.in"
```

---

## Database Setup

### 1. Create PostgreSQL Database

**Development:**
```bash
sudo -u postgres psql
```

```sql
CREATE DATABASE wrldc_tickets_dev;
CREATE USER wrldc_dev WITH PASSWORD 'dev_password_123';
GRANT ALL PRIVILEGES ON DATABASE wrldc_tickets_dev TO wrldc_dev;
\q
```

**Production:**
```sql
CREATE DATABASE wrldc_tickets_prod;
CREATE USER wrldc_prod WITH PASSWORD 'STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE wrldc_tickets_prod TO wrldc_prod;
\q
```

### 2. Generate Prisma Client

```bash
npm run prisma:generate
```

### 3. Run Database Migrations

**Development:**
```bash
npm run prisma:migrate
```

**Production:**
```bash
npm run prisma:deploy
```

### 4. Seed Database

```bash
npm run seed
```

This creates:
- Super Admin user
- 3 Departments
- 9 Categories
- 5 Ticket Types
- 6 Sample Users
- 5 Sample Tickets

### 5. Verify Database

```bash
npx prisma studio
```

Opens Prisma Studio at `http://localhost:5555` to browse database.

---

## Running the Application

### Development Mode

```bash
npm run dev
```

Server starts at `http://localhost:5000`

**Features:**
- Auto-restart on file changes (nodemon)
- Detailed logging to console
- Source maps for debugging

### Production Mode

```bash
npm start
```

Or with PM2:

```bash
pm2 start ecosystem.config.js --env production
```

---

## Testing

### Health Check

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "WRLDC Ticket Management System API is running",
  "timestamp": "2026-01-12T10:00:00.000Z",
  "environment": "development"
}
```

### Test Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sujalchalke99@gmail.com",
    "password": "Admin@123"
  }'
```

### Test Email (Development)

1. Create Ethereal account: https://ethereal.email/
2. Update `.env` with Ethereal credentials
3. Create a ticket
4. Check Ethereal inbox for email

---

## Production Deployment

### 1. Server Preparation

**Update system:**
```bash
sudo apt update && sudo apt upgrade -y
```

**Install Node.js:**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

**Install PostgreSQL:**
```bash
sudo apt install -y postgresql postgresql-contrib
```

**Install PM2:**
```bash
sudo npm install -g pm2
```

**Install Nginx:**
```bash
sudo apt install -y nginx
```

### 2. Application Setup

**Create application directory:**
```bash
sudo mkdir -p /var/www/wrldc-tickets
sudo chown $USER:$USER /var/www/wrldc-tickets
```

**Clone and setup:**
```bash
cd /var/www/wrldc-tickets
git clone <repository-url> .
cd backend
npm install --production
```

**Create uploads directory:**
```bash
sudo mkdir -p /var/lib/wrldc/uploads
sudo chown $USER:$USER /var/lib/wrldc/uploads
```

**Create logs directory:**
```bash
mkdir -p logs
```

**Setup environment:**
```bash
cp .env.example .env
nano .env  # Edit with production values
```

**Run migrations and seed:**
```bash
npm run prisma:deploy
npm run seed
```

### 3. PM2 Setup

**Start application:**
```bash
pm2 start ecosystem.config.js --env production
```

**Save PM2 configuration:**
```bash
pm2 save
```

**Setup PM2 startup:**
```bash
pm2 startup
# Follow the instructions provided
```

**Monitor:**
```bash
pm2 status
pm2 logs wrldc-tickets
pm2 monit
```

### 4. Nginx Configuration

**Create Nginx config:**
```bash
sudo nano /etc/nginx/sites-available/wrldc-tickets
```

**HTTP Configuration (Development):**
```nginx
server {
    listen 80;
    server_name tickets.wrldc.in;

    client_max_body_size 10M;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        root /var/www/wrldc-tickets/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
}
```

**HTTPS Configuration (Production):**
```nginx
server {
    listen 80;
    server_name tickets.wrldc.in;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name tickets.wrldc.in;

    ssl_certificate /etc/ssl/certs/wrldc-tickets.crt;
    ssl_certificate_key /etc/ssl/private/wrldc-tickets.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    client_max_body_size 10M;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        root /var/www/wrldc-tickets/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
}
```

**Enable site:**
```bash
sudo ln -s /etc/nginx/sites-available/wrldc-tickets /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 5. Firewall Configuration

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 6. SSL Certificate Setup

**Using Let's Encrypt:**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d tickets.wrldc.in
```

**Or use organization-provided certificates.**

---

## Troubleshooting

### Database Connection Issues

**Check PostgreSQL status:**
```bash
sudo systemctl status postgresql
```

**Check connection:**
```bash
psql -U wrldc_dev -d wrldc_tickets_dev -h localhost
```

**Common fixes:**
- Verify DATABASE_URL in `.env`
- Check PostgreSQL is running
- Verify user permissions
- Check pg_hba.conf for authentication

### Application Won't Start

**Check logs:**
```bash
# Development
npm run dev

# Production
pm2 logs wrldc-tickets
tail -f logs/error.log
```

**Common issues:**
- Port 5000 already in use
- Missing environment variables
- Database not accessible
- Node version mismatch

### Email Not Sending

**Development:**
- Verify Ethereal credentials
- Check SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS

**Production:**
- Verify WRLDC SMTP server is accessible
- Check firewall rules for SMTP port
- Verify credentials with IT department

### File Upload Issues

**Check permissions:**
```bash
ls -la uploads/
# or
ls -la /var/lib/wrldc/uploads/
```

**Fix permissions:**
```bash
sudo chown -R $USER:$USER uploads/
# or
sudo chown -R $USER:$USER /var/lib/wrldc/uploads/
```

### Session Issues

**Clear sessions:**
```sql
DELETE FROM sessions WHERE expire < NOW();
```

**Regenerate session secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Update `.env` with new secret and restart application.

### PM2 Issues

**Restart application:**
```bash
pm2 restart wrldc-tickets
```

**Delete and recreate:**
```bash
pm2 delete wrldc-tickets
pm2 start ecosystem.config.js --env production
pm2 save
```

**Check logs:**
```bash
pm2 logs wrldc-tickets --lines 100
```

---

## Maintenance

### Database Backup

**Manual backup:**
```bash
pg_dump -U wrldc_prod wrldc_tickets_prod > backup_$(date +%Y%m%d).sql
```

**Automated daily backup (crontab):**
```bash
crontab -e
```

Add:
```
0 2 * * * pg_dump -U wrldc_prod wrldc_tickets_prod > /backups/wrldc_$(date +\%Y\%m\%d).sql
```

### Log Rotation

Winston handles log rotation automatically (5 files, 5MB each).

**Manual cleanup:**
```bash
cd logs
rm -f *.log.1 *.log.2 *.log.3 *.log.4
```

### Update Application

```bash
cd /var/www/wrldc-tickets/backend
git pull
npm install --production
npm run prisma:deploy
pm2 restart wrldc-tickets
```

---

## Security Checklist

- [ ] Change default Super Admin password
- [ ] Generate strong SESSION_SECRET
- [ ] Use HTTPS in production
- [ ] Configure firewall (ufw/iptables)
- [ ] Enable PostgreSQL SSL
- [ ] Regular security updates
- [ ] Monitor audit logs
- [ ] Backup database daily
- [ ] Restrict file upload directory permissions
- [ ] Use strong database passwords

---

## Support

For issues or questions:
- Check logs: `logs/error.log`, `logs/app.log`
- Review audit logs in database
- Contact: K J Somaiya Development Team

---

**Last Updated:** 2026-01-12
**Version:** 1.0.0
