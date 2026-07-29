import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function connectWithRetry(config, attempts = 20) {
  let lastErr;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await mysql.createConnection(config);
    } catch (err) {
      lastErr = err;
      console.log(`Waiting for MySQL… (${i + 1}/${attempts})`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw lastErr;
}

async function run() {
  const rootConn = await connectWithRetry({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: 'root',
    password: process.env.MYSQL_ROOT_PASSWORD || 'rootpass',
    multipleStatements: true,
  });

  try {
    await rootConn.query(`CREATE USER IF NOT EXISTS 'humepipe'@'%' IDENTIFIED BY 'humepipe123'`);
    await rootConn.query(`GRANT ALL PRIVILEGES ON humepipe.* TO 'humepipe'@'%'`);
    await rootConn.query(`CREATE USER IF NOT EXISTS 'humepipe'@'localhost' IDENTIFIED BY 'humepipe123'`);
    await rootConn.query(`GRANT ALL PRIVILEGES ON humepipe.* TO 'humepipe'@'localhost'`);
    await rootConn.query('FLUSH PRIVILEGES');
  } catch (err) {
    console.log('User bootstrap note:', err.message);
  }

  let conn = rootConn;
  try {
    conn = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'humepipe',
      password: process.env.DB_PASSWORD || 'humepipe123',
      multipleStatements: true,
    });
  } catch {
    console.log('Using root connection for schema init');
  }

  const schema = fs.readFileSync(path.join(__dirname, '../../sql/schema.sql'), 'utf8');
  const seed = fs.readFileSync(path.join(__dirname, '../../sql/seed.sql'), 'utf8');

  await conn.query(schema);
  console.log('Schema applied');

  const [cats] = await conn.query('SELECT COUNT(*) AS c FROM categories');
  if (cats[0].c === 0) {
    await conn.query(seed);
    console.log('Seed products inserted');
  } else {
    console.log('Seed skipped (data exists)');
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@humepipe.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const hash = await bcrypt.hash(password, 10);
  await conn.execute(
    `INSERT INTO admins (name, email, password_hash)
     VALUES ('HumePipe Admin', ?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), name = VALUES(name)`,
    [email, hash]
  );
  console.log(`Admin ready: ${email} / ${password}`);

  await conn.end();
  if (conn !== rootConn) await rootConn.end().catch(() => {});
  console.log('Database init complete');
}

run().catch((err) => {
  console.error('DB init failed:', err.message);
  console.error(
    'Tip: Start MySQL with `docker compose up -d` from project root, then re-run `npm run db:init`.'
  );
  process.exit(1);
});
