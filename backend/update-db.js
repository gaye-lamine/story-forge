import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client } = pg;

async function updateDB() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL
    });

    try {
        await client.connect();
        console.log('Connected to PostgreSQL successfully.');

        console.log('Adding missing columns to characters table...');
        await client.query(`
            ALTER TABLE characters 
            ADD COLUMN IF NOT EXISTS role TEXT,
            ADD COLUMN IF NOT EXISTS bio TEXT;
        `);
        console.log('Database updated successfully.');

    } catch (error) {
        console.error('Error updating database:', error);
    } finally {
        await client.end();
    }
}

updateDB();
