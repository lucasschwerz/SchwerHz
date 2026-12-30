// telas16.js - cartão do PC, na Análise do PC: desenha a imagem aqui mesmo, sem enviar nada. As contas ficam em pecas.js.
const cartFaixa = () => `<div class="card bl pn st crs"><div><h3>Cartão do PC</h3><p class="sub1">Uma imagem com as suas peças e o nível delas para jogos, para postar ou mandar para um amigo.</p></div><button class="btn alt" id="crgo">${ico('copy')}Criar cartão</button></div>`;
const CART_LIM = { igual: 'Peças equilibradas: nenhuma segura a outra.', gpu: 'A placa de vídeo é o que limita primeiro.', cpu: 'O processador é o que limita primeiro.', ram: 'A memória é o que limita primeiro.' }, CART_NV = ['', 'Básico', 'Bom', 'Forte', 'Muito forte'];
// o que vai no cartão, a partir do que o programa já leu
function cartDados(s, mons, txt) {
  const p = FPS.profile(s), l = mons || [], m = l.find(x => x.main) || l[0] || {}, gb = PECAS.ramGB(s.ram);
  const a = PECAS.avalia({ gpu: p.gpu, cpu: s.cpu, lap: p.lap, ram: gb, pentes: s.memMods, tipo: s.memType, w: m.w, h: m.h }, PECAS.parse(txt));
  return { gpu: PECAS.curtoG(p.gpu) || '—', cpu: PECAS.curtoC(s.cpu) || '—', ram: gb ? gb + ' GB' : '—', hz: m.cur ? m.cur + ' Hz' : '—', win: (String(s.os || '').match(/Windows (\d+)/) || [])[1], a };
}
async function cartPinta(cv, d, logo) {
  const g = cv.getContext('2d'), F = '"Archivo Titulo"', T = '"Segoe UI Variable Text","Segoe UI",sans-serif', a = d.a, sabe = a.comp > 0, y0 = sabe ? 0 : 120, im = new Image(); cv.width = 1080; cv.height = 1350;
  await Promise.all([document.fonts.load(`700 100px ${F}`), new Promise((r, x) => { im.onload = r; im.onerror = () => x(new Error('logo')); im.src = logo; })]);
  const t = (s, x, y, px, o = {}) => { const f = z => `${o.b ? 700 : 400} ${z}px ${o.b ? F : T}`; let z = px; g.fillStyle = o.c || '#a0a0a8'; g.textAlign = o.r ? 'right' : 'left'; do { g.font = f(z); g.letterSpacing = (o.b ? -.02 * z : 0) + 'px'; } while (g.measureText(s).width > (o.w || 912) && (z -= 2) > 12); g.fillText(s, x, y); };
  const L = (x, y, w, h, c = '#26262a') => { g.fillStyle = c; g.fillRect(x, y, w, h); }, W = '#f4f4f5';
  g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, 1080, 1350); g.drawImage(im, 64, 64, 104 * 509 / 140, 104); t(tr('O meu PC'), 996, 128, 30, { r: 1 });
  t(tr('Placa de vídeo'), 84, 260 + y0, 30); t(d.gpu, 84, 372 + y0, 112, { b: 1, c: W }); t(tr('Processador'), 84, 472 + y0, 30); t(d.cpu, 84, 567 + y0, 92, { b: 1, c: W });
  L(84, 644 + y0, 912, 2); L(84, 804 + y0, 912, 2); [[tr('Memória'), d.ram, 84], [tr('Monitor'), d.hz, 426], [tr('Sistema'), d.win ? 'Win ' + d.win : 'Windows', 730]].forEach(([n, v, x], i) => { if (i) L(x - 38, 644 + y0, 2, 160); t(n, x, 704 + y0, 28, { w: 262 }); t(v, x, 764 + y0, 50, { b: 1, c: W, w: 262 }); });
  if (sabe) {
    g.fillStyle = '#ef2b36'; g.beginPath(); [[84, 867], [952, 867], [996, 911], [996, 1103], [128, 1103], [84, 1059]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); L(540, 909, 2, 148, 'rgba(255,255,255,.28)');
    [[tr('Jogos competitivos'), a.comp, 136], [tf('Jogos pesados em {0}', a.tela), a.pes, 594]].forEach(([n, v, x]) => { t(n, x, 940, 29, { c: '#fff', w: 352 }); t(tr(CART_NV[v]), x, 1009, 58, { b: 1, c: '#fff', w: 352 }); for (let i = 0; i < 4; i++) L(x + i * 90, 1047, 82, 10, i < v ? '#fff' : 'rgba(0,0,0,.24)'); });
    t(tr(a.motivo === 'pente' ? 'Só um pente de memória: com dois iguais, o processador rende mais.' : CART_LIM[a.limita]), 84, 1158, 27);
  }
  L(84, 1199, 912, 2); t(tr(sabe ? 'Estimativa pelas peças, sem medir FPS' : 'Grátis para Windows'), 84, 1258, 28, { w: 680 }); t('@schwerhz', 996, 1258, 28, { r: 1 });
}
async function cartAbre(b) {
  const r = await busy(b, async () => { if (!(S.mon && S.mon.list && S.mon.list.length)) await monLoad(); return api.cardGet().catch(() => null); }); if (!r || !r.ok) return toast('Não foi possível concluir.', 'err');
  const d = cartDados(S.sys || {}, S.mon && S.mon.list, r.txt), cv = document.createElement('canvas'); cv.className = 'crv'; try { await cartPinta(cv, d, r.logo); } catch { return toast('Não foi possível concluir.', 'err'); }
  const img = cv.toDataURL('image/png'), m = ovl(`<h3>Cartão do PC</h3><p>${d.a.comp ? 'O nível é uma estimativa pelas peças, com base em testes publicados pelo Tom\'s Hardware e pela Notebookcheck. Nada é enviado.' : 'Uma das suas peças ainda não está na lista, então o cartão sai sem o nível. Nada é enviado.'}</p>`, [
    { t: 'Fechar', cls: 'alt', esc: 1, f: () => m.close() }, { t: 'Copiar', cls: 'alt', f: async () => say(await api.cardCopy(img).catch(() => null), 'Imagem copiada. Cole onde quiser.') },
    { t: 'Salvar imagem', f: async () => { const x = await api.cardSave(img).catch(() => null); if (!x || !x.cancel) say(x, 'Imagem salva.'); } }]);
  m.el.querySelector('.mb').append(cv);
}
document.addEventListener('click', e => { const b = e.target.closest('#crgo'); if (b) cartAbre(b); });
