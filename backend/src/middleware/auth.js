import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { db } from '../db.js';

// Autenticação: exige "Authorization: Bearer <access token>" válido e não expirado.
export function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ erro: 'Não autenticado' });
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    // Sempre busca o usuário no banco: role/plano vêm do servidor, nunca do cliente.
    const user = db.prepare('SELECT id, uuid, nome, email, role, plano FROM users WHERE id = ?').get(Number(payload.sub));
    if (!user) return res.status(401).json({ erro: 'Usuário não existe' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
}

// Autorização: só admin passa. A checagem é no BACKEND.
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ erro: 'Acesso restrito a administradores' });
  next();
}
