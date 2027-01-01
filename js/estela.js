'use strict';
/* ================= agua que levantan los autos =================
   Medido sobre fotos reales de carreras con lluvia. Tres cosas distintas, no una nube:
   1) chorros: hebras finas y rápidas pegadas a las ruedas y al difusor, estiradas en el sentido en que vuela el agua
   2) velo: el agua que queda flotando EN LA PISTA (no viaja con el auto), pareja, de 4 a 6 m de alto y casi del color del cielo.
      Cada auto deja un soplo cada tantos metros y ahí se queda, sube un poco, se abre y se apaga; el que viene atrás lo atraviesa
   3) luces de lluvia: obligatorias en monoplazas con gomas de agua (FIA F3 2026, art. 22.11), titilan a 4 Hz y tiñen el agua de alrededor
   Todo lo mueve la GPU: el procesador solo anota dónde nace cada soplo. Una llamada de dibujo para cada una de las tres, para los 22 autos.
   Los colores salen de la bruma de la pista ya en valores de pantalla, así el velo se funde con el horizonte. */
const EST={N:760,i:0,t:0,tr:0,ag:0,den:0,ve:null,ch:null,lu:null,r:rng(733),c:new THREE.Color(),v:new THREE.Vector3(),w:new THREE.Vector2(1,.6)};
const estQuad=()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);return g};
const estTex=(n,rep)=>{const t=new THREE.TextureLoader().load('tex/'+n+'.jpg');if(rep)t.wrapS=THREE.RepeatWrapping;return t},ESTT={velo:estTex('vapor'),chorro:estTex('chorro',1)};
function estMalla(g,m,ro){m.transparent=true;m.depthWrite=false;m.userData.agua=1;m.userData.coc=1;const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=ro;o.userData.keep=true;o.matrixAutoUpdate=false;o.visible=false;scene.add(o);return o}
/* --- velo --- */
function estVelo(){const N=EST.N,g=estQuad(),at=(n)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a};EST.aP=at('iP');EST.aV=at('iV');EST.aP.array.fill(-1e4);g.instanceCount=N;
 return EST.ve=estMalla(g,new THREE.ShaderMaterial({uniforms:{uT:{value:0},uW:{value:EST.w},tN:{value:ESTT.velo},uC:{value:EST.c},uK:{value:1}},
  vertexShader:`attribute vec4 iP,iV;uniform float uT,uK;uniform vec2 uW;varying vec2 vQ;varying float vA,vY,vH;
   void main(){float t=uT-iP.w,ie=floor(iV.w),al=iV.w-ie,id=mod(ie,8.),sl=(floor(ie/8.)-16.)/64.,s=iV.z,L=1.5+1.7*s;if(t<0.||t>L||al<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
    float a=1.-exp(-1.9*t),b=(1.-exp(-1.9*t))/1.9;vec3 p=vec3(iP.x+iV.x*b+uW.x*t*s,iP.y+sl*length(iV.xy)*b+s*(.62+2.35*a),iP.z+iV.y*b+uW.y*t*s);vec2 dv=normalize(p.xz-cameraPosition.xz+1e-3),dt=normalize(iV.xy+1e-3);vec2 r=s*vec2((1.25+2.75*a)*(1.+1.5*abs(dv.x*dt.y-dv.y*dt.x)),.85+2.95*a);
    vec4 mv=viewMatrix*vec4(p,1.);vec2 o=position.xy*r;vY=(p.y-iP.y-sl*length(iV.xy)*b+o.y)/s;vH=position.y*.5+.5;float d=-mv.z,m=mod(id,4.),e=mod(floor(id/4.),2.)*2.-1.;
    vA=al*uK*smoothstep(0.,.045,t)*(.45+.55*exp(-1.6*t))*pow(1.-t/L,1.1)*smoothstep(1.6*s+.6,7.*s+1.5,d);vQ=(vec2(mod(m,2.),floor(m/2.))+vec2(position.x*e,position.y)*.49+.5)*.5;
    mv.xy+=o;gl_Position=vA<.003||d<1.?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D tN;uniform vec3 uC;varying vec2 vQ;varying float vA,vY,vH;
   void main(){vec2 q=texture2D(tN,vQ).rg;float a=q.r*vA*smoothstep(-.05,.70,vY);if(a<.003)discard;gl_FragColor=vec4(uC*mix(.74,1.12,q.g*.75+.25*vH),a);}`}),6)}
// un soplo: queda anotado dónde y cuándo nació y cuánto sube la pista (sl); el resto lo calcula la tarjeta gráfica
function estSopla(x,y,z,vx,vz,s,al,sl){const i=EST.i=(EST.i+1)%EST.N;EST.aP.setXYZW(i,x,y,z,EST.t);EST.aV.setXYZW(i,vx,vz,s,Math.floor(EST.r()*8)+8*clamp(Math.round(sl*64)+16,0,32)+Math.min(.96,al));EST.n1=(EST.n1||0)+1}
function estSube(){const n=EST.n1|0;if(!n)return;EST.n1=0;const N=EST.N;for(const a of[EST.aP,EST.aV]){// solo el tramo nuevo; si da la vuelta, todo
  const i0=EST.i-n+1;if(i0<0||n>=N){a.updateRange.offset=0;a.updateRange.count=-1}else{a.updateRange.offset=i0*4;a.updateRange.count=n*4}a.needsUpdate=true}}
/* --- chorros --- */
const ESTC=8,ESTH=46,ESTP=5;
function estChorro(){const g=estQuad(),n=ESTC*ESTH,A=new Float32Array(n*4),I=new Float32Array(n);for(let i=0;i<n;i++){const k=i%ESTH;A[i*4]=EST.r();A[i*4+1]=EST.r();A[i*4+2]=EST.r();A[i*4+3]=(k+EST.r()*.9)/ESTH;I[i]=(i/ESTH|0)+(k*7%ESTH)/ESTH*.98}
 g.setAttribute('sd',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iC',new THREE.InstancedBufferAttribute(I,1));g.instanceCount=n;const V4=n=>Array.from({length:n},()=>new THREE.Vector4());
 return EST.ch=estMalla(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:{value:0},uP:{value:V4(ESTC)},uH:{value:V4(ESTC)},uG:{value:V4(ESTC)},uY:{value:new Float32Array(ESTC)},uR:{value:V4(2)},uS:{value:1},tN:{value:ESTT.chorro},uC:{value:EST.c}},
  vertexShader:`attribute vec4 sd;attribute float iC;uniform float uT,uS;uniform vec4 uP[${ESTC}],uH[${ESTC}],uR[2];varying vec2 vQ,vE;varying float vA,vY,vS;
   void main(){int c=int(floor(iC));float q=fract(iC)/.98;vec4 P=uP[c],H=uH[c];float V=min(P.w,88.);if(H.z<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
    bool F=q<.20,D=q>.80;vec4 W=F?uR[0]:uR[1];float sg=sd.z<.5?-1.:1.,z2=fract(sd.z*2.),T=(F?.15:.26)*(.75+.5*sd.x)*mix(1.,.8,1.-uS),f=fract(uT/T+sd.w*7.),a=f*T,U=V*(D?.10+.17*sd.y:F?.02+.06*sd.y:.05+.19*sd.y*sd.y),kd=5.2,e=exp(-kd*a);
    float up=U*(1.-e)/kd,bk=V*(.80*a+.03*(1.-e)),ou=(D?(sd.x-.5)*2.:sg*(.25+.9*z2))*V*.055*a;
    vec3 l=vec3((D?(sd.x-.5)*.75*uS:sg*W.x+(z2-.5)*W.w*.9)+ou,(D?.16*uS:W.y*(.10+.55*sd.y))+up,W.z-(D?.55*uS:W.y*.75)-bk),t=vec3(D?(sd.x-.5)*.10:sg*(.25+.9*z2)*.055,U*e/V,-.83);
    mat2 M=mat2(H.y,-H.x,H.x,H.y);vec3 p=vec3(P.x,P.y+l.y+H.w*l.z,P.z),ax=vec3(0.,t.y,0.);p.xz+=M*l.xz;ax.xz=M*t.xz;ax=normalize(ax);
    float A0=H.z*(F?.55:D?1.05:1.45)*smoothstep(0.,.10,f)*pow(1.-f,1.15)*smoothstep(7.,48.,V);if(A0<.012||-(viewMatrix*vec4(p,1.)).z<.4){gl_Position=vec4(2.,2.,2.,1.);return;}
    vec3 vd=normalize(p-cameraPosition),s=normalize(cross(ax,vd)+vec3(0.,1e-4,0.)),u2=cross(vd,s);float hw=uS*(.07+.10*sd.x+1.9*a+(D?.12:0.)),hl=uS*(.45+.50*sd.y+6.5*a)*clamp(V/42.,.35,1.);
    p+=s*position.x*hw+ax*position.y*hl+u2*position.y*hw*.8;vec4 mv=viewMatrix*vec4(p,1.);float d=-mv.z;vY=p.y-P.y-H.w*dot(p.xz-P.xz,H.xy);vE=position.xy;vS=smoothstep(.50,.92,abs(dot(ax,vd)));
    vA=A0*smoothstep(1.6,6.5,d)*mix(.55,1.,smoothstep(5.,14.,d));vQ=vec2(position.y*.5*hl*.32/uS+sd.y*5.+sd.x,position.x*.5+.5);
    gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D tN;uniform vec3 uC;varying vec2 vQ,vE;varying float vA,vY,vS;
   void main(){float ex=1.-vE.x*vE.x,ey=1.-vE.y*vE.y,a=mix(texture2D(tN,vQ).r*1.35,.42*ex*ex,vS)*ey*vA*smoothstep(-.02,.14,vY);if(a<.006)discard;gl_FragColor=vec4(min(uC*1.10+.02,1.),min(a,.85));}`}),7)}
/* --- al pie de cada goma ---
   Lo que ata el auto a una pista mojada: la huella que barre cada goma de atrás (más oscura y sin brillo hasta que el agua vuelve) y el agua que salta a los costados
   del apoyo, blanca, baja y casi para atrás, porque el auto va mucho más rápido que ella. Todo en una sola orden de dibujo.
   sd: rueda (0-1 adelante, 2-3 atrás) · 0 huella, 1 salpicadura de afuera, 2 de adentro · dos números al azar. uG: pendiente de costado y a lo largo, curva que viene haciendo, bruma */
function estPie(){const F=8,p=[],ix=[];for(let j=0;j<=F;j++)p.push(-1,j/F,0,1,j/F,0);for(let j=0;j<F;j++){const a=j*2;ix.push(a,a+1,a+3,a,a+3,a+2)}const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setIndex(ix);
 const L=[[2,0],[3,0]];for(const[r,t,c]of[[2,1,7],[3,1,7],[2,2,3],[3,2,3],[0,1,3],[1,1,3]])for(let i=0;i<c;i++)L.push([r,t]);const n=ESTP*L.length,A=new Float32Array(n*4),I=new Float32Array(n);for(let i=0;i<n;i++){const q=L[i%L.length];A.set([q[0],q[1],EST.r(),EST.r()],i*4);I[i]=i/L.length|0}
 g.setAttribute('sd',new THREE.InstancedBufferAttribute(A,4));g.setAttribute('iC',new THREE.InstancedBufferAttribute(I,1));EST.pn=L.length;const w=EST.ch.material.uniforms;
 return EST.pi=estMalla(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-10,uniforms:{uT:w.uT,uP:w.uP,uH:w.uH,uG:w.uG,uY:w.uY,uR:w.uR,uS:w.uS,uC:w.uC,tN:w.tN},
  vertexShader:`attribute vec4 sd;attribute float iC;uniform float uT,uS,uY[${ESTC}];uniform vec4 uP[${ESTC}],uH[${ESTC}],uG[${ESTC}],uR[2];varying vec3 vQ;varying float vA,vK;
   void main(){int c=int(floor(iC+.5));vec4 P=uP[c],H=uH[c],G=uG[c];float V=min(P.w,88.),k=smoothstep(4.,30.,V),t=position.y;if(H.z*k<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
    vec4 W=sd.x<1.5?uR[0]:uR[1];float sg=mod(sd.x,2.)<.5?1.:-1.;mat2 M=mat2(H.y,-H.x,H.x,H.y);vec3 l,p;vK=sd.y;
    if(sd.y<.5){float s=t*uS*(3.2+.085*V);l=vec3(sg*W.x+position.x*W.w*.56+.5*G.z*s*s,.012,W.z-s);vQ=vec3(position.x,(s/uS*.22+uT*V*.05)+sd.z,1.);vA=H.z*k*pow(1.-t,1.3)*smoothstep(0.,.03,t);
     p=vec3(P.x,P.y+uY[c]+l.y+G.x*l.x+G.y*l.z,P.z);p.xz+=M*l.xz;}
    else{float o=sd.y<1.5?sg:-sg,T=.085+.075*sd.w,n=uT/T+sd.z*11.,f=fract(n),z=fract(sin(floor(n)*12.9898+sd.w*78.2)*437.58),L=uS*(.30+.024*V),out1=uS*(.07+.34*z),up=uS*(.03+.20*fract(z*7.3+sd.z));
     l=vec3(sg*W.x+o*(W.w*.45+out1*f)+.5*G.z*L*L*f*f,uS*.035+up*f*(1.35-.6*f),W.z+W.y*.22-L*f);vec3 ax=vec3(o*out1,up*(1.35-1.2*f),-L);p=vec3(P.x,P.y+uY[c]+l.y+G.x*l.x+G.y*l.z,P.z);p.xz+=M*l.xz;ax.xz=M*ax.xz;ax=normalize(ax);
     vec3 vd=normalize(p-cameraPosition),s=normalize(cross(ax,vd)+vec3(0.,1e-4,0.));float y=t*2.-1.,hw=uS*(.085+.24*f)*(.8+.5*z),hl=uS*(.13+.34*f)*clamp(V/38.,.45,1.25);p+=s*position.x*hw+ax*y*hl;p.y=max(p.y,P.y+uY[c]+.01+G.x*l.x+G.y*l.z);
     vQ=vec3(position.x,y,z*9.+y*hl/uS*.45);vA=H.z*k*(sd.y<1.5?1.:.7)*smoothstep(0.,.10,f)*pow(1.-f,1.15);}
    vec4 mv=viewMatrix*vec4(p,1.);vA*=smoothstep(.7,2.2,-mv.z);gl_Position=vA<.004?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D tN;uniform vec3 uC;varying vec3 vQ;varying float vA,vK;
   void main(){float a;vec3 c;if(vK<.5){float x=abs(vQ.x),q=texture2D(tN,vec2(vQ.y,vQ.x*.42+.5)).r;a=vA*(.26+.26*q)*smoothstep(1.,.72,x);c=uC*.05;}
    else{float ex=1.-vQ.x*vQ.x,ey=1.-vQ.y*vQ.y,q=texture2D(tN,vec2(vQ.z,vQ.x*.45+.5)).r;a=min(vA*ex*ex*ey*ey*(.26*ex+.66*q),.24);c=min(uC*.92,.86);/* bruma que se deshace en las puntas: con bordes netos se veían barritas blancas sueltas al lado del auto */}if(a<.006)discard;gl_FragColor=vec4(c,a);}`}),5.5)}
/* --- luces de lluvia encendidas: panel de 3×5 leds, tiras en las derivas del alerón (Mundial), resplandor en el agua y reflejo en el piso.
   La posición sale de la malla del auto (luces.js, T.luz); LUZP es el respaldo si el modelo no cargó --- */
const LUZP={f4:[.33,-2.13],freg:[.33,-2.13],f3:[.33,-2.13],f2:[.33,-2.13],fm:[.33,-2.13]},LUZN=400;
function estLuz(){const g=estQuad(),at=n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(LUZN*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a};EST.lA=at('iA');EST.lB=at('iB');g.instanceCount=0;
 return EST.lu=estMalla(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  uniforms:{uGy:{value:0}},
  vertexShader:`attribute vec4 iA,iB;uniform float uGy;varying vec2 vQ;varying float vI,vK,vG;
   void main(){float k=floor(iA.w+.5);vec3 p=iA.xyz;vQ=position.xy;vK=k;vI=iB.z;vG=1.;vec4 mv;
    if(k<1.5){vec2 h=k<.5?vec2(${LUZL[0]},${LUZL[1]}):vec2(${LUZL[2]},${(LUZH/LUZS/2).toFixed(5)});vec3 rt=vec3(iB.y,0.,-iB.x);p+=rt*(position.x*h.x+position.y*iB.w)+vec3(0.,position.y*h.y,0.);vec3 vd=normalize(cameraPosition-iA.xyz);vI*=smoothstep(.05,.35,dot(vd,-vec3(iB.x,0.,iB.y)));mv=viewMatrix*vec4(p,1.);}
    else if(k<2.5){mv=viewMatrix*vec4(p,1.);vec3 vd=normalize(cameraPosition-p);vI*=smoothstep(-.10,.45,dot(vd,-vec3(iB.x,0.,iB.y)));vec2 o=position.xy*clamp(iB.w,-mv.z*.0085,max(.02,-mv.z*.15));/* en la bruma el halo abarca siempre el mismo ángulo: con un auto casi encima de la cámara no puede teñir toda la imagen */vI*=smoothstep(.8,3.,-mv.z);mv.xy+=o;mv.z+=.12;vG=.395+dot(viewMatrix[1].xy,o);}
    else{/* iB.w: altura del piso en el auto; uGy: la del piso bajo la cámara. Entre los dos se toma una rampa pareja (con la pendiente propia del auto, de lejos el reflejo se despegaba del piso y pasaba por encima de la cámara) */vec2 d=cameraPosition.xz-p.xz;float D=length(d);d/=max(D,.01);float sd=(uGy-iB.w)/max(D,3.),H=max(.4,cameraPosition.y-uGy-.04),q=D*p.y/(H+p.y),rr=min(q+position.y*(position.y>0.?1.25*q+1.1:.9*q),D-1.2);vI*=step(iB.w,cameraPosition.y)/* en la pasada espejada la cámara está bajo el piso: ahí la mancha caía delante del auto */*smoothstep(-.10,.45,dot(d,-iB.xy))*smoothstep(1.5,5.,D)*smoothstep(110.,75.,D);p=vec3(p.x+d.x*rr,iB.w+.055+sd*rr,p.z+d.y*rr);p.xz+=vec2(d.y,-d.x)*position.x*(.12+.022*D);mv=viewMatrix*vec4(p,1.);}
    gl_Position=vI<.01?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
  fragmentShader:`varying vec2 vQ;varying float vI,vK,vG;void main(){vec3 c;
    if(vK<.5){vec2 g=fract((vQ*.5+.5)*vec2(3.,5.))-.5;float l=mix(smoothstep(.46,.20,length(g)),.60,smoothstep(.22,.60,fwidth(vQ.x)*1.5));c=mix(vec3(.80,.02,.02),vec3(1.,.78,.70),l*l)*(.45+.9*l);}
    else if(vK<1.5)c=mix(vec3(1.,.03,.02),vec3(1.,.42,.34),smoothstep(.8,.0,abs(vQ.x)));
    else if(vK<2.5){float r=length(vQ);if(r>1.)discard;float w=(1.-r)*(1.-r);c=vec3(1.,.10,.07)*(.85*exp(-r*r*70.)+.34*exp(-r*7.)*w+.17*w)+vec3(.9,.55,.45)*exp(-r*r*260.);c*=smoothstep(.0,.34,vG);}
    else{float w=(1.-vQ.x*vQ.x);c=vec3(1.,.07,.05)*w*w*pow(max(0.,1.-abs(vQ.y)),1.4)*.55;}
    gl_FragColor=vec4(c*vI,1.);}`}),8)}
const estCero=()=>{if(EST.aP){EST.aP.array.fill(-1e4);EST.aP.updateRange.offset=0;EST.aP.updateRange.count=-1;EST.aP.needsUpdate=true}for(const k of karts){k.eX=undefined;k.eD=0}EST.den=0};
/* una vez por cuadro, con el agua que hay en la pista (0 seca, 1 empapada). FN: cuánto dibujar según la calidad */
function estela(ag,FN=1){const on=ag>.05&&karts.length>0&&!SIM;if(!on){if(EST.on){EST.on=false;for(const o of[EST.ve,EST.ch,EST.lu,EST.pi])if(o)o.visible=false;EST.den=0}return}
 if(!EST.ve){estVelo();estChorro();estPie();estLuz()}for(const o of[EST.ve,EST.ch,EST.pi,EST.lu])if(o.parent!==scene)scene.add(o);
 const now=CINE.time.value;let dt=now-(EST.rl??now);if(dt<0||dt>1)dt=0;EST.rl=now;if(state==='paused'||state==='settings')dt=0;if(EST.trk!==trk||!EST.on){EST.trk=trk;EST.on=true;estCero();const a=EST.r()*6.28,v=.5+EST.r()*1.4;EST.w.set(Math.cos(a)*v,Math.sin(a)*v)}
 EST.t+=dt;EST.ag=ag;const f=scene.fog;if(f)EST.c.copy(f.color);else EST.c.setRGB(.62,.65,.68);if(trk&&trk.night){const c=EST.c;c.r=Math.max(c.r,.40);c.g=Math.max(c.g,.405);c.b=Math.max(c.b,.41)}/* de noche el agua en el aire la iluminan los focos */const isK=karts[0].m.T.type==='kart',S0=isK?.36:1,cp=cam.position,fx=cam.getWorldDirection(EST.v).x,fz=EST.v.z,fuera=!camOnb||!!window.__libre;
 // velo: cada auto anota un soplo cada tantos metros (más espaciados cuanto más lejos se ve)
 let den=0;const cer=[];for(const k of karts){const p=k.m.g.position,x=p.x-cp.x,z=p.z-cp.z,ds=Math.hypot(x,z),V=Math.abs(k.vf||0),wt=tunW(k);k.cDs=ds;const vis=k.m.g.visible||k===player;
  if(k.eX===undefined||(p.x-k.eX)**2+(p.z-k.eZ)**2>900||!vis){k.eX=p.x;k.eZ=p.z;k.eD=0;if(!vis)continue}
  const sh=Math.sin(k.h),ch=Math.cos(k.h),mv=Math.hypot(p.x-k.eX,p.z-k.eZ);k.eX=p.x;k.eZ=p.z;
  if(dt>0&&V>(isK?6:11)&&ds<430&&(!k.off||k.asf)){const sl=-Math.tan(k.gp||0),e=(ds<75?4.6:ds<170?7.5:13)*S0/FN,vv=clamp((V-(isK?6:11))/(isK?20:58),0,1),al=(isK?.40:.78)*Math.pow(vv,.8)*Math.pow(ag,.65)*wt*(ds<75?1:ds<170?1.3:1.65);k.eD=(k.eD||0)+Math.min(mv,30);let g=0;
   while(k.eD>e&&g++<8){k.eD-=e;const b=(isK?.95:3.0)+k.eD+EST.r()*e*.35,la=(EST.r()-.5)*1.1*S0;estSopla(p.x-sh*b+ch*la,p.y-.035-sl*b,p.z-ch*b-sh*la,sh*V*.17+(EST.r()-.5)*1.6*S0,ch*V*.17+(EST.r()-.5)*1.6*S0,S0*(.88+EST.r()*.28),al,sl)}}
  // agua que hay donde está la cámara: autos adelante y en la misma línea
  const ad=x*fx+z*fz,la=Math.abs(x*fz-z*fx);if(ad>3&&ad<95*S0+8&&la<5.5&&k!==player)den+=(1-ad/(95*S0+8))*(1-la/5.5)*Math.min(1,(V/(isK?24:62))**1.4)*wt;
  if(ds<(isK?26:78)*Math.sqrt(FN)&&V>6&&vis&&wt>.04&&(ad>-6||fuera))cer.push(k)}
 EST.den+=(Math.min(1,den*.62)*Math.min(1,ag*1.2)-EST.den)*Math.min(1,dt*2.2);estSube();const u=EST.ve.material.uniforms;u.uT.value=EST.t;u.uK.value=1;EST.ve.visible=true;
 // chorros de los más cercanos
 cer.sort((a,b)=>a.cDs-b.cDs);const w=EST.ch.material.uniforms,T=karts[0].m.T;w.uT.value=EST.t%600;w.uS.value=isK?.38:1;w.uR.value[0].set(T.fx,T.fr,T.fz,T.twF);w.uR.value[1].set(T.rx,T.rr,T.rz,T.twR);const nc=Math.min(ESTC,Math.max(2,Math.round(ESTC*FN)));
 for(let i=0;i<ESTC;i++){const k=i<nc?cer[i]:null;if(!k){w.uH.value[i].z=0;continue}const p=k.m.g.position,hh=k.m.g.rotation.y,mia=k===player&&!window.__libre&&state!=='replay';w.uP.value[i].set(p.x,p.y,p.z,Math.abs(k.vf));w.uH.value[i].set(Math.sin(hh),Math.cos(hh),(k.off&&!k.asf?.25:1)*Math.min(1,.3+ag)*Math.min(1,tunW(k)*1.3)*(mia?(camOnb?0:.85):1)*sstep(isK?26:78,isK?16:50,k.cDs),-Math.tan(k.gp||0));k.m.g.updateMatrix();const M=k.m.g.matrix.elements;w.uG.value[i].set(M[1],M[9],clamp((k.wy||0)/Math.max(8,Math.abs(k.vf)),-.12,.12),mia?.45:1);w.uY.value[i]=-(k.bY||0)}
 EST.ch.geometry.instanceCount=Math.min(ESTC,cer.length)*ESTH;EST.ch.visible=cer.length>0;EST.pi.geometry.instanceCount=Math.min([ESTP,4,3,1][S.set.q]??1,cer.length)*EST.pn;EST.pi.visible=cer.length>0;
 estLuces(ag)}
// el titileo no llega a apagarse del todo: así no se pierde entre dos cuadros a 30 FPS ni molesta a la vista
function estLuces(ag){const A=EST.lA,B=EST.lB;let n=0;if(player){const g=player.m.g.position,c=cam.position;EST.lu.material.uniforms.uGy.value=Math.hypot(c.x-g.x,c.z-g.z)<45?Math.min(g.y-.035,c.y-.3):c.y-3}const T=CATS[RC.ci].id,P=LUZP[T];if(P&&ag>.05)for(const k of karts){const g=k.m.g;if(!g.visible||k.dnf&&!k.vf||n>LUZN-2*LUZS-6||CLI.on&&!(CLI.dec||k.tc>2||ag>.35))continue;const ds=k.cDs;if(ds>420)continue;const mia=k===player;if(mia&&camOnb&&!window.__libre)continue;
  const b=((EST.t*8+(k.lzF??=EST.r()*2))|0)&1?1:.16,s=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y),V=Math.min(1,Math.abs(k.vf)/50),pr=mia&&!window.__libre&&state!=='replay'?.55:1,v=EST.v,mb=k.m.b,Z=k.m.T.luz;
  const q=(t,i,w)=>{A.setXYZW(n,v.x,v.y,v.z,t);B.setXYZW(n,s,c,i,w);n++};mb.updateWorldMatrix(true,false);const M=mb.matrixWorld;if(Z)v.set(Z.c[0],Z.c[1],Z.c[2]-.003);else v.set(0,P[0],P[1]);v.applyMatrix4(M);
  if(ds<90)q(0,b*1.6,0);q(2,b*pr*(.75+.25*V),.62+.75*V*ag);if(ds<110){v.y=Math.max(.1,v.y-g.position.y);q(3,b*(mia?1.15:.9)*ag*(k.off&&!k.asf?.16:1)/* el pasto y la leca no espejan */,g.position.y-.035)}
  // tiras de las derivas: siguen el canto tramo por tramo; de lejos queda solo su resplandor
  if(Z&&Z.e&&ds<240)for(const e of[1,-1]){const L=Z.e,h=L[L.length>>1];if(ds<90)for(let i=0;i<LUZS;i++){const p=L[i],r=L[i+1];v.set(e*(p[0]+r[0])/2,(p[1]+r[1])/2,p[2]-.003).applyMatrix4(M);q(1,b*1.7,e*(r[0]-p[0])/2)}v.set(e*h[0],h[1],h[2]-.004).applyMatrix4(M);q(2,b*pr*.42,.26+.3*V*ag)}}
 A.needsUpdate=B.needsUpdate=true;EST.lu.geometry.instanceCount=n;EST.lu.visible=n>0;if(player&&player.m.M.tail&&P&&(CLI.on?CLI.dec||player.tc>2||ag>.35:ag>.12))player.m.M.tail.emissiveIntensity=((EST.t*8+(player.lzF??=0))|0)&1?.5:.15}
