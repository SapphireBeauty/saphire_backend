-- Sapphire Beauty Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS sapphire_beauty CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sapphire_beauty;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100),
  postal_code VARCHAR(20),
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  image_url VARCHAR(500),
  product_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  short_description TEXT,
  price DECIMAL(10,2) NOT NULL,
  sale_price DECIMAL(10,2),
  stock_quantity INT DEFAULT 0,
  sku VARCHAR(100),
  category_id INT,
  images JSON,
  featured_image VARCHAR(500),
  rating DECIMAL(2,1) DEFAULT 5.0,
  review_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  is_new BOOLEAN DEFAULT FALSE,
  is_bestseller BOOLEAN DEFAULT FALSE,
  tags JSON,
  attributes JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  user_id INT,
  status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
  payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
  subtotal DECIMAL(10,2) NOT NULL,
  shipping_cost DECIMAL(10,2) DEFAULT 0,
  tax DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  shipping_address JSON,
  billing_address JSON,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Cart Items Table
CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  UNIQUE KEY unique_cart_item (user_id, product_id)
);

-- Insert default admin user (password: admin123)
-- You should change this password after first login
INSERT INTO users (email, password, first_name, last_name, is_admin) VALUES
('admin@sapphirebeauty.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', TRUE)
ON DUPLICATE KEY UPDATE id=id;

-- Insert default categories
INSERT INTO categories (name, slug, description, image_url) VALUES
('Face', 'face', 'Skincare products for your face', '/images/category-face.jpg'),
('Body', 'body', 'Body care and wellness products', '/images/category-body.jpg'),
('Hair', 'hair', 'Hair care and styling products', '/images/category-hair.jpg')
ON DUPLICATE KEY UPDATE id=id;

-- Insert sample products (you can remove these and use your own)
INSERT INTO products (name, slug, description, short_description, price, stock_quantity, category_id, featured_image, rating, review_count, is_active, is_featured, is_new, is_bestseller) VALUES
('Parsley Seed Anti-Oxidant Eye Cream', 'parsley-seed-anti-oxidant-eye-cream', 'A potent anti-oxidant blend formulated with generous doses of Vitamins C and E to gently nourish and protect the delicate skin surrounding the eyes.', 'Rich anti-oxidant eye cream with Vitamins C and E', 73.00, 50, 1, '/images/product-1.jpg', 4.0, 12, TRUE, TRUE, FALSE, TRUE),
('Mineral UV Filters SPF 15', 'mineral-uv-filters-spf-15', 'Lightweight mineral sunscreen with SPF 15 protection. Formulated with antioxidants for daily defense.', 'Lightweight mineral sunscreen SPF 15', 8.90, 100, 1, '/images/product-2.jpg', 5.0, 8, TRUE, FALSE, TRUE, FALSE),
('Squalane Cleanser', 'squalane-cleanser', 'A gentle, moisturizing cleanser that effectively removes makeup and impurities while maintaining skin barrier.', 'Gentle moisturizing cleanser', 7.90, 75, 1, '/images/product-3.jpg', 5.0, 15, TRUE, TRUE, FALSE, TRUE),
('Geranium Leaf Body Scrub', 'geranium-leaf-body-scrub', 'An invigorating body scrub with geranium leaf extract that exfoliates and refreshes the skin.', 'Invigorating body scrub with geranium', 30.00, 40, 2, '/images/product-4.jpg', 5.0, 6, TRUE, FALSE, FALSE, FALSE),
('Violet Leaf Hair Balm', 'violet-leaf-hair-balm', 'A nourishing hair balm that conditions and adds shine to dry, damaged hair.', 'Nourishing hair conditioning balm', 27.00, 60, 3, '/images/product-5.jpg', 4.5, 9, TRUE, FALSE, TRUE, FALSE)
ON DUPLICATE KEY UPDATE id=id;
