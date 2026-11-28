import React, { useState } from 'react';
import AuthLayout from './AuthLayout.jsx';
import useSessionRedirect from './useSessionRedirect.js';
import logo from '../../assets/logo/companylogo.png';
import { API_BASE } from '../../config/api.js';

export default function SignupPage() {
  const checkingSession = useSessionRedirect();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true); setMessage('');
    try {
      const response = await fetch(API_BASE + '/api/auth/signup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to create account.');
      setMessage('Account created. You can now sign in.');
      setForm({ name: '', email: '', password: '' });
    } catch (error) { setMessage(error.message); }
    finally { setLoading(false); }
  }

  if (checkingSession) return <AuthLayout><div className="auth-heading"><h2>Welcome back</h2><p>Checking your existing session…</p></div></AuthLayout>;

  return <AuthLayout>
    <div className="auth-card__mark"><img className="auth-card__logo" src={logo} alt="BirrTrust" /></div>
    <div className="auth-heading"><h2>Create an account</h2><p>Start verifying payments with BirrTrust</p></div>
    <form className="auth-form" onSubmit={handleSubmit}>
      <label htmlFor="signup-name">Full name</label>
      <input id="signup-name" required autoComplete="name" placeholder="Your name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      <label htmlFor="signup-email">Email address</label>
      <input id="signup-email" type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
      <label htmlFor="signup-password">Password</label>
      <input id="signup-password" type="password" minLength="8" required autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
      <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
      {message && <p className="auth-message" role="status">{message}</p>}
    </form>
    <p className="auth-switch">Already have an account? <a href="/login">Sign in</a></p>
    <a className="auth-back" href="/">Return home</a>
  </AuthLayout>;
}
