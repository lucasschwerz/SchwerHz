// leve.test.js - 1.6.5: o programa leve em segundo plano. Relatório da partida desligado por padrão e checagem de jogo aberto mais barata.
const test = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path'), Game = require('../game'), Copia = require('../copia'), src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
function mundo(cfg0 = {}) {
  let cfg = { ...cfg0 }; const w = { t: 0, l: [], vivo: undefined, n: { tudo: 0, leve: 0, um: 0 }, cfg: () => cfg };
  w.g = Game({ load: () => JSON.parse(JSON.stringify(cfg)), save: c => { cfg = JSON.parse(JSON.stringify(c)); }, log() {}, io: { now: () => w.t, tasks: async leve => { w.n[leve ? 'leve' : 'tudo']++; return w.l; }, alive: async (pid, exe) => { w.n.um++; return w.vivo !== undefined ? w.vivo : w.l.some(p => p.pid === pid && p.name === exe); } } }); return w;
}
const CS = { name: 'cs2.exe', pid: 9 }, X = { name: 'chrome.exe', pid: 1 };
test('leve: o relatório da partida vem desligado, e o que foi gravado sem a pessoa escolher não conta', () => {
  A.equal(mundo().g.state().conf.report, false); A.equal(mundo({ game: { report: true, extra: [], off: [] } }).g.state().conf.report, false);
  const w = mundo(); w.g.set({ report: true }); A.equal(w.g.state().conf.report, true); w.g.set({ extra: [{ exe: 'a.exe', n: 'A' }] }); w.g.setOff('b.exe', 'B', true); A.equal(w.g.state().conf.report, true, 'mexer nos jogos não desliga');
  w.g.set({ report: false }); A.equal(w.g.state().conf.report, false);
});
test('leve: o backup leva a escolha, e o backup antigo não liga o relatório sozinho', () => {
  const c = g => Copia.clean({ game: g }, { tweaks: [], launch: [] }).game, w = mundo(); w.g.set({ report: true }); const n = mundo(); n.g.set(c(w.cfg().game)); A.equal(n.g.state().conf.report, true);
  const v = mundo(); v.g.set(c({ report: true, extra: [] })); A.equal(v.g.state().conf.report, false);
});
test('leve: com o jogo aberto, pergunta só por ele em vez de listar o Windows inteiro', async () => {
  const w = mundo(); w.l = [X, CS]; A.equal(await w.g.tick(), true); w.n = { tudo: 0, leve: 0, um: 0 }; for (let i = 0; i < 5; i++) A.equal(await w.g.tick(), false); A.deepEqual(w.n, { tudo: 0, leve: 0, um: 5 });
  w.vivo = null; for (let i = 0; i < 4; i++) await w.g.tick(); A.ok(w.g.playing(), 'leitura que falhou não encerra o jogo'); w.vivo = undefined;
  w.l = [X, { ...CS, pid: 20 }]; await w.g.tick(); await w.g.tick(); await w.g.tick(); A.equal(w.g.playing(), 'Counter-Strike 2', 'o jogo reabriu com outro número');
  w.l = [X]; A.equal(await w.g.tick(), false); A.equal(await w.g.tick(), true); A.equal(w.g.playing(), null); A.equal(w.n.tudo, 0);
});
test('leve: jogo que a pessoa tirou da lista deixa de contar, mesmo aberto', async () => { const w = mundo(); w.l = [CS]; await w.g.tick(); w.g.setOff('cs2.exe', '', true); await w.g.tick(); await w.g.tick(); A.equal(w.g.playing(), null); });
test('leve: o Início ainda sabe do jogo aberto com o relatório desligado, sem começar a acompanhar', async () => {
  const w = mundo(); w.l = [X, CS]; A.equal(await w.g.peek(), 'Counter-Strike 2'); A.equal(w.g.playing(), null); A.equal(w.n.tudo, 0); w.l = null; A.equal(await w.g.peek(), null); w.l = [X]; A.equal(await w.g.peek(), null); A.match(src('main.js'), /ipcMain\.handle\('game:get', async/);
});
test('leve: a tela mostra a chave desligada enquanto não sabe', () => { A.ok(!/!S\.gm \|\| S\.gm\.conf\.report/.test(src('telas8.js'))); });
