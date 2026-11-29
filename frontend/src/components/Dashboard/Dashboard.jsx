import React, { useCallback, useEffect, useState } from 'react';
import Brand from '../Brand/Brand.jsx';
import '../../styles/Dashboard.css';
import '../../styles/ApiKeyActions.css';
import { API_BASE, pagePath } from '../../config/api.js';
const defaultPayload = '{\n  "transactionLink": "",\n  "metadata": {\n    "source": "dashboard-simulator"\n  }\n}';
const menuItems = [
  { id: 'overview', icon: '◫', label: 'Dashboard' },
  { id: 'developer', icon: '⌘', label: 'Developer account' },
  { id: 'simulator', icon: '⌁', label: 'Simulate request' },
];

function extractTransactionId(value) {
  const input = value.trim();
  if (/^https?:\/\//i.test(input)) {
    try { return new URL(input).pathname.split('/').filter(Boolean).pop() || ''; }
    catch { return ''; }
  }
  return input;
}

function addTransactionLinkToPayload(payloadText, transactionLink) {
  try {
    const requestData = JSON.parse(payloadText);
    if (!requestData || Array.isArray(requestData) || typeof requestData !== 'object') return payloadText;
    const { transactionLink: _existingLink, ...additionalData } = requestData;
    return JSON.stringify({ transactionLink, ...additionalData }, null, 2);
  } catch {
    // Keep the user's in-progress JSON intact until it becomes valid again.
    return payloadText;
  }
}

async function readJson(response) {
  try { return await response.json(); } catch { return {}; }
}

export default function Dashboard() {
  const storedUser = localStorage.getItem('birrtrustUser');
  let user = null;
  try { user = storedUser ? JSON.parse(storedUser) : null; }
  catch { localStorage.removeItem('birrtrustUser'); }
  const session = localStorage.getItem('birrtrustSession');
  const [activePage, setActivePage] = useState('overview');
  const [keys, setKeys] = useState([]);
  const [usage, setUsage] = useState({ plan: { name: 'Developer · Free', limit: 1000, price: 0, currency: 'ETB', interval: 'month' }, usage: { total: 0, successful: 0, failed: 0 }, recent: [] });
  const [keyName, setKeyName] = useState('');
  const [newKey, setNewKey] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [simulatorKey, setSimulatorKey] = useState('');
  const [transactionInput, setTransactionInput] = useState('');
  const [payload, setPayload] = useState(defaultPayload);
  const [callback, setCallback] = useState(null);
  const [simulating, setSimulating] = useState(false);
  const [revealKeyId, setRevealKeyId] = useState(null);
  const [revealPassword, setRevealPassword] = useState('');
  const [revealedKey, setRevealedKey] = useState('');
  const [revealError, setRevealError] = useState('');
  const [revokeKeyId, setRevokeKeyId] = useState(null);
  const [revoking, setRevoking] = useState(false);

  const authHeaders = useCallback(() => ({ Authorization: 'Bearer ' + session }), [session]);

  const loadData = useCallback(async () => {
    try {
      const [keyResponse, usageResponse] = await Promise.all([
        fetch(API_BASE + '/api/auth/api-keys', { headers: authHeaders() }),
        fetch(API_BASE + '/api/auth/usage', { headers: authHeaders() }),
      ]);
      if (keyResponse.status === 401 || usageResponse.status === 401) { signOut(); return; }
      const [keyData, usageData] = await Promise.all([readJson(keyResponse), readJson(usageResponse)]);
      if (!keyResponse.ok) throw new Error(keyData.message || 'Unable to load developer account.');
      if (!usageResponse.ok) throw new Error(usageData.message || 'Unable to load request usage.');
      setKeys(keyData.keys || []);
      setUsage(usageData);
    } catch (error) { setMessage(error.message || 'Could not connect to BirrTrust. Check that the backend is running.'); }
    finally { setLoading(false); }
  }, [authHeaders]);

  useEffect(() => {
    if (!session) { window.location.href = pagePath('login'); return; }
    loadData();
  }, [session, loadData]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => setMessage(''), 4500);
    return () => window.clearTimeout(timer);
  }, [message]);

  function signOut() {
    localStorage.removeItem('birrtrustUser');
    localStorage.removeItem('birrtrustSession');
    window.location.href = pagePath();
  }

  async function createKey(event) {
    event.preventDefault(); setCreating(true); setMessage(''); setNewKey('');
    try {
      const response = await fetch(API_BASE + '/api/auth/api-keys', { method: 'POST', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ name: keyName }) });
      const result = await readJson(response);
      if (!response.ok) throw new Error(result.message || 'Unable to generate API key.');
      setNewKey(result.key); setSimulatorKey(result.key); setKeyName(''); setMessage('');
      await loadData();
    } catch (error) { setMessage(error.message || 'Unable to generate API key.'); }
    finally { setCreating(false); }
  }

  async function revokeKey(id) {
    setRevoking(true); setMessage('');
    try {
      const response = await fetch(API_BASE + '/api/auth/api-keys/' + id, { method: 'DELETE', headers: authHeaders() });
      if (!response.ok) { const result = await readJson(response); throw new Error(result.message || 'Unable to revoke API key.'); }
      setNewKey(''); setMessage('API key revoked.'); setRevokeKeyId(null);
      if (String(revealKeyId) === String(id)) hideRevealedKey();
      await loadData();
    } catch (error) { setMessage(error.message || 'Unable to revoke API key.'); }
    finally { setRevoking(false); }
  }

  async function revealKey(event, id) {
    event.preventDefault(); setRevealError('');
    try {
      const selectedKey = keys.find((key) => String(key.id) === String(id));
      const endpoint = selectedKey?.can_reveal ? 'reveal' : 'recover';
      const response = await fetch(API_BASE + '/api/auth/api-keys/' + id + '/' + endpoint, {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: revealPassword }),
      });
      const result = await readJson(response);
      if (!response.ok) throw new Error(result.message || 'Unable to reveal this key.');
      if (result.replaced) {
        setNewKey(result.key); setSimulatorKey(result.key); setMessage('Replacement key created. The previous key has been revoked.');
        setRevealKeyId(null); setRevealPassword(''); setRevealedKey('');
        await loadData();
      } else {
        setRevealedKey(result.key); setRevealPassword('');
      }
    } catch (error) { setRevealError(error.message || 'Unable to reveal this key.'); }
  }

  function hideRevealedKey() {
    setRevealKeyId(null); setRevealPassword(''); setRevealedKey(''); setRevealError('');
  }

  async function copyText(value) {
    try { await navigator.clipboard.writeText(value); setMessage('Copied to clipboard.'); }
    catch { setMessage('Clipboard is unavailable. Select and copy the text manually.'); }
  }

  async function runSimulation(event) {
    event.preventDefault(); setSimulating(true); setCallback(null); setMessage('');
    const transactionId = extractTransactionId(transactionInput);
    if (!/^v2-[A-Za-z0-9_-]{8,120}$/.test(transactionId)) {
      setCallback({ status: 400, body: { success: false, message: 'Enter a CBE transaction ID beginning with v2-, or paste its receipt link.' } });
      setSimulating(false); return;
    }
    if (!simulatorKey.trim()) {
      setCallback({ status: 401, body: { success: false, message: 'Enter an API key or generate one in Developer account.' } });
      setSimulating(false); return;
    }
    try {
      const requestData = JSON.parse(payload);
      if (!requestData || Array.isArray(requestData) || typeof requestData !== 'object') throw new Error('Request JSON must be an object.');
      const response = await fetch(API_BASE + '/api/v1/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': simulatorKey.trim() },
        body: JSON.stringify({ ...requestData, transactionLink: transactionInput.trim() }),
      });
      setCallback({ status: response.status, body: await readJson(response) });
      window.setTimeout(loadData, 400);
    } catch (error) {
      setCallback({ status: 0, body: { success: false, message: error instanceof SyntaxError ? 'Request body is not valid JSON.' : error.message || 'Could not connect to the API.' } });
    } finally { setSimulating(false); }
  }

  const plan = usage.plan || { name: 'Developer · Free', limit: 1000, price: 0, currency: 'ETB', interval: 'month' };
  const stats = usage.usage || { total: 0, successful: 0, failed: 0 };
  const quotaPercent = Math.min(100, Math.round((stats.total / (plan.limit || 1000)) * 100));

  return (
    <main className="dashboard-app">
      <aside className="dashboard-sidebar">
        <Brand />
        <div className="dashboard-workspace"><span className="workspace-avatar">{(user?.name || 'B').slice(0, 1).toUpperCase()}</span><div><b>{user?.name || 'BirrTrust user'}</b><small>Personal workspace</small></div><span className="workspace-chevron">⌄</span></div>
        <span className="sidebar-label">WORKSPACE</span>
        <nav className="dashboard-menu" aria-label="Dashboard sections">
          {menuItems.map((item) => <button type="button" key={item.id} className={activePage === item.id ? 'is-active' : ''} onClick={() => { setActivePage(item.id); setMessage(''); }}><span>{item.icon}</span>{item.label}{item.id === 'developer' && <i>{keys.length}</i>}</button>)}
        </nav>
        <div className="sidebar-bottom"><div className="sidebar-plan"><span className="plan-gem">✦</span><b>Developer plan</b><small>Free tier · 1,000 calls / month</small><button type="button" onClick={() => setActivePage('overview')}>View usage ↗</button></div><button className="sidebar-signout" type="button" onClick={signOut}><span>↪</span> Sign out</button></div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar"><div><span>Workspace</span><b>/ {menuItems.find((item) => item.id === activePage)?.label}</b></div><div className="dashboard-topbar__right"><span className="api-status-dot" /> API operational <span className="topbar-divider" /> <span className="topbar-user">{user?.name || user?.email}</span></div></header>

        {activePage === 'overview' && <div className="dashboard-view">
          <div className="dashboard-view-heading"><div><span className="dash-eyebrow">YOUR WORKSPACE</span><h1>Good to see you, {user?.name?.split(' ')[0] || 'there'}.</h1><p>Here’s how your integration is doing.</p></div><button type="button" className="refresh-button" onClick={loadData}>↻ Refresh</button></div>
          <div className="metric-grid">
            <article className="metric-card metric-card--highlight"><span>REQUESTS · 30 DAYS</span><strong>{loading ? '—' : stats.total.toLocaleString()}</strong><small><b>{stats.successful}</b> successful calls</small><div className="metric-spark"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
            <article className="metric-card"><span>SUCCESSFUL</span><strong>{loading ? '—' : stats.successful.toLocaleString()}</strong><small>Requests returned successfully</small><span className="metric-icon metric-icon--green">✓</span></article>
            <article className="metric-card"><span>NEEDS ATTENTION</span><strong>{loading ? '—' : stats.failed.toLocaleString()}</strong><small>Requests with an error response</small><span className="metric-icon metric-icon--orange">!</span></article>
          </div>
          <div className="overview-columns">
            <section className="dashboard-panel plan-panel"><div className="panel-heading"><div><span className="dash-eyebrow">CURRENT PLAN</span><h2>{plan.name}</h2></div><span className="plan-badge">ACTIVE</span></div><div className="plan-price"><b>{Number(plan.price || 0) === 0 ? 'Free' : Number(plan.price).toLocaleString() + ' ' + (plan.currency || 'ETB')}</b><span>per month · {keys.length} active API keys</span></div><p>Requests counted across your API keys over the last 30 days.</p><div className="quota-row"><b>{stats.total.toLocaleString()} <span>/ {Number(plan.limit || 1000).toLocaleString()} requests</span></b><span>{quotaPercent}%</span></div><div className="quota-track"><i style={{ width: quotaPercent + '%' }} /></div><button type="button" onClick={() => setActivePage('developer')}>Manage API keys <span>→</span></button></section>
            <section className="dashboard-panel activity-panel"><div className="panel-heading"><div><span className="dash-eyebrow">LATEST ACTIVITY</span><h2>Recent requests</h2></div><button type="button" onClick={() => setActivePage('simulator')}>Open simulator ↗</button></div>{usage.recent?.length ? <div className="activity-list">{usage.recent.slice(0, 5).map((item, index) => <div className="activity-row" key={String(item.created_at) + index}><span className={item.status_code < 400 ? 'activity-code activity-code--ok' : 'activity-code activity-code--bad'}>{item.status_code}</span><div><b>{item.endpoint}</b><small>{new Date(item.created_at).toLocaleString()}</small></div><span>{item.duration_ms} ms</span></div>)}</div> : <div className="activity-empty"><span>⌁</span><b>No API activity yet</b><small>Run a request in the simulator to see it here.</small></div>}</section>
          </div>
          <section className="quickstart-panel"><div><span className="dash-eyebrow">READY TO BUILD?</span><h2>Take your first request for a spin.</h2><p>Try a real CBE receipt ID in the built-in simulator, or start creating your integration.</p></div><button type="button" onClick={() => setActivePage('simulator')}>Open simulator <span>↗</span></button></section>
        </div>}

        {activePage === 'developer' && <div className="dashboard-view">
          <div className="dashboard-view-heading"><div><span className="dash-eyebrow">DEVELOPER ACCOUNT</span><h1>Your API keys.</h1><p>Create and manage credentials for your applications.</p></div><span className="secure-tag">♢ Keys are stored securely</span></div>
          {message && <div className="dashboard-alert" role="status"><span>{message}</span><button type="button" aria-label="Dismiss message" onClick={() => setMessage('')}>×</button></div>}
          <section className="dashboard-panel keys-panel"><div className="panel-heading"><div><span className="dash-eyebrow">CREDENTIALS</span><h2>API keys <span className="count-badge">{keys.length}</span></h2></div><span className="key-security-note">Only the key fingerprint is stored.</span></div>
            <form className="key-create-form" onSubmit={createKey}><label htmlFor="key-name">Name this key</label><div><input id="key-name" value={keyName} onChange={(event) => setKeyName(event.target.value)} maxLength="80" placeholder="e.g. Storefront production" /><button type="submit" disabled={creating}>{creating ? 'Creating…' : '+ Generate new key'}</button></div></form>
            {newKey && <div className="new-key-banner"><div><strong>New key created · copy it now</strong><code>{newKey}</code><small>You won’t be able to view the full key again.</small></div><button type="button" onClick={() => copyText(newKey)}>Copy key</button></div>}
            <div className="managed-key-list">{loading ? <p className="empty-keys">Loading keys…</p> : keys.length ? keys.map((key) => <article className="managed-key" key={key.id}>
              <div className="key-mark">⌘</div>
              <div className="managed-key__info"><b>{key.name}</b><code>{key.key_prefix}••••••••••••</code><small>Created {new Date(key.created_at).toLocaleDateString()}{key.last_used_at ? ' · Last used ' + new Date(key.last_used_at).toLocaleDateString() : ' · Not used yet'}</small></div>
              <div className="key-actions">
                <span className="key-live"><i /> Active</span>
                <button className="key-action-button" type="button" onClick={() => { if (String(revealKeyId) === String(key.id)) hideRevealedKey(); else { setRevealKeyId(key.id); setRevokeKeyId(null); setRevealedKey(''); setRevealPassword(''); setRevealError(''); } }}>{String(revealKeyId) === String(key.id) ? 'Cancel' : key.can_reveal ? 'Reveal / copy' : 'Replace & copy'}</button>
                <button className="key-action-button key-revoke-button" type="button" onClick={() => { hideRevealedKey(); setRevokeKeyId(String(revokeKeyId) === String(key.id) ? null : key.id); }}>Revoke</button>
              </div>
              {String(revealKeyId) === String(key.id) && (revealedKey ? <div className="key-revealed"><div><small>API key revealed for this session</small><code>{revealedKey}</code></div><button type="button" onClick={() => copyText(revealedKey)}>Copy key</button></div> : <form className="key-reveal-form" onSubmit={(event) => revealKey(event, key.id)}><label htmlFor={'reveal-password-' + key.id}>{key.can_reveal ? 'Confirm your account password to reveal this key' : 'This older key cannot be recovered. Confirm your password to replace it and revoke the old key.'}</label><div><input id={'reveal-password-' + key.id} type="password" autoComplete="current-password" value={revealPassword} onChange={(event) => setRevealPassword(event.target.value)} required placeholder="Your account password" /><button type="submit">{key.can_reveal ? 'Confirm & reveal' : 'Confirm & replace'}</button></div>{revealError && <small role="alert">{revealError}</small>}</form>)}
              {String(revokeKeyId) === String(key.id) && <div className="key-revoke-confirm" role="group" aria-label="Confirm API key revocation"><div><b>Revoke “{key.name}”?</b><small>Apps using this key will lose access immediately.</small></div><button type="button" className="key-keep-button" onClick={() => setRevokeKeyId(null)} disabled={revoking}>Keep key</button><button type="button" className="key-confirm-revoke" onClick={() => revokeKey(key.id)} disabled={revoking}>{revoking ? 'Revoking…' : 'Revoke key'}</button></div>}
            </article>) : <div className="empty-keys"><span>⌘</span><b>No active keys yet</b><small>Generate a key above to connect your application.</small></div>}</div>
          </section>
        </div>}

        {activePage === 'simulator' && <div className="dashboard-view simulator-view">
          <div className="dashboard-view-heading"><div><span className="dash-eyebrow">REQUEST LAB</span><h1>API simulator.</h1><p>Send a test request with your key and inspect the exact server response.</p></div><span className="sim-method">POST <b>/api/v1/verify</b></span></div>
          <div className="simulator-grid">
            <form className="dashboard-panel simulator-form" onSubmit={runSimulation}>
              <div className="sim-section-heading"><span>01</span><div><b>Request setup</b><small>Configure your API call</small></div></div>
              <label htmlFor="sim-api-key">API key</label><div className="sim-key-field"><input id="sim-api-key" type="password" autoComplete="off" value={simulatorKey} onChange={(event) => setSimulatorKey(event.target.value)} placeholder="bt_live_••••••••••••" /><button type="button" onClick={() => setActivePage('developer')}>Manage</button></div>
              <label htmlFor="sim-transaction">Transaction ID or receipt link</label><input id="sim-transaction" value={transactionInput} onChange={(event) => { const value = event.target.value; setTransactionInput(value); setPayload((current) => addTransactionLinkToPayload(current, value)); }} placeholder="v2-… or paste the CBE receipt URL" />
              <div className="sim-json-label"><label htmlFor="sim-payload">Additional JSON body</label><span>JSON</span></div><textarea id="sim-payload" spellCheck="false" value={payload} onChange={(event) => setPayload(event.target.value)} />
              <small className="sim-help">The transaction ID is added automatically. The submitted host is always fixed by BirrTrust.</small>
              <button className="sim-send-button" type="submit" disabled={simulating}>{simulating ? 'Sending request…' : '▶  Send request'}</button>
            </form>
            <section className="dashboard-panel callback-panel"><div className="callback-heading"><div className="sim-section-heading"><span>02</span><div><b>Callback response</b><small>The server response appears here</small></div></div>{callback && <span className={callback.status >= 200 && callback.status < 300 ? 'response-status response-status--ok' : 'response-status response-status--bad'}>{callback.status || 'ERR'} {callback.status >= 200 && callback.status < 300 ? 'OK' : 'ERROR'}</span>}</div>{callback ? <><div className="callback-meta"><span>application/json</span><button type="button" onClick={() => copyText(JSON.stringify(callback.body, null, 2))}>Copy response</button></div><pre className="callback-code">{JSON.stringify(callback.body, null, 2)}</pre></> : <div className="callback-empty"><span>⌁</span><b>Waiting for a request</b><small>Send a request to see its status and JSON response.</small></div>}</section>
          </div>
          <div className="simulator-footnote"><span>ⓘ</span> This simulator sends a live request to the verification API. Successful calls count toward your plan usage.</div>
        </div>}
      </section>
    </main>
  );
}

