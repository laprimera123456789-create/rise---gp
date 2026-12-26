'use strict';
/* ================= agua en el lente y el visor =================
   No es un dibujo fijo: cada gota cae, se aplasta, aguanta un rato y se va. De dónde salen:
   · salpicadura del auto de adelante: según distancia, alineación y velocidad (tandas seguidas y con más gotas)
   · lluvia que cae: tandas chicas, con pausas de lente limpio
   Las grandes las barre el aire hacia afuera y dejan cuentas que se secan; las chicas se encogen en el lugar.
   Un solo dibujo con instancias; el costo es solo el de los píxeles que ocupan. */
const LEN={n:180,g:[],esp:1.1,me:null,tG:null,r:rng(41),on:false,cl:0};
const lenR=(a,b)=>a+(b-a)*LEN.r();
{const t=LEN.tG=new THREE.TextureLoader().load('tex/gotas.png');t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter}
function lenGota(x,y,r,o){if(LEN.g.length>=LEN.n)return null;const g=Object.assign({x,y,vx:0,vy:0,r,f:Math.floor(LEN.r()*8),a:lenR(0,6.28),e:1,t:0,h:lenR(.5,2.4),L:lenR(1.4,3.2),run:0,al:1,ru:0,de:0},o);LEN.g.push(g);return g}
// una tanda: f = fuerza (0 a 1), cx = de qué lado viene. Pegan abiertas en abanico desde el punto de donde llega el agua
function lenTanda(f,cx,A){const kv=S.set.cam===2?1.72:1.15,n=Math.round((14+f*24+lenR(0,6))*(S.set.cam===2?1.3:1)),ox=A*(.5+cx*.22),oy=.40;
 for(let i=0;i<n;i++){const an=lenR(0,6.28),d=.10+Math.sqrt(LEN.r())*.62,x=ox+Math.cos(an)*d*A*.80,y=oy+Math.sin(an)*d*.92+.06,q=LEN.r(),r=kv*(q<.34?lenR(.0060,.0110):q<.78?lenR(.012,.021):lenR(.022,.034)*(.8+.4*f));
  const dx=x-ox,dy=y-oy,l=Math.hypot(dx,dy)+.02,im=lenR(.15,.6)*(.4+f);lenGota(x,y,r,{f:Math.floor(LEN.r()*6),im:r>.019?1:0,de:lenR(0,.30),vx:dx/l*im,vy:dy/l*im,a:Math.atan2(dy,dx)-Math.PI/2,e:1+im*lenR(.6,1.7),L:lenR(1.1,2.6)*(1+r*40),h:lenR(.35,2.3)})}
 // rayas del impacto: agua que llega a la velocidad del auto y barre el lente un instante
 const m=Math.round(f*16);for(let i=0;i<m;i++){const an=lenR(0,6.28),d=lenR(.16,.62),v=lenR(.7,1.7);lenGota(ox+Math.cos(an)*d*A*.8,oy+Math.sin(an)*d,lenR(.0035,.0075),{f:6,ry:1,de:lenR(0,.22),vx:Math.cos(an)*v,vy:Math.sin(an)*v,a:an-Math.PI/2+Math.PI*0,e:lenR(3.5,8),L:lenR(.12,.30)})}}
// auto de adelante que está tirando agua: fuerza y lado
function lenAdelante(){let f=0,s=0;const k=player,sh=Math.sin(k.h),ch=Math.cos(k.h);for(const o of karts){if(o===k||!o.m.g.visible)continue;const dx=o.m.g.position.x-k.m.g.position.x,dz=o.m.g.position.z-k.m.g.position.z,ad=dx*sh+dz*ch,la=dx*ch-dz*sh;
  if(ad<4||ad>48||Math.abs(la)>4)continue;const q=(1-ad/48)*(1-Math.abs(la)/4)*Math.min(1,Math.abs(o.vf||0)/38)*tunW(o);if(q>f){f=q;s=clamp(-la/3,-1,1)}}return[f,s]}
function lenTick(dt,lluvia,A,ag=1){const V=Math.abs(player.vf||0),air=Math.min(1.25,(V/62)**2)*(S.set.cam===2&&player.T&&player.T.type==='f'?.55:1),/* en la cabina, el borde y el halo le sacan aire al casco: las gotas aguantan más */[f0,sa]=lenAdelante(),fa=f0*Math.min(1,ag*1.4);
 LEN.esp-=dt*(1+fa*1.6);if(LEN.esp<=0&&(lluvia>.05||fa>.08)){const f=Math.max(fa,.16*lluvia+lenR(0,.14));lenTanda(f,fa>.1?sa:lenR(-.6,.6),A);LEN.esp=(S.set.cam===2?lenR(2.1,3.9):lenR(2.6,4.8))-1.1*fa}
 for(let i=LEN.g.length-1;i>=0;i--){const g=LEN.g[i];if(g.de>0){g.de-=dt;continue}g.t+=dt;
  const cx=g.x-A*.5,cy=g.y-.36,l=Math.hypot(cx,cy)+.05;
  if(g.ry){const fr=Math.exp(-3*dt);g.vx*=fr;g.vy*=fr}
  else if(!g.run){const fr=Math.exp(-9*dt);g.vx*=fr;g.vy*=fr;g.e+=(1-g.e)*Math.min(1,dt*5);/* la fuerza del aire le gana a la adherencia: antes las grandes */
   if(!g.cu&&g.r>.0115&&g.t>g.h*(1.25-air*.6)){g.run=1;g.ru=lenR(.8,1.25)}}
  else{const ax=cx/l*(.25+1.25*air)*g.ru,ay=(cy/l*(.2+.9*air)+.5*air-.42*(1-Math.min(1,air*1.6)))*g.ru;g.vx+=(ax*1.7-g.vx*1.3)*dt+(LEN.r()-.5)*.35*dt;g.vy+=(ay*1.7-g.vy*1.3)*dt;const v=Math.hypot(g.vx,g.vy);
   g.e+=(1+Math.min(2.1,v*3.2)-g.e)*Math.min(1,dt*6);const ta=Math.atan2(g.vy,g.vx)-Math.PI/2;let da=((ta-g.a+Math.PI)%(6.2832)+6.2832)%6.2832-Math.PI;g.a+=da*Math.min(1,dt*7);
   g.cu2=(g.cu2||0)+v*dt;if(g.cu2>g.r*2.1&&g.r>.0045){g.cu2=0;lenGota(g.x-g.vx/v*g.r*1.2,g.y-g.vy/v*g.r*1.2,g.r*lenR(.16,.34),{cu:1,L:lenR(.45,1.1),a:g.a,e:lenR(1,1.8)});g.r*=.965}}
  g.x+=g.vx*dt;g.y+=g.vy*dt;
  // se seca: las chicas y las cuentas del rastro se encogen
  const fin=g.run?9:g.L;g.al=Math.min(1,g.t/.05)*(g.run?1:clamp((fin-g.t)/(.45*g.L),0,1));if(!g.run&&g.t>fin||g.run&&(g.r<.0035||g.x<-.06||g.x>A+.06||g.y<-.06||g.y>1.06))LEN.g.splice(i,1)}}
// el cuadro ya dibujado se copia a una textura solo mientras hay gotas en el vidrio
const LCO={t:null};function lenCopia(W,H){const gl=R.getContext();let t=LCO.t;if(!t||t.image.width!==W||t.image.height!==H){if(t)t.dispose();t=LCO.t=new THREE.DataTexture(new Uint8Array(W*H*3),W,H,THREE.RGBFormat);t.unpackAlignment=1;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;R.initTexture(t)}
 if(R.getRenderTarget())R.setRenderTarget(null);R.state.bindTexture(gl.TEXTURE_2D,R.properties.get(t).__webglTexture);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H);gl.generateMipmap(gl.TEXTURE_2D);R.state.unbindTexture();return t}
function lenDibuja(tex,W,H){if(!LEN.me){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
  for(const k of['iA','iB']){const a=new THREE.InstancedBufferAttribute(new Float32Array(LEN.n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}
  const m=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{tD:{value:null},tG:{value:LEN.tG},uAs:{value:1},uHz:{value:.6},uFo:{value:.0042},uH:{value:720}},
   vertexShader:`attribute vec4 iA,iB;uniform float uAs;varying vec2 vQ,vN0;varying float vAl,vR;varying vec4 vRt;
    void main(){vec2 q=position.xy,p=q*iA.zw;p=vec2(p.x*iB.x-p.y*iB.y,p.x*iB.y+p.y*iB.x)+iA.xy;float f=iB.z;vQ=(vec2(mod(f,4.),floor(f/4.))+q*vec2(.5,.5)+.5)/vec2(4.,2.);vN0=p/vec2(uAs,1.);vAl=iB.w;vR=min(iA.z,iA.w);vRt=vec4(iB.x,iB.y,-iB.y,iB.x);gl_Position=vec4(vN0*2.-1.,0.,1.);}`,
   fragmentShader:`uniform sampler2D tD,tG;uniform float uAs,uHz,uFo,uH;varying vec2 vQ,vN0;varying float vAl,vR;varying vec4 vRt;
    void main(){vec3 s=texture2D(tG,vQ).rgb;
     // borde: el lente enfoca lejos, así que el contorno de la gota se ve desenfocado siempre el mismo ancho en pantalla (en las chicas pesa más)
     float dist=(s.b-.5)*vR,a=smoothstep(-uFo,uFo*1.25,dist)*vAl;if(a<.012)discard;
     vec2 n0=s.rg*2.-1.,n=vec2(n0.x*vRt.x+n0.y*vRt.z,n0.x*vRt.y+n0.y*vRt.w);n*=min(1.,length(n))/max(length(n),1e-3);
     // lente plano-convexa: adentro se ve la escena dada vuelta y borrosa. Lo que cae fuera de cuadro es cielo (arriba) o piso (abajo)
     float K=.05+4.2*vR,B=.010+.50*vR,ld=max(0.,log2(B*uH*.8));vec2 q=vN0-n*K/vec2(uAs,1.),e=vec2(B*.45)/vec2(uAs,1.);
     vec3 c=(textureLod(tD,clamp(q+e*vec2(.38,.92),.004,.996),ld).rgb+textureLod(tD,clamp(q+e*vec2(-.92,.38),.004,.996),ld).rgb+textureLod(tD,clamp(q+e*vec2(-.38,-.92),.004,.996),ld).rgb+textureLod(tD,clamp(q+e*vec2(.92,-.38),.004,.996),ld).rgb)*.25;
     float yv=vN0.y-n.y*1.35,ci=smoothstep(uHz-.12,uHz+.62,yv);vec3 sk=textureLod(tD,vec2(.5,.965),6.).rgb;sk=mix(sk,vec3(dot(sk,vec3(.3,.59,.11))),.4)*1.10+.035;c*=1.-.46*smoothstep(-.05,.95,n.y);c=mix(c,sk*(.84+.22*ci),ci*.86);c*=mix(.58,1.,smoothstep(0.,.30*vR+uFo,dist));
     gl_FragColor=vec4(c,a*.93);}`});
  LEN.me=new THREE.Mesh(g,m);LEN.me.frustumCulled=false;LEN.sc=new THREE.Scene();LEN.sc.add(LEN.me)}
 const A=W/H,vis=S.set.cam===2&&!window.__libre,es=vis?.92:1,g=LEN.me.geometry,a=g.attributes.iA.array,b=g.attributes.iB.array;let n=0;for(const q of LEN.g){if(q.de>0||q.al<=0)continue;const im=q.im&&q.t<.05,pl=im?1.8-q.t*8:1+.35*Math.exp(-q.t*16),s=(q.run||q.ry?1:.55+.45*q.al)*q.r*1.75*es,i=n*4;a[i]=q.x;a[i+1]=q.y;a[i+2]=s*pl/Math.sqrt(q.e);a[i+3]=s*pl*Math.pow(q.e,.8);b[i]=Math.cos(q.a);b[i+1]=Math.sin(q.a);b[i+2]=im?7:q.run&&q.e>1.45||q.ry?6:q.f;b[i+3]=q.al*(q.ry?.62:1);n++}
 if(!n)return 0;{const c=LCO.t;LEN.fr=(LEN.fr|0)+1;tex=c&&c.image.width===W&&c.image.height===H&&LEN.fr&1?c:lenCopia(W,H)}/* el fondo que se ve adentro de las gotas se renueva cuadro por medio: no se nota y cuesta la mitad */if(!LEN.cam)LEN.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);g.attributes.iA.needsUpdate=g.attributes.iB.needsUpdate=true;g.instanceCount=n;const u=LEN.me.material.uniforms;u.tD.value=tex;u.uAs.value=A;u.uH.value=H;u.uFo.value=vis?.0058:.0042;u.uHz.value=LEN.hz??(.5-Math.tan(Math.asin(clamp(cam.getWorldDirection(LEN.v||(LEN.v=new THREE.Vector3())).y,-.95,.95)))/(2*Math.tan(cam.fov*Math.PI/360)));const ac=R.autoClear;R.autoClear=false;R.render(LEN.sc,LEN.cam);R.autoClear=ac;return n}
/* un paso por cuadro, en Ultra, Alta y Media: solo con la cámara en el visor o en el auto. Adentro del túnel no llueve (CER.dt), pero el auto de
   adelante sigue tirando el agua del piso */
function lenPaso(){const vid=CINE.mano?CINE.radio>0:state==='replay'?REP.cm===2:camOnb&&!CINE.radio,t=performance.now(),d=Math.min(.05,(t-(LEN.tl||t))/1000);LEN.tl=t;
 if(!vid||!player||S.set.q>2){LEN.g.length=0;return}if((CINE.wet.value>.1||CLI.vll>.03||LEN.g.length)&&state!=='paused')lenTick(d,CLI.vll*(1-CER.dt),vpW/vpH,CINE.wet.value)}
// durante la carga: una gota invisible para que el programa ya esté compilado cuando caiga la primera
function lenPrep(){LEN.g.length=0;lenGota(.5,.5,.01,{de:0,al:1});lenDibuja(null,Math.floor(vpW*R.getPixelRatio()),Math.floor(vpH*R.getPixelRatio()));LEN.g.length=0}
