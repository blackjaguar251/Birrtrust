import React from 'react';
import LoginPage from './components/Auth/LoginPage.jsx';
import SignupPage from './components/Auth/SignupPage.jsx';
import Dashboard from './components/Dashboard/Dashboard.jsx';
import HomePage from './components/HomePage/HomePage.jsx';
import { APP_BASE } from './config/api.js';

export default function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '');
  const path = pathname.endsWith('/login')
    ? '/login'
    : pathname.endsWith('/signup')
      ? '/signup'
      : pathname.endsWith('/dashboard')
        ? '/dashboard'
        : pathname === APP_BASE.replace(/\/+$/, '') || pathname === ''
          ? '/'
          : pathname;

  if (path === '/login') return <LoginPage />;
  if (path === '/signup') return <SignupPage />;
  if (path === '/dashboard') return <Dashboard />;

  return <HomePage />;
}
