export const API_URL = import.meta.env.VITE_API_URL;

// ⚠️ VULNERABILIDADE: a "sessão" é só o usuário salvo no localStorage. Não há token
// nem assinatura. A cada request mandamos "x-user-id" — ou seja, o próprio cliente
// declara quem é. Abra o console e rode para virar admin:
//   const u = JSON.parse(localStorage.vibe_user); u.id = 1; localStorage.vibe_user = JSON.stringify(u);
export const usuarioSalvo = () => {
  try {
    return JSON.parse(localStorage.getItem('vibe_user'));
  } catch {
    return null;
  }
};
export const salvarUsuario = (u) => localStorage.setItem('vibe_user', JSON.stringify(u));
export const limparUsuario = () => localStorage.removeItem('vibe_user');

export async function api(path, { method = 'GET', body } = {}) {
  const u = usuarioSalvo();
  const r = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'X-Requested-With': 'VibeCRM',
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(u ? { 'x-user-id': String(u.id) } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.erro || `Erro ${r.status}`), { status: r.status, data });
  return data;
}
