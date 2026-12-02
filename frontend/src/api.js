export const API_URL = import.meta.env.VITE_API_URL;

// Access token fica SÓ em memória (não em localStorage): um XSS não consegue
// simplesmente "ler" a sessão. O refresh token está num cookie httpOnly.
let accessToken = null;
let onSessao = () => {};

export const definirAccessToken = (t) => (accessToken = t);
export const aoAtualizarSessao = (fn) => (onSessao = fn);

let refreshEmAndamento = null;
export function renovarSessao() {
  refreshEmAndamento ??= fetch(`${API_URL}/api/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'X-Requested-With': 'VibeCRM' },
  })
    .then(async (r) => {
      if (!r.ok) return null;
      const sessao = await r.json();
      accessToken = sessao.accessToken;
      onSessao(sessao);
      return sessao;
    })
    .finally(() => (refreshEmAndamento = null));
  return refreshEmAndamento;
}

export async function api(path, { method = 'GET', body } = {}, tentarRenovar = true) {
  const r = await fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include',
    headers: {
      'X-Requested-With': 'VibeCRM',
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  // Access token expirou? Renova com o refresh token e tenta de novo uma vez.
  if (r.status === 401 && tentarRenovar && !path.startsWith('/api/auth/')) {
    if (await renovarSessao()) return api(path, { method, body }, false);
  }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.erro || `Erro ${r.status}`), { status: r.status, data, headers: r.headers });
  return data;
}
