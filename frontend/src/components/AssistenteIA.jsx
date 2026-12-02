import { useState } from 'react';
import { api } from '../api.js';

// O front chama o NOSSO backend. A chave do provedor de IA nunca vem pro navegador.
export default function AssistenteIA({ texto, onSugestao }) {
  const [carregando, setCarregando] = useState(false);
  async function sugerir() {
    setCarregando(true);
    try {
      const r = await api('/api/ia/sugestao', { method: 'POST', body: { texto } });
      onSugestao(r.texto);
    } catch (e) {
      alert(e.message);
    } finally {
      setCarregando(false);
    }
  }
  return (
    <button type="button" className="secondary" onClick={sugerir} disabled={carregando || !texto}>
      {carregando ? '…' : '✨ Melhorar com IA'}
    </button>
  );
}
