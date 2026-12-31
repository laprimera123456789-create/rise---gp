# imita la voz del juego con los lazos nuevos: sigue las vueltas de una grabación y cruza los tramos
import sys,json,subprocess,numpy as np
sys.path.insert(0,'.')
RED=dict(fm=(4500,12500),f2=(4000,8750),f3=(3600,8000),freg=(2800,7600),f4=(2400,6300),cad=(3400,14000),jun=(3800,14000),sen=(4200,16000));RCI=lambda c:60 if c in('cad','jun','sen') else 120
def cruce(S,x,rpm,lr,cc):
    """peso de cada lazo (n lazos × m muestras)"""
    lx=np.log(rpm);W=np.zeros((len(lr),len(rpm)));i=np.clip(np.searchsorted(lr,lx)-1,0,len(lr)-2);f=np.clip((lx-lr[i])/(lr[i+1]-lr[i]),0,1)*np.pi/2;a,b=np.cos(f),np.sin(f);k=1/np.sqrt(1+2*cc*a*b);m=np.arange(len(rpm));W[i,m]=a*k;W[i+1,m]=b*k;return W
def rinde(c,rpm,load,ch=0,fs=48000,L=None,cc=None,vol=None):
    L=L if L is not None else list(np.load(f'sal/{c}.npy',allow_pickle=True));cc=cc or json.load(open(f'sal/{c}.json'));n=len(rpm);th=np.cumsum(rpm)/RCI(c)/fs;out=np.zeros(n);idl,red=RED[c];r=np.clip((rpm-idl)/(red-idl),0,1.05);s=np.clip((load-.05)/.65,0,1);q=s*s*(3-2*s)*np.pi/2
    for on in(1,0):
        G=[z for z in L if (z['gas']>.5)==bool(on)];W=cruce(G,None,rpm,np.log([z['rpm'] for z in G]),cc[1-on]);niv=np.sin(q)*(.42+.58*r**.7) if on else np.cos(q)*(.34+.20*r)
        for z,w in zip(G,W):
            if w.max()<1e-4:continue
            p=(th/z['nc']%1)*z['n'];i=p.astype(int);f=p-i;x=z['x'][:,ch];out+=w*niv*(x[i%z['n']]*(1-f)+x[(i+1)%z['n']]*f)
    return out
def guarda(p,x,fs=48000):
    x=np.asarray(x,np.float32);x=x if x.ndim>1 else x[:,None];subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(fs),'-ac',str(x.shape[1]),'-i','-',p],input=x.tobytes(),check=True)
def traza(p,fs=48000):
    a=np.array(json.load(open(p)),float);t=np.arange(int(len(a)/60*fs))/fs;return np.interp(t,np.arange(len(a))/60,a[:,0]),np.interp(t,np.arange(len(a))/60,a[:,1]),a
def vuelta(c,fs=48000,seg=20):
    """recorrido inventado para cualquier fórmula: acelera por las marchas, frena, rebaja y vuelve a salir. El cambio es seco"""
    if c in('cad','jun','sen'): # karting: sin caja, el motor sigue a la velocidad
        red=RED[c][1];P=[(0,.45,1),(2.6,.86,1),(3.6,.955,1),(4.0,.70,0),(4.5,.52,0),(5.0,.50,.4),(5.4,.53,1),(7.4,.88,1),(8.2,.93,1),(8.5,.72,0),(8.9,.66,.6),(10.6,.90,1),(11.8,.97,1),(12.6,.62,0),(13.2,.55,1),(16,.95,1)];t=np.arange(int(min(seg,16)*fs))/fs;a=np.array(P,float);return np.interp(t,a[:,0],a[:,1])*red,np.interp(t,a[:,0],a[:,2])
    idl,red=RED[c];rp=[];ld=[];ng=8 if c=='fm' else 6;caida=.86 if c=='fm' else .80;r=red*.62;g=2
    while len(rp)<seg*fs*.55 and g<=ng:
        T=int((.55+.33*g)*fs);x=np.linspace(0,1,T);rp+=list(r+(red*.985-r)*(1-(1-x)**1.5));ld+=[1.]*T;r=red*.985*caida;g+=1
    T=int(.5*fs);rp+=[red*.97]*T;ld+=[1.]*T;g=5
    for k in range(4):T=int(.32*fs);x=np.linspace(0,1,T);a=red*.93;rp+=list(a-(a-red*.76)*x);ld+=list(np.where(x<.16,.55,0.))
    T=int(1.6*fs);x=np.linspace(0,1,T);rp+=list(red*(.76-.16*np.sin(x*np.pi/2)));ld+=list(np.clip((x-.75)*4,0,.5));T=int(3*fs);x=np.linspace(0,1,T);rp+=list(red*(.6+.385*x));ld+=list(np.clip(.5+x*4,0,1))
    k=np.hanning(int(.018*fs));k/=k.sum();f=lambda q:np.convolve(np.pad(np.array(q),(len(k)//2,len(k)-1-len(k)//2),'edge'),k,'valid');return f(rp),f(ld)
if __name__=='__main__':
    import os;A=[]
    for c in sys.argv[2:]:
        cat,ch=(c.split('.')+['0'])[:2];r,l=vuelta(cat);x=rinde(cat,r,l,int(ch));guarda(f'sal/v_{cat}{ch}.wav',x*.22);A.append(f'../son3/sim/sal/v_{cat}{ch}.wav:0:{len(x)/48000:.1f}:{cat} canal {ch}')
    subprocess.run(['python3','-I','esp2.py','../son3/'+sys.argv[1]]+A,cwd='../../motor')
