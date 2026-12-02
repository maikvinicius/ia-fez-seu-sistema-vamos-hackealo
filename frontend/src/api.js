export const API_URL = import.meta.env.VITE_API_URL;

// ⚠️ VULNERABILIDADE: o token fica no localStorage (lido por qualquer JS, inclusive XSS)
// e nunca expira. Sem refresh/rotação: um token roubado funciona para sempre.
export const getToken = () => localStorage.getItem('vibe_token');
export const setToken = (t) => (t ? localStorage.setItem('vibe_token', t) : localStorage.removeItem('vibe_token'));

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const r = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'X-Requested-With': 'VibeCRM',
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.erro || `Erro ${r.status}`), { status: r.status, data });
  return data;
}
