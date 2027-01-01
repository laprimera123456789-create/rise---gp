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
function stuWanted(){return !!(player&&player.m)&&!griQuiere()&&(STU_ST.includes(state)||(state==='settings'&&backTo!=='pause'))}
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
 griSync();msSync();hgSync()}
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
const MS={lin:null,ref:null,on:false,a0:.42,snap:0,pl:null,z:0,sig:0,pr:0,zm:3,t0:0,ms:16,ln:0,re:false,b:0,g:0,x:0,cj:[],cu:'',tc:0,tm:0,tp:0};
const _msM=new THREE.Matrix4();
function msLin(tapa){const cj=[],ce=[];for(let i=0;i<6;i++){cj.push(new THREE.Vector4(0,0,-1,0));ce.push(new THREE.Vector2())}
 const m=new THREE.ShaderMaterial({transparent:!tapa,blending:tapa?THREE.NoBlending:THREE.AdditiveBlending,depthWrite:false,depthTest:!tapa,defines:tapa?{TAPA:1}:{},uniforms:{uT:{value:0},uD:{value:1},uR:{value:new THREE.Vector2(986,452)},uB:{value:0},uX:{value:0},uC:{value:cj},uE:{value:ce}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,.9999,1.);}',
  fragmentShader:`uniform float uT,uD,uB,uX;uniform vec2 uR;uniform vec4 uC[6];uniform vec2 uE[6];float li(float m,float a,float b){return clamp((m-a)*uD+.5,0.,1.)*clamp((b-m)*uD+.5,0.,1.);}
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y*uD-gl_FragCoord.y)/uD;float W=uR.x,H=uR.y,y=p.y/H,s0=p.x+.62*p.y,s=s0+uX*.3,S=W+.62*H;vec3 R=vec3(1.,.17,.115),c=vec3(0.);
 /* paneles oscuros en diagonal, con un canto apenas iluminado, y trama fina en dos de ellos */
 c+=vec3(.92,.96,1.04)*(li(s,.2*S,.31*S)*.013+li(s,.43*S,.475*S)*.018+li(s,.6*S,.73*S)*.012+li(s,.8*S,.84*S)*.021+.045*(li(s,.31*S,.31*S+1.)+li(s,.475*S,.475*S+1.)+li(s,.73*S,.73*S+1.)+li(s,.84*S,.84*S+1.))+.016*li(mod(s,7.),0.,1.2)*(li(s,.31*S,.43*S)+li(s,.73*S,.8*S)));
 /* bandera a cuadros, como tela que ondea despacio: arriba al medio y abajo a la derecha */
 float o=(p.x-.47*W)*.022-uT*1.1424,cl=.052*H;vec2 q=vec2(p.x+uX*.6-.47*W+.35*p.y+2.*sin(p.y*.05+uT*.816),p.y+.1*(p.x-.47*W)+3.5*sin(o)),e=clamp((abs(fract(q/cl*.5)-.5)*2.-.5)*cl*uD,-.5,.5);
 c+=vec3(.95,.97,1.)*(.5-2.*e.x*e.y)*(.75+.25*cos(o))*(.075*clamp(1.-abs(p.x-.47*W)/(.17*W),0.,1.)*clamp(1.-y/.3,0.,1.)+.07*clamp((p.x-.8*W)/(.2*W),0.,1.)*clamp((y-.5)/.5,0.,1.));
 /* lineas que pasan y un resplandor abajo */
 float v=(y+.2)/1.4,k=clamp(v/.3,0.,1.)*clamp((1.-v)/.3,0.,1.),m=mod(s0+uX*1.5-.31*H+uT*69.0909,380.),M=max(W,H),w=.5-.5*cos(uT*.4896);
 c+=(vec3(.07*li(m,58.,59.)+.05*li(m,262.,263.))+R*.25*li(m,168.,170.))*k;
 vec2 g=vec2((.15+.12*w)*M,H-.06*M*w)-p;c+=R*.11*max(0.,1.-length(g)/(.4*M*(1.+.15*w)));
 /* barras rojas: cada siete segundos las recorre un brillo */
 float z=1.-uB,b=.034*H,pu=exp(-pow((y-(fract(uT*.142857)*2.6-.8))/.12,2.));
 vec3 d=vec3(s0-.155*H+z*.24*H,s0-W-.04*H-z*.3*H,s0-W-.47*H-z*.3*H),L=vec3(1.,step(y,.42),1.),B=vec3(li(d.x,-.5*b,.5*b),li(d.y,-.5*b,.5*b),li(d.z,-.6*b,.6*b))*L;
 c+=R*(dot(B,vec3(.95-1.1*y,1.02-1.3*y,.3+.62*y))+pu*.55*(B.x+B.y+B.z)+.2*dot(exp(-abs(d)/(.055*H))*L,vec3(1.))+.42*(li(d.x,b*1.5,b*1.5+1.2)+li(d.z,b*1.7,b*1.7+1.2)))+vec3(.3)*pu*(B.x+B.y+B.z);
 /* la luz que recorre el borde de cada tarjeta: por afuera, a velocidad pareja, con cola roja y punta casi blanca */
 for(int i=0;i<6;i++){vec4 b4=uC[i];if(b4.z<=b4.x)continue;float X=p.x+(p.y-b4.w)*.12278;vec2 lo=b4.xy,hi=vec2(b4.z-(b4.w-b4.y)*.12278,b4.w),P=vec2(X,p.y),n=clamp(P,lo,hi);float D=length(P-n);if(D<=0.||D>34.)continue;
  vec2 zz=hi-lo;float T=2.*(zz.x+zz.y),u=n.y<=lo.y?n.x-lo.x:n.x>=hi.x?zz.x+n.y-lo.y:n.y>=hi.y?zz.x+zz.y+hi.x-n.x:2.*zz.x+zz.y+hi.y-n.y,a=mod(uE[i].x*T-u,T);
  float fr=T-a;c+=uE[i].y*((R*(exp(-a/(.17*T))+exp(-fr/11.))+vec3(1.,.72,.64)*.75*(exp(-a/15.)+exp(-fr/7.)))*(clamp(2.1-D,0.,1.)+.5*exp(-D/6.5)));
  if(i==0&&n.x<=lo.x)c+=uE[i].y*R*(.5*clamp(2.1-D,0.,1.)+.38*exp(-D/9.))*(.45+.55*(n.y-lo.y)/zz.y);}
 float r=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;c=max(vec3(0.),c+r*.006*step(.002,c.r));
#ifdef TAPA
 gl_FragColor=vec4(vec3(.05098,.0549,.06667)+c,1.);
#else
 gl_FragColor=vec4(c,1.);
#endif
}`}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;q.renderOrder=-1;return q}
function msBuild(){MS.lin=msLin(0);STU.sc.add(MS.lin)}
const msHora=u=>{const t=performance.now()/1000%77,z=MS.z;u.uT.value=t;u.uD.value=R.getPixelRatio()*z;u.uR.value.set(vpW/z,vpH/z);u.uB.value=MS.b;u.uX.value=MS.x;
 for(let i=0;i<6;i++){const q=MS.g>.004&&MS.cj[i],c=u.uC.value[i];if(q&&q.width){c.set(q.left/z,q.top/z,q.right/z,q.bottom/z);u.uE.value[i].set((t/(i?77/15:7)+i*.31)%1,MS.g*(i?.72:1))}else c.z=c.x-1}};
/* mide las tarjetas de la pantalla cuatro veces por segundo; las barras rojas se corren hacia afuera cuando se entra a un modo */
function msPulso(){const t=performance.now(),dt=Math.min(.05,(t-(MS.tp||t))/1000),ta=cur==='menu'||cur==='qmode';MS.tp=t;if(MS.cu!==cur){MS.cu=cur;MS.tc=t;MS.g=0;MS.cj=[]}
 MS.b+=((cur==='menu'?1:0)-MS.b)*Math.min(1,dt*5);/* entrar a una sección corre el fondo; volver lo devuelve a su lugar */MS.x+=((cur==='menu'?0:cur==='play'?320:170)-MS.x)*(1-Math.exp(-dt*6));if(ta&&t-MS.tc>600&&!(MS.tm>t)){MS.tm=t+250;MS.cj=[...$$('#'+cur+' .tjs .it.tj')].slice(0,6).map(lrect)}
 MS.g=ta&&MS.cj.length&&!ENT.p?Math.min(1,MS.g+dt*2.2):0}
/* reflejo en el piso: las mismas piezas del auto, dadas vuelta. No pide otra pasada ni otros sombreados */
function msReflejo(k){if(MS.ref){STU.sc.remove(MS.ref);MS.ref=null}const g=k.m.g,G=new THREE.Group(),vi=g.visible;g.visible=true;g.updateMatrixWorld(true);_msM.makeScale(1,-1,1);
 g.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||!o.material)return;let c;if(o.isSkinnedMesh){c=new THREE.SkinnedMesh(o.geometry,o.material);c.bindMode='detached';c.bind(o.skeleton,o.bindMatrix);c.matrix.multiplyMatrices(_msM,o.bindMatrix);c.frustumCulled=false}
  else{c=new THREE.Mesh(o.geometry,o.material);c.matrix.multiplyMatrices(_msM,o.matrixWorld)}c.matrixAutoUpdate=false;c.onBeforeRender=o.onBeforeRender;c.renderOrder=-5;G.add(c)});
 g.visible=vi;STU.sc.add(G);MS.ref=G;MS.sig=msSig(k)}
const msSig=k=>{const e=k.m.g.matrixWorld.elements;return e[12]*3.1+e[13]*7.7+e[14]*5.3+e[0]*11};
/* el editor del piloto usa la luz del retrato: se ve igual que en su tarjeta */
function stuLuz(r){if(MS.re===r)return;MS.re=r;STU.lu.forEach((l,i)=>{l.intensity=r?PFL.l[i]:STU_L[i].i});STU.lu[0].position.set(...(r?PFL.p:STU_L[0].p))}
function msSync(){const w=STU.on&&!HG.on;stuNitido(w||GRI.on);if(!MS.z)MS.z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--uiz'))||1;if(w||GRI.on)msPulso();if(w&&!MS.lin)msBuild();if(!MS.lin)return;
 if(w!==MS.on){MS.on=w;MS.lin.visible=w;STU.luz.visible=STU.ov.visible=STU.sh.visible=true}
 stuLuz(w&&state==='pilot');if(!w){MS.pl=null;if(MS.ref){STU.sc.remove(MS.ref);MS.ref=null}return}
 const k=player,ve=!['play','qmode','career','settings','story'].includes(state)/* ahí mandan las opciones: queda solo el fondo */,u=MS.lin.material.uniforms;
 if(MS.pl!==k){MS.pl=k;orbit=Math.PI/2-MS.a0-k.h;ORB.v=0;ORB.idle=9;MS.snap=1;msReflejo(k)}else if(ve&&Math.abs(msSig(k)-MS.sig)>.002)msReflejo(k);
 k.m.g.visible=ve;STU.grp.visible=ve;MS.ref.visible=ve;
 msHora(u)}

/* ---------- Modo historia: la foto del auto en la grilla ----------
   La tarjeta lleva una foto fija: el auto de la categoría en el circuito de la próxima fecha. La de fábrica viene hecha (img/h_*.webp). Si el
   jugador cambió la pintura o el piloto, la foto se saca acá, una sola vez, con los suyos: varias tomas con la lente apenas corrida,
   promediadas, y después no se dibuja más en 3D. Atrás queda solamente el fondo. Si falta, se saca con la pantalla de carga o el telón puestos:
   cuando se abre el menú, ya está. Solo si cambió la pintura o el piloto se saca con el menú a la vista, una toma cada dos cuadros */
const GRI={on:false,li:false,q:false,ok:'',n:0,pl:null,tr:null,ta:null,sc:null,a0:.5,e:1,c:0,cal:null,cm:0,cn:0,p:null,tapa:false,sk:0,N:32};
const griQuiere=()=>state==='menu'&&!!(player&&player.m&&trk&&RC&&RC.mode==='preview');
const griLista=()=>trk.ti===RC.ti&&!horFalta(TRACKS[trk.ti].id)&&!glbWait(CATS[player.ci].id)&&!carP&&TXP.n<=0&&(!arbP||!!arbT&&!!arbT.image);
const griPropia=()=>{const p=S.pilot;return!!(S.color||S.det||p.hp||p.h1!==1||p.h2!==6||p.h3!==2||p.vis||p.suit!==1)};
const griMed=()=>{const e=$('#menu .tjH .tjf'),q=e&&lrect(e);return q&&q.width?Math.round(q.width)+'x'+Math.round(q.height):''};
const griClave=()=>[2,player.ci,trk.ti,trk.tod,S.color,S.det,pilClave(),griMed()].join('.');
/* la foto propia queda guardada: al abrir el juego aparece de una, sin sacarla otra vez */
function griTrae(k){let s=null;try{s=JSON.parse(localStorage.getItem('risegp.foto')||'null')}catch(e){}if(!s||s.k!==k||!s.u)return false;
 const i=new Image(),p=GRI.pl;i.onload=()=>{const c=$('#mHf');if(!c||GRI.pl!==p||!GRI.on)return;c.width=i.width;c.height=i.height;c.style.left=s.l;c.style.width=s.w;c.getContext('2d').drawImage(i,0,0);GRI.ok=k;$('#menu .tjH').classList.add('vivo')};i.onerror=()=>{if(GRI.pl===p)GRI.q=true};i.src=s.u;return true}
function griSync(){const w=griQuiere();if(w!==GRI.on){GRI.on=w;GRI.pl=null;GRI.li=false;
  if(!w&&player&&player.m&&RC&&RC.mode==='preview'){player.h=0;syncKart(player,0)}/* el estudio tiene sus luces puestas para un auto que mira al frente */}
 if(!w)return;const k=player;if(GRI.pl!==k||GRI.tr!==trk){if(!griMed())return;GRI.pl=k;GRI.tr=trk;GRI.li=false;GRI.cal=null;const pr=griPropia(),e=$('#menu .tjH');GRI.q=pr&&GRI.ok!==griClave();if(e)e.classList.toggle('vivo',pr&&!GRI.q);if(!GRI.q)return;if(griTrae(griClave())){GRI.q=false;return}
  const g=gridPos(0);k.x=g.x;k.z=g.z;k.h=g.h;k.idx=g.i;k.d=trk.T.gx;syncKart(k,0);
  /* tres cuartos de frente, del lado del sol; si igual queda a contraluz, se expone para el auto, como haría un fotógrafo */
  const l=a=>{const o=Math.PI/2-a-k.h;return Math.cos(o)*SUNV.x+Math.sin(o)*SUNV.z},no=trk.tod===3,d=l(.5),i=l(-.5);GRI.a0=!no&&i>d?-.5:.5;GRI.c=no?.25:clamp(.25-Math.max(d,i),0,1);GRI.e=1+.22*GRI.c}
 if(!GRI.q)return;orbit=Math.PI/2-GRI.a0-k.h;ORB.v=0;if(!GRI.li&&(GRI.tapa||performance.now()-MS.tc>900)&&griLista()){GRI.li=true;GRI.n=-2;GRI.N=GRI.tapa?32:20;GRI.cal=null;griPosa()}}
/* la cámara de la foto: se acomoda de una y queda clavada, con el lugar de la tarjeta, para todas las tomas. Si se iba acomodando, la foto salía movida */
function griPosa(){MF.t=0;updCam(0);viewOff=viewOffT;viewOffY=viewOffYT;camCut=true;updCam(0);const q=lrect($('#menu .tjH .tjf')),x=Math.max(0,q.left),y=Math.max(0,q.top);
 GRI.p={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov,V:cam.view&&cam.view.enabled?[cam.view.offsetX,cam.view.offsetY]:null,x,y,w:Math.min(vpW,q.right)-x,h:Math.min(vpH,q.bottom)-y,l:x-q.left-q.height*.06139}}
addEventListener('resize',()=>{GRI.pl=null});
/* espera, con el menú tapado, a que la foto propia esté puesta; si tarda de más, abre igual y se termina después */
function griTapa(ms){const f=$('#menu'),c=$('#menu .tjH'),t0=performance.now();GRI.tapa=true;f.classList.remove('enter','onda');c.classList.add('ya');
 return new Promise(r=>{const m=()=>{if(state==='menu'&&griPropia()&&!(GRI.on&&GRI.pl===player&&GRI.tr===trk&&GRI.ok===griClave())&&performance.now()-t0<(GRI.li?ms+12000:ms)){setTimeout(m,30);return}
  GRI.tapa=false;if(cur==='menu'){f.classList.add('enter');clearTimeout(f._t);f._t=setTimeout(()=>f.classList.remove('enter','onda'),1100)}r();setTimeout(()=>c.classList.remove('ya'),60)};m()})}
/* los sombreados se arman de a poco, tres materiales por cuadro: así el menú no se frena */
function griCala(){const M=new Map(),L=[];scene.traverseVisible(o=>{if(!o.material)return;const m=Array.isArray(o.material)?o.material[0]:o.material;if(!M.has(m))M.set(m,M.size);L.push([o,M.get(m)])});GRI.cal=L;GRI.cm=M.size;GRI.cn=0}
function griToma(){const c=$('#menu .tjH'),cv=$('#mHf'),p=GRI.p;if(!cv||!p||p.w<9)return;if(!GRI.cal)griCala();
 const v=GRI.cn+=3,oc=!GRI.tapa&&v<GRI.cm+3?GRI.cal.filter(a=>a[1]>=v&&a[0].visible).map(a=>a[0]):[],va=!oc.length,n=GRI.n,pr=R.getPixelRatio(),{x,y,w,h}=p,ex=R.toneMappingExposure,he=hemi.intensity,V=p.V,pon=()=>{cam.position.copy(p.p);cam.quaternion.copy(p.q);cam.fov=p.f;if(V)cam.setViewOffset(vpW,vpH,V[0],V[1],vpW,vpH);else{if(cam.view)cam.view.enabled=false;cam.updateProjectionMatrix()}cam.updateMatrixWorld()};
 for(const o of oc)o.visible=false;pon();
 if(va&&n>=0){const g=n*2.39996,r=Math.sqrt((n+.5)/GRI.N)*.02,a=Math.cos(g)*r,b=Math.sin(g)*r,E=cam.matrixWorld.elements,D=Math.max(2,cam.position.distanceTo(player.m.g.position)-.8),fp=vpH/2/Math.tan(cam.fov*Math.PI/360)/D;
  cam.position.x+=E[0]*a+E[4]*b;cam.position.y+=E[1]*a+E[5]*b;cam.position.z+=E[2]*a+E[6]*b;cam.setViewOffset(vpW,vpH,(V?V[0]:0)+(n*.7548777%1-.5)/pr-a*fp,(V?V[1]:0)+(n*.5698403%1-.5)/pr+b*fp,vpW,vpH);cam.updateMatrixWorld()}
 R.setScissor(x,vpH-y-h,w,h);R.setScissorTest(true);R.toneMappingExposure=ex*GRI.e;hemi.intensity=he*(1+.4*GRI.c);
 try{drawScene()}finally{for(const o of oc)o.visible=true;R.setScissorTest(false);R.toneMappingExposure=ex;hemi.intensity=he;pon()}
 if(!va)return;if(n>=0){const W=Math.round(w*pr),H=Math.round(h*pr);if(!n){cv.width=W*2;cv.height=H*2;cv.style.left=p.l+'px';cv.style.width=w+'px'}const g=cv.getContext('2d');g.globalAlpha=1/(n+1);g.imageSmoothingQuality='high';g.drawImage(R.domElement,Math.round(x*pr),Math.round(y*pr),W,H,2*(n*.7548777%1-.5),2*(n*.5698403%1-.5),cv.width,cv.height)}
 if(++GRI.n>=GRI.N){GRI.li=GRI.q=false;GRI.ok=griClave();c.classList.add('vivo');const k=GRI.ok,l=cv.style.left,a=cv.style.width;/* se guarda sin frenar el juego: la comprime otro hilo */
  setTimeout(()=>{if(GRI.ok===k)cv.toBlob(b=>{if(!b)return;const d=new FileReader();d.onload=()=>{try{localStorage.setItem('risegp.foto',JSON.stringify({k,l,w:a,u:d.result}))}catch(e){}};d.readAsDataURL(b)},'image/webp',.86)},700)}}
function griCuadro(){if(!GRI.on)return false;if(!GRI.ta){GRI.ta=msLin(1);GRI.sc=new THREE.Scene();GRI.sc.add(GRI.ta)}if(GRI.li&&GRI.tapa){const t=performance.now();do griToma();while(GRI.li&&performance.now()-t<45)}else if(GRI.li&&!ENT.p&&(GRI.sk^=1))griToma();
 msHora(GRI.ta.material.uniforms);const a=R.autoClear;R.autoClear=false;R.setRenderTarget(null);R.render(GRI.sc,cam);R.autoClear=a;return true}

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
/* con la pantalla de carga puesta: el piloto en su estudio, dibujado una vez, y su retrato si falta. Los materiales quedan fijos, así el próximo auto
   los encuentra hechos y la primera vez que se entra a una sección no hay nada que esperar */
function stuCalienta(){const s=state;try{preview(2,homeTrack(),homeTod());state='pilot';stuSync();updCam(.016);snapCam();drawScene();const q=pilClave();let u=null;try{u=JSON.parse(localStorage.getItem('risegp.retrato')||'null')}catch(e){}if(!(u&&u.k===q&&u.u))pilGuarda()}
 catch(e){if(window.errNote)errNote(e,'calentar')}finally{state=s;stuSync()}stuFija()}
function stuFija(){for(const p of R.info.programs||[])if(!p.fijo){p.fijo=true;p.usedTimes++}}
function pilRetrato(){clearTimeout(PFT.t);const e=$('#mPilF'),q=pilClave();if(!e)return;if(PFT.k!==q){try{const s=JSON.parse(localStorage.getItem('risegp.retrato')||'null');if(s&&s.k===q&&s.u){PFT.k=q;PFT.u=s.u}}catch(x){}}
 if(PFT.k===q){if(e.getAttribute('src')!==PFT.u)e.src=PFT.u;e.classList.add('on');return}
 if(state!=='menu'||PFT.va)return;if(!player||!(STU.on&&MS.ref||GRI.on&&!GRI.q)||glbWait(CATS[player.ci].id)||carP){PFT.t=setTimeout(pilRetrato,600);return}const kt=STU.on&&player.ci===2;
 if(!kt&&glbWait(CATS[2].id)){PFT.va=true;loadGLB(CATS[2].id).catch(()=>0).then(()=>{PFT.va=false;if(!glbWait(CATS[2].id))pilRetrato()});return}
 /* con el auto en la grilla el estudio está apagado: se prende solo para la foto */
 const on=STU.on;if(!STU.sc)stuBuild();if(!MS.lin)msBuild();STU.on=true;let u=null;try{u=kt?pilGuarda():pilPosa()}finally{STU.on=on}if(u){e.src=PFT.u;e.classList.add('on')}}
