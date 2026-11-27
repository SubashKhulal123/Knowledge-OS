const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const { generalLimiter, authLimiter, createItemLimiter } = require('./middleware/rateLimiter');


// Load env vars
dotenv.config();

// Connect to database
const connectDB = require('./config/db');
connectDB();

// Route files
const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes');
const searchRoutes = require('./routes/searchRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const dataRoutes = require('./routes/dataRoutes');
const profileRoutes = require('./routes/profileRoutes');


// const aiRoutes = require('./routes/aiRoutes');
// const billingRoutes = require('./routes/billingRoutes');
// const workspaceRoutes = require('./routes/workspaceRoutes');
// const commentRoutes = require('./routes/commentRoutes');
// const notificationRoutes = require('./routes/notificationRoutes');
// const advancedAIRoutes = require('./routes/advancedAIRoutes');

const app = express();

// Body parser
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Security middleware
app.use(helmet({
    crossOriginResourcePolicy: false,
}));
app.use(cors());

// Mount routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/items', generalLimiter, itemRoutes);
app.use('/api/search', generalLimiter, searchRoutes);
app.use('/api/analytics', generalLimiter, analyticsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/profile', profileRoutes);
// app.use('/api/ai', aiRoutes);
// app.use('/api/billing', billingRoutes);
// app.use('/api/workspaces', workspaceRoutes);
// app.use('/api/comments', commentRoutes);
// app.use('/api/notifications', notificationRoutes);
// app.use('/api/advanced-ai', advancedAIRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Error handler middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Handle 404 - This must be the LAST route
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`
    🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}
    📝 API available at http://localhost:${PORT}
    ❤️  Health check: http://localhost:${PORT}/health
    `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.log(`❌ Unhandled Rejection Error: ${err.message}`);
    server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.log(`❌ Uncaught Exception Error: ${err.message}`);
    server.close(() => process.exit(1));
});

module.exports = app;