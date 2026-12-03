import { execSync } from 'node:child_process';
import { existsSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST_DIR = 'dist';

if (!existsSync(DIST_DIR)) {
  console.error('Diretório dist/ não encontrado. Execute npm run build antes.');
  process.exit(1);
}

function walk(dir) {
  let out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out = out.concat(walk(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

// 1. Remove quaisquer source maps residuais no artefato de produção
let removedMaps = 0;
for (const file of walk(DIST_DIR)) {
  if (file.endsWith('.map')) {
    rmSync(file);
    removedMaps += 1;
  }
}

// 2. Executa bla-agents harden ./dist quando disponível no ambiente de CI/CD
let blaApplied = false;
if (process.env.BLA_ENABLE === '1') {
  try {
    execSync('npx --yes bla-agents harden ./dist', { stdio: 'inherit' });
    blaApplied = true;
  } catch {
    console.warn('BLA CLI indisponível neste ambiente; mantendo bundle Vite sem sourcemaps.');
  }
}

console.log(
  `Hardening de build concluído em ${DIST_DIR}/ (maps removidos: ${removedMaps}, bla-agents: ${blaApplied ? 'ativo' : 'standby'}).`,
);
