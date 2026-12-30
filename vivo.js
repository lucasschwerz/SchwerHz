// vivo.js - um leitor em segundo plano por vez. O aviso de que o antigo fechou chega depois que o novo já abriu: sem conferir de quem é o aviso, o programa perdia o novo de vista e ele ficava rodando até desligar o PC.
function unico(cria) {
  let p = null;
  return {
    aberto: () => !!p,
    abre() { if (p) return p; const q = p = cria(), fim = () => { if (p === q) p = null; }; q.on('error', fim); q.on('exit', fim); return q; },
    fecha() { const q = p; p = null; if (q) try { q.kill(); } catch { /* já tinha fechado */ } }
  };
}
module.exports = { unico };
