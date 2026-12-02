// Emulador MÍNIMO do Supabase (PostgREST) rodando 100% offline.
// - Postgres de verdade (PGlite / WASM), com roles anon/authenticated/service_role
// - Aplica ../supabase/migrations/*.sql e ../supabase/seed.sql na inicialização
// - Valida apikey/JWT com o mesmo segredo padrão do Supabase CLI local
// - RLS é aplicado pelo próprio Postgres (SET ROLE + request.jwt.claims)
// Suporta: GET /rest/v1/<tabela>?select=...&coluna=eq.valor&order=coluna.asc  e  POST (insert)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import { PGlite } from '@electric-sql/pglite';

const PORT = 54321;
const JWT_SECRET = 'super-secret-jwt-token-with-at-least-32-characters-long';
const dir = path.resolve(import.meta.dirname, '../supabase');

const db = new PGlite();

// Bootstrap parecido com o que o Supabase cria
await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid $$;
  create function auth.role() returns text language sql stable as $$
    select current_setting('request.jwt.claims', true)::json->>'role' $$;
  grant usage on schema auth to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  -- Igual ao Supabase: tabelas novas no schema public já nascem acessíveis pela API
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
`);

const migrations = fs.readdirSync(path.join(dir, 'migrations')).filter((f) => f.endsWith('.sql')).sort();
for (const f of migrations) {
  await db.exec(fs.readFileSync(path.join(dir, 'migrations', f), 'utf8'));
  console.log(`✔ migration ${f}`);
}
if (fs.existsSync(path.join(dir, 'seed.sql'))) await db.exec(fs.readFileSync(path.join(dir, 'seed.sql'), 'utf8'));

const ident = (s) => {
  if (!/^[a-z_][a-z0-9_]*$/i.test(s)) throw new Error(`identificador inválido: ${s}`);
  return `"${s}"`;
};
const OPS = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=', like: 'like', ilike: 'ilike' };

function send(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'apikey, authorization, content-type, x-client-info, accept-profile, content-profile, prefer, range',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
  });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function claimsDaRequisicao(req) {
  const apikey = req.headers.apikey;
  if (!apikey) throw Object.assign(new Error('No API key found in request'), { status: 401 });
  jwt.verify(apikey, JWT_SECRET); // apikey precisa ser anon ou service_role válida
  const bearer = (req.headers.authorization || '').replace(/^Bearer /, '') || apikey;
  const claims = jwt.verify(bearer, JWT_SECRET);
  if (!['anon', 'authenticated', 'service_role'].includes(claims.role)) {
    throw Object.assign(new Error('role inválida'), { status: 401 });
  }
  return claims;
}

async function comoUsuario(claims, fn) {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${claims.role}`);
    await tx.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(claims)]);
    return fn(tx);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204);
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const m = url.pathname.match(/^\/rest\/v1\/([a-z_][a-z0-9_]*)$/i);
  if (!m) return send(res, 404, { message: 'rota não suportada pelo emulador' });
  try {
    const claims = claimsDaRequisicao(req);
    const tabela = `public.${ident(m[1])}`;

    if (req.method === 'GET') {
      const select = url.searchParams.get('select') || '*';
      const cols = select === '*' ? '*' : select.split(',').map((c) => ident(c.trim())).join(', ');
      const where = [];
      const params = [];
      let order = '';
      for (const [k, v] of url.searchParams) {
        if (k === 'select') continue;
        if (k === 'order') {
          const [col, dirx] = v.split('.');
          order = ` order by ${ident(col)} ${dirx === 'desc' ? 'desc' : 'asc'}`;
          continue;
        }
        const [op, ...rest] = v.split('.');
        if (!OPS[op]) continue;
        params.push(rest.join('.'));
        where.push(`${ident(k)}::text ${OPS[op]} $${params.length}`);
      }
      const sql = `select ${cols} from ${tabela}${where.length ? ' where ' + where.join(' and ') : ''}${order}`;
      const rows = await comoUsuario(claims, async (tx) => (await tx.query(sql, params)).rows);
      console.log(`GET ${m[1]} role=${claims.role} sub=${claims.sub || '-'} -> ${rows.length} linha(s)`);
      return send(res, 200, rows);
    }

    if (req.method === 'POST') {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      const body = JSON.parse(raw || '{}');
      const linhas = Array.isArray(body) ? body : [body];
      const out = await comoUsuario(claims, async (tx) => {
        const inseridas = [];
        for (const linha of linhas) {
          const keys = Object.keys(linha);
          const sql = `insert into ${tabela} (${keys.map(ident).join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')}) returning *`;
          inseridas.push(...(await tx.query(sql, keys.map((k) => linha[k]))).rows);
        }
        return inseridas;
      });
      return send(res, 201, out);
    }
    send(res, 405, { message: 'método não suportado' });
  } catch (e) {
    const status = e.status || (e.name === 'JsonWebTokenError' || e.name === 'TokenExpiredError' ? 401 : 400);
    send(res, status, { message: e.message, code: e.code });
  }
});

server.listen(PORT, () => console.log(`🟢 Supabase local (emulador) em http://localhost:${PORT}/rest/v1`));
