// novos9.js - cartão do PC: entrega a lista de peças (pecas.txt), salva a imagem e copia. Nada é enviado; só baixa a lista nova do GitHub.
const { app, ipcMain, dialog, clipboard, ClipboardItem } = require('electron'), fs = require('fs'), path = require('path');
const P = require('./pecas'), DIA = 864e5;
module.exports = ({ log, act, repo, fetchText }) => {
  const on = (ch, f) => ipcMain.handle(ch, async (_e, ...a) => { try { return await f(...a); } catch (e) { log(ch + ': ' + e.message); return { ok: false, err: 'Algo falhou. Veja o log do programa.' }; } });
  const CACHE = path.join(app.getPath('userData'), 'pecas.txt'), le = f => { try { const t = fs.readFileSync(f, 'utf8'); return P.boa(t) ? t : ''; } catch { return ''; } };
  let txt = '', em = 0;
  const baixa = async () => { if (Date.now() - em < DIA) return; em = Date.now(); try { const t = await fetchText(`https://raw.githubusercontent.com/${repo}/main/pecas.txt`); if (P.boa(t) && P.dia(t) > P.dia(txt)) { txt = t; fs.writeFileSync(CACHE, t); } } catch (e) { log('peças: ' + e.message); } };
  on('card:get', async () => {
    if (!txt) { const a = le(path.join(__dirname, 'pecas.txt')), b = le(CACHE); txt = P.dia(b) > P.dia(a) ? b : a; }
    await Promise.race([baixa(), new Promise(r => setTimeout(r, 2500))]); // sem internet, vale a lista que veio junto
    return { ok: true, txt, logo: 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, 'logo-wide.svg')).toString('base64') };
  });
  const png = d => { const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(d || '')); if (!m || m[1].length > 2e7) throw new Error('imagem inválida'); return Buffer.from(m[1], 'base64'); };
  on('card:save', async d => {
    const b = png(d), { filePath } = await dialog.showSaveDialog({ defaultPath: path.join(app.getPath('pictures'), 'meu-pc-schwerhz.png'), filters: [{ name: 'PNG', extensions: ['png'] }] }); if (!filePath) return { ok: false, cancel: true };
    fs.writeFileSync(filePath, b); act('utils', 'Salvou o cartão do PC'); return { ok: true };
  });
  on('card:copy', async d => { await clipboard.write([new ClipboardItem({ 'image/png': new Blob([png(d)], { type: 'image/png' }) })]); return { ok: true }; });
};
