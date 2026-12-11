'use strict';
/* ---------- estudio para menú, garage y piloto ----------
   La misma puesta de luces que los renders de Blender (render.py): un softbox grande adelante a la izquierda, uno cenital,
   relleno a la derecha y dos recortes atrás (cálido y frío). El entorno de reflejos tiene paneles en esas mismas posiciones,
   así los brillos de la pintura caen donde están las luces. Piso negro brillante con reflejo real (en calidad Ultra y Alta). */
const STU={sc:null,on:false,car:null,grp:null,env:null,refl:null,ov:null,rs:'off',exp:1.12};
const STU_ST=['menu','garage','pilot','load'];
// luces en coordenadas del juego (render.py usa Blender: x, -z, y)
const STU_L=[{p:[-4.5,5.5,6],s:5,e:7,i:2.1,c:0xffffff,sh:1},{p:[0,7.5,0],s:7,e:3.2,i:1.0,c:0xffffff},{p:[6,3,4],s:3,e:2.4,i:.55,c:0xffffff},
 {p:[-6,2.2,-6],s:1.6,e:16,i:1.5,c:0xffe6d9},{p:[6,2.2,-6.5],s:1.6,e:16,i:1.5,c:0xd9ebff}];
function stuWanted(){return !!(player&&player.m)&&(STU_ST.includes(state)||(state==='settings'&&backTo!=='pause'))}
function stuGrad(){const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
 g.addColorStop(0,'#101114');g.addColorStop(.5,'#1d1f23');g.addColorStop(.66,'#16181b');g.addColorStop(1,'#060607');x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function stuEnvMap(){const es=new THREE.Scene(),bg=new THREE.Mesh(new THREE.SphereGeometry(30,24,12),new THREE.MeshBasicMaterial({color:new THREE.Color(.018,.019,.021),side:THREE.BackSide}));es.add(bg);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(30,24),new THREE.MeshBasicMaterial({color:new THREE.Color(.006,.006,.007)}));fl.rotation.x=-Math.PI/2;fl.position.y=-.01;es.add(fl);
 for(const L of STU_L){const m=new THREE.Mesh(new THREE.PlaneGeometry(L.s*1.4,L.s*1.4),new THREE.MeshBasicMaterial({color:new THREE.Color(L.c).multiplyScalar(L.e),side:THREE.DoubleSide}));
  m.position.set(...L.p).multiplyScalar(1.6);m.lookAt(0,.4,0);es.add(m)}
 // franjas tenues en el fondo, como el fondo a cuadros del render: dan algo que reflejar en los laterales
 for(let i=0;i<8;i++){const a=i/8*6.283,m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,6),new THREE.MeshBasicMaterial({color:new THREE.Color(.11,.11,.12),side:THREE.DoubleSide}));m.position.set(Math.cos(a)*24,3,Math.sin(a)*24);m.lookAt(0,3,0);es.add(m)}
 const pm=new THREE.PMREMGenerator(R),rt=pm.fromScene(es,.015);pm.dispose();es.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});return rt}
function stuBuild(){const s=new THREE.Scene();s.background=stuGrad();s.fog=new THREE.Fog(0x0b0c0e,12,30);
 // pared curva de estudio (ciclorama): banda más clara a la altura del auto que se refleja en el piso
 const wg=new THREE.CylinderGeometry(17,17,12,64,8,true),wp=wg.attributes.position,wc=new Float32Array(wp.count*3),tc=new THREE.Color(),c0=new THREE.Color(0x0c0d10),c1=new THREE.Color(0x484b52),c2=new THREE.Color(0x1d1f23);
 for(let i=0;i<wp.count;i++){const y=wp.getY(i)+6;wp.setY(i,y);if(y<1.2)tc.copy(c2).lerp(c1,y/1.2);else tc.copy(c1).lerp(c0,Math.min(1,(y-1.2)/5));tc.convertSRGBToLinear();wc[i*3]=tc.r;wc[i*3+1]=tc.g;wc[i*3+2]=tc.b}
 wg.setAttribute('color',new THREE.BufferAttribute(wc,3));const wall=new THREE.Mesh(wg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false}));
 STU.env=stuEnvMap();s.environment=STU.env.texture;const g=new THREE.Group();s.add(g);STU.grp=g;g.add(wall);
 g.add(new THREE.HemisphereLight(0xdfe6f0,0x0a0a0c,.18));
 for(const L of STU_L){const d=new THREE.DirectionalLight(L.c,L.i);d.position.set(...L.p);d.target.position.set(0,.35,0);g.add(d);g.add(d.target);
  if(L.sh){d.castShadow=true;const c=d.shadow.camera;c.left=-4.5;c.right=4.5;c.top=4.5;c.bottom=-4.5;c.near=1;c.far=22;d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.0004;d.shadow.normalBias=.02;d.shadow.radius=6;STU.key=d}}
 // piso: capa oscura brillante (recibe la sombra) sobre el espejo; se oscurece hacia afuera
 const ac=document.createElement('canvas');ac.width=ac.height=256;const ax=ac.getContext('2d'),gr=ax.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#bdbdbd');gr.addColorStop(.25,'#cfcfcf');gr.addColorStop(.6,'#f2f2f2');gr.addColorStop(1,'#ffffff');ax.fillStyle=gr;ax.fillRect(0,0,256,256);
 const ov=new THREE.Mesh(new THREE.CircleGeometry(26,48),new THREE.MeshBasicMaterial({color:0x111215,transparent:true,opacity:1,alphaMap:new THREE.CanvasTexture(ac),depthWrite:false}));
 ov.rotation.x=-Math.PI/2;ov.position.y=.002;g.add(ov);STU.ov=ov;
 // sombra de contacto aparte: el piso no tiene brillo propio, así no aparece una mancha de luz bajo el auto
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.ShadowMaterial({opacity:.6}));sh.rotation.x=-Math.PI/2;sh.position.y=.004;sh.receiveShadow=true;g.add(sh);STU.sh=sh;STU.sc=s;stuRefl()}
// espejo del piso: módulo de three que se baja solo en Ultra y Alta
function stuRefl(){if(!STU.sc||S.set.q>1){stuReflOff();return}if(STU.refl)return;
 if(!THREE.Reflector){if(STU.rs==='off'){STU.rs='loading';const s=document.createElement('script');s.src='lib/ex/objects/Reflector.js';s.onload=()=>{STU.rs='ok';stuRefl()};s.onerror=()=>{STU.rs='fail'};document.head.appendChild(s)}return}
 const k=S.set.q===0?.4:.3,rf=new THREE.Reflector(new THREE.CircleGeometry(26,48),{textureWidth:Math.round(vpW*R.getPixelRatio()*k),textureHeight:Math.round(vpH*R.getPixelRatio()*k),color:0x5c5c5c,clipBias:.003});
 rf.rotation.x=-Math.PI/2;const ob=rf.onBeforeRender;rf.onBeforeRender=function(...a){STU.ov.visible=STU.sh.visible=false;ob.apply(this,a);STU.ov.visible=STU.sh.visible=true};
 STU.grp.add(rf);STU.refl=rf;STU.ov.material.opacity=.84;STU.ov.material.needsUpdate=true}
function stuReflOff(){if(STU.refl){STU.grp.remove(STU.refl);STU.refl.getRenderTarget().dispose();STU.refl.material.dispose();STU.refl.geometry.dispose();STU.refl=null}if(STU.ov){STU.ov.material.opacity=1;STU.ov.material.needsUpdate=true}}
function stuSync(){const w=stuWanted();if(HG.on&&state!=='garage')hgExit();
 if(w){if(!STU.sc)stuBuild();const g=player.m.g;if(STU.car&&STU.car!==g&&STU.car.parent===STU.sc)STU.sc.remove(STU.car);
  if(g.parent!==STU.sc){if(g.parent)g.parent.remove(g);STU.sc.add(g)}STU.car=g;if(HG.on)STU.grp.position.set(0,0,0);else STU.grp.position.set(player.x,0,player.z);STU.on=true}
 else if(STU.on){STU.on=false;if(STU.car&&STU.car.parent===STU.sc){STU.sc.remove(STU.car);if(player&&STU.car===player.m.g)scene.add(STU.car)}STU.car=null}}
function stuScene(){return STU.on?STU.sc:scene}
function stuResize(){if(STU.refl){stuReflOff();stuRefl()}}

/* ---------- garaje tipo hangar ----------
   Todos los autos estacionados en espiga, en una fila al fondo. En Carrera rápida se toca uno (o se elige con las flechas):
   sale andando de su lugar hasta el centro, que es el mismo punto de luz del estudio, y la cámara lo encuadra entero en el hueco
   que dejan los paneles (mide los paneles en pantalla y corre el centro óptico hasta ese hueco). En el modo historia se entra
   directo al auto propio. Los estacionados son copias livianas, sin piloto, con la pintura elegida. */
const HG={lab:[],blk:0,z:1,g:null,on:false,ov:true,foc:0,pk:[],pkey:'',rq:[],slots:null,bays:[],kb:false,an:null,pl:null,t:0,drag:0,gap:null,gapT:0,lov:null,dim:null,snap:false,ev:false};
const HG_ROW=-6.6,HG_H=-.5,HG_STH=-.62;
const _gB=new THREE.Box3(),_gM=new THREE.Matrix4(),_gM2=new THREE.Matrix4(),_gV=new THREE.Vector3();
// caja del auto (sin sombra difusa ni piloto oculto): en su propio sistema (loc) o en el mundo
function hgBox(g,loc){g.updateMatrixWorld(true);const B=new THREE.Box3();if(loc)_gM.copy(g.matrixWorld).invert();
 const walk=o=>{if(!o.visible)return;if(o.isMesh&&!o.isSkinnedMesh&&o.material!==blobM){const gm=o.geometry;if(!gm.boundingBox)gm.computeBoundingBox();
  _gB.copy(gm.boundingBox).applyMatrix4(loc?_gM2.multiplyMatrices(_gM,o.matrixWorld):o.matrixWorld);B.union(_gB)}for(const c of o.children)walk(c)};walk(g);return B}
function hgSlots(){if(HG.slots)return HG.slots;const s=[];let x=0;
 CATS.forEach((c,i)=>{if(i){const a=CATS[i-1].type==='kart',b=c.type==='kart';x+=a&&b?2.5:!a&&!b?3.45:3.3}s.push({x,z:HG_ROW})});
 const m=x/2;s.forEach(o=>o.x-=m);return HG.slots=s}
const hgPaintKey=()=>S.color+'/'+S.det+'/'+((PILD||S.pilot).num||17);
// ubica un auto con el centro de su caja en P y rumbo h
function hgPut(g,c,P,h,k){const ch=Math.cos(h),sh=Math.sin(h),x=P.x-(c.x*ch+c.z*sh),z=P.z-(-c.x*sh+c.z*ch);
 if(k){k.x=x;k.z=z;k.h=h;k.vy=0}g.position.set(x,k?k.y||0:0,z);g.rotation.y=h}
function hgPark(ci){const id=CATS[ci].id;if(THREE.GLTFLoader&&!GLB[id]){loadGLB(id).then(()=>{if(!HG.pk[ci]&&!HG.rq.includes(ci))HG.rq.push(ci)});return}
 const old=HG.pk[ci];if(old){HG.g.remove(old.g);disposeVehicle(old)}
 const pl=PILD||S.pilot,m=makeVehicle(ci,PAINT[S.color][0],DETC[S.det][0],String(pl.num||17),7+S.color*8+S.det,true,pl);
 m.hd.visible=false;if(m.pil)m.pil.P.visible=false;if(m.drvM)m.drvM.forEach(o=>o.visible=false);if(m.arms)m.arms.forEach(a=>{a.u.visible=a.f.visible=a.h.visible=false});
 const B=hgBox(m.g,true);m.c=B.getCenter(new THREE.Vector3());hgPut(m.g,m.c,hgSlots()[ci],HG_H);HG.g.add(m.g);HG.pk[ci]=m}
function hgDecor(){const g=new THREE.Group();g.visible=false;STU.sc.add(g);HG.g=g;const sl=hgSlots();
 // franjas de luz en la pared del fondo (se reflejan en el piso) y piso de trabajo marcado
 const sm=new THREE.MeshBasicMaterial({color:0x50555c,fog:false});
 for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.21,m=new THREE.Mesh(new THREE.PlaneGeometry(.14,2.6),sm);m.position.set(Math.cos(a)*16.7,2.5,Math.sin(a)*16.7);m.lookAt(0,2.5,0);g.add(m)}
 const lm=()=>new THREE.MeshBasicMaterial({color:0x9aa1aa,transparent:true,opacity:.34,depthWrite:false});
 sl.forEach((s,i)=>{const C=CATS[i],L=C.type==='kart'?2.35:C.car.L+.7,W=C.type==='kart'?1.75:2.45,bg=new THREE.Group(),mt=lm();
  for(const [w,h,x,z] of [[W,.05,0,L/2],[W,.05,0,-L/2],[.05,L,W/2,0],[.05,L,-W/2,0]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);m.rotation.x=-Math.PI/2;m.position.set(x,.006,z);bg.add(m)}
  bg.position.set(s.x,0,s.z);bg.rotation.y=HG_H;g.add(bg);HG.bays[i]=mt;
  const e=document.createElement('span');e.className='glab';e.textContent=C.sh;$('#garage').appendChild(e);HG.lab[i]={e,L}});
 const rg=new THREE.Mesh(new THREE.RingGeometry(3.55,3.6,128),new THREE.MeshBasicMaterial({color:0x9aa1aa,transparent:true,opacity:.28,depthWrite:false}));rg.rotation.x=-Math.PI/2;rg.position.y=.006;g.add(rg)}
function hgEvents(){if(HG.ev)return;HG.ev=true;const el=$('#garage');let p0=null;
 el.addEventListener('pointerdown',e=>{if(state!=='garage'||!HG.on||e.target.closest('button,.list,.info,header'))return;p0={x:e.clientX,y:e.clientY,id:e.pointerId,a:HG.drag}});
 el.addEventListener('pointermove',e=>{if(!p0||e.pointerId!==p0.id||HG.ov)return;HG.drag=clamp(p0.a+(e.clientX-p0.x)*.006,-1.6,1.6);HG.dragT=2.5});
 const up=e=>{if(!p0||e.pointerId!==p0.id)return;const mv=Math.hypot(e.clientX-p0.x,e.clientY-p0.y);p0=null;
  if(e.type==='pointerup'&&HG.ov&&mv<14){const c=hgHit(e.clientX,e.clientY);if(c>=0){HG.blk=performance.now()+450;hgPick(c)}}};
 el.addEventListener('click',e=>{if(performance.now()<HG.blk){e.stopPropagation();e.preventDefault()}},true);
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
// qué auto quedó bajo el dedo: proyecta la caja de cada uno a la pantalla
function hgHit(px,py){cam.updateMatrixWorld();let best=-1,bd=1e9;
 for(let c=0;c<CATS.length;c++){const g=c===player.ci?player.m.g:HG.pk[c]&&HG.pk[c].g;if(!g||!g.visible)continue;const B=hgBox(g,false);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let i=0;i<8;i++){_gV.set(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z).project(cam);const x=(_gV.x+1)/2*vpW,y=(1-_gV.y)/2*vpH;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const pad=12;if(px<x0-pad||px>x1+pad||py<y0-pad*2||py>y1+pad)continue;const d=Math.hypot(px-(x0+x1)/2,py-(y0+y1)/2);if(d<bd){bd=d;best=c}}
 return best}
function hgEnter(sel){if(!STU.sc)stuBuild();if(!HG.g)hgDecor();hgEvents();HG.on=true;HG.g.visible=true;HG.ov=sel<0;HG.foc=player.ci;HG.an=null;HG.pl=null;HG.drag=0;HG.t=0;HG.kb=false;HG.snap=true;HG.gapT=0;HG.z=parseFloat(getComputedStyle($('#garage')).zoom)||1;hgMode()}
function hgExit(){HG.on=false;HG.an=null;if(HG.g)HG.g.visible=false;hgLight(false);if(STU.sc){STU.sc.fog.near=12;STU.sc.fog.far=30}
 const k=player;if(k&&k._home){k.x=k._home.x;k.z=k._home.z;k.h=k._home.h;k.vf=0;k.steer=0;k._home=null}$('#garage').classList.remove('hov')}
function hgMode(){const el=$('#garage');el.classList.toggle('hov',HG.ov);
 $('#gHint').textContent=isTouch?L({es:'Tocá un auto para mejorarlo',en:'Tap a car to upgrade it'}):L({es:'Hacé clic en un auto o elegilo con las flechas',en:'Click a car or pick one with the arrow keys'});
 $('#gCat').textContent=HG.ov?'':CATS[player.ci].n;HG.gapT=0}
function hgFocus(d){const n=CATS.length;HG.kb=true;HG.foc=(HG.foc+d+n)%n;snd('move')}
function hgPick(c){if(!HG.ov||HG.an&&HG.an.rev)return;snd('ok');
 if(c!==player.ci){S.qs.cat=c;if(S.qs.mode==='chal')S.qs.mode='race';if(CATS[c].type!==TRACKS[S.qs.tr].type)S.qs.tr=typeTracks(CATS[c].type)[0];save();preview(c,trk.ti)}
 HG.foc=c;HG.ov=false;HG.drag=0;HG.t=0;hgMode();hgDrive(false);selIx.garage=0;renderGList();gk=$$('#gList .it')[0]?.dataset.k;renderGInfo();blip=.7}
function hgBack(){HG.ov=true;HG.foc=player.ci;hgMode();hgDrive(true)}
// recorrido de su lugar al centro (o de vuelta, marcha atrás): curva con la salida y la llegada alineadas al auto
function hgDrive(rev){const s=hgSlots()[player.ci],f0=V(Math.sin(HG_H),0,Math.cos(HG_H)),f3=V(Math.sin(HG_STH),0,Math.cos(HG_STH)),P0=V(s.x,0,s.z),P3=V(0,0,0),a=P0.distanceTo(P3)*.42;
 const P=[P0,P0.clone().addScaledVector(f0,a),P3.clone().addScaledVector(f3,-a),P3];HG.an={P,rev,u:0,dur:.75+P0.distanceTo(P3)*.07}}
function hgBez(P,u,o,d){const v=1-u;o.set(0,0,0).addScaledVector(P[0],v*v*v).addScaledVector(P[1],3*v*v*u).addScaledVector(P[2],3*v*u*u).addScaledVector(P[3],u*u*u);
 d.set(0,0,0).addScaledVector(P[0],-3*v*v).addScaledVector(P[1],3*v*v-6*u*v).addScaledVector(P[2],6*u*v-3*u*u).addScaledVector(P[3],3*u*u);return o}
const _gP=V(),_gD=V(),_gP2=V(),_gD2=V();
function hgTick(dt){const k=player;if(!k||!HG.on)return;const m=k.m;
 if(HG.pl!==k){HG.pl=k;if(!k._home)k._home={x:k.x,z:k.z,h:k.h};const B=hgBox(m.g,true);k._hgc=B.getCenter(new THREE.Vector3());HG.dim=B.getSize(new THREE.Vector3())}
 const s=hgSlots()[k.ci];
 if(HG.an){const A=HG.an;A.u=Math.min(1,A.u+dt/A.dur);const e=A.u<.5?4*A.u**3:1-(-2*A.u+2)**3/2,u=A.rev?1-e:e;hgBez(A.P,u,_gP,_gD);
  const h=Math.atan2(_gD.x,_gD.z),u2=Math.min(1,u+.01);hgBez(A.P,u2,_gP2,_gD2);const ds=_gP.distanceTo(_gP2),dh=Math.atan2(_gD2.x,_gD2.z)-h,T=k.T,wb=Math.abs(T.fz-T.rz)||1;
  const sp=_gD.length()*(A.u<1?(A.u<.5?12*A.u**2:3*(-2*A.u+2)**2):0)/A.dur;
  k.vf=(A.rev?-1:1)*sp;k.steer=ds>1e-4?clamp(-Math.atan(wb*dh/ds)/(T.steerMax||.4),-1,1):0;hgPut(m.g,k._hgc,_gP,h,k);if(A.u>=1){HG.an=null;k.vf=0;k.steer=0}}
 else hgPut(m.g,k._hgc,HG.ov?s:{x:0,z:0},HG.ov?HG_H:HG_STH,k);
 for(let c=0;c<CATS.length;c++){const p=HG.pk[c];if(p)p.g.visible=c!==k.ci}
 // estacionados: se arman de a uno por cuadro (y se rehacen si cambió la pintura)
 const pk=hgPaintKey();if(pk!==HG.pkey){HG.pkey=pk;HG.rq=CATS.map((_,i)=>i)}
 if(HG.rq.length&&(HG.ov||!HG.an)){hgPark(HG.rq.shift())}
 HG.bays.forEach((b,i)=>{const o=HG.ov&&HG.kb&&i===HG.foc?.9:.34;b.opacity+=(o-b.opacity)*Math.min(1,dt*8)});
 if(HG.ov){cam.updateMatrixWorld();const sl=hgSlots();HG.lab.forEach((o,i)=>{const s=sl[i];let px,py;
   // vista de frente: el nombre va a una distancia fija delante del auto. En diagonal, justo debajo de su lugar en pantalla
   if(HG.labZ===2.5){let mx=0,my=-1e9,n=0;const kk=CATS[i].type==='kart',ex=kk?.8:1.2,ez=kk?1.4:2.2;for(const dx of [-ex,ex])for(const dz of [-ez,ez]){_gV.set(s.x+dx,0,s.z+dz).project(cam);mx+=_gV.x;n++;my=Math.max(my,(1-_gV.y)/2*vpH)}px=(mx/n+1)/2*vpW;py=my+2}
   else{_gV.set(s.x,0,s.z+3.1).project(cam);px=(_gV.x+1)/2*vpW;py=(1-_gV.y)/2*vpH+4}
  o.e.style.transform=`translate(${(px/HG.z).toFixed(1)}px,${(py/HG.z).toFixed(1)}px) translateX(-50%)`;o.e.classList.toggle('on',HG.kb&&i===HG.foc)})}
 hgLight(HG.ov);const fn=HG.ov?20:12,ff=HG.ov?48:32;STU.sc.fog.near+=(fn-STU.sc.fog.near)*Math.min(1,dt*2);STU.sc.fog.far+=(ff-STU.sc.fog.far)*Math.min(1,dt*2)}
function hgLight(ov){const d=STU.key;if(!d||HG.lov===ov)return;HG.lov=ov;const c=d.shadow.camera,s=ov?12.5:4.5,z=ov?HG_ROW:0;c.left=-s;c.right=s;c.top=s;c.bottom=-s;c.far=ov?30:22;c.updateProjectionMatrix();
 d.target.position.set(0,.35,z);d.position.set(STU_L[0].p[0],STU_L[0].p[1],STU_L[0].p[2]+z);d.target.updateMatrixWorld()}
// hueco libre entre la lista y el panel de datos, en píxeles de pantalla (y la sombra lateral del marco se ajusta a ese hueco)
function hgMeasure(){const el=$('#garage'),z=parseFloat(getComputedStyle(el).zoom)||1,F=el.getBoundingClientRect(),a=$('#gList').getBoundingClientRect(),b=$('#gInfo').getBoundingClientRect(),t=el.querySelector('.top').getBoundingClientRect();
 if(!a.width||!b.width)return null;el.style.setProperty('--gl',((a.right-F.left)/z).toFixed(1)+'px');el.style.setProperty('--gr',((b.left-F.left)/z).toFixed(1)+'px');
 return{l:a.right+20,r:b.left-20,t:t.bottom+6,b:vpH-10}}
// encuadre en diagonal de la fila del hangar: busca la distancia más corta a la que entran todos los autos y sus nombres,
// dejando libre la barra de arriba y el aviso de abajo. Se calcula una vez por tamaño de pantalla
const _hgFC=new THREE.PerspectiveCamera(36,1,.1,200),_hgFV=new THREE.Vector3();
function hgFit(asp,fv,w){const key=asp.toFixed(3)+'|'+w.toFixed(2);if(HG.fitK===key)return HG.fit;
 const sl=hgSlots(),P=[];for(const s of sl){for(const dx of [-1.5,1.5])for(const dz of [-2.6,2.6])P.push(V(s.x+dx,0,s.z+dz));P.push(V(s.x,1.25,s.z),V(s.x,0,s.z+2.5))}
 const cx=(sl[0].x+sl[sl.length-1].x)/2,yaw=-.72*w,el=.37+.1*w,dir=V(Math.sin(yaw)*.93,el,Math.cos(yaw)*.93).normalize(),C=_hgFC;C.fov=fv;C.aspect=asp;C.updateProjectionMatrix();
 const T=V(cx,.45,HG_ROW),Y0=-.6,Y1=.7,X=.93;
 const test=(d,t)=>{C.position.copy(t).addScaledVector(dir,d);C.lookAt(t);C.updateMatrixWorld(true);let a=1e9,b=-1e9,c=1e9,e=-1e9;
  for(const p of P){_hgFV.copy(p).project(C);a=Math.min(a,_hgFV.x);b=Math.max(b,_hgFV.x);c=Math.min(c,_hgFV.y);e=Math.max(e,_hgFV.y)}return{a,b,c,e}};
 let d=14;for(let it=0;it<4;it++){let lo=4,hi=60;for(let i=0;i<22;i++){const m=(lo+hi)/2,q=test(m,T);(q.a>-X&&q.b<X&&q.c>Y0&&q.e<Y1)?hi=m:lo=m}d=hi;
  // centra: corre el punto mirado según cuánto sobra de cada lado
  const q=test(d,T),sx=(q.a+q.b)/2,sy=(q.c+q.e)/2-(Y0+Y1)/2;C.updateMatrixWorld(true);
  const rt=V(1,0,0).applyQuaternion(C.quaternion),up=V(0,1,0).applyQuaternion(C.quaternion),k=d*Math.tan(fv*Math.PI/360);T.addScaledVector(rt,sx*k*asp).addScaledVector(up,sy*k);T.y=Math.max(.2,T.y)}
 HG.fitK=key;HG.fit={t:T.clone(),p:T.clone().addScaledVector(dir,d)};return HG.fit}
function hgCam(dt){hgTick(dt);const k=player;HG.t+=dt;const fv=36,tf=Math.tan(fv*Math.PI/360),asp=vpW/vpH;fovT=fv;
 if(HG.ov||!HG.dim){const sl=hgSlots(),l=sl[0].x-1.9,r=sl[sl.length-1].x+2.7,hw=(r-l)/2+1.1,tH=tf*asp,d=Math.max(hw/tH+.5,8),cx=(l+r)/2+Math.sin(HG.t*.18)*.3;
  // pantallas menos apaisadas que un teléfono (16:9, tabletas): la fila vista de frente queda chica y sobra piso.
  // Ahí la cámara gira hacia un costado y mira la fila en diagonal, que entra en menos ancho y llena el cuadro
  const w=clamp((2.02-asp)/.42,0,1);
  HG.labZ=w>0?2.5:3.1;if(w>0){const f=hgFit(asp,fv,w);tLook.copy(f.t);tLook.x+=Math.sin(HG.t*.18)*.25;tPos.copy(f.p);tPos.x+=Math.sin(HG.t*.18)*.25}
  else{tLook.set(cx,.5,HG_ROW-.2);tPos.set(cx,0,0).add(_gV.set(0,.37,.93).normalize().multiplyScalar(d)).add(V(0,tLook.y,tLook.z))}viewOffT=0;camRate=2.1}
 else{if((HG.gapT-=dt)<=0){HG.gap=hgMeasure()||HG.gap;HG.gapT=.4}const G=HG.gap||{l:vpW*.34,r:vpW*.66,t:60,b:vpH-10},D=HG.dim,F=k.T.type==='f';
  const gw=Math.max(140,G.r-G.l),hv=Math.max(140,G.b-G.t),tG=gw/vpH*tf,tV=hv/vpH*tf,hd=Math.hypot(D.x,D.z)/2,E=F?.2:.3;
  const dH=hd*Math.hypot(1,tG)/tG,dV=(D.y*Math.cos(E)+2*hd*Math.sin(E))/2/tV+hd*.5,d=Math.max(dH,dV,2.4)*1.03;
  if(!(HG.dragT>0))HG.drag*=Math.exp(-dt*.25);HG.dragT=(HG.dragT||0)-dt;const a=clamp(.15+Math.sin(HG.t*.2)*.7+HG.drag,-1.3,1.35);
  const ly=D.y*.42+((G.t+G.b)/2-vpH/2)*d*tf/(vpH/2);tLook.set(0,ly,0);tPos.set(Math.sin(a)*Math.cos(E)*d,ly+Math.sin(E)*d,Math.cos(a)*Math.cos(E)*d);
  viewOffT=((G.l+G.r)/2)/vpW-.5;camRate=HG.an?1.8:2.6}
 if(HG.snap){HG.snap=false;snapCam();viewOff=viewOffT}}
