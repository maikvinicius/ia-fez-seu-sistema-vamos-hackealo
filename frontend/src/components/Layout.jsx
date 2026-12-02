import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const isAdmin = user.role === 'admin'; // só esconde o menu (UX). Quem protege é o backend.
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
