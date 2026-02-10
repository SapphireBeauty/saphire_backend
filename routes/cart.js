const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get cart items
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [cartItems] = await pool.query(
      `SELECT ci.*, p.name, p.slug, p.price, p.sale_price, p.featured_image, p.stock_quantity 
       FROM cart_items ci 
       JOIN products p ON ci.product_id = p.id 
       WHERE ci.user_id = ?`,
      [req.user.id]
    );

    const items = cartItems.map(item => ({
      id: item.id,
      productId: item.product_id,
      name: item.name,
      slug: item.slug,
      price: item.sale_price || item.price,
      originalPrice: item.price,
      quantity: item.quantity,
      image: item.featured_image,
      stock: item.stock_quantity,
      total: (item.sale_price || item.price) * item.quantity
    }));

    const total = items.reduce((sum, item) => sum + item.total, 0);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    res.json({ items, total, itemCount });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add item to cart
router.post('/add', authenticateToken, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // Check if product exists and has stock
    const [products] = await pool.query(
      'SELECT * FROM products WHERE id = ? AND is_active = TRUE',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = products[0];

    if (product.stock_quantity < quantity) {
      return res.status(400).json({ message: 'Not enough stock available' });
    }

    // Check if item already in cart
    const [existingItems] = await pool.query(
      'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?',
      [req.user.id, productId]
    );

    if (existingItems.length > 0) {
      // Update quantity
      const newQuantity = existingItems[0].quantity + quantity;
      
      if (newQuantity > product.stock_quantity) {
        return res.status(400).json({ message: 'Not enough stock available' });
      }

      await pool.query(
        'UPDATE cart_items SET quantity = ? WHERE id = ?',
        [newQuantity, existingItems[0].id]
      );
    } else {
      // Add new item
      await pool.query(
        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
        [req.user.id, productId, quantity]
      );
    }

    res.json({ message: 'Item added to cart' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update cart item quantity
router.put('/update', authenticateToken, async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    // Check stock
    const [products] = await pool.query(
      'SELECT stock_quantity FROM products WHERE id = ?',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (quantity > products[0].stock_quantity) {
      return res.status(400).json({ message: 'Not enough stock available' });
    }

    await pool.query(
      'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
      [quantity, req.user.id, productId]
    );

    res.json({ message: 'Cart updated' });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove item from cart
router.delete('/remove/:productId', authenticateToken, async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
      [req.user.id, req.params.productId]
    );

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Clear cart
router.delete('/clear', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Sync cart (for merging localStorage cart with database)
router.post('/sync', authenticateToken, async (req, res) => {
  try {
    const { items } = req.body; // Array of { productId, quantity }

    for (const item of items) {
      const [products] = await pool.query(
        'SELECT stock_quantity FROM products WHERE id = ? AND is_active = TRUE',
        [item.productId]
      );

      if (products.length === 0) continue;

      const stock = products[0].stock_quantity;
      const quantity = Math.min(item.quantity, stock);

      if (quantity > 0) {
        const [existing] = await pool.query(
          'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?',
          [req.user.id, item.productId]
        );

        if (existing.length > 0) {
          await pool.query(
            'UPDATE cart_items SET quantity = ? WHERE id = ?',
            [quantity, existing[0].id]
          );
        } else {
          await pool.query(
            'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
            [req.user.id, item.productId, quantity]
          );
        }
      }
    }

    res.json({ message: 'Cart synced' });
  } catch (error) {
    console.error('Sync cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
