# motor de cuatro tiempos (y de dos) por pulsos: cada explosión es un golpe de gas que viaja por su caño, choca, se vuelve filoso, se mezcla en el colector y sale con turbulencia
# todo es periódico: el lazo cierra solo, sin costura
import numpy as np
from numba import njit
from scipy.signal import resample_poly
FS=96000;C0=345.
def ruido(n,rg,lo,hi,fs=FS):
    """ruido periódico en una banda, desvío 1"""
    f=np.fft.rfftfreq(n,1/fs);H=1/np.sqrt(1+(f/hi)**4)*(1/np.sqrt(1+(lo/np.maximum(f,1e-3))**4) if lo else 1);x=np.fft.irfft(H*np.fft.rfft(rg.standard_normal(n)),n);return x/x.std()
def filtro(x,fun,fs=FS):f=np.fft.rfftfreq(len(x),1/fs);return np.fft.irfft(np.fft.rfft(x)*fun(f),len(x))
def pb(f,c,o=2):return 1/np.sqrt(1+(f/c)**(2*o))
def pa(f,c,o=2):return 1/np.sqrt(1+(c/np.maximum(f,1e-3))**(2*o))
def campana(f,c,q,db):return 10**(db/20*np.exp(-.5*(np.log2(np.maximum(f,1)/c)/q)**2))
@njit(cache=True)
def pulsos(n,te,am,an,hu,dg,tr,td,out):
    """suma los golpes: soplido inicial y empuje del pistón; dg = segundos por grado"""
    for k in range(len(te)):
        a=int(np.ceil(te[k]));W=int(260*dg*FS)
        for j in range(W):
            t=(a+j-te[k])/FS;th=t/dg;b=(1-np.exp(-t/tr))*np.exp(-(t/(td*an[k]))**1.35);h=0.
            if 12<th<235:h=np.sin(np.pi*(th-12)/223)**2
            out[(a+j)%n]+=am[k]*b+hu[k]*h
@njit(cache=True)
def eco(x,D,g,a,vueltas=3):
    """caño: rebote con demora D (muestras), ganancia g y pérdida de agudos a; se recorre varias veces para que quede periódico"""
    n=len(x);y=np.zeros(n);lp=0.;Di=int(D);fr=D-Di
    for v in range(vueltas):
        for i in range(n):
            s=y[(i-Di)%n]*(1-fr)+y[(i-Di-1)%n]*fr;lp+=(s-lp)*a;y[i]=x[i]+g*lp
    return y
def filoso(x,S,M=10):
    """la parte alta de la onda viaja más rápido: el frente se empina hasta volverse un escalón. S = adelanto total en muestras para una onda de altura 1"""
    n=len(x);p=int(abs(S)*np.abs(x).max()*2)+8;t=np.arange(n+2*p,dtype=float)
    y=np.concatenate([x[-p:],x,x[:p]])
    for _ in range(M):y=np.interp(t,np.maximum.accumulate(t-S/M*y),y)
    return y[p:p+n]
def baja(x):
    n=len(x);k=2400;y=resample_poly(np.concatenate([x[-k:],x,x[:k]]),1,2);return y[k//2:k//2+n//2]
def sala(n,rg,ref,cola,t60,lp):
    """respuesta corta del lugar: rebotes sueltos (ms, ganancia, corte) y cola difusa"""
    h=np.zeros(n);h[0]=1.
    for ms,g,fc in ref:
        z=np.zeros(4096);z[0]=1.;z=np.fft.irfft(np.fft.rfft(z)*pb(np.fft.rfftfreq(4096,1/FS),fc,1),4096);z=np.roll(z,int(ms*FS/1000));m=min(n,4096);h[:m]+=g*z[:m]
    if cola:
        m=min(n,int(t60*FS*1.3));e=rg.standard_normal(m)*10**(-3*np.arange(m)/FS/t60);e[:int(.0025*FS)]*=np.linspace(0,1,int(.0025*FS));E=np.fft.irfft(np.fft.rfft(e)*pb(np.fft.rfftfreq(m,1/FS),lp,1),m);h[:m]+=cola*E/np.sqrt((E**2).sum())
    return h
def conv(x,h):return np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(h[:len(x)],len(x)),len(x))
B=dict( # ang: encendidos en grados · bk: bancada de cada cilindro · Lh: caño de cada cilindro (m) · g: fuerza de cada cilindro · Lt: cola (m)
 fm=dict(ang=[0,90,240,330,480,570],bk=[0,1,0,1,0,1],Lh=[.44,.50,.47,.60,.40,.55],g=[1,.86,1.08,.93,.95,1.12],Lt=[1.02],c=600,turbo=1,wg=.55,ctu=3400,dbk=-.20,desb=.10,cov=.085,jit=1.5,filo=20,turb=.34,cho=.26),
 f2=dict(ang=[0,95,240,335,480,575],bk=[0,1,0,1,0,1],Lh=[.52,.60,.56,.72,.48,.66],g=[1,.88,1.1,.92,.94,1.1],Lt=[1.25],c=590,turbo=1,wg=.40,ctu=2700,dbk=-.22,desb=.08,cov=.09,jit=1.5,filo=19,turb=.36,cho=.24),
 f3=dict(ang=[0,95,240,335,480,575],bk=[0,1,0,1,0,1],Lh=[.58,.63,.66,.55,.61,.70],g=[1,.9,1.1,.95,.92,1.08],Lt=[1.05,1.18],c=580,turbo=0,wg=0,ctu=0,desb=.09,cov=.085,jit=1.3,filo=24,turb=.36,cho=.26),
 freg=dict(ang=[0,240,480],bk=[0,0,0],Lh=[.42,.50,.46],g=[1,.9,1.1],Lt=[1.6],c=560,turbo=1,wg=.32,ctu=2300,desb=.08,cov=.09,jit=1.5,filo=20,turb=.38,cho=.24),
 f4=dict(ang=[0,180,360,540],bk=[0,0,0,0],Lh=[.40,.50,.46,.56],g=[1,.88,1.1,.94],Lt=[1.8],c=550,turbo=1,wg=.25,ctu=2100,desb=.09,cov=.09,jit=1.6,filo=20,turb=.38,cho=.24))
K2=dict(t2=1,ciclo=360,ang=[0],bk=[0],g=[1],turbo=0,wg=0,ctu=0,desb=0,q0=.30)
B.update(sen=dict(K2,Lh=[.42],Lt=[.86],c=480,cov=.08,jit=1.3,filo=16,turb=.34,cho=.24),jun=dict(K2,Lh=[.44],Lt=[.92],c=470,cov=.08,jit=1.3,filo=15,turb=.34,cho=.24),cad=dict(K2,Lh=[.40],Lt=[.80],c=460,cov=.09,jit=1.5,filo=13,turb=.36,cho=.22))
def escape4(q,rpm,gas,seg,seed,**kw):
    q={**B[q],**kw};Lm=np.mean(q['Lh']);q['Lh']=[Lm+(v-Lm)*q.get('dLh',1.) for v in q['Lh']];q['g']=[max(.25,1+(v-1)*q.get('dgc',1.)) for v in q['g']];rg=np.random.default_rng(seed);CI=q.get('ciclo',720);RC=CI/6;nc=max(8,int(round(seg*rpm/RC)));n48=int(round(nc*RC/rpm*48000/4))*4;n=2*n48;rp=nc*RC*48000/n48;dg=1/(6*rp);spc=n/nc;m=len(q['ang']);nb=max(q['bk'])+1
    # variación de un ciclo a otro: azar corto más una deriva lenta, todo periódico
    lenta=ruido(nc,rg,0,.06,1.) if nc>30 else np.zeros(nc);cv=1+q['cov']*(1.25-.25*gas)*rg.standard_normal((nc,m))*.85+.045*lenta[:,None]
    fall=0.
    if gas<.5:cv=np.where(rg.random((nc,m))<.10,cv*.45,cv)
    if q.get('t2'):cv=cv*(np.where(rg.random((nc,m))<.05,.5,1.) if gas>.5 else np.where(np.arange(nc)[:,None]%2<1,1.,.32)*rg.uniform(.35,1.25,(nc,m)))
    A=(q.get('q0',.13)+(1-q.get('q0',.13))*gas);H=(.16+.16*gas);bank=[np.zeros(n) for _ in range(nb)];tr=.035e-3+(4.5 if gas>.5 else 13)*dg;td=(.24e-3 if gas>.5 else .42e-3)+(23 if gas>.5 else 34)*dg
    if q.get('t2'):tr=.016e-3+(3.2 if gas>.5 else 7)*dg;td=.10e-3+(24 if gas>.5 else 32)*dg
    vel=ruido(nc*8,rg,0,.05,1.)*.0011;fase=np.cumsum(vel);fase-=np.linspace(0,fase[-1],nc*8) # el cigüeñal no gira parejo
    for i in range(m):
        th=np.arange(nc)*float(CI)+q['ang'][i];te=th+q['jit']*rg.standard_normal(nc)*(1 if gas>.5 else 1.5);te=te/CI*spc+np.interp(th/CI*8,np.arange(nc*8),fase,period=nc*8)*spc+q['Lh'][i]/q['c']*FS;x=np.zeros(n);g=q['g'][i]
        pulsos(n,te%n,A*g*np.maximum(.1,cv[:,i]),1+.07*rg.standard_normal(nc),H*g*(1+.5*(cv[:,i]-1)),dg,tr,td,x)
        x=eco(x,2*q['Lh'][i]/q['c']*FS,-.34,.42);bank[q['bk'][i]]+=x
    bank=[b*(1+s*q['desb']) for b,s in zip(bank,(1,-1))] if nb>1 else bank;S=[];turb=lambda y,k,lo=60,hi=1900:y*(1+k*ruido(n,rg,lo,hi))
    med=lambda y:y-y.mean()
    if q['turbo']:
        y=med(sum(np.roll(b,int(round(j*q.get('dbk',0)*1e-3*FS))) for j,b in enumerate(bank)));t=filtro(y,lambda f:pb(f,q['ctu'],1)*.8+.2*pb(f,9000,1));t=eco(t,2*q['Lt'][0]/q['c']*FS,-.56,.36);S.append((med(filoso(t,q['filo']*(.25+.75*gas))),1.,q['Lt'][0]))
        if q['wg']*gas>.05:w=eco(y,2*.55/q['c']*FS,-.6,.45);S.append((med(filoso(w,q['filo']*1.5)),q['wg']*gas,.55))
    else:
        for j,b in enumerate(bank):t=eco(med(b),2*q['Lt'][j%len(q['Lt'])]/q['c']*FS,-.60,.40);S.append((np.roll(med(filoso(t,q['filo']*(.25+.75*gas))),int(j*.34e-3*FS)),(1,.86)[j],1.))
    ext=np.zeros(n);bajo=np.zeros(n)
    for y,g,L in S:
        y=y/max(1e-9,np.sqrt((y**2).mean()));kt=q['turb']*(.45+.55*gas);u=turb(y,kt);u=u+.35*turb(np.gradient(y)*FS/(2*np.pi*1500),kt*1.3,200,5000) # filo del golpe
        a=np.maximum(0,y+.9);a=a**1.7;a/=np.sqrt((a**2).mean());j=ruido(n,rg,600,4200)*a*q['cho']*(.30+.70*gas) # soplido: sólo mientras sale el gas
        ext+=g*(filtro(u,lambda f:pa(f,240,1)*pb(f,12000,2)*pb(f,7000,1))+j);bajo+=g*y
    return dict(ext=ext,bajo=bajo,n=n,nc=nc,rpm=rp,spc=spc,rg=rg,q=q,dg=dg)
def admision4(r,gas):
    """aire que entra por la toma: golpes de succión, eco de la trompeta y soplido"""
    q,n,nc,spc,rg,dg=(r[k] for k in('q','n','nc','spc','rg','dg'));y=np.zeros(n)
    for i,a in enumerate(q['ang']):
        CI=q.get('ciclo',720);th=(np.arange(nc)*float(CI)+a+250+1.2*rg.standard_normal(nc))/CI*spc;x=np.zeros(n);pulsos(n,th%n,np.zeros(nc),np.ones(nc),(1+.06*rg.standard_normal(nc))*q['g'][i]*(.35+.65*gas),dg,1e-3,1e-3,x);y+=eco(x-x.mean(),2*(.21+.012*i)/C0*FS,-.66,.34)
    y-=y.mean();y/=y.std();f=np.abs(y)**1.5;f/=f.std();return filtro(np.gradient(y)*FS/(2*np.pi*420),lambda f:pb(f,4200,2)*pa(f,90,1))*.8+ruido(n,rg,500,3800)*f*(.10+.16*gas)
def mecanica(r):
    """golpeteo de válvulas y engranajes"""
    q,n,nc,spc,rg,dg=(r[k] for k in('q','n','nc','spc','rg','dg'));e=np.zeros(n);m=len(q['ang'])
    for i,a in enumerate(q['ang']):
        for d,g in((120,.8),(385,1.),(10,.6)):
            k=((np.arange(nc)*q.get('ciclo',720)+a+d+1.5*rg.standard_normal(nc))/q.get('ciclo',720)*spc).astype(int)%n;np.add.at(e,k,g*(1+.25*rg.standard_normal(nc)))
    h=np.exp(-np.arange(1200)/FS/.0006);z=conv(e,np.pad(h,(0,n-1200)));z/=z.std();return ruido(n,rg,1500,6500)*(.4+np.maximum(0,z))*.6
