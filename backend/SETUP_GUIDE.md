# WRLDC Backend - Complete Setup from Scratch

## Step-by-Step Initialization Guide

Follow these steps **in order** to set up the backend project.

---

## Step 1: Install Node.js Dependencies

```bash
cd c:\Users\sujal\OneDrive\Documents\PresencMatic\WRLDC\backend
npm install
```

This will install all dependencies from `package.json`:
- Express.js
- Prisma Client
- bcrypt
- nodemailer
- multer
- Winston
- And all other packages

**Expected output:** `added XXX packages`

---

## Step 2: Create Environment File

```bash
copy .env.example .env
```

Then edit `.env` file with your settings:

```env
# Minimum required for development:
DATABASE_URL="postgresql://postgres:password@localhost:5432/wrldc_dev"
SESSION_SECRET="your-secret-key-here"
NODE_ENV="development"
PORT="5000"

# For email testing (use Ethereal):
SMTP_HOST="smtp.ethereal.email"
SMTP_PORT="587"
SMTP_USER="your-ethereal-username"
SMTP_PASS="your-ethereal-password"

# Super Admin
SUPER_ADMIN_EMAIL="sujalchalke99@gmail.com"
SUPER_ADMIN_PASSWORD="Admin@123"
SUPER_ADMIN_NAME="Super Admin"
```

**Get Ethereal credentials:** https://ethereal.email/create

---

## Step 3: Install PostgreSQL (if not installed)

### Windows:
Download from: https://www.postgresql.org/download/windows/

Or use Docker:
```bash
docker run --name wrldc-postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:14
```

### Verify PostgreSQL is running:
```bash
psql --version
```

---

## Step 4: Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# In PostgreSQL prompt:
CREATE DATABASE wrldc_dev;
\q
```

Or if using default postgres user:
```sql
CREATE DATABASE wrldc_dev;
CREATE USER wrldc_user WITH PASSWORD 'password123';
GRANT ALL PRIVILEGES ON DATABASE wrldc_dev TO wrldc_user;
```

Update your `.env` with the correct DATABASE_URL.

---

## Step 5: Generate Prisma Client

```bash
npx prisma generate
```

**Expected output:**
```
✔ Generated Prisma Client
```

---

## Step 6: Run Database Migrations

```bash
npx prisma migrate dev --name init
```

**Expected output:**
```
✔ Prisma Migrate applied the following migration(s):
  └─ 20260112_init
```

This creates all 9 tables in your database.

---

## Step 7: Seed Database

```bash
npm run seed
```

**Expected output:**
```
🌱 Seeding database...
✅ Super Admin created
✅ 3 Departments created
✅ 9 Categories created
✅ 5 Ticket Types created
✅ 6 Users created
✅ 5 Sample Tickets created
🎉 Database seeded successfully!
```

---

## Step 8: Verify Database

```bash
npx prisma studio
```

This opens Prisma Studio at `http://localhost:5555` where you can browse your database.

---

## Step 9: Start Development Server

```bash
npm run dev
```

**Expected output:**
```
🚀 Server started on port 5000
📝 Environment: development
🔗 API URL: http://localhost:5000/api
❤️  Health check: http://localhost:5000/api/health
```

---

## Step 10: Test API

Open browser or use curl:

```bash
curl http://localhost:5000/api/health
```

**Expected response:**
```json
{
  "success": true,
  "message": "WRLDC Ticket Management System API is running",
  "timestamp": "2026-01-12T15:37:52.000Z",
  "environment": "development"
}
```

---

## Troubleshooting

### Issue: "Cannot find module '@prisma/client'"
**Fix:** Run `npx prisma generate`

### Issue: "Error: P1001: Can't reach database server"
**Fix:** 
1. Check PostgreSQL is running: `pg_isready`
2. Verify DATABASE_URL in `.env`
3. Check PostgreSQL is listening on port 5432

### Issue: "Prisma schema validation error"
**Fix:** Downgrade VS Code Prisma extension to version 5.x
1. Extensions → Prisma → Gear → Install Another Version → 5.22.0

### Issue: "Port 5000 already in use"
**Fix:** Change PORT in `.env` to 5001 or kill the process using port 5000

### Issue: Seed script fails
**Fix:** 
1. Make sure migrations ran successfully
2. Check DATABASE_URL is correct
3. Verify PostgreSQL user has permissions

---

## Complete Command Summary

```bash
# 1. Install dependencies
npm install

# 2. Create .env file
copy .env.example .env
# Edit .env with your settings

# 3. Generate Prisma Client
npx prisma generate

# 4. Run migrations
npx prisma migrate dev --name init

# 5. Seed database
npm run seed

# 6. Start server
npm run dev
```

---

## What Gets Created

After running these steps, you'll have:

✅ **Database Tables:**
- users (with Super Admin)
- departments (3)
- categories (9)
- ticket_types (5)
- tickets (5 samples)
- ticket_history
- attachments
- sessions
- audit_logs

✅ **Sample Users:**
- Super Admin: `sujalchalke99@gmail.com` / `Admin@123`
- IT Admin: `it.admin@wrldc.in` / `Password@123`
- Operations Admin: `ops.admin@wrldc.in` / `Password@123`
- 4 Employees with various roles

✅ **Running Server:**
- API at `http://localhost:5000/api`
- Health check at `http://localhost:5000/api/health`

---

## Next Steps After Setup

1. Test login endpoint
2. Test creating a ticket
3. Test email notifications (check Ethereal inbox)
4. Start frontend development

---

## Quick Health Check

Run these commands to verify everything is working:

```bash
# Check if server is running
curl http://localhost:5000/api/health

# Check if you can login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"sujalchalke99@gmail.com\",\"password\":\"Admin@123\"}"
```

---

**Need Help?** Check the logs:
- `logs/app.log` - All logs
- `logs/error.log` - Errors only
- Console output - Real-time logs in development
