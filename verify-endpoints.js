const axios = require('axios');
require('dotenv').config();

const API_URL = `http://localhost:${process.env.PORT || 3001}/api`;

const verify = async () => {
    console.log(`--- Verifying Endpoints at ${API_URL} ---`);
    
    try {
        console.log('1. Testing Health Check...');
        const health = await axios.get(`${API_URL}/health`);
        console.log('✅ Health check passed:', health.data);
    } catch (err) {
        console.error('❌ Health check failed:', err.message);
    }

    try {
        console.log('\n2. Testing Mock Registration...');
        const mockUser = {
            email: `test-${Date.now()}@example.com`,
            password: 'password123',
            firstName: 'Test',
            lastName: 'User',
            phone: '1234567890'
        };
        const register = await axios.post(`${API_URL}/auth/register`, mockUser);
        console.log('✅ Registration successful:', register.data.message);
    } catch (err) {
        console.error('❌ Registration failed:');
        if (err.response) {
            console.error('Status:', err.response.status);
            console.error('Data:', err.response.data);
        } else {
            console.error('Error:', err.message);
        }
    }
};

verify();
