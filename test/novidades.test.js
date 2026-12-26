const test = require('node:test'), assert = require('node:assert');
const Game = require('../game'), V = require('../video');
const HIGH = Game.HIGH;
function world(cfg0 = {}) {
  let cfg = { keep: 1, ...cfg0 }; const w = { t: 1000, plan: 'ryzen', ov: 'normal', svc: { WSearch: true, wuauserv: true }, tasks: [{ name: 'chrome.exe', pid: 1 }], cfg: () => cfg };
  w.g = Game({ load: () => JSON.parse(JSON.stringify(cfg)), save: c => { cfg = JSON.parse(JSON.stringify(c)); }, log() {}, io: { now: () => w.t, tasks: async () => w.tasks, plan: async () => w.plan, setPlan: async p => { if (w.noPlan) return false; w.plan = p; return true; }, powerTweak: () => !!w.tweak, ov: async () => w.ov, setOv: async v => { w.ov = v; return true; }, svcRunning: async s => w.svc[s], svcStart: async s => { if (w.noStart) return false; w.svc[s] = true; return true; } } });
  w.open = (n = 'cs2.exe') => { w.tasks = [{ name: 'chrome.exe', pid: 1 }, { name: n, pid: 9 }]; }; w.close = () => { w.tasks = [{ name: 'chrome.exe', pid: 1 }]; }; return w;
}
test('jogo aberto: percebe quando abre e quando fecha, soma o tempo, e não muda nada no PC', async () => {
  const w = world(); assert.equal(await w.g.tick(), false); assert.equal(w.g.playing(), null);
  w.open(); assert.equal(await w.g.tick(), true); assert.equal(w.g.state().playing, 'Counter-Strike 2'); assert.equal(await w.g.tick(), false); assert.equal(w.plan, 'ryzen'); assert.equal(w.cfg().gameSession, undefined);
  w.t += 60000; w.close(); assert.equal(await w.g.tick(), false, 'espera a segunda leitura'); assert.ok(w.g.playing()); assert.equal(await w.g.tick(), true); assert.equal(w.g.playing(), null); assert.deepEqual(w.cfg().plays['Counter-Strike 2'], { ms: 60000, n: 1, last: 61000 }); assert.equal(w.cfg().keep, 1);
});
test('leitura de processos que falha não encerra o jogo; trocar de jogo fecha um e abre o outro', async () => {
  const w = world(); w.open(); await w.g.tick(); w.tasks = null; for (let i = 0; i < 4; i++) await w.g.tick(); assert.ok(w.g.playing());
  w.open('valorant-win64-shipping.exe'); assert.equal(await w.g.tick(), true); assert.equal(w.g.playing(), 'VALORANT'); assert.ok(w.cfg().plays['Counter-Strike 2']);
});
test('Modo Jogo antigo que ficou pela metade é devolvido, e o que falhar fica para a próxima', async () => {
  const old = { gameSession: { name: 'CS2', power: 'ryzen', svc: ['search'], ov: 'normal', ovTo: 'max', at: 1 } }, w = world(old); Object.assign(w, { plan: HIGH, ov: 'max', noStart: true }); w.svc.WSearch = false; assert.equal(w.g.originalPlan(), 'ryzen');
  assert.equal(await w.g.recover(), false); assert.equal(w.plan, 'ryzen'); assert.equal(w.ov, 'normal'); assert.deepEqual(w.cfg().gameSession.svc, ['search']); assert.equal(w.cfg().gameSession.power, undefined);
  w.noStart = false; assert.equal(await w.g.recover(), true); assert.equal(w.svc.WSearch, true); assert.equal(w.cfg().gameSession, undefined);
  const x = world(old); x.plan = 'outro'; await x.g.recover(); assert.equal(x.plan, 'outro', 'a pessoa trocou o plano: respeita');
});
test('jogo adicionado pela pessoa, e as escolhas antigas que saíram não voltam', async () => {
  const w = world({ game: { auto: true, close: [{ exe: 'chrome.exe' }], report: false } }); w.g.set({ extra: [{ exe: 'MeuJogo.exe', n: 'Meu jogo' }, { exe: '..\\mal.exe' }] }); assert.deepEqual(w.cfg().game, { report: false, extra: [{ exe: 'MeuJogo.exe', n: 'Meu jogo' }], off: [] });
  assert.equal(await w.g.running(), false); w.open('meujogo.exe'); assert.equal(await w.g.running(), true); await w.g.tick(); assert.equal(w.g.playing(), 'Meu jogo');
});
test('Game Bar removida: os três links ficam mudos e, se ela voltar, tudo volta ao que era', async () => {
  const GB = require('../gamebar'); let cfg = { acts: [{ m: 'Removeu o app Xbox e a Game Bar' }] }, inst = 0; const R = { [GB.CLS + 'ms-gamebar']: 1 }, calls = [];
  const g = GB({ load: () => JSON.parse(JSON.stringify(cfg)), save: c => { cfg = c; }, log() {}, ps: async () => ({ out: inst === null ? '' : String(inst) }), readReg: async l => l.map(x => ({ ...x, t: x.v === 'GameDVR_Enabled' ? 'REG_DWORD' : null, d: '1' })), restoreArgs: s => ['volta', s.v, s.t], reg: async a => { calls.push(a.join(' ')); return { ok: a[0] !== 'query' || !!R[a[1]] }; } });
  inst = null; await g.sync(); assert.equal(calls.length, 0, 'sem resposta do Windows, não mexe'); inst = 0; await g.sync(); for (const l of GB.LINKS) assert.ok(calls.some(c => c.includes(l + '\\shell\\open\\command') && c.includes('systray.exe')), l); assert.deepEqual(cfg.gb.made, ['ms-gamebarservices', 'ms-gamingoverlay']); assert.ok(calls.some(c => /GameDVR_Enabled .*\/d 0/.test(c)));
  const n = calls.length; await g.sync(); assert.equal(calls.length, n, 'uma vez só'); inst = 1; await g.sync(); assert.ok(calls.includes('delete ' + GB.CLS + 'ms-gamingoverlay /f') && !calls.includes('delete ' + GB.CLS + 'ms-gamebar /f')); assert.ok(calls.includes('volta GameDVR_Enabled REG_DWORD')); assert.equal(cfg.gb, undefined);
  cfg = {}; inst = 0; calls.length = 0; await g.sync(); assert.equal(calls.length, 0, 'quem não removeu por aqui não é tocado');
});
test('mouse, teclado, aderência e menus: o Windows é avisado ao ligar, ao desligar e ao devolver', async () => {
  const E = require('../entrada'), T = E.IDS.map(id => ({ id, on: ['reg x'], off: ['reg y'] })), l = [], lg = []; let out = 'OK'; E.wire(T, async s => { l.push(s.match(/::(\w+\('?\w*)/)[1]); return { out }; }, m => lg.push(m));
  for (const t of T) { for (const f of [t.on.at(-1), t.off.at(-1), t.offMore[0]]) assert.deepEqual(await f(), { ok: true }); assert.equal(t.on.length, 2); } assert.equal(l.length, 12); assert.equal(lg.length, 0); out = 'ERR'; await T[0].on[1](); assert.equal(lg.length, 1); assert.throws(() => E.script("x');calc;('"));
});
test('cfg.json: grava inteiro, e um arquivo estragado volta da cópia sem perder o desfazer', () => {
  const fs = require('fs'), path = require('path'), d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'lb-cfg-')), f = path.join(d, 'cfg.json'), D = require('../dados')(() => f);
  assert.deepEqual(D.load(), {}); D.save({ orig: { mouse: 1 } }); assert.deepEqual(D.load(), { orig: { mouse: 1 } }); assert.ok(!fs.existsSync(f + '.tmp')); D.guard();
  fs.writeFileSync(f, '{"orig":{"mou'); assert.deepEqual(D.load(), { orig: { mouse: 1 } }); D.guard(); assert.deepEqual(D.load(), { orig: { mouse: 1 } }, 'arquivo estragado não vira cópia'); fs.writeFileSync(f, ''); assert.deepEqual(D.load(), { orig: { mouse: 1 } });
  D.save({ a: 2 }); assert.deepEqual(D.load(), { a: 2 }); fs.rmSync(f); assert.deepEqual(D.load(), {}, 'apagado de propósito não volta'); fs.rmSync(d, { recursive: true });
});
test('tasklist', () => { assert.deepEqual(Game.parseTasks('"cs2.exe","1234","Console","1","9 K"\r\n"League of Legends.exe","5","Console","1","1 K"'), [{ name: 'cs2.exe', pid: 1234 }, { name: 'league of legends.exe', pid: 5 }]); assert.equal(Game.parseTasks('ERRO'), null); });

const FILE = '"video.cfg"\r\n{\r\n\t"setting.defaultres"\t\t"1280"\r\n\t"setting.mat_vsync"\t\t"1"\r\n\t"setting.videocfg_shadow_quality"\t\t"2"\r\n\t"setting.videocfg_ao_detail"\t\t"2"\r\n\t"setting.videocfg_hdr_detail"\t\t"-1"\r\n\t"setting.r_csgo_cmaa_enable"\t\t"0"\r\n\t"Autoconfig"\t\t"1"\r\n\t"setting.shaderquality"\t\t"1"\r\n\t"setting.msaa_samples"\t\t"8"\r\n}\r\n';
test('vídeo: muda só o pedido, preserva resolução e formato, e volta igual', () => {
  const r = V.change(FILE, { vsync: '0', dyn: '1', ao: '0', part: '0', shader: '0', msaa: '0', cmaa: '1', shadow: '0', tex: '0', filter: '0', hdr: '3' });
  assert.deepEqual(r.prev, { vsync: '1', ao: '2', shader: '1', msaa: '8', cmaa: '0', shadow: '2', hdr: '-1', auto: '1' });
  assert.match(r.txt, /"setting\.defaultres"\t\t"1280"\r\n/); assert.match(r.txt, /"Autoconfig"\t\t"2"/); assert.ok(!/texture/.test(r.txt), 'não inventa chaves');
  assert.equal(V.change(r.txt, r.prev).txt, FILE);
  assert.equal(V.change(FILE, { shadow: '9"\n"x' }).txt, FILE);
});
