/* ================= sombras =================
 Antes había un solo mapa de sombras para todo, de 80 m de lado: 4 cm por punto en Ultra y Alta y 8 en Media, con 18 cm de separación entre lo que
 tapa y su sombra. Los autos parecían flotar, y con el sol bajo la caja quedaba a 300 m del auto. Ahora son tres piezas:
  CERCA  solo los autos (y la gente de boxes si estás ahí), en una caja chica alrededor del jugador: 1,4 cm por punto (2 en Media) y 1 cm de margen.
  LEJOS  lo que no se mueve. Se redibuja cada unos metros, no en cada cuadro.
  PISO   sombras proyectadas al asfalto, calculadas auto por auto: las de los que quedan fuera de la caja, las de la calidad Baja y todas las de la noche,
         donde cada torre de luz hace la suya: apuntan para el lado contrario de cada torre, se cruzan y giran a medida que el auto pasa.
 Los mapas son texturas de profundidad que compara la propia GPU: 4 lecturas en lugar de 16. La oclusión bajo el auto (la mancha de contacto) también sale
 del modelo: 127 siluetas desde todo el cielo, hechas una sola vez por categoría. Nada de esto se guarda en archivos: se calcula con el modelo cargado. */
const SMB={ok:!!R.capabilities.isWebGL2,k:null,kf:null,hN:14,hF:62,nN:2048,nF:2048,sucia:true,fT:9,hay:false,N:{},F:{},sil:{},raiz:new THREE.Object3D(),riv:null,pl:null,tv:false,pb:0};
const SMU={/* de dónde llega la luz que hace sombra: el sol o, de noche, las torres */d:new THREE.Vector3(0,1,0),n:new THREE.Vector4(0,1,0,0),m:new THREE.Matrix4(),g:new THREE.Matrix4()};SMU.d.clone=SMU.n.clone=SMU.m.clone=SMU.g.clone=function(){return this};
// uniformes comunes: g exponente de pantalla: los velos se mezclan sobre color ya revelado, y en los grises oscuros del asfalto la curva casi no comprime (medido contra el mapa: .84; en Ultra .97); c parte de la luz del piso que viene del cielo
const SMBH={g:{value:.84},c:{value:.35},c0:.35};
const _sbB=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),_sbP=new THREE.Vector3(),_sbM=new THREE.Matrix4(),_sbF=new THREE.Vector3();
// margen según la pendiente de cada cara, calculado por la GPU: con eso alcanza un margen fijo de 1 cm
for(const[k,v]of[['polygonOffset',true],['polygonOffsetFactor',2],['polygonOffsetUnits',2]])Object.defineProperty(THREE.MeshDepthMaterial.prototype,k,{get(){return v},set(){}});
function smbRT(n){const rt=new THREE.WebGLRenderTarget(n,n,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:SMB.ok?THREE.RedFormat:THREE.RGBAFormat,generateMipmaps:false,stencilBuffer:false});
 if(SMB.ok){const d=rt.depthTexture=new THREE.DepthTexture(n,n,THREE.UnsignedShortType);d.minFilter=d.magFilter=THREE.LinearFilter;d.clone=function(){return this}}return rt}
// la comparación en la GPU se pide a mano: esta versión de la librería no la expone
function smbCmp(rt){const p=R.properties.get(rt.depthTexture),t=p.__webglTexture;if(!t||rt._cmp===t)return;rt._cmp=t;const gl=R.getContext();R.state.activeTexture(gl.TEXTURE0);R.state.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)}
function smbLimpia(rt){const t=R.getRenderTarget();R.setRenderTarget(rt);R.clear();R.setRenderTarget(t);if(rt.depthTexture)smbCmp(rt)}
// luz propia para el mapa de lejos: no está en la escena, solo presta su sombra
const sunF=new THREE.DirectionalLight(0xffffff,1);sunF.castShadow=true;
function smbLuz(L,B){const sh=L.shadow;B.cam=sh.camera;B.cam.matrixAutoUpdate=false;B.sh=sh;
 sh.updateMatrices=function(){const c=B.cam;_sbM.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);this._frustum.setFromProjectionMatrix(_sbM);this.matrix.copy(_sbB).multiply(_sbM)}}
smbLuz(sun,SMB.N);smbLuz(sunF,SMB.F);
if(SMB.ok){sun.shadow.map=smbRT(2048);sunF.shadow.map=smbRT(2048);smbLimpia(sun.shadow.map);smbLimpia(sunF.shadow.map);
 for(const k of['lambert','phong','toon','standard','physical','shadow'])Object.assign(THREE.ShaderLib[k].uniforms,{uShN:{value:sun.shadow.map.depthTexture},uShF:{value:sunF.shadow.map.depthTexture},uShM:{value:SMU.m},uShG:{value:SMU.g},uShP:{value:SMU.n}})}
// uShP: x 0 estudio (mapa común), 1 día, 2 noche (los autos se hacen sombra entre ellos; al piso van las de las torres; entre 1 y 2, en boxes: las personas también tienen que hacer la suya), 3 sin sombra dura (cielo cerrado); y, z puntos por lado de cerca y lejos (z 0: no hay lejos); w fuerza de la de lejos (de noche, con luz de todos lados, los muros y carteles casi no hacen sombra)
const SMBG=`uniform highp sampler2DShadow uShN,uShF;uniform highp mat4 uShM,uShG;uniform highp vec4 uShP;
float shT(highp sampler2DShadow m,highp vec3 c,float n){highp vec2 t=c.xy*n,b=floor(t+.5);vec2 s=t+.5-b,w0=3.-2.*s,w1=1.+2.*s,u0=(2.-s)/w0-1.,u1=s/w1+1.;b-=.5;
 return(w0.x*w0.y*texture(m,vec3((b+u0)/n,c.z))+w1.x*w0.y*texture(m,vec3((b+vec2(u1.x,u0.y))/n,c.z))+w0.x*w1.y*texture(m,vec3((b+vec2(u0.x,u1.y))/n,c.z))+w1.x*w1.y*texture(m,vec3((b+u1)/n,c.z)))*.0625;}
float shLe(highp vec3 w){if(uShP.z<1.)return 1.;highp vec3 c=(uShG*vec4(w,1.)).xyz;vec2 q=min(c.xy,1.-c.xy);float e=min(q.x,q.y);return e>0.&&c.z<1.?mix(1.,shT(uShF,c,uShP.z),smoothstep(0.,.08,e)*uShP.w):1.;}
float shCe(highp vec3 w){highp vec3 c=(uShM*vec4(w,1.)).xyz;vec2 q=min(c.xy,1.-c.xy);return min(q.x,q.y)>.002&&c.z<1.&&c.z>0.?shT(uShN,c,uShP.y):1.;}
`;
if(SMB.ok){const a='getShadowRaw( shadowMap, shadowMapSize, shadowBias, shadowRadius, shadowCoord ) ) )',s=SHC.shadowmap_pars_fragment;if(!s.includes(a))console.warn('sombra: función');
 SHC.shadowmap_pars_fragment=s.replace(a,'( uShP.x < .5 ? getShadowRaw( shadowMap, shadowMapSize, shadowBias, shadowRadius, shadowCoord ) : shVe() ) ) )').replace('\n#ifdef USE_SHADOWMAP\n'+SHF,`
#ifdef USE_SHADOWMAP
#ifdef AUTO
float gShV=1.;
#endif
${SMBG}float shVe(){if(uShP.x>2.5||somL<.01)return 1.;
#ifdef AUTO
 float v=shCe(vSomW);gShV=v;
#else
 float v=uShP.x<1.99?mix(shCe(vSomW),1.,uShP.x-1.):1.;
#endif
 return min(v,shLe(vSomW));}
#endif

#ifdef USE_SHADOWMAP
`+SHF);if(!SHC.shadowmap_pars_fragment.includes('float shVe('))console.warn('sombra: mapas')}
// caja ortográfica mirando desde el sol, alineada a la grilla de puntos del mapa para que los bordes no titilen cuando avanza
function smbCaja(B,x,y,z,hx,hy,a,b,n,D=SUND,X=_LX,Y=_LY){const tx=2*hx/n,ty=2*hy/n,c=B.cam;B.u=Math.round((x*X.x+z*X.z)/tx)*tx;B.v=Math.round((x*Y.x+y*Y.y+z*Y.z)/ty)*ty;B.w=x*D.x+y*D.y+z*D.z;B.hx=hx;B.hy=hy;B.r=a+b;
 c.left=-hx;c.right=hx;c.top=hy;c.bottom=-hy;c.near=0;c.far=a+b;c.updateProjectionMatrix();
 c.position.set(0,0,0).addScaledVector(X,B.u).addScaledVector(Y,B.v).addScaledVector(D,B.w+a);c.matrixWorld.makeBasis(X,Y,D).setPosition(c.position);c.matrixWorldInverse.copy(c.matrixWorld).invert()}
/* la sombra del sol alrededor de un punto. Con un auto en foco (carrera y repetición) trabajan los dos mapas; sin él (podio, boxes por televisión, vista de la
   pista) todo va en el de cerca, del tamaño pedido. dx, dz: hacia dónde mira la cámara */
/* de noche: las torres que más iluminan al auto en foco. uTor: dónde está cada una y su parte de la luz; uToD: de dónde llega la luz en promedio; uToN: 0 apagado.
   La carrocería toma de ahí la dirección de la luz, su propia sombra y un brillo por torre, que corre por la pintura al pasar */
const FOU={f:{value:[new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4()]},d:{value:new THREE.Vector3(0,1,0)},n:{value:0}},FOX=new THREE.Vector3(),FOY=new THREE.Vector3();
function smbTorres(k){/* de día y dentro de un túnel no hay torres */const F=trk&&trk.night&&trk.focos,n=FOU.n;n.value=0;if(!F||!F.length||!k||trk.tun&&k.idx>=trk.tun[0]&&k.idx<=trk.tun[1])return false;const g=k.m.g.position,y0=g.y+.5,tot=smbFocos(F,g.x,y0,g.z);if(!tot)return false;
 const D=FOU.d.value.set(0,0,0);let r=1;for(let i=0;i<3;i++){const w=Math.max(0,(SMBT.e[i]-SMBT.e[3])/tot),x=SMBT.x[i]-g.x,y=SMBT.y[i]-y0,z=SMBT.z[i]-g.z,l=Math.hypot(x,y,z)||1;FOU.f.value[i].set(SMBT.x[i],SMBT.y[i],SMBT.z[i],w);D.x+=w*x/l;D.y+=w*y/l;D.z+=w*z/l;r-=w}
 D.y+=.55*r;D.normalize();if(D.y<.45){const q=Math.sqrt((1-.2025)/Math.max(1e-6,1-D.y*D.y));D.x*=q;D.z*=q;D.y=.45}FOX.crossVectors(UP,D).normalize();FOY.crossVectors(D,FOX);n.value=1;return true}
// shBox: hasta dónde vale la pena dibujar la sombra de las personas (crew.js y festejo.js)
let shBox=0;
/* tv: la parada en boxes por televisión. De noche usa los dos mapas y la luz de las torres; con uno solo, el edificio tiraba sobre el piso una sombra cortada */
function sunAt(x,z,s,y=0,k=null,dx=0,dz=0,tv=false){const se=SUND.y,ce=Math.sqrt(Math.max(0,1-se*se)),q=S.set.q,tor=smbTorres(k||(tv?player:null));SMB.kf=k||(tv&&q>2?player:null);SMB.tv=tv&&tor&&SMB.ok&&q<3;if(SMB.tv){k=player;SMB.pb=1}SMB.k=SMB.ok&&k&&q<3?k:null;SUNP.value=0;let bi;
 shBox=SMB.k?player&&player.pitPh>0?SMB.hN*1.4:Math.min(SMB.hF,40):s;
 if(SMB.k){const h=Math.min(SMB.hN,s);if(tor){const e=FOU.d.value.y,c=Math.sqrt(1-e*e);smbCaja(SMB.N,x+dx*h*.42,y,z+dz*h*.42,h,h*e+2*c,h*c+5,h*c+4,SMB.nN,FOU.d.value,FOX,FOY)}else smbCaja(SMB.N,x+dx*h*.42,y,z+dz*h*.42,h,h*se+2*ce,h*ce+5,h*ce+4,SMB.nN);bi=.01;
  const F=SMB.F,H=Math.max(SMB.hF,Math.min(90,s*1.3)),X=x+dx*H*.4,Z=z+dz*H*.4,u=X*_LX.x+Z*_LX.z,v=X*_LY.x+y*_LY.y+Z*_LY.z;
  if(SMB.sucia||SMB.fT>1.5||F.H!==H||Math.abs(u-F.u)>H*.14||Math.abs(v-F.v)>H*.14*se+.4){F.H=H;smbCaja(F,X,y,Z,H,H*se+12*ce,300,H*ce+30,SMB.nF);SMB.fP=true}}
 else{const n=sun.shadow.mapSize.x||1024;smbCaja(SMB.N,x,y,z,s,Math.min(s,s*se+6*ce),260+s*ce,s*ce+40,n);bi=.012+1.3*2*s/n}
 SMU.d.copy(tor&&(SMB.k||SMB.tv)?FOU.d.value:SUND);SMB.bi=bi;sun.shadow.bias=-bi/SMB.N.r;sun.shadow.normalBias=0;
 sun.position.set(x+SUND.x*260,y+SUND.y*260,z+SUND.z*260);sun.target.position.set(x,y,z)}
/* sol muy bajo: el asfalto y el pasto son ásperos y con luz rasante devuelven bastante más que una superficie lisa (y la goma, que la recibe de frente, algo menos).
   Se logra alumbrando como si el sol estuviera un poco más alto; la sombra se sigue proyectando con la altura verdadera */
const solR=y=>y<.42?.42-(.42-y)*.5:y;
function solRasa(){const y=SUND.y,Y=solR(y);if(Y===y||!trk)return;const k=Math.sqrt((1-Y*Y)/Math.max(1e-6,1-y*y)),e=sun.matrixWorld.elements,t=sun.target.matrixWorld.elements;e[12]=t[12]+SUND.x*k*260;e[13]=t[13]+Y*260;e[14]=t[14]+SUND.z*k*260}
const smbBias=(m,sh,b)=>{m.copy(sh.matrix);m.elements[14]-=b};
// es una función porque la librería hace de nuevo su dibujante de sombras cuando el teléfono devuelve la placa de video, y hay que volver a engancharse
function smbEngancha(){if(R.shadowMap._smb)return;R.shadowMap._smb=true;const r0=R.shadowMap.render,vis=[],r1=function(L,sc,cm){
 if(!SMB.ok||sc!==scene||L[0]!==sun)return r0.call(this,L,sc,cm);
 if(this.enabled===false||this.autoUpdate===false&&this.needsUpdate===false)return;const a=this.autoUpdate;this.autoUpdate=true;
 if(SMB.k){const C=SMB.raiz.children,P=player&&player.m,g=typeof CREW!=='undefined'&&CREW.grp,box=g&&g.visible&&player&&player.pitPh>0;C.length=0;if(P&&(SMB.tv||player.sN!==false))C.push(P.g);if(SMB.riv&&!trk.night&&smbRiv())C.push(SMB.riv);if(box)C.push(g);
  r0.call(this,L,SMB.raiz,cm);smbCmp(sun.shadow.map);smbBias(SMU.m,sun.shadow,SMB.bi/SMB.N.r);
  if(SMB.fP){SMB.fP=SMB.sucia=false;SMB.fT=0;vis.length=0;for(const k of karts)if(k.m&&k.m.g.visible){k.m.g.visible=false;vis.push(k.m.g)}if(box){g.visible=false;vis.push(g)}
   try{r0.call(this,[sunF],sc,cm)}finally{for(const o of vis)o.visible=true}smbCmp(sunF.shadow.map);smbBias(SMU.g,sunF.shadow,(.05+2*SMB.F.hx/SMB.nF)/SMB.F.r)}}
 else{r0.call(this,L,sc,cm);smbCmp(sun.shadow.map);smbBias(SMU.m,sun.shadow,SMB.bi/SMB.N.r);SMB.sucia=true}
 SMB.hay=true;smbModo(false);this.autoUpdate=a;this.needsUpdate=false};
 R.shadowMap.render=function(L,sc,cm){r1.call(this,L,sc,cm);if(sc===scene)solRasa()}}
smbEngancha();
// sin esto, al recuperar la placa los mapas quedaban sin la comparación pedida a mano y no se dibujaba nada de lo que recibe sombra
function smbVuelve(){smbEngancha();if(SMB.ok)for(const rt of[sun.shadow.map,sunF.shadow.map]){rt._cmp=null;smbLimpia(rt)}SMB.sucia=true}
/* luz de las torres en la carrocería. La directa del chunk pasa a venir de uToD; su brillo se cambia por el de cada torre. Un reflector de estadio mide 2 a 3 m:
   a 50 m el reflejo se ensancha unos 0,02 (a) y no es un punto. Visibilidad de Kelemen: alcanza para una capa de barniz */
SHC.lights_fragment_begin=SHC.lights_fragment_begin.replace('directionalLight = directionalLights[ i ];','directionalLight = directionalLights[ i ];\n#ifdef AUTO\nif(uToN>.5)directionalLight.direction=(viewMatrix*vec4(uToD,0.)).xyz;\n#endif\n');
const FOPA='uniform vec4 uTor[3];uniform vec3 uToD;uniform float uToN;\n',FOLU=`
#if defined( RE_Direct ) && NUM_DIR_LIGHTS > 0
if(uToN>.5){vec3 foV=geometry.viewDir,foS=vec3(0.),foC=directionalLights[0].color*PI;
 #ifdef USE_SHADOWMAP
 foC*=mix(.12,1.,gShV);
 #endif
 #ifdef CLEARCOAT
 vec3 foG=geometry.clearcoatNormal;float foR=material.clearcoatRoughness;vec3 foF=vec3(.04*material.clearcoat);
 #else
 vec3 foG=geometry.normal;float foR=material.specularRoughness;vec3 foF=material.specularColor;
 #endif
 float foA=foR*foR+.022,foQ=foA*foA;
 for(int i=0;i<3;i++){vec3 l=normalize((viewMatrix*vec4(uTor[i].xyz-vSomW,0.)).xyz),h=normalize(l+foV);float nh=saturate(dot(foG,h)),vh=saturate(dot(foV,h)),q=nh*nh*(foQ-1.)+1.;foS+=(foF+(1.-foF)*pow(1.-vh,5.))*(uTor[i].w*saturate(dot(foG,l)*4.)*saturate(dot(foG,l))*foQ/(PI*q*q)*.25/max(vh*vh,.12));}
 reflectedLight.directSpecular=foS*foC;}
#endif
`,foPon=sh=>{sh.uniforms.uTor=FOU.f;sh.uniforms.uToD=FOU.d;sh.uniforms.uToN=FOU.n;sh.fragmentShader=FOPA+(S.set.q<2?sh.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>'+FOLU):sh.fragmentShader)};/* un brillo por torre en Ultra y Alta; en Media y Baja, uno solo desde la dirección media */
// en cada cuadro: qué camino usan los materiales (el estudio tiene su propia luz y su propio mapa)
function smbModo(est){if(!SMB.ok)return;const n=SMU.n;const nu=typeof CLI!=='undefined'&&CLI.u?CLI.u.nu.value:0,ok=!est&&trk&&trk.oc?(1-nu)*(S.set.q?.4:1):0;AMBK.set(1+1.35*ok,1+.15*ok);if(est){n.x=0;SMBH.c.value=1;FOU.n.value=0/* en el estudio no hay torres; en la pista sunAt las vuelve a prender */;return}n.x=typeof CLI!=='undefined'&&CLI.sc?3:!SMB.hay?0:trk&&trk.night&&SMB.k?2-SMB.pb:1;n.y=sun.shadow.mapSize.x;n.z=SMB.k?SMB.nF:0;n.w=trk&&trk.night?.45:1;SMBH.c.value=SMBH.c0+(1-SMBH.c0)*nu}
// tamaño según la calidad; sin sombras dinámicas (Baja) los mapas quedan mínimos para no ocupar memoria
function smbTam(q){const n=[2048,2048,1024,16][q],s=sun.shadow.mapSize;SMBH.g.value=[.97,.84,.84,.7][q];SMB.hN=[14,14,11,11][q];SMB.hF=[62,62,44,44][q];SMB.nN=SMB.nF=n;SMB.sucia=true;
 if(!SMB.ok){if(s.x!==Math.max(n,1024)){s.set(Math.max(n,1024),Math.max(n,1024));if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}return}
 for(const L of[sun,sunF])if(L.shadow.mapSize.x!==n){L.shadow.mapSize.set(n,n);L.shadow.map.setSize(n,n);smbLimpia(L.shadow.map);SMB.hay=false}}

/* ---- silueta: la malla del auto reducida a posiciones, con cada vértice marcado (0 cuerpo, 1 y 2 ruedas delanteras, 3 eje trasero, 4 trompa) ---- */
const _svA=new THREE.Vector3(),_svB=new THREE.Vector3(),_svM=new THREE.Matrix4(),_svI=new THREE.Matrix4();
function smbVert(o,i,v){const a=o.geometry.attributes,p=a.position;v.set(p.getX(i),p.getY(i),p.getZ(i));if(!o.isSkinnedMesh||!o.skeleton)return v;
 const J=a.skinIndex,W=a.skinWeight,bo=o.skeleton.bones,bi=o.skeleton.boneInverses;v.applyMatrix4(o.bindMatrix);_svB.set(0,0,0);let t=0;for(let q=0;q<4;q++){const w=W.array[i*W.itemSize+q];if(!w)continue;const b=J.array[i*J.itemSize+q];if(!bo[b])continue;t+=w;_svB.addScaledVector(_svA.copy(v).applyMatrix4(_svM.multiplyMatrices(bo[b].matrixWorld,bi[b])),w)}
 return t?v.copy(_svB).multiplyScalar(1/t).applyMatrix4(o.bindMatrixInverse):v}
// junta todo lo que proyecta sombra, en el sistema del auto y con las ruedas derechas. paso > 0: une los vértices de cada cubito de ese lado (sombra de lejos o difusa)
function smbMalla(m,paso=0){const e0=m.pzE|0;if(e0)pzaPon(m,0);/* la silueta es la del auto entero; lo que se rompió lo apaga smbEst */const g=m.g,b=m.b,rs=[b.rotation.x,b.rotation.z,b.position.y,m.fw[0].pv.rotation.y,m.fw[1].pv.rotation.y];b.rotation.x=b.rotation.z=b.position.y=m.fw[0].pv.rotation.y=m.fw[1].pv.rotation.y=0;g.updateMatrixWorld(true);_svI.copy(g.matrixWorld).invert();
 const P=[],A=[],I=[],M=new THREE.Matrix4(),v=new THREE.Vector3(),ra=[m.fw[0].pv,m.fw[1].pv,m.rw,m.nose];let xc=0;if(m.nose)for(const k in m.T.nose){const q=m.T.nose[k];q.boundingBox||q.computeBoundingBox();xc=Math.max(xc,q.boundingBox.max.x*.43)}
 g.traverse(o=>{if(!o.isMesh||!o.geometry||!o.castShadow||o.userData.blob||o.name==='foot'||paso&&o.isSkinnedMesh&&m.T.type!=='kart')return;for(let a=o;a&&a!==g;a=a.parent)if(!a.visible&&!ra.includes(a))return;let t=0;for(let a=o;a&&a!==g;a=a.parent){const j=ra.indexOf(a);if(j>=0&&a){t=j+1;break}}
  const pa=o.geometry.attributes.position;if(!pa)return;M.multiplyMatrices(_svI,o.matrixWorld);const n0=P.length/3,n=pa.count;
  // la trompa va triángulo por triángulo: 4 el cono, 7 el ala pegada al cono, 5 la mitad izquierda del alerón y 6 la derecha
  if(t===4){const ix=o.geometry.index,q=ix?ix.count:n;for(let i=0;i<q;i+=3){let x=0;const w=[];for(let j=0;j<3;j++){smbVert(o,ix?ix.getX(i+j):i+j,v).applyMatrix4(M);w.push(v.x,v.y,v.z);x+=v.x/3}P.push(...w);const a=Math.abs(x)<.2?4:Math.abs(x)<xc?7:x>0?5:6;A.push(a,a,a);I.push(n0+i,n0+i+1,n0+i+2)}return}
  for(let i=0;i<n;i++){smbVert(o,i,v).applyMatrix4(M);P.push(v.x,v.y,v.z);A.push(t)}
  const ix=o.geometry.index;if(ix)for(let i=0;i<ix.count;i++)I.push(n0+ix.array[i]);else for(let i=0;i<n;i++)I.push(n0+i)});
 [b.rotation.x,b.rotation.z,b.position.y,m.fw[0].pv.rotation.y,m.fw[1].pv.rotation.y]=rs;if(e0)pzaPon(m,e0);g.updateMatrixWorld(true);
 if(!paso)return{p:new Float32Array(P),a:new Float32Array(A),i:new Uint32Array(I)};
 const H=new Map(),R1=new Uint32Array(A.length),S1=[],T1=[],N1=[];for(let i=0;i<A.length;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],k=((Math.round(x/paso)+512)*1024+Math.round(y/paso)+512)*1024*8+(Math.round(z/paso)+512)*8+A[i];let j=H.get(k);if(j===undefined){j=N1.length;H.set(k,j);N1.push(0);S1.push(0,0,0);T1.push(A[i])}N1[j]++;S1[j*3]+=x;S1[j*3+1]+=y;S1[j*3+2]+=z;R1[i]=j}
 for(let j=0;j<N1.length;j++)for(let q=0;q<3;q++)S1[j*3+q]/=N1[j];const I1=[],V=new Set(),nv=N1.length;
 for(let i=0;i<I.length;i+=3){const a=R1[I[i]],c=R1[I[i+1]],d=R1[I[i+2]];if(a===c||c===d||a===d)continue;const s=[a,c,d].sort((x,y)=>x-y),k=(s[0]*nv+s[1])*nv+s[2];if(V.has(k))continue;V.add(k);I1.push(a,c,d)}
 return{p:new Float32Array(S1),a:new Float32Array(T1),i:nv<65536?new Uint16Array(I1):new Uint32Array(I1)}}
const SMBV=`attribute float aP;attribute vec4 iP;uniform vec4 uV;
vec3 smbPos(vec3 p){int t=int(aP+.5);if(t==1||t==2){vec2 c=t==1?uV.xy:uV.zw;float a=t==1?iP.x:iP.y,s=sin(a),k=cos(a);p.xz-=c;p.xz=vec2(p.x*k+p.z*s,p.z*k-p.x*s)+c;}return p;}
bool smbHay(){int t=int(aP+.5);return t==0||((int(iP.w+.5)>>(t-1))&1)==1;}
`;
const smbGeo=q=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(q.p,3));g.setAttribute('aP',new THREE.BufferAttribute(q.a,1));g.setIndex(new THREE.BufferAttribute(q.i,1));return g},
 smbIns=(g,k,n,z)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*z),z);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a},
 smbPiv=m=>{const a=m.fw[0].pv.position,b=m.fw[1].pv.position;return new THREE.Vector4(a.x,a.z,b.x,b.z)},
 smbEst=(k,a,i)=>{const m=k.m;a[i]=m.fw[0].pv.rotation.y;a[i+1]=m.fw[1].pv.rotation.y;a[i+2]=k.bY||0;a[i+3]=(m.fw[0].pv.visible?1:0)+(m.fw[1].pv.visible?2:0)+(m.rw.visible?4:0)+(!m.nose?120:m.nose.visible?smbAla(m.pzE|0):0)},
 // qué queda de la trompa y del alerón, según lo que se rompió (piezas.js)
 smbAla=e=>e>9?0:e>8?8:72+(pzL(e)<2?16:0)+(pzD(e)<2?32:0);
// los rivales que entran en la caja de cerca se dibujan todos juntos, con una sola malla
function smbRiv(){const r=SMB.riv,a=r.instanceMatrix.array,e=r.geometry.attributes.iP;let n=0;for(const k of karts){if(k===player||!k.sN||!k.m||!k.m.g.visible||n>=r.userData.max)continue;k.m.g.matrixWorld.toArray(a,n*16);smbEst(k,e.array,n*4);e.array[n*4+2]=0;n++}r.count=n;if(n){r.instanceMatrix.needsUpdate=true;e.needsUpdate=true}return n}
/* ---- PISO: cada sombra se dibuja aplastada contra el asfalto en un casillero de una lámina, desde varios puntos de la luz a la vez: nace nítida donde apoya
   la goma y se difunde con la altura. Después un rectángulo por sombra la pasa a la pista ---- */
const SMBL=1024,SMBQ=56;
function smbProy(g,uV){const m=new THREE.ShaderMaterial({uniforms:{uV:{value:uV}},side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthFunc:THREE.LessDepth,transparent:true,depthWrite:true,depthTest:true,toneMapped:false,
  // iL: la luz en el sistema del auto (w 1 lámpara, 0 sol o cielo, 2 la cámara: lo que el piso refleja del auto); iR: del piso al casillero; iZ: turno y peso. Cada muestra se dibuja en su propio plano de profundidad,
  // un poco más cerca que la anterior: así cada punto del piso la cuenta una sola vez aunque la tapen veinte caras del auto
  vertexShader:SMBV+`attribute vec4 iL,iR;attribute vec2 iZ;varying float vI;
void main(){vI=iZ.y;if(!smbHay()){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 p=smbPos(position);float h=max(p.y+iP.z,0.);vec2 g=iL.w<.5?p.xz-iL.xz*(h/iL.y):iL.w<1.5?p.xz+(p.xz-iL.xz)*(h/max(iL.y+iP.z-h,.5)):p.xz-(p.xz-iL.xz)*(h/(iL.y+h));gl_Position=vec4(g*iR.xy+iR.zw,iZ.x,1.);}`,
  fragmentShader:'varying float vI;void main(){gl_FragColor=vec4(vI);}'});const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o}
function smbLote(q,v,e,n){const g=smbGeo(q),a=[['iL',4],['iR',4],['iP',4],['iZ',2]].map(([k,z])=>smbIns(g,k,n,z)),o=smbProy(g,v);e.add(o);return{g,o,at:a,L:a[0].array,E:a[1].array,Q:a[2].array,Z:a[3].array,m:n,n:0}}
const _sbC=new THREE.Camera(),_sbK=new THREE.Color();
function smbDib(rt,e){const t=R.getRenderTarget(),a=R.getClearAlpha(),c=R.autoClear;R.getClearColor(_sbK);R.setRenderTarget(rt);R.setClearColor(0,0);R.autoClear=true;R.render(e,_sbC);R.setClearColor(_sbK,a);R.autoClear=c;R.setRenderTarget(t)}
// siluetas de la categoría: q la fina (oclusión del piso; cubitos de 5 cm, 3 en karts), c la de los autos cercanos, l la de lejos; b el contorno que ocupa
function smbSil(m){const c=SMB.sil[m.ci];if(c)return c;const kt=m.T.type==='kart',rv=karts.find(k=>k!==player&&k.m&&k.m.ci===m.ci),q=smbMalla(m,kt?.03:.05),b=[9,-9,9,-9,0];for(let i=0;i<q.p.length;i+=3){b[0]=Math.min(b[0],q.p[i]);b[1]=Math.max(b[1],q.p[i]);b[2]=Math.min(b[2],q.p[i+2]);b[3]=Math.max(b[3],q.p[i+2]);b[4]=Math.max(b[4],q.p[i+1])}return SMB.sil[m.ci]={q,b,v:smbPiv(m),c:smbMalla(m,kt?.05:.065),l:smbMalla(rv?rv.m:m,kt?.09:.12)}}
// oclusión bajo el auto: 127 direcciones repartidas por el cielo según cuánta luz mandan al piso
function smbPie(m,sz,est=127,N=127){const S0=smbSil(m),g=smbGeo(S0.q),L=smbIns(g,'iL',N,4),r=smbIns(g,'iR',N,4),p=smbIns(g,'iP',N,4),z=smbIns(g,'iZ',N,2),rt=new THREE.WebGLRenderTarget(256,512,{format:THREE.RedFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,stencilBuffer:false});
 for(let i=0;i<N;i++){const q=Math.sqrt((i+.5)/N),f=i*2.39996;L.setXYZW(i,q*Math.cos(f),Math.sqrt(1-q*q),q*Math.sin(f),0);r.setXYZW(i,2/sz[0],-2/sz[1],0,0);p.setXYZW(i,0,0,0,est);z.setXY(i,.98-1.9*i/N,Math.round(254/N)/255)}g.instanceCount=N;
 const e=new THREE.Scene(),o=smbProy(g,S0.v);e.add(o);smbDib(rt,e);g.dispose();o.material.dispose();return rt}
// lo que se ve en la pista: un rectángulo por sombra, con las cuatro puntas ya puestas en el mundo
function smbPiso(){const P={rt:new THREE.WebGLRenderTarget(SMBL,SMBL,{format:THREE.RedFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,stencilBuffer:false})},g=new THREE.BufferGeometry(),A=(k,z)=>{const a=new THREE.BufferAttribute(new Float32Array(SMBQ*4*z),z);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a};
 P.p=A('position',3);P.u=A('aU',3);const I=new Uint16Array(SMBQ*6);for(let i=0;i<SMBQ;i++)I.set([0,2,1,1,2,3].map(x=>x+i*4),i*6);g.setIndex(new THREE.BufferAttribute(I,1));
 const m=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uA:{value:P.rt.texture},uG:SMBH.g,uShN:{value:sun.shadow.map.depthTexture},uShF:{value:sunF.shadow.map.depthTexture},uShM:{value:SMU.m},uShG:{value:SMU.g},uShP:{value:SMU.n},uSom:{value:SOM.t},uSomB:{value:SOM.v},uSomH:{value:SOM.h}}),transparent:true,depthWrite:false,fog:true,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,side:THREE.DoubleSide,
  vertexShader:'attribute vec3 aU;varying vec3 vU;varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vU=aU;vW=position;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:SMBG+'uniform sampler2D uA,uSom;uniform vec4 uSomB,uSomH;uniform float uG;varying vec3 vU,vW;\n#include <fog_pars_fragment>\n'+`void main(){const float o=${(.6/SMBL).toFixed(6)};float s=0.;if(vU.z<0.){vec2 c=floor(vU.xy*8.)/8.,c0=c+1.5/${SMBL}.,c1=c+126.5/${SMBL}.;for(int i=0;i<12;i++){float q=float(i),r=sqrt((q+.5)/12.)*5.5/${SMBL}.,f=q*2.39996;s+=texture2D(uA,clamp(vU.xy+r*vec2(cos(f),sin(f)),c0,c1)).r;}s/=12.;}
 else s=.25*(texture2D(uA,vU.xy+vec2(o,o)).r+texture2D(uA,vU.xy+vec2(-o,o)).r+texture2D(uA,vU.xy+vec2(o,-o)).r+texture2D(uA,vU.xy-vec2(o,o)).r);if(s<.004)discard;
 float a;if(vU.z<0.){/* reflejo: de costado el asfalto brilla con el cielo, y donde lo tapa el auto ese brillo falta */float g=1.-abs(normalize(cameraPosition-vW).y),W=-vU.z,m=floor(W);/* mojado: la película de agua es un espejo (Fresnel); donde refleja al auto en lugar del cielo o los focos queda oscuro, y eso es lo que lo apoya */float F=.02+.98*pow(g,5.);
  a=1.-(1.-min(.85,s*(W-m-.1)*1.25*g*g*(.3+.7*g)))*(1.-min(.88,s*m*.01*F/(F+.045)));}
 else{if(uShP.x<1.01)s*=shLe(vW);if(uSomH.w>.5)s*=1.-texture2D(uSom,(vW.xz-uSomB.xy)*uSomB.zw).b;a=1.-pow(max(0.,1.-s*vU.z),uG);}\n#ifdef USE_FOG\n a*=1.-${NIEF};\n#endif\n gl_FragColor=vec4(0.,0.,0.,a);}`});
 P.o=new THREE.Mesh(g,m);P.o.frustumCulled=false;P.o.renderOrder=-2;P.o.visible=false;P.o.name='piso';scene.add(P.o);return P}
const SMBT={x:new Float32Array(4),y:new Float32Array(4),z:new Float32Array(4),e:new Float32Array(4)};
// las 4 lámparas que más iluminan un punto y la luz total: E baja con la distancia algo menos que la de una lámpara suelta, porque las torres reales apuntan a la pista
function smbFocos(F,x,y,z){const T=SMBT,e=T.e;e.fill(0);let s=0;for(let i=0;i<F.length;i+=3){const dx=F[i]-x,dz=F[i+2]-z,r=dx*dx+dz*dz;if(r>22500)continue;const h=Math.max(4,F[i+1]-y),v=h/Math.pow(h*h+r,1.2);s+=v;if(v<=e[3])continue;let j=3;while(j>0&&v>e[j-1]){T.x[j]=T.x[j-1];T.y[j]=T.y[j-1];T.z[j]=T.z[j-1];e[j]=e[j-1];j--}T.x[j]=F[i];T.y[j]=F[i+1];T.z[j]=F[i+2];e[j]=v}return s}
const _smL=[],_smR=[],_smO=(a,b)=>a._sd-b._sd,_smP=(a,b)=>a._sr-b._sr;let smbT=0;
/* arma las sombras del cuadro. De día: el sol, para los autos que no entran en la caja de cerca (en Baja, para todos). De noche: hasta 3 torres por auto.
   El peso de cada torre es lo que aporta de más que la que sigue: cuando una entra o sale de las elegidas vale cero, y no hay saltos */
function smbPlanas(dt){SMB.fT+=dt;if(!SMB.ok)return;SMB.pb=SMB.tv?1:clamp(SMB.pb+(player&&player.pitPh>0&&SMB.k===player?dt:-dt)*1.6,0,1);const P=SMB.pl,k0=SMB.kf,q=S.set.q;if(!k0||!trk||!karts.length||typeof SIM!=='undefined'&&SIM){if(P)P.o.visible=false;for(const k of karts)k.sN=false;return}
 const N=SMB.N,noche=!!trk.night&&!!trk.focos,F=trk.focos,nu=typeof CLI!=='undefined'&&CLI.u?CLI.u.nu.value:0,cer=typeof CLI!=='undefined'&&(CLI.sc||CLI.cs),ce=Math.sqrt(1-SUND.y*SUND.y),hl=(k0.m.T.len||5.4)/2+.35;
 cam.getWorldDirection(_sbF);const cx=cam.position.x,cz=cam.position.z,R2=noche?8100:14400;_smL.length=_smR.length=0;const nR=[3,2,1,0][q],mo=typeof CINE!=='undefined'?sstep(.10,.45,CINE.wet.value):0,pR=(noche?.46:.40+.34*SMBH.c.value)*(1-nu)*(1-mo)*(SMB.rk??1),pM=mo*(noche?.70:.92)*(SMB.rm??1);
 for(const k of karts){k.sN=false;if(!k.m||!k.m.g.visible)continue;const g=k.m.g.position;if(nR&&pR+pM>.03){const dx=g.x-cx,dz=g.z-cz,d=dx*dx+dz*dz;if(d<2500&&dx*_sbF.x+dz*_sbF.z>-6){k._sr=d;_smR.push(k)}}if(k===SMB.k)k.sN=true;else if(SMB.k){const X=FOU.n.value?FOX:_LX,Y=FOU.n.value?FOY:_LY,u=Math.abs(g.x*X.x+g.z*X.z-N.u),v=Math.abs(g.x*Y.x+g.y*Y.y+g.z*Y.z-N.v);k.sN=u<N.hx-hl&&v<N.hy-hl*SUND.y-.9*ce}
  if(!noche&&(k.sN||cer))continue;const dx=g.x-cx,dz=g.z-cz;k._sd=dx*dx+dz*dz;if(k._sd<R2&&dx*_sbF.x+dz*_sbF.z>-10)_smL.push(k)}
 // en la largada nadie se mueve: la lámina se rehace cada medio segundo
 const quieto=state==='countdown'||state==='paused';if(_smR.length>nR){_smR.sort(_smP);_smR.length=nR}if(!_smL.length&&!_smR.length){if(P)P.o.visible=false;return}const X=P||(SMB.pl=smbPiso());X.o.visible=true;smbT+=dt;if(quieto&&smbT<.5&&X.n===_smL.length&&X.cu===cam.position.x+cam.position.z)return;smbT=0;X.n=_smL.length;X.cu=cam.position.x+cam.position.z;
 const S0=smbSil(k0.m);if(X.ci!==k0.m.ci){for(const a of X.lt||[]){a.g.dispose();a.o.material.dispose()}X.ci=k0.m.ci;X.e=new THREE.Scene();X.lt=[smbLote(S0.c,S0.v,X.e,48),smbLote(S0.l,S0.v,X.e,128)]}
 _smL.sort(_smO);const b=S0.b,pp=X.p.array,uu=X.u.array,med=q>1;let nq=0,ng=0,nc=0,j=0;X.lt[0].n=X.lt[1].n=0;
 /* reflejo del auto en el asfalto seco: visto de costado el piso devuelve el cielo como un espejo muy áspero; delante del auto devuelve el auto, que es oscuro. Es la silueta proyectada desde la cámara
    espejada bajo el piso, tomada desde varios puntos: nítida contra la goma y cada vez más difusa. Es lo que más ata el auto al suelo cuando no hay sol */
 for(const k of _smR){if(k.off&&!k.asf)continue;/* solo el asfalto devuelve la silueta del auto */const B=X.lt[1],g=k.m.g,li=k.bY||0,ns=k._sr<220?[6,5,4][q]:3;if(nc>=32||B.n+ns>B.m)break;g.updateMatrix();const M=g.matrix.elements,wx=cx-M[12],wy=cam.position.y-M[13],wz=cz-M[14],x=M[0]*wx+M[1]*wy+M[2]*wz,z=M[8]*wx+M[9]*wy+M[10]*wz,d=Math.hypot(x,z)||1,y=Math.max(M[4]*wx+M[5]*wy+M[6]*wz,.2*d,.25),px=-z/d,pz=x/d;
  let x0=b[0],x1=b[1],z0=b[2],z1=b[3];{const h=b[4]+li,f=h/(y*.6+h);for(const e of[-.13*d,.13*d])for(const[a,c]of[[b[0],b[2]],[b[1],b[2]],[b[0],b[3]],[b[1],b[3]]]){const X1=a-(a-x-px*e)*f,Z1=c-(c-z-pz*e)*f;x0=Math.min(x0,X1);x1=Math.max(x1,X1);z0=Math.min(z0,Z1);z1=Math.max(z1,Z1)}}/* todas las muestras tienen que entrar en su casillero: la que se sale mancha el del auto de al lado */x0-=.15;x1+=.15;z0-=.15;z1+=.15;
  const tw=128,tx=(nc&7)*128,ty=512+(nc>>3)*128;nc++;const pa=2/SMBL,ax=(tw-4)*pa/(x1-x0),az=(tw-4)*pa/(z1-z0),ox=(tx+2)*pa-1-x0*ax,oz=(ty+2)*pa-1-z0*az,{L,E,Q,Z}=B;
  for(let i=0;i<ns;i++){const ni=B.n++,o=ni*4,u=(i+.5)/ns,la=((i*.618)%1-.5)*(.26-.17*mo)*d;L[o]=x+px*la;L[o+1]=y*(.6+.2*mo+(1.5-.6*mo)*u*u);L[o+2]=z+pz*la;L[o+3]=2;E[o]=ax;E[o+1]=az;E[o+2]=ox;E[o+3]=oz;smbEst(k,Q,o);Z[ni*2]=.9-.2*i/ns*4;Z[ni*2+1]=1/ns}
  const h=.012-li,u0=(tx+2)/SMBL,v0=(ty+2)/SMBL,du=(tw-4)/SMBL,fd=1-sstep(900,2400,k._sr),w=-(Math.round(pM*fd*100)+Math.min(1,pR*fd)*.8+.1)/* van dos pesos en un número: la parte entera es el reflejo mojado y los decimales el seco */;for(let c=0;c<4;c++){const qx=c&1?x1:x0,qz=c&2?z1:z0,o=(nq*4+c)*3;pp[o]=M[0]*qx+M[4]*h+M[8]*qz+M[12];pp[o+1]=M[1]*qx+M[5]*h+M[9]*qz+M[13];pp[o+2]=M[2]*qx+M[6]*h+M[10]*qz+M[14];uu[o]=u0+(c&1?du:0);uu[o+1]=v0+(c&2?du:0);uu[o+2]=w}nq++}
 for(const k of _smL){if(nq>=SMBQ-3)break;const cerca=j++<(med?1:2),B=X.lt[cerca?0:1],m=k.m,g=m.g;g.updateMatrix();const M=g.matrix.elements,li=k.bY||0;let nl=1,tot=1;
  if(noche){if(trk.tun&&k.idx>=trk.tun[0]&&k.idx<=trk.tun[1])continue;tot=smbFocos(F,g.position.x,g.position.y,g.position.z);nl=cerca&&j<2?3:2;if(!tot)continue}
  for(let s=0;s<nl&&nq<SMBQ;s++){let lx,ly,lz,w,la=0;if(noche){w=(SMBT.e[s]-SMBT.e[nl])/tot;if(w<.02)continue;w*=.9*(1-.35*nu)*(k===player?1-SMB.pb:1);lx=SMBT.x[s]-M[12];ly=SMBT.y[s]-M[13];lz=SMBT.z[s]-M[14];la=1}else{lx=SUND.x;ly=SUND.y;lz=SUND.z;w=(1-SMBH.c.value)*SHK*(1-nu)}
   // la luz, en el sistema del auto: así la sombra también sigue la pendiente de la pista
   const x=M[0]*lx+M[1]*ly+M[2]*lz,y=M[4]*lx+M[5]*ly+M[6]*lz,z=M[8]*lx+M[9]*ly+M[10]*lz;if(y<(la?2:.07))continue;
   // rectángulo que ocupa: el contorno del auto y el mismo contorno corrido por la altura
   let x0=b[0],x1=b[1],z0=b[2],z1=b[3];{const h=b[4]+li,f=h/(la?Math.max(.5,y+li-h):y);for(const[a,c]of[[b[0],b[2]],[b[1],b[2]],[b[0],b[3]],[b[1],b[3]]]){const X1=la?a+(a-x)*f:a-x*f,Z1=la?c+(c-z)*f:c-z*f;x0=Math.min(x0,X1);x1=Math.max(x1,X1);z0=Math.min(z0,Z1);z1=Math.max(z1,Z1)}}x0-=.12;x1+=.12;z0-=.12;z1+=.12;
   const gr=(cerca||k._sd<900&&!noche)&&ng<8;let tx,ty,tw;if(gr){tw=256;tx=(ng&3)*256;ty=(ng>>2)*256;ng++}else{if(nc>=32)break;tw=128;tx=(nc&7)*128;ty=512+(nc>>3)*128;nc++}
   const pa=2/SMBL,ax=(tw-4)*pa/(x1-x0),az=(tw-4)*pa/(z1-z0),ox=(tx+2)*pa-1-x0*ax,oz=(ty+2)*pa-1-z0*az,ns=la?cerca?[5,4,3,3][q]:2:1;if(B.n+ns>B.m)break;const{L,E,Q,Z}=B;
   for(let i=0;i<ns;i++){const ni=B.n++,o=ni*4,r=la&&ns>1?1.7*Math.sqrt((i+.5)/ns):0,f=i*2.39996+s;L[o]=x+r*Math.cos(f);L[o+1]=y;L[o+2]=z+r*Math.sin(f);L[o+3]=la;E[o]=ax;E[o+1]=az;E[o+2]=ox;E[o+3]=oz;smbEst(k,Q,o);Z[ni*2]=.9-.2*i;Z[ni*2+1]=1/ns}
   const h=.012-li,u0=(tx+2)/SMBL,v0=(ty+2)/SMBL,du=(tw-4)/SMBL;for(let c=0;c<4;c++){const px=c&1?x1:x0,pz=c&2?z1:z0,o=(nq*4+c)*3;pp[o]=M[0]*px+M[4]*h+M[8]*pz+M[12];pp[o+1]=M[1]*px+M[5]*h+M[9]*pz+M[13];pp[o+2]=M[2]*px+M[6]*h+M[10]*pz+M[14];uu[o]=u0+(c&1?du:0);uu[o+1]=v0+(c&2?du:0);uu[o+2]=w}nq++}}
 X.o.geometry.setDrawRange(0,nq*6);if(!nq){X.o.visible=false;return}for(const a of X.lt){a.g.instanceCount=a.n;a.o.visible=a.n>0;for(const c of a.at)c.needsUpdate=true}X.p.needsUpdate=X.u.needsUpdate=true;smbDib(X.rt,X.e)}
// al armar la carrera: la malla con que los rivales hacen sombra en el mapa de cerca
function smbCarrera(){SMB.sucia=true;SMB.hay=false;if(SMB.riv){SMB.riv.geometry.dispose();SMB.riv.material.dispose();SMB.riv.customDepthMaterial.dispose();SMB.riv=null}if(!SMB.ok||typeof SIM!=='undefined'&&SIM)return;
 const k=karts.find(k=>k!==player&&k.m);if(!k||S.set.q>2)return;const g=smbGeo(smbMalla(k.m)),n=karts.length;smbIns(g,'iP',n,4);const uV={value:smbPiv(k.m)},m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
 m.onBeforeCompile=s=>{s.uniforms.uV=uV;s.vertexShader=SMBV+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=smbHay()?smbPos(position):vec3(0.,-1e4,0.);')};m.customProgramCacheKey=()=>'smbriv';
 const o=SMB.riv=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),n);o.customDepthMaterial=m;o.castShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.userData.max=n;o.count=0}
// mancha de contacto: la oclusión real. Al sol solo quita la luz del cielo (es suave); en la sombra y bajo el piso del auto quita todo
/* El mapa de sombra necesita un margen para no ensuciar la carrocería, y en el pie de la goma ese margen dejaba pasar una raya de sol: el auto parecía flotar. Acá la sombra
   de cada goma sobre el piso se calcula exacta, sin mapa: ¿el rayo que va de este punto al sol cruza el cilindro de la rueda? (sm: la mitad del auto en que está el punto) */
const SMBRU=`uniform vec3 uSoD;uniform vec4 uRuA,uRuB;varying highp vec2 vPl;varying highp vec3 vSl;
float smbRue(){vec4 W=vPl.y>(uRuA.y+uRuB.y)*.5?uRuA:uRuB;highp float sx=vPl.x<0.?-1.:1.,x=vPl.x-sx*W.x,z=vPl.y-W.y,y0=.004-W.z,a=vSl.y*vSl.y+vSl.z*vSl.z,b=y0*vSl.y+z*vSl.z,c=y0*y0+z*z-W.z*W.z,d=b*b-a*c;if(d<=0.)return 0.;
 highp float q=sqrt(d),t2=(q-b)/a;if(t2<=0.)return 0.;highp float t1=max((-q-b)/a,0.),u=x+vSl.x*t1,v=x+vSl.x*t2;return smoothstep(-.012,.012,min(max(u,v),W.w)-max(min(u,v),-W.w))*smoothstep(0.,.0016,d)*(1.-smoothstep(.04,.12,t1));}/* más lejos ya alcanza el mapa */
`;
function smbFoot(m,T){if(!SMB.ok)return;m.color.setRGB(0,0,0);const sz=m.userData.sz,rx=T.rx||T.fx,h=(w,d)=>(w||d)*.5-.012,uA={value:new THREE.Vector4(T.fx,T.fz,T.fr,h(T.twF,.13))},uB={value:new THREE.Vector4(rx,T.rz,T.rr,h(T.twR,.19))},uZ={value:new THREE.Vector2(sz[0],sz[1])};const f=function(s){Object.assign(s.uniforms,{uSoD:{value:SMU.d},uRuA:uA,uRuB:uB,uSzP:uZ,uG:SMBH.g,uCi:SMBH.c,uShN:{value:sun.shadow.map.depthTexture},uShF:{value:sunF.shadow.map.depthTexture},uShM:{value:SMU.m},uShG:{value:SMU.g},uShP:{value:SMU.n},uSom:{value:SOM.t},uSomB:{value:SOM.v},uSomH:{value:SOM.h}});
  s.vertexShader='varying vec3 vFw;uniform vec3 uSoD;uniform vec2 uSzP;varying highp vec2 vPl;varying highp vec3 vSl;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFw=(modelMatrix*vec4(transformed,1.)).xyz;vPl=vec2(position.x*uSzP.x,-position.y*uSzP.y);{vec3 q=(vec4(uSoD,0.)*modelMatrix).xyz;vSl=normalize(vec3(q.x/uSzP.x,q.z,-q.y/uSzP.y));}');
  s.fragmentShader='varying vec3 vFw;uniform float uG,uCi;uniform sampler2D uSom;uniform vec4 uSomB,uSomH;\n'+SMBG+SMBRU+`/* los últimos centímetros detrás del apoyo: ahí la goma está a milímetros del piso y no llega luz de ningún lado. El mapa de sombras no distingue un espacio tan fino y dejaba
 una franja clara justo debajo de la goma */
float smbPe(){vec2 a=abs(vec2(abs(vPl.x)-uRuA.x,vPl.y-uRuA.y)),b=abs(vec2(abs(vPl.x)-uRuB.x,vPl.y-uRuB.y));a.y/=.24*sqrt(uRuA.z);b.y/=.24*sqrt(uRuB.z);a.y*=a.y;b.y*=b.y;return max((1.-smoothstep(uRuA.w-.005,uRuA.w+.05,a.x))*exp(-a.y*a.y*a.y),(1.-smoothstep(uRuB.w-.005,uRuB.w+.05,b.x))*exp(-b.y*b.y*b.y));}
`+s.fragmentShader.replace('#include <map_fragment>',`{vec2 e=min(vUv,1.-vUv);float ao=min(1.,texture2D(map,vUv).r*1.02)*smoothstep(0.,.14,min(e.x,e.y*1.6)),s=uShP.x>.5&&uShP.x<1.99?min(mix(shCe(vFw),1.,max(0.,uShP.x-1.)),shLe(vFw)):1.;if(uSomH.w>.5)s*=1.-texture2D(uSom,(vFw.xz-uSomB.xy)*uSomB.zw).b;float s2=uShP.x>.5&&uShP.x<1.99&&vSl.y>.05?s*(1.-smbRue()*smoothstep(.90,.955,opacity)/* en el aire ya no hay contacto */*(1.-max(0.,uShP.x-1.))):s,f=mix(uCi,1.,smoothstep(.55,.97,ao)),D=1.-f,l=${(1-SHK).toFixed(2)}*D,r=((f+l)*(1.-ao)+(D-l)*s2)/(f+l+(D-l)*s);diffuseColor.a*=1.-pow(max(r,0.),uG);diffuseColor.a=mix(diffuseColor.a,1.,.93*smbPe()*smoothstep(.90,.955,opacity));}`)};
 m.onBeforeCompile=f;m.customProgramCacheKey=()=>'smbfoot3'}
/* la mancha bajo el auto cuando le falta media ala, el alerón o la trompa: una por estado, la primera vez que hace falta */
function smbRota(m,e){const f=m.g.getObjectByName('foot');if(!f)return;const b=f.userData.b0||(f.userData.b0=f.material),q=e>8?e:(pzL(e)>1?1:0)+(pzD(e)>1?2:0);if(!q||!b._ao||b._ao===1||typeof SIM!=='undefined'&&SIM){f.material=b;return}
 const V=b._var||(b._var={});if(!V[q])try{const v=b.clone();v.onBeforeCompile=b.onBeforeCompile;v.customProgramCacheKey=b.customProgramCacheKey;v._ao=smbPie(m,b.userData.sz,7+smbAla(e),64);v.map=v._ao.texture;V[q]=v}catch(x){V[q]=b}f.material=V[q]}
function smbPone(m){if(!SMB.ok||typeof SIM!=='undefined'&&SIM)return;const f=m.g.getObjectByName('foot');if(!f||f.material._ao)return;const c=f.material,t=c.map;try{const rt=smbPie(m,c.userData.sz);c._ao=rt;c.map=rt.texture;if(t)t.dispose()}catch(e){c._ao=1;c.onBeforeCompile=THREE.Material.prototype.onBeforeCompile;delete c.customProgramCacheKey;c.opacity=.8;c.needsUpdate=true;if(window.errNote)errNote(e,'sombra')}}
