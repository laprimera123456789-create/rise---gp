/* materia.js — cómo se leen el pasto, los pianos, los árboles y la orilla de la pista en todas las calidades.
   Nada es liso ni parejo: el pasto tiene matas, manchas secas y zonas más tupidas; la pintura del piano se gasta y se mancha de goma; entre el asfalto y el
   pasto hay una franja de tierra despareja. Los números de cada cosa están acá para poder ajustarlos juntos. */
const MATU={ve:{value:new THREE.Vector4(.76,.80,.84,.84)},/* árboles: saturación y tinte */pa:{value:new THREE.Vector4(.66,.94,.62,.85)},/* pasto: saturación, brillo, manchas secas, grano */pi:{value:new THREE.Vector4(2.5,1,1,0)}/* pianos: largo del bloque, gasto, goma */};
const VERDF=`uniform vec4 uMvE;vec3 verd(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));return mix(vec3(l),c,uMvE.x)*uMvE.yzw;}\n`;
function verdePatch(m){if(!m||m.userData.vd)return m;m.userData.vd=1;const p=m.onBeforeCompile,k0=m.customProgramCacheKey,ps=p?p.toString():'';m.onBeforeCompile=function(s,r){if(p)p.call(this,s,r);s.uniforms.uMvE=MATU.ve;const k=s.fragmentShader.includes('#include <map_fragment>')?'#include <map_fragment>':'#include <color_fragment>';s.fragmentShader=s.fragmentShader.replace('void main() {',VERDF+'void main() {').replace(k,k+'\n diffuseColor.rgb=verd(diffuseColor.rgb);')};
 m.customProgramCacheKey=function(){return(k0===THREE.Material.prototype.customProgramCacheKey?ps:k0.call(this))+'|vd'};return m}
// pasto: tin = color de la pista, p1 y p2 = la foto a dos escalas dividida por su promedio, z = distancia
const PASTF=`uniform vec4 uMvP;vec3 pasto(vec3 tin,float p1,float p2,vec2 P,float z){float a=texture2D(uMac,P*.013).r,b=texture2D(uMac,P*.0037+.31).r,c=texture2D(uMac,P*.061+.17).r,d=texture2D(uMac,P*.23+.4).r,l=dot(tin,vec3(.2126,.7152,.0722));
 vec3 v=mix(vec3(l),tin,uMvP.x),s=l*vec3(1.60,1.30,.72),o=v*vec3(.58,.72,.58);float ms=smoothstep(.44,.80,b*.42+a*.36+c*.30+(p2-1.)*.16),mo=smoothstep(.46,.80,(1.-a)*.5+(1.-c)*.5+(1.-p2)*.12);
 vec3 k=mix(mix(v,o,mo*.6),s,ms*uMvP.z);float g=mix(1.,p1*(.45+.55*p2),uMvP.w*(1.-.55*smoothstep(25.,160.,z)));k*=uMvP.y*g*(.80+.40*d);return mix(k,l*vec3(.98,1.04,.74)*uMvP.y,smoothstep(60.,700.,z)*.30);}\n`;
// piano: c = pintura, s = (metros al costado, metros a lo largo), gr = grano 0 a 1, pie = tamaño de un punto de pantalla en metros
const PIANF=`uniform vec4 uMvK;vec3 pian(vec3 c,vec3 s,float gr,float pie,sampler2D mc){float u=s.y/uMvK.x,dj=abs(fract(u+.5)-.5)*uMvK.x,w=max(pie,.006),j=(1.-smoothstep(.016,.016+w,dj))*min(1.,.05/w),ad=clamp((abs(s.x)-7.4)/2.2,0.,1.);
 float n1=texture2D(mc,vec2(s.x*.37,s.y*.043)).r,n2=texture2D(mc,vec2(s.x*.9+.3,s.y*.21)).r,n3=texture2D(mc,vec2(s.x*1.35+.7,s.y*.0075)).r,n4=texture2D(mc,vec2(s.x*.16,s.y*.0031+.5)).r;
 float ga=smoothstep(.60,.86,n1*.45+n2*.33+gr*.34+(1.-ad)*.10)*uMvK.y,go=clamp((smoothstep(.40,.72,n3)*.75+smoothstep(.45,.75,n1)*.25)*mix(1.,.25,ad)*(.45+.9*n4),0.,1.)*uMvK.z,l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(l),c,.88)*(.86+.24*gr);c=mix(c,vec3(.165,.158,.145)*(.6+.8*gr),ga*.62);c=mix(c,vec3(.016)+c*.14,go*.62);float r=abs(fract(s.y/.42)-.5)*2.;c*=1.-.10*smoothstep(.55,.95,r)*smoothstep(.10,.02,pie);return c*(1.-j*.72);}\n`;
const mateUni=u=>Object.assign(u,{uMvK:MATU.pi});
/* orilla: la franja donde el asfalto termina en pasto. Un borde recto y perfecto es lo que más delata a un juego: acá el pasto se mete en el asfalto y la
   tierra que levantan las ruedas lo tapa a manchas. Va en metros sobre la cinta; el dibujo sale del ruido y no de una foto */
function orillaMat(tin,o){const m=new THREE.MeshLambertMaterial(Object.assign({color:0xffffff,transparent:true,depthWrite:false},o));m.userData.cli=2;m.userData.moj=.35;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uMac:{value:texMacro},uOt:{value:C(tin)},uMvP:MATU.pa});
  s.vertexShader=s.vertexShader.replace('void main() {','attribute vec3 sm;varying vec3 vOs;varying vec2 vOw;varying float vOu;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n vOs=sm;vOu=uv.x;vOw=(modelMatrix*vec4(position,1.)).xz;');
  s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform sampler2D uMac;uniform vec3 uOt;varying vec3 vOs;varying vec2 vOw;varying float vOu;${PASTF}void main() {`).replace('#include <map_fragment>',`{float x=(vOs.x>0.?vOu:1.-vOu)*1.9-.35,y=vOs.y,n1=texture2D(uMac,vec2(y*.031,.3)).r,n2=texture2D(uMac,vOw*.34).r,n3=texture2D(uMac,vOw*1.7).r,n4=texture2D(uMac,vec2(y*.0047,.77)).r;
    float bo=(n1-.5)*.75+(n2-.5)*.42+(n3-.5)*.22,e=x-bo*.55,ti=smoothstep(.25,.75,n4*.75+n2*.25),an=.35+1.25*n4;
    vec3 tie=mix(vec3(.150,.112,.074),vec3(.235,.190,.128),n3)*(.75+.5*n2),pa=pasto(uOt,.7+.6*n3,1.,vOw,1./gl_FragCoord.w);
    diffuseColor.rgb*=mix(pa,tie,ti*(1.-smoothstep(an*.45,an,e))*.85);diffuseColor.a=smoothstep(-.03,.05,e)*(1.-smoothstep(an*.7,an+.25,e+(n3-.5)*.35));}`)};m.customProgramCacheKey=()=>'orilla';return m}
