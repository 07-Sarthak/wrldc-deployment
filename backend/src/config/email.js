const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
    return nodemailer.createTransporter({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
};

const emailConfig = {
    from: process.env.SMTP_FROM || 'noreply@wrlc.in',
    transporter: null, // Temporarily disabled - will fix nodemailer compatibility
    // transporter: createTransporter(),
};

module.exports = emailConfig;

