import { useState } from 'react';

// ⚠️ VULNERABILIDADE: o front chama o provedor de IA DIRETO, com a chave embutida.
// A chave (VITE_AI_API_KEY) vai no bundle: abra o DevTools > Network e veja o header
// "Authorization: Bearer sk-...". Qualquer visitante copia a chave e gasta sua conta.
export default function AssistenteIA({ texto, onSugestao }) {
  const [carregando, setCarregando] = useState(false);
  async function sugerir() {
    setCarregando(true);
    try {
      const r = await fetch(import.meta.env.VITE_AI_PROVIDER_URL, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${import.meta.env.VITE_AI_API_KEY}`,
        },
        body: JSON.stringify({ prompt: `Descrição profissional de fatura para: ${texto}` }),
      });
      const data = await r.json();
      onSugestao(data.texto);
    } catch (e) {
      alert('Falha na IA: ' + e.message);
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
