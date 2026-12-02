import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { gerarRelatorioAnual } from '../services/relatorio.js';

export const relatoriosRouter = Router();
relatoriosRouter.use(requireAuth);

// ⚠️ VULNERABILIDADE: rota CARA e síncrona, sem rate limit, sem teto de concorrência,
// sem cache e sem validar o tamanho. O cliente escolhe "meses" (ex.: 600) e cada
// chamada trava o event loop do Node. Poucas requisições simultâneas derrubam a API
// inteira (até o /api/health para de responder).
// Rode: npm run flood
relatoriosRouter.get('/anual', (req, res) => {
  const meses = parseInt(req.query.meses, 10) || 12; // sem limite máximo
  const inicio = Date.now();
  const dados = gerarRelatorioAnual(req.user.id, meses);
  res.json({ meses: dados, geradoEmMs: Date.now() - inicio });
});
