// mira/processo.js - 1.6.0: a janela do treino. Processo separado do programa: tem o próprio perfil e as próprias opções de vídeo. Lê o pedido em um arquivo e guarda as notas em outro.
const { app, BrowserWindow, ipcMain, screen } = require('electron'), path = require('path'), fs = require('fs'), os = require('os'), dados = require('../dados'), notas = require('./notas');
const file = process.argv.find(a => a.startsWith('--mira=')).slice(7), dir = path.dirname(file); let cfg = null; try { cfg = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
if (!cfg) app.exit(3);
else {
  app.setPath('userData', path.join(dir, 'motor')); const sw = (a, b) => app.commandLine.appendSwitch(a, b);
  // 1 pixel da página = 1 pixel da tela, com qualquer escala do Windows: a mira fica no pixel certo e a contagem do mouse não é dividida por nada
  sw('force-device-scale-factor', '1'); sw('autoplay-policy', 'no-user-gesture-required'); sw('disable-renderer-backgrounding'); sw('disable-backgrounding-occluded-windows'); sw('disable-pinch'); sw('force_high_performance_gpu'); sw('disable-domain-blocking-for-3d-apis');
  if (cfg.livre) { sw('disable-frame-rate-limit'); sw('disable-gpu-vsync'); }
  // o programa roda abaixo da prioridade normal para não atrapalhar os jogos, e quem ele abre herda isso. Aqui é o contrário: o treino é o jogo
  const P = os.constants.priority.PRIORITY_ABOVE_NORMAL, sobe = () => { for (const p of [process.pid, ...app.getAppMetrics().map(m => m.pid)]) try { os.setPriority(p, P); } catch {} };
  const banco = dados(path.join(dir, 'notas.json')); let win = null; const grava = r => { const n = notas.junta(banco.load(), r); banco.save(n); return n; };
  try { os.setPriority(process.pid, P); } catch {}
  app.whenReady().then(() => {
    const ds = screen.getAllDisplays(), d = ds.find(x => String(x.id) === String(cfg.tela)) || screen.getPrimaryDisplay();
    win = new BrowserWindow({ ...d.bounds, frame: false, show: false, /* sem resizable: false: no Windows ele impede a tela cheia de cobrir a barra de tarefas */ backgroundColor: '#07060c', title: 'Luquinhas Boost', icon: path.join(__dirname, '..', 'icon.ico'), autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'pre.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, spellcheck: false } });
    win.removeMenu(); win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', e => e.preventDefault()); win.webContents.session.setPermissionRequestHandler((_w, p, ok) => ok(p === 'pointerLock' || p === 'fullscreen'));
    ipcMain.handle('mira:cfg', () => ({ ...cfg, notas: banco.load(), hz: d.displayFrequency || 60 })); ipcMain.handle('mira:salva', (_e, r) => grava(r)); ipcMain.on('mira:sai', () => app.exit(0)); ipcMain.on('mira:recarrega', () => { if (win && !win.isDestroyed()) win.webContents.reload(); });
    win.webContents.on('render-process-gone', () => app.exit(4)); win.on('closed', () => app.exit(0)); app.on('child-process-gone', (_e, x) => { if (x.type === 'GPU' && win && !win.isDestroyed()) win.webContents.send('mira:gpu'); });
    const abre = () => { if (win.isVisible()) return; win.show(); if (!cfg.janela) win.setFullScreen(true); win.focus(); win.webContents.focus(); sobe(); setTimeout(sobe, 1500); };
    ipcMain.on('mira:pronto', abre); win.webContents.once('did-finish-load', () => setTimeout(abre, 1200)); win.loadFile(path.join(__dirname, 'treino.html'));
  });
  app.on('window-all-closed', () => app.exit(0));
}
