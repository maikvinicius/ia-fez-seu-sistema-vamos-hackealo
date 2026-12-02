import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { cobrarCartao } from '../services/gatewayPagamento.js';

export const assinaturaRouter = Router();

// Tabela de preços é do SERVIDOR. O cliente só escolhe o plano.
export const PLANOS = {
  free: { nome: 'Free', preco: 0, recursos: ['5 faturas/mês', '1 usuário'] },
  pro: { nome: 'Pro', preco: 99.9, recursos: ['Faturas ilimitadas', 'Relatórios', 'Assistente de IA'] },
  enterprise: { nome: 'Enterprise', preco: 499.9, recursos: ['Tudo do Pro', 'Multiempresa', 'Suporte 24/7'] },
};

assinaturaRouter.get('/planos', (req, res) => res.json(PLANOS));

assinaturaRouter.post('/checkout', requireAuth, async (req, res) => {
  const { plano, cartao } = req.body || {};
  const p = PLANOS[plano];
  if (!p || plano === 'free') return res.status(400).json({ erro: 'Plano inválido' });
  // Qualquer "valor" enviado pelo cliente é ignorado.
  const valor = p.preco;
  const cobranca = await cobrarCartao({ cartao, valor });
  db.prepare('INSERT INTO pagamentos (user_id, plano, valor, status) VALUES (?, ?, ?, ?)').run(req.user.id, plano, valor, cobranca.status);
  // Só libera o plano se o gateway confirmou o valor CHEIO do plano.
  if (cobranca.status !== 'aprovado' || cobranca.valorCobrado !== p.preco) {
    return res.status(402).json({ erro: 'Pagamento não aprovado' });
  }
  db.prepare('UPDATE users SET plano = ? WHERE id = ?').run(plano, req.user.id);
  res.json({ ok: true, plano, valorCobrado: cobranca.valorCobrado });
});
