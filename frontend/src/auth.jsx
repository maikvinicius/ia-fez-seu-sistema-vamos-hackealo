import { createContext, useContext, useEffect, useState } from 'react';
import { api, usuarioSalvo, salvarUsuario, limparUsuario } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState({ user: null, supabaseToken: null });
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    // ⚠️ Recupera a sessão lendo o usuário cru do localStorage (dá para editar à mão).
    const u = usuarioSalvo();
    if (u) setSessao({ user: u, supabaseToken: u.supabaseToken || null });
    setCarregando(false);
  }, []);

  async function login(email, senha) {
    const r = await api('/api/auth/login', { method: 'POST', body: { email, senha } });
    salvarUsuario({ ...r.user, supabaseToken: r.supabaseToken });
    setSessao({ user: r.user, supabaseToken: r.supabaseToken });
  }

  async function logout() {
    limparUsuario();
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
