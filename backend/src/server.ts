import './config/env';
import app from './app';
import { env } from './config/env';
import pool from './config/database';
import { startOrderExpiryScheduler, stopOrderExpiryScheduler } from './services/scheduler.service';

const startServer = async (): Promise<void> => {
  try {
    // Test koneksi database
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log('✅ Database connected successfully');

    startOrderExpiryScheduler();

    app.listen(env.PORT, () => {
      console.log(`🚀 Server running on http://localhost:${env.PORT}`);
      console.log(`📖 Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    await pool.end();
    process.exit(1);
  }
};

process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  stopOrderExpiryScheduler();
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received. Shutting down gracefully...');
  stopOrderExpiryScheduler();
  await pool.end();
  process.exit(0);
});

startServer();
