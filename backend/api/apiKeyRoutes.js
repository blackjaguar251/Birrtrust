import crypto from 'node:crypto';
import { pool } from '../db.js';
import { getSessionUserId, verifyPassword } from '../auth.js';

const encryptionSecret = process.env.API_KEY_ENCRYPTION_SECRET || process.env.SESSION_SECRET || 'birrtrust-local-session-secret-change-me';
const encryptionKey = crypto.createHash('sha256').update(encryptionSecret).digest();

function hashKey(key) { return crypto.createHash('sha256').update(key).digest('hex'); }

function encryptKey(value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey, iv);
  const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString('base64url')).join('.');
}

function decryptKey(value) {
  const [encodedIv, encodedTag, encodedCiphertext] = value.split('.');
  const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey, Buffer.from(encodedIv, 'base64url'));
  decipher.setAuthTag(Buffer.from(encodedTag, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(encodedCiphertext, 'base64url')), decipher.final()]).toString('utf8');
}

function requireSession(request, response) {
  const userId = getSessionUserId(request);
  if (!userId) { response.status(401).json({ message: 'Sign in is required.' }); return null; }
  return userId;
}

export function registerApiKeyRoutes(app) {
  app.get('/api/auth/api-keys', async (request, response) => {
    const userId = requireSession(request, response); if (!userId) return;
    try {
      const result = await pool.query('SELECT id, name, key_prefix, created_at, last_used_at, key_encrypted IS NOT NULL AS can_reveal FROM api_keys WHERE user_id = $1 AND revoked_at IS NULL ORDER BY created_at DESC', [userId]);
      return response.json({ keys: result.rows });
    } catch (error) { console.error('List API keys failed:', error); return response.status(500).json({ message: 'Unable to load API keys.' }); }
  });

  app.post('/api/auth/api-keys', async (request, response) => {
    const userId = requireSession(request, response); if (!userId) return;
    const name = request.body?.name?.trim() || 'My application';
    if (name.length > 80) return response.status(400).json({ message: 'Key name must be 80 characters or fewer.' });
    const key = `bt_live_${crypto.randomBytes(24).toString('base64url')}`;
    try {
      const result = await pool.query('INSERT INTO api_keys (user_id, name, key_prefix, key_hash, key_encrypted) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, key_prefix, created_at', [userId, name, key.slice(0, 16), hashKey(key), encryptKey(key)]);
      return response.status(201).json({ key, record: result.rows[0], warning: 'Copy this key now. It will not be shown again.' });
    } catch (error) { console.error('Create API key failed:', error); return response.status(500).json({ message: 'Unable to create API key.' }); }
  });

  app.post('/api/auth/api-keys/:id/reveal', async (request, response) => {
    const userId = requireSession(request, response); if (!userId) return;
    const password = request.body?.password;
    if (typeof password !== 'string' || !password) return response.status(400).json({ message: 'Enter your account password to reveal this key.' });
    try {
      const result = await pool.query(`SELECT api_keys.key_encrypted, users.password_hash
        FROM api_keys JOIN users ON users.id = api_keys.user_id
        WHERE api_keys.id = $1 AND api_keys.user_id = $2 AND api_keys.revoked_at IS NULL`, [request.params.id, userId]);
      const row = result.rows[0];
      if (!row) return response.status(404).json({ message: 'Active API key not found.' });
      if (!(await verifyPassword(password, row.password_hash))) return response.status(401).json({ message: 'That password is incorrect.' });
      if (!row.key_encrypted) return response.status(409).json({ message: 'This key was created before secure key recovery was available. Create a replacement key to reveal it later.' });
      return response.json({ key: decryptKey(row.key_encrypted) });
    } catch (error) {
      console.error('Reveal API key failed:', error);
      return response.status(500).json({ message: 'Unable to reveal this API key.' });
    }
  });

  app.post('/api/auth/api-keys/:id/recover', async (request, response) => {
    const userId = requireSession(request, response); if (!userId) return;
    const password = request.body?.password;
    if (typeof password !== 'string' || !password) return response.status(400).json({ message: 'Enter your account password to replace this key.' });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await client.query(`SELECT api_keys.id, api_keys.name, api_keys.key_encrypted, users.password_hash
        FROM api_keys JOIN users ON users.id = api_keys.user_id
        WHERE api_keys.id = $1 AND api_keys.user_id = $2 AND api_keys.revoked_at IS NULL
        FOR UPDATE OF api_keys`, [request.params.id, userId]);
      const oldKey = result.rows[0];
      if (!oldKey) { await client.query('ROLLBACK'); return response.status(404).json({ message: 'Active API key not found.' }); }
      if (!(await verifyPassword(password, oldKey.password_hash))) { await client.query('ROLLBACK'); return response.status(401).json({ message: 'That password is incorrect.' }); }
      if (oldKey.key_encrypted) { await client.query('ROLLBACK'); return response.status(409).json({ message: 'This key can be revealed directly; it does not need replacing.' }); }

      const replacement = `bt_live_${crypto.randomBytes(24).toString('base64url')}`;
      const inserted = await client.query(`INSERT INTO api_keys (user_id, name, key_prefix, key_hash, key_encrypted)
        VALUES ($1, $2, $3, $4, $5) RETURNING id, name, key_prefix, created_at`, [userId, oldKey.name, replacement.slice(0, 16), hashKey(replacement), encryptKey(replacement)]);
      await client.query('UPDATE api_keys SET revoked_at = NOW() WHERE id = $1', [oldKey.id]);
      await client.query('COMMIT');
      return response.json({ key: replacement, record: inserted.rows[0], replaced: true, warning: 'The previous key has been revoked. Copy this replacement now.' });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      console.error('Replace legacy API key failed:', error);
      return response.status(500).json({ message: 'Unable to replace this API key.' });
    } finally { client.release(); }
  });

  app.delete('/api/auth/api-keys/:id', async (request, response) => {
    const userId = requireSession(request, response); if (!userId) return;
    try {
      const result = await pool.query('UPDATE api_keys SET revoked_at = NOW() WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL RETURNING id', [request.params.id, userId]);
      if (!result.rowCount) return response.status(404).json({ message: 'API key not found.' });
      return response.status(204).end();
    } catch (error) { console.error('Revoke API key failed:', error); return response.status(500).json({ message: 'Unable to revoke API key.' }); }
  });

  app.get('/api/auth/usage', async (request, response) => {
    const userId = requireSession(request, response); if (!userId) return;
    try {
      const [summary, recent] = await Promise.all([
        pool.query(`SELECT COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status_code BETWEEN 200 AND 299)::int AS successful,
          COUNT(*) FILTER (WHERE status_code >= 400)::int AS failed
          FROM api_requests WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '30 days'`, [userId]),
        pool.query('SELECT endpoint, status_code, duration_ms, created_at FROM api_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 8', [userId]),
      ]);
      return response.json({ plan: { name: 'Developer · Free', period: 'Last 30 days', limit: 1000, price: 0, currency: 'ETB', interval: 'month' }, usage: summary.rows[0], recent: recent.rows });
    } catch (error) { console.error('Load usage failed:', error); return response.status(500).json({ message: 'Unable to load usage information.' }); }
  });
}

export async function authenticateApiKey(request, response, next) {
  const key = request.headers['x-api-key'];
  if (!key) return response.status(401).json({ success: false, message: 'Missing x-api-key header.' });
  try {
    const result = await pool.query('UPDATE api_keys SET last_used_at = NOW() WHERE key_hash = $1 AND revoked_at IS NULL RETURNING id, user_id', [hashKey(key)]);
    if (!result.rowCount) return response.status(401).json({ success: false, message: 'Invalid or revoked API key.' });
    request.apiUserId = result.rows[0].user_id;
    request.apiKeyId = result.rows[0].id;
    const startedAt = Date.now();
    response.on('finish', () => {
      pool.query('INSERT INTO api_requests (user_id, api_key_id, endpoint, status_code, duration_ms) VALUES ($1, $2, $3, $4, $5)', [request.apiUserId, request.apiKeyId, request.path, response.statusCode, Date.now() - startedAt])
        .catch((error) => console.error('Request usage logging failed:', error.message));
    });
    return next();
  } catch (error) { console.error('API key authentication failed:', error); return response.status(500).json({ success: false, message: 'API authentication is unavailable.' }); }
}
