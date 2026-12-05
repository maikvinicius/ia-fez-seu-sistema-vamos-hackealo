import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken, salvarUsuario } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState({ user: null, supabaseToken: null });
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const token = getToken();
    const sb = localStorage.getItem('vibe_sb');
    if (token) {
      // O token nunca expira, então basta existir no localStorage para "estar logado".
      api('/api/auth/me')
        .then(({ user }) => setSessao({ user, supabaseToken: sb }))
        .catch(() => { setToken(null); salvarUsuario(null); })
        .finally(() => setCarregando(false));
    } else {
      setCarregando(false);
    }
  }, []);

  async function login(email, senha) {
    const s = await api('/api/auth/login', { method: 'POST', body: { email, senha } });
    setToken(s.accessToken);
    salvarUsuario(s.user);
    localStorage.setItem('vibe_sb', s.supabaseToken);
    setSessao({ user: s.user, supabaseToken: s.supabaseToken });
  }

  async function logout() {
    // Só apaga do navegador: o JWT antigo continua valendo para sempre no servidor.
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setToken(null);
    salvarUsuario(null);
    localStorage.removeItem('vibe_sb');
    setSessao({ user: null, supabaseToken: null });
  }

  async function recarregarUsuario() {
    const { user } = await api('/api/auth/me');
    setSessao((s) => ({ ...s, user }));
  }

  return (
    <AuthContext.Provider value={{ ...sessao, carregando, login, logout, recarregarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}
