# Regional: sus lazos ya salían de grabaciones reales y suenan muy bien; solo se les da el color final y el nivel nuevo
import sys;sys.path.insert(0,'.')
from final5 import *
from prfreg import carga
def h(k):
    L,cc=carga('freg');O=[]
    for q in L:
        x=np.zeros((q['n'],2))
        for ch in(0,1):
            e=np.array(EXT['freg'])+(np.array(CAB)*.6 if ch else 0)
            if q['gas']<.5:e=e-np.interp(np.log(FQ),np.log([300,1000,3000,8000]),[0,.6,2.6,5.5])
            y=q['x'][:,ch];y=satura(color(y,e,k)) if k>0 else y;x[:,ch]=y/sonor(y)
        O.append({**q,'x':x})
    S=[]
    for ch in(0,1):r,l=vuelta('freg',seg=13);x=rinde('freg',r,l,ch,L=O,cc=cc);R=oir(x);S.append(f'{nota(R):.2f} | {txt(R[0].mean(0),5)} || celu {txt(R[1].mean(0),5)}')
    return k,O,cc,S
if __name__=='__main__':
    with Pool(1) as p:
        for k,O,cc,S in p.imap(h,[0,.35,.7]):
            print('color',k,'\n   '.join(S),flush=True)
            if len(sys.argv)>1 and float(sys.argv[1])==k:empaca('freg',O,cc)
