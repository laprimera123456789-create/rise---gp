'use strict';
/* ================= lluvia: lo que se ve =================
   Todo se calcula en la GPU y entra en dos pedidos de dibujo:
   · trazos que caen en tres profundidades: pocos y fuera de foco pegados al lente, muchos y finos hasta 28 m
   · cortinas: un cilindro alrededor de la cámara con los trazos lejanos. El eje es la dirección en que llega el agua, así la perspectiva sale bien en
     cualquier ángulo. Tapan lo que está atrás (árboles, autos lejos) y dejan limpio el auto propio
   · salpicaduras: coronas y anillos en la pista, y gotas que revientan sobre el auto
   Y la pista mojada refleja lo que de verdad hay alrededor: al cargar se calcula, para cada tramo, la línea de árboles, tribunas y edificios.
   A 300 km/h la lluvia real llega casi horizontal: en pantalla son rayas que salen del punto de fuga y parecen velocidad, no agua. Por eso la
   velocidad del auto cuenta solo en parte: los trazos se inclinan hasta unos 40 grados y nunca dejan de caer del cielo */
const LLU={q:-1,t:0,D:0,tm:{value:0},me:null,ve:null,tv:null,skT:null,k:null,O:new THREE.Vector3(),G:new THREE.Vector2(),R:new THREE.Vector3(0,-9.6,0),d:new THREE.Vector3(0,0,1),
 v:new THREE.Vector3(),c:new THREE.Vector3(0,1e6,0),X:new THREE.Vector3(1,0,0),Z:new THREE.Vector3(0,0,1),A:new THREE.Vector3(0,-1,0),a:new THREE.Vector3(),
 // por calidad (Ultra, Alta, Media, Baja): trazos, trazos pegados al lente, salpicaduras en la pista y sobre el auto
 N:[1600,1200,850,420],C:[56,40,24,0],S:[1400,1000,600,0],K:[150,100,60,0]};
// el agua se mueve con un corrimiento propio: a baja velocidad sigue al mundo; rápido, llega a lo sumo a 8,5 m/s (y el piso a 16)
function lluPaso(){const t=CINE.time.value,dt=t-LLU.t,p=cam.position,v=LLU.v;LLU.t=t;if(dt>0&&dt<4&&state!=='paused'){const a=LLU.a.copy(p).sub(LLU.c).divideScalar(dt);if(a.lengthSq()<16900)v.lerp(a,1-Math.exp(-dt*7))}/* un corte de cámara no cuenta como velocidad */LLU.c.copy(p);
 if(!(dt>0)||state==='paused')return;/* en pausa el agua también queda quieta */LLU.tm.value=(LLU.tm.value+Math.min(dt,.1))%1000;const s=Math.hypot(v.x,v.z)||1e-3,vd=8.5*(1-Math.exp(-s/26)),vg=16*(1-Math.exp(-s/16)),d=Math.min(dt,.1),g=1.5*(1+.45*Math.sin(t*.31)+.3*Math.sin(t*.83)),w=(trk?trk.ti:0)*2.4+1;
 LLU.a.set(Math.cos(w)*g-v.x/s*vd,-9.6,Math.sin(w)*g-v.z/s*vd);LLU.R.lerp(LLU.a,1-Math.exp(-Math.min(dt,1)*4));LLU.O.addScaledVector(LLU.R,d);if(LLU.O.lengthSq()>1.6e7)LLU.O.set(0,0,0);LLU.D=(LLU.D+LLU.R.length()*d)%5040;
 LLU.G.x=(LLU.G.x-v.x/s*vg*d)%5200;LLU.G.y=(LLU.G.y-v.z/s*vg*d)%5200;
 LLU.A.copy(LLU.R).normalize();LLU.X.crossVectors(LLU.A,LLU.a.set(0,0,1)).normalize();LLU.Z.crossVectors(LLU.X,LLU.A)}
function lluArma(){const M=LLU.N[0]+LLU.C[0]+LLU.S[0]+LLU.K[0],g=new THREE.InstancedBufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('sd',new THREE.InstancedBufferAttribute(new Float32Array(M*4),4));
 // sd.w: 0 a 1 trazo · 1 a 2 trazo pegado al lente · 2 a 3 corona en la pista · 3 a 4 anillo en la pista · 4 a 5 sobre el auto (xyz: el punto)
 const u={uT:LLU.tm,uI:{value:1},uC:{value:new THREE.Color()},uP:{value:new THREE.Vector4(1,1,1,0)},uF:{value:LLU.d},uO:{value:LLU.O},uR:{value:LLU.R},uG:{value:LLU.G},uK:{value:new THREE.Matrix4()},uY:{value:0},uSl:{value:new THREE.Vector2()},uW:{value:new THREE.Vector4()},uN:{value:new THREE.Vector4()},uB:{value:new THREE.Vector4()},uBh:{value:new THREE.Vector3()}},
 m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:u,
  vertexShader:`attribute vec4 sd;uniform float uT,uI,uY;uniform vec4 uP;uniform vec3 uO,uR,uF;uniform vec2 uG,uSl;uniform mat4 uK;uniform vec4 uW,uN,uB;uniform vec3 uBh;varying float vA,vS,vT;varying vec2 vQ;
   bool adn(vec3 p){vec2 q=p.xz-uB.xy;return uBh.z>.5&&p.y<uBh.x&&dot(q,uB.zw)>0.&&abs(q.x*uB.w-q.y*uB.z)<uBh.y;}
   float h1(float n){return fract(sin(n)*43758.5453);}
   void main(){vQ=position.xy;vS=0.;vA=0.;vT=0.;gl_Position=vec4(2.,2.,2.,1.);mat3 vm=mat3(viewMatrix);
    if(sd.w>=4.){// gota que revienta sobre el auto: el aire la corre para atrás
     float ph=uT*(6.+2.*fract(sd.w*13.))+sd.w*91.,c=floor(ph),t=fract(ph);if(h1(sd.w*53.+c*3.1)>.25+.6*uI||adn((uK*vec4(sd.xyz,1.)).xyz-cameraPosition))return;vec3 p=vm*((uK*vec4(sd.xyz,1.)).xyz-cameraPosition+vec3(0.,.012+.05*t,0.)+uR*vec3(1.,0.,1.)*t*.012);
     float s=(.008+.011*h1(c+sd.w*7.))*(1.+1.4*t);p.xy+=vec2(position.x,position.y*2.-1.)*s;gl_Position=projectionMatrix*vec4(p,1.);vS=3.;vA=uP.z*.62*(1.-t*t)*smoothstep(.7,1.6,-p.z)*smoothstep(26.,12.,-p.z);return;}
    if(sd.w>=2.){bool an=sd.w>=3.;float ph=uT*(an?2.6:5.6)*(.8+.4*sd.x)+sd.x*17.,c=floor(ph),t=fract(ph);if(h1(sd.y*31.+c*5.3)>.15+.85*uI)return;
     vec2 B=vec2(an?14.:26.),ce=uF.xz*(an?5.5:11.);vec3 p=vec3(0.,uY,0.);p.xz=mod(vec2(h1(sd.y*91.+c*7.1),h1(sd.z*57.+c*3.3))*B+uG-ce,B)-B*.5+ce;p.y+=dot(uSl,p.xz);if(adn(p))return;
     vec3 rel=p+cameraPosition-uK[3].xyz;if(an&&abs(dot(rel,uK[0].xyz))>5.2)return;
     if(an){float s=.015+.075*sqrt(t)*(.5+.7*sd.z);p+=vec3(position.x,0.,position.y*2.-1.)*s;}
     vec2 l=p.xz-uW.xy;float ls=dot(l,vec2(-uN.y,uN.x)),en=smoothstep(uW.z+.9,uW.z-.1,abs(dot(l,uN.xy)-uN.z*ls*ls));if(an&&en<.5)return;
     vec3 q=vm*p;float d=-q.z;if(d<.3)return;if(!an){float s=.022+.030*sd.z*sd.z+.006*sd.y;q.xy+=vec2(position.x,position.y*1.5-.12)*s;}
     gl_Position=projectionMatrix*vec4(q,1.);vS=an?2.:1.+sd.y*.4;vT=t;vA=uP.z*(.16+.84*en)*(an?.30*(1.-t)*uP.w:.95)*smoothstep(an?12.:24.,an?6.:9.,d)*smoothstep(.6,1.5,d);return;}
    bool N=sd.w>=1.,L=sd.w>.42;vec3 B=N?vec3(5.,4.4,5.):L?vec3(30.,15.,30.):vec3(14.,9.,14.),ce=uF*(B.x*.5-(N?.3:L?3.:1.));ce.y=N?.1:L?2.4:1.;float k=.84+.32*sd.y;
    vec3 p=mod(sd.xyz*B+uO*k-ce,B)-B*.5+ce;if(adn(p))return;vec3 a=vm*p,b=vm*(p-uR*k*(N?.034:L?.068:.050));float d=-a.z,e=-b.z;if(d<.35||e<.35)return;
    // extremo de abajo y de arriba del trazo, ya en pantalla; el ancho nunca baja de lo que se ve en un teléfono
    vec4 A=projectionMatrix*vec4(a,1.),C=projectionMatrix*vec4(b,1.);vec2 s=(C.xy/C.w-A.xy/A.w)*vec2(uP.x,1.);float l=length(s);vec2 n=l>1e-5?vec2(-s.y,s.x)/l:vec2(1.,0.);
    float w=max(uP.y*(N?1.:.72+.5*sd.x),(N?.0040:.0036)/d*projectionMatrix[1][1])+(N?uP.y*3./d:0.);vec4 q=position.y<.5?A:C;q.xy+=n*position.x*w/vec2(uP.x,1.)*q.w;gl_Position=q;
    vA=uP.z*(N?.17*smoothstep(.4,.95,d)*smoothstep(4.6,2.6,d):L?(.26+.30*sd.x)*smoothstep(3.,6.5,d)*smoothstep(28.,17.,d):(.34+.40*sd.x)*smoothstep(1.1,2.6,d)*smoothstep(13.,8.,d));}`,
  fragmentShader:`uniform vec3 uC;varying float vA,vS,vT;varying vec2 vQ;
   float rayo(vec2 q,float an,float l){vec2 d=vec2(sin(an),cos(an));float p=q.x*d.y-q.y*d.x,s=dot(q,d)/l;return exp(-p*p*170.)*smoothstep(.10,.5,s)*smoothstep(1.,.6,s)*.55;}
   void main(){float a,x=vQ.x,y=vQ.y;if(vS<.5)a=(1.-x*x)*(1.-x*x)*smoothstep(0.,.10,y)*(1.-y*.72)*smoothstep(1.,.80,y);
    else if(vS<1.5){// el golpe contra el piso y el agua que salta: a la vista son rayitas cortas que se abren, no bolitas
     float t=vT,h=(vS-1.)*2.5,L=.30+.70*t;vec2 q=vec2(x,y*1.5-.12);a=exp(-dot(q*vec2(1.,2.1),q*vec2(1.,2.1))*(7.+20.*t))*(1.-t);
     a+=rayo(q,-1.05+.6*h,(.45+.55*h)*L)+rayo(q,-.30+.5*h,(1.15-.5*h)*L)+rayo(q,1.0-.5*h,(.95-.5*h)*L);a=min(1.,a)*(1.-t*t);}
    else if(vS<2.5){float c=length(vec2(x,y*2.-1.))-.78;a=exp(-c*c*90.);}
    else{float c=y*2.-1.;a=exp(-(x*x+c*c)*3.2);}
    gl_FragColor=vec4(uC,a*vA);}`});
 m.userData.agua=1;const o=LLU.me=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=9;o.layers.set(2);/* los espejos no la dibujan */
 // cortinas: un solo cilindro de 13 m con dos profundidades de lluvia (13 y 27 m); la segunda pasa más lento, como corresponde a la distancia
 const P=[],I=[],K=28;for(let i=0;i<=K;i++)for(const y of[-1,1])P.push(i/K,y,0);for(let i=0;i<K;i++){const c=i*2;I.push(c,c+2,c+3,c,c+3,c+1)}
 const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P,3));e.setIndex(I);
 const w=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:LLU.tm,uI:u.uI,uC:u.uC,uD:{value:0},uV:{value:1},uA:{value:LLU.A},uX:{value:LLU.X},uZ:{value:LLU.Z},tV:{value:lluTex()}},
  vertexShader:`uniform float uT,uD,uV;uniform vec3 uA,uX,uZ;varying vec4 vU;varying vec3 vG;
   void main(){float f=position.x*6.2831853,h=position.y*41.6;vec3 p=(uX*cos(f)+uZ*sin(f))*13.+uA*h;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p,1.);
    vU=vec4(position.x*28.,(h-uD)*.2,position.x*36.+.37,h*.19-uD*.0906746+.61);
    // ráfagas: cada profundidad se carga y se afloja por sectores
    vG=vec3(position.y,uV*(.80+.34*sin(f*2.+uT*.7)+.22*sin(f*5.-uT*.9)),uV*(.80+.34*sin(f*2.+uT*.9+2.1)+.22*sin(f*5.-uT*.7+1.)));}`,
  fragmentShader:`uniform sampler2D tV;uniform vec3 uC;uniform float uI;varying vec4 vU;varying vec3 vG;
   void main(){float c=.34*(1.-uI),a=max(0.,texture2D(tV,vU.xy).r-c)*vG.y*.44+max(0.,texture2D(tV,vU.zw).r-c)*vG.z*.44;gl_FragColor=vec4(uC,min(a,.8)*smoothstep(1.,.40,abs(vG.x)));}`});
 w.userData.agua=1;const c=LLU.ve=new THREE.Mesh(e,w);c.frustumCulled=false;c.renderOrder=8;c.layers.set(2)}
// mosaico de trazos lejanos: 2,5 m de ancho por 5 m de alto en la primera cortina
function lluTex(){if(LLU.tv)return LLU.tv;const W=256,H=512,A=new Float32Array(W*H),r=rng(19);for(let n=0;n<120;n++){const x=r()*W,y=r()*H,l=46+r()*r()*150,s=.62+r()*.55,b=.30+.70*r()*r();
  for(let j=0;j<l;j++){const t=j/l,f=b*Math.min(1,t*9)*(1-.75*t)*Math.min(1,(1-t)*6),yy=(Math.floor(y)+j)%H;for(let i=-3;i<=3;i++){const xx=((Math.floor(x)+i)%W+W)%W,d=(Math.floor(x)+i+.5-x)/s;A[yy*W+xx]+=f*Math.exp(-d*d)}}}
 const U=new Uint8Array(W*H);for(let i=0;i<U.length;i++)U[i]=Math.min(255,A[i]*255);const t=LLU.tv=new THREE.DataTexture(U,W,H,THREE.LuminanceFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return t}
// puntos de las caras de arriba del auto del jugador: ahí también revienta la lluvia
function lluAuto(k,n){const L=[],M=[],r=rng(31),g=k.m.g,iv=new THREE.Matrix4(),m4=new THREE.Matrix4(),m3=new THREE.Matrix3(),p=new THREE.Vector3(),q=new THREE.Vector3(),es=a=>!a.normalized?1:a.array instanceof Int16Array?1/32767:a.array instanceof Uint16Array?1/65535:a.array instanceof Int8Array?1/127:1/255;let T=0;
 g.updateMatrixWorld(true);iv.copy(g.matrixWorld).invert();g.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.renderOrder>0||!o.geometry.attributes.normal)return;const m=[].concat(o.material)[0];if(m.transparent||m.userData.agua)return;M.push([o,T+=o.geometry.attributes.position.count])});
 for(let i=0;T&&i<n*40&&L.length<n;i++){const x=r()*T,o=M.find(e=>x<e[1])[0],a=o.geometry.attributes,j=r()*a.position.count|0;m4.multiplyMatrices(iv,o.matrixWorld);m3.getNormalMatrix(m4);q.fromBufferAttribute(a.normal,j).multiplyScalar(es(a.normal)).applyMatrix3(m3).normalize();if(q.y<.4)continue;p.fromBufferAttribute(a.position,j).multiplyScalar(es(a.position)).applyMatrix4(m4);if(p.y>.12)L.push([p.x,p.y,p.z])}
 return L}
// por dónde va el asfalto cerca de la cámara: centro, normal, medio ancho y cuánto dobla
function lluPista(u,k){const t=trk,p=cam.position;if(!t||!k){u.uW.value.z=99;return}const i=k.idx,N=t.N,x=t.px[i],z=t.pz[i],a=t.nx[i],b=t.nz[i];if(Math.hypot(x-p.x,z-p.z)>45){u.uW.value.set(0,0,99,0);u.uN.value.set(1,0,0,0);return}
 let c=0;for(const s of[-1,1]){const n=Math.round(14/t.ds)*s,j=(i+n+N)%N,dx=t.px[j]-x,dz=t.pz[j]-z,l=dx*-b+dz*a;c+=(dx*a+dz*b)/Math.max(1,l*l)*.5}u.uW.value.set(x-p.x,z-p.z,t.W/2+.4,0);u.uN.value.set(a,b,c,0)}
function lluNoche(nu,ll){const t=trk;if(!t||!t.night)return;if(LLU.nT!==t){LLU.nT=t;LLU.nP=[];LLU.nK=-1;t.group.traverse(o=>{if(o.isPoints&&(o.userData.sky||o.material.map===texFlood&&o.material.sizeAttenuation))LLU.nP.push([o,o.material.opacity,o.material.size])})}
 const k=Math.round(nu*50)+Math.round(ll*50)*100;if(LLU.nK===k)return;LLU.nK=k;for(const[o,a,z]of LLU.nP)if(o.userData.sky){o.material.opacity=a*Math.max(0,1-nu*1.15);o.visible=nu<.86}else o.material.size=z*(1+.35*nu+.75*ll)}
function cliLluvia(int){if(CER.s>32)int=0;lluPaso();lluLinea();lluNoche(CLI.u.nu.value,int);const no=int<.02||state==='play'&&!CLI.on;if(no){if(LLU.me)LLU.me.visible=LLU.ve.visible=false;return}if(!LLU.me)lluArma();
 const o=LLU.me,c=LLU.ve,q=S.set.q,u=o.material.uniforms,k=player,f=scene.fog,n=trk&&trk.night?.70:0,I=clamp(.12+.95*int,0,1);if(o.parent!==scene){scene.add(o);scene.add(c)}o.visible=c.visible=true;
 cam.getWorldDirection(LLU.d);LLU.d.y=0;if(LLU.d.lengthSq()<1e-4)LLU.d.set(0,0,1);LLU.d.normalize();
 if(f)u.uC.value.setRGB(clamp(f.color.r*1.16+.17,n,1),clamp(f.color.g*1.16+.176,n,1),clamp(f.color.b*1.16+.185,n*1.04,1));
 u.uI.value=I;const px=Math.max(1.2,2.2/R.getPixelRatio());u.uP.value.set(vpW/vpH,px/vpH,(.55+.45*I)*Math.sqrt(1.2/px),1-sstep(4,22,Math.hypot(LLU.v.x,LLU.v.z)));{const y0=k&&trk?pisoEje(k):0,i=k?k.idx:0,sx=k&&trk&&trk.rel?trk.SL[i]*trk.tx[i]:0,sz=k&&trk&&trk.rel?trk.SL[i]*trk.tz[i]:0;u.uSl.value.set(sx,sz);u.uY.value=y0+.046-cam.position.y+(k?sx*(cam.position.x-k.x)+sz*(cam.position.z-k.z):0)}if(k&&k.m){const g=k.m.g;u.uK.value.compose(g.position,g.quaternion,g.scale)}/* la del mundo todavía es la del cuadro anterior: a 300 km/h quedaría casi dos metros atrás */lluPista(u,k);
 c.material.uniforms.uD.value=LLU.D;c.material.uniforms.uV.value=(.45+.55*I)*(n?.9:1)*(1-CER.dt);c.visible=CER.dt<1;{const t=trk&&trk.tun,B=CER.s>-45&&t,j=B?t[CER.bo]:0,g=CER.bo?-1:1;u.uBh.value.set(B?trk.H[j]+t[2]+.4-cam.position.y:0,trk.wall+TUNW+.8,B?1:0);if(B)u.uB.value.set(trk.px[j]-cam.position.x,trk.pz[j]-cam.position.z,trk.tx[j]*g,trk.tz[j]*g)}
 // las semillas se arman al cambiar de calidad o de auto. Menos lluvia, menos trazos: están mezclados al azar
 const N=LLU.N[q],C=LLU.C[q],s=LLU.S[q],K=LLU.K[q];if(LLU.q!==q||LLU.k!==(k&&k.m)){LLU.q=q;LLU.k=k&&k.m;const a=o.geometry.attributes.sd,A=a.array,r=rng(8),pt=K&&k&&k.m?lluAuto(k,K):[];let i=0;const pon=(x,y,z,w)=>{A[i*4]=x;A[i*4+1]=y;A[i*4+2]=z;A[i*4+3]=w;i++};
  for(let j=0;j<C;j++)pon(r(),r(),r(),1+r()*.98);for(let j=0;j<s;j++)pon(r(),r(),r(),(j%3===2?3:2)+r()*.98);for(let j=0;j<K;j++){const p=pt[j];if(p)pon(p[0],p[1],p[2],4+r()*.98);else pon(0,-90,0,4.5)}for(let j=0;j<N;j++)pon(r(),r(),r(),r()*.98);a.needsUpdate=true}
 o.geometry.instanceCount=C+s+K+Math.round(N*Math.min(1,.2+.8*I))}

/* ---- lo que se refleja en la pista mojada ----
   Mapa de 128 rumbos por tramo de unos 12 m. Rojo: tangente de la altura a la que termina lo que está parado alrededor (árboles, tribunas, muros,
   edificios). Verde: cuánta luz devuelve, ya con la bruma de la distancia. Se calcula una vez al cargar, y solo en carreras con agua */
const LSK={tSk:{value:null},uSk:{value:new THREE.Vector3()}},LSKF=`uniform sampler2D tSk;uniform vec3 uSk;
 float lskM(vec3 r,float az,vec3 sm,float ru,out float br){float t=r.y/max(length(r.xz),.001);vec4 s=texture2D(tSk,vec2(az,sm.z>.5?sm.y*uSk.x:uSk.y));float e=s.r*2.*uSk.z,w=ru*(.30+e);br=s.g;return smoothstep(e-w,e+w,t);}
`;
{const t=LSK.tSk.value=new THREE.DataTexture(new Uint8Array([0,255,0,255]),1,1,THREE.RGBAFormat);t.needsUpdate=true}
function lluLinea(){const t=trk;if(t)LSK.uSk.value.set(1/(t.N*t.ds),player?player.idx/t.N:0,LLU.skT===t?1:0);if(!t||!CLI.on||LLU.skT===t)return;LLU.skT=t;LSK.uSk.value.z=1;
 const c=4,M=170,b=t.bounds,x0=b.minx-M,z0=b.minz-M,nx=Math.ceil((b.maxx+M-x0)/c),nz=Math.ceil((b.maxz+M-z0)/c),G=new Float32Array(nx*nz),K=new Uint8Array(nx*nz),v=new THREE.Vector3(),e=new THREE.Matrix4(),w=new THREE.Vector3(),
  pon=(x,y,z,k)=>{const i=Math.floor((x-x0)/c),j=Math.floor((z-z0)/c);if(i<0||j<0||i>=nx||j>=nz)return;const q=j*nx+i;if(y>G[q]){G[q]=y;K[q]=k}},disco=(x,y,z,r,k)=>{for(let a=-r;a<=r;a+=c*.75)for(let s=-r;s<=r;s+=c*.75)if(a*a+s*s<=r*r+.1)pon(x+a,y,z+s,k)};
 if(t.rel){const s=3;for(let j=0;j<nz;j+=s)for(let i=0;i<nx;i+=s){const y=t.E(x0+(i+s/2)*c,z0+(j+s/2)*c);for(let b=j;b<Math.min(nz,j+s);b++)for(let a=i;a<Math.min(nx,i+s);a++){G[b*nx+a]=y;K[b*nx+a]=38}}}
 t.group.updateMatrixWorld(true);t.group.traverse(o=>{if(!o.isMesh||o.userData.sky||!o.geometry)return;const g=o.geometry,a=g.attributes;
  if(o.isInstancedMesh){if(!o.userData.nl&&!o.userData.keep)return;let h=0,rr=2;for(const q in ARBM)if(ARBM[q].g===g){h=q==='pine'?17.2:9.8;rr=q==='pine'?2.6:4.6}if(!h){g.boundingBox||g.computeBoundingBox();h=g.boundingBox.max.y;rr=Math.min(5,g.boundingBox.max.x)}
   const A=o.instanceMatrix.array;for(let i=0;i<o.count;i++){const j=i*16,sy=Math.hypot(A[j+4],A[j+5],A[j+6]),sx=Math.hypot(A[j],A[j+1],A[j+2]);disco(A[j+12],A[j+13]+h*sy*.93,A[j+14],rr*sx,28)}return}
  if(a.iA&&a.iB){const P=a.iA.array,Q=a.iB.array,n=g.instanceCount,ed=!!a.aK;if(!isFinite(n)||n>2e5)return;for(let i=0;i<n;i++){const j=i*4,x=P[j],y=P[j+1],z=P[j+2],co=Math.cos(P[j+3]),si=Math.sin(P[j+3]),l=Math.abs(Q[j])/2,h=y+Q[j+1],d=ed?Math.abs(Q[j+2])/2:0;if(Math.abs(l)>400)continue;
    for(let s=-l;s<=l+.01;s+=Math.max(.5,Math.min(3,l*2)))for(let q=-d;q<=d+.01;q+=Math.max(.5,Math.min(3,d*2)))ed?pon(x+s*co-q*si,h,z+s*si+q*co,92):pon(x+s*co,h*.94,z-s*si,30)}return}
  if(!o.castShadow&&!o.userData.cer||!a.position||g.boundingSphere&&g.boundingSphere.radius>9e4)return;e.copy(o.matrixWorld);const p=a.position,ix=g.index,n=ix?ix.count:p.count;for(let i=0;i<n;i++){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(e);if(t.rel||v.y>.7){pon(v.x,v.y,v.z,64);if(i%3){const l=v.distanceTo(w);if(l>c&&l<200)for(let s=c;s<l;s+=c)pon(v.x+(w.x-v.x)*s/l,Math.min(v.y,w.y),v.z+(w.z-v.z)*s/l,64)}}w.copy(v)}});
 // para cada tramo y cada rumbo, lo más alto que se ve
 const W=128,H=Math.min(512,Math.max(64,Math.round(t.N*t.ds/12))),T=new Float32Array(W*H),B=new Float32Array(W*H),D=[];for(let d=5;d<330;d*=1.105)D.push(d);
 for(let j=0;j<H;j++){const i=Math.round(j/H*t.N)%t.N,X=t.px[i],Z=t.pz[i],y=(t.H[i]||0)+.4;for(let a=0;a<W;a++){const f=(a+.5)/W*6.2831853,co=Math.cos(f),si=Math.sin(f);let m=.03,br=.75;for(const d of D){const p=Math.floor((X+co*d-x0)/c),q=Math.floor((Z+si*d-z0)/c);if(p<0||q<0||p>=nx||q>=nz)break;const o=q*nx+p,h=G[o];if(h>y){const s=(h-y)/d;if(s>m){m=s;const z=Math.exp(-d/420);br=K[o]/255*z+(1-z)*.8}}}T[j*W+a]=m;B[j*W+a]=br}}
 // lo que aparece en un solo tramo es un poste o un arco: no llega a tapar el cielo, y si quedara la pista parpadearía al pasar
 const T1=T.slice(),B1=B.slice();for(let j=0;j<H;j++)for(let a=0;a<W;a++){const q=j*W+a,x=((j+H-1)%H)*W+a,z=((j+1)%H)*W+a,m=Math.max(T1[x],T1[z]);if(T1[q]>m){T[q]=m;B[q]=T1[x]>T1[z]?B1[x]:B1[z]}}
 const U=new Uint8Array(W*H*4);for(let j=0;j<H;j++)for(let a=0;a<W;a++){let s=0,l=0;for(const[dj,da,p]of[[0,0,4],[0,1,2],[0,-1,2],[1,0,1],[-1,0,1]]){const q=((j+dj+H)%H)*W+(a+da+W)%W;s+=T[q]*p;l+=B[q]*p}const q=(j*W+a)*4;U[q]=Math.min(255,s/10*127.5);U[q+1]=Math.min(255,l/10*255);U[q+3]=255}
 if(LSK.tSk.value)LSK.tSk.value.dispose();const x=LSK.tSk.value=new THREE.DataTexture(U,W,H,THREE.RGBAFormat);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.magFilter=x.minFilter=THREE.LinearFilter;x.needsUpdate=true}
/* pista mojada en Alta, Media y Baja: una capa sobre el material de siempre. El asfalto se oscurece y devuelve el cielo y lo que hay alrededor según el
   ángulo; donde se juntan los charcos es un espejo. En seco no suma nada. osc: cuánto queda del color al mojarse; lej: hasta qué distancia */
const BRSU={value:new THREE.Color(0,0,0)};
function cliPiso(m,osc=.34,lej=1e5){if(!m||m.userData.cli)return m;m.userData.cli=1;const p=m.onBeforeCompile,k0=m.customProgramCacheKey,ps=p?p.toString():'';
 m.onBeforeCompile=function(s,r){if(p)p.call(this,s,r);Object.assign(s.uniforms,{uEsC:CINE.est,uAgC:CINE.wet,uAfC:CLI.u.af,uNoC:CINE.noche,uChC:TOPE.u.ch,uCmC:CLI.u.cam,uCsC:CLI.u.sky,uMcC:{value:texMacro},uOsC:{value:new THREE.Vector2(osc,lej)},uShC:BRSU},LSK);dsgUni(s.uniforms);mateUni(s.uniforms);
  s.vertexShader=s.vertexShader.replace('void main() {','attribute vec3 sm;varying vec3 vCl,vCs,vCn;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\n vCl=(modelMatrix*vec4(transformed,1.)).xyz;vCs=sm;vCn=mat3(modelMatrix)*normal+vec3(0.,1e-3,0.);');
  /* en marcha el árido se lee estirado a lo largo de la pista: es lo que ve el ojo a esa velocidad. Con el grano nítido, a 60 cuadros por segundo salta medio metro
     por cuadro, titila como estática y el auto parece ir por encima del piso. vCs.z: 1 solo en las cintas de la pista (el resto del suelo queda igual) */
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
   vec4 texelColor=texture2D(map,vUv);if(vCs.z>.5&&uEsC>.3){float w=(uEsC-.3)/.7;vec4 q=texture2D(map,vec2(vCs.x*.42,vCs.y*.0173));float g=dot(texture2D(map,vUv,16.).rgb,vec3(.3333));texelColor.rgb=mix(texelColor.rgb,vec3(g)+(q.rgb-g)*.62,w);}
   texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;
   {float gm=dot(mapTexelToLinear(texture2D(map,vUv,16.)).rgb,vec3(.3333));vec4 dq=dsgLee(vCs,.0015/gl_FragCoord.w);dq.x*=dsgRaya(uMcC,vCs)*(1.-.78*smoothstep(.08,.55,uAfC.y));diffuseColor.rgb=dsgPinta(diffuseColor.rgb,dq,clamp(.5*dot(texelColor.rgb,vec3(.3333))/gm,0.,1.));}
   #endif`).replace('#include <color_fragment>',`#include <color_fragment>
   #ifndef USE_MAP
   {float gr=texture2D(uMcC,vCl.xz*2.1).r*.6+texture2D(uMcC,vCl.zx*5.3).r*.4,pi=.0015/gl_FragCoord.w;vec4 d=dsgLee(vCs,pi)*vec4(.8*dsgRaya(uMcC,vCs),0.,.7,0.);
   #ifdef PIANO
   diffuseColor.rgb=pian(diffuseColor.rgb,vCs,gr,pi,uMcC);
   #else
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075),smoothstep(.56,.80,gr+(texture2D(uMcC,vCl.xz*.31).r-.5)*.5)*.55);
   #endif
   diffuseColor.rgb=dsgPinta(diffuseColor.rgb,d,gr);}
   #endif`);
  s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform float uEsC;uniform float uAgC,uNoC;uniform sampler2D uChC;uniform vec2 uAfC;uniform vec3 uShC;uniform vec2 uOsC;uniform vec3 uCmC,uCsC;uniform sampler2D uMcC;varying vec3 vCl,vCs,vCn;\n${LSKF}${DSGF}${PIANF}void main() {`).replace('#include <tonemapping_fragment>',`float nT=texture2D(uMcC,vCl.xz*.0037+.31).r-.5,lt=step(.8,vCs.z)*(1.-smoothstep(.9,2.7,abs(vCs.x-(vCs.z-1.)*1000.)+nT*1.6+(texture2D(uMcC,vCl.xz*.11).r-.5)*.9)),uAg=mix(max(uAfC.x,uAgC),uAgC,lt)*somW,uPz=mix(max(uAfC.y,uAgC),uAgC,lt)*somW;{/* de lejos el asfalto seco se aclara: a ras de la vista devuelve algo de cielo */vec3 vd=uCmC-vCl;float gz=1.-abs(vd.y)/max(length(vd),.01);gz*=gz;gz*=gz;gl_FragColor.rgb+=uShC*(gz*gz*vCs.z*somW*(1.-min(1.,uAg*1.6)));}if(uPz>.02){
   vec3 vv=normalize(uCmC-vCl),nn=normalize(vCn);float aa=texture2D(uMcC,vCl.xz*.013).r,bb=texture2D(uMcC,vCl.xz*.0037+.31).r,cc=texture2D(uMcC,vCl.xz*.17).r,fi=smoothstep(.14,.62,uAg),
   /* los mismos charcos de Ultra. El agua junta en manchas de contorno suave (por eso la textura se lee borrosa) y en las dos canaletas que dejan las ruedas en la trazada; el borde se va perdiendo entre los granos */ld=vCs.x-(vCs.z-1.)*1000.,cn=(abs(ld)-.80)/.36,lv=uPz-.87+(texture2D(uChC,vCl.xz*.0417,3.4).r-.5)*1.2+(texture2D(uChC,mat2(.7986,-.6018,.6018,.7986)*vCl.xz*.0149+.3,2.4).r-.5)*1.0+(bb-.5)*.8+.13*step(.8,vCs.z)*exp(-cn*cn)+(cc-.5)*.14,pp=smoothstep(-.07,.25,lv)*smoothstep(0.,.35,uPz);
   #ifdef PIANO
   pp=0.;
   #endif
   fi=max(fi,pp);
   // mojado: rugoso, el reflejo se estira y se apaga un poco; charco: espejo
   float ru=mix(.42,.05,pp),q=1.-pp,br;/* la lluvia pica el charco: la superficie ondula y el reflejo se quiebra */vec2 on=vec2(texture2D(uMcC,vCl.xz*1.37).r+texture2D(uMcC,vCl.zx*.53+.4).r,texture2D(uMcC,vCl.zx*1.19+.6).r+texture2D(uMcC,vCl.xz*.47+.1).r)-1.;vec3 rf=reflect(-vv,normalize(nn+vec3((cc-.5)*.10*q+on.x*.085*pp,0.,(aa-.5)*.08*q+on.y*.085*pp)));rf.y=abs(rf.y);float ff=(.02+.98*pow(1.-clamp(dot(vv,nn),0.,1.),5.))*mix(.76,1.,pp)+mix(.045,.07,pp)*(1.-smoothstep(.20,.66,dot(vv,nn))),cl=lskM(rf,atan(rf.z,rf.x)*.1591549,vCs,ru,br);
   /* de noche lo que se refleja no es solo el cielo: también la bruma, los muros y las tribunas, bañados por los focos */vec3 re=uCsC*mix(br,.92+.35*min(1.,rf.y*2.),cl)+uNoC*vec3(.088,.088,.092)*(1.-.5*pp);gl_FragColor.rgb=mix(gl_FragColor.rgb*mix(1.,.66,pp)*mix(1.,mix(uOsC.x,.66,uNoC),max(pp,smoothstep(.02,.34,uAg))),re,ff*fi*smoothstep(1.,.3,distance(uCmC,vCl)/uOsC.y));}
   #include <tonemapping_fragment>`);if(lej>1e4)/* el piso de al lado en una pista callejera queda detrás del muro: nadie lo pisa, y ese material ya lee 15 de las 16 texturas que admite un celular */hulPon(s,'vCl.xz','huDur','uMcC')};
 m.customProgramCacheKey=function(){return(k0===THREE.Material.prototype.customProgramCacheKey?ps:k0.call(this))+'|cli'};return m}
