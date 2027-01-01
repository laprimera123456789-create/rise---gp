'use strict';
/* ---------- garaje: hangar ----------
   Un hangar de verdad en penumbra: pórticos de celosía en arco, lucernarios, ventanales, ladrillo pintado y portón de hojas, con los ocho autos
   estacionados a la vista y campanas de luz encima. Dos vistas:
   · general (HG.ov): los ocho a la vez, cada uno con su nombre. Se toca uno y la cámara viaja hasta él
   · de cerca: el auto entero, que se gira arrastrando, y abajo la tira de mejoras (ui.js). En el modo historia se va directo al auto propio
   Costo: la luz de paredes, techo y piso está cocinada por vértice (tools/hangar, models/hangar.json) y se dibuja en 8 llamadas; los estacionados son copias
   livianas con las piezas unidas por material; la sombra se calcula solo cuando algo cambia; el auto detallado se arma recién cuando la cámara llega. */
// dónde está cada auto: x, z, rumbo y desde qué lado de la trompa lo mira la cámara (siempre del mismo: la trompa queda a la derecha y el texto, sobre piso
// libre a la izquierda). Medidos para que ninguno tape a otro ni a los textos y todos puedan girar sin tocarse
const HG_S=[[-3.43,4.8,-.39,-.5],[-.92,6.82,-.59,-.5],[2.29,6.82,.37,-.5],[6.44,-2.66,-.84,-.5],[-4.8,-2.24,.79,-.5],[-7.58,2.91,.8,-.5],[.84,1.8,.78,-.5],[6.58,4.62,-.72,-.5]];
const HG={on:false,ov:true,foc:0,blk:0,t:0,yaw:0,ev:false,lab:[],pk:[],pkey:'',rq:[],full:-1,pl:null,quieto:0,gap:null,gapT:0,g:null,sh:null,pide:null,env:null,fog:null,bg:null,exp:1.12,key:null,mi:null,an:null,som:true,
 s:{p:new THREE.Vector3(),t:new THREE.Vector3(),f:40,x:0,y:0},m:{p:new THREE.Vector3(),t:new THREE.Vector3(),f:40,x:0,y:0},vp:new THREE.Vector3(),vt:new THREE.Vector3(),tr:null};
const _gB=new THREE.Box3(),_gM=new THREE.Matrix4(),_gM2=new THREE.Matrix4(),_gV=new THREE.Vector3(),_gW=new THREE.Vector3();
// caja del auto (sin sombra difusa ni piloto oculto): en su propio sistema (loc) o en el mundo
function hgBox(g,loc){g.updateMatrixWorld(true);const B=new THREE.Box3();if(loc)_gM.copy(g.matrixWorld).invert();
 const walk=o=>{if(!o.visible)return;if(o.isMesh&&!o.isSkinnedMesh&&!(o.material===blobM||o.userData.blob||o.name==='foot')){const gm=o.geometry;if(!gm.boundingBox)gm.computeBoundingBox();
  _gB.copy(gm.boundingBox).applyMatrix4(loc?_gM2.multiplyMatrices(_gM,o.matrixWorld):o.matrixWorld);B.union(_gB)}for(const c of o.children)walk(c)};walk(g);return B}

/* ---- la nave ---- */
const HG_TX={};
const hgTex=(n,srgb)=>new Promise(r=>new THREE.TextureLoader().load('tex/'+n+'.webp',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(srgb)t.encoding=THREE.sRGBEncoding;HG_TX[n]=t;r(t)},undefined,()=>r(null)));
// se baja con el juego ya en el menú; si falla, el garaje queda con el estudio de siempre
function hgTrae(){return HG.pide||(HG.pide=(async()=>{const j=await(await fetch('models/hangar.json')).json(),b=new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(j.z),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  await Promise.all([hgTex('hang_piso'),hgTex('hang_lad',1),hgTex('hang_cha',1),hgTex('hang_por',1)]);let o=0;const M={};
  const d16=n=>{const r=new Int16Array(n);let a=0;for(let i=0;i<n;i++){a=a+(b[o+i]|b[o+n+i]<<8)<<16>>16;r[i]=a}o+=2*n;return r},d8=n=>{const r=new Uint8Array(n);let a=0;for(let i=0;i<n;i++)r[i]=a=a+b[o+i]&255;o+=n;return r};
  for(const[k,nv,nq,imp,K]of j.o){const P=[d16(nv),d16(nv),d16(nv)],C=[d8(nv),d8(nv),d8(nv)],p=new Float32Array(nv*3),c=new Uint8Array(nv*3),q=imp?null:d16(nq*4),ix=new(nv>65535?Uint32Array:Uint16Array)(nq*6);
   for(let i=0;i<nv;i++)for(let e=0;e<3;e++){p[i*3+e]=P[e][i]/1000;c[i*3+e]=C[e][i]}
   for(let i=0;i<nq;i++){const e=n=>q?q[i*4+n]&65535:i*4+n,A=e(0),B=e(1),D=e(2),E=e(3);ix.set([A,B,D,A,D,E],i*6)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3,true));g.setIndex(new THREE.BufferAttribute(ix,1));M[k]={g,K}}
  HG.sh={M,lam:j.lam};if(HG.on)HG.snapEnv=1;return true})().catch(e=>{HG.pide=null;console.warn('hangar',e);return false}))}
// textura por coordenadas de mundo según hacia dónde mira cada cara (las paredes por z e y, el fondo por x e y, el techo a lo largo de la onda)
function hgUV(g,esc){const p=g.attributes.position,ix=g.index.array,uv=new Float32Array(p.count*2);
 for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],ux=p.getX(b)-p.getX(a),uy=p.getY(b)-p.getY(a),uz=p.getZ(b)-p.getZ(a),vx=p.getX(c)-p.getX(a),vy=p.getY(c)-p.getY(a),vz=p.getZ(c)-p.getZ(a),nx=Math.abs(uy*vz-uz*vy),ny=Math.abs(uz*vx-ux*vz),nz=Math.abs(ux*vy-uy*vx);
  for(const j of[a,b,c]){const x=p.getX(j),y=p.getY(j),z=p.getZ(j);uv[j*2]=(nz>nx&&nz>ny?x:z)*esc;uv[j*2+1]=(ny>nx&&ny>nz?x:y)*esc}}g.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
// material de la nave: luz cocinada (raíz cuadrada en 8 bits) por la textura. No calcula ninguna luz
function hgMat(K,map,fg=true){const m=new THREE.MeshBasicMaterial({vertexColors:true,map:map||null,fog:fg}),u={value:K};m.userData.k=u;
 m.onBeforeCompile=s=>{s.uniforms.uK=u;s.vertexShader='uniform float uK;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvColor=vColor*vColor*uK;')};m.customProgramCacheKey=()=>'hgnave';return m}
const HGU={tP:{value:null},tM:{value:null},uR:{value:new THREE.Vector2(1,1)},uK:{value:1},uMi:{value:0},uSh:{value:.62},uF:{value:1}};
/* piso de hormigón pulido: luz cocinada, foto propia a dos escalas (así no se nota la repetición), juntas, líneas amarillas gastadas, la sombra de los
   autos y el reflejo borroso del espejo, más fuerte cuanto más de refilón se mira */
// los mapas de sombra compartidos que piden los shaders del juego (aunque acá no se usen, tienen que estar puestos)
const hgSomU=()=>{const u=THREE.ShaderLib.shadow.uniforms,o={};for(const k in u)if(/^uS(h|om)/.test(k))o[k]={value:u[k].value};return o};
function hgPiso(g){const S0=THREE.ShaderLib.shadow;
 const m=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.lights,THREE.UniformsLib.fog]),hgSomU(),HGU),lights:true,fog:true,vertexColors:true,
  vertexShader:'varying vec3 vC;varying vec3 vP;\n'+S0.vertexShader.replace('#include <begin_vertex>','vC=color*color;\n#include <begin_vertex>').replace('#include <fog_vertex>','vP=(modelMatrix*vec4(position,1.)).xyz;\n#include <fog_vertex>'),
  fragmentShader:S0.fragmentShader.slice(0,S0.fragmentShader.indexOf('void main')).replace('uniform vec3 color;','').replace('uniform float opacity;','')+`
uniform sampler2D tP,tM;uniform vec2 uR;uniform float uK,uMi,uSh,uF;varying vec3 vC,vP;
float linea(float d,float w){float f=max(fwidth(d),.0005);return clamp((w-abs(d))/f+.5,0.,1.)*min(1.,2.*w/f);}
void main(){vec2 w=vP.xz;vec3 a=texture2D(tP,w*.125).rgb,b=texture2D(tP,w.yx*.031+.37).rgb;
 float t=a.r*.6+b.r*.4,gl=a.g*.65+b.g*.35;t=max(.05,1.+(t-.613)*1.9);t*=.93+.14*a.b;
 float jx=(fract((w.x+3.)/6.+.5)-.5)*6.,jz=(fract((w.y-3.12)/6.+.5)-.5)*6.,j=max(linea(jx,.011),linea(jz,.011)),jb=max(linea(jx,.05),linea(jz,.05));
 vec3 c=vec3(.288,.315,.347)*t;c*=1.-.62*j-.10*jb;gl*=1.-.7*j;
 float ga=smoothstep(.50,.64,a.r*.5+a.b*.28+b.r*.22),am=max(max(linea(abs(w.x)-10.6,.055),linea(w.y+9.4,.055)*step(abs(w.x),10.65)),0.);c=mix(c,vec3(.52,.33,.035)*(.75+.5*a.r),am*ga*.8);
 float s=mix(1.,getShadowMask(),uSh);c*=vC*uK*s;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 if(uMi>0.){vec3 v=normalize(cameraPosition-vP);float fr=.045+.955*pow(1.-clamp(v.y,0.,1.),4.2);vec2 uv=vec2(1.-gl_FragCoord.x/uR.x,gl_FragCoord.y/uR.y);uv+=(a.gb-vec2(.698,.5))*vec2(.010,.016);
  float d=length(cameraPosition-vP),e=.0045+.05/(d+1.5);vec3 r=texture2D(tM,uv,.8).rgb*.34+texture2D(tM,uv+vec2(0.,e),1.4).rgb*.22+texture2D(tM,uv-vec2(0.,e),1.4).rgb*.22+(texture2D(tM,uv+vec2(e*.5,e*2.1),2.2).rgb+texture2D(tM,uv-vec2(e*.5,e*2.1),2.2).rgb)*.11;
  gl_FragColor.rgb+=r*r*fr*(.35+.9*gl)*uMi;}
 #include <encodings_fragment>
 #include <fog_fragment>
}`});HGU.tP.value=HG_TX.hang_piso;return new THREE.Mesh(g,m)}
// espejo: la nave (y, en Ultra y Alta, los autos) vista desde abajo del piso, en chico y con niveles de desenfoque. La cámara conserva la de verdad: el píxel del
// piso y el de su reflejo son el mismo, con la x al revés
const HG_CA=4;/* capa de lo que se refleja */
function hgEspejo(){const q=S.set.q,k=[.42,.36,.22,0][q],pr=R.getPixelRatio(),w=Math.max(16,Math.round(vpW*pr*k)),h=Math.max(16,Math.round(vpH*pr*k));
 if(!k){if(HG.mi){HG.mi.rt.dispose();HG.mi=null}HGU.uMi.value=0;return}
 if(!HG.mi){HG.mi={rt:new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,encoding:THREE.sRGBEncoding,stencilBuffer:false}),c:new THREE.PerspectiveCamera(),en:false};HG.mi.c.matrixAutoUpdate=true}
 else HG.mi.rt.setSize(w,h);HG.mi.c.layers.set(HG_CA);HGU.tM.value=HG.mi.rt.texture;HGU.uMi.value=1}
const _hgS=new THREE.Vector2();
function hgRefleja(r,sc,ca){const M=HG.mi;if(!M||M.en||ca!==cam)return;M.en=true;const c=M.c,e=ca.matrixWorld.elements,rt=r.getRenderTarget(),au=r.shadowMap.autoUpdate;
 // reflejar en y=0: se cambia el signo de la altura en la posición, la mirada y el arriba; el costado sale al revés, por eso también el corrimiento de la lente
 c.position.set(e[12],-e[13],e[14]);c.up.set(e[4],-e[5],e[6]);_gV.set(e[12]-e[8],-(e[13]-e[9]),e[14]-e[10]);c.lookAt(_gV);c.updateMatrixWorld(true);c.projectionMatrix.copy(ca.projectionMatrix);c.projectionMatrix.elements[8]*=-1;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
 HGU.uR.value.copy(rt?_hgS.set(rt.width,rt.height):r.getDrawingBufferSize(_hgS));
 r.shadowMap.autoUpdate=false;r.setRenderTarget(M.rt);r.state.buffers.depth.setMask(true);if(!r.autoClear)r.clear();r.render(sc,c);r.setRenderTarget(rt);r.shadowMap.autoUpdate=au;M.en=false}
// aberturas y bocas de las campanas: se ven y se reflejan con su brillo real
// cuánta luz recibe cada parte: penumbra apenas más clara que el hangar anterior (mediana medida de la pantalla: 0,184 antes, 0,20 ahora)
const HG_K={piso:.265,lad:.52,cha:.52,por:.52,ace:.44,luz:.31},HG_LUZ={lam:[9,7.6,5.9]};
function hgNave(){const{M,lam}=HG.sh,g=new THREE.Group(),me=(k,mt)=>{const o=new THREE.Mesh(M[k].g,mt);o.matrixAutoUpdate=false;o.layers.enable(HG_CA);g.add(o);return o};
 const md=t=>{if(!t)return 1;return 1.75};hgUV(M.ladrillo.g,1/2.7);hgUV(M.chapa.g,1/2.4);hgUV(M.porton.g,1/4.6);
 me('ladrillo',hgMat(M.ladrillo.K*md(HG_TX.hang_lad)*HG_K.lad,HG_TX.hang_lad));me('chapa',hgMat(M.chapa.K*md(HG_TX.hang_cha)*1.2*HG_K.cha,HG_TX.hang_cha));me('porton',hgMat(M.porton.K*md(HG_TX.hang_por)*HG_K.por,HG_TX.hang_por));me('acero',hgMat(M.acero.K*HG_K.ace));
 HG.luz=me('luz',hgMat(M.luz.K*HG_K.luz,null,false));HGU.uK.value=HG_K.piso;const pi=HG.piso=hgPiso(M.piso.g);pi.matrixAutoUpdate=false;pi.receiveShadow=true;pi.onBeforeRender=hgRefleja;g.add(pi);
 // bocas de las campanas: discos en una sola malla
 const N=12,v=[],ix=[];for(const[x,y,z]of lam){const b=v.length/3;v.push(x,y+.02,z);for(let i=0;i<N;i++){const a=i/N*6.2832;v.push(x+Math.cos(a)*.27,y+.02,z+Math.sin(a)*.27);ix.push(b,b+1+i,b+1+(i+1)%N)}}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));lg.setIndex(ix);const lm=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({color:new THREE.Color(...HG_LUZ.lam),side:THREE.DoubleSide,fog:false}));lm.layers.enable(HG_CA);g.add(lm);HG.bocas=lm;
 // halo de cada campana: un punto con brillo suave
 const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(lam.flatMap(l=>[l[0],l[1],l[2]]),3));
 const hl=new THREE.Points(hg,new THREE.PointsMaterial({map:texFlood,size:2.6,color:new THREE.Color(.42,.34,.24),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));hl.frustumCulled=false;hl.renderOrder=6;g.add(hl);return g}
// reflejos de la carrocería: la propia nave con sus luces, vista desde el medio. El portón del frente (detrás de la cámara) y dos paneles altos dan los brillos largos
function hgEnv(){const es=new THREE.Scene(),g=new THREE.Group(),tmp=[];es.add(g);g.position.set(0,-1.1,-1.2);const co=(o,mt)=>{const n=new THREE.Mesh(o.geometry,mt||o.material);g.add(n)};
 HG.nave.children.forEach(o=>{if(o.isMesh&&o!==HG.piso)co(o)});const pm0=hgMat(HGU.uK.value*.3);co(HG.piso,pm0);
 const pa=(w,h,c,k,p,t)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(k),side:THREE.DoubleSide,fog:false}));m.position.set(...p);m.lookAt(...t);g.add(m);tmp.push(m)};
 pa(20,5.4,[.82,.9,1],HG_ENV.frente,[0,3.4,20.5],[0,3.4,0]);for(const s of[-1,1])pa(1.1,15,[1,.97,.92],HG_ENV.franja,[s*3.4,7.1,2],[s*3.4,0,2.01]);
 pa(4.5,3.2,[1,.98,.95],HG_ENV.caja,[-8,6.2,12],[0,.4,1]);
 const p=new THREE.PMREMGenerator(R),rt=p.fromScene(es,.012,.1,120);p.dispose();tmp.forEach(m=>{m.geometry.dispose();m.material.dispose()});pm0.dispose();if(HG.env)HG.env.dispose();HG.env=rt}
const HG_ENV={frente:.55,franja:5.5,caja:5};
/* ---- marca del piso: el círculo del auto marcado. De cerca es el borde de la plataforma, con muescas que giran con el auto ---- */
const HGM={uC:{value:new THREE.Color(1,.05,.02)},uA:{value:0},uG:{value:0},uRad:{value:1}};
function hgMarca(){const m=new THREE.ShaderMaterial({uniforms:HGM,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,vertexShader:'varying vec2 vQ;void main(){vQ=position.xy*2.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 uC;uniform float uA,uG,uRad;varying vec2 vQ;void main(){float r=length(vQ),d=(r-1.)*uRad,f=max(fwidth(d),.002),l=clamp((.028-abs(d))/f+.5,0.,1.),h=exp(-abs(d)*7.)*.22,an=atan(vQ.y,vQ.x)+uG,mu=smoothstep(.47,.49,abs(fract(an*36./6.28318)-.5))*step(-.17,d)*step(d,-.06);
   float a=max(max(l,h),mu*.7)*uA;if(a<.004)discard;gl_FragColor=vec4(uC,a);}`,extensions:{derivatives:true}});const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);o.rotation.x=-Math.PI/2;o.position.y=.008;o.renderOrder=1;return o}
function hgArma(){if(HG.g)return;const g=new THREE.Group();g.visible=false;STU.sc.add(g);HG.g=g;HG.fog=new THREE.Fog(0x0c0d10,16,64);HG.bg=new THREE.Color(0x08090b);
 // las mismas clases de luz que el menú (dos direccionales, una con sombra, y cielo): los materiales de los autos ya están compilados para eso
 const k=HG.key=new THREE.DirectionalLight(0xfff1e0,1.7),c=k.shadow.camera;k.position.set(-3.5,11,8.5);k.target.position.set(0,0,1.3);k.castShadow=true;c.left=-11.5;c.right=11.5;c.top=9.5;c.bottom=-9.5;c.near=1;c.far=28;k.shadow.bias=-.0005;k.shadow.normalBias=.03;k.shadow.radius=5;k.shadow.autoUpdate=false;
 const f=new THREE.DirectionalLight(0xbcd0ff,.5);f.position.set(7,6,-12);f.target.position.set(0,0,1);const h=new THREE.HemisphereLight(0xaab4c8,0x2c2620,.22);for(const l of[k,f,h]){l.layers.enable(HG_CA);g.add(l);if(l.target)g.add(l.target)}
 HG.marca=hgMarca();g.add(HG.marca);CATS.forEach((C,i)=>{const e=document.createElement('span');e.className='glab';e.textContent=C.sh;$('#garage').appendChild(e);HG.lab[i]={e}});hgCal()}
function hgCal(){const k=HG.key;if(!k)return;const n=S.set.q<2?2048:1024;if(k.shadow.mapSize.x!==n){k.shadow.mapSize.set(n,n);if(k.shadow.map){k.shadow.map.dispose();k.shadow.map=null}}hgEspejo();HG.capas=1;HG.som=true}
// el celu puede soltar la placa de video con el juego en segundo plano: el reflejo del hangar y el espejo del piso se rehacen
function hgVuelve(){if(HG.nave)hgEnv();if(HG.mi){HG.mi.rt.dispose();HG.mi=null;hgEspejo()}}
function hgPrende(){if(!HG.sh||HG.nave)return;HG.nave=hgNave();HG.g.add(HG.nave);hgEnv();HG.som=true}
// en cada cuadro, después del menú: el garaje usa su propia nave, sus reflejos y su niebla en lugar del estudio
function hgSync(){if(!HG.on)return;const s=STU.sc,n=!!HG.nave;STU.grp.visible=!n;HG.g.visible=true;HG.key.visible=n;for(const o of HG.g.children)if(o.isLight)o.visible=n;if(n){s.environment=HG.env.texture;s.fog=HG.fog;s.background=HG.bg;STU.exp=HG.exp}}

/* ---- los autos ---- */
const hgPaintKey=()=>S.color+'/'+S.det+'/'+((PILD||S.pilot).num||17);
// ubica un auto con el centro de su caja en P y rumbo h
function hgPut(g,c,x0,z0,h,k){const ch=Math.cos(h),sh=Math.sin(h),x=x0-(c.x*ch+c.z*sh),z=z0-(-c.x*sh+c.z*ch);if(k){k.x=x;k.z=z;k.h=h;k.vy=0}g.position.set(x,0,z);g.rotation.y=h}
const hgPiloto=(m,v)=>{m.hd.visible=v;if(m.pil)m.pil.P.visible=v;if(m.drv)m.drv.P.visible=v;if(m.drvM)m.drvM.forEach(o=>o.visible=v);if(m.arms)m.arms.forEach(a=>{a.u.visible=a.f.visible=a.h.visible=v})};
// une las piezas de un estacionado que comparten material (no se mueven entre sí): de 14 dibujos por auto a 7
function hgUne(m){const g=m.g,by=new Map(),L=[];g.updateMatrixWorld(true);const I=new THREE.Matrix4().copy(g.matrixWorld).invert(),X=new THREE.Matrix4(),N=new THREE.Matrix3();
 g.traverse(o=>{if(!o.isMesh)return;for(let a=o;a&&a!==g;a=a.parent)if(!a.visible)return;L.push(o)});for(const o of L){if(o.isSkinnedMesh||o.isInstancedMesh||Array.isArray(o.material)||o.name==='foot'||o.userData.blob)continue;(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(o)}
 m.une=[];for(const[mt,q]of by){if(q.length<2)continue;const at={};let nv=0,ni=0;for(const o of q){const a=o.geometry.attributes;nv+=a.position.count;ni+=o.geometry.index?o.geometry.index.count:a.position.count;for(const k in a)at[k]=a[k].itemSize}
  const G=new THREE.BufferGeometry(),A={};for(const k in at)A[k]=k==='normal'?new Int8Array(nv*4):k==='color'?new Uint8Array(nv*4):new Float32Array(nv*at[k]);const ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v0=0,i0=0;
  for(const o of q){const a=o.geometry.attributes,n=a.position.count;X.multiplyMatrices(I,o.matrixWorld);N.getNormalMatrix(X);
   for(const k in at){const s=at[k],z=k==='normal'||k==='color'?4:s,D=A[k],b=a[k];if(!b){if(k==='color')D.fill(255,v0*4,(v0+n)*4);continue}const e=b.normalized?1/(b.array instanceof Int8Array?127:b.array instanceof Uint8Array?255:b.array instanceof Int16Array?32767:65535):1,st=b.isInterleavedBufferAttribute;
    for(let i=0;i<n;i++){const w=(v0+i)*z;if(k==='position'){_gV.set(b.getX(i)*e,b.getY(i)*e,b.getZ(i)*e).applyMatrix4(X);D[w]=_gV.x;D[w+1]=_gV.y;D[w+2]=_gV.z}
     else if(k==='normal'){_gV.set(b.getX(i)*e,b.getY(i)*e,b.getZ(i)*e).applyMatrix3(N).normalize();D[w]=_gV.x*127;D[w+1]=_gV.y*127;D[w+2]=_gV.z*127}
     else for(let c=0;c<s;c++){const y=(st?b.data.array[i*b.data.stride+b.offset+c]:b.array[i*s+c])*e;D[w+c]=k==='color'?Math.round(Math.min(1,y)*255):y}if(k==='color'&&s<4)D[w+3]=255}}
   const ge=o.geometry.index,fl=X.determinant()<0;if(ge)for(let i=0;i<ge.count;i++)ix[i0+i]=v0+ge.array[i];else for(let i=0;i<n;i++)ix[i0+i]=v0+i;const ct=ge?ge.count:n;if(fl)for(let i=0;i<ct;i+=3){const t=ix[i0+i];ix[i0+i]=ix[i0+i+1];ix[i0+i+1]=t}v0+=n;i0+=ct}
  for(const k in at)G.setAttribute(k,new THREE.BufferAttribute(A[k],k==='normal'||k==='color'?4:at[k],k==='normal'||k==='color'));G.setIndex(new THREE.BufferAttribute(ix,1));
  const o=new THREE.Mesh(G,mt);o.name=q[0].name;o.castShadow=q.some(x=>x.castShadow);o.receiveShadow=q[0].receiveShadow;o.renderOrder=q[0].renderOrder;for(const x of q)x.visible=false;g.add(o);m.une.push(o)}}
function hgQuita(m){HG.g.remove(m.g);for(const o of m.une||[])o.geometry.dispose();disposeVehicle(m)}
function hgPark(ci){const id=CATS[ci].id;if(glbWait(id)){loadGLB(id).then(()=>{if(HG.on&&!HG.pk[ci]&&!HG.rq.includes(ci))HG.rq.push(ci)});return}
 const old=HG.pk[ci],pl=PILD||S.pilot,m=makeVehicle(ci,PAINT[S.color][0],DETC[S.det][0],String(pl.num||17),7+S.color*8+S.det,true,pl);smbPone(m);hgPiloto(m,false);if(old)hgQuita(old);
 const B=hgBox(m.g,true);m.c=B.getCenter(new THREE.Vector3());m.d=B.getSize(new THREE.Vector3());try{hgUne(m)}catch(e){if(window.errNote)errNote(e,'hangar')}
 hgPut(m.g,m.c,HG_S[ci][0],HG_S[ci][1],HG_S[ci][2]);HG.g.add(m.g);HG.pk[ci]=m;HG.capas=1;HG.som=true}
// qué se ve en cada capa: la copia del auto detallado queda solo para el reflejo; en Media el espejo no dibuja autos
function hgCapas(){HG.capas=0;const mi=S.set.q<2;HG.pk.forEach((m,c)=>{if(!m)return;m.g.traverse(o=>{if(!o.isMesh)return;const pie=o.name==='foot'||o.userData.blob||o.material.transparent;o.layers.set(0);if(c===HG.full)o.layers.disable(0);if(mi&&!pie)o.layers.enable(HG_CA)})});HG.som=true}
// el detallado reemplaza a la copia cuando la cámara ya está quieta frente al auto
function hgDetalle(){const c=HG.foc;if(player.ci!==c){preview(c,trk.ti);HG.pl=null}HG.full=c;HG.capas=1}

/* ---- entradas ---- */
function hgEvents(){if(HG.ev)return;HG.ev=true;const el=$('#garage');let p0=null;
 el.addEventListener('pointerdown',e=>{if(state!=='garage'||!HG.on||e.target.closest('button,header,.gmej'))return;p0={x:e.clientX,y:e.clientY,id:e.pointerId}});
 const up=e=>{if(!p0||e.pointerId!==p0.id)return;const mv=Math.hypot(e.clientX-p0.x,e.clientY-p0.y);p0=null;
  if(e.type==='pointerup'&&mv<14&&!gStory()){const q=lpt(e),c=hgHit(q.x,q.y);if(c>=0&&(HG.ov||c!==HG.foc)){HG.blk=performance.now()+450;hgVa(c)}}};
 el.addEventListener('click',e=>{if(performance.now()<HG.blk){e.stopPropagation();e.preventDefault()}},true);
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
// las ocho puntas de la caja del auto c en el mundo
function hgPunta(c,i,o){const m=HG.pk[c],D=m?m.d:hgCaja(c),s=HG_S[c],h=s[2]+(c===HG.foc?HG.yaw:0),a=(i&1?.5:-.5)*D.x,b=(i&4?.5:-.5)*D.z;return o.set(s[0]+a*Math.cos(h)+b*Math.sin(h),i&2?D.y:0,s[1]-a*Math.sin(h)+b*Math.cos(h))}
const hgCaja=c=>{const k=CATS[c].type==='kart';return{x:k?1.19:1.9,y:k?.6:1.09,z:k?1.87:CATS[c].car.L}};
// rectángulo que ocupa un auto en la pantalla
function hgRect(c){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<8;i++){hgPunta(c,i,_gV).project(cam);if(_gV.z>1)return null;const x=(_gV.x+1)/2*vpW,y=(1-_gV.y)/2*vpH;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return{x0,y0,x1,y1}}
// qué auto quedó bajo el dedo
function hgHit(px,py){cam.updateMatrixWorld();let best=-1,bd=1e9;for(let c=0;c<CATS.length;c++){const r=hgRect(c),pad=12;if(!r||px<r.x0-pad||px>r.x1+pad||py<r.y0-pad*2||py>r.y1+pad)continue;const d=Math.hypot(px-(r.x0+r.x1)/2,py-(r.y0+r.y1)/2)/Math.max(40,r.x1-r.x0);if(d<bd){bd=d;best=c}}return best}
function hgEnter(sel){if(!STU.sc)stuBuild();hgArma();hgEvents();hgPrende();hgTrae();HG.on=true;HG.ov=sel<0;HG.foc=player.ci;HG.pl=null;HG.full=-1;HG.capas=1;HG.yaw=0;HG.t=0;HG.quieto=0;HG.gapT=0;hgCal();
 // los ocho se arman con la pantalla todavía en negro; si el celu tarda más de un segundo, los que falten entran de a uno
 const t0=performance.now();hgCola();while(HG.rq.length&&performance.now()-t0<1100)hgPark(HG.rq.shift());hgMode();
 // la cámara entra desde la puerta
 hgMeta(HG.s,true);HG.s.p.set(HG.s.p.x*.4,HG.s.p.y+.9,Math.min(19.5,HG.s.p.z+3));if(sel>=0){HG.s.p.set(0,3.6,15.4);HG.s.t.set(0,1.35,0);HG.s.f=hgFovG();HG.s.x=HG.s.y=0}HG.vp.set(0,0,0);HG.vt.set(0,0,0);HG.tr=null;hgViaja(sel>=0?1.15:1.0,0)}
function hgExit(){HG.on=false;HG.tr=null;if(HG.g)HG.g.visible=false;STU.grp.visible=true;STU.sc.environment=STU.env.texture;STU.sc.fog=STU.fog;STU.sc.background=STU.bg;STU.exp=STU.exp0;cam.up.set(0,1,0);viewOff=viewOffT=viewOffY=viewOffYT=0;
 const k=player;if(k&&k._home){k.x=k._home.x;k.z=k._home.z;k.h=k._home.h;k.vf=0;k.steer=0;k._home=null}if(k&&k._sp){k._sp=0;k.m.g.visible=true;hgPiloto(k.m,true)}$('#garage').classList.remove('hov','solo')}
function hgMode(){$('#garage').classList.toggle('hov',HG.ov);HG.gapT=0;if(HG.ov){gOvUI();gHints()}else gTira()}
const hgPista=()=>isTouch?L({es:'Tocá un auto para verlo de cerca',en:'Tap a car for a closer look',pt:'Toque em um carro para vê-lo de perto',it:'Tocca una macchina per vederla da vicino',fr:'Touche une voiture pour la voir de près',de:'Tippe auf ein Auto, um es aus der Nähe zu sehen'}):L({es:'Hacé clic en un auto o recorrelos con las flechas',en:'Click a car or browse them with the arrow keys',pt:'Clique em um carro ou percorra-os com as setas',it:'Clicca su una macchina o scorrile con le frecce',fr:'Clique sur une voiture ou parcours-les avec les flèches',de:'Klick auf ein Auto oder geh sie mit den Pfeiltasten durch'});
// viajar hasta un auto: se lo mira de cerca con sus mejoras. No lo elige para correr: eso es el botón
function hgVa(c){if(!HG.ov&&c===HG.foc)return;const d=hgLejos(c);HG.foc=c;HG.ov=false;HG.yaw=0;HG.t=0;HG.quieto=0;ORB.v=0;ORB.id=null;snd('move');hgZum();hgMode();hgViaja(clamp(.66+d*.028,.72,1.1),clamp(.2+d*.085,.4,1.2))}
const hgLejos=c=>Math.hypot(HG_S[c][0]-HG.s.p.x,HG_S[c][1]+4-HG.s.p.z);
// el siguiente o el anterior: en la vista general mueve la marca; de cerca, viaja
function hgFocus(d){if(gStory())return;const n=CATS.length,c=(HG.foc+d+n)%n;if(HG.ov){HG.foc=c;snd('move');gOvUI()}else hgVa(c)}
// de vuelta a la vista general: el auto termina de girar a su lugar mientras la cámara se aleja
function hgBack(){let y=HG.yaw%(2*Math.PI);if(y>Math.PI)y-=2*Math.PI;else if(y<-Math.PI)y+=2*Math.PI;HG.yaw=y;ORB.v=0;ORB.id=null;gk=null;HG.ov=true;HG.t=0;HG.quieto=0;hgMode();hgViaja(.95,0)}
// silbido corto del viaje: ruido filtrado que sube y baja
function hgZum(){if(!AU.ac||typeof auSuena!=='function'||!auSuena())return;const ac=AU.ac,t=ac.currentTime,s=noiseSrc(),f=filt('bandpass',500,.8),g=ac.createGain();f.frequency.setValueAtTime(380,t);f.frequency.exponentialRampToValueAtTime(1500,t+.28);f.frequency.exponentialRampToValueAtTime(300,t+.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.22);g.gain.exponentialRampToValueAtTime(.0004,t+.85);chain(s,f,g,AU.ui);s.stop(t+.9)}

/* ---- cámara ---- */
// avance del viaje: arranca enseguida y frena largo (velocidad u·(1−u)^2,1)
const HG_E=(()=>{const n=80,e=new Float32Array(n+1);let a=0;for(let i=1;i<=n;i++){const u=(i-.5)/n;a+=u*(1-u)**2.1;e[i]=a}for(let i=0;i<=n;i++)e[i]/=a;return u=>{const x=clamp(u,0,1)*n,i=Math.min(n-1,x|0);return e[i]+(e[i+1]-e[i])*(x-i)}})();
function hgViaja(d,arc){const s=HG.s;if(sinMov.matches)d=.01;HG.tr={u:0,w:0,d,arc,p:s.p.clone(),t:s.t.clone(),f:s.f,x:s.x,y:s.y,vp:HG.vp.clone().clampLength(0,14),vt:HG.vt.clone().clampLength(0,14),l:0}}
// lente de la vista general: en pantallas menos apaisadas se abre para que entren los mismos autos de lado a lado, y sobra techo
const hgFovG=()=>clamp(2*Math.atan(.80/(vpW/vpH))*180/Math.PI,40,64);
// la distancia más corta a la que el auto c entra entero en el rectángulo G de la pantalla, mirado desde el rumbo az y la altura el
const _hE=[0,0,0,0];
function hgEntra(o,c,az,el,fv,G){const tf=Math.tan(fv*Math.PI/360),gw=G.r-G.l,gh=G.b-G.t,sa=Math.sin(az),ca=Math.cos(az),se=Math.sin(el),ce=Math.cos(el),s=HG_S[c],D=HG.pk[c]?HG.pk[c].d:hgCaja(c),cy=D.y*.5,P=[];
 for(let i=0;i<8;i++){hgPunta(c,i,_gV);const x=_gV.x-s[0],y=_gV.y-cy,z=_gV.z-s[1];P.push(x*ca-z*sa,-x*sa*se+y*ce-z*ca*se,x*sa*ce+y*se+z*ca*ce)}
 const mide=d=>{let a=1e9,b=-1e9,e=1e9,f=-1e9;for(let i=0;i<24;i+=3){const w=(d-P[i+2])*tf/(vpH/2),x=P[i]/w,y=P[i+1]/w;a=Math.min(a,x);b=Math.max(b,x);e=Math.min(e,y);f=Math.max(f,y)}_hE[0]=a;_hE[1]=b;_hE[2]=e;_hE[3]=f;return b-a<=gw&&f-e<=gh};
 let lo=Math.max(1.2,D.z*.55),hi=30;for(let i=0;i<18;i++){const m=(lo+hi)/2;mide(m)?hi=m:lo=m}mide(hi);
 o.p.set(s[0]+sa*ce*hi,cy+se*hi,s[1]+ca*ce*hi);o.t.set(s[0],cy,s[1]);o.f=fv;o.x=((G.l+G.r)/2-(_hE[0]+_hE[1])/2)/vpW-.5;o.y=((G.t+G.b)/2+(_hE[2]+_hE[3])/2)/vpH-.5}
// hueco para el auto, en píxeles de la pantalla apaisada (lrect: también con la interfaz girada): entre la barra de arriba y la tira de mejoras
function hgMeasure(){const el=$('#garage'),a=lrect(el.querySelector('.top')),b=lrect(el.querySelector('.gov'));const k=vpW<=760?.06:0;/* en pantallas chicas, corrido a la derecha para que no quede sobre el nombre */return b.width?{l:vpW*(.2+k),r:vpW*(.8+k),t:a.bottom+4,b:b.bottom+4}:null}
// ¿el auto i asoma por encima de la tira? Los que quedaron enteros debajo (entre la cámara y el auto elegido) no se dibujan
function hgAsoma(i){if(!HG.gap)return true;for(let j=0;j<8;j++){hgPunta(i,j,_gV).project(cam);if(_gV.z<1&&(1-_gV.y)/2*vpH<HG.gap.b-14)return true}return false}
// adónde tiene que estar la cámara ahora, según la vista
function hgMeta(o,ya){if(HG.ov){const s=Math.sin(HG.t*.17);o.p.set(s*.45,3.6,15.4);o.t.set(s*.12,1.35,0);o.f=hgFovG();o.x=o.y=0;return}
 if((HG.gapT-=ya?9:.016)<=0){HG.gap=hgMeasure()||HG.gap;HG.gapT=.3;HG.tap=null}const c=HG.foc,s=HG_S[c],k=CATS[c].type==='kart',G=HG.gap||{l:vpW*.2,r:vpW*.8,t:64,b:vpH*.77};
 const va=(1-Math.exp(-HG.t*.5))*Math.sin(HG.t*.32);/* el encuadre se calcula con el auto de frente y queda fijo: al girarlo no se acerca ni se corre, da la vuelta sobre su eje */
 const gi=HG.yaw,a0=s[2]+s[3],e0=k?.27:.2;HG.yaw=0;hgEntra(o,c,a0,e0,k?30:32,G);HG.yaw=gi;const d=o.p.distanceTo(o.t),az=a0+va*.07,el=e0+va*.01;o.p.set(o.t.x+Math.sin(az)*Math.cos(el)*d,o.t.y+Math.sin(el)*d,o.t.z+Math.cos(az)*Math.cos(el)*d)}
const _hR=V();
function hgCam(dt0){hgTick(dt0);const dt=Math.min(.05,dt0),M=HG.m,s=HG.s,T=HG.tr;if(ORB.id===null&&!ORB.v&&ORB.idle>1.2)HG.t+=dt;hgMeta(M);
 _gW.copy(s.p);_gV.copy(s.t);let rl=0;
 if(T){T.w+=dt;T.u=Math.min(1,T.w/T.d);const e=HG_E(T.u),et=HG_E(Math.min(1,T.u*1.28)),q=.16*(1-Math.exp(-T.w/.16)),b=4*e*(1-e);
  s.p.copy(T.p).addScaledVector(T.vp,q).lerp(M.p,e);s.p.y+=T.arc*b;s.t.copy(T.t).addScaledVector(T.vt,q).lerp(M.t,et);const L0=T.p.distanceTo(M.p),so=Math.sin(Math.PI*e);
  s.f=T.f+(M.f-T.f)*e+Math.min(8,L0*.6)*so*so;s.x=T.x+(M.x-T.x)*e;s.y=T.y+(M.y-T.y)*e;
  // se inclina apenas hacia el lado al que va
  _hR.copy(s.t).sub(s.p).normalize().cross(UP).normalize();rl=clamp((M.p.x-T.p.x)*_hR.x+(M.p.z-T.p.z)*_hR.z,-9,9)*.0065*so;if(T.u>=1)HG.tr=null}
 else{s.p.copy(M.p);s.t.copy(M.t);s.f=M.f;s.x=M.x;s.y=M.y}
 if(dt>1e-4){HG.vp.copy(s.p).sub(_gW).divideScalar(dt);HG.vt.copy(s.t).sub(_gV).divideScalar(dt)}
 {const c=HG_S[HG.foc],d=!HG.ov?Math.hypot(s.p.x-c[0],s.p.y,s.p.z-c[1]):0,F=HG.fog,k=Math.min(1,dt*4.5);F.near+=((!HG.ov?d+.6:16)-F.near)*k;F.far+=((!HG.ov?d+17:64)-F.far)*k}
 tPos.copy(s.p);tLook.copy(s.t);fovT=s.f;viewOff=viewOffT=s.x;viewOffY=viewOffYT=s.y;camCut=true;_hR.copy(s.t).sub(s.p).normalize().cross(UP).normalize();cam.up.set(0,1,0).addScaledVector(_hR,Math.tan(rl)).normalize()}
function hgCola(){const pk=hgPaintKey();if(pk!==HG.pkey){HG.pkey=pk;HG.rq=CATS.map((_,i)=>i);/* primero el que se está mirando */HG.rq.sort((a,b)=>(b===HG.foc)-(a===HG.foc))}else CATS.forEach((_,i)=>{if(!HG.pk[i]&&!HG.rq.includes(i)&&!glbWait(CATS[i].id))HG.rq.push(i)})}
function hgTick(dt){const k=player;if(!k||!HG.on)return;const m=k.m,c=HG.foc,s=HG_S[c];if(!HG.nave&&HG.sh)hgPrende();
 if(HG.pl!==k){HG.pl=k;if(!k._home)k._home={x:k.x,z:k.z,h:k.h};k._sp=1;hgPiloto(m,false);const p=HG.pk[k.ci],B=p?null:hgBox(m.g,true);k._hgc=p?p.c:B.getCenter(V());HG.som=true}
 // el auto propio espera en su lugar; solo se ve cuando la cámara está con él
 const S1=HG_S[k.ci];if(!HG.ov){if(!HG.tr)HG.yaw+=orbStep(dt,0)}else if(HG.yaw)HG.yaw*=Math.abs(HG.yaw)<.002?0:Math.exp(-dt*6);
 m.hd.visible=false;/* updCam lo muestra en cada cuadro */const yk=k.ci===c?HG.yaw:0;hgPut(m.g,k._hgc,S1[0],S1[1],S1[2]+yk,k);k.vf=0;k.steer=0;const p=HG.pk[c];if(p)hgPut(p.g,p.c,s[0],s[1],s[2]+HG.yaw);if(Math.abs(HG.yaw-(HG.y0||0))>.0015){HG.y0=HG.yaw;HG.som=true}
 // la copia vuelve cuando la cámara ya se fue; el detallado entra cuando la cámara llega y se queda
 if(HG.full>=0&&(HG.full!==c||HG.ov)&&(!HG.tr||HG.tr.u>.5)){HG.full=-1;HG.capas=1}
 HG.quieto=!HG.ov&&(!HG.tr||HG.tr.u>.93)?HG.quieto+dt:0;if(!HG.ov&&HG.full!==c&&(k.ci===c?HG.quieto>0:HG.quieto>.12)&&HG.pk[c])hgDetalle();
 player.m.g.visible=HG.full===player.ci||!HG.pk[player.ci]&&player.ci===c;
 hgCola();if(HG.rq.length&&!HG.tr)hgPark(HG.rq.shift());if(HG.capas)hgCapas();
 {const t=!HG.ov&&!HG.tr?c:-1;if(t!==HG.tap){HG.tap=t;cam.updateMatrixWorld();HG.pk.forEach((m,i)=>{if(m)m.g.visible=t<0||i===t||hgAsoma(i)})}}
 // la sombra de los autos se vuelve a calcular solo si algo se movió o cambió
 if(HG.som){HG.som=false;HG.key.shadow.needsUpdate=true;R.shadowMap.needsUpdate=true}
 const M=HG.marca,on=HG.ov?.95:HG.tr&&HG.tr.u<.4?0:.42,D=HG.pk[c]?HG.pk[c].d:hgCaja(c),rad=Math.hypot(D.x,D.z)/2+.13;if(HG.mc!==c){if(HGM.uA.value<.03||HG.ov){HG.mc=c;M.position.x=s[0];M.position.z=s[1];M.scale.set(rad*2.2,rad*2.2,1);HGM.uRad.value=rad}}
 HGM.uA.value+=((HG.mc===c?on:0)-HGM.uA.value)*Math.min(1,dt*9);const fo=!HG.ov?1:0;HGM.uC.value.setRGB(1,.05+fo*.85,.02+fo*.86);HGM.uG.value=-(s[2]+HG.yaw);
 if(HG.ov){cam.updateMatrixWorld();HG.lab.forEach((o,i)=>{const r=!HG.ov?null:hgRect(i);o.e.style.visibility=r?'visible':'hidden';if(!r)return;o.e.style.transform=`translate(${((r.x0+r.x1)/2/UIZ).toFixed(1)}px,${((r.y1+3)/UIZ).toFixed(1)}px) translateX(-50%)`;o.e.classList.toggle('on',i===c)})}}
addEventListener('load',()=>setTimeout(hgTrae,2600));
