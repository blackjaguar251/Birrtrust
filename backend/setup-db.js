import crypto from 'node:crypto';
import { promisify } from 'node:util';
import pg from 'pg';

const { Client } = pg;
const scrypt = promisify(crypto.scrypt);
const adminPassword = process.env.PGADMINPASSWORD || process.env.PGPASSWORD;
const appPassword = process.env.PGAPPPASSWORD || 'BirrTrustLocal2026!';
const sqlAppPassword = appPassword.replaceAll("'", "''");

const databasePort = Number(process.env.PGPORT) || 5433;
const admin = new Client({ host: 'localhost', port: databasePort, database: 'postgres', user: 'postgres', ...(adminPassword ? { password: adminPassword } : {}) });
const app = new Client({ host: 'localhost', port: databasePort, database: 'birrtrust', user: 'birrtrust_app', password: appPassword });

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString('hex')}`;
}

try {
  await admin.connect();
  const database = await admin.query("SELECT 1 FROM pg_database WHERE datname = 'birrtrust'");
  if (!database.rowCount) await admin.query('CREATE DATABASE birrtrust');
  const role = await admin.query("SELECT 1 FROM pg_roles WHERE rolname = 'birrtrust_app'");
  if (!role.rowCount) await admin.query(`CREATE USER birrtrust_app WITH PASSWORD '${sqlAppPassword}'`);
  else await admin.query(`ALTER USER birrtrust_app WITH PASSWORD '${sqlAppPassword}'`);
  await admin.query('GRANT ALL PRIVILEGES ON DATABASE birrtrust TO birrtrust_app');
  await admin.query('GRANT USAGE, CREATE ON SCHEMA public TO birrtrust_app');
  await admin.end();

  await app.connect();
  await app.query(`CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await app.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'user'");
  await app.query('GRANT ALL ON TABLE users TO birrtrust_app');
  const passwordHash = await hashPassword('12811281');
  await app.query(`INSERT INTO users (name, email, password_hash)
    VALUES ('sefinew', 'sefinew@birrtrust.com', $1)
    ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash`, [passwordHash]);
  await app.end();
  console.log('Database birrtrust and test user are ready.');
} catch (error) {
  console.error('Database setup failed:', error.message);
  process.exitCode = 1;
}
