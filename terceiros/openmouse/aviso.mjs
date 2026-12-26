// aviso.mjs - escreve o aviso de versão nova do OpenMouse. Uso: node aviso.mjs <pasta com relatorio.json e resultado.txt> <dono/projeto>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [, , D, P] = process.argv, r = JSON.parse(readFileSync(join(D, 'relatorio.json'), 'utf8')), ok = !r.erro && readFileSync(join(D, 'resultado.txt'), 'utf8').trim() === 'ok';
// o que vem de fora entra em bloco de código: não vira link nem chama ninguém
const bloco = l => '```text\n' + l.map(x => String(x).replace(/`/g, "'").replace(/[\r\n]+/g, ' ').slice(0, 160)).join('\n') + '\n```', parte = (t, l) => l.length ? `\n**${t}**\n\n${bloco(l)}\n` : '';
console.log(`${ok ? 'A aba Mouse foi gerada com a versão nova e os testes passaram. Está pronta no ramo `openmouse-novo`.' : r.erro ? 'A versão nova não encaixou sozinha: a interface mudou em um ponto que o Luquinhas Boost adapta. Precisa de ajuste manual.' : 'A aba foi gerada, mas algum teste falhou. Precisa de uma olhada antes de usar.'}
${r.licenca ? '' : '\n**A licença do OpenMouse mudou. Leia antes de usar.**\n'}
[Ver o que muda aqui](https://github.com/${P}/compare/main...openmouse-novo) · [Ver o que mudou no OpenMouse](https://github.com/OpenMouse-Project/openmouse/compare/${r.antes}...${r.novo})

Nada foi publicado. Antes de lançar: testar com um mouse de verdade, conferir se há texto novo sem tradução e aumentar a versão.
${r.erro ? parte('Erro', r.erro.split('\n')) : ''}${parte('Modelos que entraram', r.entraram)}${parte('Modelos que saíram', r.sairam)}${parte(`Mudanças no OpenMouse (${r.total})`, r.lista)}
Versão: \`${r.novo}\``);
