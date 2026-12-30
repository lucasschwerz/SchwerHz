// game.js - percebe quando um jogo abre e quando ele fecha, para o relatório da partida, o tempo de jogo e o próprio programa sair da frente.
// Só olha a lista de programas do Windows. Não muda nada no PC e nunca toca no processo nem nos arquivos do jogo. Sem dependência do Electron (testado em test/).
const HIGH = '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c', SERVICES = { search: 'WSearch', update: 'wuauserv' };
const GAMES = { 'cs2.exe': 'Counter-Strike 2', 'valorant-win64-shipping.exe': 'VALORANT', 'fortniteclient-win64-shipping.exe': 'Fortnite', 'r5apex.exe': 'Apex Legends', 'r5apex_dx12.exe': 'Apex Legends', 'league of legends.exe': 'League of Legends', 'rocketleague.exe': 'Rocket League', 'rainbowsix.exe': 'Rainbow Six Siege', 'overwatch.exe': 'Overwatch 2', 'tslgame.exe': 'PUBG', 'dota2.exe': 'Dota 2',
  'rainbowsix_dx12.exe': 'Rainbow Six Siege', 'rainbowsix_vulkan.exe': 'Rainbow Six Siege', 'cod.exe': 'Call of Duty', 'cod23-cod.exe': 'Call of Duty', 'cod24-cod.exe': 'Call of Duty', 'cod25-cod.exe': 'Call of Duty', 'cod26-cod.exe': 'Call of Duty' };
const DEFAULTS = { report: false, extra: [] }; // desde a 1.6.5 o relatório da partida só funciona se a pessoa ligar: o programa tem que ser leve em segundo plano

// "nome","pid",... -> [{ name, pid }]; null se a leitura falhou
function parseTasks(csv) {
  const l = [...String(csv || '').matchAll(/^"([^"]+)","(\d+)"/gm)].map(m => ({ name: m[1].toLowerCase(), pid: +m[2] }));
  return l.length ? l : null;
}

module.exports = function ({ load, save, log, io }) {
  const update = f => { const c = load(); f(c); save(c); };
  // esc: a pessoa mexeu na chave do relatório. Até a 1.6.4 o "ligado" padrão era gravado junto com outras escolhas, então sem o esc ele não vale
  const conf = () => { const g = load().game || {}; return { ...DEFAULTS, ...(typeof g.report === 'boolean' ? { report: g.report && g.esc === true } : {}), ...(g.esc === true ? { esc: true } : {}), extra: g.extra || [], off: g.off || [] }; };
  // conhecidos + os da biblioteca + os adicionados, menos os que a pessoa tirou
  const games = () => { const c = conf(), o = { ...(load().gameLib || {}), ...GAMES, ...Object.fromEntries(c.extra.map(x => [x.exe.toLowerCase(), x.n])) }; for (const e of c.off) delete o[e]; return o; };
  let cur = null, miss = 0, lock = Promise.resolve();
  const seq = f => (lock = lock.then(f, f)); // uma leitura por vez

  // devolve true quando algo mudou: o jogo abriu ou fechou. Com um jogo aberto, pergunta só por ele: listar o Windows inteiro custa umas sete vezes mais
  const tick = () => seq(async () => {
    if (cur && io.alive && games()[cur.exe]) { const v = await io.alive(cur.pid, cur.exe); if (v) miss = 0; if (v !== false) return false; }
    const procs = await io.tasks(true); if (!procs) return false; // leitura falhou: não conclui nada
    const map = games(), hit = procs.find(p => map[p.name]);
    if (hit) { miss = 0; const n = map[hit.name]; if (cur && cur.name === n) { cur.pid = hit.pid; cur.exe = hit.name; return false; } if (cur) close(); cur = { name: n, at: io.now(), pid: hit.pid, exe: hit.name }; return true; }
    if (cur && ++miss >= 2) { close(); return true; } // duas leituras seguidas sem o jogo
    return false;
  });
  function close() { const s = cur; cur = null; miss = 0; if (s) update(c => { const p = c.plays || (c.plays = {}), x = p[s.name] || { ms: 0, n: 0 }; p[s.name] = { ms: x.ms + Math.max(0, io.now() - s.at), n: x.n + 1, last: io.now() }; }); }

  // Até a 1.5.0 havia o Modo Jogo, que mudava a energia e pausava serviços durante a partida. Se o PC caiu no meio de uma, isto devolve o que ficou mudado
  const recover = () => seq(async () => {
    const s = load().gameSession; if (!s) return true; const failed = [];
    if (s.power && !io.powerTweak()) { const p = await io.plan(); if (p && p.toLowerCase() === (s.to || HIGH) && !(await io.setPlan(s.power))) failed.push('power'); } // se a pessoa trocou o plano no meio, respeita
    if (s.ov && !io.powerTweak() && await io.ov() === s.ovTo && !(await io.setOv(s.ov)) && !failed.includes('power')) failed.push('power');
    for (const k of s.svc || []) if (SERVICES[k] && !(await io.svcRunning(SERVICES[k])) && !(await io.svcStart(SERVICES[k]))) failed.push(k);
    update(c => { if (failed.length) c.gameSession = { name: s.name, power: failed.includes('power') ? s.power : undefined, to: s.to, ov: failed.includes('power') ? s.ov : undefined, ovTo: s.ovTo, svc: (s.svc || []).filter(k => failed.includes(k)) }; else delete c.gameSession; });
    log('Modo Jogo antigo: ' + (failed.length ? 'falta devolver ' + failed : 'tudo devolvido')); return !failed.length;
  });
  const old = k => { const s = load().gameSession; return s && s[k] ? s[k] : null; };
  return {
    tick, recover, stop: close,
    state: () => ({ conf: conf(), playing: cur ? cur.name : null }),
    set: p => update(c => { const g = conf(); if (p && typeof p.report === 'boolean') { g.report = p.report; g.esc = true; } if (p && Array.isArray(p.extra)) g.extra = p.extra.filter(x => x && /^[^\\/:*?"<>|]{1,80}\.exe$/i.test(x.exe)).map(x => ({ exe: x.exe, n: String(x.n || x.exe).slice(0, 60) })).slice(0, 30); c.game = g; }),
    known: e => !!games()[String(e).toLowerCase()], isOff: e => conf().off.includes(String(e).toLowerCase()),
    setOff: (e, n, off) => update(c => { const g = conf(); e = String(e).toLowerCase(); g.off = g.off.filter(x => x !== e); if (off) g.off.push(e); else if (!GAMES[e] && !(c.gameLib || {})[e] && !g.extra.some(x => x.exe.toLowerCase() === e)) g.extra = g.extra.concat({ exe: e, n: String(n || e).slice(0, 60) }).slice(-60); c.game = g; }),
    originalPlan: () => old('power'), originalOv: () => old('ov'),
    playing: () => cur ? cur.name : null,
    peek: async () => { if (cur) return cur.name; const l = await io.tasks(true), map = games(), h = l && l.find(p => map[p.name]); return h ? map[h.name] : null; }, // só olha, sem começar a acompanhar
    running: async () => { if (cur) return true; const l = await io.tasks(), map = games(); return !!l && l.some(p => map[p.name]); }, // pergunta na hora, para a limpeza e os drivers esperarem
  };
};
Object.assign(module.exports, { parseTasks, HIGH });
