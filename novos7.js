// novos7.js - 1.5.2 no processo principal: telas do Windows que a aba Testes pode abrir. Nada fora desta lista.
const { ipcMain, shell } = require('electron'), TELAS = { mono: 'ms-settings:easeofaccess-audio', mic: 'ms-settings:privacy-microphone', som: 'ms-settings:sound' };
module.exports = ({ log }) => { ipcMain.handle('set:open', async (_e, k) => { if (!Object.hasOwn(TELAS, k)) return { ok: false }; try { await shell.openExternal(TELAS[k]); return { ok: true }; } catch (e) { log('set:open: ' + e.message); return { ok: false, err: 'Não foi possível abrir.' }; } }); };
