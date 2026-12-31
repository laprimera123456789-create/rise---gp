import os
for v in('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS'):os.environ[v]='1'
import sys,json,time,numpy as np
sys.path.insert(0,'.');sys.path.insert(0,'../yam')
import oye
from arma5 import *
from voz import rinde,vuelta,RED
from scipy.signal import resample_poly,butter,sosfiltfilt
from multiprocessing import Pool
IX={n:oye.CL.index(n) for n in('Race car, auto racing','Accelerating, revving, vroom','Car','Engine','Vehicle','Alarm','Siren','Train horn','Vacuum cleaner','Buzz','Hum','Music','Whistle','Motorcycle','Chainsaw','Lawn mower','Aircraft','Synthesizer')}
SOS=butter(3,[430,9000],'band',fs=48000,output='sos')
def oir(x):
    """oído sobre la señal cruda y sobre un parlante de celular"""
    R=[]
    for y in(x,sosfiltfilt(SOS,x)):y=resample_poly(y,1,3);R.append(oye.red((y/np.abs(y).max()*.7).astype(np.float32)))
    return R
lg=lambda p:np.log(p/(1-p)+1e-9)
def nota(R):
    s=0
    for r,w in zip(R,(.4,.6)):
        m=r.mean(0);L=lambda n:lg(np.clip(m[IX[n]],1e-4,.999));s+=w*(L('Race car, auto racing')+.8*L('Accelerating, revving, vroom')+.5*L('Car')+.4*L('Engine')-.5*np.maximum(L('Alarm'),-4)-.5*np.maximum(L('Siren'),-4)-.4*np.maximum(L('Train horn'),-4)-.3*np.maximum(L('Vacuum cleaner'),-5)-.3*np.maximum(L('Buzz'),-5)-.3*np.maximum(L('Music'),-5)-.3*np.maximum(L('Whistle'),-5))
    return s
def rapida(c,kw,ch=0,seg=1.1,L=None):
    on,off=REG[c];on=on[::2] if len(on)%2 else on[1::2]
    L=[lazo(c,r,1.,seg,11+i,**kw) for i,r in enumerate(on)]+[lazo(c,r,0.,seg,41+i,**kw) for i,r in enumerate(off[1::2])];na=len(on)
    for j,q in enumerate(L):
        if j:
            o=L[j-1] if j!=na else min(L[:na],key=lambda z:abs(z['rpm']-q['rpm']));p,_=fase(o['x'][:,ch],q['x'][:,ch],o['nc'],q['nc']);q['x'][:,ch]=gira(q['x'][:,ch],q['nc'],p)
    r,l=vuelta(c,seg=13);return rinde(c,r,l,ch,L=L,cc=[.6,.6])
SP=dict(turb=(.15,.9),cho=(.12,.9),cov=(.04,.22),desb=(0,.3),jit=(.8,5),filo=(8,45),dbk=(-.5,.4),dgc=(.5,3),dLh=(.5,3),grave=(-2,9),tilt=(-3,3),medio=(-3,6),kc=(.3,.8),wg=(0,1.1))
def f(a):
    c,kw,ch=a
    try:x=rapida(c,kw,ch);R=oir(x);return nota(R),kw,[R[i].mean(0) for i in(0,1)]
    except Exception as e:return -99,kw,str(e)
def txt(m,k=6):o=m.argsort()[::-1][:k];return ' · '.join(f'{oye.CL[i][:22]} {m[i]*100:.0f}' for i in o)
if __name__=='__main__':
    c=sys.argv[1];T=float(sys.argv[2]);ch=int(sys.argv[3]) if len(sys.argv)>3 else 0;rg=np.random.default_rng(int(sys.argv[4]) if len(sys.argv)>4 else 1);t=time.time();b={k:B[c].get(k,{'dbk':0,'dgc':1,'dLh':1,'grave':0,'tilt':0,'medio':0,'kc':.62}.get(k,0)) for k in SP}
    if len(sys.argv)>5:b=json.load(open(sys.argv[5]))
    with Pool(4) as p:
        n,_,R=f((c,b,ch));print('base %.2f'%n,'|',txt(R[0]),'|| celu',txt(R[1]));best=(n,b,R);it=0
        while time.time()-t<T:
            N=[]
            for _ in range(8):
                k=dict(best[1]);
                for q in rg.choice(list(SP),rg.integers(1,5),replace=False):a,z=SP[q];k[q]=float(np.clip(k[q]+rg.normal()*(z-a)*(.28 if it<4 else .14),a,z))
                N.append((c,k,ch))
            for r in p.map(f,N):
                if r[0]>best[0]:best=r
            it+=1
    print('mejor %.2f (%d tandas)'%(best[0],it),'|',txt(best[2][0]),'|| celu',txt(best[2][1]));print(json.dumps({k:round(v,3) for k,v in best[1].items()}));json.dump(best[1],open(f'sal/p_{c}{ch}.json','w'))
