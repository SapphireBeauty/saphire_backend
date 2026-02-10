const express = require('express');
const cors = require('cors');
const serverless = require('serverless-http');

const app = express();
app.use(cors());
app.use(express.json());

// Health check route
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Serverless function is working!' });
});

console.log("hello world");
// Export serverless function
module.exports = app; // <-- Use this instead