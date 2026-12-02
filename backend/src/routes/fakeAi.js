import { Router } from 'express';
import { config } from '../config.js';

// Simula um provedor EXTERNO de IA (tipo OpenAI) que cobra por chamada.
// Fica no mesmo processo só para a demo funcionar offline.
export const fakeAiRouter = Router();

let chamadasCobradas = 0;

fakeAiRouter.post('/v1/completions', (req, res) => {
  const auth = req.get('authorization') || '';
  if (auth !== `Bearer ${config.aiApiKey}`) {
    return res.status(401).json({ error: 'invalid_api_key' });
  }
  chamadasCobradas++;
  const prompt = String(req.body?.prompt || '');
  const tema = prompt.split(':').pop().trim() || 'serviço prestado';
  res.json({
    texto: `Prestação de serviços de ${tema}, incluindo planejamento, execução e suporte pós-entrega, conforme escopo acordado.`,
    custoUSD: 0.02,
  });
});

fakeAiRouter.get('/v1/usage', (req, res) => {
  res.json({ chamadasCobradas, faturaUSD: (chamadasCobradas * 0.02).toFixed(2) });
});
