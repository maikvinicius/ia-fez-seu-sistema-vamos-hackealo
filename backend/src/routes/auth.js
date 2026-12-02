import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { db, conferirSenha } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

// ⚠️ VULNERABILIDADE: login SEM JWT. Confere a senha e devolve o usuário.
// Nenhum token de sessão é emitido: o front só guarda "logado=true" + o usuário
// no localStorage e, a cada request, manda "x-user-id". Trocar esse id = trocar de conta.
authRouter.post('/login', (req, res) => {
  const { email, senha } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').toLowerCase());
  if (!user || !conferirSenha(String(senha || ''), user.senha_hash)) {
    return res.status(401).json({ erro: 'E-mail ou senha inválidos' });
  }
  // token apenas para a integração com o Supabase (a sessão do app não usa token nenhum)
  const supabaseToken = jwt.sign(
    { sub: user.uuid, role: 'authenticated', aud: 'authenticated', email: user.email },
    config.supabaseJwtSecret,
    { expiresIn: '1h' },
  );
  const { id, uuid, nome, email: mail, role, plano } = user;
  res.json({ user: { id, uuid, nome, email: mail, role, plano }, supabaseToken });
});

authRouter.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
authRouter.post('/logout', (req, res) => res.json({ ok: true }));
