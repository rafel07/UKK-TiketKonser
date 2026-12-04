import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { env } from '../src/config/env';

const pool = mysql.createPool(env.DATABASE_URL);

async function main(): Promise<void> {
  console.log('Mulai seeding akun sistem concert_ticket_12...');

  const superadminPass = await bcrypt.hash('superadmin123', 12);
  const adminPass = await bcrypt.hash('admin123', 12);

  await pool.execute(
    `INSERT INTO users (name, email, password, role, is_active, is_verified)
     VALUES (?, ?, ?, 'SUPERADMIN', TRUE, TRUE)
     ON DUPLICATE KEY UPDATE name = VALUES(name), password = VALUES(password), role = 'SUPERADMIN', is_active = TRUE`,
    ['Super Admin Concertix', 'superadmin@concertix.com', superadminPass]
  );

  await pool.execute(
    `INSERT INTO users (name, email, password, role, is_active, is_verified)
     VALUES (?, ?, ?, 'ADMIN', TRUE, TRUE)
     ON DUPLICATE KEY UPDATE name = VALUES(name), password = VALUES(password), role = 'ADMIN', is_active = TRUE`,
    ['Admin Concertix', 'admin@concertix.com', adminPass]
  );

  await pool.execute(
    `INSERT INTO system_logs (user_name, user_email, user_role, action, entity_type, description)
     VALUES ('System', 'superadmin@concertix.com', 'SUPERADMIN', 'SYSTEM_INIT', 'SYSTEM', 'Inisialisasi database dan akun Superadmin serta Admin')`
  );

  console.log('Seeding selesai!');
  console.log('SUPERADMIN -> superadmin@concertix.com / superadmin123');
  console.log('ADMIN      -> admin@concertix.com / admin123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(() => pool.end());
