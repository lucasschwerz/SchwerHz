// sons.js - 1.6.0: sons do treino de mira, calculados em vez de gravados (menos o do osu!, que é o original): não ocupam espaço e tocam na hora. Cada som de acerto tem uma versão mais brilhante para a cabeça.
// Os volumes foram igualados pela conta do teste, para trocar de som sem susto. Testado em test/.
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./osu')); else g.SONS = f(g.OSU); })(this, OSU => {
  const P = 2 * Math.PI, sin = Math.sin, exp = Math.exp, S = (f, t) => sin(P * f * t), Q = (f, t) => (S(f, t) + S(3 * f, t) / 3 + S(5 * f, t) / 5) * .8; // Q: quadrada macia, sem chiado
  const ruido = () => { let s = 7; return () => { s = s * 16807 % 2147483647; return s / 1073741824 - 1; }; }; // sempre o mesmo chiado, para o som não mudar entre uma vez e outra
  const varre = (a, b, k, t) => P * (b * t + (a - b) * (1 - exp(-k * t)) / k); // fase de um tom que desliza de a até b
  // o som gravado: aberto só na primeira vez que alguém escolhe, e lido entre um ponto e outro por uma curva suave, para poder mudar de tom sem chiar
  let am = null; const abre = () => { const b = atob(OSU), n = b.length >> 1; am = new Float32Array(n + 4); for (let i = 0; i < n; i++) am[i + 1] = ((b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8) << 16 >> 16) / 32768; };
  const amostra = t => { if (!am) abre(); const x = t * 44100, i = Math.floor(x), k = x - i; if (i + 3 >= am.length) return 0; const a = am[i], b = am[i + 1], c = am[i + 2], d = am[i + 3]; return b + .5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))); };
  // id, nome, duração, f(t, cabeça, chiado), volume
  const LISTA = [
    ['toque', 'Toque', .2, (t, c) => c ? (S(1568, t) * .42 + S(2349, t) * .3 + S(3136, t) * .14) * exp(-t * 24) : (S(880, t) * .5 + S(1320, t) * .32) * exp(-t * 38), .582, .527],
    ['osu', 'osu!', .16, (t, c) => amostra(c ? t * 1.26 : t), .614, .743],
    ['sino', 'Sino', .55, (t, c) => { const f = c ? 1480 : 988; return (S(f, t) * exp(-t * 7) + S(f * 2.01, t) * .5 * exp(-t * 11) + S(f * 2.98, t) * .28 * exp(-t * 17) + S(f * 5.4, t) * .12 * exp(-t * 34)) * .5; }, .384, .39],
    ['estalo', 'Estalo', .08, (t, c, n) => n() * exp(-t * 260) * .5 + (S(c ? 2900 : 1850, t) + S(c ? 4350 : 2790, t) * .5) * exp(-t * 85) * .6, .658, .698],
    ['bolha', 'Bolha', .13, (t, c) => sin(varre(c ? 520 : 300, c ? 1900 : 1150, 26, t)) * exp(-t * 26) * .8, .526, .442],
    ['metal', 'Metal', .4, (t, c) => { const f = c ? 1.35 : 1; return (S(1187 * f, t) + S(1974 * f, t) * .8 + S(3021 * f, t) * .6 + S(4313 * f, t) * .4) * .28 * exp(-t * (13 + 22 * exp(-t * 60))); }, .62, .668],
    ['arcade', 'Arcade', .16, (t, c) => (t < .045 ? Q(c ? 988 : 660, t) : Q(c ? 1319 : 988, t)) * .42 * exp(-Math.max(0, t - .045) * 22), .594, .568],
    ['batida', 'Batida', .18, (t, c, n) => sin(varre(c ? 420 : 300, c ? 95 : 62, 38, t)) * exp(-t * 20) + n() * exp(-t * 500) * .35 + (c ? S(2200, t) * exp(-t * 60) * .35 : 0), .826, .566],
    ['vidro', 'Vidro', .45, (t, c) => { const f = c ? 2637 : 2093; return (S(f, t) * exp(-t * 11) + S(f * 1.506, t) * .55 * exp(-t * 16) + S(f * 2.63, t) * .2 * exp(-t * 30)) * .45; }, .415, .457],
  ].map(([id, n, d, f, v, vc]) => ({ id, n, d, f, v, vc })), POR = Object.fromEntries(LISTA.map(s => [s.id, s]));
  const OUTROS = { corpo: [.07, t => S(300, t) * .5 * exp(-t * 60)], erro: [.06, (t, n) => (S(150, t) * .4 + n() * .09) * exp(-t * 70)], fuga: [.16, t => S(330 - t * 900, t) * .3 * exp(-t * 20)], cedo: [.22, t => (S(196, t) + S(185, t)) * .28 * exp(-t * 12)], tic: [.02, t => S(1900, t) * .16 * exp(-t * 220)], conta: [.09, t => S(660, t) * .4 * exp(-t * 34)], vai: [.22, t => (S(990, t) * .4 + S(1485, t) * .22) * exp(-t * 16)], fim: [.7, t => (S(659, t) * .3 + (t > .09 ? S(988, t - .09) * .3 : 0) + (t > .18 ? S(1319, t - .18) * .3 : 0)) * exp(-t * 5)] };
  // onda pronta: entra em 1 ms e sai em 4 ms, para não estalar nas pontas
  function onda(R, d, f, v) { const n = Math.ceil(R * d), x = new Float32Array(n), a = R * .001, b = R * .004, c = ruido(); for (let i = 0; i < n; i++) x[i] = Math.max(-1, Math.min(1, f(i / R, c) * v)) * Math.min(1, i / a, (n - 1 - i) / b); return x; }
  const acerto = (id, cab, R) => { const s = POR[id] || LISTA[0]; return onda(R, s.d, (t, n) => s.f(t, cab, n), cab ? s.vc : s.v); }, outro = (k, R) => onda(R, OUTROS[k][0], OUTROS[k][1], .62);
  // todos os sons de uma vez, já na memória do Windows: na hora do acerto só toca
  function prepara(C, id) { const R = C.sampleRate, o = {}, poe = (k, x) => { const b = C.createBuffer(1, x.length, R); b.copyToChannel(x, 0); o[k] = b; }; poe('mata', acerto(id, false, R)); poe('cab', acerto(id, true, R)); for (const k in OUTROS) poe(k, outro(k, R)); return o; }
  return { LISTA, POR, OUTROS, acerto, outro, prepara };
});
