import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

async function runSchema() {
  console.log('🔄 Menjalankan schema SQL...');

  // Create a connection without database selected to create the DB first
  const connection = await mysql.createConnection({
    uri: 'mysql://root:@localhost:3306',
    multipleStatements: true
  });

  try {
    const schemaPath = path.resolve(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    await connection.query(sql);
    console.log('✅ Schema berhasil dijalankan dan database concert_ticket_db sudah siap!');
  } catch (error) {
    console.error('❌ Gagal menjalankan schema:', error);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

runSchema().catch((error) => {
  console.error('❌ Gagal terhubung ke MySQL:', error);
  process.exitCode = 1;
});
