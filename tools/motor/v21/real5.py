# textura de grabaciones reales (CC0) llevada al régimen de cada lazo del simulador: mismo largo, mismos ciclos
import sys,os,json,re,numpy as np
os.chdir('trabajo/real');sys.path.insert(0,'.')
src=open('arma_real.py').read().split("os.makedirs('nuevo'")[0].replace("'478546')","'478546','444877','444878','462191')").replace("'-v','error','-i',p","'-v','error','-t','100','-i',p")
src=src.replace("J+'js/audio.js'","'trabajo/bak/pre_son3/audio.js'");exec(src)
def cands(ft,an=.62):
    R={}
    for i,(X,f,q,L,T) in SRC.items():
        Lm=np.percentile(L,98)
        for a,b in tramos(T,q,L,30,5.):
            ok=np.abs(np.log2(f[a:b]/ft))<an;k=a
            while k<b:
                if not ok[k-a]:k+=1;continue
                z0=k
                while z0<b and ok[z0-a]:z0+=1
                for p in range(k,max(k+1,z0-60),12):
                    z=min(z0,p+230)
                    if z-p<40:break
                    v=np.mean(q[p:z])*.8+.45*min(0,np.mean(L[p:z])-Lm+3)-9*abs(np.log2(np.mean(f[p:z])/ft))+4*min(1,(z-p)/180)
                    if v>R.get((i,a),(-99,))[0]:R[i,a]=(v,i,p,z)
                k=z0
    return sorted(R.values(),reverse=True)
def mot(x,nper):
    S=np.fft.rfft(x);th=np.cos(2*np.pi*np.arange(len(S))*4/nper);H=.2+.4*th+.4*th*th;P=np.abs(S)**2;P[:int(.4*nper)]=0;return S,H,100*max(0,(P[H>.93].sum()/P.sum()-.17)/.83)
def uno(a):
    j,nc,n,NF,k=a;ft=nc*NF*FS/n;np_=nc*NF;R=[]
    for v,i,p,z in (cands(ft) or cands(ft,1.4))[:k]:
        y,_=enrolla(i,p,z,ft)
        if len(y)<FS*.3 and R:continue
        x,K,rh=lazo(y,np_,n);S,H,m=mot(x,np_);fo=float(np.mean(SRC[i][1][p:z]));R.append((m-40*abs(np.log2(fo/ft))-1.6*K+15*min(0,rh-.3),i,p,z,K,rh,m,fo,x))
    r=max(R,key=lambda q:q[0]);return j,r[-1],f'{120*FS*nc/n:.0f}rpm {ft:.0f}<{r[7]:.0f}Hz {r[1]}@{r[2]/100:.1f}+{(r[3]-r[2])/100:.1f} x{r[4]} une{r[5]:.2f} motor{r[6]:.0f}%'
if __name__=='__main__':
    from multiprocessing import Pool
    Z='trabajo/son3/sim/sal/';c=sys.argv[1];NF=int(sys.argv[2]);k=int(sys.argv[3]) if len(sys.argv)>3 else 6;L=list(np.load(Z+c+'.npy',allow_pickle=True))
    with Pool(3) as p:R=p.map(uno,[(j,q['nc'],q['n'],NF,k) for j,q in enumerate(L)],chunksize=1)
    np.save(Z+f'r_{c}.npy',np.array([x for _,x,_ in R],dtype=object),allow_pickle=True)
    for _,_,s in R:print(s)
