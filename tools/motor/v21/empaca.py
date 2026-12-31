# escribe snd/m_ID.mp3 y la fila de MOTD. Las explosiones sueltas salen del archivo anterior (ya aprobadas por suaves)
import sys,re,json,subprocess,os,numpy as np
sys.path.insert(0,'.')
from arma5 import *
OLD='trabajo/bak/pre_son3/';OUT='trabajo/son3/nuevo/'
def viejas(c):
    s=open(OLD+'audio.js',encoding='utf8').read();m=re.search(c+r":\{t:\d,l:(\[\[.*?\]\]),r:\[[^\]]*\],e:(\[[^\]]*\])",s);l,e=json.loads(m[1]),json.loads(m[2])
    if not e:return np.zeros((0,2)),e
    w=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',OLD+f'snd/m_{c}.mp3','-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2);o=sum(n+2*P for _,n,_ in l);return w[o:o+sum(e)+2*P*len(e)].astype(float),e
def empaca(c,L,cc,niv=.14):
    os.makedirs(OUT,exist_ok=True);W=[];T=[]
    for q in L:x=q['x']*niv;W.append(np.concatenate([x[-P:],x,x[:P]]));T.append([q['nc'],q['n'],int(q['gas']>.5)])
    b,e=viejas(c);W.append(b);w=np.concatenate(W);pk=np.abs(w).max();w=np.clip(w,-.99,.99)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-c:a','libmp3lame','-b:a','160k','-joint_stereo','0','-map_metadata','-1',OUT+f'm_{c}.mp3'],input=w.astype(np.float32).tobytes(),check=True)
    on=[i for i,t in enumerate(T) if t[2]];off=[i for i,t in enumerate(T) if not t[2]];r=[on[round(k*(len(on)-1)/3)] for k in range(4)]+[off[1],off[-1]];t=2 if B[c].get('t2') else 4
    fila=f"{c}:{{t:{t},l:{json.dumps(T,separators=(',',':'))},r:{json.dumps(r,separators=(',',':'))},e:{json.dumps(e,separators=(',',':'))},c:{json.dumps(cc,separators=(',',':'))}"+(",x:1" if t==4 else "")+"}";open(OUT+c+'.txt','w').write(fila);print(c,'pico %.2f'%pk,round(len(w)/48000,1),'s',os.path.getsize(OUT+f'm_{c}.mp3')//1000,'kB')
if __name__=='__main__':
    for c in sys.argv[1:]:
        kw={}
        for ch in(0,1):
            f=f'sal/p_{c}{ch}.json';kw[ch]=json.load(open(f)) if os.path.exists(f) else kw.get(0,{})
        on,off=REG[c];L=[]
        for i,(r,g) in enumerate([(r,1.) for r in on]+[(r,0.) for r in off]):
            q=[lazo(c,r,g,2.4 if g>.5 else 2.0,11+i,**{**kw[ch],'solo':ch}) for ch in(0,1)];assert q[0]['n']==q[1]['n'];q[0]['x'][:,1]=q[1]['x'][:,1];L.append(q[0])
        C=[[],[]];na=len(on)
        for ch in(0,1):
            for j,q in enumerate(L):
                if not j:continue
                o=min(L[:na],key=lambda z:abs(z['rpm']-q['rpm'])) if j==na else L[j-1];p,rr=fase(o['x'][:,ch],q['x'][:,ch],o['nc'],q['nc']);q['x'][:,ch]=gira(q['x'][:,ch],q['nc'],p)
                if ch==0 and j!=na:C[j>na].append(rr)
        cc=[round(float(np.mean(v)),2) for v in C];np.save(f'sal/{c}.npy',np.array(L,dtype=object),allow_pickle=True);json.dump(cc,open(f'sal/{c}.json','w'));empaca(c,L,cc)
