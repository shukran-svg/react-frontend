import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { ensureCsrfToken } from '../utils/csrf';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [csrfReady, setCsrfReady] = useState(false);

  const initCsrf = useCallback(async (forceRefresh = false) => {
    try {
      await ensureCsrfToken({ forceRefresh });
      setCsrfReady(true);
    } catch (error) {
      console.error('CSRF initialization failed:', error);
      setCsrfReady(false);
    }
  }, []);

  useEffect(() => {
    const initialize = async () => {
      await initCsrf();

      const stored = sessionStorage.getItem('semaspace_user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          sessionStorage.removeItem('semaspace_user');
        }
      }

      setLoading(false);
    };

    initialize();
  }, [initCsrf]);

  const login = async (username, password) => {
    await initCsrf();
    const form = new URLSearchParams();
    form.append('username', username);
    form.append('password', password);
    const res = await api.post('/accounts/login/', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    await initCsrf(true);
    const authenticatedUser = { username: res.data.username, role: res.data.role };
    setUser(authenticatedUser);
    sessionStorage.setItem('semaspace_user', JSON.stringify(authenticatedUser));
    return authenticatedUser;
  };

  const register = async (username, password1, password2, role) => {
    await initCsrf();
    const form = new URLSearchParams();
    form.append('username', username);
    form.append('password1', password1);
    form.append('password2', password2);
    form.append('role', role);
    const res = await api.post('/accounts/register/', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    await initCsrf(true);
    const authenticatedUser = { username: res.data.username, role: res.data.role };
    setUser(authenticatedUser);
    sessionStorage.setItem('semaspace_user', JSON.stringify(authenticatedUser));
    return authenticatedUser;
  };

  const logout = async () => {
    try {
      await api.post('/accounts/logout/');
    } catch (error) {
      console.error('Logout request failed:', error);
    }
    setUser(null);
    sessionStorage.removeItem('semaspace_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, csrfReady, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}