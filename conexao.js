// conexao.js - teste de conexão: ping, oscilação e perda até o roteador, a internet e servidores de jogo, para dizer onde está o problema.
// Só manda pacotes de ping comuns. Contas e diagnóstico sem dependência do Electron (testados em test/).
const { PLACA } = require('./rede');
const SDR = 'https://api.steampowered.com/ISteamApps/GetSDRConfig/v1/?appid=730';
const POPS = { gru: 'São Paulo', eze: 'Buenos Aires', scl: 'Santiago', lim: 'Lima', iad: 'Virgínia', atl: 'Atlanta', lax: 'Los Angeles', mad: 'Madri', fra: 'Frankfurt', par: 'Paris', lhr: 'Londres', waw: 'Varsóvia', sto: 'Estocolmo' };
const pops = j => Object.entries((j && j.pops) || {}).filter(([k, v]) => POPS[k] && v && Array.isArray(v.relays) && v.relays[0]).map(([k, v]) => ({ id: 'cs2:' + k, n: POPS[k], h: v.relays[0].ipv4 })).filter(x => /^\d{1,3}(\.\d{1,3}){3}$/.test(x.h));
const HOST = /^[a-z0-9.-]{3,80}$/i;
// cada linha da saída: "g|rota|rede|tipo|velocidade" no começo e "p|id|ms" (ms = -1 quando não respondeu)
// conta: a cada volta, também diz quanto a placa da internet já recebeu e enviou: "b|instante|recebidos|enviados"
const script = (list, rounds, gap = 200, conta = false) => `$ErrorActionPreference='SilentlyContinue';[Console]::OutputEncoding=[Text.Encoding]::UTF8;$t=[ordered]@{};
${PLACA};$g='';if($c){$g=[string]@($c.IPv4DefaultGateway)[0].NextHop;$a=$c.NetAdapter;[Console]::WriteLine('g|'+$g+'|'+$c.InterfaceAlias+'|'+$a.PhysicalMediaType+'|'+$a.LinkSpeed)}else{[Console]::WriteLine('g||||')}
if($g){$t['gw']=$g};${list.filter(x => HOST.test(x.h)).map(x => `$t['${x.id.replace(/[^a-z0-9:]/gi, '')}']='${x.h}'`).join(';')};
$ip=@{};foreach($k in @($t.Keys)){$h=$t[$k];if($h -match '^[0-9.]+$'){$ip[$k]=$h}else{$r=[Net.Dns]::GetHostAddresses($h)|Where-Object{$_.AddressFamily -eq 'InterNetwork'}|Select-Object -First 1;if($r){$ip[$k]=$r.ToString()}}}
${conta ? "$nic=$null;if($c){$nic=[Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()|Where-Object{$_.Name -eq $c.InterfaceAlias}|Select-Object -First 1};$rel=[Diagnostics.Stopwatch]::StartNew();" : ''}for($i=0;$i -lt ${rounds};$i++){$s=[Diagnostics.Stopwatch]::StartNew();$j=@{};foreach($k in @($ip.Keys)){$j[$k]=(New-Object Net.NetworkInformation.Ping).SendPingAsync($ip[$k],1000)};try{[void][Threading.Tasks.Task]::WaitAll([Threading.Tasks.Task[]]@($j.Values),1500)}catch{};foreach($k in @($j.Keys)){$v=-1;$x=$j[$k];if($x.Status -eq 'RanToCompletion' -and $x.Result.Status -eq 'Success'){$v=$x.Result.RoundtripTime};[Console]::WriteLine('p|'+$k+'|'+$v)};${conta ? "if($nic){$e=$nic.GetIPStatistics();[Console]::WriteLine('b|'+$rel.ElapsedMilliseconds+'|'+$e.BytesReceived+'|'+$e.BytesSent)};" : ''}[Console]::WriteLine('r|'+($i+1));$w=${gap}-$s.ElapsedMilliseconds;if($w -gt 0){Start-Sleep -Milliseconds $w}}`;
const r1 = n => Math.round(n * 10) / 10;
function stats(l) {
  const ok = l.filter(v => v >= 0); if (!ok.length) return { n: l.length, dead: true };
  let j = 0, m = 0, p = null; for (const v of l) { if (v >= 0 && p != null) { j += Math.abs(v - p); m++; } p = v >= 0 ? v : null; }
  return { n: l.length, avg: r1(ok.reduce((a, b) => a + b, 0) / ok.length), min: Math.min(...ok), max: Math.max(...ok), jit: r1(m ? j / m : 0), loss: r1((l.length - ok.length) / l.length * 100) };
}
// onde está o problema: a primeira parte do caminho que falha explica as seguintes
function diag(s, wifi) {
  const bad = (x, j) => x && !x.dead && (x.loss >= 2 || x.jit > j), gw = s.gw, net = [s.cf, s.gg].filter(x => x && !x.dead), game = Object.entries(s).filter(([k, x]) => /^(cs2|fn|val)/.test(k) && !x.dead).map(x => x[1]);
  if (!net.length && !game.length) return !gw || gw.dead ? 'off' : 'nonet';
  if (gw && !gw.dead && (bad(gw, 6) || gw.avg > 12)) return wifi ? 'wifi' : 'local';
  if (net.length && net.every(x => bad(x, 12))) return 'isp';
  if (game.length && game.every(x => bad(x, 15))) return 'route';
  if (net.some(x => bad(x, 12)) || game.some(x => bad(x, 15))) return 'mixed';
  return 'ok';
}
module.exports = { SDR, POPS, pops, script, stats, diag, FIXED: [{ id: 'cf', h: '1.1.1.1' }, { id: 'gg', h: '8.8.8.8' }, { id: 'fn', h: 'ping-br.ds.on.epicgames.com' }], TCP: { id: 'val', h: 'ec2.sa-east-1.amazonaws.com', p: 443 } }; // a Riot não responde a ping e o que ela publica passa pela Cloudflare: mede a Amazon de São Paulo, onde ela hospeda partidas
