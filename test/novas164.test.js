// 1.6.4: pulo no scroll por direção, Minecraft da Microsoft Store e a própria mira pelo código do jogo
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { PRO, Mira } = require('../miras'), HUB = require('../apps'), Copia = require('../copia'), pedido = require('../mira/pedido');
const R = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(R, f), 'utf8').replace(/\r\n/g, '\n');

// a parte do index.html que monta a config, rodando sozinha
const cfg = (() => {
  const h = src('index.html'), a = h.indexOf('const cname='), b = h.indexOf('const SP={'), S = { cfgs: { principal: src('cfg/principal.cfg') }, sens: '' };
  const f = new Function('S', 'tr', h.slice(a, b) + ';return {buildCfg,optsDe,DEF_B}')(S, x => x);
  return (opts, binds) => { S.binds = { ...f.DEF_B, ...binds }; S.opts = f.optsDe(opts, binds); const t = f.buildCfg(), l = k => (t.match(new RegExp(`^bind "?${k}"? +(\\S+)`, 'm')) || [])[1] || ''; return { up: l('mwheelup'), down: l('mwheeldown'), t, jd: S.opts.jd }; };
})();
test('pular no scroll: para cima, para baixo ou os dois', () => {
  for (const [jd, up, down] of [['both', '+jump', '+jump'], ['up', '+jump', '"invnext"'], ['down', '"invprev"', '+jump']]) { const c = cfg({ jump: true, jd }); assert.deepEqual([c.up, c.down], [up, down], jd); assert.equal(c.t.match(/\+jump/g).length, jd === 'both' ? 2 : 1); assert.match(c.t, /MOVIMENTAÇÃO/); }
  const n = cfg({ jump: false, jd: 'up' }); assert.deepEqual([n.up, n.down], ['', '']); assert.doesNotMatch(n.t, /MOVIMENTAÇÃO|\+jump/);
});
test('pular no scroll: a direção livre não apaga a tecla que a pessoa pôs na roda', () => {
  const c = cfg({ jump: true, jd: 'up' }, { flash: 'mwheeldown' }); assert.equal(c.down, '"slot7"'); assert.equal((c.t.match(/^bind "?mwheeldown/gm) || []).length, 1);
  const r = cfg({ jump: true, jd: 'up', radar: false }, { radar: 'mwheeldown' }); assert.equal(r.down, '"invnext"'); // opção desligada não ocupa a roda
});
test('pular no scroll: quem já usava continua como estava', () => {
  assert.equal(cfg(undefined, undefined).jd, 'both'); assert.equal(cfg({ jump: true }, { jumpup: 'mwheelup', jumpdown: 'mwheeldown' }).jd, 'both'); assert.equal(cfg({}, { jumpdown: 'space' }).jd, 'up'); assert.equal(cfg({}, { jumpup: 'f' }).jd, 'down'); assert.equal(cfg({ jd: 'x"; quit' }).jd, 'both');
});
test('backup: leva a direção do pulo e recusa valor estranho', () => {
  const v = jd => Copia.clean({ prefs: { opts: { jump: true, jd } } }, { tweaks: [], launch: [] }).cs2.opts; for (const k of ['up', 'down', 'both']) assert.deepEqual(v(k), { jump: true, jd: k }); assert.deepEqual(v('quit'), { jump: true }); assert.deepEqual(v({}), { jump: true });
});

test('aplicativos: o Minecraft Launcher da Microsoft Store conta como instalado', () => {
  const m = HUB.find(h => h.id === 'minecraft'); assert.equal(m.loja, 'Microsoft.4297127D64EC6');
  assert.deepEqual(HUB.naLoja('Microsoft.4297127D64EC6\r\n'), ['minecraft']); assert.deepEqual(HUB.naLoja(''), []); assert.deepEqual(HUB.naLoja(null), []); assert.deepEqual(HUB.naLoja('Microsoft.MinecraftUWP'), [], 'o jogo Bedrock não é o launcher');
  for (const h of HUB) if (h.loja) assert.match(h.loja, /^[\w.]+$/);
  const u = src('ui2.js'), l = u.match(/const hubInst = .*/)[0], f = new Function('S', l + ';return hubInst'), h = { id: 'minecraft', m: m.m };
  assert.equal(f({ appList: [], loja: ['minecraft'] })(h), true); assert.equal(f({ appList: [{ n: 'Minecraft Launcher' }] })(h), true); assert.equal(f({ appList: [], loja: [] })(h), false); assert.equal(f({})(h), false);
});

test('mira pelo código: reconhece CS2 e VALORANT, com espaço e quebra de linha em volta', () => {
  for (const g of ['cs2', 'val']) for (const x of PRO[g]) assert.deepEqual(Mira.deCod(`  ${x.c}\r\n`), { g, c: x.c }, x.n);
  const c = PRO.cs2[0].c; assert.deepEqual(Mira.deCod(c.slice(0, 20) + ' ' + c.slice(20)), { g: 'cs2', c });
});
test('mira pelo código: vazio, formato antigo, código cortado e lixo', () => {
  assert.deepEqual(Mira.deCod(''), { err: '' }); assert.deepEqual(Mira.deCod('   '), { err: '' }); assert.deepEqual(Mira.deCod(null), { err: '' }); assert.deepEqual(Mira.deCod('CSGO-xmhFf-OsHJc-KZnPO-Kb6h6-bSC6Q'), { err: 'antigo' });
  for (const x of [PRO.cs2[0].c.slice(0, -3), '0;P;c', 'oi', '<img src=x>', '0;P;0l;999999', '0;P;h;0;0b;0;1b;0', '0;P;' + 'c;5;'.repeat(200) + 'h;0']) assert.deepEqual(Mira.deCod(x), { err: 'ruim' }, x.slice(0, 30));
});
test('mira pelo código: o treino recebe a mesma mira que foi colada', () => {
  for (const x of [PRO.cs2[3], PRO.val[3]]) { const m = Mira.deCod(x.c), p = pedido({ seq: ['cabeca'], grau: .02, mira: m }); assert.deepEqual(p.mira, m); assert.ok(Mira.layers(p.mira.g, p.mira.c, 1080).length); }
});

test('CS2: o guia de vídeo está completo e não briga com o guia de FPS', () => {
  const t = src('telas13.js'), V = new Function('prof', t.match(/const C2V = \[[\s\S]*?\n\];/)[0] + ';return C2V')(() => ({ gv: 'nvidia' })), l = V.flatMap(g => g[3]), por = n => (l.find(x => x[0].startsWith(n)) || [])[1];
  assert.ok(l.length >= 13); for (const x of l) assert.ok(x[0] && x[1] && x[2]);
  assert.equal(por('Sombras dinâmicas'), 'Todas'); assert.equal(por('Qualidade global'), 'Baixa'); assert.equal(por('Antisserrilhado'), 'MSAA 2x'); assert.equal(por('Aumentar contraste'), 'Ativado'); assert.equal(por('Sincronização'), 'Desativado'); assert.equal(por('NVIDIA Reflex'), 'Ativado'); assert.equal(por('Modo de filtragem'), 'Anisotrópico 16X'); assert.equal(por('High Dynamic'), 'Desempenho');
  const g = src('guias.js'), cs = g.slice(g.indexOf('  cs2: ['), g.indexOf('  val: [')); assert.match(cs, /Sombras globais no Baixo'/); assert.doesNotMatch(cs, /, RX, /);
});

// a aba Mouse abre uma tela pesada: passar por ela rápido não pode carregar nada
const mouse = () => {
  const vazio = () => {}, filhos = [], t = [], main = { classList: { toggle: vazio }, append: f => filhos.push(f) }, el = () => ({ remove() { filhos.splice(filhos.indexOf(this), 1); } }), doc = { hidden: false, addEventListener: vazio, createElement: el, documentElement: { dataset: {} } };
  const f = new Function('document', 'window', 'navigator', 'setTimeout', 'clearTimeout', 'S', '$', 'PG', 'MENU', 'ORD', 'PLACES', 'api', 'let page = "home", go = p => { page = p; }, applyTheme = () => {}, getComputedStyle = () => ({ getPropertyValue: () => "" }), calm0 = () => false;' + src('telas10.js') + ';return { go: p => go(p), MSE };');
  const m = f(doc, { addEventListener: vazio }, {}, (g, ms) => t.push({ g, ms, on: 1 }), i => { if (t[i - 1]) t[i - 1].on = 0; }, { lang: 'pt' }, () => main, {}, [[0, []]], ['sens'], [], {});
  return { ...m, filhos, passa: ms => { for (const x of [...t]) if (x.on && x.ms <= ms) { x.on = 0; x.g(); } } };
};
test('aba Mouse: passar por ela rápido não abre a tela pesada; parar nela abre', () => {
  const m = mouse(); m.go('mouse'); assert.equal(m.filhos.length, 0, 'não pode abrir no clique'); m.go('mira'); m.passa(1000); assert.equal(m.filhos.length, 0);
  m.go('mouse'); m.passa(1000); assert.equal(m.filhos.length, 1); m.go('home'); m.passa(1000); m.go('mouse'); m.passa(1000); assert.equal(m.filhos.length, 1, 'voltar logo usa a mesma tela'); m.go('home'); m.passa(5000); assert.equal(m.filhos.length, 0, 'sair solta o mouse');
});
test('aba Mouse: quem não tem suporte vê quantos modelos existem e por quê, nos três idiomas', () => {
  const c = src('terceiros/openmouse/casca/Casca.tsx'), txt = src('terceiros/openmouse/casca/textos/casca.txt').split('\n').map(l => l.split('|')), app = src('mouse/app.js');
  const l = [...c.matchAll(/T\(i, "([^"]*OpenMouse[^"]*\{\d\} modelos[^"]*)", .{0,40}?MODELOS\.length/g)].map(x => x[1]); assert.equal(l.length, 2);
  for (const k of l) { const x = txt.find(y => y[0] === k); assert.ok(x && x.length === 3 && x[1] && x[2], k); assert.ok(app.includes(k), 'gere a aba de novo: node terceiros/openmouse/gerar.mjs'); }
});
test('aba Mouse: a tabela de teclas da biblioteca guarda as respostas prontas (sem isso, abrir trava 1 segundo)', async () => {
  const g = src('terceiros/openmouse/gerar.mjs'), m = [...g.matchAll(/\['redragon\/holtek\.js', '([^']+)', '([^']+)'\]/g)]; assert.equal(m.length, 2);
  const d = path.join(R, 'node_modules/@openmouse/protocol/dist/redragon'), k = 'data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(d, 'keys.js'), 'utf8')), le = t => import('data:text/javascript,' + encodeURIComponent(t.replace(/"\.\/keys\.js"/g, JSON.stringify(k))));
  const o = fs.readFileSync(path.join(d, 'holtek.js'), 'utf8'), n = m.reduce((t, [, a, b]) => { assert.equal(t.split(a).length, 2); return t.replace(a, () => b); }, o); const A = await le(o), B = await le(n), ac = [['Left click', [0x81]], ['Disabled', [0]]];
  for (const p of [[0x8f, 0], [0x90, 0]]) { const a = A.redragonButtonCodec('X', ac, p), b = B.redragonButtonCodec('X', ac, p); assert.deepEqual(a.options, b.options); for (const c of [0, 0x81, 0x8f, 0x90]) for (const y of [0, 1, 3, 4, 8, 16]) for (let z = 0; z < 110; z += 7) assert.equal(a.decode([c, y, z, 0]), b.decode([c, y, z, 0])); assert.equal(b.decode([0x81, 0, 0, 1]), a.decode([0x81, 0, 0, 1])); }
});
