import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const clientesRouter = Router();
clientesRouter.use(requireAuth);

// ⚠️ VULNERABILIDADE (SQL Injection): a busca monta SQL concatenando o texto do
// usuário. Um ' na busca quebra a query. Exemplos no campo de busca de clientes:
//   ' OR '1'='1          -> retorna clientes de TODOS os usuários
//   ' UNION SELECT id, email, senha_hash, role FROM users --   -> vaza hashes/roles
clientesRouter.get('/', (req, res) => {
  const busca = String(req.query.busca || '');
  const sql = `SELECT id, nome, email, documento FROM clientes
               WHERE user_id = ${req.user.id} AND nome LIKE '%${busca}%'
               ORDER BY nome`;
  try {
    res.json(db.prepare(sql).all());
  } catch (e) {
    res.status(400).json({ erro: e.message, sql });
  }
});
