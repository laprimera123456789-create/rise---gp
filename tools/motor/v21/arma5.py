# arma los lazos de una categoría: regímenes, color parejo, fase alineada y archivo para el juego
import sys,json,subprocess,os,time,numpy as np
sys.path.insert(0,'.')
from sinte import *
P=2400
REG=dict( # con gas, sin gas (rpm)
 fm=([4300,5000,5800,6700,7700,8800,9900,11000,12200],[4500,5700,7200,9000,11000]),
 f2=([3600,4200,4900,5700,6600,7500,8500],[3700,4700,6000,7600]),
 f3=([3400,4000,4700,5500,6300,7100,7900],[3500,4400,5600,7100]),
 freg=([2700,3200,3800,4500,5300,6300,7400],[2800,3600,4700,6300]),
 f4=([2300,2750,3300,3950,4700,5400,6150],[2400,3100,4100,5400]),
 cad=([3400,4300,5400,6700,8300,10300,12900],[3500,4900,7000,10000]),jun=([3700,4600,5700,7100,8800,10900,13300],[3800,5200,7300,10500]),sen=([4100,5100,6400,8000,10000,12500,15400],[4200,5800,8300,12000]))
FQ=np.array([60,100,200,300,500,800,1200,2000,3000,5000,8000,12000,18000.])
EXT=dict(fm=[-30,-23,-12,-7,-5,-5.5,-7,-9.5,-12.5,-18,-24.5,-33,-50],f2=[-26,-18,-8.5,-5.5,-5.5,-6.5,-8,-10.5,-13.5,-19,-26,-35,-50],f3=[-27,-19,-8.5,-6,-5,-5.5,-6.8,-9,-12,-17,-23.5,-32,-50],freg=[-22,-13,-6,-6,-6.5,-7.5,-9.5,-12.5,-15.5,-21,-28,-37,-52],f4=[-21,-12,-5.5,-6,-6.5,-8,-10,-13,-16.5,-22,-29,-38,-52],
 sen=[-34,-24,-9,-7,-6,-6,-7,-9.5,-12.5,-18,-25,-34,-50],jun=[-34,-24,-8.5,-7,-6,-6.5,-7.5,-10,-13,-18.5,-25.5,-35,-50],cad=[-33,-22,-8,-6.5,-6,-7,-8.5,-11,-14.5,-20,-27,-36,-50])
CAB=[4,4,2.5,1.5,.5,0,-.5,-2,-3,-4.5,-7,-10,-10]
def aw(f):f=np.maximum(f,1.)**2;return 12194.**2*f*f/((f+20.6**2)*np.sqrt((f+107.7**2)*(f+737.9**2))*(f+12194.**2))*1.2589
def sonor(x):f=np.fft.rfftfreq(len(x),1/48000);return np.sqrt((np.abs(np.fft.rfft(x)*(.35+.65*aw(f)))**2).sum())/len(x)
def color(x,meta,k=.62,tope=9.):
    """lleva el espectro suavizado hacia la meta sin borrar del todo los formantes del caño"""
    n=len(x);X=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/48000);c=60*2**(np.arange(0,8.2,.25));E=[]
    for q in c:
        an=.75 if q<400 else .5 if q<1000 else .3;w=np.exp(-.5*(np.log2(np.maximum(f,1)/q)/an)**2);E.append(10*np.log10((np.abs(X)**2*w).sum()/an+1e-20))
    E=np.array(E);T=np.interp(np.log(c),np.log(FQ),meta);d=T-E;d-=np.median(d);g=np.clip(k*d,-tope,tope);return np.fft.irfft(X*10**(np.interp(np.log(np.maximum(f,20)),np.log(c),g)/20)*np.clip(f/45,0,1)**2*pb(f,16500,4),n)
def satura(x,cre=10.):
    """recorte suave hasta dejar el pico cre dB sobre el valor medio"""
    r=np.sqrt((x**2).mean());t=r*10**(cre/20);return t*np.tanh(x/t*1.05)
def lazo(c,rpm,gas,seg,seed,**kw):
    r=escape4(c,rpm,gas,seg,seed,**kw);n,rg=r['n'],r['rg'];h=sala(n,rg,[(2.3,.38,3200),(6.1,.14,2200)],.22,.085,3800);e=baja(conv(r['ext'],h));tb=r['q']['turbo'];solo=kw.get('solo')
    if solo!=0:a=admision4(r,gas);m=mecanica(r);b=r['bajo']/r['bajo'].std();x=r['ext']/r['ext'].std();k=e if solo==0 else filtro(x,lambda f:pb(f,kw.get('cab',1500),1))*.8+b*.25+a*kw.get('adm',.42 if tb else .95)+m*(kw.get('mec',.22)+.10*(gas<.5));k=k if solo==0 else baja(conv(k,sala(n,rg,[(.9,.35,3000),(2.2,-.22,2200),(3.7,.18,1800)],.05,.10,2600)))
    ex=np.array(EXT[c])+kw.get('grave',0)*np.exp(-.5*(np.log2(FQ/130)/.9)**2)+kw.get('tilt',0)*np.clip(np.log2(FQ/1000),-1,3)+kw.get('medio',0)*np.exp(-.5*(np.log2(FQ/1800)/.8)**2)
    if gas<.5:ex=ex-np.interp(np.log(FQ),np.log([300,1000,3000,8000]),[0,.6,2.6,5.5])
    kc=kw.get('kc',.62);e=e if solo==1 else satura(color(e,ex,kc));k=e if solo==0 else satura(color(k,ex+np.array(CAB),kc));return dict(x=np.stack([e/sonor(e),k/sonor(k)],1),n=n//2,nc=r['nc'],rpm=r['rpm'],gas=gas)
def ordenes(x,nc,K=60):X=np.fft.rfft(x);h=np.arange(1,K+1)*nc;return X[h[h<len(X)]]   # múltiplos de un ciclo (medio orden)
def fase(a,b,na,nb):
    """giro del cigüeñal que pone b en fase con a"""
    u=ordenes(a,na);v=ordenes(b,nb);k=min(len(u),len(v));u=u[:k]/np.sqrt((np.abs(u[:k])**2).sum());v=v[:k]/np.sqrt((np.abs(v[:k])**2).sum());ph=np.linspace(0,2*np.pi,1440,endpoint=False);r=np.real(np.exp(-1j*np.outer(ph,np.arange(1,k+1)))@(np.conj(u)*v));i=r.argmax();return ph[i],r[i]
def gira(x,nc,p):X=np.fft.rfft(x);return np.fft.irfft(X*np.exp(-1j*np.arange(len(X))*p/nc),len(x))
def categoria(c,seg=2.4,sinseg=2.0):
    on,off=REG[c];L=[lazo(c,r,1.,seg,11+i) for i,r in enumerate(on)]+[lazo(c,r,0.,sinseg,41+i) for i,r in enumerate(off)];C=[[],[]];na=len(on)
    for ch in(0,1):
        for j,q in enumerate(L):
            if not j:continue
            o=L[j-1] if j<na else min(L[:na],key=lambda z:abs(z['rpm']-q['rpm'])) if j==na else L[j-1];p,r=fase(o['x'][:,ch],q['x'][:,ch],o['nc'],q['nc']);q['x'][:,ch]=gira(q['x'][:,ch],q['nc'],p)
            if ch==0 and j!=na:C[j>na].append(r)
    return L,[round(float(np.mean(q)),2) for q in C]
if __name__=='__main__':
    os.makedirs('sal',exist_ok=True)
    for c in sys.argv[1:]:
        t=time.time();L,cc=categoria(c);np.save(f'sal/{c}.npy',np.array([dict(q) for q in L],dtype=object),allow_pickle=True);json.dump(cc,open(f'sal/{c}.json','w'));print(c,len(L),'lazos',round(sum(q['n'] for q in L)/48000,1),'s cruce',cc,round(time.time()-t,1),'s')
