# Segurança e Gestão de Segredos

O projeto aplica práticas rigorosas de codificação segura.

## Controles Implementados

1. **Segredos:** Use `.env.local` apenas no ambiente local. O `.gitignore` bloqueia arquivos `.env`, chaves e dados locais.
2. **Pre-commit e Secret Scanning:** O arquivo `.pre-commit-config.yaml` executa `gitleaks` e `detect-secrets` antes de cada commit.
3. **Proteção XSS:** A interface nunca usa `innerHTML`. Todos os textos usam `textContent` e `sanitizeText()`.
4. **Importação Segura de .TXT:** A função `parseSafeTxtPayload()` bloqueia `__proto__` e `constructor`.
5. **Acesso ADMIN:** A senha do ADMIN é comparada por hash SHA-256 com bloqueio de 60 segundos após 5 tentativas inválidas.
6. **CSP:** As páginas HTML definem `Content-Security-Policy` restritiva.
7. **Hardening de Servidor e Honeypots (`server/`):** O servidor do Mural escuta em `127.0.0.1`, aplica rate limiting por IP, cabeçalhos de segurança (`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), execução não-root no systemd (`NoNewPrivileges=true`, `ProtectSystem=strict`) e rotas-isca (`HONEYPOT_TRIGGER`) com alerta opcional via Telegram.
8. **Hardening de Build (`scripts/bla-harden.mjs`):** O build de produção desativa sourcemaps (`sourcemap: false`), remove arquivos `.map` residuais e suporta ofuscação client-side (`BLA_ENABLE=1`).
9. **Auditoria de Segurança:** Consulte o relatório completo em [relatorio-auditoria-seguranca.pdf](security-audit/relatorio-auditoria-seguranca.pdf).

