import mysql from 'mysql2/promise';
import { env } from './env';

// Connection pool - reuse connections untuk performa optimal
const pool = mysql.createPool({
  uri: env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+07:00',
});

export default pool;
