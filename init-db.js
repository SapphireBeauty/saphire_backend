const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const initDb = async () => {
    const host = (process.env.DB_HOST || 'localhost').trim();
    const port = parseInt(process.env.DB_PORT || '3306');
    const user = (process.env.DB_USER || 'root').trim();
    const password = process.env.DB_PASSWORD;
    const database = (process.env.DB_NAME || 'defaultdb').trim();

    try {
        const connection = await mysql.createConnection({
            host,
            port,
            user,
            password,
            database,
            ssl: { rejectUnauthorized: false },
            multipleStatements: true // Essential for running migrations
        });

        console.log(`Connected to ${database} on ${host}`);

        const sqlPath = path.join(__dirname, 'database.sql');
        let sql = fs.readFileSync(sqlPath, 'utf8');

        // Remove DB creation lines to avoid errors on managed DBs
        sql = sql.replace(/CREATE DATABASE[\s\S]*?;/i, '');
        sql = sql.replace(/USE [\s\S]*?;/i, '');

        console.log('Running database.sql...');
        await connection.query(sql);

        console.log('✅ SUCCESS: Database initialized successfully!');
        
        const [tables] = await connection.query('SHOW TABLES');
        console.log('Created tables:', tables.map(t => Object.values(t)[0]));

        await connection.end();
    } catch (err) {
        console.error('❌ FAILURE during initialization:', err.message);
    }
};

initDb();
