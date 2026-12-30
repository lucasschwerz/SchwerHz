// ocupada.js - 1.6.6: o ping com a internet em uso. O programa não baixa nem envia nada: ele mede o ping livre, espera a pessoa usar a internet
// (um download, um envio) e compara. Quanto a rede está usando sai dos contadores do Windows. Só contas, sem depender do Electron (testado em test/).
const BAIXA = 5, ENVIA = 2, OLHA = 6, PULA = 5, QUER = 24; // Mb/s para contar como uso; voltas para a velocidade; voltas ignoradas no começo; voltas que bastam
const med = l => { const s = l.filter(v => typeof v === 'number' && v >= 0).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; };
// v: voltas do teste, { t, rx, tx (bytes desde que o Windows ligou), cf, gg, gw (ms, -1 = não voltou) }. Devolve a velocidade em cada volta
function ritmo(v) {
  return v.map((x, i) => { const a = v[Math.max(0, i - OLHA)], s = (x.t - a.t) / 1000; if (s <= 0 || x.rx < a.rx || x.tx < a.tx) return { d: 0, u: 0 }; return { d: (x.rx - a.rx) * 8 / 1e6 / s, u: (x.tx - a.tx) * 8 / 1e6 / s }; });
}
// em que sentido a internet está ocupada. Baixar também envia um pouco (as confirmações), então vale o que pesa mais
const sentido = r => r.u >= ENVIA && r.u >= r.d * .5 ? 'up' : r.d >= BAIXA ? 'down' : '';
function resume(l, alvo, mb) { const p = l.map(x => x[alvo]), ok = p.filter(x => x >= 0); return ok.length < 5 ? null : { med: med(p), loss: Math.round((p.length - ok.length) / p.length * 100), gw: med(l.map(x => x.gw)), mb: Math.round(med(mb) || 0) }; }
function junta(v, n) { // n: quantas voltas do começo foram com a internet livre
  const r = ritmo(v), alvo = v.slice(0, n).filter(x => x.cf >= 0).length >= 5 ? 'cf' : 'gg', o = { down: [], up: [] }, m = { down: [], up: [] }, visto = { down: 0, up: 0 };
  for (let i = n; i < v.length; i++) { const k = sentido(r[i]); if (!k || visto[k]++ < PULA) continue; o[k].push(v[i]); m[k].push(k === 'up' ? r[i].u : r[i].d); }
  const ja = r.slice(OLHA, n).filter(x => sentido(x)).length > (n - OLHA) / 3; // já estava em uso: não há ping livre para comparar
  return { ja, livre: resume(v.slice(0, n), alvo, []), down: resume(o.down, alvo, m.down), up: resume(o.up, alvo, m.up), nd: Math.min(1, o.down.length / QUER), nu: Math.min(1, o.up.length / QUER), agora: r[r.length - 1] || { d: 0, u: 0 } };
}
// ruim = o ping subiu 30 ms ou mais, ou a perda subiu 5% ou mais com o uso
function julga({ livre, down, up, wifi }) {
  if (!livre || (!down && !up)) return { code: 'fail', sobe: 0, ar: false };
  const s = x => x ? Math.max(0, x.med - livre.med) : 0, ruim = x => !!x && (s(x) >= 30 || x.loss - livre.loss >= 5), d = ruim(down), u = ruim(up), pior = !down || (up && s(up) >= s(down)) ? up : down;
  return { code: d && u ? 'both' : d ? 'down' : u ? 'up' : 'ok', sobe: Math.max(s(down), s(up)),
    ar: !!(wifi && (d || u) && s(pior) >= 30 && pior.gw !== null && livre.gw !== null && pior.gw - livre.gw >= s(pior) * .6) }; // a demora já aparece até o roteador: é o Wi-Fi
}
module.exports = { BAIXA, ENVIA, QUER, med, ritmo, sentido, junta, julga };
