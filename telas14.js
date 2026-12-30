// telas14.js - 1.6.3: a tela inicial. Diz o que segura o jogo neste PC, com o valor de agora e o botão que resolve, e só afirma o que conseguiu ler.
const hmSkip = () => stGet().skip || {}, hmMons = () => { const l = mons(), p = l.find(m => m.main); return l.map(m => m.skip || (p && m !== p) ? { ...m, low: false } : m); }, hmMain = () => mons().find(m => m.main) || mons()[0] || null;
// o jogo roda no monitor principal, então só ele conta. Programa leve em segundo plano é para conferir, não é defeito
const hmBusy = () => Math.min(100, ((S.detF && S.detF.cpu) || []).filter(x => x.p >= 4).reduce((s, x) => s + x.p, 0));
const hmTh = () => S.detF ? FPS.thieves({ ...S.detF, mons: hmMons(), hz: S.mhz }, prof()).filter(x => !(S.detF.play && ['cpu', 'ram'].includes(x.id))).map(x => x.id === 'cpu' && x.lv === 'bad' && hmBusy() < 20 ? { ...x, lv: 'warn' } : x).concat(sisTh()) : [];
const hmPlan = () => String((S.detF && S.detF.plan) || '').slice(0, 8).toLowerCase(), hmFast = () => /^(8c5e7fda|e9a42b02|7c1b5e30)$/.test(hmPlan()), hmMax = () => /^ded574b5/i.test(String((S.detF && S.detF.ov) || ''));
const hmPlanN = () => ({ '381b4222': 'Equilibrado', '8c5e7fda': 'Alto desempenho', a1841308: 'Economia', e9a42b02: 'Desempenho máximo', '7c1b5e30': 'SchwerHz' })[hmPlan()] || (hmPlan() ? 'Outro plano' : '');
// ajustes que rendem neste PC e estão desligados. O que o Windows não informou não conta, e outro plano de alto desempenho também serve
const hmTw = () => !S.tst ? [] : fpsPack().ids.filter(i => S.tst[i] === false && !twOk(i) && !(S.tcp && S.tcp[i]) && S.tweaks.some(t => t.id === i) && !(i === 'ultimate' && hmFast()));
const hmFind = () => ACH.home({ th: hmTh(), tw: S.detF ? hmTw() : [], health: S.hres && S.hres.items, skip: hmSkip(), power: prof().power });

// o valor de agora, em destaque, e o que ele deveria ser: [grande, pequeno, título, explicação]
const HM1 = {
  hz: () => { const m = hmMons().find(x => x.low); return [m.cur + ' Hz', tf('a tela aceita {0}', m.max), 'Monitor abaixo da taxa máxima', tf('O jogo pode fazer 300 quadros, mas você só vê {0}.', m.cur)]; },
  dvr: () => ['Gravando', 'o tempo todo', 'O Windows grava os seus jogos', 'Ele guarda os últimos minutos o tempo todo e ocupa a placa de vídeo.'],
  steam: () => ['Gravando', 'pela Steam'], nv: () => ['Gravando', 'pela NVIDIA'],
  plan: () => [hmPlanN(), hmBest()], cable: () => ['Placa-mãe', 'onde o cabo está'], unplug: () => ['Na bateria', 'fora da tomada'],
  xmp: () => [S.detF.mem.run + ' MHz', tf('a memória aceita {0}', S.detF.mem.rated)], ram: () => [S.detF.ram.pct + '%', 'da memória em uso'],
  cpu: () => [hmBusy() + '%', 'usado por programas', 'Programas pesando no processador', esc(S.detF.cpu.filter(x => x.p >= 4).slice(0, 3).map(x => x.n).join(', ')) + '.'], pcie: () => [tf('{0} vias', S.detF.pcie.cur), tf('a placa aceita {0}', S.detF.pcie.max)],
  mouse: () => [S.mhz + ' Hz', 'taxa do mouse'], space: () => [Math.floor(S.detF.disk.free / 2 ** 30) + ' GB', 'livres no disco do Windows'], page: () => ['Desligada', 'memória virtual'], stability: () => ['Erros', 'de hardware'],
  'tw:gamemode': () => ['Desligado', 'Modo de Jogo', 'O Modo de Jogo está desligado', fpsPack().why.gamemode],
  'tw:nvidia': () => ['Padrão', 'perfil da NVIDIA', 'O driver da NVIDIA está no padrão', 'Ele pode baixar o clock da placa para economizar energia no meio da partida.'],
  'tw:bgrec': () => HM1.dvr(),
};
const hmBest = () => { const p = prof(); return p.power === 'ultimate' ? 'o certo é o SchwerHz' : FPS.plain(p.kind) || hmPlan() !== '381b4222' ? 'o certo é o Equilibrado' : 'falta o Melhor desempenho'; };
const hmPmode = () => { const p = prof(); return FPS.plain(p.kind) ? 'No seu Ryzen de dois chips, o Equilibrado mantém o jogo no chip certo.' : p.kind === 'hyb' ? 'No seu Intel, o Equilibrado com "Melhor desempenho" manda o jogo para os núcleos rápidos.' : 'No notebook, este modo rende mais com o carregador ligado.'; };
const hmVal = i => i.tw === prof().power ? [hmPlanN() || 'Outro plano', hmBest(), 'Plano de energia', i.tw === 'ultimate' ? 'No plano atual, o processador pode baixar o clock na partida. O ganho costuma ser pequeno.' : hmPmode()] : HM1[i.id] ? HM1[i.id]() : ['—', ''];
const hmBtn = (i, first) => {
  const k = first ? '' : 'alt'; if (i.id === 'hz') { const m = hmMons().find(x => x.low); return `<button class="btn ${k} sm" data-monh="${m.max}" data-mond="${esc(m.dev)}">${tf('Usar {0} Hz', m.max)}</button>`; }
  if (i.fix) return `<button class="btn ${k} sm" data-hmfx="${i.id}">${i.fix.t || (i.tw === 'bgrec' || i.id === 'dvr' ? 'Desligar' : i.tw === prof().power || i.id === 'plan' ? 'Trocar' : 'Ativar')}</button>`;
  return i.how ? `<button class="btn alt sm" data-hmhow="${i.id}" aria-expanded="${S.hmHow === i.id}">Como resolver</button>` : '<span></span>';
};
const hmRow = (i, first) => { const v = hmVal(i); return `<div class="hmr"><div class="hmv"><b>${esc(v[0])}</b><small>${esc(v[1] || '')}</small></div><div class="hmt"><h3>${v[2] || TX(i.t)}</h3><p>${v[3] || TX(i.d)}</p>${S.hmHow === i.id && i.how ? `<p class="hmh">${TX(i.how)}</p>` : ''}</div>${hmBtn(i, first)}<button class="ib hmx" data-hmx="${i.id}" title="Deixar assim" aria-label="Deixar assim">${ico('close')}</button></div>`; };

// tudo certo: os três fatos que mais pesam, com o que foi lido de verdade
const hmFacts = () => {
  const m = hmMain(), f = S.detF || {}, sk = hmSkip(), leave = 'Você preferiu deixar assim.', none = 'O Windows não informou.', rec = f.dvr === 1 ? ['Ligada', leave] : f.nv === 1 ? ['Replay da NVIDIA', 'Ele grava o tempo todo, com um custo pequeno.'] : f.steam && f.steam.mode === 1 ? ['Pela Steam', leave] : f.dvr === 0 ? ['Desligada', 'A placa de vídeo fica só com o jogo.'] : null;
  const pw = !hmPlan() ? null : hmFast() ? [hmPlanN(), 'O processador não baixa o clock na partida.'] : twOk(prof().power) ? [hmMax() ? 'Melhor desempenho' : hmPlanN(), 'O modo certo para o seu processador.'] : [hmPlanN(), sk['tw:' + prof().power] || sk.plan ? leave : 'Sem problema para jogar.'];
  return [['Monitor', m ? [m.cur + ' Hz', m.low ? leave : 'Na taxa máxima que a sua tela aceita.'] : null], ['Gravação', rec], ['Energia', pw]].map(([t, v]) => ({ t, v: v || ['—', none], ok: !!v }));
};
const hmCpu = n => String(n || '').replace(/\((R|TM|C)\)/gi, '').replace(/\b(AMD|Intel|CPU|Processor)\b/g, '').replace(/@.*$/, '').replace(/\b\d+-Core\b/i, '').replace(/with Radeon.*$/i, '').replace(/\s+/g, ' ').trim();
const hmSpec = () => { const s = S.sys || {}, m = hmMain(), a = [String(s.gpu || '').replace(/^(NVIDIA|AMD|Intel(\(R\))?) /, ''), hmCpu(s.cpu)].filter(Boolean).map(esc); return m && a.length === 2 ? tf('{0}, {1} e monitor de {2} Hz', a[0], a[1], m.low ? m.max : m.cur) : a.join(', '); };
const hmWhen = () => { const n = S.detT ? Math.floor((Date.now() - S.detT) / 60000) : 0; return !S.detT ? '' : n < 1 ? tr('Conferido agora') : n < 60 ? tf('Conferido há {0} min', n) : tr('Conferido há mais de 1 hora'); };

// ajustes para jogar, em quatro grupos
const hmGr = () => fpsG().list.map(g => ({ ...g, l: g.ids.filter(i => S.tweaks.some(t => t.id === i) && !(S.tcp && S.tcp[i])) }));
const HMN = { ultimate: 'Plano de energia', pmode: 'Modo de energia', nvidia: 'Perfil da NVIDIA', bgrec: 'Sem gravação ao fundo', gamemode: 'Modo de Jogo', transp: 'Sem transparência', visualfx: 'Sem efeitos visuais', storebg: 'Apps da loja parados', widgets: 'Sem widgets', mouse: 'Mouse sem aceleração', winmode: 'Janela com menos atraso', usbsusp: 'USB sempre acordado', hags: 'Agendamento de GPU', memint: 'Sem Isolamento de Núcleo' };
const hmOn = i => twOk(i);
const hmAdj = () => {
  const G = hmGr(), use = G.slice(0, 3).flatMap(g => g.l), on = use.filter(hmOn).length;
  return `<section class="card hma st"><div class="hmah"><div><h2>Ajustes para jogar</h2><span>${S.tst ? tf('{0} de {1} ligados', on, use.length) : tr('Lendo...')}</span></div>${S.tst && on < use.length ? '<button class="btn alt sm" id="rec">Ver e ativar</button>' : ''}</div><div class="hmg">${G.map(g => `<div><h3>${g.t}<em>${!S.tst ? '' : g.k === 'voce' ? '' : `${g.l.filter(hmOn).length}/${g.l.length}`}</em></h3><small>${g.d}</small><ul>${g.l.map(i => `<li><button data-hma="${i}" class="${hmOn(i) ? 'on' : ''}" aria-pressed="${hmOn(i)}">${HMN[i]}</button></li>`).join('')}</ul></div>`).join('')}</div></section>`;
};
const hmLive = () => {
  const L = liveS(), d = L.last || {}, tot = parseFloat((S.sys || {}).ram) || 0, r = (k, n, v, x) => `<div class="hml"><span>${n}</span><b><u data-hl="${k}">${v}</u><i data-hs="${k}">${x}</i></b><div class="hmp"><svg viewBox="0 0 240 40" preserveAspectRatio="none"><path data-sp="${k}" d="${sparkD(L[k])}"/></svg><em data-hd="${k}" style="top:${hmDot(L[k])}%"></em></div></div>`;
  return `<section class="card hmo st" aria-label="Uso agora">${r('gpu', 'Placa de vídeo', hmPc(d.gpu), S.hmTmp ? S.hmTmp + ' °C' : '')}${r('cpu', 'Processador', hmPc(d.cpu), '')}${r('ram', 'Memória', hmGB(d.ramUsed), tot ? tf('de {0} GB', Math.round(tot)) : '')}</section>`;
};
const hmPc = v => v == null ? '—' : v + '%', hmGB = v => v == null ? '—' : v.toFixed(1).replace('.', DEC()), hmDot = a => (100 - Math.min(100, a.length ? a[a.length - 1] : 0) * .9).toFixed(1);
// miras dos pros: menu pequeno em cima do botão, com os dois jogos
const hmPros = () => `<div class="hmpw${S.hmPro ? ' on' : ''}"><button data-hmpro aria-haspopup="menu" aria-expanded="${!!S.hmPro}">${ico('aim')}<span>Miras dos pros</span><svg class="hmpc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button>${S.hmPro ? hmProM() : ''}</div>`;
const hmProM = () => `<div class="hmp2" role="menu" aria-label="Miras dos pros"><button role="menuitem" data-hmgo="cs2"><span class="cs2i"></span><span>CS2</span></button><button role="menuitem" data-hmgo="val"><span class="cs2i vali"></span><span>VALORANT</span></button></div>`;
const hmProSet = (v, foco) => {
  if (!!S.hmPro === v) return; S.hmPro = v; const w = document.querySelector('.hmpw'); if (!w) return;
  const b = w.querySelector('[data-hmpro]'); w.classList.toggle('on', v); b.setAttribute('aria-expanded', v); w.querySelectorAll('.hmp2').forEach(m => v ? m.remove() : (m.classList.add('sai'), setTimeout(() => m.remove(), 130)));
  if (v) { w.insertAdjacentHTML('beforeend', hmProM()); w.lastElementChild.classList.add('abre'); i18n(w); }
  if (foco) (v ? w.querySelector('[data-hmgo]') : b).focus({ preventScroll: true });
};
document.addEventListener('keydown', e => {
  if (!S.hmPro || page !== 'home') return;
  if (e.key === 'Escape') return hmProSet(false, true);
  if (e.key === 'Tab') return hmProSet(false, true);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const o = [...document.querySelectorAll('.hmp2:not(.sai) button')]; e.preventDefault(); o[(o.indexOf(document.activeElement) + 1) % o.length].focus({ preventScroll: true }); }
});
const hmLinks = ok => `<div class="hmk st">${[ok ? ['go', 'sens', 'ruler', 'Converter sensibilidade'] : ['go', 'mira', 'alvo', 'Aquecer a mira'], null, ['go', 'clean', 'trash', 'Limpar temporários'], ['go', 'net', 'wifi', 'Testar a conexão']].map(x => { if (!x) return hmPros(); const [a, k, i, t] = x; return `<button data-${a}="${k}">${icoAba(k)}<span>${t}</span></button>`; }).join('')}</div>`;

PG.home = () => {
  const f = hmFind(), n = f.todo.length, run = S.hmB && !S.detF, bad = !S.detF && !S.hmB && S.hmErr, play = !S.detF && !S.hmB && !bad && S.hmGame, facts = hmFacts(), mis = facts.filter(x => !x.ok).map(x => tr(x.t)), ok = !run && !bad && !!S.detF && !n, st = play ? 'game' : run || (!S.detF && !bad) ? 'run' : bad ? 'bad' : n ? 'todo' : 'ok';
  const can = f.todo.some(i => i.tw || i.id === 'hz' || (i.fix && i.fix.k === 'tw')), many = f.todo.length > 4 && !S.hmAll, l = many ? f.todo.slice(0, 4) : f.todo, spec = hmSpec();
  const h = st === 'game' ? tf('{0} está aberto', esc(play)) : st === 'run' ? 'Conferindo o seu PC' : st === 'bad' ? 'Não deu para conferir o PC' : n ? (n === 1 ? '1 coisa segura o seu jogo' : tf('{0} coisas seguram o seu jogo', n)) : mis.length ? 'Nada encontrado até aqui' : S.nick || S.user ? tf('Pronto para jogar, {0}', esc(S.nick || S.user)) : 'Pronto para jogar';
  const p = ok && mis.length ? tf('O Windows não informou: {0}.', mis.join(', ')) : spec;
  const main = st === 'run' ? '' : st === 'game' ? '<button class="btn" data-hmre>Conferir mesmo assim</button>' : st === 'bad' ? '<button class="btn" data-hmre>Tentar de novo</button>' : n ? (can ? `<button class="btn" id="hmall">Ver e resolver</button>` : '') : `<button class="btn" data-go="mira">Aquecer a mira</button>`;
  const more = [many ? `<button class="lnk" data-hmmore>${f.todo.length - 4 === 1 ? 'Mostrar mais 1' : tf('Mostrar mais {0}', f.todo.length - 4)}</button>` : '', f.warn.length ? `<button class="lnk mut" data-gv="det">${f.warn.length === 1 ? '1 coisa para conferir com calma' : tf('{0} coisas para conferir com calma', f.warn.length)}</button>` : '', f.off.length ? `<button class="lnk mut" data-hmback>${f.off.length === 1 ? '1 item que você deixou assim' : tf('{0} itens que você deixou assim', f.off.length)}</button>` : ''].filter(Boolean).join('');
  const box = st === 'game' ? `<div class="hmw no"><b>A leitura espera o jogo fechar</b><span>Assim ela não pesa na sua partida. Quando ele fechar, o programa confere sozinho.</span></div>` : st === 'run' ? `<div class="hmw"><i></i><b>Lendo monitor, gravação, energia e memória</b><span>Leva alguns segundos. Nada muda no seu PC.</span></div>` : st === 'bad' ? `<div class="hmw no"><b>O Windows não respondeu à leitura</b><span>Os ajustes abaixo continuam funcionando. Se repetir, reinicie o PC e tente de novo.</span></div>`
    : n ? l.map((i, k) => hmRow(i, !can && !k)).join('') : `<div class="hmf">${facts.map(x => `<div><h3>${x.t}</h3><b>${esc(x.v[0])}</b><p>${x.v[1]}</p></div>`).join('')}</div>`;
  return `<div class="hm hm-${st}${l.length > 4 ? ' hm-all' : ''}"><header class="hmhd st"><div><h1>${h}</h1><p>${p || '&nbsp;'}</p></div><div class="hmac">${['run', 'bad', 'game'].includes(st) ? '' : `<button class="hmre" data-hmre title="Conferir de novo" ${S.hmB ? 'disabled' : ''}>${ico('refresh')}<span id="hmwh">${S.hmB ? tr('Conferindo...') : hmWhen()}</span></button>`}${main}</div></header>
<div class="hmm"><section class="card hmb st">${box}${more ? `<div class="hmft">${more}</div>` : ''}</section>${hmLive()}</div>${hmAdj()}${hmLinks(ok)}</div>`;
};

// ---------- leitura ----------
// confere sozinho no Início, no máximo a cada 10 minutos. Com um jogo aberto, espera ele fechar para não pesar na partida.
// Toda saída daqui deixa um resultado (leu, falhou ou há jogo aberto), e quem redesenha a tela nunca começa outra leitura.
const HM_LIM = 45000, hmOld = t => !t || Date.now() - t >= 6e5;
async function hmScan(force) {
  if (S.hmB || S.hscan || (!force && !(hmOld(S.detT) && hmOld(S.hmErr)))) return;
  const g = await api.gameGet().catch(() => null), play = (g && g.playing) || ''; if (S.hmB || S.hscan) return;
  if (play && !force) { if (S.hmGame !== play) { S.hmGame = play; hmDraw(); } return; }
  S.hmGame = ''; S.hmB = 1; S.hmErr = 0; hmDraw(); let lim;
  try {
    const all = async () => { if (!S.tst || force) await refreshState().catch(() => {}); return Promise.all([api.fpsScan().catch(() => null), api.monList(true).catch(() => null)]); };
    const r = await Promise.race([all(), new Promise(ok => { lim = setTimeout(ok, HM_LIM, null); })]), [f, m] = r || [];
    if (m && m.list) S.mon = m; if (f && f.ok) { const q = play ? null : await api.gameGet().catch(() => null); /* ao abrir o programa com o jogo já rodando, só agora dá para saber dele */ S.detF = { ...f, play: play || (q && q.playing) || '', mons: (m && m.list) || [] }; detCalc(); S.detT = Date.now(); } else S.hmErr = Date.now();
  } catch { S.hmErr = Date.now(); } finally { clearTimeout(lim); S.hmB = 0; hmDraw(); }
}
// mudou de situação (achou algo, ou ficou tudo certo): a entrada anima de novo. No resto, só troca o conteúdo
function hmDraw() { if (page !== 'home') return; const a = document.querySelector('.hm'), c = a && a.className; redraw('home'); const b = document.querySelector('.hm'); if (a && b && b.className !== c) b.querySelectorAll('.hmhd,.hmb').forEach(e => e.classList.remove('np')); }
let hmT = null;
async function hmTemp() { if (page !== 'home') { clearInterval(hmT); hmT = null; return; } if (document.hidden || !document.hasFocus() || prof().gv !== 'nv') return; const g = await api.gpuInfo().catch(() => null), e = $('[data-hs="gpu"]'); S.hmTmp = g && g.ok && g.temp > 0 ? g.temp : 0; if (e) e.textContent = S.hmTmp ? S.hmTmp + ' °C' : ''; }
const _plHm = paintLive; paintLive = function () {
  _plHm(); if (page !== 'home') return; const L = liveS(), d = L.last; if (!d) return;
  for (const [k, v] of [['gpu', hmPc(d.gpu)], ['cpu', hmPc(d.cpu)], ['ram', hmGB(d.ramUsed)]]) { const e = $(`[data-hl="${k}"]`), o = $(`[data-hd="${k}"]`); if (e) e.textContent = v; if (o) o.style.top = hmDot(L[k]) + '%'; }
  const w = $('#hmwh'); if (w && !S.hmB) w.textContent = hmWhen();
};
// só entrar no Início (ou o relógio, de 10 em 10 segundos) começa uma leitura. Redesenhar a tela também passa por aqui e não pode começar
const _goHm = go; go = function (p) { const nova = p !== page || !S.hmOn, r = (p !== 'home' && (S.hmPro = false), _goHm(p)); if (p === 'home') { S.hmOn = 1; if (nova) hmScan(); if (!hmT) { hmT = setInterval(() => { if (page === 'home' && !document.hidden && document.hasFocus()) hmScan(); hmTemp(); }, 10000); hmTemp(); } } return r; };

// ---------- ações ----------
async function hmFix(el, id) {
  const i = hmFind().todo.concat(hmFind().warn).find(x => x.id === id); if (!i || !i.fix) return; const k = i.fix;
  if (k.k === 'tw') { if (!S.tst) await refreshState(); const n = await reviewApply(el, tr(nOf(k.id)), [k.id], { why: fpsG().why }); if (n) await hmScan(true); return; }
  if (k.id === 'steam') { toast('Abrindo a Steam...'); return api.fpsOpen('steam'); } if (k.id === 'bios') return biosAna(true); if (await sisFix(k.id)) await hmScan(true);
}
// resolve em ordem: primeiro a lista de ajustes, que a pessoa confere, e depois o monitor, que volta sozinho se ela não confirmar
async function hmAll(el) {
  const f = hmFind().todo, tw = f.some(i => i.tw || (i.fix && i.fix.k === 'tw')), z = f.some(i => i.id === 'hz') && hmMons().find(m => m.low); let n = 0;
  if (tw) { n = await applyRecommended(el, z ? { intro: tf('Depois desta lista, o monitor passa para {0} Hz. Se a imagem sumir, ele volta sozinho.', z.max) } : {}); if (!n) return; }
  if (z) { const b = document.createElement('button'); b.dataset.monh = z.max; b.dataset.mond = z.dev; await monGo(b); }
  if (n) await hmScan(true);
}
async function hmTweak(el, id) {
  const t = S.tweaks.find(x => x.id === id); if (!t) return; if (!S.tst) await busy(el, refreshState);
  if (['hags', 'memint'].includes(id)) { const w = fpsG().why[id]; if (await modal({ title: t.n, html: `<p>${esc(tr(w))}</p>${riskHtml(t)}`, ok: 'Abrir na aba Hardware', cancel: 'Fechar' })) { S.hwt = CAT.HW.gpu.flat().includes(id) ? 'gpu' : 'cpu'; go('hw'); } return; }
  if (!hmOn(id)) return reviewApply(el, tr(nOf(id)), [id], { why: fpsG().why });
  if (S.tst[id] !== true) return modal({ title: t.n, html: '<p>O Windows já vem com ele ligado, e o seu PC está assim. Não precisa fazer nada.</p>', ok: 'Entendi', single: true });
  if (await modal({ title: t.n, html: riskHtml(t), ok: 'Desligar', cancel: 'Fechar' })) { const x = document.createElement('div'); x.dataset.id = id; await toggleTweak(x); hmDraw(); }
}
document.addEventListener('click', async e => {
  const c = s => e.target.closest(s); let el;
  if (el = c('[data-hmfx]')) return hmFix(el, el.dataset.hmfx); if (el = c('#hmall')) return hmAll(el); if (el = c('[data-hma]')) return hmTweak(el, el.dataset.hma);
  if (c('[data-hmre]')) return hmScan(true); if (c('[data-hmmore]')) { S.hmAll = 1; return hmDraw(); }
  if (el = c('[data-hmhow]')) { S.hmHow = S.hmHow === el.dataset.hmhow ? '' : el.dataset.hmhow; return hmDraw(); }
  if (el = c('[data-hmx]')) { const i = el.dataset.hmx; if (i === 'hz') { const m = hmMons().find(x => x.low); if (m) S.mon = await api.monSkip(m.dev); } else stSet({ skip: { ...hmSkip(), [i]: 1 } }); toast('Certo, fica como está'); return hmDraw(); }
  if (c('[data-hmback]')) { stSet({ skip: {} }); return hmDraw(); }
  if (c('[data-hmpro]')) return hmProSet(!S.hmPro, true);
  if (el = c('[data-hmgo]')) { S.hmPro = false; if (el.dataset.hmgo === 'cs2') { S.c2 = 'mira'; return go('cs2'); } go('val'); const m = $('#main'); let y = 0; for (let e = $('[data-mbx="val"]'); e && e !== m; e = e.offsetParent) y += e.offsetTop; m.scrollTop = Math.max(0, y - 16); return; } // offsetTop não conta o deslize da entrada
  if (S.hmPro) hmProSet(false); // clicou fora
});
