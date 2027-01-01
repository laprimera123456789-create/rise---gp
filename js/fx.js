'use strict';
/* ================= posproceso (solo calidad Ultra, solo de noche) =================
   De noche: brillo en faroles, luces y reflejos, viñeta leve. De día no se usa: el halo lavaba los colores y el doble
   dibujado (antialias en un render target + brillo + gradación) costaba más que todo lo demás junto.
   Los módulos de three se bajan recién cuando se pide; si fallan, se sigue dibujando directo. */
let FX=null,fxState='off',fxNight=false;
const FXBASE='lib/ex/';
const FXMODS=['shaders/CopyShader.js','shaders/LuminosityHighPassShader.js','postprocessing/EffectComposer.js','postprocessing/RenderPass.js','postprocessing/ShaderPass.js','postprocessing/UnrealBloomPass.js'];
const GRADE={uniforms:{tDiffuse:{value:null},vig:{value:.2},sat:{value:1.06}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float vig,sat;varying vec2 vUv;
  void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 d=(vUv-.5)*vec2(1.,.82);float v=1.-vig*smoothstep(.28,.78,length(d));
   float l=dot(c.rgb,vec3(.2126,.7152,.0722));c.rgb=mix(vec3(l),c.rgb,sat)*v;gl_FragColor=c;}`};
function fxLoad(src){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=FXBASE+src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
function fxWanted(){return S.set.q===0&&fxNight&&typeof TOPE==='undefined'}/* el brillo de las luces ahora lo hace tope.js, en todas las horas */
async function fxEnsure(){if(!fxWanted()||fxState!=='off')return;fxState='loading';
 try{for(const m of FXMODS)await fxLoad(m);fxBuild();fxState='on'}catch(e){fxState='fail';FX=null}}
function fxBuild(){const w=vpW,h=vpH,pr=R.getPixelRatio();
 let rt;if(R.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget){rt=new THREE.WebGLMultisampleRenderTarget(w*pr,h*pr,{format:THREE.RGBAFormat,encoding:THREE.sRGBEncoding});rt.samples=4}
 const comp=new THREE.EffectComposer(R,rt);comp.addPass(new THREE.RenderPass(scene,cam));
 const bloom=new THREE.UnrealBloomPass(new THREE.Vector2(w,h),.3,.45,.88);comp.addPass(bloom);
 const grade=new THREE.ShaderPass(GRADE);comp.addPass(grade);FX={comp,bloom,grade};fxResize()}
function fxResize(){if(!FX)return;FX.comp.setPixelRatio(R.getPixelRatio());FX.comp.setSize(vpW,vpH)}
function fxTune(night){fxNight=!!night;if(fxNight)fxEnsure();if(!FX)return;FX.bloom.strength=.55;FX.bloom.threshold=.72}
// compila los materiales nuevos y dibuja un cuadro mientras la pantalla está en negro: el tirón de armar shaders
// (en un celular, de un cuarto de segundo a más de uno) pasa dentro del fundido y no en la primera curva
function warmGPU(){try{drawScene()}catch(e){if(window.errNote)errNote(e,'gpu')}}
function drawScene(){const sc=window.stuScene?stuScene():scene,e=R.toneMappingExposure;const st=sc!==scene,tp=st&&!HG.on&&window.stuTope?stuTope():null,sw=SOM.h.w;if(st)SOM.h.w=0;smbModo(st);if(st)CHP.g.su.value.set(0,0,.5,0);/* en el hangar, limpio */IBLD.value=st?tp?state==='pilot'?.5:.8:1:.35;CARBN.value=!st&&trk&&trk.night?1:0;PAINTL.value=st&&!tp?0:1;PAINTK.value=st?PAINTS.k:trk&&trk.crep?.66:.58;PAINTE.value=st?PAINTS.e:(camOnb?.8:1)*(trk&&trk.tod===3?.45:1)/* de noche lo que brilla son los focos, puntos muy intensos: con más peso la chapa se ponía blanca */;/* cuánto pesa el cielo a cada hora: reflejo.js */if(st){RFL.u.k.value.set(1,0,1,1)}if(sc!==scene)R.toneMappingExposure=STU.exp;
 if(FX&&fxState==='on'&&fxWanted()){FX.comp.passes[0].scene=sc;FX.comp.render()}else try{R.render(sc,cam)}finally{if(tp)tp()}R.toneMappingExposure=e;SOM.h.w=sw}
