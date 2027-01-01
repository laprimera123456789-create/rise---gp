'use strict';
/* ================= Ultra: espejo de agua, brillo de las luces y revelado =================
   Tres piezas que trabajan sobre el cuadro ya armado:
   · espejo: con la pista mojada, lo que está parado alrededor (cielo, árboles, muros, tribunas, luces) se dibuja otra vez en chico, visto desde abajo
     del asfalto. El piso lee ese espejo: nítido en los charcos y estirado hacia abajo en la película de agua, como en la ruta de verdad
   · brillo: la pantalla se copia y lo muy claro (luces, carteles encendidos) se desparrama en una cadena de tamaños chicos
   · revelado: contraste, tinte de sombras y luces, saturación y viñeta según la hora y el clima; al final, un grano mínimo para que los degradés no hagan escalones */
const TOPE={nit:.30,on:true,ly:10,t0:null,
 // revelado: S = contraste, sat = saturación, som/luz = tinte de sombras y de luces, neg = piso del negro, vi = viñeta, br = brillo, um = desde qué claridad brilla
 rev:{dia:{S:.26,sat:1.03,som:[.97,1,1.05],luz:[1.015,1,.98],vi:.14,br:.22,um:.94},/* nublado y seco: gris apenas cálido, poco color */nub:{S:.26,sat:.93,som:[1,.985,.965],luz:[1.015,.99,.975],vi:.14,br:.22,um:.94},llu:{S:.22,sat:.84,som:[.97,1,1.04],luz:[1.01,1,.99],vi:.22,br:.55,um:.80},
  noc:{S:.34,sat:1.08,som:[.96,.99,1.06],luz:[1.01,1,.99],vi:.24,br:.86,um:.86},tar:{S:.30,sat:1.06,som:[.96,.99,1.07],luz:[1.05,1.005,.94],vi:.20,br:.40,um:.86}},
 u:{ch:{value:(()=>{const t=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1,THREE.RGBAFormat);t.needsUpdate=true;return t})()/* gris parejo hasta que baja la foto de los charcos */},a:{value:new THREE.Vector4(.95,.86,.62,.05)},m:{value:new THREE.Matrix4()},t:{value:null},v:{value:null},k:{value:0},ti:{value:0}}};
/* ---- pasadas de pantalla completa ---- */
const TPF={cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),geo:new THREE.BufferGeometry()};
TPF.geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
function topePase(fs,un){const m=new THREE.ShaderMaterial({uniforms:un,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,vertexShader:'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs}),q=new THREE.Mesh(TPF.geo,m),s=new THREE.Scene();q.frustumCulled=false;s.add(q);s.autoUpdate=false;return{m,s,u:m.uniforms}}
function topePinta(p,rt){R.setRenderTarget(rt);R.render(p.s,TPF.cam)}
const topeRT=(w,h,o)=>{const r=new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),Object.assign({minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.HalfFloatType,depthBuffer:false,stencilBuffer:false},o));return r};
/* ---- espejo del piso ---- */
// de color de pantalla a luz: la inversa de la curva de tono, para que una lámpara siga siendo mucho más clara que el cielo y deje su estela larga
const TINV='vec3 tInv(vec3 s){s=min(s,vec3(.985));return s*(.539+s*(-.5752+s*.2264))/(1.0128-s);}';
const TESP={c:new THREE.PerspectiveCamera(),p:new THREE.Vector3(),n:new THREE.Vector3(),q:new THREE.Vector3(),v:new THREE.Vector3(),d:new THREE.Vector3(),cc:new THREE.Color(),b:new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)};
// qué entra en el espejo: lo que está parado y se ve de lejos. Afuera queda todo lo que es piso, los autos (tienen su propio reflejo) y las cositas chicas
function topeMarca(){/* piso mojado: con los proyectores encima devuelve más luz que bajo un cielo nublado */const nk=trk.night,fR=trk.focR;TOPE.u.a.value.set(fR?1.7:nk?1.25:1.12,.86,fR?.92:nk?.8:.62,fR?.075:nk?.06:.10);const v=new THREE.Vector3(),nm=new THREE.Matrix3(),K=new Set(karts.map(k=>k.m.g));let n=0;
 const mira=o=>{if(K.has(o))return;if(o.isLight)o.layers.enable(TOPE.ly);else if(o.material&&(o.isMesh||o.isPoints||o.isSprite)){const m=[].concat(o.material)[0],g=o.geometry;let ok=!m.userData.cine&&!o.userData.sinEspejo&&!/apoyo|piso|banquina/.test(o.name||'');
   if(ok&&o.isMesh&&g&&g.attributes.position&&!g.isInstancedBufferGeometry&&!o.isInstancedMesh&&o!==sky){const N=g.attributes.normal,P=g.attributes.position;if(!P.count||m.transparent&&m.blending!==THREE.AdditiveBlending&&!o.userData.siEspejo)ok=false;
     else if(N&&m.userData.pk!=='grass'){let a=0,c=0;const st=Math.max(1,N.count/240|0);nm.getNormalMatrix(o.matrixWorld);for(let i=0;i<N.count;i+=st){v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();a+=Math.abs(v.y);c++}if(a/c>.93)ok=false}
     if(ok){if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<1.6)ok=false}}
   if(ok&&(m.isShaderMaterial&&o.isInstancedMesh))ok=false;
   if(ok){o.layers.enable(TOPE.ly);n++}else o.layers.disable(TOPE.ly)}
  for(const h of o.children)mira(h)};
 mira(scene);TOPE.nEsp=n;TOPE.t0=trk;TOPE.nk=karts.length}
// el plano sale de la altura real de la pista entre la cámara y 80 m adelante (recta de mínimos cuadrados, con más peso cerca)
function topePlano(n,p){const t=trk,c=cam.position,f=TESP.d;cam.getWorldDirection(f);f.y=0;f.normalize();const k=player||karts[0];let i=k?k.idx:0;const s=f.x*t.tx[i]+f.z*t.tz[i]<0?-1:1;let S=0,X=0,Y=0,XX=0,XY=0;
 for(let j=-6;j<54;j++){const q=((i+s*j)%t.N+t.N)%t.N,x=(t.px[q]-c.x)*f.x+(t.pz[q]-c.z)*f.z,y=t.E(t.px[q],t.pz[q]),w=1/(1+Math.max(0,x)*.03);S+=w;X+=w*x;Y+=w*y;XX+=w*x*x;XY+=w*x*y}
 const d=S*XX-X*X,b=d>1e-3?Math.max(-.2,Math.min(.2,(S*XY-X*Y)/d)):0,a=(Y-b*X)/S;n.set(-b*f.x,1,-b*f.z).normalize();p.set(c.x,a,c.z)}
function topeEspejo(W,H){const T=TOPE,E=TESP;if(T.t0!==trk||T.nk!==karts.length)topeMarca();const w=Math.max(256,Math.round(W*T.esc)),h=Math.max(144,Math.round(H*T.esc));
 if(!E.rt||E.rt.width!==w||E.rt.height!==h){if(E.rt){E.rt.dispose();E.rv.dispose()}E.rt=topeRT(w,h,{type:THREE.UnsignedByteType,encoding:THREE.sRGBEncoding,depthBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});E.rv=topeRT(w>>1,h>>1);T.u.t.value=E.rt.texture;T.u.v.value=E.rv.texture}
 if(!E.bl)E.bl=topePase(`uniform sampler2D tD;uniform float uE,uS;varying vec2 vU;${TINV}
  void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<17;i++){float t=(float(i)-8.)/8.,s=t*abs(t),k=exp(-t*t*2.2);c+=tInv(textureLod(tD,vU+vec2(0.,s*uS),1.4+abs(t)*2.2).rgb)*k;w+=k;}gl_FragColor=vec4(c/w*uE,1.);}`,{tD:{value:null},uE:{value:1},uS:{value:.17}});
 const c=E.c,n=E.n,p=E.p,v=E.v;topePlano(n,p);const lado=v.copy(cam.position).sub(p).dot(n);if(lado<.05){T.u.k.value=0;return}
 // cámara espejada: la posición, la mira y el "arriba" se dan vuelta respecto del plano de la pista
 c.position.copy(cam.position).addScaledVector(n,-2*lado);c.up.setFromMatrixColumn(cam.matrixWorld,1).reflect(n);cam.getWorldDirection(E.q).reflect(n);c.lookAt(v.copy(c.position).add(E.q));c.layers.set(T.ly);
 c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);c.near=cam.near;c.far=cam.far;c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();
 T.u.m.value.copy(E.b).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
 // plano cercano inclinado: lo que queda por debajo de la pista no tapa el reflejo (Lengyel, 2005)
 {const P=E.pl||(E.pl=new THREE.Plane()),k=E.k4||(E.k4=new THREE.Vector4()),q=E.q4||(E.q4=new THREE.Vector4()),m=c.projectionMatrix.elements;P.setFromNormalAndCoplanarPoint(n,v.copy(p).addScaledVector(n,-.25)).applyMatrix4(c.matrixWorldInverse);k.set(P.normal.x,P.normal.y,P.normal.z,P.constant);
  q.set((Math.sign(k.x)+m[8])/m[0],(Math.sign(k.y)+m[9])/m[5],-1,(1+m[10])/m[14]);k.multiplyScalar(2/k.dot(q));m[2]=k.x;m[6]=k.y;m[10]=k.z+1;m[14]=k.w}
 const au=scene.autoUpdate,su=R.shadowMap.autoUpdate,nu=R.shadowMap.needsUpdate,V=[];scene.updateMatrixWorld();for(const k of karts){V.push(k.m.g.visible);k.m.g.visible=false}
 try{scene.autoUpdate=false;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false;E.rt.scissorTest=true;const y=Math.min(h,Math.ceil(h*T.alto));E.rt.scissor.set(0,0,w,y);R.setRenderTarget(E.rt);R.getClearColor(E.cc);const ca=R.getClearAlpha();if(scene.fog)R.setClearColor(scene.fog.color,1);R.clear();R.setClearColor(E.cc,ca);T.r0(scene,c)}
 finally{scene.autoUpdate=au;R.shadowMap.autoUpdate=su;R.shadowMap.needsUpdate=nu;karts.forEach((k,i)=>k.m.g.visible=V[i])}
 E.bl.u.tD.value=E.rt.texture;E.bl.u.uE.value=.6/R.toneMappingExposure;T.u.ti.value=.6/R.toneMappingExposure;topePinta(E.bl,E.rv);R.setRenderTarget(null);T.u.k.value=1}
TOPE.esc=.34;TOPE.alto=.8;
/* ---- brillo y revelado ---- */
const TREV={n:[],t:null};
function topeCopia(W,H,mip){const gl=R.getContext();let t=TREV.t;if(!t||t.image.width!==W||t.image.height!==H){if(t)t.dispose();t=TREV.t=new THREE.DataTexture(null,W,H,THREE.RGBAFormat);/* el alfa trae la distancia (barrido.js) */t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;R.initTexture(t);t.niv=-1}
 if(R.getRenderTarget())R.setRenderTarget(null);if(GL2)gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH,gl.STENCIL]);/* la profundidad no se usa más: que el chip del celular no la guarde en memoria */R.state.bindTexture(gl.TEXTURE_2D,R.properties.get(t).__webglTexture);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H);
 /* para el barrido por velocidad hacen falta dos copias más chicas */if(GL2){const v=mip?2:0;if(t.niv!==v){t.niv=v;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,v);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,v?gl.LINEAR_MIPMAP_NEAREST:gl.LINEAR)}if(v)gl.generateMipmap(gl.TEXTURE_2D)}
 R.state.unbindTexture();return t}
function topeArma(W,H){const T=TREV;if(T.W===W&&T.H===H)return;T.W=W;T.H=H;for(const r of T.n){r.d.dispose();if(r.s)r.s.dispose()}T.n=[];for(let i=0;i<5;i++){const e=4<<i,w=Math.ceil(W/e),h=Math.ceil(H/e);T.n.push({d:topeRT(w,h),s:i<4?topeRT(w,h):null,w,h})}
 if(T.a)return;const q={tD:{value:null},uP:{value:new THREE.Vector2()}};
 // lo claro: el canal más alto manda (así una luz roja brilla igual que una blanca) y se promedia con menos peso para lo muy claro, que si no titila
 T.a=topePase(`uniform sampler2D tD;uniform vec2 uP;uniform float uU;varying vec2 vU;uniform float uCh;vec4 q(vec2 o){vec4 s=texture2D(tD,vU+o*uP,-16.);vec3 c=s.rgb;float m=max(c.r,max(c.g,c.b)),a=uCh*(1.-step(.022,s.a));/* chapa del auto (guarda distancia 0): una chapa roja o blanca bien iluminada no es una lámpara, sólo brillan sus reflejos casi blancos */m=mix(m,m*.2+.8*dot(c,vec3(.2126,.7152,.0722)),a);float k=max(0.,m-mix(uU,.95,a))/(1.02-uU);c*=k*k*(1.+3.*k*k);float w=1./(1.+max(c.r,max(c.g,c.b))*.5);return vec4(c*w,w);}
  void main(){vec4 s=q(vec2(-1.,-1.))+q(vec2(1.,-1.))+q(vec2(-1.,1.))+q(vec2(1.,1.));gl_FragColor=vec4(s.rgb/s.a,1.);}`,Object.assign({uU:{value:.8},uCh:{value:0}},q));
 T.b=topePase('uniform sampler2D tD;uniform vec2 uP;varying vec2 vU;void main(){vec3 c=texture2D(tD,vU).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=texture2D(tD,vU+o*uP).rgb;}gl_FragColor=vec4(c*.125,1.);}',{tD:{value:null},uP:{value:new THREE.Vector2()}});
 T.c=topePase(`uniform sampler2D tD,tA;uniform vec2 uP;uniform float uK;varying vec2 vU;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){float a=float(i)*1.5707963;vec2 d=vec2(cos(a),sin(a));c+=texture2D(tD,vU+d*uP*2.).rgb;c+=texture2D(tD,vU+vec2(d.x-d.y,d.x+d.y)*uP).rgb*2.;}gl_FragColor=vec4(texture2D(tA,vU).rgb+c/12.*uK,1.);}`,{tD:{value:null},tA:{value:null},uP:{value:new THREE.Vector2()},uK:{value:1}});
 T.f=topePase(`uniform sampler2D tD,tB;${BRDG}
  uniform vec3 uSo,uLu;uniform float uS,uSa,uV,uB,uAs,uT;uniform vec3 uNi;varying vec2 vU;
  void main(){vec3 c=barrido(texture2D(tD,vU),vU),b=texture2D(tB,vU).rgb*uB;
   /* afilado: cada punto se separa un poco de sus cuatro vecinos. En un borde fuerte o en lo que ya está en negro o en blanco casi no actúa: así no aparecen filos claros ni grano */
   if(uNi.z>0.&&brN<8.){vec3 x0=texture2D(tD,vU-vec2(uNi.x,0.)).rgb,x1=texture2D(tD,vU+vec2(uNi.x,0.)).rgb,y0=texture2D(tD,vU-vec2(0.,uNi.y)).rgb,y1=texture2D(tD,vU+vec2(0.,uNi.y)).rgb,lo=min(c,min(min(x0,x1),min(y0,y1))),hi=max(c,max(max(x0,x1),max(y0,y1)));
    float k=uNi.z*(1.-smoothstep(1.5,8.,brN))*sqrt(clamp(min(lo.g,1.-hi.g)/max(hi.g,.02),0.,1.));c=clamp((c-(x0+x1+y0+y1)*.25*k)/(1.-k),lo*.85,mix(hi,vec3(1.),.10));}b=b/(1.+b*.35);c=1.-(1.-c)*max(vec3(0.),1.-b);
   float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,c*c*(3.-2.*c),uS);{float ro=clamp((c.r-max(c.g,c.b))*2.4,0.,1.);c=mix(vec3(l=dot(c,vec3(.2126,.7152,.0722))),c,mix(uSa,max(1.04,uSa),ro));}c*=mix(uSo,uLu,smoothstep(.04,.62,l));
   vec2 d=(vU-.5)*vec2(uAs,1.)/length(vec2(uAs,1.))*2.;c*=1.-uV*smoothstep(.35,1.15,dot(d,d));
   float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uT,vec2(.06711056,.00583715))));gl_FragColor=vec4(c+(n-.5)/200.,1.);}`,{tD:{value:null},tB:{value:null},uSo:{value:new THREE.Vector3(1,1,1)},uLu:{value:new THREE.Vector3(1,1,1)},uS:{value:0},uSa:{value:1},uV:{value:0},uB:{value:0},uAs:{value:1.8},uT:{value:0},uNi:{value:new THREE.Vector3()},...BRD.u})}
// mezcla de reveladores: hora de la pista y cuánta lluvia hay ahora
function topeRev(){const r=TOPE.rev,a=trk&&trk.night?r.noc:trk&&trk.tod===2?r.tar:trk&&trk.oc?r.nub:r.dia,n=CLI.u.nu.value*(trk&&trk.night?.45:1),b=r.llu,m=(x,y)=>x+(y-x)*n,o=TOPE.act||(TOPE.act={som:[],luz:[]});for(const k of['S','sat','vi','br','um'])o[k]=m(a[k],b[k]);for(let i=0;i<3;i++){o.som[i]=m(a.som[i],b.som[i]);o.luz[i]=m(a.luz[i],b.luz[i])}return o}
function topeRevela(W,H){topeArma(W,H);const T=TREV,o=topeRev(),t=topeCopia(W,H,BRD.act),L=T.n;if(BRD.act)brdMapa(t,W,H);
 T.a.u.tD.value=t;T.a.u.uP.value.set(1/W,1/H);T.a.u.uU.value=o.um;T.a.u.uCh.value=1;/* la marca de la chapa viaja siempre en el alfa, esté o no prendido el desenfoque por velocidad */topePinta(T.a,L[0].d);
 for(let i=1;i<5;i++){T.b.u.tD.value=L[i-1].d.texture;T.b.u.uP.value.set(1/L[i-1].w,1/L[i-1].h);topePinta(T.b,L[i].d)}
 for(let i=3;i>=0;i--){const q=i===3?L[4].d:L[i+1].s;T.c.u.tD.value=q.texture;T.c.u.tA.value=L[i].d.texture;T.c.u.uP.value.set(.5/L[i+1].w,.5/L[i+1].h);T.c.u.uK.value=[.9,1,1.1,1.2][i];topePinta(T.c,L[i].s)}
 const u=T.f.u;u.tD.value=t;u.tB.value=L[0].s.texture;u.uSo.value.fromArray(o.som);u.uLu.value.fromArray(o.luz);u.uS.value=o.S;u.uSa.value=o.sat;u.uV.value=o.vi;u.uB.value=o.br;u.uAs.value=W/H;u.uNi.value.set(1/W,1/H,TOPE.nit*(1+.9*(1-(typeof dynS!=='undefined'?dynS:1))));u.uT.value=(u.uT.value+7.31)%97;topePinta(T.f,null)}

/* ---- niebla: la atmósfera se come la luz de a poco y para siempre (exponencial). La del juego era una rampa: nada, y de golpe todo ----
   Con fogNear negativo la niebla pasa a ser exponencial: arranca a -fogNear metros y cada fogFar metros deja pasar el 37 % */
const NIE={hor:[.507,.519,.538],/* color del horizonte de la foto de tormenta */tin:[[1.30,1.285,1.27],[1.38,1.38,1.385],[.90,.865,.89],[.27,.32,.43]],/* mañana, día, atardecer, noche */lz:{value:new THREE.Color(1,1,1)},t:{value:(()=>{const t=new THREE.DataTexture(new Uint8Array([138,140,143]),1,1,THREE.RGBFormat);t.needsUpdate=true;return t})()},p:{value:new THREE.Vector3(.27,.42,.92)},/* gris medio, contraste de las nubes, luz arriba */L:[130,1500]};
/* en Ultra manda siempre; en las demás calidades, desde que se nubla (con el cielo limpio queda la bruma de siempre) */
function topeNiebla(){const f=scene.fog;if(!f||f.n0===undefined)return;const U=cineOn()&&TOPE.on;if(!U&&!(CLI.u.nu.value>0)){if(f.tp){f.tp=0;f.near=f.n0;f.far=f.f0;f.color.copy(f.c0);f.mv=false}return}
 const n=CLI.u.nu.value,ag=CLI.vll,q0=NIE.tin[trk&&trk.night?3:trk?trk.tod|0:1],kt=trk&&trk.night?1:1-.21*sstep(.6,1,ag)/* llovizna: cielo claro y parejo; tormenta: se cierra */,q=NIE.q||(NIE.q=[1,1,1]),s=n*n*(3-2*n);for(let i=0;i<3;i++)q[i]=q0[i]*kt;f.tp=1;f.near=-lerp(60,12,s);f.far=Math.exp(lerp(Math.log(U?NIE.L[1]:9000),Math.log(lerp(420,NIE.L[0],Math.min(1,ag*1.1))),s));
 const c=f.c0;f.color.setRGB(lerp(c.r,NIE.hor[0]*q[0],s),lerp(c.g,NIE.hor[1]*q[1],s),lerp(c.b,NIE.hor[2]*q[2],s));NIE.lz.value.setRGB(q[0],q[1],q[2]).convertSRGBToLinear();
 CLI.u.sky.value.copy(f.color).convertSRGBToLinear();if(typeof HU!=='undefined'){HU.uHh.value.copy(f.color);if(s>.02){const k=lerp(HU.uHb.value.y,1/f.far,s);HU.uHb.value.set(lerp(HU.uHb.value.x,k,s),k,lerp(HU.uHb.value.z,k,s))}}}

/* ---- luces traseras sobre el piso: el brillo de una luz puntual en una superficie apenas rugosa ya sale alargado hacia la cámara, como en la ruta mojada.
   Hasta cinco autos, los más cercanos con la luz prendida ---- */
const LRN=5;TOPE.u.lr={value:Array.from({length:LRN},()=>new THREE.Vector4())};TOPE.u.ld={value:Array.from({length:LRN},()=>new THREE.Vector2())};
const LRPF=`uniform vec4 uLr[${LRN}];uniform vec2 uLd[${LRN}];
vec3 luzAutos(vec3 P,vec3 N,vec3 alb,float al,float mj){vec3 V=normalize(cameraPosition-P);float s=0.,df=0.,nv=max(dot(N,V),.03),a2=al*al;
 for(int i=0;i<${LRN};i++){if(uLr[i].w<=0.)continue;vec3 d=uLr[i].xyz-P;float r2=dot(d,d)+.03;vec3 l=d*inversesqrt(r2);float nl=max(dot(N,l),0.);vec3 h=normalize(l+V);float nh=max(dot(N,h),0.),vh=1.-max(dot(V,h),0.),q=nh*nh*(a2-1.)+1.;
  float e=uLr[i].w*smoothstep(-.02,.30,dot(-l.xz,-uLd[i]))/r2;/* mira hacia atrás */df+=e*nl;float f=vh*vh;s+=e*a2/(3.1416*q*q)*(.04+.96*f*f*vh)*min(1.,nl*8.)*.25/nv;}
 return vec3(1.,.045,.03)*(s*mix(.35,1.,mj)+0.)+alb*vec3(1.,.05,.03)*df*.3183;}
`;
function topeLuces(){const L=TOPE.u.lr.value,D=TOPE.u.ld.value,c=TOPE.lc||(TOPE.lc=[]);c.length=0;const I=EST.lu&&EST.lu.visible?EST.lu.geometry.instanceCount:0;if(I){const A=EST.lA.array,B=EST.lB.array;for(let i=0;i<I;i++)if(Math.round(A[i*4+3])===3){const x=A[i*4]-cam.position.x,z=A[i*4+2]-cam.position.z;c.push([x*x+z*z,i])}c.sort((a,b)=>a[0]-b[0]);
  for(let j=0;j<LRN;j++){const q=c[j];if(!q){L[j].w=0;continue}const i=q[1]*4;L[j].set(A[i],B[i+3]+A[i+1]+.02,A[i+2],B[i+2]*TOPE.lrI);D[j].set(B[i],B[i+1])}}else for(const v of L)v.w=0}
TOPE.lrI=5;

/* ---- vapor de las ruedas: la nube baja y blanda que arrastra cada rueda de atrás. Viaja con el auto (el velo de estela.js queda en la pista), gris como el cielo y sin hebras ---- */
const TVA={me:null,C:5,H:44,t:null},topeTv=()=>TVA.t||(TVA.t=estTex('vapor'));
function topeVapor(){const g=estQuad(),n=TVA.C*TVA.H,A=new Float32Array(n*4),I=new Float32Array(n),r=rng(919);for(let i=0;i<n;i++){const k=i%TVA.H;A.set([r(),r(),r(),(k+r()*.6)/TVA.H],i*4);I[i]=(i/TVA.H|0)+(k&1?.5:0)}
 g.setAttribute('sd',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iC',new THREE.InstancedBufferAttribute(I,1));g.instanceCount=n;const w=EST.ch.material.uniforms;
 return TVA.me=estMalla(g,new THREE.ShaderMaterial({uniforms:{uT:EST.ve.material.uniforms.uT,uP:w.uP,uH:w.uH,uR:w.uR,uS:w.uS,uC:w.uC,uG:w.uG,tN:{value:topeTv()},uA:{value:.62}},
  vertexShader:`attribute vec4 sd;attribute float iC;uniform float uT,uS,uA;uniform vec4 uP[${ESTC}],uH[${ESTC}],uG[${ESTC}],uR[2];varying vec2 vQ,vE;varying float vA,vY,vL;
   void main(){int c=int(floor(iC));float sg=fract(iC)<.25?-1.:1.;vec4 P=uP[c],H=uH[c],W=uR[1];float V=min(P.w,88.),k=smoothstep(9.,52.,V);if(H.z*k<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
    float u=fract(uT*(.9+1.5*k)+sd.w+sd.x*.21),x=sg*(W.x+.10+(.18+.75*sd.y)*u)+(sd.x-.5)*.45*(.3+u),y=.14+(.22+.62*sd.z)*u,z=W.z-.25-u*(1.9+1.7*k);
    vec3 l=vec3(x,y,z)*vec3(1.,uS,1.);mat2 M=mat2(H.y,-H.x,H.x,H.y);vec3 p=vec3(P.x,P.y+l.y+H.w*l.z,P.z);p.xz+=M*l.xz;vec4 mv=viewMatrix*vec4(p,1.);float d=-mv.z,s=uS*(.34+(.95+.55*sd.y)*u);
    vA=uA*H.z*uG[c].w*k*smoothstep(.02,.34,u)/* pegado a la goma va ralo: así se ve la rueda y dónde apoya */*pow(1.-u,.9)*smoothstep(.45,1.9,d);if(vA<.004||d<.35){gl_Position=vec4(2.,2.,2.,1.);return;}
    float a=sd.x*6.283+uT*(sd.y-.5)*1.6,ca=cos(a),sa=sin(a);vec2 q=position.xy;vE=q;vQ=(vec2(floor(sd.y*1.999),floor(sd.z*1.999))+mat2(ca,sa,-sa,ca)*q*.47+.5)*.5;vec2 o=q*s*vec2(1.25,.92);vY=(l.y+o.y)/uS;vL=q.y*.5+.5;mv.xy+=o;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D tN;uniform vec3 uC;varying vec2 vQ,vE;varying float vA,vY,vL;
   void main(){vec2 q=texture2D(tN,vQ).rg;float a=q.r*vA*(1.-smoothstep(.72,1.,dot(vE,vE)))*smoothstep(-.10,.20,vY);if(a<.004)discard;gl_FragColor=vec4(uC*mix(.60,1.16,q.g*.8+.2*vL),a);}`}),6.5)}
function topeAgua(){const n=[TVA.C,3,2,0][S.set.q];if(!n||S.set.q===0&&!(TOPE.on&&cineOn())||!EST.on||!EST.ch||!EST.ch.visible){if(TVA.me)TVA.me.visible=false;return}if(!TVA.me)topeVapor();if(TVA.me.parent!==scene)scene.add(TVA.me);TVA.me.visible=true;TVA.me.material.uniforms.uA.value=(S.set.q?.5:.72)*(1-.3*CINE.noche.value);TVA.me.geometry.instanceCount=Math.min(n,Math.max(1,EST.ch.geometry.instanceCount/ESTH|0))*TVA.H}

/* ---- enganches con el resto del juego ---- */
TOPE.esp=true;TOPE.r0=(s,c)=>R.render(s,c);
// lo que hay que bajar para una carrera con lluvia: charcos, nubes de tormenta y vapor
const topeFal=c=>S.set.q<3&&c&&c.clima>0&&!TOPE.ll,topePide=c=>TOPE.pr||(topeFal(c)?TOPE.pr=new Promise(r=>{const L=new THREE.TextureLoader();let n=2;const ya=()=>{if(--n===0){TOPE.ll=1;r()}};
 const t=L.load('tex/charcos.jpg',ya,undefined,()=>{TOPE.pr=null;ya()});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;TOPE.u.ch.value=t;
 L.load('tex/sky_lluvia.jpg',c=>{c.encoding=THREE.sRGBEncoding;c.wrapS=THREE.RepeatWrapping;c.minFilter=THREE.LinearMipmapLinearFilter;c.needsUpdate=true;NIE.t.value=c;ya()},undefined,()=>{TOPE.pr=null;ya()})}):Promise.resolve());
// un cuadro completo de Ultra: espejo, escena y revelado
function topeCuadro(w,h){if(!TOPE.on){R.render(scene,cam);return}if(Math.max(CINE.wet.value,CLI.af,CLI.pu)>.1&&TOPE.esp&&TOPE.ll)topeEspejo(w,h);else TOPE.u.k.value=0;brdAntes(w,h);R.render(scene,cam);TOPE.u.k.value=0;topeRevela(w,h)}
{const c0=cliCuadro;cliCuadro=function(){c0();topeNiebla();topeLuces()}}
{const c0=cineMoja;cineMoja=function(a){c0(a);topeAgua()}}

/* ---- piso mojado: charcos de borde irregular con el espejo nítido y, en el resto, película de agua con el espejo estirado ---- */
function topeAsf(sh){Object.assign(sh.uniforms,{uEsT:TOPE.u.t,uEsV:TOPE.u.v,uEsM:TOPE.u.m,uEsK:TOPE.u.k,uEsE:TOPE.u.ti,uCh:TOPE.u.ch,uEsA:TOPE.u.a,uLr:TOPE.u.lr,uLd:TOPE.u.ld,uAsT:ASFU});
 const ca=(k,a,b)=>{if(!sh[k].includes(a)){if(window.errNote)errNote(new Error(a.slice(0,60)),'piso');return}sh[k]=sh[k].replace(a,b)};
 ca('vertexShader','void main() {','#ifdef MOJA\nuniform mat4 uEsM;varying vec4 vEsP;\n#endif\nvoid main() {');
 ca('vertexShader','vSm=sm;','vSm=sm;\n#ifdef MOJA\nvEsP=uEsM*(modelMatrix*vec4(position,1.));\n#endif\n');
 ca('fragmentShader','float cRo=.86,','#ifdef MOJA\nuniform sampler2D uEsT,uEsV,uCh;uniform float uEsK,uEsE;uniform vec4 uEsA;varying vec4 vEsP;'+TINV+'\n#endif\nuniform vec3 uAsT;\n'+LRPF+'float cRo=.86,');
 ca('fragmentShader',"float lvl=cWt*1.05-.72+(mB-.5)*2.1+(mA-.5)*1.5+(mC-.5)*.55,film=smoothstep(0.,.5,cWt);cPu=smoothstep(.0,.42,lvl-h*.22);",
  "float mJ=texture2D(uCh,P*.0417,3.4).r,mK=texture2D(uCh,rt*P*.0149+.3,2.4).r/* borrosas a propósito: el contorno de un charco es suave */,lvl=cPz-uEsA.y+(mJ-.5)*1.2+(mK-.5)+(mB-.5)*.8-(h-.5)*.34,film=smoothstep(.02,.34,cWt),bri=smoothstep(.16,.66,cWt);/* húmedo: oscuro y mate, el agua está entre los granos. Con más agua se tapan los granos y recién ahí brilla */\n#ifdef PIANO\nlvl-=.9;/* el piano está levantado y escurre: no junta charcos */\n#endif\n#ifdef PINT\nlvl-=.35;\n#endif\ncPu=smoothstep(-.09,.26,lvl)/* el borde de un charco lo dibujan los granos, no es una línea */*smoothstep(0.,.35,cPz);film=max(film,cPu);");
 ca('fragmentShader','dry*=mix(1.,.36,film);cRo=mix(cRo,mix(cRo*.60,.10,cPu),film);dry=mix(dry,dry*.6+vec3(.001,.0014,.0018),cPu);cNx*=mix(1.,.10,cPu);',
  '\n#if defined(PINT)||defined(PIANO)\ndry*=mix(1.,.74,film);/* la pintura no es porosa: el agua casi no la oscurece */\n#else\ndry*=mix(1.,uEsA.z,film);\n#endif\ncRo=mix(cRo,mix(cRo*mix(.92,.62,bri),.14,cPu),film);dry=mix(dry,dry*.62,cPu);cNx*=mix(1.,.12,cPu);');
 ca('fragmentShader','if(somU<.99)rA=','if(uEsK<.5&&somU<.99)rA=');
 ca('fragmentShader','vec3 outgoingLight =','reflectedLight.directSpecular*=1.-uNu;\nvec3 outgoingLight =');
 ca('fragmentShader','#include <tonemapping_fragment>',`#ifdef MOJA
 if(uEsK>.5){float c=clamp(dot(normalize(vViewPosition),geometryNormal),0.,1.),f=1.-c;f*=f*f*f*f;float fi=max(cPu,smoothstep(.16,.66,cWt)),eb=uEsA.w*(1.-smoothstep(.20,.66,c));/* mirando casi derecho al piso el agua deja ver el fondo: ahí es oscura */
#if defined(PINT)||defined(PIANO)
eb*=.25;f*=.6;
#endif
vec2 u=vEsP.xy/vEsP.w+cNx*vec2(.010,.028)*(1.-.85*uEst);
  vec3 a=tInv(texture2D(uEsT,u).rgb)*uEsE,b=texture2D(uEsV,u).rgb;a*=min(1.,mix(1.15,2.4,uNo)/max(.001,max(a.r,max(a.g,a.b))));/* el reflejo de una luz nunca brilla más que la luz */b*=min(1.,mix(1.1,1.9,uNo)/max(.001,max(b.r,max(b.g,b.b))));/* una hilera de focos que se junta en el horizonte no puede encandilar más que cada foco */gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(b*uEsA.x,a,cPu),min(1.,eb+f)*fi*mix(.80,1.,cPu));}
#endif
gl_FragColor.rgb+=luzAutos(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,inverseTransformDirection(geometryNormal,viewMatrix),diffuseColor.rgb,mix(.46,mix(.22,.075,cPu),smoothstep(0.,.4,cWt)),cWt);
#include <tonemapping_fragment>`)}
// pasto y árboles con lluvia: más apagados y oliva
cineVerde=function(){const ag=Math.round((CLI.u.nu.value*.6+Math.min(1,CINE.wet.value*2)*.4)*10)/10;if(cineVe===ag&&cineVT===trk)return;cineVe=ag;cineVT=trk;for(const q in ARBM)ARBM[q].m.color.setRGB(1-.26*ag,1-.36*ag,1-.30*ag);
 scene.traverse(o=>{const m=o.material;if(!m||!m.userData)return;if(m.userData.moj){const c0=m.userData.c0||(m.userData.c0=m.color.clone());m.color.copy(c0).multiplyScalar(1-m.userData.moj*ag);return}if(m.userData.pk!=='grass')return;const c0=m.userData.c0||(m.userData.c0=m.color.clone()),U=m.userData.ol;m.color.copy(c0);if(ag){const l=c0.r*.2126+c0.g*.7152+c0.b*.0722;m.color.lerp(new THREE.Color(l*1.02,l*.98,l*.86),(U?.58:.40)*ag).multiplyScalar(1-(U?.34:.20)*ag)}})}
