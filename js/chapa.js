'use strict';
/* ================= chapa usada: suciedad, brillo desparejo, juntas y broches =================
   Un auto de carrera sale limpio del box y vuelve gris: goma y polvo de freno detrás de las ruedas, tierra en los bajos, marcas de
   piedritas en la trompa. Todo sale de la posición en el auto (en metros) y no de la librea: sirve para cualquier dibujo, no suma archivos
   y cuesta dos lecturas de textura por píxel de pintura.
   uSu: x = suciedad seca, y = barro de lluvia, z = corrimiento propio de cada auto, w = juntas a la vista (1) o no (0).
   uCh: z del eje delantero, z del eje trasero, z de la unión de la trompa, z de la tapa de motor. */
const CHP={t:null,dbg:0,tt:0,
 // partes sin pintar (piso, suspensión, soportes): un material para todos los autos, así que llevan la suciedad del auto del jugador
 g:{su:{value:new THREE.Vector4(0,0,.5,0)},ch:{value:new THREE.Vector4(1.76,-1.8,9,.1)},jun:0}};
function chpTex(){if(CHP.t)return CHP.t;const n=256,r=rng(77),D=new Uint8Array(n*n*4),
 val=(cx,cy)=>{const g=new Float32Array(cx*cy);for(let i=0;i<g.length;i++)g[i]=r();return(x,y)=>{const u=x/n*cx,v=y/n*cy,i=u|0,j=v|0,f=u-i,h=v-j,s=f*f*(3-2*f),t=h*h*(3-2*h),a=j*cx,b=(j+1)%cy*cx,k=(i+1)%cx;return(g[a+i]*(1-s)+g[a+k]*s)*(1-t)+(g[b+i]*(1-s)+g[b+k]*s)*t}},
 r1=val(48,5),r2=val(110,11),r3=val(20,3),g1=val(6,6),g2=val(14,14),g3=val(34,34),a1=val(128,128),B=new Float32Array(n*n);
 // piedritas y goma: motas de 3 a 9 mm, con el centro marcado
 for(let i=0;i<230;i++){const x=r()*n,y=r()*n,R=.7+r()*r()*2.4,k=.45+r()*.55;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const X=Math.floor(x)+a,Y=Math.floor(y)+b,d=Math.hypot(X-x,(Y-y)*.8),v=k*Math.max(0,Math.min(1,R-d+.5)),q=((Y+n)%n)*n+(X+n)%n;if(v>B[q])B[q]=v}}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=y*n+x,i=q*4,s=r1(x,y)*.42+r2(x,y)*.33+r3(x,y)*.25,g=g1(x,y)*.45+g2(x,y)*.33+g3(x,y)*.22,c=(v,a,b)=>255*Math.max(0,Math.min(1,(v-a)/(b-a)));
  D[i]=c(s,.24,.78);D[i+1]=c(g,.24,.76);D[i+2]=B[q]*255;D[i+3]=a1(x,y)*255}
 const t=CHP.t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t}
const CHPV='varying vec3 vBp,vBn;\n',CHPF=`
#define CHAPA
varying vec3 vBp,vBn;uniform vec4 uSu,uCh;uniform sampler2D tSu;float chD=0.,chG=0.,chO=1.;
float chJ(float d,float f){return(1.-smoothstep(.0013,.0013+f,abs(d)))*min(1.,.0042/f);}
void chapa(inout vec3 c){vec3 q=uCh.w<0.?vBp*1.9:vBp,n=normalize(vBn);chO=1.-.80*smoothstep(.25,.75,-n.x*sign(q.x))*smoothstep(uCh.y+.25,uCh.y-.05,q.z)*smoothstep(.12,.28,q.y);/* cara de adentro del alerón: enfrente tiene la otra deriva y el plano, todo oscuro */n=abs(n);float ax=abs(q.x),sd=smoothstep(.42,.72,n.x);
 vec4 t=mix(texture2D(tSu,vec2(q.x*1.25+uSu.z,q.z*.62+uSu.z*1.7)),texture2D(tSu,vec2(q.y*1.25+uSu.z*2.3,q.z*.62+uSu.z)),sd);
 float a=(q.z-uCh.x+.95)/.55,m1=exp(-a*a)*smoothstep(.16,.52,ax)*(1.-smoothstep(.35,.85,q.y)),m2=1.-smoothstep(.03,.42,q.y),m3=smoothstep(uCh.y+1.15,uCh.y-.35,q.z),m4=smoothstep(uCh.x+.05,uCh.x+1.05,q.z);
 float fi=(.20+1.05*m1+.85*m2*(1.-.5*m4)+.80*m3+.30*m4)*(.30+1.45*t.r*(.40+.95*t.g)),d=clamp(uSu.x*(fi*1.15+t.b*(1.5*m4+.95*m1+.20)),0.,.86);
 float w=clamp(uSu.y*(.26+.75*m1+.72*m2+.66*m3+.18*m4)*(.30+1.05*t.r+.35*t.g),0.,.80);
 #ifdef JUNTAS
 if(uSu.w>.5){float f=length(fwidth(q))*.75,z=q.z,j=0.,b=0.;CHJUN
  c*=1.-.80*j;c=mix(c,vec3(.36,.37,.39),b);chG+=.25*j;}
 #endif
 c=mix(c,mix(vec3(.020,.019,.018),vec3(.205,.168,.122),clamp(m2*.9+m1*.55-m3*.45,0.,1.)),d*.80);
 c=mix(c,vec3(.150,.134,.112),w);chD=max(d,w*.55);chG+=.012+.05*t.g+.03*t.a+.35*d;
 #ifdef CHDBG
 vec3 h=abs(fract(q*4.+.5)-.5)/4.;float g=length(fwidth(q));vec3 e=1.-smoothstep(vec3(0.),vec3(g*1.2),h);vec3 l=abs(fract(q+.5)-.5);vec3 k=1.-smoothstep(vec3(0.),vec3(g*2.5),l);c=mix(vec3(.6),vec3(0.,0.,1.),e.z);c=mix(c,vec3(0.,.6,0.),e.y);c=mix(c,vec3(1.,.6,0.),e.x);c=mix(c,vec3(1.,0.,0.),max(k.z,max(k.y,k.x)));
 #endif
}
`;
// juntas de la fórmula: unión de la trompa, tapa de los amortiguadores con sus broches, tapa de motor y tapas de los pontones
CHP.jun=`
  float ar=step(.5,n.y),la=step(.30,n.x),d,e;
  #define BRO(S,D) b=max(b,(1.-smoothstep(.0050,.0050+f,length(vec2(mod((S)+.08,.16)-.08,D))))*min(1.,.0075/f));
  j=max(j,chJ(z-uCh.z,f)*step(ax,.34)*step(.12,q.y));
  if(abs(z-uCh.x+.42)<.30&&ax<.2){vec2 p=abs(vec2(q.x,z-uCh.x+.42))-vec2(.080,.185)+.03;e=length(max(p,vec2(0.)))+min(max(p.x,p.y),0.)-.03;j=max(j,chJ(e,f)*ar);vec2 r=vec2(ax-.062,abs(abs(z-uCh.x+.42)-.084)-.081);b=max(b,ar*(1.-smoothstep(.0045,.0045+f,length(r)))*min(1.,.007/f));}
  if(z<-.08&&z>uCh.y+.02){d=q.y-(.705+.10*z);j=max(j,chJ(d,f)*la);BRO(z,(d-.020)+(1.-la))}
  if(ax>.21&&q.y<.70&&z>uCh.y+.30){d=z-uCh.w;j=max(j,chJ(d,f));d=z-uCh.w+.86;j=max(j,chJ(d,f));BRO(mix(ax,q.y,sd),z-uCh.w+.020)}
  #undef BRO
`;
// se le agrega a la pintura desde vehIbl (core.js): m.userData.su = {su:{value:Vector4}, ch:{value:Vector4}}
function chpMat(sh,m){const u=m.userData.su;sh.uniforms.uSu=u.su;sh.uniforms.uCh=u.ch;sh.uniforms.tSu={value:chpTex()};
 sh.vertexShader=CHPV+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBp=position;vBn=normal;');
 sh.fragmentShader=(u.jun?'#define JUNTAS\n':'')+(CHP.dbg?'#define CHDBG\n':'')+CHPF.replace('CHJUN',CHP.jun)+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nchapa(diffuseColor.rgb);')
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.82,chD);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef CLEARCOAT\nmaterial.clearcoat*=1.-.88*chD;material.clearcoatRoughness=min(1.,material.clearcoatRoughness+chG);\n#endif')}
/* cuánto junta cada auto. Sale con la vuelta de formación encima y a los 25 km (10 en karts, que van más cerca del piso) está gris; salirse
   de la pista suma tierra en el momento, y con el piso mojado el barro lo tapa en un par de vueltas */
function chpSale(k){const u=k.m.M.su;if(!u)return;const v=k.ai?karts.length*3%5/5:.5;u.value.x=RC&&RC.mode==='race'?.07+.06*v:.03;u.value.y=0;if(!k.ai){CHP.g.su.value.set(u.value.x,0,.5,0);CHP.g.ch.value.copy(k.T.ch.value)}}
function chpTick(dt){CHP.tt+=dt;if(CHP.tt<.5)return;const h=CHP.tt;CHP.tt=0;if(state!=='race')return;const W=CLI.on?CLI.ag:0;
 for(const k of karts){const u=k.m.M.su;if(!u||k.dnf)continue;const s=u.value,v=Math.abs(k.vf||0),D=k.T.type==='kart'?1e4:2.5e4,q=v*h/D;
  s.x=Math.min(.95,s.x+q*.80*(1-.7*W)+(k.off&&v>4?h*.05*Math.min(1,v/15):0));if(W>.12)s.y=Math.min(.92,s.y+q*2.1*Math.min(1,W*1.3)*(1-s.y*.6));
  if(k===player){CHP.g.su.value.x=s.x;CHP.g.su.value.y=s.y}}}
