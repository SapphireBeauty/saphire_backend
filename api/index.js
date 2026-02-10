// const app = require('../server/server');

// module.exports = app;


const serverless = require('serverless-http');
const app = require('../server'); // imports server.js from parent directory

module.exports = serverless(app);
