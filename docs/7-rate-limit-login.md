# 7 — Login sem rate limit (força bruta)

**Branches:** `7-rate-limit-login` · `7-rate-limit-login-correcao`

## Problema
O `/api/auth/login` aceita tentativas **ilimitadas**. Com uma wordlist, dá para testar
milhares de senhas (força bruta / credential stuffing) até acertar. O front também não
trava. O usuário `joao@cliente.dev` tem senha fraca (`dragon2024`), presente na wordlist.

## Como explorar
```bash
git checkout 7-rate-limit-login
npm run dev
# em outro terminal:
cd backend && npm run brute-force -- joao@cliente.dev
```
O script percorre `backend/scripts/wordlist.txt` e **acha a senha** (nenhum bloqueio).
No Burp é o mesmo com o **Intruder**: payload = wordlist, alvo = campo `senha`.

## Correção (`7-rate-limit-login-correcao`)
- **Máx. 3 tentativas por e-mail+IP a cada 15 min** no backend (resposta **429** com `Retry-After`).
- O front também trava o botão e mostra o countdown (UX), mas a proteção real é no backend.
- Rodar o mesmo script agora para em `HTTP 429` após 3 tentativas.
- Em produção: somar com captcha, MFA e detecção de credential stuffing.
