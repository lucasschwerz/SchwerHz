// novas166.test.js - 1.6.6: teste de mouse, ping com a internet em uso e os avisos de disco cheio e memória virtual.
const test = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), FPS = require('../fps'), ACH = require('../achados'), Oc = require('../ocupada'), La = require('../ladroes'), I = require('../idiomas');
const GB = 2 ** 30, ids = (f, x) => FPS.sistema(f, x).map(i => i.id);

test('disco do Windows: só avisa com menos de 10% e menos de 20 GB', () => {
  A.deepEqual(ids({ disk: { free: 9 * GB, total: 476 * GB } }), ['space']); A.deepEqual(ids({ disk: { free: 19 * GB, total: 931 * GB } }), ['space']);
  A.deepEqual(ids({ disk: { free: 60 * GB, total: 931 * GB } }), [], '6% de um disco grande ainda é espaço'); A.deepEqual(ids({ disk: { free: 15 * GB, total: 110 * GB } }), [], '15 GB em disco pequeno');
  for (const d of [null, undefined, {}, { free: 0, total: 0 }]) A.deepEqual(ids({ disk: d }), [], 'sem leitura, nada é afirmado');
  A.deepEqual(FPS.sistema({ disk: { free: 9.7 * GB, total: 476 * GB } })[0].d.slice(1), [9, 476]); A.deepEqual(ids(undefined), []);
});
test('memória virtual: avisa se está desligada, e não repete o aviso de quem desligou pelo próprio programa', () => {
  A.deepEqual(ids({ pf: 0 }), ['page']); A.deepEqual(ids({ pf: 1 }), []); A.deepEqual(ids({ pf: null }), []); A.deepEqual(ids({}), []); A.deepEqual(ids({ pf: 0 }, { mine: true }), []);
  const p = x => La.parse(JSON.stringify({ ms: 2500, p: [], ...x })).pf; A.equal(p({ pf: 0 }), 0); A.equal(p({ pf: 1 }), 1); A.equal(p({ pf: null }), null); A.equal(p({}), null); A.match(La.SCRIPT, /if\(\$cs\)/); // leitura que falhou não pode virar "desligada"
});
test('os dois avisos entram no Início e na Análise, com lugar na ordem, e nunca contam como ladrão de FPS', () => {
  const l = FPS.sistema({ disk: { free: GB, total: 100 * GB }, pf: 0 }); for (const i of l) { A.ok(ACH.W[i.id], i.id); A.ok(i.fix && i.fix.t); }
  A.deepEqual(ACH.home({ th: l }).todo.map(x => x.id), ['space', 'page']); A.deepEqual(ACH.home({ th: l, skip: { space: 1 } }).todo.map(x => x.id), ['page']); A.deepEqual(ACH.merge({ th: l }).todo.map(x => x.id), ['space', 'page']);
  A.ok(!FPS.thieves({ disk: { free: GB, total: 100 * GB }, pf: 0 }, FPS.profile({})).some(i => ['space', 'page'].includes(i.id)));
  for (const f of ['telas14.js', 'telas8.js']) A.match(src(f), /sisFix\(/, f); A.match(src('telas14.js'), /space: \(\) =>/); A.match(src('telas14.js'), /page: \(\) =>/);
});

test('internet em uso: o veredito sai de quanto o ping subiu', () => {
  const f = (med, loss = 0, gw = 1) => ({ med, loss, gw, mb: 50 }), J = (l, d, u, w) => Oc.julga({ livre: l, down: d, up: u, wifi: w });
  A.equal(J(f(12), f(21), f(96)).code, 'up'); A.equal(J(f(12), f(90), f(15)).code, 'down'); A.equal(J(f(12), f(90), f(120)).code, 'both'); A.equal(J(f(12), f(18), f(30)).code, 'ok');
  A.equal(J(f(12), f(18), f(20, 12)).code, 'up', 'perder pacote também é problema'); A.equal(J(f(12), null, f(20)).code, 'ok'); A.equal(J(f(12), null, f(200)).code, 'up'); A.equal(J(f(12), f(200), null).code, 'down'); A.equal(J(null, f(1), f(1)).code, 'fail'); A.equal(J(f(12), null, null).code, 'fail');
  A.equal(J(f(12), f(21), f(96)).sobe, 84); A.equal(J(f(12, 0, 2), f(20), f(96, 0, 70), true).ar, true); A.equal(J(f(12, 0, 2), f(20), f(96, 0, 3), true).ar, false); A.equal(J(f(12, 0, 2), f(20), f(96, 0, 70), false).ar, false);
});
// monta voltas de 150 ms: [quantas, Mb/s baixando, Mb/s enviando, ping]
const voltas = (...l) => { const o = []; let t = 1e6, rx = 5e9, tx = 1e9; for (const [n, d, u, p] of l) for (let i = 0; i < n; i++) { t += 150; rx += d * 1e6 / 8 * .15; tx += u * 1e6 / 8 * .15; o.push({ t, rx, tx, cf: p, gg: p + 1, gw: 1 }); } return o; };
test('internet em uso: separa download de envio pelos contadores do Windows', () => {
  let j = Oc.junta(voltas([22, .1, .1, 12], [40, 300, 6, 25], [10, .1, .1, 12], [40, 1, 20, 96]), 22); A.equal(j.ja, false); A.equal(j.livre.med, 12); A.equal(j.down.med, 25); A.equal(j.up.med, 96); A.ok(Math.abs(j.down.mb - 300) < 10, String(j.down.mb)); A.ok(Math.abs(j.up.mb - 20) < 3); A.equal(j.nd, 1); A.equal(j.nu, 1);
  j = Oc.junta(voltas([22, .1, .1, 12], [40, 100, 3, 14]), 22); A.equal(j.up, null, 'as confirmações do download não são envio'); A.equal(j.nu, 0); A.ok(j.down);
  j = Oc.junta(voltas([22, .1, .1, 12], [60, 1, .3, 12]), 22); A.equal(j.down, null, 'navegar não é ocupar'); A.equal(j.up, null);
  A.equal(Oc.junta(voltas([22, 80, 1, 40], [20, 80, 1, 40]), 22).ja, true, 'já estava baixando: não há ping livre');
});
test('internet em uso: 1.1.1.1 mudo usa o Google, rede muda não conclui, e contador zerado não vira velocidade', () => {
  const v = voltas([22, 0, 0, 12], [40, 100, 1, 50]); v.forEach(x => { x.cf = -1; }); A.equal(Oc.junta(v, 22).livre.med, 13); v.forEach(x => { x.gg = -1; }); A.equal(Oc.junta(v, 22).livre, null);
  const z = voltas([10, 0, 0, 12], [10, 0, 0, 12]); z.slice(10).forEach(x => { x.rx = 5; x.tx = 5; }); A.ok(Oc.ritmo(z).every(r => r.d >= 0 && r.u >= 0 && r.d < 1)); A.deepEqual(Oc.junta([], 22).agora, { d: 0, u: 0 });
});
test('internet em uso: o programa não baixa nem envia nada, e o Parar encerra a medição', () => {
  for (const f of ['ocupada.js', 'telas15.js']) A.doesNotMatch(src(f), /https?:|fetch\(|require\('https?'\)/, f); const C = require('../conexao'); A.ok(!/BytesReceived/.test(C.script([], 1))); A.match(C.script([], 1, 120, true), /BytesReceived/);
  A.match(src('novos3.js'), /on\('net:end'/); A.match(src('preload.js'), /netEnd/);
});

const rato = () => { const t = src('telas15.js'); return new Function(t.slice(t.indexOf('// ---------- mouse: contas'), t.indexOf('// ---------- mouse: tela')) + ';return { MSB, rNovo, rDesce, rSobe, rRoda, rFeitos, rVe, rCps }')(); };
test('teste de mouse: conta cada botão e só chama de dobrado o que a mão não faz', () => {
  const { MSB, rNovo, rDesce, rSobe, rRoda, rFeitos, rVe } = rato(), m = rNovo(); A.equal(MSB.length, 7);
  rDesce(m, 0, 1000); rSobe(m, 0, 1080); rDesce(m, 0, 1150); rSobe(m, 0, 1220); A.equal(m.n.l, 2); A.equal(m.bad.l, undefined, 'duplo clique rápido de verdade');
  rDesce(m, 0, 2000); rSobe(m, 0, 2080); rDesce(m, 0, 2092); rSobe(m, 0, 2100); rVe(m, 2200); A.equal(m.bad.l, undefined, 'ainda pode ser o começo de cliques rápidos'); rVe(m, 2400); A.equal(m.bad.l, 1, 'clique calmo que saiu dobrado'); rDesce(m, 2, 2401); A.equal(m.bad.r, undefined, 'outro botão logo em seguida não é defeito'); rSobe(m, 2, 2450);
  rDesce(m, 3, 1); rSobe(m, 3, 90); rDesce(m, 4, 1); rSobe(m, 4, 90); A.equal(m.n.x1, 1); A.equal(m.n.x2, 1); rDesce(m, 9, 5); rSobe(m, 9, 6); rRoda(m, -120); rRoda(m, 120); rRoda(m, 0); A.equal(m.n.wu, 1); A.equal(m.n.wd, 1); A.equal(rFeitos(m), 6); rDesce(m, 1, 1); A.equal(rFeitos(m), 7);
});
test('teste de mouse: entra na aba, para ao sair dela, e o botão Parar continua clicável', () => {
  const t = src('telas15.js'), o = src('telas11.js'); A.match(t, /TSP\.mouse = /); A.match(t, /TST\.splice\(/); A.match(o, /k !== 'mouse'\) rPara\(\)/); A.match(o, /document\.hidden && page === 'test'[^\n]*rPara\(\)/); A.match(t, /if \(e\.button === 0 && !dentro\(e\)\) return/);
  const h = src('index.html'); A.ok(h.indexOf('src="telas11.js"') < h.indexOf('src="telas15.js"') && h.indexOf('src="telas15.js"') > 0);
});
test('novidades da 1.6.6: todo texto fixo das telas novas tem inglês e espanhol', () => {
  const D = I.IDIOMAS || I; for (const [, a, b] of src('telas15.js').matchAll(/'((?:[^'\\\n]|\\.)*)'|>([^<>${}`]*[a-zà-ú]{3}[^<>${}`]*)</gi)) { const x = (a ?? b ?? '').trim(); if (!/[a-zà-ú]{3}/i.test(x) || /[<>=;#]|^\W|^[a-z][\w:.-]*$|data-|^https?|^\w+( \w+)*-\w+/.test(x) && !/ .* /.test(x) || /[<>`]|=>|\$\{/.test(x)) continue; if (/^[A-ZÀ-Ú]/.test(x)) A.ok(D[x], 'sem tradução: ' + x); }
  for (const l of [FPS.sistema({ disk: { free: GB, total: 100 * GB }, pf: 0 })]) for (const i of l) for (const x of [i.t[0], i.d[0], i.fix.t]) A.ok(D[x], 'sem tradução: ' + x);
});

test('teste de mouse: clicar rápido não é defeito, e conta os cliques por segundo', () => {
  const { rNovo, rDesce, rSobe, rVe, rCps } = rato(), m = rNovo(); let t = 5000; for (let i = 0; i < 40; i++) { rDesce(m, 0, t); rSobe(m, 0, t + 45); t += 65; } rVe(m, t + 2000); A.equal(m.bad.l, undefined, 'soltou só 20 ms entre os cliques, 40 vezes'); A.equal(m.rec, 16); A.equal(rCps(m, t + 2000), 0, 'parou, volta a zero');
  const n = rNovo(); rDesce(n, 0, 0); rSobe(n, 0, 40); rDesce(n, 0, 60); rSobe(n, 0, 100); rDesce(n, 0, 120); rVe(n, 900); A.equal(n.bad.l, undefined, 'começo de uma sequência rápida'); const d = rNovo(); rDesce(d, 0, 0); rDesce(d, 2, 10); A.equal(rCps(d, 20), 1, 'botões diferentes não somam');
});

const PE = require('../pecas'), LI = PE.parse(src('pecas.txt')), av = (gpu, cpu, x = {}) => PE.avalia({ gpu, cpu, lap: false, ram: 16, pentes: 2, w: 1920, h: 1080, ...x }, LI);
test('cartão do PC: lista inteira, níveis coerentes e nenhum nível para peça desconhecida', () => {
  A.ok(PE.boa(src('pecas.txt'))); A.ok(!PE.boa('404: Not Found')); for (const [k, v] of LI.p) A.ok(v.length === 4 && v.every(Number.isFinite), k); for (const [k, v] of LI.c) A.ok(v > 0 && v <= 100, k);
  let r = av('NVIDIA GeForce RTX 3070', 'AMD Ryzen 5 5500X3D 6-Core Processor', { ram: 32 }); A.deepEqual([r.comp, r.pes, r.limita, r.tela], [4, 3, 'igual', '1080p']);
  r = av('NVIDIA GeForce GTX 750 Ti', 'Intel(R) Core(TM) i5-4460 CPU @ 3.20GHz'); A.deepEqual([r.comp, r.pes], [0, 0]); A.equal(av('', '').comp, 0);
  A.ok(av('NVIDIA GeForce RTX 3070 Laptop GPU', 'AMD Ryzen 7 5800H with Radeon Graphics', { lap: true }).placa.includes('laptop')); A.equal(av('NVIDIA GeForce GTX 1650', 'Intel(R) Core(TM) i5-10300H CPU @ 2.50GHz', { lap: true }).placa, 'gtx 1650 laptop'); A.equal(av('AMD Radeon(TM) Graphics', 'AMD Ryzen 5 5600G with Radeon Graphics').comp, 1);
  const b = av('NVIDIA GeForce RTX 3060', 'AMD Ryzen 5 5600 6-Core Processor'), f = av('NVIDIA GeForce RTX 3060', 'AMD Ryzen 5 5600 6-Core Processor', { ram: 8 }); A.equal(f.pes, b.pes - 1); A.equal(f.limita, 'ram'); A.equal(av('NVIDIA GeForce RTX 3060', 'AMD Ryzen 5 5600 6-Core Processor', { pentes: 1 }).motivo, 'pente');
  A.equal(PE.tela(2560, 1440), 1); A.equal(PE.tela(3440, 1440), 1); A.equal(PE.tela(3840, 2160), 2); A.equal(PE.tela(undefined, undefined), 0);
});
test('cartão do PC: nomes curtos, memória redonda, e nada é enviado', () => {
  for (const [a, b] of [['NVIDIA GeForce RTX 3070 Laptop GPU', 'RTX 3070'], ['AMD Radeon RX 6600 XT', 'RX 6600 XT'], ['Radeon RX 580 Series', 'RX 580'], ['AMD Radeon 780M Graphics', 'Radeon 780M'], ['AMD Radeon(TM) Graphics', 'Radeon Graphics'], ['Intel(R) UHD Graphics 630', 'Intel UHD 630'], ['Intel(R) Arc(TM) B580 Graphics', 'Intel Arc B580']]) A.equal(PE.curtoG(a), b);
  for (const [a, b] of [['AMD Ryzen 5 5500X3D 6-Core Processor', 'Ryzen 5 5500X3D'], ['AMD Ryzen 5 1600 Six-Core Processor', 'Ryzen 5 1600'], ['13th Gen Intel(R) Core(TM) i5-13420H', 'Core i5-13420H'], ['Intel(R) Core(TM) i5-9400F CPU @ 2.90GHz', 'Core i5-9400F'], ['AMD Ryzen 7 7840HS w/ Radeon 780M Graphics', 'Ryzen 7 7840HS'], ['Intel(R) Core(TM) Ultra 7 265K', 'Core Ultra 7 265K']]) A.equal(PE.curtoC(a), b);
  A.equal(PE.ramGB('31.9'), 32); A.equal(PE.ramGB('13.9'), 16); A.equal(PE.ramGB(''), 0); A.doesNotMatch(src('telas16.js'), /https?:|fetch\(/); A.equal((src('novos9.js').match(/https?:/g) || []).length, 1, 'só baixa a lista'); A.match(src('telas.js'), /cartFaixa\(\)/);
  const D = I.IDIOMAS || I; for (const [, x] of src('telas16.js').matchAll(/'([A-ZÁÉÍÓÚÂÊÔÃÕÇ][^'\\]*[a-zà-ú]{2}[^'\\]*)'/g)) if (!/^Win |^Windows$|Segoe/.test(x)) A.ok(D[x], 'sem tradução: ' + x);
});
