const mysql = require('mysql2/promise');
require('dotenv').config();

const test = async () => {
    const host = (process.env.DB_HOST || 'localhost').trim();
    const port = parseInt(process.env.DB_PORT || '3306');
    const user = (process.env.DB_USER || 'root').trim();
    const password = process.env.DB_PASSWORD;
    const database = (process.env.DB_NAME || 'defaultdb').trim();

    console.log('--- Testing Connection Configuration ---');
    console.log(`Host: ${host}`);
    console.log(`Port: ${port}`);
    console.log(`User: ${user}`);
    console.log(`Database: ${database}`);
    console.log('---------------------------------------');

    try {
        const connection = await mysql.createConnection({
            host,
            port,
            user,
            password,
            database,
            ssl: {
                rejectUnauthorized: false
            },
            connectTimeout: 10000
        });

        console.log('✅ SUCCESS: Connected to Aiven MySQL successfully!');
        await connection.end();
    } catch (err) {
        console.error('❌ FAILURE: Could not connect to the database.');
        console.error('Error Details:', err.message);
        
        if (err.message.includes('ETIMEDOUT')) {
            console.log('\nTip: This usually means the IP is blocked or the Port/Host is wrong.');
        } else if (err.message.includes('Access denied')) {
            console.log('\nTip: Check your DB_USER and DB_PASSWORD.');
        }
    }
};

test();
