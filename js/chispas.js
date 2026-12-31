'use strict';
/* ================= chispas =================
   Hecho mirando fotos de carreras: salen por debajo del difusor, muchas corren pegadas al piso y rebotan, y las más finas las levanta el aire en un
   abanico que pasa la altura del alerón. Un solo dibujo para todas. Cada chispa es un trazo que va de donde está a donde estaba mientras el obturador quedó abierto, visto desde una
   cámara que también se mueve. Sale casi blanca, se enfría a naranja y se apaga en rojo; rebota en el piso y en la pared que la largó.
   El metal caliente alumbra lo que tiene al lado: una mancha de luz en el piso, otra en la pared y un halo en el punto de contacto. */
const CHS={n:560,fr:0,i:0,p:[],m:null,L:[],lm:null,cv:new THREE.Vector3(),cp:new THREE.Vector3(),X:new THREE.Vector3(),Y:new THREE.Vector3(),Z:new THREE.Vector3(),M:new THREE.Matrix4(),c:new THREE.Color()};
for(let i=0;i<CHS.n;i++)CHS.p.push({x:0,y:0,z:0,a:0,b:0,c:0,g:0,gx:0,gz:0,nx:0,nz:0,w:0,life:0,l0:1,s:.01,r:1,m:0,k:null,e:0});
// (x,y,z) dónde nace; (a,b,c) velocidad; g altura del piso ahí y (gx,gz) su pendiente; l cuánto dura; s medio grosor en metros; (nx,nz) normal de la pared
// m: 0 acero, naranja; 1 titanio o magnesio, más clara; r: cuánto la frena el aire (1/s; una partícula fina, mucho); k: el auto que la soltó, para el aire que levanta el
// difusor; e: 1 si al consumirse estalla en astillas, que es como terminan muchas de titanio
function chispa(x,y,z,a,b,c,g,gx,gz,l,s,nx=0,nz=0,m=0,r=0,k=null,e=0){const p=CHS.p[CHS.i=(CHS.i+1)%CHS.n];p.x=x;p.y=y;p.z=z;p.a=a;p.b=b;p.c=c;p.g=g;p.gx=gx;p.gz=gz;p.nx=nx;p.nz=nz;p.w=nx*x+nz*z-.015;p.life=p.l0=l;p.s=s;p.r=r||.7+rnd()*1.9;p.m=m;p.k=k;p.e=e}
function chiArma(){if(CHS.m)return;const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
 for(const k of['iP','iV']){const a=new THREE.InstancedBufferAttribute(new Float32Array(CHS.n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}g.instanceCount=0;
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uR:{value:new THREE.Vector2(900,450)},uNc:{value:0}},
  vertexShader:`attribute vec4 iP,iV;uniform vec2 uR;varying vec3 vQ;varying float vA;
   void main(){vec4 a=viewMatrix*vec4(iP.xyz,1.),b=viewMatrix*vec4(iP.xyz-iV.xyz,1.);const float nz=-.12;vQ=vec3(0.);vA=0.;
    if(a.z>nz&&b.z>nz){gl_Position=vec4(2.,2.,2.,1.);return;}
    if(b.z>nz)b=mix(a,b,(a.z-nz)/(a.z-b.z));else if(a.z>nz)a=mix(b,a,(b.z-nz)/(b.z-a.z));
    vec4 A=projectionMatrix*a,B=projectionMatrix*b;vec2 as=vec2(uR.x/uR.y,1.),s=(A.xy/A.w-B.xy/B.w)*as;float l=length(s);vec2 d=l>1e-5?s/l:vec2(1.,0.),n=vec2(-d.y,d.x);
    vec4 C=position.x>0.?A:B;float wr=iP.w*projectionMatrix[1][1]/C.w,w=max(wr,2.8/uR.y);vA=min(1.,.42+.58*wr/w);vQ=vec3(position.x*.5+.5,position.y,iV.w);
    gl_Position=C;gl_Position.xy+=(n*position.y+d*position.x*.6)*w/as*C.w;}`,
  fragmentShader:`uniform float uNc;varying vec3 vQ;varying float vA;
   void main(){float W=step(1.5,vQ.z),T=vQ.z-W*2.,k=exp(-vQ.y*vQ.y*4.5),f=smoothstep(0.,.85,vQ.x)*(1.-smoothstep(.93,1.,vQ.x)),e=k*f*vA*min(1.,T*2.2);
    vec3 c=mix(vec3(1.,.13,.015),vec3(1.,.46,.09),smoothstep(.05,.42,T));c=mix(c,vec3(1.,.84,.55),smoothstep(.42,.95,T));/* titanio: de día se ve dorada; de noche la cámara abre más y la quema a blanco */vec3 t=mix(vec3(1.,.34,.08),vec3(1.,.70,.32),smoothstep(.04,.32,T));t=mix(t,mix(vec3(1.,.88,.60),vec3(1.,.96,.90),uNc),smoothstep(.28,.80,T));c=mix(c,t*1.12,W);
    gl_FragColor=vec4(c*e*1.25+vec3(1.,.93,.8)*pow(k*f,3.)*T*T*.9,1.);}`});
 CHS.m=new THREE.Mesh(g,m);CHS.m.frustumCulled=false;CHS.m.renderOrder=3;CHS.m.visible=false;CHS.m.userData.keep=true;scene.add(CHS.m);
 const t=ctex(64,64,q=>{const r=q.createRadialGradient(32,32,0,32,32,32);for(const[p,a]of[[0,1],[.1,.80],[.24,.46],[.44,.19],[.7,.05],[1,0]])r.addColorStop(p,`rgba(255,255,255,${a})`);q.fillStyle='#000';q.fillRect(0,0,64,64);q.fillStyle=r;q.fillRect(0,0,64,64)});
 CHS.lm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),28);
 CHS.lm.instanceColor=new THREE.BufferAttribute(new Float32Array(84),3);CHS.lm.frustumCulled=false;CHS.lm.renderOrder=2;CHS.lm.count=0;CHS.lm.visible=false;CHS.lm.userData.keep=true;scene.add(CHS.lm)}
// luz de las chispas de este cuadro. t: 0 en el piso, 1 sobre la pared, 2 halo que mira a la cámara; d tamaño en metros; i fuerza
function chiLuz(t,x,y,z,d,i,gx=0,gz=0,nx=0,nz=0,m=0){if(i>.015&&CHS.L.length<28)CHS.L.push([t,x,y,z,d,i,gx,gz,nx,nz,m])}
function chiTick(dt){const c=cam.position,q=Math.max(dt,.001),cv=CHS.cv;cv.subVectors(c,CHS.cp).divideScalar(q);if(cv.lengthSq()>2e4)cv.set(0,0,0);CHS.cp.copy(c);let n=0,P,Q;CHS.fr++;
 for(const p of CHS.p){if(p.life<=0)continue;if(!CHS.m)chiArma();if(!P){P=CHS.m.geometry.attributes.iP.array;Q=CHS.m.geometry.attributes.iV.array}p.life-=dt;if(p.life<=0){if(p.e&&c.distanceToSquared(CHS.X.set(p.x,p.y,p.z))<1600)for(let j=3+rnd()*3|0;j--;)chispa(p.x,p.y,p.z,p.a*.55+(rnd()-.5)*11,p.b*.5+(rnd()-.35)*8,p.c*.55+(rnd()-.5)*11,p.g,p.gx,p.gz,.05+rnd()*.10,p.s*.6,0,0,p.m,7);continue}
  // el aire frena mucho a algo tan liviano; la altura se mide respecto del piso, que en una pendiente también sube o baja
  /* la chispa va hacia la velocidad del aire que la rodea: detrás del auto el aire lo sigue un poco y el difusor lo tira para arriba, por eso las finas pasan el alerón */
  const r=Math.exp(-p.r*dt),vg=p.gx*p.a+p.gz*p.c,K=p.k;let ua=0,ub=0,uc=0;if(K){if(K._cf!==CHS.fr){K._cf=CHS.fr;K._cs=Math.sin(K.h);K._cc=Math.cos(K.h)}const dx=p.x-K.x,dz=p.z-K.z,s=-(dx*K._cs+dz*K._cc)-(K.m.T.len||5)*.40,l=dx*K._cc-dz*K._cs,q=1-l*l*.55;if(s>-1.4&&s<9&&q>0){const V=Math.abs(K.vf),w=V*.20*q*(s<0?1+s/1.4:Math.exp(-s/2.8)),f=.28*q*Math.exp(-Math.max(0,s)/7);ua=K.vx*f;uc=K.vz*f;ub=w}else if(s>=9)p.k=null}
  p.a=ua+(p.a-ua)*r;p.b=ub+(p.b-ub)*r-9.8*dt;p.c=uc+(p.c-uc)*r;p.x+=p.a*dt;p.y+=(p.b+vg)*dt;p.z+=p.c*dt;p.g+=vg*dt;
  if(p.y<p.g+.012){p.y=p.g+.012;if(p.b<0){p.b*=-.22-.30*rnd();p.a=p.a*.78+(rnd()-.5)*2;p.c=p.c*.78+(rnd()-.5)*2}}
  if(p.nx||p.nz){const e=p.nx*p.x+p.nz*p.z-p.w;if(e<0){p.x-=p.nx*e;p.z-=p.nz*e;const v=p.a*p.nx+p.c*p.nz;if(v<0){p.a-=1.45*v*p.nx;p.c-=1.45*v*p.nz}}}
  let a=(p.a-cv.x)*.0075,b=(p.b+vg-cv.y)*.0075,d=(p.c-cv.z)*.0075;const l=Math.hypot(a,b,d);if(l>.55){a*=.55/l;b*=.55/l;d*=.55/l}
  const j=n*4,u=p.life/p.l0;P[j]=p.x;P[j+1]=p.y;P[j+2]=p.z;P[j+3]=p.s;Q[j]=a;Q[j+1]=b;Q[j+2]=d;Q[j+3]=Math.pow(u,.8)+p.m*2;n++}
 if(CHS.m){const m=CHS.m;m.visible=n>0;m.geometry.instanceCount=n;if(n){m.material.uniforms.uNc.value=trk&&trk.night?1:trk&&trk.crep?.6:trk&&trk.tod===2?.35:0;m.geometry.attributes.iP.needsUpdate=m.geometry.attributes.iV.needsUpdate=true;R.getDrawingBufferSize(m.material.uniforms.uR.value)}}
 if(CHS.L.length||CHS.lm&&CHS.lm.count){chiArma();const L=CHS.L,m=CHS.lm,X=CHS.X,Y=CHS.Y,Z=CHS.Z;let i=0;for(const[t,x,y,z,d,f,gx,gz,nx,nz,w]of L){
   if(t===0){X.set(1,gx,0).normalize();Y.set(0,-gz,-1).normalize();Z.crossVectors(X,Y)}else if(t===1){X.set(-nz,0,nx);Y.set(0,1,0);Z.set(nx,0,nz)}else CHS.M.extractRotation(cam.matrixWorld).extractBasis(X,Y,Z);
   CHS.M.makeBasis(X,Y,Z).scale(Z.set(d,t===1?d*.8:d,1)).setPosition(x,y,z);m.setMatrixAt(i,CHS.M);m.setColorAt(i++,CHS.c.setRGB(f,f*(w?.68:.40),f*(w?.42:.10)))}
  L.length=0;m.count=i;m.visible=i>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}
function chiClear(){for(const p of CHS.p)p.life=0;CHS.L.length=0;if(CHS.m)CHS.m.visible=false;if(CHS.lm){CHS.lm.count=0;CHS.lm.visible=false}}
// cuánto se nota esa luz: de día la tapa el sol
const chiLz=k=>trk.night?1:trk.tun&&k.idx>=trk.tun[0]&&k.idx<=trk.tun[1]?.95:trk.tod===2?.7:.42;
/* El piso tocando la pista. Los patines de metal rozan cuando el auto va más bajo: a fondo por la carga aerodinámica, en una compresión del trazado y en
   los baches, que están siempre en el mismo lugar de la pista. Cada toque es una ráfaga corta y densa, no un goteo parejo */
function chiPiso(k,dt){const sp=Math.abs(k.vf);let to=0;if(sp>26&&!k.off){const u=Math.min(1,sp/k.st.vmax),S0=k.idx*trk.ds;
  to=u*u*.5+clamp(k.pe&&k.pe.az||0,-6,14)*.045+(pesoOnda(S0,.0105,trk.ti*1.3)+.5*pesoOnda(S0,.0435,trk.ti*2.1))*.16-.585;if(k.kerb)to+=.36+.10*pesoOnda(k.pe?k.pe.t:0,2.6,k.idx%7)}
 to=clamp(to*9,0,1)*(1-.8*Math.min(1,(typeof CLI!=='undefined'?CLI.ag:0)*2));k.luS=Math.max(to*(.7+rnd()*.3),(k.luS||0)-dt*9);
 const M=pzM(k),L=k.m.T.len||4.5,s=Math.sin(k.h),c=Math.cos(k.h),gx=k.gpv?k.gpv.x:0,gz=k.gpv?k.gpv.y:0;
 if(to>0){const d2=cam.position.distanceToSquared(k.m.g.position);k.spA=(k.spA||0)+640*M.n*to*[1,.8,.6,.35][S.set.q]*(d2>900?.5:1)*dt;let n=Math.min(k.spA|0,26);k.spA-=k.spA|0;
  while(n-->0){const del=rnd()<.2,lx=(rnd()<.5?-1:1)*(.09+rnd()*.13),lz=(del?.05:-.25-.06*rnd())*L,f=.34+rnd()*.6,h=rnd()*dt*(1-f),X=k.x+lx*c+lz*s-k.vx*h,Z=k.z-lx*s+lz*c-k.vz*h,g=pisoK(k,X,Z),w=rnd()*rnd();
   chispa(X,g+.025,Z,k.vx*f+(rnd()-.5)*5,.3+rnd()*rnd()*3,k.vz*f+(rnd()-.5)*5,g,gx,gz,Math.min(1.2,.09-.30*Math.log(1-rnd()*.98)),.0035+(1-w)*rnd()*.006,0,0,M.t,1.6+11*w,k,rnd()<(M.t?.30:.12)?1:0)}}
 if(k.luS>.02){const i=k.luS*(.75+rnd()*.25)*chiLz(k)*Math.min(1,.35+M.n);for(const[z,d,f]of[[-.36,2,.46],[-.58,2.8,.24],[-.90,3.8,.13]]){const X=k.x+z*L*s,Z=k.z+z*L*c;chiLuz(0,X,pisoK(k,X,Z)+.03,Z,d,i*f,gx,gz,0,0,M.t)}
  const X=k.x-.44*L*s,Z=k.z-.44*L*c;chiLuz(2,X,pisoK(k,X,Z)+.10,Z,.65,i*.36,0,0,0,0,M.t)}}
/* El auto rozando la pared. dmg.js avisa en cada choque dónde toca (en ejes del auto) y para dónde mira la pared. Lo que sale depende de qué
   parte toca y contra qué (piezas.js):
   - de costado o de cola toca la goma: humo gris y una franja negra en la pared, sin una sola chispa;
   - si aprieta fuerte o la suspensión está vencida, llega a tocar la llanta: si es de magnesio, chispa blanca y corta; si es de aluminio, nada;
   - en ángulo toca la punta del alerón: polvo negro y astillas de carbono, sin chispa;
   - contra las cubiertas no hay metal: solo humo */
function roce(k,lx,lz,nx,nz,vn){if(SIM)return;k.roT=.13;k.roX=lx;k.roZ=lz;k.roN=nx;k.roM=nz;k.roF=Math.max((k.roF||0)*.8,clamp(.4+vn*.15,.4,1))}
function roceFx(k,dt){const on=k.roT>0,sp=Math.hypot(k.vx,k.vz);if(on)k.roT-=dt;const act=on&&sp>5;let li=0;if(!act)k.muP=null;if(!act&&!(k.luW>0))return;
 const s=Math.sin(k.h),c=Math.cos(k.h),X=k.x+k.roX*c+k.roZ*s,Z=k.z-k.roX*s+k.roZ*c,g=pisoK(k,X,Z),gx=k.gpv?k.gpv.x:0,gz=k.gpv?k.gpv.y:0,nx=k.roN,nz=k.roM,F=k.roF,M=pzM(k),i=k.idx,sd=nx*trk.nx[i]+nz*trk.nz[i]>0?-1:1,B=pzMuro(i,sd),q=S.set.q>=3?.4:1;
 if(act){const vn=k.vx*nx+k.vz*nz,tx=k.vx-vn*nx,tz=k.vz-vn*nz,D=k.dm||DM0,l=k.roX>0?'l':'r';
  if(Math.abs(s*nx+c*nz)<.2||k.roZ<0){if(rnd()<dt*(9+16*F)*clamp(sp/25,.3,1)*q)emit(X,Z,0x808084,.4+rnd()*.55,g+.05);if(B)murRoce(k,X,Z,nx,nz,sd,F);else k.muP=null;
   if(B&&M.ll&&(F>.62||D['f'+l]>=.35||D['r'+l]>=.35)){li=1;k.roA=(k.roA||0)+260*F*clamp(sp/45,.3,1)*q*(B===2?.6:1)*dt;let n=Math.min(14,k.roA|0);k.roA-=k.roA|0;
    while(n-->0){const f=.3+rnd()*.6,o=rnd()*rnd()*4;chispa(X+nx*.03+(rnd()-.5)*.1,g+.16+rnd()*.34,Z+nz*.03+(rnd()-.5)*.1,tx*f+nx*o+(rnd()-.5)*1.6,.2+rnd()*rnd()*4.6,tz*f+nz*o+(rnd()-.5)*1.6,g,gx,gz,.12+rnd()*rnd()*.45,.004+rnd()*.006,nx,nz,1)}}}
  else{k.muP=null;if(rnd()<dt*(8+14*F)*q)emit(X+nx*.1,Z+nz*.1,0x26262a,.3+rnd()*.4,g+.08);if(S.set.q<3&&rnd()<dt*13*F){const f=.4+rnd()*.4;esquirla(X+nx*.1,g+.12+rnd()*.25,Z+nz*.1,tx*f+nx*(1+rnd()*3),.8+rnd()*2.4,tz*f+nz*(1+rnd()*3),.02+rnd()*rnd()*.07,rnd()<.3?k.color:0x17181b,g,gx,gz)}}
  if(k===player){shake=Math.max(shake,.03+.04*F);k.roS=1}}
 k.luW=li?Math.min(1,(k.luW||0)+dt*14):Math.max(0,(k.luW||0)-dt*7);if(!(k.luW>0))return;
 const e=k.luW*F*(.72+rnd()*.28)*chiLz(k)*.8;chiLuz(0,X+nx*.35,g+.03,Z+nz*.35,3.1,e*.55,gx,gz,0,0,1);chiLuz(1,X-nx*.15,g+.42,Z-nz*.15,2.9,e,0,0,nx,nz,1);chiLuz(2,X+nx*.06,g+.3,Z+nz*.06,.95,e*.8,0,0,0,0,1)}
