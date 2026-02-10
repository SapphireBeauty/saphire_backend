const express = require('express');
const cors = require('cors');

const { testConnection } = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const orderRoutes = require('./routes/orders');
const cartRoutes = require('./routes/cart');
const adminRoutes = require('./routes/admin');

const app = express();
app.use(cors());
app.use(express.json());

// Test DB
testConnection();

// Routes WITHOUT /api prefix
app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/categories', categoryRoutes);
app.use('/orders', orderRoutes);
app.use('/cart', cartRoutes);
app.use('/admin', adminRoutes);

// Health route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running!' });
});

module.exports = app; // do NOT listen here
