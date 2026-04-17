import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, perfil } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(() =>
    localStorage.getItem('x-auth-token') || sessionStorage.getItem('x-auth-token')
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarPerfil() {
      const t = localStorage.getItem('x-auth-token') || sessionStorage.getItem('x-auth-token');
      if (!t) {
        setLoading(false);
        return;
      }
      try {
        const u = await perfil();
        setUsuario(u);
      } catch {
        localStorage.removeItem('x-auth-token');
        sessionStorage.removeItem('x-auth-token');
        setToken(null);
        setUsuario(null);
      } finally {
        setLoading(false);
      }
    }
    cargarPerfil();
  }, [token]);

  const login = async (email, password) => {
    const { token: t, usuario: u } = await apiLogin(email, password);
    localStorage.setItem('x-auth-token', t);
    setToken(t);
    setUsuario(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('x-auth-token');
    sessionStorage.removeItem('x-auth-token');
    setToken(null);
    setUsuario(null);
  };

  const value = { usuario, token, loading, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
