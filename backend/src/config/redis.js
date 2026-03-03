const IORedis = require('ioredis');

const redisConfig = {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    maxRetriesPerRequest: null,
    lazyConnect: true,
};

let connection = null;

function getConnection() {
    if (!connection) {
        connection = new IORedis(redisConfig);
        
        connection.on('error', (err) => {
            console.error('Redis connection error:', err.message);
        });
    }
    return connection;
}

// Test Redis connection
async function testConnection() {
    const conn = getConnection();
    try {
        await conn.connect();
        const result = await conn.ping();
        if (result === 'PONG') {
            console.log('✅ Redis connected successfully');
            return true;
        }
        throw new Error('Unexpected Redis response');
    } catch (error) {
        console.error('❌ Redis connection failed:', error.message);
        return false;
    }
}

// Create a lazy proxy for backward compatibility
const lazyRedis = new Proxy({}, {
    get: (target, prop) => {
        return getConnection()[prop];
    },
    set: (target, prop, value) => {
        getConnection()[prop] = value;
        return true;
    }
});

// Export with backward compatibility
module.exports = lazyRedis;
module.exports.connection = lazyRedis;
module.exports.testConnection = testConnection;
