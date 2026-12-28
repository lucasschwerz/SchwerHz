# SchwerHz

Otimizador de PC para Windows 10 e 11, grátis e de código aberto (AGPL-3.0), feito em Electron 45 com JavaScript puro. Antes se chamava **Luquinhas Boost**.

Leia também `docs/decisoes.md`: diz o que já foi decidido, o que foi recusado e por quê.

## Como falar com o dono
- Responda sempre em **português do Brasil**, simples e direto. Ele não é programador: explique sem jargão.
- Faça só o que ele pedir. Se tiver uma ideia a mais, ofereça em uma linha e espere.
- Diga a verdade sobre testes e erros. Se algo falhou ou não foi testado, fale.
- Em mudança de visual, mostre uma imagem antes de mexer no app.

## Cuidado: este programa mexe no Windows de verdade
- Rodar `npm start` no PC do dono abre o programa **de verdade**. Abrir e ler telas pode. **Ligar ajuste, limpar, desinstalar, trocar energia, mexer em registro ou em serviço, só com um sim dele para aquela ação.**
- Os dados dele ficam em `%APPDATA%\luquinhas-boost` (`cfg.json` guarda os valores originais para desfazer). **Nunca apague nem edite essa pasta.** Para testar do zero, use outra pasta: `npx electron . --user-data-dir=C:\caminho\de\teste`.
- O teste completo (`test/windows.js`) aplica ajustes. Ele é para o Windows descartável do GitHub, **não para o PC do dono**.

## Regras que não mudam
1. **Honestidade.** Nada de "+FPS garantido", "zero atraso" ou número sem medição. Todo ajuste diz o que a pessoa ganha **e** o que perde (`risk.js`).
2. **Tudo se desfaz.** Guarde o valor original antes de mudar (`undo.js`, `engine.js`, `dados.js`).
3. **Ajuste arriscado nunca entra em preset** nem em botão de um clique. Desligar antivírus nunca fica escondido.
4. **O programa nunca grava na BIOS.** Só lê e explica.
5. **Sem chave, login, venda ou anúncio.** Nenhum dado da pessoa é enviado; o app só busca versões, drivers, miras e programas.
6. **Não mexe no vídeo do CS2** nem faz teste de FPS dentro do app.
7. **Miras dos pros são reais**, só de jogadores profissionais de CS2 e VALORANT. Não invente código de mira.
8. **Sem marca dos outros:** não desenhe logo de jogo ou empresa à mão. O treino de mira não tem modelo de arma.
9. **Três idiomas sempre:** português, inglês americano natural e espanhol completo.

## Nomes antigos que TÊM de continuar
Trocar qualquer um destes apaga as escolhas de quem já usa ou quebra a atualização:
- `name: luquinhas-boost` e `appId: com.luquinhas.boost` no `package.json`; a pasta de dados; o campo `app` do arquivo de backup; a pasta de backup das configs do CS2.
- `GITHUB_REPO` em `main.js` usa o nome antigo do repositório de propósito: o GitHub desvia para o novo e `versao.js` acompanha. **Nunca crie outro repositório chamado `luquinhas-boost`.**
- O preset "Configs do Luquinhas" e a foto `criador.jpg`.
- Plano de energia: `𝙎𝙘𝙝𝙬𝙚𝙧𝙃𝙯 🧙‍♂️`, com migração do nome antigo em `planName()`.

## Visual
- Minimalista, premium, sem cara de IA: sem brilho (bloom), sem degradê de enfeite, tudo simétrico e alinhado. Animações bem feitas são bem-vindas.
- Vermelho `#ef2b36` é a cor padrão, mas a pessoa escolhe a dela. Use as variáveis do CSS (`--ac`, `--line`, `--hov`…), nunca a cor fixa.
- Confira claro e escuro, os três idiomas e a janela pequena (1000 px).

## Mapa do código
- `app.js` é a entrada; `main.js` é o processo principal; `preload.js` é a ponte (`api.*`); `index.html` tem o começo da interface.
- `novos*.js`, `modules.js`, `extras.js`: funções do processo principal. `telas*.js`, `ui2.js`, `ui3.js`: telas. O começo de cada arquivo diz para que ele serve.
- `telas14.js` é o Início, `telas12.js` e a pasta `mira/` são o treino de mira, `telas10.js` e `mouse/` são a aba Mouse.
- `catalogo.js`: nomes, ordem, categorias e presets dos ajustes. `fps.js`: o que rende em cada PC. `bios.js`: verificador de anti-cheat.
- `mouse/` é **gerada** a partir de `terceiros/openmouse`. Não edite à mão: use `node terceiros/openmouse/gerar.mjs`.
- `idiomas.js` é **gerado**. Não edite à mão: veja Tradução.
- Os scripts da janela dividem o **mesmo escopo global**. Um `const` com nome repetido derruba a tela inteira. Confira com `node ferramentas/traducao/repetidos.js`: só `loadHealth` e `HI` podem aparecer.

## Tradução
O texto em português é a chave. Para texto novo:
1. `cd ferramentas/traducao && npm install` (só na primeira vez).
2. Acrescente uma linha `português|English|español` no fim de `b9.txt`.
3. `node gerar.js` refaz o `idiomas.js`.
4. `node faltando.js` lista o que ainda não tem tradução. Parte da lista é código, não texto: leia com calma.

## Testar
- `npm ci` e depois `npm test`. Todos têm de passar.
- Corrigiu um erro? Escreva antes o teste que falha por causa dele.
- Cuidado com repetição sem fim: tela que se redesenha e chama a própria leitura já travou o Início com um jogo aberto. Toda leitura precisa terminar com um resultado, mesmo que seja erro.

## Lançar uma versão
1. Suba `version` no `package.json` e escreva `docs/notas-X.Y.Z.md` (até 1200 letras, para quem usa, sem termo técnico).
2. Envie para o branch `lancamento-X.Y.Z`. O GitHub testa num Windows real por uns 17 minutos, inclusive a atualização a partir da 1.3.3 e da 1.6.2, guarda o resultado no branch `resultado-teste` e deixa um instalador de teste em um rascunho.
3. Entregue esse instalador ao dono e **espere ele testar**.
4. **Só depois do sim dele**, envie para a `main`.
5. Quem publica é ele: Actions > Release > Run workflow, na `main`.

Nunca publique, mescle na `main` ou apague branch sem ele pedir.

## Aba Mouse (OpenMouse)
Toda segunda de manhã o GitHub procura novidade no OpenMouse e abre uma Issue. Quando o dono disser "atualiza o OpenMouse": `node terceiros/openmouse/atualizar.mjs`, traduza os textos novos, `node terceiros/openmouse/gerar.mjs`, teste e siga o lançamento normal.
