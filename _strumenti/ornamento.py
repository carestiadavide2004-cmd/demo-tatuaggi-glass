"""Ornamento botanico fine line (SVG originale). Stampa i livelli: ognuno si scopre con un clip-path suo."""
import math
def f(v): s=f'{v:.1f}'; return s[:-2] if s.endswith('.0') else s
def bez(a,b,c,d,t):
    u=1-t; p=[u**3*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t**3*d[i] for i in (0,1)]
    q=[3*u*u*(b[i]-a[i])+6*u*t*(c[i]-b[i])+3*t*t*(d[i]-c[i]) for i in (0,1)]
    return p,math.atan2(q[1],q[0])
def cur(*P): a,b,c,d=P; return f'M{f(a[0])} {f(a[1])}C{f(b[0])} {f(b[1])} {f(c[0])} {f(c[1])} {f(d[0])} {f(d[1])}'
def foglia(x,y,ang,L,w,vene=3,piega=.12):
    """foglia: due lati, nervatura e venature"""
    c,s=math.cos(ang),math.sin(ang); T=lambda u,v:(x+c*u-s*v,y+s*u+c*v)
    P=lambda u,v:'{} {}'.format(*map(f,T(u,v))); k=piega*L
    o=f'M{P(0,0)}C{P(L*.22,-w)} {P(L*.62,-w*.95+k*.4)} {P(L,k)}C{P(L*.7,w*.75+k)} {P(L*.28,w*.95)} {P(0,0)}'
    o+=f'M{P(0,0)}Q{P(L*.5,-k*.1)} {P(L*.86,k*.7)}'
    for i in range(vene):
        t=.24+.19*i; r=(1-t)*.95
        o+=f'M{P(L*t,k*t*.35)}L{P(L*(t+.13),-w*.62*r)}M{P(L*t,k*t*.35)}L{P(L*(t+.13),w*.60*r)}'
    return o
def fiore(x,y,R,rot,sch=1):
    o=''
    for i in range(5):
        a=rot+i*2*math.pi/5; c,s=math.cos(a),math.sin(a)
        T=lambda u,v:'{} {}'.format(f(x+(c*u-s*v)),f(y+(s*u+c*v)*sch)); r=R
        o+=f'M{T(r*.2,-r*.07)}C{T(r*.45,-r*.52)} {T(r*.98,-r*.46)} {T(r*.93,-r*.08)}C{T(r*.9,0)} {T(r*.98,r*.06)} {T(r*.95,r*.12)}C{T(r*.95,r*.48)} {T(r*.45,r*.5)} {T(r*.2,r*.07)}M{T(r*.3,0)}L{T(r*.62,r*.02)}M{T(r*.3,-r*.06)}L{T(r*.52,-r*.14)}M{T(r*.3,r*.06)}L{T(r*.52,r*.15)}'
    return o
def cerchio(x,y,r): return f'M{f(x-r)} {f(y)}a{f(r)} {f(r)} 0 1 0 {f(2*r)} 0a{f(r)} {f(r)} 0 1 0 {f(-2*r)} 0'
def stella(x,y,r): return f'M{f(x)} {f(y-r)}V{f(y-r*.3)}M{f(x)} {f(y+r*.3)}V{f(y+r)}M{f(x-r)} {f(y)}H{f(x-r*.3)}M{f(x+r*.3)} {f(y)}H{f(x+r)}'
A=((34,52),(150,64),(250,-96),(452,-104))      # ramo grande
B=((40,74),(150,112),(270,60),(404,112))       # felce
C=((16,6),(60,-70),(110,-150),(232,-196))      # ramo alto
# 1 rami
rami=cur(*A)+cur(*B)+cur(*C)+'M0 128V-150'
for t,(dx,dy),(ex,ey) in ((.45,(24,40),(64,46)),(.70,(30,34),(60,30))): # rametti con bacche
    p,_=bez(*A,t); rami+=f'M{f(p[0])} {f(p[1])}q{dx} {dy*.4:.0f} {ex} {ey}'
# 2 foglie del ramo grande
fo=''
for i,t in enumerate((.34,.45,.56,.67,.78,.89)):
    p,a=bez(*A,t); L=72-6.6*i; lato=-1 if i%2==0 else 1
    fo+=foglia(*p,a+lato*(.86-.05*i),L,L*.23,3 if i<5 else 2,.12*-lato)
p,a=bez(*A,1); fo+=foglia(*p,a+.05,36,8,2)
# 3 felce
fe=''
N=19
for i in range(N):
    t=.17+.81*i/(N-1); p,a=bez(*B,t); L=46*math.sin(math.pi*min(1,(.30+.70*(1-i/(N-1)))**1.0)*.5)**1.3
    L*=min(1,.55+i*.12)
    for l in (-1,1): fe+=foglia(*p,a+l*(1.02-.018*i),L,L*.15,0,.10*-l)
# 4 ramo alto con foglioline e bacche
al=''
for i,t in enumerate((.22,.36,.5,.63,.75,.86,.95)):
    p,a=bez(*C,t)
    for l in ((-1,1) if i%2 else (-1,)): al+=foglia(*p,a+l*.8,36-3*i,6.4-.4*i,0,.1*-l)
    if not i%2:
        q=(p[0]+math.cos(a+1.05)*20,p[1]+math.sin(a+1.05)*20); al+=f'M{f(p[0])} {f(p[1])}L{f(q[0])} {f(q[1])}'+cerchio(q[0]+2,q[1]+1.5,3.1)
p,a=bez(*C,1); al+=foglia(*p,a,26,5,0)
for t,ex,ey in ((.70,60,30),):
    p,_=bez(*A,t); al+=cerchio(p[0]+ex+4,p[1]+ey,4)+cerchio(p[0]+ex-8,p[1]+ey-10,2.6)+cerchio(p[0]+ex-10,p[1]+ey+6,2.6)
# 5 fiori e centro (il centro e' gia' simmetrico: mezzo disegno, poi specchiato)
fi=fiore(86,14,37,-.35)+cerchio(86,14,4.6)
p,_=bez(*A,.45); fi+=fiore(p[0]+80,p[1]+54,21,.5)+cerchio(p[0]+80,p[1]+54,2.8)
ce=''
for w,h,y in ((15,74,-146),(33,60,-140),(50,40,-132)): ce+=f'M0 {y}C{w} {y-h*.32:.0f} {w*.8:.0f} {y-h*.72:.0f} {0 if w==15 else w*.55:.0f} {y-h}'+(f'C{w*.3:.0f} {y-h*.7:.0f} 6 {y-h*.4:.0f} 0 {y}' if w!=15 else '')
ce+='M0 -40C26 -62 26 -92 0 -116M0 -40C12 -62 12 -90 0 -108M0 128C15 112 15 96 0 78M0 60C24 48 26 26 0 2'
for y in (-20,22,44,100): ce+=foglia(0,y,-.62,26,5,0)
# 6 puntini
pu='M0 -232V-262M0 136V196M30 -150C74 -128 70 -52 14 -30M52 -170C120 -150 96 -40 128 -34M28 104C70 150 150 150 214 122M236 -206C300 -214 350 -190 396 -150M44 118C70 178 0 160 0 214'
st=stella(0,-274,8)+stella(150,-222,6)+stella(330,-206,7)+stella(238,154,6)+stella(430,40,7)+stella(0,226,9)+stella(486,-150,5)
liv=[('rami',rami,''),('centro',ce,''),('fiori',fi,''),('foglie',fo,''),('felce',fe,''),('alto',al,''),('punti',pu,''),('stelle',st,'')]
out='<div class="orn" data-svan aria-hidden="true">'
for n,d,c in liv:
    out+=f'<svg class="orn__l orn__l--{n}" viewBox="-520 -290 1040 530"><path id="o-{n}"{c} d="{d}"/><use href="#o-{n}" transform="scale(-1 1)"/></svg>'
print(out+'</div>')
