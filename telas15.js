// telas15.js - 1.6.6: teste de mouse (aba Testar periféricos) e ping com a internet ocupada (aba Conexão).
// ---------- mouse: contas ----------
// [id, nome]. Os números do evento: 0 esquerdo, 1 rodinha, 2 direito, 3 lateral de trás (voltar), 4 lateral da frente (avançar)
const MSB = [['l', 'Botão esquerdo'], ['r', 'Botão direito'], ['wu', 'Rodinha, para cima'], ['wd', 'Rodinha, para baixo'], ['m', 'Rodinha, clique'], ['x2', 'Lateral da frente'], ['x1', 'Lateral de trás']], MSK = ['l', 'm', 'r', 'x1', 'x2'];
// Clique dobrado: num clique calmo (nada nos 300 ms antes nem depois), solta e aperta de novo em menos de 35 ms.
// Clicando rápido a mão chega a isso sozinha, então no clique rápido nada é julgado: ali contam os cliques por segundo.
const RCHAT = 35, RCALMO = 300;
const rNovo = () => ({ n: {}, bad: {}, up: {}, dn: new Set(), ant: {}, ult: {}, susp: {}, cl: [], rec: 0 });
// confirma a suspeita quando o botão ficou quieto depois dela. Devolve os que mudaram
function rVe(m, t) { const o = []; for (const k in m.susp) if (t - m.susp[k] >= RCALMO) { m.bad[k] = (m.bad[k] || 0) + 1; delete m.susp[k]; o.push(k); } return o; }
// cliques do mesmo botão no último segundo
function rCps(m, t) { m.cl = m.cl.filter(x => t - x[0] < 1000); const l = m.cl.filter(x => x[1] === 'l').length; return Math.max(l, m.cl.length - l); }
function rDesce(m, b, t) { const k = MSK[b]; if (!k) return null; rVe(m, t); delete m.susp[k]; const u = m.up[k], a = m.ant[k], p = m.ult[k];
  if (u !== undefined && t - u < RCHAT && (a === undefined || p - a >= RCALMO)) m.susp[k] = t; m.ant[k] = p; m.ult[k] = t;
  if (k === 'l' || k === 'r') { m.cl.push([t, k]); m.rec = Math.max(m.rec, rCps(m, t)); } m.n[k] = (m.n[k] || 0) + 1; m.dn.add(k); return k; }
function rSobe(m, b, t) { const k = MSK[b]; if (!k) return null; m.up[k] = t; m.dn.delete(k); return k; }
function rRoda(m, dy) { if (!dy) return null; const k = dy < 0 ? 'wu' : 'wd'; m.n[k] = (m.n[k] || 0) + 1; return k; }
const rFeitos = m => MSB.filter(([k]) => m.n[k]).length;

// ---------- mouse: tela ----------
const rSt = k => { const m = TS.rt; return !m || !m.n[k] ? '' : m.bad[k] ? 'bad' : 'ok'; };
const rCont = k => { const n = (TS.rt && TS.rt.n[k]) || 0, w = k[0] === 'w'; return !n ? '' : w ? (n === 1 ? tr('1 passo') : tf('{0} passos', n)) : n === 1 ? tr('1 clique') : tf('{0} cliques', n); };
const rDiz = k => { const s = rSt(k), b = s === 'bad' ? TS.rt.bad[k] : 0; return !TS.rt ? '' : !s ? tr('Falta testar') : !b ? tr('Funcionando') : b === 1 ? tr('Dobrou 1 vez') : tf('Dobrou {0} vezes', b); };
const rSvg = () => `<svg class="rtv" viewBox="0 0 170 250" aria-hidden="true">${[['l', 'M46 6h36v96H12V40z'], ['r', 'M88 6h36l34 34v62H88z'], ['', 'M12 108h146v96l-34 40H46l-34-40z'], ['m', 'M76 34h18v44H76z'], ['x2', 'M4 116h12v34H4z'], ['x1', 'M4 156h12v34H4z']].map(([k, d]) => `<path data-rp="${k}" d="${d}" class="${k ? rSt(k) : ''}"/>`).join('')}</svg>`;
const rStat = () => { const m = TS.rt, n = m ? rFeitos(m) : 0, b = m ? MSB.filter(([k]) => m.bad[k]) : []; return `${tile4('mouse', 'CLIQUES POR SEGUNDO', ...rCpsH()).replace('<div class="card', '<div id="rcps" class="card')}${tile4('check', 'TESTADOS', `${n} / ${MSB.length}`, n === MSB.length ? 'Todos funcionaram' : 'O seu mouse não tem os laterais? Ignore os dois')}${tile4('warn', 'CLIQUES DOBRADOS', b.reduce((s, [k]) => s + m.bad[k], 0), b.length ? b.map(x => tr(x[1])).join(', ') : 'Botão que dobra sozinho aparece aqui')}${tile4('gauge', 'RESPOSTA', S.mhz ? tf('cerca de {0} Hz', S.mhz) : '—', S.mhz ? 'Vezes por segundo que ele responde' : 'Use o teste de taxa, aqui embaixo')}`; };
const rCpsH = () => { const m = TS.rt, n = m ? rCps(m, performance.now()) : 0; return [String(n), m && m.rec ? tf('Recorde: {0}', m.rec) : tr('Clique o mais rápido que puder')]; };
const ratoP = () => { const on = !!TS.rt; return `<div class="card bl kbc rat st ${on ? 'on' : ''}" id="rat"><div class="mch"><div><h3>${on ? 'Aperte cada botão aqui dentro' : 'Algum botão falhando?'}</h3><p class="sub1">${on ? 'Clique com calma para achar botão que dobra sozinho. Clique rápido para medir os cliques por segundo.' : 'Clique em Começar e aperte cada botão do mouse dentro deste quadro.'}</p></div><span class="lab"><button class="btn ${on ? 'alt' : ''}" id="${on ? 'rtx' : 'rtg'}">${on ? 'Parar' : 'Começar'}</button></span></div><div class="rtb">${rSvg()}<div class="rtls">${MSB.map(([k, n]) => `<div data-rl="${k}" class="${rSt(k)}"><b>${n}</b><span>${rCont(k)}</span><em>${rDiz(k)}</em></div>`).join('')}</div></div></div><div class="g4 stcs" id="rst">${rStat()}</div>${mBox()}${tsTips([['info', 'O clique dobrou sozinho?', 'Teste de novo, com cliques calmos. Se repetir, o botão pode estar gasto. Em alguns mouses, dá para aumentar o filtro do clique na aba Mouse.']])}`; };
TST.splice(3, 0, ['mouse', 'Mouse', 'mouse', '239,43,54']); TSP.mouse = ratoP;
const rPinta = k => { if (!k) return; const s = rSt(k), p = document.querySelector(`[data-rp="${k}"]`), l = document.querySelector(`[data-rl="${k}"]`), q = $('#rst'); if (p) p.setAttribute('class', s + (TS.rt.dn.has(k) ? ' dn' : '')); if (l) { l.className = s; l.children[1].textContent = rCont(k); l.children[2].textContent = rDiz(k); } if (q) { q.innerHTML = rStat(); i18n(q); q.querySelectorAll('.st').forEach(e => e.classList.add('np')); } };
const rConta = () => { const q = $('#rcps'); if (!q) return; const [a, b] = rCpsH(); if (q.children[1].textContent !== a) q.children[1].textContent = a; if (q.children[2].textContent !== b) q.children[2].textContent = b; };
let rTic = null;
function rPara() { clearInterval(rTic); if (!TS.rt) return; TS.rt = null; if (!TS.mic && !TS.tk) S.tsOn = 0; }
const rComeca = () => { TS.rt = rNovo(); S.tsOn = 1; redraw('test'); clearInterval(rTic); rTic = setInterval(() => { if (!TS.rt) return clearInterval(rTic); rVe(TS.rt, performance.now()).forEach(rPinta); rConta(); }, 100); };
// só vale o que é apertado dentro do quadro, para o menu e o Parar continuarem funcionando. Os outros botões contam em qualquer lugar da aba
const dentro = e => { const q = e.target.closest && e.target.closest('#rat'); return !!q && !e.target.closest('button'); }, rVale = () => TS.rt && page === 'test' && !document.querySelector('.mdl.on');
window.addEventListener('mousedown', e => { if (!rVale()) return; if (e.button === 0 && !dentro(e)) return; e.preventDefault(); rPinta(rDesce(TS.rt, e.button, e.timeStamp)); rConta(); }, true);
window.addEventListener('mouseup', e => { if (!rVale()) return; if (e.button === 0 && !TS.rt.dn.has('l')) return; if (e.button) e.preventDefault(); rPinta(rSobe(TS.rt, e.button, e.timeStamp)); }, true);
for (const ev of ['auxclick', 'contextmenu']) window.addEventListener(ev, e => { if (rVale()) e.preventDefault(); }, true); // sem menu do botão direito nem voltar pela lateral durante o teste
window.addEventListener('wheel', e => { if (!rVale() || !dentro(e)) return; e.preventDefault(); rPinta(rRoda(TS.rt, e.deltaY)); }, { capture: true, passive: false });
window.addEventListener('blur', () => { if (TS.rt) { const l = [...TS.rt.dn]; TS.rt.dn.clear(); l.forEach(rPinta); } });
document.addEventListener('click', e => { if (e.target.closest('#rtg')) return rComeca(); if (e.target.closest('#rtx')) { rPara(); redraw('test'); } });

// ---------- internet em uso ----------
const OCT = { ok: ['O seu ping aguentou', 'Com esse uso, o ping quase não mudou.', 'g'], down: ['Baixar faz o seu ping subir', 'Durante o download, o ping subiu {0} ms.', 'y'], up: ['Enviar faz o seu ping subir', 'Durante o envio, o ping subiu {0} ms.', 'y'], both: ['A internet em uso faz o seu ping subir', 'Baixando ou enviando, o ping subiu até {0} ms.', 'y'] };
const OCD = { down: 'Pause os downloads enquanto joga ou limite a velocidade deles no roteador.', up: 'Pause o envio enquanto joga ou limite a velocidade dele no roteador.', both: 'Pause downloads e envios enquanto joga. Se o roteador tiver a opção SQM ou QoS, ligue.' };
const ocPerde = r => [r.down, r.up].some(x => x && x.loss - r.livre.loss >= 5), ocTxt = r => r.code !== 'ok' && r.sobe < 30 && ocPerde(r) ? tr('Com a internet em uso, uma parte dos dados se perdeu no caminho.') : tf(OCT[r.code][1], r.sobe);
const ocBar = (n, x, top, livre) => { const p = x ? Math.max(1.5, Math.min(100, x.med / top * 100)) : 0, al = x && livre && x.med - livre.med >= 30; return `<div class="${al ? 'al' : ''}"><b>${n}</b><div class="tr"><i style="width:${p.toFixed(1)}%"></i></div><span>${x ? nMs(x.med) : '—'}</span><em>${!livre ? '' : !x ? tr('Não testado') : x.loss ? tf('{0}% de perda', x.loss) : tf('a {0} Mb/s', x.mb)}</em></div>`; };
const ocVe = (n, v, k) => `<div class="${k >= 1 ? 'fim' : ''}"><b>${n}</b><div class="tr"><i style="width:${Math.round(k * 100)}%"></i></div><span>${v} Mb/s</span><em>${k >= 1 ? tr('Pronto') : ''}</em></div>`;
const ocBox = () => {
  const r = S.oc, run = S.ocr, v = r && OCT[r.code], top = r ? Math.max(100, ...[r.livre, r.down, r.up].map(x => x ? x.med : 0)) : 100, go1 = `<button class="btn alt" id="ocgo">${r ? 'Testar de novo' : 'Começar'}</button>`, h = '<h3 class="gh">Com a internet em uso</h3>';
  if (run && run.st === 'livre') return `${h}<div class="ocv"><div><b>Medindo o ping com a internet livre...</b><p>Não baixe nem envie nada por alguns segundos.</p></div><button class="btn alt" id="nstop">Parar</button></div>`;
  if (run) return `${h}<div class="ocb">${ocVe('Baixando', run.d, run.nd)}${ocVe('Enviando', run.u, run.nu)}</div><div class="ocv"><div><b>Agora use a internet</b><p>Baixe um jogo e mande um arquivo grande para a nuvem. Pode ser um só. A barra enche quando o programa já mediu o bastante.</p></div><button class="btn alt" id="nstop">Parar</button>${run.tem ? '<button class="btn" id="ocfim">Ver resultado</button>' : ''}</div>`;
  if (!v) return `${h}<div class="ocv"><div><b>O lag só aparece quando alguém usa a internet?</b><p>O programa mede o ping com a internet livre e depois enquanto você baixa ou envia algo. Ele só observa: não baixa nem envia nada.</p></div>${go1}</div>`;
  return `${h}<div class="ocb">${ocBar('Internet livre', r.livre, top)}${ocBar('Baixando', r.down, top, r.livre)}${ocBar('Enviando', r.up, top, r.livre)}</div><div class="ocv"><div><b>${v[0]}</b><p>${ocTxt(r)}${OCD[r.code] ? ' ' + tr(OCD[r.code]) : ''}${r.ar ? ' ' + tr('A demora já aparece até o roteador, então o Wi-Fi pesa. Teste no cabo.') : ''}</p><small>${when(r.t)}</small></div>${go1}</div>`;
};
{ const antes = PG.net; PG.net = () => antes() + (S.nrun ? '' : `<div class="card sgr st mtop" id="ocb">${ocBox()}</div>`); }
const ocPinta = () => { const b = $('#ocb'); if (page !== 'net' || !b) return; b.innerHTML = ocBox(); i18n(b); };
async function ocGo() {
  if (S.nrun || S.ocr) return; S.ocr = { st: 'livre' }; ocPinta(); const r = await api.netLoad().catch(() => null); S.ocr = null;
  if (r && r.ok) S.oc = r.res; else if (!r || !r.cancel) toast((r && r.err) || 'O teste falhou.', 'err'); ocPinta();
}
api.onNetLoad(d => { if (S.ocr) { S.ocr = d; ocPinta(); } });
document.addEventListener('click', e => { if (e.target.closest('#ocgo')) ocGo(); if (e.target.closest('#ocfim')) api.netEnd(); });
{ const antes = go; go = function (p) { const r = antes(p); if (p === 'net' && S.oc === undefined) { S.oc = null; api.netLast().then(o => { if (o && OCT[o.code]) { S.oc = o; ocPinta(); } }).catch(() => {}); } return r; }; }
