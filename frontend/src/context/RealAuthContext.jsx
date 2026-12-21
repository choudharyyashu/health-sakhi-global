import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiUrl } from '../config/api';
import { realGoogleAuthService } from '../services/realGoogleAuth';

const RealAuthContext = createContext(null);
const REAL_TOKEN_KEY = 'globalhealth_real_auth_token';
let inMemoryRealToken = null;

export function getRealAuthToken() {
  if (inMemoryRealToken) return inMemoryRealToken;
  try {
    const t = sessionStorage.getItem(REAL_TOKEN_KEY);
    if (t) inMemoryRealToken = t;
    return t || null;
  } catch {
    return null;
  }
}

function setRealAuthToken(token) {
  inMemoryRealToken = token || null;
  try {
    if (token) {
      sessionStorage.setItem(REAL_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(REAL_TOKEN_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
}

export function RealAuthProvider({ children }) {
  const [realUser, setRealUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getRealAuthToken()));

  useEffect(() => {
    const token = getRealAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(apiUrl('/api/real-auth/me'), {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json().catch(() => ({}));
        if (!cancelled) {
          if (res.ok && data?.success && data?.user) {
            setRealUser(data.user);
          } else {
            setRealAuthToken(null);
            setRealUser(null);
          }
        }
      } catch {
        if (!cancelled) {
          setRealAuthToken(null);
          setRealUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email, password) => {
    try {
      const res = await fetch(apiUrl('/api/real-auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: (email || '').trim(), password: (password || '').trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !data?.token || !data?.user) {
        return { success: false, error: data?.error || `Login failed (${res.status}).` };
      }
      setRealAuthToken(data.token);
      setRealUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Unable to reach authentication server.' };
    }
  };

  const registerPatient = async (name, email, password) => {
    try {
      const res = await fetch(apiUrl('/api/real-auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: (name || '').trim(),
          email: (email || '').trim(),
          password: (password || '').trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !data?.token || !data?.user) {
        return { success: false, error: data?.error || `Registration failed (${res.status}).` };
      }
      setRealAuthToken(data.token);
      setRealUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Unable to reach registration server.' };
    }
  };

  const loginWithGoogle = async () => {
    const cred = await realGoogleAuthService.getCredential();
    if (!cred?.success || !cred?.credential) {
      return { success: false, error: cred?.error || 'Google Sign-In is unavailable.' };
    }
    try {
      const res = await fetch(apiUrl('/api/real-auth/google'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: cred.credential }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !data?.token || !data?.user) {
        return { success: false, error: data?.error || 'Google verification failed.' };
      }
      setRealAuthToken(data.token);
      setRealUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Unable to verify Google token with server.' };
    }
  };

  const logout = async () => {
    const token = getRealAuthToken();
    if (token) {
      try {
        await fetch(apiUrl('/api/real-auth/logout'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Best-effort revocation
      }
    }
    setRealAuthToken(null);
    setRealUser(null);
  };

  const checkAdminAccess = async () => {
    const token = getRealAuthToken();
    const res = await fetch(apiUrl('/api/real-auth/admin/status'), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, data };
  };

  return (
    <RealAuthContext.Provider
      value={{ realUser, loading, login, registerPatient, loginWithGoogle, logout, checkAdminAccess }}
    >
      {children}
    </RealAuthContext.Provider>
  );
}

export function useRealAuth() {
  const ctx = useContext(RealAuthContext);
  if (!ctx) throw new Error('useRealAuth must be used within RealAuthProvider');
  return ctx;
}
