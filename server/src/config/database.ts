import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import process from 'node:process';
import 'dotenv/config';

// Create a connection pool to MySQL
const poolConnection = mysql.createPool({
    uri: process.env.DATABASE_URL,
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60000,
    queueLimit: 0
});

export const db = drizzle(poolConnection);