const { contextBridge, ipcRenderer: r } = require('electron');
contextBridge.exposeInMainWorld('api', { cfg: () => r.invoke('mira:cfg'), salva: x => r.invoke('mira:salva', x), sai: () => r.send('mira:sai'), recarrega: () => r.send('mira:recarrega'), pronto: () => r.send('mira:pronto'), onGpu: f => r.on('mira:gpu', () => f()) });
