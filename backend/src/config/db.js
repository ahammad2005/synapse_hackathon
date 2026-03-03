const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Test database connection
async function testConnection() {
    try {
        await prisma.$connect();
        console.log('✅ PostgreSQL connected successfully');
        return true;
    } catch (error) {
        console.error('❌ PostgreSQL connection failed:', error.message);
        return false;
    }
}

// Create a lazy proxy for backward compatibility
// This allows: const prisma = require('./config/db') to work as before
// while also exporting testConnection
const dbProxy = new Proxy({}, {
    get: (target, prop) => {
        if (prop === 'testConnection') {
            return testConnection;
        }
        return prisma[prop];
    },
    set: (target, prop, value) => {
        prisma[prop] = value;
        return true;
    }
});

module.exports = dbProxy;
