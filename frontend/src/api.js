export const API_URL = import.meta.env.VITE_API_URL;

// ⚠️ VULNERABILIDADE (5-jwt-sem-expiracao): o token fica no localStorage (lido por qualquer JS,
// inclusive XSS) e nunca expira. Sem refresh/rotação: um token roubado funciona para sempre.
export const getToken = () => localStorage.getItem('vibe_token');
export const setToken = (t) => (t ? localStorage.setItem('vibe_token', t) : localStorage.removeItem('vibe_token'));

// ⚠️ VULNERABILIDADE (4-login-sem-jwt): o usuário também fica cru no localStorage e, a cada
// request, mandamos "x-user-id" — o próprio cliente declara quem é. No console, vire admin:
//   const u = JSON.parse(localStorage.vibe_user); u.id = 1; localStorage.vibe_user = JSON.stringify(u); location.reload();
export const usuarioSalvo = () => {
  try {
    return JSON.parse(localStorage.getItem('vibe_user'));
  } catch {
    return null;
  }
};
export const salvarUsuario = (u) => (u ? localStorage.setItem('vibe_user', JSON.stringify(u)) : localStorage.removeItem('vibe_user'));

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const u = usuarioSalvo();
  const r = await fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include', // cookie de refresh (usado no demo de CORS da vuln 8)
    headers: {
      'X-Requested-With': 'VibeCRM',
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(u ? { 'x-user-id': String(u.id) } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.erro || `Erro ${r.status}`), { status: r.status, data });
  return data;
}
