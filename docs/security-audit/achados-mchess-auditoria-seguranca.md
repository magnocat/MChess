# Relatório de Auditoria de Segurança — MChess 3D

**Data:** 03/12/2026  
**Repositório:** `magnocat/MChess`  
**Escopo:** Código-fonte (`src/`, `server/`, `scripts/`), dependências (`npm audit` / Python stdlib), infraestrutura (`systemd`, `GitHub Actions`) e procedência Git.  
**Padrão de Redação:** ASD-STE100 (PT-BR).

## 1. Resumo Executivo

A auditoria executou as 7 frentes da metodologia `security-audit-5`. Foram corrigidas 1 vulnerabilidade crítica de dependência (`cross-spawn`), falhas de hardening no servidor do Mural (`server/mural_server.py` e `server/mchess-mural.service`), proteção recursiva contra poluição de protótipo em arquivos `.txt`, desativação explícita de sourcemaps e acentuação PT-BR. Foram adicionadas rotas-isca honeypot (`magnocat-deception-audit`) e pipeline de hardening de build (`scripts/bla-harden.mjs`).

## 2. Achados Verificados e Remediações

| ID | Frente | Severidade | Arquivo / Linha | Achado | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| SEC-01 | Dependências (CVE) | Crítica | `package-lock.json` (`cross-spawn` 7.0.0–7.0.6) | `GHSA-ghv9-86vm-4v8m`: injeção de comando no Windows. | **Corrigido** (`npm audit fix`, 0 CVEs) |
| SEC-02 | Infraestrutura | Média | `server/mural_server.py:223` | Servidor escutava em `0.0.0.0:8098` sem rate limiting e sem cabeçalhos `X-Frame-Options` / `Referrer-Policy`. | **Corrigido** (bind padrão `127.0.0.1`, rate limit 60 req/min, cabeçalhos) |
| SEC-03 | Infraestrutura | Média | `server/mchess-mural.service:6-14` | Serviço `systemd` rodava sem `User=` dedicado e sem isolamento (`NoNewPrivileges`, `ProtectSystem`). | **Corrigido** (`User=www-data`, `ProtectSystem=strict`) |
| SEC-04 | Tenant Lock / IDOR | Média | `server/mural_server.py:184-216` | `POST /api/mural` aceita `shortId` sem assinatura de posse no servidor público. | **Mitigado** (rate limit por IP e sanitização estrita; documentado) |
| SEC-05 | Permissão no Navegador | Média | `src/security/adminAuth.js:11-71` | `VITE_ADMIN_PASS_HASH` fica embutido no bundle estático do GitHub Pages. | **Aceito / Mitigado** (painel ADMIN afeta apenas UI local; bloqueio 60s após 5 erros) |
| SEC-06 | Inputs / XSS | Baixa | `src/security/sanitizer.js:63-83` | `parseSafeTxtPayload` validava `__proto__` e `constructor` apenas no nível raiz. | **Corrigido** (validação recursiva `hasUnsafeKey`) |
| SEC-07 | Build / Engano | Baixa | `vite.config.js:29-31` | `sourcemap: false` não estava explícito e faltava pipeline BLA no artefato `dist/`. | **Corrigido** (`sourcemap: false` + `scripts/bla-harden.mjs`) |
| SEC-08 | Deception / Honeypot | Informativa | `server/mural_server.py:39-45` | Ausência de rotas-isca para detecção de varreduras e agentes autônomos. | **Implementado** (`HONEYPOT_TRIGGER` + alerta Telegram + `HTTP 403`) |
| SEC-09 | Acentuação PT-BR | Baixa | `server/mural_server.py:4-5` | Docstring sem acentos (`dependencias`, `padrao`, `expoe`). | **Corrigido** |

## 3. Procedência Git (`ai-provenance-auditor`)

- Histórico analisado via `git log`: commits recentes assinados por `Magno` e `Antigravity` sem exposição de segredos.
- Nenhuma mídia gerada em `public/` foi alterada nesta auditoria; ausência de manifesto C2PA não atesta origem exclusivamente humana.

## 4. Verificação Pós-Correção

- `npm audit`: `found 0 vulnerabilities`
- `npm run lint`: aprovado (`eslint src tests scripts`)
- `npm run security`: aprovado em 28 arquivos
- `npm test`: 7 suítes, 19 testes aprovados
- `npm run build:hardened`: aprovado (`dist/` sem arquivos `.map`)
