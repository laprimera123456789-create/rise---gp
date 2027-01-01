'use strict';
/* ================= Ultra cine (prueba, solo en esta copia) =================
   Piso de pista escaneado con árido real y estela según la velocidad, goma con banda de rodamiento, luz ambiente de una sola fuente
   (el cielo) con oclusión contra el piso, y una pasada final de lente (foco, color, viñeta y grano). */
const CINE={est:{value:0},noche:{value:0},tarde:{value:0},cielo:{t:{value:null},a:{value:new THREE.Vector4()}},wet:{value:0},time:{value:0},f:{value:4},ap:{value:0},gpC:new THREE.Vector3(),gpN:-1,n:5,T:{}};
{const L=new THREE.TextureLoader(),ld=(k,srgb)=>{const t=CINE.T[k]=L.load('tex/'+k+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(k==='piso'?8:4,R.capabilities.getMaxAnisotropy());if(srgb)t.encoding=THREE.LinearEncoding;return t};
 ld('piso');ld('goma_s');CINE.T.perfil=L.load('tex/g_perfil.png');for(const k of['lisa','inter','lluvia','kart','kartll','mini'])ld('g_'+k)}
// foco: los materiales opacos guardan en el alfa cuán fuera de foco están (.5 = nítido, 0 = muy cerca, 1 = muy lejos).
// La distancia sale de gl_FragCoord.w, sin pasada de profundidad aparte
THREE.ShaderChunk.dithering_pars_fragment+='\n#ifdef COC\nuniform float uFo,uAp;\nfloat cocA(){float z=1./gl_FragCoord.w;return uAp<0.?1.-sqrt(min(1.,-uAp/z)):clamp(.5+.5*uAp*sign(z-uFo)*max(0.,abs(z-uFo)-.9)/max(z,.05),0.,1.);/* casi un metro para cada lado queda nítido: entra la persona completa, con los brazos */}\n#endif\n';
THREE.ShaderChunk.dithering_fragment+='\n#ifdef COC\ngl_FragColor.a=cocA();\n#endif\n';
{const gl=R.getContext(),bf=gl.blendFunc.bind(gl),bs=gl.blendFuncSeparate.bind(gl);gl.blendFuncSeparate=(a,b)=>bs(a,b,gl.ZERO,gl.ONE);gl.blendFunc=(a,b)=>bs(a,b,gl.ZERO,gl.ONE)}
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 color){vec3 c=sqrt(ACESFilmicToneMapping(color));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.98);c=mix(c,c*c*(3.-2.*c),.22);c=max(c+(1.-smoothstep(0.,.45,l))*vec3(-.006,-.001,.012),0.);return c*c;}`);
if(!/ACESFilmicToneMapping\(color\)\)/.test(THREE.ShaderChunk.tonemapping_pars_fragment))console.error('cine: falta el mapeo de tonos');
/* los autos usan su propio par: en el barrido por velocidad (barrido.js) guardan 0 = no se barre */
CINE.f2={value:0};CINE.ap2={value:0};const cineU=(sh,fi)=>{sh.uniforms.uFo=fi?CINE.f2:CINE.f;sh.uniforms.uAp=fi?CINE.ap2:CINE.ap};
/* ---- piso ---- */
// luz del cielo sobre una superficie horizontal: se calcula una vez por ambiente y queda en un píxel (antes eran 8 lecturas por píxel del piso)
const CIRR={rt:null,env:null};function cineIrr(env){if(!env||CIRR.env===env)return;CIRR.env=env;if(!CIRR.rt){CIRR.rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false});CIRR.sc=new THREE.Scene();CIRR.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1)}
 const m=new THREE.ShaderMaterial({depthTest:false,toneMapped:false,uniforms:{envMap:{value:env}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D envMap;\n#include <common>\n#include <cube_uv_reflection_fragment>\nvoid main(){gl_FragColor=vec4(textureCubeUV(envMap,vec3(0.,1.,0.),1.).rgb,1.);}'});m.envMap=env;
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;CIRR.sc.add(q);const t=R.getRenderTarget(),ac=R.autoClear;R.setRenderTarget(CIRR.rt);R.autoClear=true;R.render(CIRR.sc,CIRR.cam);R.setRenderTarget(t);R.autoClear=ac;CIRR.sc.remove(q);q.geometry.dispose();m.dispose();CINE.irr.value=CIRR.rt.texture}
CINE.irr={value:null};
function cineAsf(col,o={},pint){const m=new THREE.MeshStandardMaterial(Object.assign({color:0xffffff,roughness:.86,metalness:0},o));if(pint)m.userData.pint=1;m.defines=Object.assign({STANDARD:'',CSTD:'',COC:''},pint?{PINT:''}:{});m.userData.cine=1;
 m.onBeforeCompile=sh=>{cineU(sh);Object.assign(sh.uniforms,{tC:{value:CINE.T.piso},uMac:{value:texMacro},tIr:CINE.irr,uEst:CINE.est,uWet:CINE.wet,uNu:CLI.u.nu,uNo:CINE.noche,uTa:CINE.tarde,uPc:{value:C(col)},tCi:CINE.cielo.t,uCi:CINE.cielo.a,uLz:CLI.u.lz,uAf:CLI.u.af,uCsC:CLI.u.sky,uTuA:TUNU.a,uTuB:TUNU.b},LSK);dsgUni(sh.uniforms);mateUni(sh.uniforms);
  sh.vertexShader=sh.vertexShader.replace('void main() {','attribute vec3 sm;varying vec2 vWXZ;varying vec3 vSm;uniform sampler2D tIr;varying vec3 vIr;\nvoid main() {vIr=texture2D(tIr,vec2(.5)).rgb;').replace('#include <uv_vertex>','#include <uv_vertex>\n vWXZ=(modelMatrix*vec4(position,1.)).xz;vSm=sm;');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',`uniform sampler2D tC,uMac,tCi;varying vec3 vIr;uniform float uEst,uWet,uNu,uNo,uTa;uniform vec3 uPc;uniform float uLz;uniform vec2 uAf;uniform vec4 uCi;varying vec2 vWXZ;varying vec3 vSm;uniform vec3 uCsC;
   float cRo=.86,cPu=0.,cWt=0.,cPz=0.,cAr=1.;vec2 cNx=vec2(0.);
   ${TUNG}
   ${LSKF}${DSGF}${PIANF}
   // reflejo sobre el agua: una lectura de la foto del cielo con el desenfoque que pide la rugosidad y, abajo, lo que de verdad hay parado alrededor
   vec3 cielo(vec3 d,float r){float el=asin(clamp(d.y,-1.,1.)),az=atan(d.z,d.x)*.1591549;vec3 c=textureLod(tCi,vec2(.5-az+uCi.x,clamp((el-uCi.y)*uCi.z,.004,.996)),uCi.w+1.6+log2(max(r*r,.004))).rgb;c*=c*(c*.305306+.682171)+.012523;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,mix(vec3(l),c,.25-.15*uNu)*vec3(.97,1.,1.05)*(mix(min(l,.27+max(0.,l-.27)*.25),.27,.7*uNu)/max(l,.001)),uNu)*uLz;c+=uNo*vec3(.36,.36,.355)*smoothstep(-.02,.10+.2*r,d.y)*smoothstep(.95,.18,d.y);float br,m=lskM(d,az,vSm,r,br);return mix(mix(uCsC*br,vec3(.12,.118,.11)*(.45+br),uNo),c,m);}
   void main() {`)
  .replace('#include <map_fragment>',`
   {vec2 P=vWXZ;float mA=texture2D(uMac,P*.013).r,mB=texture2D(uMac,P*.0037+.31).r,mC=texture2D(uMac,P*.11).r;
   {/* la trazada se seca primero: por ahí pasan todos y barren el agua. cWt: agua de este punto; cPz: la que queda juntada en los bajos */
   float lt=step(.8,vSm.z)*(1.-smoothstep(.9,2.7,abs(vSm.x-(vSm.z-1.)*1000.)+(mB-.5)*1.6+(mC-.5)*.9));cWt=mix(max(uAf.x,uWet),uWet,lt)*somW;cPz=mix(max(uAf.y,uWet),uWet,lt)*somW;
   /* con las primeras gotas el piso se oscurece por manchas que se van juntando */cWt=max(0.,cWt+(mC-.5)*.9*smoothstep(0.,.08,cWt)*(1.-smoothstep(.16,.42,cWt))*.55);}
    // quieto: dos escalas giradas y mezcladas por una mancha grande (no se ve el mosaico). En marcha: la segunda lectura pasa a ser el mismo
    // árido estirado a lo largo de la pista, que es lo que ve el ojo a esa velocidad. Siempre son dos lecturas comunes
    mat2 rt=mat2(.7986,-.6018,.6018,.7986);bool mv=uEst>.3&&vSm.z>.5;vec3 s1=vec3(.5),s2=texture2D(tC,mv?vec2(vSm.x*.5,vSm.y*.0208):rt*P*.41+.37).rgb;if(!mv||uEst<.985)s1=texture2D(tC,P*.5).rgb;/* a fondo no pesa nada en la mezcla */
    if(mv){float w=(uEst-.3)/.7;s1=vec3(mix(s1.xy,vec2(.5),w),mix(s1.b,mix(.465,s2.b,.15),w));}else{s2.xy=(s2.xy-.5)*rt+.5;s1=mix(s1,s2,smoothstep(.42,.58,mC)*(1.-smoothstep(0.,.3,uEst)*vSm.z));}
    float T=mix(s1.b*2.5,1.16,.42*uNo),h=clamp(T*.52,0.,1.);/* de noche la luz llega de muchas torres: el árido casi no hace sombra y el piso se ve más liso */cNx=(s1.xy-.5)*2.;
    vec3 dry=ALB*T*clamp(1.+(mA-.5)*.55+(mB-.5)*.7,.6,1.4);cRo=mix(.92,.74,smoothstep(.7,1.6,T));vec4 dg=dsgLee(vSm,.0015/gl_FragCoord.w);dg.x*=dsgRaya(uMac,vSm)*(1.-.78*smoothstep(.08,.55,uAf.y));/* la lluvia lava la goma: la huella que se seca queda clara */
    #ifndef PINT
    dry=dsgPinta(dry,dg,h);cRo=mix(cRo,.80,clamp(dg.x,0.,1.)*.8);/* más lisa que el árido, pero oscura: con .60, bajo cielo nublado la trazada se veía más clara que el resto */
    #endif
    #ifdef PINT
    {vec3 pc=uPc*.62;
     #ifdef USE_COLOR
     pc*=vColor.rgb;
     #endif
     #ifdef PIANO
     pc=pian(pc,vSm,h,.0015/gl_FragCoord.w,uMac);
     #endif
     float ms=1.-smoothstep(.62,.95,h*.8+(mC-.5)*.55+(mA-.5)*.35+.06);
     #ifdef RAYA
     {float u=abs(vSm.x)/2.2,c=abs(fract(u+.67)-.5)*2.,w=clamp(fwidth(u)*2.,.03,1.);ms*=smoothstep(.33-w,.33+w,c);}
     #endif
     dry=mix(dry*1.3,pc*(.74+.36*h)*mix(.82,1.05,mA),ms);cRo=mix(cRo,.62,ms);dry=dsgPinta(dry,dg*vec4(.8,0.,.7,0.),h);}
    #endif
    #ifdef MOJA
    // agua: los huecos se llenan primero; charco = espejo, mojado = más oscuro y más liso
    float lvl=cWt*1.05-.72+(mB-.5)*2.1+(mA-.5)*1.5+(mC-.5)*.55,film=smoothstep(0.,.5,cWt);cPu=smoothstep(.0,.42,lvl-h*.22);
    dry*=mix(1.,.36,film);cRo=mix(cRo,mix(cRo*.60,.10,cPu),film);dry=mix(dry,dry*.6+vec3(.001,.0014,.0018),cPu);cNx*=mix(1.,.10,cPu);
    #endif
    #ifndef PINT
    dry*=1.+.95*somU;// las lámparas del túnel apuntan al piso
    #endif
    cAr=h;diffuseColor.rgb=dry;}`)
  .replace('#include <color_fragment>','').replace('#include <roughnessmap_fragment>','float roughnessFactor=cRo;{float z=1./gl_FragCoord.w;roughnessFactor=mix(roughnessFactor,max(roughnessFactor,mix(.93,.36,cWt)),smoothstep(3.,45.,z)*(1.-cPu));}')
  .replace('#include <normal_fragment_maps>',`{vec2 q=cNx*NK*(1.-.45*uNo);
   #ifdef PIANO
   /* dientes del pianito: suben despacio y caen de golpe, cada 42 cm */
   {vec2 ax=dFdx(vWXZ),ay=dFdy(vWXZ);float bx=dFdx(vSm.y),by=dFdy(vSm.y),de=ax.x*ay.y-ax.y*ay.x,f=1.-smoothstep(.06,.22,.0015/gl_FragCoord.w);if(f>.01&&abs(de)>1e-9){vec2 g=vec2(bx*ay.y-by*ax.y,by*ax.x-bx*ay.x)/de;q+=normalize(g+1e-6)*(fract(vSm.y/.42)<.78?.13:-.46)*f;}}
   #endif
   normal=normalize(normal+(viewMatrix*vec4(q.x,0.,q.y,0.)).xyz);}`)
  .replace('#include <lights_fragment_maps>',`{vec3 ir=vIr*envMapIntensity*uAmK.x+vec3(.070,.077,.092)*uNo+vec3(1.,.9,.82)*uTa;iblIrradiance+=PI*ir;
   #ifdef MOJA
   {vec3 rR=inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix),rA=vec3(0.);if(somU<.99)rA=cielo(rR,roughnessFactor)*envMapIntensity;
    // en el túnel no se refleja el cielo: el techo oscuro y, donde está húmedo, las dos hileras de lámparas
    if(somU>.01)rA=mix(rA,(vec3(.110,.074,.036)+vec3(1.18,.86,.46)*tunPiso(vSomW,rR,roughnessFactor)*smoothstep(.03,.4,cWt)*3.2)/max(somA,.25),somU);radiance+=rA;}
   #else
   radiance+=ir;// seco y rugoso: el reflejo es el promedio del cielo
   // al ras, la cara de arriba del árido espeja el cielo del horizonte: a lo lejos el asfalto se aclara y toma su color
   {float g=1.-clamp(dot(geometry.normal,geometry.viewDir),0.,1.);g*=g*g;vec3 sk=ir;/* cerca de la cámara alcanza con el promedio */if(g>.12){vec3 rR=inverseTransformDirection(reflect(-geometry.viewDir,normalize(mix(geometry.normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.7))),viewMatrix);rR.y=abs(rR.y)+.15;sk=mix(ir,cielo(normalize(rR),.72),smoothstep(.12,.30,g));}reflectedLight.indirectSpecular+=sk*(1.-somU)*g*(.35+.65*cAr)*(.18-.11*uNo);}
   #endif
   }`)};
 m.defines.ALB='(vec3(.0635,.0628,.0622)*uAsT*mix(1.,.86,uNo))';m.defines.NK='1.9';m.customProgramCacheKey=()=>'cineasf'+(pint?1:0)+(m.vertexColors?1:0);{const p0=m.onBeforeCompile;m.onBeforeCompile=sh=>{p0(sh);topeAsf(sh);hulPon(sh,'vWXZ','huDur','uMac','cAr')}}cinePisos.add(m);return m}
texMacro.anisotropy=1;/* mancha borrosa de 128 puntos: el filtro fino no le agrega nada y se lee varias veces por punto de piso */const cinePisos=new Set();let cineMoj=null;function cinePisoAgua(on){const k=SKY.k,t=k&&SKY.t[k]&&SKY.t[k].tex;if(t){CINE.cielo.t.value=t;const g=Math.PI/180;CINE.cielo.a.value.set(-SKY.a/6.2831853,SKYE*g,1/((90-SKYE)*g),Math.log2((t.image&&t.image.width||2048)/8))}if(on===cineMoj)return;cineMoj=on;for(const m of cinePisos){if(on)m.defines.MOJA='';else delete m.defines.MOJA;m.envMapIntensity=1;m.needsUpdate=true}}
{const p0=pbrMat;pbrMat=function(k,c,o){return k==='asph'?cineAsf(c,o):p0(k,c,o)}}
/* ---- luz ambiente: en Ultra los materiales físicos toman el ambiente solo del cielo (antes sumaban cielo + luz de relleno) ---- */
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_HEMI_LIGHTS > 0 )','#if ( NUM_HEMI_LIGHTS > 0 ) && !defined( CSTD )');
/* ---- goma ----
   una banda por tipo de neumático. rep = repeticiones en la vuelta; agua = de lluvia; col = color de la marca del flanco.
   lisa: seco en todas las fórmulas · inter: solo Mundial · lluvia: Mundial, F2, F3, Regional y F4 · kart: seco de karting (con pocitos testigo) ·
   kartll: lluvia Junior y Senior · mini: lluvia Cadete */
// pf = franja de la banda en g_perfil: su promedio a lo largo de la vuelta, lo que se ve con la rueda girando
const GOMA={lisa:{t:'g_lisa',rep:4,pf:0},inter:{t:'g_inter',rep:4,pf:1,agua:1,col:0x1fae45},lluvia:{t:'g_lluvia',rep:4,pf:2,agua:1,col:0x1f6fe0},kart:{t:'g_kart',rep:2,pf:3},kartll:{t:'g_kartll',rep:2,pf:4,agua:1},mini:{t:'g_mini',rep:2,pf:5,agua:1}};
/* la goma cede donde apoya: el flanco se abre un poco abajo de todo y, desinflada (escala z de la rueda: hasta 1 pierde el aire, de 1 a 1,5 se deshace), cae casi hasta la llanta,
   el flanco se dobla hacia afuera y la banda floja se sacude con cada vuelta */
const GOMV=`
 {float fv=clamp((length(modelMatrix[2].xyz)-1.)*1000.,0.,1.5),fl=min(fv,1.),fd=max(0.,fv-1.)*2.,q=uTy.x/.36,hS=(.009+.066*fl+.016*fd)*q,xx=uTy.z>0.?(abs(position.x)-uTy.z)*sign(position.x):position.x;vec2 ab=-vec2(modelMatrix[1].y,modelMatrix[2].y);
  if(fl>.02){float an=atan(position.z,position.y),fw=fl*smoothstep(.66,.97,length(position.yz)/uTy.x);transformed.yz*=1.-fw*(.020+.060*fd+.020*sin(an*2.+.8)+.011*sin(an*5.+2.));transformed.x+=fw*(.016*sin(an*3.+.5)+.008*sin(an*7.))*q*(1.+fd);}
  float s=dot(transformed.yz,ab),b=smoothstep(uTy.x-hS-.13*q,uTy.x-hS-.012*q,s);
  transformed.x+=sign(xx)*b*(.005+.052*fl)*q*smoothstep(.2,.9,abs(xx)/uTy.y);if(fl>.01)transformed.yz-=ab*max(0.,s-uTy.x+hS);}
`;
const cineRubs={};function cineRub(tipo,R0,W0,X0,dir=1,uso=0,col,lo,ins){/* el uso de cada goma ya no es del material: lo trae la escala de su rueda (gomEsc, pincha.js) */const key=[tipo,R0.toFixed(3),W0.toFixed(3),X0.toFixed(3),dir,col,lo,ins].join();if(cineRubs[key])return cineRubs[key];const Gm=GOMA[tipo],kt=tipo==='kart'||tipo==='kartll'||tipo==='mini';
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,vertexColors:true});m.defines={STANDARD:'',CSTD:'',COC:''};if(Gm.agua)m.defines.AGUA='';if(lo)m.defines.LO='';else if(!kt)m.defines.LETRA='';m.name='goma_'+tipo;
 m.onBeforeCompile=sh=>{cineU(sh,1);Object.assign(sh.uniforms,{tA:{value:CINE.T[Gm.t]},tB:{value:CINE.T.goma_s},tTx:{value:decalTex2()},uTy:{value:new THREE.Vector4(R0,W0/2,X0,dir)},uRep:{value:Gm.rep},uCm:{value:C(col||Gm.col||0xe8e8e8)},tP:{value:CINE.T.perfil},uPf:{value:(Gm.pf+.5)/8},uWet:CINE.wet});
  sh.vertexShader=sh.vertexShader.replace('void main() {',(lo?'attribute float aR;':'')+RUEH+'uniform vec4 uTy;varying vec3 vOp,vAx,vRa;varying float vGir,vUs;varying vec4 vArm;\nvoid main() {vGir='+(ins?'0.':RUEV)+';'+rueIns('vUs=clamp((length(modelMatrix[1].xyz)-1.)*1300.,0.,1.3);',ins)+'vArm=vec4(rH(vGir),rH(2.*vGir),rH(3.*vGir),rH(5.*vGir));').replace('#include <begin_vertex>',rueIns((lo?RUEC:'#include <begin_vertex>')+'\n vOp=position;'+(ins?'vAx=normalize(normalMatrix*(mat3(instanceMatrix)*vec3(1.,0.,0.)));vRa=normalize(normalMatrix*(mat3(instanceMatrix)*vec3(0.,position.y+1e-6,position.z)));':'vAx=normalMatrix*vec3(1.,0.,0.);vRa=normalMatrix*normalize(vec3(0.,position.y+1e-6,position.z));')+GOMV,ins));
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',RUEF+RUEM+RUES+'uniform sampler2D tA,tB,tTx,tP;uniform vec4 uTy;uniform vec3 uCm;uniform float uPf,uWet,uRep;varying vec3 vOp,vAx,vRa;varying float vGir,vUs;varying vec4 vArm;float cRo=.85,cTr=0.,cMk=0.;vec2 cN=vec2(0.);\nvoid main() {')
  .replace('#include <map_fragment>',`{float r=length(vOp.yz),rk=r/uTy.x,x=uTy.z>0.?(abs(vOp.x)-uTy.z):vOp.x,w=x/uTy.y;cTr=smoothstep(BT0,BT1,rk);
    // u1: se va el brillo de fábrica y queda mate · u2: grano y polvo de goma · u3: pasada de uso
    float u1=smoothstep(0.,.26,vUs),u2=smoothstep(.34,1.05,vUs),u3=smoothstep(.96,1.24,vUs),hin=smoothstep(.10,.92,-w*uTy.w);
    float a1=atan(vOp.y,vOp.z*uTy.w)/6.2831853,a2=fract(a1),da=min(fwidth(a1),fwidth(a2)),dw=(abs(dFdx(vOp.x))+abs(dFdy(vOp.x)))/uTy.y*.5;
    vec2 uv=vec2(a2*uRep,.5-w*.5*uTy.w),gu=vec2(max(da,min(vGir,.02))*uRep,0.),gv=vec2(0.,dw);
    // quieta o casi: el dibujo; girando: su promedio a lo largo de la vuelta (y sale más barato: una lectura simple)
    vec3 s=vec3(.5);float kb=smoothstep(.010,.045,vGir);
    if(kb<1.){s=textureGrad(tA,uv,gu,gv).rgb;
    #ifndef AGUA
    if(u1>0.)s=mix(s,textureGrad(tB,uv,gu,gv).rgb,u1);
    #endif
    }
    if(kb>0.){float lp=clamp(log2(max(dw*512.,1.)),0.,3.);vec3 p=textureLod(tP,vec2(uv.y,uPf),lp).rgb;
    #ifndef AGUA
    p=mix(p,textureLod(tP,vec2(uv.y,.8125),lp).rgb,u1);
    #endif
    s=mix(s,p,kb);}
    cN=(s.xy-.5)*2.*cTr;float t=s.b;
    #ifndef AGUA
    cN*=1.-.4*u1;
    #endif
    vec3 nueva=vec3(.040,.040,.042)*(t*2.),usada=vec3(.0600,.0597,.0598)*(t*1.15+.36),al;
    #ifdef AGUA
    al=mix(usada*1.02,nueva,.15);cRo=mix(.95,.78,t);
    #else
    al=mix(nueva,usada,u1);cRo=mix(mix(.60,.46,t),mix(.95,.76,t),u1);
    if(u2>0.){/* grano: rollitos de goma atravesados a la marcha, más marcados del lado de adentro, que es el que más trabaja por la caída de la rueda */
     float gi=clamp(u2*(.70+.62*hin),0.,1.),o=0.;if(kb<1.){float n1=textureGrad(tB,uv.yx*vec2(1.7,3.1),gv.yx*vec2(1.7,3.1),gu.yx*vec2(1.7,3.1)).b;o=(sin((a2*150.+n1*2.6+sin(w*17.)*.35)*6.2831853)*.5+.5)*(1.-kb)*smoothstep(.45,.12,da*150.);}
     al=mix(al,vec3(.076,.0752,.074)*(.86+.28*t),.30*gi);al*=1.-.09*gi*o;cRo=mix(cRo,.93,gi*.7);}
    if(u3>0.){/* pasada de uso: el hombro de adentro se queda sin goma y asoma la carcasa, con ampollas en el centro */
     float bd=smoothstep(.52,.70,hin)*(1.-smoothstep(.965,.995,abs(w)))*u3,am=smoothstep(.60,.70,textureGrad(tB,uv*vec2(.45,1.)+.37,gu*.45,gv).b)*(1.-kb)*u3*(1.-bd);
     al=mix(al,vec3(.092,.0895,.086)*(1.-.12*(1.-kb)*(.5+.5*sin(w*260.))),bd*.45);al*=1.-.14*am;cRo=mix(cRo,.98,bd);}
    #endif
    // manchas de caucho y zonas más calientes: despacio se ven pasar, rápido se funden
    if(vArm.x>0.){float mz=rM(a2,w,vArm);al*=1.+.085*mz;cRo=clamp(cRo-.04*mz,.2,1.);}
    {/* goma levantada de la pista y zonas lisas: corren por la banda y son lo que se ve girar a toda velocidad */float k=smoothstep(.010,.040,vGir);if(k>0.){float e=(rS(a2,w)-.5)*k;al*=1.+.17*e;cRo=clamp(cRo+.06*e,.2,1.);}}
    al=mix(vec3(.020,.020,.0215),al,cTr);cRo=mix(.58,cRo,cTr);
    #ifdef LO
    // rueda liviana de los rivales (una sola pieza con colores): banda real afuera, anillo del color del compuesto en el flanco y lo demás como estaba
    {float mx=max(vColor.r,max(vColor.g,vColor.b)),mk=(1.-cTr)*smoothstep(.10,.22,mx)*smoothstep(.66,.70,rk)*(.12+.88*rB(a2*2.,.62,max(vGir,da)*2.));al=mix(mix(vColor.rgb,uCm*.9,mk),al,cTr);cMk=mk;}
    #endif
    #ifdef LETRA
    // marca del flanco de adentro (la de afuera ya está en el modelo): dos arcos de color y el texto
    {float adentro=uTy.z>0.?step(w,0.):step(w,0.);float vv=(rk-.775)/.105,dv=fwidth(rk)/.105,V=1.-vv;float arc=rB(a2*2.,.34,max(vGir,da)*2.)*smoothstep(.0,.06,vv-.30)*smoothstep(.0,.06,.70-vv);
     float sg=uTy.z>0.?vOp.x:uTy.w;/* se lee derecho desde adentro del auto en las cuatro ruedas */float tx=mix(textureGrad(tTx,vec2(sg>0.?1.-a2:a2+.5,V),vec2(max(da,vGir),0.),vec2(0.,dv)).a,${RUET},smoothstep(.2,.4,vGir))*step(0.,vv)*step(vv,1.);float mk=max(arc,tx)*adentro*(1.-cTr);al=mix(al,uCm*1.6,mk);cMk=mk;cRo=mix(cRo,.6,mk);}
    #endif
    diffuseColor.rgb=al;cRo=mix(cRo,max(cRo*.42,.2),uWet);diffuseColor.rgb*=mix(1.,.62,uWet*(1.-cMk));}`.replace('BT0',kt?'.86':'.93').replace('BT1',kt?'.93':'.975'))
  .replace('#include <color_fragment>','#ifndef LO\ndiffuseColor.rgb*=mix(vColor.rgb,vec3(1.),cMk);\n#endif').replace('#include <roughnessmap_fragment>','float roughnessFactor=cRo;')
  .replace('#include <normal_fragment_maps>','{vec3 A=normalize(vAx),Rr=normalize(vRa),Tg=normalize(cross(A,Rr))*uTy.w;normal=normalize(normal+(Tg*cN.x*-1.+A*uTy.w*cN.y)*NG);}'.replace('NG',Gm.agua?'1.5':'1.3'));rueLuz(sh)};
 m.customProgramCacheKey=()=>'goma'+(Gm.agua?1:0)+(kt?1:0)+(lo?1:0)+(ins?'I':'');return cineRubs[key]=m}
let _dt2=null;const decalTex2=()=>_dt2||(_dt2=decalTex('tyreTxt'));
/* ---- autos: ambiente del cielo entero, con oclusión contra el piso y reflejos apagados en los rincones ---- */
const CAO=`\n{float hy=max(vWh,0.);vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);float up=wn.y*.5+.5;float oc=mix(smoothstep(-.15,.75,hy+up*.5),1.,smoothstep(.2,1.,up));
 #ifdef USE_COLOR
 #ifdef CLEARCOAT
  oc*=mix(1.,vColor.r,.2);
  #else
  oc*=mix(1.,vColor.r,.75);
  #endif
 #endif
 iblIrradiance*=oc;radiance*=mix(oc,1.,.15);
 #ifdef CLEARCOAT
 clearcoatRadiance*=mix(oc,1.,.3);
 #endif
 }\n`;
{const v0=vehIbl;vehIbl=function(m){const was=m&&m.userData&&m.userData.ibl,r=v0(m);if(!m||was||!m.isMeshStandardMaterial||S.set.q!==0)return r;const prev=m.onBeforeCompile,pk=m.customProgramCacheKey;
  m.defines=Object.assign({},m.defines,{CSTD:''},m.transparent?{}:{COC:''});
  m.onBeforeCompile=function(sh,rr){prev.call(this,sh,rr);cineU(sh,1);sh.uniforms.uIblD={value:1};sh.uniforms.uGp=m.userData.gp||(m.userData.gp={value:CINE.gpC});sh.vertexShader=sh.vertexShader.replace('void main() {','uniform vec3 uGp;varying float vWh;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\n {vec4 wP=vec4(transformed,1.);\n #ifdef USE_INSTANCING\n wP=instanceMatrix*wP;\n #endif\n wP=modelMatrix*wP;vWh=wP.y-dot(uGp,vec3(wP.xz,1.));}');
   sh.fragmentShader='varying float vWh;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',CAO+'#include <lights_fragment_end>')};
  m.customProgramCacheKey=function(){return pk.call(this)+'|cine'};m.needsUpdate=true;return r}}
{const mk0=makeVehicle;makeVehicle=function(ci,...a){const m=mk0(ci,...a),T=m.T;if(S.set.q===0&&T.type==='f'&&!T.lo){cinePone(m,CINE.tipo||'lisa',0)}return m}}
/* ---- agua: gotas que suelta la banda + niebla detrás de cada auto (todo calculado en la GPU) ---- */
const AGU={};function cineAgua(k){if(k.cAg)return k.cAg;const T=k.m.T,mk=(n,niebla)=>{const g=AGU[n]||(AGU[n]=(()=>{const g=new THREE.BufferGeometry(),A=new Float32Array(n*4),r=rng(91+n);for(let i=0;i<n*4;i++)A[i]=r();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('sd',new THREE.BufferAttribute(A,4));return g})());
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:CINE.time,uV:{value:30},uW:{value:[new THREE.Vector4(T.fx,T.fr,T.fz,T.twF),new THREE.Vector4(-T.fx,T.fr,T.fz,T.twF),new THREE.Vector4(T.rx,T.rr,T.rz,T.twR),new THREE.Vector4(-T.rx,T.rr,T.rz,T.twR)]},uPx:{value:900},uC:{value:C(0xc4ccd4)},uA:{value:1},uLen:{value:CINE.lenta||1}},
   vertexShader:`attribute vec4 sd;uniform float uT,uV,uPx,uLen;uniform vec4 uW[4];varying float vA,vS;
    void main(){float q=fract(sd.w*7.31),t=fract(uT*(NIE?1.6:3.1)*uLen+sd.w);int w=int(floor(q*4.));vec4 W=w==0?uW[0]:w==1?uW[1]:w==2?uW[2]:uW[3];float sg=sign(W.x),V=min(uV,70.);vec3 p;float sz;
     if(NIE){float a=t*.55;p=vec3(W.x*(.9+.5*sd.y)+(sd.x-.5)*(.5+7.*a),.15+(.5+2.6*sd.y)*(1.-exp(-3.4*a)),W.z-.3-V*a*(.55+.35*sd.z));sz=.35+4.6*a;vA=(w<2?.030:.075)*(1.-t)*smoothstep(.0,.10,t)*min(1.,uV/35.);}
     else{float th=.10+sd.y*sd.y*1.5,u=min(V,9.)*(.55+.6*sd.z),a=t*.34;vec3 o=vec3(W.x+(sd.x-.5)*W.w,W.y-W.y*cos(th),W.z-W.y*sin(th)),v=vec3((sd.x-.5)*2.2+sg*(sd.z*sd.z)*2.6,u*sin(th)*.55+.5+sd.x*.7,-u*cos(th)*.75);
      p=o+v*a+vec3(0.,-4.9*a*a,-9.*a*a);p.y=max(p.y,.02);sz=.0035+.010*pow(sd.x*.5+fract(sd.w*13.7)*.5,3.);vA=.85*(1.-t*t);}
     vS=float(NIE);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float ps=sz*uPx/max(.05,-mv.z);if(!NIE)vA*=min(1.,ps*ps/1.7)*smoothstep(26.,9.,-mv.z);gl_PointSize=clamp(ps,1.3,22.);}`.replace(/NIE/g,niebla?'true':'false'),
   fragmentShader:`uniform vec3 uC;uniform float uA;varying float vA,vS;void main(){vec2 d=gl_PointCoord-.5;float l=length(d)*2.;float a=vS>.5?pow(max(0.,1.-l),1.6):smoothstep(1.,.35,l);if(a<.003)discard;gl_FragColor=vec4(uC*(vS>.5?.82:1.15),a*vA*uA);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }`});m.userData.agua=1;const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=niebla?6:7;k.m.g.add(o);return o};
 return k.cAg=[mk(k===player?1300:520,false)]}
/* ---- reflejo de los autos en la pista mojada ----
   Al empezar se sacan tres fotos de cada auto: de atrás, de frente y de costado (celdas chicas de una misma lámina). En carrera, cada auto apoya en el piso un rectángulo que va de sus
   ruedas hacia la cámara y muestra esa foto dada vuelta, corrida y estirada como en el asfalto con agua. Los 22 autos salen en una sola llamada */
const CREF={rt:null,o:null,pl:null,n:0,ok:false,cam:null};
function cineFoto(solo){const W=1024,H=1024,cw=128,ch=64,rt=CREF.rt||(CREF.rt=new THREE.WebGLRenderTarget(W,H,{encoding:THREE.sRGBEncoding,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter})),oc=CREF.cam||(CREF.cam=new THREE.OrthographicCamera(-1.2,1.2,1.2,0,.1,30)),ly=9,lu=[],P=new THREE.Vector3(),T=new THREE.Vector3(),
  bg=scene.background,au=scene.autoUpdate,tr=R.getRenderTarget(),cc=R.getClearColor(new THREE.Color()).clone(),ca=R.getClearAlpha(),su=R.shadowMap.autoUpdate;
 scene.traverse(o=>{if(o.isLight){o.layers.enable(ly);lu.push(o)}});oc.layers.set(ly);
 try{scene.background=null;scene.autoUpdate=false;R.shadowMap.autoUpdate=false;R.setClearColor(0x000000,0);rt.scissorTest=true;
  karts.forEach((k,i)=>{if(i>31||solo&&k!==solo)return;const g=k.m.g,L=[];g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&![].concat(o.material)[0].transparent){o.layers.enable(ly);L.push(o)}});
   const b=cineLar(k);for(let v=0;v<3;v++){const zc=v>1?b[0]:0;oc.position.copy(g.localToWorld(P.set(v>1?14:0,0,v>1?zc:v?14:-14)));oc.up.set(0,1,0);oc.lookAt(g.localToWorld(T.set(0,0,zc)));oc.updateMatrixWorld(true);oc.right=v>1?b[1]:1.2;oc.left=-oc.right;oc.updateProjectionMatrix();
    if(v>1)rt.viewport.set((i&3)*256,(8+(i>>2))*ch,256,ch);else rt.viewport.set((i%8)*cw,((i>>3)+v*4)*ch,cw,ch);rt.scissor.copy(rt.viewport);R.setRenderTarget(rt);R.clear();R.render(scene,oc)}for(const o of L)o.layers.disable(ly)})}
 finally{for(const o of lu)o.layers.disable(ly);scene.background=bg;scene.autoUpdate=au;R.shadowMap.autoUpdate=su;R.setClearColor(cc,ca);R.setRenderTarget(tr)}}
// centro y medio largo del auto
const cineLar=k=>{const m=k.m;if(!m._lar){const b=SMB.ok?smbSil(m).b:null;m._lar=b?[(b[2]+b[3])/2,(b[3]-b[2])/2*1.03]:[0,(m.T.len||5.4)/2+.2]}return m._lar};
function cineRefl(on){if(!on||!player){if(CREF.o)CREF.o.visible=false;return}
 if(CREF.pl!==player||CREF.n!==karts.length){CREF.pl=player;CREF.n=karts.length;CREF.ok=!camOnb;cineFoto()}else if(!CREF.ok&&!camOnb){CREF.ok=true;cineFoto(player)}
 let o=CREF.o;if(!o){const p=new THREE.PlaneGeometry(1,1,2,7),g=new THREE.InstancedBufferGeometry();g.setAttribute('position',p.attributes.position);g.setIndex(p.index);
  for(const q of['iA','iB','iC'])g.setAttribute(q,new THREE.InstancedBufferAttribute(new Float32Array(128),4).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{tR:{value:CREF.rt.texture},uMac:{value:texMacro},uWet:CINE.wet},
   vertexShader:`attribute vec4 iA,iB,iC;varying vec2 vU,vP;varying vec4 vO;varying vec3 vC;varying float vF,vG;
    void main(){vG=floor(iB.w/8.)/15.;float an=mod(iB.w,8.),sl=fract(iA.w)-.5,mi=step(5.,iC.z),sk=iC.z-10.*mi,x0=position.x*2.4*an+iC.w,/* de tres cuartos, el reflejo nace en la línea de ruedas del lado que se ve */D=max(1.,iB.z-sk*x0),H=max(.3,cameraPosition.y-iA.y-sl*D),L=D*1.2/(H+1.2),s=(position.y+.5)*L,t=s*H/max(.01,D-s)/1.2;vec2 d=iB.xy;float x=x0*(D-s)/D;vC=vec3(iC.xy,mi);s+=sk*x0;
     vec3 p=vec3(iA.x+d.x*s+d.y*x,iA.y+sl*s,iA.z+d.y*s-d.x*x);vU=vec2(position.x+.5,t);vP=p.xz;float ii=floor(iA.w);vO=vec4(mod(ii,8.),floor(ii/8.)+iC.x*4.,mod(ii,4.),8.+floor(ii/4.));
     float c=H/length(vec2(H,D-s));vF=.02+.98*pow(1.-c,5.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform sampler2D tR,uMac;uniform float uWet;varying vec2 vU,vP;varying vec4 vO;varying vec3 vC;varying float vF,vG;
    vec4 foto(vec2 q){q=clamp(q,vec2(.01,.02),vec2(.99,.98));vec4 c=vec4(0.);if(vC.y<.98)c=texture2D(tR,(vO.xy+q)*vec2(.125,.0625));if(vC.y>.02)c=mix(c,texture2D(tR,(vO.zw+vec2(vC.z>.5?1.-q.x:q.x,q.y))*vec2(.25,.0625)),vC.y);return c;}
    void main(){float mA=texture2D(uMac,vP*.013).r,mB=texture2D(uMac,vP*.0037+.31).r,n1=texture2D(uMac,vP*.31).r-.5,n2=texture2D(uMac,vP*.93).r-.5;
     float pu=smoothstep(0.,.42,uWet*1.05-.72+(mB-.5)*2.1+(mA-.5)*1.5),t=vU.y,k=1.-.55*pu,bl=mix(.34,.12,pu)*(.30+t);vec4 s=vec4(0.);float w=0.;
     vec2 q0=vec2(vU.x+(n1*.16+n2*.10)*(.2+t)*k,t+n2*.16*k);
     for(int i=0;i<5;i++){float f=(float(i)-2.)*.5,e=1.-.35*abs(f);vec2 q=q0+vec2(f*.02,f*bl);vec4 c=foto(q);
      float a=smoothstep(.05,.4,c.a)*e*step(abs(q.x-.5),.5)*step(abs(q.y-.5),.5);s+=vec4(c.rgb*a,a);w+=e;}
     s/=w;float at=smoothstep(1.05,.45,t)*smoothstep(-.01,.07,t)*vG*smoothstep(.08,.45,uWet);gl_FragColor=vec4(s.rgb*clamp(sqrt(vF)*1.15,0.,.9)*at,s.a*mix(.42,.80,clamp(vF*1.6,0.,1.))*at);}`});
  m.userData.agua=1;o=CREF.o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=2}
 if(o.parent!==scene)scene.add(o);const A=o.geometry.attributes.iA,B=o.geometry.attributes.iB,Z=o.geometry.attributes.iC;let n=0;
 for(let i=0;i<karts.length&&i<32;i++){const k=karts[i],g=k.m.g;if(!g.visible||k.cDs>170||k===player&&camOnb)continue;const p=g.position,dx=cam.position.x-p.x,dz=cam.position.z-p.z,D=Math.hypot(dx,dz),T=k.m.T;if(D<2.2)continue;
  const ux=dx/D,uz=dz/D,e=g.matrixWorld.elements,co=Math.abs(ux*e[8]+uz*e[10]),si=Math.sqrt(Math.max(0,1-co*co)),ws0=clamp((si-.45)/.3,0,1),ws=ws0*ws0*(3-2*ws0),b=(co*Math.abs(T.rz)+si*T.rx)*(1-ws)+ws*T.rx/Math.max(.45,si);if(D-b<1)continue;
  k.cRf=(k.cRf??1)+((k.off&&!k.asf?0:Math.min(1,tunW(k)*1.4))-(k.cRf??1))*.12;const fa=Math.round(k.cRf*15);if(!fa)continue;const q=k.idx,sl=trk.rel?clamp(trk.SL[q]*(ux*trk.tx[q]+uz*trk.tz[q]),-.4,.4):0;A.setXYZW(n,p.x+ux*b,Math.max(p.y,pisoEje(k)+.03)+.036+sl*b,p.z+uz*b,i+.5+sl);const la=cineLar(k),fp=e[8]*uz-e[10]*ux/* cuánto apunta la trompa a la derecha de la cámara */,fd=ux*e[8]+uz*e[10];B.setXYZW(n,ux,uz,D-b,co+si*la[1]/1.2+8*fa);Z.setXYZW(n,fd>0?1:0,ws,(fp>0?10:0)+(ws?ws*fd/(Math.abs(fp)<.45?.45*Math.sign(fp):fp):0),fp*la[0]);n++}
 A.needsUpdate=B.needsUpdate=Z.needsUpdate=true;o.geometry.instanceCount=n;o.visible=n>0}
// gotas gruesas que suelta la banda, solo de los autos cercanos; los chorros, el velo y las luces están en estela.js
function cineMoja(ag){const on=ag>.12;estela(ag);for(const k of karts){if(!on&&!k.cAg)continue;const p=k.m.g.position,ds=k.cDs=Math.hypot(p.x-cam.position.x,p.y-cam.position.y,p.z-cam.position.z);if(ds>30&&!k.cAg)continue;const o=cineAgua(k)[0];o.visible=on&&k.m.g.visible&&ds<30;if(!o.visible)continue;const u=o.material.uniforms;u.uV.value=Math.abs(k.vf||0);u.uA.value=(k===player&&(S.set.cam<2||S.set.cam>3)&&!window.__libre?.3:1)*Math.min(1,ag*tunW(k)*1.7);u.uPx.value=R.domElement.height/(2*Math.tan(cam.fov*Math.PI/360))*cam.zoom}}
/* pasto: menos verde puro, más oliva */
// el pasto real tira al amarillo; cuánto, lo dice el satélite en cada circuito. La foto satelital promedia todo el año y en la fecha de la carrera está más verde: por eso el .72
function cinePasto(){const D=trk&&HOR.d[trk.T.id],ts=D?clamp(D.h.gp[0]/D.h.gp[1]*.72,.66,1.05)/1.12:.6;
 scene.traverse(o=>{const m=o.material;if(!m||!m.userData||m.userData.pk!=='grass'||m.userData.ol)return;m.userData.ol=1;const c=m.color,l=c.r*.2126+c.g*.7152+c.b*.0722,r=l*1.12,g=l*1.06,k=c.r/c.g<.8?clamp((ts*c.g-c.r)/(r-c.r-ts*(g-c.g)),.15,.62):.62;c.lerp(new THREE.Color(r,g,l*.42),k).multiplyScalar(1.12)})}
// anillo pintado del flanco: el color dice qué goma es (blanda roja, media amarilla, dura blanca; intermedia verde, lluvia azul)
const cineMarcas={};function cineMarca(c){return cineMarcas[c]||(cineMarcas[c]=vehIbl(new THREE.MeshStandardMaterial({color:C(c),roughness:.6,vertexColors:true})))}
/* el anillo y las letras de afuera van pintados sobre el flanco: donde la goma se abre contra el piso, se abren con ella. Sin esto quedaban tapados justo en ese tramo.
   En la sombra del auto reciben la misma luz del piso que la goma */
const cineFlans=new Map();function cineFlan(b,R0,W0,X0){let u=cineFlans.get(b);if(!u)cineFlans.set(b,u={});const K=[R0.toFixed(3),W0.toFixed(3),X0.toFixed(3)].join();if(u[K])return u[K];const m=b.clone(),f=b.onBeforeCompile,ky=b.customProgramCacheKey;
 m.userData=Object.assign({},b.userData);delete m.userData.ibl;if(b.defines)m.defines=Object.assign({},b.defines);
 m.onBeforeCompile=function(sh,r){f.call(this,sh,r);sh.uniforms.uTy={value:new THREE.Vector4(R0,W0/2,X0,1)};sh.vertexShader=sh.vertexShader.replace('void main() {','uniform vec4 uTy;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>'+GOMV);rueLuz(sh)};
 m.customProgramCacheKey=function(){return ky.call(b)+'|flan'};return u[K]=m}
function cinePone(m,tipo,uso,col){const T=m.T,cc=col||GOMA[tipo].col||0xe8e8e8,pon=(g,R0,W0,X0,dir)=>g.traverse(o=>{if(!o.isMesh)return;if(o.name==='rubber')o.material=cineRub(tipo,R0,W0,X0,dir,uso,col);else if(o.name==='vc'&&T.lo)o.material=cineRub(tipo,R0,W0,X0,dir,uso,col,1);else if(o.name==='tyreMark')o.material=cineFlan(rueAro(cineMarca(cc),.64),R0,W0,X0);else if(o.name==='tyreTxt'&&typeof rueTxtM==='function')o.material=cineFlan(rueTxtM(),R0,W0,X0)});
 m.fw.forEach((f,i)=>pon(f.w,T.fr,T.twF,0,i?-1:1));if(m.ru&&m.ru.length>3){pon(m.ru[2].w,T.rr,T.twR,0,1);pon(m.ru[3].w,T.rr,T.twR,0,-1)}else pon(m.rw,T.rr,T.twR,T.rx,1)}
const ESP=vehIbl(new THREE.MeshStandardMaterial({color:new THREE.Color(.78,.81,.86),roughness:.05,metalness:1,side:THREE.DoubleSide}));
function cineEspejo(){const k=player;if(!k||!k.m||!k.T.mir)return;if(!k.m.cMi){const a=mirMesh(k);if(!a)return;let g=k.T.mir.vg;if(!g){g=a.geometry.clone();g.computeVertexNormals()}const o=k.m.cMi=new THREE.Mesh(g,ESP);a.parent.add(o)}k.m.cMi.visible=!camOnb}
// cada auto con la goma que corresponde a su categoría, al clima y, en el Mundial, al compuesto que tiene puesto
// cada auto apoya en su propio plano; los materiales que comparten varios autos usan el del más cercano a la cámara (CINE.gpC)
function cinePlano(){let n=karts.length!==CINE.gpN;for(const k of karts)if(k.gpM!==k.m){k.gpM=k.m;n=true}if(!n)return;CINE.gpN=karts.length;const D=new Map();for(const k of karts)k.m.g.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))if(m.userData.gp||m.userData.ibl)D.set(m,D.has(m)&&D.get(m)!==k?null:k)});
 for(const[m,k]of D){const g=m.userData.gp||(m.userData.gp={value:CINE.gpC});g.value=k&&k.gpv||CINE.gpC}}
function cineCerca(){let b=null,bd=1e9;for(const k of karts){if(!k.gpv||k===player&&karts.length>1)continue;const p=k.m.g.position,d=(p.x-cam.position.x)**2+(p.z-cam.position.z)**2;if(d<bd){bd=d;b=k}}if(b)CINE.gpC.copy(b.gpv)}
function cineGomas(){if(!RC)return;const ag=!CLI.on&&CINE.wet.value>.3;for(const k of karts){const f=k.m.T.type==='f',ktc=k.gNu===15?(k===player?k.nextT:k.ai&&k.ai.nextT)??k.tc:k.tc/* recién puestas: ya es el compuesto nuevo */;if(!f&&S.set.q)continue;const mj=ag||CLI.dec,tipo=!f?(mj?'kartll':k.ci===0?'mini':'kart'):CLI.on&&RC.pit?(ktc===3?'inter':ktc===4?'lluvia':'lisa'):mj?(k.ci===7?'inter':'lluvia'):'lisa',col=f&&tipo==='lisa'&&RC.pit&&TYRES[ktc]?parseInt(TYRES[ktc].c.slice(1),16):0,ke=tipo+col;if(k.cGo!==ke){k.cGo=ke;cinePone(k.m,tipo,0,col)}}}
/* ---- lente ---- */
/* Foco de las cámaras de televisión (boxes, festejo, podio, repetición). La escena se dibuja aparte y guarda en el alfa cuánto se sale de foco
   cada píxel. El desenfoque se junta a media resolución, 24 muestras por píxel, y se mezcla con la imagen nítida: unas 13 lecturas por píxel de
   pantalla en total. La primera versión hacía 77 a resolución completa y en el celular dejaba estas tomas en 22 cuadros por segundo */
const CPOST={rt:null,m:null,h1:null,h2:null,cam:null,t:0,foc:0};
function cinePost(){if(CPOST.m)return;CPOST.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const v='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  M=(u,f)=>{const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:v,fragmentShader:'varying vec2 vUv;\n'+f}),sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);m.userData.sc=sc;return m};
 CPOST.a=M({tD:{value:null}},'uniform sampler2D tD;void main(){gl_FragColor=texture2D(tD,vUv);}');
 // junta: cada muestra cuenta si su propio círculo de desenfoque llega hasta acá; lo de atrás no invade lo que está en foco. Alfa: cuánto invade lo de adelante
 CPOST.b=M({tD:{value:null},uD:{value:new THREE.Vector2()}},`uniform sampler2D tD;uniform vec2 uD;
  void main(){vec4 c0=texture2D(tD,vUv);float s0=abs(c0.a*2.-1.),tt=1.,am=0.;vec3 c=c0.rgb;vec2 v=vec2(1.,0.);
   for(int i=1;i<24;i++){v=mat2(-.7373688,.6754903,-.6754903,-.7373688)*v;float r=sqrt(float(i)/23.);vec4 s=texture2D(tD,vUv+v*r*uD);float q=s.a*2.-1.,sc=abs(q);
    if(q<0.)am=max(am,sc*smoothstep(r-.12,r+.12,sc));if(s.a>c0.a)sc=min(sc,s0*1.6);float k=smoothstep(r-.12,r+.12,sc);c+=mix(c/tt,s.rgb,k);tt+=1.;}
   gl_FragColor=vec4(c/tt,am);}`);
 CPOST.m=M({tD:{value:null},tB:{value:null},uP:{value:new THREE.Vector2()},uR:{value:8},uT:CINE.time,uG:{value:new THREE.Vector2(.12,.012)}},`uniform sampler2D tD,tB;uniform vec2 uP,uG;uniform float uT,uR;
  float h1(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
  void main(){vec4 c0=texture2D(tD,vUv),b=.25*(texture2D(tB,vUv+uP*vec2(.7,.25))+texture2D(tB,vUv+uP*vec2(-.25,.7))+texture2D(tB,vUv+uP*vec2(-.7,-.25))+texture2D(tB,vUv+uP*vec2(.25,-.7)));
   vec3 c=mix(c0.rgb,b.rgb,max(smoothstep(.8,2.4,abs(c0.a*2.-1.)*uR),smoothstep(1.2,4.5,b.a*uR)));
   vec2 d=(vUv-.5)*vec2(1.,.86);c*=1.-uG.x*smoothstep(.25,.8,length(d));c+=(h1(gl_FragCoord.xy+fract(uT)*91.7)-.5)*uG.y;gl_FragColor=vec4(c,1.);}`);
 // en estas tomas las piezas transparentes (sombras de contacto, humo, agua) no tocan el alfa: ahí va el foco
 const gl=R.getContext(),f0=gl.blendFunc,f1=gl.blendFuncSeparate;gl.blendFunc=function(x,y){if(CPOST.foc)f1.call(gl,x,y,0,1);else f0.call(gl,x,y)};gl.blendFuncSeparate=function(x,y,z,w){if(CPOST.foc)f1.call(gl,x,y,0,1);else f1.call(gl,x,y,z,w)}}
function cineSuelta(){for(const k of['rt','h1','h2'])if(CPOST[k]){CPOST[k].dispose();CPOST[k]=null}}
function cineRT(w,h){cinePost();if(CPOST.rt&&CPOST.rt.width===w&&CPOST.rt.height===h)return CPOST.rt;cineSuelta();const L={format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
 const rt=CPOST.rt=new THREE.WebGLMultisampleRenderTarget(w,h,Object.assign({encoding:THREE.sRGBEncoding},L));rt.samples=4;for(const k of['h1','h2'])CPOST[k]=new THREE.WebGLRenderTarget(Math.max(1,w>>1),Math.max(1,h>>1),Object.assign({depthBuffer:false},L));return rt}
function cineLente(w,h){const rt=cineRT(w,h),P=(m,d)=>{R.setRenderTarget(d);R.render(m.userData.sc,CPOST.cam)};R.resetState();CPOST.foc=1;try{R.setRenderTarget(rt);R.clear();R.render(scene,cam)}finally{CPOST.foc=0;R.resetState()}
 CPOST.a.uniforms.tD.value=rt.texture;P(CPOST.a,CPOST.h1);CPOST.b.uniforms.tD.value=CPOST.h1.texture;CPOST.b.uniforms.uD.value.set(CINE.radio*h/w,CINE.radio);P(CPOST.b,CPOST.h2);
 const u=CPOST.m.uniforms;u.tD.value=rt.texture;u.tB.value=CPOST.h2.texture;u.uP.value.set(1/CPOST.h2.width,1/CPOST.h2.height);u.uR.value=CINE.radio*h;P(CPOST.m,null);return rt}
/* Cuánto se desenfoca sale de la óptica: una cámara de cuadro completo (sensor de 24 mm de alto) a f/2,8. El círculo de confusión en el infinito,
   en alturas de pantalla, es sensor/(4·tan²(campo/2)·f·distancia): un plano general de boxes sale todo nítido y un teleobjetivo a tres metros, no */
const _fcv=new THREE.Vector3();
function cineFoco(){if(CINE.mano)return;/* tomas armadas a mano (pruebas y fotos) */let d=0,v=cam.fov;
 if(state==='podium')d=cam.position.distanceTo(POD.ct);else if(state==='replay'){if(REP.cm===0&&!(REP.heli>0))d=REP.pos.distanceTo(REP.look)}
 else if(!window.PHOTO){if(CREW.tv)d=camPos.distanceTo(camLook);else if(GAN.on===2&&player){player.m.hd.getWorldPosition(_fcv).sub(cam.position);const E=cam.matrixWorld.elements;d=-(_fcv.x*E[8]+_fcv.y*E[9]+_fcv.z*E[10])}}
 const t=Math.tan(v*Math.PI/360),r=d>0?.024/(4*t*t*2.8*d):0;if(r<.0018){CINE.radio=0;return}
 CINE.f.value=d;CINE.radio=Math.min(.013,r*1.35);CINE.ap.value=Math.min(1,r/CINE.radio)}
// el foco viaja en el canal alfa: lo transparente (vidrios, humo, rejas) se mezcla en el color pero no toca ese dato, así lo que está detrás de un vidrio sigue nítido
const cineAlfa=m=>{const n=m.blending===THREE.NormalBlending;if(m.premultipliedAlpha||!n&&m.blending!==THREE.AdditiveBlending)return;m.blending=THREE.CustomBlending;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=n?THREE.OneMinusSrcAlphaFactor:THREE.OneFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor};
let cineN=0,cineT=null;function cinePasa(){// marca los materiales opacos para que guarden el foco
 for(const k of karts)k.m.g.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.userData.fijo=1});
 scene.traverse(o=>{if(!o.material)return;for(const m of[].concat(o.material)){if(m.userData.coc!==undefined)continue;m.userData.coc=1;if(m.transparent||m.blending===THREE.AdditiveBlending)cineAlfa(m);else if(m.alphaToCoverage){/* su alfa recorta las hojas: que no pise la distancia */m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.ZeroFactor}if(o.name==='glove'&&!m.userData.gl){m.userData.gl=1;m.color.multiplyScalar(.6)}if(m.transparent||m.alphaToCoverage||m.isShaderMaterial||m.userData.agua||m.isSpriteMaterial||m.isPointsMaterial||m.defines&&'COC'in m.defines)continue;
   m.defines=Object.assign({},m.defines,{COC:''});const p=m.onBeforeCompile;m.onBeforeCompile=function(s,r){if(p)p.call(this,s,r);cineU(s,this.userData.fijo)};const k0=m.customProgramCacheKey,ps=p?p.toString():'';m.customProgramCacheKey=function(){return(k0===THREE.Material.prototype.customProgramCacheKey?ps:k0.call(this))+'|coc'};m.needsUpdate=true}})}
{const p0=podStart;podStart=function(){p0();cineN=0}}// el podio se arma recién al terminar: se marca en su primer cuadro, y así compila una sola vez y sale nítido
CINE.piso=cinePisoAgua;
const cineOn=()=>S.set.q===0&&!(window.stuScene&&stuScene()!==scene);
/* ---- clima de lluvia: cielo cubierto parejo, luz difusa y bruma. Sin sol directo no hay sombra dura: queda la de contacto y se ahorra dibujar el mapa de sombras ---- */
{const a0=skyMatP.onBeforeCompile;skyMatP.customProgramCacheKey=()=>'fondoNu';skyMatP.onBeforeCompile=s=>{a0(s);s.uniforms.uLlu=NIE.t;s.uniforms.uLlz=NIE.lz;s.uniforms.uLlp=NIE.p;s.uniforms.uNu=CLI.u.nu;s.uniforms.uLz=CLI.u.lz;s.uniforms.uMac={value:texMacro};s.uniforms.uTi=CINE.time;s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vDi;\nvoid main() {vDi=position;');s.fragmentShader=s.fragmentShader.replace('void main() {','uniform float uNu,uTi,uLz;uniform sampler2D uMac,uLlu;uniform vec3 uLlz,uLlp;varying vec3 vDi;\nvoid main() {').replace('#include <map_fragment>',`#include <map_fragment>
 if(uNu>.01){float y=normalize(vDi).y;vec3 c=mapTexelToLinear(texture2D(uLlu,vec2(vUv.x+uTi*.00012,vUv.y))).rgb;{float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(uLlp.x,l,uLlp.y)/max(l,.01);}c*=mix(1.,uLlp.z,smoothstep(.04,.70,y));diffuseColor.rgb=mix(diffuseColor.rgb,c*uLlz,smoothstep(0.,1.,uNu));}`)}}
// de noche el cielo es un degradé: con lluvia se tapa de nubes, iluminadas desde abajo por la ciudad y los focos
{const a0=skyMatV.onBeforeCompile;skyMatV.customProgramCacheKey=()=>'fondoNuV';skyMatV.onBeforeCompile=s=>{a0(s);Object.assign(s.uniforms,{uNu:CLI.u.nu,uMac:{value:texMacro},uTi:CINE.time,uFc:CLI.u.sky});s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vDi;\nvoid main() {vDi=position;');s.fragmentShader=s.fragmentShader.replace('void main() {','uniform float uNu,uTi;uniform vec3 uFc;uniform sampler2D uMac;varying vec3 vDi;\nvoid main() {').replace('#include <color_fragment>',`#include <color_fragment>
 if(uNu>.01){vec3 d=normalize(vDi);float y=max(d.y,0.);vec2 q=d.xz/(y+.15);float n=(texture2D(uMac,q*.043+uTi*vec2(.0011,.0007)).r-.5)*1.5+(texture2D(uMac,q*.125-uTi*vec2(.0009,.0016)).r-.5)*.8;diffuseColor.rgb=mix(diffuseColor.rgb,uFc*(1.+n*.8*smoothstep(.02,.30,y))*mix(1.04,.62,smoothstep(.06,.75,y)),uNu);}`)}}
let cineVe=null,cineVT=null;function cineVerde(){const ag=Math.round((CLI.u.nu.value*.6+Math.min(1,CINE.wet.value*2)*.4)*10)/10;if(cineVe===ag&&cineVT===trk)return;cineVe=ag;cineVT=trk;for(const q in ARBM)ARBM[q].m.color.setRGB(1-.20*ag,1-.34*ag,1-.26*ag);
 scene.traverse(o=>{const m=o.material;if(!m||!m.userData)return;if(m.userData.moj){const c0=m.userData.c0||(m.userData.c0=m.color.clone());m.color.copy(c0).multiplyScalar(1-m.userData.moj*ag);return}/* el ripio y las plantas dibujadas se oscurecen al mojarse */if(m.userData.pk!=='grass'||!m.userData.ol)return;const c0=m.userData.c0||(m.userData.c0=m.color.clone());m.color.copy(c0);if(ag){const l=c0.r*.2126+c0.g*.7152+c0.b*.0722;m.color.lerp(new THREE.Color(l,l,l),.36*ag).multiplyScalar(1-.24*ag)}})}
// con el cielo cubierto una cámara abre el diafragma: sin esto la pista mojada queda casi negra en el celu
const luzE=()=>1+(.24+.24*(1-Math.min(1,CINE.wet.value*3)))*CLI.u.nu.value;// nublado y seco: el asfalto sigue gris claro
let luzN=0,luzS=0,luzH=0,luzO=1;const luzC=new THREE.Color(),luzG=new THREE.Color(.80,.86,.92);function luzA(){const n=CLI.u.nu.value;if(luzN++||n<.01)return;luzC.copy(sun.color);if(trk&&!trk.night)sun.color.lerp(luzG,.9*n);/* con el cielo cubierto no hay sol naranja que valga: la luz llega pareja y gris */luzS=sun.intensity;luzH=hemi.intensity;luzO=sunSpr.material.opacity;const nb=trk&&trk.oc;/* nublado de base: con la lluvia vuelve a la luz de siempre */sun.intensity=luzS*(nb?1+2.5*n:1)*(1-.74*n);hemi.intensity=luzH*(nb?1+(.8/luzH-1)*n:1)*(1+.2*n+CLI.hm*(CLI.u.lz.value-1));sunSpr.material.opacity=luzO*Math.max(0,1-n*1.7);sunSpr.visible=n<.58}
{const e0=emit;emit=function(...a){if(CINE.wet.value>.2)return;e0(...a)}}
function luzB(){if(--luzN||!luzS)return;sun.intensity=luzS;sun.color.copy(luzC);hemi.intensity=luzH;sunSpr.visible=true;sunSpr.material.opacity=luzO;luzS=0}
{const c0=cockMirror;cockMirror=function(){if(!cineOn()){luzA();try{c0()}finally{luzB()}return}const e=R.toneMappingExposure;R.toneMappingExposure=e*luzE();luzA();try{c0()}finally{luzB();R.toneMappingExposure=e}}}
// manejando: directo a la pantalla. La pasada de foco solo existe en las tomas de cerca (CINE.radio>0)
{const d0=drawScene;drawScene=function(){edPaso();sueCuadro();if(!cineOn()){if(R.toneMapping===THREE.CustomToneMapping){R.toneMapping=THREE.ACESFilmicToneMapping;cineRefl(false);cineVerde();for(const k of karts)if(k.cAg)k.cAg.forEach(o=>o.visible=false)}if(window.stuScene&&stuScene()!==scene){d0();return}CINE.est.value=CINE.fijo??sstep(6,32,Math.abs(player&&player.vf||0));cliCuadro();cineVerde();estela(CINE.wet.value,[1,.8,.6,.4][S.set.q]);topeAgua();if(CLI.on&&S.set.q<3&&cineN++%30===0)cineGomas();const e=R.toneMappingExposure;R.toneMappingExposure=e*luzE();lenPaso();luzA();rflPaso(e);try{d0();if(LEN.g.length)CINE.nGot=lenDibuja(null,Math.floor(vpW*R.getPixelRatio()),Math.floor(vpH*R.getPixelRatio()))}finally{luzB();R.toneMappingExposure=e}return}
  R.toneMapping=THREE.CustomToneMapping;cineFoco();cinePlano();cineCerca();if(cineN%30===0)cineGomas();if(cineN++%30===0&&(CINE.radio>0||cineT!==trk)){cineT=trk;cinePasa();cinePasto()}CINE.time.value=(CINE.reloj??performance.now()/1000)%1000;cineEspejo();const ag=CINE.wet.value>.1;CINE.est.value=CINE.fijo??sstep(6,32,Math.abs(player&&player.vf||0));cliCuadro();cineVerde();cinePisoAgua(ag||CLI.on);cineIrr(scene.environment);cineMoja(CINE.wet.value);if(!ag)cineRefl(false);lenPaso();
  const e=R.toneMappingExposure;IBLD.value=1;CARBN.value=trk&&trk.night?1:0;PAINTL.value=1;PAINTK.value=trk&&trk.tod===3?.5:.74;/* bajo los focos el color pleno pasaba de 1 y la curva de tono lo viraba a rosado */PAINTE.value=(camOnb?.8:1)*(trk&&trk.tod===3?.45:1);R.toneMappingExposure=e*(CINE.exp||(e>1?1:sun.intensity<1.2||trk&&trk.tod===2?1.2:1.06))*luzE()*(state==='podium'&&POD.Y0>1.5?trk.tod===3?1.7:1.35:1);/* el balcón del podio está a la sombra: se expone para las caras */luzA();rflPaso(e*(CINE.exp||(e>1?1:sun.intensity<1.2||trk&&trk.tod===2?1.2:1.06)));if(ag)cineRefl(true);const w=Math.floor(vpW*R.getPixelRatio()),h=Math.floor(vpH*R.getPixelRatio());
  if((CINE.radio||0)*h>.5){CINE.f2.value=CINE.f.value;CINE.ap2.value=CINE.ap.value;CPOST.t=performance.now();if(TOPE.on&&ag&&TOPE.ll)topeEspejo(w,h);const rt=cineLente(w,h);TOPE.u.k.value=0;if(TOPE.on)topeRevela(w,h);if(LEN.g.length)CINE.nGot=lenDibuja(rt.texture,rt.width,rt.height)}
  else{if(CPOST.rt&&performance.now()-CPOST.t>2e4)cineSuelta();topeCuadro(w,h);if(LEN.g.length)CINE.nGot=lenDibuja(null,w,h)}
  luzB();R.toneMappingExposure=e}}

/* ---- Árboles: fotos (Blender) de árboles escaneados CC0. Un solo plano por árbol, girado hacia la cámara en el vértice: menos píxeles
   repetidos que los tres planos cruzados y siempre se ve la foto entera. Cada uno toma una de tres vistas, derecha o espejada */
const ARB={pine:[['firA',6.47,18.87],['firB',5.39,13.99],['firC',6.28,18.87]],broad:[['peqA',6.1,9.5],['peqB',8.55,9.5],['jacA',13.2,10.45]],palm:[['palB',3.91,14],['palA',7.39,9.2],['palC',6.54,11.2]]};
const ARBUV={firA:[.0009766,.171875,.0039063,.9980469,.4899],firB:[.1748047,.3662109,.0039063,.9980469,.471],firC:[.3691406,.534668,.0039063,.9980469,.5342],peqA:[.5375977,.6977539,.501953,.9980469,.4463],peqB:[.5375977,.7622070,.0019531,.4980469,.3026],jacA:[.7651367,.9985352,.6289063,.9980469,.5261],palB:[.7006836,.7622070,.5585938,.9980469,.5352],palA:[.7651367,.8867188,.0019531,.3046875,.5035],palC:[.8901367,.9990234,.0019531,.3730469,.6375]};
let arbT=null,arbP=null;const ARBM={};
// se pide junto con los datos del circuito: cuando la pista se arma, las fotos ya están y nada se compila en carrera
window.arbCarga=()=>arbP||(arbP=new Promise(ok=>{arbT=new THREE.TextureLoader().load('tex/arboles.webp',()=>{for(const q in ARBM)ARBM[q].m.visible=true;ok()},undefined,()=>{arbP=null;ok()});arbT.encoding=THREE.sRGBEncoding;arbT.anisotropy=1}));
window.cineArb=k=>{if(!ARB[k])return null;if(ARBM[k])return ARBM[k];
 if(!arbT)arbCarga();
 const uv=ARB[k].map(a=>new THREE.Vector4(...ARBUV[a[0]].slice(0,4))),dm=ARB[k].map(a=>new THREE.Vector3(a[1],a[2],ARBUV[a[0]][4]));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);
 const PRE='uniform vec4 uAv[3];uniform vec3 uAd[3];\nvoid main() {',
 // la malla no tiene giro ni escala propios: modelViewMatrix es la matriz de la cámara (o la del sol al dibujar la sombra)
 VX=n=>`{vec3 ap=instanceMatrix[3].xyz;float hs=fract(sin(dot(ap.xz,vec2(12.9898,78.233)))*43758.5453);int ai=int(min(hs*3.,2.));float fl=fract(hs*17.)<.5?-1.:1.;vec4 av=uAv[ai];vec3 ad=uAd[ai];
  float es=length(instanceMatrix[0].xyz);vec3 mr=vec3(modelViewMatrix[0][0],modelViewMatrix[1][0],modelViewMatrix[2][0]);
  ${n?'vec3 cp=-(transpose(mat3(modelViewMatrix))*modelViewMatrix[3].xyz);vec2 d2=normalize(cp.xz-ap.xz+1e-4);mr=vec3(d2.y,0.,-d2.x);':'mr=normalize(mr);'}
  aP=ap+mr*fl*(position.x-ad.z)*ad.x*es+vec3(0.,position.y*ad.y*instanceMatrix[1].y,0.);vUv=vec2(mix(av.x,av.y,position.x),mix(av.z,av.w,position.y));
  ${n?'aN=normalize(mr*fl*(position.x-ad.z)*1.5+vec3(d2.x,0.,d2.y)*.55+vec3(0.,.25+position.y*.75,0.));':''}}`,
 patch=(m,n,f=0)=>{m.onBeforeCompile=sh=>{sh.uniforms.uAv={value:uv};sh.uniforms.uAd={value:dm};if(n)Object.assign(sh.uniforms,HU);let v=sh.vertexShader.replace('void main() {',(n?'varying vec3 vArb;':'')+PRE+'vec3 aP,aN;').replace('#include <uv_vertex>','').replace('#include <project_vertex>',(n?'vArb=aP;':'')+'vec4 mvPosition=modelViewMatrix*vec4(aP,1.);gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>','vec4 worldPosition=vec4(aP,1.);');
   v=n?v.replace('#include <beginnormal_vertex>',VX(1)+' vec3 objectNormal=aN;').replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalize((modelViewMatrix*vec4(aN,0.)).xyz);'):v.replace('#include <begin_vertex>',VX(f)+'\n#include <begin_vertex>');sh.vertexShader=v;if(n)sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform vec3 uHo,uHsd,uHsc;varying vec3 vArb;\nvoid main() {').replace('#include <aomap_fragment>','#include <aomap_fragment>\n {float aL=max(dot(normalize(vArb-uHo),uHsd),0.),aV=smoothstep(.0,.05,diffuseColor.g-diffuseColor.r*.82);aL*=aL;reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.25,1.2,.5)*(aV*(aL*.4+aL*aL*aL*2.6))*dot(uHsc,vec3(3.6))*somL;}').replace('#include <map_fragment>','#include <map_fragment>\n {vec2 tx=dFdx(vUv)*vec2(2048.,1024.),ty=dFdy(vUv)*vec2(2048.,1024.);diffuseColor.a*=1.+.34*max(0.,.5*log2(max(dot(tx,tx),dot(ty,ty))));}')};m.customProgramCacheKey=()=>'arb'+(n?1:0);return m};
 const m=patch(new THREE.MeshLambertMaterial({map:arbT,alphaTest:.4,color:new THREE.Color(1,1,1)}),1);verdePatch(m);m.alphaToCoverage=true;m.visible=!!arbT.image;
 const d=patch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:arbT,alphaTest:.4,side:THREE.DoubleSide}),0);
 return ARBM[k]={g,m,d,z:brdArbM(patch(new THREE.MeshBasicMaterial({map:arbT,alphaTest:.25,side:THREE.DoubleSide}),0,1))}};

/* Todo lo nuevo se compila en la pantalla de carga, no en plena carrera: así no hay tirones la primera vez que aparece cada cosa */
{const p0=prewarm;prewarm=function(){if(window.stuSync)stuSync();/* viniendo del menú, el estudio sigue puesto hasta el próximo cuadro y no se compilaba nada de Ultra */if(S.set.q<3)esqArma();if(!cineOn()&&(CLI.on||CINE.wet.value>.05)&&player)try{if(S.set.q<3)cineGomas();const w=CINE.wet.value;CINE.wet.value=Math.max(w,.5);cliCuadro();estela(1);topeAgua();cliLluvia(1);if(S.set.q<3)lenPrep();CINE.wet.value=w}catch(e){if(window.errNote)errNote(e,'lluvia')}if(cineOn())try{const ag=CINE.wet.value>.3||CLI.on;R.toneMapping=THREE.CustomToneMapping;cineT=trk;cineGomas();cineEspejo();cliCuadro();cinePasa();cinePasto();cinePisoAgua(ag);cineIrr(scene.environment);
 if(ag){cineMoja(1);cineAgua(player);cineRefl(true);for(const k of karts)if(k.cAg)k.cAg.forEach(o=>o.visible=true);cliLluvia(1);lenPrep()}}catch(e){if(window.errNote)errNote(e,'ultra')}p0();cineHorno()}}
/* Un cuadro de verdad durante la carga, recortado a 2×2 píxeles y con todo a la vista, también lo que recién aparece más adelante (la lluvia, la
   estela, el humo, los mecánicos): se compilan todas las variantes y se suben texturas y mallas antes de largar, y no en plena carrera */
function cineHorno(){if(SIM||!player||R.getContext().isContextLost())return;const V=[],F=[],w=CINE.wet.value,c=[CLI.nu,CLI.ll,CLI.vll],m=cam.layers.mask,gom=[];
 try{if(S.set.q<3&&player.T.mir)mirMesh(player);/* los vidrios de los espejos nacían recién al pasar a la cámara de a bordo */if(CLI.on){CLI.nu=Math.max(CLI.nu,.6);CLI.ll=CLI.vll=.8;CINE.wet.value=Math.max(w,.6)}
  // si en esta carrera se pueden cambiar las gomas por el clima, quedan listas las tres: lisa, intermedia y de lluvia, en el auto propio y en los rivales
  if(S.set.q<3&&CLI.on&&RC.pit)for(const k of[player,karts.find(o=>o!==player)]){if(!k||!k.m.fw)continue;const T=k.m.T;let g=null;k.m.fw[0].w.traverse(o=>{if(!g&&o.isMesh&&(o.name==='rubber'||o.name==='vc'&&T.lo))g=o.geometry});
   if(g)for(const t of['lisa','inter','lluvia']){const o=new THREE.Mesh(g,cineRub(t,T.fr,T.twF,0,1,0,0,T.lo?1:undefined));o.position.copy(player.m.g.position);scene.add(o);gom.push(o)}}
  if(S.set.q<3)esqArma();if(CLI.on){estela(CINE.wet.value,1);for(const o of[EST.ve,EST.ch])if(o&&o.material.uniforms.tN.value.image)R.initTexture(o.material.uniforms.tN.value)/* con los autos quietos no hay agua en el aire y estas dos fotos se subían recién al largar */}scene.traverse(o=>{if(!o.visible&&!o.isLight){V.push(o);o.visible=true}if(o.frustumCulled){F.push(o);o.frustumCulled=false}});R.setScissor(0,0,2,2);R.setScissorTest(true);drawScene();if(cineOn()){const r0=CINE.radio;CINE.radio=.01;cineLente(4,4);CINE.radio=r0;cineSuelta()}if(S.set.cam===2||camOnb)cockMirror()}
 catch(e){if(window.errNote)errNote(e,'horno')}
 for(const o of gom)scene.remove(o);R.setScissorTest(false);cam.layers.mask=m;for(const o of V)o.visible=false;for(const o of F)o.frustumCulled=true;[CLI.nu,CLI.ll,CLI.vll]=c;CINE.wet.value=w;R.shadowMap.needsUpdate=true}
