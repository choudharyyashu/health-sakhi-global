import React, { createContext, useContext, useState, useEffect } from 'react';
import { realGoogleAuthService } from '../services/realGoogleAuth';
import { apiUrl } from '../config/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('globalhealth_auth');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.removeItem('globalhealth_registered_users');
    } catch { /* ignore */ }
    const token = sessionStorage.getItem('globalhealth_auth_token');
    if (!token) return;
    let active = true;
    fetch(apiUrl('/api/auth/me'), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401 || res.status === 403) {
          sessionStorage.removeItem('globalhealth_auth_token');
          localStorage.removeItem('globalhealth_auth');
          setUser(null);
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.success && data.user) {
          setUser(data.user);
          localStorage.setItem('globalhealth_auth', JSON.stringify(data.user));
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const register = async (name, email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();
    const cleanName = name.trim();

    if (!cleanName || !cleanEmail || !cleanPass) {
      return { success: false, error: 'All fields are required.' };
    }

    if (cleanPass.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    try {
      const res = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail, password: cleanPass }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !data.user) {
        return { success: false, error: data?.error || 'Registration failed.' };
      }
      const authUser = data.user;
      if (data.token) {
        sessionStorage.setItem('globalhealth_auth_token', data.token);
      }
      setUser(authUser);
      localStorage.setItem('globalhealth_auth', JSON.stringify(authUser));
      return {
        success: true,
        redirect: authUser.role === 'admin' ? '/admin/dashboard' : '/user/dashboard',
        user: authUser,
      };
    } catch {
      return { success: false, error: 'Unable to reach authentication server. Please try again.' };
    }
  };

  /** Saves a renewed token, and the user's changed details when the server sent them. */
  const setSession = ({ token, user: nextUser }) => {
    if (token) sessionStorage.setItem('globalhealth_auth_token', token);
    if (nextUser) {
      setUser(nextUser);
      localStorage.setItem('globalhealth_auth', JSON.stringify(nextUser));
    }
  };

  // extra: the authenticator code or new password that the server asked for
  const login = async (email, password, role, extra = {}) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: cleanPass, role, ...extra }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success && data.user) {
        const authUser = data.user;
        if (data.token) {
          sessionStorage.setItem('globalhealth_auth_token', data.token);
        }
        setUser(authUser);
        localStorage.setItem('globalhealth_auth', JSON.stringify(authUser));
        return {
          success: true,
          redirect: authUser.role === 'admin' ? '/admin/dashboard' : '/user/dashboard',
        };
      }
      return { success: false, code: data?.code, error: data?.error || 'Incorrect email or password. Please check your details and try again.' };
    } catch {
      return { success: false, error: 'Unable to reach authentication server. Please try again.' };
    }
  };

  const loginWithGoogle = async () => {
    try {
      const credResult = await realGoogleAuthService.getCredential();
      if (!credResult?.success || !credResult?.credential) {
        return { success: false, error: credResult?.error || 'Google sign-in is not configured or was cancelled.' };
      }
      const res = await fetch(apiUrl('/api/real-auth/google'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credResult.credential }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !data.user) {
        return { success: false, error: data?.error || 'Google authentication failed on server.' };
      }
      if (data.token) {
        sessionStorage.setItem('globalhealth_auth_token', data.token);
      }
      setUser(data.user);
      localStorage.setItem('globalhealth_auth', JSON.stringify(data.user));
      return { success: true, redirect: '/user/dashboard', user: data.user };
    } catch (err) {
      return { success: false, error: err?.message || 'Google sign-in is not configured or was cancelled.' };
    }
  };

  const logout = () => {
    const token = sessionStorage.getItem('globalhealth_auth_token');
    if (token) {
      fetch(apiUrl('/api/real-auth/logout'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setUser(null);
    localStorage.removeItem('globalhealth_auth');
    sessionStorage.removeItem('globalhealth_auth_token');
  };

  return (
    <AuthContext.Provider value={{ user, setSession, login, loginWithGoogle, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
