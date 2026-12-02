import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const clientesRouter = Router();
clientesRouter.use(requireAuth);

clientesRouter.get('/', (req, res) => {
  const busca = String(req.query.busca || '');
  // Query parametrizada: o texto do usuário nunca vira SQL.
  const rows = db
    .prepare('SELECT id, nome, email, documento FROM clientes WHERE user_id = ? AND nome LIKE ? ORDER BY nome')
    .all(req.user.id, `%${busca}%`);
  res.json(rows);
});
