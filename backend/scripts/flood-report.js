// Demonstra, contra o app LOCAL de demo, o impacto de uma rota cara sem limite de uso.
// Dispara várias chamadas simultâneas no relatório e mede, ao mesmo tempo, a latência
// de um endpoint leve (/api/health). Na branch sem limite, o /health fica lento/sem
// resposta (event loop ocupado); na branch corrigida, o relatório é limitado/cacheado
// e o /health segue rápido.
// Uso: npm run flood -- [requisicoes=30]
const API = process.env.API_URL || 'http://localhost:3001';
const N = Number(process.argv[2] || 30);

const login = await fetch(`${API}/api/auth/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: 'ana@cliente.dev', senha: 'Ana@2026!' }),
});
if (!login.ok) {
  console.log('❌ Não consegui logar (o rate limit de login pode ter bloqueado). Reinicie o backend e tente de novo.');
  process.exit(1);
}
const { accessToken } = await login.json();

console.log(`🚚 Disparando ${N} requisições simultâneas em /api/relatorios/anual ...\n`);

// Mede a saúde da API enquanto o relatório roda
let piorHealth = 0;
let healthFalhou = 0;
const sonda = setInterval(async () => {
  const t = Date.now();
  try {
    const r = await fetch(`${API}/api/health`, { signal: AbortSignal.timeout(2000) });
    if (!r.ok) healthFalhou++;
    piorHealth = Math.max(piorHealth, Date.now() - t);
  } catch {
    healthFalhou++;
    piorHealth = Math.max(piorHealth, Date.now() - t);
  }
}, 150);

const inicio = Date.now();
const respostas = await Promise.all(
  Array.from({ length: N }, () =>
    fetch(`${API}/api/relatorios/anual?meses=60`, { headers: { authorization: `Bearer ${accessToken}` } })
      .then((r) => r.status)
      .catch(() => 'erro'),
  ),
);
clearInterval(sonda);

const contagem = respostas.reduce((acc, s) => ((acc[s] = (acc[s] || 0) + 1), acc), {});
console.log('Status das respostas do relatório:', contagem);
console.log(`Tempo total: ${Date.now() - inicio} ms`);
console.log(`Pior latência do /api/health durante o teste: ${piorHealth} ms  (sondas que falharam: ${healthFalhou})`);
console.log(
  Number(contagem['429'] || 0) + Number(contagem['503'] || 0) > 0
    ? '\n🛡️  O backend se defendeu (429/503) e continuou respondendo o /health rápido.'
    : '\n⚠️  Sem limites: a rota cara monopolizou o servidor e o /health ficou lento.',
);
