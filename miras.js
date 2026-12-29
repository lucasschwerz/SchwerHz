// miras.js - miras de jogadores profissionais e o desenho delas, pixel a pixel, a partir do próprio código. Testado em test/.
// CS2: códigos de procrosshairs.com, lidos em 23/12/2026. VALORANT: miras marcadas como de time em vcrdb.net, lidas em 23/12/2026.
//
// A leitura do código do CS2 e a geometria do desenho são adaptadas de github.com/setposgg/cs2-crosshair:
//   MIT License. Copyright (c) 2026 setpos.gg
//   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the
//   "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish,
//   distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to
//   the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions
//   of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
//   WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS
//   BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
//   CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
const PRO = { cs2: [], val: [] }; // vem de miras.txt: o que veio com o programa ou o mais novo do GitHub

const Mira = (() => {
  // ---------- CS2 ----------
  const AB = 'ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789', rnd = v => Math.sign(v) * Math.floor(Math.abs(v) + .5), lim = (v, a, b) => Math.min(b, Math.max(a, v));
  function decCs(code) { // "CS" + 44 letras = número de 32 bytes em base 57, com o dígito menor na frente
    if (!/^CS[A-Za-z2-9]{44}$/.test(code)) return null; let v = 0n; for (let i = 45; i > 1; i--) { const d = AB.indexOf(code[i]); if (d < 0) return null; v = v * 57n + BigInt(d); }
    if (v >> 256n) return null; const b = new Array(32); for (let i = 31; i >= 0; i--) { b[i] = Number(v & 255n); v >>= 8n; }
    const h = b[2] | b[3] << 8; if (b[1] !== 1 || !h || b.slice(1).reduce((s, x) => s + x & 255, 0) !== b[0]) return null;
    const p = (b[18] | b[19] << 8 | b[20] << 16 | b[21] << 24) >>> 0;
    return { h: Math.max(240, h), style: Math.min(9, b[4] & 31), dot: !!(b[4] & 64), t: !!(b[4] & 128), out: Math.min(2, b[13] >> 6), gap: lim((b[14] | b[15] << 8) << 16 >> 16, -3840, 3840), th: Math.min(32, b[13] & 63), len: b[16], col: b.slice(5, 9), oc: b.slice(9, 13), split: Math.min(100, p >>> 21 & 127) / 100 };
  }
  function fit(c, H) { // o jogo mantém a mira do mesmo tamanho em relação à altura da tela
    const k = Math.fround(H / c.h), s = v => v > 0 ? Math.max(1, rnd(v * k)) : v, g = rnd(k * c.gap); return { ...c, h: H, gap: c.gap > 0 ? Math.max(1, g) : c.gap < 0 ? Math.min(-1, g) : 0, th: s(c.th), len: s(c.len) };
  }
  // camadas: { col, a, l: [formas] }. Forma: ['r', x, y, larg, alt] ou ['a', x, y, raio, larg, graus]. O centro da tela é 0,0.
  function drawCs(src, H = 1080) {
    const c = fit(src, H), th = c.th, S = []; const half = n => { const b = Math.trunc((n + 1) / 2); return [b, n - b, b === n - b]; }, rect = (a, b, x, y) => { if (x > a && y > b) S.push(['r', a, b, x - a, y - b]); };
    const dot = () => { if (th > 0) { const [b, a] = half(th); rect(-b, -b, a, a); } };
    const cross = gap => { if (c.len <= 0 || th <= 0) return; const o = Math.max(0, gap), [b, a, ev] = half(th), s = ev ? 0 : -1, L = c.len; rect(-o - L, -b, -o, a); rect(o + s, -b, o + s + L, a); if (!c.t) rect(-b, -o - L, a, -o); rect(-b, o + s, a, o + s + L); };
    const ring = r => { if (r < 0 || th <= 0) return; const f = half(th)[2] ? 0 : .5; S.push(['a', -f, -f, r + th, Math.max(1, th - 1), 360]); };
    if (c.dot) dot(); const rest = c.dot ? th : 0;
    if (c.style === 0) cross(rest); else if (c.style === 1) ring(rest); else if (c.style === 3) ring(Math.max(1, c.gap)); else if (c.style === 6) { if (!c.dot) dot(); } else if (c.style === 8) {
      const o = Math.max(0, c.gap), s = c.dot && !half(th)[2] ? -1 : 0, x0 = -o - th + s, x1 = o; rect(x0, x0, x1, x0 + th); rect(x0, x1, x1, x1 + th); rect(x0, x0, x0 + th, x1 + th); rect(x1, x0, x1 + th, x1 + th);
    } else if (c.style === 9) { const f = half(th)[2] ? 0 : .5; S.push(['a', -f, -f, Math.max(1, c.gap) + th, th, lim(c.split, 0, 1) * 90]); } else cross(c.gap);
    const ex = c.out === 1 ? 2 : c.out === 2 ? 1 : 0, O = S.map(s => s[0] === 'r' ? ['r', s[1] - 1, s[2] - 1, s[3] + ex, s[4] + ex] : ['a', s[1] - (c.out === 2 ? .5 : 0), s[2] - (c.out === 2 ? .5 : 0), s[3] + ex / 2, s[4] + ex, s[5]]);
    return [...(ex && c.oc[3] ? [{ col: c.oc.slice(0, 3), a: c.oc[3] / 255, l: O }] : []), { col: c.col.slice(0, 3), a: c.col[3] / 255, l: S }];
  }
  // ---------- VALORANT ----------
  const VC = ['ffffff', '00ff00', '7fff00', 'dfff00', 'ffff00', '00ffff', 'ff00ff', 'ff0000'], hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  const DEF = { c: 0, u: 'FFFFFFFF', h: 1, t: 1, o: .5, d: 0, z: 2, a: 1, m: 0, '0b': 1, '0t': 2, '0l': 6, '0v': 6, '0g': 0, '0o': 3, '0a': .8, '0f': 1, '1b': 1, '1t': 2, '1l': 2, '1v': 2, '1g': 0, '1o': 10, '1a': .35, '1f': 1 };
  function decVal(code) { // "0;chave;valor;P;chave;valor...": P = mira principal, A = mirando, S = sniper. O que falta vale o padrão do jogo
    if (!/^0(;[A-Za-z0-9.]+)*$/.test(code)) return null; const p = code.split(';').slice(1), r = { ...DEF }; let s = '0';
    for (let i = 0; i < p.length; i++) { if (/^[PAS]$/.test(p[i])) { s = p[i]; continue; } if (i + 1 >= p.length) return null; const k = p[i], v = p[++i]; if (s === 'P' && k in DEF) { r[k] = k === 'u' ? v : +v; if (k !== 'u' && !Number.isFinite(r[k])) return null; } }
    return { ...r, col: +r.c === 8 ? hex(/^[0-9a-f]{6}/i.test(r.u) ? r.u : 'ffffff') : hex(VC[r.c] || VC[0]) };
  }
  function drawVal(c) { // na ordem do jogo: linhas de dentro, ponto e linhas de fora, cada parte com o próprio contorno
    const R = [], put = (x, y, w, h, a) => { if (w <= 0 || h <= 0) return; R.push({ col: c.col, a, l: [['r', x, y, w, h]] }); const t = c.t; if (c.h && t && c.o) R.push({ col: [0, 0, 0], a: c.o, l: [['r', x - t, y - t, w + 2 * t, t], ['r', x - t, y + h, w + 2 * t, t], ['r', x - t, y, t, h], ['r', x + w, y, t, h]] }); };
    const arms = i => { if (!c[i + 'b']) return; const t = c[i + 't'], L = c[i + 'l'], V = c[i + 'g'] ? c[i + 'v'] : L, a = c[i + 'a'], o = c[i + 'o'] + (c[i + 'f'] && !c.m ? 4 : 0), b = -Math.ceil(t / 2), e = t % 2; put(o, b, L, t, a); put(-o - L - e, b, L, t, a); put(b, o, t, V, a); put(b, -o - V - e, t, V, a); };
    arms('0'); if (c.d) { const b = -Math.ceil(c.z / 2); put(b, b, c.z, c.z, c.a); } arms('1'); return R.filter(l => l.a > 0);
  }
  // ---------- a mira que a pessoa monta (treino de mira) ----------
  // medidas em pixels de uma tela 1080p. l: linhas ('cruz', 't' ou ''), c: comprimento, e: espessura, g: distância do centro, p/pt: ponto, a/ar/ae: círculo, b: contorno, o: opacidade
  const MIA = { l: 'cruz', c: 7, e: 2, g: 4, p: false, pt: 2, a: false, ar: 14, ae: 2, b: 1, o: 100, cor: '#3dff8f' }, MLIM = { c: [1, 40], e: [1, 12], g: [0, 30], pt: [1, 16], ar: [4, 40], ae: [1, 10], b: [0, 3], o: [20, 100] };
  function limpa(q) { // só passa o que existe e dentro do limite, venha de onde vier
    const o = q && typeof q === 'object' ? q : {}, r = { ...MIA }; if (['cruz', 't', ''].includes(o.l)) r.l = o.l; for (const k of ['p', 'a']) if (typeof o[k] === 'boolean') r[k] = o[k]; if (typeof o.cor === 'string' && /^#[0-9a-f]{6}$/i.test(o.cor)) r.cor = o.cor.toLowerCase();
    for (const k in MLIM) if (typeof o[k] === 'number' && Number.isFinite(o[k])) r[k] = lim(Math.round(o[k]), ...MLIM[k]); return r;
  }
  function drawMia(q, H = 1080) { // o meio da mira é um pixel (espessura ímpar) ou o encontro de quatro (par): linhas, ponto e círculo usam o mesmo, para nada sair torto
    const c = limpa(q), k = H / 1080, s = v => v > 0 ? Math.max(1, rnd(v * k)) : 0, th = s(c.e), L = s(c.c), g = s(c.g), pi = c.l ? th % 2 : c.p ? s(c.pt) % 2 : 0, S = []; let pt = s(c.pt); if ((pt - pi) % 2) pt++;
    if (c.l) { const b = Math.ceil(th / 2); S.push(['r', -pi - g - L, -b, L, th], ['r', g, -b, L, th]); if (c.l !== 't') S.push(['r', -b, -pi - g - L, th, L]); S.push(['r', -b, g, th, L]); if (!g && pi) S.push(['r', -1, -1, 1, 1]); }
    if (c.p) { const b = Math.ceil(pt / 2); S.push(['r', -b, -b, pt, pt]); } if (c.a) { const R = s(c.ar), w = Math.min(s(c.ae), R); S.push(['a', -pi / 2, -pi / 2, R, w, 360]); }
    const b = s(c.b), col = hex(c.cor.slice(1)), ls = S.length ? [{ col, a: 1, l: S }] : []; if (b && S.length) ls.unshift({ col: col[0] * .3 + col[1] * .59 + col[2] * .11 < 50 ? [255, 255, 255] : [0, 0, 0], a: 1, l: S.map(f => f[0] === 'r' ? ['r', f[1] - b, f[2] - b, f[3] + 2 * b, f[4] + 2 * b] : ['a', f[1], f[2], f[3] + b, f[4] + 2 * b, 360]) });
    ls.al = c.o / 100; return ls; // al: transparência da mira inteira, depois de pronta. Assim onde duas partes se cruzam não fica mais forte
  }
  function drawFixa(so, H = 1080) { const e = Math.max(1, Math.round(H / 1080)), a = 5 * e, g = 3 * e, L = [['r', -e, -e, 2 * e, 2 * e]]; if (!so) L.push(['r', -g - a, -e, a, 2 * e], ['r', g, -e, a, 2 * e], ['r', -e, -g - a, 2 * e, a], ['r', -e, g, 2 * e, a]); return [{ col: [0, 0, 0], a: .75, l: L.map(q => ['r', q[1] - e, q[2] - e, q[3] + 2 * e, q[4] + 2 * e]) }, { col: [255, 255, 255], a: 1, l: L }]; }
  // ---------- desenho ----------
  const dec = (g, code) => g === 'val' ? decVal(code) : decCs(code), layers = (g, code, H) => { if (g === 'minha') return drawMia(code, H); if (g === 'cruz' || g === 'ponto') return drawFixa(g === 'ponto', H); const c = dec(g, code); return c ? (g === 'val' ? drawVal(c) : drawCs(c, H)) : null; };
  const reach = ls => Math.max(1, ...ls.flatMap(l => l.l.map(s => s[0] === 'r' ? Math.max(-s[1], -s[2], s[1] + s[3], s[2] + s[4]) : s[3] + 1))); // do centro até a ponta mais longe
  // o código que a pessoa cola: descobre de que jogo é. err: '' (vazio), 'antigo' (formato CSGO-...) ou 'ruim'
  function deCod(t) {
    const c = String(t == null ? '' : t).replace(/\s+/g, ''); if (!c) return { err: '' }; if (/^CSGO-/i.test(c)) return { err: 'antigo' }; if (c.length > 400) return { err: 'ruim' };
    const g = c[0] === '0' ? 'val' : 'cs2', l = layers(g, c); return l && l.some(x => x.l.length && x.a > 0) && reach(l) <= 200 ? { g, c } : { err: 'ruim' };
  }
  const arc = ([, x, y, R, w, deg]) => { const r = R - w / 2; if (r <= 0 || deg <= 0) return ''; if (deg >= 360) return `<circle cx="${x}" cy="${y}" r="${r}" stroke-width="${w}"/>`; return [45, 135, 225, 315].map(m => { const p = d => { const t = (d - 90) * Math.PI / 180; return `${(x + r * Math.cos(t)).toFixed(3)} ${(y + r * Math.sin(t)).toFixed(3)}`; }; return `<path d="M${p(m - deg / 2)}A${r} ${r} 0 0 1 ${p(m + deg / 2)}" stroke-width="${w}"/>`; }).join(''); };
  // meio: em mira de espessura ímpar o centro é um pixel, e não o encontro de quatro. Sem contar isso ela aparece meio pixel para o lado
  const meio = ls => { const r = ls.flatMap(l => l.l).filter(s => s[0] === 'r'), a = ls.flatMap(l => l.l).find(s => s[0] === 'a'); if (!r.length) return a ? a[1] : 0; const c = (Math.min(...r.map(s => s[1])) + Math.max(...r.map(s => s[1] + s[3]))) / 2; return Math.max(-.5, Math.min(.5, c)); };
  // a mira pronta em um canvas, pixel a pixel, com o centro em R,R
  function tela(ls) {
    const R = Math.min(400, Math.ceil(reach(ls)) + 3), novo = () => { const c = document.createElement('canvas'); c.width = c.height = R * 2; const x = c.getContext('2d', { willReadFrequently: true }); return { c, x }; }, k = novo();
    for (const l of ls) { const { c, x } = novo(); x.translate(R, R); x.fillStyle = x.strokeStyle = `rgb(${l.col.join(',')})`; for (const s of l.l) { if (s[0] === 'r') { x.fillRect(s[1], s[2], s[3], s[4]); continue; } const r = s[3] - s[4] / 2, q = g => (g - 90) * Math.PI / 180; if (r <= 0) continue; x.lineWidth = s[4]; if (s[5] >= 360) { x.beginPath(); x.arc(s[1], s[2], r, 0, 7); x.stroke(); } else for (const g of [45, 135, 225, 315]) { x.beginPath(); x.arc(s[1], s[2], r, q(g - s[5] / 2), q(g + s[5] / 2)); x.stroke(); } } k.x.globalAlpha = l.a; k.x.drawImage(c, 0, 0); }
    return { c: k.c, R, al: ls.al == null ? 1 : ls.al, m: meio(ls) };
  }
  // win = pixels do jogo que cabem no quadro (par); z = quantos pixels da tela para cada pixel do jogo
  function svg(g, code, win, z, H) {
    const ls = layers(g, code, H); if (!ls) return ''; const mm = meio(ls); const col = l => `rgb(${l.col.join(' ')})`;
    return `<svg class="mxs" width="${win * z}" height="${win * z}" viewBox="${-win / 2 + mm} ${-win / 2 + mm} ${win} ${win}" aria-hidden="true"${ls.al < 1 ? ` style="opacity:${ls.al}"` : ''}>${ls.map(l => `<g fill="${col(l)}" stroke="none" opacity="${+l.a.toFixed(3)}" shape-rendering="crispEdges">${l.l.filter(s => s[0] === 'r').map(s => `<rect x="${s[1]}" y="${s[2]}" width="${s[3]}" height="${s[4]}"/>`).join('')}</g>${l.l.some(s => s[0] === 'a') ? `<g fill="none" stroke="${col(l)}" opacity="${+l.a.toFixed(3)}">${l.l.filter(s => s[0] === 'a').map(arc).join('')}</g>` : ''}`).join('')}</svg>`;
  }
  return { dec, deCod, fit, meio, layers, reach, svg, tela, limpa, MIA, MLIM };
})();
// lê o miras.txt. Linha com defeito é pulada (e listada em bad), para um erro de digitação não derrubar a lista toda.
function parseMiras(text) {
  const r = { cs2: [], val: [], date: '', bad: [] }, seen = { cs2: new Set(), val: new Set() }; let g = null;
  String(text || '').replace(/^\uFEFF/, '').slice(0, 300000).split(/\r?\n/).forEach((raw, i) => {
    const l = raw.trim(), no = w => r.bad.push({ line: i + 1, why: w, text: l.slice(0, 80) }); if (!l || l[0] === '#') return; let m;
    if (m = l.match(/^\[(.+)\]$/)) { g = { CS2: 'cs2', VALORANT: 'val' }[m[1].trim().toUpperCase()] || null; if (!g) no('seção desconhecida'); return; }
    if (m = l.match(/^atualizad[ao]\s*:\s*(.*)$/i)) { const d = m[1].match(/^(\d{2})\/(\d{2})\/(\d{4})$/), ok = d && new Date(+d[3], d[2] - 1, +d[1]).getDate() === +d[1] && +d[2] <= 12; if (ok) r.date = m[1]; else no('data fora do formato dia/mês/ano'); return; }
    if (!g) return no('linha fora de [CS2] ou [VALORANT]');
    const k = l.indexOf('|'); if (k < 1) return no('falta o | entre o nome e o código');
    const n = l.slice(0, k).trim(), c = l.slice(k + 1).replace(/\s+/g, ''); if (!n || n.length > 24 || /[<>"&]/.test(n)) return no('nome vazio, longo demais ou com símbolo que não pode');
    if (seen[g].has(n.toLowerCase())) return no('nome repetido'); const ls = Mira.layers(g, c); if (!ls || !ls.some(x => x.l.length) || Mira.reach(ls) > 60) return no('código de mira inválido');
    seen[g].add(n.toLowerCase()); r[g].push({ n, c });
  });
  return r;
}
const mirasOk = r => !!r && r.cs2.length >= 20 && r.val.length >= 20, mirasDay = r => r && r.date ? r.date.split('/').reverse().join('') : ''; // lista quase vazia é erro de edição, não atualização
const setPro = r => { if (!mirasOk(r)) return false; PRO.cs2 = r.cs2; PRO.val = r.val; PRO.date = r.date; return true; };
if (typeof module !== 'undefined') { setPro(parseMiras(require('fs').readFileSync(require('path').join(__dirname, 'miras.txt'), 'utf8'))); module.exports = { PRO, Mira, parseMiras, mirasOk, mirasDay, setPro }; }
