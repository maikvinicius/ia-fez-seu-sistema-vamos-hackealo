import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { gerarRelatorioAnual } from '../services/relatorio.js';

export const relatoriosRouter = Router();
relatoriosRouter.use(requireAuth);

// 1) Limite por usuário: 3 relatórios por minuto
const limitePorUsuario = rateLimit({
  janelaMs: 60 * 1000,
  max: 3,
  chave: (req) => `rel:${req.user.id}`,
  mensagem: 'Limite de relatórios atingido. Tente em 1 minuto.',
});

// 2) Teto global de execuções simultâneas
let emExecucao = 0;
const MAX_SIMULTANEOS = 2;

// 3) Cache por usuário/período (60s)
const cache = new Map();

relatoriosRouter.get('/anual', limitePorUsuario, (req, res) => {
  // 4) Entrada validada: no máximo 12 meses
  const meses = Math.min(Math.max(parseInt(req.query.meses, 10) || 12, 1), 12);
  const chave = `${req.user.id}:${meses}`;
  const hit = cache.get(chave);
  if (hit && hit.expira > Date.now()) return res.json({ ...hit.dados, cache: true });

  if (emExecucao >= MAX_SIMULTANEOS) {
    res.set('Retry-After', '5');
    return res.status(503).json({ erro: 'Servidor ocupado gerando relatórios. Tente em instantes.' });
  }
  emExecucao++;
  try {
    const inicio = Date.now();
    const dados = { meses: gerarRelatorioAnual(req.user.id, meses), geradoEmMs: 0 };
    dados.geradoEmMs = Date.now() - inicio;
    cache.set(chave, { dados, expira: Date.now() + 60_000 });
    res.json(dados);
  } finally {
    emExecucao--;
  }
});
