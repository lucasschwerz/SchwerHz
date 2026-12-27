// pedido.js - 1.6.0: confere o que a aba pede antes de abrir o treino. Só passa o que está aqui, dentro do limite. Testado em test/.
const CENAS = require('./cenas');
const n = (v, a, b, p) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : p; }, um = (v, l, p) => l.includes(v) ? v : p, txt = (v, m) => typeof v === 'string' ? v.replace(/[<>&"]/g, '').slice(0, m) : '';
module.exports = o => {
  if (!o || typeof o !== 'object') return null; const seq = (Array.isArray(o.seq) ? o.seq : []).filter(i => typeof i === 'string' && Object.hasOwn(CENAS.POR, i)).slice(0, 12), grau = Number(o.grau); if (!seq.length || !(grau > 0) || grau > 5) return null;
  const m = o.mira && typeof o.mira === 'object' ? o.mira : {}, ac = Array.isArray(o.acento) && o.acento.length === 3 ? o.acento.map(v => Math.round(n(v, 0, 255, 168))) : [168, 85, 247];
  return { seq, grau, lang: um(o.lang, ['pt', 'en', 'es'], 'pt'), acento: ac, onac: /^#[0-9a-f]{3,6}$/i.test(o.onac || '') ? o.onac : '', nv: Math.round(n(o.nv, 0, 2, 1)), dur: um(Number(o.dur), [30, 60], 30), fov: n(o.fov, 50, 130, 103), cor: um(o.cor, ['ciano', 'coral', 'verde', 'amarelo', 'rosa', 'branco'], 'ciano'), amb: um(o.amb, ['noite', 'estudio', 'dia'], 'noite'), vol: n(o.vol, 0, 1, .6), livre: o.livre !== false, leve: !!o.leve, med: !!o.med, calmo: !!o.calmo, mira: { g: um(m.g, ['cs2', 'val', 'cruz', 'ponto'], 'cruz'), c: /^[A-Za-z0-9;.]{1,400}$/.test(m.c || '') ? m.c : '' }, linha: txt(o.linha, 160) };
};
