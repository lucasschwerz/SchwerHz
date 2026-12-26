// gamebar.js - depois que a Xbox Game Bar é removida, alguns jogos e controles ainda chamam ela, e o Windows mostra "obtenha um app para abrir este link".
// Aqui esses três links passam a não fazer nada e a captura fica desligada. Se a Game Bar for reinstalada, tudo volta ao que era.
const LINKS = ['ms-gamebar', 'ms-gamebarservices', 'ms-gamingoverlay'], CLS = 'HKCU\\Software\\Classes\\', UA = 'HKCU\\Software\\Microsoft\\Windows\\Shell\\Associations\\UrlAssociations\\';
const VALS = [['HKCU\\Software\\Microsoft\\GameBar', 'UseNexusForGameBarEnabled'], ['HKCU\\System\\GameConfigStore', 'GameDVR_Enabled'], ['HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR', 'AppCaptureEnabled']].map(([k, v]) => ({ k, v }));
module.exports = ({ load, save, log, reg, readReg, restoreArgs, ps }) => {
  const upd = f => { const c = load(); f(c); save(c); };
  const has = async () => { const o = (await ps('@(Get-AppxPackage -Name Microsoft.XboxGamingOverlay).Count')).out; return /^\d+$/.test(o) ? +o > 0 : null; }; // null = o Windows não respondeu
  async function quiet() {
    if (load().gb) return true;
    const cur = await readReg(VALS); if (!cur) return false; const made = []; for (const l of LINKS) if (!(await reg(['query', CLS + l])).ok) made.push(l);
    upd(c => { c.gb = { reg: cur, made }; }); // guardado antes de mudar
    let ok = true; const add = async a => { const r = await reg(['add', ...a, '/f']); ok = ok && r.ok; };
    for (const l of LINKS) {
      await add([CLS + l, '/ve', '/t', 'REG_SZ', '/d', 'URL:' + l]); await add([CLS + l, '/v', 'URL Protocol', '/t', 'REG_SZ', '/d', '']); await add([CLS + l, '/v', 'NoOpenWith', '/t', 'REG_SZ', '/d', '']);
      await add([CLS + l + '\\shell\\open\\command', '/ve', '/t', 'REG_EXPAND_SZ', '/d', '%SystemRoot%\\System32\\systray.exe']);
      await reg(['delete', UA + l + '\\UserChoice', '/f']); // a escolha antiga aponta para o app que saiu
    }
    for (const x of VALS) await add([x.k, '/v', x.v, '/t', 'REG_DWORD', '/d', '0']);
    if (!ok) log('Game Bar: parte dos links não foi silenciada'); return ok;
  }
  async function back() {
    const g = load().gb; if (!g) return true;
    for (const l of LINKS) if ((g.made || []).includes(l)) await reg(['delete', CLS + l, '/f']); else { await reg(['delete', CLS + l + '\\shell', '/f']); await reg(['delete', CLS + l, '/v', 'NoOpenWith', '/f']); }
    for (const s of g.reg || []) await reg(restoreArgs(s)); upd(c => { delete c.gb; delete c.gbGone; }); return true;
  }
  // ao abrir o programa e depois de remover: só age em quem tirou a Game Bar por aqui
  async function sync() {
    const c = load(), gone = c.gbGone || (c.acts || []).some(a => /^Removeu o app Xbox e a Game Bar/.test(a.m)); if (!gone && !c.gb) return;
    const h = await has(); if (h === null) return; if (h) return void await back(); await quiet();
  }
  return { sync, removed: async () => { upd(c => { c.gbGone = 1; }); await sync(); } };
};
Object.assign(module.exports, { LINKS, CLS, VALS });
