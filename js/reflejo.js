/* reflejo.js — qué refleja de verdad cada parte del auto.
   Tres cosas deciden un reflejo, y las tres salen de datos medidos:
   - el material: un barniz, un plástico o un carbono laqueado devuelven de frente apenas el 4 o 5 % de la luz (índice 1,5 a 1,6) y el agua el 2 %; un metal, del 50 al 90 % y con su color
   - el ángulo: de refilón todos suben hasta espejar (Fresnel). Lo hace el sombreador con esos valores de frente
   - la luz de la hora: al mediodía el cielo es la quinta parte de lo que ilumina el sol; a la tardecita, la décima; nublado, el cielo ES la luz. La foto del cielo se lleva a esa proporción
   Y lo que más se ve de refilón no es el cielo: son los árboles, las tribunas y los paredones que hay al costado de la pista. Antes ahí se reflejaba cielo claro, parejo,
   y la chapa parecía glaseada. Ahora cada pista tiene su tira: una foto larguísima de los dos costados, sacada una sola vez desde el eje, tramo por tramo, mientras se corre.
   Al andar, esa tira se desliza por la carrocería como en una cámara a bordo real. Cuesta una lectura de textura por punto del auto y un dibujo chico cada tantos cuadros,
   hasta completar la vuelta */
const RFL={rt:null,T:null,n:0,K:16,H:48,D:24,V:1.6,ok:null,fal:0,f:0,i:0,e:1,nu:-1,c:new THREE.PerspectiveCamera(),on:true,
 u:{t:{value:null},a:{value:new THREE.Vector4()},b:{value:new THREE.Vector4(0,1,20,20)},k:{value:new THREE.Vector4(1,0,.6,1)}},_c:new THREE.Color(),h:[]};
/* luminancia media de cada foto de cielo (medida en el archivo, pesada como la recibe un piso) */
const RFLS={nubes:.300,claro:.293,nublado:.494,tarde:.294,manana:.293,crep:.335,lluvia:.339};
const rflOk=()=>RFL.on&&GL2&&S.set.q<3;
/* va detrás de lights_fragment_maps en todo lo que es del auto. uRfK: cuánto pesa el cielo, si hay tira, de imagen a luz, cuánto pesa el piso */
const RFLP=`uniform sampler2D tRf;uniform vec4 uRfA,uRfB,uRfK;
vec3 rflLuz(vec3 c){c=min(c,vec3(.93));c*=c*(c*.305306+.682171)+.012523;vec3 A=1.-.983729*c,B=.0245786-.432951*c;return (sqrt(B*B+4.*A*(.0000905+.238081*c))-B)/(2.*A)*uRfK.z;}
vec4 rflTira(vec3 r,vec3 v){vec3 w=cameraPosition-(vec4(v,0.)*viewMatrix).xyz;float al=dot(r.xz,uRfB.xy),la=r.z*uRfB.x-r.x*uRfB.y,L=max(abs(la),.05),y=r.y/L*.625,d=la>0.?uRfB.z:uRfB.w;
 float s=uRfA.z+(dot(w.xz-uRfA.xy,uRfB.xy)+clamp(d*al/L,-150.,150.))*uRfA.w;vec4 t=texture2D(tRf,vec2(la>0.?-s:s,(clamp(y,.012,.988)+(la>0.?0.:1.))*.5));
 return vec4(rflLuz(t.rgb),smoothstep(.12,.55,t.a)*(1.-smoothstep(.84,.99,y))*smoothstep(-.03,.03,y));}
`;
const RFLC=`
#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP )
{
 #ifdef CLEARCOAT
 vec3 rfN=geometry.clearcoatNormal;
 #else
 vec3 rfN=geometry.normal;
 #endif
 vec3 rfR=inverseTransformDirection(reflect(-geometry.viewDir,rfN),viewMatrix);float rfC=mix(uRfK.w,uRfK.x,smoothstep(-.06,.06,rfR.y));radiance*=rfC;
 #ifdef CLEARCOAT
 clearcoatRadiance*=rfC;
 #endif
 /* en pista cada material refleja lo suyo: la laca del carbono, 4 % como cualquier laca; el espejo, aluminio detrás de un vidrio. En el hangar quedan los valores de siempre */
 if(uRfK.y>.5){radiance/=max(envMapIntensity,1.);
 #ifdef RFLV
 radiance*=2.2;
 #endif
 }
 #ifdef RFLM
 if(uRfK.y>.5){vec4 rfT=rflTira(rfR,vViewPosition);
  #ifdef CLEARCOAT
  clearcoatRadiance=mix(clearcoatRadiance,rfT.rgb,rfT.a);
  #else
  
  #ifdef RFLV
  rfT.rgb*=2.2;
  #endif
  radiance=mix(radiance,rfT.rgb,rfT.a);
  #endif
 }
 #endif
 #ifdef CHAPA
 if(uRfK.y>.5){radiance*=chO;iblIrradiance*=.35+.65*chO;
  #ifdef CLEARCOAT
  clearcoatRadiance*=chO;
  #endif
 }
 #endif
}
#endif
`;
// lo que se le engancha a cada material del auto (vehIbl, core.js)
const rflV=m=>m.metalness===1&&m.roughness<.07,rflM=m=>GL2&&S.set.q<3&&(m.clearcoat>0||m.roughness<.5);
function rflPon(sh,m){sh.uniforms.tRf=RFL.u.t;sh.uniforms.uRfA=RFL.u.a;sh.uniforms.uRfB=RFL.u.b;sh.uniforms.uRfK=RFL.u.k;sh.fragmentShader=(rflM(m)?'#define RFLM\n':'')+(rflV(m)?'#define RFLV\n':'')+sh.fragmentShader.replace('void main() {',RFLP+'void main() {')}
/* pista nueva: tramos de unos 36 m, 16 columnas por tramo, un renglón por lado */
function rflArma(){RFL.T=trk;const n=clamp(Math.round(trk.L/36),12,256),w=n*RFL.K,h=RFL.H*2;if(!RFL.rt||RFL.rt.width!==w){if(RFL.rt)RFL.rt.dispose();RFL.rt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,encoding:THREE.sRGBEncoding,generateMipmaps:false,wrapS:THREE.RepeatWrapping});RFL.rt.scissorTest=true}
 RFL.n=n;RFL.ok=new Uint8Array(n*2);RFL.fal=n*2;RFL.u.t.value=RFL.rt.texture;RFL.i=0;RFL.nu=-1;const r0=R.getRenderTarget(),a=R.getClearAlpha();R.getClearColor(RFL._c);RFL.rt.viewport.set(0,0,w,h);RFL.rt.scissor.set(0,0,w,h);R.setRenderTarget(RFL.rt);R.setClearColor(0,0);R.clear();R.setClearColor(RFL._c,a);R.setRenderTarget(r0)}
const _rfo=o=>{if(o&&o.visible){o.visible=false;RFL.h.push(o)}};
/* un tramo de un lado. Mirando a la derecha, lo que viene queda a la izquierda de la foto: ese renglón va guardado al revés y así es continuo */
function rflDib(j,q){const T=trk,n=RFL.n,c=RFL.c,lar=T.L/n,i=Math.round((j+.5)*lar/T.ds)%T.N,s=q?-1:1,X=T.px[i],Y=T.H[i]+1,Z=T.pz[i],z=.6,h=z*lar/2/RFL.D,t=RFL.rt,x=(q?j:n-1-j)*RFL.K,y=q*RFL.H;
 c.position.set(X,Y,Z);c.lookAt(X+T.nx[i]*s,Y,Z+T.nz[i]*s);c.updateMatrixWorld();c.projectionMatrix.makePerspective(-h,h,z*RFL.V,0,z,300);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
 const sa=R.shadowMap.autoUpdate,au=scene.autoUpdate,bg=scene.background,a=R.getClearAlpha(),e=R.toneMappingExposure,r0=R.getRenderTarget();R.getClearColor(RFL._c);RFL.h.length=0;_rfo(sky);_rfo(sunSpr);for(const k of karts)_rfo(k.m.g);
 for(const o of scene.children)if(o.isSprite||o.isPoints||o.frustumCulled===false&&o.material&&o.material.transparent)_rfo(o);
 R.shadowMap.autoUpdate=false;scene.autoUpdate=false;scene.background=null;R.toneMappingExposure=RFL.e;t.viewport.set(x,y,RFL.K,RFL.H);t.scissor.set(x,y,RFL.K,RFL.H);
 /* mientras se saca la foto nadie puede leerla: hay autos parados y cascos que también reflejan */const u=RFL.u,ky=u.k.value.y;u.t.value=RFL.nada||(RFL.nada=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat));RFL.nada.needsUpdate=!RFL.nada.version;u.k.value.y=0;
 try{R.setRenderTarget(t);R.setClearColor(0,0);R.clear();R.render(scene,c)}finally{u.t.value=t.texture;u.k.value.y=ky;R.setRenderTarget(r0);R.setClearColor(RFL._c,a);R.toneMappingExposure=e;scene.background=bg;scene.autoUpdate=au;R.shadowMap.autoUpdate=sa;for(const o of RFL.h)o.visible=true}
 RFL.ok[j*2+q]=1;RFL.fal--}
/* cuánto pesa el cielo según la hora. Sol y cielo en lux, medidos un día despejado: 105.000 y 25.000 al mediodía, 100.000 y 20.000 a las 10, 81.000 y 9.000 a las 17:30 */
const _rflL=c=>c.r*.2126+c.g*.7152+c.b*.0722;
function rflHora(){const k=RFL.u.k.value,b=SKY.k&&RFLS[SKY.k];k.z=.6/RFL.e;if(!b||trk.tod===3){k.x=k.w=1;return}
 const W=sun.intensity*_rflL(sun.color)+hemi.intensity*_rflL(hemi.color),nu=SKY.k==='nublado'||SKY.k==='lluvia'?1:typeof CLI==='undefined'?0:clamp(CLI.u.nu.value,0,1),al=Math.asin(clamp(SUND.y,-1,1))*57.3,q=trk.crep?.16:(.10+.09*sstep(8,53,al))*(1-nu)+nu;
 k.x=clamp(q*W/b,.35,1.9-.8*nu);k.w=clamp(.10*W/.082,1,2)}
/* una vez por cuadro, antes de dibujar. e: exposición de base de la escena, sin la que se adapta sola en los túneles */
function rflPaso(e){const k=RFL.u.k.value;if(!trk||!player||!rflOk()){k.y=0;k.x=k.w=1;return}if(RFL.T!==trk)rflArma();RFL.e=e;rflHora();
 const T=trk,N=T.N,X=cam.position.x,Z=cam.position.z;let i=RFL.i%N,m=1e18;const ve=q=>{const d=(T.px[q]-X)**2+(T.pz[q]-Z)**2;if(d<m){m=d;i=q}};for(let o=-40,b=i;o<=40;o++)ve(((b+o)%N+N)%N);if(m>1600)for(let q=0;q<N;q+=3)ve(q);RFL.i=i;
 const a=RFL.u.a.value,b=RFL.u.b.value;a.set(T.px[i],T.pz[i],i*T.ds/T.L,1/T.L);b.x=T.tx[i];b.y=T.tz[i];b.z+=(clamp(T.wr[0][i]+4,9,42)-b.z)*.08;b.w+=(clamp(T.wr[1][i]+4,9,42)-b.w)*.08;
 /* si cambia el cielo (se nubla, para de llover) la tira se vuelve a sacar de a poco, sin borrar la que hay */
 const nu=typeof CLI==='undefined'?0:CLI.u.nu.value;if(RFL.nu<0)RFL.nu=nu;else if(!RFL.fal&&Math.abs(nu-RFL.nu)>.22){RFL.nu=nu;RFL.ok.fill(0);RFL.fal=RFL.n*2;RFL.re=1}
 const n=RFL.n,j0=Math.floor(i*T.ds/T.L*n);let list=0;for(let o=-1;o<=5;o++)for(let q=0;q<2;q++)if(!RFL.ok[((j0+o+n)%n)*2+q])list++;
 if(RFL.fal>0){/* al empezar, los de alrededor juntos; después, de a uno */let c=RFL.ini!==trk?14:list>4?2:RFL.f++%3===0?1:0;RFL.ini=trk;for(let o=0;c>0&&o<=n;o++)for(const g of o>0&&o<3?[o,-o]:[o])for(let q=0;q<2&&c>0;q++){const j=((j0+g)%n+n)%n;if(!RFL.ok[j*2+q]){rflDib(j,q);c--}}}
 k.y=1}
