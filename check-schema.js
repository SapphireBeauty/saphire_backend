const mysql = require('mysql2/promise');
require('dotenv').config();

const checkSchema = async () => {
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
            ssl: { rejectUnauthorized: false }
        });

        console.log(`Connected to ${database} on ${host}`);

        const [tables] = await connection.query('SHOW TABLES');
        console.log('Tables in database:', tables.map(t => Object.values(t)[0]));

        if (tables.some(t => Object.values(t)[0] === 'users')) {
            const [columns] = await connection.query('DESCRIBE users');
            console.log('\n"users" table structure:');
            console.table(columns.map(c => ({
                Field: c.Field,
                Type: c.Type,
                Null: c.Null,
                Key: c.Key,
                Default: c.Default,
                Extra: c.Extra
            })));
        } else {
            console.log('\n❌ "users" table NOT FOUND!');
        }

        await connection.end();
    } catch (err) {
        console.error('Error checking schema:', err.message);
    }
};

checkSchema();
