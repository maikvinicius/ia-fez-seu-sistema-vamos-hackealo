import { createContext, useContext, useEffect, useState } from 'react';
import { api, aoAtualizarSessao, definirAccessToken, renovarSessao } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState({ user: null, supabaseToken: null });
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    aoAtualizarSessao((s) => setSessao({ user: s.user, supabaseToken: s.supabaseToken }));
    // Ao abrir o app, tenta recuperar a sessão pelo cookie httpOnly de refresh
    renovarSessao().finally(() => setCarregando(false));
  }, []);

  async function login(email, senha) {
    const s = await api('/api/auth/login', { method: 'POST', body: { email, senha } });
    definirAccessToken(s.accessToken);
    setSessao({ user: s.user, supabaseToken: s.supabaseToken });
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    definirAccessToken(null);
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
