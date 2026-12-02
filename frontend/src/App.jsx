import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Faturas from './pages/Faturas.jsx';
import FaturaDetalhe from './pages/FaturaDetalhe.jsx';
import Clientes from './pages/Clientes.jsx';
import Relatorios from './pages/Relatorios.jsx';
import Planos from './pages/Planos.jsx';
import Banco from './pages/Banco.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const { user, carregando } = useAuth();
  if (carregando) return <div className="loading">Carregando…</div>;
  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Faturas />} />
        <Route path="/faturas/:id" element={<FaturaDetalhe />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/relatorios" element={<Relatorios />} />
        <Route path="/planos" element={<Planos />} />
        <Route path="/banco" element={<Banco />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  );
}
