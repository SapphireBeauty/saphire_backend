const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get dashboard stats
router.get('/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Total products
    const [productsResult] = await pool.query(
      'SELECT COUNT(*) as total FROM products WHERE is_active = TRUE'
    );

    // Total orders
    const [ordersResult] = await pool.query(
      'SELECT COUNT(*) as total, SUM(total) as revenue FROM orders'
    );

    // Orders by status
    const [ordersByStatus] = await pool.query(
      'SELECT status, COUNT(*) as count FROM orders GROUP BY status'
    );

    // Total users
    const [usersResult] = await pool.query(
      'SELECT COUNT(*) as total FROM users WHERE is_admin = FALSE'
    );

    // Recent orders
    const [recentOrders] = await pool.query(
      `SELECT o.*, u.email as user_email 
       FROM orders o 
       LEFT JOIN users u ON o.user_id = u.id 
       ORDER BY o.created_at DESC 
       LIMIT 5`
    );

    // Low stock products
    const [lowStockProducts] = await pool.query(
      'SELECT * FROM products WHERE stock_quantity < 10 AND is_active = TRUE ORDER BY stock_quantity ASC LIMIT 5'
    );

    // Monthly revenue (last 6 months)
    const [monthlyRevenue] = await pool.query(
      `SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        SUM(total) as revenue,
        COUNT(*) as orders
       FROM orders
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY DATE_FORMAT(created_at, '%Y-%m')
       ORDER BY month ASC`
    );

    res.json({
      products: {
        total: productsResult[0].total
      },
      orders: {
        total: ordersResult[0].total,
        revenue: ordersResult[0].revenue || 0,
        byStatus: ordersByStatus
      },
      users: {
        total: usersResult[0].total
      },
      recentOrders,
      lowStockProducts: lowStockProducts.map(p => ({
        ...p,
        images: p.images ? JSON.parse(p.images) : []
      })),
      monthlyRevenue
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;

    let query = 'SELECT id, email, first_name, last_name, phone, is_admin, created_at FROM users WHERE is_admin = FALSE';
    const params = [];

    if (search) {
      query += ' AND (email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), (page - 1) * limit);

    const [users] = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE is_admin = FALSE';
    if (search) {
      countQuery += ' AND (email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)';
    }
    const [countResult] = await pool.query(countQuery, search ? [`%${search}%`, `%${search}%`, `%${search}%`] : []);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = ? AND is_admin = FALSE', [req.params.id]);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
