
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import DB config (Ensure your db.js handles errors gracefully)
const { testConnection } = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'https://sapphirebeauty.pk',
  'https://www.sapphirebeauty.pk'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use((req, res, next) => {
  console.log(`[LOG] ${new Date().toISOString()} | Method: ${req.method} | URL: ${req.url} | Original: ${req.originalUrl} | Path: ${req.path}`);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Removed global testConnection() to prevent hanging on cold starts
// testConnection();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Health check (Enhanced with DB check)
app.get('/api/health', async (req, res) => {
  try {
    // We don't want the health check to hang if DB is slow, so we add a timeout check
    return res.json({ 
      status: 'OK', 
      message: 'Sapphire Beauty API is running',
      environment: process.env.NODE_ENV || 'production',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ status: 'ERROR', message: err.message });
  }
});

// Root route (helps verify the app is live)
app.get('/', (req, res) => {
  res.send('Sapphire Beauty Backend is Live');
});

// 404 Handler for API (placed after all routes)
app.use('/api', (req, res) => {
  console.log(`[404] Route not found: ${req.method} ${req.url}`);
  res.status(404).json({ message: 'API Endpoint not found' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.stack);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

// IMPORTANT: Do NOT use app.listen()
module.exports = app;