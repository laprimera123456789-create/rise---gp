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
function stuSync(){const w=stuWanted();
 if(w){if(!STU.sc)stuBuild();const g=player.m.g;if(STU.car&&STU.car!==g&&STU.car.parent===STU.sc)STU.sc.remove(STU.car);
  if(g.parent!==STU.sc){if(g.parent)g.parent.remove(g);STU.sc.add(g)}STU.car=g;STU.grp.position.set(player.x,0,player.z);STU.on=true}
 else if(STU.on){STU.on=false;if(STU.car&&STU.car.parent===STU.sc){STU.sc.remove(STU.car);if(player&&STU.car===player.m.g)scene.add(STU.car)}STU.car=null}}
function stuScene(){return STU.on?STU.sc:scene}
function stuResize(){if(STU.refl){stuReflOff();stuRefl()}}
