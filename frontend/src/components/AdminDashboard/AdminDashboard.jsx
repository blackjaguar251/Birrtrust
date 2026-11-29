import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Brand from '../Brand/Brand.jsx';
import { API_BASE, pagePath } from '../../config/api.js';
import '../../styles/AdminDashboard.css';

const sections = [
  { id: 'overview', icon: '◫', label: 'Overview' },
  { id: 'users', icon: '♙', label: 'Users' },
  { id: 'requests', icon: '⌁', label: 'API requests' },
];

async function readJson(response) {
  try { return await response.json(); } catch { return {}; }
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function formatDate(value, includeTime = false) {
  if (!value) return 'No activity yet';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(undefined, includeTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { dateStyle: 'medium' });
}

export default function AdminDashboard() {
  const session = localStorage.getItem('birrtrustSession');
  const [admin, setAdmin] = useState(null);
  const [activePage, setActivePage] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const signOut = useCallback(() => {
    localStorage.removeItem('birrtrustUser');
    localStorage.removeItem('birrtrustSession');
    window.location.replace(pagePath());
  }, []);

  const loadSection = useCallback(async (section = 'overview') => {
    if (!session) {
      window.location.replace(pagePath('login'));
      return;
    }
    setLoading(true);
    setError('');
    const endpoint = section === 'users' ? '/api/admin/users'
      : section === 'requests' ? '/api/admin/requests' : '/api/admin/overview';
    try {
      const response = await fetch(API_BASE + endpoint, { headers: { Authorization: 'Bearer ' + session } });
      const result = await readJson(response);
      if (response.status === 401) {
        signOut();
        return;
      }
      if (response.status === 403) {
        window.location.replace(pagePath('dashboard'));
        return;
      }
      if (!response.ok) throw new Error(result.message || 'Unable to load admin data.');
      if (section === 'users') setUsers(result.users || []);
      else if (section === 'requests') setRequests(result.requests || []);
      else {
        setAdmin(result.admin);
        setOverview(result);
        setUsers(result.users || []);
      }
    } catch (loadError) {
      setError(loadError.message || 'Could not connect to BirrTrust. Check that the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [session, signOut]);

  useEffect(() => { loadSection('overview'); }, [loadSection]);

  function selectSection(id) {
    setActivePage(id);
    loadSection(id);
  }

  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query));
  }, [search, users]);

  const pageLabel = sections.find((section) => section.id === activePage)?.label || 'Overview';
  const stats = overview?.stats || {};
  const chartDays = overview?.daily || [];
  const peakRequests = Math.max(1, ...chartDays.map((day) => Number(day.requests || 0)));

  return <main className="admin-app">
    <aside className="admin-sidebar">
      <Brand />
      <div className="admin-identity"><span className="admin-avatar">{(admin?.name || 'A').slice(0, 1).toUpperCase()}</span><span><b>{admin?.name || 'Administrator'}</b><small>BirrTrust admin</small></span><i>ADMIN</i></div>
      <span className="admin-sidebar-label">MANAGEMENT</span>
      <nav className="admin-menu" aria-label="Admin sections">
        {sections.map((section) => <button type="button" key={section.id} className={activePage === section.id ? 'is-active' : ''} onClick={() => selectSection(section.id)}><span>{section.icon}</span>{section.label}{section.id === 'users' && overview?.stats && <i>{formatNumber(stats.total_users)}</i>}</button>)}
      </nav>
      <div className="admin-sidebar-bottom"><div className="admin-security"><span>✳</span><b>Protected workspace</b><small>Admin access is checked by the server.</small></div><button type="button" className="admin-signout" onClick={signOut}><span>↪</span> Sign out</button></div>
    </aside>

    <section className="admin-main">
      <header className="admin-topbar"><div><span>Admin</span><b>/ {pageLabel}</b></div><div className="admin-topbar-right"><span className="admin-live-dot" /> SYSTEM OVERVIEW <span className="admin-topbar-divider" />{admin?.email}</div></header>
      <div className="admin-content">
        {error && <div className="admin-error" role="alert"><span>{error}</span><button type="button" onClick={() => loadSection(activePage)}>Retry</button></div>}

        {activePage === 'overview' && <>
          <div className="admin-heading"><div><span className="admin-eyebrow">BIRRTRUST CONTROL CENTER</span><h1>Good to see you, {admin?.name?.split(' ')[0] || 'Admin'}.</h1><p>Monitor customer activity and platform API usage.</p></div><button type="button" className="admin-refresh" onClick={() => loadSection('overview')}>↻ Refresh</button></div>
          <div className="admin-metrics">
            <article className="admin-metric admin-metric--featured"><span>REGISTERED USERS</span><strong>{loading && !overview ? '—' : formatNumber(stats.total_users)}</strong><small>{formatNumber(stats.new_users)} joined in the last 30 days</small><i>♙</i></article>
            <article className="admin-metric"><span>ACTIVE API USERS · 30 DAYS</span><strong>{loading && !overview ? '—' : formatNumber(stats.active_users)}</strong><small>Accounts with at least one API request</small><i>●</i></article>
            <article className="admin-metric"><span>API REQUESTS · ALL TIME</span><strong>{loading && !overview ? '—' : formatNumber(stats.total_requests)}</strong><small>{formatNumber(stats.requests_today)} requests today</small><i>⌁</i></article>
            <article className="admin-metric"><span>ACTIVE API KEYS</span><strong>{loading && !overview ? '—' : formatNumber(stats.active_api_keys)}</strong><small>Across all customer accounts</small><i>⌘</i></article>
          </div>

          <div className="admin-overview-grid">
            <section className="admin-panel admin-chart-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">PLATFORM ACTIVITY</span><h2>API requests</h2></div><span className="admin-period">LAST 14 DAYS</span></div><div className="admin-chart" role="img" aria-label="API requests per day over the last 14 days">{chartDays.map((day) => <div className="admin-chart-day" key={String(day.day)} title={`${formatDate(day.day)}: ${formatNumber(day.requests)} requests`}><div className="admin-chart-track"><i style={{ height: `${Math.max(5, Number(day.requests || 0) / peakRequests * 100)}%` }} /></div><small>{new Date(day.day).toLocaleDateString(undefined, { weekday: 'short' })}</small></div>)}</div><div className="admin-chart-caption"><span><i /> Request volume per day</span><b>{formatNumber(stats.requests_30_days)} requests in 30 days</b></div></section>
            <section className="admin-panel admin-health-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">REQUEST HEALTH</span><h2>Last 30 days</h2></div><span className="admin-health-check">✓</span></div><div className="admin-health-number">{formatNumber(stats.successful_30_days)}<small> successful responses</small></div><div className="admin-health-line"><span>Failed requests</span><b>{formatNumber(stats.failed_30_days)}</b></div><div className="admin-health-line"><span>Average response time</span><b>{formatNumber(stats.avg_duration_ms)} ms</b></div><button type="button" onClick={() => selectSection('requests')}>Review request log <span>→</span></button></section>
          </div>
          <section className="admin-panel admin-latest-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">CUSTOMER ACCOUNTS</span><h2>Recent users</h2></div><button type="button" onClick={() => selectSection('users')}>View all users ↗</button></div>{loading && !users.length ? <div className="admin-empty">Loading account activity…</div> : <UsersTable users={users.slice(0, 6)} compact />}</section>
        </>}

        {activePage === 'users' && <>
          <div className="admin-heading"><div><span className="admin-eyebrow">ACCOUNT DIRECTORY</span><h1>Users</h1><p>Registered accounts and their BirrTrust API activity.</p></div><button type="button" className="admin-refresh" onClick={() => loadSection('users')}>↻ Refresh</button></div>
          <section className="admin-panel admin-directory"><div className="admin-directory-toolbar"><span>{formatNumber(users.length)} accounts shown</span><label><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or role" aria-label="Search users" /></label></div>{loading && !users.length ? <div className="admin-empty">Loading users…</div> : visibleUsers.length ? <UsersTable users={visibleUsers} /> : <div className="admin-empty">No users match that search.</div>}</section>
        </>}

        {activePage === 'requests' && <>
          <div className="admin-heading"><div><span className="admin-eyebrow">API OBSERVABILITY</span><h1>Request activity</h1><p>Latest 200 authenticated verification API requests.</p></div><button type="button" className="admin-refresh" onClick={() => loadSection('requests')}>↻ Refresh</button></div>
          <section className="admin-panel admin-directory"><div className="admin-directory-toolbar"><span>{formatNumber(requests.length)} recent requests</span><span className="admin-log-note">Response codes and account owners</span></div>{loading && !requests.length ? <div className="admin-empty">Loading request log…</div> : requests.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>RESULT</th><th>ACCOUNT</th><th>ENDPOINT</th><th>LATENCY</th><th>TIME</th></tr></thead><tbody>{requests.map((request) => <tr key={request.id}><td><span className={`admin-status ${request.status_code >= 400 ? 'is-error' : ''}`}>{request.status_code}</span></td><td><b>{request.user_name || 'Deleted account'}</b><small>{request.user_email || '—'}</small></td><td><code>{request.endpoint}</code></td><td>{formatNumber(request.duration_ms)} ms</td><td>{formatDate(request.created_at, true)}</td></tr>)}</tbody></table></div> : <div className="admin-empty">No API requests have been recorded yet.</div>}</section>
        </>}
      </div>
    </section>
  </main>;
}

function UsersTable({ users, compact = false }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ACCOUNT</th><th>ROLE</th><th>API REQUESTS</th><th>API KEYS</th><th>{compact ? 'JOINED' : 'LAST ACTIVE'}</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td><b>{user.name}</b><small>{user.email}</small></td><td><span className={`admin-role ${user.role === 'admin' ? 'is-admin' : ''}`}>{user.role === 'admin' ? 'Admin' : 'User'}</span></td><td>{formatNumber(user.total_requests)}</td><td>{formatNumber(user.active_api_keys)}</td><td>{formatDate(compact ? user.created_at : user.last_active_at || user.created_at)}</td></tr>)}</tbody></table></div>;
}
