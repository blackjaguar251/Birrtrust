import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
import Cursor from './components/Cursor/Cursor.jsx';

document.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  const href = link?.getAttribute('href');
  if (!href || !href.startsWith('/') || href.startsWith('//')) return;
  event.preventDefault();
  window.location.href = `${import.meta.env.BASE_URL}${href.slice(1)}`;
});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <><Cursor /><App /></>
  </React.StrictMode>,
);
