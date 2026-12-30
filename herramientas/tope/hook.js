// enganche para el banco de pruebas (en el juego va escrito directo en cine.js)
;(()=>{
 if(!window.__r0){window.__r0=R.render.bind(R);window.fxWanted=()=>false}
 if(!window.__cu0)window.__cu0=cliCuadro;
 window.__ver=(window.__ver|0)+1;window.__falta=[];
 TOPE.r0=window.__r0;TOPE.esp=TOPE.esp??true;TOPE.revOn=TOPE.revOn??true;let dentro=false;
 if(!window.__chT){const L=new THREE.TextureLoader(),t=__chT=L.load('tex/charcos.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;const c=window.__llT=L.load('tex/sky_lluvia.jpg');c.encoding=THREE.sRGBEncoding;c.wrapS=THREE.RepeatWrapping;c.minFilter=THREE.LinearMipmapLinearFilter}
 TOPE.u.ch={value:window.__chT};NIE.t.value=window.__llT;
 R.render=function(s,c){if(dentro||s!==scene||c!==cam||R.getRenderTarget()||!cineOn()||!TOPE.on)return window.__r0(s,c);
  dentro=true;try{const W=Math.floor(vpW*R.getPixelRatio()),H=Math.floor(vpH*R.getPixelRatio());if(TOPE.esp&&CINE.wet.value>.1)topeEspejo(W,H);else TOPE.u.k.value=0;window.__r0(s,c);TOPE.u.k.value=0;if(TOPE.revOn)topeRevela(W,H)}finally{dentro=false}};
 cliCuadro=function(){window.__cu0();topeNiebla();topeLuces()};
 if(!window.__cm0)window.__cm0=cineMoja;cineMoja=function(a){window.__cm0(a);topeAgua()};
 if(TVA.me){scene.remove(TVA.me);TVA.me=null}
 if(EST.ve&&!window.__vef){window.__vef=1;const m=EST.ve.material;m.uniforms.tN.value=topeTv();const a='float a=texture2D(tN,vQ).r*vA*smoothstep(-.05,.85,vY);if(a<.003)discard;gl_FragColor=vec4(min(uC*(1.06+.12*vH)+.02,1.),a);';if(!m.fragmentShader.includes(a))__falta.push('velo');m.fragmentShader=m.fragmentShader.replace(a,'vec2 q=texture2D(tN,vQ).rg;float a=q.r*vA*smoothstep(-.05,.70,vY);if(a<.003)discard;gl_FragColor=vec4(uC*mix(.74,1.12,q.g*.75+.25*vH),a);');m.needsUpdate=true}
 if(EST.ch&&!window.__chf){const m=EST.ch.material,f=(a,b)=>{if(!m.fragmentShader.includes(a)&&!m.vertexShader.includes(a))window.__falta.push(a);m.fragmentShader=m.fragmentShader.replace(a,b);m.vertexShader=m.vertexShader.replace(a,b)};window.__chf=1;f('min(uC*1.24+.05,1.)','min(uC*1.10+.02,1.)');f('vA=A0*smoothstep(.5,3.2,d);','vA=A0*smoothstep(1.6,6.5,d)*mix(.55,1.,smoothstep(5.,14.,d));');m.needsUpdate=true}
 cineVerde=window.topeVerde||cineVerde;cineVe=null;
 topeCielo();
 for(const m of cinePisos){if(!m.userData.tp0){m.userData.tp0=m.onBeforeCompile;m.userData.tk0=m.customProgramCacheKey}
  m.onBeforeCompile=sh=>{m.userData.tp0(sh);topeAsf(sh)};m.customProgramCacheKey=()=>m.userData.tk0()+'tope'+(window.__ver|0);m.needsUpdate=true}
 // la niebla vive en un pedazo compartido por todos los programas: en el banco hay que rehacerlos
 const v=window.__nieV!==NIEF;window.__nieV=NIEF;if(v){const M=new Set();scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>M.add(m))});for(const m of M){if(cinePisos.has(m)||m===skyMatP||m.isShaderMaterial&&!m.fog)continue;const k=m.customProgramCacheKey;m.customProgramCacheKey=function(){return k.call(this)+'nie'};m.needsUpdate=true}}
 return 'ok '+cinePisos.size})()
