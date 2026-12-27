// notas.js - 1.6.0: recordes e histórico do treino de mira. Só contas; quem lê e grava o arquivo é quem chama. Testado em test/.
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else g.NOTAS = f(); })(this, () => {
  const chave = r => `${r.id}.${r.nv}.${r.dur}`, GUARDA = 60, DIAS = 400;
  // { h: { chave: [{ p: pontos, t: quando, a: acerto, ms }] }, r: { chave: { p, t } }, d: { 'AAAA-MM-DD': segundos } }
  const dia = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function junta(n, r) {
    n = n && typeof n === 'object' ? n : {}; const h = { ...n.h }, q = { ...n.r }, d = { ...n.d }, k = chave(r), it = { p: r.pts, t: r.t }; if (r.pc != null) it.a = r.pc; if (r.ms != null) it.ms = r.ms;
    h[k] = [...(Array.isArray(h[k]) ? h[k] : []), it].slice(-GUARDA); if (r.pts > 0 && (!q[k] || r.pts > q[k].p)) q[k] = { p: r.pts, t: r.t, ...(r.ms != null ? { ms: r.ms } : {}) };
    const x = dia(r.t); d[x] = Math.round((d[x] || 0) + (r.seg || r.dur || 0)); const l = Object.keys(d).sort(); while (l.length > DIAS) delete d[l.shift()]; return { h, r: q, d };
  }
  // dias seguidos treinando, contando hoje ou, se ainda não treinou, até ontem
  function seguidos(n, agora = Date.now()) { const d = n && n.d || {}, D = new Date(agora); let c = 0; const v = i => dia(new Date(D.getFullYear(), D.getMonth(), D.getDate() - i, 12).getTime()); let i = d[v(0)] ? 0 : 1; while (d[v(i)]) { c++; i++; } return c; }
  const hoje = (n, agora = Date.now()) => n && n.d && n.d[dia(agora)] || 0;
  // compara com a média das últimas dez, sem contar a de agora
  const media = l => { const a = l.slice(-11, -1); return a.length ? a.reduce((s, x) => s + x.p, 0) / a.length : 0; };
  return { chave, junta, seguidos, hoje, media, dia };
});
