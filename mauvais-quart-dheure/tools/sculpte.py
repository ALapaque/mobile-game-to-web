"""Sculpte Monsieur Malemort : des volumes fondus entre eux (champ de distances), puis un maillage compact pour le jeu.
  python3 sculpte.py <dossier de sortie> [pas de la grille]"""
import sys, numpy as np, json
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, gaussian_filter
import fast_simplification as fs
OUT=sys.argv[1]; H=float(sys.argv[2]) if len(sys.argv)>2 else .02
rng=np.random.default_rng(11)
lo=np.array([-1.25,-1.95,-1.25]); hi=np.array([1.25,1.75,1.35])
ax=[np.arange(a,b,H,dtype=np.float32) for a,b in zip(lo,hi)]
X,Y,Z=np.meshgrid(*ax,indexing='ij')
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(c,r,x=None): x=X if x is None else x; q=np.sqrt(((x-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2); return (q-1)*min(r)
def cap(a,b,r1,r2=None,x=None):
    x=X if x is None else x; r2=r1 if r2 is None else r2; a=np.array(a,float); b=np.array(b,float); d=b-a; t=np.clip(((x-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/max(1e-9,d@d),0,1)
    return np.sqrt((x-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-(r1+(r2-r1)*t)
A=np.abs(X)
# --- crâne et os
d=ell((0,.34,-.18),(.7,.74,.88))
d=smin(d,ell((0,-.2,.2),(.55,.86,.58)),.18)
d=smin(d,cap((.52,-.5,.0),(.17,-1.16,.52),.12,.11,A),.1)
d=smin(d,ell((0,-1.2,.62),(.2,.15,.17)),.1)
d=smin(d,ell((0,-.98,.42),(.26,.26,.24)),.12)
d=smin(d,cap((.55,-.1,.34),(.3,-.24,.66),.12,.1,A),.1)
d=smin(d,ell((0,-.68,.5),(.33,.27,.35)),.14)
d=smin(d,cap((.44,.22,.56),(.1,.15,.77),.1,.1,A),.08)
d=smin(d,cap((.06,.19,.76),(.06,.3,.74),.05,.03,A),.06)
# creux : tempes, joues, orbites
d=smax(d,-ell((.82,.22,.34),(.2,.34,.36),A),.16)
d=smax(d,-ell((.54,-.68,.46),(.2,.34,.3),A),.16)
d=smax(d,-ell((.28,.0,.86),(.2,.17,.36),A),.06)
pl=np.maximum(ell((.27,.0,.55),(.165,.165,.165),A),-np.maximum(ell((.27,-.005,.72),(.135,.098,.3),A),-9)); d=smin(d,pl,.035)
# nez, long et pincé
d=smin(d,cap((0,.14,.72),(0,-.1,.86),.075,.07),.07); d=smin(d,cap((0,-.1,.86),(0,-.36,.97),.06,.062),.05); d=smin(d,ell((0,-.41,.96),(.07,.055,.08)),.05); d=smin(d,ell((.085,-.4,.86),(.05,.05,.085),A),.05)
d=smax(d,-ell((.048,-.455,.9),(.022,.04,.05),A),.02)
# sillons, rides du front, cernes
for a,b,r,k in [((.13,-.38,.86),(.4,-.72,.62),.026,.07),((.42,-.62,.58),(.3,-1.0,.56),.022,.06),((.15,-.1,.8),(.38,-.16,.7),.02,.05),((.05,.13,.84),(.06,.34,.8),.016,.04)]: d=smax(d,-cap(a,b,r,None,A),k)
for i,y in enumerate((.42,.53,.64,.74)): d=d+.010*np.exp(-((Y-y-.05*np.cos(X*5+i))/.02)**2)*np.clip((Z-.25)*3,0,1)
# oreilles
e=np.maximum(ell((.71,-.06,-.16),(.07,.24,.15),A),-ell((.76,-.05,-.08),(.05,.17,.09),A)); d=smin(d,e,.06)
# cou, tendons, pomme d'Adam
d=smin(d,cap((0,-.6,-.34),(0,-2.1,-.36),.27,.36),.1); d=smin(d,cap((.3,-.7,-.2),(.07,-1.9,.0),.045,.06,A),.05); d=smin(d,ell((0,-1.55,-.04),(.06,.1,.1)),.05)
# --- bouche : une fente trop large qui remonte, et la cavité derrière
ligne=lambda x: -.70+.62*np.abs(x)**2.1
fente=np.maximum(np.abs(Y-ligne(X))-(.034-.05*np.clip(np.abs(X)-.25,0,1)**1.2),np.maximum(A-.43,.2-Z)); cav=ell((0,-.65,.42),(.33,.15,.3))
levre=np.maximum(np.abs(np.abs(Y-ligne(X))-.06)-.028,np.maximum(A-.36,-Z)); d=np.where(Z>.45,d-.022*np.exp(-((np.abs(Y-ligne(X))-.065)/.032)**2)*np.clip((.42-A)*6,0,1),d)
base=d.copy()
d=smax(d,-np.minimum(smin(fente,cav,.02),9),.018)
# --- la cire : elle coule du sommet sur la peau
def val(F,p): return map_coordinates(F,((np.array(p)-lo)/H).reshape(3,-1),order=1,mode='nearest')[0]
def grad(F,p): return np.array([val(F,np.array(p)+H*u)-val(F,np.array(p)-H*u) for u in np.eye(3)])/(2*H)
cire=np.full_like(d,9)
def coule(p,long,r,bulbe=1.25):
    global cire
    p=np.array(p,float); pts=[p]; l=0
    while l<long:
        g=grad(base,p); g/=np.linalg.norm(g)+1e-9; t=np.array([0,-1.,0])-g*(-g[1]); n=np.linalg.norm(t); t=t/n if n>.05 else np.array([g[0],0,g[2]]); q=p+t*.07; g=grad(base,q); g/=np.linalg.norm(g)+1e-9; q=q-g*(val(base,q)-r*.35); l+=np.linalg.norm(q-p); p=q; pts.append(p)
        if p[1]<-1.3: break
    for i in range(len(pts)-1): k=i/len(pts); cire=smin(cire,cap(pts[i],pts[i+1],r*(1.25-.5*k)),.035)
    cire=smin(cire,ell(pts[-1]-np.array([0,r*.4,0]),(r*bulbe*.85,r*bulbe*1.25,r*bulbe*.85)),.03); return pts
BOUGIES=[(0,1.17,-.02,.34,.1),(.3,1.05,.12,.2,.085),(-.33,1.02,.1,.27,.09),(.18,1.06,-.42,.3,.08),(-.22,1.06,-.4,.17,.085),(.53,.84,-.2,.24,.075),(-.54,.84,-.18,.13,.08)]
def sommet(x,z):
    for y in np.arange(1.7,0,-.01):
        if val(base,(x,y,z))<0: return y
BOUGIES=[(x,sommet(x,z)-.02,z,h,r) for x,_,z,h,r in BOUGIES]
cire=np.minimum(cire,smax(base-.035,.84-Y+.07*np.sin(np.arctan2(X,Z)*5)+.05*np.sin(np.arctan2(X,Z)*11+1),.05))
for a,long,r in [(-.78,1.5,.02),(-.66,.55,.03),(-.33,.35,.02),(-.16,.72,.017),(.06,.3,.03),(.2,.5,.016),(.34,1.1,.036),(.45,1.6,.045),(.6,.9,.03),(.78,1.75,.022),(1.0,.5,.034),(1.15,1.5,.02),(1.6,1.6,.034),(2.2,.9,.03),(2.7,1.3,.035),(3.1,1.0,.035),(-1.05,.4,.03),(-1.3,1.7,.022),(-1.8,1.3,.035),(-2.5,1.0,.035)]:
    s=np.array([np.sin(a)*.52,.86,np.cos(a)*.52-.1]); s=s-grad(base,s)*val(base,s); coule(s,long,r)
# son oeil gauche est noyé sous la cire
cire=smin(cire,ell((.28,.03,.69),(.19,.17,.1)),.07); cire=smin(cire,cap((.25,-.02,.76),(.3,-.42,.66),.045,.03),.05); cire=smin(cire,cap((.36,-.02,.68),(.4,-.26,.64),.035,.026),.04)
for (x,y,z,h,r) in BOUGIES:
    b=np.maximum(np.sqrt((X-x)**2+(Z-z)**2)-r*(1+.12*np.sin(Y*23+x*9)),np.maximum(y-.35-Y,Y-y-h)); b=smax(b,-ell((x,y+h+.02,z),(r*.72,.06,r*.72)),.015); cire=smin(cire,b,.05)
    for k in range(3): a=rng.uniform(0,6.28); L=rng.uniform(.3,.95)*h; cire=smin(cire,cap((x+r*np.cos(a),y+h,z+r*np.sin(a)),(x+r*1.1*np.cos(a),y+h-L,z+r*1.1*np.sin(a)),.018,.03),.02)
dehors=-np.maximum(fente,-9); tout=smin(d,smax(cire,dehors,.02),.025)
# --- maillage
v,f,_,_=marching_cubes(tout,0,spacing=(H,)*3); v=v+lo
v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=int(sys.argv[3]) if len(sys.argv)>3 else 36000)
v2=np.asarray(v2,float)
def sur(F,p): return map_coordinates(F,((p-lo)/H).T,order=1,mode='nearest')
def normales(F,p): g=np.stack([sur(F,p+H*u)-sur(F,p-H*u) for u in np.eye(3)],1); return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)
lis=gaussian_filter(tout,.7); n=normales(lis,v2)
# ombre logée dans les creux
ao=np.zeros(len(v2)); 
for k,s in enumerate((.04,.09,.18,.32)): ao+=np.clip(s-sur(tout,v2+n*s),0,s)/s*(.5,.3,.25,.2)[k]
ao=np.clip(1-ao,0,1)
w=np.clip((.02-sur(cire,v2))/.04,0,1)        # part de cire
x,y,z=v2.T; av=np.clip((z+.15)/.5,0,1)
bas=1/(1+np.exp(np.clip((y-ligne(x)),-3,3)/.018)); large=np.clip((.56-np.abs(x))/.14,0,1); loin=np.clip((-.5-y)/.25,0,1)
jaw=np.where(np.abs(y-ligne(x))<.14,bas*(.0+1*np.clip((.47-np.abs(x))/.08,0,1)),bas)*av*np.where(y<-1.25,np.clip((y+1.6)/.35,0,1)*np.clip((z-.1)/.3,0,1),1)
# une légère dissymétrie : il penche du côté de la cire
v3=v2.copy(); v3[:,0]+=.03*np.sin(y*2.1+.4)*np.clip(z+.3,0,1); v3[:,1]-=.05*np.clip(x,0,1)*np.clip(z,0,1)
E=2.0; q=np.round(v3/E*32767).astype('<i2'); nn=np.round(n*127).astype('i1'); extra=np.stack([ao*255,w*255,jaw*255,np.zeros(len(ao))],1).round().astype('u1')
idx=f2.astype('<u2' if len(v2)<65536 else '<u4')
# ordre des triangles tourné vers l'extérieur
a,b,c=v3[f2[:,0]],v3[f2[:,1]],v3[f2[:,2]]; s=(np.cross(b-a,c-a)*n[f2[:,0]]).sum(1); 
if (s<0).mean()>.5: idx=idx[:,::-1]
open(OUT+'/malemort.bin','wb').write(np.array([len(v2),len(idx)],'<u4').tobytes()+np.concatenate([q,np.zeros((len(q),1),'<i2')],1).astype('<i2').tobytes()+np.concatenate([nn,np.zeros((len(nn),1),'i1')],1).astype('i1').tobytes()+extra.tobytes()+idx.tobytes())
json.dump([[round(float(u),3) for u in (b[0]+.03*np.sin((b[1]+b[3])*2.1+.4)*np.clip(b[2]+.3,0,1),b[1]+b[3],b[2],b[4])] for b in BOUGIES],open(OUT+'/bougies.json','w'))
def face(x,y):
    for z in np.arange(1.2,0,-.005):
        if val(base,(x,y,z))<0: return z
print('DENTS',[round(float(face(u,ligne(u))),3) for u in (0,.1,.2,.3,.4)],'OEIL',round(float(face(-.27,-.1)),3)); print(len(v2),'points',len(idx),'faces',(8+4+4)*len(v2)+idx.nbytes,'octets, jaw',jaw.mean().round(3))
