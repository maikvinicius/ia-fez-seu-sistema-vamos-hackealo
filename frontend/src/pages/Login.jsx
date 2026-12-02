import { useState } from 'react';
import { useAuth } from '../auth.jsx';

// ⚠️ VULNERABILIDADE: nenhum limite de tentativas, nem no front nem no back.
// O formulário aceita quantas tentativas quiserem (e a API também).
export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('ana@cliente.dev');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  async function entrar(e) {
    e.preventDefault();
    setErro('');
    try {
      await login(email, senha);
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div className="login-page">
      <form className="card login" onSubmit={entrar}>
        <div className="brand big">
          <span className="logo">⚡</span> VibeCRM
        </div>
        <p className="muted">O CRM de freelancers feito 100% com IA ✨</p>
        <label>
          E-mail
          <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
        </label>
        <label>
          Senha
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
        </label>
        {erro && <div className="alert error">{erro}</div>}
        <button>Entrar</button>
      </form>
    </div>
  );
}
