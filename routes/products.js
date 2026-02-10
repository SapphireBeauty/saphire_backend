const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all products with filters
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      search, 
      sort = 'newest', 
      page = 1, 
      limit = 12,
      minPrice,
      maxPrice,
      featured,
      bestseller,
      new: isNew
    } = req.query;

    let query = 'SELECT p.*, c.name as category_name, c.slug as category_slug FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = TRUE';
    const params = [];

    if (category) {
      query += ' AND c.slug = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (minPrice) {
      query += ' AND p.price >= ?';
      params.push(minPrice);
    }

    if (maxPrice) {
      query += ' AND p.price <= ?';
      params.push(maxPrice);
    }

    if (featured === 'true') {
      query += ' AND p.is_featured = TRUE';
    }

    if (bestseller === 'true') {
      query += ' AND p.is_bestseller = TRUE';
    }

    if (isNew === 'true') {
      query += ' AND p.is_new = TRUE';
    }

    // Sorting
    const sortOptions = {
      'newest': 'p.created_at DESC',
      'price-low': 'p.price ASC',
      'price-high': 'p.price DESC',
      'rating': 'p.rating DESC',
      'name': 'p.name ASC'
    };
    query += ` ORDER BY ${sortOptions[sort] || sortOptions.newest}`;

    // Pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [products] = await pool.query(query, params);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = TRUE';
    const countParams = [];

    if (category) {
      countQuery += ' AND c.slug = ?';
      countParams.push(category);
    }

    if (search) {
      countQuery += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }

    const [countResult] = await pool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      products: products.map(p => ({
        ...p,
        images: p.images ? JSON.parse(p.images) : [],
        tags: p.tags ? JSON.parse(p.tags) : [],
        attributes: p.attributes ? JSON.parse(p.attributes) : {}
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single product by slug
router.get('/:slug', async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT p.*, c.name as category_name, c.slug as category_slug FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.slug = ? AND p.is_active = TRUE',
      [req.params.slug]
    );

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = products[0];
    res.json({
      ...product,
      images: product.images ? JSON.parse(product.images) : [],
      tags: product.tags ? JSON.parse(product.tags) : [],
      attributes: product.attributes ? JSON.parse(product.attributes) : {}
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get featured products
router.get('/featured/list', async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_featured = TRUE AND p.is_active = TRUE ORDER BY p.created_at DESC LIMIT 8'
    );

    res.json(products.map(p => ({
      ...p,
      images: p.images ? JSON.parse(p.images) : []
    })));
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get bestsellers
router.get('/bestsellers/list', async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_bestseller = TRUE AND p.is_active = TRUE ORDER BY p.rating DESC LIMIT 8'
    );

    res.json(products.map(p => ({
      ...p,
      images: p.images ? JSON.parse(p.images) : []
    })));
  } catch (error) {
    console.error('Get bestsellers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get new arrivals
router.get('/new/arrivals', async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_new = TRUE AND p.is_active = TRUE ORDER BY p.created_at DESC LIMIT 8'
    );

    res.json(products.map(p => ({
      ...p,
      images: p.images ? JSON.parse(p.images) : []
    })));
  } catch (error) {
    console.error('Get new arrivals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create product (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      slug,
      description,
      shortDescription,
      price,
      salePrice,
      stockQuantity,
      sku,
      categoryId,
      images,
      featuredImage,
      isFeatured,
      isNew,
      isBestseller,
      tags,
      attributes
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO products (name, slug, description, short_description, price, sale_price, stock_quantity, sku, category_id, images, featured_image, is_featured, is_new, is_bestseller, tags, attributes) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, slug, description, shortDescription, price, salePrice, stockQuantity,
        sku, categoryId, JSON.stringify(images), featuredImage, isFeatured, isNew,
        isBestseller, JSON.stringify(tags), JSON.stringify(attributes)
      ]
    );

    // Update category product count
    if (categoryId) {
      await pool.query(
        'UPDATE categories SET product_count = (SELECT COUNT(*) FROM products WHERE category_id = ? AND is_active = TRUE) WHERE id = ?',
        [categoryId, categoryId]
      );
    }

    res.status(201).json({ message: 'Product created successfully', id: result.insertId });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update product (Admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      shortDescription,
      price,
      salePrice,
      stockQuantity,
      sku,
      categoryId,
      images,
      featuredImage,
      isActive,
      isFeatured,
      isNew,
      isBestseller,
      tags,
      attributes
    } = req.body;

    await pool.query(
      `UPDATE products SET 
        name = ?, description = ?, short_description = ?, price = ?, sale_price = ?,
        stock_quantity = ?, sku = ?, category_id = ?, images = ?, featured_image = ?,
        is_active = ?, is_featured = ?, is_new = ?, is_bestseller = ?, tags = ?, attributes = ?
       WHERE id = ?`,
      [
        name, description, shortDescription, price, salePrice, stockQuantity,
        sku, categoryId, JSON.stringify(images), featuredImage, isActive,
        isFeatured, isNew, isBestseller, JSON.stringify(tags), JSON.stringify(attributes),
        req.params.id
      ]
    );

    // Update category product counts
    if (categoryId) {
      await pool.query(
        'UPDATE categories SET product_count = (SELECT COUNT(*) FROM products WHERE category_id = ? AND is_active = TRUE) WHERE id = ?',
        [categoryId, categoryId]
      );
    }

    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete product (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [product] = await pool.query('SELECT category_id FROM products WHERE id = ?', [req.params.id]);
    const categoryId = product[0]?.category_id;

    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);

    // Update category product count
    if (categoryId) {
      await pool.query(
        'UPDATE categories SET product_count = (SELECT COUNT(*) FROM products WHERE category_id = ? AND is_active = TRUE) WHERE id = ?',
        [categoryId, categoryId]
      );
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
