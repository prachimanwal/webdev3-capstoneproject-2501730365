import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('stagepass_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('stagepass_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('stagepass_token')));
  const { showToast } = useToast();

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem('stagepass_token');
    if (!storedToken) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      localStorage.setItem('stagepass_user', JSON.stringify(data.user));
      return data.user;
    } catch {
      localStorage.removeItem('stagepass_token');
      localStorage.removeItem('stagepass_user');
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('stagepass_token', data.token);
    localStorage.setItem('stagepass_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    await refreshUser();
    showToast(`Welcome back, ${data.user.name}!`, 'success');
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('stagepass_token', data.token);
    localStorage.setItem('stagepass_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    showToast(`Account created for ${data.user.name}!`, 'success');
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network failure on stateless JWT logout
    }
    localStorage.removeItem('stagepass_token');
    localStorage.removeItem('stagepass_user');
    setToken(null);
    setUser(null);
    showToast('Signed out of StagePass', 'info');
  };

  const toggleSavedEvent = async (eventId) => {
    if (!user) {
      showToast('Please sign in to save events to your wishlist', 'info');
      return false;
    }
    const { data } = await api.post(`/auth/saved-events/${eventId}`);
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, savedEvents: data.savedEvents };
      localStorage.setItem('stagepass_user', JSON.stringify(updated));
      return updated;
    });
    showToast(data.message, data.saved ? 'success' : 'info');
    return data.saved;
  };

  const isEventSaved = useCallback(
    (eventId) => {
      if (!user?.savedEvents) return false;
      return user.savedEvents.some((ev) =>
        typeof ev === 'string' ? ev === eventId : ev._id === eventId
      );
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        toggleSavedEvent,
        isEventSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
