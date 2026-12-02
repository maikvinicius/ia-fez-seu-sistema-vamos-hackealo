import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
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

// CORS com lista de origens permitidas (allowlist). Nada de "origin: true" com credenciais.
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || config.corsOrigins.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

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
  // Nunca devolve stack trace / detalhes internos para o cliente
  res.status(500).json({ erro: 'Erro interno' });
});

app.listen(config.port, () => console.log(`⚡ VibeCRM API em http://localhost:${config.port}`));
