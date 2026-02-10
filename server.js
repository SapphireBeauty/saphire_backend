// const express = require('express');
// const cors = require('cors');
// const serverless = require('serverless-http');

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Health check route
// app.get('/', (req, res) => {
//   res.json({ status: 'OK', message: 'Serverless function is working!' });
// });

// console.log("hello world");
// // Export serverless function
// module.exports = app; // <-- Use this instead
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

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test database connection (Optional: maybe move this inside a route to avoid startup crashes)
testConnection();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Sapphire Beauty API is running' });
});

// Root route (helps verify the app is live)
app.get('/', (req, res) => {
  res.send('Sapphire Beauty Backend is Live');
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

// IMPORTANT: Do NOT use app.listen()
module.exports = app;