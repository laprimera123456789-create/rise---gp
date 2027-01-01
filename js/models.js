'use strict';
/* ================= modelos de vehículos =================
   Se arman con piezas reales a escala (m), se hornean por material (atlas compartido + pintura
   por auto) y se reutiliza la geometría entre todos los autos de una misma categoría. */
const RM={};const role=r=>RM[r]||(RM[r]=new THREE.MeshBasicMaterial({name:r}));
function A(par,geo,r,x=0,y=0,z=0,rx=0,ry=0,rz=0){const m=new THREE.Mesh(geo,role(r));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);par.add(m);return m}
function limbA(par,a,b,r1,r2,ro){const A0=V(a[0],a[1],a[2]),B0=V(b[0],b[1],b[2]),d=B0.clone().sub(A0),L=d.length(),m=new THREE.Mesh(capsule(r1,r2,L,12,4),role(ro));m.position.copy(A0);m.quaternion.setFromUnitVectors(UP,d.normalize());par.add(m);return m}
const tubeA=(par,pts,r,ro,rad=8)=>A(par,tubeVar(pts,r,rad,Math.max(6,pts.length*7)),ro);
function atlasGeo(g,sw){g=g.index?g.toNonIndexed():g;const[u,v]=swUV(SW[sw]),n=g.attributes.position.count,U=new Float32Array(n*2);for(let i=0;i<n;i++){U[i*2]=u;U[i*2+1]=v}g.setAttribute('uv',new THREE.BufferAttribute(U,2));return g}
// horneado: une todas las mallas estáticas por material; las de atlas van a una sola
function bake(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by={},M=new THREE.Matrix4();
 const walk=o=>{if(o!==root&&o.userData.dyn)return;if(o.isMesh){const r=o.material.name;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();if(!g.attributes.normal)g.computeVertexNormals();g.applyMatrix4(M.multiplyMatrices(inv,o.matrixWorld));const isA=SW[r]!==undefined;if(isA)g=atlasGeo(g,r);const key=isA?'atlas':r;(by[key]=by[key]||[]).push(g)}o.children.forEach(walk)};
 walk(root);const out={};for(const k in by){out[k]=mergeGeos(by[k]);by[k].forEach(g=>g.dispose())}return out}
function scaled(s,fn){const root=new THREE.Group(),c=new THREE.Group();if(typeof s==='number')c.scale.setScalar(s);else c.scale.set(s[0],s[1],s[2]);root.add(c);fn(c);return bake(root)}

/* ---------- ruedas ---------- */
function tireGeo(ro,hw,ri,flat){const p=flat?[[ri,-hw*.92],[ri+.01,-hw],[ro-.03,-hw],[ro-.008,-hw*.95],[ro,-hw*.8],[ro,hw*.8],[ro-.008,hw*.95],[ro-.03,hw],[ri+.01,hw],[ri,hw*.92]]
 :[[ri,-hw*.9],[ri+.006,-hw],[ro-.035,-hw],[ro-.012,-hw*.92],[ro-.002,-hw*.7],[ro,-hw*.45],[ro,hw*.45],[ro-.002,hw*.7],[ro-.012,hw*.92],[ro-.035,hw],[ri+.006,hw],[ri,hw*.9]];return lathe(p,30).rotateZ(Math.PI/2)}
function barrel(ri,hw){return lathe([[ri-.002,-hw*.96],[ri-.012,-hw*.9],[ri-.012,hw*.9],[ri-.002,hw*.96],[ri-.02,hw*.92],[ri-.02,-hw*.92],[ri-.002,-hw*.96]],22).rotateZ(Math.PI/2)}
function holeDisc(r,n,hr,hd,depth){const sh=new THREE.Shape();sh.absarc(0,0,r,0,Math.PI*2,false);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.3,h=new THREE.Path();h.absarc(Math.cos(a)*hd,Math.sin(a)*hd,hr,0,Math.PI*2,true);sh.holes.push(h)}return new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:10}).rotateY(Math.PI/2)}
function wheelKart(par,ro,hw,ri,rim,disc){
 A(par,tireGeo(ro,hw,ri),'rubber');A(par,barrel(ri,hw),rim);
 A(par,holeDisc(ri-.006,5,ri*.2,ri*.56,.01),rim,hw*.28);
 A(par,cyl(.024,.024,hw*1.7,12).rotateZ(Math.PI/2),'alu',hw*.15);A(par,cyl(.013,.013,.02,8).rotateZ(Math.PI/2),'chrome',hw*1.02);
 if(disc)A(par,cyl(ri*.8,ri*.8,.006,24).rotateZ(Math.PI/2),'disc',-hw*.6)}
function wheelF(par,ro,hw,ri,rim,big,stripe){
 A(par,tireGeo(ro,hw,ri,true),'rubber');A(par,barrel(ri,hw),rim);
 if(big){A(par,cyl(ri-.012,ri-.012,.012,30).rotateZ(Math.PI/2),'rimB',hw*.86);A(par,new THREE.RingGeometry(ri*.3,ri*.9,30).rotateY(Math.PI/2),'carbon',hw*.875)}
 else A(par,holeDisc(ri-.008,6,ri*.24,ri*.6,.014),rim,hw*.5);
 A(par,cyl(.05,.045,.05,14).rotateZ(Math.PI/2),'gold',hw*.9);
 A(par,new THREE.RingGeometry(ri+.028,ri+.042,36).rotateY(Math.PI/2),stripe,hw+.002);
 A(par,new THREE.RingGeometry(ri+.028,ri+.042,36).rotateY(-Math.PI/2),stripe,-hw-.002);
 A(par,cyl(ri*.75,ri*.75,.02,24).rotateZ(Math.PI/2),'disc',-hw*.5)}

/* ---------- casco ---------- */
function helmetG(par,hr){
 A(par,new THREE.SphereGeometry(hr,30,22),'helm').scale.set(1,1,1.1);
 A(par,new THREE.SphereGeometry(hr*1.03,26,10,Math.PI/2-.95,1.9,1.0,.56),'visor').scale.set(1,1,1.1);
 A(par,new THREE.TorusGeometry(hr*.58,hr*.12,8,22),'black',0,-hr*.8,-hr*.05,Math.PI/2);
 A(par,sideX([[-hr*1.0,hr*.3],[-hr*1.2,hr*.44],[-hr*1.1,hr*.6],[-hr*.82,hr*.55]],hr*.9,.006),'helm');
 A(par,new THREE.BoxGeometry(hr*.16,hr*.08,hr*.08),'gloss',hr*.85,hr*.3,hr*.5)}

/* ---------- kart ---------- */
function buildKartT(ci){
 const c=CATS[ci],ks=c.ksc,ds=c.drv,root=new THREE.Group(),kg=new THREE.Group();kg.scale.setScalar(ks);root.add(kg);
 for(const s of[-1,1]){
  tubeA(kg,[[s*.25,.075,-.66],[s*.262,.075,-.2],[s*.25,.075,.34],[s*.16,.08,.7],[s*.05,.085,.79]],.016,'chrome');
  tubeA(kg,[[s*.24,.078,.42],[s*.38,.1,.5],[s*.465,.128,.52]],.015,'chrome');
  tubeA(kg,[[s*.262,.076,-.3],[s*.42,.085,-.31],[s*.45,.1,-.3]],.012,'chrome');
  tubeA(kg,[[s*.255,.076,.24],[s*.42,.085,.25],[s*.45,.1,.26]],.012,'chrome');
  tubeA(kg,[[s*.25,.076,-.62],[s*.42,.1,-.72],[s*.5,.12,-.76]],.012,'chrome');
  tubeA(kg,[[s*.24,.08,-.28],[s*.2,.2,-.42],[s*.17,.3,-.52]],.01,'chrome');
  A(kg,cyl(.02,.02,.1,10),'alu',s*.47,.13,.52);
  A(kg,rbox(.05,.07,.06,.015),'alu',s*.3,.14,-.52);
  A(kg,new THREE.BoxGeometry(.07,.1,.012),'alu',s*.1,.13,.68,-.5);
 }
 tubeA(kg,[[-.05,.085,.79],[.05,.085,.79]],.016,'chrome');tubeA(kg,[[-.25,.075,-.66],[.25,.075,-.66]],.016,'chrome');
 A(kg,new THREE.BoxGeometry(.44,.008,.62),'grey',0,.066,.22);
 // eje trasero, corona, disco, cadena
 A(kg,cyl(.025,.025,1.28,12).rotateZ(Math.PI/2),'chrome',0,.14,-.52);
 A(kg,holeDisc(.1,6,.018,.06,.008),'steel',-.37,.14,-.52);
 A(kg,sideX([[-.42,.06],[-.62,.12],[-.64,.2],[-.44,.25],[-.26,.22],[-.24,.14]],.012,.004),'black',-.39,0,0);
 A(kg,holeDisc(.092,8,.012,.06,.01),'disc',.21,.14,-.52);A(kg,rbox(.045,.06,.075,.014),'gold',.21,.215,-.5);
 // motor (al costado derecho del piloto)
 const e=new THREE.Group();e.position.set(-.33,0,-.25);kg.add(e);
 A(e,rbox(.15,.14,.2,.035),'alu',0,.16,0);A(e,cyl(.055,.062,.16,16),'alu',0,.3,.01,.12);
 for(let i=0;i<7;i++)A(e,cyl(.086,.086,.006,18),'alu',0,.245+i*.02,.012+i*.0024,.12);
 A(e,cyl(.07,.058,.04,16),'alu',0,.4,.034,.12);A(e,cyl(.016,.016,.06,8),'red',0,.45,.04,.12);
 A(e,rbox(.06,.06,.08,.015),'alu',.02,.26,.12);A(e,cyl(.05,.05,.16,14).rotateX(Math.PI/2),'black',.02,.27,.24);
 A(e,cyl(.056,.056,.05,16).rotateZ(Math.PI/2),'steel',-.1,.16,-.05);
 tubeA(kg,[[-.33,.38,-.2],[-.43,.34,-.34],[-.41,.28,-.56],[-.22,.3,-.7],[.1,.3,-.72],[.3,.3,-.64]],t=>.022+.042*Math.pow(Math.sin(Math.PI*clamp((t-.06)/.86,0,1)),1.2),'chrome',12);
 A(kg,cyl(.046,.046,.22,14).rotateX(Math.PI/2),'alu',.36,.3,-.54);A(kg,cyl(.03,.03,.02,10).rotateX(Math.PI/2),'black',.36,.3,-.42);
 // radiador al costado izquierdo
 A(kg,rbox(.04,.28,.32,.012),'black',.34,.34,-.2);A(kg,rbox(.05,.24,.28,.006),'rad',.34,.34,-.2);
 tubeA(kg,[[.32,.22,-.32],[.05,.1,-.46],[-.26,.18,-.32]],.012,'black',6);
 // butaca
 A(kg,loft([{z:0,w:.16,ht:.11,hb:.12,n:2.8},{z:.1,w:.2,ht:.13,hb:.13,n:3},{z:.28,w:.2,ht:.11,hb:.12,n:3},{z:.44,w:.18,ht:.07,hb:.09,n:3},{z:.52,w:.13,ht:.035,hb:.05,n:2.6}],{seg:24}).rotateX(-Math.PI/2),'seat',0,.06,-.36,-.45);
 // tanque, columna
 A(kg,rbox(.15,.11,.2,.04),'tank',0,.13,.36);A(kg,cyl(.02,.02,.03,10),'red',0,.2,.4);
 tubeA(kg,[[0,.09,.62],[0,.4,.115]],.012,'chrome');
 // carrocería: trompa, panel frontal, pontones, paragolpes trasero
 A(kg,loft([{z:.62,w:.36,y:.12,ht:.06,hb:.06,n:3.2},{z:.7,w:.5,y:.125,ht:.08,hb:.075,n:4},{z:.84,w:.55,y:.12,ht:.085,hb:.075,n:4.2},{z:.96,w:.52,y:.11,ht:.065,hb:.065,n:3.8},{z:1.02,w:.44,y:.1,ht:.04,hb:.05,n:3},{z:1.045,w:.3,y:.1,ht:.012,hb:.02,n:2.6}],{seg:30}),'paint');
 A(kg,loft([{z:.7,w:.14,y:.19,ht:.035,hb:.02,n:3},{z:.82,w:.16,y:.2,ht:.025,hb:.02,n:3},{z:.94,w:.1,y:.18,ht:.01,hb:.02,n:3}],{seg:18}),'paint');
 A(kg,new THREE.PlaneGeometry(.2,.11),'num',0,.229,.82,-Math.PI/2+.12);
 A(kg,loft([{z:0,y:0,w:.19,ht:.012,hb:.012,n:5},{z:.12,y:.012,w:.18,ht:.012,hb:.012,n:5},{z:.27,y:.045,w:.15,ht:.012,hb:.012,n:5}],{seg:20}).rotateX(-Math.PI/2),'paint',0,.1,.6,-.15);
 A(kg,new THREE.PlaneGeometry(.16,.11),'num',0,.25,.588,-.24);
 const pod=loft([{z:-.36,w:.05,y:.125,ht:.035,hb:.04,n:2.6},{z:-.28,w:.09,y:.135,ht:.065,hb:.065,n:3.2},{z:0,w:.1,y:.135,ht:.07,hb:.068,n:3.4},{z:.26,w:.095,y:.13,ht:.06,hb:.062,n:3.2},{z:.36,w:.055,y:.12,ht:.03,hb:.04,n:2.6}],{seg:22});
 for(const s of[-1,1]){A(kg,pod,'paint',s*.47,0,0);A(kg,new THREE.PlaneGeometry(.13,.08),'num',s*.572,.14,0,0,s*Math.PI/2)}
 A(kg,loft([{z:-.68,w:.04,y:.15,ht:.04,hb:.05,n:2.6},{z:-.6,w:.085,y:.16,ht:.07,hb:.08,n:3.2},{z:-.3,w:.09,y:.155,ht:.07,hb:.08,n:3.4},{z:0,w:.08,y:.15,ht:.065,hb:.08,n:3.4},{z:.3,w:.09,y:.155,ht:.07,hb:.08,n:3.4},{z:.6,w:.085,y:.16,ht:.07,hb:.08,n:3.2},{z:.68,w:.04,y:.15,ht:.04,hb:.05,n:2.6}],{seg:22}).rotateY(Math.PI/2),'paint',0,0,-.82);
 // piloto sentado (escala según la edad de la categoría)
 const dg=new THREE.Group();dg.position.set(0,.16,-.3);dg.scale.setScalar(ds/ks);kg.add(dg);
 A(dg,new THREE.SphereGeometry(.1,18,12),'suit').scale.set(1.7,1,1.35);
 A(dg,loft([{z:0,w:.15,ht:.1,hb:.1,n:2.6},{z:.1,w:.14,ht:.095,hb:.095,n:2.6},{z:.25,w:.165,ht:.115,hb:.11,n:2.8},{z:.38,w:.185,ht:.11,hb:.1,n:2.8},{z:.46,w:.17,ht:.09,hb:.08,n:2.6},{z:.52,w:.09,ht:.06,hb:.05,n:2.2}],{seg:24}).rotateX(-Math.PI/2),'suit',0,.03,0,-.25);
 for(const s of[-1,1]){
  A(dg,new THREE.SphereGeometry(.066,16,12),'suit',s*.165,.46,-.11);
  limbA(dg,[s*.09,0,.03],[s*.13,.15,.42],.068,.056,'suit');A(dg,new THREE.SphereGeometry(.057,14,10),'suit',s*.13,.15,.42);
  limbA(dg,[s*.13,.15,.42],[s*.115,-.03,.8],.05,.042,'suit');
  A(dg,rbox(.09,.1,.21,.035),'boot',s*.115,-.02,.86,-.55)}
 A(dg,capsule(.05,.046,.08,12,3),'black',0,.5,-.13,-.25);
 root.updateMatrixWorld(true);
 const hdP=dg.localToWorld(V(0,.69,-.16)),sh=[1,-1].map(s=>dg.localToWorld(V(s*.165,.46,-.11)));
 // aro: su z local apunta hacia adelante (lejos del piloto) y su y hacia arriba, como en las fórmulas: girar a la derecha (steer>0)
 // es horario visto desde la butaca. Las piezas del aro miran al piloto (-z local): display arriba, rayo de abajo
 const swP=kg.localToWorld(V(0,.42,.08)),swQ=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(0,-.33,.54).normalize());
 const stat=bake(root);
 const wf=scaled(ks,p=>wheelKart(p,.128,.058,.066,c.rim));
 const wr=scaled(ks,p=>{for(const s of[1,-1]){const w=new THREE.Group();w.position.x=s*.62;if(s<0)w.rotation.y=Math.PI;p.add(w);wheelKart(w,.14,.09,.066,c.rim)}});
 const sw=scaled(ks,q=>{const p=new THREE.Group();p.rotation.y=Math.PI;q.add(p);A(p,new THREE.TorusGeometry(.14,.017,10,40),'black');for(const a of[0,Math.PI,-Math.PI/2])A(p,new THREE.BoxGeometry(.13,.022,.008),'alu',Math.cos(a)*.065,Math.sin(a)*.065,.004,0,0,a);
  A(p,cyl(.035,.035,.03,16).rotateX(Math.PI/2),'alu',0,0,.01);A(p,rbox(.1,.05,.022,.008),'black',0,.05,.02);A(p,new THREE.PlaneGeometry(.075,.032),'dash',0,.05,.032)});
 const head=scaled(ds,p=>helmetG(p,.148));
 return{type:'kart',stat,wf,wr,sw,head,fx:.56*ks,fr:.128*ks,fz:.52*ks,rr:.14*ks,rz:-.52*ks,swP,swQ,hdP,sh,l1:.29*ds,l2:.27*ds,grip:.135*ks,
  armU:capsule(.05*ds,.045*ds,.29*ds,12,4),armF:capsule(.045*ds,.038*ds,.27*ds,12,4),hand:atlasGeo(rbox(.075*ds,.055*ds,.1*ds,.022*ds),'glove'),
  steerMax:.42,swMax:1.25,blob:[1.55*ks,2.2*ks],col:[.8*ks],colOff:[0],len:1.85*ks,width:1.4*ks,
  cam:{far:[4.4,1.7],near:[3,1.25],cock:hdP.clone().add(V(0,.07,.06)),mir:V(0,1.3,.2)}}}

/* ---------- monoplaza ---------- */
function airfoil(ch,t,cb){const up=[],lo=[];for(let i=0;i<=10;i++){const x=i/10,yt=5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1015*x**4),yc=cb*Math.sin(Math.PI*x);up.push([-x*ch,(yc+yt)*ch]);lo.push([-x*ch,(yc-yt)*ch])}return up.concat(lo.reverse().slice(1,-1))}
function buildFormT(ci){
 const c=CATS[ci],P=c.car,sx=P.Wd/2,sz=P.L/5.6,root=new THREE.Group(),bg=new THREE.Group();bg.scale.set(sx,1,sz);root.add(bg);
 // piso y fondo plano
 A(bg,rbox(1.5,.03,3.05,.015),'carbon',0,.045,-.25);
 A(bg,sideX([[-1.75,.04],[-2.28,.23],[-2.28,.27],[-1.75,.075]],1.0,.004),'carbon');
 for(const s of[-1,1])A(bg,sideX([[-1.6,.04],[-1.95,.2],[-2.25,.2],[-2.25,.04]],.012,.003),'carbon',s*.5,0,0);
 // monocasco y trompa
 A(bg,loft([{z:-.75,w:.33,y:.4,ht:.26,hb:.32,n:2.8},{z:-.2,w:.36,y:.42,ht:.27,hb:.36,n:3},{z:.45,w:.32,y:.44,ht:.25,hb:.36,n:3},{z:1.05,w:.24,y:.42,ht:.19,hb:.3,n:2.8},{z:1.7,w:.17,y:.36,ht:.13,hb:.2,n:2.6},{z:2.35,w:.12,y:.27,ht:.08,hb:.11,n:2.4},{z:2.75,w:.09,y:.21,ht:.045,hb:.055,n:2.2},{z:2.83,w:.05,y:.2,ht:.02,hb:.03,n:2}],{seg:30,sub:5}),'paint');
 A(bg,loft([{z:-.38,w:.2,y:.684,ht:.018,hb:.02,n:3.4},{z:.05,w:.215,y:.69,ht:.02,hb:.02,n:3.6},{z:.48,w:.17,y:.68,ht:.016,hb:.02,n:3}],{seg:22}),'black');
 for(const s of[-1,1])A(bg,rbox(.08,.1,.26,.03),'black',s*.19,.7,-.2);
 // cubierta de motor, toma de aire, cámara
 A(bg,loft([{z:-2.08,w:.07,y:.36,ht:.05,hb:.12,n:2.4},{z:-1.6,w:.16,y:.42,ht:.13,hb:.22,n:2.6},{z:-1.05,w:.27,y:.5,ht:.22,hb:.3,n:2.8},{z:-.55,w:.3,y:.58,ht:.33,hb:.3,n:2.8},{z:-.33,w:.19,y:.64,ht:.34,hb:.25,n:2.6},{z:-.24,w:.1,y:.63,ht:.28,hb:.2,n:2.3}],{seg:28}),'paint');
 A(bg,rbox(.16,.12,.03,.03),'black',0,.9,-.245,-.15);A(bg,rbox(.13,.04,.06,.012),'yellow',0,.985,-.42);
 if(P.fin)A(bg,sideX([[-.62,.9],[-1.75,.5],[-1.82,.6],[-.75,.96]],.012,.003),'paint');
 // pontones con tomas
 const pod=loft([{z:-1.45,w:.06,y:.2,ht:.04,hb:.08,n:2.6},{z:-1.0,w:.15,y:.26,ht:.09,hb:.14,n:3},{z:-.35,w:.25,y:.31,ht:.14,hb:.2,n:3.4},{z:.35,w:.27,y:.35,ht:.16,hb:.22,n:3.8},{z:.72,w:.24,y:.37,ht:.14,hb:.22,n:4}],{seg:26});
 for(const s of[-1,1]){A(bg,pod,'paint',s*.55,0,0);A(bg,rbox(.36,.2,.03,.03),'black',s*.56,.38,.73);A(bg,rbox(.06,.05,.12,.02),'paint',s*.42,.69,.5);tubeA(bg,[[s*.3,.62,.48],[s*.4,.68,.5]],.012,'carbon')}
 // alerón delantero
 A(bg,sideX(airfoil(.44,.12,-.05),1.92,.004),'paint2',0,.09,2.64);
 A(bg,sideX(airfoil(.22,.1,-.05),1.78,.003),'carbon',0,.15,2.32,.4);
 A(bg,sideX(airfoil(.16,.1,-.05),1.6,.003),'paint2',0,.21,2.17,.7);
 for(const s of[-1,1]){A(bg,sideX([[2.72,.03],[2.72,.2],[2.5,.31],[2.1,.31],[2.1,.03]],.012,.003),'paint2',s*.965,0,0);A(bg,sideX([[2.62,.12],[2.4,.12],[2.48,.24],[2.64,.21]],.014,.003),'carbon',s*.07,0,0)}
 // alerón trasero
 A(bg,sideX(airfoil(.36,.1,-.05),1.0,.004),'paint2',0,.8,-2.18,.12);
 for(const s of[-1,1])A(bg,sideX([[-2.12,.42],[-2.12,1.0],[-2.78,1.03],[-2.78,.42]],.014,.004),'paint2',s*.507,0,0);
 A(bg,sideX([[-2.18,.4],[-2.24,.82],[-2.34,.82],[-2.3,.4]],.025,.004),'carbon');
 if(P.beam)A(bg,sideX(airfoil(.2,.1,-.04),.72,.003),'carbon',0,.45,-2.28);
 A(bg,rbox(.12,.06,.03,.012),'tail',0,.33,-2.09);
 // suspensión
 const tw=.85;for(const s of[-1,1])for(const z of[1.8,-1.8]){const zz=z>0?1:-1,hx=s*(tw-.12);
  tubeA(bg,[[s*.2,.5,z+zz*.18],[hx,.42,z]],.012,'carbon',6);tubeA(bg,[[s*.2,.5,z-zz*.2],[hx,.42,z]],.012,'carbon',6);
  tubeA(bg,[[s*.18,.2,z+zz*.18],[hx,.18,z]],.012,'carbon',6);tubeA(bg,[[s*.18,.2,z-zz*.24],[hx,.18,z]],.012,'carbon',6);
  tubeA(bg,[[hx-s*.03,.2,z],[s*.2,.56,z-zz*.05]],.01,'carbon',6)}
 // halo
 tubeA(bg,[[-.3,.69,-.38],[-.31,.83,-.15],[-.22,.92,.12],[0,.95,.3],[.22,.92,.12],[.31,.83,-.15],[.3,.69,-.38]],.023,'carbon',10);
 tubeA(bg,[[0,.95,.3],[0,.86,.42],[0,.7,.5]],.021,'carbon',10);
 // números
 A(bg,new THREE.PlaneGeometry(.2,.12),'num',0,.505,1.65,-Math.PI/2+.12);
 for(const s of[-1,1])A(bg,new THREE.PlaneGeometry(.22,.13),'num',s*.272,.58,-1.0,0,s*Math.PI/2+s*.06);
 // piloto: hombros visibles en la cabina
 for(const s of[-1,1])A(root,new THREE.SphereGeometry(.07,14,10),'suit',s*.16,.6,-.16*sz);
 root.updateMatrixWorld(true);
 const stat=bake(root);
 const fx=P.Wd/2-P.tf[1]/2,rx=P.Wd/2-P.tr[1]/2,big=P.tf[0]>=.34,ri=big?.229:.165,str=['tyreY','tyreR','tyreW'][ci%3];
 const wf=scaled(1,p=>wheelF(p,P.tf[0],P.tf[1]/2,ri,P.rim,big,str));
 const wr=scaled(1,p=>{for(const s of[1,-1]){const w=new THREE.Group();w.position.x=s*rx;if(s<0)w.rotation.y=Math.PI;p.add(w);wheelF(w,P.tr[0],P.tr[1]/2,ri,P.rim,big,str)}});
 const sw=scaled(1,p=>{A(p,rbox(.27,.13,.03,.03),'carbon');for(const s of[-1,1])A(p,rbox(.05,.13,.05,.02),'black',s*.13,-.01,.005);A(p,new THREE.PlaneGeometry(.1,.05),'dash',0,.01,.017)});
 const flap=scaled([sx,1,sz],p=>A(p,sideX(airfoil(.22,.1,-.05),1.0,.003),'paint2'));
 const head=scaled(1,p=>helmetG(p,.148));
 const hdP=V(0,.8,-.12*sz),swP=V(0,.6,.2*sz),swQ=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(0,.3,-1).normalize());
 return{type:'f',stat,wf,wr,sw,head,flap,flapP:V(0,.94,-2.42*sz),fx,rx,twF:P.tf[1],twR:P.tr[1],fr:P.tf[0],fz:P.wb/2,rr:P.tr[0],rz:-P.wb/2,swP,swQ,hdP,
  steerMax:.3,swMax:1.6,blob:[P.Wd+.4,P.L+.4],col:[P.Wd*.5,P.Wd*.5],colOff:[P.L*.26,-P.L*.26],len:P.L,width:P.Wd,
  cam:{far:[7.6,2.35],near:[5.4,1.75],cock:hdP.clone().add(V(0,.09,.06)),mir:V(0,1.75,0)}}}

/* ---------- autos modelados en Blender (glb): reemplazan al procedural de su categoría ---------- */
// un archivo por categoría (id), versión completa para el jugador y liviana para rivales
const GLB={},GLBP={},GLBD={};let GLTFL=null;
// hay que esperar el modelo: el cargador existe, el modelo no está y todavía no se intentó (si falló, se arma el kart procedural)
const glbWait=id=>!!THREE.GLTFLoader&&!GLB[id]&&!GLBD[id];
// formato compacto (.z.json): atributos cuantizados (posición y UV en 16 bits con deltas, normales octaédricas de 12 bits,
// AO en 8 bits, índices en delta) y todo en deflate. Se reconstruye a un .glb en memoria; sin DecompressionStream se usa el .json original.
const QZ_OK=typeof DecompressionStream!=='undefined';
async function qzGLB(j){const z=Uint8Array.from(atob(j.qz.data),c=>c.charCodeAt(0));
 const raw=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
 const NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},parts=[],views=[];let off=0;
 for(const e of j.qz.acc){const a=j.accessors[e.a],n=NC[a.type],c=a.count,o=e.o;let out;
  if(e.q==='d16'){out=new Float32Array(c*n);for(let k=0;k<n;k++){const L=o+k*c,H=o+n*c+k*c;let q=0;const mn=e.mn[k],sc=e.sc[k];for(let i=0;i<c;i++){const z2=raw[L+i]|raw[H+i]<<8,d=(z2>>>1)^-(z2&1);q=(q+d)&65535;out[i*n+k]=mn+q*sc}}a.componentType=5126}
  else if(e.q==='oct12'){out=new Float32Array(c*3);for(let i=0;i<c;i++){let x=((raw[o+i]|raw[o+2*c+i]<<8)<<16>>16)/2047,y=((raw[o+c+i]|raw[o+3*c+i]<<8)<<16>>16)/2047;const zc=1-Math.abs(x)-Math.abs(y);
    if(zc<0){const x0=x;x=(x>=0?1:-1)*(1-Math.abs(y));y=(y>=0?1:-1)*(1-Math.abs(x0))}const l=Math.hypot(x,y,zc)||1;out[i*3]=x/l;out[i*3+1]=y/l;out[i*3+2]=zc/l}a.componentType=5126}
  else if(e.q==='i16'||e.q==='i32'){const w=e.q==='i16'?2:4;out=a.componentType===5125?new Uint32Array(c):new Uint16Array(c);let q=0;for(let i=0;i<c;i++){let z2=0;for(let b=0;b<w;b++)z2|=raw[o+b*c+i]<<(8*b);z2>>>=0;const d=(z2>>>1)^-(z2&1);q+=d;out[i]=q}}
  else if(e.q==='c8'){out=new Uint8Array(c*n);for(let k=0;k<n;k++)for(let i=0;i<c;i++)out[i*n+k]=raw[o+k*c+i];a.componentType=5121;a.normalized=true}
  else{const bpe={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4}[a.componentType];out=raw.slice(o,o+c*n*bpe)}
  const by=new Uint8Array(out.buffer,out.byteOffset,out.byteLength);a.bufferView=views.length;delete a.byteOffset;views.push({buffer:0,byteOffset:off,byteLength:by.length});parts.push([off,by]);off+=(by.length+3)&~3}
 const bin=new Uint8Array(off);for(const[o,b]of parts)bin.set(b,o);delete j.qz;j.bufferViews=views;j.buffers=[{byteLength:off}];
 let js=new TextEncoder().encode(JSON.stringify(j));const jl=(js.length+3)&~3,glb=new Uint8Array(12+8+jl+8+off),dv=new DataView(glb.buffer);
 dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,glb.length,true);dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);glb.fill(32,20,20+jl);glb.set(js,20);
 dv.setUint32(20+jl,off,true);dv.setUint32(24+jl,0x004E4942,true);glb.set(bin,28+jl);return glb.buffer}
function loadOne(id,lod){const url='models/'+id+lod;
 const plain=()=>new Promise(res=>GLTFL.load(url+'.json',g=>{GLB[id+lod]=g.scene;res()},undefined,e=>{console.warn('glb',id+lod,e);res()}));
 if(!QZ_OK)return plain();
 return fetch(url+'.z.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(qzGLB).then(buf=>new Promise((res,rej)=>GLTFL.parse(buf,'models/',g=>{GLB[id+lod]=g.scene;res()},rej))).catch(()=>plain())}
let SWKP=null,DRFP=null,DRKP=null;
function loadGLB(id){if(!THREE.GLTFLoader)return Promise.resolve();GLTFL=GLTFL||new THREE.GLTFLoader();
 // las fórmulas suman el volante detallado de la vista a bordo y el conductor (uno solo para todas, se bajan una vez)
 // los karts, el mismo conductor de cuerpo entero (piernas, botas y pies en los pedales)
 const c=CATS.find(q=>q.id===id),ex=c&&c.type==='f'?[SWKP||(SWKP=loadOne('swk','').then(()=>GLB.swk?(volTx(),VOL.p):0)),DRFP||(DRFP=Promise.all([loadOne('drf',''),loadOne('drf','_lo')]))]
  :c&&c.type==='kart'?[DRKP||(DRKP=Promise.all([loadOne('drk',''),loadOne('drk','_lo'),loadOne('swkart',''),loadOne('swkart','_lo')]).then(()=>GLB.swkart?(kvwTx(),KVT.p):0))]:[];
 suitTex();guaTex();/* el buzo y los guantes van antes que el auto: sin la imagen, la tela se vería negra */return GLBP[id]||(GLBP[id]=Promise.all(['','_lo'].map(lod=>loadOne(id,lod)).concat(ex,SUITP,GUAP)).then(()=>c&&c.type==='f'&&GLB.drf&&GLB.drf_lo||c&&c.type==='kart'&&GLB.drk&&GLB.drk_lo?0:loadPilot()).then(()=>{GLBD[id]=1}))}
// al arrancar: la categoría que se ve primero; el resto en segundo plano, de a una
function loadGLBs(first){const ids=CATS.map(c=>c.id),f=CATS[first]?CATS[first].id:ids[0];
 return loadGLB(f).then(()=>{CUE.load().then(CUE.loadP);ids.filter(i=>i!==f).reduce((p,i)=>p.then(()=>loadGLB(i)),Promise.resolve())})}
const LC=(r,g,b)=>new THREE.Color().setRGB(r,g,b);
// materiales compartidos (colores lineales tal como están en Blender)
const GBASE={carbon:[LC(.017,.0175,.0195),.30,0,1.5]/* carbono satinado: con el reflejo del cielo se leen las curvas del alerón y del piso */,black:[LC(.016,.016,.018),.44,0,1.15],rubber:[LC(.022,.022,.024),.88,0,.55],metal:[LC(.55,.56,.58),.3,1],dark:[LC(.022,.022,.025),.42,.55],
 gold:[LC(.8,.6,.25),.25,1],glass:[LC(.25,.27,.3),.06,1],visor:[LC(.32,.16,.05),.08,1],pad:[LC(.04,.06,.12),.8,0],chrome:[LC(.62,.63,.66),.16,1],alu:[LC(.42,.43,.45),.38,1],rimc:[LC(.55,.5,.42),.3,1],seat:[LC(.015,.015,.018),.25,0],rad:[LC(.12,.12,.13),.55,.6],tank:[LC(.75,.75,.72),.4,0],steel:[LC(.35,.35,.37),.45,1],tail:[LC(.6,.02,.01),.4,0],engC:[LC(.62,.05,.03),.35,.4],hose:[LC(.05,.05,.06),.7,0]};
const TMARK={tyreR:LC(.9,.1,.06),tyreY:LC(.95,.7,.05),tyreW:LC(.85,.85,.85)};
const GM={};function gmat(k,mark){const id=k==='tyreMark'?k+mark:k;if(GM[id])return GM[id];let m;
 if(k==='tyreMark')m=new THREE.MeshStandardMaterial({color:TMARK[mark],roughness:.6,vertexColors:true});
 else if(k==='spon1'||k==='spon2'||k==='tyreTxt')m=new THREE.MeshStandardMaterial({map:decalTex(k),transparent:true,roughness:.45,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});
 else if(k==='kvw')m=new THREE.MeshStandardMaterial({map:kvwTx(),roughness:.72,metalness:0,vertexColors:true,envMapIntensity:.8});
 else{const b=GBASE[k]||GBASE.black;m=new THREE.MeshStandardMaterial({color:b[0],roughness:b[1],metalness:b[2],vertexColors:true,envMapIntensity:b[3]??1});if(k==='carbon')m.userData.carb=1;if(k==='tail'){const t=luzTex();m.map=t.a;m.emissiveMap=t.e;m.color.setRGB(1,1,1);m.roughness=.22;m.emissive=LC(1,.05,.02)}}
 return GM[id]=m}
function decalTex(k){const tyre=k==='tyreTxt';return nfy(ctex(tyre?2048:512,tyre?64:112,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f2f2f2';g.textBaseline='middle';
 if(tyre){g.font='700 40px '+FD;g.fontStretch='semi-expanded';g.textAlign='center';for(const x of[.25,.75])g.fillText('RISE GP   RACING TYRES',w*x,h/2)}
 else{g.font='700 83px '+FD;g.fontStretch='semi-expanded';g.textAlign='center';g.setTransform(1,0,-.18,1,10,0);g.fillText(k==='spon1'?'RISE GP':'CÓNDOR',w/2,h/2+4,w-24)}}))}
// AO horneado: se suaviza para que no ensucie bajo luz de juego
function glbGeo(m){const g=m.geometry.clone();g.deleteAttribute('uv2');const c=g.attributes.color;if(c){const n=c.count,A=new Float32Array(n*3),dv=c.normalized?(c.array instanceof Uint16Array?65535:c.array instanceof Uint8Array?255:1):1;for(let i=0;i<n;i++){const v=.38+.62*Math.pow(c.array[i*c.itemSize]/dv,.8);A[i*3]=A[i*3+1]=A[i*3+2]=v}g.setAttribute('color',new THREE.BufferAttribute(A,3))}return g}
function glbPart(sc,name){const out={},n=sc.getObjectByName(name);if(!n)return out;n.traverse(o=>{if(o.isMesh)(out[o.material.name]=out[o.material.name]||[]).push(glbGeo(o))});
 for(const k in out)out[k]=out[k].length>1?mergeIdx(out[k]):out[k][0];return out}
function mergeIdx(gs){return mergeColor(gs.map(g=>g.index?g.toNonIndexed():g))}
// versión liviana: todo lo que no cambia por auto va a una sola malla con color por vértice
const PERCAR=new Set(['paint','paint2','helmet','num','suitb']);
function flatten(parts,mark){const vc=[],out={};for(const k in parts){if(PERCAR.has(k)){out[k]=parts[k];continue}if(k==='spon1'||k==='spon2'||k==='tyreTxt')continue;
  const g=parts[k].index?parts[k].toNonIndexed():parts[k].clone(),col=k==='tyreMark'?TMARK[mark]:(GBASE[k]||GBASE.black)[0],c=g.attributes.color,n=g.attributes.position.count,A=new Float32Array(n*3);
  for(let i=0;i<n;i++){const a=c?c.getX(i):1;A[i*3]=col.r*a;A[i*3+1]=col.g*a;A[i*3+2]=col.b*a}
  const h=new THREE.BufferGeometry();h.setAttribute('position',g.attributes.position);h.setAttribute('normal',g.attributes.normal);h.setAttribute('color',new THREE.BufferAttribute(A,3));vc.push(h)}
 if(vc.length){let n=0;for(const g of vc)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=new Float32Array(n*3);let o=0;
  for(const g of vc){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);Cc.set(g.attributes.color.array,o*3);o+=g.attributes.position.count}
  const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(P,3));m.setAttribute('normal',new THREE.BufferAttribute(N,3));m.setAttribute('color',new THREE.BufferAttribute(Cc,3));m.computeBoundingSphere();out.vc=m}
 return out}
const vcMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.04,envMapIntensity:.8});vcMat.userData.su=CHP.g;
// cuerpo del conductor en los autos livianos: una sola malla con color por vértice; el buzo toma los colores del auto por máscara (aS: tela, panel, vivo)
function drvMat(b,c2){const q=suitCols(b,c2),m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:0}),u={uSb:{value:b},uSp:{value:q.p},uSa:{value:q.a},uSq:{value:q.q}};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader='attribute vec3 aS;uniform vec3 uSb,uSp,uSa,uSq;varying float vSu;\n'+sh.vertexShader.replace('#include <color_vertex>',
  '#include <color_vertex>\nvSu=aS.x;if(aS.x>.5)vColor.xyz*=mix(mix(uSb,uSp,aS.y),mix(uSa,uSq,aS.y),aS.z);');
  sh.fragmentShader='varying float vSu;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.86,vSu);')};
 m.customProgramCacheKey=()=>'drvlo';return m}
// nariz y alerón delantero como pieza aparte (se dobla, se pierde y se cambia en boxes): triángulos por delante de zc
// la nariz es lo que está por delante de zc, más toda pieza suelta (alerón, flaps, placas) que quede entera delante de zw
function splitNose(geos,zc,zw){const A={},B={},cp=[];for(const k in geos){const g0=geos[k],g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position,n=p.count/3;
  const par=new Int32Array(n).map((_,i)=>i),fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},vk=new Map();
  for(let t=0;t<n;t++)for(let v=0;v<3;v++){const q=t*3+v,key=Math.round(p.getX(q)*2e3)+','+Math.round(p.getY(q)*2e3)+','+Math.round(p.getZ(q)*2e3),o=vk.get(key);if(o===undefined)vk.set(key,t);else{const a=fd(o),b=fd(t);if(a!==b)par[a]=b}}
  const mn=new Map(),mx=new Map();for(let t=0;t<n;t++){const r=fd(t),a=p.getZ(t*3),b=p.getZ(t*3+1),c=p.getZ(t*3+2),z=Math.min(a,b,c),y=Math.max(a,b,c);if(!(mn.get(r)<=z))mn.set(r,z);if(!(mx.get(r)>=y))mx.set(r,y)}
  // las piezas enteras delante del eje (alerón, flaps, derivas) van con la nariz, salvo las que no llegan al corte: las camaritas y la placa del
  // número se apoyan en el chasis y ahí se quedan (con la nariz rota flotaban solas). Lo que cruza el plano zc se corta justo ahí:
  // borde recto en los dos lados (antes quedaba un serrucho de triángulos enteros) y el contorno del corte arma las tapas
  const nm=Object.keys(g.attributes),at=nm.map(q=>g.attributes[q]),oa=nm.map(()=>[]),ob=nm.map(()=>[]);
  const em=(o,qa,qb,f)=>{for(let i=0;i<at.length;i++){const s=at[i].array,z=at[i].itemSize;for(let c=0;c<z;c++){const w=s[qa*z+c];o[i].push(qb<0?w:w+(s[qb*z+c]-w)*f)}}};
  for(let t=0;t<n;t++){const q=t*3,z0=p.getZ(q),z1=p.getZ(q+1),z2=p.getZ(q+2);
   if(mn.get(fd(t))>zw&&mx.get(fd(t))>zc+.03||z0>zc&&z1>zc&&z2>zc){for(let v=0;v<3;v++)em(ob,q+v,-1);continue}
   if(z0<=zc&&z1<=zc&&z2<=zc){for(let v=0;v<3;v++)em(oa,q+v,-1);continue}
   const s=[z0>zc,z1>zc,z2>zc],l=s[1]===s[2]?0:s[0]===s[2]?1:2,a=q+l,b=q+(l+1)%3,c=q+(l+2)%3,za=p.getZ(a),fb=(zc-za)/(p.getZ(b)-za),fc=(zc-za)/(p.getZ(c)-za),L=s[l]?ob:oa,Q=s[l]?oa:ob;
   em(L,a,-1);em(L,a,b,fb);em(L,a,c,fc);em(Q,a,b,fb);em(Q,b,-1);em(Q,c,-1);em(Q,a,b,fb);em(Q,c,-1);em(Q,a,c,fc);
   const xa=p.getX(a),ya=p.getY(a),xb=xa+(p.getX(b)-xa)*fb,yb=ya+(p.getY(b)-ya)*fb,xc=xa+(p.getX(c)-xa)*fc,yc=ya+(p.getY(c)-ya)*fc;if(Math.abs(xb)<.45&&Math.abs(xc)<.45)cp.push(xb,yb,xc,yc)}
  const mk=o=>{const h=new THREE.BufferGeometry();at.forEach((a,i)=>{const C=a.array.constructor,d=new C(o[i].length);if(C===Float32Array||C===Float64Array)d.set(o[i]);else for(let j=0;j<d.length;j++)d[j]=Math.round(o[i][j]);h.setAttribute(nm[i],new THREE.BufferAttribute(d,a.itemSize,a.normalized))});h.computeBoundingSphere();return h};
  if(!ob[0].length){A[k]=g0;continue}if(!oa[0].length){B[k]=g0;continue}A[k]=mk(oa);B[k]=mk(ob)}
 // tapas del corte (mamparo): envolvente convexa del contorno; en el auto mira adelante y en la nariz hacia atrás. Con la nariz puesta quedan dentro de la carcasa
 const ck=['carbon','black','dark'].find(q=>geos[q]);
 if(ck&&cp.length>=12){const P=[];for(let i=0;i<cp.length;i+=2)P.push([cp[i],cp[i+1]]);P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lw=[],up=[];
  for(const q of P){while(lw.length>1&&cr(lw[lw.length-2],lw[lw.length-1],q)<=0)lw.pop();lw.push(q)}
  for(let i=P.length-1;i>=0;i--){const q=P[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q)}
  const H=lw.slice(0,-1).concat(up.slice(0,-1));let ar=0;for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];ar+=a[0]*b[1]-b[0]*a[1]}
  if(H.length>=3&&ar>8e-4){const cx=H.reduce((s,q)=>s+q[0],0)/H.length,cy=H.reduce((s,q)=>s+q[1],0)/H.length,tb=[],tn=[];
   for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];tb.push(cx,cy,zc,a[0],a[1],zc,b[0],b[1],zc);tn.push(cx,cy,zc,b[0],b[1],zc,a[0],a[1],zc)}
   const tp=geos[ck],cap=(g1,pos,dz)=>{const g=g1?(g1.index?g1.toNonIndexed():g1):null,h=new THREE.BufferGeometry(),nv=pos.length/3;
    for(const q in tp.attributes){const a=tp.attributes[q],sz=a.itemSize,C=a.array.constructor,src=g&&g.attributes[q]?g.attributes[q].array:new C(0),d=new C(src.length+nv*sz);d.set(src);
     const sc=!a.normalized?1:C===Int8Array?127:C===Int16Array?32767:C===Uint8Array?255:C===Uint16Array?65535:1;
     for(let v=0;v<nv;v++){const o=src.length+v*sz;if(q==='position')for(let c=0;c<Math.min(3,sz);c++)d[o+c]=pos[v*3+c];else if(q==='normal'&&sz>=3)d[o+2]=dz*sc}
     h.setAttribute(q,new THREE.BufferAttribute(d,sz,a.normalized))}h.computeBoundingSphere();return h};
   A[ck]=cap(A[ck],tb,1);B[ck]=cap(B[ck],tn,-1)}}
 return[A,B]}
// espejos: caja de la cara del vidrio (mira hacia el piloto, z mínima) a cada lado
function glbMir(g){if(!g)return null;const p=g.attributes.position;let x0=9,x1=0,y0=9,y1=-9,z=9;for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i));if(x<.25)continue;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,p.getY(i));y1=Math.max(y1,p.getY(i));z=Math.min(z,p.getZ(i))}
 // los triángulos reales del vidrio de cada espejo: la imagen de atrás se proyecta justo sobre ellos (el vidrio está inclinado)
 const ix=g.index,n=ix?ix.count:p.count,tri=[];for(let t=0;t+2<n;t+=3){const v=ix?[ix.getX(t),ix.getX(t+1),ix.getX(t+2)]:[t,t+1,t+2];if(v.some(i=>Math.abs(p.getX(i))<.25))continue;for(const i of v)tri.push(p.getX(i),p.getY(i),p.getZ(i))}
 return x1>x0?{x0,x1,y0,y1,z,tri:tri.length?new Float32Array(tri):null}:null}
// fórmula de Blender; los modelos nuevos traen en los extras del nodo body (fmeta) el centro del casco, el del volante y el pivote del alerón móvil
function buildGlbT(ci,lo){const c=CATS[ci],P=c.car,sc=GLB[c.id+(lo?'_lo':'')],mark=['tyreY','tyreR','tyreW'][ci%3];
 let luz=null;const part=n=>{const p=glbPart(sc,n);if(n==='body')luz=luzPon(p,c.id);return lo?flatten(p,mark):p},bd=sc.getObjectByName('body'),FM=bd&&bd.userData&&bd.userData.fmeta;
 const stat=part('body'),wf=part('wheelF'),w1=part('wheelR'),wr={};
 // eje trasero: la rueda derecha exportada y su gemela girada 180°
 const sz=P.wb/3.4,XR=P.Wd/2-P.tr[1]/2,XF=P.Wd/2-P.tf[1]/2,mR=new THREE.Matrix4().makeTranslation(XR,0,0),mL=new THREE.Matrix4().makeRotationY(Math.PI).premultiply(new THREE.Matrix4().makeTranslation(-XR,0,0));
 for(const k in w1){const a=(w1[k].index?w1[k].toNonIndexed():w1[k].clone()).applyMatrix4(mR),b=(w1[k].index?w1[k].toNonIndexed():w1[k].clone()).applyMatrix4(mL);wr[k]=mergeColor([a,b])}
 const hdP=FM?V(...FM.hd):V(0,.855,-.1*sz),noseZ=P.wb/2+.5,[st2,nose]=splitNose(stat,noseZ,P.wb/2+.2);
 return{type:'f',glb:1,lo,luz,mir:glbMir(stat.glass),stat:st2,nose,noseZ,wf,wr,sw:part('sw'),head:part('head'),flap:part('flapR'),flapP:FM?V(...FM.flap):P.v===4?V(0,.905,-2.44):V(0,.92,-2.46*sz),flapC:0,flapO:FM&&FM.flapO!=null?FM.flapO:-.38,fx:XF,rx:XR,twF:P.tf[1],twR:P.tr[1],fr:P.tf[0],fz:P.wb/2,rr:P.tr[0],rz:-P.wb/2,
  swP:FM?V(...FM.sw):V(0,.68,.26*sz),swQ:new THREE.Quaternion(),hdP,steerMax:.3,swMax:1.6,blob:[P.Wd+.4,P.L+.4],col:[P.Wd*.5,P.Wd*.5],colOff:[P.L*.26,-P.L*.26],len:P.L,width:P.Wd,
  cam:{far:[7.6,2.35],near:[5.4,1.75],cock:hdP.clone().add(V(0,.07,.08)),tc:FM&&FM.tc?V(...FM.tc):null,mir:V(0,1.75,0)}}}
// une conservando color y uv si existen
function mergeColor(gs){const has=k=>gs.every(g=>g.attributes[k]);let n=0;for(const g of gs)n+=g.attributes.position.count;const m=new THREE.BufferGeometry();
 for(const[k,s]of[['position',3],['normal',3],['color',3],['uv',2]]){if(!has(k))continue;const A=new Float32Array(n*s);let o=0;for(const g of gs){A.set(g.attributes[k].array,o*s);o+=g.attributes[k].count}m.setAttribute(k,new THREE.BufferAttribute(A,s))}
 m.computeBoundingSphere();return m}
// pintura por proyección lateral: u = largo (0 atrás), v = altura/1.1
function liveryTexF(c1,c2,seed){return nfy(ctex(1024,256,(g,w,h)=>{const p=seed%3,a=hexs(c1),b=hexs(c2),X=u=>u*w,Y=v=>h-v*h,dk='#15161a';
 const poly=(pts,f)=>{g.fillStyle=f;g.beginPath();pts.forEach(([u,v],i)=>i?g.lineTo(X(u),Y(v)):g.moveTo(X(u),Y(v)));g.closePath();g.fill()};
 const line=(pts,c,lw,dy=0)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();pts.forEach(([u,v],i)=>i?g.lineTo(X(u),Y(v)+dy):g.moveTo(X(u),Y(v)+dy));g.stroke()};
 g.fillStyle=a;g.fillRect(0,0,w,h);
 // mitad baja oscura con corte en diagonal (lectura moderna de dos tonos)
 const cut=[[0,.5],[.2,.46],[.42,.38],[.62,.3],[.82,.25],[1,.2]];poly([[0,0],...cut,[1,0]],dk);line(cut,b,3,-4);
 if(p===0){const hi=[[1,.33],[.84,.4],[.66,.48],[.5,.62],[.38,.84],[.3,1]],lo=[[.24,1],[.33,.8],[.46,.57],[.63,.43],[.82,.35],[1,.28]];poly(hi.concat(lo),b);line(lo,dk,2,3)}
 else if(p===1){poly([[0,1],[0,.5],[.2,.46],[.36,.52],[.42,1]],dk);line([[.42,1],[.36,.52],[.2,.46]],b,5,0)}
 else{for(const[u0,u1]of[[.52,.56],[.585,.6]])poly([[u0,1],[u0-.03,.38],[u1-.03,.36],[u1,1]],b)}
 // zonas de alerones: trasero oscuro, delantero del color principal con borde
 g.fillStyle=dk;g.fillRect(0,0,X(.05),h);g.fillStyle=a;g.fillRect(X(.965),0,w,h);g.fillStyle=b;g.fillRect(X(.965),Y(.3),w,6);
 g.globalAlpha=.05;const r=rng(seed);for(let i=0;i<60;i++){g.fillStyle=r()<.5?'#000':'#fff';g.fillRect(r()*w,r()*h,r()*60,1)}g.globalAlpha=1}))}
const nfy=t=>{t.flipY=false;return t};
function liveryTexK(c1,c2,seed){return nfy(ctex(512,256,(g,w,h)=>{const p=seed%3,a=hexs(c1),b=hexs(c2),X=u=>u*w,Y=v=>h-v*h;
 g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#15161a';g.fillRect(0,Y(.2),w,h);
 g.fillStyle=b;if(p===0){g.beginPath();g.moveTo(X(0),Y(.42));g.lineTo(X(1),Y(.3));g.lineTo(X(1),Y(.4));g.lineTo(X(0),Y(.52));g.fill()}
 else if(p===1){g.fillRect(0,Y(.62),w,h*.08)}else{for(const u of[.25,.62,.86])g.fillRect(X(u),0,w*.03,Y(.2))}
 g.fillStyle='rgba(245,245,245,.9)';g.fillRect(0,Y(.215),w,3)}))}
function numTexF(n){return nfy(ctex(256,160,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='700 114px '+FD;g.fontStretch='semi-expanded';g.textAlign='center';g.textBaseline='middle';g.setTransform(1,0,-.18,1,14,0);
 g.lineWidth=10;g.strokeStyle='#141418';g.strokeText(n,w/2,h/2+6);g.fillStyle='#fafafa';g.fillText(n,w/2,h/2+6)}))}
const TPL={};function tpl(ci,lo){const gl=GLB[CATS[ci].id+(lo?'_lo':'')],key=ci+(gl?'g':'')+(gl&&lo?'lo':'');
 return TPL[key]||(TPL[key]=CATS[ci].type==='kart'?(gl?buildGlbKT(ci,lo):buildKartT(ci)):gl?rtvPon(buildGlbT(ci,lo)):buildFormT(ci))}
// piloto sobre base antropométrica (Blender): hombro, centro del casco (marco del kart, sin ks), largos de brazo y palma (con ds)
const DRVK={
 sen:{sh:[0.2009,0.6544,-0.4132],hd:[0,0.8546,-0.5288],L1:0.2553,L2:0.2715,HR:0.058},
 jun:{sh:[0.1808,0.6049,-0.3774],hd:[0,0.7852,-0.4814],L1:0.2298,L2:0.2444,HR:0.0522},
 cad:{sh:[0.1747,0.5899,-0.3659],hd:[0,0.764,-0.4664],L1:0.2043,L2:0.2172,HR:0.0464}};
// kart de Blender: cuerpo, ruedas y casco del modelo; brazos, volante y hombros del armado del juego (mismo marco)
// kart importado (sin piloto propio): trae en los extras del nodo body sus medidas sin escala de categoría (kmeta):
// centro de ruedas, centro y normal del volante, y cuánto se corre el piloto respecto de DRVK para quedar en su butaca
function buildGlbKT(ci,lo){const c=CATS[ci],ks=c.ksc,ds=c.drv,T=Object.assign({},TPL[ci+'']||(TPL[ci+'']=buildKartT(ci))),sc=GLB[c.id+(lo?'_lo':'')],mark='tyreY';
 const part=n=>{const p=glbPart(sc,n);return lo?flatten(p,mark):p},bd=sc.getObjectByName('body'),K=bd&&bd.userData&&bd.userData.kmeta;
 T.stat=part('body');T.wf=part('wheelF');T.twF=tyreW(T.wf);T.head=part('head');if(glbPart(sc,'armU').suitb)T.armG={u:part('armU'),f:part('armF'),h:part('hand')};else delete T.armG;
 const dv=part('drv'),P0=DRVK[c.id],PK=P0&&K?Object.assign({},P0,{sh:P0.sh.map((v,i)=>v+K.drv[i]),hd:P0.hd.map((v,i)=>v+K.drv[i])}):P0,hasD=Object.keys(dv).length>0;T.pk=PK;
 if(PK&&(hasD||K)){if(hasD)T.drv=dv;else delete T.drv;T.sh=[1,-1].map(s=>V(s*PK.sh[0]*ks,PK.sh[1]*ks,PK.sh[2]*ks));T.l1=PK.L1;T.l2=PK.L2;T.hr=PK.HR;T.hd2=V(...PK.hd).multiplyScalar(ks)}else delete T.drv;
 if(GLB.swkart){T.sw=kvwPart(lo,ks);T.kvs=ks}
 const w1=part('wheelR'),wr={},XR=(K?K.rx:.62)*ks,mR=new THREE.Matrix4().makeTranslation(XR,0,0),mL=new THREE.Matrix4().makeRotationY(Math.PI).premultiply(new THREE.Matrix4().makeTranslation(-XR,0,0));
 T.twR=tyreW(w1);T.rx=XR;for(const k in w1){const g=w1[k].index?w1[k].toNonIndexed():w1[k];wr[k]=mergeColor([g.clone().applyMatrix4(mR),g.clone().applyMatrix4(mL)])}T.wr=wr;
 if(K){Object.assign(T,{fx:K.fx*ks,fr:K.fr*ks,fz:K.fz*ks,rr:K.rr*ks,rz:K.rz*ks});T.swP=V(...K.sw).multiplyScalar(ks);T.swQ=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(...K.swN).normalize().negate())}
 // dirección: mangueta (punta de eje, brazo y rótula) que gira con la rueda alrededor del perno, y barras de la columna a la rótula
 const kL=part('knL'),kR=part('knR'),sv=a=>V(...a).multiplyScalar(ks);
 if(K&&K.kp&&K.tr&&Object.keys(kL).length&&Object.keys(kR).length){T.kn={l:kL,r:kR};T.trG={l:part('trL'),r:part('trR')};T.kp={l:sv(K.kp.l),r:sv(K.kp.r)};
  T.tr={l:{a:sv(K.tr.l.a),b:sv(K.tr.l.b)},r:{a:sv(K.tr.r.a),b:sv(K.tr.r.b)}}}else{delete T.kn;delete T.trG;delete T.kp;delete T.tr}
 T.hdP=T.drv||K&&PK?T.hd2:V(0,.16*ks+.645*ds,-.3*ks-.16*ds);T.cam=Object.assign({},T.cam,{cock:T.hdP.clone().add(V(0,.07,.06))});T.glb=1;T.lo=lo;T.kart=1;return T}

/* ---------- decoraciones por auto ---------- */
function liveryTex(c1,c2,seed){return ctex(256,128,(g,w,h)=>{const r=rng(seed),p=seed%4,a=hexs(c1),b=hexs(c2);g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=b;
 if(p===0){g.fillRect(w*.43,0,w*.14,h);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(w*.405,0,w*.012,h);g.fillRect(w*.583,0,w*.012,h)}
 else if(p===1){g.fillRect(0,0,w,h*.2);g.fillRect(w*.2,0,w*.07,h);g.fillRect(w*.73,0,w*.07,h)}
 else if(p===2){g.beginPath();g.moveTo(0,h*.55);g.lineTo(w,h*.25);g.lineTo(w,h*.5);g.lineTo(0,h*.8);g.fill();g.fillRect(w*.47,0,w*.06,h)}
 else{for(let i=0;i<3;i++)g.fillRect(w*(.38+i*.09),0,w*.05,h*(.55+i*.15));g.fillRect(0,h*.88,w,h*.12)}
 g.globalAlpha=.07;for(let i=0;i<40;i++){g.fillStyle=r()<.5?'#000':'#fff';g.fillRect(r()*w,r()*h,r()*30,1)}})}
function helmetTex(c1,c2,seed){return ctex(256,128,(g,w,h)=>{const p=seed%3,a=hexs(c1),b=hexs(c2);g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=b;
 if(p===0){g.fillRect(0,h*.2,w,h*.12);g.fillRect(0,0,w,h*.09);g.fillStyle='#fff';g.fillRect(0,h*.33,w,h*.025)}
 else if(p===1){for(let i=0;i<8;i++){g.beginPath();const x=i*w/8;g.moveTo(x,0);g.lineTo(x+w/16,h*.42);g.lineTo(x+w/8,0);g.fill()}g.fillStyle='#fff';g.fillRect(0,h*.44,w,h*.02)}
 else{g.fillRect(0,0,w,h*.16);g.beginPath();g.arc(w*.25,h*.4,h*.16,0,7);g.arc(w*.75,h*.4,h*.16,0,7);g.fill()}
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,h*.62,w,h*.38)})}
function numTex(n){return ctex(128,80,(g,w,h)=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,w,h);g.fillStyle='#111';g.font='700 55px '+FD;g.fontStretch='semi-expanded';g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2,h/2+3)})}
const blobM=new THREE.MeshBasicMaterial({map:texBlob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
// huella de contacto por plantilla: oscurece bajo cada neumático (donde apoya) y bajo el piso, en lugar de una mancha redonda
// que se desvanecía justo donde están las ruedas (el auto parecía flotar). Misma malla y mismo programa de sombreado que antes: sin costo extra.
const FOOT={};
function tyreW(p){let mn=1e9,mx=-1e9;for(const k in p){const g=p[k];if(!g||!g.attributes||!g.attributes.position)continue;if(!g.boundingBox)g.computeBoundingBox();mn=Math.min(mn,g.boundingBox.min.x);mx=Math.max(mx,g.boundingBox.max.x)}return mx>mn?mx-mn:0}
function footMat(T){const isK=T.type==='kart',rx=T.rx||T.fx,twF=T.twF||(isK?.13:.3),twR=T.twR||(isK?.19:.4),mg=SMB.ok?isK?.6:1:isK?.32:.5,
 L=T.len||T.blob[1],Wd=T.width||T.blob[0],bw=Wd+2*mg,bl=L+2*mg,
 key=[bw,bl,T.fx,T.fz,rx,T.rz,twF,twR,T.fr,T.rr].map(v=>(+v).toFixed(3)).join(',');if(FOOT[key])return FOOT[key];
 const W=128,H=256,sx=W/bw,sy=H/bl,mn=Math.min(sx,sy),mx=x=>(x/bw+.5)*W,my=z=>(z/bl+.5)*H;
 const tex=ctex(W,H,g=>{
  const ell=(cx,cz,ax,az,a,mid)=>{g.save();g.translate(mx(cx),my(cz));g.scale(ax*sx,az*sy);const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,`rgba(0,0,0,${a})`);r.addColorStop(.5,`rgba(0,0,0,${a*mid})`);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();g.restore()};
  // rectángulo difuso: se dibuja fuera del lienzo y queda solo su sombra corrida, que sale borrosa
  const rect=(x0,x1,z0,z1,a,blur)=>{g.save();g.shadowColor=`rgba(0,0,0,${a})`;g.shadowBlur=blur*2*mn;g.shadowOffsetX=W*4;g.fillStyle='#000';g.fillRect(mx(x0)-W*4,my(z0),mx(x1)-mx(x0),my(z1)-my(z0));g.restore()};
  const xo=Math.max(T.fx+twF/2,rx+twR/2),zr=T.rz-T.rr,zf=T.fz+T.fr,xi=Math.min(T.fx-twF/2,rx-twR/2);
  // contorno del auto: oscuro hasta el borde de las ruedas y se apaga unos 25 cm afuera, que es lo que se ve alrededor del auto
  if(isK){rect(-xo-.04,xo+.04,-L*.46,L*.54,.75,.12);rect(-xi,xi,zr,zf,.55,.07)}
  // fórmula: contorno, fondo plano entre los ejes y alerón delantero
  else{rect(-xo,xo,zr-.25,zf+.55,.7,.18);rect(-Math.min(T.fx,rx)*.92,Math.min(T.fx,rx)*.92,T.rz-.1,T.fz-T.fr*1.2,.6,.12);rect(-(T.fx+twF*.4),T.fx+twF*.4,T.fz+T.fr*.9,T.fz+T.fr*2.3,.4,.12)}
  // neumáticos: medialuna oscura en el apoyo que asoma a los costados de la goma, y un aro más suave
  for(const[x,z,tw,r]of[[T.fx,T.fz,twF,T.fr],[-T.fx,T.fz,twF,T.fr],[rx,T.rz,twR,T.rr],[-rx,T.rz,twR,T.rr]]){ell(x,z,tw*.5+(isK?.11:.22),r+(isK?.09:.18),.7,.5);ell(x,z,tw*.5+(isK?.04:.08),r*.6+(isK?.025:.05),1,.85)}
 },false,false);
 // con sombras del sol encendidas (Media o más) la mancha de contacto se suma a la sombra real: va más suave para no apilar negro
 const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:S.set.q<3?.8:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});m.userData.sz=[bw,bl];if(SMB.ok){m.opacity=.97;smbFoot(m,T)}return FOOT[key]=m}
// luz de borde: un brillo frío en los contornos de la carrocería que la separa del asfalto en la pantalla chica,
// sobre todo de noche. Un solo uniforme para todos los autos: el cuadro lo ajusta según la hora y lo apaga en el estudio
const RIM={value:new THREE.Color(0,0,0)};
// calidad en vivo: los materiales con barniz (marcados con userData.cc al crearlos) pasan de Physical (Media o más) a Standard (Baja) y vuelven,
// en el mismo auto: no se rehace el modelo, así se conservan daños, neumáticos y el resto de su estado
function vehQuality(m){if(!m||!m.g)return;const hi=S.set.q<3,rep=new Map(),P0=THREE.Material.prototype.customProgramCacheKey;
 const sw=x=>{const cc=x&&x.userData?x.userData.cc:undefined;if(cc===undefined||!!x.isMeshPhysicalMaterial===hi)return x;let n=rep.get(x);
  if(!n){n=hi?new THREE.MeshPhysicalMaterial():new THREE.MeshStandardMaterial();THREE.MeshStandardMaterial.prototype.copy.call(n,x);
   if(hi){n.defines={STANDARD:'',PHYSICAL:'',AUTO:''};n.clearcoat=1;n.clearcoatRoughness=cc}n.onBeforeCompile=x.onBeforeCompile;if(x.customProgramCacheKey!==P0)n.customProgramCacheKey=x.customProgramCacheKey;rep.set(x,n)}return n};
 m.g.traverse(o=>{if(o.isMesh&&o.material)o.material=Array.isArray(o.material)?o.material.map(sw):sw(o.material)});
 if(rep.size){if(m.M)for(const k in m.M){const v=m.M[k];if(rep.has(v))m.M[k]=rep.get(v)}rep.forEach((n,x)=>x.dispose())}
 // los calcos: en Baja se guardan y vuelve la marca que trae el modelo
 if(typeof calPone==='function'&&m.c1!==undefined){if(!m.cal&&hi){calPone(m,m.ci,m.c1);if(m.cal)vehIbl(m.cal.material)}if(m.cal){for(const e of[m.cal,m.calA,m.calT])if(e)e.visible=hi;for(const c of m.b.children)if(c.name==='spon1'||c.name==='spon2')c.visible=!hi}}}
function rimify(m){m.onBeforeCompile=sh=>{sh.uniforms.uRim=RIM;sh.fragmentShader='uniform vec3 uRim;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float rf=1.0-saturate(dot(normalize(normal),normalize(vViewPosition)));totalEmissiveRadiance+=uRim*rf*rf*rf;}')};
 m.customProgramCacheKey=()=>'rim';return m}
function rimUpd(){const st=window.stuScene&&stuScene()!==scene;let v=0;if(!st&&trk)v=[.05,.04,.1,.1][trk.tod|0]*(S.set.q===3?1:.25)||0;/* en Ultra los contornos los dibujan los reflejos */RIM.value.setRGB(v*.85,v*.92,v)}
function vehMats(c1,c2,num,seed){const hi=S.set.q<3,Ph=function(o){const m=new(hi?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)(o);m.userData.cc=.04;m.userData.paint=1;return m},cc=hi?{clearcoat:1,clearcoatRoughness:.04}:{};
 const liv=liveryTex(c1,c2,seed),hel=helmetTex(c2,c1,seed>>3),nt=numTex(num);
 const sc=C(c1);if(sc.r+sc.g+sc.b>2.2)sc.multiplyScalar(.75);
 return{atlas:atlasMat,paint:rimify(new Ph(Object.assign({map:liv,roughness:.3,metalness:0},cc))),paint2:rimify(new Ph(Object.assign({color:C(c2),roughness:.32,metalness:0},cc))),
  suit:new THREE.MeshStandardMaterial({color:sc,roughness:.8}),helm:new Ph(Object.assign({map:hel,roughness:.25,metalness:0},cc)),num:new THREE.MeshStandardMaterial({map:nt,roughness:.5}),_tex:[liv,hel,nt]}}
function glbMats(M,c1,c2,num,seed,lo,kart,pil){const hi=S.set.q<3&&!lo,Ph=function(o){const m=new(hi?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)(o);if(!lo)m.userData.cc=.04;m.userData.paint=1;return m},cc=hi?{clearcoat:1,clearcoatRoughness:.04}:{},vc={vertexColors:true};
 M.paint.dispose();M.paint2.dispose();M.num.dispose();M._tex[0].dispose();M._tex[2].dispose();
 const liv=(kart?liveryTexK:liveryTexF)(c1,c2,seed),nt=numTexF(num);M._tex[0]=liv;M._tex[2]=nt;
 M.paint=rimify(new Ph(Object.assign({map:liv,roughness:hi?.3:.24,metalness:0,envMapIntensity:1},cc,vc)));M.paint2=rimify(new Ph(Object.assign({color:C(c2),roughness:hi?.32:.26,metalness:0,envMapIntensity:1},cc,vc)));
 M.num=new THREE.MeshStandardMaterial({map:nt,transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false,vertexColors:true});
 const hp=i=>HPAL[(i|0)%HPAL.length][0],hc=C(pil?hp(pil.h1):seed%2?c1:0xeeeeef);if(pil){M.suit.color.copy(C(hp(pil.suit)));M.hstripe=new Ph(Object.assign({color:C(hp(pil.h2??0)),roughness:.26,metalness:0},cc,vc));const v=VISP[(pil.vis|0)%VISP.length];M.visor=new THREE.MeshStandardMaterial({color:LC(...v[1]),roughness:v[2],metalness:v[3],vertexColors:true})}M.helmet=new Ph(Object.assign({color:hc,roughness:.22,metalness:0},cc,vc));M.vc=vcMat;M.suitb=new THREE.MeshStandardMaterial({color:M.suit.color,roughness:.78,vertexColors:true});return M}
function makeVehicle(ci,c1,c2,num,seed,lo,pil){
 const T=tpl(ci,lo),M=vehMats(c1,c2,num,seed),g=new THREE.Group(),b=new THREE.Group();g.add(b);if(T.glb)glbMats(M,c1,c2,num,seed,T.lo,!!T.kart,pil);
 // chapa usada (chapa.js): la misma cuenta para toda la pintura de este auto
 if(T.glb){const f=T.type==='f',su={su:{value:new THREE.Vector4(0,0,(seed*.37)%1,1)},ch:T.ch||(T.ch={value:f?new THREE.Vector4(T.fz,T.rz,T.noseZ||9,.10):new THREE.Vector4(T.fz*1.9,T.rz*1.9,9,-1)}),jun:f};M.su=su.su;for(const k of['paint','paint2','num'])if(M[k])M[k].userData.su=su}
 if(T.glb&&T.type!=='kart'){M.tail=gmat('tail').clone();M.tail.emissive=new THREE.Color(1,.06,.02);M.tail.emissiveIntensity=0}
 const mk=(geos,par,cast=true,rm)=>{for(const k in geos){const m=new THREE.Mesh(geos[k],(rm&&M[rm[k]])||M[k]||gmat(k,['tyreY','tyreR','tyreW'][ci%3]));if(k==='num'||k==='spon1'||k==='spon2'||k==='tyreTxt')m.renderOrder=1;m.name=k;m.castShadow=cast;m.receiveShadow=true;par.add(m)}};
 const PK2=T.type==='kart'&&T.glb&&kDrv(T)&&DRVK[CATS[ci].id];if(PK2)kFit(T,ci,kDrv(T));
 mk(T.stat,b);let drvM=null;if(T.drv&&!PK2){const n0=b.children.length;mk(T.drv,b);drvM=b.children.slice(n0)}
 let nose=null;if(T.nose&&Object.keys(T.nose).length){nose=new THREE.Group();nose.position.set(0,.22,T.noseZ);const ni=new THREE.Group();ni.position.set(0,-.22,-T.noseZ);mk(T.nose,ni);nose.add(ni);b.add(nose)}
 // ruedas delanteras: con mangueta, la rueda y la punta de eje giran juntas alrededor del perno (arco de un kart real)
 const RU=window.rueArma?rueArma(T,ci):null,fw=[];for(const s of[1,-1]){const sd=s>0?'l':'r',kp=T.kp&&T.kp[sd],pv=new THREE.Group(),w=new THREE.Group();if(!RU)mk(T.wf,w);if(s<0)w.rotation.y=Math.PI;
  if(kp){pv.position.set(kp.x,T.fr,kp.z);w.position.set(s*T.fx-kp.x,0,T.fz-kp.z);const kn=new THREE.Group();kn.position.set(-kp.x,-T.fr,-kp.z);mk(T.kn[sd],kn);pv.add(kn)}
  else pv.position.set(s*T.fx,T.fr,T.fz);pv.add(w);g.add(pv);fw.push({pv,w})}
 let tie=null;if(T.tr){tie=[];for(const sd of['l','r']){const{a,b}=T.tr[sd],d0=b.clone().sub(a),tg=new THREE.Group(),ti=new THREE.Group(),t2=new THREE.Group();
  tg.position.copy(a);ti.quaternion.setFromUnitVectors(V(1,0,0),d0.clone().normalize()).invert();t2.position.copy(a).negate();mk(T.trG[sd],t2);ti.add(t2);tg.add(ti);g.add(tg);tie.push({tg,a,b,kp:T.kp[sd],L:d0.length()})}}
 const rw=new THREE.Group();rw.position.set(0,T.rr,T.rz);if(!RU)mk(T.wr,rw);g.add(rw);
 const sw=new THREE.Group();sw.position.copy(T.swP);sw.quaternion.copy(T.swQ);const swi=new THREE.Group();sw.add(swi);mk(T.sw,swi,false);b.add(sw);
 const hd=new THREE.Group();hd.position.copy(T.hdP);
 // fórmula: conductor nuevo. Jugador (completo): con esqueleto, brazos y manos en el volante; rivales, fantasma y hangar: casco y HANS fijos
 const FD=!PK2&&T.type==='f'&&T.glb,drv=FD&&!T.lo?drfRig(T,M,b,hd,ci,c2):null,dst=FD&&T.lo?drfStatic(T,ci):null;
 // rivales, fantasma y hangar: cuerpo fijo con las manos en el volante, que va en el lugar exacto de esa postura (por eso no gira)
 if(dst){sw.position.copy(dst.wp);sw.quaternion.copy(dst.wq);M.drvb=drvMat(M.suitb.color,c2);mk(dst.hd,hd,true,{paint2:'hstripe'});const hg=new THREE.Group();Object.defineProperty(hg,'visible',{get:()=>hd.visible,set(){}});mk(dst.b,hg,false);b.add(hg)}
 else if(!PK2&&!drv)mk(PIL&&T.type!=='kart'&&T.glb?pilHead(T,ci):T.head,hd,true,{paint2:'hstripe'});b.add(hd);
 let arms=null,pk=null;if(PK2){arms=[];pk=pilKart(T,ci,M,c2,b,hd)}else if(T.type==='kart'){arms=[];const A=T.armG;for(let i=0;i<2;i++){let u,f,h;
  if(A){u=new THREE.Group();f=new THREE.Group();h=new THREE.Group();mk(A.u,u);mk(A.f,f);mk(A.h,h,false);h.scale.x=i?-1:1;if(T.hr)u.scale.x=f.scale.x=h.scale.x}
  else{u=new THREE.Mesh(T.armU,M.suit);f=new THREE.Mesh(T.armF,M.suit);h=new THREE.Mesh(T.hand,atlasMat);u.castShadow=f.castShadow=true}
  b.add(u,f,h);arms.push({u,f,h,s:i?-1:1,g:!!A})}}
 let flap=null;if(T.flap){flap=new THREE.Group();flap.position.copy(T.flapP);mk(T.flap,flap);flap.rotation.x=T.flapC??.55;b.add(flap)}
 const sh=new THREE.Mesh(G('blob',()=>new THREE.PlaneGeometry(1,1)),footMat(T));sh.rotation.x=-Math.PI/2;sh.scale.set(...sh.material.userData.sz,1);sh.position.y=.006;sh.userData.blob=1;sh.name='foot';g.add(sh);
 const m={g,b,fw,rw,sw:swi,swo:sw,hd,arms,flap,nose,M,T,ci,pil:pk,drvM,drv,tie,fijo:!!dst};if(RU)rueMonta(m,T,ci,mk);if(arms)poseArms(m,0);kTie(m,0,0);
 if(typeof calPone==='function')calPone(m,ci,c1);
 // todos los materiales del auto con el relleno corregido (los compartidos se marcan una sola vez)
 g.traverse(o=>{if(o.isMesh&&o.material)[].concat(o.material).forEach(vehIbl)});for(const k in M)if(M[k]&&M[k].isMaterial)vehIbl(M[k]);return m}
// barras de dirección: la punta de la columna queda fija y la de la rótula gira con la mangueta alrededor del perno (vertical)
const _tq=new THREE.Vector3(),_tY=new THREE.Vector3(0,1,0),_tX=new THREE.Vector3(1,0,0);
function kTie(m,sl,sr){if(!m.tie)return;for(const t of m.tie){_tq.copy(t.b).sub(t.kp).applyAxisAngle(_tY,t.kp.x>0?sl:sr).add(t.kp).sub(t.a);const L=_tq.length();t.tg.quaternion.setFromUnitVectors(_tX,_tq.multiplyScalar(1/L));t.tg.scale.x=L/t.L}}
/* ================= kit de cabina (solo el auto del jugador, solo en las cámaras a bordo) =================
   En los fórmula el piloto es solo el casco: para la cabina y la cámara T se suman guantes en el aro, antebrazos con el color del buzo
   y una pantalla viva en el volante (luces de cambio, marcha y velocidad), como las tomas a bordo de televisión. Se dibuja solo a bordo. */
const _ck1=V(),_ck2=V(),_ckU=V(0,1,0);
let CKM=null;function ckMats(){if(CKM)return CKM;
 const cb=()=>new THREE.MeshStandardMaterial(Object.assign({roughness:.44,metalness:0,normalScale:new THREE.Vector2(.5,.5)},volCarb()));
 const S=(c,r,mt)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt||0});
 return CKM={cf:cb(),rb:S(0x1c1d20,.93),al:S(0xa9aeb6,.32,.85),vcf:volImp(cb()),vrb:volImp(S(C(0x26282c),.88)),val:volImp(S(C(0xc3c8cf),.34,.9)),vbtn:volImp(S(0xffffff,.42)),   // v…: piezas del volante real, con la gráfica impresa
  glove:new THREE.MeshStandardMaterial({color:0xe4e6ea,roughness:.78}),gdk:S(0x2a2d33,.85),tub:new THREE.MeshStandardMaterial({color:0x0f1013,roughness:.75,side:THREE.BackSide}),btn:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,emissive:0x1a1a1a})}}
// botones y perillas (colores de volante real) y aros de color de las perillas
const CKB=[0xff3b24,0x2f7bff,0xf2c230,0x33e07a,0xf4f5f7,0xff8a1a,0xb04cff,0x1fd1e0],CKR=[0xf2c230,0xf4f5f7,0xff3b24,0x2f7bff];
// volante de fórmula (27 cm de lado a lado, como los reales): placa de carbono con mentón para las perillas
function ckBodyGeo(){return G('ckBody2',()=>{const sh=new THREE.Shape();
 sh.moveTo(-.062,-.064);sh.lineTo(.062,-.064);sh.quadraticCurveTo(.08,-.064,.086,-.046);sh.lineTo(.097,-.03);sh.lineTo(.097,.036);sh.quadraticCurveTo(.094,.052,.07,.058);
 sh.quadraticCurveTo(0,.068,-.07,.058);sh.quadraticCurveTo(-.094,.052,-.097,.036);sh.lineTo(-.097,-.03);sh.lineTo(-.086,-.046);sh.quadraticCurveTo(-.08,-.064,-.062,-.064);
 const g=new THREE.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:10});g.translate(0,0,-.011);
 const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*16,p.getY(i)*16);return g})}
// empuñadura con forma de mano (más gruesa al medio), de goma
const ckGripGeo=()=>G('ckGrip2',()=>new THREE.LatheGeometry([[0,-.068],[.014,-.067],[.02,-.058],[.023,-.03],[.025,0],[.024,.03],[.02,.055],[.013,.064],[0,.066]].map(([r,y])=>new THREE.Vector2(r,y)),16));
// recorte del habitáculo: el modelo tiene una pared negra a la altura de las rodillas que, desde los ojos, tapaba la mitad
// de abajo del volante y los antebrazos. Para la vista de cabina se usa una copia de esas mallas sin los triángulos de ese hueco.
function ckCarve(m,skip){const T=m.T,out=[],v=new THREE.Vector3(),c=new THREE.Vector3(),M=new THREE.Matrix4();m.g.updateMatrixWorld(true);const ib=new THREE.Matrix4().copy(m.b.matrixWorld).invert();
 const inBox=p=>Math.abs(p.x)<.25&&p.z>T.swP.z-.38&&p.z<T.swP.z+.05&&p.y>T.swP.y-.22&&p.y<T.swP.y+.055;
 m.b.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible||!o.material.color||o.material.map)return;const mc=o.material.color;if(mc.r+mc.g+mc.b>.06)return;for(let q=o;q&&q!==m.b;q=q.parent)if(skip.includes(q))return;
  const ge=o.geometry,pa=ge.attributes.position;if(!pa)return;M.multiplyMatrices(ib,o.matrixWorld);
  const dn=pa.normalized?(pa.array instanceof Int16Array?32767:pa.array instanceof Int8Array?127:pa.array instanceof Uint16Array?65535:pa.array instanceof Uint8Array?255:1):1;
  const P=i=>v.fromBufferAttribute(pa,i).multiplyScalar(1/dn).applyMatrix4(M),idx=ge.index?ge.index.array:null,n=idx?idx.length:pa.count,keep=[];let cut=0;
  for(let t=0;t<n;t+=3){const a=idx?idx[t]:t,b=idx?idx[t+1]:t+1,d=idx?idx[t+2]:t+2;c.copy(P(a)).add(P(b)).add(P(d)).multiplyScalar(1/3);if(inBox(c))cut++;else keep.push(a,b,d)}
  if(!cut)return;const cg=new THREE.BufferGeometry();for(const k in ge.attributes)cg.setAttribute(k,ge.attributes[k]);cg.setIndex(keep);cg.boundingSphere=ge.boundingSphere;
  out.push({o,orig:ge,cut:cg})});return out}
/* Lo que ve el piloto del halo y del borde de la cabina va en carbono mate, como en los autos de verdad: pintado y con brillo encandila, y una barra del
   color del equipo a 30 cm de los ojos se come la vista. El color queda en lo que mira al cielo. Los triángulos de esa zona pasan de la malla pintada a otra
   con el mismo material y un corte por la normal: sale una línea limpia a lo largo del tubo aunque los triángulos sean grandes. Solo existe a bordo */
function ckDentroM(p,n9,b9){const m=p.clone();m.userData=p.userData;m.defines=Object.assign({},p.defines);/* clone() los pierde */m.onBeforeCompile=function(s,r){p.onBeforeCompile.call(this,s,r);Object.assign(s.uniforms,{uNb:{value:n9},uMb:{value:b9},tCb:{value:volCarb().map}});
  s.vertexShader='uniform mat3 uNb;uniform mat4 uMb;varying vec3 vNb,vPb;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvNb=uNb*objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPb=(uMb*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vNb,vPb;uniform sampler2D tCb;float cDe=0.;\n'+s.fragmentShader.replace('#include <color_fragment>',`vec3 cPi=diffuseColor.rgb;
  #include <color_fragment>
  {vec3 nb=normalize(vNb),an=abs(nb);float w=max(fwidth(nb.y)*1.2,.006);cDe=1.-smoothstep(.60-w,.60+w,nb.y);
   vec2 q=an.y>an.x&&an.y>an.z?vPb.xz:an.x>an.z?vPb.zy:vPb.xy;vec3 cb=mapTexelToLinear(texture2D(tCb,q*42.)).rgb;float ao=clamp(dot(diffuseColor.rgb,vec3(1.))/max(dot(cPi,vec3(1.)),.001),0.,1.);
   /* filete claro donde termina la pintura */float fi=smoothstep(.60-w*3.-.05,.60-w-.03,nb.y)*(1.-smoothstep(.60-w-.03,.60-w,nb.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,(cb*1.25+.004+fi*.02)*mix(.55,1.,ao),cDe);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.58,cDe);').replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
  #ifdef CLEARCOAT
  material.clearcoat*=1.-.88*cDe;material.clearcoatRoughness=mix(material.clearcoatRoughness,.34,cDe);
  #endif`)};
 const k0=p.customProgramCacheKey;m.customProgramCacheKey=function(){return k0.call(this)+'|dentro'};return m}
function ckDentro(m){const T=m.T,out=[],P=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),M=new THREE.Matrix4(),N9=new THREE.Matrix3(),Y=T.swP.y,Z=T.swP.z;m.g.updateMatrixWorld(true);const ib=new THREE.Matrix4().copy(m.b.matrixWorld).invert();
 const den=a=>a.normalized?(a.array instanceof Int16Array?32767:a.array instanceof Int8Array?127:a.array instanceof Uint16Array?65535:a.array instanceof Uint8Array?255:1):1;
 const va=()=>{const x=Math.abs(c.x),z=c.z-Z,y=c.y-Y;if(x>.42||z<-.66||z>.33||y<-.15||y>.32)return false;
  if(y>.15||y>.095&&x>.235&&z<-.28)return true;// el aro y los brazos del halo
  if(x<.06&&y>.05&&z>-.02)return true;// el parante
  return x<.205&&z<.28&&y<.09&&(n.x*Math.sign(c.x)<-.3||n.z<-.3)};// la cara de adentro del borde
 m.b.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible||Array.isArray(o.material)||o.material!==m.M.paint&&o.material!==m.M.paint2)return;for(let q=o;q&&q!==m.b;q=q.parent)if(q===m.hd||q===m.swo)return;
  const ge=o.geometry,pa=ge.attributes.position,na=ge.attributes.normal;if(!pa||!na||ge.morphAttributes&&ge.morphAttributes.position)return;M.multiplyMatrices(ib,o.matrixWorld);N9.getNormalMatrix(M);
  const dp=1/den(pa),dn=1/den(na),idx=ge.index?ge.index.array:null,nt=idx?idx.length:pa.count,a=[],b=[];
  for(let t=0;t<nt;t+=3){c.set(0,0,0);n.set(0,0,0);const I=idx?[idx[t],idx[t+1],idx[t+2]]:[t,t+1,t+2];for(const i of I){c.add(P.fromBufferAttribute(pa,i).multiplyScalar(dp).applyMatrix4(M));n.add(P.fromBufferAttribute(na,i).multiplyScalar(dn).applyMatrix3(N9).normalize())}
   c.multiplyScalar(1/3);n.normalize();(va()?b:a).push(I[0],I[1],I[2])}
  if(!b.length)return;const sub=l=>{const g=new THREE.BufferGeometry();for(const k in ge.attributes)g.setAttribute(k,ge.attributes[k]);g.setIndex(l);g.boundingSphere=ge.boundingSphere;return g};
  const mt=ckDentroM(o.material,N9.clone(),M.clone()),ni=new THREE.Mesh(sub(b),mt);ni.visible=false;ni.castShadow=false;ni.receiveShadow=o.receiveShadow;ni.renderOrder=o.renderOrder;ni.matrixAutoUpdate=o.matrixAutoUpdate;ni.matrix.copy(o.matrix);ni.position.copy(o.position);ni.quaternion.copy(o.quaternion);ni.scale.copy(o.scale);o.parent.add(ni);out.push({o,orig:ge,cut:sub(a),ni})});return out}
/* almohadilla del borde de la cabina (en los autos de verdad es una espuma forrada que rodea al piloto): tira redondeada a cada lado, con su costura.
   Contorno medido en el modelo: metros desde el volante hacia adelante, medio ancho libre y altura del borde */
const CKLB=.1735,CKAL=[[.115,CKLB,.030],[.06,CKLB,.0335],[0,CKLB,.0325],[-.06,CKLB,.0285],[-.12,CKLB,.0235],[-.18,.170,.020],[-.24,.169,.019],[-.31,.170,.019]];
// espesor de la almohadilla: entera al lado de los codos y apenas un forro a la altura de las manos, donde los puños giran con el volante
const ckBul=z=>{const t=clamp((z+.25)/.1,0,1);return 1-.78*t*t*(3-2*t)};
// labio del borde de la cabina a la altura de las manos: se abre hasta CKLB (en el modelo deja 153 a 159 mm por lado y los puños lo tocaban al girar).
// Lo de afuera y lo de abajo quedan en su lugar. Se puede repetir sobre la misma malla: si ya está abierto, no cambia nada
function ckLabio(m,ref){m.g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(ref.matrixWorld).invert(),M=new THREE.Matrix4(),B=new THREE.Matrix4(),v=V(),sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},L=[],ya=new Set();let w0=1,nP=0;
 m.g.traverse(o=>{if(o.isMesh&&o.name==='paint')nP=Math.max(nP,o.geometry.attributes.position.count)});
 m.g.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o===ref)return;for(let q=o;q&&q!==m.g;q=q.parent)if(q===m.sw||(m.drv&&q===m.drv.P)||q.userData.kit)return;const a=o.geometry.attributes.position;const mn=o.name;if(!a||a.isInterleavedBufferAttribute||ya.has(a)||!(mn==='paint'||mn==='black'||!mn&&a.count===nP))return;ya.add(a);M.multiplyMatrices(inv,o.matrixWorld);const I=[];
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);const x=Math.abs(v.x);if(x>.14&&x<.2&&v.z>-.22&&v.z<.17&&v.y>-.06&&v.y<.075){I.push(i);if(v.y<.025&&v.y>-.02&&v.z>-.08&&v.z<.05)w0=Math.min(w0,x)}}if(I.length)L.push([a,I,M.clone()])});
 const d=CKLB-w0;if(d<.001||d>.03)return;
 for(const[a,I,T]of L){B.copy(T).invert();for(const i of I){v.fromBufferAttribute(a,i).applyMatrix4(T);const x=Math.abs(v.x),w=(1-sm((x-w0-.004)/(.196-w0)))*sm((v.z+.22)/.08)*sm((.17-v.z)/.07)*sm((.075-v.y)/.03);if(w>0){v.x+=Math.sign(v.x)*d*w;v.applyMatrix4(B);a.setXYZ(i,v.x,v.y,v.z)}}a.needsUpdate=true}}
function ckAlmoTex(){if(CKM.at)return CKM.at;const W=256,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),r=rng(77);g.fillStyle='#23262b';g.fillRect(0,0,W,H);
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const v=((x>>1)+(y>>1)&1?10:-6)+(r()-.5)*12;g.fillStyle=v>0?`rgba(255,255,255,${v/330})`:`rgba(0,0,0,${-v/60})`;g.fillRect(x,y,2,2)}
 const L=(y,a,w,c)=>{g.fillStyle=c||`rgba(0,0,0,${a})`;g.fillRect(0,y,W,w)};L(43,.62,3);L(46,0,1,'rgba(255,255,255,.10)');L(40,.22,3);L(49,.18,4);
 for(const y of[35,53])for(let x=3;x<W;x+=16){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x-1,y+1,12,3);g.fillStyle='#aab0b8';g.fillRect(x,y,10,2)}
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return CKM.at=t}
function ckAlmoGeo(){return G('ckAlmo',()=>{const S=[[-.006,-.001],[.006,.0035],[.016,.0025],[.0235,-.004],[.0275,-.0135],[.0285,-.028],[.0270,-.044],[.0215,-.057],[.0110,-.064],[-.006,-.066]],V0=[0];for(let i=1;i<S.length;i++)V0.push(V0[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]));
 const p=[],u=[],ix=[],c=new THREE.CatmullRomCurve3(CKAL.map(([z,x,y])=>new THREE.Vector3(x,y,z))),n=22,m=S.length,LL=c.getLength();
 for(const s of[1,-1]){const B=p.length/3;for(let i=0;i<=n;i++){const t=i/n,q=c.getPoint(t),d=c.getTangent(t),h=Math.hypot(d.x,d.z),nx=d.z/h,nz=-d.x/h,k=Math.pow(Math.min(1,Math.min(t,1-t)*n/1.6),.5),bz=ckBul(q.z);// nx,nz: hacia adentro de la cabina; k: puntas redondeadas
   for(let j=0;j<m;j++){const a=S[j][0]*k*(S[j][0]>0?bz:1)-.004*(1-k),b=S[j][1]*(.35+.65*k)-.012*(1-k);p.push(s*(q.x+nx*a),q.y+b,q.z+nz*a);u.push(t*LL/.052,1-V0[j]/V0[m-1])}}
  for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=B+i*m+j,b=a+1,e=a+m,f=e+1;s>0?ix.push(a,e,b,b,e,f):ix.push(a,b,e,b,f,e)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g})}
// volante real para la vista a bordo (swk): geometría en el marco del volante, cargada una vez y compartida (no se libera con cada auto)
let SWKD=null;function swkData(){if(SWKD)return SWKD;const sc=GLB.swk;if(!sc)return null;let x=null;const ms=[];sc.updateMatrixWorld(true);
 sc.traverse(o=>{if(o.userData&&o.userData.swk)x=o.userData.swk;if(o.isMesh){const q=o.geometry.clone();q.applyMatrix4(o.matrixWorld);const n=o.material.name,uv=q.attributes.uv;
  if(n==='cf'&&uv){for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2.5,uv.getY(i)*2.5)}ms.push({q,n})}});   // trama del carbono de unos 4 mm, como la real
 return x&&ms.length?SWKD={ms,x}:null}
function cockKit(m){const T=m.T;if(T.kvs&&!m.kd)kartDash(m);if(T.type!=='f'||m.ck)return;const g=new THREE.Group();g.visible=false;
 const K=ckMats(),glove=K.glove,arm=m.M.suit||m.M.suitb||K.gdk,parts=[],put=(geo,mat,x,y,z,rx,ry,rz,sx,sy,sz,col)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);if(sx)o.scale.set(sx,sy,sz);if(col!==undefined)o.userData.c=col;parts.push(o);return o};
 // volante real (swk) si está cargado; si no, el armado acá. Las empuñaduras quedan a la misma altura y profundidad que las del armado,
 // así guantes, antebrazos y cámara no cambian; solo se separan al ancho del volante real
 // con el conductor nuevo (m.drv) el volante real queda siempre a la vista, donde lo agarran sus manos, y gira sobre su propio eje (whs)
 const SK=swkData(),DV=!!(m.drv&&SK),wh=new THREE.Group(),whs=DV?new THREE.Group():wh;if(DV)wh.add(whs);wh.visible=DV;let GX=.118,sw0,nw=null;const GY=-.002,GZ=.001;
 if(SK){const g0=SK.x.grip;nw=new THREE.Group();nw.position.set(0,GY-g0[1],GZ-g0[2]);for(const{q,n}of SK.ms)nw.add(new THREE.Mesh(q,K['v'+n]||K.vcf));whs.add(nw);GX=g0[0];
  sw0={w:SK.x.scrW-.003,h:SK.x.scrH-.003,p:V(0,SK.x.scr[1]+nw.position.y,SK.x.scr[2]+nw.position.z-.0003)}}
 else{wh.add(new THREE.Mesh(ckBodyGeo(),K.cf));
 // levas de cambio detrás del volante (asoman a los costados) y empuñaduras
 for(const sx of[1,-1]){put(G('ckPad',()=>new THREE.BoxGeometry(.05,.075,.004)),K.cf,sx*.083,.022,.022,0,0,sx*.12);put(ckGripGeo(),K.rb,sx*.118,-.002,.001,0,0,sx*.06)}
 // botones: dos columnas por lado, redondos y rectangulares
 const BR=G('ckBtnR',()=>new THREE.CylinderGeometry(.0062,.0062,.007,12).rotateX(Math.PI/2)),BQ=G('ckBtnQ',()=>new THREE.BoxGeometry(.013,.0085,.006));
 [[.056,.036,0],[.076,.024,1],[.056,.012,2],[.076,0,3],[.058,-.014,4],[.078,-.026,5]].forEach(([x,y,i],j)=>{for(const sx of[1,-1])put(j%3===2?BQ:BR,K.btn,sx*x,y,-.016,0,0,0,0,0,0,CKB[(i+(sx<0?4:0))%CKB.length])});
 // perillas: cuatro abajo en el mentón y dos arriba, cada una con su aro de color
 const KN=G('ckKnob',()=>new THREE.CylinderGeometry(.0085,.0095,.012,16).rotateX(Math.PI/2)),RG=G('ckRing',()=>new THREE.TorusGeometry(.0098,.0016,6,18));
 [[-.045,-.048],[-.015,-.05],[.015,-.05],[.045,-.048],[-.075,.042],[.075,.042]].forEach(([x,y],i)=>{put(KN,K.al,x,y,-.019);put(RG,K.btn,x,y,-.0155,0,0,0,0,0,0,CKR[i%4])});
 // marco oscuro de la pantalla
 put(G('ckBez',()=>new THREE.BoxGeometry(.084,.062,.004)),K.gdk,0,.004,-.0145);sw0={w:.078,h:.057,p:V(0,.004,-.0168)}}
 // pantalla viva y leds de cambio (volante.js): con el volante real van en su marco; con el armado acá, los leds quedan arriba de la pantalla
 const vp=SK?volPanel({w:sw0.w,h:sw0.h,p:V(0,SK.x.scr[1],SK.x.scr[2]-.0003)},{x:.043,y:.088,z:-.0167,dx:.00614,c:.00016},[1,-1].flatMap(q=>[.0786,.0727,.0666].map(y=>[q*.057,y,-.0167])))
  :volPanel({w:sw0.w,h:sw0.h,p:sw0.p},{x:.0357,y:sw0.p.y+sw0.h/2+.0065,z:sw0.p.z,dx:.0051},null);(nw||whs).add(vp.o);
 // guantes blancos: dorso, cuatro dedos que abrazan la empuñadura, pulgar sobre la cara del volante y puño oscuro
 const dx=GX-.118,FG=SK?G('ckFing2',()=>new THREE.TorusGeometry(.019,.0088,8,12,Math.PI*1.25)):G('ckFing',()=>new THREE.TorusGeometry(.0255,.0092,8,12,Math.PI*1.25));
 const hands=[];if(!m.drv)for(const sx of[1,-1]){const h=put(G('ckGlove',()=>new THREE.SphereGeometry(1,16,12)),glove,sx*(.121+dx),.004,-.026,0,0,0,.029,.05,.021);hands.push(new THREE.Vector3(sx*(.124+dx),-.02,-.026));
  for(let f=0;f<4;f++)put(FG,glove,sx*GX,.034-f*.0185,GZ,Math.PI/2,sx>0?-.3:Math.PI*.05,0);
  put(G('ckThumb',()=>new THREE.CylinderGeometry(.009,.01,.036,10)),glove,sx*(.094+dx),.03,-.02,0,sx*.35,Math.PI/2);
  put(G('ckKnuck',()=>new THREE.BoxGeometry(.008,.036,.004)),K.gdk,sx*(.13+dx),.006,-.046,0,sx*-.5,0)}
 // todas las piezas chicas se funden en una malla por material (de ~70 dibujos a 6): en celulares cada dibujo cuesta
 const geos=[],by=new Map();for(const o of parts){o.updateMatrix();let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrix);if(q.attributes.uv2)q.deleteAttribute('uv2');
  if(!q.attributes.uv)q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*2),2));
  if(o.material===K.btn){const cl=new THREE.Color(o.userData.c).convertSRGBToLinear(),n=q.attributes.position.count,A=new Float32Array(n*3);for(let i=0;i<n;i++)cl.toArray(A,i*3);q.setAttribute('color',new THREE.BufferAttribute(A,3))}
  if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(q)}
 for(const[mt,list]of by){const q=mergeColor(list);list.forEach(x=>x.dispose());geos.push(q);whs.add(new THREE.Mesh(q,mt))}
 // el volante del jugador va un poco más cerca del piloto que el del modelo y mira a los ojos (inclinado hacia atrás). Con el conductor
 // nuevo va donde lo agarran sus manos y, como en los autos reales, derecho queda por debajo del borde de la cabina y a 90° la mano
 // de arriba apenas lo pasa
 if(DV){wh.position.set(0,-.085,0);wh.rotation.x=.42;m.swo.add(wh)}else{wh.position.set(0,.03,-.115);wh.rotation.x=.42;m.sw.add(wh)}
 // interior que se ve por el hueco: columna de dirección, tablero bajo con su pantalla apagada y las rodillas del piloto
 // (con el conductor acompañan al volante, que va más bajo y adelante)
 const sp=T.swP,oy=DV?-.1:0,oz=DV?.05:0,iparts=[],iput=(geo,mat,x,y,z,rx,sx,sy,sz)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.x=rx||0;if(sx)o.scale.set(sx,sy,sz);o.updateMatrix();iparts.push([o,mat])};
 // casco interior (piso y paredes, visto desde adentro): el piso del modelo solo se ve desde abajo y por el hueco se veía el suelo
 iput(G('ckTub',()=>new THREE.BoxGeometry(.5,.42,.8)),K.tub,0,sp.y-.17,sp.z-.02);
 iput(G('ckCol',()=>new THREE.CylinderGeometry(.018,.022,.3,12).rotateX(Math.PI/2)),K.al,0,sp.y-.02+oy,sp.z+.12+oz,-.42);
 iput(G('ckDash',()=>new THREE.BoxGeometry(.4,.2,.03)),K.cf,0,sp.y-.06+oy,sp.z+.2+oz,-.25);
 for(const sx of[1,-1]){iput(G('ckKnee',()=>new THREE.SphereGeometry(1,16,12)),arm,sx*.085,sp.y-.13+oy,sp.z+.02+oz,0,.07,.07,.09);
  iput(G('ckThigh',()=>new THREE.CylinderGeometry(.068,.075,.42,14).rotateX(Math.PI/2)),arm,sx*.085,sp.y-.19+oy,sp.z-.18+oz,-.32)}
 const ib=new Map();for(const[o,mt]of iparts){let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrix);if(!q.attributes.uv)q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*2),2));if(!ib.has(mt))ib.set(mt,[]);ib.get(mt).push(q)}
 for(const[mt,list]of ib){const q=mergeColor(list);list.forEach(x=>x.dispose());geos.push(q);g.add(new THREE.Mesh(q,mt))}
 const arms=[];if(!m.drv)for(const sx of[1,-1]){const a=new THREE.Mesh(G('ckArm',()=>new THREE.CylinderGeometry(.027,.037,1,14).translate(0,.5,0)),arm);g.add(a);arms.push({a,s:sx})}
 const carve=ckCarve(m,[m.swo,m.hd,g,m.drv&&m.drv.P].filter(Boolean)).concat(m.M&&m.M.paint?ckDentro(m):[]);
 {const o=new THREE.Mesh(ckAlmoGeo(),K.alm||(K.alm=new THREE.MeshStandardMaterial({map:ckAlmoTex(),roughness:.86})));o.position.set(0,sp.y,sp.z);g.add(o);m.ckAl=o}
 const own=m.sw.children.filter(o=>o!==wh);if(DV)for(const o of own)o.visible=false;
 // la cabina recibe la sombra del auto. A bordo la cabeza no se dibuja, pero su sombra sigue: sin ella, con el sol bajo de atrás el volante se veía dorado
 for(const q of[g,wh])q.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)o.receiveShadow=true});
 {const cs=new THREE.Mesh(G('ckSom',()=>new THREE.SphereGeometry(.14,14,10).scale(1,1.12,1.1)),CKM.som||(CKM.som=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false})));cs.name='som';cs.position.set(0,T.swP.y+.11,T.swP.z-.47);cs.castShadow=true;g.add(cs)}
 g.userData.kit=1;m.b.add(g);m.ck={g,wh,whs,nw:DV?nw:null,dv:DV,vp,hands,arms,geos,carve,t:0,own};if(m.ckAl)ckLabio(m,m.ckAl)}
function cockKitShow(m,on){const c=m.ck;if(!c||c.on===on)return;c.on=on;c.g.visible=on;if(!c.dv){c.wh.visible=on;for(const o of c.own)o.visible=!on}for(const k of c.carve){k.o.geometry=on?k.cut:k.orig;if(k.ni)k.ni.visible=on}}
// antebrazos: del guante a un codo fijo al costado del cuerpo (siguen al aro sin rotar con él)
function cockKitTick(m,k,dt){if(m.kd)return kartTick(m,k,dt);const c=m.ck;if(!c||!c.g.visible&&!c.dv)return;
 for(let i=0;i<c.arms.length;i++){const A=c.arms[i];if(!i)c.wh.updateWorldMatrix(true,false);_ck1.copy(c.hands[i]);c.wh.localToWorld(_ck1);m.b.worldToLocal(_ck1);_ck2.set(A.s*.24,m.T.swP.y-.16,m.T.swP.z-.2);
  const d=Math.max(.05,_ck1.distanceTo(_ck2)-.03);A.a.position.copy(_ck2);A.a.scale.set(1,d,1);A.a.quaternion.setFromUnitVectors(_ckU,_ck1.sub(_ck2).normalize())}
 // pantalla y leds: 30 veces por segundo a bordo; con el conductor el volante se ve también desde afuera, ahí alcanza con 4
 c.t-=dt;if(c.t>0)return;c.t=c.g.visible?1/31:1/4;volTick(c.vp,k)}
// los esqueletos clonados crean su textura de huesos al dibujarse; sin skeleton.dispose() quedan en la GPU una por piloto y por carrera
function disposeVehicle(m){if(m.g)m.g.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)o.skeleton.dispose()});if(m.kd)m.kd.o.geometry.dispose();if(m.ck){m.ck.vp.o.geometry.dispose();m.ck.geos.forEach(q=>q.dispose());m.ck.carve.forEach(k=>{k.o.geometry=k.orig;k.cut.setIndex(null);if(k.ni){k.ni.geometry.setIndex(null);k.ni.material.dispose();if(k.ni.parent)k.ni.parent.remove(k.ni)}})}if(m.mirG)m.mirG.geometry.dispose();if(m.M._sk)m.M._sk.forEach(x=>x.dispose());for(const k of['paint','paint2','suit','helm','num','helmet','suitb','hstripe','visor','tail','drvb'])if(m.M[k])m.M[k].dispose();m.M._tex.forEach(t=>t.dispose())}

/* ================= piloto con esqueleto =================
   Cuerpo base UBC (Quaternius, CC0): el buzo, los guantes y las botas salen de su propia piel, suavizada e inflada; casco "Racing helmet"
   (mizucorp4, CC-BY), reunidos y pesados en Blender. En el kart: postura de manejo, brazos por IK de dos huesos hasta el aro,
   manos que giran con el volante y cabeza que acompaña la curva. En los fórmula solo se ve el casco: reemplaza al anterior. */
let PIL=null,PILL=null,PILP=null;
// respaldo: solo se baja si falta el conductor nuevo (repositorio público, navegadores viejos)
function loadPilot(){if(PILP)return PILP;if(!THREE.GLTFLoader)return PILP=Promise.resolve();GLTFL=GLTFL||new THREE.GLTFLoader();
 const one=(url,set)=>{const done=g=>{try{set(pilPrep(g))}catch(e){console.warn('piloto',e)}};
  const plain=()=>new Promise(res=>GLTFL.load(url+'.json',g=>{done(g);res()},undefined,e=>{console.warn('piloto',e);res()}));
  return !QZ_OK?plain():fetch(url+'.z.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(qzGLB).then(buf=>new Promise((res,rej)=>GLTFL.parse(buf,'models/',g=>{done(g);res()},rej))).catch(()=>plain())};
 // completo para el jugador; liviano (mitad de triángulos) para los rivales y el fantasma
 return PILP=Promise.all([one('models/pilot_k',p=>PIL=p),one('models/pilot_k_lo',p=>PILL=p)])}
function pilPrep(g){const sc=g.scene;sc.updateMatrixWorld(true);
 // casco en reposo (marco del personaje) para los fórmula
 const hel=sc.getObjectByName('helmet'),HG={};hel.traverse(o=>{if(o.isMesh){const q=glbGeo(o);q.applyMatrix4(o.matrixWorld);(HG[o.material.name]=HG[o.material.name]||[]).push(q.index?q.toNonIndexed():q)}});
 for(const k in HG)HG[k]=HG[k].length>1?mergeColor(HG[k]):HG[k][0];
 const hb=new THREE.Box3();for(const k in HG){HG[k].computeBoundingBox();if(k==='helmet')hb.union(HG[k].boundingBox)}
 // postura de manejo (primer cuadro de la acción "seat")
 const clip=g.animations.find(a=>a.name==='seat');if(clip)for(const t of clip.tracks){const[n,pr]=t.name.split('.'),o=sc.getObjectByName(n);if(!o)continue;if(pr==='quaternion')o.quaternion.fromArray(t.values,0);else if(pr==='position')o.position.fromArray(t.values,0)}
 sc.updateMatrixWorld(true);
 const W=n=>sc.getObjectByName(n).getWorldPosition(V()),shm=W('upperarm_l').add(W('upperarm_r')).multiplyScalar(.5),hc=new THREE.Box3().setFromObject(hel).getCenter(V());
 const arm=S=>{const ua=sc.getObjectByName('upperarm_'+S),la=sc.getObjectByName('lowerarm_'+S),ha=sc.getObjectByName('hand_'+S);
  return{S:ua.getWorldPosition(V()),Qc:ua.parent.getWorldQuaternion(new THREE.Quaternion()),qu:ua.quaternion.clone(),ql:la.quaternion.clone(),qh:ha.quaternion.clone(),
   au:la.position.clone().normalize(),al:ha.position.clone().normalize(),l1:la.position.length(),l2:ha.position.length()}};
 const hd=sc.getObjectByName('Head');
 sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}});
 return{sc,HG,hb,shm,hc,arm:{l:arm('l'),r:arm('r')},hq0:hd.quaternion.clone(),hqw:hd.getWorldQuaternion(new THREE.Quaternion()),col:pilCollar(sc)}}
/* cuello del buzo: el modelo deja la nuca abierta en V hasta los omóplatos y desde atrás se veía el cuello y la espalda.
   Un buzo de competición cierra con un cuello alto todo alrededor; este anillo elíptico (medido sobre el cuello del modelo, en su pose de
   referencia) va colgado del hueso del cuello, así acompaña el cuerpo sin deformarse. Base metida dentro de los hombros, ribete arriba. */
function pilCollar(sc){let sk=null;sc.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o.skeleton});const i=sk.bones.findIndex(b=>b.name==='neck_01');if(i<0)return null;
 const inv=sk.boneInverses[i],cz=-.05,N=32;
 const ring=prof=>{const pos=[],idx=[];prof.forEach(([y,rx,rz],r)=>{for(let k=0;k<=N;k++){const a=k/N*Math.PI*2;pos.push(Math.sin(a)*rx,y,cz+Math.cos(a)*rz)}
   if(r)for(let k=0;k<N;k++){const a=(r-1)*(N+1)+k,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.applyMatrix4(inv);g.computeVertexNormals();return g};
 return{main:ring([[1.47,.118,.106],[1.5,.112,.1],[1.55,.1,.09],[1.6,.093,.084],[1.613,.092,.083]]),trim:ring([[1.611,.092,.083],[1.628,.09,.081]])}}
// clon con esqueleto propio (mismo criterio que SkeletonUtils.clone)
function skClone(src){const c=src.clone(),bm={},sm=[];c.traverse(o=>{if(o.isBone)bm[o.name]=o});src.traverse(o=>{if(o.isSkinnedMesh)sm.push(o)});let i=0;
 c.traverse(o=>{if(o.isSkinnedMesh){const s=sm[i++];o.bind(new THREE.Skeleton(s.skeleton.bones.map(b=>bm[b.name]),s.skeleton.boneInverses),s.bindMatrix)}});return c}
// casco nuevo en el lugar del anterior (fórmula): misma altura y centro; conserva el HANS
function pilHead(T,ci){if(T._ph)return T._ph;const hi=glbPart(GLB[CATS[ci].id],'head'),ob=new THREE.Box3();
 if(hi.helmet){hi.helmet.computeBoundingBox();ob.copy(hi.helmet.boundingBox)}else ob.setFromCenterAndSize(V(0,0,0),V(.25,.28,.31));
 const Q=(T.lo&&PILL)||PIL,nb=Q.hb,s=(ob.max.y-ob.min.y)/(nb.max.y-nb.min.y)*1.02,oc=ob.getCenter(V()),nc=nb.getCenter(V());
 const M4=new THREE.Matrix4().makeTranslation(oc.x,oc.y,oc.z).multiply(new THREE.Matrix4().makeScale(s,s,s)).multiply(new THREE.Matrix4().makeTranslation(-nc.x,-nc.y,-nc.z));
 const out={};for(const k in Q.HG)out[k]=Q.HG[k].clone().applyMatrix4(M4);
 if(hi.black){const ob2=hi.black.index?hi.black.toNonIndexed():hi.black;out.black=out.black?mergeColor([out.black,ob2]):ob2}
 return T._ph=T.lo?flatten(out,'tyreY'):out}
/* ================= conductor de fórmula =================
   Casco, guantes y HANS del modelo del usuario; el buzo es el mismo de los demás cuerpos (tela simulada en postura de manejo, reclinado,
   con las manos sobre el volante real de la vista a bordo) y las cintas del arnés. Va a la escala del casco (0,907).
   Jugador: completo con esqueleto (pecho, cabeza, brazos y manos). Rivales, fantasma y hangar: el mismo cuerpo liviano y fijo, sin huesos. */
const DRFD={};
function drfData(lo){const id=lo?'drf_lo':'drf';if(DRFD[id])return DRFD[id];const sc=GLB[id];if(!sc)return null;sc.updateMatrixWorld(true);
 const R=sc.getObjectByName('drf'),x=R&&R.userData&&R.userData.drf;if(!x)return null;const D={sc,x,hc:V(...x.hc),s:x.sn};
 if(lo){D.G={};sc.traverse(o=>{if(!o.isMesh)return;const n=o.material.name,c=o.geometry.attributes.color,q=glbGeo(o);q.applyMatrix4(o.matrixWorld);
  // el dibujo del buzo viene en el color por vértice: panel en verde y vivo en azul
  if(n==='suit'){const k=c.count,A=new Float32Array(k*3),d=c.normalized?c.array instanceof Uint16Array?65535:255:1;for(let i=0;i<k;i++){A[i*3]=1;A[i*3+1]=c.array[i*c.itemSize+1]/d;A[i*3+2]=c.array[i*c.itemSize+2]/d}q.setAttribute('aS',new THREE.BufferAttribute(A,3))}D.G[n]=q})}
 else{const B=n=>sc.getObjectByName(n);
  // volante nominal (con el que se armó la postura) en el marco del piloto: posición, inclinación y tamaño real (1/escala)
  D.nomI=new THREE.Matrix4().compose(V(...x.nw),new THREE.Quaternion(...x.nwq),V(1,1,1).multiplyScalar(1/x.sn)).invert();
  const arm=S=>{const u=B('upperarm_'+S),l=B('lowerarm_'+S),h=B('hand_'+S),Sp=u.getWorldPosition(V()),Wp=h.getWorldPosition(V());
   return{S:Sp,W:Wp,R0:Sp.distanceTo(Wp),Qc:u.parent.getWorldQuaternion(new THREE.Quaternion()),Qh:h.getWorldQuaternion(new THREE.Quaternion()),
    qu:u.quaternion.clone(),ql:l.quaternion.clone(),qh:h.quaternion.clone(),au:l.position.clone().normalize(),al:h.position.clone().normalize(),l1:l.position.length(),l2:h.position.length()}};
  const hd=B('head');D.arm={l:arm('l'),r:arm('r')};D.hq0=hd.quaternion.clone();D.hqw=hd.getWorldQuaternion(new THREE.Quaternion());
  sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.isSkinnedMesh)o.frustumCulled=false}})}
 return DRFD[id]=D}
// marco del modelo → auto: el centro del casco va al centro del casco anterior (hd + 7 mm arriba, 2 mm atrás), a la escala del modelo
function drfM4(D,o){const s=D.s;return new THREE.Matrix4().makeTranslation(o.x,o.y,o.z).multiply(new THREE.Matrix4().makeScale(s,s,s)).multiply(new THREE.Matrix4().makeTranslation(-D.hc.x,-D.hc.y,-D.hc.z))}
// el soporte negro de los hombros (HANS) se ve solo en Fórmula 2 y Fórmula Mundial
const HANSC=new Set(['f2','fm']);
function drfStatic(T,ci){if(T._dr)return T._dr;const D=drfData(true);if(!D)return null;const H=V(0,.007,-.002),mh=drfM4(D,H),mb=drfM4(D,H.clone().add(T.hdP)),hd={},L=[],col={suit:C(0xffffff),glove:C(0xe4e6ea),gdk:C(0x1d1f23),hans:GBASE.carbon[0]};
 for(const k in D.G){if(k==='hans'&&!HANSC.has(CATS[ci].id))continue;const q=D.G[k].clone();if(col[k])L.push([q.applyMatrix4(mb),col[k]]);else hd[k==='hblack'?'black':k]=q.applyMatrix4(mh)}
 // buzo, guantes, cintas y HANS en una sola malla
 let n=0,m=0;for(const[q]of L){n+=q.attributes.position.count;m+=q.index?q.index.count:q.attributes.position.count}
 const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),A=new Float32Array(n*3),I=new Uint16Array(m);let o=0,io=0;
 for(const[q,c]of L){const p=q.attributes.position,nr=q.attributes.normal,k=q.attributes.color,a=q.attributes.aS,x=q.index;
  for(let i=0;i<p.count;i++){const j=(o+i)*3,t=k?k.getX(i):1;P[j]=p.getX(i);P[j+1]=p.getY(i);P[j+2]=p.getZ(i);N[j]=nr.getX(i);N[j+1]=nr.getY(i);N[j+2]=nr.getZ(i);K[j]=c.r*t;K[j+1]=c.g*t;K[j+2]=c.b*t;if(a){A[j]=a.getX(i);A[j+1]=a.getY(i);A[j+2]=a.getZ(i)}}
  const w=x?x.count:p.count;for(let i=0;i<w;i++)I[io++]=o+(x?x.getX(i):i);o+=p.count}
 const g=new THREE.BufferGeometry(),at=(k,v)=>g.setAttribute(k,new THREE.BufferAttribute(v,3));at('position',P);at('normal',N);at('color',K);at('aS',A);g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();
 return T._dr={hd:flatten(hd,'tyreY'),b:{drvb:g},wp:V(...D.x.nw).applyMatrix4(mb),wq:new THREE.Quaternion(...D.x.nwq)}}
function drfRig(T,M,b,hd,ci,c2){const D=drfData(false);if(!D)return null;const P=skClone(D.sc),s=D.s;
 P.scale.setScalar(s);P.position.set(0,.007,-.002).add(T.hdP).addScaledVector(D.hc,-s);
 // guantes blancos con palma de grafito; cuello y cintas (gdk) oscuros
 const su=suitMat(M.suitb.color,c2,1),gl=guaMat();
 (M._sk=M._sk||[]).push(su,gl);
 P.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;
  if(o.isSkinnedMesh)o.material=n==='suit'?su:n==='glove'?gl:skMat('dgdk',0x1d1f23,.85);
  else{if(n==='hans'&&!HANSC.has(CATS[ci].id)){o.visible=false;return}
   o.material=n==='helmet'?M.helmet:n==='paint2'?(M.hstripe||M.paint2):n==='visor'?(M.visor||gmat('visor')):n==='hans'?gmat('carbon'):gmat('black');
   // casco, HANS y cierre siguen la visibilidad del grupo hd (cámara a bordo, espejos, repetición)
   Object.defineProperty(o,'visible',{get:()=>hd.visible,set(){}})}});
 b.add(P);const B=n=>P.getObjectByName(n);
 return{P,D,head:B('head'),A:[['l',1],['r',-1]].map(([S,sg])=>({s:sg,d:D.arm[S],u:B('upperarm_'+S),l:B('lowerarm_'+S),h:B('hand_'+S)}))}}
// brazos del conductor: las manos siguen al volante real (posición e inclinación de cada categoría y giro) por IK de dos huesos,
// con la rotación mínima desde la postura de manejo; la mitad del giro de la muñeca pasa al antebrazo para que el puño no se retuerza
const _dm=new THREE.Matrix4(),_dq=new THREE.Quaternion(),_dt=new THREE.Quaternion(),_dv=V(),_ds=V(),_dI=new THREE.Quaternion(),_qr=new THREE.Quaternion(),
 _gG=V(),_gA=V(),_gv=V(),_gw=V(),_gx=V(),_gy=V();
function poseDrf(m,steer){const T=m.T,K=m.drv,D=K.D,c=m.ck,pi=m.pi,a0=steer*T.swMax;m.sw.rotation.z=a0;
 _qe.set(m.hd.rotation.x,m.hd.rotation.y,m.hd.rotation.z*(pi?1:.5));_q1.setFromEuler(_qe);
 /* el cuello nace más abajo: al inclinarse, el casco también se corre */if(pi){const h=K.hp0||(K.hp0=K.head.position.clone());K.head.position.set(-Math.sin(_qe.z)*.075/D.s,0,Math.sin(_qe.x)*.06/D.s).applyQuaternion(_q2.copy(D.hqw).invert().premultiply(D.hq0)).add(h)}
 K.head.quaternion.copy(D.hq0).multiply(_q2.copy(D.hqw).invert()).multiply(_q1).multiply(D.hqw);
 if(!c||!c.nw)return;c.whs.rotation.z=a0;
 // volante real respecto del nominal, en el marco del piloto
 c.nw.updateWorldMatrix(true,false);K.P.updateWorldMatrix(true,false);
 _dm.copy(K.P.matrixWorld).invert().multiply(c.nw.matrixWorld).multiply(D.nomI);_dm.decompose(_dv,_dq,_ds);
 // empuñaduras del volante nominal (centro y eje) en el marco del piloto
 const GA=D.ga||(D.ga=(()=>{const k=swkData();if(!k)return null;const g=k.x.grip,Q=new THREE.Quaternion(...D.x.nwq),o=V(...D.x.nw);
  return[1,-1].map(sg=>({g:V(sg*g[0],g[1],g[2]).multiplyScalar(1/D.s).applyQuaternion(Q).add(o),a:V(0,1,0).applyQuaternion(Q)}))})());
 for(let ai=0;ai<K.A.length;ai++){const a=K.A[ai],d=a.d,s=a.s,H=_a.copy(d.W).applyMatrix4(_dm),Qh=_dt.copy(_dq).multiply(d.Qh);
  // la mano no gira rígida con el volante: rueda sobre el eje de la empuñadura (muñeca flexionada, como en las tomas reales) lo justo
  // para que el brazo no se estire más de un 12% sobre la postura; así, con mucho giro, la mano de arriba pasa por encima del aro y el
  // antebrazo llega en diagonal desde abajo y afuera, con el codo bajo. Cerrado: el ángulo que da esa distancia, el más chico (sin saltos)
  if(GA){const ga=GA[ai],G=_gG.copy(ga.g).applyMatrix4(_dm),A=_gA.copy(ga.a).applyQuaternion(_dq).normalize(),v=_gv.subVectors(H,G),w=_gw.subVectors(d.S,G),
    vl=v.dot(A),vp=_gx.copy(v).addScaledVector(A,-vl),pp=vp.dot(w),qq=_gy.crossVectors(A,vp).dot(w),C=v.lengthSq()+w.lengthSq()-2*vl*A.dot(w),R=D.x.rm||d.R0*1.12;
   if(C-2*pp>R*R){const K2=(C-R*R)/2,Mg=Math.hypot(pp,qq),f0=Math.atan2(qq,pp);let f=f0;
    if(K2<Mg){const e=Math.acos(K2/Mg),wr=x=>Math.atan2(Math.sin(x),Math.cos(x)),f1=wr(f0-e),f2=wr(f0+e);f=Math.abs(f1)<Math.abs(f2)?f1:f2}
    _qr.setFromAxisAngle(A,clamp(f,-1.2,1.2));H.sub(G).applyQuaternion(_qr).add(G);Qh.premultiply(_qr)}
   /* cada cambio, un tirón de la leva; con el botón del alerón, el pulgar sube */if(pi){const u=(s>0?pi.pL:pi.pR)*.12+(s>0?pi.pB*.06:0);if(u>.002){_qr.setFromAxisAngle(A,-s*u);H.sub(G).applyQuaternion(_qr).add(G);Qh.premultiply(_qr);if(s>0)H.addScaledVector(A,.008/D.s*pi.pB)}}}
  const l1=d.l1,l2=d.l2,dv=_b.subVectors(H,d.S),L=clamp(dv.length(),.02,(l1+l2)*.999);dv.normalize();
  const aa=(l1*l1-l2*l2+L*L)/(2*L),hh=Math.sqrt(Math.max(0,l1*l1-aa*aa));
  // codo: abajo y al costado en la postura; la mano que sube con el giro lo abre hacia afuera, pegado a la pared de la cabina y sin
  // subir mucho, como en las tomas reales: el antebrazo cruza el volante en diagonal desde abajo y afuera
  // sin salir del habitáculo: el codo no pasa de 21 cm del eje a la altura del borde (30 cm más abajo, donde la bañera es más ancha)
  const up=clamp((H.y-d.W.y)*D.s/.16,0,1),E=_c,P0=K.P.position,elb=t=>{_pole.set(s*(.3+1.1*t),-1+.4*t,-.1);_pole.addScaledVector(dv,-_pole.dot(dv)).normalize();
   E.copy(d.S).addScaledVector(dv,aa).addScaledVector(_pole,hh);const y=P0.y+E.y*D.s;return Math.abs(E.x*D.s)-(.3-.09*clamp((y-.5)/.12,0,1))};
  if(elb(up)>0){let lo=0,hi=up;for(let i=0;i<5;i++){const t=(lo+hi)/2;if(elb(t)>0)hi=t;else lo=t}elb(lo)}
  const Qu=_q1.copy(d.Qc).multiply(d.qu);_d.copy(d.au).applyQuaternion(Qu);_q3.setFromUnitVectors(_d,_e.subVectors(E,d.S).normalize());Qu.premultiply(_q3);
  a.u.quaternion.copy(_q2.copy(d.Qc).invert()).multiply(Qu);
  const Ql=_q3.copy(Qu).multiply(d.ql);_d.copy(d.al).applyQuaternion(Ql);const fd=_e.subVectors(H,E).normalize();Ql.premultiply(_q2.setFromUnitVectors(_d,fd));
  // mano: la de la postura girada con el volante; el giro sobre el eje del antebrazo se reparte a medias
  _q2.copy(Ql).multiply(d.qh).invert().premultiply(Qh);
  const p=_q2.x*fd.x+_q2.y*fd.y+_q2.z*fd.z;_q2.set(fd.x*p,fd.y*p,fd.z*p,_q2.w).normalize();_dI.identity().slerp(_q2,.5);Ql.premultiply(_dI);
  a.l.quaternion.copy(_q2.copy(Qu).invert()).multiply(Ql);a.h.quaternion.copy(_q2.copy(Ql).invert()).multiply(Qh)}}
/* ---------- buzo de competición ---------- */
// un solo dibujo para todos los cuerpos (tex/buzo.png): R = paneles del segundo color, G = vivos y textos, B = costuras, cierre y elástico.
// Los colores salen del piloto y de su auto; el segundo color y los vivos se eligen para que siempre haya contraste con la tela
let SUITT=null,SUITP=null;function suitTex(){if(SUITT)return SUITT;SUITP=new Promise(r=>{SUITT=new THREE.TextureLoader().load('tex/buzo.png',()=>r(),undefined,()=>r())});SUITT.flipY=false;SUITT.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return SUITT}
// guantes: un solo dibujo para las dos manos (costuras, fuelles en los nudillos, palma con agarre y puño), con su relieve. Si una imagen no baja, queda el blanco liso
let GUAT=null,GUAP=null;function guaTex(){if(GUAT)return GUAT;GUAT={};const c=(k,n)=>new Promise(r=>{const t=GUAT[k]=new THREE.TextureLoader().load('tex/'+n+'.webp',()=>r(),undefined,()=>{GUAT[k]=null;r()});t.flipY=false;t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy())});
 GUAP=Promise.all([c('m','guante'),c('n','guante_n')]);GUAT.m.encoding=THREE.sRGBEncoding;return GUAT}
function guaMat(){const t=guaTex();return new THREE.MeshStandardMaterial({color:0xe4e6ea,map:t.m,normalMap:S.set.q<3?t.n:null,roughness:.8,skinning:true,vertexColors:true})}
function suitCols(b,c2){const W=C(0xe9e9ec),K=C(0x121317),s=c=>c.clone().convertLinearToGamma(2.2),d=(x,y)=>{const p=s(x),q=s(y);return Math.hypot(p.r-q.r,p.g-q.g,p.b-q.b)},L=c=>.2126*c.r+.7152*c.g+.0722*c.b+.05,
  k=(x,y)=>{const p=L(x),q=L(y);return p>q?p/q:q/p},c=c2!=null?C(c2):W,p=d(b,c)>.5&&k(b,c)>1.5?c:k(b,W)>1.7?W:K;return{p,a:k(b,W)>1.9?W:K,q:k(p,K)>k(p,W)?K:W}}
function suitMat(b,c2,skin){const q=suitCols(b,c2),m=new THREE.MeshStandardMaterial({color:b,map:suitTex(),roughness:.86,vertexColors:true,skinning:!!skin}),u={uSp:{value:q.p},uSa:{value:q.a},uSq:{value:q.q}};m.userData.su=u;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.fragmentShader='uniform vec3 uSp,uSa,uSq;\n'+sh.fragmentShader.replace('#include <map_fragment>',
  '{vec3 bz=texture2D(map,vUv).rgb;diffuseColor.rgb=mix(mix(diffuseColor.rgb,uSp,bz.r),mix(uSa,uSq,bz.r),bz.g)*bz.b;}')};
 m.customProgramCacheKey=()=>'buzo';return m}
const SKM={};function skMat(k,col,rough){return SKM[k]||(SKM[k]=new THREE.MeshStandardMaterial({color:col,roughness:rough,skinning:true,vertexColors:true}))}
/* ---------- piloto de kart a la medida del kart ---------- */
// Como en un kart de verdad, donde se regulan butaca, columna y pedales: el piloto tiene talla adulta (se agranda desde la
// cadera, que queda en la butaca), brazos de largo real, el aro se acerca por la columna hasta que los codos quedan apenas
// flexionados con las manos a las 9 y a las 3, y los pies apoyan la suela en los pedales con el talón en la bandeja del piso.
const KF={f:1.17,fu:1.2,ff:1.06,rim:.14,
 // puño de manejo, en el marco del hueso de la mano (unidades del modelo): centro del hueco que forman los dedos y eje hacia el índice
 gc:[.0342,.1047,.0022],ga:[.024,.243,.967],
 // bota, en el marco del hueso del pie: talón sobre la suela, dirección de la suela hacia la punta y normal hacia afuera de la suela
 hl:[.02,.01,.068],sd:[0,.937,-.35],so:[0,.35,.937],
 // pedales: inclinación desde la horizontal, altura de la bandeja del piso y separación de los pies desde el centro (sin escala)
 th:1.07,flo:.064,px:.135};
const _kv1=V(),_kv2=V(),_kv3=V(),_kb=new THREE.Matrix4();
// el conductor nuevo trae su puño medido (por mano, en el marco de cada hueso); el piloto anterior usa el de KF, espejado
function kGripL(D,s){const C=D._kgl||(D._kgl={});if(C[s])return C[s];const G=D.kf&&D.kf.g&&D.kf.g[s>0?'l':'r'];
 const c=G?G.c.clone():V(s*KF.gc[0],KF.gc[1],KF.gc[2]),a=(G?G.a.clone():V(s*KF.ga[0],KF.ga[1],KF.ga[2])).normalize(),w=c.clone().negate();
 const e2=w.addScaledVector(a,-w.dot(a)).normalize(),e3=a.clone().cross(e2);return C[s]={c,inv:new THREE.Matrix4().makeBasis(a,e2,e3).transpose()}}
// mano sobre el aro: eje del puño sobre la tangente t del aro en G y la muñeca hacia U, perpendicular a t (marco del piloto).
// Deja en q la orientación de la mano y devuelve la posición de la muñeca
function kGrip(D,G,t,U,s,q){const L=kGripL(D,s);_kv1.copy(U);_kv1.addScaledVector(t,-_kv1.dot(t)).normalize();_kv2.crossVectors(t,_kv1);
 _kb.makeBasis(t,_kv1,_kv2).multiply(L.inv);q.setFromRotationMatrix(_kb);return _kv3.copy(L.c).negate().applyQuaternion(q).add(G)}
// el conductor nuevo agarra un poco por debajo de las 9 y las 3 (los rayos están a las 9 y las 3); el anterior, a las 9 y las 3
function kGripPt(KD,s,R,G,t){const b=KD.gb||0;G.set(s*R*Math.cos(b),-R*Math.sin(b),0);t.set(s*Math.sin(b),Math.cos(b),0);return G}
// dirección de la muñeca: la del modelo (perpendicular al aro, hacia el pecho) o, en el piloto anterior, hacia el hombro S
function kGripU(KD,s,S,G,out){return KD.gu?out.copy(KD.gu[s>0?'l':'r']):out.subVectors(S,G)}
function kBar(a,b,w,cy){const d=V().subVectors(b,a),g=cy?new THREE.CylinderGeometry(w,w,d.length(),14):new THREE.BoxGeometry(w,d.length(),w);
 g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g}
// suma piezas fijas al cuerpo del kart sin mallas nuevas: a la de su material (completo) o a la de color por vértice (liviano)
function kAddStat(T,k,gs){const st=T.stat,lo=!!st.vc,key=lo?'vc':k,tg=st[key],col=lo?(GBASE[k]||GBASE.metal)[0]:null;
 const ps=gs.map(g0=>{const g=g0.index?g0.toNonIndexed():g0,n=g.attributes.position.count,h=new THREE.BufferGeometry();if(!g.attributes.normal)g.computeVertexNormals();
  h.setAttribute('position',g.attributes.position);h.setAttribute('normal',g.attributes.normal);
  if(!tg||tg.attributes.color){const A=new Float32Array(n*3);for(let i=0;i<n;i++){A[i*3]=col?col.r:1;A[i*3+1]=col?col.g:1;A[i*3+2]=col?col.b:1}h.setAttribute('color',new THREE.BufferAttribute(A,3))}
  if(tg&&tg.attributes.uv)h.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));return h});
 st[key]=mergeColor(tg?[tg.index?tg.toNonIndexed():tg,...ps]:ps)}
function kFit(T,ci,D){if(T.kfit)return T.kfit;const c=CATS[ci],ks=c.ksc,PK=T.pk||DRVK[c.id],sc=D.sc,KD=D.kf||KF;sc.updateMatrixWorld(true);
 const B=n=>sc.getObjectByName(n),W=n=>B(n).getWorldPosition(V()),hdK=V(...PK.hd);let k,off;
 // conductor nuevo: talla real por categoría (adulto en Senior, chico en Cadete) y el casco a la altura de la cámara a bordo
 if(D.drk){k=KD.s0*c.drv/ks;off=hdK.clone().add(V(0,.045*c.drv/ks,0)).addScaledVector(D.hc,-k)}
 // piloto anterior: centro del casco en hdK, escala por la distancia casco–hombros y talla adulta desde la cadera
 else{const shK=V(0,PK.sh[1],PK.sh[2]),sh0=V(0,D.shm.y,D.shm.z),k0=hdK.distanceTo(shK)/D.hc.distanceTo(sh0),pel=W('pelvis');
  k=k0*KF.f;off=hdK.clone().sub(D.hc.clone().multiplyScalar(k0)).addScaledVector(pel,k0-k)}
 T.pilK={k,off};
 const s3=k*ks,o3=off.clone().multiplyScalar(ks),toM=v=>v.clone().sub(o3).multiplyScalar(1/s3),toK=v=>v.clone().multiplyScalar(s3).add(o3);
 // aro: se acerca por la columna hasta que, con las manos a las 9 y a las 3, los codos quedan apenas flexionados
 const nF=V(0,0,1).applyQuaternion(T.swQ),xA=V(1,0,0).applyQuaternion(T.swQ),yA=V(0,1,0).applyQuaternion(T.swQ),A=D.arm.l,Lm=A.l1*KD.fu+A.l2*KD.ff,q=new THREE.Quaternion(),R=KF.rim*ks;
 const gl=kGripPt(KD,1,R,V(),V()),gt=V(),gp=xA.clone().multiplyScalar(gl.x).addScaledVector(yA,gl.y),U0=V();kGripPt(KD,1,R,V(),gt);
 const gtk=xA.clone().multiplyScalar(gt.x).addScaledVector(yA,gt.y).normalize();
 let dl=0;for(;dl<.08*ks;dl+=.004*ks){const Gm=toM(T.swP.clone().addScaledVector(nF,-dl).add(gp));if(kGrip(D,Gm,gtk,kGripU(KD,1,A.S,Gm,U0),1,q).distanceTo(A.S)<=.9*Lm)break}
 const sw0=T.swP.clone(),geo=[];T.swP=sw0.clone().addScaledVector(nF,-dl);T.rimR=R;
 if(dl>.008*ks)geo.push(kBar(T.swP.clone().addScaledVector(nF,.004*ks),sw0,.016*ks,1));   // prolongación de la columna hasta el cubo
 // piernas: talón en la bandeja y suela sobre el pedal (izquierdo freno, derecho acelerador); rodillas arriba y un poco hacia afuera
 let sk=null;sc.traverse(o=>{if(!sk&&o.isSkinnedMesh)sk=o.skeleton});
 const bq=(n,pn)=>{const i=sk.bones.findIndex(x=>x.name===n),j=sk.bones.findIndex(x=>x.name===pn);return i<0||j<0?null:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().copy(sk.boneInverses[j]).multiply(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()))};
 const u=V(0,Math.sin(KF.th),Math.cos(KF.th)),n=V(0,Math.cos(KF.th),-Math.sin(KF.th)),nn=n.clone().negate();
 const legs={};for(const [S,s] of [['l',1],['r',-1]]){const th=B('thigh_'+S),ca=B('calf_'+S),fo=B('foot_'+S),FT=KD.ft&&KD.ft[S];
  // bota en el marco del hueso del pie: talón, dirección de la suela y normal hacia afuera (medidas del modelo o las de KF, espejadas)
  const hl=FT?FT.hl.clone():V(s*KF.hl[0],KF.hl[1],KF.hl[2]),sl=(FT?FT.sd.clone():V(...KF.sd)).normalize(),so=(FT?FT.so.clone():V(...KF.so)).normalize();
  const Qf=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u,nn,u.clone().cross(nn)).multiply(new THREE.Matrix4().makeBasis(sl,so,sl.clone().cross(so)).transpose()));
  const Hm=W('thigh_'+S),Qp=th.parent.getWorldQuaternion(new THREE.Quaternion()),l1=ca.position.length(),l2=fo.position.length(),Hk=toK(Hm);
  const dA=hl.negate().applyQuaternion(Qf).multiplyScalar(s3),yh=(KF.flo+.004)*ks,xk=s*KF.px*ks,Lk=(l1+l2)*s3*.96;
  const ax=xk+dA.x-Hk.x,ay=yh+dA.y-Hk.y,zh=clamp(Hk.z+Math.sqrt(Math.max(0,Lk*Lk-ax*ax-ay*ay))-dA.z,.36*ks,.66*ks),Ht=V(xk,yh,zh),Am=toM(Ht.clone().add(dA));
  const dv=V().subVectors(Am,Hm),Ld=clamp(dv.length(),.02,(l1+l2)*.995);dv.normalize();const aa=(l1*l1-l2*l2+Ld*Ld)/(2*Ld),hh=Math.sqrt(Math.max(0,l1*l1-aa*aa));
  const pole=V(s*.35,1,.1);pole.addScaledVector(dv,-pole.dot(dv)).normalize();const E=Hm.clone().addScaledVector(dv,aa).addScaledVector(pole,hh);
  const Qt=Qp.clone().multiply(th.quaternion);Qt.premultiply(new THREE.Quaternion().setFromUnitVectors(ca.position.clone().normalize().applyQuaternion(Qt),V().subVectors(E,Hm).normalize()));
  const Qc=Qt.clone().multiply(ca.quaternion);Qc.premultiply(new THREE.Quaternion().setFromUnitVectors(fo.position.clone().normalize().applyQuaternion(Qc),V().subVectors(Am,E).normalize()));
  legs[S]={t:Qp.clone().invert().multiply(Qt),c:Qt.clone().invert().multiply(Qc),f:Qc.clone().invert().multiply(Qf),b:bq('ball_'+S,'foot_'+S),Ht};
  // pedal: placa de aluminio contra la suela y brazo hasta el pivote en el piso, adelante
  const pc=Ht.clone().addScaledVector(u,.1*ks).addScaledVector(n,-.005*ks);
  geo.push(rbox(.07*ks,.13*ks,.008*ks,.004*ks).applyMatrix4(new THREE.Matrix4().makeBasis(V(1,0,0),u,nn).setPosition(pc)));
  geo.push(kBar(Ht.clone().addScaledVector(u,.05*ks).addScaledVector(n,-.014*ks),V(xk,(KF.flo+.012)*ks,zh+.09*ks),.013*ks))}
 if(geo.length)kAddStat(T,'alu',geo);
 return T.kfit={legs,dl}}
// modelo de piloto del kart: el conductor nuevo de cuerpo entero; si no está (versión pública o navegador viejo), el anterior
function kDrv(T){return drkData(!!T.lo)||(T.lo&&PILL)||PIL}
/* conductor nuevo en el kart: el mismo de las fórmulas, de cuerpo entero (Blender: esqueleto con cadera, piernas y pies; la postura de
   kart es la de reposo). Trae en los extras, en el marco del modelo, el centro del casco, la talla del piloto Senior, el puño de cada
   mano (centro y eje del hueco) y la bota de cada pie (talón, dirección y normal de la suela); acá pasan al marco de cada hueso. */
const DRKD={};
function drkData(lo){const id=lo?'drk_lo':'drk';if(id in DRKD)return DRKD[id];const sc=GLB[id];if(!sc)return null;sc.updateMatrixWorld(true);
 const R=sc.getObjectByName('drk'),x=R&&R.userData&&R.userData.drk;if(!x||!x.g||!x.ft)return DRKD[id]=null;
 const B=n=>sc.getObjectByName(n),W=n=>B(n).getWorldPosition(V()),inv=n=>new THREE.Matrix4().copy(B(n).matrixWorld).invert();
 const arm=S=>{const ua=B('upperarm_'+S),la=B('lowerarm_'+S),ha=B('hand_'+S);
  return{S:ua.getWorldPosition(V()),Qc:ua.parent.getWorldQuaternion(new THREE.Quaternion()),qu:ua.quaternion.clone(),ql:la.quaternion.clone(),qh:ha.quaternion.clone(),
   au:la.position.clone().normalize(),al:ha.position.clone().normalize(),l1:la.position.length(),l2:ha.position.length()}};
 const g={},ft={};for(const S of['l','r']){const mh=inv('hand_'+S),mf=inv('foot_'+S),G=x.g[S],Fo=x.ft[S];
  g[S]={c:V(...G.c).applyMatrix4(mh),a:V(...G.a).transformDirection(mh)};ft[S]={hl:V(...Fo.h).applyMatrix4(mf),sd:V(...Fo.d).transformDirection(mf),so:V(...Fo.n).transformDirection(mf)}}
 const hd=B('Head');sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}});
 return DRKD[id]={sc,lo,drk:1,v2:x.v===2,hc:V(...x.hc),shm:W('upperarm_l').add(W('upperarm_r')).multiplyScalar(.5),arm:{l:arm('l'),r:arm('r')},
  hq0:hd.quaternion.clone(),hqw:hd.getWorldQuaternion(new THREE.Quaternion()),
  kf:{s0:x.s0||.97,f:1,fu:1,ff:1,g,ft,gb:x.gb||0,gu:x.gu?{l:V(...x.gu.l).normalize(),r:V(...x.gu.r).normalize()}:null}}}
function pilKart(T,ci,M,c2,b,hd){const D=kDrv(T),P=skClone(D.sc),ks=CATS[ci].ksc,F=kFit(T,ci,D),KD=D.kf||KF;
 P.scale.setScalar(T.pilK.k*ks);P.position.copy(T.pilK.off).multiplyScalar(ks);
 const su=D.v2?suitMat(M.suitb.color,c2,1):M.suitb.clone();su.skinning=true;const col=new THREE.MeshStandardMaterial({color:C(c2),roughness:.7,skinning:true,vertexColors:true});M._sk=[su,col];
 // casco, visera, franja, detalles y cuello siguen la visibilidad del grupo hd (cámara a bordo, espejos, repetición)
 const hv=o=>Object.defineProperty(o,'visible',{get:()=>hd.visible,set(){}});
 let hel=null,gl=null;P.traverse(o=>{if(o.name==='helmet')hel=o;if(!o.isMesh)return;const n=o.material.name;
  // conductor nuevo: buzo del color del piloto, guantes blancos con refuerzos oscuros (como en las fórmulas), botas negras y collarín de espuma
  if(D.drk){if(o.isSkinnedMesh){o.material=n==='suit'?su:n==='glove'?(o.geometry.attributes.uv?(M._sk.push(gl=gl||guaMat()),gl):skMat('wglove',0xe4e6ea,.78)):n==='gdk'?skMat('dgdk',0x1d1f23,.85):n==='neck'?(D.v2?skMat('balab',0xe2e4e7,.95):skMat('bala',0x0b0c0e,.95)):D.v2?skMat('bota',0xffffff,.55):skMat('boot',0x0c0c0e,.5);if(n==='neck')hv(o)}
   else{o.material=n==='helmet'?M.helmet:n==='paint2'?(M.hstripe||M.paint2):n==='visor'?(M.visor||gmat('visor')):n==='brace'?gmat('rubber'):gmat('black');if(n!=='zip')hv(o)}return}
  if(o.isSkinnedMesh)o.material=n==='suitb'||n==='paint2'&&D.col?su:n==='paint2'?col:n==='glove'?skMat('glove',0x0b0c0e,.8):n==='bala'?skMat('bala',0x0b0c0e,.95):skMat('boot',0x0c0c0e,.5);
  else o.material=n==='helmet'?M.helmet:n==='paint2'?(M.hstripe||M.paint2):n==='visor'?(M.visor||gmat('visor')):gmat('black')});
 if(!D.drk)hv(hel);b.add(P);const bone=n=>P.getObjectByName(n);
 // brazos de largo real y piernas sobre los pedales (la misma postura para todos los pilotos de este kart)
 for(const S of['l','r']){bone('lowerarm_'+S).position.multiplyScalar(KD.fu);bone('hand_'+S).position.multiplyScalar(KD.ff);
  const L=F.legs[S];bone('thigh_'+S).quaternion.copy(L.t);bone('calf_'+S).quaternion.copy(L.c);bone('foot_'+S).quaternion.copy(L.f);if(L.b)bone('ball_'+S).quaternion.copy(L.b)}
 if(D.col){const mm=new THREE.MeshStandardMaterial({color:M.suitb.color,roughness:.78,side:THREE.DoubleSide}),mt=new THREE.MeshStandardMaterial({color:C(c2),roughness:.7,side:THREE.DoubleSide});M._sk.push(mm,mt);
  const nk=bone('neck_01');for(const [g,mat] of [[D.col.main,mm],[D.col.trim,mt]]){const o=new THREE.Mesh(g,mat);o.castShadow=true;o.name='collar';Object.defineProperty(o,'visible',{get:()=>hd.visible,set(){}});nk.add(o)}}
 // butaca de kart: envuelve espalda y cadera hasta los omóplatos, con la forma tomada del cuerpo del piloto (no se ve la espalda desnuda de atrás)
 {if(!T.seatG)T.seatG=kSeatG(P,b);const sm=new THREE.Mesh(T.seatG,M.kseat||(M.kseat=(()=>{const m=gmat('seat').clone();m.side=THREE.DoubleSide;return m})()));sm.name='kseat';sm.castShadow=true;b.add(sm)}
 return{P,D,hel,head:bone('Head'),A:[['l',1],['r',-1]].map(([S,s])=>({s,d:D.arm[S],u:bone('upperarm_'+S),l:bone('lowerarm_'+S),h:bone('hand_'+S),qh0:null}))}}
function kSeatG(P,b){b.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(b.matrixWorld).invert(),w=n=>new THREE.Vector3().setFromMatrixPosition(P.getObjectByName(n).matrixWorld).applyMatrix4(inv);
 const pel=w('pelvis'),sp3=w('spine_03'),ua=w('upperarm_l'),pts=[],v=new THREE.Vector3();
 P.traverse(o=>{if(!o.isSkinnedMesh)return;const pos=o.geometry.attributes.position;for(let i=0;i<pos.count;i+=2){v.fromBufferAttribute(pos,i);o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);pts.push(v.x,v.y,v.z)}});
 const y0=pel.y-.07,y1=ua.y-.05,NS=10,NA=22,g=.022,TH=.014,spZ=y=>pel.z+(sp3.z-pel.z)*clamp((y-pel.y)/(sp3.y-pel.y),0,1.3),R=[];let pr=null,ph=null;
 for(let r=0;r<NS;r++){const y=y0+(y1-y0)*r/(NS-1),zc=spZ(y)+.05;let rear=1e9,hw=0;
  for(let i=0;i<pts.length;i+=3){if(Math.abs(pts[i+1]-y)>.03||pts[i+2]>zc-.03)continue;rear=Math.min(rear,pts[i+2]);hw=Math.max(hw,Math.abs(pts[i]))}
  if(rear>1e8){rear=pr??spZ(y)-.12;hw=ph??.16}pr=rear;ph=hw;R.push({y,zc,rear,hw,fl:1+.04*(r/(NS-1))**2})}
 // los brazos entran en el muestreo de los hombros: el ancho no supera 1,12 veces el de la zona lumbar
 {const lim=R[Math.round((NS-1)*.35)].hw*1.12;for(const q of R)q.hw=Math.min(q.hw,lim)}
 // casco de butaca de fibra: dos pieles separadas TH, borde superior redondeado y laterales más bajos que el respaldo
 const pos=[],idx=[],nR=NA+1,P3=(o,r,a)=>{const q=R[r],t=-Math.PI/2+Math.PI*a/NA,s=Math.sin(t),c=Math.cos(t),u=r/(NS-1),y=y0+(q.y-y0)*(1-.3*s*s*u*u);
   pos.push(s*(q.hw+g+o)*q.fl,y,q.zc-(q.zc-(q.rear-g-o))*c)};
 for(const o of [0,TH])for(let r=0;r<NS;r++)for(let a=0;a<=NA;a++)P3(o,r,a);
 const LIP=pos.length/3;for(let a=0;a<=NA;a++){const i=((NS-1)*nR+a)*3,j=(NS*nR+(NS-1)*nR+a)*3;pos.push((pos[i]+pos[j])/2*1.004,pos[i+1]+TH*.55,(pos[i+2]+pos[j+2])/2-.002)}
 const O=NS*nR,q4=(i,j,k,l)=>idx.push(i,j,k,k,j,l);
 for(let r=0;r<NS-1;r++)for(let a=0;a<NA;a++){const i=r*nR+a,j=i+nR;q4(i,i+1,j,j+1);q4(O+i,O+j,O+i+1,O+j+1)}
 for(let a=0;a<NA;a++){const i=(NS-1)*nR+a;q4(i,i+1,LIP+a,LIP+a+1);q4(O+i,LIP+a,O+i+1,LIP+a+1)}
 for(const a of [0,NA])for(let r=0;r<NS-1;r++){const i=r*nR+a,j=i+nR;a?q4(i,j,O+i,O+j):q4(i,O+i,j,O+j)}
 for(const a of [0,NA]){const i=(NS-1)*nR+a;a?idx.push(i,LIP+a,O+i):idx.push(i,O+i,LIP+a)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setIndex(idx);G.computeVertexNormals();return G}
const _q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_qw=new THREE.Quaternion(),_qe=new THREE.Euler(),_ZA=V(0,0,1);
function poseSk(m,steer){const T=m.T,K=m.pil,P=K.P,sc=P.scale.x,KD=K.D.kf||KF,pi=m.pi,tr=pi&&pi.tq?pioTronco(K,pi.R):null;
 // cabeza: el giro y la visibilidad que game.js le da al grupo hd
 _qe.set(m.hd.rotation.x,m.hd.rotation.y,m.hd.rotation.z*(pi?1:.5));   // sin piloto.js, inclinación lateral a la mitad: el casco no toca los hombros
_q1.setFromEuler(_qe);/* la cabeza se mide desde el auto, no desde el tronco */if(tr)_q1.premultiply(_q2.copy(pi.R).invert());
 K.head.quaternion.copy(K.D.hq0).multiply(_q2.copy(K.D.hqw).invert()).multiply(_q1).multiply(K.D.hqw);
 // manos a las 9 y a las 3 sobre el aro (giran con él); muñeca, codo y hombro por IK de dos huesos con los largos reales
 for(const a of K.A){const d=a.d,s=a.s,S=tr?_tS.copy(d.S).sub(tr.c).applyQuaternion(pi.R).add(tr.c):d.S,Qc=tr?_tQ.copy(pi.R).multiply(d.Qc):d.Qc;
  kGripPt(KD,s,T.rimR,_kG,_kt);_kG.applyMatrix4(m.sw.matrix).applyMatrix4(m.swo.matrix).sub(P.position).multiplyScalar(1/sc);
  _kt.transformDirection(m.sw.matrix).transformDirection(m.swo.matrix);
  const H=kGrip(K.D,_kG,_kt,kGripU(KD,s,S,_kG,_kU),s,_qh),l1=d.l1*KD.fu,l2=d.l2*KD.ff;_kD.subVectors(H,S);const L=clamp(_kD.length(),.02,(l1+l2)*.999);_kD.normalize();
  const aa=(l1*l1-l2*l2+L*L)/(2*L),hh=Math.sqrt(Math.max(0,l1*l1-aa*aa));
  _kP.set(s,-.75,-.25);_kP.addScaledVector(_kD,-_kP.dot(_kD)).normalize();_kE.copy(S).addScaledVector(_kD,aa).addScaledVector(_kP,hh);
  // brazo y antebrazo: rotación mínima desde la postura de manejo hasta el codo y la muñeca
  const Qu=_q1.copy(Qc).multiply(d.qu);_kA.copy(d.au).applyQuaternion(Qu);_q3.setFromUnitVectors(_kA,_kF.subVectors(_kE,S).normalize());Qu.premultiply(_q3);
  a.u.quaternion.copy(_q2.copy(Qc).invert()).multiply(Qu);
  const Ql=_q3.copy(Qu).multiply(d.ql);_kA.copy(d.al).applyQuaternion(Ql);Ql.premultiply(_q2.setFromUnitVectors(_kA,_kF.subVectors(H,_kE).normalize()));
  a.l.quaternion.copy(_q2.copy(Qu).invert()).multiply(Ql);
  // mano: el puño cerrado alrededor del aro
  a.h.quaternion.copy(_q2.copy(Ql).invert()).multiply(_qh)}}
/* tronco del piloto de kart: gira el pecho (con hombros, cuello y cabeza) sobre la butaca. tr.c: el punto de giro; q: el pecho en la postura de manejo */
function pioTronco(K,R){let t=K.tr;if(!t){const b=K.P.getObjectByName('spine_03');if(!b)return null;const q=new THREE.Quaternion(),c=new THREE.Vector3().copy(b.position);for(let o=b.parent;o&&o!==K.P;o=o.parent){c.multiply(o.scale).applyQuaternion(o.quaternion).add(o.position);q.premultiply(o.quaternion)}t=K.tr={b,c,w:q,wi:q.clone().invert(),q0:b.quaternion.clone()}}
 t.b.quaternion.copy(t.wi).multiply(R).multiply(t.w).multiply(t.q0);return t}
const _tS=V(),_tQ=new THREE.Quaternion(),_kG=V(),_kt=V(),_kD=V(),_kE=V(),_kA=V(),_kF=V(),_kP=V(),_kU=V(),_qh=new THREE.Quaternion();
// brazos: IK de dos huesos hasta las manos sobre el volante
const _a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_pole=V(),_Z=V(0,0,1),_hm=new THREE.Matrix4();
function poseArms(m,steer){const T=m.T;// derecha (steer>0) = horario visto por el piloto
 m.sw.rotation.z=steer*T.swMax;m.sw.updateMatrix();m.swo.updateMatrix();if(m.pil)return poseSk(m,steer);
 for(const a of m.arms){const s=a.s,S0=T.sh[s>0?0:1];
  const H=_a.set(s*T.grip*.97,.012*T.grip/.135,-.014).applyMatrix4(m.sw.matrix).applyMatrix4(m.swo.matrix);
  const l2=T.l2+(T.hr||0),d=_b.subVectors(H,S0),L=clamp(d.length(),.02,(T.l1+l2)*.995);d.normalize();
  const aa=(T.l1*T.l1-l2*l2+L*L)/(2*L),hh=Math.sqrt(Math.max(0,T.l1*T.l1-aa*aa));
  _pole.set(s*1,-.75,-.25);_pole.addScaledVector(d,-_pole.dot(d)).normalize();
  const E=_c.copy(S0).addScaledVector(d,aa).addScaledVector(_pole,hh);
  a.u.position.copy(S0);a.u.quaternion.setFromUnitVectors(UP,_d.subVectors(E,S0).normalize());
  const fd=_e.subVectors(H,E).normalize();a.f.position.copy(E);a.f.quaternion.setFromUnitVectors(UP,fd);
  if(!a.g){a.h.position.copy(E).addScaledVector(fd,T.l2+.02);a.h.quaternion.setFromUnitVectors(_Z,fd);continue}
  // guante modelado: dedos (+y local) envolviendo el aro por delante, eje z sobre el antebrazo
  a.h.position.copy(E).addScaledVector(fd,T.hr?T.l2:T.l2+.042);_pole.set(0,0,1).applyQuaternion(m.swo.quaternion);if(_pole.z<0)_pole.negate();
  _pole.addScaledVector(fd,-_pole.dot(fd)).normalize();_d.crossVectors(_pole,fd);_hm.makeBasis(_d,_pole,fd);a.h.quaternion.setFromRotationMatrix(_hm)}}
