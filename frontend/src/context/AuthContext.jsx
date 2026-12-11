import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import api, { AUTH_STORAGE_KEY, SESSION_EXPIRED_EVENT, getStoredAuth } from '../lib/api';
import { AuthContext } from './auth-context';

const persist = (data) => {
  if (data) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
  else localStorage.removeItem(AUTH_STORAGE_KEY);
};

export function AuthProvider({ children }) {
  // Lazy initial state: read the stored session once, synchronously
  const [user, setUser] = useState(getStoredAuth);

  const saveSession = useCallback((data) => {
    persist(data);
    setUser(data);
  }, []);

  // Merge fresh profile data (e.g. after payment) while keeping the token
  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch, token: patch?.token || prev.token };
      persist(next);
      return next;
    });
  }, []);

  const logout = useCallback(() => saveSession(null), [saveSession]);

  const login = useCallback(
    async (email, password) => {
      const { data } = await api.post('/auth/login', { email, password });
      saveSession(data);
      return data;
    },
    [saveSession]
  );

  const register = useCallback(
    async (name, email, password) => {
      const { data } = await api.post('/auth/register', { name, email, password });
      saveSession(data);
      return data;
    },
    [saveSession]
  );

  // Refresh the profile on load so subscription/admin status is never stale
  useEffect(() => {
    if (!getStoredAuth()?.token) return;
    api.get('/users/profile').then(({ data }) => updateUser(data)).catch(() => {});
  }, [updateUser]);

  // Global handler for expired / revoked sessions
  useEffect(() => {
    const onExpired = (e) => {
      if (!getStoredAuth()) return;
      saveSession(null);
      toast.error(e.detail || 'Your session has expired. Please sign in again.');
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [saveSession]);

  const value = useMemo(
    () => ({ user, login, register, logout, updateUser }),
    [user, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
