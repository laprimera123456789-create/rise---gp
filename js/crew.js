'use strict';
/* ================= equipo de boxes =================
   Un equipo por box, pegados uno al otro (los compañeros lo comparten; el plano está en boxes.js). En la Fórmula Mundial atienden 19 personas en los puestos de una parada real: por rueda, adelante
   el que saca la vieja, al medio la pistola y atrás el que pone la nueva; dos estabilizadores a los costados, gato delantero y trasero (más uno
   de reserva), el que ajusta el alerón y el que da la salida. Si hay que cambiar la nariz, el auto se levanta con gatos laterales y entran dos
   más con la pieza nueva. El cuerpo y los movimientos salen de cuerpo.js; acá se decide quién va adónde, cuándo y qué agarra.
   Coordenadas de box: a = metros desde el eje del auto hacia el garage, b = metros hacia adelante desde el centro del auto; el rumbo th se mide
   desde "adelante" hacia el garage. Lejos de boxes no se dibuja nada, y la lógica de la parada (levantar, ruedas, nariz) corre siempre. */
const CREW={/* plano del piso en el box más cercano a la cámara, para la oclusión de los materiales */gp:{value:new THREE.Vector3()},on:false,grp:null,list:[],n:0,t:0,f:0,slot:[],tx:null,tv:false,nv:[0,0,0]};
const CREW_FAR=300,CW_I=12,CW_A=7,CW_P=21;// filas de espera compartidas, boxes trabajando a la vez con gente propia (el primero, reservado al jugador), gente por equipo
// dónde esperan [a,b]: siete afuera, delante del garage, y el resto adentro, cerca de la puerta por la que sale cada mitad
const CW_OUT={C:[5.15,3.2],FJ:[4.85,1.95],RJ:[4.85,-2.05],R2:[5.1,-3.4],A:[5.6,2.65],S1:[5.5,1.05],'S-1':[5.45,-1.15]},
 CW_IN=[[[6.9,1.55],[6.95,2.65],[7,.5],[6.9,3.3],[7.95,1.05],[7.9,2.15],[7.95,2.95],[8.8,1.6]],[[6.9,-1.65],[6.95,-2.8],[7,-.95],[6.9,-3.8],[7.9,-2.2],[7.95,-3.3]]];
const cwS=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},cwW=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
// altura real del piso (boxes.js): asfalto de la calle, franja pintada y piso del garage. Personas, ruedas, gatos, pistolas y narices se dibujan desde ahí
const CW_Y=.034,cwFl=a=>a>6.15||a<-1.95&&a>-2.95?.041:CW_Y;
const CW_FM=(()=>{const o=[['C',1,0],['FJ',1,0],['RJ',1,0],['R2',1,0],['S',1,0],['S',-1,0],['A',1,0]];for(const r of['G','O','N'])for(const e of[1,-1])for(const s of[1,-1])o.push([r,s,e]);o.push(['Y',-1,0],['Y',1,0]);return o})(),
 CW_F=[['C',1,0],['FJ',1,0],['A',1,0],['S',1,0],['S',-1,0],['Y',-1,0],['Y',1,0],['RJ',1,0],['G',1,1],['O',1,1],['N',1,1]];
// qué ruedas se cambian (un bit por rueda): en el Mundial las cuatro, porque el juego tiene que ser del mismo compuesto; en las demás, solo la pinchada, con un trío que va a esa punta
const cwReal=(c,i)=>c.sg>0?i:i^1/* el equipo cuenta las ruedas desde el garage y el auto desde su izquierda */,cwMask=c=>RC.pit?15:c.k.pch&&c.k.pch.f>.05?1<<cwReal(c,c.k.pch.w):0;
const CJ={D:.98,h:1.08,f0:28*Math.PI/180,df:24*Math.PI/180};// gato: distancia de la persona al eje, largo del mango, inclinación y recorrido
const _cq=new THREE.Quaternion(),_cq2=new THREE.Quaternion(),_cp=new THREE.Vector3(),_cs=new THREE.Vector3(1,1,1),_cE=new THREE.Euler(0,0,0,'YXZ'),_cm=new THREE.Matrix4(),_cn=new THREE.Vector3();
// la calle de boxes sube o baja con la pista (de lado es pareja): altura del piso y pendiente en el punto b de cada box. Todo lo demás se mide desde ahí
const cwEy=(c,b)=>c.y0+b*(c.g1+b*c.g2),cwG=(c,b)=>c.g1+2*b*c.g2,
 cwPiso=(c,g)=>{if(!trk.rel)return g;const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+cwEy(c,(p.getX(i)-c.B.x)*c.F.x+(p.getZ(i)-c.B.y)*c.F.y));return g};
const _cw=(c,a,b,o)=>o.set(c.B.x+c.L.x*a+c.F.x*b,cwEy(c,b),c.B.y+c.L.y*a+c.F.y*b);

/* ---------- herramientas (geometría propia, medidas reales en metros) ---------- */
function crewTool(k){return G('cw_'+k,()=>{const p=[],Z=(r1,r2,z0,z1,c,x=0,y=0,n=10)=>{const g=new THREE.CylinderGeometry(r2,r1,z1-z0,n);g.rotateX(Math.PI/2);g.translate(x,y,(z0+z1)/2);p.push([g,c])},
  X=(r,l,c,x,y,z,n=8)=>{const g=new THREE.CylinderGeometry(r,r,l,n);g.rotateZ(Math.PI/2);g.translate(x,y,z);p.push([g,c])},B=(w,h,d,c,x,y,z,rx=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);g.translate(x,y,z);p.push([g,c])};
  const AC=0xaeb3ba,NE=0x1b1d21,OS=0x3a3e45;
  if(k==='key'){Z(.008,.008,0,.3,AC,0,0,6);Z(.014,.014,-.005,.03,OS,0,0,6);Z(.02,.022,.29,.42,0xc81e1a);Z(.024,.024,.41,.44,NE)}// llave larga para el flap: punta en el origen
  else{// gato: eje con dos ruedas, placa que entra debajo del auto, arco, mango largo y manubrio en T doble. Origen en el eje, +z hacia el auto.
   // jackR es el trasero: lleva una torre que apoya bajo la estructura de la cola, a 38 cm del piso
   const s=Math.sin(CJ.f0),c=Math.cos(CJ.f0),R=(r,l,t,col,n=8)=>{const g=new THREE.CylinderGeometry(r,r,l,n);g.translate(0,t+l/2,0);g.rotateX(-CJ.f0);p.push([g,col])};
   for(const x of[-.2,.2]){X(.06,.045,NE,x,0,0,12);X(.024,.05,AC,x,0,0,6)}X(.018,.38,OS,0,0,0);B(.36,.016,.27,AC,0,-.03,.15,.03);B(.36,.075,.014,AC,0,.012,.02,-.25);for(const x of[-.15,.15])B(.022,.03,.25,OS,x,-.016,.11);
   if(k==='jackR'){for(const x of[-.085,.085]){B(.022,.33,.075,AC,x,.14,.22);B(.022,.36,.03,OS,x,.13,.11,.52)}B(.25,.02,.15,AC,0,.3,.22);for(const x of[-.115,.115])B(.02,.05,.15,NE,x,.318,.22)}
   {const g=new THREE.TorusGeometry(.17,.011,5,10,Math.PI);g.rotateX(-CJ.f0);p.push([g,AC])}R(.02,CJ.h,.02,0xd3d6da);R(.033,.14,.17,NE);R(.028,.09,CJ.h-.12,NE);
   const y=CJ.h*c,z=-CJ.h*s;X(.0135,.62,0xd3d6da,0,y,z);for(const x of[-.24,.24])X(.018,.14,NE,x,y,z);X(.011,.5,0xd3d6da,0,y-.085*c,z+.085*s)}
  const g=merge(p);g.userData.keep=1;return g})}
const _cW=new THREE.Color(1,1,1),_c0=new THREE.Matrix4().makeScale(0,0,0);
// rueda suelta: la misma malla que la del auto. En el auto del jugador la marca del flanco toma el color del compuesto
function crewWheel(T,M,ci,max,grp){const o=[],U=S.set.q===0&&typeof cineRub==='function';for(const k in T.wf){if(k==='rubber'||k==='vc'&&U&&T.lo){for(const tp of U?(RC.pit?['lisa0','lisa1','lisa2','inter','lluvia']:['lisa','inter','lluvia']):['']){/* las lisas del Mundial, una por compuesto: las letras del flanco llevan su color */const nc=tp.slice(4),im=new THREE.InstancedMesh(T.wf[k],U?cineRub(nc.length===1&&tp[0]==='l'&&nc<'3'?'lisa':tp,T.fr,T.twF,0,1,0,nc.length===1&&nc<'3'?parseInt(TYRES[nc].c.slice(1),16):0,T.lo?1:0,1):rueGomaM(1),max);im.name='goma';im.userData.tp=tp;if(U)im.material.userData.gp=CREW.gp;im.frustumCulled=false;im.castShadow=im.receiveShadow=true;im.count=0;im.userData.keep=1;grp.add(im);o.push(im)}continue}const s=M[k]||gmat(k,['tyreY','tyreR','tyreW'][ci%3]),u=s.userData;s.userData={};const m=new s.constructor().copy(s);s.userData=u;m.userData={};if(k==='tyreMark'||k==='paint2')m.color.set(0xffffff);vehIbl(m).userData.gp=CREW.gp;
  const im=new THREE.InstancedMesh(T.wf[k],m,max);im.name=k;im.frustumCulled=false;im.castShadow=k!=='tyreTxt';im.receiveShadow=true;if(k==='tyreMark'||k==='paint2')im.setColorAt(0,_cW);/* antes de poner count en 0: el tamaño del color sale de ahí */im.count=0;if(k==='tyreTxt')im.renderOrder=1;im.userData.keep=1;grp.add(im);o.push(im)}return o}
function cwInst(k,max,rough,metal,grp){const im=new THREE.InstancedMesh(crewTool(k),vehIbl(new THREE.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:metal})),max);im.material.userData.gp=CREW.gp;im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;im.count=0;im.userData.keep=1;grp.add(im);return im}

/* ---------- maza: lo que queda a la vista cuando la rueda está afuera ----------
   Medidas reales: disco de carbono de 328 mm adelante y 290 mm atrás, de 32 mm de espesor con el canto perforado; pinza a caballo del disco;
   corona dentada y pernos que arrastran la llanta; eje cónico con rosca y seguro en la punta. Adelante suma el plato y las tomas de aire de
   carbono, donde terminan los brazos de la suspensión (atrás el plato ya viene en el auto). Las cuatro puntas van en una sola malla con un solo
   material: un atlas chico separa acero, aluminio, carbono, rosca y canto perforado. */
function cwHubGeo(T){if(T._hub)return T._hub;const P=[],N=[],U=[],K=[],I=[],D=Math.PI/180,PI=Math.PI,BV={rosca:.4375,acero:.3125,alum:.1875,carb:.0625};let sx=1,ox=0,oy=0,oz=0,cc=null;
 const v=(x,y,z,nx,ny,nz,u,w)=>{P.push(sx*(ox+x),oy+y,oz+z);N.push(sx*nx,ny,nz);U.push(u,w);K.push(cc.r,cc.g,cc.b);return P.length/3-1},t=(a,b,c)=>{sx>0?I.push(a,b,c):I.push(a,c,b)},q=(p,i,f)=>typeof p[i]==='function'?p[i](f):p[i],
 // torneado sobre el eje de la rueda: perfil [x,radio] recorrido hacia afuera por el lomo y hacia el centro por las caras; el ángulo va de adelante (0) hacia arriba (90)
 L=(pf,n,col,m,a0=0,a1=360,rep=0)=>{cc=C(col);for(let i=1;i<pf.length;i++)for(let j=0;j<=n;j++){const g=a0+(a1-a0)*j/n,f=g*D,s=Math.sin(f),c=Math.cos(f),x0=q(pf[i-1],0,g),r0=q(pf[i-1],1,g),x1=q(pf[i],0,g),r1=q(pf[i],1,g),l=Math.hypot(x1-x0,r1-r0)||1,nx=(r0-r1)/l,nr=(x1-x0)/l,
   A=v(x0,r0*s,r0*c,nx,nr*s,nr*c,rep?rep*j/n:x0*160,rep?1:BV[m]),B=v(x1,r1*s,r1*c,nx,nr*s,nr*c,rep?rep*j/n:x1*160,rep?.5:BV[m]);if(j){t(A-2,B-2,A);t(B-2,B,A)}}},
 // caja: centro y tres medios ejes
 X=(o,a,b,c,col,m)=>{cc=C(col);for(const[e,f,g]of[[a,b,c],[b,c,a],[c,a,b]])for(const s of[1,-1]){const l=Math.hypot(...e),n=e.map(k=>s*k/l),k=(p,r)=>v(o[0]+s*e[0]+p*f[0]+r*g[0],o[1]+s*e[1]+p*f[1]+r*g[1],o[2]+s*e[2]+p*f[2]+r*g[2],...n,0,BV[m]),h=[k(-1,-1),k(s,-s),k(1,1),k(-s,s)];t(h[0],h[1],h[2]);t(h[0],h[2],h[3])}},
 // pieza chica apoyada en el radio r y el ángulo f, orientada hacia el centro
 R=(x,r,f,dx,dr,dt,col,m)=>{const s=Math.sin(f*D),c=Math.cos(f*D);X([x,r*s,r*c],[dx/2,0,0],[0,dr/2*s,dr/2*c],[0,-dt/2*c,dt/2*s],col,m)},
 // perno o pistón paralelo al eje, con tapa hacia afuera
 J=(x0,x1,r,f,w,n,col,m)=>{cc=C(col);const cy=r*Math.sin(f*D),cz=r*Math.cos(f*D);let o=v(x1,cy,cz,1,0,0,0,BV[m]);for(let j=0;j<=n;j++){const a=j/n*2*PI,s=Math.sin(a),c=Math.cos(a),A=v(x0,cy+w*s,cz+w*c,0,s,c,0,BV[m]),B=v(x1,cy+w*s,cz+w*c,0,s,c,0,BV[m]),E=v(x1,cy+w*s,cz+w*c,1,0,0,0,BV[m]);if(j){t(A-3,B-3,A);t(B-3,B,A);t(o,E,E-3)}}},
 // sector de corona con las seis caras
 S=(a0,a1,r0,r1,x0,x1,n,col,m)=>{L([[x0,r1],[x1,r1]],n,col,m,a0,a1);L([[x1,r1],[x1,r0]],n,col,m,a0,a1);L([[x1,r0],[x0,r0]],n,col,m,a0,a1);L([[x0,r0],[x0,r1]],n,col,m,a0,a1);cc=C(col);
  for(const[f,g]of[[a0*D,1],[a1*D,-1]]){const s=Math.sin(f),c=Math.cos(f),k=(x,r)=>v(x,r*s,r*c,0,-g*c,g*s,0,BV[m]),h=[k(x0,r0),k(x1,r0),k(x1,r1),k(x0,r1)];g>0?(t(h[0],h[1],h[2]),t(h[0],h[2],h[3])):(t(h[0],h[2],h[1]),t(h[0],h[3],h[2]))}},
 // caño que sigue una lista de puntos [x,radio,ángulo]
 M=(pts,w,n,col,m)=>{cc=C(col);const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x,r,f])=>new THREE.Vector3(x,r*Math.sin(f*D),r*Math.cos(f*D)))),n,w,6),p=g.attributes.position,k=g.attributes.normal,b=P.length/3;for(let i=0;i<p.count;i++)v(p.getX(i),p.getY(i),p.getZ(i),k.getX(i),k.getY(i),k.getZ(i),0,BV[m]);for(let i=0;i<g.index.count;i+=3)t(b+g.index.getX(i),b+g.index.getX(i+1),b+g.index.getX(i+2));g.dispose()};
 for(let i=0;i<4;i++){const F=i<2;sx=i%2?-1:1;ox=F?T.fx:T.rx||T.fx;oy=F?T.fr:T.rr||T.fr;oz=F?T.fz:T.rz;
  const tp=(F?T.twF:T.twR)/2-.035,pl=F?-.14:-.17,d=F?-.094:-.106,e=d+.032,rd=F?.164:.145;
  // eje: base, cono, rosca y punta con el seguro
  L([[e+.011,.061],[e+.022,.061],[e+.022,.047],[e+.027,.0435],[tp-.086,.0345],[tp-.081,.0345],[tp-.081,.0305]],20,0xc3c7cd,'acero');L([[tp-.081,.0318],[tp-.03,.0318]],20,0xb4b8be,'rosca');L([[tp-.03,.0318],[tp-.026,.0265],[tp-.012,.0245]],20,0xc3c7cd,'acero');L([[tp-.012,.0245],[tp-.002,.0225],[tp,.0195],[tp,.012]],16,0xb7dc2c,'carb');L([[tp,.012],[tp-.004,.012],[tp-.004,0]],12,0x3a3d42,'acero');
  for(let j=0;j<10;j++)J(e+.02,e+.04,.0535,j*36+9,.0052,6,0xd4d7db,'acero');
  // campana y corona dentada
  L([[d+.002,.093],[e+.003,.093],[e+.003,.077],[e+.011,.071],[e+.011,.058]],28,0x8b9097,'alum');for(let j=0;j<20;j++)R(e+.003,.0935,j*18,.017,.013,.0135,0xc6cad0,'alum');
  // disco: canto perforado y caras, más claras donde trabaja la pastilla
  L([[d+.0015,rd],[e-.0015,rd]],44,0x606165,'carb',0,360,9);L([[e-.0015,rd],[e,rd-.002]],44,0x55565a,'carb');L([[e,rd-.002],[e,.106]],44,0x5b5c60,'carb');L([[e,.106],[e,.09]],36,0x26272a,'carb');L([[d,.09],[d,rd-.002]],44,0x4b4c50,'carb');L([[d,rd-.002],[d+.0015,rd]],44,0x55565a,'carb');
  // pinza de seis pistones: dos mitades unidas por fuera del disco, pistones y caño de cruce
  const a=F?126:-14,b=F?194:52,c=(a+b)/2,g=(b-a)/2;S(a,b,.1,rd+.02,e+.007,e+.034,9,0x9fa3a9,'alum');S(a,b,.1,rd+.02,d-.032,d-.006,9,0x9fa3a9,'alum');S(a+5,b-5,rd+.006,rd+.022,d-.008,e+.009,8,0x8e9298,'alum');
  for(const k of[-.62,0,.62]){J(e+.033,e+.04,rd-.031,c+g*k,.0165,12,0x74787f,'alum');J(e+.039,e+.042,rd-.031,c+g*k,.009,8,0xc9ccd2,'acero')}for(const k of[-.86,.86])J(e+.033,e+.043,rd+.008,c+g*k,.0062,6,0xd0d3d8,'acero');
  M([[e+.02,rd-.02,b-1],[e+.022,rd-.005,b+7],[e+.004,rd+.016,b+10],[d-.004,rd+.016,b+10],[d-.02,rd-.005,b+7],[d-.02,rd-.02,b-1]],.0032,14,0xc9ccd2,'acero');
  // portamaza entre el plato y el disco
  L([[pl-.004,.082],[d-.034,.078],[d-.02,.068],[d-.002,.068]],24,0x6d7178,'alum');
  if(F){const rp=f=>.167+.026*cwS(.35,-.55,Math.sin(f*D)),w=f=>pl+.01+.1*cwS(188,262,f)*(1-.72*cwS(318,384,f)),rq=f=>rp(f)+.02*cwS(330,384,f);
   // plato de carbono con sus tornillos y, por debajo, la toma de aire curva
   L([[pl,.02],[pl,rp],[pl+.004,rp],[pl+.004,.06]],40,0x1f2023,'carb');for(let j=0;j<9;j++){const f=j*40+12,r=rp(f)-.012;J(pl+.003,pl+.007,r,f,.0052,6,0xaeb2b8,'acero');R(pl-.002,r,f,.005,.009,.009,0xaeb2b8,'acero')}
   L([[pl,f=>rq(f)-.0005],[w,f=>rq(f)+.003]],30,0x202124,'carb',186,386);L([[w,f=>rq(f)+.003],[w,f=>rq(f)-.003]],30,0x34363a,'carb',186,386);L([[w,f=>rq(f)-.003],[pl,f=>rq(f)-.005]],30,0x141517,'carb',186,386);
   // manguera del freno, por encima del brazo superior
   M([[d-.03,rd-.01,a+10],[pl-.02,.19,112],[pl-.05,.2,104],[pl-.12,.2,103]],.0045,12,0x3c3f45,'carb')}}
 const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G2.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G2.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G2.setAttribute('color',new THREE.Float32BufferAttribute(K,3));G2.setIndex(I);G2.userData.keep=1;return T._hub=G2}
// atlas de acabados: arriba el canto perforado del disco (se repite a lo largo), después la rosca y tres franjas lisas; la segunda textura da rugosidad y metal de cada franja
function cwHubMat(){const mp=G('cwhub_c',()=>ctex(256,128,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,128);g.fillStyle='#050506';for(let r=0;r<4;r++)for(let i=-1;i<11;i++){g.beginPath();g.arc((i+(r%2)*.5)*w/10+6,9+r*15.3,4.6,0,7);g.fill()}for(let x=0;x<w;x+=64){const l=g.createLinearGradient(x,0,x+64,0);l.addColorStop(0,'#fff');l.addColorStop(.35,'#c8c8c8');l.addColorStop(.6,'#4a4a4a');l.addColorStop(.8,'#8a8a8a');l.addColorStop(1,'#fff');g.fillStyle=l;g.fillRect(x,64,64,16)}},true)),
 mr=G('cwhub_m',()=>{const d=new Uint8Array(32);[[118,0],[112,232],[66,255],[92,255],[210,10],[210,10],[210,10],[210,10]].forEach(([r,m],i)=>d.set([0,r,m,255],i*4));const x=new THREE.DataTexture(d,1,8,THREE.RGBAFormat);x.wrapS=THREE.RepeatWrapping;x.needsUpdate=true;return x});
 return vehIbl(new THREE.MeshStandardMaterial({vertexColors:true,map:mp,roughnessMap:mr,metalnessMap:mr,roughness:1,metalness:1}))}

/* ---------- armado ---------- */
function crewClear(){pckOff();CREW.tv=false;if(CREW.grp){for(const c of CREW.list){cwNose(c,true);if(c.k.m)cwFoot(c,0)}scene.remove(CREW.grp);CREW.grp.traverse(o=>{if(o.isMesh){if(o.userData.tx)o.userData.tx.dispose();if(o.isInstancedMesh)o.dispose();[].concat(o.material).forEach(m=>m.dispose());if(o.customDepthMaterial)o.customDepthMaterial.dispose();if(!o.geometry.userData.keep&&!o.userData.keep)o.geometry.dispose()}});if(CREW.tx)CREW.tx.dispose()}
 crewHide(false);CREW.grp=null;CREW.gunN=null;CREW.tx=CREW.ap=CREW.hA=null;CREW.on=false;CREW.list=[];CREW.slot=[]}
// puntas del auto (nariz y cola) medidas sobre su malla
function cwEnds(T){if(T._ends)return T._ends;let t=-9,q=9;for(const s of[T.stat,T.nose])for(const k in s||{}){const g=s[k];g.computeBoundingBox();t=Math.max(t,g.boundingBox.max.z);q=Math.min(q,g.boundingBox.min.z)}return T._ends=[t,q]}
function crewBuild(){crewClear();if(!RC||!RC.box||!trk.pit)return;const p=trk.pit,WH=!!RC.pit,RL=WH?CW_FM:CW_F,grp=new THREE.Group();if(!p.tm)pitBoxes();
 p.tm.forEach((ks,ti)=>{if(!ks.length)return;const k=ks[0],x=p.box[ti],T=k.m.T,[tip,tail]=cwEnds(T),F=new THREE.Vector2(x.tx,x.tz),L=new THREE.Vector2(x.nx,x.nz),lm=c=>.2126*c.r+.7152*c.g+.0722*c.b,
   // uniforme de boxes: tela ignífuga antracita con el color del equipo en los vivos y casco negro brillante; los equipos blancos van al revés
   b0=C(k.color||0xffffff),cl=lm(b0)>.55,b=cl?b0.clone().multiplyScalar(.82):new THREE.Color(.0135,.0142,.016).lerp(b0,.012),c20=C(k.color2??0xf2f2f2),sc=cl?suitCols(b,k.color2):{p:lm(b0)>.04?b0:lm(c20)>.04?c20:C(0xe9e9ec)};
  const c={j:ti,ks,k,b:x.b,B:new THREE.Vector2(x.x,x.z),F,L,sg:L.x*F.y-L.y*F.x>0?1:-1,yw:Math.atan2(F.x,F.y),T0:0,T:0,rel:9,st:0,sl:-1,tip,tail,nz:T.noseZ||tip-.8,
   hub:[[T.fx,T.fz,T.twF],[-T.fx,T.fz,T.twF],[T.rx||T.fx,T.rz,T.twR],[-(T.rx||T.fx),T.rz,T.twR]],fr:T.fr||.36,col:b,co2:sc.p,hc:cl?0:1,lf:0,lr:0,dc:1e9,W:[],P:[]};
  {const y=b=>trk.E(x.x+x.tx*b,x.z+x.tz*b),p=(y(6)-(c.y0=y(0)))/6;c.g2=(p+(y(-9)-c.y0)/9)/15;c.g1=p-6*c.g2}
  for(let j=0;j<4;j++)c.W.push({n:{a:0,b:0,y:0,al:0,on:0},o:{a:0,b:0,y:0,al:0,on:0},g:{a:0,b:0,y:0,x:0,e:0,u:0}});
  c.P=RL.map(([r,s,e],j)=>{const O=CW_OUT[r==='S'?r+s:r],h=((ti*7+j*3)*.6180339)%1,jk=r==='FJ'||r==='RJ'||r==='R2',H=O||CW_IN[e<0?1:0][r==='Y'?(s<0?6:7):(s<0?0:3)+'GON'.indexOf(r)],P={c,j,r,s,e,vi:!!O,o:h*9,sc:.965+h*.065,ha:H[0]+(jk?0:(h-.5)*.2),hb:H[1]+(h-.5)*.16,ht:-Math.PI/2+(h-.5)*(jk?.3:.7),dl:O?h*.2:(s<0?.1:.5)+h*.3,hd:(s<0?1.15:.55)+h*.5,
     idle:jk&&WH?10+(j&1):(ti*5+j*3)%10,jk:jk?0:-1,wi:e?(e>0?0:2)+(s>0?0:1):-1,a:0,b:0,th:0,va:0,vb:0,v:0,ph:h,lw:0,kn:0,cr:0,ln:0,tk:0,tc:0,tl:0,hl:0,hr:0,ga:0,gb:0,gt:0,vm:4.3,nf:0,act:0,gl:[0,0,0],fl:[0,0,1],nl:[-1,0,0],el:[1,-.5,-.2],gr:[0,0,0],fr:[0,0,1],nr:[1,0,0],er:[-1,-.5,-.2],lk:[0,1.2,4],kw:0};
   P.a=P.ha;P.b=P.hb;P.th=P.ht;return P});CREW.list.push(c)});
 crewStatic(grp,WH);edEnv();CREW.grp=grp;scene.add(grp);CREW.n=karts.length;CREW.on=true;CREW.t=0;CREW.slot=Array(CW_A).fill(null);
 if(CUE.ok)crewPeople(grp,WH);else CUE.load().then(()=>{if(CUE.ok&&CREW.grp===grp&&!CREW.tx)crewPeople(grp,WH)});crewUpdate(0,true)}
// lo que depende del cuerpo: textura de poses, tres niveles de detalle, sombras y herramientas
function crewPeople(grp,WH){const n=CREW.list.length,tx=CUE.huesos(CW_I+CW_A*CW_P),near=CW_A*CW_P,all=n*CW_P,mk=(l,b,max,lam)=>{const m=CUE.mat({tex:tx,b,lam,team:1});if(!lam)vehIbl(m).userData.gp=CREW.gp;const o=CUE.lote(CUE.geo[l],m,max);grp.add(o);return o};
 CREW.tx=tx;CREW.D=[mk(0,4,near),mk(1,3,near+40),mk(2,2,all,true)];
 // sombras: mallas que solo existen en el mapa de sombras (en el cuadro principal no se dibujan); la intermedia para los de primer plano y la simple para el resto
 CREW.S=[[1,3,near],[2,2,all]].map(([l,b,max])=>{const s=CUE.lote(CUE.geo[l],new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),max,CUE.matS({tex:tx,b}));s.receiveShadow=false;s.onBeforeRender=()=>{s.userData.n=s.geometry.instanceCount;s.geometry.instanceCount=0};s.onAfterRender=()=>{s.geometry.instanceCount=s.userData.n};grp.add(s);return s});
 // sombra de contacto: qué toca el piso en cada pose y un solo lote para gente, ruedas sueltas, gatos y narices
 CREW.hA=new Float32Array((CW_I+CW_A*CW_P)*32);grp.add(CREW.ap=APY.lote(n*CW_P*4+CW_A*16));
 CREW.jk=cwInst('jack',40,.38,.55,grp);CREW.jr=cwInst('jackR',60,.38,.55,grp);
 {{const m=PNM.mat(),mk=(d,x)=>{const o=new THREE.InstancedMesh(PNM.geo(d),m,x);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.setColorAt(0,_cW);o.count=0;o.userData.keep=1;grp.add(o);return o};m.userData.gp=CREW.gp;CREW.gun=mk(0,WH?n*4:CW_A);CREW.gunN=mk(1,8)}{const h=CREW.hb=new THREE.InstancedMesh(cwHubGeo((player||karts[0]).m.T),cwHubMat(),CW_A);h.material.userData.gp=CREW.gp;h.frustumCulled=false;h.receiveShadow=true;h.count=0;h.userData.keep=1;grp.add(h)}CREW.ky=WH?cwInst('key',CW_A,.36,.5,grp):null;const P=player||karts[0],R=karts.find(k=>k.m.T.lo);CREW.W1=crewWheel(P.m.T,P.m.M,P.ci,8,grp);CREW.W2=R?crewWheel(R.m.T,R.m.M,R.ci,(CW_A+1)*8,grp):null;if(WH)crewHoses(grp);else CREW.hs=null}}

/* ---------- lo fijo de cada box: marcas en el piso, columna con los dos brazos de las mangueras, cartel, equipo y fondo del garage ---------- */
function crewStatic(grp,WH){const fl=[],up=[],gi=[],PQ=[],AP=[],p=trk.pit,v=new THREE.Vector3(),fa=PBX.fa-PBX.bx,Y=0xf2c230,W=0xe8e9eb,NG=0x14161a,GR=0x23262c,n=CREW.list.length;
 for(const c of CREW.list){const col=c.k.color||0xffffff,c2=c.k.color2??0xf2f2f2,sg=c.sg,add=(L,g,a,b,y,k,th=0)=>{_cw(c,a,b,v);g.rotateY(c.yw+sg*th);g.translate(v.x,y,v.z);L.push([cwPiso(c,g),k])},
   // raya pintada: centro, ancho, largo y giro (0 = a lo largo de la calle)
   ap=(a,b,hx,hz,r,s,k)=>{_cw(c,a,b,v);const q=cwG(c,b);AP.push([v.x,v.y+cwFl(a)+.008,v.z,c.yw,hx,hz,r,s,k,q*c.F.x,q*c.F.y])},ry=(a,b,w,l,k,th=0)=>add(fl,new THREE.BoxGeometry(w,.012,l),a,b,.034,k,th),bx=(L,wa,h,wb,a,b,y,k)=>add(L,new THREE.BoxGeometry(wa,h,wb),a,b,y,k),
   P3=(a,b,y)=>{_cw(c,a,b,v);return new THREE.Vector3(v.x,y,v.z)},rod=(A,B,r,k,m=8)=>up.push([cwPiso(c,pbRod(A,B,r,m)),k]);
  // piso: rayas amarillas por fuera de las ruedas con una T donde frena cada una, entrada en ángulo, eje blanco delante de la trompa y límites del box
  for(const s of[-1,1]){const x=s*(c.hub[0][0]+c.hub[0][2]/2+.09),f=c.hub[0][1]+c.fr+.05,r=c.hub[2][1]+c.fr+.05;ry(x,r-2.05,.1,1.5,Y);ry(x+s*.3,r-3.1,.1,.95,Y,s*-.7);for(const b of[f,r]){ry(x-s*.12,b,.52,.1,Y);ry(x,b-.3,.1,.36,Y)}ry(x,(f+r)/2-.1,.1,.7,Y);
   ry(s*1.5,c.tip+.25,.1,.62,W,s*.75);ry(s*1.5,c.tip-.12,.1,.62,W,s*-.75)}
  ry(0,c.tip+1.35,.2,2.1,W);ry(0,c.tip+.62,.9,.1,W);ry(1.55,PBX.nose,7.1,.1,W);if(c===CREW.list[n-1])ry(1.55,-9,7.1,.1,W);
  if(!c.j)ry(1.55,-14,7.1,.1,W);
  // columna junto al garage con los dos brazos: suben en diagonal y siguen derechos sobre el box, a la altura de cada eje
  if(WH){const y=2.82,ta=4.75;bx(up,.6,2.3,.62,ta,0,1.15,GR);bx(up,.64,.1,.66,ta,0,2.35,col);bx(up,.02,.8,.46,ta-.31,0,1.5,col);bx(up,.025,.09,.46,ta-.31,0,.98,c2);bx(up,.7,.08,.72,ta,0,.055,NG);ap(ta,0,.33,.34,.02,.2,.8);
   for(const[z,q]of[[c.hub[0][1],.2],[c.hub[2][1],-.2]]){const A=P3(ta,q,2.32),B=P3(3.35,z,y),D=P3(-1.95,z,y);rod(A,B,.06,GR);rod(B,D,.055,GR);rod(P3(2.6,z,y),P3(1.95,z,y),.064,Y);rod(P3(-1.2,z,y),P3(-1.55,z,y),.064,Y);rod(P3(1.3,z,y),P3(.5,z,y),.064,col);rod(P3(ta,q*.6,2.36),P3(1.2,z,y+.02),.012,NG,5);for(const s of[-1,1])rod(P3(s*1.72,z,y),P3(s*1.72,z,y-.17),.03,NG,6)}
   bx(up,.62,.2,.07,0,c.hub[0][1]+.02,y-.17,0x0f1013)}
  // contra la fachada: carro de herramientas delante de una columna y, donde se cambian, dos pilas de cubiertas
  bx(up,.5,.86,1.05,5.72,-4.66,.562,col);for(let i=0;i<4;i++)bx(up,.02,.012,.95,5.465,-4.66,.302+i*.19,c2);bx(up,.54,.04,1.1,5.72,-4.66,1.012,NG);for(const s of[-1,1])add(up,new THREE.CylinderGeometry(.05,.05,.46,8).rotateZ(Math.PI/2),5.72,-4.66+s*.4,.082,NG);ap(5.72,-4.66,.22,.49,.02,.17,.85);
  if(WH)for(const s of[0,1])ap(5.68,-8.15+s*.82,0,0,.34,.2,.85);if(WH)for(const s of[0,1])for(let i=0;i<4;i++){const y=.182+i*.315;add(up,new THREE.CylinderGeometry(.36,.36,.3,16),5.68,-8.15+s*.82,y,NG);if(i===3)add(up,new THREE.CylinderGeometry(.24,.24,.02,14),5.68,-8.15+s*.82,y+.15,0x4a4e55)}
  // postes con cinta entre un box y el otro, pegados al edificio
  for(const b of c.j?[PBX.nose]:[PBX.nose,-9]){for(const a of[5.1,6])rod(P3(a,b,.05),P3(a,b,1),.024,NG,7),add(up,new THREE.CylinderGeometry(.15,.17,.035,12),a,b,.05,NG),ap(a,b,0,0,.16,.1,.7);bx(up,.9,.06,.012,5.55,b,.94,0xd8301f)}
  // adentro: la franja del fondo toma los colores del equipo (edificio.js) y van tres pilas de cubiertas
  if(p.bld){edEquipo(c.j,col,c2);
   for(let i=0;i<3;i++)ap(fa+2+i*.8,-8.4,0,0,.34,.24,.75);for(let i=0;i<3;i++)for(let q=0;q<3;q++)add(gi,new THREE.CylinderGeometry(.36,.36,.3,14),fa+2+i*.8,-8.4,.19+q*.315,i%2?0x1d1f23:0x232529);
   PQ.push(c)}}
 grp.add(APY.fijo(AP));const M=(P,m,sh)=>{if(!P.length)return;m=new THREE.Mesh(merge(P),m);m.receiveShadow=!!sh;m.castShadow=sh===2;grp.add(m);return m},LA=o=>new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},o)),nt=trk.night;
 M(fl,LA({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),1);M(up,LA({}),2);M(gi,new THREE.MeshBasicMaterial({vertexColors:true,color:C(nt?0xf2f2f2:0xc4c4c4)}),0);
 // cartel con el nombre de cada equipo sobre las puertas: una sola textura con una franja por equipo
 if(PQ.length){const RH=80,tx=ctex(1024,RH*PQ.length,(g,w)=>PQ.forEach((c,i)=>{const h=x=>'#'+(x??0xf2f2f2).toString(16).padStart(6,'0'),b=c.k.color||0xffffff,q=C(b),dk=.2126*q.r+.7152*q.g+.0722*q.b>.3,y=i*RH;g.fillStyle=h(b);g.fillRect(0,y,w,RH);g.fillStyle=h(c.k.color2);g.fillRect(0,y,26,RH);g.fillRect(w-26,y,26,RH);
    g.fillStyle=dk?'#14161a':'#fff';g.textAlign='center';g.textBaseline='middle';let f=52;const t=(c.j?c.k.tm||'':c.k.tmn||'RISE GP').toUpperCase();do g.font='700 '+f+'px RiseD,sans-serif';while(g.measureText(t).width>w-110&&(f-=2)>20);g.fillText(t,w/2,y+RH*.53)})),
   P=[],N=[],U=[],I=[];PQ.forEach((c,i)=>{const o=i*4,n=PQ.length,a=fa-.115,h=.275,w=3.52;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){/* se lee desde la calle */_cw(c,a,-2.5+x*w*c.sg,v);P.push(v.x,v.y+3.88+y*h,v.z);N.push(-c.L.x,0,-c.L.y);U.push((x+1)/2,1-(i+(1-y)/2)/n)}I.push(o,o+1,o+2,o,o+2,o+3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:nt?.5:.1}));m.userData.tx=tx;grp.add(m)}
 if(WH){// semáforo de salida colgado del brazo delantero, mirando al piloto
  const g=new THREE.CircleGeometry(.062,14);g.rotateY(Math.PI);const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xffffff}),n*2);im.frustumCulled=false;CREW.list.forEach((c,i)=>{for(const s of[0,1]){_cw(c,s?.15:-.15,c.hub[0][1]-.025,_cp);_cp.y+=2.65;_cE.set(0,c.yw,0);im.setMatrixAt(i*2+s,_cm.compose(_cp,_cq.setFromEuler(_cE),_cs.set(1,1,1)));im.setColorAt(i*2+s,cwLC[s?0:1])}});CREW.lt=im;grp.add(im)}else CREW.lt=null}
const cwLC=[new THREE.Color(.05,.012,.012),new THREE.Color(.012,.05,.02),new THREE.Color(2.4,.1,.06),new THREE.Color(.1,2.2,.45)];// semáforo: rojo y verde, apagados y encendidos
// mangueras: del brazo a la pistola, un tubo por pistola que se rearma cuando se mueve. En espera la pistola cuelga de la suya, a mano
const HS={n:25,r:5};function crewHoses(grp){const m=CREW.list.length*4,V=HS.n*HS.r,g=new THREE.BufferGeometry(),ix=[];for(let h=0;h<m;h++)for(let i=0;i<HS.n-1;i++)for(let j=0;j<HS.r;j++){const a=h*V+i*HS.r+j,b=h*V+i*HS.r+(j+1)%HS.r;ix.push(a,b,a+HS.r,b,b+HS.r,a+HS.r)}
 g.setIndex(ix);for(const k of['position','normal']){const A=new THREE.BufferAttribute(new Float32Array(m*V*3),3);A.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,A)}const o=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:C(0x15171b)}));o.frustumCulled=false;o.castShadow=true;grp.add(o);CREW.hs=o}
// la manguera se acuesta en el piso con una curva, sin quebrarse
const cwPisoM=y=>y>.3?y:Math.max(.013,.02+.05*(Math.log(1+Math.exp((y-.02)/.05))-.693));
function cwHose(c,h,x,y,z,da,dy){const g=CREW.hs.geometry,P=g.attributes.position.array,N=g.attributes.normal.array;let o=(CREW.list.indexOf(c)*4+h)*HS.n*HS.r*3;const s=h%2?-1:1,q=_cw(c,s*1.72,c.hub[h][1],_cn),e=cwS(.25,1,c.W[h].g.e),k=-c.sg*s,g0=q.y,sl=cwG(c,c.hub[h][1])*k,
  // tres apoyos (brazo, piso y pistola) con su dirección; colgada, los tres quedan en la misma vertical
  A=[q.x,g0+2.66,q.z],E=[x,g0+y,z],M=[lerp((A[0]+x)/2,q.x+c.L.x*s*.16+c.F.x*.60*k,e),lerp(g0+(2.66+y)/2,g0+.03+sl*.60,e),lerp((A[2]+z)/2,q.z+c.L.y*s*.16+c.F.y*.60*k,e)],
  D0=[0,-(1.35+1.1*e),0],D1=[lerp((x-A[0])*.5,(x-M[0])*2.3,e),lerp((y-2.66)*.5,-.02,e),lerp((z-A[2])*.5,(z-M[2])*2.3,e)],D3=[0,1,2].map(i=>D1[i]*lerp(1,.42,e)),lv=lerp(.6,.34,e),D2=[-c.L.x*da*lv,-dy*lv,-c.L.y*da*lv];
 for(let i=0;i<HS.n;i++){const sg=i/(HS.n-1)*2,j=sg<1?0:1,t=j?Math.pow(sg-1,1.3):1-Math.pow(1-sg,1.9),t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=3*t2-2*t3,h3=t3-t2,d0=6*t2-6*t,d1=3*t2-4*t+1,d3=3*t2-2*t,p=j?M:A,r=j?D3:D0,v=j?E:M,f=j?D2:D1,H=n=>p[n]*h0+r[n]*h1+v[n]*h2+f[n]*h3,T=n=>(p[n]-v[n])*d0+r[n]*d1+f[n]*d3,a=H(0),b=cwPisoM(H(1)-g0)+g0,e=H(2);let tx=T(0),ty=T(1),tz=T(2);
  // dos direcciones perpendiculares a la manguera
  let l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;let ux=c.F.x,uz=c.F.y,uy=0,w=ux*tx+uz*tz;ux-=tx*w;uy-=ty*w;uz-=tz*w;l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux;
  for(let j=0;j<HS.r;j++){const q=j/HS.r*6.2832,cs=Math.cos(q),sn=Math.sin(q),nx=ux*cs+vx*sn,ny=uy*cs+vy*sn,nz=uz*cs+vz*sn;P[o]=a+nx*.0145;P[o+1]=b+ny*.0145;P[o+2]=e+nz*.0145;N[o]=nx;N[o+1]=ny;N[o+2]=nz;o+=3}}CREW.hsD=1}

/* ---------- movimiento de cada persona ---------- */
const cwGo=(P,a,b,t,vm=4.3)=>{P.ga=a;P.gb=b;P.gt=t;P.vm=vm},cwAt=(P,r=.3)=>Math.abs(P.ga-P.a)<r&&Math.abs(P.gb-P.b)<r;
const cwCer=(P,a=.9,b=.35)=>cwS(a,b,Math.hypot(P.ga-P.a,P.gb-P.b));
function cwWalk(P,dt){if(!(dt>0))return;const da=P.ga-P.a,db=P.gb-P.b,d=Math.hypot(da,db),ac=10;
 if(P.pg&&P.pw){/* llevan algo entre dos: van a la velocidad de la pieza, sin atrasarse */let x=(P.ga-P.oa)/dt+da*7,y=(P.gb-P.ob)/dt+db*7;const l=Math.hypot(x,y),m=Math.min(1,P.vm*1.25/(l||1)),k=Math.min(1,dt*16);P.va+=(x*m-P.va)*k;P.vb+=(y*m-P.vb)*k;P.v=Math.hypot(P.va,P.vb);P.a+=P.va*dt;P.b+=P.vb*dt;if(P.v<.05)P.v=0}
 else if(d<.012&&P.v<.4){P.a=P.ga;P.b=P.gb;P.va=P.vb=P.v=P.qa=P.qb=0}
 else{const v=Math.min(P.vm,Math.sqrt(2*(P.bk||7)*d)),ux=da/(d||1)*v-P.va,uy=db/(d||1)*v-P.vb,l=Math.hypot(ux,uy),m=ac*(d<.5?1.9:1.05)*dt,f=l>m?m/l:1,j=Math.min(1,dt*24);/* la fuerza no aparece de golpe: sube en unos 80 ms */P.qa+=(ux*f/dt-P.qa)*j;P.qb+=(uy*f/dt-P.qb)*j;P.va+=P.qa*dt;P.vb+=P.qb*dt;P.v=Math.hypot(P.va,P.vb);const s=P.v*dt;if(s>d&&d<.08){P.a=P.ga;P.b=P.gb;P.va=P.vb=P.v=P.qa=P.qb=0}else{P.a+=P.va*dt;P.b+=P.vb*dt}}
 P.oa=P.ga;P.ob=P.gb;P.pw=P.pg;
 // en un trayecto largo mira hacia donde corre; cerca del puesto, hacia el trabajo, y los pies acompañan de costado o para atrás
 const far=d>1.25&&P.v>.8&&!P.nf,mv=Math.atan2(P.va,P.vb),e=cwW((far?mv:P.gt)-P.th);{const h=Math.min(dt,.05);P.wt=clamp((P.wt||0)+(e*110-20*(P.wt||0))*h,-8.5,8.5);P.th=cwW(P.th+P.wt*h)}let lw=0,rv=1;
 if(!far&&P.v>.2){let r=cwW(mv-P.th);if(Math.abs(r)>Math.PI/2){r-=Math.sign(r)*Math.PI;rv=-1}lw=clamp(r,-1.15,1.15)*Math.min(1,P.v/.7)}P.lw+=(lw-P.lw)*Math.min(1,dt*11);P.ph+=CUE.cad(P.v)*dt*rv;
 const Z=cwZ(P),g=(k,i,a,w)=>{Z.x[i]=P[k];P[k]=clamp(pioRes(Z,i,a,w*P.rt,.88,dt),0,1.2)};g('kn',13,P.tk,12.5);if(P.kn>1)P.kn=1;g('cr',14,P.tc*(1+.12*P.jt),10.5);g('ln',15,P.tl*(1+.07*P.jt),P.vl?14:10.5)}
// punto del box en el marco de la persona
function cwL(P,a,b,y,o){const s=Math.sin(P.th),c=Math.cos(P.th),da=a-P.a,db=b-P.b;o[0]=P.c.sg*(da*c-db*s)/P.sc;o[1]=(y+cwEy(P.c,b)-cwEy(P.c,P.b))/P.sc;o[2]=(da*s+db*c)/P.sc;return o}
const cwD=(P,da,db,y,o)=>{const s=Math.sin(P.th),c=Math.cos(P.th);o[0]=P.c.sg*(da*c-db*s);o[1]=y;o[2]=da*s+db*c;return o},cwV=(o,x,y,z)=>{o[0]=x;o[1]=y;o[2]=z};
// manos en la rueda, una de cada lado: por los costados si va en brazos y más arriba si está apoyada (el brazo no llega al medio);
// con la rueda en el auto, la mano que queda lejos pasa por encima
const _wc=[0,0,0];function cwWheelH(P,w,e,wt){cwL(P,w.a,w.b,w.y,_wc);const q=w.al-P.th,ax=P.c.sg*Math.sin(q),az=Math.cos(q),hx=az,hz=-ax,far=hz>0?1:-1,R=P.c.fr+.018,gs=.05*(1-e),sg=az<0?1:-1,g=(o,f,n,ph)=>{const c=Math.cos(ph),s=Math.sin(ph),X=c*hx,Z=c*hz;o[0]=_wc[0]+X*R+ax*gs;o[1]=_wc[1]+s*R;o[2]=_wc[2]+Z*R+az*gs;cwV(n,-X,-s,-Z);cwV(f,-ax*sg*.95,-.1,-az*sg*.95)};
 // el lado de cada mano sale de qué lado queda a la izquierda de la persona
 const L0=hx>=0;const a0=lerp(.82,-.22,cwS(.45,.85,w.y)),fz=(1-e)*cwS(.02,.3,Math.abs(hz)),p0=lerp(a0,far>0?2:.45,fz),p1=Math.PI-lerp(a0,far<0?2:.45,fz);/* sin escalones: antes la mano saltaba 5 cm al girar la rueda */
 g(L0?P.gl:P.gr,L0?P.fl:P.fr,L0?P.nl:P.nr,p0);g(L0?P.gr:P.gl,L0?P.fr:P.fl,L0?P.nr:P.nl,p1);cwV(P.el,1,-.35,-.35);cwV(P.er,-1,-.35,-.35);P.hl=P.hr=wt}
// rueda en brazos (o apoyada en el piso mientras espera)
function cwCarry(P,w,on=1,h=.9){const c=P.c,z=.33+c.hub[P.wi][2]/2+.09*clamp(P.v,0,1),k=P.v<.6&&P.cr>.08&&P.ln>.3?1:0;w.cy=w.cy===undefined?.92:w.cy+((k?c.fr+.012:h)-w.cy)*.18;w.a=P.a+Math.sin(P.th)*z;w.b=P.b+Math.cos(P.th)*z;w.y=w.cy;w.al=P.th+Math.PI;w.on=on}
// manos en el manubrio del gato
function cwJackH(P,l,wt=1){const f=CJ.f0+CJ.df*l,y=.06+CJ.h*Math.cos(f)+cwEy(P.c,P.b+Math.cos(P.th)*CJ.D)-cwEy(P.c,P.b),z=CJ.D-CJ.h*Math.sin(f);for(const[g,F,n,e,s]of[[P.gl,P.fl,P.nl,P.el,1],[P.gr,P.fr,P.nr,P.er,-1]]){cwV(g,s*.24,(y+.03)/P.sc,z/P.sc);cwV(F,0,-.25,1);cwV(n,0,-1,-.15);cwV(e,s,-.3,-.5)}P.hl=P.hr=wt}
const _T=CUE.pose(),_K=CUE.pose(),_cf2=new THREE.Vector3();
/* lo que separa a una persona de un muñeco: nada arranca ni frena de golpe, el torso acusa la inercia y la fuerza, la mirada llega un poco después,
   cada uno tiene su ritmo y nadie queda congelado. Todo son resortes amortiguados (pioRes, en piloto.js) */
const cwZ=P=>{if(!P.z){P.z={x:new Float32Array(18),v:new Float32Array(18)};P.jt=Math.random()*2-1;P.rt=1+.1*(Math.random()*2-1);P.qa=P.qb=P.wt=0}return P.z};
function cwVida(P,dt){const Z=cwZ(P),X=Z.x,R=(i,a,w,z=1)=>pioRes(Z,i,a,w,z,dt),sn=Math.sin(P.th),cs=Math.cos(P.th),q=P.c.sg,t=CREW.t+P.o,g=P.r==='G'?P.c.W[P.wi].g:null,w=g?g.x:P.jk>=0?P.jk:P.r==='O'||P.r==='N'?P.hl:0;
 if(dt>.3||P.zr!==P.row){P.zr=P.row;X[0]=P.v;X[3]=P.hl;X[4]=P.hr;for(let i=0;i<3;i++)X[5+i]=P.lk[i];P.w0=w;return}
 // golpe en el cuerpo: la pistola que agarra o suelta la tuerca, el gato que llega al tope, la rueda que carga su peso o que toca la maza
 if(dt>0){const d=w-(P.w0||0);P.w0=w;Z.v[9]+=clamp(d,-.6,.6)*(g?-1.5:P.jk>=0?1.4:1.1)}
 R(0,P.v,P.v>X[0]?20:13);R(1,clamp((P.qa*sn+P.qb*cs)*.026,-.13,.24),13,.8);R(2,clamp((P.qa*cs-P.qb*sn)*q*.02,-.11,.11),13,.8);
 R(3,P.hl,P.hl>X[3]?30:15);R(4,P.hr,P.hr>X[4]?30:15);if(P.hl>.98&&X[3]>.97)X[3]=1;if(P.hr>.98&&X[4]>.97)X[4]=1;
 for(let i=0;i<3;i++)R(5+i,P.lk[i],15);R(8,P.rz||0,13,.9);R(16,P.bE||0,9,.9);R(9,0,21,.3)}
/* pasos: el pie apoyado queda clavado en el piso, en su lugar y con su dirección, hasta que le toca moverse; entonces se levanta, viaja y se vuelve a apoyar.
   Corriendo, el momento lo marca la captura real; parado o acomodándose, un paso corto cuando el cuerpo ya se corrió (primero el pie que quedó más lejos).
   El peso va a la pierna que sostiene y la cadera baja lo que haga falta para que la pierna llegue. Antes el cuerpo se corría entero y los pies patinaban */
const _pm=[{a:0,b:0,h:0,y:0,c:0,d:0,g:0},{a:0,b:0,h:0,y:0,c:0,d:0,g:0}],_pt=[0,0,0,0,0,0];
function cwPasos(P,dt){const U=CUE,p=U.p,q=P.c.sg,sc=P.sc,sn=Math.sin(P.th),cs=Math.cos(P.th),v=P.v,kn=P.kn;let F=P.pz;const nw=!F||dt>.3||P.pr!==P.row;if(!F)F=P.pz=[0,1].map(()=>({a:0,b:0,h:0,y:0,s:1,T:.2,m:0,a0:0,b0:0,h0:0,pa:0,pb:0,ua:0,ub:0}));P.pr=P.row;
 /* pose: dónde pondría cada pie la captura (a, b, h); c, d y g suman lo que se separan y se abren para hacer fuerza */{const w=(1-kn)*(1-Math.min(1,v/.7)),r=nw?1:Math.min(1,dt*7);P.sW=(P.sW||0)+((P.sw||0)*w-(P.sW||0))*r;P.sF=(P.sF||0)+((P.sf||0)*w-(P.sF||0))*r}
 for(let i=0;i<2;i++){const A=(i?20:16)*3,B=A+3,m=_pm[i],f=F[i],x=q*p[B]*sc,z=p[B+2]*sc;m.a=P.a+x*cs+z*sn;m.b=P.b-x*sn+z*cs;m.h=P.th+q*Math.atan2(p[B]-p[A],p[B+2]-p[A+2]);m.y=U.alto(i?20:16);{const l=i?-1:1,X=q*l*P.sW,Z=l*P.sF;m.c=m.a+X*cs+Z*sn;m.d=m.b-X*sn+Z*cs;m.g=m.h+q*l*(P.sW*1.5+Math.max(0,-l*P.sF)*.9)}
  if(nw){f.a=f.pa=m.c;f.b=f.pb=m.d;f.h=m.g;f.s=1;f.y=0;f.ua=f.ub=0}else if(dt>0){const k=Math.min(1,dt*14);f.ua+=((m.c-f.pa)/dt-f.ua)*k;f.ub+=((m.d-f.pb)/dt-f.ub)*k;f.pa=m.c;f.pb=m.d}}
 const er=i=>Math.hypot(_pm[i].c-F[i].a,_pm[i].d-F[i].b)+.12*Math.abs(cwW(_pm[i].g-F[i].h)),i0=er(1)>er(0)?1:0,lim=kn>.4?.045:.055+.13*Math.min(v,2.2);
 if(dt>0)for(const i of[i0,1-i0]){const f=F[i],o=F[1-i],m=_pm[i],e=er(i);
  if(f.s>=1){if(e>1.6){f.a=m.c;f.b=m.d;f.h=m.g}else if((o.s>=1||v>.8&&o.s>.7||v>2.2||e>.5&&o.s>.4)&&(v>.9&&m.y>.03||e>lim||Math.abs(cwW(m.g-f.h))>.5)){f.s=0;f.a0=f.a;f.b0=f.b;f.h0=f.h;f.m=v>.9?1:0;f.T=f.m?.17:clamp(.17+.3*e,.19,.31);f.d=e}}
  if(f.s<1){f.s+=dt/f.T;const s=Math.min(1,f.s),k=s*s*(3-2*s),l=f.m?0:(1-s)*f.T*.9+.05,x=clamp(f.ua*l,-.24,.24),z=clamp(f.ub*l,-.24,.24);f.a=lerp(f.a0,m.c+x,k);f.b=lerp(f.b0,m.d+z,k);f.h=f.h0+cwW(m.g-f.h0)*k;f.y=Math.min(.085,.022+.16*f.d)*Math.sin(Math.PI*Math.min(1,s*1.04))*(kn>.4?.5:1);if(f.m){f.y=Math.max(f.y*(1-k),m.y);if(s>=1&&m.y>.022)f.s=.999}else if(s>=1)f.y=0}else f.y=0}
 // adónde va cada tobillo, y cuánto baja y se corre la cadera
 let ba=0,sx=0,sz=0,ai=0;for(let i=0;i<2;i++){const f=F[i],m=_pm[i],A=(i?20:16)*3,H=(i?18:14)*3,da=f.a-m.a,db=f.b-m.b,j=i*3;_pt[j]=p[A]+q*(da*cs-db*sn)/sc;_pt[j+1]=p[A+1]+f.y-m.y;_pt[j+2]=p[A+2]+(da*sn+db*cs)/sc;
  const L=.985*(Math.hypot(p[H+3]-p[H],p[H+4]-p[H+1],p[H+5]-p[H+2])+Math.hypot(p[A]-p[H+3],p[A+1]-p[H+4],p[A+2]-p[H+5])),h=Math.hypot(_pt[j]-p[H],_pt[j+2]-p[H+2]),y=p[H+1]-_pt[j+1];if(h*h+y*y>L*L)ba=Math.max(ba,y-Math.sqrt(Math.max(0,L*L-h*h)));
  if(f.s<1&&!f.m){const o=1-i,s=Math.sin(Math.PI*f.s);ai=Math.max(ai,s);sx+=s*clamp((p[(o?20:16)*3]-p[0])*.22,-.035,.035);sz+=s*clamp((p[(o?20:16)*3+2]-p[2])*.12,-.025,.025)}}
 const Z=P.z,t=CREW.t+P.o,qu=(1-Math.min(1,v*2))*(1-kn);ba=pioRes(Z,12,Math.min(ba,.20)+.012*ai,34,1,dt);sx=pioRes(Z,10,sx+qu*.011*Math.sin(t*.83+P.jt*3),13,1,dt);sz=pioRes(Z,11,sz+qu*.007*Math.sin(t*.61+P.jt),13,1,dt);if(ba>.003||Math.abs(sx)+Math.abs(sz)>.002)U.drop(Math.max(0,ba),sx,sz);
 for(let i=0;i<2;i++){const f=F[i],j=i*3,A=i?20:16;U.planta(i?'r':'l',_pt[j],_pt[j+1],_pt[j+2]);const h=clamp(q*cwW(f.h-_pm[i].h),-1,1);if(Math.abs(h)>.01)U.turn(A,U.ax(0,1,0,h))}}
function cwPose(P){const t=CREW.t+P.o,U=CUE,kn=cwS(0,1,P.kn),dt=P.pt===undefined?9:Math.max(0,CREW.t-P.pt),X=cwZ(P).x;P.pt=CREW.t;cwVida(P,dt);const wl=clamp(X[3],0,1),wr=clamp(X[4],0,1),re=.5+.5*Math.sin(t*1.75+P.jt);U.loco(_T,X[0],P.ph,t);
 // de rodillas, la inclinación elige el momento del clip: de erguido a volcado sobre la rueda
 if(kn>.01){if(P.ck)U.samp(_K,'cuclillas',.6+.35*Math.sin(t*.8));else U.samp(_K,'kneel',Math.max(.02,.04+1.15*clamp(P.ln+.5*X[9],0,1)+.02*Math.sin(t*1.6)+.015*Math.sin(t*.7+P.jt*4)));U.mix(_T,_T,_K,kn)}U.fk(_T);if(P.r==='G'&&P.s*P.c.sg>0)U.espejo();
 if(Math.abs(P.lw)>.02){const a=P.lw*P.c.sg;U.turn(0,U.ax(0,1,0,a));for(const j of[1,2,3])U.turn(j,U.ax(0,1,0,-a/3))}
 /* inercia: al arrancar se vuelca hacia adelante y al frenar, hacia atrás; más el golpe de la herramienta y la respiración */U.lean(X[1]*(1-kn*.6)+X[9]*.8+.012*re-X[16],X[9]*.35*(P.s||1)*P.c.sg,-X[2]*(1-kn*.6));
 U.dobla(P.ln*(1-kn),P.cr+(P.cr>.05?.012*Math.sin(t*1.1+P.jt*5):0),-P.cr*.3);if(X[8]>.004)U.drop(1.15*X[8]*X[8],0,-X[8]);
 // si las manos no llegan, se agacha lo justo para llegar
 if(kn<.5)U.alcanza(P.gl,wl,P.gr,wr);
 U.ground();cwPasos(P,dt);
 if(P.kw>.01)U.look(X[5],X[6],X[7],P.kw);if(wl>.01)U.grab('l',P.gl,P.fl,P.nl,P.el,wl);if(wr>.01)U.grab('r',P.gr,P.fr,P.nr,P.er,wr);U.put(CREW.tx.image.data,P.row);U.huella(CREW.hA,P.row)}

/* ---------- parada: qué hace cada puesto ---------- */
// k.pitPh: 1 entrada, 2 calle de boxes, 3 detenido, 4 saliendo. c.st: 0 en espera, 1 llamados, 2 trabajando, 3 terminó
// a quién atiende: con dos autos por equipo, el que está en el box o el primero que viene; si paran juntos, uno atrás del otro sin que la gente se vaya
function crewNext(c){let b=null,m=1e9;for(const k of c.ks){if(k.dnf||!(k.pitPh>0&&k.pitPh<4))continue;const d=k.pitPh===3?-9:boxD(k);if(d<m){m=d;b=k}}if(!b||b===c.k||c.st===3&&(c.rel<1||c.k.pitPh===4&&!c.k.px&&boxD(c.k)>-10))return;crewDone(c);cwNose(c,true);c.ft=null;c.k=b}
function crewCar(c,dt){const rp=state==='replay',WH=!!RC.pit;if(!rp&&c.ks.length>1&&(c.st===0||c.st===3))crewNext(c);
 const k=c.k,m=k.m,d=boxD(k),call=!rp&&(k.pitPh===1||k.pitPh===2)&&d<150&&d>-3&&!pitPass(c.j,k);
 if(!rp&&k.pitPh===3){if(c.st!==2){if(c.st!==1)crewCall(c);c.st=2;c.T0=Math.max(.5,k.pitT);c.E=k.pitE||0;c.ew=c.E?k.pitW:-1;c.tb=k.pitB||2.5;c.pf=k.pitF||1;c.ns=k.dmg>0;c.nl=(k.m.pzE|0)>9;c.rx=typeof dmOf==='function'&&dmOf(k).rw>=.3}c.T=c.T0-k.pitT;c.rel=0}
 else if(c.st===2){c.st=3;c.rel=0;crewDone(c)}
 if(call&&(c.st===0||c.st===3&&c.rel>1))crewCall(c);if(c.st===0)return;
 /* un auto que pasa antes los manda de vuelta adentro; los de las ruedas vuelven con la nueva en la mano */if(c.st===1&&!call)c.st=3,c.rel=1.6,c.ab=1;if(c.st===3){c.rel+=dt;if(rp||c.rel>9||c.rel>2.5&&c.P.every(P=>!P.act||P.hm&&cwAt(P,.15))){crewHome(c);return}}
 c.t1=(c.t1||0)+dt;const T=c.st===2?c.T:c.st===3?99:-1,T0=c.T0||2.5,W1=!WH&&c.wm>0,ks=W1?1.85*(c.pf||1):clamp((c.tb||2.5)/2.5,.2,1.9),st=c.st===2,NS=c.ns&&c.st>1,nq=WH?1.1:c.wm&3?1.9:0,
  // la nariz usa el tiempo que queda después de sacar las ruedas, menos el que lleva el alerón trasero
  fn=Math.max(.5,(T0-(c.E||0)-(c.rx?7.5*(c.pf||1):0)-.6-nq)/3.4);
 // w: mientras el auto llega esperan un paso más afuera y se arriman cuando está frenando; x: antes de la salida se corren
 const u=(a,b)=>st?cwS(a*ks,b*ks,T):c.st===3?1:0,dn=(a,b)=>st?cwS(T0-a,T0-b,T):c.st===3?1:0,kb=Math.min(0,(k.x-c.B.x)*c.F.x+(k.z-c.B.y)*c.F.y),kl=Math.max(.7,ks),U={u,dn,T,T0,ks,st,NS,nq,fn:c.fn=fn,WH,d,kb,w:c.st===1?cwS(.4,2.3,d):0,x:c.st===3||st&&T>T0-.42&&!(c.j===1&&player.pitPh===2)?1:0,lk:(a,b)=>st?cwS(a*kl,b*kl,T):0};
 // el auto sube con los gatos: adelante y atrás por separado
 const on=c.sl>=0;const cae=t=>{t=T-T0+t;return t<=0?1:Math.max(0,1-(t/.124)**2)},pe=k.pe,l0=c.lf,l1=c.lr;c.lf=st&&on&&(WH||c.ns||c.wm&3)?U.lk(.12,.36)*cae(.68):0;c.lr=st&&on&&(WH||c.wm&12)?U.lk(.26,.46)*cae(.57):0;if(st&&pe&&dt>0){if(l0>.03&&!c.lf){pe.vz-=.34;pe.vp+=.17}if(l1>.03&&!c.lr){pe.vz-=.38;pe.vp-=.2}/* la rueda que sale y la que entra también lo mueven */const e=c.T1||0;for(const[q,f]of[[.46,.05],[1.12,-.07]])if(e<q*ks&&T>=q*ks){pe.vr+=f;pe.vz-=.03}}c.T1=st?T:0;if(st&&(c.lf||c.lr)){m.g.position.y+=.075*(c.lf+c.lr)/2;m.g.rotation.x+=(c.lr-c.lf)*.075/(c.hub[0][1]-c.hub[2][1])}
 cwFoot(c,(c.lf+c.lr)/2);
 // ruedas del auto: salen y entran de a una adelante; las traseras son un solo cuerpo
 if(WH){const off=c.of=st&&on&&T>.42*ks&&T<1.15*ks;for(const f of m.fw)f.pv.visible=!off;m.rw.visible=!off}
 else if(W1){const off=c.of=st&&on&&T>.42*ks&&T<1.15*ks,i=c.w1,r=cwReal(c,i),U3=m.ru;if(i<2)m.fw[r].pv.visible=!off;else if(U3&&U3.length>3)U3[r].w.visible=!off;else{/* rivales: las dos de atrás son una sola pieza; mientras falta una, la otra se dibuja aparte */m.rw.visible=!off;const j=i^1,o=c.W[j].o;if(off){o.a=c.hub[j][0];o.b=c.hub[j][1];o.y=c.fr+.075*c.lr;o.al=(j&1?-1:1)*Math.PI/2;o.on=1}else o.on=0}}
 if(st&&on&&T>1.12*ks&&!k.gNu&&(WH||W1)){k.gNu=WH?15:1<<cwReal(c,c.w1);if(WH&&S.set.q===0)cineGomas()}
 if(on&&(c.st>=2||c.nn))crewNose(c,U);
 if(!on||!CREW.tx||!CREW.grp.visible){for(const P of c.P)cwTask(P,c,U,dt);return}
 for(const P of c.P)cwTask(P,c,U,dt);crewProps(c,U,dt);const ev=c.dc<45?1:c.dc<95?2:4;if(dt===0||(CREW.f+c.sl)%ev===0)for(const P of c.P)if(P.act)cwPose(P)}
function crewCall(c){const hot=c.st===3&&c.sl>=0,ab=hot&&c.ab,s=hot?c.sl:c.j?CREW.slot.indexOf(null,1):0,WH=!!RC.pit;c.wm=cwMask(c);c.w1=c.wm&1?0:c.wm&2?1:c.wm&4?2:3;c.st=1;c.T=0;c.t1=hot?1:0;c.rel=0;c.ab=0;c.ns=c.k.dmg>0;c.rx=typeof dmOf==='function'&&dmOf(c.k).rw>=.3;c.sl=s;if(s>=0)CREW.slot[s]=c;
 c.P.forEach((P,j)=>{const g=P.r==='G'||P.r==='O'||P.r==='N';if(g&&!WH&&c.wm){P.wi=c.w1;P.s=c.w1&1?-1:1;P.e=c.w1<2?1:-1}P.act=s>=0&&(P.r==='C'||P.r==='S'||(P.r==='Y'?c.ns:WH||(g?c.wm:P.r==='RJ'?c.wm&12:P.r==='FJ'?c.ns||c.wm&3:c.ns)))?1:0;P.row=s>=0?CW_I+s*CW_P+j:P.idle;P.hm=0;P.st2=0;/* si ya están afuera, los de las ruedas dejan la usada y buscan otra */P.ft=hot&&!ab&&(P.r==='O'||P.r==='N')?1:0;if(!hot){P.a=P.ha;P.b=P.hb;P.th=P.ht;P.v=P.va=P.vb=P.kn=P.cr=P.ln=P.lw=P.hl=P.hr=P.kw=0}});
 for(const w of c.W){if(!ab){w.n.on=0;w.n.cy=undefined}if(!hot){w.o.on=0;w.o.cy=undefined;w.g.e=w.g.x=w.g.u=0}}}
// con el auto en los gatos, la huella de los neumáticos en el piso se aclara (si no, queda una mancha donde no hay rueda)
function cwFoot(c,u){const o=c.ft||(c.ft=c.k.m.g.getObjectByName('foot'));if(!o||!u&&!c.fm)return;if(!u){o.material=c.f0;c.fm.dispose();c.fm=null;return}if(!c.fm){c.f0=o.material;c.fm=c.f0.clone();c.fm.onBeforeCompile=c.f0.onBeforeCompile;c.fm.customProgramCacheKey=c.f0.customProgramCacheKey;o.material=c.fm}c.fm.opacity=c.f0.opacity*(1-.75*u)}
function crewDone(c){cwFoot(c,0);const m=c.k.m;for(const f of m.fw)f.pv.visible=true;m.rw.visible=true;if(m.ru)for(const u of m.ru)u.w.visible=true}
function crewHome(c){if(c.sl>=0)CREW.slot[c.sl]=null;c.sl=-1;c.st=0;c.T0=0;crewDone(c);cwNose(c,true);for(const P of c.P){P.act=0;P.a=P.ha;P.b=P.hb;P.th=P.ht;P.v=0}for(const w of c.W)w.n.on=w.o.on=0;c.gd=0}
// destino, postura y manos según el puesto y el momento
function cwTask(P,c,U,dt){if(!P.act)return;cwZ(P);P.nf=P.pg=P.bk=P.rz=0;const{T,T0,ks,st,NS,WH,u,dn,d,kb,w:wt,x:ex}=U,s=P.s,hf=Math.PI/2,H=P.wi>=0?c.hub[P.wi]:null,k=c.k;P.tk=P.tc=P.tl=0;P.hl=P.hr=0;P.sw=.035;P.sf=P.jt>0?.05:-.05;P.ck=0;P.bE=0;let kw=.75;
 const rr=P.e<0;if(c.st===1&&c.t1<P.dl){cwGo(P,P.ha,P.hb,P.ht);cwWalk(P,dt);return}
 // terminó: cada uno vuelve cuando el auto ya pasó (los del lado de la calle, más tarde)
 if(P.ft){cwGo(P,P.ha,P.hb,P.ht,P.r==='O'?3.3:4.3);if(P.r==='O'&&c.W[P.wi].o.on){cwCarry(P,c.W[P.wi].o);cwWheelH(P,c.W[P.wi].o,1,1)}if(cwAt(P,.5)){P.ft=0;if(P.r==='O'){c.W[P.wi].o.on=0;c.W[P.wi].o.cy=undefined}}P.kw*=.9;cwWalk(P,dt);return}
 const back=c.st===3&&c.rel>P.hd&&(P.s>=0||c.ab||k.pitPh!==4||d<-9);P.hm=back;if(back&&c.ab&&P.r==='N'){cwGo(P,P.ha,P.hb,P.ht,3.6);cwCarry(P,c.W[P.wi].n);cwWheelH(P,c.W[P.wi].n,1,1);P.kw*=.9;cwWalk(P,dt);return}const kc=c.st===3?Math.min(9,c.rel*c.rel*4.5):st?0:-Math.max(0,d);cwL(P,c.st===3?-Math.min(3,c.rel*.8):0,kc+.5,.7,P.lk);
 if(back){cwGo(P,P.ha,P.hb,P.ht,P.r==='O'?3.3:3.8);kw=0;if(P.r==='O'){cwCarry(P,c.W[P.wi].o);cwWheelH(P,c.W[P.wi].o,1,1)}else if(P.jk>=0&&(WH||c.wm)){P.jk=0;cwJackH(P,0)}P.kw+=(kw-P.kw)*Math.min(1,dt*8);cwWalk(P,dt);return}
 const face=(a,b)=>Math.atan2(a-P.ga,b-P.gb),ar=()=>cwAt(P,.4)?1:0,/* sigue con la vista a su rueda mientras el auto llega; cuando sale, al auto */mira=()=>{if(c.st<3)cwL(P,H[0],H[1]-(c.st===1?clamp(d,0,30):0),c.fr,P.lk)};
 if(P.r==='G'){// pistola: de rodillas frente a la tuerca; afloja, retira, espera la rueda nueva, ajusta y levanta la mano
  /* mientras pasan las ruedas se echa para atrás con la pistola: la cabeza queda fuera del camino */const g=c.W[P.wi].g,rt=st?u(.36,.5)-u(1.04,1.2):0;/* de rodillas no se arrastra: se echa hacia atrás sentándose sobre el talón */P.rz=.06+.16*wt+(rr?.17:.12)*rt+.12*(g.u||0);cwGo(P,s*(Math.abs(H[0])+H[2]/2+.74+(rr?.22:.10)*wt),H[1],-s*hf);P.tk=ar();P.vl=7;P.bk=12;const E=c.ew===P.wi?c.E:0,v=(a,b)=>st?cwS(a*ks+E,b*ks+E,T):c.st===3?1:0,re=q=>{const t=1.6*ks+E*q;return cwS(t-.1,t,T)-cwS(t+.06,t+.17,T)},x=st?u(0,.1)-u(.4,.48)+u(1.12,1.2)-v(1.66,1.76)-(E?.8*(re(.35)+re(.75)):0):0,up=v(1.76+.09*P.jt,1.98+.1*P.jt);g.x=x;g.u=up;g.r=rt;/* rodilla en el piso y torso a unos 40°, con la cabeza por encima de la goma: ve la tuerca entre los brazos. Al terminar se endereza y levanta la mano */P.tl=st?(.13+.09*x)*(1-.8*rt)*(1-up):.03*(1-wt);P.bE=.10*wt+.16*up;const e=g.e;
  if(e>0){const w=cwS(0,.3,e)*(1-(g.f||0));cwGunH(P,c,g,w,w*(1-up));if(up>.01){const q=up;P.gl[0]=lerp(P.gl[0],.30,q);P.gl[1]=lerp(P.gl[1],1.47,q);P.gl[2]=lerp(P.gl[2],.20,q)+.16*Math.sin(q*Math.PI);cwV(P.fl,0,1,.12);cwV(P.nl,-.2,0,1);P.hl=w}}mira();P.lk[1]-=.06*(1-x)}
 else if(P.r==='O'){// saca la rueda vieja: espera agachado al lado de donde va a quedar, con las manos listas; da el último paso con el auto frenando, tira y se la lleva
  const w=c.W[P.wi].o,h0=Math.abs(H[0]),f0=h0+H[2]/2,yh=c.fr+.075*(P.e>0?c.lf:c.lr),wk=st&&T<.46*ks||c.st===1&&d<.34&&!ex,
   /* la rueda sale derecha hasta librar el eje, se corre hacia adelante por delante del de la pistola y recién ahí la abraza */e1=u(.42,.56),e2=u(.52,.76),e3=u(.72,1.02);P.bk=st?15:12;
  if(wk)cwGo(P,s*(h0+.50),H[1]+.74,0,4.4);else cwGo(P,s*(f0+(st||c.st===3?.92-.2*(1-e3):.66)+(rr?s>0?1:.6:.3)*wt+(rr||s>0?.2:.42)*ex),H[1]+1.02+(c.ns?0:.2)*(st?u(.46,.8):c.st===3?1:0),0,wt||ex?4:3.6);P.gt=face(H[0],H[1]);const a=ar(),on=st&&T>.42*ks||c.st===3;
  /* bisagra de cadera: se dobla desde la cintura con las piernas semiflexionadas y separadas, no de cuclillas */P.tc=a*(wk?.09:on?.15:.09-.03*wt);P.tl=a*(wk?.92:on?lerp(.6,.72,e3*cwS(.6,.42,w.y)):.74-.16*wt);P.sw=wk?.10:.085;P.sf=(s*c.sg>0?1:-1)*(wk?.13:.07);
  if(on){cwCarry(P,w,1,st?.6:.9);const ao=s*hf;w.a=lerp(s*(h0+(H[2]-.015)*e1),w.a,e3);w.b=lerp(H[1]+.76*e2,w.b,e3);w.y=lerp(yh,w.y,e3);w.al=ao+cwW(w.al-ao)*e3;const dx=w.a-P.a,dz=w.b-P.b,l=Math.hypot(dx,dz),m=lerp(1,.46,e3);if(l>m){w.a=P.a+dx/l*m;w.b=P.b+dz/l*m}cwWheelH(P,w,e3,1)}
  else{cwListo(P,.74+.10*wt,.50-.06*wt,.19);if(st||wk){const W={a:H[0],b:H[1]-(st?0:clamp(d,0,.4)),y:yh,al:s*hf};cwGuarda(P);cwWheelH(P,W,0,1);cwMez(P,st?Math.max(u(.30,.40),lerp(.45,1,cwS(0,.13,T))*cwCer(P,.7,.25)):.45*cwS(.34,.08,d))}}
  mira()}
 else if(P.r==='N'){// pone la rueda nueva: espera atrás de la rueda con la nueva parada en el piso, agarrada de los dos lados
  const w=c.W[P.wi].n,E=c.ew===P.wi?c.E:0,h0=Math.abs(H[0]),of=H[2]-.015,wk=st&&T<1.24*ks+E,
   /* apenas frena el auto la levanta y la deja lista detrás de la vieja, a la altura de la maza; cuando la otra se corre, entra derecha */e0=u(.04,.42),e2=u(.58,.9),e3=u(.88,1.1),fin=c.st===3||st&&!wk;P.bk=st?15:12;
  if(wk){cwGo(P,s*lerp(h0+of+.44,h0+.46,cwS(.25,1,e2)),H[1]-lerp(1.3,.72,e2),0,3.6);P.gt=face(H[0],H[1])}else cwGo(P,s*(h0+H[2]/2+(fin?1:.80)+(rr?s>0?1:.6:.3)*wt+.2*ex),H[1]-1.24,Math.atan2(-s*.42,.9),4);const a=ar();
  P.tc=a*(fin?.03:wk?.13:.16);P.tl=a*(fin?.22:wk?.62:.80);P.sw=fin?.06:.12;P.sf=(s*c.sg>0?-1:1)*(wk?.15:.05);
  if(!st||T<1.15*ks){if(c.st<3){cwCarry(P,w,1,st?.44:cwAt(P,1)?.62:.9);const ao=s*hf,yh=c.fr+.075*(P.e>0?c.lf:c.lr);w.a=lerp(w.a,s*(h0+of*(1-e3)),e0);w.b=lerp(w.b,H[1]-.82*(1-e2),e0);w.y=lerp(w.y,yh,e0);w.al=ao+cwW(w.al-ao)*(1-e0);cwWheelH(P,w,1-e0,1)}}else w.on=0;
  /* puesta la rueda, suelta, se aparta y deja las manos a la vista: el auto puede salir */
  if(fin||st&&T>=1.15*ks){const q=st?cwS(1.16*ks+E,1.42*ks+E,T):1,W={a:H[0],b:H[1],y:c.fr,al:s*hf};cwWheelH(P,W,0,1);cwGuarda(P);cwListo(P,1.10,.33,.25,1);cwV(P.fl,-.1,1,.25);cwV(P.fr,.1,1,.25);cwV(P.nl,-.25,-.2,1);cwV(P.nr,.25,-.2,1);cwMez(P,c.st===3?1:q);P.hl=P.hr=st?1:Math.max(0,1-c.rel*1.4)}
  if(c.st===3)w.on=0;mira()}
 else if(P.r==='S')cwSide(P,c,U,ar);
 else if(P.r==='FJ'||P.r==='A'){if(c.ns)cwOldNose(P,c,U,ar);else if(P.r==='FJ'){// gato delantero: espera de frente al auto, mete la placa bajo la nariz y se corre antes de que salga
   const go=st&&T>T0-.5||c.st===3;if(go)cwGo(P,1.8,c.tip+1.75,Math.PI-.25,4.6);else cwGo(P,0,c.tip+CJ.D+(st?.04:.16+.28*cwS(.3,2.4,d)),Math.PI,st?3:4.3);P.nf=cwAt(P,2.6)?1:0;P.jk=st?U.lk(.12,.36)*(1-dn(.74,.60)):0;P.tl=.24+.36*P.jk;P.tc=.04+.12*P.jk;P.sw=.03;P.sf=.20+.05*P.jk;cwJackH(P,P.jk);cwL(P,0,c.tip-.2,.3,P.lk)}
  else{// ajuste de alerón: agachado al costado de la nariz con la llave en el flap
   const wk=st&&T<1.55*ks;cwGo(P,wk?1.12:1.72+.2*wt,c.tip+(wk?0:.4),0,3);P.gt=face(.62,c.tip-.6);const a=ar(),k1=clamp(P.kn,0,1),r=st?u(.14,.42)*(1-u(1.4,1.55)):0,q=CREW.t*9,sn=Math.sin(P.th),cs=Math.cos(P.th);P.tk=wk?a:0;P.ck=1;P.tl=a*(wk?0:.34);P.tc=a*(wk?0:.06);P.sw=.06;P.sf=.10;P.ky=1;
   // la punta va del piso, delante de él, al tornillo del flap; la derecha en el mango y la izquierda más abajo, sobre la varilla
   const x0=P.a+sn*.62,z0=P.b+cs*.62;P.ka=lerp(x0,.62+.004*Math.cos(q),r);P.kb=lerp(z0,c.tip-.6,r);P.kh=lerp(.34,.25,r);
   cwV(P.gr,lerp(-.14,-.05,k1),lerp(.98,.50,k1)/P.sc,lerp(.30,.42,k1));cwV(P.fr,.35,-.25,1);cwV(P.nr,1,-.1,-.3);cwL(P,P.ka,P.kb,P.kh,_wc);for(let i=0;i<3;i++)P.gl[i]=lerp(P.gr[i],_wc[i],.26)+(i?0:.02);cwV(P.fl,-.3,-.35,1);cwV(P.nl,-.8,-.5,0);cwV(P.el,1,-.2,-.4);cwV(P.er,-1,-.2,-.4);P.hl=P.hr=1;if(c.st<3)cwL(P,.6,c.tip-.4-(c.st===1?clamp(d,0,30):0),.2,P.lk)}}
 else if(P.r==='RJ'){// gato trasero: entra por el costado cuando la cola ya pasó
  const in_=st||c.st===1&&k.pitPh===2&&d<2.2,go=st&&T>T0-.4||c.st===3;P.jk=st?U.lk(.26,.46)*(1-dn(.63,.49)):0;if(go)cwGo(P,.25,c.tail-1.7,0,3);else if(in_)cwGo(P,0,c.tail+kb-CJ.D+(st?.03+.1*P.jk:-.12),0,5.6);else cwGo(P,2.45,c.tail-1.52,-.3);P.nf=cwAt(P,2.6)?1:0;P.tl=.24+.36*P.jk;P.tc=.04+.12*P.jk;P.sw=.03;P.sf=-.20-.05*P.jk;cwJackH(P,P.jk);if(c.st<3)cwL(P,0,c.tail+.2-(c.st===1?clamp(d-2,0,30):0),.35,P.lk)}
 else if(P.r==='R2'){cwGo(P,3.3,c.tail-1.42,-hf+.35);P.jk=0;P.tl=.10;P.sf=.12;cwJackH(P,0)}
 else if(P.r==='Y')cwNewNose(P,c,U,ar);
 else if(P.r==='C'){// da la salida: brazo en alto hasta que el auto está en el piso; después marca la salida
  cwGo(P,2.45,c.tip+(c.ns?2.6:1.15),0);P.gt=face(0,c.tip-.8);const g=st?dn(.36,.16):c.st===3?1:0,w=ar()*(c.st===3?1-cwS(.5,.9,c.rel):1);cwV(P.gr,-.3,1.98,.12);cwV(P.fr,0,1,.08);cwV(P.nr,.15,0,1);
  if(g>0){const o=_wc;cwD(P,-.25,1,0,o);P.gr[0]=lerp(P.gr[0],-.12+o[0]*.6,g);P.gr[1]=lerp(1.98,1.32,g);P.gr[2]=lerp(P.gr[2],.16+o[2]*.56,g);cwV(P.fr,lerp(0,o[0],g),1-g,lerp(.08,o[2],g));cwV(P.nr,.4*g,-.2*g,1-g*.6)}cwV(P.er,-1,0,-.4);P.hr=w;
  cwV(P.gl,.135,1.6,.12);cwV(P.fl,-.1,1,-.15);cwV(P.nl,-1,0,0);cwV(P.el,1,-.6,.1);P.hl=w*.95}
 P.kw+=((P.v>2.5&&!cwAt(P,1.2)?0:kw)-P.kw)*Math.min(1,dt*8);cwWalk(P,dt)}
// estabilizadores: sostienen el auto de los dos lados; con cambio de nariz levantan con el gato lateral y con alerón trasero roto, van a cambiarlo
function cwSide(P,c,U,ar){const{st,T,T0,ks,u,dn,WH,d}=U,s=P.s,hf=Math.PI/2,b=(c.hub[0][1]+c.hub[2][1])/2-.1,rw=st&&c.rx&&!c.ns&&T>(WH?2*ks:.05)&&T<T0-.55;
 if(c.ns){/* el gato entra recién cuando ya pasó la rueda delantera y el auto casi está quieto */cwGo(P,s*(.84+CJ.D+.55*(c.st===1?cwS(.1,1.25,U.d):0)+.75*U.x),b+.04,-s*hf);P.nf=cwAt(P,2.6)?1:0;P.jk=st?U.lk(.12,.36)*(1-dn(.74,.60)):0;P.tl=.24+.36*P.jk;P.tc=.04+.12*P.jk;P.sw=.03;P.sf=.20;cwJackH(P,P.jk,ar());cwL(P,0,b+.3,.5,P.lk);return}
 P.jk=-1;if(rw){cwGo(P,s*1.02,c.tail+.34,-s*hf,3);const a=ar();P.tl=a*.12;P.st2=Math.min(1,(P.st2||0)+a*.06);const w=P.st2;for(const[g,f,n,e,q]of[[P.gl,P.fl,P.nl,P.el,s*c.sg>0?1:-1],[P.gr,P.fr,P.nr,P.er,s*c.sg>0?-1:1]]){const wb=.012*Math.sin(CREW.t*9+q);cwL(P,s*.53,c.tail+.3-q*.16,.84+wb,g);cwD(P,-s*.5,0,.7,f);cwD(P,-s,0,-.1,n);cwV(e,g===P.gl?1:-1,-.5,-.2)}P.hl=P.hr=w*cwCer(P);cwL(P,0,c.tail+.3,.9,P.lk);return}
 const wk=(st&&T<T0-.55||c.st===1&&d<.45)&&!(c.rx&&T>2*ks);cwGo(P,s*(wk?1.02:1.66+.36*Math.max(U.w,U.x)),b,-s*hf,wk?3.4:3.8);const a=ar();P.tc=a*(wk?.03:.05);P.tl=a*(wk?.94:st||c.st===3?.14:.42);P.sw=.08;P.sf=(s*c.sg>0?1:-1)*(wk?.19:.12);
 cwListo(P,.98,.38,.21);if(st||wk){cwGuarda(P);for(const[g,f,n,e,q]of[[P.gl,P.fl,P.nl,P.el,s*c.sg>0?1:-1],[P.gr,P.fr,P.nr,P.er,s*c.sg>0?-1:1]]){cwL(P,s*.6,b-q*.2,.61,g);cwD(P,-s,q*.3,-.05,f);cwD(P,-s*.25,0,-1,n);cwV(e,g===P.gl?1:-1,-.4,-.3)}const q=st?u(.04,.26)*(1-dn(.44,.26)):0;cwMez(P,q);if(dn(.44,.2)>0)P.hl=P.hr=1-dn(.34,.02)}else if(c.st===3)P.hl=P.hr=0;if(c.st<3)cwL(P,0,b-(c.st===1?clamp(d,0,30):0),.6,P.lk)}
// manos en la pistola: la derecha envuelve la empuñadura con el índice en el gatillo y la izquierda la guía desde arriba de la tapa. Siguen a la pistola en cualquier ángulo
function cwGunH(P,c,g,wr,wl){const s=P.s,p=g.cp,q=g.sp,H=(o,[l,u],sd)=>{cwL(P,g.a+s*(l*p-u*q),g.b,g.y+l*q+u*p,o);o[0]+=sd},D=(o,x,f,u)=>cwV(o,x,u*p-f*q,f*p+u*q);
 H(P.gr,PNM.MD,-.020);D(P.fr,.18,1,-.12);D(P.nr,1,.28,0);cwV(P.er,-1,-.30,-.55);H(P.gl,PNM.MI,.034);D(P.fl,-.55,.85,.10);D(P.nl,-.55,0,-.85);cwV(P.el,1,-.30,-.25);P.hr=wr;P.hl=wl}
// manos listas: adelante del cuerpo y a la altura de lo que van a agarrar, cada una con su temblor. Nadie espera con los brazos colgando
function cwListo(P,y,z,x,w=1){const t=CREW.t+P.o,j=P.jt||0,u=.012*Math.sin(t*1.3+j*4),v=.010*Math.sin(t*.9+j*7);cwV(P.gl,x+.02*j,y+u+.03*j,z+v+.02*j);cwV(P.gr,-x+.02*j,y-u*.6-.025*j,z-v);cwV(P.fl,-.30,-.20,1);cwV(P.fr,.30,-.20,1);cwV(P.nl,-.85,-.5,.1);cwV(P.nr,.85,-.5,.1);cwV(P.el,.75,-.6,-.45);cwV(P.er,-.75,-.6,-.45);P.hl=P.hr=w}
// paso de un agarre a otro sin saltos: se guarda el de antes y se mezcla con el nuevo
const _hz=['gl','gr','fl','fr','nl','nr','el','er'],_hy=_hz.map(()=>[0,0,0]),cwGuarda=P=>{for(let i=0;i<8;i++){const a=P[_hz[i]],b=_hy[i];b[0]=a[0];b[1]=a[1];b[2]=a[2]}},cwMez=(P,q)=>{if(q<1)for(let i=0;i<8;i++){const a=P[_hz[i]],b=_hy[i];for(let j=0;j<3;j++)a[j]=b[j]+(a[j]-b[j])*q}};

/* ---------- cambio de nariz: dos sacan la vieja y dos traen la nueva ---------- */
function cwNose(c,off){for(const k of['no','nn'])if(c[k]){CREW.grp&&CREW.grp.remove(c[k]);c[k]=null}if(off&&c.k&&c.k.m&&c.k.m.nose&&c.nh){c.k.m.nose.visible=true;c.nh=0}}
const cwOld=(c,U)=>{const t=(U.T-U.nq)/U.fn;return{b:c.nz+.8*cwS(.35,.85,t),a:3.35*cwS(.8,2.05,t),y:.22+.3*cwS(.4,.95,t)-.28*cwS(2,2.45,t),on:t>.35,h:cwS(.05,.32,t)*(1-cwS(2.3,2.6,t)),t}},
 cwNew=(c,U)=>{const t=U.st?(U.T-U.nq)/U.fn:-1;return{b:c.nz+1.95-1*cwS(1.25,2.2,t)-.95*cwS(2.15,2.75,t),a:2.75*(1-cwS(1.2,2.3,t)),y:.5-.28*cwS(2.2,2.75,t),on:t>2.8,h:1-cwS(3.15,3.4,t),t}};
function crewNose(c,U){const ns=c.k.m.nose;if(!c.ns||!ns)return;const mk=v=>{const o=ns.clone(true);o.visible=v;o.traverse(q=>{q.userData={keep:1}});CREW.grp.add(o);return o};
 const pl=(o,a,b,y,rx=0)=>{_cw(c,a,b,o.position);o.position.y+=y+CW_Y;o.userData.hy=y;o.userData.b=b;o.rotation.set(rx-cwG(c,b),c.yw,0,'YXZ')};
 if(c.st===3){if(c.nn)c.nn.visible=false;pzaPon(c.k.m,0);ns.visible=true;ns.rotation.set(0,0,0);return}
 if(!c.nn){c.no=mk(false);c.nn=pzaEntera(mk(true));c.nh=1}const O=cwOld(c,U),W=cwNew(c,U);
 c.no.visible=O.on&&!c.nl;if(O.on)pl(c.no,O.a,O.b,O.y+(O.t<.6?.075*c.lf:0),.04);c.nn.visible=!W.on;pl(c.nn,W.a,W.b,W.y+.075*c.lf*cwS(2.2,2.75,W.t));
 if(W.on){pzaPon(c.k.m,0);ns.visible=true;ns.rotation.set(0,0,0);ns.position.set(0,.22,c.k.m.T.noseZ)}else if(O.on)ns.visible=false}
// dos personas llevando una nariz: una en cada punta del alerón
function cwHoldNose(P,c,n,s,w){const y=n.y+.02;for(const[g,f,m,e,q]of[[P.gl,P.fl,P.nl,P.el,s*c.sg>0?1:-1],[P.gr,P.fr,P.nr,P.er,s*c.sg>0?-1:1]]){cwL(P,n.a+s*.9,n.b+.42-q*.17,y,g);cwD(P,-s,0,.12,f);cwV(m,0,1,.1);cwV(e,g===P.gl?1:-1,-.5,-.3)}P.hl=P.hr=w*cwCer(P,1.1,.5);P.pg=P.hl>.3?1:0;cwL(P,n.a,n.b+.3,n.y,P.lk)}
function cwOldNose(P,c,U,ar){const s=P.r==='A'?1:-1,hf=Math.PI/2,n=cwOld(c,U),wk=U.st&&n.t>-.35&&!c.nl;P.jk=-1;if(U.st&&n.t>2.5||c.st===3){cwGo(P,3.35+s*1.25,c.nz+1.25,-hf);return}
 if(!wk){cwGo(P,s>0?1.95:-1.8,c.nz+(U.WH?1.05:.4),-s*hf);if(s<0&&U.WH&&!U.st)cwGo(P,-1.45,c.tip+.75,hf);P.tl=.15;return}
 const x=n.t<.1?s*1.24:n.a+s*1.24;cwGo(P,x,n.b+.42,-s*hf,4.2);const a=ar();P.tc=a*(.34-.2*cwS(.5,1,n.t)+.2*cwS(2,2.4,n.t));P.tl=a*(.75-.42*cwS(.5,1,n.t)+.4*cwS(2,2.4,n.t));cwHoldNose(P,c,{a:n.a,b:n.b,y:n.y+(n.t<.6?.075*c.lf:0)},s,n.h)}
function cwNewNose(P,c,U,ar){const s=P.s,hf=Math.PI/2,n=cwNew(c,U);if(U.st&&n.t>3.3||c.st===3){// la pieza ya está puesta: se corren fuera de la salida del auto
  if(s>0)cwGo(P,2.05,c.nz+1.5,-hf);else if(!U.WH)cwGo(P,-1.95,c.nz-.15,hf);else{if(!P.st2){cwGo(P,-.75,c.tip+.62,.9,4.6);if(cwAt(P,.35))P.st2=1}else cwGo(P,1.8,c.tip+1.2,-2,4.6)}return}
 const a0=U.st?1:0;cwGo(P,n.a+s*1.24,n.b+.42,-s*hf,4.2);const a=ar(),dn=cwS(2.2,2.75,n.t);P.tc=a*(.12+.22*dn);P.tl=a*(.3+.42*dn);cwHoldNose(P,c,n,s,c.st===1&&!a?0:n.h)}

/* ---------- objetos: pistolas, mangueras, gatos y ruedas ---------- */
const cwAng=(g,q)=>{g.q=q;g.cp=Math.cos(q);g.sp=Math.sin(q)},CW_HA=1.72-(PNM.MG[0]*Math.cos(PNM.COL)-PNM.MG[1]*Math.sin(PNM.COL)),cwCuelga=(g,s,b)=>{g.a=s*CW_HA;g.b=b;g.y=PNM.ALTO;g.rz=0;cwAng(g,PNM.COL)};// colgada de su manguera, cabeza abajo
function crewProps(c,U,dt){const{st}=U;for(let i=0;i<4;i++){if(!(U.WH||c.wm>>i&1))continue;const g=c.W[i].g,H=c.hub[i],s=H[0]>0?1:-1,P=c.P.find(p=>p.r==='G'&&p.wi===i),at=P.act&&!P.ft&&cwAt(P,.35)&&!P.hm,fl=c.st===3&&c.rel>P.hd-.45;if(at)g.pb=Math.abs(P.a);g.e=clamp(g.e+(at&&!fl?dt*1.9:0),0,1);g.f=clamp((g.f||0)+(fl?3:-3)*dt,0,1);
  const e=cwS(0,1,g.e),f=cwS(0,1,g.f),x=g.x,h=Math.abs(H[0])+H[2]/2,lf=.075*(i<2?c.lf:c.lr),run=x>.95&&st,up=g.u||0,rt=g.r||0,rs=Math.max(c.st===1?cwS(2.6,7,U.d):0,up),t=CREW.t,pb=g.pb||h+.8;
  /* contra la tuerca; en espera, apuntando al piso delante de las rodillas; al irse, acostada en el piso. Girando tiembla y se tuerce por la reacción */
  let pa=h-.035+.22*(1-x)+(H[2]-.17)*rt+(run?.0022*Math.sin(t*173+i):0),py=c.fr+lf*x+.02*(1-x)+(run?.002*Math.sin(t*151+i*3):0),q=.03+.10*(1-x)+.08*rt;pa=lerp(lerp(pa,pb-.45,rs),pb-.36,f);py=lerp(lerp(py,.15,rs),.062,f);q=lerp(lerp(q,PNM.REP,rs),.02,f);
  g.rz=(run?.045*Math.sin(t*57+i*2):0)*(1-f)+1.42*f;g.a=s*lerp(CW_HA,pa,e);g.b=H[1];g.y=lerp(PNM.ALTO,py,e);cwAng(g,lerp(PNM.COL,q,e))}}
function cwPut(im,x,y,z,yaw,rx,sx=1,sy=1,rz=0){const n=im.count;if(n>=im.instanceMatrix.count)return -1;_cE.set(rx,yaw,rz);im.setMatrixAt(n,_cm.compose(_cp.set(x,y,z),_cq.setFromEuler(_cE),_cs.set(sx,sy,sy)));im.count=n+1;return n}
const cwYaw=(c,t)=>c.yw+c.sg*t;
// qué dibujo de goma lleva una rueda suelta con ese compuesto
const cwGom=(k,tc)=>{const mj=CLI.dec||!CLI.on&&typeof CINE!=='undefined'&&CINE.wet.value>.3;return RC.pit&&(CLI.on||!mj)?(tc===3?'inter':tc===4?'lluvia':'lisa'+(tc|0)):mj?(k.ci===7?'inter':'lluvia'):'lisa'};
// colores de los compuestos para la marca del flanco (los del HUD)
const cwBl=()=>G('cwtyB',()=>C(0xe8e8e8));
const cwTy=i=>G('cwty'+i,()=>C(new THREE.Color(TYRES[i].c).getHex()));
function crewDraw(){const D=CREW.D,q=S.set.q|0,zf=.577/Math.tan((cam.fov||60)*Math.PI/360),/* el detalle sale del tamaño en pantalla: el máximo cuando la persona pasa un tercio del alto; el mínimo, por debajo de un décimo */R0=[4.6,3.8,3,1.6][q]*zf,R1=[15,13,11,7][q]*zf,far=CREW_FAR*Math.max(1,zf),cx=cam.position.x,cz=cam.position.z,sh=CREW.S,sx=sun.target.position.x,sz=sun.target.position.z,sr=q<3?shBox*1.15+1.2:0,sd=[46,36,24,0][q]*Math.max(1,zf),all=[...D,...sh],AP=CREW.ap,hA=CREW.hA,R2=[70,60,46,40][q]*zf;for(const o of all)o.geometry.instanceCount=0;APY.abre(AP);const IM=[CREW.gun,CREW.gunN,CREW.hb,CREW.ky,CREW.jk,CREW.jr,...(CREW.W1||[]),...(CREW.W2||[])];for(const m of IM)if(m)m.count=0;let ln=false;
 // en el plano de televisión el teleobjetivo sube el detalle de todos: quien queda fuera de cuadro no se dibuja
 const tv=CREW.tv,fw=tv?cam.getWorldDirection(_cf2):null,fl=tv?Math.hypot(fw.x,fw.z)||1:1,hx=tv?fw.x/fl:0,hz=tv?fw.z/fl:0,tg=tv?Math.tan(cam.fov*Math.PI/360)*Math.max(1,vpW/vpH)*1.1:0;
 for(let ci=0;ci<CREW.list.length;ci++){const c=CREW.list[ci];if(c.dc>far)continue;const on=c.sl>=0,near=c.dc<[60,48,36,24][q]*zf;
  // si están festejando en la reja, en el box quedan solo unos pocos
  const deep=c.dc<[80,70,55,38][q]*zf,fz=!on&&FEST.on&&FEST.ok&&festSame(FEST.k,c.k);let np=0;for(const P of c.P){if(!P.act&&!P.vi&&!deep||fz&&np++>5)continue;const a=P.act&&on?P.a:P.ha,b=P.act&&on?P.b:P.hb;_cw(c,a,b,_cn);const dx=_cn.x-cx,dz=_cn.z-cz,d=Math.hypot(dx,dz);if(tv){const q=dx*hx+dz*hz;if(q<-3||Math.abs(dx*hz-dz*hx)>Math.max(0,q)*tg+3.2)continue}const y=cwYaw(c,P.act&&on?P.th:P.ht),o=d<R0?D[0]:d<R1?D[1]:D[2],r=P.act&&on?P.row:P.idle,gb=cwG(c,b),gx=gb*c.F.x,gz=gb*c.F.y,fy=_cn.y+cwFl(a);CUE.pon(o,_cn.x,fy,_cn.z,y,r,P.sc,c.hc,c.col,c.co2);if(d<sd&&Math.hypot(_cn.x-sx,_cn.z-sz)<sr)CUE.pon(d<R0?sh[0]:sh[1],_cn.x,fy,_cn.z,y,r,P.sc,0,c.col,c.co2);if(d<R2)APY.gente(AP,hA,r,_cn.x,fy+.008,_cn.z,y,P.sc,1,gx,gz);
   // gatos
   const jk=P.jk>=0&&(P.r!=='S'||P.act&&c.ns&&on)&&(!!RC.pit||P.r==='S'||P.act&&c.wm>0&&!(P.r==='FJ'&&c.ns));if(jk&&near){const t=P.act&&on?P.th:P.ht,l=P.act&&on?P.jk:0;_cw(c,a+Math.sin(t)*CJ.D,b+Math.cos(t)*CJ.D,_cn);cwPut(CREW.jr&&(P.r==='RJ'||P.r==='R2')?CREW.jr:CREW.jk,_cn.x,_cn.y+.06+CW_Y,_cn.z,y,-CJ.df*l);const sy=Math.sin(y),cy=Math.cos(y),jy=_cn.y+CW_Y+.008;APY.pon(AP,_cn.x,jy,_cn.z,y,.21,.02,.02,.09,.8,gx,gz);APY.pon(AP,_cn.x+sy*.15,jy+(sy*gx+cy*gz)*.15,_cn.z+cy*.15,y,.15,.1,.02,.12,.6,gx,gz)}}
  if(CREW.ky&&on)for(const P of c.P)if(P.r==='A'&&P.ky){const sn=Math.sin(P.th),cs=Math.cos(P.th),x=P.gr[0]*P.sc*c.sg,z=(P.gr[2]+.03)*P.sc,a=P.a+x*cs+z*sn,b=P.b-x*sn+z*cs,y=cwEy(c,P.b)+P.gr[1]*P.sc,yf=cwEy(c,P.kb)+P.kh,l=Math.hypot(a-P.ka,b-P.kb),D=.33/Math.hypot(l,y-yf);_cw(c,a-(a-P.ka)*D,b-(b-P.kb)*D,_cn);cwPut(CREW.ky,_cn.x,y-(y-yf)*D+CW_Y,_cn.z,cwYaw(c,Math.atan2(a-P.ka,b-P.kb)),-Math.atan2(y-yf,l))}
  if(CREW.gun&&(on||near)){for(let i=0;i<4;i++){const g=c.W[i].g,s=c.hub[i][0]>0?1:-1;if(!RC.pit&&!(on&&c.wm>>i&1&&g.e>.04))continue;if(!on)cwCuelga(g,s,c.hub[i][1]);
    _cw(c,g.a,g.b,_cn);const x=_cn.x,z=_cn.z,y0=_cn.y,nr=CREW.gunN&&CREW.gunN.count<8&&Math.hypot(x-cx,z-cz)<[9,7.5,5,2.5][q]*zf,im=nr?CREW.gunN:CREW.gun,n=cwPut(im,x,y0+g.y+CW_Y,z,cwYaw(c,s*Math.PI/2),-g.q,1,1,g.rz||0);if(n>=0)im.setColorAt(n,cwReal(c,i)&1?PNM.rojo():PNM.azul());
    if(CREW.hs&&(on||!c.gd)){const[l,u]=PNM.MG,a=s*(l*g.cp-u*g.sp);cwHose(c,i,x+c.L.x*a,g.y+CW_Y+l*g.sp+u*g.cp,z+c.L.y*a,s*g.sp,-g.cp)}}if(!on)c.gd=1;else c.gd=0;
   if(on&&c.of&&near&&CREW.hb&&CREW.hb.count<CW_A){const g=c.k.m.g;g.updateMatrix();CREW.hb.setMatrixAt(CREW.hb.count++,g.matrix)}
   if(on){const me=!c.k.m.T.lo,WS=me?CREW.W1:CREW.W2;if(WS)for(let i=0;i<4;i++)for(const w of[c.W[i].n,c.W[i].o])if(w.on){_cw(c,w.a,w.b,_cn);const gb=cwG(c,w.b),gx=gb*c.F.x,gz=gb*c.F.y,wy=_cn.y+CW_Y,t=w.al,dx=c.L.x*Math.sin(t)+c.F.x*Math.cos(t),dz=c.L.y*Math.sin(t)+c.F.y*Math.cos(t),yw=Math.atan2(-dz,dx),k=c.k,tc=w===c.W[i].n?(k===player?k.nextT:k.ai&&k.ai.nextT)??1:c.tc0??k.tc;
     {const h=1-Math.max(0,w.y-c.fr)/.3,tw=c.hub[i][2]/2;if(h>0){APY.pon(AP,_cn.x,wy+.008,_cn.z,yw,tw-.05,.03,.06,.1+.25*(1-h),h*h*.9,gx,gz);APY.pon(AP,_cn.x,wy+.008,_cn.z,yw,tw-.04,.1,.08,.26,h*.45,gx,gz)}}
     const nu=w===c.W[i].n,tp=cwGom(k,tc),us=nu?0:c.us?c.us[cwReal(c,i)]:0;for(const m of WS){if(m.userData.tp&&m.userData.tp!==tp)continue;const n=cwPut(m,_cn.x,w.y+wy,_cn.z,yw,.7*i,i>1?c.hub[2][2]/c.hub[0][2]:1,m.userData.tp!==undefined?1+us/1300:1);if(n>=0&&m.name==='tyreMark')m.setColorAt(n,RC.pit?cwTy(tc|0):cwBl());if(n>=0&&m.name==='paint2')m.setColorAt(n,c.k.m.M.paint2.color)}}}}
  // narices sueltas: la mancha se aclara y se abre cuando las levantan
  if(on)for(const o of[c.no,c.nn])if(o&&o.visible){const h=clamp((o.userData.hy-.2)/.55,0,1),y=c.yw,q=cwG(c,o.userData.b);APY.pon(AP,o.position.x+c.F.x*.45,o.position.y-o.userData.hy+.008+q*.45,o.position.z+c.F.y*.45,y,.8,.2,.05,.16+.4*h,.75*(1-h)*(1-h)+.12,q*c.F.x,q*c.F.y)}
  if(c.st===1){c.tc0=c.k.tc;(c.us||(c.us=[]));for(let i=0;i<4;i++)c.us[i]=gomUso(c.k,i)}if(CREW.lt){const v=c.st===1||c.st===2&&(c.T<c.T0-.32||c.k.hold>.05)?1:c.st===2||c.st===3&&c.rel<1.6?2:0;if(c.lv!==v){c.lv=v;CREW.lt.setColorAt(ci*2+1,cwLC[v===1?2:0]);CREW.lt.setColorAt(ci*2,cwLC[v===2?3:1]);ln=true}}}
 APY.cierra(AP);for(const o of all)CUE.cierra(o);for(const m of IM)if(m){m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
 if(CREW.hsD){CREW.hsD=0;const g=CREW.hs.geometry;g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true}if(ln)CREW.lt.instanceColor.needsUpdate=true}
// filas compartidas por los que esperan: parados, cambiando el peso de pierna, manos en la cintura, de brazos cruzados, charlando,
// escuchando y apoyados en el gato. Las últimas, en espejo
const CW_R=['idle','fold','peso','espera','talk','oye','idle','espera','fold','talk'];
function crewIdle(){const d=CREW.tx.image.data,U=CUE,t=CREW.t;for(let r=0;r<CW_I;r++){U.samp(_T,CW_R[r]||'idle',t+r*3.7);U.fk(_T);if(r>5&&r<11)U.espejo();U.move(0,.004,0);
  if(r>9){U.dobla(.1);const f=CJ.f0,y=.06+CJ.h*Math.cos(f),z=CJ.D-CJ.h*Math.sin(f);U.grab('l',[.24,y+.03,z],[0,-.25,1],[0,-1,-.15],[1,-.3,-.5]);U.grab('r',[-.24,y+.03,z],[0,-.25,1],[0,-1,-.15],[-1,-.3,-.5])}U.put(d,r);U.huella(CREW.hA,r)}}
// lo que recién aparece en la parada (maza, ruedas sueltas, llave, gatos) se compila y sube a la placa en la largada: si no, daba un tirón al frenar en el box
function crewWarm(on){const g=CREW.grp;if(!g||!CREW.tx)return;if(on){CREW.wv=g.visible;g.visible=true;CREW.wl=[CREW.gun,CREW.gunN,CREW.hb,CREW.ky,CREW.jk,CREW.jr,...(CREW.W1||[]),...(CREW.W2||[])].filter(m=>m&&!m.count);for(const m of CREW.wl){m.setMatrixAt(0,_c0);m.count=1;m.visible=true;m.instanceMatrix.needsUpdate=true}}
 else if(CREW.wl){for(const m of CREW.wl){m.count=0;m.visible=false}g.visible=CREW.wv;CREW.wl=null}}
// en los planos de televisión, un auto a más de 120 m es un punto: no se dibuja (desde atrás entraba todo el pelotón, 420 dibujos)
function crewHide(on){if(!on&&!CREW.hid)return;CREW.hid=on;for(const k of karts){const g=k!==player&&k.m&&k.m.g;if(!g)continue;const h=on&&Math.hypot(k.x-cam.position.x,k.z-cam.position.z)>120;if(h!==!!k.tvh){k.tvh=h;g.visible=!h}}}
function crewUpdate(dt,force){if(!CREW.on||!trk||!trk.pit)return;CREW.t+=dt;CREW.f++;let dm=1e9,cn=null;const cx=cam.position.x,cz=cam.position.z;for(const c of CREW.list){c.dc=Math.hypot(cx-c.B.x,cz-c.B.y);if(c.dc<dm){dm=c.dc;cn=c}}
 if(cn){const V=CREW.gp.value;V.x=cn.g1*cn.F.x;V.y=cn.g1*cn.F.y;V.z=cn.y0-V.x*cn.B.x-V.y*cn.B.y}
 CREW.grp.visible=dm<CREW_FAR*Math.max(1,60/(cam.fov||60))&&!(typeof POD!=='undefined'&&POD.on);/* en el podio no tapan la ceremonia */
 for(const c of CREW.list)if(c.k.m)crewCar(c,dt);crewHide(CREW.tv||GAN.on===2);
 if(!CREW.tx||!CREW.grp.visible)return;/* los que esperan en los garajes se mueven poco: alcanza con uno de cada dos cuadros */if(force||CREW.f%(dm<45?2:4)===0)crewIdle();CREW.tx.needsUpdate=true;crewDraw()}

/* ---------- televisión: plano general al llegar y al salir y, en el medio, primeros planos que cambian de una parada a otra ---------- */
// cada plano: a, b y altura de la cámara; a, b y altura del punto que mira; campo. Del lado de la calle la cámara va detrás de la calle rápida
// con teleobjetivo: los autos que pasan cruzan por delante, pero nunca la atraviesan
const CREW_SH={/* la entrada, desde adelante y contra el muro: se ve venir el auto por el carril y meterse entre la gente */ent:()=>[-6.9,9.2,2.2,-1.3,-2.6,.6,37],gen:()=>[-6.8,4.9,2.5,.2,.1,.62,38.5],
 r0:c=>[4.3,c.hub[0][1]+2,1.6,1.15,c.hub[0][1],.6,42],r1:c=>[-6.7,c.hub[0][1]+3.3,1.75,-1.2,c.hub[0][1],.55,15.4],
 r2:c=>[3.6,c.hub[2][1]+1.3,1.3,1.4,c.hub[2][1],.5,34],r3:c=>[-6.7,c.hub[2][1]-3,1.85,-1.2,c.hub[2][1],.55,16.2],
 // desde arriba del auto: la rueda por dentro, el eje y la cara del que ajusta (del lado del garage o de la calle, adelante y atrás)
 i0:c=>[.1,c.hub[0][1]+1.4,1.5,1.45,c.hub[0][1],.45,40],i1:c=>[-.1,c.hub[0][1]+1.4,1.5,-1.45,c.hub[0][1],.45,40],
 i2:c=>[.05,c.hub[2][1]+1.65,1.6,1.45,c.hub[2][1],.45,42],i3:c=>[-.05,c.hub[2][1]+1.65,1.6,-1.45,c.hub[2][1],.45,42],
 // cenitales: la pistola y la tuerca a la vista
 x0:c=>[1.3,c.hub[0][1]+1.5,2.3,1.35,c.hub[0][1]-.05,.4,44],x1:c=>[-1.25,c.hub[0][1]+1.3,2.5,-1.3,c.hub[0][1]-.05,.4,44],
 lat:c=>[-6.7,-1.2,1.85,-1.3,c.hub[0][1],.6,17],
 // nariz: de frente y desde arriba, con los dos que la cambian a los costados
 nar:c=>[.6,c.tip+3.6,2.3,0,c.tip-.3,.4,40],na2:c=>[-1.4,c.tip+3.5,1.9,.1,c.tip-.2,.5,38],
 cri:c=>[-6.7,c.tail-5,2.4,-.2,c.tail+.3,.6,23.5],col:c=>[-1.2,c.tail-3,1.2,.1,c.tail-.2,.6,44]};
// un solo primer plano, el primero y los que siguen (cuando ya salió la rueda vieja se ve mejor desde adentro), y paradas sin cambio de gomas
// (en el primero sale la rueda y queda la maza a la vista: van los que la muestran)
const CREW_SEQ=[['x0','i1','cri','i2','x1','i3','lat'],['x1','i2','r1','x0','i3','cri'],['i1','r0','i3','lat','nar','i0','r3','i2']],CREW_SEN=['gen','lat'];
// plano que corresponde ahora: [cámara, avance lento hacia el objetivo]
function crewShot(c){const T=c.T,T0=c.T0,a=.3,z=T0-.4,sh=c.sh||(c.sh={i:-1,id:'gen',t:0,n:0});let i=-1,n=1,D=1;
 if(c.st===2&&T>=a&&T<z){D=z-a;n=clamp(Math.round(D/1.55),1,5);i=Math.min(n-1,(T-a)/D*n|0);D/=n}
 if(i!==sh.i){sh.i=i;sh.t=CREW.t;const q=a+(i+.5)*D,WH=!!RC.pit,ks=(c.tb||2.5)/2.5,o=sh.id;
  if(i<0)sh.id=c.st<2||T<a?'ent':'gen';else if(c.E&&q+D/2>1.75*ks&&q<1.8*ks+c.E)sh.id='i'+c.ew;else if(c.ns&&(i||!WH)&&q<(WH?1.7:.6)+3.4*(c.fn||1))sh.id=o==='nar'?'na2':'nar';else if(c.rx&&q>(WH?2*ks:.05))sh.id=o==='col'?'cri':'col';
  else{const j=n<2?0:i?2:1,S=WH?CREW_SEQ[j]:c.wm?c.w1<2?['i'+c.w1,'x'+c.w1,'r'+c.w1,'lat']:['i'+c.w1,'r'+c.w1,'gen']:CREW_SEN;do sh.id=S[CREW.nv[j]++%S.length];while(sh.id===o)}
  // con otro auto cerca en la calle, la cámara de la cola queda del otro lado
  if(sh.id==='col'&&karts.some(k=>k!==c.k&&k.pitPh&&Math.abs((k.x-c.B.x)*c.F.x+(k.z-c.B.y)*c.F.y)<40))sh.id='cri';if(sh.id!==o)camCut=true}
 return[CREW_SH[sh.id](c),i<0?0:.07*clamp((CREW.t-sh.t)/D,0,1)]}
// la parada del jugador se ve por televisión desde que el auto llega hasta que sale
function crewTV(k){CREW.tv=false;if(!CREW.on||!RC||!RC.box)return null;const c=CREW.list.find(c=>c.k===k);if(!c)return null;const d=boxD(k);return CREW.tv=k.pitPh===3||k.pitPh===2&&d<24&&d>-3||k.pitPh===4&&(c.st===2||c.st===3&&c.rel<.85),CREW.tv?c:null}

/* ---------- reloj de la parada: corre en vivo y al salir queda el tiempo final con la comparación ---------- */
const PCK={on:0,tv:false,f:0,h:0,s:'',l:0};
const pckRow=(s,c='')=>{if(PCK.s!==s+c){PCK.s=s+c;const e=$('#pclk em');e.textContent=s;$('#pclk').className=c}};
// rótulo: la sanción que se cumple o la parada
const pckLab=p=>{if(PCK.l!==p){PCK.l=p;$('#pclk span').textContent=p?L({es:'Sanción',en:'Penalty',pt:'Punição',it:'Penalità',fr:'Pénalité',de:'Strafe'}):tr('Parada')}};
function pckOff(){PCK.on=PCK.f=0;PCK.tv=false;PCK.s='';$('#hud').classList.remove('pc','tv');$('#ctl').classList.remove('tv')}
// qué se está cambiando
function pckWhat(k){const d=dmOf(k),n=k.dmg>0,r=d.rw>=.3;if(k.pch&&!RC.pit)return L({es:'Cambio de rueda ',en:'Wheel change: ',pt:'Troca da roda ',it:'Cambio ruota ',fr:'Changement de roue ',de:'Radwechsel '})+pchN(k)+(n?L({es:' y nariz nueva',en:' and a new nose',pt:' e bico novo',it:' e musetto nuovo',fr:' et un museau neuf',de:' und neue Nase'}):'')+(r?L({es:' y alerón trasero',en:' and rear wing',pt:' e asa traseira',it:' e ala posteriore',fr:' et l’aileron arrière',de:' und Heckflügel'}):'');return RC.pit?tyN(k.nextT,1)+(n?L({es:' y nariz nueva',en:' and a new nose',pt:' e bico novo',it:' e musetto nuovo',fr:' et un museau neuf',de:' und neue Nase'}):'')+(r?L({es:' y alerón trasero',en:' and rear wing',pt:' e asa traseira',it:' e ala posteriore',fr:' et l’aileron arrière',de:' und Heckflügel'}):''):n&&r?L({es:'Cambio de nariz y alerón trasero',en:'New nose and rear wing',pt:'Troca de bico e asa traseira',it:'Musetto e ala posteriore nuovi',fr:'Museau et aileron arrière neufs',de:'Neue Nase und neuer Heckflügel'}):r?L({es:'Cambio de alerón trasero',en:'New rear wing',pt:'Troca de asa traseira',it:'Ala posteriore nuova',fr:'Aileron arrière neuf',de:'Neuer Heckflügel'}):L({es:'Cambio de nariz',en:'New nose',pt:'Troca de bico',it:'Musetto nuovo',fr:'Museau neuf',de:'Neue Nase'})}
function crewClock(dt){const k=player,tv=!!CREW.tv;if(tv!==PCK.tv){PCK.tv=tv;$('#hud').classList.toggle('tv',tv);$('#ctl').classList.toggle('tv',tv)}
 if(tv&&!PCK.on&&k.pitPh<4){PCK.on=1;PCK.f=0;PCK.w=pckWhat(k);$('#hud').classList.add('pc');$('#pclk b').textContent=dec(0,2);pckRow(PCK.w)}
 if(!PCK.on)return;const b=$('#pclk b'),t0=k.pitT0||0;
 pckLab(k.pitPh===3&&k.pnT>0?1:0);
 if(k.pitPh===3&&k.pnT>0){b.textContent=dec(k.pnT,2);pckRow(L({es:'Nadie puede tocar el auto',en:'Nobody may touch the car',pt:'Ninguém pode tocar no carro',it:'Nessuno può toccare la macchina',fr:'Personne ne peut toucher la voiture',de:'Niemand darf das Auto berühren'}),'mal')}
 else if(k.pitPh===3){const t=clamp(t0-k.pitT,0,t0),q=1.7*k.pitB/2.5;b.textContent=dec(t,2);
  if(k.pitE&&t>q&&t<q+k.pitE){const c=CREW.list.find(c=>c.k===k),lf=c&&(k.pitW%2?-1:1)*c.sg>0,f=k.pitW<2;pckRow(L({es:`Tuerca trabada: ${f?'delantera':'trasera'} ${lf?'izquierda':'derecha'}`,en:`Stuck nut: ${f?'front':'rear'} ${lf?'left':'right'}`,pt:`Porca travada: ${f?'dianteira':'traseira'} ${lf?'esquerda':'direita'}`,it:`Dado bloccato: ${f?'anteriore':'posteriore'} ${lf?'sinistra':'destra'}`,fr:`Écrou bloqué : ${f?'avant':'arrière'} ${lf?'gauche':'droite'}`,de:`Radmutter klemmt: ${f?'vorne':'hinten'} ${lf?'links':'rechts'}`}),'mal')}else pckRow(PCK.w)}
 else if(!PCK.f&&k.pitPh===4){PCK.f=1;PCK.h=4;b.textContent=dec(t0,2);const id=CATS[RC.ci].id,mine=S.pst[id],o=karts.filter(o=>o!==k&&o.pitCl&&(o.pitDone||o.pitPh===3)).map(o=>o.pitT0),mn=Math.min(...o);
  if(k.pitCl&&!(mine<=t0)){S.pst[id]=Math.round(t0*100)/100;save()}
  if(k.pnS)pckRow(L({es:`Sanción cumplida: ${k.pnS} s`,en:`Penalty served: ${k.pnS} s`,pt:`Punição cumprida: ${k.pnS} s`,it:`Penalità scontata: ${k.pnS} s`,fr:`Pénalité purgée : ${k.pnS} s`,de:`Strafe abgesessen: ${k.pnS} s`}));
  else if(k.pitE)pckRow(L({es:`Tuerca trabada: perdiste ${dec(k.pitE)} s`,en:`Stuck nut: ${dec(k.pitE)} s lost`,pt:`Porca travada: você perdeu ${dec(k.pitE)} s`,it:`Dado bloccato: ${dec(k.pitE)} s persi`,fr:`Écrou bloqué : ${dec(k.pitE)} s perdues`,de:`Radmutter klemmt: ${dec(k.pitE)} s verloren`}),'mal');
  else if(!k.pitCl)pckRow(PCK.w);
  else if(o.length>2&&t0<=mn)pckRow(L({es:'La más rápida de la carrera',en:'Fastest stop of the race',pt:'A mais rápida da corrida',it:'Pit stop più veloce della gara',fr:'Arrêt le plus rapide de la course',de:'Schnellster Stopp des Rennens'}),'bien');
  else if(o.length)pckRow(L({es:`La mejor de la carrera: ${dec(mn,2)} s`,en:`Best of the race: ${dec(mn,2)} s`,pt:`A melhor da corrida: ${dec(mn,2)} s`,it:`Migliore della gara: ${dec(mn,2)} s`,fr:`Meilleur de la course : ${dec(mn,2)} s`,de:`Bester des Rennens: ${dec(mn,2)} s`}));
  else pckRow(mine<=t0?L({es:`Tu mejor parada: ${dec(mine,2)} s`,en:`Your best stop: ${dec(mine,2)} s`,pt:`Seu melhor pit stop: ${dec(mine,2)} s`,it:`Il tuo miglior pit stop: ${dec(mine,2)} s`,fr:`Ton meilleur arrêt : ${dec(mine,2)} s`,de:`Dein bester Stopp: ${dec(mine,2)} s`}):L({es:'Tu mejor parada',en:'Your best stop',pt:'Seu melhor pit stop',it:'Il tuo miglior pit stop',fr:'Ton meilleur arrêt',de:'Dein bester Stopp'}),mine<=t0?'':'bien')}
 if(PCK.f&&(PCK.h-=dt)<=0||!PCK.f&&!tv){PCK.on=0;$('#hud').classList.remove('pc')}}
