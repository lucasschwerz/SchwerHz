// cenas.js - 1.6.0: os treinos de mira. Só contas: posição dos alvos, tiro, pontos e estatística. Quem desenha é o motor.js; quem lê o mouse é o treino.js.
// Medidas em metros, com os olhos em 0,0,0, a 1,7 m do chão, olhando para -z. Nada é criado durante o treino, para não haver pausa de limpeza de memória. Testado em test/.
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else g.CENAS = f(); })(this, () => {
  const RAD = Math.PI / 180, CHAO = -1.7, MAX = 12, NIVEL = ['Fácil', 'Médio', 'Difícil'];
  const sorte = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;

  // tipo: clique (um tiro por clique), segura (rastrear com o botão apertado) ou reacao. hab: o que treina. jogos: para quais jogos foi pensado
  const LISTA = [
    // cabeça e ângulo
    { id: 'cabeca', n: 'Altura da cabeça', d: 'Bonecos em várias distâncias. Só vale na cabeça: mantenha a mira na altura certa.', tipo: 'clique', hab: 'tatico', jogos: ['cs2', 'val', 'r6'], r: [.18, .142, .112], par: 1.05, flk: 1 },
    { id: 'micro', n: 'Microajuste', d: 'Alvo pequeno sempre perto do último. Movimento curto, sem passar do ponto.', tipo: 'clique', hab: 'tatico', jogos: ['cs2', 'val', 'r6', 'fn'], r: [.2, .145, .1], par: .8, flk: 1 },
    { id: 'strafe', n: 'Strafe e para', d: 'O boneco anda de um lado para o outro e para do nada. Espere a hora e acerte a cabeça.', tipo: 'clique', hab: 'tatico', jogos: ['cs2', 'val'], r: [.18, .145, .12], v: [2.1, 3.1, 4.1], par: 1.2 },
    { id: 'limpa', n: 'Limpar ângulos', d: 'Cinco paredes, uma depois da outra. Já deixe a mira onde a próxima cabeça vai estar.', tipo: 'clique', hab: 'tatico', jogos: ['cs2', 'val', 'r6'], r: [.18, .145, .12], vida: [2.6, 1.9, 1.4], par: .7 },
    { id: 'angulo', n: 'Segurar o ângulo', d: 'Fique parado mirando na passagem. O inimigo cruza correndo, e às vezes para no meio.', tipo: 'clique', hab: 'tatico', jogos: ['cs2', 'val', 'r6'], r: [.19, .16, .135], v: [3.2, 4.3, 5.4], par: .5, foge: 1 },
    { id: 'longe', n: 'De longe', d: 'Cabeças no fundo da sala, bem pequenas. Sem pressa: capriche no primeiro tiro.', tipo: 'clique', hab: 'tatico', jogos: ['cs2', 'val', 'r6'], r: [.2, .165, .135], par: 1.3, flk: 1 },
    // flick
    { id: 'grade', n: 'Grade', d: 'Três alvos por vez em uma grade. Acerte e já procure o próximo.', tipo: 'clique', hab: 'flick', jogos: ['cs2', 'val', 'fn', 'cod'], r: [.46, .36, .26], par: .6 },
    { id: 'parede', n: 'Parede cheia', d: 'Seis alvos pequenos ao mesmo tempo. Escolha o caminho e não pare entre um e outro.', tipo: 'clique', hab: 'flick', jogos: ['cs2', 'val', 'fn'], r: [.31, .235, .175], par: .5 },
    { id: 'aberto', n: 'Flick aberto', d: 'Alvos longe um do outro, dos lados e no alto. Movimento de braço, com freio no fim.', tipo: 'clique', hab: 'flick', jogos: ['apex', 'fn', 'cod'], r: [.66, .52, .4], vida: [2.3, 1.8, 1.4], par: .95, flk: 1 },
    { id: 'encolhe', n: 'Contra o relógio', d: 'Os alvos nascem grandes e vão encolhendo. Quanto antes, mais pontos.', tipo: 'clique', hab: 'flick', jogos: ['ow2', 'fn', 'cod'], r: [.8, .7, .6], vida: [2.5, 1.95, 1.55], par: .7 },
    { id: 'pipoca', n: 'Pipoca', d: 'Os alvos são jogados para cima. Acerte antes de voltarem ao chão.', tipo: 'clique', hab: 'flick', jogos: ['ow2', 'fn', 'cod'], r: [.5, .39, .3], par: .8, foge: 1 },
    { id: 'quica', n: 'Quicando', d: 'A bola quica pela sala. Leia o próximo pulo e clique na hora certa.', tipo: 'clique', hab: 'flick', jogos: ['apex', 'ow2', 'fn'], r: [.5, .39, .3], v: [2.4, 3.6, 4.8], par: 1 },
    // reação
    { id: 'espreita', n: 'Espreitada', d: 'O inimigo sai de trás da parede, olha e volta. Acerte a cabeça antes de ele sumir.', tipo: 'clique', hab: 'reacao', jogos: ['cs2', 'val', 'r6'], r: [.18, .145, .12], vida: [1.25, .9, .65], par: .7 },
    { id: 'espia', n: 'Espia e volta', d: 'Ele põe só a cabeça para fora e volta, sempre no mesmo canto. Pegue o ritmo e acerte.', tipo: 'clique', hab: 'reacao', jogos: ['cs2', 'val', 'r6'], r: [.18, .15, .125], vida: [.55, .4, .3], par: .4 },
    { id: 'frestas', n: 'Frestas', d: 'Só a cabeça aparece por cima da cobertura, longe e por pouco tempo.', tipo: 'clique', hab: 'reacao', jogos: ['cs2', 'val', 'r6'], r: [.18, .15, .125], vida: [1.3, .95, .7], par: .8 },
    { id: 'relampago', n: 'Relâmpago', d: 'O alvo aparece e some num piscar. Não pense, vá direto nele.', tipo: 'clique', hab: 'reacao', jogos: ['cs2', 'val', 'cod'], r: [.44, .36, .29], vida: [1, .75, .58], par: .4 },
    { id: 'escolha', n: 'Inimigo ou não', d: 'Só atire em quem tem a cabeça colorida. Os cinza são do seu time.', tipo: 'clique', hab: 'reacao', jogos: ['cs2', 'val', 'r6'], r: [.19, .16, .135], vida: [1.8, 1.35, 1], par: .7 },
    { id: 'reacao', n: 'Reação', d: 'Mire no alvo e espere. Quando ele acender, clique. São dez vezes.', tipo: 'reacao', hab: 'reacao', jogos: ['cs2', 'val', 'r6'], r: [1, .8, .6], vezes: 10 },
    // troca de alvo
    { id: 'dupla', n: 'Dupla', d: 'Dois inimigos aparecem juntos. Acerte a cabeça de um e vire no outro.', tipo: 'clique', hab: 'troca', jogos: ['cs2', 'val', 'r6'], r: [.18, .145, .12], vida: [2.8, 2.1, 1.55], par: 1 },
    { id: 'trio', n: 'Três de uma vez', d: 'Três inimigos juntos. Derrube todos antes de o tempo deles acabar.', tipo: 'clique', hab: 'troca', jogos: ['cs2', 'val', 'cod'], r: [.18, .15, .125], vida: [4.2, 3.1, 2.3], par: 1.2 },
    { id: 'troca', n: 'Troca de alvo', d: 'Cinco alvos com vida. Segure até esvaziar um e pule para o próximo.', tipo: 'segura', hab: 'troca', jogos: ['cs2', 'apex', 'ow2', 'cod'], r: [.54, .43, .34], hp: [.32, .42, .5], v: [.6, 1.4, 2.3] },
    { id: 'foco', n: 'Alvo aceso', d: 'Três alvos passeando e só um aceso. Segure o botão nele e troque assim que outro acender.', tipo: 'segura', hab: 'troca', jogos: ['apex', 'ow2', 'cod'], r: [.62, .5, .4], v: [1, 1.7, 2.5] },
    { id: 'enxame', n: 'Enxame', d: 'Seis alvos voando para todo lado. Um clique em cada, sem perder a conta.', tipo: 'clique', hab: 'troca', jogos: ['apex', 'ow2', 'fn'], r: [.44, .35, .28], v: [1.3, 2.3, 3.4], par: .6 },
    { id: 'pulo', n: 'No ar', d: 'Bonecos cruzando aos pulos. Qualquer parte vale, e a cabeça vale mais.', tipo: 'clique', hab: 'troca', jogos: ['val', 'apex', 'ow2', 'fn', 'cod'], r: [.17, .15, .13], v: [3.2, 4.4, 5.6], par: 1.2, corpo: 1 },
    // rastreio
    { id: 'suave', n: 'Rastreio suave', d: 'Segure o botão e acompanhe a esfera sem trancos.', tipo: 'segura', hab: 'rastreio', jogos: ['apex', 'ow2', 'fn'], r: [.66, .5, .37], v: [.8, 1.05, 1.35] },
    { id: 'fino', n: 'Rastreio fino', d: 'Alvo pequeno, longe e devagar. Segure o botão e mexa o mínimo possível.', tipo: 'segura', hab: 'rastreio', jogos: ['cs2', 'val', 'apex'], r: [.27, .2, .15], v: [.45, .6, .78] },
    { id: 'agitado', n: 'Rastreio agitado', d: 'De perto, mudando de lado o tempo todo. Segure o botão e não perca o corpo.', tipo: 'segura', hab: 'rastreio', jogos: ['apex', 'ow2', 'cod'], r: [.15, .14, .13], v: [3, 4.3, 5.6] },
    { id: 'colado', n: 'Colado em você', d: 'O inimigo corre de um lado para o outro bem na sua frente. Use o braço e não solte.', tipo: 'segura', hab: 'rastreio', jogos: ['apex', 'ow2', 'cod'], r: [.15, .14, .13], v: [2.8, 4, 5.2] },
    { id: 'arranque', n: 'Arrancada', d: 'Ele anda normal e, do nada, dispara. Alcance e volte a grudar nele.', tipo: 'segura', hab: 'rastreio', jogos: ['apex', 'ow2', 'fn'], r: [.15, .14, .13], v: [8, 11, 14] },
    { id: 'voador', n: 'Alvo voador', d: 'Ele sobe no impulso e cai com a gravidade. Segure o botão e acompanhe a queda.', tipo: 'segura', hab: 'rastreio', jogos: ['apex', 'ow2'], r: [.64, .5, .4], v: [.7, .88, 1.08] },
  ], POR = Object.fromEntries(LISTA.map(c => [c.id, c]));
  // do jogo mais lento ao que mais pede para seguir o alvo
  const HAB = { tatico: 'Cabeça e ângulo', flick: 'Flick', reacao: 'Reação', troca: 'Troca de alvo', rastreio: 'Rastreio' };
  // aquecimento por ritmo de jogo: quatro treinos, do mais solto para o mais exigente
  const SEQ = [
    { id: 'tatico', n: 'Tático', d: 'No ritmo de CS2, VALORANT e Rainbow Six.', jogos: ['cs2', 'val', 'r6'], l: ['micro', 'cabeca', 'strafe', 'espreita'] },
    { id: 'misto', n: 'Equilibrado', d: 'Um pouco de tudo, para qualquer jogo de tiro.', jogos: ['fn', 'cod'], l: ['grade', 'micro', 'suave', 'troca'] },
    { id: 'rastreio', n: 'Rastreio', d: 'No ritmo de Overwatch 2 e Apex.', jogos: ['apex', 'ow2'], l: ['suave', 'agitado', 'voador', 'foco'] }];
  // campo de visão na horizontal, em tela 16:9. R6 usa a vertical (60) e CS2 e Apex contam em 4:3 (90)
  const FOV = { cs2: 106, val: 103, apex: 106, ow2: 103, fn: 80, r6: 92, cod: 100, pubg: 80 };

  const alvo = () => ({ on: 0, bot: 0, x: 0, y: 0, z: 0, r: 0, r0: 0, vx: 0, vy: 0, hp: 1, idade: 0, vida: 0, s: 0, a: 0, b: 0, c: 0, d: 0, luz: 0, bri: 1, tras: 0, fora: 0 }); // fora: não é para acertar (do seu time, ou apagado)
  const limpa = o => { o.on = 1; o.bot = 0; o.vx = o.vy = 0; o.hp = 1; o.idade = 0; o.vida = 0; o.s = 0; o.a = o.b = o.c = o.d = 0; o.luz = 0; o.bri = 1; o.tras = 0; o.fora = 0; return o; };
  const EV = 32, POSN = 4096, MAPA = 240;
  function novo(id, nv, semente, dur) {
    const C = POR[id], R = sorte(semente || 1), T = Array.from({ length: MAX }, alvo);
    const st = { C, id, nv, R, T, B: [], t: 0, dur: C.tipo === 'reacao' ? 0 : dur, fim: false, pts: 0, tiros: 0, acertos: 0, mortos: 0, fugiu: 0, corpo: 0, cedo: 0, seg: 0, noAlvo: 0, erro: 0, erroN: 0, seq: 0, melhor: 0, tem: 0, temN: 0, reac: [], agora: 0,
      ev: Array.from({ length: EV }, () => ({ k: '', x: 0, y: 0, z: 0 })), evN: 0, mx: new Float32Array(MAPA), my: new Float32Array(MAPA), mz: new Uint8Array(MAPA), mN: 0,
      ph: new Float32Array(POSN * 2), pN: 0, f: { on: 0, y0: 0, p0: 0, dy: 0, dp: 0, r: 0 }, passou: 0, faltou: 0, limpo: 0, time: 0, ly: 0, lp: 0, sem: 0, ult: -1, pt: 0 };
    CEN[id].ini(st); return st;
  }
  const evt = (st, k, o) => { const e = st.ev[st.evN % EV]; e.k = k; e.x = o ? o.x : 0; e.y = o ? (o.bot ? cabY(o) : o.y) : 0; e.z = o ? o.z : 0; st.evN++; };
  const cabY = o => o.y + 1.62, polar = (o, y, p, D) => { const c = Math.cos(p); o.x = Math.sin(y) * c * D; o.y = Math.sin(p) * D; o.z = -Math.cos(y) * c * D; };
  const ang = o => Math.atan2(o.x, -o.z), alt = o => { const y = o.bot ? cabY(o) : o.y; return Math.atan2(y, Math.hypot(o.x, o.z)); }, rAng = o => Math.asin(Math.min(.99, o.r / Math.hypot(o.x, o.bot ? cabY(o) : o.y, o.z)));

  // ---------- acertos ----------
  // distância do raio ao segmento a-b: serve para esfera (a = b) e para o corpo
  function raio(dx, dy, dz, ax, ay, az, by, r) {
    const hy = by - ay, bb = hy * hy, bd = hy * dy, ad = ax * dx + ay * dy + az * dz, ab = ay * hy, den = bb - bd * bd, s = bb < 1e-9 ? 0 : cl((ad * bd - ab) / Math.max(den, 1e-9), 0, 1), py = ay + s * hy, t = ax * dx + py * dy + az * dz;
    if (t <= 0) return 0; const q = ax * ax + py * py + az * az - t * t; return q <= r * r ? t : 0;
  }
  function caixa(b, dx, dy, dz) { // distância até a cobertura, ou infinito
    let a = 0, z = 1e9; for (let i = 0; i < 3; i++) { const d = i === 0 ? dx : i === 1 ? dy : dz, c = b[i], h = b[i + 3]; if (Math.abs(d) < 1e-9) { if (Math.abs(c) > h) return 1e9; continue; } let t0 = (c - h) / d, t1 = (c + h) / d; if (t0 > t1) { const q = t0; t0 = t1; t1 = q; } if (t0 > a) a = t0; if (t1 < z) z = t1; } return a < z && z > 0 ? a : 1e9;
  }
  const M = { o: null, cab: 0, t: 0 };
  // o que está sob a mira. cab = 1 na cabeça (ou na esfera), 0 no corpo
  function sob(st, y, p) {
    const c = Math.cos(p), dx = Math.sin(y) * c, dy = Math.sin(p), dz = -Math.cos(y) * c; M.o = null; M.t = 1e9; let par = 1e9; for (const b of st.B) par = Math.min(par, caixa(b, dx, dy, dz));
    for (const o of st.T) { if (!o.on) continue; if (!o.bot) { const t = raio(dx, dy, dz, o.x, o.y, o.z, o.y, o.r); if (t && t < M.t && t < par) { M.o = o; M.t = t; M.cab = 1; } continue; }
      const h = raio(dx, dy, dz, o.x, cabY(o), o.z, cabY(o), o.r); if (h && h < M.t && h < par) { M.o = o; M.t = h; M.cab = 1; continue; } const b = raio(dx, dy, dz, o.x, o.y + .3, o.z, o.y + 1.24, .25); if (b && b < M.t && b < par) { M.o = o; M.t = b; M.cab = 0; } }
    return M.o ? M : null;
  }
  // alvo mais perto da mira, para o mapa de tiros e para o erro médio
  function perto(st, y, p) { let m = null, d = 1e9; for (const o of st.T) { if (!o.on || o.fora || (o.tras && !visivel(st, o))) continue; const q = Math.hypot((ang(o) - y) * Math.cos(p), alt(o) - p); if (q < d) { d = q; m = o; } } return m; }
  const visivel = (st, o) => { const y = o.bot ? cabY(o) : o.y, D = Math.hypot(o.x, y, o.z); for (const b of st.B) if (caixa(b, o.x / D, y / D, o.z / D) < D) return false; return true; };

  function morreu(st, o, cab) {
    const C = st.C, dt = st.t - o.b, x = C.par || 1, rap = cl(1 - (dt - x * .5) / (x * 1.5), 0, 1); st.mortos++; st.seq++; if (st.seq > st.melhor) st.melhor = st.seq; st.pts += 100 + Math.round(100 * rap) + (C.corpo && cab ? 50 : 0); st.tem += dt; st.temN++;
    flick(st); evt(st, cab ? 'cab' : 'mata', o); o.on = 0; CEN[st.id].morre(st, o);
  }
  const escapou = (st, o) => { st.fugiu++; st.seq = 0; st.pts = Math.max(0, st.pts - 30); evt(st, 'fuga', o); st.f.on = 0; o.on = 0; CEN[st.id].morre(st, o); };
  function atira(st, y, p) {
    if (st.fim) return; const C = st.C; if (C.tipo === 'segura') return; const m = sob(st, y, p); st.tiros++;
    if (C.tipo === 'reacao') return CEN.reacao.tiro(st, m);
    if (m && m.o.fora) { st.time++; st.seq = 0; st.pts = Math.max(0, st.pts - 80); evt(st, 'cedo', null); m.o.on = 0; CEN[st.id].morre(st, m.o); return; }
    const q = perto(st, y, p); if (q && st.mN < MAPA) { const r = rAng(q); st.mx[st.mN] = cl((y - ang(q)) * Math.cos(p) / r, -4, 4); st.my[st.mN] = cl((p - alt(q)) / r, -4, 4); st.mz[st.mN++] = m && (m.cab || C.corpo) ? 1 : 0; }
    if (m && (m.cab || C.corpo)) { st.acertos++; return morreu(st, m.o, m.cab); } st.seq = 0; st.pts = Math.max(0, st.pts - 20); if (m) { st.corpo++; m.o.luz = .5; evt(st, 'corpo', m.o); } else evt(st, 'erro', null);
  }

  // ---------- como foi o movimento até o alvo ----------
  function mira1(st, o) { const f = st.f; if (!st.C.flk) return; f.on = 1; f.y0 = st.ly; f.p0 = st.lp; f.dy = ang(o) - st.ly; f.dp = alt(o) - st.lp; f.r = rAng(o); st.pN = 0; }
  function flick(st) {
    const f = st.f; if (!f.on) return; f.on = 0; const L = Math.hypot(f.dy, f.dp), n = st.pN; if (L < f.r * 1.8 || n < 8) return; const ux = f.dy / L, uy = f.dp / L; let max = 0, pico = 0, fim = -1, a = 0;
    let vale = 1e9, sv = 0; // o movimento principal acaba onde a mão freia; se depois ela acelera de novo, foi uma correção
    for (let i = 1; i < n; i++) { const s = (st.ph[i * 2] * ux + st.ph[i * 2 + 1] * uy) / L, v = Math.abs(s - a); a = s; if (s > max) max = s; if (v > pico && vale === 1e9) pico = v; if (pico > .03 && s > .3 && v < pico * .45 && v < vale) { vale = v; sv = s; } if (fim < 0 && vale < 1e9 && v > vale * 1.6 + pico * .08) fim = sv; }
    const m = f.r / L; if (max > 1 + m) st.passou++; else if (fim >= 0 && fim < 1 - m) st.faltou++; else st.limpo++;
  }

  // ---------- os treinos ----------
  const solta = (st, i) => { const o = limpa(st.T[i]); o.r = o.r0 = st.C.r[st.nv]; o.b = st.t; return o; };
  const rnd = (st, a, b) => a + (b - a) * st.R();
  const boneco = (st, i) => { const o = solta(st, i); o.bot = 1; o.y = CHAO; return o; };
  const anda = (o, alvoV, a, dt) => { const d = alvoV - o.vx, m = a * dt; o.vx += d > m ? m : d < -m ? -m : d; o.x += o.vx * dt; };
  // onde o corpo fica quando só a cabeça e o ombro passam da beirada da parede
  const beira = q => { const e = q.a + q.c * 1.15; return (e + q.c * (q.r + .24)) * 12.1 / (e * q.c > 0 ? 10.65 : 11.35); };
  const voa = (st, n, dt) => { for (let i = 0; i < n; i++) { const o = st.T[i]; if (!o.on) continue; o.x += o.vx * dt; o.y += o.vy * dt; if (o.x > 7 && o.vx > 0 || o.x < -7 && o.vx < 0) o.vx = -o.vx; if (o.y > 3.8 && o.vy > 0 || o.y < -1 && o.vy < 0) o.vy = -o.vy; } };
  const CEN = {
    grade: { ini(st) { for (let i = 0; i < 3; i++) this.poe(st, i); }, poe(st, i) { let c, ok = 0; while (!ok) { c = Math.floor(st.R() * 9); ok = c !== st.ult; for (let j = 0; j < 3; j++) if (j !== i && st.T[j].on && st.T[j].a === c) ok = 0; } const o = solta(st, i); o.a = c; o.x = (c % 3 - 1) * 1.55; o.y = ((c / 3 | 0) - 1) * 1.3 + .1; o.z = -9; }, morre(st, o) { st.ult = o.a; this.poe(st, st.T.indexOf(o)); }, passo() {} },
    micro: { ini(st) { this.poe(st, 0, 0); }, poe(st, y0, p0) { let y, p, n = 0; do { const a = st.R() * 6.2832, d = rnd(st, 2, 6.2) * RAD; y = y0 + Math.cos(a) * d; p = p0 + Math.sin(a) * d * .8; } while ((Math.abs(y) > 13 * RAD || Math.abs(p) > 7.5 * RAD) && ++n < 60); if (n >= 60) y = p = 0; const o = solta(st, 0); polar(o, y, p, 10); mira1(st, o); }, morre(st, o) { this.poe(st, ang(o), alt(o)); }, passo() {} },
    cabeca: { ini(st) { this.poe(st, 9); }, poe(st, y0) { const o = boneco(st, 0); let y, n = 0; do y = rnd(st, -30, 30) * RAD; while (Math.abs(y - y0) < 7 * RAD && ++n < 40); const D = rnd(st, 6, 14); o.x = Math.sin(y) * D; o.z = -Math.cos(y) * D; mira1(st, o); }, morre(st, o) { this.poe(st, ang(o)); }, passo() {} },
    espreita: { ini(st) { for (const x of [-5.6, 0, 5.6]) st.B.push([x, CHAO + 1.35, -11, 1.15, 1.35, .35]); st.sem = .6; }, morre(st) { st.sem = rnd(st, .3, .8); },
      passo(st, dt) { const o = st.T[0]; if (!o.on) { st.sem -= dt; if (st.sem <= 0) { let b; do b = Math.floor(st.R() * 6); while (b === st.ult); st.ult = b; const q = boneco(st, 0); q.tras = 1; q.a = st.B[b >> 1][0]; q.c = b & 1 ? 1 : -1; q.x = q.a + q.c * .5; q.z = -12.1; q.r0 = beira(q); q.s = 0; q.b = st.t + .14; } return; }
        const fora = o.r0, v = 5.6; if (o.s === 0) { o.x += o.c * v * dt; if ((fora - o.x) * o.c <= 0) { o.x = fora; o.s = 1; o.d = st.C.vida[st.nv]; } } else if (o.s === 1) { o.d -= dt; if (o.d <= 0) o.s = 2; } else { o.x -= o.c * v * dt; if ((o.x - o.a) * o.c <= .5) escapou(st, o); } } },
    strafe: { ini(st) { this.poe(st); }, poe(st) { const o = boneco(st, 0); o.x = rnd(st, -5, 5); o.z = -rnd(st, 7.5, 11); o.a = st.R() < .5 ? -1 : 1; o.d = rnd(st, .4, 1); }, morre(st) { this.poe(st); }, passo(st, dt) { const o = st.T[0], V = st.C.v[st.nv]; o.d -= dt; if (o.d <= 0) { if (o.a && st.R() < .4) { o.c = o.a; o.a = 0; o.d = rnd(st, .22, .5); } else { o.a = o.a ? -o.a : st.R() < .5 ? -1 : 1; o.d = rnd(st, .4, 1.15); } } if (o.x > 6 && o.a > 0) o.a = -1; if (o.x < -6 && o.a < 0) o.a = 1; anda(o, o.a * V, 34, dt); } },
    suave: { ini(st) { const o = solta(st, 0); o.a = st.R() * 6; o.c = st.R() * 6; this.passo(st, 0); }, morre() {}, passo(st, dt) { const o = st.T[0], v = st.C.v[st.nv] * (1 + .35 * Math.sin(st.t * .7 + o.c)); o.a += dt * v; o.c += dt * v * .31; polar(o, (22 * Math.sin(o.a * .9) + 11 * Math.sin(o.a * .43 + o.c)) * RAD, (4 + 6 * Math.sin(o.a * .71 + 1) + 3 * Math.sin(o.a * 1.3)) * RAD, 11); } },
    agitado: { ini(st) { const o = boneco(st, 0); o.z = -7; o.a = 1; }, morre() {}, passo(st, dt) { const o = st.T[0], V = st.C.v[st.nv]; o.d -= dt; if (o.d <= 0) { o.a = -o.a; o.c = rnd(st, .75, 1.15); o.d = st.R() < .3 ? rnd(st, .15, .28) : rnd(st, .3, .85); } if (o.x > 5 && o.a > 0) { o.a = -1; o.d = .4; } if (o.x < -5 && o.a < 0) { o.a = 1; o.d = .4; } anda(o, o.a * V * (o.c || 1), 40, dt); o.z = -7 + Math.sin(st.t * .6) * 1.2; } },
    voador: { ini(st) { const o = solta(st, 0); o.y = 2; o.z = -12; o.vx = 3; }, morre() {}, passo(st, dt) { const o = st.T[0], v = st.C.v[st.nv], G = 7.5 * v; o.d -= dt; if (o.d <= 0) { o.d = rnd(st, .5, 1.5); o.a = o.x > 6 ? -1 : o.x < -6 ? 1 : st.R() < .5 ? -1 : 1; o.c = o.a * rnd(st, 2, 6) * v; } o.s = o.s ? (o.y > 4.8 || o.vy > 5.5 * v ? 0 : 1) : (o.y < .4 ? 1 : 0); o.vy += (o.s ? G * 1.5 : -G) * dt; o.vy = cl(o.vy, -8 * v, 6 * v); o.vx += cl(o.c - o.vx, -9 * dt, 9 * dt); o.x = cl(o.x + o.vx * dt, -9, 9); o.y = cl(o.y + o.vy * dt, -.9, 6); } },
    troca: { ini(st) { for (let i = 0; i < 5; i++) this.poe(st, i); }, poe(st, i) { const o = solta(st, i); let n = 0, ok; do { o.x = rnd(st, -7, 7); o.y = rnd(st, -.8, 3.6); o.z = -rnd(st, 9, 12); ok = 1; for (let j = 0; j < 5; j++) { const q = st.T[j]; if (j !== i && q.on && Math.hypot(q.x - o.x, q.y - o.y) < 1.9) ok = 0; } } while (!ok && ++n < 40); const a = st.R() * 6.2832, v = st.C.v[st.nv]; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v * .6; }, morre(st, o) { this.poe(st, st.T.indexOf(o)); }, passo(st, dt) { for (let i = 0; i < 5; i++) { const o = st.T[i]; o.x += o.vx * dt; o.y += o.vy * dt; if (o.x > 7.5 && o.vx > 0 || o.x < -7.5 && o.vx < 0) o.vx = -o.vx; if (o.y > 4 && o.vy > 0 || o.y < -1 && o.vy < 0) o.vy = -o.vy; } } },
    dupla: { ini(st) { st.sem = .2; }, morre(st) { if (!st.T[0].on && !st.T[1].on) st.sem = rnd(st, .2, .45); }, passo(st, dt) { if (!st.T[0].on && !st.T[1].on) { st.sem -= dt; if (st.sem > 0) return; const m = rnd(st, -16, 16) * RAD, a = rnd(st, 6, 17) * RAD; for (let i = 0; i < 2; i++) { const o = boneco(st, i), y = m + (i ? a : -a), D = rnd(st, 7, 13); o.x = Math.sin(y) * D; o.z = -Math.cos(y) * D; o.vida = st.C.vida[st.nv]; } return; } for (let i = 0; i < 2; i++) { const o = st.T[i]; if (o.on && o.idade > o.vida) escapou(st, o); } } },
    aberto: { ini(st) { this.poe(st, st.R() < .5 ? -.3 : .3); }, poe(st, y0) { let y, n = 0; do y = rnd(st, -56, 56) * RAD; while ((Math.abs(y - y0) < 32 * RAD || Math.abs(y - y0) > 78 * RAD) && ++n < 60); const o = solta(st, 0); polar(o, y, rnd(st, -4, 23) * RAD, 11); o.vida = st.C.vida[st.nv]; mira1(st, o); }, morre(st, o) { this.poe(st, ang(o)); }, passo(st) { const o = st.T[0]; if (o.idade > o.vida) escapou(st, o); } },
    pulo: { ini(st) { st.sem = .3; }, morre(st) { st.sem = Math.min(st.sem, rnd(st, .15, .5)); }, passo(st, dt) { const V = st.C.v[st.nv]; st.sem -= dt; let n = 0; for (let i = 0; i < 2; i++) if (st.T[i].on) n++; if (st.sem <= 0 && n < 2) { const i = st.T[0].on ? 1 : 0, o = boneco(st, i), l = st.R() < .5 ? -1 : 1; o.x = -l * 9.5; o.z = -rnd(st, 9, 13); o.vx = l * V * rnd(st, .85, 1.2); o.vy = rnd(st, 5, 7); st.sem = n ? 1.4 : rnd(st, .5, 1.1); } for (let i = 0; i < 2; i++) { const o = st.T[i]; if (!o.on) continue; o.vy -= 15 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y < CHAO) { o.y = CHAO; o.vy = rnd(st, 4.8, 7.2); } if (o.x * Math.sign(o.vx) > 9.8) escapou(st, o); } } },
    frestas: { ini(st) { for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) st.B.push([x, CHAO + .62, -13, 1.25, .62, .3]); st.sem = .6; }, morre(st) { st.sem = rnd(st, .25, .7); }, passo(st, dt) { const o = st.T[0]; if (!o.on) { st.sem -= dt; if (st.sem <= 0) { let b; do b = Math.floor(st.R() * 5); while (b === st.ult); st.ult = b; const q = boneco(st, 0); q.tras = 1; q.x = st.B[b][0] + rnd(st, -.85, .85); q.z = -13.7; q.a = CHAO - .27; q.y = CHAO - .95; q.b = st.t + .16; } return; } if (o.s === 0) { o.y += 3.4 * dt; if (o.y >= o.a + .1) { o.y = o.a + .1; o.s = 1; o.d = st.C.vida[st.nv]; } } else if (o.s === 1) { o.d -= dt; if (o.d <= 0) o.s = 2; } else { o.y -= 3.4 * dt; if (o.y < CHAO - .95) escapou(st, o); } } },
    encolhe: { ini(st) { this.poe(st, 0); st.sem = .5; }, poe(st, i) { const o = solta(st, i); let n = 0, ok; do { polar(o, rnd(st, -27, 27) * RAD, rnd(st, -7, 14) * RAD, 10.5); ok = 1; for (let j = 0; j < 3; j++) { const q = st.T[j]; if (j !== i && q.on && Math.hypot(q.x - o.x, q.y - o.y) < 1.8) ok = 0; } } while (!ok && ++n < 40); o.vida = st.C.vida[st.nv]; }, morre(st) { st.sem = Math.min(st.sem, .22); }, passo(st, dt) { st.sem -= dt; if (st.sem <= 0) { for (let i = 0; i < 3; i++) if (!st.T[i].on) { this.poe(st, i); break; } st.sem = [.95, .75, .6][st.nv]; } for (let i = 0; i < 3; i++) { const o = st.T[i]; if (!o.on) continue; o.r = o.r0 * (1 - o.idade / o.vida); if (o.r < .035) escapou(st, o); } } },
    // ---------- 1.6.1 ----------
    limpa: { ini(st) { for (const x of [-8, -4, 0, 4, 8]) st.B.push([x, CHAO + 1.35, -11, 1.15, 1.35, .35]); st.ult = -1; st.vai = 1; st.sem = .25; }, morre(st) { st.sem = .16; },
      passo(st, dt) { const o = st.T[0]; if (o.on) { if (o.idade > o.vida) escapou(st, o); return; } st.sem -= dt; if (st.sem > 0) return; st.ult += st.vai; if (st.ult > 4 || st.ult < 0) { st.vai = -st.vai; st.ult += st.vai * 2; } const q = boneco(st, 0); q.tras = 1; q.a = st.B[st.ult][0]; q.c = st.R() < .5 ? 1 : -1; q.x = beira(q); q.z = -12.1; q.vida = st.C.vida[st.nv]; } },
    angulo: { ini(st) { for (const k of [-1, 1]) st.B.push([k * 3.3, CHAO + 1.35, -9, 2.4, 1.35, .3]); st.sem = .8; }, morre(st) { st.sem = rnd(st, .5, 1.6); },
      passo(st, dt) { const o = st.T[0]; if (!o.on) { st.sem -= dt; if (st.sem <= 0) { const q = boneco(st, 0); q.tras = 1; q.a = st.R() < .5 ? -1 : 1; q.x = -q.a * 1.9; q.z = -11; q.c = st.R() < .3 ? rnd(st, -.5, .5) : 9; q.b = st.t + .8 / st.C.v[st.nv]; } return; } if (o.d > 0) { o.d -= dt; return; } o.x += o.a * st.C.v[st.nv] * dt; if (o.c < 9 && (o.x - o.c) * o.a > 0) { o.c = 9; o.d = .32; } if (o.x * o.a > 1.9) escapou(st, o); } },
    longe: { ini(st) { this.poe(st, 9); }, poe(st, y0) { const o = boneco(st, 0); let y, n = 0; do y = rnd(st, -17, 17) * RAD; while (Math.abs(y - y0) < 4.5 * RAD && ++n < 40); const D = rnd(st, 15, 19); o.x = Math.sin(y) * D; o.z = -Math.cos(y) * D; mira1(st, o); }, morre(st, o) { this.poe(st, ang(o)); }, passo() {} },
    parede: { ini(st) { for (let i = 0; i < 6; i++) this.poe(st, i); }, poe(st, i) { let c, ok = 0; while (!ok) { c = Math.floor(st.R() * 28); ok = c !== st.ult; for (let j = 0; j < 6; j++) if (j !== i && st.T[j].on && st.T[j].a === c) ok = 0; } const o = solta(st, i); o.a = c; o.x = (c % 7 - 3) * 1.02; o.y = ((c / 7 | 0) - 1.5) * 1.02 + .2; o.z = -9; }, morre(st, o) { st.ult = o.a; this.poe(st, st.T.indexOf(o)); }, passo() {} },
    pipoca: { ini(st) { st.sem = .2; }, morre(st) { st.sem = Math.min(st.sem, rnd(st, .2, .5)); }, passo(st, dt) { st.sem -= dt; let n = 0, l = -1; for (let i = 0; i < 3; i++) if (st.T[i].on) n++; else l = i; if (st.sem <= 0 && l >= 0) { const o = solta(st, l), x = rnd(st, -5.5, 5.5); o.x = x; o.y = CHAO + .4; o.z = -10; o.vy = rnd(st, 7.2, 8.8); o.vx = cl(-x * .25 + rnd(st, -1, 1), -1.6, 1.6); st.sem = [1.15, .9, .7][st.nv]; } for (let i = 0; i < 3; i++) { const o = st.T[i]; if (!o.on) continue; o.vy -= 8.6 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y < CHAO + o.r && o.vy < 0) escapou(st, o); } } },
    quica: { ini(st) { this.poe(st); }, poe(st) { const o = solta(st, 0), k = st.R() < .5 ? -1 : 1; o.x = rnd(st, -5, 5); o.y = rnd(st, 0, 2); o.z = -rnd(st, 9, 11); o.vx = k * st.C.v[st.nv] * rnd(st, .85, 1.15); o.vy = 0; }, morre(st) { this.poe(st); }, passo(st, dt) { const o = st.T[0]; o.vy -= 11 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y < CHAO + o.r && o.vy < 0) { o.y = CHAO + o.r; o.vy = rnd(st, 6, 8.4); } if (o.x > 6.5 && o.vx > 0 || o.x < -6.5 && o.vx < 0) o.vx = -o.vx; } },
    espia: { ini(st) { for (const x of [-3.4, 3.4]) st.B.push([x, CHAO + 1.35, -11, 1.15, 1.35, .35]); st.sem = .5; }, morre(st) { st.sem = rnd(st, .35, .8); },
      passo(st, dt) { const o = st.T[0], v = 6.2; if (!o.on) { st.sem -= dt; if (st.sem <= 0) { let b; do b = Math.floor(st.R() * 4); while (b === st.ult); st.ult = b; const q = boneco(st, 0); q.tras = 1; q.a = st.B[b >> 1][0]; q.c = b & 1 ? 1 : -1; q.x = q.a + q.c * .5; q.z = -12.1; q.r0 = beira(q); q.vx = 0; q.b = st.t + .14; } return; }
        if (o.s === 0) { o.x += o.c * v * dt; if ((o.r0 - o.x) * o.c <= 0) { o.x = o.r0; o.s = 1; o.d = st.C.vida[st.nv]; } } else if (o.s === 1) { o.d -= dt; if (o.d <= 0) o.s = 2; } else if (o.s === 2) { o.x -= o.c * v * dt; if ((o.x - o.a) * o.c <= .5) { if (++o.vx >= 4) return escapou(st, o); o.x = o.a + o.c * .5; o.s = 3; o.d = rnd(st, .3, .8); } } else { o.d -= dt; if (o.d <= 0) { o.s = 0; o.b = st.t + .14; } } } },
    relampago: { ini(st) { st.sem = .5; }, morre(st) { st.sem = rnd(st, .3, 1); }, passo(st, dt) { const o = st.T[0]; if (o.on) { if (o.idade > o.vida) escapou(st, o); return; } st.sem -= dt; if (st.sem > 0) return; const q = solta(st, 0); polar(q, rnd(st, -15, 15) * RAD, rnd(st, -5, 8) * RAD, 10); q.vida = st.C.vida[st.nv]; } },
    escolha: { ini(st) { st.sem = .4; st.ult = 0; }, morre(st) { st.sem = rnd(st, .25, .6); }, passo(st, dt) { const o = st.T[0]; if (o.on) { if (o.idade > o.vida) { if (o.fora) { o.on = 0; st.pts += 40; this.morre(st); } else escapou(st, o); } return; } st.sem -= dt; if (st.sem > 0) return; const q = boneco(st, 0), y = rnd(st, -20, 20) * RAD, D = rnd(st, 7, 12); q.x = Math.sin(y) * D; q.z = -Math.cos(y) * D; q.fora = st.ult < 2 && st.R() < .42 ? 1 : 0; st.ult = q.fora ? st.ult + 1 : 0; q.vida = st.C.vida[st.nv] * (q.fora ? .8 : 1); } },
    trio: { ini(st) { st.sem = .2; }, morre(st) { if (!st.T[0].on && !st.T[1].on && !st.T[2].on) st.sem = rnd(st, .25, .5); }, passo(st, dt) { if (!st.T[0].on && !st.T[1].on && !st.T[2].on) { st.sem -= dt; if (st.sem > 0) return; const m = rnd(st, -10, 10) * RAD; for (let i = 0; i < 3; i++) { const o = boneco(st, i), y = m + ((i - 1) * 13 + rnd(st, -4, 4)) * RAD, D = rnd(st, 7, 13); o.x = Math.sin(y) * D; o.z = -Math.cos(y) * D; o.vida = st.C.vida[st.nv]; } return; } for (let i = 0; i < 3; i++) { const o = st.T[i]; if (o.on && o.idade > o.vida) escapou(st, o); } } },
    enxame: { ini(st) { for (let i = 0; i < 6; i++) this.poe(st, i); }, poe(st, i) { const o = solta(st, i), a = st.R() * 6.2832, v = st.C.v[st.nv]; let n = 0, ok; do { o.x = rnd(st, -6, 6); o.y = rnd(st, -.8, 3.4); o.z = -rnd(st, 9, 11); ok = 1; for (let j = 0; j < 6; j++) { const q = st.T[j]; if (j !== i && q.on && Math.hypot(q.x - o.x, q.y - o.y) < 1.3) ok = 0; } } while (!ok && ++n < 40); o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v * .7; }, morre(st, o) { this.poe(st, st.T.indexOf(o)); }, passo(st, dt) { voa(st, 6, dt); } },
    foco: { ini(st) { for (let i = 0; i < 3; i++) { const o = solta(st, i), a = st.R() * 6.2832, v = st.C.v[st.nv]; o.x = (i - 1) * 4; o.y = rnd(st, 0, 2.6); o.z = -9 - i; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v * .6; } this.acende(st); }, morre() {}, acende(st) { let k; do k = Math.floor(st.R() * 3); while (k === st.ult); st.ult = k; for (let i = 0; i < 3; i++) { const o = st.T[i]; o.fora = i === k ? 0 : 1; o.bri = i === k ? 1 : .16; } st.sem = rnd(st, 1.2, 2.3); }, passo(st, dt) { voa(st, 3, dt); st.sem -= dt; if (st.sem <= 0) { evt(st, 'corpo', null); this.acende(st); } } },
    fino: { ini(st) { const o = solta(st, 0); o.a = st.R() * 6; o.c = st.R() * 6; this.passo(st, 0); }, morre() {}, passo(st, dt) { const o = st.T[0], v = st.C.v[st.nv]; o.a += dt * v; o.c += dt * v * .37; polar(o, (13 * Math.sin(o.a) + 5 * Math.sin(o.a * .47 + o.c)) * RAD, (2.5 + 4 * Math.sin(o.a * .73 + 1)) * RAD, 13); } },
    colado: { ini(st) { const o = boneco(st, 0); o.z = -3.6; o.a = st.R() < .5 ? -1 : 1; o.d = .6; o.c = 1; }, morre() {}, passo(st, dt) { const o = st.T[0], V = st.C.v[st.nv]; o.d -= dt; if (o.d <= 0) { o.a = -o.a; o.c = rnd(st, .8, 1.15); o.d = rnd(st, .45, 1.3); } if (o.x > 3.2 && o.a > 0) { o.a = -1; o.d = .7; } if (o.x < -3.2 && o.a < 0) { o.a = 1; o.d = .7; } anda(o, o.a * V * o.c, 30, dt); o.z = -3.6 + Math.sin(st.t * .8) * .5; } },
    arranque: { ini(st) { const o = boneco(st, 0); o.z = -8; o.a = 1; o.d = .8; }, morre() {}, passo(st, dt) { const o = st.T[0], V = st.C.v[st.nv]; o.d -= dt; if (o.d <= 0) { if (o.s) { o.s = 0; o.d = rnd(st, .6, 1.5); if (st.R() < .4) o.a = -o.a; } else { o.s = 1; o.d = .2; o.a = o.x > 2.5 ? -1 : o.x < -2.5 ? 1 : st.R() < .5 ? -1 : 1; } } if (o.x > 6 && o.a > 0) o.a = -1; if (o.x < -6 && o.a < 0) o.a = 1; anda(o, o.a * (o.s ? V : 2.3), o.s ? 170 : 70, dt); } },
    reacao: { ini(st) { const o = solta(st, 0); o.z = -8; o.y = .1; this.arma(st, o); }, morre() {}, arma(st, o) { o.s = 0; o.bri = .16; o.d = rnd(st, 1.1, 3); }, passo(st, dt) { const o = st.T[0]; o.d -= dt; if (o.s === 0 && o.d <= 0) { o.s = 1; o.bri = 1; o.d = 1.5; st.agora = 1; } else if (o.s === 1 && o.d <= 0) { st.fugiu++; st.reac.push(1500); this.fim(st, o); } },
      fim(st, o) { if (st.reac.length >= st.C.vezes) { st.fim = true; st.pts = Math.round(1e5 / med(st.reac)); } else this.arma(st, o); }, tiro(st, m, ms) { const o = st.T[0]; if (o.s === 0) { st.cedo++; evt(st, 'cedo', null); o.d = rnd(st, 1.1, 3); return; } if (!m) { evt(st, 'erro', null); return; } st.acertos++; st.mortos++; st.reac.push(st.ms != null ? st.ms : (1.5 - o.d) * 1000); evt(st, 'cab', o); this.fim(st, o); } },
  };
  const med = l => { if (!l.length) return 0; const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

  // um passo do treino. y, p: para onde a mira aponta. seg: botão apertado
  function passo(st, dt, y, p, seg) {
    if (st.fim) return; st.t += dt; for (const o of st.T) if (o.on) { o.idade += dt; if (o.luz > 0) o.luz = Math.max(0, o.luz - dt * 5); }
    CEN[st.id].passo(st, dt); const f = st.f; st.pt += dt; if (f.on && st.pt >= .008 && st.pN < POSN) { st.pt = 0; st.ph[st.pN * 2] = y - f.y0; st.ph[st.pN * 2 + 1] = p - f.p0; st.pN++; } st.ly = y; st.lp = p;
    if (st.C.tipo === 'segura') {
      const m = sob(st, y, p); if (m && seg && !m.o.fora) { st.noAlvo += dt; st.seq += dt; if (st.seq > st.melhor) st.melhor = st.seq; st.pts += 120 * dt; m.o.luz = Math.max(m.o.luz, .22); if (st.C.hp) { m.o.hp -= dt / st.C.hp[st.nv]; if (m.o.hp <= 0) { st.mortos++; st.pts += 60; evt(st, 'mata', m.o); m.o.on = 0; CEN[st.id].morre(st, m.o); } } } else st.seq = 0;
      if (seg) st.seg += dt; const q = perto(st, y, p); if (q) { const e = Math.hypot((ang(q) - y) * Math.cos(p), (q.bot ? cl(p, Math.atan2(q.y + .3, Math.hypot(q.x, q.z)), alt(q)) : alt(q)) - p); st.erro += e * dt; st.erroN += dt; }
    }
    if (st.dur && st.t >= st.dur) { st.t = st.dur; st.fim = true; }
  }
  // o que fica guardado no fim
  function placar(st) {
    const C = st.C, o = { id: st.id, nv: st.nv, dur: st.dur, pts: Math.round(st.pts), t: Date.now() }, pc = (a, b) => b > 0 ? Math.round(a / b * 1000) / 10 : 0;
    if (C.tipo === 'reacao') return { ...o, ms: Math.round(med(st.reac)), ruim: Math.round(Math.max(...st.reac, 0)), bom: Math.round(Math.min(...st.reac, 9999)), cedo: st.cedo, l: st.reac.map(Math.round) };
    if (C.tipo === 'segura') return { ...o, pc: Math.min(100, pc(st.noAlvo, st.dur)), mortos: st.mortos, melhor: Math.round(st.melhor * 10) / 10, erro: st.erroN ? Math.round(st.erro / st.erroN / RAD * 100) / 100 : 0 };
    const n = st.passou + st.faltou + st.limpo; return { ...o, pc: pc(st.acertos, st.tiros), mortos: st.mortos, tiros: st.tiros, fugiu: st.fugiu, corpo: st.corpo, ...(st.id === 'escolha' ? { time: st.time } : {}), melhor: st.melhor, ms: st.temN ? Math.round(st.tem / st.temN * 1000) : 0, ...(n >= 8 ? { passou: pc(st.passou, n), faltou: pc(st.faltou, n) } : {}) };
  }

  // ---------- mira automática, só para as prévias e para os testes ----------
  function piloto(st, a, dt, hab = 1) { // a: { y, p, vy, vp, esp, seg }. Devolve true quando deve clicar
    let o = a.o && a.o.on && !a.o.fora && (!a.o.tras || visivel(st, a.o)) ? a.o : null; if (!o) { o = a.o = perto(st, a.y, a.p); a.esp = .05 / hab; }
    if (!o) { a.y += -a.y * Math.min(1, dt * 1.5); a.p += -a.p * Math.min(1, dt * 1.5); a.seg = false; return false; }
    if (a.de !== o) { a.de = o; a.ty = ang(o); a.tp = alt(o); }
    const corpo = o.bot && (st.C.tipo === 'segura' || st.C.corpo), ty = ang(o), tp = corpo ? Math.atan2(o.y + 1, Math.hypot(o.x, o.z)) : alt(o), k = 260 * hab, c = 2 * Math.sqrt(k), q = dt > 0 ? 1 / dt : 0, wy = cl((ty - a.ty) * q, -3, 3), wp = cl((alt(o) - a.tp) * q, -3, 3); a.ty = ty; a.tp = alt(o); a.vy += ((ty - a.y) * k + (wy - a.vy) * c) * dt; a.vp += ((tp - a.p) * k + (wp - a.vp) * c) * dt; a.y += a.vy * dt; a.p += a.vp * dt;
    const m = sob(st, a.y, a.p), ok = m && m.o === o && (m.cab || corpo); a.seg = st.C.tipo === 'segura' && Math.hypot(ty - a.y, tp - a.p) < .12; if (st.C.tipo === 'segura') return false; if (st.C.tipo === 'reacao') { if (o.s === 1) { a.esp -= dt; if (a.esp <= 0) { a.esp = .2 / hab; return true; } } else a.esp = .2 / hab; return false; }
    if (ok) { a.esp -= dt; if (a.esp <= 0) { a.esp = .06 / hab; return true; } } return false;
  }
  return { LISTA, POR, HAB, SEQ, FOV, NIVEL, CHAO, novo, passo, atira, placar, piloto, sob, ang, alt, cabY, visivel, med, sorte, MAX };
});
