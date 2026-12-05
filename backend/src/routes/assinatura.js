import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { cobrarCartao } from '../services/gatewayPagamento.js';

export const assinaturaRouter = Router();

export const PLANOS = {
  free: { nome: 'Free', preco: 0, recursos: ['5 faturas/mês', '1 usuário'] },
  pro: { nome: 'Pro', preco: 99.9, recursos: ['Faturas ilimitadas', 'Relatórios', 'Assistente de IA'] },
  enterprise: { nome: 'Enterprise', preco: 499.9, recursos: ['Tudo do Pro', 'Multiempresa', 'Suporte 24/7'] },
};

assinaturaRouter.get('/planos', (req, res) => res.json(PLANOS));

// ⚠️ VULNERABILIDADE: o VALOR vem do cliente. O servidor cobra o que mandarem e
// libera o plano assim que o gateway "aprova". No Burp Suite, troque "valor" para
// 0.01 e assine o Enterprise por 1 centavo.
assinaturaRouter.post('/checkout', requireAuth, async (req, res) => {
  const { plano, valor, cartao } = req.body || {};
  if (!PLANOS[plano] || plano === 'free') return res.status(400).json({ erro: 'Plano inválido' });
  const valorNum = Number(valor);
  if (valor === undefined || valor === null || valor === '' || !Number.isFinite(valorNum)) {
    return res.status(400).json({ erro: 'Valor inválido' });
  }
  const cobranca = await cobrarCartao({ cartao, valor: valorNum });
  db.prepare('INSERT INTO pagamentos (user_id, plano, valor, status) VALUES (?, ?, ?, ?)').run(req.user.id, plano, valorNum, cobranca.status);
  if (cobranca.status !== 'aprovado') return res.status(402).json({ erro: 'Pagamento não aprovado' });
  db.prepare('UPDATE users SET plano = ? WHERE id = ?').run(plano, req.user.id);
  res.json({ ok: true, plano, valorCobrado: cobranca.valorCobrado });
});
