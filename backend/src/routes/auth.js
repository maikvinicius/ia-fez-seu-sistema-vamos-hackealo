import { Router } from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { db, conferirSenha } from '../db.js';
import { requireAuth, revogarAcesso } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';

export const authRouter = Router();

// Máximo de 3 tentativas de login por e-mail+IP a cada 15 minutos.
const loginLimiter = rateLimit({
  janelaMs: 15 * 60 * 1000,
  max: 3,
  chave: (req) => `${req.ip}:${String(req.body?.email || '').toLowerCase()}`,
  mensagem: 'Muitas tentativas de login. Aguarde 15 minutos.',
});

const COOKIE = 'ff_refresh';
const cookieOpts = {
  httpOnly: true, // JS (e XSS) não lê o refresh token
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/auth',
};

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

function emitirTokens(res, user) {
  const accessToken = jwt.sign({ sub: String(user.id), role: user.role, jti: crypto.randomUUID() }, config.jwtSecret, {
    expiresIn: config.accessTokenTtl, // access token curto
    algorithm: 'HS256',
  });
  // Token para o Supabase (RLS usa auth.uid() = sub)
  const supabaseToken = jwt.sign(
    { sub: user.uuid, role: 'authenticated', aud: 'authenticated', email: user.email },
    config.supabaseJwtSecret,
    { expiresIn: config.accessTokenTtl },
  );
  const refresh = crypto.randomBytes(48).toString('base64url');
  const expira = Date.now() + config.refreshTokenTtlDays * 24 * 60 * 60 * 1000;
  db.prepare('INSERT INTO refresh_tokens (user_id, token_hash, expira_em) VALUES (?, ?, ?)').run(user.id, sha256(refresh), expira);
  res.cookie(COOKIE, refresh, { ...cookieOpts, expires: new Date(expira) });
  const { id, uuid, nome, email, role, plano } = user;
  return { accessToken, supabaseToken, user: { id, uuid, nome, email, role, plano } };
}

authRouter.post('/login', loginLimiter, (req, res) => {
  const { email, senha } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').toLowerCase());
  if (!user || !conferirSenha(String(senha || ''), user.senha_hash)) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos', tentativasRestantes: loginLimiter.restantes(req) });
  }
  loginLimiter.reset(req);
  res.json(emitirTokens(res, user));
});

// Header customizado obrigatório: força preflight CORS (bloqueia sites de terceiros).
function exigeHeaderApp(req, res, next) {
  if (req.get('x-requested-with') !== 'VibeCRM') return res.status(400).json({ erro: 'Header obrigatório ausente' });
  next();
}

authRouter.post('/refresh', exigeHeaderApp, (req, res) => {
  const token = req.cookies?.[COOKIE];
  if (!token) return res.status(401).json({ erro: 'Sem sessão' });
  const reg = db.prepare('SELECT * FROM refresh_tokens WHERE token_hash = ?').get(sha256(token));
  if (!reg || reg.revogado || reg.expira_em < Date.now()) {
    if (reg && reg.revogado) {
      // Reuso de token já rotacionado => possível roubo: revoga todas as sessões do usuário
      db.prepare('UPDATE refresh_tokens SET revogado = 1 WHERE user_id = ?').run(reg.user_id);
    }
    res.clearCookie(COOKIE, cookieOpts);
    return res.status(401).json({ erro: 'Sessão expirada' });
  }
  // Rotação: o refresh token antigo é invalidado a cada uso
  db.prepare('UPDATE refresh_tokens SET revogado = 1 WHERE id = ?').run(reg.id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(reg.user_id);
  res.json(emitirTokens(res, user));
});

authRouter.post('/logout', exigeHeaderApp, (req, res) => {
  const token = req.cookies?.[COOKIE];
  if (token) db.prepare('UPDATE refresh_tokens SET revogado = 1 WHERE token_hash = ?').run(sha256(token));
  res.clearCookie(COOKIE, cookieOpts);
  // Mata também o access token atual: depois do logout, o JWT antigo não autentica mais.
  const bearer = (req.get('authorization') || '').replace(/^Bearer /, '');
  if (bearer) {
    try { revogarAcesso(jwt.verify(bearer, config.jwtSecret, { algorithms: ['HS256'] }).jti); }
    catch { /* token já inválido/expirado: nada a revogar */ }
  }
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
