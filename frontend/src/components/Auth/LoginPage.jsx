import React, { useState } from 'react';
import AuthLayout from './AuthLayout.jsx';
import useSessionRedirect from './useSessionRedirect.js';
import logo from '../../assets/logo/companylogo.png';
import { API_BASE, pagePath } from '../../config/api.js';

export default function LoginPage() {
  const checkingSession = useSessionRedirect();
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch(API_BASE + '/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to sign in.');
      localStorage.setItem('birrtrustUser', JSON.stringify(result.user));
      localStorage.setItem('birrtrustSession', result.sessionToken);
      window.location.href = pagePath(result.user.role === 'admin' ? 'admin' : 'dashboard');
    } catch (error) { setMessage(error.message); }
    finally { setLoading(false); }
  }

  if (checkingSession) return <AuthLayout><div className="auth-heading"><h2>Welcome back</h2><p>Checking your existing session…</p></div></AuthLayout>;

  return <AuthLayout>
    <div className="auth-card__mark"><img className="auth-card__logo" src={logo} alt="BirrTrust" /></div>
    <div className="auth-heading"><h2>Welcome back</h2><p>Sign in to your BirrTrust account</p></div>
    <form className="auth-form" onSubmit={handleSubmit}>
      <label htmlFor="login-email">Email address</label>
      <input id="login-email" type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
      <div className="auth-label-row"><label htmlFor="login-password">Password</label><a href="/signup">Create account</a></div>
      <input id="login-password" type="password" required autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
      <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
      {message && <p className="auth-message" role="status">{message}</p>}
    </form>
    <p className="auth-terms">By continuing, you agree to the <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.</p>
    <a className="auth-back" href="/">Return home</a>
  </AuthLayout>;
}
