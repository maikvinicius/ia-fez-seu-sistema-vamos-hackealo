import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
// Carrega .env se existir; senão usa o .env.example (valores falsos de dev).
for (const file of ['.env', '.env.example']) {
  const p = path.join(root, file);
  if (fs.existsSync(p)) {
    process.loadEnvFile(p);
    break;
  }
}

export const config = {
  port: Number(process.env.PORT || 3001),
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map((s) => s.trim()),
  jwtSecret: process.env.JWT_SECRET,
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || '15m',
  refreshTokenTtlDays: Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7),
  supabaseJwtSecret: process.env.SUPABASE_JWT_SECRET,
  aiApiKey: process.env.AI_API_KEY,
  aiProviderUrl: process.env.AI_PROVIDER_URL,
};
