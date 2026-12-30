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
