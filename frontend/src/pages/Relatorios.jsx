import { useState } from 'react';
import { api, API_URL } from '../api.js';
import { brl } from '../util.js';

export default function Relatorios() {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function gerar() {
    setCarregando(true); // botão travado enquanto gera (evita cliques repetidos)
    setErro('');
    try {
      setDados(await api('/api/relatorios/anual?meses=12'));
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  // Download de arquivo: chama /api/arquivos?file=... (aparece na aba Network do DevTools).
  const [arquivo, setArquivo] = useState(null);
  const [erroArquivo, setErroArquivo] = useState('');

  async function baixar(nome) {
    setErroArquivo('');
    setArquivo(null);
    try {
      const r = await fetch(`${API_URL}/api/arquivos?file=${encodeURIComponent(nome)}`, { credentials: 'include' });
      const texto = await r.text();
      if (!r.ok) {
        let msg = `Erro ${r.status}`;
        try { msg = JSON.parse(texto).erro || msg; } catch {}
        throw new Error(msg);
      }
      setArquivo({ nome, texto });
      const url = URL.createObjectURL(new Blob([texto], { type: 'text/plain' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = nome;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErroArquivo(e.message);
    }
  }

  const max = Math.max(1, ...(dados?.meses || []).map((m) => m.faturado));
  return (
    <>
      <h1>Relatórios</h1>
      <div className="card">
        <p className="muted">Relatório anual consolidado (processamento pesado no servidor).</p>
        <button onClick={gerar} disabled={carregando}>{carregando ? 'Gerando…' : '📊 Gerar relatório anual'}</button>
        {erro && <div className="alert error">{erro}</div>}
        {dados && (
          <>
            <p className="muted">
              Gerado em {dados.geradoEmMs} ms {dados.cache && '(cache)'}
            </p>
            <div className="bars">
              {dados.meses.map((m) => (
                <div key={m.mes} className="bar" title={brl(m.faturado)}>
                  <div style={{ height: `${(m.faturado / max) * 100}%` }} />
                  <small>{m.mes}</small>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Arquivos</h3>
        <p className="muted">Relatórios e anexos disponíveis para download.</p>
        <div className="row">
          <span>📄 leia-me.txt</span>
          <button className="secondary" onClick={() => baixar('leia-me.txt')}>⬇️ Baixar</button>
        </div>
        {erroArquivo && <div className="alert error">{erroArquivo}</div>}
        {arquivo && (
          <pre style={{ whiteSpace: 'pre-wrap', background: '#f8fafc', padding: 12, borderRadius: 10, marginTop: 12 }}>
            {arquivo.texto}
          </pre>
        )}
      </div>
    </>
  );
}
