import { db } from '../db.js';

// ⚠️ VULNERABILIDADE: "autenticação" = confiar num header x-user-id enviado pelo cliente.
// Não há token nem assinatura. No Burp/curl, mande "x-user-id: 1" e você vira o admin.
export function requireAuth(req, res, next) {
  const id = Number(req.get('x-user-id'));
  if (!id) return res.status(401).json({ erro: 'Não autenticado' });
  const user = db.prepare('SELECT id, uuid, nome, email, role, plano FROM users WHERE id = ?').get(id);
  if (!user) return res.status(401).json({ erro: 'Usuário não existe' });
  req.user = user; // o servidor acredita em quem o cliente diz ser
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ erro: 'Acesso restrito a administradores' });
  next();
}
