# Email Configuration Guide

## Gmail Setup for Development/Testing

### Step 1: Enable 2-Step Verification

1. Go to your Google Account: https://myaccount.google.com/security
2. Click on "2-Step Verification"
3. Follow the steps to enable it (if not already enabled)

### Step 2: Generate App Password

1. Go to App Passwords: https://myaccount.google.com/apppasswords
2. Select app: **Mail**
3. Select device: **Other (Custom name)** → Type "WRLDC Tickets"
4. Click **Generate**
5. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)

### Step 3: Update .env File

```env
# Gmail SMTP Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="abcdefghijklmnop"  # 16-char app password (no spaces)
SMTP_FROM="your-email@gmail.com"
```

**Important:**
- Use the **App Password**, NOT your regular Gmail password
- Remove all spaces from the app password
- Use the same email for both SMTP_USER and SMTP_FROM

### Step 4: Test Email Sending

Start the server and create a ticket. You should receive emails at your Gmail address.

---

## Alternative: Ethereal Email (Fake SMTP for Testing)

If you don't want to use your personal Gmail:

### Step 1: Create Ethereal Account

1. Go to https://ethereal.email/create
2. Note the credentials shown

### Step 2: Update .env

```env
SMTP_HOST="smtp.ethereal.email"
SMTP_PORT="587"
SMTP_USER="username@ethereal.email"
SMTP_PASS="password-from-ethereal"
SMTP_FROM="noreply@wrlc.in"
```

### Step 3: View Emails

- Emails won't be sent to real addresses
- View them at: https://ethereal.email/messages
- Login with your Ethereal credentials

---

## Production SMTP (WRLDC Internal)

For production deployment, use WRLDC's internal SMTP server:

```env
SMTP_HOST="smtp.wrldc.in"
SMTP_PORT="587"
SMTP_USER="tickets@wrldc.in"
SMTP_PASS="provided-by-it-department"
SMTP_FROM="noreply@wrlc.in"
```

Contact IT department for credentials.

---

## Troubleshooting

### Error: "Invalid login: 535-5.7.8 Username and Password not accepted"

**Solution:** You're using your regular Gmail password instead of App Password
- Generate App Password (see Step 2 above)
- Use the 16-character app password

### Error: "Connection timeout"

**Solution:** Check firewall or antivirus blocking port 587
- Try port 465 with `SMTP_PORT="465"`
- Ensure internet connection is working

### Error: "self signed certificate"

**Solution:** Add to email config in `src/config/email.js`:
```javascript
tls: {
  rejectUnauthorized: false
}
```

### Emails not arriving

**Check:**
1. Spam folder
2. SMTP_FROM matches SMTP_USER for Gmail
3. App Password is correct (no spaces)
4. 2-Step Verification is enabled

---

## Email Templates

The system sends 5 types of emails:

1. **Ticket Submitted** → Department Admin
2. **Ticket Assigned** → Assigned Employee
3. **Ticket Reassigned** → Both old and new assignees
4. **Status Changed** → Ticket Creator
5. **Ticket Rejected** → Ticket Creator

All emails are professional HTML templates with ticket details and action links.

---

## Testing Email Functionality

### Test 1: Create Ticket (as Employee)

```bash
curl -X POST http://localhost:5000/api/tickets \
  -H "Content-Type: application/json" \
  -H "Cookie: wrldc.sid=YOUR_SESSION_COOKIE" \
  -d '{
    "subject": "Test Email",
    "description": "Testing email notifications",
    "categoryId": "category-uuid",
    "ticketTypeId": "type-uuid",
    "priority": "HIGH"
  }'
```

**Expected:** Department Admin receives "Ticket Submitted" email

### Test 2: Assign Ticket (as Admin)

```bash
curl -X PUT http://localhost:5000/api/tickets/TICKET_ID/assign \
  -H "Content-Type: application/json" \
  -H "Cookie: wrldc.sid=YOUR_SESSION_COOKIE" \
  -d '{"assigneeId": "employee-uuid"}'
```

**Expected:** Employee receives "Ticket Assigned" email

---

## Security Notes

- **Never commit** `.env` file to git (already in `.gitignore`)
- **Never share** your App Password
- **Revoke** App Password when no longer needed
- Use **environment variables** in production
- Gmail has **sending limits**: 500 emails/day for free accounts

---

**Last Updated:** 2026-01-12
