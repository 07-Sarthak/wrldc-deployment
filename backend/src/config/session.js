const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const { Pool } = require('pg');

// Create PostgreSQL connection pool for sessions
const pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// Session configuration
const sessionConfig = {
    store: new pgSession({
        pool: pgPool,
        tableName: 'sessions',
        createTableIfMissing: false, // Table created by Prisma migration
    }),
    secret: process.env.SESSION_SECRET || 'devsecret123',
    resave: false,
    saveUninitialized: false,
    name: 'wrldc.sid', // Custom session cookie name
    cookie: {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production', // HTTPS only in production
        maxAge: parseInt(process.env.SESSION_MAX_AGE) || 28800000, // 8 hours default
    },
};

module.exports = sessionConfig;
