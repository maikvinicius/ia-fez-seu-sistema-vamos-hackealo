import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const faturasRouter = Router();
faturasRouter.use(requireAuth);

const SELECT_FATURA = `
  SELECT f.*, c.nome AS cliente_nome, u.nome AS dono_nome
  FROM faturas f
  LEFT JOIN clientes c ON c.id = f.cliente_id
  JOIN users u ON u.id = f.user_id`;

// Busca a fatura garantindo que pertence ao usuário (ou que ele é admin).
function buscarFaturaAutorizada(req) {
  const f = db.prepare(`${SELECT_FATURA} WHERE f.id = ?`).get(Number(req.params.id));
  if (!f) return null;
  if (f.user_id !== req.user.id && req.user.role !== 'admin') return null; // 404 para não revelar que existe
  return f;
}

faturasRouter.get('/', (req, res) => {
  res.json(db.prepare(`${SELECT_FATURA} WHERE f.user_id = ? ORDER BY f.id`).all(req.user.id));
});

faturasRouter.get('/:id', (req, res) => {
  const f = buscarFaturaAutorizada(req);
  if (!f) return res.status(404).json({ erro: 'Fatura não encontrada' });
  res.json(f);
});

faturasRouter.post('/', (req, res) => {
  const { cliente_id, descricao, valor, vencimento } = req.body || {};
  const v = Number(valor);
  if (!descricao || !Number.isFinite(v) || v <= 0) return res.status(400).json({ erro: 'Dados inválidos' });
  if (cliente_id) {
    const c = db.prepare('SELECT id FROM clientes WHERE id = ? AND user_id = ?').get(Number(cliente_id), req.user.id);
    if (!c) return res.status(400).json({ erro: 'Cliente inválido' });
  }
  const r = db
    .prepare('INSERT INTO faturas (user_id, cliente_id, descricao, valor, vencimento) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.id, cliente_id ? Number(cliente_id) : null, String(descricao).slice(0, 300), v, vencimento || null);
  res.status(201).json(db.prepare(`${SELECT_FATURA} WHERE f.id = ?`).get(r.lastInsertRowid));
});

faturasRouter.get('/:id/comentarios', (req, res) => {
  if (!buscarFaturaAutorizada(req)) return res.status(404).json({ erro: 'Fatura não encontrada' });
  res.json(
    db
      .prepare('SELECT c.id, c.texto, c.criado_em, u.nome AS autor FROM comentarios c JOIN users u ON u.id = c.user_id WHERE fatura_id = ? ORDER BY c.id')
      .all(Number(req.params.id)),
  );
});

faturasRouter.post('/:id/comentarios', (req, res) => {
  if (!buscarFaturaAutorizada(req)) return res.status(404).json({ erro: 'Fatura não encontrada' });
  const texto = String(req.body?.texto || '').trim().slice(0, 1000);
  if (!texto) return res.status(400).json({ erro: 'Comentário vazio' });
  // Guardamos o texto puro; quem exibe (front) é responsável por escapar.
  db.prepare('INSERT INTO comentarios (fatura_id, user_id, texto) VALUES (?, ?, ?)').run(Number(req.params.id), req.user.id, texto);
  res.status(201).json({ ok: true });
});
