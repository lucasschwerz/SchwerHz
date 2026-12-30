// intro.js - fim da abertura: o logo voa até o menu, exatamente em cima do de verdade, o nome sai de trás dele e o app aparece. INTRO: quando o desenho termina, em ms
const INTRO = 1300;
try { if (localStorage.getItem('lbIntro') === '0') document.getElementById('splash').remove(); } catch {} // desligada em Configurações > Aparência
function introSai() {
  const s = document.getElementById('splash'); if (!s) return; const a = s.querySelector('.spm'), lg = document.querySelector('.logo .lgm'), wm = document.querySelector('.logo .wm');
  if (document.documentElement.classList.contains('calm') || document.hidden || !a || !lg || !lg.getBoundingClientRect().width) return s.remove(); // animações desligadas: abre direto
  const A = a.getBoundingClientRect(), L = lg.getBoundingClientRect(), V = lg.viewBox.baseVal, k = Math.min(L.width / V.width, L.height / V.height);
  const x = L.left + (L.width - V.width * k) / 2 - V.x * k, y = L.top + (L.height - V.height * k) / 2 - V.y * k, D = 620;
  lg.style.visibility = 'hidden'; const fim = () => { lg.style.visibility = ''; s.remove(); }; setTimeout(fim, D + 400); // se a animação for cortada, o menu volta do mesmo jeito
  a.animate({ transform: ['none', `translate(${x - A.left}px,${y - A.top}px) scale(${k / (A.width / 100)})`] }, { duration: D, easing: 'cubic-bezier(.62,.02,.12,1)', fill: 'forwards' }).onfinish = fim;
  s.style.pointerEvents = 'none'; s.animate({ opacity: [1, 0] }, { duration: 420, delay: 120, easing: 'ease-out', fill: 'forwards', pseudoElement: '::before' });
  const sobe = { duration: 520, easing: 'cubic-bezier(.16,.84,.28,1)', fill: 'backwards' }, m = document.getElementById('main'); if (m) m.animate({ opacity: [0, 1], translate: ['0 18px', '0 0'] }, { ...sobe, delay: 200 });
  if (wm) wm.animate({ opacity: [0, 1], translate: ['-14px 0', '0 0'] }, { ...sobe, duration: 360, delay: 540 });
  document.querySelectorAll('#nav>*').forEach((e, i) => e.animate({ opacity: [0, 1], translate: ['-10px 0', '0 0'] }, { ...sobe, duration: 360, delay: 230 + Math.min(i, 26) * 11 }));
}
