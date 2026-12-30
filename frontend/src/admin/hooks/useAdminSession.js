import { useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getRealAuthToken } from '../../context/RealAuthContext';
import { useAdminStore } from '../store/adminStore';
import { adminRequest } from '../utils/adminApi';

const CHECK_EVERY_MS = 60_000;

function hasExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp * 1000 <= Date.now();
  } catch {
    return false; // Not readable here: the server decides
  }
}

/**
 * Continues the session while the admin is working and ends it after the idle time chosen in
 * Settings. Also looks for new notifications once a minute.
 */
export function useAdminSession(onSessionEnd) {
  const { logout, setSession } = useAuth();
  const { refreshActivities } = useAdminStore();
  const latest = useRef(null);
  latest.current = { logout, setSession, refreshActivities, onSessionEnd };

  useEffect(() => {
    // The separate /real-login page has its own fixed session
    if (getRealAuthToken()) return undefined;
    let isActive = true;
    let wasUsed = true;
    const markUsed = () => { wasUsed = true; };

    const end = () => {
      if (!isActive) return;
      latest.current.logout();
      latest.current.onSessionEnd();
    };
    const check = async () => {
      const token = sessionStorage.getItem('globalhealth_auth_token');
      if (token && hasExpired(token)) return end();
      if (wasUsed) {
        wasUsed = false;
        try {
          const data = await adminRequest('/api/auth/refresh', { method: 'POST' });
          if (isActive) latest.current.setSession(data);
        } catch (err) {
          // Offline or a server fault must not throw the admin out
          if (err.status === 401 || err.status === 403) return end();
        }
      }
      return isActive && latest.current.refreshActivities();
    };

    check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    events.forEach((name) => window.addEventListener(name, markUsed, { passive: true }));
    return () => {
      isActive = false;
      clearInterval(timer);
      events.forEach((name) => window.removeEventListener(name, markUsed));
    };
  }, []);
}
