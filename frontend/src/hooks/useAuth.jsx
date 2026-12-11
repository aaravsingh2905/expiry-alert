import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('expiryalert_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('expiryalert_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authService.getMe();
        setUser(res.user);
        localStorage.setItem('expiryalert_user', JSON.stringify(res.user));
      } catch {
        localStorage.removeItem('expiryalert_token');
        localStorage.removeItem('expiryalert_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, []);

  const persistSession = (token, userData) => {
    localStorage.setItem('expiryalert_token', token);
    localStorage.setItem('expiryalert_user', JSON.stringify(userData));
    setUser(userData);
  };

  const login = async (Email, Password) => {
    const data = await authService.login({ Email, Password });
    persistSession(data.token, data.user);
    return data;
  };

  const register = async (Name, Email, Password, seedSampleData = true) => {
    const data = await authService.register({ Name, Email, Password, seedSampleData });
    persistSession(data.token, data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('expiryalert_token');
    localStorage.removeItem('expiryalert_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
