// rede.test.js - 1.6.5: qual placa de rede é a da internet (Radmin VPN não é) e leitores que não ficam para trás em segundo plano.
const test = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path'), { EventEmitter } = require('events'), { execFile } = require('child_process');
const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), tenta = f => { try { return require(f); } catch { return {}; } }, Rede = tenta('../rede'), Vivo = tenta('../vivo');
// placas de mentira no lugar das do Windows: [número, nome, roteador, custo da rota, custo da placa]
const RAD = [11, 'Radmin VPN', '26.0.0.1', 9256, 1], ETH = [13, 'Ethernet', '192.168.3.1', 0, 25], WIFI = [7, 'Wi-Fi', '192.168.0.1', 0, 45];
const ps = (l, rota) => new Promise((ok, no) => {
  const p = ([i, n, g, r, m]) => `[pscustomobject]@{InterfaceIndex=${i};InterfaceAlias='${n}';IPv4DefaultGateway=@([pscustomobject]@{NextHop='${g}';RouteMetric=${r}});NetIPv4Interface=[pscustomobject]@{InterfaceMetric=${m}};NetAdapter=[pscustomobject]@{Status='Up'}}`;
  const falso = `function Get-NetIPConfiguration{@(${l.map(p).join(',')})};function Find-NetRoute{param($RemoteIPAddress,$ErrorAction)${rota === undefined ? "throw 'sem este comando'" : `@([pscustomobject]@{InterfaceIndex=${rota};IPAddress='x'},[pscustomobject]@{InterfaceIndex=${rota};NextHop='y'})`}};`;
  execFile('powershell', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from("$ProgressPreference='SilentlyContinue';" + falso + Rede.PLACA + ';[string]$c.InterfaceAlias', 'utf16le').toString('base64')], { windowsHide: true }, (e, o) => e ? no(e) : ok(o.trim()));
}), win = { skip: process.platform !== 'win32' };
test('rede: com o Radmin VPN ligado, vale a placa por onde a internet sai', win, async () => {
  A.deepEqual(await Promise.all([ps([RAD, ETH], 13), ps([ETH, RAD], 13), ps([RAD, ETH, WIFI], 7)]), ['Ethernet', 'Ethernet', 'Wi-Fi']);
});
test('rede: se o Windows não disser a rota, vale a de menor custo; VPN sem roteador próprio cai na placa de verdade; sem rede, nada', win, async () => {
  A.deepEqual(await Promise.all([ps([RAD, ETH]), ps([RAD, WIFI, ETH]), ps([RAD, ETH], 99), ps([])]), ['Ethernet', 'Ethernet', 'Ethernet', '']);
});
test('rede: Conexão e DNS usam a mesma escolha, e ninguém pega a primeira da lista', () => {
  for (const f of ['conexao.js', 'novos.js', 'novos2.js']) { A.ok(!/Get-NetIPConfiguration/.test(src(f)), f); A.match(src(f), /PLACA/, f); }
  A.ok(require('../conexao').script([], 1).includes(Rede.PLACA));
});
test('rede: quem não responde ao ping aparece como "não respondeu", nunca como "perdeu" ou um traço', () => { const t = src('telas4.js'); A.ok(!t.includes("'perdeu'")); A.match(t, /x\.dead \? 'não respondeu'/); });

// processo de mentira: como no Windows, o aviso de que fechou chega DEPOIS do pedido
function vivo() {
  const l = [], v = Vivo.unico(() => { const p = new EventEmitter(); p.kill = () => { if (!p.fim) { p.fim = 1; setTimeout(() => { p.morto = 1; p.emit('exit', 0); }, 5); } }; l.push(p); return p; });
  return { v, l, abertos: () => l.filter(p => !p.fim).length };
}
const espera = ms => new Promise(r => setTimeout(r, ms));
test('leitor: trocar de janela rápido não deixa nenhum para trás', async () => {
  const { v, l, abertos } = vivo(); for (let i = 0; i < 6; i++) { v.abre(); v.fecha(); v.abre(); await espera(8); A.equal(abertos(), 1); A.ok(v.aberto(), 'o aviso do antigo não pode apagar o novo'); }
  v.fecha(); await espera(10); A.equal(abertos(), 0); A.ok(!v.aberto()); A.equal(l.length, 7);
});
test('leitor: pedir duas vezes abre um só, e o que caiu sozinho pode voltar', async () => { const { v, l } = vivo(); v.abre(); v.abre(); A.equal(l.length, 1); l[0].emit('exit', 1); A.ok(!v.aberto()); v.abre(); A.equal(l.length, 2); });
test('leitor: Início e timer usam o leitor único, e o do Início fecha sozinho se o programa sumir', () => {
  const m = src('main.js'); A.ok(!/livePS\s*=\s*(null|spawn)/.test(m)); A.match(m, /unico\(/); A.match(src('novos.js'), /unico\(/); A.match(m, /Get-Process -Id \$\{process\.pid\}\)\)\{exit\}/);
});
test('leve: o Início só confere o PC sozinho com a janela em uso', () => { A.match(src('telas14.js'), /setInterval\(\(\) => \{ if \(page === 'home' && !document\.hidden && document\.hasFocus\(\)\) hmScan\(\);/); });
test('rede: roteador que responde na hora aparece como "<1 ms", não como "0 ms"', () => { const t = src('telas4.js'), f = eval('(dcm => ' + (t.match(/const nMs = (.+);\r?\n/) || [])[1] + ')')(x => String(x)); A.equal(f(0), '&lt;1 ms'); A.equal(f(.4), '&lt;1 ms'); A.equal(f(1), '1 ms'); A.equal(f(12.4), '12.4 ms'); });
