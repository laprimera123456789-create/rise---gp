'use strict';
/* ================= lo que pasa después del golpe =================
   dmg.js resuelve el contacto: dónde se tocan, con cuánta fuerza y cuánto hace girar a cada auto. Acá está lo que sigue, con las reglas de un auto de verdad:
   · guiñada: la goma lo endereza mientras le queda agarre. Pasado cierto ángulo ya no alcanza y es un trompo: patina girando hasta que se frena
   · salto: la rueda que se trepa a otra levanta el auto de ese lado; cae por su peso y apoya con un golpe
   · vuelta: el que quedó cruzado espera que pasen los demás y dobla en el lugar hasta apuntar para adelante
   · marcas de goma, humo y tierra donde patinó, y ruedas torcidas cuando la suspensión se rompe
   lim: ángulo (rad) hasta el que la goma lo recupera · us: cuánto menos lo recupera doblando al límite · go, gk: desde qué golpe en la cola (rad/s) se afloja, y cuánto
   mu: cuánto frena patinando (m/s²) · ca: lo que suma el aire (por v²)
   om, va: giro (rad/s) y velocidad al dar la vuelta en el lugar · rg, pg: cuánto tira el peso para volver a apoyar las ruedas (rad/s²), de costado y de punta */
const CHQ={f:{lim:.2,us:.6,go:.4,gk:1,mu:13.5,ca:.0011,om:1.7,va:4.4,rg:16,pg:7.5},k:{lim:.34,us:.35,go:1.8,gk:.32,mu:10.5,ca:.0006,om:2.3,va:3,rg:19,pg:11}};
const chqT=k=>k.T.type==='kart'?CHQ.k:CHQ.f,chqW=a=>a-6.283185307*Math.round(a/6.283185307);
// cambia el rumbo sin mover la carrocería: lo que se le suma a uno se le resta al otro (también en el paso anterior, que es con el que se dibuja)
function chqRumbo(k,d){k.h+=d;k.yO=(k.yO||0)-d;if(k.h0!==undefined)k.h0+=d;k.yO0=(k.yO0||0)-d}
function chqCero(k){k.tro=k.tv=null;k.cola=k.qY=k.qV=k.qR=k.qRv=k.qP=k.qPv=k.yO0=k.qY0=k.qR0=k.qP0=0;k.mar=null}
// se dibuja entre dos pasos de física (interpOn): cómo estaba antes de este paso, el punto medio y volver a lo real
function chqGuarda(k){k.yO0=k.yO||0;k.qY0=k.qY||0;k.qR0=k.qR||0;k.qP0=k.qP||0}
function chqMedio(k,a){const m=(p,q)=>(p||0)+((q||0)-(p||0))*a;k.yOI=m(k.yO0,k.yO);k.qYI=m(k.qY0,k.qY);k.qRI=m(k.qR0,k.qR);k.qPI=m(k.qP0,k.qP)}
const chqSin=k=>{k.yOI=k.qYI=k.qRI=k.qPI=undefined};

/* ---------- guiñada: un paso de física ---------- */
function golpeStep(k,dt){const w=k.wz||0,o=k.yO||0;if(k.apT>0)k.apT-=dt;if(!w&&!o)return;const L=chqT(k).lim*(1-.2*cliAgK(k)),a=Math.abs(o),v=Math.abs(k.vf),s=clamp(v/22,0,1),
  /* e: agarre que le queda a la goma para enderezarlo. Recién golpeada tiene menos, y menos todavía si el golpe fue atrás (gol) o si ya lo estaba usando para
     doblar; pasado el ángulo límite, casi nada */gl=k.cola||0,us=clamp(v*Math.abs(k.wy||0)/latOf(k.st,v),0,1),e=Math.max(.6*clamp(1.6-v/8,0,1)/* despacio siempre se endereza */,(k.slT>0?.45:1)*(1-gl)*(1-chqT(k).us*us*us)*(1-.93*(k.apT>0?.45:1)*sstep(L*.7,L*1.7,a)));
 if(gl)k.cola=Math.max(0,gl-dt*1.7);k.wz=w+(-(10+36*s)*e*o-(7.6+30/Math.max(v,6))*(.3+.7*e)*w)*dt;let y=o+k.wz*dt;const q=y*Math.min(1,dt*(8-6.3*s))*e;k.h+=q;y-=q;
 if(Math.abs(y)<4e-4&&Math.abs(k.wz)<.004){k.h+=y;y=0;k.wz=0}k.yO=y;
 if(Math.abs(y)>(k.apT>0?BRW.ta:L*1.55)&&y*k.wz>0&&v>(k.T.type==='kart'?7:10)&&!k.pitPh)troVa(k)}

/* ---------- trompo ---------- */
function troVa(k){const V=Math.hypot(k.vx,k.vz);if(V<7)return;chqRumbo(k,chqW(Math.atan2(k.vx,k.vz)-k.h));k.ga=k.ga0=0;k.tro={t:0,v:V};k.tv=null;if(!SIM)chqAviso(k)}
function troStep(k,dt){const T=k.tro,C=chqT(k),V=Math.hypot(k.vx,k.vz);T.t+=dt;
 const n=Math.max(0,V-((k.gv?15:k.off&&!k.asf?6:C.mu*(1-.42*cliAgK(k)))+C.ca*V*V)*dt),r=V>0?n/V:0;k.vx*=r;k.vz*=r;
 // las cuatro gomas patinando frenan el giro, y más cuanto más despacio va: a 180 km/h casi no, a 40 en medio segundo
 k.wz=(k.wz||0)*(1-Math.min(.9,20/Math.max(n,Math.abs(k.wz||0)*k.T.len*.31,3)*dt));k.yO=(k.yO||0)+k.wz*dt;
 if(n>1){const d=chqW(Math.atan2(k.vx,k.vz)-k.h);if(Math.abs(d)>1e-6)chqRumbo(k,d)}// un muro u otro auto lo desvió: el rumbo es para donde patina
 const y=chqW(k.yO),w=k.wz;k.vf=n;k.x+=k.vx*dt;k.z+=k.vz*dt;k.wy=0;k.thr=0;k.brkIn=1;k.lock=true;k.slip=n*Math.abs(Math.sin(y));k.slT=.12;k.steer+=(clamp(y*3,-1,1)-k.steer)*Math.min(1,dt*7);
 // la trompa volvió a apuntar para adelante y todavía viene ligero: lo agarra y sigue
 if(T.t>.55&&Math.abs(y)<.4&&Math.abs(w)<2.1&&n>9&&!k.off){k.yO=y;k.yO0=y;k.tro=null;k.slT=.35;k.lock=false;return}
 if(n<1.6||n<5&&Math.abs(w)<.35){k.h=k.h0=k.h+y;k.yO=k.yO0=k.wz=0;const fx=Math.sin(k.h),fz=Math.cos(k.h);k.vf=k.vx*fx+k.vz*fz;k.vx=fx*k.vf;k.vz=fz*k.vf;k.tro=null;k.lock=false;k.slT=0;
  if(!k.dnf&&Math.abs(chqDesvio(k))>.45){k.tv={t:0,w:0};if(k===player&&!SIM&&!S.set.auto)flash(L({es:'Acelerá: el auto se acomoda solo',en:'Press the throttle: the car turns itself around',pt:'Acelere: o carro se ajeita sozinho',it:'Accelera: la macchina si gira da sola',fr:'Accélère : la voiture se remet dans le bon sens',de:'Gib Gas: Das Auto dreht sich von selbst um'}),2400,true)}}}
// cuánto le falta girar para apuntar adonde sigue la pista
const chqDesvio=k=>{const j=(k.idx+Math.round(6/trk.ds))%trk.N;return chqW(Math.atan2(trk.tx[j],trk.tz[j])-k.h)};
// ¿llega alguien en menos de dos segundos y medio?
function chqViene(k){const L=trk.N*trk.ds;for(const o of karts){if(o===k||o.pitPh||o.dnf||o.vf<8)continue;let d=((k.idx-o.idx)*trk.ds)%L;if(d<0)d+=L;if(d<140&&d/o.vf<2.4)return true}return false}
// girado respecto de la pista, un auto ocupa más que su ancho (de costado, todo su largo): cuánto más hay que abrirse para pasarlo
const chqCruz=o=>Math.abs(Math.sin(comYaw(o)))*(o.T.len-o.anc)/2;
// ¿está metido adentro de otro auto? (para no volver a ser sólido ahí) · ¿tiene a alguien adelante, a menos de 14 m por la pista?
function chqEncima(k){const s=Math.sin(k.h),c=Math.cos(k.h);for(const o of karts){if(o===k)continue;const x=o.x-k.x,z=o.z-k.z;if(Math.abs(x*s+z*c)<(k.T.len+o.T.len)*.46&&Math.abs(x*c-z*s)<(k.anc+o.anc)*.46)return true}return false}
function chqTapa(k){const L=trk.N*trk.ds;for(const o of karts){if(o===k||o.dnf||o.pitPh>1)continue;let d=((o.idx-k.idx)*trk.ds)%L;if(d<0)d+=L;if(d>1.6&&d<14)return true}return false}
/* dar la vuelta en el lugar. Los rivales esperan a que pasen; al jugador se la hace el auto mientras acelera (con el freno sale marcha atrás, como siempre) */
function tvStep(k,dt,inp){const T=k.tv,C=chqT(k),i=k.idx,e=chqDesvio(k),yo=k===player&&!SIM&&!AUTOP&&!k.fin;T.t+=dt;
 if(Math.abs(e)<.28||yo&&T.g>15||k.pitPh||k.dnf){k.tv=null;if(k.ai)k.ai.vu=raceT;return false}
 if(yo&&(inp.brk>.3||inp.thr<.25)){T.w=0;return false}
 const fx=Math.sin(k.h),fz=Math.cos(k.h);
 if(!yo&&(T.t<.7||T.t<8&&chqViene(k))){k.vf*=1-Math.min(1,dt*4);k.vx=fx*k.vf;k.vz=fz*k.vf;k.x+=k.vx*dt;k.z+=k.vz*dt;k.wy=0;k.thr=0;k.brkIn=1;k.slip=0;return true}
 T.g=(T.g||0)+dt;if(!yo&&T.g>3)k.ghost=Math.max(k.ghost||0,.4);// trabado contra otros parados: lo sacan los comisarios, sin tocarlos
 const s=Math.sign(e),sd=k.d>0?1:-1,W=trk.wr?trk.wr[k.d>0?0:1][i]:trk.wall,/* de trompa al muro y sin lugar: gira marcha atrás */at=(fx*trk.nx[i]+fz*trk.nz[i])*sd>.1&&W-Math.abs(k.d)<k.T.len*.5+3.6;
 T.w+=(C.om-T.w)*Math.min(1,dt*3.5);const m=Math.min(Math.abs(e),T.w*dt)*s;k.h+=m;k.wy=m/dt;k.vf+=((at?-2.4:C.va)-k.vf)*Math.min(1,dt*3);
 const gx=Math.sin(k.h),gz=Math.cos(k.h);k.vx=gx*k.vf;k.vz=gz*k.vf;k.x+=k.vx*dt;k.z+=k.vz*dt;k.steer+=((at?s:-s)-k.steer)*Math.min(1,dt*7);k.thr=1;k.brkIn=0;k.lock=false;k.slip=at?0:3.5;k.slT=.1;return true}

// golpe en la cola: las gomas de atrás pierden agarre un instante. dw: cuánta guiñada le metió (rad/s) · lz: a qué altura del auto
function chqCola(k,dw,lz){if(lz>-.3*k.T.len)return;const C=chqT(k);k.cola=Math.max(k.cola||0,clamp((dw-C.go)*C.gk,0,.8))}

/* ---------- salto: lo que levanta una rueda que se trepa a otra ----------
   J: cambio de velocidad que recibió (m/s) · lx, lz: dónde, en ejes del auto (+x es su izquierda) · rr: rueda contra rueda · mu: contra un muro
   Rueda contra rueda se trepa la que toca con su cara de adelante, que gira para abajo contra la otra, que ahí sube. A esa otra la reacción la aplasta: no salta */
function chqSalto(k,J,lx,lz,rr,mu){const F=k.T.type!=='kart',zc=rr?lz-(lz>0?k.T.fz:k.T.rz):0;if(zc<-.06)return;const q=F?(rr?1.15:2.7):2.2;if(J<q||k.pitPh||k.qY>.03||k.qV>0||Math.abs(k.qR||0)>.05)return;/* el que ya está en el aire no se vuelve a impulsar */const e=J-q,s=lx>=0?1:-1,/* al que lo tocan de atrás casi no lo levanta */u=lz>0||rr?1:.3;
 k.qRv=clamp((k.qRv||0)+s*Math.min(rr?3.4:2.4,e*(rr?1.1:.75))*Math.min(1,Math.abs(lx)/.5),-3.4,3.4);
 /* contra un muro la trompa se clava y se levanta la cola: la pared empuja más abajo que el centro de peso */k.qPv=clamp((k.qPv||0)+(mu?1.5:-u)*Math.sign(lz)*Math.min(1.5,e*(rr?.5:.28))*Math.min(1,Math.abs(lz)/1.2),-1.5,1.5);
 k.qV=Math.min(rr?2.7:1.2,e*u*(rr?.55:.24))}
// altura a la que queda el centro: lo que voló más lo que se levanta al apoyarse en las ruedas de un lado
const chqAlto=k=>{const T=k.T,p=k.qPI??k.qP??0;return(k.qYI??k.qY??0)+Math.abs(Math.sin(k.qRI??k.qR??0))*T.fx+Math.abs(Math.sin(p))*(p<0?-T.rz:T.fz)};
function chqAire(k,dt){if(!(k.qY||k.qV||k.qR||k.qRv||k.qP||k.qPv))return false;const C=chqT(k);let c=0;
 if(k.qY>0||k.qV>0){k.qV-=9.81*dt;k.qY=(k.qY||0)+k.qV*dt;if(k.qY<=0){c=-k.qV;k.qY=0;k.qV=c>1.3?c*.24:0}}
 const ap=!(k.qY>0);// en el aire gira libre; apoyado de un lado, el peso lo baja
 for(const[x,v,g,m]of CHQE){let a=k[x]||0,b=k[v]||0;if(!a&&!b)continue;if(ap)b-=(Math.sign(a)||Math.sign(b))*C[g]*dt;let n=a+b*dt;
  if(ap&&(a?n*a<=0:!(Math.abs(b)>.02))){/* apoyó las cuatro: si cae fuerte rebota apenas para el otro lado */c=Math.max(c,Math.abs(b)*(x==='qR'?k.T.fx:1.2));n=0;b=Math.abs(b)>1.1?b*.2:0}
  if(Math.abs(n)>m){n=Math.sign(n)*m;b=0}k[x]=n;k[v]=b}
 if(c>.6&&!SIM)chqCae(k,c);return k.qY>.025||Math.abs(k.qR||0)>.17}
const CHQE=[['qR','qRv','rg',.62],['qP','qPv','pg',.3]];
// apoyó: la carrocería se hunde sobre los resortes, el piso larga chispas y se oye
function chqCae(k,c){k.sY=Math.min(.6,(k.sY||0)+c*.16);k.sP=clamp((k.sP||0)+(rnd()-.5)*c*.2,-.5,.5);const M=pzM(k);
 if(M.n&&c>1&&Math.abs(k.vf)>9&&!(k.off&&!k.asf)){const s=Math.sin(k.h),o=Math.cos(k.h),g=pisoK(k,k.x,k.z);for(let j=0;j<Math.min(16,c*7)*M.n;j++){const u=(rnd()-.5)*2.4;chispa(k.x+s*u,g+.05,k.z+o*u,k.vx*(.6+rnd()*.3)+(rnd()-.5)*4,.4+rnd()*2.6,k.vz*(.6+rnd()*.3)+(rnd()-.5)*4,g,0,0,.2+rnd()*.35,.004+rnd()*.006,0,0,M.t)}}
 if(k===player){thud(Math.min(.7,c*.24),'piso');vib(Math.round(clamp(c*14,10,45)))}}

const CHQ0={steer:0,thr:0,brk:0};
/* lo llama stepKart antes que nada: devuelve true si este paso lo resolvió acá (patinando, en el aire o dando la vuelta) */
function chqPaso(k,dt,inp){const air=chqAire(k,dt);
 // abandonó en el golpe: sale despedido como lo mandó el muro y patina hasta frenarse. Después lo estacionan
 if(k.dnf&&!k.tro&&!air&&Math.hypot(k.vx,k.vz)>7&&(Math.abs(k.wz||0)>.6||Math.abs(chqW(Math.atan2(k.vx,k.vz)-k.h))>.15))troVa(k);
 if(k.tro){troStep(k,dt);return true}
 if(air){/* sin las ruedas en el piso no hay goma que lo frene ni lo doble */k.wz=(k.wz||0)*(1-.3*dt);k.yO=(k.yO||0)+k.wz*dt;k.x+=k.vx*dt;k.z+=k.vz*dt;k.vf=k.vx*Math.sin(k.h)+k.vz*Math.cos(k.h);k.wy=0;k.thr=0;k.brkIn=0;k.lock=false;k.slip=0;k.slT=Math.max(k.slT||0,.2);return true}
 return k.tv?tvStep(k,dt,inp):false}

/* ---------- contra el muro: un impulso en la esquina que toca ----------
   nx, nz: para dónde mira la pared · rx, rz: de su centro a la esquina · lx, lz: lo mismo en ejes del auto. Devuelve a qué velocidad pegó (m/s) */
/* Cada barrera devuelve distinto. Rebote: e lo que devuelve un golpe fuerte (casi todo se va en romper el auto) y b lo que se suma en los toques suaves, que se
   pierde con la velocidad v. mu: roce; la goma de una pila de cubiertas agarra, la chapa resbala. om: cuánto puede llegar a girar en el golpe (rad/s) */
const BRR=[{e:.1,b:.2,v:5,mu:.5},{e:.06,b:.2,v:4,mu:.27},{e:.07,b:.26,v:4,mu:.3}],BRW={om:6.5,q:.002,co:.4,ta:.75};
function chqMuro(k,nx,nz,rx,rz,lx,lz){const I=ctOf(k.ci).i,B=BRR[pzMuro(k.idx,nx*trk.nx[k.idx]+nz*trk.nz[k.idx]>0?-1:1)],w=(k.wz||0)+(k.tro?0:k.wy||0),px=k.vx+w*rz,pz=k.vz-w*rx,vn=-(px*nx+pz*nz);if(vn<=0)return 0;
 const tx=-nz,tz=nx,rn=rz*nx-rx*nz,rt=rz*tx-rx*tz,j=vn*(1+(vn>1?B.e+B.b*Math.exp(-vn/B.v):0))/(1+rn*rn/I),jt=clamp(-(px*tx+pz*tz)/(1+rt*rt/I),-B.mu*j,B.mu*j),Jx=nx*j+tx*jt,Jz=nz*j+tz*jt,q=1-clamp((vn-1.5)*BRW.q,0,.05);
 k.vx=(k.vx+Jx)*q;k.vz=(k.vz+Jz)*q;k.wz=clamp((k.wz||0)+(rz*Jx-rx*Jz)/I,-BRW.om,BRW.om);k.slT=Math.max(k.slT||0,Math.min(.6,.04+j*.1));k.apT=.35;/* apoyado contra la pared */
 // sale para donde lo mandó el muro: el rumbo acompaña y la carrocería llega girando, no de un salto
 if(!k.tro){const V=Math.hypot(k.vx,k.vz),d=chqW(Math.atan2(k.vx,k.vz)-k.h);if(V>3&&Math.abs(d)<1.4)chqRumbo(k,d*.7)}
 chqCola(k,Math.abs(rz*Jx-rx*Jz)/I*BRW.co,lz);if(vn>7)chqSalto(k,Math.min(5.5,vn*.3),lx,lz,false,1);if(!SIM&&vn>1.5){k.sR=clamp((k.sR||0)-(nx*Math.cos(k.h)-nz*Math.sin(k.h))*j*.4,-1.1,1.1)}return vn}

/* ---------- avisos ---------- */
function chqAviso(k){if(state!=='race')return;if(k===player){flash(L({es:'Trompo',en:'Spin',pt:'Rodada',it:'Testacoda',fr:'Tête-à-queue',de:'Dreher'}),1300,true);vib(50);return}
 const L0=trk.N*trk.ds;let d=((k.idx-player.idx)*trk.ds)%L0;if(d<0)d+=L0;if(player.fin||player.dnf||player.pitPh||d>Math.max(60,player.vf*9))return;
 radSay(()=>L({es:`Cuidado: ${k.short} hizo un trompo adelante.`,en:`Careful: ${k.short} has spun ahead.`,pt:`Cuidado: ${k.short} rodou à frente.`,it:`Attento: ${k.short} è in testacoda davanti a te.`,fr:`Attention : ${k.short} est en tête-à-queue devant toi.`,de:`Vorsicht: ${k.short} hat sich vor dir gedreht.`}),3,'tro',14,()=>!!(k.tro||k.tv))}

/* ---------- marcas de goma, humo y tierra ----------
   Un solo lote de tramos que se van pisando del más viejo al más nuevo. El ancho de la marca depende de cómo venía la rueda: de punta, lo que mide la goma; de costado, lo que apoya */
const MAR={m:null,n:0,max:1100,i:0};
/* dibujo de la goma arrastrada: estrías a lo largo, bordes deshilachados y zonas donde casi no agarró. Con un negro parejo parecía una cinta pintada */
function marTex(){const W=64,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),d=x.createImageData(W,H),D=d.data;let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,es=[],on=[];
 for(let i=0;i<W;i++)es.push(.55+.45*r());for(let i=0;i<6;i++)on.push([1+Math.floor(r()*5),r()*6.283,.5+r()*.5]);
 for(let j=0;j<H;j++){let l=0;for(const o of on)l+=Math.sin(j/H*6.2832*o[0]+o[1])*o[2];l=.8+l*.07;for(let i=0;i<W;i++){const u=(i+.5)/W,b=Math.min(u,1-u)*2,e=Math.min(1,Math.max(0,(b-.06-.1*(.5+.5*Math.sin(j*.21+i*1.7)))*4.2)),q=(j*W+i)*4;
   D[q]=D[q+1]=D[q+2]=255;D[q+3]=255*Math.min(1,e*l*(es[i]*.6+es[(i+3)%W]*.4)*(.78+.34*r()))}}
 x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
function marArma(){if(MAR.m)return;const M=MAR.max,g=new THREE.BufferGeometry(),ix=new Uint16Array(M*6);for(let i=0;i<M;i++)ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(M*12),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(M*16),4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(M*8),2).setUsage(THREE.DynamicDrawUsage));g.setIndex(new THREE.BufferAttribute(ix,1));g.setDrawRange(0,0);
 MAR.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:marTex(),color:0xffffff,transparent:true,depthWrite:false,vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));MAR.m.frustumCulled=false;MAR.m.renderOrder=1;MAR.m.userData.keep=true;scene.add(MAR.m)}
function marLimpia(){MAR.n=MAR.i=0;if(MAR.m)MAR.m.geometry.setDrawRange(0,0);for(const k of karts)k.mar=null}
function marTramo(p,x,z,y,dx,dz,w,a,c){const g=MAR.m.geometry,P=g.attributes.position,K=g.attributes.color,U=g.attributes.uv,i=MAR.i,l=p.l||0,l1=l+Math.hypot(x-p.x,z-p.z)/3.2,o=i*12,q=i*16,A=P.array,B=K.array,nx=-dz*w/2,nz=dx*w/2;
 A.set([p.x+p.nx,p.y,p.z+p.nz,p.x-p.nx,p.y,p.z-p.nz,x+nx,y,z+nz,x-nx,y,z-nz],o);for(let j=0;j<4;j++){B[q+j*4]=c[0];B[q+j*4+1]=c[1];B[q+j*4+2]=c[2];B[q+j*4+3]=j<2?p.a:a}
 U.array.set([0,l,1,l,0,l1,1,l1],i*8);U.needsUpdate=true;p.l=l1>64?l1-64:l1;MAR.i=(i+1)%MAR.max;MAR.n=Math.min(MAR.max,MAR.n+1);g.setDrawRange(0,MAR.n*6);P.needsUpdate=K.needsUpdate=true;p.x=x;p.y=y;p.z=z;p.nx=nx;p.nz=nz;p.a=a}
const MARN=[.034,.034,.036],MART=[.17,.13,.08],MARL=[.42,.36,.27];
// una vez por cuadro y por auto
function chqFx(k){const V=Math.hypot(k.vx,k.vz),blq=!k.tro&&k.rue&&k.rue.lt>0&&k.lock,des=k.tro||k.slT>0&&k.slip>3||k.tv&&k.slip>3;
 if(!(blq||des)||V<2.5||k.pitPh||(cam.position.x-k.x)**2+(cam.position.z-k.z)**2>90000){k.mar=null;return}
 const T=k.T,F=T.type!=='kart',hb=k.h+(k.yOI??k.yO??0),s=Math.sin(hb),c=Math.cos(hb),dx=k.vx/V,dz=k.vz/V,tr=k.off&&!k.asf,ag=cliAgK(k),lo=tr?(k.gv?MARL:MART):MARN,al=(tr?.62:ag>.3?0:k.tro?.72:blq?.5:.45)*clamp((V-2.5)/8,.25,1);
 if(S.set.q<3&&al>0){marArma();if(!k.mar)k.mar=[null,null,null,null];
  for(let i=0;i<4;i++){const dl=i<2;if(blq&&!(F||CATS[k.ci].fbrk?dl&&i===k.rue.ls:!dl)||k.tv&&dl){k.mar[i]=null;continue}const lx=(i&1?-1:1)*(dl?T.fx:T.rx||T.fx),lz=dl?T.fz:T.rz,x=k.x+c*lx+s*lz,z=k.z-s*lx+c*lz,p=k.mar[i],tw=F?(dl?.26:.34):(dl?.12:.19),cr=Math.abs(dx*s+dz*c),w=tw*cr+(F?.3:.16)*Math.sqrt(Math.max(0,1-cr*cr));
   if(!p){k.mar[i]={x,z,y:pisoK(k,x,z)+.012,nx:-dz*w/2,nz:dx*w/2,a:0};continue}const d2=(x-p.x)**2+(z-p.z)**2;if(d2<.16)continue;if(d2>36){k.mar[i]=null;continue}marTramo(p,x,z,pisoK(k,x,z)+.012,dx,dz,w,al,lo)}}else k.mar=null;
 // humo de goma en seco; tierra o pasto afuera
 if(k.tro||k.tv||k.slip>4){const n=k.tro?(V>18?3:2):1;for(let j=0;j<n;j++){if(rnd()>(tr?.7:ag>.3?.12:.85))continue;const lx=(rnd()<.5?1:-1)*(T.rx||T.fx),lz=rnd()<.72?T.rz:T.fz,x=k.x+c*lx+s*lz,z=k.z-s*lx+c*lz;emit(x,z,k.gv?0xc9b07a:tr?0x8f7f58:0xe2e2e2,(F?1.5:.9)+rnd()*(k.tro?1.1:.4),pisoK(k,x,z))}}}

// la mancha de apoyo queda en el piso aunque el auto salte o se incline: deshace lo que hizo el salto y se aclara con la altura
const _chA=new THREE.Quaternion(),_chB=new THREE.Quaternion(),_chE=new THREE.Euler(),_chV=new THREE.Vector3();
function chqPie(k){let f=k.pie;if(f===undefined||f&&f.parent!==k.m.g)f=k.pie=k.m.g.children.find(o=>o.name==='foot')||null;if(!f)return;const h=chqAlto(k),r=k.qRI??k.qR??0,p=k.qPI??k.qP??0;if(!h&&!r&&!p){if(k.piE){k.piE=0;f.position.set(0,.006,0);f.rotation.set(-Math.PI/2,0,0)}return}
 k.piE=1;const g=k.m.g;_chA.copy(g.quaternion).invert();_chB.setFromEuler(_chE.set(k.gp,g.rotation.y,k.gr,'YXZ'));f.position.copy(_chV.set(0,.006-h,0).applyQuaternion(_chA));f.quaternion.copy(_chA).multiply(_chB).multiply(_chA.setFromAxisAngle(_chV.set(1,0,0),-Math.PI/2))}

/* ---------- ruedas torcidas ----------
   Una suspensión tocada deja la rueda apenas abierta; rota, recostada y bamboleándose. dir y cae: cuánto se abre y cuánto se recuesta (rad) */
function chqRuedas(k){const d=k.dm,m=k.m,on=d&&(d.fl>=.2||d.fr>=.2||d.rl>=.2||d.rr>=.2);if(!on&&!k.rTo)return;k.rTo=on;const U=m.ru,q=v=>v<.2?0:v<.95?.035+.30*sstep(.35,.95,v):.62,f=v=>v<.2?0:v<.95?.02+.13*sstep(.35,.95,v):.42,D=d||{};
 for(let i=0;i<2;i++){const v=D[i?'fr':'fl']||0,s=i?-1:1,p=m.fw[i].pv,a=k.rue?k.rue.a[i]:0,b=v>=.6?.05*Math.sin(a):0;p.rotation.z=s*(q(v)+b);if(v>=.2)p.rotation.y+=s*f(v)+b*.8}
 if(U&&U.length>3&&U[2].w.parent===m.rw)for(let i=2;i<4;i++){const v=D[i&1?'rr':'rl']||0,s=i&1?-1:1,w=U[i].w,b=v>=.6?.05*Math.sin(k.rue?k.rue.a[i]:0):0;if(w.rotation.order!=='ZYX')w.rotation.order='ZYX';w.rotation.z=s*(q(v)*.8+b);w.rotation.y=v>=.2?s*f(v)*.6:0}}
