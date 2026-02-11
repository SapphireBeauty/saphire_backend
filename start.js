const app = require('./server');
const port = process.env.PORT || 3001;

app.listen(port, () => {
    console.log(`-----------------------------------------------`);
    console.log(`🚀 Sapphire Beauty Backend running on PORT: ${port}`);
    console.log(`🔗 Local Health Check: http://localhost:${port}/api/health`);
    console.log(`-----------------------------------------------`);
});
