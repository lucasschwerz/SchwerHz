# Decisões do projeto

O que já foi conversado e resolvido, para ninguém refazer a mesma discussão. As mudanças de cada versão estão em `docs/notas-*.md`.

## Como chegou aqui
- Começou em outubro de 2026 como Luquinhas Boost 1.0.0: seis abas, roxo, focado em CS2.
- 1.4: catálogo grande de ajustes, BIOS, jogos, limpeza avançada, conexão, backup, miras que se atualizam.
- 1.5: aba Mouse com o OpenMouse (por isso a licença AGPL-3.0), aba Testes, entrada do mouse valendo na hora.
- 1.6: treino de mira 3D em processo separado.
- 1.6.3: nome SchwerHz, logo do hexágono com o S, vermelho como cor padrão e Início novo.
- 1.6.5: visual novo (letra Archivo nos títulos, listas no lugar de cartões, chave ligada neutra, vermelho só na ação principal, no menu e no hexágono) e nome do ajuste pelo resultado, como "Sem Telemetria". O nome antigo continua na busca.
- 1.6.4: aba Vídeo no CS2 (só orienta, com os nomes do menu do jogo), pulo no scroll por direção, Minecraft Launcher da Microsoft Store, a própria mira pelo código no treino, campo de visão na Sensibilidade (só nos jogos com fórmula conhecida) e aba Mouse sem travar ao abrir (só carrega se a pessoa parar nela).

## O Início
- Diz o que segura o jogo **neste PC**, com o valor de agora e o botão que resolve.
- Com um jogo aberto, ele espera: a leitura pesaria na partida, e o próprio jogo apareceria como culpado. Há um "Conferir mesmo assim", e a leitura recomeça sozinha quando o jogo fecha.
- Os ajustes ficam em quatro grupos honestos: rende mais, alivia o PC, menos atraso e "você decide" (tem lado ruim).
- "Menos programas ao ligar" saiu dali a pedido do dono: depende muito do uso de cada pessoa. A aba Inicialização continua.
- "Miras dos pros" abre um menu com CS2 e VALORANT, porque muita gente joga só um dos dois.

## Tentado e recusado
- **Copiar o visual do Togs:** parecido demais. O caminho é ter cara própria.
- **Brilho e degradê roxo:** davam cara de feito por IA.
- **Mudar o vídeo do CS2 pelo app** e **medir FPS dentro do app:** retirados.
- **Cache de shader de 10 GB no perfil da NVIDIA:** o programa não mexe mais nisso.
- **HAGS no botão de FPS:** fica fora, porque ajuda em uns PCs e atrapalha em outros.
- **Capa de jogo baixada da Steam na Sensibilidade:** recusado em 30/12/2026. Não achamos permissão escrita para usar as capas. A foto continua só nos jogos instalados; nos outros fica a letra.
- **Leitura ao vivo com a janela sem foco (app aberto em outro monitor):** recusado em 30/12/2026. O dono prefere que o app não pese nada enquanto se joga. Uso, temperatura e memória só atualizam com o SchwerHz selecionado.
- **Relatório da partida ligado por padrão:** desde a 1.6.5 vem desligado (pedido de 30/12/2026). O app tem que ser leve em segundo plano; quem quiser liga em FPS e Jogos.

## Em aberto (só se o dono pedir)
- **Duas travas extras na janela principal:** política de conteúdo (CSP) e bloqueio de navegação para outros sites. Uma revisão de segurança em dezembro de 2026 não achou falha; isso é prevenção.
- **Botão "Apoiar o projeto":** discreto, sem janela pulando, abre o navegador e não libera nada a mais. Antes dele, trocar o som do osu!, que não permite uso comercial.
- **Assinatura digital:** a SignPath Foundation assina projetos de código aberto de graça e tiraria o aviso azul do Windows.
- **Endereço novo nos links do app:** `homepage` e alguns links ainda usam o nome antigo do repositório. Funcionam pelo desvio do GitHub.
- **Página simples de download.**

## Divulgação
- Link oficial: https://github.com/lucasschwerz/SchwerHz/releases/latest
- Instagram: `@schwerhz`. Público: quem joga e também quem só tem um PC lento.
- Tom: conversa normal, sem promessa de FPS e sem cara de IA.
- Se perguntarem: o programa foi feito com ajuda de IA, com ideias e decisões do dono. Não esconder.
- **Temperatura do processador:** não entra (30/12/2026). O Windows só oferece a "zona térmica" da placa-mãe, que no PC do dono marca 17 °C parados, então seria número falso. Ler a de verdade exige um driver no núcleo do Windows: o mais usado (WinRing0) é bloqueado pelo Microsoft Defender, e esse tipo de driver pode dar problema com anti-cheat.
- **Placa de rede da internet:** sempre pela rota que o Windows usa (`rede.js`), nunca a primeira da lista. Radmin VPN e Hamachi aparecem primeiro e enganavam a Conexão e o DNS.
- **Leitor em segundo plano:** processo que fica aberto passa por `vivo.js` (um por vez) e confere se o programa ainda existe. Sem isso, trocar de janela rápido deixava PowerShells rodando até desligar o PC (até a 1.6.4).
- **Ping com a internet em uso (`ocupada.js`, 1.6.6):** quem ocupa a internet é a pessoa; o programa só lê os contadores do Windows e compara. Baixar e enviar pelo programa foi descartado em 30/12/2026: o servidor de teste da Cloudflare recusa o app (erro 403) e a página dela não autoriza outros programas, e o M-Lab publica o IP de quem testa. Não disfarçar o app para passar.
- **Disco cheio e memória virtual (`FPS.sistema`, 1.6.6):** aparecem no Início e na Análise, mas não em Ladrões de FPS, porque não tiram FPS diretamente. O disco só avisa com menos de 10% e menos de 20 GB. Sem leitura, nada é afirmado.
- **Medir e apagar pastas só por `pasta.js`:** o `fs` do Electron abre qualquer `.asar` como pasta e prende o arquivo até o programa fechar. Até a 1.6.5, a Limpeza prendia o que ia apagar. `rmSync` também não: a cada arquivo que não sai, ele para o programa por 0,11 s, e no Electron não apaga somente leitura. Teste disso só vale no motor do Electron, não no Node comum.
- **Abertura (`intro.css`, `intro.js`, 1.6.6):** aprovada pelo dono em 30/12/2026, na quarta versão. Só o logo, sem o nome: o hexágono surge grande, encolhe e solta o S num giro só, e o logo voa até o menu (`introSai` mede os dois na hora, então mudar o menu não quebra). Recusadas: chegada em saltos (parecia engasgo), rastro (parecia o rastro do cursor do Windows) e etapas separadas (pouco espontânea). As curvas `linear()` são molas simuladas: para mudar, use `ferramentas/abertura/mola.py`. Só `transform`, em desenhos separados, para a placa de vídeo animar mesmo com o app ocupado. Com as animações desligadas, só some. A entrada do menu usa `translate`, para a marca do item ativo não sair do lugar.
- **Botão carregando (`.ld`):** o círculo troca de lugar com o texto, no meio e na cor dele. Nunca ao lado do texto com posição fixa: não cabe em botão curto.
- **Barra lateral (`barra.css`, `barra.js`, 1.6.6):** escolhida pelo dono em 30/12/2026, com ícones em toda linha e título em cima do grupo. Recusada: duas colunas, com o nome do grupo ao lado das abas ("feio, ocupou espaço horizontal"), mesmo com nota um pouco maior no avaliador. A aba aberta é um bloco inteiro na cor do programa, com dois cantos cortados como o logo; ao trocar, ele estica e assenta como mola (passa no máximo 3 px) e o ícone se traça de novo. Recusado: hexágono vermelho em cima da linha com fundo cinza de ponta a ponta. Grupos: Jogar, Windows (sistema) e PC (peças e rede); CS2 e VALORANT num bloco só deles. A altura da linha é uma conta sobre a janela: mexeu no número de abas ou títulos, refaça a conta de `--nh` e `--ng`.
- **Aparência (`aparencia.css`, `aparencia.js`, 1.6.6):** cinco temas. `data-mode` continua só claro ou escuro (é o que os estilos antigos usam); `data-base` diz qual tema é. As cores de cada tema ficam só no `visual.css` e no `aparencia.css`, e a miniatura usa as mesmas (`.tmv`). O fundo se repete em `TEMA` (`index.html`), por causa da faixa de cima da janela; um teste confere que são iguais. Tamanho (`lbTam`) usa o zoom da janela, no `preload.js`: com Maior, a janela mínima vale 909 x 582, e toda tela nova precisa caber nisso. Quem já usa o programa continua no Escuro.
- **Dados do disco (1.6.6):** sempre os do disco onde está o Windows (`Get-Partition`), nunca o primeiro da lista.
- **Clique dobrado (1.6.6):** só é defeito em clique calmo. Clicando rápido, a mão solta e aperta em menos de 35 ms, e o dono foi acusado de defeito no teste9. No clique rápido, só conta os cliques por segundo.
- **Cartão do PC (1.6.6):** avalia as peças, e não os ajustes (pedido do dono). Quatro níveis, sem número de FPS, sempre com o aviso de estimativa. Peça fora da lista sai só com o nome. As cores são as da marca, não a do tema. `pecas.txt` começa com `# data AAAA-MM-DD`; o app troca pela do GitHub só se for mais nova e estiver inteira.
