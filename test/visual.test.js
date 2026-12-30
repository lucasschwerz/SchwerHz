// visual novo da 1.6.5: nomes pelo resultado, letra e estilos ligados, textos novos nos três idiomas
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), le = f => fs.readFileSync(path.join(R, f), 'utf8'), CAT = require('../catalogo'), I = require('../idiomas');

test('visual: todo ajuste tem um nome só dele, e o nome antigo continua na busca', () => {
  const n = Object.values(CAT.TXT).map(x => x[0]); assert.equal(new Set(n).size, n.length);
  for (const [i, a] of Object.entries(CAT.ANT)) { assert.ok(CAT.TXT[i], i); assert.notEqual(CAT.TXT[i][0], a); assert.ok(I[a], `sem tradução do nome antigo: ${a}`); }
  assert.match(le('telas8.js'), /CAT\.ANT\[i\]/);
});
test('visual: nenhum ajuste diz "Desativar" ao lado de uma chave ligada', () => assert.deepEqual(Object.values(CAT.TXT).map(x => x[0]).filter(x => /^(Desativar|Ativar|Ocultar) /.test(x)), []));
test('visual: a letra e os estilos estão ligados na página, e a licença da letra vai junto', () => {
  const h = le('index.html'); assert.ok(h.indexOf('visual.css') < h.indexOf('letra.css') && h.indexOf('letra.css') < h.indexOf('v2.css'));
  assert.match(le('letra.css'), /fontes\/Archivo-Titulo\.woff2/); for (const f of ['Archivo-Titulo.woff2', 'Archivo-OFL.txt']) assert.ok(fs.existsSync(path.join(R, 'fontes', f)), f);
});
test('visual: a soma da Limpeza não redesenha a página (isso já travou o Início)', () => {
  const s = le('ui2.js'), p = s.slice(s.indexOf('function paintScan'), s.indexOf('async function loadCleanScan')); assert.match(p, /clTop\(\)/); assert.doesNotMatch(p, /redraw|\bgo\(/);
  assert.match(s, /S\.cscanX = 1/); // se a leitura falha, a tela diz que falhou
});
test('visual: título de seção sem ícone não pede um desenho vazio', () => {
  const l = le('telas.js').match(/const osec = (.+);\r?\n/)[1], f = new Function('ico', `return ${l}`)(n => `<svg d="${{ mon: 'M1' }[n]}">`); assert.doesNotMatch(f('', 'O que a análise confere'), /svg|undefined/); assert.match(f('mon', 'x'), /M1/);
});
test('visual: o círculo de carregar fica no meio do botão, com o texto escondido, e nunca em cima dele', () => {
  const v = le('v2.css'), r = v.match(/\.ld:not\(\.sw\)\{([^}]*)\}/), a = v.match(/\.ld:not\(\.sw\)::after\{([^}]*)\}/); assert.ok(r && a, 'faltam as regras do círculo');
  assert.match(r[1], /-webkit-text-fill-color:transparent/); assert.match(a[1], /inset:0/); assert.match(a[1], /margin:auto/);
  assert.doesNotMatch(le('index.html'), /\.ld::after\{[^}]*right:10px/); // era isto que caía em cima da palavra
});
test('visual: a abertura nova está ligada, termina sozinha e respeita quem desligou as animações', () => {
  const h = le('index.html'), j = le('intro.js'); assert.ok(h.includes('href="intro.css"') && h.indexOf('src="intro.js"') < h.indexOf('window.__t0=Date.now()')); assert.match(h, /setTimeout\(introSai,Math\.max\(60,INTRO-/);
  assert.match(j, /contains\('calm'\)[^;]*s\.remove\(\)/); assert.match(j, /setTimeout\(fim, D \+ 400\)/); assert.doesNotMatch(h, /sp-mira|sp-centro|sp-trava/);
  // o hexágono e o S só mudam transform e opacity: assim a placa de vídeo anima sozinha e a abertura não engasga
  const c = le('intro.css'); assert.doesNotMatch(c, /steps\(/); assert.equal((c.match(/linear\(0,/g) || []).length, 2); assert.doesNotMatch(h, /class="spn"/); // só o logo, sem o nome for (const k of ['in-centro', 'in-solta']) { const q = c.match(new RegExp(`@keyframes ${k}\\{(.*)\\}`))[1]; assert.deepEqual([...q.matchAll(/([a-z-]+):/g)].map(x => x[1]).filter(x => !['transform', 'opacity'].includes(x)), [], k); }
});
test('barra lateral: nenhuma aba some ou repete, aba nova cai em Windows, e a ordem do teclado é a da tela', () => {
  const h = le('index.html'); assert.ok(h.includes('href="barra.css"') && h.indexOf('src="telas14.js"') < h.indexOf('src="barra.js"')); // depois de todas as telas que criam aba
  const pg = ['health', 'bios', 'home', 'cs2', 'val', 'games', 'sens', 'mouse', 'test', 'mira', 'opt', 'clean', 'start', 'apps', 'utils', 'hw', 'drivers', 'net', 'rest', 'nova'], MENU = [['Geral', pg.map(p => [p, p, 'x'])]], ORD = [], nav = {};
  const f = new Function('MENU', 'ORD', '$', 'i18n', `let renderNav; ${le('barra.js')}; renderNav(); return BI`), BI = f(MENU, ORD, () => nav, () => {}), tela = [...nav.innerHTML.matchAll(/data-p="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual([...tela].sort(), [...pg, 'cfg'].sort()); assert.deepEqual(ORD, tela); assert.deepEqual(tela.slice(-2), ['rest', 'cfg']); assert.ok(MENU.find(m => m[0] === 'Windows')[1].some(x => x[0] === 'nova'));
  for (const p of pg) if (!['cs2', 'val', 'nova'].includes(p)) assert.ok(BI[p], 'sem desenho: ' + p); for (const t of ['Jogar', 'Testar periféricos']) assert.ok(I[t], t);
});
test('barra lateral: a aba aberta é um bloco na cor do programa, sem o hexágono, e fica parada com as animações desligadas', () => {
  const c = le('barra.css'), b = le('barra.js'), t = le('telas3.js'); assert.doesNotMatch(b, /id="ind"/); assert.match(c, /#pill\{[^}]*background:var\(--ac\)[^}]*clip-path:var\(--k\)/); assert.match(c, /html\[data-mode\] body #nav \.nv\.on,html\[data-mode\] body #nav \.nv\.on :is\(svg\.bi,\.cs2i\)\{color:var\(--onac\)!important/); // o body vence o branco fixo do ui2.js, que sumia no amarelo e no branco
  const src = t.slice(t.indexOf('let abaY'), t.indexOf('const viewK')), roda = calmo => { const anim = [], el = (y, h) => ({ offsetTop: y, offsetHeight: h, style: {}, scrollTop: 0, getBoundingClientRect: () => ({ top: 0 }), getAnimations: () => [], animate: k => anim.push(k), setAttribute() {}, querySelector: () => el(0, 0) });
    const pill = el(0, 0), nav = el(0, 0); let on = el(90, 27); const mv = new Function('document', '$', 'calm0', `${src}; return moveInd`)({ querySelector: () => on }, s => s === '#nav' ? nav : pill, () => calmo); mv(false); on = el(400, 27); mv(true); return { anim, pill }; };
  const q = roda(true); assert.equal(q.anim.length, 0); assert.equal(q.pill.style.transform, 'translateY(400px)');
  const k = roda(false).anim[0]; assert.equal(k.at(-1).transform, 'translateY(400px)'); assert.equal(k.at(-1).height, '27px');
  const fim = k.map(x => parseFloat(x.transform.slice(11)) + parseFloat(x.height)); assert.ok(Math.max(...fim) <= 400 + 27 + 4, 'passa demais do lugar: ' + Math.max(...fim)); assert.ok(k.every(x => parseFloat(x.height) >= 27));
});
test('barra lateral: Restaurar e Configurações têm a mesma largura das outras abas', () => {
  // o grupo de baixo não era flex: com width:auto, o botão encolhia até o tamanho do texto, e o cinza do mouse ficava curto
  assert.match(le('barra.css'), /html\[data-mode\] #nav \.nbot\{[^}]*display:flex;flex-direction:column/);
});
test('aparência: cinco temas, com a miniatura usando as mesmas cores do programa, e textos nos três idiomas', () => {
  const h = le('index.html'), c = le('aparencia.css'), v = le('visual.css'), j = le('aparencia.js'); assert.ok(h.indexOf('href="aparencia.css"') > 0 && h.indexOf('href="aparencia.css"') < h.indexOf('href="barra.css"')); assert.ok(h.indexOf('src="telas14.js"') < h.indexOf('src="aparencia.js"'));
  assert.match(v, /:root,\.tmv\{--bg/); assert.match(v, /html\[data-mode=light\],\.tmv\.light\{--bg/); for (const k of ['black', 'gray']) assert.ok(c.includes(`html[data-base=${k}],.tmv.${k}{--bg`), k);
  const F = new Function('S', 'localStorage', 'srow', 'swi', 'colorBox', 'calm0', j.slice(j.indexOf('const TMS'), j.indexOf('// ---------- ligação')) + ';return { TMS, TAM, apRows, apTam, apIntro }')({ theme: {} }, { getItem: k => k === 'lbTam' ? '9' : null }, (t, d, x) => `<b>${t}</b><small>${d}</small>${x}`, () => '', () => '', () => false);
  assert.deepEqual(F.TMS.map(t => t[0]), ['auto', 'dark', 'black', 'gray', 'light']); assert.equal(F.apTam(), 1, 'tamanho estranho vira o normal'); assert.equal(F.apIntro(), true);
  const t = F.apRows(() => ''); assert.equal((t.match(/aria-checked="true"/g) || []).length, 1); assert.match(t, /tmb on" role="radio" aria-checked="true"[^>]*data-tm="dark"/); // quem já usa continua no escuro
  for (const [, x] of t.matchAll(/>([^<>]*[A-Za-zÀ-ú][^<>]*)</g)) assert.ok(I[x], 'sem tradução: ' + x);
});
test('aparência: preto e grafite são escuros, automático segue o Windows, e a faixa de cima acompanha o fundo', () => {
  const h = le('index.html'), a = h.indexOf('function hsl2rgb'), b = h.indexOf('function themeFromStore()'), root = { dataset: {}, classList: { toggle() {} }, style: { setProperty() {} } }; let claro = true;
  const win = { matchMedia: () => ({ matches: claro }) }, f = new Function('document', 'window', 'matchMedia', h.slice(a, b) + ';' + h.match(/const DEF_THEME=.*?;/)[0] + ';return { applyTheme, TEMA }')({ documentElement: root }, win, win.matchMedia);
  const vai = mode => { f.applyTheme({ mode, hex: '#ef2b36' }); return [root.dataset.mode, root.dataset.base, win.__bar.bg]; };
  assert.deepEqual(vai('black'), ['dark', 'black', '#000000']); assert.deepEqual(vai('gray'), ['dark', 'gray', '#1c1c1f']); assert.deepEqual(vai('light'), ['light', 'light', '#f6f6f7']); assert.deepEqual(vai('auto'), ['light', 'light', '#f6f6f7']); claro = false; assert.deepEqual(vai('auto'), ['dark', 'dark', '#0c0c0d']); assert.deepEqual(vai('constructor'), ['dark', 'dark', '#0c0c0d']); assert.deepEqual(vai(undefined), ['dark', 'dark', '#0c0c0d']);
  const css = le('visual.css') + le('aparencia.css'), hex = x => x.length === 4 ? '#' + [...x.slice(1)].map(q => q + q).join('') : x; for (const [k, s] of [['dark', ':root,.tmv{'], ['light', 'html[data-mode=light],.tmv.light{'], ['black', 'html[data-base=black],.tmv.black{'], ['gray', 'html[data-base=gray],.tmv.gray{']]) assert.equal(hex(css.slice(css.indexOf(s) + s.length).match(/--bg:(#\w+)/)[1]), f.TEMA[k], k);
});
test('aparência: tamanho e abertura valem desde o começo, e a troca do tema do Windows é ouvida', () => {
  const h = le('index.html'), p = le('preload.js'), j = le('aparencia.js'), i = le('intro.js'); assert.match(p, /setZoomFactor/); assert.ok(h.indexOf("'lbTam'") > 0 && h.indexOf("'lbTam'") < h.indexOf('id="splash"')); assert.match(j, /addEventListener\('change'/);
  let saiu = 0; const roda = v => { saiu = 0; new Function('localStorage', 'document', i)({ getItem: k => k === 'lbIntro' ? v : null }, { getElementById: () => ({ remove() { saiu++; } }) }); return saiu; }; assert.equal(roda('0'), 1); assert.equal(roda(null), 0); assert.equal(roda('1'), 0);
});
test('barra lateral: Configurações não fica cortada quando a linha da versão aparece embaixo', () => {
  // visto pelo dono em 30/12/2026: a conta da altura não incluía a versão, que só é escrita no programa instalado
  const c = le('barra.css'), n = (k, t) => +t.match(new RegExp(`--${k}:(\\d+)px`))[1], [alta, resto] = c.split('@media(max-height:745px)'), mini = +resto.match(/@media\(max-height:(\d+)px\)/)[1];
  const topo = t => { const p = t.match(/aside\{padding(?:-top)?:(\d+)px/)[1], b = (t.match(/padding-bottom:(\d+)px/) || t.match(/aside\{padding:\d+px 0 (\d+)px/))[1], l = t.match(/\.logo\{[^}]*margin(?:-bottom)?:(?:0 0 )?(\d+)px/)[1]; return +p + +b + +l + 28; };
  const pe = t => { const m = t.match(/\.sfoot\{margin-top:(\d+)px;[^}]*line-height:(\d+)px/); assert.ok(m, 'altura da linha da versão sem medida fixa'); return +m[1] + +m[2]; };
  for (let h = 582; h <= 1400; h++) {
    const baixa = h <= 745, t = baixa ? resto : alta, nf = n('nf', t), nx = n('nx', t), nl = h - nf - nx * 3, min = h <= mini ? 21 : 24, nh = Math.floor(Math.min(34, Math.max(min, nl / 23.3))), nt = baixa ? 1 : Math.floor(nh * .15), ng = Math.floor(Math.max(6, Math.min((nl - nh * 20 - nt * 3) / 5, nh * .75)));
    assert.ok(nf >= topo(t) + pe(t), `o espaço reservado (${nf}) não cobre logo, bordas e versão (${topo(t) + pe(t)})`); assert.ok(nh * 20 + nt * 3 + nx * 3 + ng * 5 <= h - nf, 'corta com a janela de ' + h);
  }
});
test('temperatura da placa sem casas decimais: o driver novo da NVIDIA manda 42.06', () => {
  const s = le('novos.js'), f = new Function('out', 'SMI', s.slice(s.indexOf('const smi = async'), s.indexOf('\n', s.indexOf('const smi = async'))) + ';return smi')(async () => 'NVIDIA GeForce RTX 3070, 42.97, 1, 900, 8192, 621.47, 210, 21.4', ['x']);
  return f().then(r => { assert.equal(r.temp, 43); assert.equal(r.use, 1); });
});
