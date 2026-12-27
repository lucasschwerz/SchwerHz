// treino.js - 1.6.0: o treino de mira. Lê o mouse direto (contagem crua, sem a aceleração do Windows), gira a câmera com a conta do jogo escolhido e desenha o quadro com a última leitura.
(async () => {
  const $ = s => document.querySelector(s), RAD = Math.PI / 180, B = document.body, cfg = await api.cfg(), { Motor } = MOTOR, seq = (cfg.seq || []).filter(id => CENAS.POR[id]), LI = { en: 0, es: 1 }[cfg.lang];
  window.I18N = {}; /* o arquivo de textos do programa se junta a ele */ if (LI !== undefined) await new Promise(ok => { const s = document.createElement('script'); s.src = '../idiomas.js'; s.onload = s.onerror = ok; document.head.append(s); });
  const DIC = LI !== undefined && typeof IDIOMAS !== 'undefined' ? IDIOMAS : null, t = (s, ...a) => { let v = DIC && DIC[s] ? DIC[s][LI] : s; a.forEach((x, i) => { v = v.split('{' + i + '}').join(x); }); return v; };
  const nf = (v, d = 0) => Number(v).toLocaleString(cfg.lang === 'en' ? 'en-US' : cfg.lang === 'es' ? 'es-ES' : 'pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: true }), ac = cfg.acento || [168, 85, 247];
  document.documentElement.style.setProperty('--ac', ac.join(',')); if (cfg.onac) document.documentElement.style.setProperty('--onac', cfg.onac); document.documentElement.lang = cfg.lang || 'pt-BR'; if (cfg.calmo) B.classList.add('calmo');

  // ---------- tela ----------
  const cv = $('#c'), ui = $('#ui'), op = { cor: cfg.cor, amb: cfg.amb, acento: ac.map(v => v / 255), leve: !!cfg.leve }; let M = null, erro = '';
  try { M = Motor(cv, op); if (!M) erro = 'gl'; } catch (e) { erro = 'gl'; console.log(String(e)); }
  const tela = (h, cls) => { B.className = (cfg.calmo ? 'calmo ' : '') + (h ? 'par ' : 'jog ') + (cls || ''); ui.innerHTML = h || ''; };
  const KB = (k, x) => `<span><kbd>${k}</kbd>${t(x)}</span>`, SAIR = `<button class="bt b2" data-a="sai">${t('Sair')}<kbd>Esc</kbd></button>`;
  // o vídeo caiu (driver reiniciado, por exemplo): abre a página de novo e volta para o mesmo treino, no máximo três vezes. Se insistir, explica
  const guarda = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch { return null; } }; let caiu = false;
  const caindo = (a, b) => { if (caiu) return; caiu = true; est = 'erro'; if (document.pointerLockElement) document.exitPointerLock(); const n = guarda('n') || 0; if (n >= 3) return falha(a, b); guarda('n', n + 1); guarda('volta', { idx, feitos }); tela('<i></i>'); setTimeout(api.recarrega, 350 * (n + 1)); };
  const falha = (a, b) => { tela(`<div class="cx err"><h2>${t(a)}</h2><p>${t(b)}</p><div class="lb" style="justify-content:flex-start">${SAIR}</div></div>`); est = 'erro'; api.pronto(); };
  let est = 'pre', st = null, idx = 0, W = 0, H = 0, notas = cfg.notas || {}, feitos = [], libera = 0;
  addEventListener('contextmenu', e => e.preventDefault());

  // ---------- mouse ----------
  let yaw = 0, pit = 0, seg = false, evT = 0, evU = 0, evN = 0; const passoG = cfg.grau * RAD, passoV = (cfg.grauV || cfg.grau) * RAD, LIM = 89 * RAD;
  // atraso: quanto o movimento espera, em média, entre o Windows entregar e o quadro que já mostra ele sair. Guardado em faixas de 0,05 ms
  const HA = new Uint32Array(2000), HF = new Uint32Array(4000); let haN = 0, hfN = 0; const zeraM = () => { HA.fill(0); HF.fill(0); haN = hfN = 0; }, faixa = (h, n, q, w) => { if (!n) return 0; let s = 0, alvo = n * q; for (let i = 0; i < h.length; i++) { s += h[i]; if (s >= alvo) return (i + .5) * w; } return h.length * w; };
  const preso = () => document.pointerLockElement === cv;
  const move = e => { if (!preso()) return; yaw += e.movementX * passoG; pit -= e.movementY * passoV; if (pit > LIM) pit = LIM; else if (pit < -LIM) pit = -LIM; evU = e.timeStamp; if (!evT) evT = evU; const c = e.getCoalescedEvents ? e.getCoalescedEvents().length : 1; evN += c || 1; T.mx += e.movementX; T.my += e.movementY; };
  const T = window.__treino = { mx: 0, my: 0, get est() { return est; }, get st() { return st; }, get yaw() { return yaw; }, get pit() { return pit; }, cru: null, quadros: 0, get med() { return medidas(); } }; // só leitura, para os testes
  document.addEventListener('onpointerrawupdate' in window ? 'pointerrawupdate' : 'pointermove', move);
  async function prende() { for (let i = 0; i < 14; i++) { for (const o of [{ unadjustedMovement: true }, undefined]) try { await cv.requestPointerLock(o); T.cru = !!o; return true; } catch (e) { if (e.name !== 'NotSupportedError') break; } await new Promise(r => setTimeout(r, 150)); } return false; }
  document.addEventListener('mousedown', e => { if (e.button !== 0) return; if (est === 'jogo' && preso()) { seg = true; tiro(e.timeStamp); } });
  document.addEventListener('mouseup', e => { if (e.button === 0) seg = false; });
  document.addEventListener('pointerlockchange', () => { if (!preso() && (est === 'jogo' || est === 'conta')) pausa(); }); addEventListener('blur', () => { if (est === 'jogo' || est === 'conta') pausa(); });

  // ---------- som ----------
  // tudo é calculado uma vez, no começo: na hora do acerto só toca
  let AC = null, som = {}, vol = null; const V = Math.max(0, Math.min(1, cfg.vol == null ? .6 : cfg.vol));
  function sons() {
    if (AC || !V) return; try { AC = new AudioContext({ latencyHint: 'interactive' }); } catch { return; } vol = AC.createGain(); vol.gain.value = V * V * .9; vol.connect(AC.destination); const R = AC.sampleRate, faz = (d, f) => { const b = AC.createBuffer(1, Math.ceil(R * d), R), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = f(i / R) * Math.min(1, i / (R * .0012)); return b; }, S = (f, q) => Math.sin(6.28318 * f * q);
    som.mata = faz(.11, q => (S(880, q) * .5 + S(1320, q) * .32) * Math.exp(-q * 42)); som.cab = faz(.2, q => (S(1568, q) * .42 + S(2349, q) * .3 + S(3136, q) * .14) * Math.exp(-q * 24)); som.corpo = faz(.07, q => S(300, q) * .5 * Math.exp(-q * 60)); som.erro = faz(.06, q => (S(150, q) * .4 + (Math.random() - .5) * .18) * Math.exp(-q * 70));
    som.fuga = faz(.16, q => S(330 - q * 900, q) * .3 * Math.exp(-q * 20)); som.cedo = faz(.22, q => (S(196, q) + S(185, q)) * .28 * Math.exp(-q * 12)); som.tic = faz(.02, q => S(1900, q) * .16 * Math.exp(-q * 220)); som.conta = faz(.09, q => S(660, q) * .4 * Math.exp(-q * 34)); som.vai = faz(.22, q => (S(990, q) * .4 + S(1485, q) * .22) * Math.exp(-q * 16)); som.fim = faz(.7, q => (S(659, q) * .3 + (q > .09 ? S(988, q - .09) * .3 : 0) + (q > .18 ? S(1319, q - .18) * .3 : 0)) * Math.exp(-q * 5));
  }
  const toca = (k, r) => { if (!AC || !som[k]) return; const s = AC.createBufferSource(); s.buffer = som[k]; if (r) s.playbackRate.value = r; s.connect(vol); s.start(); };

  // ---------- o que fica por cima da cena, desenhado junto com ela ----------
  const tex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); return { c, x }; }; let hud = null, num = null, med = null, U = 1, hudK = '', miraT = null;
  function desenhaMira() { // no centro exato, pixel a pixel, a partir do código da mira
    let ls = null; const m = cfg.mira || {}; try { if (m.g === 'cs2' && m.c) ls = Mira.layers('cs2', m.c, H); else if (m.g === 'val' && m.c) ls = Mira.layers('val', m.c); } catch {}
    if (!ls) { const c = [255, 255, 255], e = Math.max(1, Math.round(H / 1080)), a = 5 * e, g = 3 * e, L = [['r', -e, -e, 2 * e, 2 * e]]; if (m.g !== 'ponto') L.push(['r', -g - a, -e, a, 2 * e], ['r', g, -e, a, 2 * e], ['r', -e, -g - a, 2 * e, a], ['r', -e, g, 2 * e, a]); ls = [{ col: [0, 0, 0], a: .75, l: L.map(q => ['r', q[1] - e, q[2] - e, q[3] + 2 * e, q[4] + 2 * e]) }, { col: c, a: 1, l: L }]; }
    const R = Math.min(400, Math.ceil(Mira.reach(ls)) + 3), k = tex(R * 2, R * 2), x = k.x; x.translate(R, R);
    for (const l of ls) { const o = tex(R * 2, R * 2), y = o.x; y.translate(R, R); y.fillStyle = y.strokeStyle = `rgb(${l.col.join(',')})`; for (const s of l.l) { if (s[0] === 'r') y.fillRect(s[1], s[2], s[3], s[4]); else { const r = s[3] - s[4] / 2; if (r <= 0) continue; y.lineWidth = s[4]; if (s[5] >= 360) { y.beginPath(); y.arc(s[1], s[2], r, 0, 7); y.stroke(); } else for (const g of [45, 135, 225, 315]) { y.beginPath(); y.arc(s[1], s[2], r, (g - s[5] / 2 - 90) * RAD, (g + s[5] / 2 - 90) * RAD); y.stroke(); } } } x.globalAlpha = l.a; x.drawImage(o.c, -R, -R); }
    M.textura('mira', k.c); miraT = R;
    const h = Math.round(13 * U), q = tex(h * 2, h * 2), z = q.x; z.translate(h, h); z.strokeStyle = '#fff'; z.lineWidth = Math.max(1.5, 1.9 * U); z.lineCap = 'round'; for (const a of [45, 135, 225, 315]) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); z.beginPath(); z.moveTo(c * h * .48, s * h * .48); z.lineTo(c * h * .86, s * h * .86); z.stroke(); } M.textura('marca', q.c);
  }
  const FN = `Bahnschrift,'Segoe UI Semibold','Segoe UI',sans-serif`, claro = cfg.amb === 'dia', TX = claro ? '#191527' : '#ffffff', MU = claro ? 'rgba(25,21,39,.62)' : 'rgba(255,255,255,.62)';
  function desenhaHud(força) {
    const C = st.C, s = C.tipo === 'reacao' ? `${Math.min(st.reac.length + 1, C.vezes)}/${C.vezes}` : String(Math.max(0, Math.ceil(st.dur - st.t))), a = C.tipo === 'reacao' ? (st.reac.length ? Math.round(st.reac[st.reac.length - 1]) + ' ms' : '—') : nf(Math.round(st.pts)), b = C.tipo === 'reacao' ? (st.reac.length ? Math.round(CENAS.med(st.reac)) + ' ms' : '—') : C.tipo === 'segura' ? (st.t > .3 ? Math.round(st.noAlvo / st.t * 100) : 0) + '%' : st.tiros ? Math.round(st.acertos / st.tiros * 100) + '%' : '—', k = s + '|' + a + '|' + b; if (k === hudK && !força) return; hudK = k;
    const w = hud.c.width, h = hud.c.height, x = hud.x; x.clearRect(0, 0, w, h); x.textBaseline = 'alphabetic'; x.textAlign = 'center'; x.fillStyle = TX; x.font = `600 ${Math.round(44 * U)}px ${FN}`; x.fillText(s, w / 2, 46 * U); x.font = `600 ${Math.round(27 * U)}px ${FN}`; x.textAlign = 'right'; x.fillText(a, w / 2 - 92 * U, 38 * U); x.textAlign = 'left'; x.fillText(b, w / 2 + 92 * U, 38 * U);
    x.font = `400 ${Math.round(14 * U)}px Inter,'Segoe UI',sans-serif`; x.fillStyle = MU; x.fillText(t(C.tipo === 'reacao' ? 'mediana' : C.tipo === 'segura' ? 'no alvo' : 'precisão'), w / 2 + 92 * U, 60 * U); x.textAlign = 'right'; x.fillText(t(C.tipo === 'reacao' ? 'última' : 'pontos'), w / 2 - 92 * U, 60 * U); M.textura('hud', hud.c);
  }
  const medidas = () => ({ fps: hfN ? 1000 / (faixa(HF, hfN, .5, .025) || 1) : 0, pior: hfN ? 1000 / (faixa(HF, hfN, .99, .025) || 1) : 0, atraso: faixa(HA, haN, .5, .05), atraso99: faixa(HA, haN, .99, .05), hz: hzM, n: hfN, m: haN }); let hzM = 0, hzT = 0;
  function desenhaMed() { const m = medidas(), l = [`${nf(m.fps)} FPS`, `1%: ${nf(m.pior)}`, m.m ? `${t('mouse até o quadro')}: ${nf(m.atraso, 2)} ms` : '', hzM ? `${nf(hzM)} Hz` : ''].filter(Boolean).join('    '), x = med.x; x.clearRect(0, 0, med.c.width, med.c.height); x.font = `600 ${Math.round(15 * U)}px ${FN}`; x.fillStyle = MU; x.textBaseline = 'middle'; x.fillText(l, 0, med.c.height / 2); M.textura('med', med.c); }
  function ajusta() { const w = Math.max(320, innerWidth), h = Math.max(240, innerHeight); if (w === W && h === H) return; W = w; H = h; U = Math.max(.6, Math.min(H / 1080, W / 1600)); M.tamanho(W, H); hud = tex(Math.round(620 * U), Math.round(70 * U)); num = tex(Math.round(220 * U), Math.round(220 * U)); med = tex(Math.round(620 * U), Math.round(26 * U)); hudK = ''; desenhaMira(); if (st) desenhaHud(true); if (cfg.med) desenhaMed(); if (est === 'conta') { const n = contaN; contaN = 0; poeNum(n); } }
  addEventListener('resize', () => { if (M) { ajusta(); if (est !== 'jogo' && est !== 'conta') quadro(0); } });
  let contaT = 0, contaN = 0; const poeNum = n => { if (n === contaN) return; contaN = n; const x = num.x, w = num.c.width; x.clearRect(0, 0, w, w); x.font = `600 ${Math.round(150 * U)}px ${FN}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = TX; x.globalAlpha = .92; x.fillText(String(n), w / 2, w / 2 + 6 * U); x.globalAlpha = 1; M.textura('num', num.c); };

  // ---------- o quadro ----------
  let ant = 0, raf = 0, evL = 0, marca = 0, medT = 0, ticT = 0, demo = null, prox = 0, aceso = 0; const AC1 = ac.map(v => v / 255), BRA = [1, 1, 1];
  // pede o próximo quadro. No modo livre o teto evita esquentar a placa à toa; quem espera é uma fila que deixa o mouse passar na frente. Pular um desenho não serve:
  // medido no Windows, o Chromium entende como tela parada e cai para 56 quadros por segundo
  const minimo = cfg.livre ? 1000 / Math.max(480, Math.min(1000, (cfg.hz || 60) * 4)) - .1 : 0, fila = new MessageChannel(), pede = () => { if (performance.now() - ant >= minimo) raf = requestAnimationFrame(laco); else fila.port2.postMessage(0); }; fila.port1.onmessage = pede;
  function quadro(dt) { // só desenha
    M.camera(demo ? demo.y * .55 - .2 : yaw, demo ? demo.p * .55 : pit, cfg.fov); M.cena(st, dt); if (demo) return;
    if (marca > 0) M.cola('marca', (W >> 1) - Math.round(13 * U), (H >> 1) - Math.round(13 * U), Math.min(1, marca * 9)); M.cola('mira', (W >> 1) - miraT, (H >> 1) - miraT, 1);
    if (est === 'conta') M.cola('num', (W - num.c.width) >> 1, Math.round(H * .3 - num.c.height / 2), Math.min(1, (contaT % .6) * 5)); else { M.cola('hud', (W - hud.c.width) >> 1, Math.round(22 * U), 1); if (st.dur) { const w = Math.round(300 * U), f = Math.max(0, 1 - st.t / st.dur); M.barra((W - w) >> 1, Math.round(14 * U), w, Math.max(2, Math.round(3 * U)), claro ? [0, 0, 0] : BRA, .14); M.barra((W - w) >> 1, Math.round(14 * U), w * f, Math.max(2, Math.round(3 * U)), AC1, 1); } }
    if (cfg.med) M.cola('med', Math.round(22 * U), Math.round(18 * U), 1);
  }
  function eventos() { // acertos e erros desde o último quadro viram som, partículas e marca na mira
    for (; evL < st.evN; evL++) { const e = st.ev[evL % st.ev.length], k = e.k; if (k === 'cab' || k === 'mata') { M.estoura(e.x, e.y, e.z, st.C.hp || st.C.tipo === 'reacao' ? .5 : .34, k === 'cab'); marca = .16; } toca(k === 'cab' && st.C.tipo !== 'reacao' && !st.T[0].bot ? 'mata' : k, k === 'mata' || k === 'cab' ? 1 + Math.min(.35, st.seq * .012) : 0); }
  }
  function laco(agora) {
    if (est === 'erro') return; if (est !== 'jogo' && est !== 'conta') { raf = requestAnimationFrame(laco); if (demo && agora >= prox) { prox = agora + 15; const dt = Math.max(0, Math.min(.05, (agora - ant) / 1000)); ant = agora; for (let i = 0; i < 4; i++) { if (CENAS.piloto(st, demo, dt / 4, .5)) CENAS.atira(st, demo.y, demo.p); CENAS.passo(st, dt / 4, demo.y, demo.p, demo.seg); } while (evL < st.evN) { const e = st.ev[evL++ % st.ev.length]; if (e.k === 'cab' || e.k === 'mata') M.estoura(e.x, e.y, e.z, .4, 0); } if (st.fim) inicia(true); quadro(dt); } return; }
    const n = performance.now(); let dt = n - ant; ant = n; if (minimo) fila.port2.postMessage(0); else raf = requestAnimationFrame(laco); if (dt > 0 && est === 'jogo') { HF[Math.min(3999, dt / .025 | 0)]++; hfN++; } if (evT) { HA[Math.min(1999, Math.max(0, (n - (evT + evU) / 2) / .05) | 0)]++; haN++; evT = 0; } dt = Math.min(.1, dt / 1000); T.quadros++;
    if (n - hzT > 500) { hzM = evN > 20 ? Math.round(evN / (n - hzT) * 1000) : 0; evN = 0; hzT = n; if (cfg.med) desenhaMed(); }
    if (marca > 0) marca -= dt;
    if (est === 'conta') { contaT += dt; const k = 3 - Math.floor(contaT / .6); if (k <= 0) { est = 'jogo'; toca('vai'); hudK = ''; desenhaHud(); ant = performance.now(); } else if (k !== contaN) { poeNum(k); toca('conta'); } return quadro(dt); }
    CENAS.passo(st, dt, yaw, pit, seg); if (st.C.tipo === 'segura' && seg && st.seq > 0) { ticT -= dt; if (ticT <= 0) { ticT = .085; toca('tic', 1 + Math.min(.5, st.seq * .05)); } } else ticT = 0; eventos(); if (n - medT > 90) { medT = n; desenhaHud(); }
    quadro(dt); if (st.agora) { st.agora = 0; aceso = performance.now(); } if (st.fim) acaba();
  }
  function tiro(ts) { if (st.C.tipo === 'reacao') { if (st.T[0].s === 1) { st.ms = Math.max(1, ts - aceso); if (st.ms < 90) { st.T[0].s = 0; st.T[0].bri = .16; } } } CENAS.atira(st, yaw, pit); eventos(); if (st.fim && est === 'jogo') acaba(); }

  // ---------- fases ----------
  const semente = () => (Math.random() * 4294967295) >>> 0 || 1;
  function inicia(d) { st = CENAS.novo(seq[idx], cfg.nv, semente(), d ? 40 : cfg.dur); evL = 0; if (d) demo = { y: 0, p: 0, vy: 0, vp: 0, esp: 0, o: null, de: null }; }
  const chave = id => NOTAS.chave({ id, nv: cfg.nv, dur: CENAS.POR[id].tipo === 'reacao' ? 0 : cfg.dur }), recorde = id => notas.r && notas.r[chave(id)];
  const valor = (id, r) => CENAS.POR[id].tipo === 'reacao' ? `${nf(r.ms)} ms` : nf(r.p != null ? r.p : r.pts);
  function antes() {
    est = 'pre'; inicia(true); const C = st.C, r = recorde(C.id), s = seq.length > 1;
    tela(`<div class="pre">${s ? `<div class="pas" aria-label="${idx + 1}/${seq.length}">${seq.map((_, i) => `<i class="${i < idx ? 'f' : i === idx ? 'on' : ''}"></i>`).join('')}</div>` : ''}<h1>${t(C.n)}</h1><p>${t(C.d)}</p><div class="fic"><div><small>${t('Treina')}</small><b>${t(CENAS.HAB[C.hab])}</b></div><div><small>${t('Nível')}</small><b>${t(CENAS.NIVEL[cfg.nv])}</b></div><div><small>${t(C.tipo === 'reacao' ? 'Vezes' : 'Tempo')}</small><b>${C.tipo === 'reacao' ? C.vezes : t('{0} s', cfg.dur)}</b></div><div><small>${t('Seu recorde')}</small><b>${r ? valor(C.id, r) : '—'}</b></div></div><div><button class="bt pul" data-a="vai">${t('Clique para começar')}</button></div><div class="tk">${KB('R', 'recomeça')}${KB('Esc', 'pausa')}${s ? KB('N', 'pula este') : ''}</div><div class="cfg">${cfg.linha || ''}</div></div>`, 'dem'); ant = performance.now();
  }
  async function vai() {
    if (est === 'vai') return; est = 'vai'; sons(); if (AC && AC.state !== 'running') AC.resume().catch(() => {}); if (!preso() && !await prende()) { est = 'pre'; return falha('O Windows não deixou prender o mouse', 'Outro programa pode estar segurando o cursor. Feche programas que mexem no mouse ou na tela e abra o treino de novo.'); }
    demo = null; inicia(false); yaw = pit = 0; seg = false; marca = 0; ajusta(); desenhaHud(true); contaT = 0; contaN = 0; tela(''); est = 'conta'; zeraM(); evT = evN = 0; hzM = 0; ant = hzT = performance.now();
  }
  function pausa() { est = 'pausa'; seg = false; libera = performance.now() + 350; tela(`<div class="cx pau"><h2>${t('Pausado')}</h2><p>${t(st.C.n)}</p><div class="lb"><button class="bt" data-a="volta">${t('Continuar')}</button><button class="bt b2" data-a="vai">${t('Recomeçar')}<kbd>R</kbd></button>${SAIR}</div></div>`); }
  async function volta() { if (!await prende()) return; contaT = .6; contaN = 0; seg = false; tela(''); est = 'conta'; evT = evN = 0; ant = hzT = performance.now(); if (st.t === 0) contaT = 0; }

  const ico = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.600 10.800c.6.5 1 1.200 1.100 2.200h5c.1-1 .5-1.700 1.100-2.200A6 6 0 0 0 12 3z"/></svg>';
  function dica(r) {
    const C = st.C; if (C.tipo === 'reacao') return r.cedo >= 2 ? t('Você clicou antes da hora {0} vezes. Espere a cor mudar.', r.cedo) : t('Este tempo soma você, o mouse e o monitor. Compare só com os seus próprios resultados.');
    if (C.tipo === 'segura') return r.pc < 45 ? t('Olhe para o alvo, não para a sua mira: a mão segue o olho.') : r.pc >= 85 && r.nv < 2 ? t('Ficou fácil: suba o nível no próximo.') : t('Sua mira ficou em média a {0}° do alvo. Movimento contínuo e leve ajuda mais do que correção rápida.', nf(r.erro, 1));
    if (r.tiros < 5) return t('Poucos tiros para tirar uma conclusão. Tente de novo.'); if (r.pc < 70) return t('Vá um pouco mais devagar. Primeiro acerte, a velocidade vem depois.');
    if (r.passou >= 35 && r.passou >= r.faltou) return t('Em {0}% dos movimentos você passou do alvo e voltou. Freie antes de chegar ou teste uma sensibilidade um pouco menor.', nf(r.passou)); if (r.faltou >= 35) return t('Em {0}% dos movimentos você parou antes do alvo e completou depois. Tente chegar em um movimento só.', nf(r.faltou));
    if (r.corpo >= 4) return t('{0} tiros pegaram no corpo. Suba a mira para a altura da cabeça antes de atirar.', r.corpo); if (r.fugiu >= 4) return t('{0} alvos escaparam. Deixe a mira perto de onde o próximo vai aparecer.', r.fugiu);
    if (r.pc >= 94) return r.nv < 2 ? t('Quase não errou. Tente mais rápido ou suba o nível.') : t('Quase não errou. Agora é ganhar velocidade.'); return t('Bom equilíbrio entre velocidade e precisão. Continue assim.');
  }
  function mapa() {
    const n = st.mN; let a = '', b = ''; for (let i = 0; i < n; i++) { const x = 100 + st.mx[i] * 26, y = 100 - st.my[i] * 26, c = `<circle cx="${Math.max(5, Math.min(195, x)).toFixed(1)}" cy="${Math.max(5, Math.min(195, y)).toFixed(1)}" r="3"/>`; if (st.mz[i]) a += c; else b += c; }
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="78" fill="none" stroke="rgba(255,255,255,.07)"/><circle cx="100" cy="100" r="52" fill="none" stroke="rgba(255,255,255,.09)"/><circle cx="100" cy="100" r="26" fill="rgba(${ac},.2)" stroke="rgb(${ac})" stroke-width="1.5"/><g fill="#fb7185" fill-opacity=".85">${b}</g><g fill="#fff" fill-opacity=".8">${a}</g></svg><small>${t('Onde caiu cada tiro. O círculo é o alvo.')}</small>`;
  }
  const anel = p => { const c = 2 * Math.PI * 78; return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="78" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="14"/><circle cx="100" cy="100" r="78" fill="none" stroke="rgb(${ac})" stroke-width="14" stroke-linecap="round" stroke-dasharray="${c * p / 100} ${c}" transform="rotate(-90 100 100)"/><text x="100" y="113" text-anchor="middle" fill="#fff" font-size="40" font-weight="600" font-family="Bahnschrift,Segoe UI Semibold,sans-serif">${nf(p)}%</text></svg><small>${t('Tempo com a mira no alvo')}</small>`; };
  const barras = l => { const m = Math.max(...l, 1), b = Math.min(...l); return `<div class="dz">${l.map(v => `<i class="${v === b ? 'b' : v >= 1500 ? 'x' : ''}" style="height:${Math.max(4, v / m * 100)}%"></i>`).join('')}</div><small>${t('Cada uma das tentativas. Verde é a melhor.')}</small>`; };
  function linhaH(l, rec) { // histórico: últimas 20, com o recorde tracejado
    const a = l.slice(-20); if (a.length < 2) return `<small style="color:var(--mu)">${t('Faça de novo para ver a sua evolução aqui.')}</small>`; const v = a.map(x => x.p), mx = Math.max(...v, rec), mn = Math.min(...v), k = Math.max(1, mx - mn), X = i => i / (a.length - 1) * 400, Y = q => 92 - (q - mn) / k * 82, p = v.map((q, i) => `${X(i).toFixed(1)} ${Y(q).toFixed(1)}`).join('L');
    return `<div class="pp"><svg class="spk" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgb(${ac})" stop-opacity=".34"/><stop offset="1" stop-color="rgb(${ac})" stop-opacity="0"/></linearGradient></defs><path class="ar" d="M${p}L400 100L0 100Z"/><path class="rc" d="M0 ${Y(rec).toFixed(1)}H400"/><path class="ln" d="M${p}"/></svg><i style="left:100%;top:${Y(v[v.length - 1])}%"></i></div>`;
  }
  async function acaba() {
    if (est !== 'jogo') return; est = 'fim'; toca('fim'); hudK = ''; desenhaHud(); quadro(0); const m = medidas(), r = CENAS.placar(st); r.seg = Math.round(st.t); const k = chave(r.id), ra = notas.r && notas.r[k]; document.exitPointerLock(); libera = performance.now() + 750;
    try { notas = await api.salva(r); } catch {} const h = notas.h && notas.h[k] || [], md = NOTAS.media(h), novo = !!ra && r.pts > ra.p, dif = md ? (r.pts / md - 1) * 100 : 0, C = st.C, reac = C.tipo === 'reacao'; feitos[idx] = { r, novo, dif, md }; guarda('n', 0); const ult = idx >= seq.length - 1, S = seq.length > 1;
    const L = reac ? [['Mais rápida', `${nf(r.bom)} ms`], ['Mais lenta', r.ruim >= 1500 ? '—' : `${nf(r.ruim)} ms`], ['Antes da hora', r.cedo]] : C.tipo === 'segura' ? [...(C.hp ? [['Alvos eliminados', r.mortos]] : []), ['Maior tempo sem perder', t('{0} s', nf(r.melhor, 1))], ['Distância média do alvo', `${nf(r.erro, 1)}°`], ['Tempo no alvo', t('{0} s', nf(r.pc * r.dur / 100, 1))]] : [['Precisão', `${nf(r.pc, 1)}%`], ['Acertos', `${r.mortos} / ${r.tiros}`], ['Tempo por alvo', r.ms ? `${nf(r.ms)} ms` : '—'], ['Maior sequência', r.melhor], ...(r.fugiu || C.vida || C.id === 'pulo' ? [['Escaparam', r.fugiu]] : r.passou != null ? [['Passou do alvo', `${nf(r.passou)}%`]] : [])];
    tela(`<div class="cx res"><div class="rh"><div><h2>${t(C.n)}</h2><small>${t(CENAS.NIVEL[r.nv])}${r.dur ? ', ' + t('{0} s', r.dur) : ''}${S ? ', ' + (idx + 1) + '/' + seq.length : ''}</small></div>${novo ? `<span class="sel rec">${t('Novo recorde')}</span>` : ra ? `<span class="sel nor">${t('Recorde: {0}', valor(r.id, ra))}</span>` : `<span class="sel nor">${t('Primeira marca')}</span>`}</div>
<div class="rg"><div class="bx pt"><span class="num">${reac ? nf(r.ms) : nf(r.pts)}${reac ? '<em>ms</em>' : ''}</span><small>${md && Math.abs(dif) >= 1 ? `<b class="${dif > 0 ? 'up' : 'dw'}">${dif > 0 ? '+' : '−'}${nf(Math.abs(dif))}%</b> ${t('contra a sua média')}` : md ? t('Igual à sua média') : t(reac ? 'Mediana das tentativas' : 'Pontos')}</small>${linhaH(h, notas.r && notas.r[k] ? notas.r[k].p : r.pts)}</div>
<div class="bx es">${L.map(([a, b]) => `<div><span>${t(a)}</span><b>${b}</b></div>`).join('')}</div><div class="bx mp">${reac ? barras(r.l) : C.tipo === 'segura' ? anel(r.pc) : mapa()}</div></div>
<div class="dic">${ico}<span>${dica(r)}</span></div><div class="rf"><div class="lb"><button class="bt" data-a="${ult ? S ? 'fim' : 'vai' : 'prox'}">${t(ult ? S ? 'Ver o resumo' : 'De novo' : 'Próximo')}<kbd>${t('Espaço')}</kbd></button>${!ult || S ? `<button class="bt b2" data-a="vai">${t('De novo')}<kbd>R</kbd></button>` : ''}${SAIR}</div><small>${medTxt(m)}</small></div></div>`);
  }
  const medTxt = m => m.n > 50 && m.m > 20 ? t('Neste treino: {0} FPS, 1% mais lentos em {1}, e {2} ms do mouse até o quadro.', nf(m.fps), nf(m.pior), nf(m.atraso, 1)) : '';
  function resumo() {
    est = 'resumo'; const F = feitos.filter(Boolean), n = F.filter(x => x.novo).length, mel = F.filter(x => x.md && x.dif >= 1).length, s = NOTAS.seguidos(notas); libera = performance.now() + 400;
    tela(`<div class="cx fim"><div class="rh"><h2>${t('Aquecimento feito')}</h2>${s > 1 ? `<span class="sel nor">${t('{0} dias seguidos', s)}</span>` : ''}</div><p>${n ? t(n === 1 ? 'Um recorde novo hoje. Boa partida!' : '{0} recordes novos hoje. Boa partida!', n) : mel ? t(mel === 1 ? 'Um treino acima da sua média. Boa partida!' : '{0} treinos acima da sua média. Boa partida!', mel) : t('Mão quente. Boa partida!')}</p>${F.map(({ r, novo, dif, md }) => `<div class="lin"><b>${t(CENAS.POR[r.id].n)}</b><span class="num">${valor(r.id, r)}</span><small style="text-align:right">${r.pc != null ? nf(r.pc) + '%' : ''}</small><span>${novo ? `<span class="up">${t('Novo recorde')}</span>` : md && Math.abs(dif) >= 1 ? `<span class="${dif > 0 ? 'up' : 'dw'}">${dif > 0 ? '+' : '−'}${nf(Math.abs(dif))}%</span>` : '<small>—</small>'}</span></div>`).join('')}<div class="rf"><div class="lb"><button class="bt" data-a="sai">${t('Fechar')}<kbd>Esc</kbd></button><button class="bt b2" data-a="tudo">${t('Fazer tudo de novo')}</button></div></div></div>`);
  }
  const proximo = () => { idx++; if (idx >= seq.length) { idx = seq.length - 1; return feitos.some(Boolean) ? resumo() : api.sai(); } antes(); };
  const A = { vai, volta, prox: proximo, fim: resumo, sai: () => api.sai(), tudo: () => { idx = 0; feitos = []; antes(); } };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (performance.now() < libera) return; if (b) return A[b.dataset.a](); if (est === 'pre') vai(); });
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return; const k = e.key.toLowerCase(), go = k === ' ' || k === 'enter', ok = performance.now() >= libera; if (go || k === 'tab') e.preventDefault();
    if (k === 'escape') { if (est === 'jogo' || est === 'conta') { document.exitPointerLock(); if (est !== 'pausa') pausa(); } else if (ok) api.sai(); return; } if (!ok) return;
    if (k === 'r' && ['jogo', 'conta', 'pausa', 'fim'].includes(est)) return vai(); if (k === 'n' && est === 'pre' && seq.length > 1) return proximo(); if (!go) return; if (est === 'pre') vai(); else if (est === 'pausa') volta(); else if (est === 'fim') { const b = ui.querySelector('.bt[data-a]'); if (b) A[b.dataset.a](); } else if (est === 'resumo') api.sai(); });
  api.onGpu(() => { if (est === 'jogo' || est === 'conta') document.exitPointerLock(); }); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); caindo('A placa de vídeo parou de responder', 'O Windows reiniciou o driver de vídeo no meio do treino. Feche e abra o treino de novo. Se repetir, atualize o driver.'); });

  if (!seq.length) return falha('Não consegui abrir este treino', 'Feche e escolha o treino de novo.');
  { const v = guarda('volta'); if (v && seq[v.idx]) { idx = v.idx; feitos = v.feitos || []; guarda('volta', null); } }
  if (erro) return caindo('A placa de vídeo não abriu o treino', 'O treino precisa de WebGL 2. Atualize o driver de vídeo e reinicie o PC. Em máquina virtual ou acesso remoto ele não funciona.');
  ajusta(); antes(); quadro(0); raf = requestAnimationFrame(laco); requestAnimationFrame(() => api.pronto());
})();
