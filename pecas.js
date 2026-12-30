// pecas.js - avalia o hardware para jogos a partir de pecas.txt (testes publicados). Só contas, sem Windows e sem tela.
// Peça fora da lista não recebe nível: aparece só o nome. Nunca devolve número de quadros.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.PECAS = make(); })(this, function () {
  const NIVEL = ['', 'básico', 'bom', 'forte', 'muito forte'];
  // cortes, em média de quadros da fonte: jogos pesados no máximo (1080p, 1440p, 4K) e jogos leves; processador: 100 = o mais rápido testado
  const COMP = [45, 75, 120], PES = [40, 60, 105], CPU = [33, 44, 58];
  const nv = (v, c) => 1 + c.filter(x => v >= x).length, pos = (v, c) => { const p = [0, ...c, c[2] * 1.6]; for (let i = 1; i < p.length; i++) if (v < p[i]) return i + (v - p[i - 1]) / (p[i] - p[i - 1]); return 5; };
  const parse = t => { const o = { p: new Map(), c: new Map() }; for (const l of String(t || '').split(/\r?\n/)) { const x = l.split('|'); if (x[0] === 'p' && x.length === 7) o.p.set(x[1], x.slice(2, 6).map(Number)); else if (x[0] === 'c' && x.length === 4) o.c.set(x[1], +x[2]); } return o; };
  function placa(nome, lap, L) {
    let n = String(nome || '').toLowerCase().replace(/\((tm|r)\)|™|®/g, ' ').replace(/nvidia|geforce|amd|radeon|intel|graphics|series|gpu|with|design|\bwddm.*/g, ' ').replace(/\b\d+ ?gb\b/g, m => ' ' + m.replace(' ', '') + ' ').replace(/(rtx|gtx|rx) ?(\d)/, '$1 $2').replace(/(\d{3,4})(ti|super|xt)\b/, '$1 $2').replace(/\s+/g, ' ').trim();
    if (/^arc$/.test(n)) n = 'arc graphics'; if (/^uhd/.test(n)) n = 'uhd graphics'; if (/^iris/.test(n)) n = 'iris xe'; n = n.replace(/^rx vega (7|8|9|10|11)$/, 'vega $1');
    if (!n && /radeon/i.test(nome)) n = 'vega 8'; // "Radeon Graphics", sem número: todo vídeo integrado com esse nome é básico
    const sem = n.replace(/ \d+gb\b/, ''), tenta = [n, sem]; if (/^(rtx|gtx)/.test(n) && lap && !/laptop|max-q/.test(n)) tenta.unshift(n + ' laptop', sem + ' laptop');
    const lt = tenta.find(k => L.p.has(k)); return lt && !(/laptop|max-q/.test(n) && !/laptop|max-q/.test(lt)) ? { k: lt, v: L.p.get(lt) } : null;
  }
  function processador(nome, L) {
    const n = String(nome || '').toLowerCase().replace(/\((tm|r)\)|™|®/g, ' ').replace(/\s+/g, ' '); let m, k = null;
    if ((m = n.match(/ryzen ai (\d) (hx )?(\d{3})/))) k = `ryzen ai ${m[1]} ${m[2] || ''}${m[3]}`; else if ((m = n.match(/ryzen (\d) (pro )?(\d{4}[a-z0-9]*)/))) k = `ryzen ${m[1]} ${m[3]}`;
    else if ((m = n.match(/\bi([3579])-? ?(\d{4,5}[a-z]*)/))) k = `i${m[1]}-${m[2]}`; else if ((m = n.match(/ultra (\d) (\d{3}[a-z]*)( plus)?/))) k = `ultra ${m[1]} ${m[2]}${m[3] || ''}`; else if ((m = n.match(/core (\d) (\d{3}[a-z]*)/))) k = `${m[1]} ${m[2]}`;
    if (!k) return null; const t = [k, k.replace(/kf$/, 'k'), k.replace(/(\d)(f|t)$/, '$1'), k.replace(/ks$/, 'k')].find(x => L.c.has(x)); return t ? { k: t, v: L.c.get(t) } : null;
  }
  const TELAS = [['1080p', 2073600], ['1440p', 3686400], ['4K', 8294400]];
  const tela = (w, h) => { const p = w * h; return p > 0 ? TELAS.map((t, i) => [Math.abs(Math.log(p / t[1])), i]).sort((a, b) => a[0] - b[0])[0][1] : 0; };
  // s: { gpu, cpu, lap, ram (GB), pentes, tipo (DDR5...), w, h }
  function avalia(s, L) {
    const g = placa(s.gpu, s.lap, L), c = processador(s.cpu, L), r = tela(s.w, s.h), o = { placa: g && g.k, cpu: c && c.k, tela: TELAS[r][0], comp: 0, pes: 0, limita: '', motivo: '' };
    if (!g || !c) return o; const ram = Math.round(+s.ram || 0), um = s.pentes === 1 && !/^LP/.test(s.tipo || ''), cv = c.v * (um ? .9 : 1), nc = nv(cv, CPU), ng = nv(g.v[0], COMP), np = nv(g.v[1 + r], PES);
    o.comp = Math.min(nc, ng); o.pes = Math.min(np, nc + 1); // processador fraco segura até a placa boa
    const pouca = ram > 0 && ram < 12; if (pouca) { o.pes = Math.max(1, o.pes - 1); if (ram < 7) o.comp = Math.max(1, o.comp - 1); o.motivo = 'ram'; } else if (um) o.motivo = 'pente';
    const a = pos(cv, CPU), b = (pos(g.v[0], COMP) + pos(g.v[1 + r], PES)) / 2; o.limita = pouca ? 'ram' : a < b - .75 ? 'cpu' : b < a - .75 ? 'gpu' : 'igual'; return o;
  }
  const limpo = s => String(s || '').replace(/\((tm|r)\)|™|®/gi, '').replace(/\s+/g, ' ').trim();
  function curtoG(n) { const s = limpo(n), c = s.replace(/NVIDIA|GeForce|AMD|Radeon|Graphics|Series|with|Design|Laptop GPU|\bGPU\b|\(\d+ ?GB\)/gi, '').replace(/\s+/g, ' ').trim(); return /^(RTX|GTX|GT|RX|MX|Intel|T\d)/i.test(c) ? c : /radeon/i.test(s) ? `Radeon ${c || 'Graphics'}` : c || s; }
  function curtoC(n) { return limpo(n).replace(/\d+th Gen |AMD |Intel | CPU.*| @.*| with .*| w\/.*| (\d+|two|four|six|eight|twelve|sixteen)-Core.*| Processor.*/gi, '').trim(); }
  const ramGB = v => { const x = +v || 0; return x ? [2, 4, 6, 8, 12, 16, 18, 24, 32, 36, 48, 64, 96, 128, 192, 256].find(n => n >= x - .2) || Math.round(x) : 0; }; // o Windows desconta o que o vídeo integrado usa
  const dia = t => (String(t || '').match(/^# data (\d{4}-\d\d-\d\d)/) || [])[1] || '', boa = t => { const l = parse(t); return !!dia(t) && l.p.size > 99 && l.c.size > 99; };
  return { curtoG, curtoC, ramGB, dia, boa, NIVEL, parse, placa, processador, tela, avalia, nv, COMP, PES, CPU };
});
