# árboles, paso 3: hileras de bosque (6 clases x 2 vistas) armadas con las fotos de árboles CC0, y textura de copas desde arriba
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import os; K=os.path.dirname(os.path.abspath(__file__))+'/'; T=os.path.normpath(K+'../../tex')+'/'; r=np.random.default_rng(5)
def lee(p): return np.array(Image.open(p).convert('RGBA')).astype(np.float32)/255
def rec(a):
    m=a[...,3]>.1; y,x=np.where(m); return a[y.min():y.max()+1,x.min():x.max()+1]
A={k:rec(lee(K+'arb/f/%s.png'%k)) for k in ('firA','firB','firC','peqA','peqB','jacA')}
AT=lee(T+'trees.webp'); H,W=AT.shape[:2]
for k,(u0,u1,v0,v1) in dict(broad=(0,.166,0,.6074),pine=(.1667,.3333,0,.75),cypress=(.3835,.4499,0,1),poplar=(.5397,.627,0,.998),palm=(.6667,.8333,0,.457),shrub=(.8333,1,0,.2207)).items():
    A[k]=rec(AT[int(H*(1-v1)):int(H*(1-v0)),int(W*u0):int(W*u1)])
print({k:v.shape[:2] for k,v in A.items()})
# los dibujos viejos son más chillones que las fotos: se bajan de saturación y de luz
for k in ('broad','pine','cypress','poplar','palm','shrub'):
    a=A[k]; l=(a[...,:3]@np.array([.3,.59,.11]))[...,None]; a[...,:3]=np.clip((l*.45+a[...,:3]*.55)*np.array([.86,.80,.62]),0,1)
A['mata']=A['peqB'][:int(A['peqB'].shape[0]*.66)]; med={k:np.average(a[...,:3].reshape(-1,3),axis=0,weights=a[...,3].ravel()) for k,a in A.items()}; print({k:np.round(v,2).tolist() for k,v in med.items()})
PX=9.0; TW,TH=512,168   # píxeles por metro; cada hilera: 57 x 18,7 m
def pone(C,a,x,h,luz,fl,ens=1.):
    s=h/a.shape[0]; w=max(2,int(a.shape[1]*s*ens)); hh=max(2,int(h)); im=Image.fromarray((np.clip(np.concatenate([a[...,:3]*a[...,3:],a[...,3:]],2),0,1)*255).astype(np.uint8),'RGBA').resize((w,hh),Image.LANCZOS)
    b=np.array(im).astype(np.float32)/255
    if fl: b=b[:,::-1]
    y0=TH-hh; x0=int(x-w/2); xa,xb=max(0,x0),min(TW,x0+w)
    if xb<=xa: return
    b=b[max(0,-y0):,xa-x0:xb-x0]; q=C[max(0,y0):TH,xa:xb]; al=b[...,3:]; q[...,:3]=b[...,:3]*luz+q[...,:3]*(1-al); q[...,3:]=al+q[...,3:]*(1-al)
# cada hilera queda con la misma luz media (lineal), así el juego la lleva al color real del bosque de cada lugar; el verde, menos amarillo
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srg=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
def norma(C,lu):
    c=lin(np.clip(C[...,:3],0,1))*np.array([.88,1,1.5]); w=C[...,3]>.4; l=(c@np.array([.2126,.7152,.0722]))[w].mean(); c=c*(lu/l); l=(c@np.array([.2126,.7152,.0722]))[...,None]; c=np.where(l>.16,c*(.16+(l-.16)*.35)/np.maximum(l,1e-4),c); C[...,:3]=srg(c); return C
def hilera(mix,alto,var,dens,suelo,lu=.06):
    C=np.zeros((TH,TW,4),np.float32); ks=list(mix); ps=np.array([mix[k][0] for k in ks]); ps/=ps.sum()
    for capa,(luz,n,esc) in enumerate(((.42,dens*1.7,.97),(.62,dens*1.3,.93),(.92,dens,.86))):
        xs=np.linspace(-20,TW+20,int(n))+r.uniform(-9,9,int(n)); o=r.permutation(len(xs))
        for i in o:
            k=ks[r.choice(len(ks),p=ps)]; bo=min(xs[i],TW-xs[i])/TW; ta=np.clip(.34+bo*4.2,.34,1); pone(C,A[k],xs[i],TH*alto*mix[k][1]*esc*ta*r.uniform(1-var,1),luz*r.uniform(.88,1.08),r.random()<.5,mix[k][2]*r.uniform(.9,1.15))
        # sotobosque oscuro: tapa la luz entre troncos
        for x in np.linspace(14,TW-14,int(dens*1.5)): pone(C,A['mata' if suelo else 'shrub'],x+r.uniform(-8,8),TH*r.uniform(.2,.36)*np.clip(.35+min(x,TW-x)/TW*7,.35,1)*(1 if suelo else .7),luz*(.36+.12*capa),r.random()<.5,1.25)
    al=C[...,3:]; C[...,:3]=np.where(al>.01,C[...,:3]/np.maximum(al,.01),0)
    C[:3,:,3]=0; C[:,:2,3]=0; C[:,-2:,3]=0; return norma(C,lu)
CL=[({'firA':(.4,1,1.1),'firB':(.35,.86,1.1),'firC':(.25,1,1.1)},.99,.26,17,1),
    ({'peqA':(.35,.9,1.),'peqB':(.4,.92,.95),'jacA':(.25,.95,.8)},.97,.22,13,1),
    ({'firA':(.3,1,1.1),'firB':(.15,.9,1.1),'peqA':(.25,.8,1.),'peqB':(.3,.84,.95)},.99,.24,14,1),
    ({'peqA':(.3,.72,1.25),'peqB':(.3,.76,1.2),'cypress':(.22,1,1.),'jacA':(.18,.74,1.1)},.97,.24,12,1),
    ({'palm':(.4,.95,1.),'peqB':(.3,.74,1.),'jacA':(.3,.86,1.)},.98,.25,13,1),
    ({'peqA':(.4,.7,1.5),'shrub':(.35,.42,1.6),'peqB':(.25,.66,1.5)},.95,.35,11,0)]
at=np.zeros((1024,1024,4),np.float32)
for i,c in enumerate(CL):
    for v in (0,1): at[i*170+1:i*170+1+TH,v*512:v*512+512]=hilera(*c)
# color bajo la transparencia: el del vecino opaco más cercano, para que no aparezca borde oscuro al achicar
m=at[...,3]<.35; ix=nd.distance_transform_edt(m,return_distances=False,return_indices=True); rgb=at[...,:3][ix[0],ix[1]]; at[...,:3]=np.where(m[...,None],rgb,at[...,:3])
im=Image.fromarray((np.clip(at,0,1)*255+.5).astype(np.uint8),'RGBA'); im.save(T+'bosque.webp',quality=74,method=6,exact=True,alpha_quality=70)
bg=Image.new('RGBA',im.size,(150,175,205,255)); bg.alpha_composite(im); bg.convert('RGB').save(K+'arb/ver_bosque.jpg',quality=88)
for i in range(6): q=at[i*170+1:i*170+169]; print(i,'color medio',np.round(np.average(q[...,:3].reshape(-1,3),axis=0,weights=q[...,3].ravel()),3).tolist(),'lleno',round(float(q[...,3].mean()),2))
# copas desde arriba: 48 m de lado, sin costuras
n=256; P=np.stack([r.uniform(0,1,150),r.uniform(0,1,150)],1); R=r.uniform(.028,.055,150); yy,xx=np.mgrid[0:n,0:n]/n; Z=np.full((n,n),-1.); V=np.zeros((n,n))
for (a,b),q,l in zip(P,R,r.uniform(.72,1.12,150)):
    dx=(xx-a+.5)%1-.5; dy=(yy-b+.5)%1-.5; d=np.hypot(dx,dy)/q; z=np.sqrt(np.clip(1-d*d,0,1))*q*18*l; k=z>Z; Z=np.where(k,z,Z); V=np.where(k,l,V)
z=nd.gaussian_filter(Z,1.0,mode='wrap'); gy,gx=np.gradient(z); L=.62+.9*(-gx*.5-gy*.5)+.30*(z/z.max()); L=L*(V*.6+.4)*(.55+.45*np.clip(z/np.percentile(z,60),0,1)); L+=nd.gaussian_filter(r.normal(0,.35,(n,n)),.8,mode='wrap')*.35; L=np.clip(L/np.median(L)*.5,0,1)
Image.fromarray((L*255).astype(np.uint8)).convert('RGB').save(T+'copa.webp',quality=60,method=6)
import os; print('KB',[os.path.getsize(T+f)//1024 for f in ('bosque.webp','copa.webp')])
