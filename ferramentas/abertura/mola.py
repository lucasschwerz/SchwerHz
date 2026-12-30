# gera o intro.css (rode na pasta do app: python ferramentas/abertura/mola.py): cada peca e uma mola simulada (a velocidade nunca zera no meio), gravada como curva linear()
import sys
def mola(fases,x,dur,dt=.0005,passo=.02):
    # fases: [(inicio, alvo, forca, freio)]
    v=0;t=0;o=[];n=0
    while t<=dur+1e-9:
        f=[p for p in fases if p[0]<=t+1e-9]
        if t>=n*passo-1e-9:o.append(x);n+=1
        if f:
            _,a,w,z=f[-1];v+=(w*w*(a-x)-2*z*w*v)*dt;x+=v*dt
        t+=dt
    o[-1]=fases[-1][1];return 'linear('+','.join(f'{q:.4f}'.rstrip('0').rstrip('.') or '0' for q in o)+')'
D=1.1
centro=mola([(0,2.0,17,.78),(.26,1,15,.56)],0,D)
meia=mola([(0,1,10.5,.71)],0,D)
css=f'''/* intro.css - abertura: o hexágono surge grande e, ao encolher, solta o S de dentro dele num giro só. Depois o logo vai para o lugar dele no menu.
   As curvas linear() são molas simuladas (docs/decisoes.md): nenhuma peça para no meio. Só transform, em desenhos separados: a placa de vídeo anima sozinha */
#splash{{background:none;transition:none}}#splash::before{{content:'';position:absolute;inset:0;background:var(--bg)}}
.spw{{pointer-events:none}}.spm{{position:relative;width:250px;height:250px;transform-origin:0 0}}
.spm>svg:not([width]){{position:absolute;inset:0;width:100%;height:100%;overflow:visible;transform-origin:50% 50%;will-change:transform}}.in-centro path{{fill:var(--ac)}}
.in-centro{{animation:in-centro {D}s {centro} .05s both}}
.in-meia1,.in-meia2{{animation:in-solta {D}s {meia} .27s both}}.in-meia2{{animation-delay:.284s}}
@keyframes in-centro{{from{{transform:scale(0)}}to{{transform:scale(1)}}}}
@keyframes in-solta{{0%{{transform:rotate(-150deg) scale(0)}}to{{transform:rotate(0deg) scale(1)}}}}
'''
open('intro.css','w',encoding='utf8',newline='').write(css);print(centro[:400]);print(meia[:400])
