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
