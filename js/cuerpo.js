'use strict';
/* ================= cuerpos con movimiento real =================
   Mecánicos y podio usan el mismo motor. El movimiento sale de capturas de personas reales (Microsoft Rocketbox, licencia MIT; la de
   rodillas, de la Universal Animation Library de Quaternius, CC0) llevadas a los 22 huesos del piloto por la orientación de cada parte del
   cuerpo, y encima se corrige lo que depende de la escena: las manos llegan a su punto exacto (tuerca, cubierta, palanca, trofeo) y la
   cabeza mira lo que hace.
   La piel se deforma con cuaterniones duales: al doblar o girar una articulación conserva el volumen (con matrices, el hombro se
   hundía al levantar el brazo y la muñeca se estrangulaba al girar). El hombro lleva además un hueso de balanceo (el brazo sin su giro
   propio, para repartir la torsión de la manga) y tres formas simuladas con tela: brazo al costado, en alto y adelante. Todos los mecánicos de la calle de boxes son una sola llamada
   de dibujo por nivel de detalle: cada uno lee su pose de una fila de una textura. */
let CARAT=null,CARAP=null;function caraTex(){if(!CARAT){CARAP=new Promise(r=>{CARAT=new THREE.TextureLoader().load('tex/cara.jpg',()=>r(),undefined,()=>r())});CARAT.flipY=false;CARAT.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy())}return CARAT}
const CUE=(()=>{
 const N=22,NM=['pelvis','spine_01','spine_02','spine_03','neck_01','Head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r'],
  B={};NM.forEach((n,i)=>B[n]=i);
 const PL=N*4+3,D2=Math.PI/180;let ld=null,ok=false,par,rp,rq,iq,loc,desc=[],C={},MJ=null,MW=null,hand={},hin={},geo=[],civ=[],pil=null,manos={},lp=null;
 const q=new Float32Array(N*4),p=new Float32Array(N*3);// pose en el marco del personaje: giro y posición de cada hueso
 const pose=()=>new Float32Array(PL),T1=pose(),T2=pose(),T3=pose();
 const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 // ---- cuaterniones y vectores sobre arreglos
 const mul=(o,oi,a,ai,b,bi)=>{const x=a[ai],y=a[ai+1],z=a[ai+2],w=a[ai+3],X=b[bi],Y=b[bi+1],Z=b[bi+2],W=b[bi+3];o[oi]=w*X+x*W+y*Z-z*Y;o[oi+1]=w*Y-x*Z+y*W+z*X;o[oi+2]=w*Z+x*Y-y*X+z*W;o[oi+3]=w*W-x*X-y*Y-z*Z};
 const rot=(o,oi,a,ai,x,y,z)=>{const X=a[ai],Y=a[ai+1],Z=a[ai+2],W=a[ai+3],tx=2*(Y*z-Z*y),ty=2*(Z*x-X*z),tz=2*(X*y-Y*x);o[oi]=x+W*tx+Y*tz-Z*ty;o[oi+1]=y+W*ty+Z*tx-X*tz;o[oi+2]=z+W*tz+X*ty-Y*tx};
 const R=new Float32Array(4),K=new Float32Array(4),Kc=new Float32Array(4),v3=new Float32Array(3),u3=new Float32Array(3);
 const ax=(x,y,z,a)=>{const s=Math.sin(a/2);R[0]=x*s;R[1]=y*s;R[2]=z*s;R[3]=Math.cos(a/2);return R};
 const nor=(x,y,z,o)=>{const l=Math.hypot(x,y,z)||1;o[0]=x/l;o[1]=y/l;o[2]=z/l;return o};
 // giro que lleva el par local (u,h) al par del mundo (U,H); los dos pares son ortonormales
 function base(o,u,h,U,H){const a=u[1]*h[2]-u[2]*h[1],b=u[2]*h[0]-u[0]*h[2],c=u[0]*h[1]-u[1]*h[0],A=U[1]*H[2]-U[2]*H[1],E=U[2]*H[0]-U[0]*H[2],F=U[0]*H[1]-U[1]*H[0],
   m=(i,j)=>U[i]*u[j]+H[i]*h[j]+(i?i>1?F:E:A)*(j?j>1?c:b:a),m00=m(0,0),m11=m(1,1),m22=m(2,2),t=m00+m11+m22;let s;
  if(t>0){s=.5/Math.sqrt(t+1);o[3]=.25/s;o[0]=(m(2,1)-m(1,2))*s;o[1]=(m(0,2)-m(2,0))*s;o[2]=(m(1,0)-m(0,1))*s}
  else if(m00>m11&&m00>m22){s=2*Math.sqrt(1+m00-m11-m22);o[3]=(m(2,1)-m(1,2))/s;o[0]=.25*s;o[1]=(m(0,1)+m(1,0))/s;o[2]=(m(0,2)+m(2,0))/s}
  else if(m11>m22){s=2*Math.sqrt(1+m11-m00-m22);o[3]=(m(0,2)-m(2,0))/s;o[0]=(m(0,1)+m(1,0))/s;o[1]=.25*s;o[2]=(m(1,2)+m(2,1))/s}
  else{s=2*Math.sqrt(1+m22-m00-m11);o[3]=(m(1,0)-m(0,1))/s;o[0]=(m(0,2)+m(2,0))/s;o[1]=(m(1,2)+m(2,1))/s;o[2]=.25*s}return o}
 // ---- clips
 function samp(o,k,t){const c=C[k];let f=t*c.fps;const n=c.n;if(c.l){f%=n;if(f<0)f+=n}else f=cl(f,0,n-1);const i=Math.min(n-1,f|0),j=c.l?(i+1)%n:Math.min(n-1,i+1),u=f-i,A=c.q,a=i*N*4,b=j*N*4;
  for(let h=0;h<N*4;h+=4){let x=A[b+h],y=A[b+h+1],z=A[b+h+2],w=A[b+h+3];const X=A[a+h],Y=A[a+h+1],Z=A[a+h+2],W=A[a+h+3],s=x*X+y*Y+z*Z+w*W<0?-u:u,v=1-u;x=X*v+x*s;y=Y*v+y*s;z=Z*v+z*s;w=W*v+w*s;const l=1/Math.sqrt(x*x+y*y+z*z+w*w);o[h]=x*l;o[h+1]=y*l;o[h+2]=z*l;o[h+3]=w*l}
  const P=c.p;for(let h=0;h<3;h++)o[N*4+h]=P[i*3+h]*(1-u)+P[j*3+h]*u;return o}
 // mezcla dos poses; m (opcional) da el peso por hueso, así el torso puede llevar un movimiento y las piernas otro
 function mix(o,a,b,w,m){if(w<=0&&!m){if(o!==a)o.set(a);return o}for(let j=0;j<N;j++){const u=m?w*m[j]:w,h=j*4,X=a[h],Y=a[h+1],Z=a[h+2],W=a[h+3],s=b[h]*X+b[h+1]*Y+b[h+2]*Z+b[h+3]*W<0?-u:u,v=1-u,x=X*v+b[h]*s,y=Y*v+b[h+1]*s,z=Z*v+b[h+2]*s,k=W*v+b[h+3]*s,l=1/Math.sqrt(x*x+y*y+z*z+k*k);o[h]=x*l;o[h+1]=y*l;o[h+2]=z*l;o[h+3]=k*l}
  const u=m?w*m[0]:w;for(let h=N*4;h<PL;h++)o[h]=a[h]*(1-u)+b[h]*u;return o}
 // encadena tramos de clips [[clip, desde, hasta],…] en ciclo, con un fundido entre uno y otro
 function cadena(o,L,t,fd=.4){let T=0;for(const s of L)T+=s[2]-s[1];t%=T;if(t<0)t+=T;let i=0;while(i<L.length-1&&t>=L[i][2]-L[i][1]){t-=L[i][2]-L[i][1];i++}samp(o,L[i][0],L[i][1]+t);if(t<fd){const b=L[(i||L.length)-1];samp(T3,b[0],b[2]+t);mix(o,T3,o,ss(0,fd,t))}return o}
 function media(k){const c=C[k],o=pose();for(let i=0;i<c.n;i++)for(let j=0;j<N;j++){const h=j*4,a=(i*N+j)*4,A=c.q,s=A[a]*A[h]+A[a+1]*A[h+1]+A[a+2]*A[h+2]+A[a+3]*A[h+3]<0?-1:1;for(let g=0;g<4;g++)o[h+g]+=A[a+g]*s}
  for(let j=0;j<N;j++){const h=j*4,l=Math.hypot(o[h],o[h+1],o[h+2],o[h+3]);for(let g=0;g<4;g++)o[h+g]/=l}for(let i=0;i<c.n;i++)for(let g=0;g<3;g++)o[N*4+g]+=c.p[i*3+g]/c.n;return o}
 // caminar y trotar: la cadencia sale de la velocidad y la amplitud del paso se ajusta para que el pie apoyado no patine
 const cad=v=>.55+.87*Math.pow(cl(v/4.2,0,1),.6);
 function loco(o,v,ph,t){if(v<.05)return samp(o,'idle',t);const c=cad(v),W=C.walk,J=C.jog,aw=cl(v/(W.v*c*W.n/W.fps),0,1.25),aj=cl(v/(J.v*c*J.n/J.fps),0,1.1),j=ss(1.5,2.4,v);
  if(j<1){samp(T1,'walk',(ph+W.ph)*W.n/W.fps);mix(o,MW,T1,aw);if(v<.6){samp(T1,'idle',t);mix(o,T1,o,ss(0,.6,v))}}
  if(j>0){samp(T1,'jog',(ph+J.ph)*J.n/J.fps);mix(T2,MJ,T1,aj);if(j<1)mix(o,o,T2,j);else o.set(T2)}return o}
 // ---- cinemática directa y retoques en el marco del personaje
 function fk(s){q.set(s.subarray(0,N*4));p[0]=s[N*4];p[1]=s[N*4+1];p[2]=s[N*4+2];for(let j=1;j<N;j++){const a=par[j],h=j*4,g=j*3;mul(q,h,q,a*4,s,h);rot(p,g,q,a*4,loc[g],loc[g+1],loc[g+2]);p[g]+=p[a*3];p[g+1]+=p[a*3+1];p[g+2]+=p[a*3+2]}}
 function turn(j,r){const L=desc[j],x=p[j*3],y=p[j*3+1],z=p[j*3+2];for(let i=0;i<L.length;i++){const d=L[i],g=d*3;if(i){rot(p,g,r,0,p[g]-x,p[g+1]-y,p[g+2]-z);p[g]+=x;p[g+1]+=y;p[g+2]+=z}mul(q,d*4,r,0,q,d*4)}}
 // la misma pose en un espejo (izquierda por derecha): el doble de variedad sin sumar datos. Va después de fk
 const ESP=[0,1,2,3,4,5,10,11,12,13,6,7,8,9,18,19,20,21,14,15,16,17],qe=new Float32Array(N*4),pe=new Float32Array(N*3);
 function espejo(){qe.set(q);pe.set(p);for(let j=0;j<N;j++){const m=ESP[j],h=j*4;mul(K,0,qe,m*4,iq,m*4);K[1]=-K[1];K[2]=-K[2];mul(q,h,K,0,rq,h);p[j*3]=-pe[m*3];p[j*3+1]=pe[m*3+1];p[j*3+2]=pe[m*3+2]}}
 const move=(x,y,z)=>{for(let j=0;j<N*3;j+=3){p[j]+=x;p[j+1]+=y;p[j+2]+=z}};
 // giro parcial hacia una orientación pedida
 function to(j,Q,w){const h=j*4;Kc[0]=-q[h];Kc[1]=-q[h+1];Kc[2]=-q[h+2];Kc[3]=q[h+3];mul(R,0,Q,0,Kc,0);if(R[3]<0){R[0]=-R[0];R[1]=-R[1];R[2]=-R[2];R[3]=-R[3]}
  if(w<1){const a=2*Math.acos(Math.min(1,R[3]))*w,s=Math.hypot(R[0],R[1],R[2]);if(s<1e-6)return;const k=Math.sin(a/2)/s;R[0]*=k;R[1]*=k;R[2]*=k;R[3]=Math.cos(a/2)}turn(j,R)}
 const lean=(x,y=0,z=0,w=1)=>{for(const j of[1,2,3]){if(x)turn(j,ax(1,0,0,x*w/3));if(y)turn(j,ax(0,1,0,y*w/3));if(z)turn(j,ax(0,0,1,z*w/3))}};
 const U=new Float32Array(3),H=new Float32Array(3);
 // dos huesos hasta un punto: codo o rodilla hacia el lado pedido, siempre doblando por su eje natural
 function ik(a,b,c,x,y,z,px,py,pz,w){if(w<=0)return;const A=a*3,E=b*3,F=c*3,L1=Math.hypot(p[E]-p[A],p[E+1]-p[A+1],p[E+2]-p[A+2]),L2=Math.hypot(p[F]-p[E],p[F+1]-p[E+1],p[F+2]-p[E+2]);
  if(w<1){x=p[F]+(x-p[F])*w;y=p[F+1]+(y-p[F+1])*w;z=p[F+2]+(z-p[F+2])*w}
  let dx=x-p[A],dy=y-p[A+1],dz=z-p[A+2];const d0=Math.hypot(dx,dy,dz)||1e-6,d=cl(d0,Math.abs(L1-L2)+.02,(L1+L2)*.997);dx/=d0;dy/=d0;dz/=d0;
  let ex=p[E]-p[A],ey=p[E+1]-p[A+1],ez=p[E+2]-p[A+2],k=ex*dx+ey*dy+ez*dz;ex-=dx*k;ey-=dy*k;ez-=dz*k;k=Math.hypot(ex,ey,ez);if(k<.02)ex=ey=ez=0;else{ex/=k;ey/=k;ez/=k}
  ex+=(px-ex)*w;ey+=(py-ey)*w;ez+=(pz-ez)*w;k=ex*dx+ey*dy+ez*dz;ex-=dx*k;ey-=dy*k;ez-=dz*k;k=Math.hypot(ex,ey,ez)||1;ex/=k;ey/=k;ez/=k;
  const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca),ux=dx*ca+ex*sa,uy=dy*ca+ey*sa,uz=dz*ca+ez*sa,gx=p[A]+dx*d,gy=p[A+1]+dy*d,gz=p[A+2]+dz*d,wx=gx-p[A]-ux*L1,wy=gy-p[A+1]-uy*L1,wz=gz-p[A+2]-uz*L1,
   n=nor(uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx,H),w2=ss(0,.35,w);
  U[0]=ux;U[1]=uy;U[2]=uz;base(K,hin[a][0],hin[a][1],U,n);to(a,K,w2);nor(gx-p[E],gy-p[E+1],gz-p[E+2],U);k=U[0]*n[0]+U[1]*n[1]+U[2]*n[2];nor(n[0]-U[0]*k,n[1]-U[1]*k,n[2]-U[2]*k,n);base(K,hin[b][0],hin[b][1],U,n);to(b,K,w2)}
 const Qh=new Float32Array(4),fd=new Float32Array(3),pd=new Float32Array(3);
 // mano a un punto de agarre: g = centro de la palma, f = hacia dónde van los dedos, n = hacia dónde mira la palma, e = hacia dónde va el codo
 function grab(s,g,f,n,e,w=1){if(w<=0)return;const h=hand[s],i=s==='l'?6:10,S=(i+1)*3;nor(f[0],f[1],f[2],fd);let k=n[0]*fd[0]+n[1]*fd[1]+n[2]*fd[2];nor(n[0]-fd[0]*k,n[1]-fd[1]*k,n[2]-fd[2]*k,pd);base(Qh,h.f,h.p,fd,pd);rot(v3,0,Qh,0,h.c[0],h.c[1],h.c[2]);
  const x=g[0]-v3[0],y=g[1]-v3[1],z=g[2]-v3[2];
  // el hombro acompaña: de cada tres grados que sube el brazo, uno lo pone la clavícula
  {mul(K,0,q,12,iq,12);K[0]=-K[0];K[1]=-K[1];K[2]=-K[2];const dx=x-p[S],dy=y-p[S+1],dz=z-p[S+2],l=Math.hypot(dx,dy,dz)||1;rot(u3,0,K,0,dx/l,dy/l,dz/l);const el=Math.asin(cl(u3[1],-1,1)),sg=s==='l'?1:-1,up=cl((el+20*D2)*.3,0,30*D2)*w,fw=cl(u3[2],0,1)*Math.cos(el)*13*D2*w;
   K[0]=-K[0];K[1]=-K[1];K[2]=-K[2];rot(v3,0,K,0,0,0,1);turn(i,ax(v3[0],v3[1],v3[2],sg*up));rot(v3,0,K,0,0,1,0);turn(i,ax(v3[0],v3[1],v3[2],-sg*fw))}
  ik(i+1,i+2,i+3,x,y,z,e[0],e[1],e[2],w);
  // la mitad del giro de la mano lo hace el antebrazo, como en un brazo de verdad
  {const b=(i+2)*4,c=(i+3)*3,o=(i+2)*3;nor(p[c]-p[o],p[c+1]-p[o+1],p[c+2]-p[o+2],U);mul(K,0,q,b,h.rel,0);Kc[0]=-K[0];Kc[1]=-K[1];Kc[2]=-K[2];Kc[3]=K[3];mul(R,0,Qh,0,Kc,0);let a=2*Math.atan2(R[0]*U[0]+R[1]*U[1]+R[2]*U[2],R[3]);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;turn(i+2,ax(U[0],U[1],U[2],cl(a,-2,2)*.5*w))}
  to(i+3,Qh,w)}
 // si las manos no llegan a sus puntos se agacha lo justo: hacia adelante si quedan lejos, flexionando si quedan abajo (wl y wr: cuánto agarra cada una)
 function alcanza(gl,wl,gr,wr){let A=0,B=0;for(let n=0;n<4;n++){let m=.008,a=0,h=0;for(const[i,g,w]of[[21,gl,wl],[33,gr,wr]]){if(w<.01)continue;const x=g[0]-p[i],y=p[i+1]-g[1],z=g[2]-p[i+2],l=Math.hypot(x,y,z),d=(l-.585)*w;if(d>m){m=d;a=d*Math.hypot(x,z)/l*1.7;h=d*Math.max(0,y)/l*.95}}
  a=Math.min(a,.42-A);h=Math.min(h,.36-B);if(a+h<.004)return;A+=a;B+=h;dobla(a,h)}}
 const palm=(s,o)=>{const h=hand[s],i=s==='l'?9:13;rot(o,0,q,i*4,h.c[0],h.c[1],h.c[2]);o[0]+=p[i*3];o[1]+=p[i*3+1];o[2]+=p[i*3+2];return o};
 /* hacia dónde apunta la rodilla de la pierna i (14 izquierda, 18 derecha): la dirección que ya trae si está flexionada y, si no, hacia adelante.
    Nunca para atrás: con el pie en punta y la persona agachada, la dirección del pie daba vuelta la rodilla durante unos cuadros */
 const Po=new Float32Array(6);function polo(i,o){const h=i*3,k=h+3,f=h+6,b=h+9;let fx=-(p[44]-p[56]),fz=p[42]-p[54],n=Math.hypot(fx,fz)||1;fx/=n;fz/=n;let ux=p[b]-p[f],uz=p[b+2]-p[f+2];n=Math.hypot(ux,uz);if(n>.03){ux/=n;uz/=n;if(ux*fx+uz*fz>-.2){fx=fx*.6+ux*.4;fz=fz*.6+uz*.4}}
  let dx=p[f]-p[h],dy=p[f+1]-p[h+1],dz=p[f+2]-p[h+2];n=Math.hypot(dx,dy,dz)||1;dx/=n;dy/=n;dz/=n;const vx=p[k]-p[h],vy=p[k+1]-p[h+1],vz=p[k+2]-p[h+2],s=vx*dx+vy*dy+vz*dz,ex=vx-dx*s,ey=vy-dy*s,ez=vz-dz*s,l=Math.hypot(ex,ey,ez),w=ex*fx+ey*.2+ez*fz>0?ss(.02,.1,l):0,g=l||1;
  Po[o]=fx*(1-w)+ex/g*w;Po[o+1]=.2*(1-w)+ey/g*w;Po[o+2]=fz*(1-w)+ez/g*w}
 // baja la cadera sin mover los pies y, si se pide, inclina la pelvis (a): las rodillas se flexionan solas, en la dirección de cada pie
 const ft=new Float32Array(20);function drop(h,x=0,z=0,a=0){polo(14,0);polo(18,3);for(const[i,o]of[[16,0],[20,10]]){for(let k=0;k<3;k++){ft[o+k]=p[i*3+k];ft[o+7+k]=p[i*3+3+k]-p[i*3+k]}for(let k=0;k<4;k++)ft[o+3+k]=q[i*4+k]}if(a)turn(0,ax(1,0,0,a));move(x,-h,z);
  for(const[i,o]of[[14,0],[18,10]]){const g=o?3:0;ik(i,i+1,i+2,ft[o],ft[o+1],ft[o+2],Po[g],Po[g+1],Po[g+2],1);for(let k=0;k<4;k++)Qh[k]=ft[o+3+k];to(i+2,Qh,1)}}
 // se agacha como una persona: gira desde la cadera, que se va para atrás, y la espalda queda casi derecha
 const dobla=(a,h=0,z=0)=>{if(h>.004||a>.01||a<-.01||z)drop(h,0,z-.19*Math.sin(a),a*.62);if(a)lean(a*.38)};
 // pie a un punto (el tobillo) sin cambiar cómo apoya; la rodilla va hacia el lado pedido
 const Qp=new Float32Array(4);function pie(s,x,y,z,px,py,pz,w=1){const i=s==='l'?14:18;for(let k=0;k<4;k++)Qp[k]=q[(i+2)*4+k];ik(i,i+1,i+2,x,y,z,px,py,pz,w);to(i+2,Qp,1)}
 // un punto de la suela: h = metros hacia adelante desde la articulación (tobillo o base de los dedos). La suela queda 4 mm por debajo del cero del modelo
 const suela=(j,h,o)=>{mul(K,0,q,j*4,iq,j*4);rot(o,0,K,0,0,-rp[j][1]-.004,h);o[0]+=p[j*3];o[1]+=p[j*3+1];o[2]+=p[j*3+2];return o};
 // apoya en el piso lo que esté más bajo: talón, planta o rodilla
 const SOL=[[16,-.055],[17,0],[20,-.055],[21,0]];function low(){let m=9;for(const[j,h]of SOL)m=Math.min(m,suela(j,h,v3)[1]);for(const j of[15,19])m=Math.min(m,p[j*3+1]-.062);return m}
 // altura de la suela de un pie (16 o 20) y pie llevado a un punto con la rodilla donde corresponde
 const alto=j=>Math.min(suela(j,-.055,v3)[1],suela(j+1,0,v3)[1]),planta=(s,x,y,z)=>{polo(s==='l'?14:18,0);pie(s,x,y,z,Po[0],Po[1],Po[2],1)};
 // al despegar el talón los dedos se quedan planos en el piso: sin esto la punta del zapato se hundía hasta 4 cm en cada paso
 function puntas(){for(const j of[17,21]){const y=suela(j,.079,v3)[1];if(y>-.002)continue;mul(K,0,q,j*4,iq,j*4);rot(u3,0,K,0,1,0,0);turn(j,ax(u3[0],u3[1],u3[2],-Math.asin(Math.min(.82,-y/.079))))}}
 const ground=(w=1)=>{move(0,-low()*w,0);if(w===1)puntas()};
 // qué parte del cuerpo está cerca del piso, para la sombra de contacto (apoyo.js). Cuatro manchas por fila: los dos pies, la pierna apoyada del que
 // está de rodillas y el cuerpo. Cada una: x, z, giro, medio ancho, medio largo, radio, borde difuso y fuerza
 const s1=new Float32Array(3),s2=new Float32Array(3);function huella(A,fila){let o=fila*32;const P=(x,z,g,a,b,r,s,k)=>{A[o]=x;A[o+1]=z;A[o+2]=g;A[o+3]=a;A[o+4]=b;A[o+5]=r;A[o+6]=s;A[o+7]=k;o+=8},f=h=>{h=cl(1-h/.13,0,1);return h*h};let lo=9;
  for(const[a,b]of[[16,17],[20,21]]){suela(a,-.04,s1);suela(b,.065,s2);const u=f(s1[1]),v=f(s2[1]),dx=s2[0]-s1[0],dz=s2[2]-s1[2],l=Math.hypot(dx,dz),c=(v-u)/(u+v+1e-6),h=Math.max(0,Math.min(s1[1],s2[1]));lo=Math.min(lo,h);
   // si solo toca la punta (o el talón), la mancha se corre para ese lado y se acorta
   P((s1[0]+s2[0])/2+dx*c*.32,(s1[2]+s2[2])/2+dz*c*.32,l>.02?Math.atan2(dx,dz):0,.014,Math.max(.01,(l/2-.015)*(1-.55*Math.abs(c))),.038,.075+.6*h,Math.max(u,v)*.95)}
  {const j=p[46]<p[58]?15:19,k=j*3,h=p[k+1]-.062,dx=p[k+3]-p[k],dz=p[k+5]-p[k+2];P(p[k]+dx*.42,p[k+2]+dz*.42,Math.atan2(dx,dz),.012,Math.hypot(dx,dz)*.42,.045,.12+.5*Math.max(0,h),h<.13?f(Math.max(0,h))*.85:0)}
  {const x=p[9]-p[0],z=p[11]-p[2],l=Math.hypot(x,z),u=cl((.95-p[1])/.48,0,1);P(p[0]+x*.45,p[2]+z*.45,l>.05?Math.atan2(x,z):0,.08+.05*u,.05+l*.42,.08+.06*u,.34,(.34+.22*u)*cl(1-lo*2.4,0,1))}}
 // mirada: el cuello pone el 40 % y la cabeza el resto, con tope
 function look(x,y,z,w=1){mul(K,0,q,20,iq,20);rot(v3,0,K,0,0,0,1);nor(x-p[15],y-p[16]-.08,z-p[17],U);const d=cl(v3[0]*U[0]+v3[1]*U[1]+v3[2]*U[2],-1,1),a=Math.min(Math.acos(d),58*D2)*w;if(a<.01)return;nor(v3[1]*U[2]-v3[2]*U[1],v3[2]*U[0]-v3[0]*U[2],v3[0]*U[1]-v3[1]*U[0],H);const x0=H[0],y0=H[1],z0=H[2];turn(4,ax(x0,y0,z0,a*.4));turn(5,ax(x0,y0,z0,a*.6))}
 // pose actual, a una fila de la textura: cuaterniones duales (2 texeles por hueso), los dos huesos de balanceo y cuánto pesa cada forma del hombro
 const FL=200,UR=[[0,0,0],[0,0,0]];
 function dual(o,i,j){rot(v3,0,K,0,rp[j][0],rp[j][1],rp[j][2]);const x=p[j*3]-v3[0],y=p[j*3+1]-v3[1],z=p[j*3+2]-v3[2],X=K[0],Y=K[1],Z=K[2],W=K[3];o[i]=X;o[i+1]=Y;o[i+2]=Z;o[i+3]=W;o[i+4]=.5*(x*W+y*Z-z*Y);o[i+5]=.5*(y*W+z*X-x*Z);o[i+6]=.5*(z*W+x*Y-y*X);o[i+7]=-.5*(x*X+y*Y+z*Z)}
 function put(o,fila){let i=fila*FL;for(let j=0;j<N;j++,i+=8){mul(K,0,q,j*4,iq,j*4);dual(o,i,j)}
  mul(Kc,0,q,12,iq,12);for(let s=0;s<2;s++,i+=8){const a=s?11:7,A=a*3,u=UR[s];let x=p[A+3]-p[A],y=p[A+4]-p[A+1],z=p[A+5]-p[A+2],l=1/(Math.hypot(x,y,z)||1);
   // dirección del brazo vista desde el pecho y el giro más corto hasta ahí
   K[0]=-Kc[0];K[1]=-Kc[1];K[2]=-Kc[2];K[3]=Kc[3];rot(v3,0,K,0,x*l,y*l,z*l);x=v3[0];y=v3[1];z=v3[2];let X=u[1]*z-u[2]*y,Y=u[2]*x-u[0]*z,Z=u[0]*y-u[1]*x,W=1+u[0]*x+u[1]*y+u[2]*z;if(W<1e-3){X=Y=W=0;Z=1}l=1/Math.hypot(X,Y,Z,W);R[0]=X*l;R[1]=Y*l;R[2]=Z*l;R[3]=W*l;mul(K,0,Kc,0,R,0);dual(o,i,a);
   const t=Math.acos(cl(-y,-1,1))/D2,f0=Math.atan2(z,s?-x:x)/D2,f=f0>-120?f0:180,g=ss(25,72,f),t0=41-21*g,e=cl((t-t0)/(90-t0),0,1)*ss(-110,-40,f),b=cl((t-90)/63,0,1),h=fila*FL+192+s*4;o[h]=e*(1-b)*(1-g);o[h+1]=b;o[h+2]=e*(1-b)*g}}
 // parpadeo cada 2,5 a 5,5 s y la vista que cambia de punto al parpadear, distinto en cada persona (s: 0 a 1)
 function ojos(d,f,t,s){s=s%1;const T=2.4+3.1*(s*7.3%1),v=t/T+s*9,k=Math.floor(v),u=(v-k)*T,b=u<.09?u/.09:u<.13?1:u<.27?1-(u-.13)/.14:0,h=f*FL;d[h+195]=d[h+199]=((k+(u>.11?1:0))*5+Math.floor(s*97))%16+.9*b}
 // vuelve a giros locales (para pasarlos a un esqueleto de three o guardar la pose)
 function local(o){o.set(q.subarray(0,4));for(let j=1;j<N;j++){const a=par[j]*4;Kc[0]=-q[a];Kc[1]=-q[a+1];Kc[2]=-q[a+2];Kc[3]=q[a+3];mul(o,j*4,Kc,0,q,j*4)}o[N*4]=p[0];o[N*4+1]=p[1];o[N*4+2]=p[2];return o}
 // ---- datos: columnas con diferencias, comprimidas (deflate)
 const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const inflar=async s=>new Uint8Array(await new Response(new Blob([b64(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
 function lector(b){let o=0;return{i16(n,c){const m=n*c,O=new Int32Array(m);for(let k=0,h=o;k<c;k++){let a=0;for(let i=0;i<n;i++,h++){const z=b[h]|b[h+m]<<8;a=(a+((z>>1)^-(z&1)))<<16>>16;O[i*c+k]=a}}o+=m*2;return O},
  u8(n,c){const O=new Uint8Array(n*c);for(let k=0;k<c;k++)for(let i=0;i<n;i++)O[i*c+k]=b[o++];return O}}}
 // una malla: posiciones, normales, huesos, pesos, pieza y sombra propia, textura, triángulos
 function formas(r,v,c){const x=r.i16(c,1),d=r.i16(c,18),F=[0,1,2,3,4].map(()=>new Int16Array(v*4));for(let k=0;k<c;k++)for(let s=0;s<18;s++)F[s>>2][x[k]*4+(s&3)]=Math.round(d[k*18+s]*(s%6<3?16.3835:163.835));return F}
 function malla(r,v,t,c,e){const P=Float32Array.from(r.i16(v,3),x=>x/16000),n=new Int8Array(r.u8(v,3).buffer),J=r.u8(v,4),W=r.u8(v,4),a=r.u8(v,1),b=r.u8(v,1),X=new Uint8Array(v*2);for(let i=0;i<v;i++){X[i*2]=a[i];X[i*2+1]=b[i]}
  const uv=Float32Array.from(r.i16(v,2),x=>x/16383);const ix=Uint16Array.from(r.i16(t*3,1),x=>x&65535);const F=c?formas(r,v,c):[0,1,2,3,4].map(()=>new Int16Array(v*4));if(e){const x=r.i16(e,1),d=r.i16(e,2);for(let i=0;i<e;i++){F[4][x[i]*4+2]=Math.round(d[i*2]*16.3835);F[4][x[i]*4+3]=Math.round(d[i*2+1]*16.3835)}}return{pos:P,nor:n,J,W,X,uv,ix,F}}
 async function init(j){par=j.par;rp=j.rp;rq=new Float32Array(j.rq.flat());iq=new Float32Array(rq);for(let i=0;i<N;i++){iq[i*4]*=-1;iq[i*4+1]*=-1;iq[i*4+2]*=-1}
  loc=new Float32Array(N*3);for(let i=1;i<N;i++){const a=par[i];rot(loc,i*3,iq,a*4,rp[i][0]-rp[a][0],rp[i][1]-rp[a][1],rp[i][2]-rp[a][2])}
  desc=NM.map((_,i)=>{const L=[i];for(let k=i+1;k<N;k++)if(L.includes(par[k]))L.push(k);return L});
  const r=lector(await inflar(j.z));for(const k in j.clips){const c=j.clips[k];C[k]={n:c.n,fps:c.fps,l:c.l,v:c.v,ph:c.ph,q:Float32Array.from(r.i16(c.n,N*4),x=>x/j.qz),p:Float32Array.from(r.i16(c.n,3),x=>x/j.qz)}}
  MJ=media('jog');MW=media('walk');
  // ejes de codos y rodillas: los del cuerpo en reposo (el codo está doblado; la rodilla gira sobre el eje lateral)
  for(const[a,b,c]of[[7,8,9],[11,12,13],[14,15,16],[18,19,20]]){const d=(m,n)=>nor(rp[n][0]-rp[m][0],rp[n][1]-rp[m][1],rp[n][2]-rp[m][2],[0,0,0]),u=d(a,b),w=d(b,c),h=a<14?nor(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0],[0,0,0]):[1,0,0];
   for(const[k,e]of[[a,u],[b,w]]){const g=h[0]*e[0]+h[1]*e[1]+h[2]*e[2],H2=nor(h[0]-e[0]*g,h[1]-e[1]*g,h[2]-e[2]*g,[0,0,0]);hin[k]=[e,H2].map(v=>{rot(v3,0,iq,k*4,...v);return[...v3]})}}
  for(const s of['l','r']){const i=s==='l'?9:13,h=j.hand[s],L=v=>{rot(v3,0,iq,i*4,...v);return[...v3]},f=L(h.f),n=L(h.p),k=f[0]*n[0]+f[1]*n[1]+f[2]*n[2],l=new Float32Array(4);mul(l,0,iq,(i-1)*4,rq,i*4);hand[s]={f:[...nor(...f,v3)],p:[...nor(n[0]-f[0]*k,n[1]-f[1]*k,n[2]-f[2]*k,v3)],c:L(h.c),a:h.a&&L(h.a),rel:l}}
  for(const s of[0,1]){const a=s?11:7;nor(rp[a+1][0]-rp[a][0],rp[a+1][1]-rp[a][1],rp[a+1][2]-rp[a][2],UR[s])}
  // la captura de rodillas es de otra contextura: con estas piernas el pie de adelante quedaba a 8 cm del piso y el de atrás, estirado en el aire. Se corrige
  // una sola vez al cargar: planta entera adelante, con la rodilla abierta, y atrás la punta apoyada con los dedos doblados y el talón arriba
  if(C.kneel){const c=C.kneel,T=pose(),Q=new Float32Array(4);
   for(let i=0;i<c.n;i++){T.set(c.q.subarray(i*N*4,i*N*4+N*4));T.set(c.p.subarray(i*3,i*3+3),N*4);fk(T);move(0,-low(),0);pie('r',p[60],.175,p[62]+.01,-.12,-1,.2);mul(Q,0,ax(1,0,0,87*D2),0,rq,80);to(20,Q,1);mul(Q,0,ax(1,0,0,22*D2),0,rq,84);to(21,Q,1);
    if(p[58]<.09)move(0,.062-p[58],0);pie('l',.262,rp[16][1]+.004,.262,.55,.2,.8);turn(16,ax(0,1,0,.26));local(T);c.q.set(T.subarray(0,N*4),i*N*4);c.p.set(T.subarray(N*4),i*3)}}
  geo=j.lods.map(([v,t,,c])=>malla(r,v,t,c));civ=(j.civ||[]).map(([v,t,,c,e])=>malla(r,v,t,c,e));ok=true}
 // piloto sin casco (lleva el suyo) y sus manos (puño, abierta, índice): mallas finas para los planos de cerca, en un archivo aparte
 function loadP(){return lp||(lp=fetch('models/piloto.json').then(r=>{if(!r.ok)throw r.status;return r.json()}).then(async j=>{const r=lector(await inflar(j.z));pil=malla(r,j.m[0],j.m[1],j.m[3]);for(const n in j.h||{})manos[n]=malla(r,j.h[n][0],j.h[n][1])}).catch(e=>{console.warn('piloto',e);lp=null}))}
 // ---- dibujo: cada persona es una instancia que lee su pose de una fila de la textura de huesos
 const DQV=`attribute vec4 aJ,aW,iA,iB,aF0,aF1,aF2,aF3,aF4;attribute vec2 aX;uniform highp sampler2D uBn;uniform float uBh;vec4 cqr,cqd,cuw;
void cueS(){float y=(iB.x+.5)*uBh;vec4 a,b,q0;float u=(aJ.x*2.+.5)/50.,g;a=texture2D(uBn,vec2(u,y));b=texture2D(uBn,vec2(u+1./50.,y));q0=a;cqr=a*aW.x;cqd=b*aW.x;
 u=(aJ.y*2.+.5)/50.;a=texture2D(uBn,vec2(u,y));b=texture2D(uBn,vec2(u+1./50.,y));g=dot(q0,a)<0.?-aW.y:aW.y;cqr+=a*g;cqd+=b*g;
 #if CUEB>2
 u=(aJ.z*2.+.5)/50.;a=texture2D(uBn,vec2(u,y));b=texture2D(uBn,vec2(u+1./50.,y));g=dot(q0,a)<0.?-aW.z:aW.z;cqr+=a*g;cqd+=b*g;
 #endif
 #if CUEB>3
 u=(aJ.w*2.+.5)/50.;a=texture2D(uBn,vec2(u,y));b=texture2D(uBn,vec2(u+1./50.,y));g=dot(q0,a)<0.?-aW.w:aW.w;cqr+=a*g;cqd+=b*g;
 #endif
 g=1./length(cqr);cqr*=g;cqd*=g;cuw=texture2D(uBn,vec2(position.x>0.?.97:.99,y));}
// formas del hombro (posición y normal, en reposo): al costado, en alto y adelante
// la cuarta columna trae el parpadeo (parte decimal, de 0 a .9) y hacia dónde mira (parte entera)
vec3 cueF(){return position+(cuw.x*aF0.xyz+cuw.y*vec3(aF1.zw,aF2.x)+cuw.z*aF3.xyz+vec3(0.,aF4.zw)*fract(cuw.w)/.9)*.25;}
vec3 cueO(){return normal+(cuw.x*vec3(aF0.w,aF1.xy)+cuw.y*aF2.yzw+cuw.z*vec3(aF3.w,aF4.xy))*2.;}
vec3 cueR(vec3 v){return v+2.*cross(cqr.xyz,cross(cqr.xyz,v)+cqr.w*v);}
vec3 cueY(vec3 v){float c=cos(iA.w),s=sin(iA.w);return vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x);}
#ifdef CUEV
bool cueH(){int k=int(aX.x+.5);float g=floor(iB.w+.001);return k==11&&mod(g,2.)<.5||k==12&&g<1.5;}
// debajo de la gorra el pelo va aplastado; en las sienes y la nuca sigue a la vista
vec3 cueP(){vec3 c=vec3(0.,1.672,.052);return int(aX.x+.5)==10&&mod(floor(iB.w+.001),2.)>.5?c+(position-c)*mix(1.,.925,smoothstep(1.683,1.712,position.y)):cueF();}
#else
#define cueP() cueF()
#endif
vec3 cueT(){return cueY(cueR(cueP())+2.*(cqr.w*cqd.xyz-cqd.w*cqr.xyz+cross(cqr.xyz,cqd.xyz)))*iB.y+iA.xyz;}
vec3 cueN(){return cueY(cueR(cueO()));}
`,NV='cueS();\n#define normal cueN()\n#include <beginnormal_vertex>\n#undef normal',PV='#define position cueT()\n#include <begin_vertex>\n#undef position\n#ifdef CUEV\nif(cueH())transformed=vec3(0.,-60.,0.);\n#endif\n';
 // tex/cara.jpg: cuatro caras (pieles, cejas y pestañas de MakeHuman, CC0) en casillas de 512. R = luz de la piel (o de cada hebra, donde el pelo es tupido), G = tono, B = pelo (más de medio: cejas, pestañas y cabeza; menos: dónde crece la barba)
 const PALC=[0xffffff,0x1c1d21,0x17181b,0x1b1c20,0xffffff,0x07080a,0x131417,0xb9bcc2,0xffffff,0x1d1f25,0xffffff,0xffffff,0x15161a,0x0e0f12,0xe9e6e0],PALR=[.86,.82,.6,.95,.16,.1,.6,.75,.62,.9,.8,.85,.5,.7,.3];
 // buzo, guante, bota, balaclava, casco, visor, partes negras, suela y cordones; sin casco: piel, pantalón, pelo, gorra, auriculares, cinturón y vivos, ojos
 // material de la figura completa. o: {tex,b (huesos por vértice),lam (sombreado simple para lejos),glove (color), team (guantes en el color claro del equipo) o civ (gente sin casco: piel y pelo de cada uno, gorra y auriculares opcionales)}
 const CARAF=`if(vC0.a<-.5){vec3 h=texture2D(uCara,vUv).rgb;float l=h.r*h.r*2.,t=(h.g-.35)/1.1;vec3 q=l*exp(t*vec3(.954,-.298,.031)),c;
if(vC0.a>-1.5){// piel con su tono; cejas, pestañas y barba del color del pelo
c=vC1*(1.+(q-1.)*mix(1.,vP1.y,step(1.,q.r)));float b=h.b<.5?h.b*2.*vP1.x:h.b*2.-1.;c=mix(c,vP0*mix(1.,l,smoothstep(.93,.98,b)),clamp(b,0.,1.));rug=1.-.12*step(.05,t);}
else{// ojo: esclerótica, iris con fibras y borde oscuro, pupila; las pestañas y la sombra del párpado vienen de la textura
vec2 p=vP1.xy;float d=length(p),w=clamp(fwidth(d),.04,1.2),a=atan(p.y,p.x),f=.78+.22*sin(a*19.+3.*sin(a*5.)+d*4.)*(1.-w);
vec3 ir=vP0*f*(1.25-.55*d)*(1.-.72*smoothstep(.74,1.,d))*(1.+.55*smoothstep(.2,-.8,p.y));ir=mix(vec3(.0025),ir,smoothstep(.34-w*.5,.38+w*.5,d));
c=mix(ir,vec3(.52,.475,.435)*(1.-.18*smoothstep(1.4,2.6,d)),smoothstep(1.-w*.6,1.+w*.6,d))*q;c=mix(c,vP0*.02,max(0.,h.b*2.-1.)*.8);rug=.42;
// brillo de la córnea, del mismo lado en los dos ojos
totalEmissiveRadiance+=vec3(.42,.43,.45)*(1.-smoothstep(.10,.24+w*.5,length(p-vec2(.30,.36))))*l/(1.+w*2.);}
diffuseColor.rgb=c*vRA.y;}else `;
 function mat(o){const m=o.lam?new THREE.MeshLambertMaterial({map:suitTex()}):new THREE.MeshStandardMaterial({map:suitTex(),roughness:.86}),pal=PALC.map((c,i)=>C3(i===1&&o.glove!=null?o.glove:c));m.extensions={derivatives:true};m.defines=Object.assign(m.defines||{},{CUEB:o.b,CUEP:''},o.team?{CUET:''}:{},o.civ?{CUEV:''}:{});
  m.onBeforeCompile=sh=>{sh.uniforms.uBn={value:o.tex};sh.uniforms.uBh={value:1/o.tex.image.height};sh.uniforms.uPal={value:pal};sh.uniforms.uPr={value:PALR};if(o.civ)sh.uniforms.uCara={value:caraTex()};
   sh.vertexShader=DQV+'attribute vec3 iC,iD;uniform vec3 uPal[15];uniform float uPr[15];varying vec4 vC0;varying vec3 vC1,vP0,vP1;varying vec2 vRA;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>',NV).replace('#include <begin_vertex>',`{int k=int(aX.x+.5);vRA=vec2(uPr[k],aX.y);vC0=vec4(iC,k==0?1.:k==9?.5:0.);vC1=k==0?iD:k==4?mix(vec3(.82),iC,iB.z):uPal[k];vec3 lw=vec3(.2126,.7152,.0722),W=vec3(.8),K=vec3(.006);
#ifdef CUET
if(k==1)vC1=dot(iD,lw)>.16?iD:dot(iC,lw)>.16?iC:vec3(.72);
if(k==0&&dot(iC,lw)<.1)vC1=mix(vec3(.030,.031,.034),iD,smoothstep(1.395,1.41,position.y));/* tela oscura: el color del equipo va solo en los hombros */
#endif
#ifdef CUEV
float sd=fract(iB.w),s1=fract(sd*5.17),s2=fract(sd*11.3);
if(k==8||k==10)vC1=s1<.72?mix(vec3(.72,.42,.27),vec3(.52,.25,.13),s1/.72):mix(vec3(.45,.21,.11),vec3(.19,.085,.047),(s1-.72)/.28);
vec3 pe=s2<.42?vec3(.022,.011,.006):s2<.7?vec3(.006,.005,.005):s2<.86?vec3(.09,.042,.016):s2<.95?vec3(.36,.22,.085):vec3(.26,.26,.25);
if(k==11)vC1=iC;
#endif
vP0=dot(iC,lw)>.42?K:W;vP1=dot(iD,lw)>.3?K:W;
#ifdef CUEV
// piel y ojos: casilla de la cara según la persona; vP0 y vP1 llevan pelo y barba, o el iris y el punto del globo
if(k==8||k==10||k==14){float s3=fract(sd*7.9),s4=fract(sd*3.3),c=s1>.72?3.:floor(s3*2.999);vUv=uv*.5+vec2(mod(c,2.),floor(c*.5))*.5;
if(k!=14){vC0.a=-1.;vP0=mix(pe,vec3(.012,.008,.006),k==8?.35:.1);vP1=vec3(s4<.4?.05:s4<.78?.18+.5*(s4-.4):.62+.9*(s4-.78),s1>.72?.55:1.,0.);}
else{vC0.a=-2.;float g=floor(cuw.w);vec2 m=(fract(vec2(g*.618,g*.377+.21))-.5)*vec2(.0032,.0016);vec3 e=vec3(sign(position.x)*.0297,1.6603,.132);vP1=vec3((position.xy-e.xy-m)/.0057,0.);
vP0=s1>.72?vec3(.085,.034,.014):s1>.55||s3<.38?vec3(.125,.052,.019):s3<.58?vec3(.22,.105,.036):s3<.73?vec3(.24,.175,.062):s3<.86?vec3(.16,.23,.15):s3<.94?vec3(.16,.27,.41):vec3(.27,.32,.35);}}
#endif
}\n`+PV);
   sh.fragmentShader=(o.civ?'uniform sampler2D uCara;':'')+'varying vec4 vC0;varying vec3 vC1,vP0,vP1;varying vec2 vRA;float rug=1.;\n'+sh.fragmentShader.replace('#include <map_fragment>',(o.civ?CARAF:'')+'{vec3 bz=texture2D(map,vUv).rgb;diffuseColor.rgb=(vC0.a>.75?mix(mix(vC0.rgb,vC1,bz.r),mix(vP0,vP1,bz.r),bz.g)*bz.b:vC0.a>.25?vC1*bz.b:vC1)*vRA.y;}').replace('#include <roughnessmap_fragment>','float roughnessFactor=vRA.x*rug;')};return m}
 // cualquier otro material (piel, ojos, gorra) con la misma deformación
 function mat2(m,o){m.defines=Object.assign(m.defines||{},{CUEB:o.b,CUEX:''});m.onBeforeCompile=sh=>{sh.uniforms.uBn={value:o.tex};sh.uniforms.uBh={value:1/o.tex.image.height};
   sh.vertexShader=DQV+'attribute vec3 iC;varying vec3 vC1;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>',NV).replace('#include <begin_vertex>','vC1=iC*aX.y;\n'+PV);sh.fragmentShader='varying vec3 vC1;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vC1;')};return m}
 function matS(o){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.defines=Object.assign({CUEB:o.b,CUED:''},o.civ?{CUEV:''}:{});m.onBeforeCompile=sh=>{sh.uniforms.uBn={value:o.tex};sh.uniforms.uBh={value:1/o.tex.image.height};sh.vertexShader=DQV+sh.vertexShader.replace('#include <begin_vertex>','cueS();\n'+PV);
  // la del que está en la cabina se comporta como la del auto
  if(!o.cab){sh.uniforms.uSp=SUNP;sh.vertexShader='uniform float uSp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z-=uSp;')}};if(o.cab)m.customProgramCacheKey=()=>'cab';return m}
 const C3=c=>new THREE.Color(c).convertSRGBToLinear();
 function huesos(rows){const d=new Float32Array(FL*rows),t=new THREE.DataTexture(d,FL/4,rows,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;return t}
 // malla instanciada para hasta max personas
 function lote(g,m,max,sombra){const G=new THREE.InstancedBufferGeometry(),A=(a,n,z)=>new THREE.BufferAttribute(a,n,z),I=n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(max*n),n);a.setUsage(THREE.DynamicDrawUsage);return a};G.setAttribute('position',A(g.pos,3));G.setAttribute('normal',A(g.nor,3,true));G.setAttribute('uv',A(g.uv,2));G.setAttribute('aJ',A(g.J,4));G.setAttribute('aW',A(g.W,4,true));g.F.forEach((f,i)=>G.setAttribute('aF'+i,A(f,4,true)));{const x=new Float32Array(g.X.length);for(let i=0;i<x.length;i+=2){x[i]=g.X[i];x[i+1]=g.X[i+1]/255}G.setAttribute('aX',A(x,2))}
  G.setAttribute('iA',I(4));G.setAttribute('iB',I(4));G.setAttribute('iC',I(3));G.setAttribute('iD',I(3));G.setIndex(A(g.ix,1));G.instanceCount=0;const o=new THREE.Mesh(G,m);o.frustumCulled=false;o.castShadow=!!sombra;o.receiveShadow=true;if(sombra)o.customDepthMaterial=sombra;o.userData.max=max;return o}
 // agrega una persona al lote (quien: 0 a 1 = tono de piel y pelo; +1 con gorra, +2 con auriculares) y cierra el lote del cuadro
 function pon(o,x,y,z,yaw,fila,esc,casco,c,d,quien=0){const G=o.geometry,n=G.instanceCount;if(n>=o.userData.max)return;const a=G.attributes.iA.array,b=G.attributes.iB.array,i=n*4,j=n*3;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=yaw;b[i]=fila;b[i+1]=esc;b[i+2]=casco;b[i+3]=quien;const e=G.attributes.iC.array,f=G.attributes.iD.array;e[j]=c.r;e[j+1]=c.g;e[j+2]=c.b;f[j]=d.r;f[j+1]=d.g;f[j+2]=d.b;G.instanceCount=n+1}
 function cierra(o){const G=o.geometry,n=G.instanceCount;o.visible=n>0;if(n)for(const k of['iA','iB','iC','iD']){const A=G.attributes[k];A.updateRange.count=n*A.itemSize;A.needsUpdate=true}}
 function load(){if(ld)return ld;caraTex();return ld=Promise.all([fetch('models/cuerpo.json').then(r=>{if(!r.ok)throw r.status;return r.json()}),CARAP]).then(([j])=>init(j)).catch(e=>{console.warn('cuerpo',e);ld=null})}
 return{mat,mat2,matS,huesos,lote,pon,cierra,load,loadP,get civ(){return civ},get pil(){return pil},manos,inflar,lector,malla,hand,get rp(){return rp},get rq(){return rq},get iq(){return iq},get ok(){return ok},N,NM,B,q,p,pose,samp,cadena,mix,loco,cad,fk,espejo,turn,move,lean,dobla,alcanza,ik,grab,palm,drop,pie,alto,planta,low,ground,puntas,huella,look,put,ojos,local,ax,rot,mul,ss,cl,base,nor,get geo(){return geo},get C(){return C},init}})();
