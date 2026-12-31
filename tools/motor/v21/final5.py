# lazos finales: motor simulado + textura real (grabaciones CC0) por canal, fases alineadas, y archivo para el juego
import sys;sys.path.insert(0,'.')
from mez5 import *
from empaca import empaca
# peso del simulado y del real en acelerado y en retención: [afuera, cabina]
W=dict(fm=[(.55,1),(.8,1)],f2=[(.4,1),(.5,1)],f3=[(.5,1),(.55,1)],freg=[(.4,1),(.5,1)],f4=[(.4,1),(.5,1)],sen=[(.7,1),(.65,1)],jun=[(.7,1),(.65,1)],cad=[(.6,1),(.6,1)])
KF={};NFS=dict(f4=4,sen=1,jun=1,cad=1)
def rebaja(x,nc,NF,n,db):
    """retención sin ronquido de fondo: baja lo que queda por debajo de la explosión base"""
    S=np.fft.rfft(x);f=np.arange(len(S))*48000/n;f0=NF*nc*48000/n;g=10**(-db/20*np.clip((f0*.92-f)/(f0*.25),0,1));return np.fft.irfft(S*g,n)
def arma(c,w=None):
    L=list(np.load(f'sal/{c}.npy',allow_pickle=True));Rl=np.load(f'sal/r_{c}.npy',allow_pickle=True);NF=NFS.get(c,3);O=[];w=w or W[c];S=[]
    for ch in(0,1):
        A=[];on=junta(c,L,Rl,NF,*w[ch],{},ch,.1)
        off=junta(c,L,Rl,NF,w[ch][0],w[ch][1]*.8,{},ch,.55)
        for q,a,b in zip(L,on,off):
            if q['gas']>.5:A.append(a)
            else:y=rebaja(b['x'][:,0],q['nc'],NF,q['n'],9);A.append({**b,'x':np.stack([y/sonor(y)]*2,1)})
        S.append(A)
    for ch in(0,1):
        for q in S[ch]: # color final: 7 décimos del camino hacia el reparto de tonos medido en grabaciones de cerca
            e=np.array(EXT[c])+(np.array(CAB)*.6 if ch else 0)
            if q['gas']<.5:e=e-np.interp(np.log(FQ),np.log([300,1000,3000,8000]),[0,.6,2.6,5.5])
            y=satura(color(q['x'][:,0],e,KF.get(c,.7)));q['x']=np.stack([y/sonor(y)]*2,1)
    L=[{**a,'x':np.stack([a['x'][:,0],b['x'][:,0]],1)} for a,b in zip(*S)];na=sum(q['gas']>.5 for q in L);C=[[],[]]
    for ch in(0,1):
        for j,q in enumerate(L):
            if not j:continue
            o=min(L[:na],key=lambda z:abs(z['rpm']-q['rpm'])) if j==na else L[j-1];p,rr=fase(o['x'][:,ch],q['x'][:,ch],o['nc'],q['nc']);q['x'][:,ch]=gira(q['x'][:,ch],q['nc'],p)
            if ch==0 and j!=na:C[j>na].append(rr)
    return L,[round(float(np.mean(v)),2) for v in C]
if __name__=='__main__':
    for c in sys.argv[1:]:
        L,cc=arma(c);np.save(f'sal/fin_{c}.npy',np.array(L,dtype=object),allow_pickle=True);json.dump(cc,open(f'sal/fin_{c}.json','w'));empaca(c,L,cc)
        for ch in(0,1):
            r,l=vuelta(c,seg=13);x=rinde(c,r,l,ch,L=L,cc=cc);R=oir(x);print(f'  {c}.{ch} {nota(R):.2f} cruce {cc} | {txt(R[0].mean(0),5)} || celu {txt(R[1].mean(0),5)}',flush=True)
