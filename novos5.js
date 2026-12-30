// novos5.js - 1.4.8 no processo principal: leitura dos ladrões de FPS. Só lê.
const { ipcMain, shell, powerMonitor } = require('electron'), fs = require('fs'), os = require('os'), path = require('path');
const Energia = require('./energia'), Ladroes = require('./ladroes'), Saidas = require('./saidas');
module.exports = function ({ psx, out, regGet, sys, plan, steamPath, load, log, isAdmin, act }) {
  const on = (ch, f) => ipcMain.handle(ch, async (_e, ...a) => { try { return await f(...a); } catch (e) { log(ch + ': ' + e.message); return { ok: false, err: 'Algo falhou. Veja o log do programa.' }; } });
  const SMI = ['nvidia-smi', 'C:\\Windows\\System32\\nvidia-smi.exe'];
  const outs = async () => { try { const r = await psx(Saidas.SCRIPT, 45000), l = Saidas.parse(r.out); if (!l) { log('saídas de vídeo: sem resposta ' + String(r.out || r.err || '').slice(0, 200)); return null; } return Saidas.real(l); } catch (e) { log('saídas de vídeo: ' + e.message); return null; } };
  on('fps:scan', async () => {
    const s = await sys(), nv = /nvidia|geforce|rtx|gtx/i.test(s.gpu || ''), [r, pl, ov, st, w, sd] = await Promise.all([
      psx(Ladroes.SCRIPT), plan(), regGet(Energia.KEY, Energia.VAL), steamPath(),
      (async () => { if (!nv) return null; for (const e of SMI) { const o = await out(e, ['--query-gpu=pcie.link.width.current,pcie.link.width.max', '--format=csv,noheader,nounits']), m = o.match(/^(\d+)\s*,\s*(\d+)/); if (m) return { cur: +m[1], max: +m[2] }; } return null; })(), outs()]);
    const j = Ladroes.parse(r.out); if (!j) return { ok: false, err: 'O Windows não respondeu à leitura. Tente de novo.' };
    let steam = null; if (st) try { // conta aberta agora ou, com a Steam fechada, a última usada
      const ud = path.join(st, 'userdata'), at = u => path.join(ud, u, 'config', 'localconfig.vdf'), u = j.steamUser ? String(j.steamUser) : fs.readdirSync(ud).filter(d => /^[1-9]\d*$/.test(d) && fs.existsSync(at(d))).sort((a, b) => fs.statSync(at(b)).mtimeMs - fs.statSync(at(a)).mtimeMs)[0];
      if (u) steam = { inst: true, mode: Ladroes.steamMode(fs.readFileSync(at(u), 'utf8')) || 0 };
    } catch { steam = null; }
    const cores = os.cpus().length, tot = os.totalmem(), dk = await fs.promises.statfs((process.env.SystemDrive || 'C:') + '\\').then(d => ({ free: d.bavail * d.bsize, total: d.blocks * d.bsize })).catch(() => null);
    return { ok: true, at: Date.now(), gm: await regGet('HKCU\\Software\\Microsoft\\GameBar', 'AutoGameModeEnabled'), gpus: j.gpus, outs: sd, nv: nv ? j.nv : null, dvr: j.dvr, pf: j.pf, disk: dk, plan: pl, ov: Energia.norm(ov), steam, bat: powerMonitor.isOnBatteryPower(), pcie: w, ram: { pct: Math.round((1 - os.freemem() / tot) * 100), top: Ladroes.top(j.procs, x => x.m).filter(x => x.v >= 300).slice(0, 3).map(x => ({ n: x.n, mb: Math.round(x.v) })) },
      cpu: Ladroes.top(j.procs, x => x.c / j.ms / cores * 100).map(x => ({ n: x.n, exe: x.exe, p: Math.round(x.v) })).filter(x => x.p >= 1).slice(0, 6), mem: { run: s.memMHz, rated: s.memRated, mods: s.memMods } };
  });
  on('fps:open', k => k === 'steam' ? shell.openExternal('steam://open/settings').then(() => ({ ok: true })) : { ok: false });
  // memória virtual de volta ao padrão do Windows (ele cuida do tamanho). Só com o clique e a confirmação da pessoa
  on('pf:on', async () => {
    if (!isAdmin()) return { ok: false, err: 'Abra o programa como administrador para usar isto.' };
    const r = await psx("$ErrorActionPreference='Stop';$cs=Get-CimInstance Win32_ComputerSystem;Set-CimInstance -InputObject $cs -Property @{AutomaticManagedPagefile=$true};if((Get-CimInstance Win32_ComputerSystem).AutomaticManagedPagefile){'PF-OK'}");
    if (!/PF-OK/.test(r.out)) { log('memória virtual: ' + String(r.err || r.out).slice(0, 200)); return { ok: false, err: 'O Windows não aceitou a mudança.' }; }
    act('opt', 'Ligou a memória virtual, que estava desligada'); return { ok: true };
  });
};
