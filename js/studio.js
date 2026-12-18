'use strict';
/* ---------- estudio para menú, garage y piloto ----------
   La misma puesta de luces que los renders de Blender (render.py): un softbox grande adelante a la izquierda, uno cenital,
   relleno a la derecha y dos recortes atrás (cálido y frío). El entorno de reflejos tiene paneles en esas mismas posiciones,
   así los brillos de la pintura caen donde están las luces. Piso negro brillante con reflejo real (en calidad Ultra y Alta). */
const STU={sc:null,on:false,car:null,grp:null,env:null,refl:null,ov:null,rs:'off',exp:1.12,exp0:1.12,fog:null,bg:null};
const STU_ST=['menu','qmode','garage','pilot','load'];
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
function stuBuild(){const s=new THREE.Scene();s.background=STU.bg=stuGrad();s.fog=STU.fog=new THREE.Fog(0x0b0c0e,12,30);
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
 else if(STU.on){STU.on=false;if(STU.car&&STU.car.parent===STU.sc){STU.sc.remove(STU.car);if(player&&STU.car===player.m.g)scene.add(STU.car)}STU.car=null}
 msSync()}
function stuScene(){return STU.on?STU.sc:scene}
function stuResize(){if(STU.refl){stuReflOff();stuRefl()}if(MS.rf){msReflOff();msRefl()}}

/* ---------- escenario del menú: recta principal al caer el sol ----------
   En el menú, la carga y los ajustes el auto no está en el estudio gris: está parado en la grilla de una recta principal al
   atardecer, con la tribuna techada a la derecha, los boxes a la izquierda, torres de luz encendidas, el pórtico de largada
   adelante y el sol bajo al fondo de la recta. Todo es geometría simple y texturas dibujadas en canvas (lo único que se baja
   es el logo de img/). El cielo es la foto de la tarde teñida en el shader: la foto pone las nubes y el shader los colores.
   El asfalto está mojado: en Ultra y Alta refleja la escena con un espejo (el mismo módulo del estudio) que el material del
   piso mezcla según lo mojado y el ángulo; en Media y Baja refleja solo el cielo del mapa de entorno.
   Coordenadas locales: el auto en el origen mirando a +z y el sol hacia -z; el grupo copia la posición y el rumbo del auto.
   La pista va de x=-4,8 a x=9,6 (el auto larga del lado izquierdo de la grilla); la largada está en z=24. */
const MS={g:null,on:false,env:null,envH:null,rf:null,sky:null,gnd:null,sun:null,fog:null,exp:1.04,logo:null,cv:[],q:-1,a0:.42,snap:0,pl:null};
const MS_ST=['menu','qmode','load','settings'];
const MS_SUN=new THREE.Vector3(-.12,0,-1).normalize();
const MSU={uSunL:{value:new THREE.Vector3(0,.16,-1)},uPh:{value:0},uZen:{value:C(0x0b1024)},uHigh:{value:C(0x2a2346)},uHorA:{value:C(0x5a3a46)},
 uHorS:{value:C(0xff8838)},uClD:{value:C(0x2a2230)},uClL:{value:C(0xffa45c)},uSunC:{value:C(0xfff2d0)},uFogS:{value:new THREE.Color(0x7a4229)},
 uFogD:{value:new THREE.Vector3(0,0,-1)},tRfl:{value:null},uTM:{value:new THREE.Matrix4()},uSlot:{value:3}};
const msWanted=()=>STU.on&&MS_ST.includes(state);
// niebla que toma el color del cielo de cada lado: anaranjada hacia el sol, morada del otro (va después de la curva de tono, en sRGB)
function msFog(m,key,extra){m.onBeforeCompile=sh=>{if(extra)extra(sh);sh.uniforms.uFogS=MSU.uFogS;sh.uniforms.uFogD=MSU.uFogD;
  sh.vertexShader=sh.vertexShader.replace('void main() {','#ifdef USE_FOG\nvarying vec3 vFW;\n#endif\nvoid main() {').replace('#include <fog_vertex>',
   '#include <fog_vertex>\n#ifdef USE_FOG\n{vec4 fp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfp=instanceMatrix*fp;\n#endif\nvFW=(modelMatrix*fp).xyz;}\n#endif');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','#ifdef USE_FOG\nvarying vec3 vFW;uniform vec3 uFogS,uFogD;\n#endif\nvoid main() {').replace('#include <fog_fragment>',
   '#ifdef USE_FOG\n{float ff=smoothstep(fogNear,fogFar,fogDepth),fs=pow(max(dot(normalize(vFW-cameraPosition),uFogD),0.),3.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uFogS,fs),ff);}\n#endif')};
 m.customProgramCacheKey=()=>'msf'+(key||'');return m}
// cielo: degradé de atardecer (cenit azul noche, horizonte anaranjado hacia el sol y morado del otro lado); de la foto se toman
// solo las nubes (lo blanco), que quedan encendidas cerca del sol y oscuras lejos de él
const MS_SKYF=`{vec3 d=normalize(vSD);float el=d.y,e=max(el,0.),cs=dot(d,uSunL),sf=pow(max(cs,0.),2.5);
 vec3 g=mix(uZen,uHigh,exp(-e*2.6));g=mix(g,mix(uHorA,uHorS,sf),exp(-e*6.5));g+=uHorS*.32*pow(max(cs,0.),10.)*exp(-e*3.5);
 vec3 p=diffuseColor.rgb;float mx=max(p.r,max(p.g,p.b)),mn=min(p.r,min(p.g,p.b));
 float wh=uPh*smoothstep(.5,.86,mn/max(mx,1e-4))*smoothstep(.03,.2,mx)*smoothstep(-.03,.04,el);
 g=mix(g,mix(uClD,uClL,pow(cs*.5+.5,6.))*(.42+mx*.75),wh*.85);
 g+=uSunC*(smoothstep(.99988,.99993,cs)*6.+pow(max(cs,0.),2500.)*1.1)+uHorS*pow(max(cs,0.),260.)*.35;g=mix(g,uHorA*.5,smoothstep(0.,-.07,el));diffuseColor.rgb=g;}`;
function msSkyMat(){const m=new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false});
 m.onBeforeCompile=sh=>{for(const k of['uSunL','uPh','uZen','uHigh','uHorA','uHorS','uClD','uClL','uSunC'])sh.uniforms[k]=MSU[k];
  sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec3 vSD;\nvoid main() {\nvSD=position;');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform vec3 uSunL,uZen,uHigh,uHorA,uHorS,uClD,uClL,uSunC;uniform float uPh;varying vec3 vSD;\nvoid main() {')
   .replace('#include <map_fragment>','#include <map_fragment>\n'+MS_SKYF)};return m}
// piso: asfalto con charcos (mancha de ruido), pintura de bordes, calle de boxes, largada a cuadros y la grilla (la línea del
// auto queda justo delante de su trompa: uSlot); con espejo, el reflejo se toma con el desvío del relieve y un desenfoque de 4 muestras
const MS_GDECL=`uniform sampler2D uMac;uniform float uSlot;varying vec2 vTL;float mW,mPt;
#ifdef USE_RFL
uniform sampler2D tRfl;varying vec4 vRf;
#endif
float msL(float d,float w,float f){return 1.-smoothstep(w-f,w+f,d);}
`;
const MS_GMAP=`{vec2 p=vTL,f=fwidth(p)*.8+.003;
 float mv=texture2D(uMac,p*.013).r*.6+texture2D(uMac,p*.0037+.31).r*.4;diffuseColor.rgb*=clamp(1.+(mv-.5)*1.3,.68,1.3);
 mW=smoothstep(.34,.6,texture2D(uMac,p*.021+.17).r*.6+texture2D(uMac,p*.067+.63).r*.4);
 float pt=max(max(msL(abs(p.x+4.8),.15,f.x),msL(abs(p.x-9.6),.15,f.x)),msL(abs(p.x+9.7),.1,f.x));
 float gz=p.y-uSlot,gl=gz-16.*floor(gz/16.+.5),gr=gz-8.-16.*floor((gz-8.)/16.+.5),q=p.x-4.8;
 float gb=max(msL(abs(gl),.07,f.y)*step(abs(p.x),1.3)+msL(abs(abs(p.x)-1.3),.07,f.x)*step(-1.5,gl)*step(gl,0.),
  msL(abs(gr),.07,f.y)*step(abs(q),1.3)+msL(abs(abs(q)-1.3),.07,f.x)*step(-1.5,gr)*step(gr,0.));
 mPt=clamp(max(pt,gb*step(p.y,22.)*step(-140.,p.y)),0.,1.)*(.55+.45*smoothstep(.22,.5,mv));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4),mPt);
 float sl=msL(abs(p.y-24.),.6,f.y)*step(-4.8,p.x)*step(p.x,9.6),ck=mod(floor((p.x+4.8)/.6)+floor((p.y-23.4)/.6),2.);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.42),vec3(.025),ck),sl);mPt=max(mPt,sl);diffuseColor.rgb*=mix(1.,.42,mW*(1.-.5*mPt));}`;
const MS_GRFL=`reflectedLight.indirectSpecular*=mix(.3,.8,mW)*(1.-.4*mPt);reflectedLight.directSpecular*=mix(.12,.6,mW);
#ifdef USE_RFL
{vec2 ru=vRf.xy/vRf.w+(normal-normalize(vNormal)).xy*.05;float o=.0026+.006*(1.-mW);
 vec3 rc=sRGBToLinear(texture2D(tRfl,ru+vec2(o,0.))).rgb+sRGBToLinear(texture2D(tRfl,ru-vec2(o,0.))).rgb+sRGBToLinear(texture2D(tRfl,ru+vec2(0.,o*1.7))).rgb+sRGBToLinear(texture2D(tRfl,ru-vec2(0.,o*1.7))).rgb;
 float fr=.04+.96*pow(1.-saturate(dot(normalize(vViewPosition),normal)),5.);
 reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,rc*.3*fr,mix(.2,.92,mW)*(1.-.6*mPt));}
#endif`;
function msGroundMat(){const m=msFog(new THREE.MeshStandardMaterial({color:C(0x77797d),roughness:.9,metalness:0}),'gnd',sh=>{
  sh.uniforms.uMac={value:texMacro};sh.uniforms.uSlot=MSU.uSlot;sh.uniforms.tRfl=MSU.tRfl;sh.uniforms.uTM=MSU.uTM;
  sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec2 vTL;\n#ifdef USE_RFL\nuniform mat4 uTM;varying vec4 vRf;\n#endif\nvoid main() {')
   .replace('#include <uv_vertex>','#include <uv_vertex>\nvTL=vec2(position.x,-position.y);\n#ifdef USE_UV\nvUv=vTL/3.4;\n#endif\n#ifdef USE_RFL\nvRf=uTM*vec4(position,1.);\n#endif');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',MS_GDECL+'void main() {').replace('#include <map_fragment>','#include <map_fragment>\n'+MS_GMAP)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.08,mW),.42-.24*mW,mPt);')
   .replace('mapN.xy *= normalScale;','mapN.xy *= normalScale*(1.-.85*mW)*(1.-.7*mPt);').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+MS_GRFL)});
 m.extensions={derivatives:true};return m}
// logo (img/logo_h.svg, 1613×208): se pasa por un blob con tamaño explícito para que todos los navegadores lo dibujen en canvas
function msLogo(){if(MS.logo!==null)return;MS.logo=false;fetch('img/logo_h.svg').then(r=>r.text()).then(t=>{const im=new Image(),u=URL.createObjectURL(new Blob([t.replace('<svg ','<svg width="1613" height="208" ')],{type:'image/svg+xml'}));
 im.onload=()=>{URL.revokeObjectURL(u);MS.logo=im;for(const c of MS.cv){const cv=c.t.image;c.draw(cv.getContext('2d'),cv.width,cv.height);c.t.needsUpdate=true}};im.src=u}).catch(()=>{})}
function msLg(x,cx,cy,h,col){const L=MS.logo;if(!L)return;const w=h*1613/208;if(!col){x.drawImage(L,cx-w/2,cy-h/2,w,h);return}
 const c=msLg.c||(msLg.c=document.createElement('canvas'));c.width=Math.ceil(w);c.height=Math.ceil(h);const y=c.getContext('2d');y.drawImage(L,0,0,w,h);
 y.globalCompositeOperation='source-in';y.fillStyle=col;y.fillRect(0,0,c.width,c.height);x.drawImage(c,cx-w/2,cy-h/2)}
function msTex(w,h,draw,rep){const t=ctex(w,h,draw,rep);MS.cv.push({t,draw});return t}
// plano con UV en baldosas de tu×tv metros, y prisma extruido en z (tribuna) con un grupo de material por lado más las tapas
const msPl=(w,h,tu,tv)=>{const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/tu,uv.getY(i)*h/tv);return g};
function msPrism(P,z0,z1,T){const pos=[],nor=[],uv=[],g=new THREE.BufferGeometry(),L=z1-z0;let n=0;
 for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,t=T[i]||[1,1];
  pos.push(a[0],a[1],z0,a[0],a[1],z1,b[0],b[1],z0,b[0],b[1],z0,a[0],a[1],z1,b[0],b[1],z1);for(let k=0;k<6;k++)nor.push(nx,ny,0);
  uv.push(0,0,L/t[0],0,0,l/t[1],0,l/t[1],L/t[0],0,L/t[0],l/t[1]);g.addGroup(n,6,i);n+=6}
 for(let i=1;i<P.length-1;i++){const a=P[0],b=P[i],c=P[i+1];pos.push(a[0],a[1],z0,b[0],b[1],z0,c[0],c[1],z0,a[0],a[1],z1,c[0],c[1],z1,b[0],b[1],z1);
  for(let k=0;k<3;k++)nor.push(0,0,-1);for(let k=0;k<3;k++)nor.push(0,0,1);for(let k=0;k<6;k++)uv.push(0,0)}
 g.addGroup(n,pos.length/3-n,P.length);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g}
function msBuild(){const g=new THREE.Group();g.visible=false;STU.sc.add(g);MS.g=g;msLogo();MS.fog=new THREE.Fog(0x2c2129,70,520);
 // cielo: la foto se gira para que su sol quede en la dirección del sol de la escena
 const ph=2*Math.PI*SKYS.tarde.u,el=SKYS.tarde.el*Math.PI/180;MSU.uSunL.value.set(-Math.cos(ph)*Math.cos(el),Math.sin(el),Math.sin(ph)*Math.cos(el));
 const sky=new THREE.Mesh(skyUV(new THREE.SphereGeometry(900,48,24),900),msSkyMat());sky.rotation.y=Math.atan2(MS_SUN.x,MS_SUN.z)-Math.atan2(-Math.cos(ph),Math.sin(ph));
 sky.renderOrder=-2;sky.frustumCulled=false;g.add(sky);MS.sky=sky;
 skyLoad('tarde',t=>{sky.material.map=t;sky.material.needsUpdate=true;MSU.uPh.value=1;MS.envH=null});
 const gm=msGroundMat(),gnd=new THREE.Mesh(new THREE.CircleGeometry(430,72),gm);gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;g.add(gnd);MS.gnd=gnd;
 pbrNeed(['asph_c','asph_n','asph_r'],()=>{gm.map=PBR.t.asph_c;MS.q=-1});
 // luces: sol bajo y cálido desde el fondo de la recta (la sombra cae más corta que la del sol real, para que se lea el auto),
 // relleno frío de las torres desde la tribuna y cielo
 const sun=new THREE.DirectionalLight(0xffb27a,2.1),se=22*Math.PI/180;sun.position.set(MS_SUN.x*Math.cos(se)*30,Math.sin(se)*30,MS_SUN.z*Math.cos(se)*30);sun.target.position.set(0,.4,0);
 sun.castShadow=true;const sc=sun.shadow.camera;sc.left=-6.5;sc.right=6.5;sc.top=6.5;sc.bottom=-6.5;sc.near=1;sc.far=70;sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;sun.shadow.mapSize.set(2048,2048);
 g.add(sun,sun.target);MS.sun=sun;const fl=new THREE.DirectionalLight(0xc4d4ff,.55);fl.position.set(20,24,8);fl.target.position.set(0,.4,0);g.add(fl,fl.target);
 g.add(new THREE.HemisphereLight(0x5d6186,0x1d1715,.35));
 // texturas dibujadas
 const tBoard=msTex(1024,96,(x,w,h)=>{const b=w/3;x.fillStyle='#0e0f12';x.fillRect(0,0,w,h);x.fillStyle='#17181c';x.fillRect(3,4,b-6,h-8);msLg(x,b/2,h/2,h*.36);
  x.fillStyle='#c41f16';x.fillRect(b+3,4,b-6,h-8);msLg(x,b*1.5,h/2,h*.36,'#ffffff');x.fillStyle='#e6e7e9';x.fillRect(2*b+3,4,b-6,h-8);msLg(x,b*2.5,h/2,h*.36,'#17181c')},true);
 const CRW=['#2b3f66','#7a1f1a','#c7c9cc','#24262b','#3d5c3a','#8a6a2c','#a4282a','#1c2742','#5b5f66','#d8d2c0'],SKN=['#c99a7a','#8a5a3c','#e2b896','#5b3a28'];
 const tCrowd=ctex(512,256,(x,w,h)=>{const r=rng(5),rh=h/4,cw=w/16;x.fillStyle='#202127';x.fillRect(0,0,w,h);
  for(let j=0;j<4;j++){const y0=j*rh;x.fillStyle='#2c2d34';x.fillRect(0,y0+rh*.62,w,rh*.3);x.fillStyle='#121216';x.fillRect(0,y0+rh*.92,w,rh*.08);
   for(let i=0;i<16;i++){if(r()<.1)continue;const px=i*cw+cw*(.18+r()*.14),bw=cw*.62;x.fillStyle=CRW[r()*CRW.length|0];x.fillRect(px,y0+rh*.34,bw,rh*.5);
    x.fillStyle=SKN[r()*SKN.length|0];x.beginPath();x.arc(px+bw/2,y0+rh*.24,cw*.17,0,7);x.fill()}}},true);
 const tFac=ctex(1024,320,(x,w,h)=>{const m=32,r=rng(11),TC=['#c41f16','#e6e7e9','#1f4aa8','#f2c230','#1d7a4a','#ff7a1a','#5a2ca0','#20b5c8'];x.fillStyle='#2a2b31';x.fillRect(0,0,w,h);
  const gy=h-9.2*m,gh=3.6*m,gg=x.createLinearGradient(0,gy,0,gy+gh);gg.addColorStop(0,'#3a4458');gg.addColorStop(1,'#151a24');x.fillStyle=gg;x.fillRect(0,gy,w,gh);
  for(let i=0;i<16;i++){const wx=i*w/16;if(r()<.45){x.fillStyle=`rgba(255,214,160,${.35+r()*.4})`;x.fillRect(wx+3,gy+gh*.25,w/16-6,gh*.6)}x.fillStyle='#0c0d10';x.fillRect(wx,gy,3,gh)}
  const by=h-5.6*m;x.fillStyle='#0e0f12';x.fillRect(0,by,w,m);x.fillStyle='#1c1d22';x.fillRect(0,h-4.6*m,w,4.6*m);
  for(let i=0;i<4;i++){const bx=i*6.4*m+.8*m,bw=4.8*m,ty=h-4.6*m,bh=4.6*m;x.fillStyle=TC[(i*3+1)%TC.length];x.fillRect(bx+bw*.3,by+m*.3,bw*.4,m*.4);
   if(r()<.25){x.fillStyle='#5d6068';x.fillRect(bx,ty,bw,bh);x.fillStyle='#4a4d54';for(let y=ty;y<ty+bh;y+=6)x.fillRect(bx,y,bw,2)}
   else{const ig=x.createLinearGradient(0,ty,0,ty+bh);ig.addColorStop(0,'#f2ede2');ig.addColorStop(.55,'#c9c2b4');ig.addColorStop(1,'#8f897d');x.fillStyle=ig;x.fillRect(bx,ty,bw,bh);
    x.fillStyle='#b8201a';x.fillRect(bx+6,ty+bh*.62,bw*.22,bh*.38);x.fillRect(bx+bw-6-bw*.22,ty+bh*.62,bw*.22,bh*.38);
    x.fillStyle='#16171b';x.beginPath();x.ellipse(bx+bw/2,ty+bh*.9,bw*.36,bh*.1,0,0,7);x.fill();
    x.fillStyle='rgba(20,20,24,.85)';for(let k=0;k<2;k++){const px=bx+bw*(.15+r()*.7);x.fillRect(px,ty+bh*.45,7,bh*.45);x.beginPath();x.arc(px+3.5,ty+bh*.4,5,0,7);x.fill()}}}},true);
 const tHosp=ctex(512,96,(x,w,h)=>{const r=rng(19),gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a3242');gr.addColorStop(1,'#11141b');x.fillStyle=gr;x.fillRect(0,0,w,h);
  for(let i=0;i<8;i++){const px=i*w/8;if(r()<.6){x.fillStyle=`rgba(255,206,150,${.3+r()*.45})`;x.fillRect(px+4,h*.18,w/8-8,h*.6)}x.fillStyle='#0b0c0f';x.fillRect(px,0,4,h)}
  x.fillStyle='#0b0c0f';x.fillRect(0,0,w,6);x.fillRect(0,h-8,w,8)},true);
 const tFas=msTex(1024,64,(x,w,h)=>{x.fillStyle='#141519';x.fillRect(0,0,w,h);x.fillStyle='#c41f16';x.fillRect(0,h-5,w,5);msLg(x,w*.25,h*.46,h*.52);msLg(x,w*.75,h*.46,h*.52)},true);
 const tBan=msTex(128,512,(x,w,h)=>{x.fillStyle='#0c0d10';x.fillRect(0,0,w,h);x.fillStyle='#d8261a';x.fillRect(0,0,w,18);x.fillRect(0,h-18,w,18);x.save();x.translate(w/2,h/2);x.rotate(-Math.PI/2);msLg(x,0,0,52);x.restore()});
 const tSign=msTex(1024,132,(x,w,h)=>{x.clearRect(0,0,w,h);msLg(x,w/2,h/2,h*.9)});
 const tBB=msTex(512,152,(x,w,h)=>{x.fillStyle='#121317';x.fillRect(0,0,w,h);x.fillStyle='#c41f16';x.fillRect(0,h-14,w,14);msLg(x,w/2,h*.45,h*.36)});
 const tLamp=ctex(64,32,(x,w,h)=>{x.fillStyle='#1b1c20';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<2;j++){const cx=8+i*16,cy=8+j*16,gr=x.createRadialGradient(cx,cy,0,cx,cy,7);
  gr.addColorStop(0,'#ffffff');gr.addColorStop(.6,'#fff4dc');gr.addColorStop(1,'#3a3832');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,6.5,0,7);x.fill()}});
 const tPod=ctex(32,64,(x,w,h)=>{x.fillStyle='#121316';x.fillRect(0,0,w,h);for(const y of[18,44]){x.fillStyle='#3a0d0b';x.beginPath();x.arc(16,y,10,0,7);x.fill();x.fillStyle='#5a1612';x.beginPath();x.arc(14,y-2,4,0,7);x.fill()}});
 const tGlow=ctex(64,64,(x,w,h)=>{const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,'rgba(255,246,228,.55)');gr.addColorStop(.5,'rgba(255,230,200,.12)');gr.addColorStop(1,'rgba(255,220,190,0)');x.fillStyle=gr;x.fillRect(0,0,w,h)});
 const tTree=ctex(2048,128,(x,w,h)=>{const r=rng(23),b=h-14;x.fillStyle='#0b0c0e';x.fillRect(0,b,w,14);
  const tr=(px,th,cw)=>{for(const o of[-w,0,w]){x.beginPath();x.ellipse(px+o,b-th*.55,cw,th*.55,0,0,7);x.fill();x.fillRect(px+o-1,b-th*.2,2,th*.2)}};
  for(let i=0;i<520;i++)tr(r()*w,18+r()*70,6+r()*16);for(let i=0;i<5;i++){const px=r()*w;x.fillRect(px,b-90,3,90);x.fillRect(px-10,b-96,23,8)}},true);tTree.repeat.x=4;
 // materiales
 const S0=o=>msFog(new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o))),B0=o=>msFog(new THREE.MeshBasicMaterial(o));
 const metal=S0({color:C(0x2b2d32),roughness:.5,metalness:.6}),conc=S0({color:C(0x8b8c90),roughness:.92}),dark=S0({color:C(0x1d1e22),roughness:.7,metalness:.2});
 const board=S0({map:tBoard,roughness:.55}),fas=S0({map:tFas,roughness:.6}),ban=S0({map:tBan,roughness:.8,side:THREE.FrontSide,emissive:new THREE.Color(.16,.16,.16),emissiveMap:tBan});
 const fac=B0({map:tFac,color:new THREE.Color(.78,.78,.78)}),hosp=B0({map:tHosp}),crowd=B0({map:tCrowd,color:new THREE.Color(.62,.62,.66)}),lamp=B0({map:tLamp,color:new THREE.Color(2.2,2.1,2)});
 const strip=B0({color:new THREE.Color(2.4,2.3,2.1)}),pod=B0({map:tPod}),sign=B0({map:tSign,transparent:true,depthWrite:false,color:new THREE.Color(1.25,1.25,1.25)}),bb=S0({map:tBB,roughness:.6});
 const tree=B0({map:tTree,color:C(0x1b1a20),alphaTest:.5,side:THREE.BackSide});
 const box=new THREE.BoxGeometry(1,1,1),o3=new THREE.Object3D();
 const inst=(geo,mat,L)=>{const m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((a,i)=>{o3.position.set(a[0],a[1],a[2]);o3.scale.set(a[3],a[4],a[5]);o3.rotation.set(a[7]||0,a[6]||0,0);o3.updateMatrix();m.setMatrixAt(i,o3.matrix)});
  m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;g.add(m);return m};
 const mesh=(geo,mat,x,y,z,ry)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m};
 const H=Math.PI/2,BANZ=[10,26,42,58,-14,-30,-46],TWR=[[44,-110],[44,-40],[44,30],[-44,-95],[-44,-25],[-44,45],[-44,115]];
 // muros de concreto, alambrados, columnas, pórtico, torres, mástiles, puente y cartel del fondo
 inst(box,conc,[[-8.3,.525,0,.6,1.05,520],[11.7,.55,0,.6,1.1,520],[5,.6,-210,70,1.2,.6]]);
 const MT=[];for(let z=-258;z<=258;z+=3){MT.push([-8.3,2.55,z,.06,3,.06]);MT.push([11.7,3.1,z,.07,4,.07])}
 for(const y of[1.9,2.9,3.95])MT.push([-8.3,y,0,.025,.025,520]);for(const y of[2.1,3.4,4.6,5.05])MT.push([11.7,y,0,.025,.025,520]);
 for(let z=-128;z<=81;z+=20.8)MT.push([36.6,7.5,z,.7,15,.7]);MT.push([-6.4,3.8,24,.45,7.6,.45],[11.2,3.8,24,.45,7.6,.45]);
 for(const[x,z]of TWR)MT.push([x,17,z,.55,34,.55]);for(const z of BANZ)MT.push([13.2,4.6,z,.09,9.2,.09]);
 MT.push([-12.6,3.6,120,1,7.2,2.6],[17.4,3.6,120,1,7.2,2.6],[-7,4.5,-222,.4,9,.4],[11.8,4.5,-222,.4,9,.4]);inst(box,metal,MT);
 const DK=[[-28,5,0,16,10,240],[-31,11.8,0,10,3.6,200],[25,15.6,-25,25,.6,214],[2.4,7.5,24,17.6,1,.9],[2.4,8.4,120,30,2.4,3],[2.4,9.6,-222.2,22,7,.5]];
 for(let i=0;i<5;i++)DK.push([.4+i,6.55,23.8,.42,.9,.3]);for(const[x,z]of TWR)DK.push([x+Math.sign(x)*.25,34.5,z,.4,3.2,5.2]);inst(box,dark,DK);
 // carteles, fachadas y tribuna
 mesh(msPl(520,1,12,1.12),board,-7.95,.52,0,H);mesh(msPl(520,1.05,12,1.12),board,11.35,.55,0,-H);mesh(msPl(70,1.1,12,1.12),board,5,.6,-209.65,0);
 mesh(msPl(214,1.4,24,1.5),fas,12.4,15.6,-25,-H);mesh(msPl(17.6,.9,24,1.5),fas,2.4,7.5,23.5,Math.PI);mesh(msPl(30,2,24,1.5),fas,2.4,8.4,118.45,Math.PI);
 mesh(msPl(240,10,32,10),fac,-19.9,5,0,H);mesh(msPl(200,3.6,8,2.6),hosp,-25.9,11.8,0,H);mesh(new THREE.PlaneGeometry(18,2.3),sign,-20.4,11.5,-8,H);
 mesh(new THREE.PlaneGeometry(21,6.2),bb,2.4,9.6,-221.9,0);
 const st=new THREE.Mesh(msPrism([[15,0],[15,2.6],[33,12.4],[37,12.4],[37,0]],-132,82,[[8,2.6],[8,3.4]]),[hosp,crowd,dark,dark,dark,dark]);g.add(st);
 inst(new THREE.PlaneGeometry(1,1),strip,[15,21,27,33].map(x=>[x,15.28,-25,.5,212,1,0,H]));
 inst(new THREE.PlaneGeometry(5,3),lamp,TWR.map(([x,z])=>[x-Math.sign(x)*.05,34.5,z,1,1,1,-Math.sign(x)*H]));
 inst(new THREE.PlaneGeometry(.36,.8),pod,[0,1,2,3,4].map(i=>[.4+i,6.55,23.64,1,1,1,Math.PI]));
 const bf=new THREE.PlaneGeometry(1.5,6),bk=bf.clone(),bu=bk.attributes.uv;for(let i=0;i<bu.count;i++)bu.setX(i,1-bu.getX(i));
 inst(bf,ban,BANZ.map(z=>[13.2,5.6,z,1,1,1,-3*Math.PI/4]));inst(bk,ban,BANZ.map(z=>[13.2,5.6,z,1,1,1,Math.PI/4]));
 mesh(new THREE.CylinderGeometry(380,380,30,64,1,true),tree,0,13,0);
 // destellos de las torres y de las luces bajo el techo de la tribuna
 const pts=(P,s)=>{const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  const p=new THREE.Points(pg,new THREE.PointsMaterial({map:tGlow,color:C(0xfff1dc),size:s,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));p.frustumCulled=false;g.add(p)};
 pts(TWR.flatMap(([x,z])=>[x-Math.sign(x)*.6,34.5,z]),16);const lp=[];for(const x of[15,21,27,33])for(let z=-127;z<=78;z+=8.2)lp.push(x,15.15,z);pts(lp,1.5)}
// mapa de reflejos del escenario: el mismo cielo más las luces (techo de la tribuna, garajes, torres) y las siluetas oscuras;
// se rehace si cambia el rumbo del auto (otra pista de fondo) o cuando llega la foto del cielo
function msEnv(){const es=new THREE.Scene(),g=new THREE.Group(),tmp=[];g.rotation.y=player.h;es.add(g);
 const add=(geo,col,k,f)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:C(col).multiplyScalar(k),side:THREE.DoubleSide}));if(f)f(m);g.add(m);tmp.push(m)};
 const sk=new THREE.Mesh(skyUV(new THREE.SphereGeometry(500,48,24),500),MS.sky.material);sk.rotation.y=MS.sky.rotation.y;g.add(sk);
 add(new THREE.CircleGeometry(500,32),0x1c1819,.35,m=>{m.rotation.x=-Math.PI/2;m.position.y=-.5});
 add(new THREE.BoxGeometry(24,16,214),0x18171c,1,m=>m.position.set(25,8,-25));add(new THREE.BoxGeometry(16,12,240),0x1a1a1f,1,m=>m.position.set(-28,6,0));
 for(const x of[16,22,28,34])add(new THREE.PlaneGeometry(.8,206),0xfff1de,5,m=>{m.rotation.x=Math.PI/2;m.position.set(x,15.2,-25)});
 add(new THREE.PlaneGeometry(200,3),0xffe0b8,1.4,m=>{m.rotation.y=Math.PI/2;m.position.set(-19.8,2.4,0)});add(new THREE.PlaneGeometry(200,3),0x9fb4d8,.5,m=>{m.rotation.y=Math.PI/2;m.position.set(-19.8,7.4,0)});
 add(new THREE.PlaneGeometry(206,8),0x6a6570,.4,m=>{m.rotation.y=-Math.PI/2;m.position.set(12.8,7.6,-25)});
 for(const[x,z]of[[44,-110],[44,-40],[44,30],[-44,-95],[-44,-25],[-44,45],[-44,115]])add(new THREE.PlaneGeometry(5,3),0xfffaf0,22,m=>{m.position.set(x,34,z);m.lookAt(2.4,0,z)});
 const pm=new THREE.PMREMGenerator(R),rt=pm.fromScene(es,.02,.1,1200);pm.dispose();tmp.forEach(m=>{m.geometry.dispose();m.material.dispose()});sk.geometry.dispose();
 if(MS.env)MS.env.dispose();MS.env=rt;MS.envH=player.h}
// espejo del piso: un Reflector que no se dibuja (solo renderiza el reflejo) y cuyo resultado lee el material del asfalto
function msRefl(){if(S.set.q>1||!MS.on){msReflOff();return}if(MS.rf)return;if(!THREE.Reflector){stuRefl();return}
 const k=S.set.q===0?.42:.32,rf=new THREE.Reflector(new THREE.PlaneGeometry(.01,.01),{textureWidth:Math.round(vpW*R.getPixelRatio()*k),textureHeight:Math.round(vpH*R.getPixelRatio()*k),clipBias:.003});
 rf.rotation.x=-Math.PI/2;rf.frustumCulled=false;rf.renderOrder=-10;rf.material.colorWrite=false;rf.material.depthWrite=false;
 const ob=rf.onBeforeRender;rf.onBeforeRender=function(...a){MS.gnd.visible=false;ob.apply(this,a);MS.gnd.visible=true};
 MS.g.add(rf);MS.rf=rf;MSU.tRfl.value=rf.getRenderTarget().texture;MSU.uTM.value=rf.material.uniforms.textureMatrix.value;MS.gnd.material.defines.USE_RFL='';MS.gnd.material.needsUpdate=true}
function msReflOff(){if(!MS.rf)return;MS.g.remove(MS.rf);MS.rf.getRenderTarget().dispose();MS.rf.material.dispose();MS.rf.geometry.dispose();MS.rf=null;MSU.tRfl.value=null;
 delete MS.gnd.material.defines.USE_RFL;MS.gnd.material.needsUpdate=true}
function msSync(){const w=msWanted();if(w&&!MS.g)msBuild();if(!MS.g)return;
 if(w!==MS.on){MS.on=w;MS.g.visible=w;STU.grp.visible=!w;STU.sc.fog=w?MS.fog:STU.fog;STU.sc.background=w?null:STU.bg;STU.exp=w?MS.exp:STU.exp0;if(!w){STU.sc.environment=STU.env.texture;msReflOff()}}
 if(!w){MS.pl=null;return}const k=player,m=k.m;if(MS.pl!==k){MS.pl=k;orbit=Math.PI/2-MS.a0-k.h;ORB.v=0;ORB.idle=9;MS.snap=1}MS.g.position.set(k.x,0,k.z);MS.g.rotation.y=k.h;MSU.uFogD.value.copy(MS_SUN).applyAxisAngle(UP,k.h);
 if(MS.envH===null||Math.abs(MS.envH-k.h)>1e-3)msEnv();STU.sc.environment=MS.env.texture;
 if(m._front===undefined)m._front=hgBox(m.g,true).max.z;MSU.uSlot.value=m._front+.3;
 const q=S.set.q;if(MS.q!==q){MS.q=q;const gm=MS.gnd.material,ms=q<=1?2048:1024;gm.normalMap=q<3&&PBR.t.asph_n||null;gm.normalScale.set(1.1,-1.1);gm.roughnessMap=q<3&&PBR.t.asph_r||null;gm.needsUpdate=true;
  if(MS.sun.shadow.mapSize.x!==ms){MS.sun.shadow.mapSize.set(ms,ms);if(MS.sun.shadow.map){MS.sun.shadow.map.dispose();MS.sun.shadow.map=null}}}
 msRefl()}

/* ---------- garaje tipo hangar ----------
   Todos los autos estacionados en espiga, en una fila al fondo. En Carrera rápida se toca uno (o se elige con las flechas):
   sale andando de su lugar hasta el centro, que es el mismo punto de luz del estudio, y la cámara lo encuadra entero en el hueco
   que dejan los paneles (mide los paneles en pantalla y corre el centro óptico hasta ese hueco). En el modo historia se entra
   directo al auto propio. Los estacionados son copias livianas, sin piloto, con la pintura elegida. */
const HG={lab:[],blk:0,z:1,g:null,on:false,ov:true,foc:0,pk:[],pkey:'',rq:[],slots:null,bays:[],kb:false,an:null,pl:null,t:0,yaw:0,unw:null,gap:null,gapT:0,lov:null,dim:null,snap:false,ev:false};
const HG_ROW=-6.6,HG_H=-.5,HG_STH=-.62;
const _gB=new THREE.Box3(),_gM=new THREE.Matrix4(),_gM2=new THREE.Matrix4(),_gV=new THREE.Vector3();
// caja del auto (sin sombra difusa ni piloto oculto): en su propio sistema (loc) o en el mundo
function hgBox(g,loc){g.updateMatrixWorld(true);const B=new THREE.Box3();if(loc)_gM.copy(g.matrixWorld).invert();
 const walk=o=>{if(!o.visible)return;if(o.isMesh&&!o.isSkinnedMesh&&!(o.material===blobM||o.userData.blob)){const gm=o.geometry;if(!gm.boundingBox)gm.computeBoundingBox();
  _gB.copy(gm.boundingBox).applyMatrix4(loc?_gM2.multiplyMatrices(_gM,o.matrixWorld):o.matrixWorld);B.union(_gB)}for(const c of o.children)walk(c)};walk(g);return B}
function hgSlots(){if(HG.slots)return HG.slots;const s=[];let x=0;
 CATS.forEach((c,i)=>{if(i){const a=CATS[i-1].type==='kart',b=c.type==='kart';x+=a&&b?2.5:!a&&!b?3.45:3.3}s.push({x,z:HG_ROW})});
 const m=x/2;s.forEach(o=>o.x-=m);return HG.slots=s}
const hgPaintKey=()=>S.color+'/'+S.det+'/'+((PILD||S.pilot).num||17);
// ubica un auto con el centro de su caja en P y rumbo h
function hgPut(g,c,P,h,k){const ch=Math.cos(h),sh=Math.sin(h),x=P.x-(c.x*ch+c.z*sh),z=P.z-(-c.x*sh+c.z*ch);
 if(k){k.x=x;k.z=z;k.h=h;k.vy=0}g.position.set(x,k?k.y||0:0,z);g.rotation.y=h}
function hgPark(ci){const id=CATS[ci].id;if(glbWait(id)){loadGLB(id).then(()=>{if(!HG.pk[ci]&&!HG.rq.includes(ci))HG.rq.push(ci)});return}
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
 el.addEventListener('pointerdown',e=>{if(state!=='garage'||!HG.on||e.target.closest('button,.list,.info,header,.gtabs,.gov'))return;p0={x:e.clientX,y:e.clientY,id:e.pointerId}});
 const up=e=>{if(!p0||e.pointerId!==p0.id)return;const mv=Math.hypot(e.clientX-p0.x,e.clientY-p0.y);p0=null;
  if(e.type==='pointerup'&&HG.ov&&mv<14){const q=lpt(e),c=hgHit(q.x,q.y);if(c>=0){HG.blk=performance.now()+450;if(c===HG.foc)hgPick(c);else{HG.kb=true;HG.foc=c;snd('move');if(window.gOvUI)gOvUI()}}}};
 el.addEventListener('click',e=>{if(performance.now()<HG.blk){e.stopPropagation();e.preventDefault()}},true);
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
// qué auto quedó bajo el dedo: proyecta la caja de cada uno a la pantalla
function hgHit(px,py){cam.updateMatrixWorld();let best=-1,bd=1e9;
 for(let c=0;c<CATS.length;c++){const g=c===player.ci?player.m.g:HG.pk[c]&&HG.pk[c].g;if(!g||!g.visible)continue;const B=hgBox(g,false);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let i=0;i<8;i++){_gV.set(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z).project(cam);const x=(_gV.x+1)/2*vpW,y=(1-_gV.y)/2*vpH;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const pad=12;if(px<x0-pad||px>x1+pad||py<y0-pad*2||py>y1+pad)continue;const d=Math.hypot(px-(x0+x1)/2,py-(y0+y1)/2);if(d<bd){bd=d;best=c}}
 return best}
// sombra de contacto del hangar: mancha suave bajo el auto y más marcada bajo cada rueda (sobre el piso oscuro la sombra
// de la luz sola casi no se lee y el auto parecía flotar); va dentro del grupo del auto, así lo acompaña al manejar y girar
let hgSh=null;function hgShadow(m,c,d){if(!hgSh){const cv=document.createElement('canvas');cv.width=128;cv.height=256;const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,128,256);
  x.filter='blur(12px)';x.fillStyle='rgb(125,125,125)';x.fillRect(21,26,86,204);x.filter='blur(4px)';x.fillStyle='rgb(235,235,235)';for(const v of[.21,.8])for(const u of[.125,.875]){x.beginPath();x.ellipse(u*128,v*256,10,15,0,0,7);x.fill()}
  hgSh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0,transparent:true,alphaMap:new THREE.CanvasTexture(cv),depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));hgSh.rotation.x=-Math.PI/2;hgSh.userData.blob=1;hgSh.renderOrder=2}
 hgSh.scale.set(d.x*1.12,d.z*1.06,1);hgSh.position.set(c.x,c.y-d.y/2+.006,c.z);m.g.add(hgSh)}
function hgEnter(sel){if(!STU.sc)stuBuild();if(!HG.g)hgDecor();hgEvents();HG.on=true;HG.g.visible=true;HG.ov=sel<0;HG.foc=player.ci;HG.an=null;HG.pl=null;HG.yaw=0;HG.unw=null;HG.t=0;HG.kb=false;HG.snap=true;HG.gapT=0;HG.z=parseFloat(getComputedStyle($('#garage')).zoom)||1;hgMode()}
function hgExit(){HG.on=false;HG.an=null;if(hgSh&&hgSh.parent)hgSh.parent.remove(hgSh);if(HG.g)HG.g.visible=false;hgLight(false);if(STU.fog){STU.fog.near=12;STU.fog.far=30}
 const k=player;if(k&&k._home){k.x=k._home.x;k.z=k._home.z;k.h=k._home.h;k.vf=0;k.steer=0;k._home=null}$('#garage').classList.remove('hov')}
function hgMode(){const el=$('#garage');el.classList.toggle('hov',HG.ov);
 $('#gHint').textContent=isTouch?L({es:'Tocá un auto para mejorarlo',en:'Tap a car to upgrade it'}):L({es:'Hacé clic en un auto o elegilo con las flechas',en:'Click a car or pick one with the arrow keys'});
 $('#gCat').textContent=HG.ov?'':CATS[player.ci].n;HG.gapT=0;if(HG.ov&&window.gOvUI)gOvUI();if(window.gHints)gHints()}
function hgFocus(d){const n=CATS.length;HG.kb=true;HG.foc=(HG.foc+d+n)%n;snd('move');if(window.gOvUI)gOvUI()}
function hgPick(c){if(!HG.ov||HG.an&&HG.an.rev)return;snd('ok');
 if(c!==player.ci){S.qs.cat=c;if(S.qs.mode==='chal')S.qs.mode='race';if(CATS[c].type!==TRACKS[S.qs.tr].type)S.qs.tr=typeTracks(CATS[c].type)[0];save();preview(c,trk.ti)}
 HG.foc=c;HG.ov=false;HG.yaw=0;HG.unw=null;HG.t=0;hgMode();hgDrive(false);selIx.garage=0;renderGList();gk=$$('#gList .it')[0]?.dataset.k;renderGInfo();blip=.7}
function hgBack(){let y=HG.yaw%(2*Math.PI);if(y>Math.PI)y-=2*Math.PI;else if(y<-Math.PI)y+=2*Math.PI;HG.yaw=y;HG.unw=Math.abs(y)>.003?{y0:y,t:0,d:.22+.3*Math.abs(y)/Math.PI}:null;ORB.v=0;ORB.id=null;
 HG.ov=true;HG.foc=player.ci;hgMode();hgDrive(true)}
// recorrido de su lugar al centro (o de vuelta, marcha atrás): curva con la salida y la llegada alineadas al auto
function hgDrive(rev,c=player.ci){const s=hgSlots()[c],f0=V(Math.sin(HG_H),0,Math.cos(HG_H)),f3=V(Math.sin(HG_STH),0,Math.cos(HG_STH)),P0=V(s.x,0,s.z),P3=V(0,0,0),
  // primero derecho hasta que la cola pasa la trompa de los vecinos (el más largo sobresale 2,6 m), después la curva al centro
  E=(CATS[c].type==='kart'?1.9:5)/2+2.9,Q=P0.clone().addScaledVector(f0,E),a=Q.distanceTo(P3)*.42,lc=Q.distanceTo(P3)*1.1;
 const P=[Q,Q.clone().addScaledVector(f0,a),P3.clone().addScaledVector(f3,-Math.min(a,2)),P3];HG.an={P,P0,f0,E,u1:E/(E+lc),rev,u:0,dur:.75+(E+lc)*.07}}
function hgPath(A,u,o,d){if(!A.u1)return hgBez(A.P,u,o,d);if(u<A.u1){o.copy(A.P0).addScaledVector(A.f0,A.E*u/A.u1);d.copy(A.f0).multiplyScalar(A.E/A.u1);return o}
 hgBez(A.P,(u-A.u1)/(1-A.u1),o,d);d.multiplyScalar(1/(1-A.u1));return o}
function hgBez(P,u,o,d){const v=1-u;o.set(0,0,0).addScaledVector(P[0],v*v*v).addScaledVector(P[1],3*v*v*u).addScaledVector(P[2],3*v*u*u).addScaledVector(P[3],u*u*u);
 d.set(0,0,0).addScaledVector(P[0],-3*v*v).addScaledVector(P[1],3*v*v-6*u*v).addScaledVector(P[2],6*u*v-3*u*u).addScaledVector(P[3],3*u*u);return o}
const _gP=V(),_gD=V(),_gP2=V(),_gD2=V();
function hgTick(dt){const k=player;if(!k||!HG.on)return;const m=k.m;
 if(HG.pl!==k){HG.pl=k;if(!k._home)k._home={x:k.x,z:k.z,h:k.h};const B=hgBox(m.g,true);k._hgc=B.getCenter(new THREE.Vector3());HG.dim=B.getSize(new THREE.Vector3());hgShadow(m,k._hgc,HG.dim)}
 const s=hgSlots()[k.ci];
 if(HG.an&&HG.an.rev&&HG.unw){const U=HG.unw;U.t+=dt;const x=Math.min(1,U.t/U.d),e=x<.5?2*x*x:1-(-2*x+2)**2/2;HG.yaw=U.y0*(1-e);if(x>=1){HG.yaw=0;HG.unw=null}hgPut(m.g,k._hgc,{x:0,z:0},HG_STH+HG.yaw,k)}
 else if(HG.an){const A=HG.an;A.u=Math.min(1,A.u+dt/A.dur);const e=A.u<.5?4*A.u**3:1-(-2*A.u+2)**3/2,u=A.rev?1-e:e;hgPath(A,u,_gP,_gD);
  const h=Math.atan2(_gD.x,_gD.z),u2=Math.min(1,u+.01);hgPath(A,u2,_gP2,_gD2);const ds=_gP.distanceTo(_gP2),dh=Math.atan2(_gD2.x,_gD2.z)-h,T=k.T,wb=Math.abs(T.fz-T.rz)||1;
  const sp=_gD.length()*(A.u<1?(A.u<.5?12*A.u**2:3*(-2*A.u+2)**2):0)/A.dur;
  k.vf=(A.rev?-1:1)*sp;k.steer=ds>1e-4?clamp(-Math.atan(wb*dh/ds)/(T.steerMax||.4),-1,1):0;hgPut(m.g,k._hgc,_gP,h,k);if(A.u>=1){HG.an=null;k.vf=0;k.steer=0}}
 else{if(!HG.ov)HG.yaw+=orbStep(dt,0);hgPut(m.g,k._hgc,HG.ov?s:{x:0,z:0},HG.ov?HG_H:HG_STH+HG.yaw,k)}
 for(let c=0;c<CATS.length;c++){const p=HG.pk[c];if(p)p.g.visible=c!==k.ci}
 // estacionados: se arman de a uno por cuadro (y se rehacen si cambió la pintura)
 const pk=hgPaintKey();if(pk!==HG.pkey){HG.pkey=pk;HG.rq=CATS.map((_,i)=>i)}
 if(HG.rq.length&&(HG.ov||!HG.an)){hgPark(HG.rq.shift())}
 HG.bays.forEach((b,i)=>{const on=HG.ov&&i===HG.foc,o=on?.95:.34;b.opacity+=(o-b.opacity)*Math.min(1,dt*8);b.color.setHex(on?0xff4a33:0x9aa1aa)});
 if(HG.ov){cam.updateMatrixWorld();const sl=hgSlots();HG.lab.forEach((o,i)=>{const s=sl[i];let px,py;
   // vista de frente: el nombre va a una distancia fija delante del auto. En diagonal, justo debajo de su lugar en pantalla
   if(HG.labZ===2.5){let mx=0,my=-1e9,n=0;const kk=CATS[i].type==='kart',ex=kk?.8:1.2,ez=kk?1.4:2.2;for(const dx of [-ex,ex])for(const dz of [-ez,ez]){_gV.set(s.x+dx,0,s.z+dz).project(cam);mx+=_gV.x;n++;my=Math.max(my,(1-_gV.y)/2*vpH)}px=(mx/n+1)/2*vpW;py=my+2}
   else{_gV.set(s.x,0,s.z+3.1).project(cam);px=(_gV.x+1)/2*vpW;py=(1-_gV.y)/2*vpH+4}
  o.e.style.transform=`translate(${(px/HG.z).toFixed(1)}px,${(py/HG.z).toFixed(1)}px) translateX(-50%)`;o.e.classList.toggle('on',HG.kb&&i===HG.foc)})}
 hgLight(HG.ov);const fn=HG.ov?20:12,ff=HG.ov?48:32;STU.fog.near+=(fn-STU.fog.near)*Math.min(1,dt*2);STU.fog.far+=(ff-STU.fog.far)*Math.min(1,dt*2)}
function hgLight(ov){const d=STU.key;if(!d||HG.lov===ov)return;HG.lov=ov;const c=d.shadow.camera,s=ov?12.5:4.5,z=ov?HG_ROW:0;c.left=-s;c.right=s;c.top=s;c.bottom=-s;c.far=ov?30:22;c.updateProjectionMatrix();
 d.target.position.set(0,.35,z);d.position.set(STU_L[0].p[0],STU_L[0].p[1],STU_L[0].p[2]+z);d.target.updateMatrixWorld()}
// hueco libre entre la lista y el panel de datos, en píxeles de la pantalla apaisada (lrect: también con la interfaz girada)
// y la sombra lateral del marco se ajusta a ese hueco
function hgMeasure(){const el=$('#garage'),z=parseFloat(getComputedStyle(el).zoom)||1,F=lrect(el),a=lrect($('#gList')),b=lrect($('#gInfo')),t=lrect(el.querySelector('.top'));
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
function hgCam(dt){hgTick(dt);const k=player;if(HG.ov||(ORB.id===null&&!ORB.v&&ORB.idle>2.4))HG.t+=dt;const fv=36,tf=Math.tan(fv*Math.PI/360),asp=vpW/vpH;fovT=fv;
 if(HG.ov||!HG.dim){const sl=hgSlots(),l=sl[0].x-1.9,r=sl[sl.length-1].x+2.7,hw=(r-l)/2+1.1,tH=tf*asp,d=Math.max(hw/tH+.5,8),cx=(l+r)/2+Math.sin(HG.t*.18)*.3;
  // pantallas menos apaisadas que un teléfono (16:9, tabletas): la fila vista de frente queda chica y sobra piso.
  // Ahí la cámara gira hacia un costado y mira la fila en diagonal, que entra en menos ancho y llena el cuadro
  const w=clamp((2.02-asp)/.42,0,1);
  HG.labZ=w>0?2.5:3.1;if(w>0){const f=hgFit(asp,fv,w);tLook.copy(f.t);tLook.x+=Math.sin(HG.t*.18)*.25;tPos.copy(f.p);tPos.x+=Math.sin(HG.t*.18)*.25}
  else{tLook.set(cx,.5,HG_ROW-.2);tPos.set(cx,0,0).add(_gV.set(0,.37,.93).normalize().multiplyScalar(d)).add(V(0,tLook.y,tLook.z))}viewOffT=0;camRate=2.1}
 else{if((HG.gapT-=dt)<=0){HG.gap=hgMeasure()||HG.gap;HG.gapT=.4}const G=HG.gap||{l:vpW*.34,r:vpW*.66,t:60,b:vpH-10},D=HG.dim,F=k.T.type==='f';
  const gw=Math.max(140,G.r-G.l),hv=Math.max(140,G.b-G.t),tG=gw/vpH*tf,tV=hv/vpH*tf,hd=Math.hypot(D.x,D.z)/2,E=F?.2:.3;
  const dH=hd*Math.hypot(1,tG)/tG,dV=(D.y*Math.cos(E)+2*hd*Math.sin(E))/2/tV+hd*.5,d=Math.max(dH,dV,2.4)*1.03;
  const a=.15+Math.sin(HG.t*.2)*.7;
  const ly=D.y*.42+((G.t+G.b)/2-vpH/2)*d*tf/(vpH/2);tLook.set(0,ly,0);tPos.set(Math.sin(a)*Math.cos(E)*d,ly+Math.sin(E)*d,Math.cos(a)*Math.cos(E)*d);
  viewOffT=((G.l+G.r)/2)/vpW-.5;camRate=HG.an?1.8:2.6}
 if(HG.snap){HG.snap=false;snapCam();viewOff=viewOffT}}
