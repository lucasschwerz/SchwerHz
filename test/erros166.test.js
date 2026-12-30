// erros166.test.js - erros achados na revisão da 1.6.6. Cada teste falhava antes da correção.
const test = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path'), Module = require('module'), { EventEmitter } = require('events');
const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), FPS = require('../fps'), J = require('../jogos'), I = require('../idiomas');

test('backup: marcar o que trazer não aciona o botão de voltar', () => { A.match(src('telas3.js'), /c\('\[data-bk\]'\)/); A.doesNotMatch(src('telas6.js'), /data-bk[=\]]/); A.match(src('telas6.js'), /data-traz=/); });
test('saúde do PC: o arco colorido não leva para FPS e Jogos', () => { A.match(src('telas3.js'), /c\('\[data-gv\]'\)/); A.doesNotMatch(src('telas.js'), /<path[^>]*data-gv=/); A.doesNotMatch(src('telas.js'), /querySelectorAll\('\[data-gv\]'\)/); });

test('desinstalar: caminho com espaço e sem aspas funciona', () => {
  const { comando } = require('../desinstala');
  A.equal(comando('C:\\Program Files\\X Y\\uninst.exe'), '"C:\\Program Files\\X Y\\uninst.exe"');
  A.equal(comando('C:\\Program Files (x86)\\X\\unins000.exe /SILENT /D=C:\\a b'), '"C:\\Program Files (x86)\\X\\unins000.exe" /SILENT /D=C:\\a b');
  A.equal(comando('"C:\\Program Files\\X\\u.exe" /S'), '"C:\\Program Files\\X\\u.exe" /S', 'já tem aspas');
  A.equal(comando('MsiExec.exe /I{AAAA-BBBB}'), 'MsiExec.exe /X{AAAA-BBBB}'); A.equal(comando('C:\\Windows\\SysWOW64\\MsiExec.exe /X{AA}'), '"C:\\Windows\\SysWOW64\\MsiExec.exe" /X{AA}');
  A.equal(comando('rundll32.exe C:\\a b\\x.dll,Un'), 'rundll32.exe C:\\a b\\x.dll,Un'); A.equal(comando('C:\\Program Files\\my.exe.app\\un.exe /S'), '"C:\\Program Files\\my.exe.app\\un.exe" /S'); A.equal(comando(''), '');
  A.match(src('main.js'), /desinstala'\)\.comando\(a\.cmd\)/);
});
test('disco: o programa mostra o disco do Windows, e não o primeiro da lista', () => {
  const l = src('main.js').split('\n').find(x => x.includes('Win32_DiskDrive')); A.match(l, /Get-Partition -DriveLetter/); A.match(l, /\.Index -eq \$n/); A.match(l, /\.DeviceId -eq/);
});
test('acento: nomes e pastas lidos do Windows não chegam quebrados', () => {
  const m = src('main.js'), b = (a, z) => m.slice(m.indexOf(a), m.indexOf(z)); A.match(b('const ps = ', '// Reinicia'), /encoding: 'buffer'/); A.match(b('const regGet', 'const regHas'), /encoding: 'buffer'/); A.match(b('async function cs2CfgDir', 'libraryfolders'), /await out\('reg'/);
});

test('conexão: Parar funciona desde o começo, ainda procurando os servidores', async () => {
  let rodou = 0, solta; const H = {}, espera = new Promise(r => { solta = r; }), orig = Module._load;
  Module._load = function (n, ...a) {
    if (n === 'electron') return { net: { fetch: async () => { await espera; return { json: async () => ({}) }; } }, app: { getPath: () => '' }, shell: {}, ipcMain: { handle: (n, f) => { H[n] = (...a) => f(null, ...a); } } };
    if (n === 'child_process') return { ...orig.call(this, n, ...a), spawn: () => { rodou++; const p = new EventEmitter(); p.stdout = new EventEmitter(); p.kill = () => p.emit('close'); setTimeout(() => p.emit('close'), 5); return p; } };
    return orig.call(this, n, ...a);
  };
  try {
    const f = require.resolve('../novos3'); delete require.cache[f]; const N = require('../novos3');
    N({ T: [], load: () => ({}), save() {}, log() {}, act() {}, engine: {}, stateOf: async () => null, isAdmin: () => false, win: () => null, notify() {}, psx: async () => ({ out: '' }) });
    A.ok(H['net:test'], 'registrou'); const p = H['net:test'](false); await new Promise(r => setTimeout(r, 10)); await H['net:stop'](); solta(); const r = await p; A.deepEqual(r, { ok: false, cancel: true }); A.equal(rodou, 0);
  } finally { Module._load = orig; }
});
test('placa por jogo: desligar o ajuste devolve a escolha que a pessoa já tinha', () => {
  const L = 'GpuPreference=1;', E = 'SpecificAdapter=4098&29772;GpuPreference=1073741824;'; for (const c of [L, E]) { const was = J.gpuWas(c); A.equal(J.gpuWas(J.setGpu(c, false, was)), was); A.match(J.setGpu(c, true), /GpuPreference=2;/); A.equal(J.gpuWas(J.setGpu(J.setGpu(c, true), false, was)), was); }
  A.equal(J.setGpu('GpuPreference=2;', false), ''); A.equal(J.gpuWas('GpuPreference=2;'), '', 'já estava no máximo: não há o que devolver'); A.equal(J.gpuWas(''), ''); A.equal((src('novos.js').match(/setGpu\([^)]*was/g) || []).length, 2, 'ligar/desligar e desfazer');
});
test('placa de vídeo: reconhece as antigas e não confunde vídeo integrado', () => {
  for (const n of ['AMD Radeon R9 380 Series', 'AMD Radeon R7 370 Series', 'AMD Radeon HD 7850', 'NVIDIA T1000', 'Radeon (TM) RX 480 Graphics', 'Radeon RX 580 Series', 'NVIDIA GeForce RTX 3070', 'Intel(R) Arc(TM) A770 Graphics', 'Intel(R) Arc(TM) B580 Graphics', 'AMD Radeon RX Vega', 'AMD Radeon RX 7900M']) A.ok(FPS.isD(n), n);
  for (const n of ['AMD Radeon RX Vega 11 Graphics', 'AMD Radeon(TM) Vega 8 Graphics', 'Intel(R) Arc(TM) Graphics', 'Intel(R) Arc(TM) 140V GPU (16GB)', 'Intel(R) Arc(TM) B390 GPU', 'AMD Radeon(TM) Graphics', 'AMD Radeon 780M Graphics', 'AMD Radeon(TM) 8060S Graphics', 'AMD Radeon(TM) R7 Graphics', 'AMD Radeon HD 7660D', 'Intel(R) UHD Graphics 630', '']) A.ok(!FPS.isD(n), n);
  for (const f of ['main.js', 'modules.js']) { A.doesNotMatch(src(f), /const dg = gpus\.find\(g => \//, f); A.match(src(f), /FPS'?\)?\.isD\(/i, f); }
});
test('memória de notebook (LPDDR) tem nome na saúde do PC', () => { const l = src('modules.js').split('\n').find(x => x.includes("const type = { 24:")); for (const t of ['LPDDR4', 'LPDDR5']) A.ok(l.includes(t), t); });
test('Escape em Todos os presets fecha a janela', () => { const t = src('telas2.js'), i = t.indexOf("t: 'Novo preset', cls"); A.ok(i > 0); A.match(t.slice(i, i + 200), /t: 'Fechar', esc: 1/); A.match(src('telas.js'), /\[data-esc\]/); A.match(src('ui2.js'), /data-esc/); });
test('BIOS: o cuidado de cada opção é traduzido', () => { const D = I.IDIOMAS || I; A.match(src('telas2.js'), /<span>\$\{g\.risk\}<\/span>/); A.ok(D['Antes']); for (const [, r] of src('bios.js').matchAll(/risk: ?'((?:[^'\\]|\\.)*)'/g)) A.ok(D[r], r); });
