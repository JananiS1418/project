import { createContext, useContext, useState, useEffect } from 'react';
import { auth as authApi } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    try {
      const data = await authApi.me();
      const rawUser = data?.user;
      if (rawUser && typeof rawUser === 'object') {
        const role = ['parent', 'mentor', 'student'].includes(rawUser.role) ? rawUser.role : 'parent';
        setUser({ ...rawUser, role });
      } else {
        setUser(null);
      }
      setStudentProfile(data?.studentProfile ?? null);
    } catch {
      setUser(null);
      setStudentProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const login = async (email, password) => {
    await authApi.login({ email, password });
    await loadUser();
  };

  const signup = async (email, password, name, role) => {
    await authApi.signup({ email, password, name, role });
    await loadUser();
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setStudentProfile(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, studentProfile, loading, login, signup, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
