import { Router } from 'express';
import { config } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';

export const iaRouter = Router();

const limite = rateLimit({ janelaMs: 60_000, max: 10, chave: (req) => `ia:${req.user.id}` });

// O front chama o NOSSO backend; a chave do provedor nunca sai do servidor.
iaRouter.post('/sugestao', requireAuth, limite, async (req, res) => {
  const texto = String(req.body?.texto || '').slice(0, 200);
  const r = await fetch(config.aiProviderUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${config.aiApiKey}` },
    body: JSON.stringify({ prompt: `Descrição profissional de fatura para: ${texto}` }),
  });
  if (!r.ok) return res.status(502).json({ erro: 'Falha no provedor de IA' });
  res.json(await r.json());
});
