// const app = require('../server/server');

// module.exports = app;


const serverless = require('serverless-http');
const app = require('../server/server'); // path to your Express app

module.exports = serverless(app);
