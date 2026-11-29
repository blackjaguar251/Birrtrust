import { pool } from '../db.js';
import { getSessionUserId } from '../auth.js';

async function requireAdmin(request, response) {
  const userId = getSessionUserId(request);
  if (!userId) {
    response.status(401).json({ message: 'Sign in is required.' });
    return null;
  }
  try {
    const result = await pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [userId]);
    const user = result.rows[0];
    if (!user) {
      response.status(401).json({ message: 'This session is no longer valid.' });
      return null;
    }
    if (user.role !== 'admin') {
      response.status(403).json({ message: 'Administrator access is required.' });
      return null;
    }
    return user;
  } catch (error) {
    console.error('Admin authorization failed:', error);
    response.status(500).json({ message: 'Unable to verify administrator access.' });
    return null;
  }
}

export function registerAdminRoutes(app) {
  app.get('/api/admin/overview', async (request, response) => {
    const admin = await requireAdmin(request, response);
    if (!admin) return;
    try {
      const [summary, daily, recentUsers] = await Promise.all([
        pool.query(`SELECT
          (SELECT COUNT(*)::int FROM users) AS total_users,
          (SELECT COUNT(DISTINCT user_id)::int FROM api_requests WHERE created_at >= NOW() - INTERVAL '30 days') AS active_users,
          (SELECT COUNT(*)::int FROM users WHERE created_at >= NOW() - INTERVAL '30 days') AS new_users,
          (SELECT COUNT(*)::int FROM api_requests) AS total_requests,
          (SELECT COUNT(*)::int FROM api_requests WHERE created_at >= NOW() - INTERVAL '30 days') AS requests_30_days,
          (SELECT COUNT(*)::int FROM api_requests WHERE created_at >= date_trunc('day', NOW())) AS requests_today,
          (SELECT COUNT(*)::int FROM api_requests WHERE created_at >= NOW() - INTERVAL '30 days' AND status_code BETWEEN 200 AND 299) AS successful_30_days,
          (SELECT COUNT(*)::int FROM api_requests WHERE created_at >= NOW() - INTERVAL '30 days' AND status_code >= 400) AS failed_30_days,
          (SELECT COUNT(*)::int FROM api_keys WHERE revoked_at IS NULL) AS active_api_keys,
          (SELECT COALESCE(ROUND(AVG(duration_ms))::int, 0) FROM api_requests WHERE created_at >= NOW() - INTERVAL '30 days') AS avg_duration_ms`),
        pool.query(`SELECT days.day::date AS day, COUNT(api_requests.id)::int AS requests
          FROM generate_series(date_trunc('day', NOW()) - INTERVAL '13 days', date_trunc('day', NOW()), INTERVAL '1 day') AS days(day)
          LEFT JOIN api_requests ON api_requests.created_at >= days.day
            AND api_requests.created_at < days.day + INTERVAL '1 day'
          GROUP BY days.day ORDER BY days.day`),
        pool.query(`SELECT users.id, users.name, users.email, users.role, users.created_at,
            COUNT(DISTINCT api_requests.id)::int AS total_requests,
            COUNT(DISTINCT api_keys.id) FILTER (WHERE api_keys.revoked_at IS NULL)::int AS active_api_keys,
            MAX(api_requests.created_at) AS last_active_at
          FROM users
          LEFT JOIN api_requests ON api_requests.user_id = users.id
          LEFT JOIN api_keys ON api_keys.user_id = users.id
          GROUP BY users.id ORDER BY users.created_at DESC LIMIT 6`),
      ]);
      return response.json({ admin, stats: summary.rows[0], daily: daily.rows, users: recentUsers.rows });
    } catch (error) {
      console.error('Load admin overview failed:', error);
      return response.status(500).json({ message: 'Unable to load admin overview.' });
    }
  });

  app.get('/api/admin/users', async (request, response) => {
    const admin = await requireAdmin(request, response);
    if (!admin) return;
    try {
      const result = await pool.query(`SELECT users.id, users.name, users.email, users.role, users.created_at,
          COUNT(DISTINCT api_requests.id)::int AS total_requests,
          COUNT(DISTINCT api_keys.id) FILTER (WHERE api_keys.revoked_at IS NULL)::int AS active_api_keys,
          MAX(api_requests.created_at) AS last_active_at
        FROM users
        LEFT JOIN api_requests ON api_requests.user_id = users.id
        LEFT JOIN api_keys ON api_keys.user_id = users.id
        GROUP BY users.id ORDER BY last_active_at DESC NULLS LAST, users.created_at DESC
        LIMIT 500`);
      return response.json({ users: result.rows });
    } catch (error) {
      console.error('Load admin users failed:', error);
      return response.status(500).json({ message: 'Unable to load users.' });
    }
  });

  app.get('/api/admin/requests', async (request, response) => {
    const admin = await requireAdmin(request, response);
    if (!admin) return;
    try {
      const result = await pool.query(`SELECT api_requests.id, api_requests.endpoint, api_requests.status_code,
          api_requests.duration_ms, api_requests.created_at, users.name AS user_name, users.email AS user_email
        FROM api_requests LEFT JOIN users ON users.id = api_requests.user_id
        ORDER BY api_requests.created_at DESC LIMIT 200`);
      return response.json({ requests: result.rows });
    } catch (error) {
      console.error('Load admin requests failed:', error);
      return response.status(500).json({ message: 'Unable to load API requests.' });
    }
  });
}
