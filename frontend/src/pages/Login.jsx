import { useEffect, useState } from 'react';
import { useAuth } from '../auth.jsx';

const MAX_TENTATIVAS = 3;
const BLOQUEIO_MS = 15 * 60 * 1000;
const CHAVE = 'ff_login_bloqueio';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('ana@cliente.dev');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [falhas, setFalhas] = useState(0);
  const [bloqueadoAte, setBloqueadoAte] = useState(() => Number(localStorage.getItem(CHAVE)) || 0);
  const [agora, setAgora] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const bloqueado = bloqueadoAte > agora;
  const restante = Math.ceil((bloqueadoAte - agora) / 1000);

  function bloquear(ms) {
    const ate = Date.now() + ms;
    localStorage.setItem(CHAVE, String(ate));
    setBloqueadoAte(ate);
  }

  async function entrar(e) {
    e.preventDefault();
    if (bloqueado) return;
    setErro('');
    try {
      await login(email, senha);
      localStorage.removeItem(CHAVE);
    } catch (err) {
      // Front: UX (avisa e trava o botão). Back: a proteção de verdade (HTTP 429).
      if (err.status === 429) {
        bloquear((err.data?.tenteEmSegundos || 900) * 1000);
        setErro(err.message);
        return;
      }
      const n = falhas + 1;
      setFalhas(n);
      if (n >= MAX_TENTATIVAS) bloquear(BLOQUEIO_MS);
      setErro(`${err.message}. Tentativas restantes: ${err.data?.tentativasRestantes ?? MAX_TENTATIVAS - n}`);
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
        {bloqueado && (
          <div className="alert warn">
            Login bloqueado por segurança. Tente de novo em {Math.floor(restante / 60)}:{String(restante % 60).padStart(2, '0')}
          </div>
        )}
        <button disabled={bloqueado}>Entrar</button>
      </form>
    </div>
  );
}
