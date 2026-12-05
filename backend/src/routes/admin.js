import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const adminRouter = Router();

// ⚠️ VULNERABILIDADE: o backend só exige estar LOGADO (requireAuth), NÃO exige ser admin.
// A tela de admin é escondida no front por um "if", mas qualquer usuário autenticado
// chama /api/admin/* direto (curl/Burp) e recebe 200 com os dados de todos.
adminRouter.use(requireAuth);

adminRouter.get('/usuarios', (req, res) => {
  res.json(db.prepare('SELECT id, nome, email, role, plano FROM users ORDER BY id').all());
});

adminRouter.get('/metricas', (req, res) => {
  const faturamento = db.prepare("SELECT COALESCE(SUM(valor),0) AS total FROM faturas WHERE status = 'paga'").get().total;
  const usuarios = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  const receitaPlanos = db.prepare("SELECT COALESCE(SUM(valor),0) AS total FROM pagamentos WHERE status = 'aprovado'").get().total;
  const pagamentos = db.prepare('SELECT p.id, u.email, p.plano, p.valor, p.status, p.criado_em FROM pagamentos p JOIN users u ON u.id = p.user_id ORDER BY p.id DESC').all();
  res.json({ faturamento, usuarios, receitaPlanos, pagamentos });
});
