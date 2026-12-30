// piso mojado nuevo: charcos de borde irregular con espejo nítido y película de agua con el espejo estirado
function topeAsf(sh){Object.assign(sh.uniforms,{uEsT:TOPE.u.t,uEsV:TOPE.u.v,uEsM:TOPE.u.m,uEsK:TOPE.u.k,uEsE:TOPE.u.ti,uCh:TOPE.u.ch,uEsA:TOPE.u.a||(TOPE.u.a={value:new THREE.Vector4(.95,.86,.62,.05)}),uLr:TOPE.u.lr,uLd:TOPE.u.ld});
 const ca=(k,a,b)=>{if(!sh[k].includes(a)){window.__falta=(window.__falta||[]);__falta.push(a.slice(0,60));return}sh[k]=sh[k].replace(a,b)};
 ca('vertexShader','void main() {','#ifdef MOJA\nuniform mat4 uEsM;varying vec4 vEsP;\n#endif\nvoid main() {');
 ca('vertexShader','vSm=sm;','vSm=sm;\n#ifdef MOJA\nvEsP=uEsM*(modelMatrix*vec4(position,1.));\n#endif\n');
 ca('fragmentShader','float cRo=.86,','#ifdef MOJA\nuniform sampler2D uEsT,uEsV,uCh;uniform float uEsK,uEsE;uniform vec4 uEsA;varying vec4 vEsP;'+TINV+'\n#endif\n'+LRPF+'float cRo=.86,');
 ca('fragmentShader',"float lvl=cWt*1.05-.72+(mB-.5)*2.1+(mA-.5)*1.5+(mC-.5)*.55,film=smoothstep(0.,.5,cWt);cPu=smoothstep(.0,.42,lvl-h*.22);",
  "float mJ=texture2D(uCh,P*.0417).r,mK=texture2D(uCh,rt*P*.0149+.3).r,lvl=cWt-uEsA.y+(mJ-.5)*1.15+(mK-.5)*.95+(mB-.5)*.8-(h-.5)*.12,film=smoothstep(0.,.4,cWt);cPu=smoothstep(.0,.11,lvl)*film;");
 ca('fragmentShader','dry*=mix(1.,.36,film);cRo=mix(cRo,mix(cRo*.60,.10,cPu),film);dry=mix(dry,dry*.6+vec3(.001,.0014,.0018),cPu);cNx*=mix(1.,.10,cPu);',
  'dry*=mix(1.,uEsA.z,film);cRo=mix(cRo,mix(cRo*.62,.14,cPu),film);dry=mix(dry,dry*.62,cPu);\n#ifdef PINT\ndry*=mix(1.,.62,film);\n#endif\ncNx*=mix(1.,.12,cPu);');
 ca('fragmentShader','if(somU<.99)rA=','if(uEsK<.5&&somU<.99)rA=');
 ca('fragmentShader','vec3 outgoingLight =','reflectedLight.directSpecular*=1.-uNu;\nvec3 outgoingLight =');
 ca('fragmentShader','#include <tonemapping_fragment>',`#ifdef MOJA
 if(uEsK>.5){float c=clamp(dot(normalize(vViewPosition),geometryNormal),0.,1.),f=1.-c;f*=f*f*f*f;float fi=smoothstep(0.,.45,cWt);vec2 u=vEsP.xy/vEsP.w+cNx*vec2(.010,.028)*(1.-.85*uEst);
  vec3 a=tInv(texture2D(uEsT,u).rgb)*uEsE,b=texture2D(uEsV,u).rgb;gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(b*uEsA.x,a,cPu),min(1.,uEsA.w+f)*fi*mix(.80,1.,cPu));}
#endif
gl_FragColor.rgb+=luzAutos(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,inverseTransformDirection(geometryNormal,viewMatrix),diffuseColor.rgb,mix(.46,mix(.22,.075,cPu),smoothstep(0.,.4,cWt)),cWt);
#include <tonemapping_fragment>`)}
// cielo de tormenta con foto
function topeCielo(){const m=skyMatP;if(!m.userData.tp0){m.userData.tp0=m.onBeforeCompile;m.userData.tk0=m.customProgramCacheKey}
 m.onBeforeCompile=s=>{m.userData.tp0(s);s.uniforms.uLlu=NIE.t;s.uniforms.uLlz=NIE.lz;s.uniforms.uLlp=NIE.p;const i=s.fragmentShader.indexOf('if(uNu>.01){'),j=s.fragmentShader.indexOf('uNu);}',i);if(i<0||j<0){(window.__falta=window.__falta||[]).push('cielo');return}
  s.fragmentShader=s.fragmentShader.slice(0,i)+`if(uNu>.01){float y=normalize(vDi).y;vec3 c=mapTexelToLinear(texture2D(uLlu,vec2(vUv.x+uTi*.00012,vUv.y))).rgb;{float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(uLlp.x,l,uLlp.y)/max(l,.01);}c*=mix(1.,uLlp.z,smoothstep(.04,.70,y));diffuseColor.rgb=mix(diffuseColor.rgb,c*uLlz,smoothstep(0.,1.,uNu));}`+s.fragmentShader.slice(j+6);
  s.fragmentShader=s.fragmentShader.replace('uniform float uNu,uTi,uLz;','uniform float uNu,uTi,uLz;uniform sampler2D uLlu;uniform vec3 uLlz,uLlp;')};
 m.customProgramCacheKey=()=>m.userData.tk0()+'tope'+(window.__ver|0);m.needsUpdate=true}
// pasto y árboles con lluvia: más apagados y oliva
function topeVerde(){const ag=Math.round((CLI.u.nu.value*.6+Math.min(1,CINE.wet.value*2)*.4)*10)/10;if(cineVe===ag&&cineVT===trk)return;cineVe=ag;cineVT=trk;for(const q in ARBM)ARBM[q].m.color.setRGB(1-.26*ag,1-.36*ag,1-.30*ag);
 scene.traverse(o=>{const m=o.material;if(!m||!m.userData)return;if(m.userData.moj){const c0=m.userData.c0||(m.userData.c0=m.color.clone());m.color.copy(c0).multiplyScalar(1-m.userData.moj*ag);return}if(m.userData.pk!=='grass'||!m.userData.ol)return;const c0=m.userData.c0||(m.userData.c0=m.color.clone());m.color.copy(c0);if(ag){const l=c0.r*.2126+c0.g*.7152+c0.b*.0722;m.color.lerp(new THREE.Color(l*1.02,l*.98,l*.86),.58*ag).multiplyScalar(1-.34*ag)}})}
