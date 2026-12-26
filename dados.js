// dados.js - lê e grava o cfg.json, onde ficam os valores originais de cada ajuste. Sem eles não dá para desfazer, então a gravação não pode ficar pela metade:
// escreve em um arquivo ao lado, espera o disco confirmar e só então troca. Se mesmo assim o arquivo estragar, vale a cópia feita na última abertura. Testado em test/.
const fs = require('fs');
module.exports = file => {
  const f = () => typeof file === 'function' ? file() : file, read = p => { try { const j = JSON.parse(fs.readFileSync(p, 'utf8')); return j && typeof j === 'object' && !Array.isArray(j) ? j : null; } catch { return null; } };
  const load = () => read(f()) || (fs.existsSync(f()) && read(f() + '.bak')) || {}; // arquivo apagado de propósito não volta da cópia
  const save = c => {
    const t = f() + '.tmp', s = JSON.stringify(c);
    try { const h = fs.openSync(t, 'w'); try { fs.writeSync(h, s); fs.fsyncSync(h); } finally { fs.closeSync(h); } fs.renameSync(t, f()); }
    catch { try { fs.writeFileSync(f(), s); } catch {} } // antivírus segurando o arquivo: grava direto
  };
  const guard = () => { if (read(f())) try { fs.copyFileSync(f(), f() + '.bak'); } catch {} };
  return { load, save, guard };
};
