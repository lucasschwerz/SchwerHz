// pasta.js - mede e apaga pastas para a Limpeza.
// Usa o disco puro (original-fs): o fs do Electron abre todo arquivo .asar como se fosse uma pasta e não solta mais. Medir prendia o arquivo, e a limpeza desistia da pasta inteira.
const path = require('path'), disco = (() => { try { return require('original-fs'); } catch { return require('fs'); } })(); // fora do Electron, o fs comum já é o puro
const fsp = disco.promises, BATCH = 16;

// Apaga um por um: o que está em uso fica, e o resto sai. Atalho para outra pasta é só removido, sem entrar nele.
// Não use rmSync aqui: a cada arquivo que não sai ele para o programa por 0,11 s, e no motor do Electron não apaga arquivo somente leitura.
const lotes = async (l, f) => { for (let i = 0; i < l.length; i += BATCH) await Promise.all(l.slice(i, i + BATCH).map(f)); };
async function apaga(p) {
  try {
    if (!(await fsp.lstat(p)).isDirectory()) return await fsp.unlink(p);
    await lotes(await fsp.readdir(p), f => apaga(path.join(p, f))); await fsp.rmdir(p);
  } catch { /* em uso ou sem permissão */ }
}
async function wipe(dir, filter = () => true) {
  let l; try { l = await fsp.readdir(dir); } catch { return true; } // a pasta não existe
  await lotes(l, async f => { if (await filter(f)) await apaga(path.join(dir, f)); }); return true;
}
// verdadeiro se nada ali dentro mudou no último dia
async function stale(p) {
  try { const s = await fsp.lstat(p); if (Date.now() - s.mtimeMs <= 864e5) return false; if (!s.isDirectory()) return true; for (const f of await fsp.readdir(p)) if (!(await stale(path.join(p, f)))) return false; return true; } catch { return false; }
}

// Varredura assíncrona (em lotes): não bloqueia o processo principal, então a janela não congela enquanto a Limpeza calcula os tamanhos.
async function walk(p, st) {
  let s; try { s = await fsp.lstat(p); } catch { return; }
  if (!s.isDirectory()) { st.size += s.size; st.count++; return; }
  let l; try { l = await fsp.readdir(p); } catch { return; }
  for (let i = 0; i < l.length; i += BATCH) {
    if (st.n > 200000) return;
    const part = l.slice(i, i + BATCH); st.n += part.length;
    await Promise.all(part.map(f => walk(path.join(p, f), st)));
  }
}
async function dirStat(dirs, filter = () => true) {
  const st = { size: 0, count: 0, n: 0 };
  for (const d of dirs) {
    let l; try { l = await fsp.readdir(d); } catch { continue; }
    l = l.filter(filter);
    for (let i = 0; i < l.length; i += BATCH) { if (st.n > 200000) break; const part = l.slice(i, i + BATCH); st.n += part.length; await Promise.all(part.map(f => walk(path.join(d, f), st))); }
  }
  return { size: st.size, count: st.count };
}
module.exports = { wipe, stale, dirStat };
