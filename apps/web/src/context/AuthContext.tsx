import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../api/client';

interface User {
  id: string;
  email: string;
  role: string;
}

const AuthContext = createContext<{
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
} | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${API_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          setUser(json.data);
          if (json.data.role) {
            localStorage.setItem('userRole', json.data.role);
          }
        }
      } else if (response.status === 401) {
        // Try to refresh token
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          try {
            const refreshRes = await fetch(`${API_URL}/api/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refreshToken }),
            });
            const refreshJson = await refreshRes.json();
            if (refreshRes.ok && refreshJson.success && refreshJson.data) {
              localStorage.setItem('accessToken', refreshJson.data.accessToken);
              localStorage.setItem('refreshToken', refreshJson.data.refreshToken);
              if (refreshJson.data.role) {
                localStorage.setItem('userRole', refreshJson.data.role);
              }
              // Retry getting user info
              const retryRes = await fetch(`${API_URL}/api/auth/me`, {
                headers: {
                  'Authorization': `Bearer ${refreshJson.data.accessToken}`,
                  'Content-Type': 'application/json',
                },
              });
              if (retryRes.ok) {
                const retryJson = await retryRes.json();
                if (retryJson.success && retryJson.data) {
                  setUser(retryJson.data);
                  if (retryJson.data.role) {
                    localStorage.setItem('userRole', retryJson.data.role);
                  }
                }
              }
            }
          } catch (refreshError) {
            // Refresh failed - silently fail, don't clear tokens here
          }
        }
      }
    } catch (error) {
      // Silently fail - don't clear tokens or redirect
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }

    const API_URL = import.meta.env.VITE_API_URL || '';
    const AUTH_ME_URL = `${API_URL}/api/auth/me`;
    const CONTROLLER_TIMEOUT_MS = 15000; // 15s max wait so page never hangs

    const loadUser = async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), CONTROLLER_TIMEOUT_MS);

      try {
        const response = await fetch(AUTH_ME_URL, {
          signal: controller.signal,
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          const json = await response.json();
          if (json.success && json.data) {
            setUser(json.data);
            if (json.data.role) {
              localStorage.setItem('userRole', json.data.role);
            }
            setLoading(false);
            return;
          }
        } else if (response.status === 401) {
          const refreshToken = localStorage.getItem('refreshToken');
          if (refreshToken) {
            try {
              const refreshRes = await fetch(`${API_URL}/api/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
              });
              const refreshJson = await refreshRes.json();
              if (refreshRes.ok && refreshJson.success && refreshJson.data) {
                localStorage.setItem('accessToken', refreshJson.data.accessToken);
                localStorage.setItem('refreshToken', refreshJson.data.refreshToken);
                if (refreshJson.data.role) {
                  localStorage.setItem('userRole', refreshJson.data.role);
                }
                const retryRes = await fetch(AUTH_ME_URL, {
                  headers: {
                    'Authorization': `Bearer ${refreshJson.data.accessToken}`,
                    'Content-Type': 'application/json',
                  },
                });
                if (retryRes.ok) {
                  const retryJson = await retryRes.json();
                  if (retryJson.success && retryJson.data) {
                    setUser(retryJson.data);
                    if (retryJson.data.role) {
                      localStorage.setItem('userRole', retryJson.data.role);
                    }
                    setLoading(false);
                    return;
                  }
                }
              }
            } catch {
              // Refresh failed
            }
          }
        }

        const hasRefreshToken = localStorage.getItem('refreshToken');
        if (!hasRefreshToken) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('userRole');
        }
      } catch (error) {
        clearTimeout(timeoutId);
        // AbortError = timeout; TypeError = network/CORS. Stop loading so user can see login.
        if (!localStorage.getItem('refreshToken')) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('userRole');
        }
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post<{ accessToken: string; refreshToken: string; role: string }>('/api/auth/login', {
      email,
      password,
    });
    if (res.success && res.data) {
      localStorage.setItem('accessToken', res.data.accessToken);
      localStorage.setItem('refreshToken', res.data.refreshToken);
      if (res.data.role) {
        localStorage.setItem('userRole', res.data.role);
      }
      const me = await api.get<{ id: string; email: string; role: string }>('/api/auth/me');
      if (me.success && me.data) {
        setUser(me.data);
        if (me.data.role) {
          localStorage.setItem('userRole', me.data.role);
        }
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userRole');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
