# compara mezclas simulado/real de una categoría en los dos canales: elige.py CAT[.ch] …
import sys;sys.path.insert(0,'.')
from mez5 import *
def pone(O):
    on=[q for q in O if q['gas']>.5];off=[q for q in O if q['gas']<.5]
    for A in(on,off):
        for j in range(len(A)):
            o=A[j-1] if j else (min(on,key=lambda z:abs(z['rpm']-A[0]['rpm'])) if A is off else None)
            if o is None:continue
            p,_=fase(o['x'][:,0],A[j]['x'][:,0],o['nc'],A[j]['nc']);A[j]['x']=np.stack([gira(A[j]['x'][:,0],A[j]['nc'],p)]*2,1)
    return on+off
def h(a):
    c,ch,m,x0,x1=a;L=list(np.load(f'sal/{c}.npy',allow_pickle=True));Rl=np.load(f'sal/r_{c}.npy',allow_pickle=True);O=pone(junta(c,L,Rl,4 if c=='f4' else 3,x0,x1,{},ch,m));r,l=vuelta(c,seg=13);x=rinde(c,r,l,0,L=O,cc=[.6,.6]);R=oir(x);return f'{c}.{ch} limpia {m} sim {x0} real {x1}: {nota(R):.2f} | {txt(R[0].mean(0),5)} || celu {txt(R[1].mean(0),5)}'
if __name__=='__main__':
    Q=[]
    for q in sys.argv[1:]:
        c,*ch=q.split('.')
        for k in([int(ch[0])] if ch else [0,1]):Q+=[(c,k,m,a,b) for m,a,b in[(.1,1,0),(.1,0,1),(.1,1,.5),(.1,1,1),(.1,.5,1),(.5,.7,1)]]
    with Pool(int(os.environ.get('N','2'))) as p:
        for s in p.imap(h,Q):print(s,flush=True)
