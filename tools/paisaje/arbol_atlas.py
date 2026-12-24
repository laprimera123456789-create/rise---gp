# árboles, paso 3: arma tex/arboles.webp con las fotos de arb/f/ (firA, firB, firC, peqA, peqB, jacA)
import numpy as np,json,os
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
B=os.path.dirname(os.path.abspath(__file__));D=B+'/arb/';J=os.path.normpath(B+'/../../tex')+'/'
META={'fir':.062,'peq':.105,'jac':.10};W,H=2048,1024;A=np.zeros((H,W,4),np.float32);cel={};med={}
def pone(n,x,y,h):
    im=Image.open(D+'f/'+n+'.png').convert('RGBA');w=round(im.width*h/im.height);a=np.asarray(im,np.float32)/255;L=(a[...,:3]**2.2@np.array([.2126,.7152,.0722]))[a[...,3]>.6].mean();g=(META[n[:3]]/L)**(1/2.2);a[...,:3]=np.clip(a[...,:3]*g,0,1);print(n,'luz',round(float(L),4),'x',round(float(g),2));a[...,:3]*=a[...,3:];im2=np.stack([np.asarray(Image.fromarray(a[...,c]).resize((w,h),Image.LANCZOS)) for c in range(4)],-1).clip(0,1);al=im2[...,3:];im2[...,:3]=np.where(al>.004,im2[...,:3]/np.maximum(al,.004),0)
    A[y:y+h,x:x+w]=im2;f=im2[-max(6,h//40):-2,:,3].sum(0);tr=(f*np.arange(w)).sum()/max(f.sum(),1e-6)/w;cel[n]=[x/W,(x+w)/W,1-(y+h)/H,1-y/H,round(float(tr),4)];return x+w+6
x=2
for n in('firA','firB','firC'):x=pone(n,x,2,1018)
xa=pone('peqA',x,2,508);xb=pone('peqB',x,514,508);x2=max(xa,xb)
im=Image.open(D+'f/jacA.png');jw=W-x2-2;hj=min(620,int(jw*im.height/im.width));pone('jacA',x2,2,hj)
# color de las hojas extendido hacia lo transparente: sin halo en los niveles lejanos
m=A[...,3]>.25;i=edt(~m,return_distances=False,return_indices=True);rgb=A[...,:3][i[0],i[1]];B=np.concatenate([np.where(m[...,None],A[...,:3],rgb),A[...,3:]],-1)
Image.fromarray((B*255+.5).clip(0,255).astype(np.uint8)).save(J+'arboles.webp',quality=88,alpha_quality=92,method=6,exact=True)
print(json.dumps(cel),x,x2,hj)
