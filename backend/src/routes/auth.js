import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { db, conferirSenha } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

// ⚠️ VULNERABILIDADE: JWT assinado SEM expiração (sem "exp") e SEM refresh token.
// O token vale para sempre. Se vazar (ex.: por XSS no localStorage), o atacante usa
// eternamente — não dá para revogar sem trocar o segredo de todo mundo.
// Cole o accessToken em https://jwt.io e repare: não existe campo "exp".
function emitir(user) {
  const accessToken = jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, { algorithm: 'HS256' });
  const supabaseToken = jwt.sign(
    { sub: user.uuid, role: 'authenticated', aud: 'authenticated', email: user.email },
    config.supabaseJwtSecret,
  );
  const { id, uuid, nome, email, role, plano } = user;
  return { accessToken, supabaseToken, user: { id, uuid, nome, email, role, plano } };
}

authRouter.post('/login', (req, res) => {
  const { email, senha } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').toLowerCase());
  if (!user || !conferirSenha(String(senha || ''), user.senha_hash)) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos' });
  }
  res.json(emitir(user));
});

authRouter.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
authRouter.post('/logout', (req, res) => res.json({ ok: true }));
