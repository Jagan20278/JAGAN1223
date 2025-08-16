const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const { Sequelize } = require('sequelize');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Database connection
const sequelize = new Sequelize(
  process.env.DB_NAME || 'anime_battle_simulator',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Initialize models
const { initializeModels } = require('./models');
let models;

// Test database connection and initialize models
sequelize.authenticate()
  .then(() => {
    console.log('✅ Connected to MySQL database');
    
    // Initialize models
    models = initializeModels(sequelize);
    console.log('✅ Models initialized');
    
    // Sync all models (in development)
    if (process.env.NODE_ENV === 'development') {
      return sequelize.sync({ alter: true });
    }
  })
  .then(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ Database models synchronized');
    }
  })
  .catch(err => {
    console.error('❌ Database connection error:', err);
  });

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Import routes
const characterRoutes = require('./routes/characters');
const teamRoutes = require('./routes/teams');
const matchRoutes = require('./routes/matches');
const voteRoutes = require('./routes/votes');
const userRoutes = require('./routes/users');

// API routes
app.use('/api/characters', characterRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/users', userRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: sequelize.authenticate() ? 'Connected' : 'Disconnected'
  });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  // Join match room
  socket.on('join-match', (matchId) => {
    socket.join(`match-${matchId}`);
    console.log(`👥 User ${socket.id} joined match ${matchId}`);
  });

  // Leave match room
  socket.on('leave-match', (matchId) => {
    socket.leave(`match-${matchId}`);
    console.log(`👋 User ${socket.id} left match ${matchId}`);
  });

  // Handle voting
  socket.on('vote', async (data) => {
    try {
      const { matchId, teamId, userId } = data;
      
      // Emit vote update to all users in the match
      io.to(`match-${matchId}`).emit('vote-update', {
        matchId,
        teamId,
        userId,
        timestamp: new Date()
      });
      
      console.log(`🗳️ Vote received: Match ${matchId}, Team ${teamId}, User ${userId}`);
    } catch (error) {
      console.error('❌ Error handling vote:', error);
      socket.emit('error', { message: 'Failed to process vote' });
    }
  });

  // Handle battle simulation requests
  socket.on('start-battle', async (matchId) => {
    try {
      // Emit battle start to all users in the match
      io.to(`match-${matchId}`).emit('battle-started', {
        matchId,
        timestamp: new Date()
      });
      
      console.log(`⚔️ Battle started for match ${matchId}`);
    } catch (error) {
      console.error('❌ Error starting battle:', error);
      socket.emit('error', { message: 'Failed to start battle' });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`🔌 User disconnected: ${socket.id}`);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
 });

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Server closed');
    sequelize.close().then(() => {
      console.log('✅ Database connection closed');
      process.exit(0);
    });
  });
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Server closed');
    sequelize.close().then(() => {
      console.log('✅ Database connection closed');
      process.exit(0);
    });
  });
});

module.exports = { app, server, io, sequelize, models };
