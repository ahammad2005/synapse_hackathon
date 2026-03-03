const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const prisma = require('./src/config/db');
const redis = require('./src/config/redis');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Health check endpoint with connection status
app.get('/health', async (req, res) => {
  try {
    // Quick ping to check connections
    const dbResult = await prisma.$queryRaw`SELECT 1`;
    const redisResult = await redis.testConnection();
    
    res.json({ 
      status: 'ok', 
      database: 'connected',
      redis: redisResult ? 'connected' : 'disconnected'
    });
  } catch (error) {
    res.status(503).json({ 
      status: 'unhealthy', 
      error: error.message 
    });
  }
});

// Import routes
const authRoutes = require('./src/routes/auth');
const promptRoutes = require('./src/routes/prompts');
const challengeRoutes = require('./src/routes/challenges');
const leaderboardRoutes = require('./src/routes/leaderboard');

app.use('/api/auth', authRoutes);
app.use('/api/prompts', promptRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Test connections before starting the server
async function startServer() {
  console.log('Testing database connections...');
  
  const dbConnected = await prisma.testConnection();
  const redisConnected = await redis.testConnection();

  if (!dbConnected || !redisConnected) {
    console.error('❌ One or more connections failed. Exiting...');
    process.exit(1);
  }

  console.log('✅ All connections verified. Starting server...');
  
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

module.exports = { app, prisma, redis };
