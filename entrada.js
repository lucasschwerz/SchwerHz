// entrada.js - mouse, teclado, teclas de aderência e atraso dos menus. O Windows só lê estes valores do registro quando a pessoa entra na conta,
// então, depois de gravar (ou de devolver o original), avisamos o Windows pela mesma chamada que o Painel de Controle usa. Assim vale na hora.
const IDS = ['mouse', 'kbrepeat', 'sticky', 'menudelay'];
const CS = `using System;using System.Runtime.InteropServices;using Microsoft.Win32;public static class LBIN{
[StructLayout(LayoutKind.Sequential)]public struct K{public uint cb,fl;}
[StructLayout(LayoutKind.Sequential)]public struct F{public uint cb,fl,a,b,c,d;}
[DllImport("user32.dll",EntryPoint="SystemParametersInfoW")]static extern bool M(uint a,uint u,int[] p,uint f);
[DllImport("user32.dll",EntryPoint="SystemParametersInfoW")]static extern bool S(uint a,uint u,IntPtr p,uint f);
[DllImport("user32.dll",EntryPoint="SystemParametersInfoW")]static extern bool N(uint a,uint u,ref int p,uint f);
[DllImport("user32.dll",EntryPoint="SystemParametersInfoW")]static extern bool Q(uint a,uint u,ref K p,uint f);
[DllImport("user32.dll",EntryPoint="SystemParametersInfoW")]static extern bool R(uint a,uint u,ref F p,uint f);
static int V(string k,string v,int d){object o=Registry.GetValue("HKEY_CURRENT_USER\\\\Control Panel\\\\"+k,v,null);int n;return o!=null&&int.TryParse(o.ToString(),out n)?n:d;}
static bool Key(uint get,string k,int d){K x=new K();x.cb=8;if(!Q(get,8,ref x,0))return false;x.fl=(uint)V("Accessibility\\\\"+k,"Flags",d);return Q(get+1,8,ref x,2);}
static bool Filter(){F x=new F();x.cb=24;if(!R(0x32,24,ref x,0))return false;x.fl=(uint)V("Accessibility\\\\Keyboard Response","Flags",126);return R(0x33,24,ref x,2);}
public static string Go(string id){bool ok=true;
if(id=="mouse")ok=M(4,0,new int[]{V("Mouse","MouseThreshold1",6),V("Mouse","MouseThreshold2",10),V("Mouse","MouseSpeed",1)},2);
if(id=="kbrepeat"){ok&=S(0x17,(uint)V("Keyboard","KeyboardDelay",1),IntPtr.Zero,2);ok&=S(0x0B,(uint)V("Keyboard","KeyboardSpeed",31),IntPtr.Zero,2);}
if(id=="sticky"){ok&=Key(0x3A,"StickyKeys",510);ok&=Filter();ok&=Key(0x34,"ToggleKeys",62);}
if(id=="menudelay")ok=S(0x6B,(uint)V("Desktop","MenuShowDelay",400),IntPtr.Zero,2);
return ok?"OK":"ERR";}
public static string Get(){int[] m=new int[3];int d=-1,s=-1,w=-1;K a=new K(),b=new K();F f=new F();a.cb=b.cb=8;f.cb=24;M(3,0,m,0);N(0x16,0,ref d,0);N(0x0A,0,ref s,0);N(0x6A,0,ref w,0);Q(0x3A,8,ref a,0);R(0x32,24,ref f,0);Q(0x34,8,ref b,0);
return m[0]+","+m[1]+","+m[2]+";"+d+","+s+";"+a.fl+","+f.fl+","+b.fl+";"+w;}}`;
const script = id => { if (id !== 'get' && !IDS.includes(id)) throw new Error('ajuste inválido'); return `Add-Type -TypeDefinition @'\n${CS}\n'@;${id === 'get' ? '[LBIN]::Get()' : `[LBIN]::Go('${id}')`}`; };
// põe o aviso no fim de "ligar", de "desligar" e de "devolver o original". Se o Windows não responder, o valor já está gravado e vale na próxima entrada na conta
function wire(T, psx, log) {
  for (const id of IDS) { const t = T.find(x => x.id === id); if (!t) continue;
    const live = async () => { const r = await psx(script(id)); if (String(r.out).trim() !== 'OK') log(`${id}: gravado, mas só vale ao entrar na conta de novo`); return { ok: true }; };
    t.on = [...t.on, live]; t.off = [...t.off, live]; t.offMore = [...(t.offMore || []), live]; }
}
module.exports = { IDS, script, wire };
