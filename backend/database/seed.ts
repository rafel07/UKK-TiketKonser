import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { env } from '../src/config/env';

const pool = mysql.createPool(env.DATABASE_URL);

async function main(): Promise<void> {
  console.log('🌱 Mulai seeding concert_ticket_db...\n');

  // ─── Users ───────────────────────────────────────────────────────────────
  const adminPass    = await bcrypt.hash('admin123', 12);
  const customerPass = await bcrypt.hash('customer123', 12);

  await pool.execute(
    `INSERT INTO users (name, email, password, role)
     VALUES (?, ?, ?, 'ADMIN')
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ['Admin Concert Ticket', 'admin@concertticket.com', adminPass]
  );

  await pool.execute(
    `INSERT INTO users (name, email, password, role)
     VALUES (?, ?, ?, 'CUSTOMER')
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ['Budi Santoso', 'budi@example.com', customerPass]
  );

  console.log('✅ Users seeded');

  // ─── Artists ─────────────────────────────────────────────────────────────
  await pool.execute(
    `INSERT IGNORE INTO artists (id, name, description) VALUES
     (1, 'Raisa',            'Raisa Andriana adalah penyanyi pop Indonesia yang dikenal dengan suara merdunya.'),
     (2, 'Tulus',            'Muhammad Tulus adalah penyanyi dan penulis lagu asal Bukittinggi yang dikenal dengan genre pop dan jazz.'),
     (3, 'Isyana Sarasvati', 'Isyana Sarasvati adalah penyanyi dan komposer berbakat asal Bandung yang menguasai berbagai genre musik.'),
     (4, 'Rizky Febian',     'Rizky Febian adalah penyanyi muda Indonesia dengan suara khas yang digemari banyak pendengar.')`
  );

  console.log('✅ Artists seeded');

  // ─── Events ──────────────────────────────────────────────────────────────
  await pool.execute(
    `INSERT IGNORE INTO events (id, title, description, location, event_date, sale_status, artist_id) VALUES
     (1, 'Raisa: Satu Langkah Lagi Live Concert',
         'Konser spektakuler Raisa yang menghadirkan lagu-lagu hits terbaik dari semua albumnya.',
         'Gelora Bung Karno, Jakarta', '2026-09-20 19:00:00', 'OPEN', 1),
     (2, 'Tulus: Manusia Tour 2026',
         'Tur konser Tulus yang membawa penonton menyelami lagu-lagu dalam album Manusia secara langsung.',
         'Tennis Indoor Senayan, Jakarta', '2026-10-15 19:30:00', 'OPEN', 2),
     (3, 'Isyana Sarasvati: The Icon Tour',
         'Isyana hadir dengan konsep konser yang memukau, memadukan musik pop kontemporer dengan pertunjukan spektakuler.',
         'ICE BSD, Tangerang Selatan', '2026-11-08 18:00:00', 'OPEN', 3),
     (4, 'Rizky Febian: Hingga Tua Bersamamu Tour',
         'Konser romantis Rizky Febian yang membawa penonton larut dalam nuansa cinta.',
         'Balai Sarbini, Jakarta', '2026-12-05 19:00:00', 'OPEN', 4)`
  );

  console.log('✅ Events seeded');

  // ─── Ticket Categories ───────────────────────────────────────────────────
  await pool.execute(
    `INSERT IGNORE INTO ticket_categories (id, event_id, name, price, quota, sold) VALUES
     -- Event 1: Raisa
     (1,  1, 'VVIP',     1500000, 100,  0),
     (2,  1, 'VIP',       850000, 300,  0),
     (3,  1, 'Festival',  350000, 1500, 0),
     -- Event 2: Tulus
     (4,  2, 'Platinum', 1200000, 150, 0),
     (5,  2, 'Gold',      750000, 400, 0),
     (6,  2, 'Silver',    400000, 800, 0),
     -- Event 3: Isyana
     (7,  3, 'Diamond',  2000000,  50, 0),
     (8,  3, 'Gold',      900000, 200, 0),
     (9,  3, 'Regular',   450000, 1000, 0),
     -- Event 4: Rizky Febian
     (10, 4, 'VIP',       950000, 200, 0),
     (11, 4, 'Regular',   400000, 1000, 0)`
  );

  console.log('✅ Ticket categories seeded\n');

  console.log('═══════════════════════════════════════════════');
  console.log('  🎉 Seeding selesai!');
  console.log('  Akun login:');
  console.log('  ADMIN    → admin@concertticket.com / admin123');
  console.log('  CUSTOMER → budi@example.com        / customer123');
  console.log('═══════════════════════════════════════════════\n');
}

main()
  .catch((e) => { console.error('❌ Seed error:', e); process.exit(1); })
  .finally(() => pool.end());
