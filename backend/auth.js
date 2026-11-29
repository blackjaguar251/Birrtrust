import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { pool } from './db.js';

const scrypt = promisify(crypto.scrypt);
const sessionSecret = process.env.SESSION_SECRET || 'birrtrust-local-session-secret-change-me';
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;

function encode(value) { return Buffer.from(value).toString('base64url'); }
function signSession(userId) {
  const payload = encode(JSON.stringify({ userId, issuedAt: Date.now(), expiresAt: Date.now() + sessionDurationMs }));
  const signature = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function getSessionUserId(request) {
  const token = request.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (signatureBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return session.expiresAt > Date.now() ? session.userId : null;
  } catch { return null; }
}

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derivedKey = await scrypt(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), derivedKey);
}

export function registerAuthRoutes(app) {
  app.get('/api/auth/session', async (request, response) => {
    const userId = getSessionUserId(request);
    if (!userId) return response.status(401).json({ message: 'Session is missing or expired.' });
    try {
      const result = await pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [userId]);
      if (!result.rowCount) return response.status(401).json({ message: 'Session is no longer valid.' });
      return response.json({ user: result.rows[0] });
    } catch (error) {
      console.error('Session check failed:', error);
      return response.status(500).json({ message: 'Unable to check the current session.' });
    }
  });

  app.post('/api/auth/signup', async (request, response) => {
    const { name, email, password } = request.body || {};
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
      return response.status(400).json({ message: 'Name, email, and a password of at least 8 characters are required.' });
    }
    try {
      const passwordHash = await hashPassword(password);
      const result = await pool.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, LOWER($2), $3) RETURNING id, name, email, role',
        [name.trim(), email.trim(), passwordHash],
      );
      return response.status(201).json({ user: result.rows[0] });
    } catch (error) {
      if (error.code === '23505') return response.status(409).json({ message: 'An account with that email already exists.' });
      console.error('Signup failed:', error);
      return response.status(500).json({ message: 'Unable to create account right now.' });
    }
  });

  app.post('/api/auth/login', async (request, response) => {
    const { email, password } = request.body || {};
    if (!email?.trim() || !password) return response.status(400).json({ message: 'Email and password are required.' });
    try {
      const result = await pool.query('SELECT id, name, email, password_hash, role FROM users WHERE email = LOWER($1)', [email.trim()]);
      const user = result.rows[0];
      if (!user || !(await verifyPassword(password, user.password_hash))) return response.status(401).json({ message: 'Invalid email or password.' });
      return response.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, sessionToken: signSession(user.id) });
    } catch (error) {
      console.error('Login failed:', error);
      return response.status(500).json({ message: 'Unable to sign in right now.' });
    }
  });
}

export async function ensureAdminAccount() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn('Admin bootstrap skipped: set ADMIN_EMAIL and ADMIN_PASSWORD in the backend environment.');
    return;
  }
  const passwordHash = await hashPassword(password);
  await pool.query(`INSERT INTO users (name, email, password_hash, role)
    VALUES ('BirrTrust Admin', $1, $2, 'admin')
    ON CONFLICT (email) DO UPDATE
    SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = 'admin'`, [email, passwordHash]);
}
