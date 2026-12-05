import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  // ⚠️ VULNERABILIDADE: quem é admin é decidido SÓ no cliente, a partir do
  // user.role que veio no JSON da resposta (/api/auth/login ou /api/auth/me).
  // No Burp Suite, um Match & Replace trocando "role":"user" por "role":"admin"
  // na resposta faz o front renderizar o "Painel admin" — e o backend entrega os
  // dados, porque nesta branch /api/admin/* não valida se é admin (só exige login).
  const isAdmin = user.role === 'admin';
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">⚡</span> VibeCRM
        </div>
        <nav>
          <NavLink to="/" end>Faturas</NavLink>
          <NavLink to="/clientes">Clientes</NavLink>
          <NavLink to="/relatorios">Relatórios</NavLink>
          <NavLink to="/planos">Planos</NavLink>
          <NavLink to="/banco">Dados bancários</NavLink>
          {isAdmin && <NavLink to="/admin" className="admin-link">Painel admin</NavLink>}
        </nav>
        <div className="me">
          <div className="avatar">{user.nome[0]}</div>
          <div>
            <strong>{user.nome}</strong>
            <small>
              {user.email}
              <br />
              <span className={`badge plano-${user.plano}`}>{user.plano}</span>
              {isAdmin && <span className="badge admin">admin</span>}
            </small>
          </div>
        </div>
        <button className="ghost" onClick={logout}>Sair</button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
