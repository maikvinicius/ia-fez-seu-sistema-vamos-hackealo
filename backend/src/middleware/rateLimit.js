// Rate limiter simples em memória (em produção: Redis, API gateway, WAF...).
export function rateLimit({ janelaMs, max, chave, mensagem = 'Muitas requisições. Tente novamente mais tarde.' }) {
  const hits = new Map();
  const limiter = (req, res, next) => {
    const k = chave(req);
    const agora = Date.now();
    const reg = hits.get(k);
    if (!reg || reg.reset <= agora) {
      hits.set(k, { count: 1, reset: agora + janelaMs });
      return next();
    }
    reg.count += 1;
    if (reg.count > max) {
      const retry = Math.ceil((reg.reset - agora) / 1000);
      res.set('Retry-After', String(retry));
      return res.status(429).json({ erro: mensagem, tenteEmSegundos: retry });
    }
    next();
  };
  limiter.reset = (req) => hits.delete(chave(req));
  limiter.restantes = (req) => {
    const reg = hits.get(chave(req));
    return reg ? Math.max(0, max - reg.count) : max;
  };
  return limiter;
}
