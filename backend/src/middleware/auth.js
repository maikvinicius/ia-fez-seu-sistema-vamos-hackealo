import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { db } from '../db.js';

// ⚠️ VULNERABILIDADES (branch todas-as-brechas: 4 e 5 juntas)
//
// 4-login-sem-jwt: se vier um header "x-user-id", o servidor ACREDITA nele.
//   Não há token nem assinatura. No Burp/curl, mande "x-user-id: 1" e você vira o admin.
// 5-jwt-sem-expiracao: sem x-user-id, aceita o JWT (que não tem "exp" e nunca é revogado).
export function requireAuth(req, res, next) {
  const id = Number(req.get('x-user-id'));
  if (id) {
    const user = db.prepare('SELECT id, uuid, nome, email, role, plano FROM users WHERE id = ?').get(id);
    if (!user) return res.status(401).json({ erro: 'Usuário não existe' });
    req.user = user; // o servidor acredita em quem o cliente diz ser
    return next();
  }

  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ erro: 'Não autenticado' });
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    const user = db.prepare('SELECT id, uuid, nome, email, role, plano FROM users WHERE id = ?').get(Number(payload.sub));
    if (!user) return res.status(401).json({ erro: 'Usuário não existe' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ erro: 'Token inválido' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ erro: 'Acesso restrito a administradores' });
  next();
}
