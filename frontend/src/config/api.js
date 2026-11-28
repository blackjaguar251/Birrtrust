export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
export const APP_BASE = import.meta.env.BASE_URL;
export const pagePath = (path = '') => `${APP_BASE}${path.replace(/^\//, '')}`;
