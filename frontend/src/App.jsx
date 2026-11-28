import React from 'react';
import LoginPage from './components/Auth/LoginPage.jsx';
import SignupPage from './components/Auth/SignupPage.jsx';
import Dashboard from './components/Dashboard/Dashboard.jsx';
import HomePage from './components/HomePage/HomePage.jsx';
import { APP_BASE } from './config/api.js';

export default function App() {
  const path = window.location.pathname.startsWith(APP_BASE)
    ? `/${window.location.pathname.slice(APP_BASE.length)}`
    : window.location.pathname;

  if (path === '/login') return <LoginPage />;
  if (path === '/signup') return <SignupPage />;
  if (path === '/dashboard') return <Dashboard />;

  return <HomePage />;
}
