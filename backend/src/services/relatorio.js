import { db } from '../db.js';

// Simula um relatório caro: agrega N "linhas" por mês usando CPU de forma síncrona
// (como um PDF/Excel gerado em memória). Bloqueia o event loop do Node enquanto roda.
export function gerarRelatorioAnual(userId, meses) {
  const faturas = db.prepare('SELECT valor, status FROM faturas WHERE user_id = ?').all(userId);
  const resultado = [];
  for (let m = 0; m < meses; m++) {
    let acumulado = 0;
    for (let i = 0; i < 4_000_000; i++) acumulado += Math.sqrt(i * (m + 1)) % 7;
    const total = faturas.reduce((s, f) => s + f.valor, 0);
    resultado.push({ mes: m + 1, faturado: Math.round(total * (0.6 + (m % 5) / 10)), indice: Math.round(acumulado) % 1000 });
  }
  return resultado;
}
