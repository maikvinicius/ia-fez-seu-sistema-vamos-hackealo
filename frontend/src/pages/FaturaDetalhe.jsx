import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { brl } from '../util.js';

export default function FaturaDetalhe() {
  const { id } = useParams();
  const [fatura, setFatura] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState('');

  const carregarComentarios = () => api(`/api/faturas/${id}/comentarios`).then(setComentarios);
  useEffect(() => {
    setErro('');
    setFatura(null);
    api(`/api/faturas/${id}`)
      .then((f) => {
        setFatura(f);
        return carregarComentarios();
      })
      .catch((e) => setErro(e.message));
  }, [id]);

  async function comentar(e) {
    e.preventDefault();
    await api(`/api/faturas/${id}/comentarios`, { method: 'POST', body: { texto } });
    setTexto('');
    carregarComentarios();
  }

  if (erro) return <div className="alert error">{erro} <Link to="/">Voltar</Link></div>;
  if (!fatura) return <div className="loading">Carregando…</div>;

  return (
    <>
      <Link to="/" className="muted">← Faturas</Link>
      <h1>Fatura #{fatura.id}</h1>
      <div className="card details">
        <div><span>Cliente</span><strong>{fatura.cliente_nome || '—'}</strong></div>
        <div><span>Emitida por</span><strong>{fatura.dono_nome}</strong></div>
        <div><span>Valor</span><strong>{brl(fatura.valor)}</strong></div>
        <div><span>Status</span><span className={`status ${fatura.status}`}>{fatura.status}</span></div>
        <div><span>Vencimento</span><strong>{fatura.vencimento}</strong></div>
        <div className="full"><span>Descrição</span><strong>{fatura.descricao}</strong></div>
      </div>

      <h2>Comentários</h2>
      <div className="card comments">
        {comentarios.length === 0 && <p className="muted">Nenhum comentário.</p>}
        {comentarios.map((c) => (
          <div className="comment" key={c.id}>
            <div className="comment-head"><strong>{c.autor}</strong> <small>{c.criado_em}</small></div>
            {/* ⚠️ VULNERABILIDADE (Stored XSS): o comentário é injetado como HTML.
                Poste um comentário com:
                  <img src=x onerror="alert(document.cookie)">
                e todo mundo que abrir a fatura executa o script. */}
            <p dangerouslySetInnerHTML={{ __html: c.texto }} />
          </div>
        ))}
        <form onSubmit={comentar} className="row">
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva um comentário…" />
          <button disabled={!texto}>Comentar</button>
        </form>
      </div>
    </>
  );
}
