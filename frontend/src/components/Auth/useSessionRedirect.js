import { useEffect, useState } from 'react';
import { API_BASE, pagePath } from '../../config/api.js';

export default function useSessionRedirect() {
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem('birrtrustSession')));

  useEffect(() => {
    const session = localStorage.getItem('birrtrustSession');
    if (!session) { setChecking(false); return undefined; }
    let current = true;

    fetch(API_BASE + '/api/auth/session', { headers: { Authorization: 'Bearer ' + session } })
      .then(async (response) => {
        let result = {};
        try { result = await response.json(); } catch { /* Handle a non-JSON server response below. */ }
        if (!current) return;
        if (response.ok && result.user) {
          localStorage.setItem('birrtrustUser', JSON.stringify(result.user));
          window.location.replace(pagePath(result.user.role === 'admin' ? 'admin' : 'dashboard'));
          return;
        }
        if (response.status === 401) {
          localStorage.removeItem('birrtrustSession');
          localStorage.removeItem('birrtrustUser');
        }
        setChecking(false);
      })
      .catch(() => { if (current) setChecking(false); });

    return () => { current = false; };
  }, []);

  return checking;
}
