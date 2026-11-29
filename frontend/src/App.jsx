import React from 'react';
import LoginPage from './components/Auth/LoginPage.jsx';
import SignupPage from './components/Auth/SignupPage.jsx';
import Dashboard from './components/Dashboard/Dashboard.jsx';
import AdminDashboard from './components/AdminDashboard/AdminDashboard.jsx';
import HomePage from './components/HomePage/HomePage.jsx';
import DocumentationPage from './components/Documentation/DocumentationPage.jsx';
import RestApiExamplesPage from './components/Documentation/RestApiExamplesPage.jsx';
import { APP_BASE } from './config/api.js';

export default function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '');
  const path = pathname.endsWith('/login')
    ? '/login'
    : pathname.endsWith('/signup')
      ? '/signup'
      : pathname.endsWith('/dashboard')
        ? '/dashboard'
        : pathname.endsWith('/admin')
          ? '/admin'
        : pathname.endsWith('/docs')
          ? '/docs'
          : pathname.endsWith('/rest-api')
            ? '/rest-api'
        : pathname === APP_BASE.replace(/\/+$/, '') || pathname === ''
          ? '/'
          : pathname;

  if (path === '/login') return <LoginPage />;
  if (path === '/signup') return <SignupPage />;
  if (path === '/dashboard') return <Dashboard />;
  if (path === '/admin') return <AdminDashboard />;
  if (path === '/docs') return <DocumentationPage mode="docs" />;
  if (path === '/rest-api') return <RestApiExamplesPage />;

  return <HomePage />;
}
