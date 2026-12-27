// app.js - 1.6.0: porta de entrada. O treino de mira roda em um processo só dele, com a placa de vídeo configurada para o menor atraso, sem mexer em nada do programa.
if (process.argv.some(a => a.startsWith('--mira='))) require('./mira/processo'); else require('./main');
