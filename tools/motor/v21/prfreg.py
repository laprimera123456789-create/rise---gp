import sys;sys.path.insert(0,'.')
from busca import *
import re,subprocess
OLD='trabajo/bak/pre_son3/'
def carga(c):
    s=open(OLD+'audio.js',encoding='utf8').read();m=re.search(c+r":\{t:(\d),l:(\[\[.*?\]\]),r:\[[^\]]*\],e:(\[[^\]]*\]),c:(\[[^\]]*\])",s);t=int(m[1]);l=json.loads(m[2]);cc=json.loads(m[4]);w=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',OLD+f'snd/m_{c}.mp3','-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float);o=0;L=[]
    for nc,n,on in l:L.append(dict(x=w[o+P:o+P+n]/.17,n=n,nc=nc,rpm=nc*30*t/(n/48000),gas=float(on)));o+=n+2*P
    return sorted(L,key=lambda z:(-z['gas'],z['rpm'])),cc
def h(a):
    src,c,f=a;L,cc=carga(src);r,g=vuelta(c,seg=13);i,rd=RED[c]
    import voz
    k=voz.RED[c];voz.RED[c]=(i*f,rd*f);x=rinde(c,r*f,g,0,L=L,cc=cc);voz.RED[c]=k;R=oir(x);return f'lazos {src} para {c} ×{f}: {nota(R):.2f} | {txt(R[0].mean(0),6)} || celu {txt(R[1].mean(0),6)}'
if __name__=='__main__':
    with Pool(3) as p:
        for s in p.imap(h,[('freg','freg',1),('freg','fm',.75),('freg','fm',.6),('f4','fm',.6),('f4','f4',1),('f3','f3',1),('f3','fm',.5),('fm','fm',.5)]):print(s,flush=True)
