// aparencia.js - Configurações > Aparência: tema, cor, tamanho, animações e abertura. O tema fica junto das outras escolhas (lb); tamanho e abertura ficam separados porque valem antes de o programa carregar
const TMS = [['auto', 'Automático'], ['dark', 'Escuro'], ['black', 'Preto'], ['gray', 'Grafite'], ['light', 'Claro']], TAM = [[.9, 'Menor'], [1, 'Normal'], [1.1, 'Maior']];
const tmV = (k, x = '') => `<span class="tmv ${k} ${x}"><span class="a">${'<i></i>'.repeat(5)}</span><span class="b"><i></i><span class="c"><i></i><i></i><i></i></span></span></span>`;
const apTam = () => { try { const n = +localStorage.getItem('lbTam'); return TAM.some(t => t[0] === n) ? n : 1; } catch { return 1; } }, apIntro = () => { try { return localStorage.getItem('lbIntro') !== '0'; } catch { return true; } };
const apRows = on => { const m = TMS.some(t => t[0] === S.theme.mode) ? S.theme.mode : 'dark', z = apTam();
  return `<div class="srw col"><div><b>Tema</b><small>O automático acompanha o claro ou escuro do Windows.</small></div><div class="tms" role="radiogroup" aria-label="Tema">${TMS.map(([k, n]) => `<button class="tmb ${k === m ? 'on' : ''}" role="radio" aria-checked="${k === m}" data-tm="${k}"><span class="tmf">${k === 'auto' ? tmV('light') + tmV('dark', 'meio') : tmV(k)}</span><span>${n}</span></button>`).join('')}</div></div>`
    + colorBox()
    + srow('Tamanho da interface', 'Aumenta ou diminui textos e botões no programa todo.', `<div class="seg mini">${TAM.map(([v, n]) => `<button class="sg ${v === z ? 'on' : ''}" aria-pressed="${v === z}" data-tam="${v}">${n}</button>`).join('')}</div>`)
    + srow('Animações do app', 'Movimento ao trocar de aba, no menu e nos cartões. Não depende das animações do Windows.', on(!calm0(), 'data-calm'))
    + srow('Abertura animada', 'O logo que aparece ao abrir. Desligada, o programa abre direto.', on(apIntro(), 'data-intro'))
    + srow('Visual padrão', 'Volta tema, cor, tamanho e animações para o jeito original. As suas cores guardadas ficam.', '<button class="btn alt sm" id="apzera">Restaurar visual</button>');
};
// ---------- ligação ----------
const setTam = n => { try { localStorage.setItem('lbTam', n); } catch {} api.zoom(n); }, setIntro = v => { try { localStorage.setItem('lbIntro', v ? '1' : '0'); } catch {} };
document.addEventListener('click', e => {
  const c = q => e.target.closest(q); let el;
  if (el = c('[data-tam]')) { setTam(+el.dataset.tam); return redraw('cfg'); }
  if (c('[data-intro]')) { setIntro(!apIntro()); return redraw('cfg'); }
  if (c('#apzera')) { S.theme = { ...DEF_THEME, mode: 'dark' }; applyTheme(S.theme); savePrefs(); syncBar(); setTam(1); setCalm(false); setIntro(true); redraw('cfg'); toast('Visual padrão de volta'); }
});
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (S && S.theme && S.theme.mode === 'auto') { applyTheme(S.theme); syncBar(); } }); // o Windows trocou de claro para escuro com o programa aberto
