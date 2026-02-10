const mysql = require('mysql2/promise');
require('dotenv').config();

const host = (process.env.DB_HOST || 'localhost').trim();
const port = parseInt(process.env.DB_PORT || '3306');
const user = (process.env.DB_USER || 'root').trim();
const database = (process.env.DB_NAME || 'defaultdb').trim();

console.log(`Attempting to connect to host: ${host.substring(0, 5)}... on port: ${port}`);

const pool = mysql.createPool({
  host,
  user,
  password: process.env.DB_PASSWORD,
  database,
  port,
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  connectTimeout: 10000, // 10 seconds
  ssl: {
    rejectUnauthorized: false
  }
});

// Test connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Database connected successfully!');
    connection.release();
  } catch (error) {
    console.error('Database connection failed:', error.message);
  }
};

module.exports = { pool, testConnection };
