// pasta.test.js - 1.6.6: medir e limpar pastas. O Electron lê um .asar como se fosse uma pasta e não solta mais o arquivo: a Limpeza prendia o que ela mesma ia apagar.
const test = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), R = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(R, f), 'utf8');
const exe = path.join(R, 'node_modules', 'electron', 'dist', process.platform === 'win32' ? 'electron.exe' : 'electron'), nova = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lb-prova-')), DIA = 864e5;
const poe = (d, o) => { for (const [f, t] of Object.entries(o)) { const p = path.join(d, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); } };
// pacote asar de verdade, com um arquivo dentro
function asar() { const h = JSON.stringify({ files: { 'a.txt': { size: 5, offset: '0' } } }), n = h.length, a = Math.ceil(n / 4) * 4, b = Buffer.alloc(16 + a); b.writeUInt32LE(4, 0); b.writeUInt32LE(8 + a, 4); b.writeUInt32LE(4 + a, 8); b.writeUInt32LE(n, 12); b.write(h, 16); return Buffer.concat([b, Buffer.from('teste')]); }

// Tudo roda no motor do programa: o Node comum apaga de outro jeito e já deixou passar um erro. P: pasta.js. F: disco puro. d: pasta nova só deste teste
const noApp = { skip: !fs.existsSync(exe) && 'o Electron ainda não foi baixado' };
const roda = (d, f) => JSON.parse(execFileSync(exe, ['-e', `const P=require(${JSON.stringify(path.join(R, 'pasta.js'))}),F=require('original-fs'),path=require('path'),d=${JSON.stringify(d)};(${f})().then(r=>console.log('\\n'+JSON.stringify(r)),e=>{console.error(e);process.exit(1)})`], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, windowsHide: true, timeout: 60000 }).toString().trim().split('\n').pop());
const some = d => { const s = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, e.name); if (e.isDirectory()) s(q); else if (!e.isSymbolicLink()) fs.chmodSync(q, 0o666); } }; s(d); fs.rmSync(d, { recursive: true, force: true }); };

test('limpeza: mede e apaga uma pasta com app.asar', noApp, () => {
  const d = nova(), pk = asar(); poe(d, { 'x/a/1.txt': '1', 'x/b/app.asar': pk, 'x/c/2.txt': '22' });
  A.deepEqual(roda(d, async () => { const a = await P.dirStat([d]), v = await P.stale(d); await P.wipe(d); return [a, v, F.readdirSync(d)]; }), [{ size: 3 + pk.length, count: 3 }, false, []]); some(d);
});
test('limpeza: arquivo somente leitura também sai', noApp, () => {
  const d = nova(); poe(d, { 'x/ro.txt': '1', 'ro.txt': '1' }); for (const f of ['x/ro.txt', 'ro.txt']) fs.chmodSync(path.join(d, f), 0o444);
  A.deepEqual(roda(d, async () => { await P.wipe(d); return F.readdirSync(d); }), []); some(d);
});
test('limpeza: arquivos presos ficam, o resto sai, e o programa não para de responder', { skip: noApp.skip || process.platform !== 'win32' }, () => {
  const d = nova(), n = 60; for (let i = 0; i < n; i++) poe(d, { [`x/p${i}.txt`]: '1', [`x/s${i}/z.txt`]: '1' });
  // o PowerShell segura os arquivos sem deixar apagar, como um programa aberto. trava: o maior tempo em que o programa ficou sem responder
  const r = roda(d, async () => {
    const p = require('child_process').spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', `$l=Get-ChildItem '${path.join(d, 'x')}' -File|ForEach-Object{[IO.File]::Open($_.FullName,'Open','Read','None')};'pronto';Start-Sleep 40`], { windowsHide: true }); await new Promise(ok => p.stdout.once('data', ok));
    let trava = 0, u = performance.now(); const iv = setInterval(() => { const a = performance.now(); trava = Math.max(trava, a - u); u = a; }, 10), t = performance.now(); await P.wipe(d); trava = Math.max(trava, performance.now() - u); clearInterval(iv);
    const o = { ms: performance.now() - t, trava, l: F.readdirSync(path.join(d, 'x')).length }; p.kill(); await new Promise(ok => p.once('exit', ok)); return o;
  });
  some(d); A.equal(r.l, n); A.ok(r.ms < 3000, 'levou ' + r.ms); A.ok(r.trava < 1000, 'parou por ' + r.trava); // o jeito antigo levava 0,11 s por arquivo preso: mais de 6 s parado
});
test('limpeza: atalho para outra pasta sai sem apagar o que está do outro lado', noApp, () => {
  const d = nova(), f = nova(); poe(f, { 'importante.txt': 'fica' }); fs.mkdirSync(path.join(d, 'x')); fs.symlinkSync(f, path.join(d, 'x', 'atalho'), 'junction'); fs.symlinkSync(f, path.join(d, 'raiz'), 'junction');
  A.deepEqual(roda(d, async () => { await P.wipe(d); return F.readdirSync(d); }), []); A.equal(fs.readFileSync(path.join(f, 'importante.txt'), 'utf8'), 'fica'); some(d); some(f);
});
test('limpeza: filtro, o que mudou há menos de um dia e pasta que não existe', noApp, () => {
  const d = nova(); poe(d, { 'velho/a.txt': '1', 'novo/a.txt': '1' }); const t = new Date(Date.now() - 2 * DIA); for (const x of ['velho/a.txt', 'velho']) fs.utimesSync(path.join(d, x), t, t);
  A.deepEqual(roda(d, async () => { await P.wipe(d, n => P.stale(path.join(d, n))); return [F.readdirSync(d), await P.wipe(path.join(d, 'nao-existe'))]; }), [['novo'], true]); some(d);
});
test('limpeza: o programa usa só este caminho para medir e apagar', () => { const m = src('main.js'); A.match(m, /\{ wipe, stale, dirStat \} = require\('\.\/pasta'\)/); A.doesNotMatch(m, /function (wipe|stale|dirStat|walk)\(/); });
test('limpeza: quem apaga espera terminar', () => { for (const f of ['main.js', 'novos.js', 'novos2.js']) for (const l of src(f).split('\n')) for (const m of l.matchAll(/(.{0,9})\bwipe\(/g)) A.match(m[1], /await $|=> $/, f + ': ' + l.trim().slice(0, 90)); });
