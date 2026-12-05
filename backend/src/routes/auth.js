import { Router } from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { db, conferirSenha } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const COOKIE = 'ff_refresh';
const cookieOpts = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/auth',
};

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

// ⚠️ VULNERABILIDADE (5-jwt-sem-expiracao): access token JWT assinado SEM expiração (sem "exp").
// O token vale para sempre e o logout não o revoga. Se vazar (ex.: por XSS no localStorage),
// o atacante usa eternamente. Cole o accessToken em https://jwt.io: não existe campo "exp".
// (O cookie de refresh continua existindo aqui só para o demo de CORS da vuln 8.)
function emitirTokens(res, user) {
  const accessToken = jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, { algorithm: 'HS256' });
  const supabaseToken = jwt.sign(
    { sub: user.uuid, role: 'authenticated', aud: 'authenticated', email: user.email },
    config.supabaseJwtSecret,
  );
  const refresh = crypto.randomBytes(48).toString('base64url');
  const expira = Date.now() + config.refreshTokenTtlDays * 24 * 60 * 60 * 1000;
  db.prepare('INSERT INTO refresh_tokens (user_id, token_hash, expira_em) VALUES (?, ?, ?)').run(user.id, sha256(refresh), expira);
  res.cookie(COOKIE, refresh, { ...cookieOpts, expires: new Date(expira) });
  const { id, uuid, nome, email, role, plano } = user;
  return { accessToken, supabaseToken, user: { id, uuid, nome, email, role, plano } };
}

// ⚠️ VULNERABILIDADE (7-rate-limit-login): /login SEM rate limit. Dá para testar milhares de senhas
// (força bruta / credential stuffing) sem nenhum bloqueio.
// Rode: npm run brute-force -- joao@cliente.dev   (vai até achar "dragon2024")
authRouter.post('/login', (req, res) => {
  const { email, senha } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').toLowerCase());
  if (!user || !conferirSenha(String(senha || ''), user.senha_hash)) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos' });
  }
  res.json(emitirTokens(res, user));
});

function exigeHeaderApp(req, res, next) {
  if (req.get('x-requested-with') !== 'VibeCRM') return res.status(400).json({ erro: 'Header obrigatório ausente' });
  next();
}

authRouter.post('/refresh', exigeHeaderApp, (req, res) => {
  const token = req.cookies?.[COOKIE];
  if (!token) return res.status(401).json({ erro: 'Sem sessão' });
  const reg = db.prepare('SELECT * FROM refresh_tokens WHERE token_hash = ?').get(sha256(token));
  if (!reg || reg.revogado || reg.expira_em < Date.now()) {
    if (reg && reg.revogado) db.prepare('UPDATE refresh_tokens SET revogado = 1 WHERE user_id = ?').run(reg.user_id);
    res.clearCookie(COOKIE, cookieOpts);
    return res.status(401).json({ erro: 'Sessão expirada' });
  }
  db.prepare('UPDATE refresh_tokens SET revogado = 1 WHERE id = ?').run(reg.id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(reg.user_id);
  res.json(emitirTokens(res, user));
});

authRouter.post('/logout', exigeHeaderApp, (req, res) => {
  const token = req.cookies?.[COOKIE];
  if (token) db.prepare('UPDATE refresh_tokens SET revogado = 1 WHERE token_hash = ?').run(sha256(token));
  res.clearCookie(COOKIE, cookieOpts);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
