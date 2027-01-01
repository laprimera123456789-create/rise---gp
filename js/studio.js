'use strict';
/* ---------- estudio para menú, garage y piloto ----------
   La misma puesta de luces que los renders de Blender (render.py): un softbox grande adelante a la izquierda, uno cenital,
   relleno a la derecha y dos recortes atrás (cálido y frío). El entorno de reflejos tiene paneles en esas mismas posiciones,
   así los brillos de la pintura caen donde están las luces. Piso negro brillante con reflejo real (en calidad Ultra y Alta). */
const STU={sc:null,on:false,car:null,grp:null,env:null,refl:null,ov:null,rs:'off',exp:1.12,exp0:1.12,fog:null,bg:null};
const STU_ST=['menu','qmode','play','garage','pilot','load','career','story','offer'];
/* principal alta y de costado (con sombra), cenital, relleno apenas del lado de la cámara y dos contraluces: roja y fría */
const STU_L=[{p:[-4.8,6.4,2.4],i:1.75,c:0xfff3e8,sh:1},{p:[.8,7.5,-2.4],i:.85,c:0xffffff},{p:[5.5,2.4,5.5],i:.26,c:0xdfe8ff},{p:[-6,2.1,-5.6],i:2.5,c:0xff4a30},{p:[5.6,2.9,-6.4],i:2.3,c:0xdce8ff}];
const MSB=0x0d0e11;/* el mismo negro de la pantalla de carga */
function stuWanted(){return !!(player&&player.m)&&(STU_ST.includes(state)||(state==='settings'&&backTo!=='pause'))}
/* lo que reflejan la laca, la visera y los metales: cajas de luz largas sobre negro, como en una sesión de fotos. Ancho, alto, posición, color, fuerza */
function stuEnvMap(){const es=new THREE.Scene(),bg=new THREE.Mesh(new THREE.SphereGeometry(30,24,12),new THREE.MeshBasicMaterial({color:new THREE.Color(.013,.014,.016),side:THREE.BackSide}));es.add(bg);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(30,24),new THREE.MeshBasicMaterial({color:new THREE.Color(.006,.006,.007)}));fl.rotation.x=-Math.PI/2;fl.position.y=-.01;es.add(fl);
 for(const[w,h,x,y,z,c,e]of[[1.7,8.5,.3,5.4,-.6,0xffffff,6],[13,1.5,0,2.7,-9,0xe6eeff,2.6],[7,.9,6.8,1.15,-7,0xffffff,2.3],[5,1,-7.2,1.7,-5,0xff3b24,3.2],[1.3,3.4,-6,3.2,5.4,0xfff3e8,3.2],[.5,4.2,5.6,2.6,6,0xffffff,1.5]]){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).convertSRGBToLinear().multiplyScalar(e),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,.45,0);es.add(m)}
 const pm=new THREE.PMREMGenerator(R),rt=pm.fromScene(es,.008);pm.dispose();es.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});return rt}
function stuBuild(){const s=new THREE.Scene();s.background=STU.bg=new THREE.Color(MSB);s.fog=STU.fog=new THREE.Fog(MSB,14,34);
 STU.env=stuEnvMap();s.environment=STU.env.texture;const g=new THREE.Group();s.add(g);STU.grp=g;STU.lu=[];g.add(new THREE.HemisphereLight(0xdfe6f0,0x0a0a0c,.18));
 for(const L of STU_L){const d=new THREE.DirectionalLight(L.c,L.i);d.position.set(...L.p);d.target.position.set(0,.35,0);g.add(d);g.add(d.target);STU.lu.push(d);
  if(L.sh){d.castShadow=true;const c=d.shadow.camera;c.left=-4.5;c.right=4.5;c.top=4.5;c.bottom=-4.5;c.near=1;c.far=22;d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.0004;d.shadow.normalBias=.02;d.shadow.radius=6;STU.key=d}}
 /* piso: negro como el fondo, así no se ve dónde termina. Lo apoyan el reflejo del propio auto (msReflejo), que se apaga al alejarse,
    un charco de luz tenue y la sombra. Van antes que los vidrios del auto para no taparlos */
 const pl=(w,m,y,o)=>{const e=new THREE.Mesh(new THREE.PlaneGeometry(w,w),m);e.rotation.x=-Math.PI/2;e.position.y=y;e.renderOrder=o;g.add(e);return e},c=document.createElement('canvas');c.width=c.height=256;
 const x=c.getContext('2d'),q=x.createRadialGradient(128,128,0,128,128,128);[[0,188],[.07,200],[.17,238],[.3,255],[1,255]].forEach(([a,v])=>q.addColorStop(a,`rgb(${v},${v},${v})`));x.fillStyle=q;x.fillRect(0,0,256,256);
 STU.ov=pl(60,new THREE.MeshBasicMaterial({color:C(MSB),transparent:true,alphaMap:new THREE.CanvasTexture(c),depthWrite:false,fog:false,toneMapped:false}),.002,-4);
 STU.luz=pl(12,new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,vertexShader:'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vU;void main(){float d=clamp(1.-length(vU),0.,1.);d=d*d*(3.-2.*d);float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(max(vec3(0.),vec3(.155,.162,.178)*d+n*.006*step(.01,d)),1.);}'}),.003,-3);
 STU.sh=pl(12,new THREE.ShadowMaterial({opacity:.62,depthWrite:false}),.004,-2);STU.sh.receiveShadow=true;STU.sc=s}
function stuSync(){const w=stuWanted();if(HG.on&&state!=='garage')hgExit();
 if(w){if(!STU.sc)stuBuild();const g=player.m.g;if(STU.car&&STU.car!==g&&STU.car.parent===STU.sc)STU.sc.remove(STU.car);
  if(g.parent!==STU.sc){if(g.parent)g.parent.remove(g);STU.sc.add(g)}STU.car=g;if(HG.on)STU.grp.position.set(0,0,0);else STU.grp.position.set(player.x,0,player.z);STU.on=true}
 else if(STU.on){STU.on=false;if(STU.car&&STU.car.parent===STU.sc){STU.sc.remove(STU.car);if(player&&STU.car===player.m.g){STU.car.visible=true;scene.add(STU.car)}}STU.car=null}
 msSync();hgSync()}
function stuScene(){return STU.on?STU.sc:scene}
/* el auto del menú y el retrato se dibujan siempre con lo mejor que tiene el juego, sin importar la calidad elegida para correr:
   es un solo auto y no hay pista. Cambia la calidad solo mientras dura el dibujo y después la devuelve */
function stuTope(){const q=S.set.q,s=R.shadowMap.enabled,t=R.toneMapping;S.set.q=0;R.shadowMap.enabled=true;R.toneMapping=THREE.CustomToneMapping;PAINTL.value=1;return()=>{S.set.q=q;R.shadowMap.enabled=s;R.toneMapping=t}}
/* en Baja las piezas del auto se arman con materiales simples: las del auto en exhibición, no */
function stuArma(f){const q=S.set.q;if(q>2)S.set.q=2;try{return f()}finally{S.set.q=q}}
/* y a la resolución completa de la pantalla. Si un celu no llega a 24 cuadros por segundo con eso, baja un escalón */
function stuNitido(w){if(!w){MS.t0=0;if(MS.pr){MS.pr=0;R.setPixelRatio(PR*dynS);resize()}return}const n=performance.now(),d=n-MS.t0;MS.t0=n;if(d<400){MS.ms+=(d-MS.ms)*.04;if(MS.ms>42){if(++MS.ln>90&&MS.zm>1.5){MS.zm-=.5;MS.ln=0;MS.ms=20}}else MS.ln=0}
 const z=Math.min(devicePixelRatio||1,MS.zm);if(Math.abs(R.getPixelRatio()-z)>.01){MS.pr=z;R.setPixelRatio(z)}else MS.pr=z}
function stuResize(){MS.z=0;if(HG.g)hgEspejo()}

/* ---------- fondo de los menús: el de la pantalla de carga ----------
   Negro con las mismas líneas inclinadas que pasan (una roja y dos blancas cada 380 px) y el resplandor rojo de abajo a la izquierda,
   dibujados por la placa en un solo paso: pasan por detrás del auto y de su reflejo. Las medidas son las del estilo de #load. */
const MS={lin:null,ref:null,on:false,a0:.42,snap:0,pl:null,z:0,sig:0,pr:0,zm:3,t0:0,ms:16,ln:0,re:false};
const _msM=new THREE.Matrix4();
function msBuild(){const m=new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{uT:{value:0},uD:{value:1},uR:{value:new THREE.Vector2(986,452)}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,.9999,1.);}',
  fragmentShader:`uniform float uT,uD;uniform vec2 uR;float li(float m,float a,float b){return clamp((m-a)*uD+.5,0.,1.)*clamp((b-m)*uD+.5,0.,1.);}
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y*uD-gl_FragCoord.y)/uD;float v=(p.y/uR.y+.2)/1.4,k=clamp(v/.3,0.,1.)*clamp((1.-v)/.3,0.,1.),m=mod(p.x+.4452*(p.y-uR.y*.5)+uT*69.0909,380.);
 vec3 R=vec3(1.,.231,.141),c=(vec3(.075*li(m,58.,59.)+.05*li(m,262.,263.))+R*.27*li(m,168.,170.))*k;
 float M=max(uR.x,uR.y),w=.5-.5*cos(uT*.44880);vec2 q=vec2((.15+.12*w)*M,uR.y-.06*M*w)-p;float d=length(q)/(.4*M*(1.+.15*w)),n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
 c+=R*.14*max(0.,1.-d)*(.7+.3*w);gl_FragColor=vec4(max(vec3(0.),c+n*.006*step(.002,c.r)),1.);}`});
 MS.lin=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);MS.lin.frustumCulled=false;MS.lin.renderOrder=-1;STU.sc.add(MS.lin)}
/* reflejo en el piso: las mismas piezas del auto, dadas vuelta. No pide otra pasada ni otros sombreados */
function msReflejo(k){if(MS.ref){STU.sc.remove(MS.ref);MS.ref=null}const g=k.m.g,G=new THREE.Group(),vi=g.visible;g.visible=true;g.updateMatrixWorld(true);_msM.makeScale(1,-1,1);
 g.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||!o.material)return;let c;if(o.isSkinnedMesh){c=new THREE.SkinnedMesh(o.geometry,o.material);c.bindMode='detached';c.bind(o.skeleton,o.bindMatrix);c.matrix.multiplyMatrices(_msM,o.bindMatrix);c.frustumCulled=false}
  else{c=new THREE.Mesh(o.geometry,o.material);c.matrix.multiplyMatrices(_msM,o.matrixWorld)}c.matrixAutoUpdate=false;c.onBeforeRender=o.onBeforeRender;c.renderOrder=-5;G.add(c)});
 g.visible=vi;STU.sc.add(G);MS.ref=G;MS.sig=msSig(k)}
const msSig=k=>{const e=k.m.g.matrixWorld.elements;return e[12]*3.1+e[13]*7.7+e[14]*5.3+e[0]*11};
/* el editor del piloto usa la luz del retrato: se ve igual que en su tarjeta */
function stuLuz(r){if(MS.re===r)return;MS.re=r;STU.lu.forEach((l,i)=>{l.intensity=r?PFL.l[i]:STU_L[i].i});STU.lu[0].position.set(...(r?PFL.p:STU_L[0].p))}
function msSync(){const w=STU.on&&!HG.on;stuNitido(w);if(w&&!MS.lin)msBuild();if(!MS.lin)return;
 if(w!==MS.on){MS.on=w;MS.lin.visible=w;STU.luz.visible=STU.ov.visible=STU.sh.visible=true}
 stuLuz(w&&state==='pilot');if(!w){MS.pl=null;if(MS.ref){STU.sc.remove(MS.ref);MS.ref=null}return}
 const k=player,ve=!['play','qmode','career','settings'].includes(state)/* ahí mandan las opciones: queda solo el fondo */,u=MS.lin.material.uniforms;
 if(MS.pl!==k){MS.pl=k;orbit=Math.PI/2-MS.a0-k.h;ORB.v=0;ORB.idle=9;MS.snap=1;msReflejo(k)}else if(ve&&Math.abs(msSig(k)-MS.sig)>.002)msReflejo(k);
 k.m.g.visible=ve;STU.grp.visible=ve;MS.ref.visible=ve;
 if(!MS.z)MS.z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--uiz'))||1;
 u.uT.value=performance.now()/1000%77;u.uD.value=R.getPixelRatio()*MS.z;u.uR.value.set(vpW/MS.z,vpH/MS.z)}

/* ---------- retrato para la tarjeta Piloto: el casco, el buzo y los guantes que eligió, recortados ----------
   Se saca una vez y queda guardado hasta que cambie el piloto. Siempre sentado en un karting, que es donde se lo ve entero: si el auto
   del menú es un fórmula, se arma un karting aparte solo para la foto. El recorte sale de dos tomas, una sobre negro y otra sobre
   blanco: la diferencia es la transparencia, con bordes limpios. Cada punto promedia 16 muestras. */
/* luz de retrato: fuerza de las cinco luces del estudio, lugar de la principal (bien de costado, para que se lean los pliegues) y exposición */
const PFL={l:[1.15,.24,.05,6,4.2],p:[-6.6,4,.4],e:.97};
const PFT={k:null,u:null,t:0,va:false},PFV=2,pilClave=()=>PFV+'.'+hashS(JSON.stringify(S.pilot));
function pilFoto(k){const sc=STU.sc;if(!sc||!STU.on||HG.on||!k||!k.m||!k.m.hd)return null;k.m.g.updateMatrixWorld(true);const W=720,H=760,w=W*2,h=H*2,rt=new(GL2&&THREE.WebGLMultisampleRenderTarget||THREE.WebGLRenderTarget)(w,h),c=new THREE.PerspectiveCamera(22,W/H,.1,60),hp=k.m.hd.getWorldPosition(new THREE.Vector3()),gp=STU.grp.position.clone(),
  a=Math.PI/2-k.h-.52,r=1.86,oc=[STU.ov,STU.luz,STU.sh,MS.lin,MS.ref,player.m.g!==k.m.g?player.m.g:null].filter(Boolean),vi=oc.map(o=>o.visible),li=STU.lu.map(l=>[l.intensity]),bg=sc.background,fg=sc.fog,ex=R.toneMappingExposure,gv=STU.grp.visible,cv=k.m.g.visible,T=[new Uint8Array(w*h*4),new Uint8Array(w*h*4)],fin=stuTope(),kp=STU.lu[0].position.clone();
 rt.texture.encoding=THREE.sRGBEncoding;if('samples'in rt)rt.samples=4;c.layers.mask=cam.layers.mask;c.position.set(hp.x+Math.cos(a)*r,hp.y+.02,hp.z+Math.sin(a)*r);c.lookAt(hp.x,hp.y-.13,hp.z);c.updateMatrixWorld();
 try{oc.forEach(o=>o.visible=false);STU.grp.visible=k.m.g.visible=true;STU.grp.position.set(k.x,0,k.z);STU.grp.updateMatrixWorld(true);PFL.l.forEach((v,i)=>{STU.lu[i].intensity=v});STU.lu[0].position.set(...PFL.p);IBLD.value=.5;/* menos luz pareja de ambiente */R.toneMappingExposure=STU.exp0*PFL.e;sc.fog=null;
  [0,0xffffff].forEach((q,i)=>{sc.background=new THREE.Color(q);R.setRenderTarget(rt);R.render(sc,c);R.readRenderTargetPixels(rt,0,0,w,h,T[i])})}
 finally{fin();R.setRenderTarget(null);rt.dispose();sc.background=bg;sc.fog=fg;R.toneMappingExposure=ex;oc.forEach((o,i)=>o.visible=vi[i]);li.forEach((v,i)=>{STU.lu[i].intensity=v[0]});STU.lu[0].position.copy(kp);STU.grp.visible=gv;STU.grp.position.copy(gp);k.m.g.visible=cv}
 const cn=document.createElement('canvas');cn.width=W;cn.height=H;const x=cn.getContext('2d'),I=x.createImageData(W,H),D=I.data,[N,B]=T;let lle=0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=((h-1-2*j)*w+2*i)*4,f=[o,o+4,o-w*4,o-w*4+4],d=(j*W+i)*4;let R0=0,G0=0,B0=0,A=0;for(const q of f){R0+=N[q];G0+=N[q+1];B0+=N[q+2];A+=255-(B[q+1]-N[q+1])}
  A/=4;if(A<3)continue;lle++;const s=255/A/4;D[d]=Math.min(255,R0*s);D[d+1]=Math.min(255,G0*s);D[d+2]=Math.min(255,B0*s);D[d+3]=Math.min(255,A)}
 if(lle<W*H*.05)return null;x.putImageData(I,0,0);return cn.toDataURL('image/webp',.92)}
function pilGuarda(k=player){let u=null;try{u=pilFoto(k)}catch(e){console.error('retrato',e)}if(u){PFT.k=pilClave();PFT.u=u;try{localStorage.setItem('risegp.retrato',JSON.stringify({k:PFT.k,u}))}catch(e){}}return u}
/* karting de la foto: se arma lejos del auto del menú, se saca la foto y se descarta */
function pilPosa(){const k=stuArma(()=>addKart(9,{ci:2,c1:PAINT[S.color][0],c2:DETC[S.det][0],num:String(S.pilot.num||17),seed:7+S.color*8+S.det,st:catStats(2,null),n:'',sh:'',cc:S.pilot.cc,id:'foto',ai:null}));karts.splice(karts.indexOf(k),1);scene.remove(k.m.g);k.x=player.x+40;k.z=player.z;k.h=0;syncKart(k,0);STU.sc.add(k.m.g);
 try{return pilGuarda(k)}finally{STU.sc.remove(k.m.g);disposeVehicle(k.m)}}
function pilRetrato(){clearTimeout(PFT.t);const e=$('#mPilF'),q=pilClave();if(!e)return;if(PFT.k!==q){try{const s=JSON.parse(localStorage.getItem('risegp.retrato')||'null');if(s&&s.k===q&&s.u){PFT.k=q;PFT.u=s.u}}catch(x){}}
 if(PFT.k===q){if(e.getAttribute('src')!==PFT.u)e.src=PFT.u;e.classList.add('on');return}
 if(state!=='menu'||PFT.va)return;const kt=player&&player.ci===2;if(!STU.on||!MS.ref||glbWait(CATS[player.ci].id)||carP){PFT.t=setTimeout(pilRetrato,600);return}
 if(!kt&&glbWait(CATS[2].id)){PFT.va=true;loadGLB(CATS[2].id).catch(()=>0).then(()=>{PFT.va=false;if(!glbWait(CATS[2].id))pilRetrato()});return}
 if(kt?pilGuarda():pilPosa()){e.src=PFT.u;e.classList.add('on')}}
