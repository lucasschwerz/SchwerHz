// aba Testes: desenho do teclado, avaliação do microfone e as telas do Windows que ela abre
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '../telas11.js'), 'utf8'), I = require('../idiomas');
const trecho = (a, b) => src.slice(src.indexOf(a), src.indexOf(b)), T = new Function(`${trecho('const K1 =', 'const KSZ =')}; return { KLAY, KNAV, KNUM };`)();
test('teclado: toda linha fecha 15 teclas de largura e nenhuma tecla aparece duas vezes', () => {
  for (const [l, rows] of Object.entries(T.KLAY)) {
    assert.equal(rows.length, 6); for (const r of rows) assert.equal(r.reduce((s, x) => s + (x[2] || 1), 0), 15, `${l}: ${r.map(x => x[1]).join(' ')}`);
    const c = [...rows.flat(), ...T.KNAV.flat(), ...T.KNUM(l).flat()].filter(x => x[0]), n = {}; for (const x of c) n[x[0]] = (n[x[0]] || 0) + 1; const two = Object.keys(n).filter(k => n[k] > 1); assert.deepEqual(two.filter(k => !['Enter', 'NumpadEnter', 'NumpadAdd'].includes(k)), [], l); // Enter e + ocupam duas linhas
    for (const x of T.KNUM(l)) if (x.length) assert.equal(x.reduce((s, y) => s + (y[2] || 1), 0), 4); for (const x of T.KNAV) assert.ok(!x.length || x.length === 3);
  }
});
test('microfone: baixo, bom e estourando', () => {
  const V = new Function(`${src.match(/const db = v => [^,]+ : -90/)[0]}; ${src.match(/const micV = .*?;\s*\};/)[0]} return micV;`)(), at = d => V(10 ** (d / 20));
  assert.deepEqual([V(0), at(-60), at(-35), at(-15), at(-3), V(.99), V(1)], ['none', 'none', 'low', 'ok', 'ok', 'clip', 'clip']);
});
test('a aba só abre as telas do Windows da lista', () => {
  const m = fs.readFileSync(path.join(__dirname, '../novos7.js'), 'utf8'), k = [...m.matchAll(/(\w+): 'ms-settings:[a-z-]+'/g)].map(x => x[1]), used = [...new Set([...src.matchAll(/data-tso="(\w+)"/g)].map(x => x[1]).concat('som', 'mic'))]; assert.deepEqual(k.sort(), ['mic', 'mono', 'som']); for (const u of used) assert.ok(k.includes(u), u); assert.ok(!/https?:|shell\.open(?!External)/.test(m));
});
test('microfone: nada é enviado nem gravado em arquivo', () => { assert.ok(!/fetch\(|XMLHttp|api\.(?!setOpen)\w+|localStorage/.test(src), 'a aba só conversa com o programa para abrir telas do Windows'); });
test('a aba tem os textos em inglês e espanhol', () => { for (const t of ['Testes', 'Fone', 'Microfone', 'Teclado', 'Esquerda', 'Direita', 'Volta na cabeça', 'Alguma tecla falhando?', 'Pixel morto', 'Gravar 5 segundos e ouvir', '{0} de {1}. Clique para a próxima, Esc para sair']) assert.ok(I[t] && I[t][0] && I[t][1] && I[t][0] !== 'OK', t); });
