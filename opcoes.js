// opcoes.js - opções de inicialização do CS2: o que cada uma faz, com chave para ligar, e a linha pronta para copiar.
// Conferido em 27/12/2026. fps_max e fps_max_ui existem no jogo atual (SteamDatabase/GameTracking-CS2); o próprio jogo cita -console; -fullscreen e -high foram testados por jogadores na versão 1.41.9.
// Ficaram de fora, por não fazerem nada no CS2: -novid (não há vídeo de abertura), -nojoy (desde 29/05/2024 o jogo já ignora controles), -forcenovsync (o V-Sync continua ligado com ela), -tickrate, -freq e -threads.
const LOPT = [
  { id: 'exec', c: '+exec', on: 1, n: 'Carrega a sua config', d: 'Roda o arquivo da sua config toda vez que o jogo abre, sem precisar digitar nada no console.', w: 'O que você mudar no menu do jogo e também estiver na config volta ao valor da config.' },
  { id: 'fps', c: '+fps_max 0', on: 1, n: 'Tira o limite de FPS', d: 'Deixa o jogo gerar todos os quadros que o seu PC aguenta.', w: 'A placa de vídeo trabalha mais e esquenta mais.' },
  { id: 'fs', c: '-fullscreen', on: 1, n: 'Abre em tela cheia', d: 'Força a tela cheia ao abrir, mesmo que o jogo tenha guardado outro modo.', w: 'Se você joga em janela sem bordas, deixe desligada.' },
  { id: 'ui', c: '+fps_max_ui 120', on: 0, n: 'Segura o FPS nos menus', d: 'Limita a 120 quadros enquanto o menu do jogo está na tela. A placa de vídeo descansa e faz menos barulho.' },
  { id: 'con', c: '-console', on: 0, n: 'Libera o console', d: 'Deixa o console do jogo ativado, sem passar pelo menu. A config deste programa também libera, então só ajuda quem não usa a config.' },
  { id: 'third', c: '-allow_third_party_software', on: 0, y: 1, n: 'Libera programas de fora', d: 'Desliga o Modo Confiável do CS2. Serve quando a captura do OBS ou os filtros da NVIDIA não funcionam no jogo.', w: 'Tira uma proteção do jogo. No CS:GO, a Valve avisou que jogar fora desse modo podia baixar o fator de confiança.' },
  { id: 'high', c: '-high', on: 0, n: 'Prioridade alta', d: 'Abre o jogo com prioridade alta no Windows. Em um PC só com o jogo aberto, quase não muda o FPS.', w: 'Em processador fraco, o som e o mouse podem travar.' },
];
const loOn = (o, m) => o && typeof o[m.id] === 'boolean' ? o[m.id] : !!m.on;
const loCmd = (m, cfg) => m.id === 'exec' ? `+exec ${cfg}` : m.c;
const loLine = (o, cfg) => LOPT.filter(m => m.id !== 'exec').concat(LOPT[0]).filter(m => loOn(o, m)).map(m => loCmd(m, cfg)).join(' '); // o +exec fica no fim, onde é fácil de achar
if (typeof module !== 'undefined') module.exports = { LOPT, loOn, loCmd, loLine };
