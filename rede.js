// rede.js - qual placa de rede é a da internet. Programas como Radmin VPN e Hamachi criam uma placa própria que também diz ter roteador e aparece primeiro na lista do Windows.
// PLACA deixa em $c a placa por onde a internet sai de verdade. Se o Windows não disser, fica a de menor custo, que é a conta que ele mesmo faz. Só lê.
const PLACA = "$l=@(Get-NetIPConfiguration|Where-Object{$_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq 'Up'});$c=$null;"
  + "try{$x=@(Find-NetRoute -RemoteIPAddress 1.1.1.1 -ErrorAction Stop|Where-Object{$_.NextHop})[0].InterfaceIndex;$c=$l|Where-Object{$_.InterfaceIndex -eq $x}|Select-Object -First 1}catch{};"
  + "if(-not $c){$c=$l|Sort-Object{[int]@($_.IPv4DefaultGateway)[0].RouteMetric+[int]$_.NetIPv4Interface.InterfaceMetric}|Select-Object -First 1}";
module.exports = { PLACA };
