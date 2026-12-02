import { useState } from 'react';
import { api } from '../api.js';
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
    </>
  );
}
