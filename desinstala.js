// desinstala.js - monta o comando de desinstalar que o programa registrou no Windows. Só texto, testado em test/erros166.test.js.
// Muitos registram "C:\Program Files\X\uninst.exe" sem aspas: o Windows tentaria abrir "C:\Program" e nada acontecia.
const comando = c => String(c || '').trim().replace(/^((?:[A-Z]:|%\w+(?:\(x86\))?%)\\[^"]*?\.(?:exe|cmd|bat))(?=\s|$)/i, '"$1"').replace(/(MsiExec\.exe"?)\s+\/I/i, '$1 /X');
module.exports = { comando };
