// teclado.test.js - a aba Mouse não pode mostrar teclado. Usa o hid.ts da aba e a biblioteca real do OpenMouse, com aparelhos de mentira.
const { test } = require('node:test'), assert = require('node:assert/strict'), path = require('path'), R = path.join(__dirname, '..');
let lib; const carrega = () => lib ??= (async () => {
  const r = await require('esbuild').build({ stdin: { resolveDir: path.join(R, 'terceiros/openmouse/casca'), contents: `export * from './hid.ts'; export { createSupportedClient } from '@openmouse/protocol/drivers/registry'; export { SUPPORTED_HID_FILTERS as MOUSES } from '@openmouse/protocol/drivers/vendors'; export { SUPPORTED_HID_FILTERS as TECLADOS } from '@openmouse/keyboard-protocol/drivers/vendors';` },
    bundle: true, format: 'iife', globalName: 'LIB', write: false, logLevel: 'silent', nodePaths: [path.join(R, 'node_modules')], plugins: [{ name: 'pai', setup(b) { b.onResolve({ filter: /pai\.ts$/ }, () => ({ path: 'pai', namespace: 'pai' })); b.onLoad({ filter: /.*/, namespace: 'pai' }, () => ({ contents: 'export const pedir = (...a) => globalThis.__pai.pedir(...a), ouvir = (t, f) => { globalThis.__pai.ouve[t] = f; };' })); } }] });
  return new Function('window', r.outputFiles[0].text + ';return LIB')(globalThis);
})();
const col = (usagePage, usage) => ({ usagePage, usage, children: [], inputReports: [{ reportId: 0, items: [] }], outputReports: [{ reportId: 0, items: [] }], featureReports: [{ reportId: 0, items: [{ reportSize: 8, reportCount: 64 }] }] });
let n = 0; const ap = (vendorId, productId, productName, ...c) => ({ id: ++n, vendorId, productId, productName, opened: false, collections: c.map(x => col(...x)) }), CFG = [0xffff, 2], TEC = [1, 6], RATO = [1, 2];
// devolve o nome de quem a aba mostraria como mouse. mice: o que o Windows lista como mouse (hidnativo.js)
async function mostra(l, mice, espera = 5) {
  const m = await carrega(), nav = {}, ouve = {}, ok = mice !== null; globalThis.__pai = { ouve, pedir: async f => f === 'webList' ? l : f === 'hidList' ? { ok, razer: [], mice: typeof mice === 'function' ? mice() : mice || l.map(d => ({ vid: d.vendorId, pid: d.productId, name: d.productName })) } : null };
  const antes = Object.getOwnPropertyDescriptor(globalThis, 'navigator'), iv = globalThis.setInterval, novos = []; globalThis.setInterval = () => 0; Object.defineProperty(globalThis, 'navigator', { configurable: true, value: nav });
  try { m.instalarHid(); nav.hid.addEventListener('connect', e => novos.push(e.device)); const d = await nav.hid.getDevices(), v = x => x.filter(y => m.createSupportedClient(y)).map(y => y.productName); for (const x of l) ouve.pluga({ t: 'connect', d: x }); await new Promise(r => setTimeout(r, espera)); return { lista: v(d), plugado: v(novos), outros: [...m.outros] }; }
  finally { globalThis.setInterval = iv; Object.defineProperty(globalThis, 'navigator', antes); }
}
test('aba Mouse: teclado Akko não aparece como mouse, nem ao abrir nem ao plugar', async () => {
  for (const pid of [0x4015, 0x502d, 0x5030, 0x4010, 0x5007, 0x402d]) { const r = await mostra([ap(0x3151, pid, 'Akko Keyboard', TEC, RATO, CFG)]); assert.deepEqual(r, { lista: [], plugado: [], outros: [] }, '3151:' + pid.toString(16)); }
});
test('aba Mouse: teclado do mesmo fabricante, sem "keyboard" no nome, sai quando o Windows não vê mouse nele', async () => {
  const t = ap(0x3151, 0x5030, 'MonsGeek M1', TEC, CFG); assert.deepEqual((await mostra([t], [])).lista, []); assert.deepEqual((await mostra([t], [])).plugado, []);
  assert.deepEqual((await mostra([ap(0x3151, 0x7777, 'WG14P', RATO, CFG)], null)).lista, ['WG14P'], 'sem resposta do Windows, não esconde nada');
});
test('aba Mouse: nenhum teclado que o OpenMouse conhece pelo número vira mouse', async () => {
  const { TECLADOS, MOUSES } = await carrega(), rec = await import('@openmouse/keyboard-protocol/logitech').then(x => new Set(x.LOGITECH_RECEIVER_PRODUCT_IDS)), l = [...new Map(TECLADOS.filter(f => f.productId && !(f.vendorId === 0x46d && rec.has(f.productId))).map(f => [f.vendorId + ':' + f.productId, f])).values()];
  assert.ok(l.length > 300); for (const f of l) assert.ok(!MOUSES.some(m => m.productId === f.productId && m.vendorId === f.vendorId));
  const r = await mostra(l.map(f => ap(f.vendorId, f.productId, (f.vendorId.toString(16) + ':' + f.productId.toString(16)), [f.usagePage ?? 0xffff, f.usage ?? 2], CFG, [0xff00, 2], [0xff43, 1]))); assert.deepEqual(r.lista, []);
});
test('aba Mouse: mouse plugado com o programa aberto entra mesmo se o Windows demorar a listar', async () => {
  let vez = 0; const d = ap(0x3151, 0x7777, 'WG14P', RATO, CFG), r = await mostra([d], () => ++vez < 3 ? [] : [{ vid: 0x3151, pid: 0x7777, name: 'WG14P' }], 1700); assert.deepEqual([r.lista, r.plugado], [[], ['WG14P']]);
});
test('aba Mouse: os mouses e receptores de verdade continuam aparecendo', async () => {
  const l = [ap(0x3151, 0x7777, 'FANTECH WG14P', RATO, CFG), ap(0x3151, 0x402d, '2.4G Wireless Receiver', RATO, TEC, CFG), ap(0x3151, 0x7778, 'Wireless Keyboard Mouse', RATO, TEC, CFG), ap(0x46d, 0xc547, 'USB Receiver', [0xff00, 1], [0xff00, 2]), ap(0x46d, 0xc52b, 'USB Receiver', [0xff00, 1], [0xff00, 2]), ap(0x46d, 0xc094, 'PRO X Wireless', [0xff00, 1], [0xff00, 2])], r = await mostra(l);
  assert.deepEqual(r.lista, l.map(d => d.productName)); assert.deepEqual(r.plugado, r.lista); assert.equal(r.outros.length, l.length);
});
