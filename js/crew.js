'use strict';
/* ================= mecánicos de boxes =================
   Cada auto tiene su box frente a un garage. Cuando el auto viene por la calle de boxes, salen siete mecánicos con el
   buzo del equipo: cuatro pistoleros (uno por rueda), gato delantero, gato trasero y el jefe de parada. Al detenerse:
   los gatos levantan el auto, sale la rueda vieja, entra la nueva, bajan el auto y el jefe da la salida.
   Todo va en mallas instanciadas: tres poses (parado, agachado, brazo arriba) × (buzo en color del equipo + negro),
   más las ruedas sueltas. Son 7 llamadas de dibujo para toda la calle de boxes. */
const CREW={on:false,grp:null,P:null,W:null,list:[],n:0,ps:null};
// lejos de boxes no se dibujan: una persona de 1,8 m a más de ~300 m ocupa pocos píxeles y el grupo entero (tres poses × 198 instancias,
// más su sombra) costaba más que todos los autos juntos. La lógica de la parada sigue corriendo igual; solo cambia lo que se dibuja
const CREW_FAR=300;
const _cm=new THREE.Matrix4(),_cq=new THREE.Quaternion(),_cp=new THREE.Vector3(),_cs=new THREE.Vector3(),_cZ=new THREE.Matrix4().makeScale(0,0,0),_cE=new THREE.Euler(),_cn=new THREE.Vector3(),CN=9;
let crewGeo=null;
function crewGeos(){if(crewGeo)return crewGeo;const V3=(x,y,z)=>new THREE.Vector3(x,y,z),U=new THREE.Vector3(0,1,0);
 const limb=(a,b,r,r2)=>{const d=b.clone().sub(a),l=d.length(),g=new THREE.CylinderGeometry(r2??r,r,l,8,1);g.translate(0,l/2,0);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(U,d.normalize())));g.translate(a.x,a.y,a.z);return g};
 const ball=(p,r,sy=1)=>{const g=new THREE.SphereGeometry(r,10,8);g.scale(1,sy,1);g.translate(p.x,p.y,p.z);return g};
 const box=(p,w,h,d,rx=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);g.translate(p.x,p.y,p.z);return g};
 // esqueleto mínimo por pose: caderas, rodillas, tobillos, hombros, codos, muñecas, cuello, cabeza
 const pose=J=>{const S=[],K=[],W2=0xffffff,T2=0xd9dde3,LG=0x5a5a5a,AR=0xd0d0d0;
  for(const s of[-1,1]){const h=J.hip(s),k=J.knee(s),a=J.ank(s);S.push([limb(h,k,.082,.092),LG],[limb(k,a,.07,.078),LG]);K.push([box(J.boot(s),.12,.1,.27,J.bootR?J.bootR(s):0),0x15161a]);
   const sh=J.sh(s),e=J.elb(s),w=J.wr(s);S.push([limb(sh,e,.066,.072),AR],[limb(e,w,.056,.064),AR],[ball(sh,.08),W2]);K.push([ball(w,.056),0x1b1c20])}
  S.push([limb(J.pel,J.chest,.165,.2),W2],[ball(J.pel,.175,.72),LG],[ball(J.chest,.205,.66),W2],[limb(J.chest,J.neck,.055),0x222222],[ball(J.head,.165,1.05),0xf2f2f2]);
  // franja clara del buzo y visera del casco
  S.push([limb(J.pel.clone().lerp(J.chest,.62),J.pel.clone().lerp(J.chest,.7),.188),T2]);
  K.push([box(J.visor,.21,.075,.07),0x0c0d10]);if(J.gun)K.push([limb(J.gun[0],J.gun[1],.04),0x2a2c31],[box(J.gun[2],.05,.14,.07),0x2a2c31]);
  for(const p of S)p[0].scale(1,1,.92);return{suit:merge(S),neu:merge(K)}};
 const st={hip:s=>V3(s*.1,.92,0),knee:s=>V3(s*.11,.5,.03),ank:s=>V3(s*.11,.1,0),boot:s=>V3(s*.11,.05,.05),sh:s=>V3(s*.22,1.42,0),elb:s=>V3(s*.27,1.15,.0),wr:s=>V3(s*.27,.9,.05),
  pel:V3(0,.95,0),chest:V3(0,1.36,0),neck:V3(0,1.55,.01),head:V3(0,1.66,.02),visor:V3(0,1.65,.15)};
 const up=Object.assign({},st,{elb:s=>s>0?V3(.33,1.68,.02):V3(-.27,1.15,0),wr:s=>s>0?V3(.35,1.96,.05):V3(-.27,.9,.05)});
 const cr={hip:s=>V3(s*.1,.56,-.12),knee:s=>s<0?V3(-.12,.52,.3):V3(.12,.09,.08),ank:s=>s<0?V3(-.12,.09,.28):V3(.12,.1,-.33),boot:s=>s<0?V3(-.12,.05,.33):V3(.12,.07,-.4),bootR:s=>s<0?0:.25,
  sh:s=>V3(s*.2,1.0,.16),elb:s=>V3(s*.19,.78,.36),wr:s=>V3(s*.09,.52,.52),pel:V3(0,.6,-.1),chest:V3(0,.94,.1),neck:V3(0,1.08,.2),head:V3(0,1.19,.26),visor:V3(0,1.17,.4),
  gun:[V3(0,.53,.5),V3(0,.5,.74),V3(0,.46,.55)]};
 crewGeo={st:pose(st),cr:pose(cr),up:pose(up)};for(const k in crewGeo){crewGeo[k].suit.userData.keep=crewGeo[k].neu.userData.keep=1}return crewGeo}
function crewClear(){if(CREW.grp){scene.remove(CREW.grp);CREW.grp.traverse(o=>{if(o.isMesh){o.material.dispose();if(!o.geometry.userData.keep)o.geometry.dispose()}})}CREW.grp=null;CREW.on=false;CREW.list=[]}
function crewBuild(){crewClear();if(!RC||!RC.box||!trk.pit)return;const G0=crewGeos(),n=karts.length*CN,p=trk.pit;CREW.n=karts.length;
 const grp=new THREE.Group(),sm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62}),nm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.2});
 const mk=(g,m,c)=>{const im=new THREE.InstancedMesh(g,m,c);im.frustumCulled=false;im.castShadow=true;im.receiveShadow=false;for(let i=0;i<c;i++)im.setMatrixAt(i,_cZ);grp.add(im);return im};
 CREW.P=['st','cr','up'].map(k=>({s:mk(G0[k].suit,sm,n),k:mk(G0[k].neu,nm,n)}));
 const fr=karts[0].m.T.fr||.33,tg=new THREE.CylinderGeometry(fr,fr,.36,18,1);tg.rotateZ(Math.PI/2);const rg=new THREE.CylinderGeometry(fr*.6,fr*.6,.38,14,1);rg.rotateZ(Math.PI/2);
 CREW.W=mk(merge([[tg,0x17181b],[rg,0x9aa0a8]]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75}),karts.length*8);
 const N=trk.N,ds=trk.ds;
 karts.forEach((k,ki)=>{const sb=p.n-Math.round(pbOff(k)/ds),i=((sb-p.n)%N+N)%N,lb=p.s*(p.o-4.2),T=k.m.T;
  const c={k,i,sb,B:new THREE.Vector2(trk.px[i]+trk.nx[i]*lb,trk.pz[i]+trk.nz[i]*lb),F:new THREE.Vector2(trk.tx[i],trk.tz[i]),L:new THREE.Vector2(trk.nx[i]*p.s,trk.nz[i]*p.s),
   fx:T.fx||.8,fz:T.fz||1.8,rz:T.rz||-1.8,w:0,u:0,T0:0,rel:9,col:new THREE.Color(k.color||0xffffff).convertSRGBToLinear()};
  const ga=p.o+4.5-(p.o-4.2)-1.5,fx=c.fx+.82;
  // [destino lateral, destino longitudinal, mirada (lat, long), pose de trabajo] y la posición en la puerta del garage
  c.m=[[fx,c.fz,-1,0,'cr'],[-fx,c.fz,1,0,'cr'],[fx,c.rz,-1,0,'cr'],[-fx,c.rz,1,0,'cr'],[0,c.fz+1.8,0,-1,'cr'],[0,c.rz-1.55,0,1,'cr'],[1.7,c.fz+2.7,-.6,-1,'st'],[.75,c.fz+1,-1,0,'st'],[-.75,c.fz+1,1,0,'st']].map((d,j)=>({a:d[0],f:d[1],la:d[2],lf:d[3],ps:d[4],ha:ga-(j%2)*.5,hf:j<7?(j-3)*.95:(j===7?-3.8:3.8),ca:ga,cf:(j-3)*.95,dl:j*.045,sc:.95+((ki*7+j)*.6180339%1)*.1}));
  for(let j=0;j<CN;j++)for(const P of CREW.P)P.s.setColorAt(ki*CN+j,c.col);CREW.list.push(c)});
 for(const P of CREW.P)if(P.s.instanceColor)P.s.instanceColor.needsUpdate=true;
 // box pintado en el piso con el color del equipo y cartel sobre la puerta del garage
 const parts=[],pv2=new THREE.Vector3();for(const c of CREW.list){const yaw=Math.atan2(c.F.x,c.F.y),col=c.k.color||0xffffff,bw=c.fx*2+1.6,bl=5.8;
  const add=(g,a,f,y)=>{_cw(c,a,f,pv2);g.rotateY(yaw);g.translate(pv2.x,y,pv2.z);parts.push([g,col])};
  for(const s2 of[-1,1]){add(new THREE.BoxGeometry(.14,.012,bl),s2*bw/2,0,.03);add(new THREE.BoxGeometry(bw,.012,.14),0,s2*bl/2,.03)}
  if(p.bld){const g=new THREE.BoxGeometry(4.6,.75,.06),fa=p.o+4.5-(p.o-4.2)-.05;_cw(c,fa,0,pv2);g.rotateY(Math.atan2(c.L.x,c.L.y));g.translate(pv2.x,3.9,pv2.z);parts.push([g,col])}}
 if(parts.length){const bm=new THREE.Mesh(merge(parts),new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));bm.receiveShadow=true;grp.add(bm)}
 CREW.ps=new Int8Array(n).fill(-1);CREW.grp=grp;scene.add(grp);CREW.on=true;crewUpdate(0,true)}
const _cw=(c,a,f,o)=>o.set(c.B.x+c.L.x*a+c.F.x*f,0,c.B.y+c.L.y*a+c.F.y*f);
function _cYaw(c,la,lf){const dx=c.L.x*la+c.F.x*lf,dz=c.L.y*la+c.F.y*lf;return Math.atan2(dx,dz)}
function crewSet(im,i,x,y,z,yaw,s=1){_cE.set(0,yaw,0);_cq.setFromEuler(_cE);_cm.compose(_cp.set(x,y,z),_cq,_cs.set(s,s,s));im.setMatrixAt(i,_cm)}
function crewUpdate(dt,force){if(!CREW.on||!trk||!trk.pit)return;const p=trk.pit,ds=trk.ds,t=performance.now()/1000;let any=force,wv=false;
 {const far=CREW_FAR*Math.max(1,60/(cam.fov||60));let dm=1e18;for(const c of CREW.list){const dx=cam.position.x-c.B.x,dz=cam.position.z-c.B.y,d=dx*dx+dz*dz;if(d<dm)dm=d}CREW.grp.visible=dm<far*far&&!(typeof POD!=='undefined'&&POD.on)/* en el podio no tapan la ceremonia */}
 for(let ci=0;ci<CREW.list.length;ci++){const c=CREW.list[ci],k=c.k;if(!k.m)continue;
  const d=(c.sb-pitS(k))*ds;
  if(k.pitPh===3){if(!c.T0)c.T0=Math.max(.5,k.pitT);c.u=clamp(1-k.pitT/c.T0,0,1);c.rel=0;c.aft=1}else{if(c.T0){c.T0=0;c.u=1;c.rel=0}c.rel+=dt;if(c.w===0&&!(k.pitPh===2))c.aft=0}
  const out=(k.pitPh===2&&d<95)||k.pitPh===3||(k.pitPh===4&&c.rel<.9);
  const w0=c.w;c.w=clamp(c.w+(out?1:-1)*dt/1.35,0,1);if(c.w===w0&&!force&&k.pitPh!==3&&c.w===0)continue;any=true;
  const u=k.pitPh===3?c.u:c.w>0&&k.pitPh===4?1:0,stop=k.pitPh===3;
  // auto: gatos y ruedas
  // qué se hace en esta parada: ruedas (carrera con boxes) y/o nariz (daño); se fija al llegar
  if(k.pitPh===2&&c.w===0)c.ns=k.dmg>0;if(k.pitPh===3&&!c.lk){c.lk=1;c.ns=k.dmg>0}if(k.pitPh!==3)c.lk=0;
  const WH=RC.pit,NS=c.ns;if(WH&&c.w>0)wv=true;
  const lift=stop?.075*sstep(0,.12,u)*(1-sstep(.78,.92,u)):0;if(lift)k.m.g.position.y=(k.gy??k.y??0)+lift;
  const off=WH&&stop&&u>.12&&u<.72;for(const f of k.m.fw)f.pv.visible=!off;k.m.rw.visible=!off;
  // nariz: se saca hacia adelante, se lleva al costado del garage, vuelve la nueva y se encastra
  let na=0,nf=0,nv=false;const ns=k.m.nose;
  if(NS&&ns&&(stop||c.w>0)){k.m.g.updateMatrixWorld(true);ns.parent.localToWorld(_cn.set(0,.22,k.m.T.noseZ));
   const dx=_cn.x-c.B.x,dz=_cn.z-c.B.y,a0=dx*c.L.x+dz*c.L.y,f0=dx*c.F.x+dz*c.F.y;let y=.22,mount=false,old=false;
   if(!stop){mount=true;old=true}
   else if(u<.1){mount=true;old=true}
   else if(u<.3){const e=sstep(.1,.3,u);na=a0;nf=f0+.65*e;old=true;nv=true}
   else if(u<.45){const e=sstep(.3,.45,u);na=lerp(a0,2.7,e);nf=f0+.65;old=true;nv=true}
   else if(u<.5){na=2.7;nf=f0+.65}
   else if(u<.65){const e=sstep(.5,.65,u);na=lerp(2.7,a0,e);nf=f0+.65;nv=true}
   else if(u<.78){const e=sstep(.65,.78,u);na=a0;nf=f0+.65*(1-e);nv=true}
   else mount=true;
   if(mount){ns.position.set(0,.22,k.m.T.noseZ);if(!old){ns.rotation.set(0,0,0);ns.visible=true}}
   else{const show=nv&&!(old&&k.dmg>=2);ns.visible=show;if(show){_cw(c,na,nf,_cn);_cn.y=y+.45*Math.min(1,Math.abs(na-a0)/.6);
    ns.parent.worldToLocal(_cn);ns.position.copy(_cn);if(!old)ns.rotation.set(0,0,0)}}
   if(!nv){na=a0;nf=f0+.65}}
  for(let j=0;j<CN;j++){const M=c.m[j],ix=ci*CN+j,act=j===6||(j===4&&(WH||NS))||(j<6&&WH)||(j>6&&NS),wj=act?sstep(M.dl,1,c.w):0;
   let ta=M.a,tf=M.f;
   if(j===4&&NS){ta=-1.15;tf=M.f-.3}
   // los de la nariz la acompañan de los dos lados
   if(j>6&&stop&&NS){ta=na+(j===7?.75:-.75);tf=nf}
   // el gato delantero y el jefe se corren antes de que el auto arranque
   if((j===4||j===6)&&u>.86){const e=sstep(.86,1,u);ta=lerp(ta,j===4?2.3:2.6,e);tf=lerp(tf,tf-.4,e)}
   const a=lerp(M.ha,ta,wj),f=lerp(M.hf,tf,wj);_cw(c,a,f,_cp);
   const mv=wj>.02&&wj<.98,bob=mv?Math.abs(Math.sin(t*9+j))*.05:0;
   const atPos=wj>.97,ps=atPos?(M.ps==='cr'?(u<.8||j===4||j===5?(u<.95?'cr':'st'):'up'):(j===6&&u>.55?'up':j>6&&(u<.12||(u>.4&&u<.55)||u>.74)&&u<.95?'cr':'st')):'st';
   // en posición miran al auto; caminando, hacia donde van; en la puerta del garage, hacia la calle
   let yw=atPos?_cYaw(c,M.la,M.lf):_cYaw(c,-1,0);if(mv){const dir=out?1:-1;yw=_cYaw(c,(ta-M.ha)*dir,(tf-M.hf)*dir)}
   const x=_cp.x,z=_cp.z;
   const pi=ps==='st'?0:ps==='cr'?1:2;CREW.ps[ix]=pi;
   CREW.P.forEach((P,q)=>{if(q===pi){crewSet(P.s,ix,x,bob,z,yw,M.sc);crewSet(P.k,ix,x,bob,z,yw,M.sc)}else{P.s.setMatrixAt(ix,_cZ);P.k.setMatrixAt(ix,_cZ)}})}
  // ruedas sueltas: 4 nuevas (las traen desde el garage) y 4 viejas (salen del auto)
  if(!WH)continue;const hubs=[[c.fx,c.fz],[-c.fx,c.fz],[c.fx,c.rz],[-c.fx,c.rz]],fr=k.m.T.fr||.33,hy=yawOf(c);
  for(let h=0;h<4;h++){const[ha,hf]=hubs[h],sg=Math.sign(ha),wn=ci*8+h*2,wo=wn+1,sa=ha+sg*1.55;
   // nueva
   if(c.w<.02||(stop&&u>=.72)||(!stop&&c.aft)){CREW.W.setMatrixAt(wn,_cZ)}else{let a,f;
    if(stop&&u>.4){const e=sstep(.4,.7,u);a=lerp(sa,ha,e);f=lerp(hf+.85,hf,e)}else{const e=sstep(.15,1,c.w);a=lerp(M0a(c),sa,e);f=lerp(-3+h*.6,hf+.85,e)}
    _cw(c,a,f,_cp);crewSet(CREW.W,wn,_cp.x,fr+(stop&&u>.4&&u<.7?lift:0),_cp.z,hy)}
   // vieja
   const had=(stop&&u>.12)||(!stop&&c.aft);
   if(!had||c.w<.02){CREW.W.setMatrixAt(wo,_cZ)}else{let a,f;if(stop&&u<.4){const e=sstep(.12,.38,u);a=lerp(ha,sa,e);f=lerp(hf,hf-.85,e)}else if(stop){a=sa;f=hf-.85}else{const e=sstep(0,1,c.w);a=lerp(M0a(c),sa,e);f=lerp(-3+h*.6,hf-.85,e)}
    _cw(c,a,f,_cp);crewSet(CREW.W,wo,_cp.x,fr+(stop&&u<.38?lift:0),_cp.z,hy)}}}
 // una pose sin nadie en ella no se dibuja (casi siempre están todos parados en la puerta: agachado y brazo arriba quedan apagados)
 if(any){const has=[0,0,0];for(let i=0;i<CREW.ps.length;i++){const v=CREW.ps[i];if(v>=0)has[v]=1}
  CREW.P.forEach((P,q)=>{P.s.visible=P.k.visible=!!has[q];P.s.instanceMatrix.needsUpdate=true;P.k.instanceMatrix.needsUpdate=true});CREW.W.visible=wv;CREW.W.instanceMatrix.needsUpdate=true}}
const M0a=c=>c.m[0].ca+.4,yawOf=c=>Math.atan2(c.F.x,c.F.y);
