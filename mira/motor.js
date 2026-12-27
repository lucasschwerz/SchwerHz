// motor.js - 1.6.0: desenha o treino de mira direto na placa de vídeo (WebGL2). A câmera fica parada em 0,0,0 e só gira, e isso deixa quase tudo ser calculado
// na própria placa: sala, esferas e corpos são contas exatas por pixel, sem malha, sem textura e sem serrilhado. Um quadro inteiro são 4 a 7 chamadas de desenho.
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else g.MOTOR = f(); })(this, () => {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  // cor de base do cenário. Os três com receita própria vieram da primeira versão; qualquer outra cor (inclusive a que a pessoa escolher) passa por paleta()
  const AMB = { brasa: { f: '#190a0c', l: '#4c2329', n: '#0a0405', b: '#301419', br: .55 }, noite: { f: '#0b0a12', l: '#2b2545', n: '#05050a', b: '#17142a', br: .55 }, preto: '#000000', estudio: { f: '#3b3e49', l: '#585c6b', n: '#2b2d36', b: '#4a4e5c', br: .32 }, azul: '#0d1b33', verde: '#10291f', vinho: '#2b0f1d', areia: '#b8a586', dia: { f: '#c9cedb', l: '#aab1c4', n: '#e6e9f1', b: '#8d95aa', br: .12 } };
  const brilho = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2], mist = (a, b, k) => a.map((v, i) => v + ((Array.isArray(b) ? b[i] : b) - v) * k);
  function paleta(x) { // fundo, linha, sombra, cobertura, força da luz e cor do corpo do boneco
    const q = AMB[x] || (/^#[0-9a-f]{6}$/i.test(x || '') ? x : AMB.brasa), t = typeof q === 'object', f = hex(t ? q.f : q), y = brilho(f), e = y < .5, z = t ? { f, l: hex(q.l), n: hex(q.n), b: hex(q.b), br: q.br } : { f, l: mist(f, e ? 1 : 0, e ? .17 : .16), n: e ? mist(f, 0, .5) : mist(f, 1, .45), b: mist(f, e ? 1 : 0, e ? .11 : .28), br: e ? Math.max(.16, .56 - y * .95) : .12 };
    const mi = Math.min(1, Math.max(0, (y - .2) / .3)); // mi: em fundo escuro o neon soma luz, em fundo claro ele pinta por cima; ne: força dele
    return { ...z, y, mi, ne: z.br * (1 - mi) + .5 * mi, claro: y >= .5, corpo: y < .1 ? [.36, .34, .5] : y < .3 ? [.7, .73, .82] : y < .46 ? [.86, .88, .95] : y < .7 ? [.15, .16, .23] : [.31, .34, .43] };
  }
  // linhas do chão e das paredes na cor escolhida, com o mesmo contraste que a grade original tem naquele fundo: nunca somem nem gritam
  const tinge = (p, c) => { const d = Math.hypot(...p.l.map((v, i) => v - p.f[i])) * 1.12, e = Math.hypot(...c.map((v, i) => v - p.f[i])); return mist(p.f, c, Math.min(1, d / Math.max(e, 1e-3))); };
  // alvo e fundo parecidos demais: a pessoa perde o alvo de vista
  const parecido = (cor, amb) => { const a = hex(corDe(cor, COR) || COR.ciano), b = paleta(amb).f; return Math.hypot((a[0] - b[0]) * .9, (a[1] - b[1]) * 1.2, (a[2] - b[2]) * .7) < .42; };
  const COR = { ciano: '#35e6ff', coral: '#ff5470', verde: '#3dff8f', amarelo: '#ffd93d', rosa: '#ff62d6', branco: '#ffffff', preto: '#000000' }, LIN = { vermelho: '#ff2b3a', roxo: '#a855f7', azul: '#3f83ff', ciano: '#35e6ff', verde: '#3dff8f', amarelo: '#ffd93d', rosa: '#ff62d6', branco: '#ffffff' };
  // cor de um conjunto pronto ou qualquer #rrggbb; o que não for isso vira null
  const corDe = (x, l) => typeof x !== 'string' ? null : Object.hasOwn(l, x) ? l[x] : /^#[0-9a-f]{6}$/i.test(x) ? x : null;
  const VS_SALA = `#version 300 es
uniform mat3 uR;uniform vec2 uT;out vec3 vR;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vR=uR*vec3(p*uT,-1.);gl_Position=vec4(p,0.,1.);}`;
  // cada cenário é um programa próprio na placa: só o escolhido é compilado, e nenhum paga a conta dos outros. A cor sólida nem usa programa, só limpa a tela
  const PADRAO = {
    grade: 'return linha(u,w,1.)*.35+linha(u,w,4.)*.55;', lisa: 'return 0.;',
    pontos: 'float q=max(w.x,w.y),d=length(fract(u)-.5);return (1.-smoothstep(.075,.075+q*1.4,d))*clamp(1.5-q*2.6,0.,1.);',
    xadrez: 'vec2 q=max(w,1e-4),i=2.*(abs(fract((u-.5*q)*.25)-.5)-abs(fract((u+.5*q)*.25)-.5))/(q*.25)*.5;return (.5-.5*clamp(i.x,-1.,1.)*clamp(i.y,-1.,1.))*.5;',
    listras: 'float q=clamp(w.x*1.2,1e-4,.5),d=abs(fract(u.x*.5)-.5)*2.;return smoothstep(.5-q,.5+q,d)*.42;',
    hex: 'vec2 v=u*.62,r=vec2(1.,1.7320508),h=r*.5,a=mod(v,r)-h,b=mod(v-h,r)-h,g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float e=.5-max(g.x,dot(g,vec2(.5,.8660254))),q=max(w.x,w.y)*.62;return (1.-smoothstep(.014,.014+q*1.3,e))*clamp(1.4-q*3.5,0.,1.)*.8;' };
  const LUZ = 'vec3 luz(vec3 p){vec3 c=vec3(0.);for(int i=0;i<6;i++){if(i>=uK)break;vec3 e=p-uP[i].xyz;c+=uC*uP[i].w*.5/(1.+dot(e,e)*1.6);}return c;}';
  const TOPO = `#version 300 es
precision highp float;in vec3 vR;out vec4 o;uniform vec3 uF,uL,uN,uA,uC;uniform float uB,uM;uniform int uK;uniform vec4 uP[6];
float linha(vec2 u,vec2 w,float k){vec2 g=abs(fract(u/k-.5)-.5)*k;vec2 a=1.-smoothstep(vec2(.012*k),vec2(.012*k)+w*1.2,g);vec2 q=clamp(k*.6/max(w,1e-5)-.4,0.,1.);return max(a.x*q.x,a.y*q.y);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 neon(vec3 c,float g){g*=uB;return c*(1.-min(g,1.)*uM)+uA*g;}
${LUZ}`;
  const fsSala = tipo => tipo === 'horizonte' ? TOPO + `
void main(){vec3 d=normalize(vR);float el=d.y;vec3 c;
if(el<0.){vec3 p=vR*(-1.7/min(vR.y,-1e-4));vec2 w=clamp(fwidth(p.xz),vec2(0.),vec2(4.));float r=length(p.xz),nv=exp(-r*.03);c=mix(uN,uF,nv+.1);c=mix(c,uL,(linha(p.xz,w,1.)*.4+linha(p.xz,w,4.)*.6)*exp(-r*.022));c+=luz(p);}
else{c=mix(uF,uN,clamp(el*1.6,0.,1.));if(dot(uF,vec3(.2126,.7152,.0722))<.22){vec3 a=abs(d);vec3 v=a.z>a.x&&a.z>a.y?vec3(d.xy/a.z,sign(d.z)):a.x>a.y?vec3(d.zy/a.x,2.*sign(d.x)):vec3(d.xz/a.y,4.);vec2 g=v.xy*13.,i=floor(g);float h=h12(i+v.z*71.);if(h>.72){vec2 q=vec2(h12(i+3.7),h12(i+9.1))*.7+.15;float k=length(fract(g)-q),ww=fwidth(g.x)+fwidth(g.y),z=.012+.03*fract(h*37.);c+=vec3(.75,.8,1.)*(1.-smoothstep(z,z+ww*.8,k))*min(1.,z/ww*2.2)*.6*smoothstep(.02,.2,el);}}}
c=neon(c,exp(-abs(el)*26.)*.9+exp(-abs(el)*5.)*.3);c+=(h12(gl_FragCoord.xy)-.5)/160.;o=vec4(c,1.);}` : TOPO + `
const vec3 LO=vec3(-19.,-1.7,-21.),HI=vec3(19.,8.5,15.);
float pad(vec2 u,vec2 w){${PADRAO[tipo] || PADRAO.grade}}
void main(){vec3 lado=step(0.,vR),t3=mix(LO,HI,lado)/(vR+(lado*2.-1.)*1e-6);float t=min(t3.x,min(t3.y,t3.z));vec3 p=vR*t;vec2 u;float f;
if(t==t3.y){u=p.xz;f=vR.y<0.?1.:.35;}else if(t==t3.x){u=p.zy;f=.62;}else{u=p.xy;f=.8;}
vec2 w=clamp(fwidth(u),vec2(0.),vec2(.6));float d=length(p),nv=exp(-d*.032);vec3 c=mix(uN,uF,f*nv+.12);
c=mix(c,uL,pad(u,w)*nv*f);
float bx=min(min(abs(p.x-LO.x),abs(p.x-HI.x)),min(abs(p.z-LO.z),abs(p.z-HI.z)));float jy=min(length(vec2(bx,p.y-HI.y)),length(vec2(bx,p.y-LO.y))*1.25);
c=neon(c,exp(-jy*1.15)*.85+exp(-jy*.28)*.22);c+=luz(p);
c+=(h12(gl_FragCoord.xy)-.5)/160.;o=vec4(c,1.);}`;
  const SALAS = ['grade', 'solido', 'lisa', 'pontos', 'xadrez', 'listras', 'hex', 'horizonte'];
  // esfera e corpo: a distância do raio até o eixo diz, sem erro, se o pixel está dentro, na borda ou no brilho em volta
  const VS_ALVO = `#version 300 es
layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 m;uniform mat3 uR;uniform vec2 uT;out vec3 vP;flat out vec4 A,B,C,M;out float vE;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 k=(a.xyz+b.xyz)*.5;float r=a.w,e=length(b.xyz-a.xyz)*.5+r*(1.+1.1*step(.001,b.w));float D=length(k);D=max(D,e*1.02);vec3 f=normalize(k),u=normalize(cross(f,abs(f.y)<.98?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(u,f);
vP=k+(u*q.x+v*q.y)*e*D/sqrt(D*D-e*e)*1.02;A=a;B=b;C=c;M=m;vE=r*2.1;vec3 z=vP*uR;gl_Position=vec4(z.xy/uT,0.,-z.z);}`;
  const FS_ALVO = `#version 300 es
precision highp float;in vec3 vP;in float vE;flat in vec4 A,B,C,M;out vec4 o;
void main(){vec3 d=normalize(vP),h=B.xyz-A.xyz;float r=A.w,bb=dot(h,h),bd=dot(h,d),s=bb<1e-7?0.:clamp((dot(A.xyz,d)*bd-dot(A.xyz,h))/max(bb-bd*bd,1e-6),0.,1.);vec3 P=A.xyz+s*h;float t=dot(P,d);float q=length(P-d*t),w=fwidth(q)*.8+1e-5,cov=1.-smoothstep(r-w,r+w,q);
vec3 n=normalize(d*(t-sqrt(max(r*r-q*q,0.)))-P+1e-6);float l=dot(n,normalize(vec3(.35,.85,.42)))*.5+.5,rim=pow(clamp(1.+dot(n,d),0.,1.),2.6),sp=pow(max(dot(reflect(d,n),normalize(vec3(.35,.85,.42))),0.),38.);
vec3 cor=C.rgb*M.y,k=cor*(.34+.78*l*l)+mix(cor,vec3(M.y),.55)*rim*.42+vec3(sp*.35*M.y);
if(C.w<1.){float y=n.y*.5+.5,v=smoothstep(C.w-.012,C.w+.012,y);k=mix(k,k*.2+C.rgb*.03+M.w*.45,v);}
k=mix(k,vec3(1.),M.x*.65);float g=B.w*exp(-max(q-r,0.)/r*3.1)*smoothstep(vE,r,q)*(1.-cov);o=vec4(k*cov+cor*g,cov)*M.z;}`;
  const VS_CX = `#version 300 es
layout(location=0) in vec3 c;layout(location=1) in vec3 e;uniform mat3 uR;uniform vec2 uT;out vec3 vN,vQ;flat out vec3 vE;
const vec3 F[6]=vec3[6](vec3(1.,0.,0.),vec3(-1.,0.,0.),vec3(0.,1.,0.),vec3(0.,-1.,0.),vec3(0.,0.,1.),vec3(0.,0.,-1.));const vec2 Q[6]=vec2[6](vec2(-1.,-1.),vec2(1.,-1.),vec2(1.,1.),vec2(-1.,-1.),vec2(1.,1.),vec2(-1.,1.));
void main(){vec3 n=F[gl_VertexID/6];vec2 q=Q[gl_VertexID%6];vec3 u=abs(n.y)>.5?vec3(1.,0.,0.):vec3(0.,1.,0.),v=cross(n,u);vec3 p=n+u*q.x+v*q.y;vN=n;vE=e;vec3 P=c+p*e+(u*q.x+v*q.y)*.05;vQ=P-c;float vis=dot(n,-(c+n*e));vec3 z=P*uR;gl_Position=vis>0.?vec4(z.xy/uT,0.,-z.z):vec4(2.,2.,2.,1.);}`;
  const FS_CX = `#version 300 es
precision highp float;in vec3 vN,vQ;flat in vec3 vE;out vec4 o;uniform vec3 uK,uA;uniform float uB,uM;
void main(){float l=vN.y>.5?1.3:vN.z>.5?1.:.72;vec3 k=uK*l*(.86+.28*(vQ.y/vE.y*.5+.5));vec3 d=vE-abs(vQ)+abs(vN)*99.;float b=min(d.x,min(d.y,d.z)),w=fwidth(b),a=clamp(b/w+.5,0.,1.);k=mix(k,uA*(.35+uB)+uK*.55*(1.-.75*uM),(1.-smoothstep(.012,.012+w*1.4,b))*.85);o=vec4(k,1.)*a;}`;
  const VS_PO = `#version 300 es
layout(location=0) in vec4 a;layout(location=1) in vec4 c;uniform mat3 uR;uniform vec2 uT;uniform float uAs;out vec2 q;out vec4 k;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;k=c;vec3 z=a.xyz*uR;gl_Position=vec4(z.xy/uT+q*a.w/uT,0.,-z.z);}`;
  const FS_PO = `#version 300 es
precision mediump float;in vec2 q;in vec4 k;uniform float uD;out vec4 o;void main(){float d=dot(q,q),a=k.a*exp(-d*4.)*step(d,1.);o=vec4(k.rgb*a,a*uD);}`;
  const VS_TX = `#version 300 es
uniform vec4 uX;out vec2 q;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);q=vec2(p.x,1.-p.y);gl_Position=vec4(uX.xy+p*uX.zw,0.,1.);}`;
  const FS_TX = `#version 300 es
precision mediump float;in vec2 q;uniform sampler2D uS;uniform vec4 uC;out vec4 o;void main(){o=uC.a>=0.?texture(uS,q)*uC.a:vec4(uC.rgb,1.)*-uC.a;}`;

  // op: { cor, amb, sala, risco, leve }. Sem desynchronized de propósito: medido no Windows, ele prende o modo livre em 58 quadros, e sem ele passam de 580
  function Motor(canvas, op) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, /* toda borda já sai lisa pela conta: o antisserrilhado da placa só custaria quadros */ depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.foto, premultipliedAlpha: true }); if (!gl) return null;
    const prog = (v, f, u) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('motor: ' + (gl.getProgramInfoLog(p) || gl.getAttachedShaders(p).map(x => gl.getShaderInfoLog(x)).join(' '))); return { p, ...Object.fromEntries(u.map(n => [n, gl.getUniformLocation(p, n)])) }; };
    const pSs = {}, sala1 = t => pSs[t] = pSs[t] || prog(VS_SALA, fsSala(t), ['uR', 'uT', 'uF', 'uL', 'uN', 'uA', 'uB', 'uM', 'uK', 'uP', 'uC']), pA = prog(VS_ALVO, FS_ALVO, ['uR', 'uT']), pC = prog(VS_CX, FS_CX, ['uR', 'uT', 'uK', 'uA', 'uB', 'uM']), pP = prog(VS_PO, FS_PO, ['uR', 'uT', 'uD']), pT = prog(VS_TX, FS_TX, ['uX', 'uC']);
    const px1 = new Uint8Array(4), NA = 48, NP = 160, da = new Float32Array(NA * 16), dc = new Float32Array(8 * 6), dp = new Float32Array(NP * 8), P = Array.from({ length: NP }, () => ({ v: 0, x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, t: 0, s: 0 })), R = new Float32Array(9), T = new Float32Array(2), luz = new Float32Array(24), ord = new Int32Array(NA), dis = new Float32Array(NA), tmp = new Float32Array(NA * 16);
    const vao = (buf, l, st) => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW); let o = 0; l.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st * 4, o * 4); gl.vertexAttribDivisor(i, 1); o += n; }); return { v, b }; };
    const vA = vao(da, [4, 4, 4, 4], 16), vC = vao(dc, [3, 3], 6), vP = vao(dp, [4, 4], 8), v0 = gl.createVertexArray(); gl.disable(gl.DEPTH_TEST);
    // alvo escuro (preto, por exemplo) não acende: apagado ele puxa para a cor do fundo, e a parte gasta e as faíscas aparecem de outro jeito
    let pal = null, cor = null, apag = null, ami = null, esc = 0, ri = null, lin = null, sala = 'grade'; const meio = [0, 0, 0], tema = q => { if (q.amb) pal = paleta(q.amb); if (q.cor) cor = hex(corDe(q.cor, COR) || COR.ciano); if (q.risco) ri = hex(corDe(q.risco, LIN) || LIN.vermelho); if (pal && cor) { esc = brilho(cor) < .12 ? 1 : 0; apag = mist(pal.f, cor, .28); ami = Math.hypot(...cor.map((v, i) => v - pal.corpo[i])) < .5 ? mist(pal.corpo, brilho(pal.corpo) < .5 ? 1 : 0, .6) : pal.corpo; } if (pal && ri) lin = tinge(pal, ri); if (q.sala) sala = SALAS.includes(q.sala) ? q.sala : 'grade'; if (sala !== 'solido') sala1(sala); };
    tema({ amb: op.amb || 'brasa', cor: op.cor || 'ciano', risco: op.risco || 'vermelho', sala: op.sala || 'grade' });
    let W = 0, H = 0, pi = 0, nA = 0; const tex = {};
    const pon = (x0, y0, z0, r, y1, c, brilho, hp, fl, bri, al) => { if (nA >= NA) return; const i = nA * 16; da[i] = x0; da[i + 1] = y0; da[i + 2] = z0; da[i + 3] = r; da[i + 4] = x0; da[i + 5] = y1; da[i + 6] = z0; da[i + 7] = brilho; da[i + 8] = c[0]; da[i + 9] = c[1]; da[i + 10] = c[2]; da[i + 11] = hp; da[i + 12] = fl; da[i + 13] = bri; da[i + 14] = al; da[i + 15] = esc; dis[nA] = x0 * x0 + y0 * y0 + z0 * z0 - (y0 === y1 ? .3 : 0); nA++; };
    const envia = (p, a, b) => { gl.bindVertexArray(p.v); gl.bindBuffer(gl.ARRAY_BUFFER, p.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, a, 0, b); };
    const alvos = () => { if (!nA) return; for (let i = 0; i < nA; i++) ord[i] = i; for (let i = 1; i < nA; i++) { const k = ord[i]; let j = i - 1; while (j >= 0 && dis[ord[j]] < dis[k]) { ord[j + 1] = ord[j]; j--; } ord[j + 1] = k; } for (let i = 0; i < nA; i++) { const k = ord[i] * 16, q = i * 16; for (let j = 0; j < 16; j++) tmp[q + j] = da[k + j]; } gl.useProgram(pA.p); gl.uniformMatrix3fv(pA.uR, false, R); gl.uniform2fv(pA.uT, T); envia(vA, tmp, nA * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nA); nA = 0; };
    const poeAlvo = o => { const s = Math.min(1, o.idade * 12), e = s * s * (3 - 2 * s), al = Math.min(1, o.idade * 14); let c = cor; if (esc && o.bri < 1) { for (let i = 0; i < 3; i++) meio[i] = apag[i] + (cor[i] - apag[i]) * o.bri; c = meio; } if (!o.bot) return pon(o.x, o.y, o.z, o.r * (.55 + .45 * e), o.y, c, op.leve ? 0 : (pal.claro ? .1 : .34) * o.bri, o.hp, o.luz, esc ? 1 : .25 + .75 * o.bri, al); const h = o.y + 1.62; if (o.fora) { pon(o.x, o.y + .3, o.z, .25, o.y + 1.24, pal.corpo, 0, 1, o.luz * .6, .8, al); return pon(o.x, h, o.z, o.r, h, ami, 0, 1, o.luz, .8, al); } pon(o.x, o.y + .3, o.z, .25, o.y + 1.24, pal.corpo, 0, 1, o.luz * .6, 1, al); pon(o.x, h, o.z, o.r, h, cor, op.leve ? 0 : pal.claro ? .12 : .42, 1, o.luz, 1, al); };
    return {
      gl, get W() { return W; }, get H() { return H; }, get pal() { return pal; }, tema,
      tamanho(w, h) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; gl.viewport(0, 0, w, h); },
      // fov: na horizontal em 16:9. Tela mais larga mostra mais dos lados e a altura fica igual, como nos jogos
      camera(y, p, fov) { const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), tv = Math.tan(fov * Math.PI / 360) * 9 / 16; T[0] = tv * W / H; T[1] = tv; R[0] = cy; R[1] = 0; R[2] = sy; R[3] = -sy * sp; R[4] = cp; R[5] = cy * sp; R[6] = -sy * cp; R[7] = -sp; R[8] = cy * cp; },
      estoura(x, y, z, r, c) { if (op.leve) return; for (let i = 0; i < 22; i++) { const q = P[pi++ % NP], a = Math.random() * 6.2832, b = Math.random() * 2 - 1, v = (.8 + Math.random() * 2.6) * (.6 + r), k = Math.sqrt(1 - b * b); q.v = 1; q.x = x; q.y = y; q.z = z; q.a = Math.cos(a) * k * v; q.b = b * v + .5; q.c = Math.sin(a) * k * v; q.t = .28 + Math.random() * .22; q.s = r * (.1 + Math.random() * .14); q.k = c ? 1 : 0; } },
      textura(nome, fonte) { let t = tex[nome]; if (!t) { t = tex[nome] = { t: gl.createTexture(), w: 0, h: 0 }; gl.bindTexture(gl.TEXTURE_2D, t.t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); } else gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); if (t.w === fonte.width && t.h === fonte.height) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, fonte); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte); t.w = fonte.width; t.h = fonte.height; } },
      limpa() { for (const q of P) q.v = 0; },
      cena(st, dt, sem) {
        gl.disable(gl.BLEND); let n = 0;
        if (sala === 'solido') { gl.clearColor(pal.f[0], pal.f[1], pal.f[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); } else {
          const pS = sala1(sala); gl.useProgram(pS.p); gl.bindVertexArray(v0); gl.uniformMatrix3fv(pS.uR, false, R); gl.uniform2fv(pS.uT, T); gl.uniform3fv(pS.uF, pal.f); gl.uniform3fv(pS.uL, lin); gl.uniform3fv(pS.uN, pal.n); gl.uniform3fv(pS.uA, ri); gl.uniform1f(pS.uB, pal.ne); gl.uniform1f(pS.uM, pal.mi);
          if (!op.leve) for (const o of st.T) if (o.on && !o.bot && n < 6) { luz[n * 4] = o.x; luz[n * 4 + 1] = o.y; luz[n * 4 + 2] = o.z; luz[n * 4 + 3] = o.bri * pal.br * 1.6 * Math.min(1, o.idade * 14); n++; } gl.uniform1i(pS.uK, n); if (n) { gl.uniform4fv(pS.uP, luz); gl.uniform3fv(pS.uC, cor); } gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const o of st.T) if (o.on && o.tras) poeAlvo(o); alvos();
        const nb = st.B.length; if (nb) { for (let i = 0; i < nb; i++) dc.set(st.B[i], i * 6); gl.useProgram(pC.p); gl.uniformMatrix3fv(pC.uR, false, R); gl.uniform2fv(pC.uT, T); gl.uniform3fv(pC.uK, pal.b); gl.uniform3fv(pC.uA, ri); gl.uniform1f(pC.uB, pal.ne); gl.uniform1f(pC.uM, pal.mi); envia(vC, dc, nb * 6); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nb); }
        for (const o of st.T) if (o.on && !o.tras) poeAlvo(o); alvos();
        n = 0; if (!sem) for (const q of P) { if (!q.v) continue; q.t -= dt; if (q.t <= 0) { q.v = 0; continue; } const f = Math.exp(-3.2 * dt); q.a *= f; q.b = q.b * f - 2.5 * dt; q.c *= f; q.x += q.a * dt; q.y += q.b * dt; q.z += q.c * dt; const i = n * 8; dp[i] = q.x; dp[i + 1] = q.y; dp[i + 2] = q.z; dp[i + 3] = q.s; const w = q.k; dp[i + 4] = cor[0] + (1 - cor[0]) * w * .5; dp[i + 5] = cor[1] + (1 - cor[1]) * w * .5; dp[i + 6] = cor[2] + (1 - cor[2]) * w * .5; dp[i + 7] = Math.min(1, q.t * 5); n++; }
        if (n) { gl.useProgram(pP.p); gl.uniformMatrix3fv(pP.uR, false, R); gl.uniform2fv(pP.uT, T); gl.uniform1f(pP.uD, esc); envia(vP, dp, n * 8); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
      },
      // imagem parada na tela, em pixels exatos a partir do canto de cima
      cola(nome, x, y, al) { const t = tex[nome]; if (!t) return; gl.useProgram(pT.p); gl.bindVertexArray(v0); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniform4f(pT.uX, x / W * 2 - 1, 1 - (y + t.h) / H * 2, t.w / W * 2, t.h / H * 2); gl.uniform4f(pT.uC, 0, 0, 0, al == null ? 1 : al); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
      barra(x, y, w, h, c, al) { gl.useProgram(pT.p); gl.bindVertexArray(v0); gl.uniform4f(pT.uX, x / W * 2 - 1, 1 - (y + h) / H * 2, w / W * 2, h / H * 2); gl.uniform4f(pT.uC, c[0], c[1], c[2], -al); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
      // espera a placa terminar este quadro, lendo um pixel dele. Sem isto, o modo livre empilha dezenas de quadros na placa: a imagem atrasa, o Windows para de entregar o mouse e a
      // página congela. Medido no Windows: com a leitura chegaram 12 mil de 12 mil movimentos a 8000 Hz; sem ela, travou. gl.finish() não serve, no Chromium ele volta antes
      espera() { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px1); },
      solta() { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); },
    };
  }
  return { Motor, COR, LIN, AMB, SALAS, hex, corDe, paleta, tinge, parecido };
});
