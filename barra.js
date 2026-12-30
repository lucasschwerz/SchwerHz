// barra.js - barra lateral: a ordem das abas, os ícones dela e o que fica embaixo (Restaurar e Configurações)
// Windows = o que se mexe no sistema; PC = peças e rede; Restaurar desce para junto das Configurações, porque é a saída de emergência
const BARRA = [['', ['home', 'health']], ['', ['cs2', 'val']], ['Jogar', ['games', 'sens', 'mouse', 'test', 'mira']], ['Windows', ['opt', 'clean', 'start', 'apps', 'utils']], ['PC', ['hw', 'bios', 'drivers', 'net']]], EMB = ['rest', 'cfg'];
// desenhados com os ângulos do logo (retos e cortados), ponta reta. Hexágono inteiro só na porca das Configurações
const BI = {
  home: 'M4 10.6 12 4l8 6.6V20h-5.5v-6h-5v6H4z', health: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M6 12.5h3l2-4.5 2.5 8 1.7-3.5H18',
  games: 'M6.5 6.5h11L21 18.5h-3.5L15 15H9l-2.5 3.5H3zM9 8.7v3.8M7.1 10.6h3.8M14.5 10.6h2.5', sens: 'M12 5l3.2 1.8v10.4L12 19l-3.2-1.8V6.8zM12 7.8v3M5.5 8.5 2 12l3.5 3.5M18.5 8.5 22 12l-3.5 3.5',
  mouse: 'M9.2 3h5.6L18 6.5v11L14.8 21H9.2L6 17.5v-11zM12 6.5V11', mira: 'M12 2.5v6M12 15.5v6M2.5 12h6M15.5 12h6M11 12h2',
  opt: 'M3 7h5M13 7h8M8 4h5v6H8zM3 17h9M17 17h4M12 14h5v6h-5z', hw: 'M2.5 4.5v15M2.5 7h19v9.5h-19M6 16.5v3h7.5v-3M15.5 8.9l2.4 1.4v2.9l-2.4 1.4-2.4-1.4v-2.9zM5.8 10h4M5.8 13.5h4',
  bios: 'M6.5 6.5h11v11h-11zM10 3v3.5M14 3v3.5M10 17.5V21M14 17.5V21M3 10h3.5M3 14h3.5M17.5 10H21M17.5 14H21', drivers: 'M8.5 2.5V8M15.5 2.5V8M5 8h14v5l-4 4H9l-4-4zM12 17v4.5',
  clean: 'M4 6.5h16M9 6.5v-3h6v3M6 6.5l1 14h10l1-14', start: 'M12 3v8.5M7.3 6.2 4 11.5v4.5l4 4.5h8l4-4.5v-4.5l-3.3-5.3',
  net: 'M8.8 3h6.4v5.2H8.8zM2.8 15.8h6.4V21H2.8zM14.8 15.8h6.4V21h-6.4zM12 8.2V12M6 15.8V12h12v3.8', test: 'M4 14v-3.5L8 4.5h8l4 6V14M4 13h3.7v7H4zM16.3 13H20v7h-3.7z',
  utils: 'M14.5 3 10.5 7v5L3 19.5 5.5 22 13 14.5h5l4-4-.8-2.5-3.7 1.5-3-3L16 3.8z', apps: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM16.75 13.5V20M13.5 16.75H20', rest: 'M8.7 4 4.2 8.5l4.5 4.5M4.5 8.5H15l5 3.8V16l-5 4H8',
  cfg: 'M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5zM12 8.6l2.95 1.7v3.4L12 15.4l-2.95-1.7v-3.4z' };
{ const by = Object.fromEntries(MENU.flatMap(m => m[1]).map(x => [x[0], x])), usadas = new Set([...BARRA.flatMap(b => b[1]), ...EMB]); BARRA[3][1].push(...Object.keys(by).filter(k => !usadas.has(k))); // aba nova sem lugar definido cai em Windows, nunca some
  MENU.splice(0, MENU.length, ...BARRA.map(([t, l]) => [t, l.map(k => by[k]).filter(Boolean)])); ORD.splice(0, ORD.length, ...MENU.flatMap(m => m[1].map(x => x[0])), ...EMB); }
const JOGO = { cs2: 1, val: 1 }; // os dois jogos do app: bloco só deles, marca maior e letra de título
renderNav = function () {
  const b = ([p, l]) => `<button class="nv${JOGO[p] ? ' nvj' : ''}" data-p="${p}">${JOGO[p] ? `<span class="cs2i${p === 'val' ? ' vali' : ''}"></span>` : `<svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="${BI[p] || BI.utils}"/></svg>`}<span class="nl">${l}</span></button>`;
  $('#nav').innerHTML = '<span id="pill"></span>' + MENU.map(([t, l]) => `<div class="nvg">${t ? `<span class="ng">${t}</span>` : ''}${l.map(b).join('')}</div>`).join('') + `<div class="nbot">${b(['rest', 'Restaurar'])}${b(['cfg', 'Configurações'])}</div>`; i18n($('#nav'));
};
const icoAba = p => `<svg class="bia" viewBox="0 0 24 24" aria-hidden="true"><path d="${BI[p]}"/></svg>`; // o atalho do Início usa o mesmo desenho da aba
