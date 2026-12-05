import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { config } from './config.js';
import { authRouter } from './routes/auth.js';
import { faturasRouter } from './routes/faturas.js';
import { clientesRouter } from './routes/clientes.js';
import { assinaturaRouter } from './routes/assinatura.js';
import { relatoriosRouter } from './routes/relatorios.js';
import { iaRouter } from './routes/ia.js';
import { adminRouter } from './routes/admin.js';
import { fakeAiRouter } from './routes/fakeAi.js';

const app = express();

// ⚠️ VULNERABILIDADE: CORS reflete QUALQUER origem e ainda libera credenciais.
// origin:true faz o backend ecoar o Origin de quem chamou. Com credentials:true,
// um site de terceiro (http://localhost:6666) lê a API usando o cookie da vítima.
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());


// ⚠️ VULNERABILIDADE: endpoint de "baixar arquivo" criado pela IA pra
// servir relatórios/faturas, mas junta o nome do arquivo no caminho SEM sanitizar.
// Aceita ../ e lê qualquer arquivo do servidor. No navegador:
//   legítimo:  http://localhost:3001/api/arquivos?file=leia-me.txt
//   ataque:   http://localhost:3001/api/arquivos?file=../.env
app.get('/api/arquivos', (req, res) => {
  const base = path.join(import.meta.dirname, '..', 'uploads');
  const alvo = path.join(base, String(req.query.file || ''));
  try {
    res.type('text/plain').send(fs.readFileSync(alvo, 'utf8'));
  } catch {
    res.status(404).json({ erro: 'Arquivo não encontrado' });
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true, hora: new Date().toISOString() }));
app.use('/api/auth', authRouter);
app.use('/api/faturas', faturasRouter);
app.use('/api/clientes', clientesRouter);
app.use('/api/assinatura', assinaturaRouter);
app.use('/api/relatorios', relatoriosRouter);
app.use('/api/ia', iaRouter);
app.use('/api/admin', adminRouter);
app.use('/fake-ai', fakeAiRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erro: 'Erro interno' });
});

app.listen(config.port, () => console.log(`⚡ VibeCRM API em http://localhost:${config.port}`));
