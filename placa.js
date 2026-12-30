// placa.js - temperatura, memória em uso e driver da placa de vídeo pelo próprio Windows, para AMD, Intel e integradas (a NVIDIA continua pelo nvidia-smi).
// A temperatura é a mesma do Gerenciador de Tarefas (D3DKMT, desde o Windows 10 1803). Quem preenche é o driver: placa integrada costuma não informar, e aí a tela diz isso.
// Só leitura, sem administrador. A parte "tela" é usada pela interface. Testado em test/placa.test.js.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(require('./fps')); else root.PLACA = make(root.FPS); })(this, function (FPS) {
  const CS = `using System;using System.Text;using System.Runtime.InteropServices;
public class LBGP{
[StructLayout(LayoutKind.Sequential)]struct AI{public uint h;public uint lo;public int hi;public uint n;public int p;}
[StructLayout(LayoutKind.Sequential)]struct EA{public uint n;public IntPtr p;}
[StructLayout(LayoutKind.Sequential)]struct QA{public uint h;public int t;public IntPtr p;public uint s;}
[DllImport("gdi32.dll")]static extern int D3DKMTEnumAdapters2(ref EA a);
[DllImport("gdi32.dll")]static extern int D3DKMTQueryAdapterInfo(ref QA a);
[DllImport("gdi32.dll")]static extern int D3DKMTCloseAdapter(ref uint h);
static byte[] Q(uint h,int t,int n){byte[] b=new byte[n];IntPtr v=Marshal.AllocHGlobal(n);try{Marshal.Copy(b,0,v,n);QA q=new QA();q.h=h;q.t=t;q.p=v;q.s=(uint)n;if(D3DKMTQueryAdapterInfo(ref q)==0)Marshal.Copy(v,b,0,n);return b;}finally{Marshal.FreeHGlobal(v);}}
public static string Get(){StringBuilder o=new StringBuilder();EA e=new EA();if(D3DKMTEnumAdapters2(ref e)!=0||e.n==0)return "";int z=Marshal.SizeOf(typeof(AI));e.n+=4;IntPtr m=Marshal.AllocHGlobal(z*(int)e.n);
try{e.p=m;if(D3DKMTEnumAdapters2(ref e)!=0)return "";for(int i=0;i<e.n;i++){AI a=(AI)Marshal.PtrToStructure(new IntPtr(m.ToInt64()+i*z),typeof(AI));byte[] d=Q(a.h,31,28),t=Q(a.h,15,4),s=Q(a.h,3,24),p=Q(a.h,62,64);
o.Append("A|"+a.hi.ToString("X")+"_"+a.lo.ToString("X")+"|"+BitConverter.ToUInt32(d,4).ToString("X4")+"|"+BitConverter.ToUInt32(d,8).ToString("X4")+"|"+BitConverter.ToUInt32(t,0)+"|"+BitConverter.ToInt64(s,0)+"|"+(BitConverter.ToInt64(s,8)+BitConverter.ToInt64(s,16))+"|"+BitConverter.ToUInt32(p,56)+"\\n");uint h=a.h;D3DKMTCloseAdapter(ref h);}}finally{Marshal.FreeHGlobal(m);}
return o.ToString();}
}`;
  // PREPARA roda uma vez (nomes e drivers não mudam); LE roda a cada leitura e termina com a linha F
  const PREPARA = `Add-Type -TypeDefinition @'\n${CS}\n'@;$amd=@{};Get-ChildItem 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}'|ForEach-Object{$k=Get-ItemProperty $_.PSPath;if($k.DriverDesc -and $k.RadeonSoftwareVersion){$amd[[string]$k.DriverDesc]=[string]$k.RadeonSoftwareVersion}};
$nomes=@(Get-CimInstance Win32_VideoController|ForEach-Object{if($_.PNPDeviceID -match 'VEN_([0-9A-F]{4})&DEV_([0-9A-F]{4})'){'N|'+$Matches[1]+'|'+$Matches[2]+'|'+([string]$_.Name -replace '\\|',' ')+'|'+$_.DriverVersion+'|'+$amd[[string]$_.Name]}});`;
  const LE = `$nomes|ForEach-Object{[Console]::Out.WriteLine($_)};try{[Console]::Out.Write([LBGP]::Get())}catch{};Get-CimInstance Win32_PerfRawData_GPUPerformanceCounters_GPUAdapterMemory|ForEach-Object{if($_.Name -match 'luid_0x([0-9A-F]+)_0x([0-9A-F]+)'){[Console]::Out.WriteLine('M|'+[Convert]::ToInt64($Matches[1],16).ToString('X')+'_'+[Convert]::ToInt64($Matches[2],16).ToString('X')+'|'+$_.DedicatedUsage+'|'+$_.SharedUsage)}};[Console]::Out.WriteLine('F');[Console]::Out.Flush();`;
  const script = (own, ms) => `$ErrorActionPreference='SilentlyContinue';[Console]::OutputEncoding=[Text.Encoding]::UTF8;try{[System.Diagnostics.Process]::GetCurrentProcess().PriorityClass='Idle'}catch{};${PREPARA}while($true){if(-not(Get-Process -Id ${+own || 0})){exit};${LE}Start-Sleep -Milliseconds ${+ms}}`;

  // junta as linhas até o F e devolve as placas de verdade (sem as de software e as telas virtuais)
  function junta() {
    let N = {}, l = [], m = {};
    return linha => {
      const x = String(linha).trim().split('|');
      if (x[0] === 'N' && x.length >= 5) N[x[1] + x[2]] = { n: x[3], drv: x[5] || x[4] || '' };
      else if (x[0] === 'A' && x.length === 8) l.push({ id: x[1], k: x[2] + x[3], ty: +x[4], ded: +x[5] || 0, sh: +x[6] || 0, c: +x[7] || 0 });
      else if (x[0] === 'M' && x.length === 4) m[x[1]] = { du: +x[2] || 0, su: +x[3] || 0 };
      else if (x[0] === 'F') {
        const r = l.filter(a => !(a.ty & 0x44) && N[a.k]).map(a => { const n = N[a.k], u = m[a.id], t = Math.round(a.c / 10), int = FPS.isI(n.n) || (!FPS.isD(n.n) && a.ded <= 2 ** 30); return { n: n.n, drv: n.drv, int, temp: t >= 5 && t <= 125 ? t : null, use: u ? (int ? u.du + u.su : u.du) : null, tot: int ? a.ded + a.sh : a.ded }; });
        N = {}; l = []; m = {}; return r;
      }
      return null;
    };
  }
  // a placa que o programa mostra: a de mesmo nome; sem ela, a dedicada; sem ela, a que tem mais memória
  const escolhe = (l, nome) => (l || []).find(a => a.n === nome) || (l || []).find(a => FPS.isD(a.n)) || [...(l || [])].sort((a, b) => b.tot - a.tot)[0] || null;
  const MB = 2 ** 20, info = a => a ? { ok: true, win: 1, name: a.n, int: a.int, temp: a.temp, mem: a.use === null ? null : a.use / MB, memT: a.tot / MB || null, drv: a.drv } : { ok: false };

  // um processo só, aberto enquanto alguém estiver olhando a aba e fechado 10 s depois do último pedido
  function leitor({ spawn, pid, log = () => {} }) {
    let p = null, ult = null, fila = [], fim = null;
    const solta = l => { ult = l; const f = fila; fila = []; for (const r of f) r(l); };
    const fecha = () => { clearTimeout(fim); const q = p; p = null; ult = null; if (q) try { q.kill(); } catch {} solta(null); };
    const abre = () => {
      const q = p = spawn('powershell', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(script(pid, 3000), 'utf16le').toString('base64')], { windowsHide: true }), le = junta(); let b = '';
      const caiu = e => { if (p !== q) return; if (e && e.message) log('placa: ' + e.message); p = null; solta(null); };
      q.stdout.on('data', d => { b += d; const l = b.split(/\r?\n/); b = l.pop(); for (const x of l) { const r = le(x); if (r && p === q) solta(r); } }); q.on('error', caiu); q.on('exit', caiu);
    };
    return { fecha, ler: () => { clearTimeout(fim); fim = setTimeout(fecha, 10000); if (fim.unref) fim.unref(); if (ult) return Promise.resolve(ult); if (!p) try { abre(); } catch (e) { log('placa: ' + e.message); p = null; return Promise.resolve(null); } return new Promise(r => { const t = setTimeout(r, 9000, null); if (t.unref) t.unref(); fila.push(l => { clearTimeout(t); r(l); }); }); } };
  }

  // o que cada quadro da aba Hardware mostra: [valor, legenda, números da legenda, % da barra, números do valor]
  const NAO = 'O driver desta placa não informa', g1 = (mb, dec, c = 1) => (mb / 1024).toFixed(c).replace('.', dec);
  function tela(g, dec) {
    if (!g || !g.ok) return { temp: ['—', 'Não deu para ler agora', [], 0] };
    const o = {}, q = g.win ? [80, 95] : [75, 85]; // as placas NVIDIA baixam o clock mais cedo
    o.temp = g.temp > 0 ? [g.temp + ' °C', g.temp < q[0] ? 'Normal' : g.temp < q[1] ? 'Quente' : 'Alta demais', [], g.temp] : ['—', NAO, [], 0];
    const pc = g.mem !== null && g.memT ? g.mem / g.memT * 100 : null;
    o.mem = pc === null ? null : g.int ? [g1(g.mem, dec) + ' GB', 'Usa a RAM do PC, até {0} GB', [g1(g.memT, dec, 0)], pc] : ['{0} de {1} GB', '{0}% usada', [Math.round(pc)], pc, [g1(g.mem, dec), g1(g.memT, dec, 0)]];
    o.drv = g.drv || '—'; return o;
  }
  // uso ao vivo pelo contador do Windows: número, -1 quando a leitura falhou, nada enquanto a primeira não chega
  const uso = r => r >= 0 && r !== null ? [r + '%', 'da placa de vídeo', [], r] : ['—', r === -1 ? 'Não deu para ler agora' : 'Lendo...', [], 0];
  return { uso, script, PREPARA, LE, junta, escolhe, info, leitor, tela };
});
