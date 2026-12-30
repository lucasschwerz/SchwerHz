// atualizar.mjs - troca a cópia do OpenMouse pela mais nova e gera a aba Mouse de novo. Roda toda semana no GitHub (.github/workflows/openmouse.yml).
// Uso, na raiz do projeto: node terceiros/openmouse/atualizar.mjs [arquivo do relatório] [endereço do OpenMouse]. Sem novidade, não muda nada.
// Não publica: a aba grava na memória do mouse, então uma versão nova só chega aos usuários depois de testada e lançada pelo dono.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = resolve(AQUI, '../..'), REPO = process.argv[3] || 'https://github.com/OpenMouse-Project/openmouse', LEIA = join(AQUI, 'LEIA-ME.md'), HEX = /^[0-9a-f]{40}$/;
const roda = (c, a, o = {}) => (execFileSync(c, a, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28, ...o }) || '').trim(), WIN = process.platform === 'win32', npm = WIN ? 'npm.cmd' : 'npm', tar = WIN ? join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar'; // no Windows, o tar do Git não entende C:\ e o npm só abre pelo terminal
const conta = r => { console.log(JSON.stringify(r, null, 2)); if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(r)); };
const leia = readFileSync(LEIA, 'utf8'), antes = (leia.match(/commit `([0-9a-f]{40})`/) || [])[1], novo = roda('git', ['ls-remote', REPO, 'HEAD']).split(/\s/)[0];
if (!antes || !HEX.test(novo)) throw new Error('não consegui comparar as versões do OpenMouse');
if (antes === novo) { conta({ mudou: false, novo }); process.exit(0); }

const modelos = () => new Set([...readFileSync(join(AQUI, 'modelos.ts'), 'utf8').matchAll(/^  \["([^"]*)", "((?:[^"\\]|\\.)*)"/gm)].map(m => m[1] + ' ' + m[2])), velhos = modelos();
const T = mkdtempSync(join(tmpdir(), 'openmouse-')), U = join(T, 'up');
try {
  roda('git', ['clone', '-q', '-c', 'core.autocrlf=false', '--filter=blob:none', REPO, U]); roda('git', ['checkout', '-q', novo], { cwd: U });
  let lista = []; try { lista = roda('git', ['log', '--format=%s', `${antes}..${novo}`], { cwd: U }).split('\n').filter(Boolean); } catch {} // histórico reescrito: segue sem a lista
  const licenca = readFileSync(join(U, 'LICENSE'), 'utf8') === readFileSync(join(AQUI, 'LICENSE'), 'utf8');
  roda(tar, ['czf', join(AQUI, 'openmouse.tgz'), '--exclude=*.test.ts', '--exclude=*.test.tsx', '-C', U, 'src', 'LICENSE', 'package.json']);
  copyFileSync(join(U, 'public/firmware-manifest.json'), join(AQUI, 'casca/firmware.json'));
  roda(process.execPath, [join(AQUI, 'modelos-gerar.mjs'), join(U, 'src/features/hardware-test/supported-devices-data.ts')]);
  // a biblioteca que conversa com os mouses: a mesma versão que o OpenMouse usa
  const dep = JSON.parse(readFileSync(join(U, 'package.json'), 'utf8')).dependencies, pct = ['@openmouse/protocol', '@openmouse/keyboard-protocol'].map(n => { if (!/^\d+\.\d+\.\d+$/.test(dep[n])) throw new Error('versão estranha de ' + n); return [n, dep[n]]; });
  roda(npm, ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--save-dev', '--save-exact', ...pct.map(([n, v]) => `${n}@${v}`)], { shell: WIN });
  writeFileSync(LEIA, pct.reduce((t, [n, v]) => t.replace(new RegExp('(`' + n + '` )\\d+\\.\\d+\\.\\d+'), '$1' + v), leia.replace(antes, novo)));
  let erro = null; try { roda(process.execPath, [join(AQUI, 'gerar.mjs')], { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { erro = String(e.stderr || e.message).split('\n').filter(l => /error|remendo|faltou/i.test(l)).slice(0, 8).join('\n') || 'a geração falhou'; }
  const agora = modelos();
  conta({ mudou: true, antes, novo, erro, licenca, versoes: Object.fromEntries(pct), total: lista.length, lista: lista.slice(0, 60), entraram: [...agora].filter(m => !velhos.has(m)), sairam: [...velhos].filter(m => !agora.has(m)) });
} finally { rmSync(T, { recursive: true, force: true }); }
