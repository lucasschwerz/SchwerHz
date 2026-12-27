// novos8.js - 1.6.0 no processo principal: abre o treino de mira em um processo separado e lê as notas que ele deixa.
const { app, ipcMain, screen } = require('electron'), path = require('path'), fs = require('fs'), { spawn } = require('child_process'), dados = require('./dados'), pedido = require('./mira/pedido');
module.exports = ({ log, win }) => {
  const dir = () => path.join(app.getPath('userData'), 'mira'), notas = dados(() => path.join(dir(), 'notas.json')); let filho = null;
  const janela = () => { const w = win(); return w && !w.isDestroyed() ? w : null; };
  ipcMain.handle('mira:notas', () => notas.load()); ipcMain.handle('mira:zera', () => { if (filho) return { ok: false }; notas.save({}); return { ok: true }; });
  ipcMain.handle('mira:abre', (_e, o) => {
    if (filho) return { ok: false, err: 'O treino já está aberto.' }; const c = pedido(o); if (!c) return { ok: false, err: 'Confira a sensibilidade e o DPI.' }; const w = janela(), f = path.join(dir(), 'cfg.json');
    try { if (w) c.tela = String(screen.getDisplayMatching(w.getBounds()).id); fs.mkdirSync(dir(), { recursive: true }); fs.writeFileSync(f, JSON.stringify(c)); } catch (e) { log('mira: ' + e.message); return { ok: false, err: 'Não consegui gravar o pedido do treino.' }; }
    try {
      const p = filho = spawn(process.execPath, [...(app.isPackaged ? [] : [app.getAppPath()]), ...process.argv.filter(a => a === '--no-sandbox'), '--mira=' + f], { stdio: 'ignore' }), fim = (cod, e) => { if (filho !== p) return; filho = null; if (e || cod) log(`mira: saiu com ${e ? e.message : cod}`); const x = janela(); if (x) { x.webContents.send('mira:fim', { ok: !e && !cod }); if (!x.isMinimized() && x.isVisible()) x.focus(); } };
      p.on('error', e => fim(1, e)); p.on('exit', cod => fim(cod)); return { ok: true };
    } catch (e) { filho = null; log('mira: ' + e.message); return { ok: false, err: 'Não consegui abrir o treino.' }; }
  });
  return { stop() { if (filho) try { filho.kill(); } catch {} } };
};
