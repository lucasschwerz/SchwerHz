// placa.test.js - temperatura, memória e driver da placa de vídeo em AMD, Intel e integradas (1.6.5). Placas de mentira, no formato que o Windows responde.
const test = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path'), { EventEmitter } = require('events'), R = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(R, f), 'utf8');
const GB = 2 ** 30, espera = ms => new Promise(r => setTimeout(r, ms));
// N: nome e driver. A: uma placa (luid, fabricante, modelo, tipo, memória própria, compartilhada, décimos de grau). M: memória em uso
const N = (v, d, n, drv, amd = '') => `N|${v}|${d}|${n}|${drv}|${amd}`, P = (l, v, d, t, ded, sh, c) => `A|${l}|${v}|${d}|${t}|${ded}|${sh}|${c}`, M = (l, d, s) => `M|${l}|${d}|${s}`;
const BASICA = [N('1414', '008C', 'Microsoft Basic Render Driver', '10.0'), P('0_9', '1414', '008C', 0x105, 0, 8 * GB, 0), M('0_9', 0, 4096)];
const NOTE = (c = 0) => [N('1002', '1638', 'AMD Radeon(TM) Graphics', '31.0.21921.1000', '24.9.1'), P('0_1', '1002', '1638', 0x231b, .5 * GB, 7.5 * GB, c), M('0_1', .4 * GB, .8 * GB), ...BASICA, 'F'];
const RX = (c = 612) => [N('1002', '747E', 'AMD Radeon RX 7800 XT', '32.0.12011.1036', '25.3.1'), N('1002', '164E', 'AMD Radeon(TM) Graphics', '32.0.12011.1036', '25.3.1'), P('0_2', '1002', '164E', 0x2b, .5 * GB, 16 * GB, 480), P('0_3', '1002', '747E', 0x1b, 16 * GB, 16 * GB, c), M('0_2', .1 * GB, 0), M('0_3', 4 * GB, .1 * GB), ...BASICA, 'F'];
const ARC = [N('8086', '56A0', 'Intel(R) Arc(TM) A770 Graphics', '32.0.101.6129'), P('0_4', '8086', '56A0', 0x1b, 16 * GB, 16 * GB, 550), M('0_4', 2 * GB, 0), 'F'];

// roda o novos.js de verdade, sem Windows: nvidia-smi não existe (out devolve vazio) e o PowerShell é de mentira
async function main(linhas, { gpu = '', smi = '' } = {}) {
  const H = {}, Mod = require('module'), old = Mod._load, cp = require('child_process'), sp = cp.spawn, proc = []; cp.spawn = () => { const p = new EventEmitter(); p.stdout = new EventEmitter(); p.kill = () => { p.morto = true; }; p.pid = 4; proc.push(p); setTimeout(() => { if (linhas) for (const x of (linhas.join('\r\n') + '\r\n').match(/[\s\S]{1,70}/g)) p.stdout.emit('data', Buffer.from(x)); else p.emit('exit', 1); }, 5); return p; };
  Mod._load = function (n, ...a) { return n === 'electron' ? { app: { getPath: () => path.join(R, 'nao-existe') }, ipcMain: { handle: (c, f) => { H[c] = (...x) => f(null, ...x); } }, net: {}, shell: {}, dialog: {} } : old.call(this, n, ...a); };
  const nada = () => {}; let api; for (const f of ['novos', 'placa']) try { delete require.cache[require.resolve('../' + f)]; } catch { /* ainda não existe */ }
  try { api = require('../novos')({ log: nada, load: () => ({}), save: nada, act: nada, out: async () => smi, sys: async () => ({ gpu }), isAdmin: () => false, win: () => null }); } finally { Mod._load = old; }
  const g = await H['gpu:info'](); cp.spawn = sp; return { g, proc, api, de_novo: () => H['gpu:info']() };
}
// roda a função da tela com uma página de mentira
async function tela(g) {
  const els = {}, el = i => els[i] ??= { textContent: '', style: {} }, t = src('telas.js'), i = t.indexOf('let gpT = null;'), f = t.slice(i, t.indexOf('// ---------- BIOS', i)); let iv = 0;
  const ctx = { PLACA: (() => { try { return require('../placa'); } catch { return undefined; } })(), DEC: () => ',', tf: (s, ...a) => s.replace(/\{(\d)\}/g, (_, n) => a[n]), tr: s => s, page: 'hw', S: { hwt: 'gpu' }, $: s => el(s.slice(1)), document: { hidden: false, hasFocus: () => true }, api: { gpuInfo: async () => g }, setInterval: () => ++iv, clearInterval: () => {} };
  new Function(...Object.keys(ctx), f + ';gpuPoll()')(...Object.values(ctx)); await espera(5); return Object.fromEntries(Object.entries(els).map(([k, e]) => [k, e.style.width || e.textContent]));
}
test('placa: notebook com AMD integrada mostra memória e driver, e não culpa a falta de NVIDIA', async () => {
  const { g, api } = await main(NOTE(), { gpu: 'AMD Radeon(TM) Graphics' }); api.stop(); A.equal(g.ok, true, JSON.stringify(g)); const t = await tela(g);
  A.equal(t.gt, '—'); A.match(t.gts, /não informa/); A.equal(t.gm, '1,2 GB'); A.match(t.gms, /RAM.*8 GB/); A.equal(t.gd, '24.9.1'); A.ok(!JSON.stringify(t).includes('NVIDIA'));
  A.ok(!/Só em placas NVIDIA|só aparece em placas NVIDIA/.test(src('telas2.js') + src('telas8.js')), 'nenhuma tela pode dizer que só funciona em NVIDIA');
});
test('placa: temperatura vem do Windows quando o driver informa, em AMD, Intel Arc e integrada', async () => {
  let r = await main(NOTE(673), { gpu: 'AMD Radeon(TM) Graphics' }); r.api.stop(); A.equal((await tela(r.g)).gt, '67 °C');
  r = await main(RX(), { gpu: 'AMD Radeon RX 7800 XT' }); r.api.stop(); let t = await tela(r.g); A.deepEqual([t.gt, t.gts, t.gm, t.gms, t.gd], ['61 °C', 'Normal', '4,0 de 16 GB', '25% usada', '25.3.1']);
  r = await main(ARC, { gpu: 'Intel(R) Arc(TM) A770 Graphics' }); r.api.stop(); t = await tela(r.g); A.deepEqual([t.gt, t.gm, t.gd], ['55 °C', '2,0 de 16 GB', '32.0.101.6129']);
});
test('placa: número sem sentido não vira temperatura', async () => { for (const c of [0, 5, 65535, 4294967295]) { const r = await main(RX(c), { gpu: 'AMD Radeon RX 7800 XT' }); r.api.stop(); A.equal((await tela(r.g)).gt, '—', String(c)); } });
test('placa: toda leitura termina, e o leitor fecha sozinho', async () => {
  let r = await main(null, { gpu: 'AMD Radeon(TM) Graphics' }); r.api.stop(); A.equal(r.g.ok, false); const t = await tela(r.g); A.match(t.gts, /Não deu para ler/); // o PowerShell nem abriu
  r = await main(NOTE(), { gpu: 'AMD Radeon(TM) Graphics' }); A.equal(r.proc.length, 1); await r.de_novo(); A.equal(r.proc.length, 1, 'uma leitura só, reaproveitada'); r.api.stop(); A.ok(r.proc[0].morto);
});
test('placa: com NVIDIA, nada muda', async () => {
  const r = await main(NOTE(), { gpu: 'NVIDIA GeForce RTX 3070', smi: 'NVIDIA GeForce RTX 3070, 40, 7, 1155, 8192, 621.47, 1905, 17.4' }); r.api.stop(); A.equal(r.proc.length, 0); const t = await tela(r.g);
  A.deepEqual([t.gu, t.gus, t.gt, t.gts, t.gm, t.gms, t.gd, t.gtb, t.gmb], ['7%', '1905 MHz', '40 °C', 'Normal', '1,1 de 8 GB', '14% usada', '621.47', '40%', '14.09912109375%']);
});
test('placa: a memória de vídeo é lida da pasta certa do registro', () => { // o endereço tinha uma letra trocada e a leitura dava sempre zero
  for (const f of fs.readdirSync(R).filter(x => x.endsWith('.js'))) for (const m of src(f).matchAll(/4d36e968-[0-9a-f-]+/gi)) A.equal(m[0].toLowerCase(), '4d36e968-e325-11ce-bfc1-08002be10318', f);
});
test('partida: fora da NVIDIA, temperatura e memória vêm da mesma leitura do Windows, e o limite de calor é outro', () => {
  const Pt = require('../partida'), Pl = require('../placa'), s = Pt.script(true, 7, null); A.ok(s.includes('LBGP') && s.includes('11ce')); A.ok(!Pt.script(false, 7, 9).includes('LBGP'), 'com NVIDIA, nada a mais roda durante o jogo');
  A.ok(Buffer.from(s, 'utf16le').toString('base64').length < 30000, 'cabe na linha de comando do Windows');
  const le = Pl.junta(); let r; for (const x of RX(870)) r = le(x) || r; const a = Pl.escolhe(r, 'AMD Radeon RX 7800 XT'); A.deepEqual([a.temp, a.int, r.length], [87, false, 2]);
  const l = t => Array.from({ length: 60 }, () => ({ g: 97, gt: t, vm: 60, c: 40, m: 60, p: 120, mhz: 4400, r: 50 })), k = (t, hot) => Pt.summary(l(t), { name: 'x', at: 0, end: 6e5, hot }); A.ok(!k(87, 95).notes.includes('hot')); A.ok(k(97, 95).notes.includes('hot')); A.equal(k(97, 95).hq, 95); A.ok(k(87).notes.includes('hot')); A.equal(k(87).hq, undefined);
});

// ---- quadro Uso: fora da NVIDIA ele só pode vir da leitura ao vivo do Windows (achado no notebook do amigo, parado em 0%)
async function uso(g, ticks) {
  const els = {}, el = i => els[i] ??= { textContent: '0%', style: {} }, t = src('telas.js').replace(/\r\n/g, '\n'), corta = (a, b) => { const i = t.indexOf(a); return t.slice(i, t.indexOf(b, i)); };
  const L = { cpu: [], gpu: [], ram: [], disk: [], last: null }, f = corta('paintLive = function', '// ---------- Análise') + corta('let gpT = null;', '// ---------- BIOS');
  const ctx = { PLACA: require('../placa'), DEC: () => ',', tf: (s, ...a) => s.replace(/\{(\d)\}/g, (_, n) => a[n]), tr: s => s, page: 'hw', S: { hwt: 'gpu' }, $: s => s[0] === '#' && s !== '#upt' ? el(s.slice(1)) : null, api: { gpuInfo: async () => g }, document: { hidden: false, hasFocus: () => true }, setInterval: () => 0, clearInterval: () => {}, liveS: () => L, sparkD: () => '', fmtUp: () => '', upNow: () => 0 };
  const paint = new Function(...Object.keys(ctx), 'let paintLive;' + f + ';gpuPoll();return paintLive')(...Object.values(ctx)); await espera(5); const v = [];
  for (const x of ticks) { L.last = { cpu: 1, ram: 1, disk: 1, gpu: Math.max(0, x || 0), gpuR: x }; paint(); v.push([el('gu').textContent, el('gus').textContent, el('gub').style.width]); } return v;
}
test('placa: o uso acompanha a leitura ao vivo em AMD, Intel e integradas', async () => {
  const amd = { ok: true, win: 1, int: true, temp: 52, mem: 1500, memT: 8192, drv: '24.10.26' };
  A.deepEqual(await uso(amd, [0, 37, 100, 4]), [['0%', 'da placa de vídeo', '0%'], ['37%', 'da placa de vídeo', '37%'], ['100%', 'da placa de vídeo', '100%'], ['4%', 'da placa de vídeo', '4%']]);
  A.deepEqual(await uso({ ok: false }, [25]), [['25%', 'da placa de vídeo', '25%']]); // sem temperatura nem memória, o uso continua
});
test('placa: sem leitura do uso, a tela diz isso em vez de 0%', async () => A.deepEqual((await uso({ ok: false }, [null, -1])).map(x => x.slice(0, 2)), [['—', 'Lendo...'], ['—', 'Não deu para ler agora']]));
test('placa: na NVIDIA o uso continua o do nvidia-smi', async () => A.deepEqual(await uso({ ok: true, use: 60, clk: 1800, temp: 60, mem: 1, memT: 8, drv: '1' }, [10, -1]), [['60%', '1800 MHz', '60%'], ['60%', '1800 MHz', '60%']]));
