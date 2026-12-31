# suma la textura real al motor simulado: fase alineada, color de la meta y saturación suave
import sys;sys.path.insert(0,'.')
from busca import *
def limpia(x,nc,NF,q):
    """baja lo que está entre armónicos (público, viento de la grabación) q=0 nada … 1 todo"""
    S=np.fft.rfft(x);th=np.cos(2*np.pi*np.arange(len(S))/nc);f=np.arange(len(S))*48000/len(x);H=.25+.375*(1+th)*.5*2;H=np.clip(H,0,1);return np.fft.irfft(S*(1-q*np.clip((7000-f)/5000,0,1)*(1-H))*np.clip(f/(.45*NF*nc*48000/len(x)),0,1)**2,len(x))
def junta(c,L,Rl,NF,a,b,kw,ch=0,lim=.45,meta=None):
    O=[]
    for q,r in zip(L,Rl):
        s=q['x'][:,ch];s=s/sonor(s);x=limpia(r,q['nc'],NF,lim);ex=np.array(EXT[c])+(np.array(CAB) if ch else 0)
        if q['gas']<.5:ex=ex-np.interp(np.log(FQ),np.log([300,1000,3000,8000]),[0,.6,2.6,5.5])
        x=color(x,ex,.5);x=x/sonor(x);p,_=fase(s,x,q['nc'],q['nc']);x=gira(x,q['nc'],p);y=satura(a*s+b*x);O.append({**q,'x':np.stack([y/sonor(y)]*2,1)})
    return O
def h(a):
    c,m,x0,x1=a;L=list(np.load(f'sal/{c}.npy',allow_pickle=True));Rl=np.load(f'sal/r_{c}.npy',allow_pickle=True);NF=3;O=junta(c,L,Rl,NF,x0,x1,{},0,m);r,l=vuelta(c,seg=13);x=rinde(c,r,l,0,L=O,cc=[.55,.55]);R=oir(x);return f'{c} limpieza {m} simulado {x0} real {x1}: {nota(R):.2f} | {txt(R[0].mean(0),6)} || celu {txt(R[1].mean(0),6)}'
if __name__=='__main__':
    c=sys.argv[1]
    with Pool(3) as p:
        for s in p.imap(h,[(c,.45,1,0),(c,.45,0,1),(c,.8,0,1),(c,.1,0,1),(c,.45,1,.5),(c,.45,1,1),(c,.45,.5,1),(c,.8,.7,1)]):print(s,flush=True)
