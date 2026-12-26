/* ---------- ceremonia de podio ----------
   Escenario frente a los boxes, a la altura de la largada. Los tres primeros son la misma figura humana del resto del juego (js/cuerpo.js),
   sin casco ni guantes, cada uno con su buzo. Los gestos se arman en vivo: la copa y la botella se mueven y las manos las siguen. */
const POD={ok:0,src:null,m:null,h:{},on:false,t:0,grp:null,f:[],cp:new THREE.Vector3(),ct:new THREE.Vector3(),sp:null,hid:[],Y0:0,tx:null,bd:null,hl:null};
const POD_T=[3.1,6.3,10.6];// fin del saludo, del trofeo y del champagne

/* ---------- trofeos ----------
   Cada Gran Premio entrega un trofeo propio y su diseño cambia casi todos los años. Acá hay familias inspiradas en las formas
   reales (no son copias): copa clásica de dos asas (Mónaco, Silverstone, Monza, Spa), espiga moderna, cuenco sobre pedestal y anillo.
   El de campeón es una copa grande de plata con base alta. Origen en la mano, eje Y hacia arriba, medidas en metros. */
const TROPHY_GP={monaco:'cup',silverstone:'cup',monza:'cup',spa:'cup',interlagos:'cup',montreal:'bowl',spielberg:'bowl',mogyorod:'bowl',zandvoort:'bowl',mexico:'bowl',
 singapur:'ring',abudhabi:'ring',vegas:'ring',lusail:'ring',baku:'ring',miami:'spire',austin:'spire',suzuka:'spire',shanghai:'spire',melbourne:'spire',madrid:'spire',montmelo:'spire'};
const _lin=c=>new THREE.Color(c).convertSRGBToLinear();
function trophyMats(){return{gold:new THREE.MeshStandardMaterial({color:_lin(0xf0c050),metalness:.9,roughness:.3,envMapIntensity:.7}),silver:new THREE.MeshStandardMaterial({color:_lin(0xdfe3e8),metalness:.85,roughness:.34,envMapIntensity:.6}),
 dark:new THREE.MeshStandardMaterial({color:_lin(0x1d2026),metalness:.2,roughness:.45}),glass:new THREE.MeshStandardMaterial({color:_lin(0xcfe8ff),metalness:.1,roughness:.05,transparent:true,opacity:.55})}}
const tLathe=(pts,m,seg=40)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);const o=new THREE.Mesh(g,m);o.castShadow=true;return o};
function makeTrophy(kind,metal){const M=trophyMats(),g=new THREE.Group(),mt=M[metal]||M.gold;
 const base=(h,r)=>{const b=tLathe([[0,0],[r,0],[r,h],[r*.82,h+.008],[0,h+.008]],M.dark,6);b.rotation.y=Math.PI/6;g.add(b);return h+.008};
 if(kind==='cup'||kind==='champ'){const k=kind==='champ'?1.45:1,y0=base(.07*k,.075*k);
  g.add(tLathe([[0,y0],[.05*k,y0],[.045*k,y0+.02*k],[.018*k,y0+.05*k],[.016*k,y0+.11*k],[.03*k,y0+.13*k],[.075*k,y0+.17*k],[.1*k,y0+.24*k],[.105*k,y0+.3*k],[.098*k,y0+.31*k],[.09*k,y0+.25*k],[0,y0+.2*k]].map(p=>p),kind==='champ'?M.silver:mt));
  for(const sd of[-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.055*k,.009*k,8,24,Math.PI*1.25),kind==='champ'?M.silver:mt);h.position.set(sd*.1*k,y0+.23*k,0);h.rotation.z=sd>0?-Math.PI*.62:Math.PI*1.62;h.castShadow=true;g.add(h)}
  if(kind==='champ'){const lid=tLathe([[0,y0+.36*k],[.08*k,y0+.3*k],[.1*k,y0+.31*k],[.02*k,y0+.37*k],[.025*k,y0+.4*k],[0,y0+.42*k]],M.silver);g.add(lid)}}
 else if(kind==='spire'){const y0=base(.06,.06);g.add(tLathe([[0,y0],[.04,y0],[.012,y0+.05],[.03,y0+.2],[.045,y0+.33],[.008,y0+.46],[0,y0+.46]],mt))}
 else if(kind==='bowl'){const y0=base(.05,.07);g.add(tLathe([[0,y0],[.045,y0],[.012,y0+.03],[.012,y0+.16],[.06,y0+.19],[.14,y0+.25],[.145,y0+.265],[.13,y0+.255],[0,y0+.21]],mt))}
 else{const y0=base(.06,.06);const r=new THREE.Mesh(new THREE.TorusGeometry(.13,.022,16,48),mt);r.position.y=y0+.16;r.castShadow=true;g.add(r);
  const st=tLathe([[0,y0],[.03,y0],[.014,y0+.035],[0,y0+.04]],mt);g.add(st);const d=new THREE.Mesh(new THREE.CircleGeometry(.108,40),M.glass);d.position.y=y0+.16;g.add(d)}
 g.scale.setScalar(kind==='champ'?1.15:1.3);return g}
// trofeo según categoría y fecha: Fórmula Mundial por Gran Premio; F2 y F3 plata; F4, Regional y karting copa dorada
function trophyKind(){const c=CATS[RC.ci].id;return c==='fm'?TROPHY_GP[trk.T.id]||'spire':c==='f2'||c==='f3'?'spire':'cup'}
function trophyFor(pos){const cid=CATS[RC.ci].id,tid=trk.T.id,metal=pos===0?'gold':'silver';
 if(cid==='fm'){const k=TROPHY_GP[tid]||'spire';return makeTrophy(k,k==='ring'||k==='spire'?(pos===0?'gold':'silver'):metal)}
 if(cid==='f2'||cid==='f3')return makeTrophy('spire',metal);return makeTrophy('cup',metal)}
// campeón matemático: tu ventaja supera los puntos que quedan en juego (contando esta carrera como terminada)
function wkMaxLeft(c,from){let s=0;for(let r=c.round;r<c.tracks.length;r++){const ss=wkSessions(c.ci,(c.flags||[])[r]||{}),i0=r===c.round?from:0;
  ss.forEach((x,i)=>{if(i<i0)return;if(x.k==='r')s+=x.pts[0]+(x.fl?1:0);else if(ss.some(y=>y.pole===x.id))s+=2})}return s}
function champClinch(){if(!RC||RC.mode!=='career'||!S.car)return false;const c=S.car;if(c.cel===c.season)return false;const se=RC.ses||wkSes(c);if(!se||se.k!=='r')return false;
 const rk=podRank(),tot=Object.assign({},c.pts);const flk=flWin(rk,{dnf:player.dnf});rk.forEach((k,i)=>{const n=k===player?'Vos':k.name;tot[n]=(tot[n]||0)+sesPts(se,i,k,{dnf:player.dnf},flk)});
 const me=tot.Vos||0,oth=Math.max(0,...Object.entries(tot).filter(([n])=>n!=='Vos').map(e=>e[1]));return me>oth&&me-oth>wkMaxLeft(c,wkOf(c).s+1)}
function podLoad(){if(POD.src)return POD.src;return POD.src=Promise.all([CUE.load(),fetch('models/podio.json').then(r=>{if(!r.ok)throw r.status;return r.json()})]).then(async([,j])=>{const r=CUE.lector(await CUE.inflar(j.z));POD.m=CUE.malla(r,j.m[0],j.m[1],j.m[3],j.m[4]);for(const n in j.h)POD.h[n]=CUE.malla(r,j.h[n][0],j.h[n][1]);POD.ok=CUE.ok?1:0}).catch(e=>{console.warn('podio',e);POD.src=null})}
function podRank(){const rk=karts.slice();rk.sort((a,b)=>raceEstimate(a)-raceEstimate(b));return rk}
function podWant(){if(!POD.ok||SIM||!RC||['tt','quali','prac','preview'].includes(RC.mode)||karts.length<3)return false;const m=S.set.pod??1;if(m===2)return false;return m===0||podRank().indexOf(player)<3||champClinch()}
// número del escalón: el lienzo tiene la proporción de la cara (1,7 m de ancho por la altura de cada escalón), así el número no se estira ni se aplasta
function podTex(n,a=1){const w=256,h=Math.max(48,Math.round(w*a)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#2b2f36';x.fillRect(0,0,w,h);
 const fs=Math.round(Math.min(h*.74,150));x.fillStyle='#e9ebee';x.font=`700 ${fs}px RiseD,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),w/2,h*.54);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
// fondo iluminado con el nombre del circuito y las marcas del juego (Cóndor es ficticia)
function podBack(){const w=1024,h=484,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#eceef1');g.addColorStop(1,'#c3c8cf');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.fillStyle='#15171b';x.fillRect(0,0,w,74);x.fillStyle='#d8301f';x.fillRect(0,74,w,7);x.textBaseline='middle';x.textAlign='center';x.fillStyle='#fff';x.font='800 40px RiseD,sans-serif';const n=String(tr(trk.T.n||'')).toUpperCase();x.fillText(n,w/2,39,w-120);
 for(let r=0;r<4;r++)for(let i=-1;i<5;i++){const a=(i+r)%2===0,X=w*(i+.5+(r%2?.5:0))/4,Y=134+r*98;x.save();x.translate(X,Y);x.transform(1,0,-.18,1,0,0);x.font=`800 ${a?46:38}px RiseD,sans-serif`;x.fillStyle=a?'#d8301f':'#23262c';x.fillText(a?'RISE GP':'CÓNDOR',0,0);x.restore()}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
/* ---------- champagne ----------
   Chorro de espuma: cada partícula guarda de dónde salió, con qué velocidad y cuándo, y contra quién va a chocar; el vuelo, la caída y la
   salpicadura los resuelve la placa de video. Clases: 0 chorro denso, 1 espuma que se abre y se deshace, 2 gotas. */
const ESP_D=[.9,1.9,.35],ESP_G=[8.2,6.4,9.6],ESP_HZ=[150,95,210];let ESP_T=null;
// ruido que se repite sin costura: R grumos de burbujas, G hebras a lo largo, B burbujas finas
function espTex(){if(ESP_T)return ESP_T;const n=128,F=[0,1,2].map(()=>new Float32Array(n*n)),D=new Uint8Array(n*n*4);let sd=11;const az=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const bl=(f,m,rx,ry,k)=>{for(let j=0;j<m;j++){const cx=az()*n,cy=az()*n,e=.6+.8*az(),a=rx*e,b=ry*e,h=k*(.7+.3*az());for(let y=-Math.ceil(b);y<=b;y++)for(let x=-Math.ceil(a);x<=a;x++){const d=x*x/(a*a)+y*y/(b*b);if(d<1){const i=((Math.floor(cy)+y)&127)*n+((Math.floor(cx)+x)&127);f[i]=Math.max(f[i],h*(1-d))}}}};
 const g=new Float32Array(n*n),q=new Float32Array(n*n);bl(g,60,17,17,1);bl(q,420,5,5,1);bl(F[1],190,46,3.2,1);bl(F[2],900,2.6,2.6,1);for(let i=0;i<n*n;i++){F[0][i]=g[i]*.62+q[i]*.38;for(let c=0;c<3;c++)D[i*4+c]=Math.min(255,F[c][i]*255);D[i*4+3]=255}
 const t=ESP_T=new THREE.DataTexture(D,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
function podEsp(n){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=n;
 const A=['iP','iV','iS'].map(k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a});for(let i=0;i<n;i++)A[0].array[i*4+3]=1e4;
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uPx:{value:.001},uN:{value:espTex()},uS:{value:new THREE.Color()},uH:{value:new THREE.Color()},uL:{value:new THREE.Vector3(0,1,0)}},
  vertexShader:`attribute vec4 iP,iV,iS;uniform float uT,uPx;varying vec2 vQ,vA,vM;varying vec4 vK;
float az(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){float t=uT-iP.w,k=floor(iS.y+.001),s=fract(iS.y),u=t/iV.w;vQ=position.xy;vM=vA=vec2(1.,0.);vK=vec4(k,u,s,0.);
if(t<0.||u>=1.){gl_Position=vec4(0.,0.,3.,1.);return;}
float d=k<.5?.9:k<1.5?1.9:.35,G=k<.5?8.2:k<1.5?6.4:9.6,te=min(t,iS.z),x=exp(-d*te),b=0.;
vec3 p=iP.xyz+iV.xyz*((1.-x)/d),w=iV.xyz*x;p.y-=.5*G*te*te;w.y-=G*te;
if(t>iS.z){b=t-iS.z;vec3 z=normalize(vec3(az(s+.13),az(s+.37),az(s+.71))-.4999);w=vec3(w.x,0.,w.z)*-.12+z*(.5+1.8*az(s+.91));w.y+=.3;p+=w*b*exp(-1.2*b);p.y-=.38*G*b*b;w.y-=.75*G*b;}
vec4 c=viewMatrix*vec4(p,1.);vec2 a=(viewMatrix*vec4(w,0.)).xy;float L=length(a),v=length(iV.xyz)*t+.01,r,l;a=L>.001?a/L:vec2(1.,0.);
if(k<.5){r=iS.x*(1.+5.*te+13.*b);l=r+min(L*.037*(1.-.55*u),v)*exp(-9.*b);}else if(k<1.5){r=iS.x*(1.+6.5*te+9.*b);l=r*1.15+min(L*.008,v);}else{r=iS.x*(1.-.35*u);l=r+min(L*.0075,v);}
r=max(r,-c.z*uPx*.7);l=max(l,r);vA=a;vK.w=b;vM=position.xy*vec2(l,r);c.xy+=a*position.x*l+vec2(-a.y,a.x)*position.y*r;gl_Position=projectionMatrix*c;}`,
  fragmentShader:`uniform sampler2D uN;uniform vec3 uS,uH,uL;varying vec2 vQ,vA,vM;varying vec4 vK;
void main(){vec2 q=vQ;float k=vK.x,u=vK.y,s=vK.z,b=vK.w,a,n,e;vec3 c;
if(k<.5){n=texture2D(uN,vec2(q.x*.13+s*3.7,q.y*.18+s*9.3)).g*.6+texture2D(uN,vec2(q.x*.28-s*5.1,q.y*.31+s*2.9)).g*.5;float y=q.y+.35*u*sin(q.x*2.3+s*40.),l=1.-q.x*q.x;e=max(0.,1.-y*y)*l*l;float z=mix(-.15,.66,u);a=min(1.,e*1.3)*smoothstep(z,z+.32,n)*smoothstep(1.,.55,u)*.96;
// la punta del chorro se corta en gotas finas estiradas por la velocidad (en metros: el grano no crece con la hebra)
float g=texture2D(uN,vec2(vM.x*.55+s*6.1,vM.y*1.6+s*4.7)).b;a*=mix(1.,smoothstep(.34,.72,g)*1.15,smoothstep(.22,.62,u));}
else if(k<1.5){n=texture2D(uN,q*.16+vec2(s*5.3,s*9.1)).r*.65+texture2D(uN,q*.43-vec2(s*3.1,s*7.7)).r*.35;e=max(0.,1.-dot(q,q));float z=mix(.12,.78,u);a=smoothstep(z,z+.42,n*.75+e*.35)*e*.56*smoothstep(1.,.6,u);}
else{float r=length(q);n=1.;e=1.-r;a=smoothstep(1.,.45,r)*.9*smoothstep(1.,.85,u);}
if(a<.012)discard;
vec3 N=vec3(vA*q.x*.35+vec2(-vA.y,vA.x)*q.y*.8+(n-.5)*.5,.75);float w=clamp(dot(normalize(N),uL)*.55+.45,0.,1.);
c=k>1.5?mix(vec3(.80,.62,.30),vec3(.92,.88,.78),.45+.4*e):mix(vec3(.86,.78,.60),vec3(.93,.915,.88),clamp(n*1.15+e*.25,0.,1.));
c*=uH*(.80+.20*n)+uS*w*(.62+.38*n);if(k>1.5)c+=uS*.35*smoothstep(.55,.1,length(q-vec2(0.,.3)));
gl_FragColor=vec4(c,a);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
 const o=new THREE.Mesh(g,m),E={o,A,i:0,n,m,lo:0,nu:0};o.frustumCulled=false;o.renderOrder=4;o.onAfterRender=()=>{E.nu=0};return E}
// cuándo choca contra el piloto T una partícula que sale de p con velocidad v (cilindro del cuerpo); 99 si no le pega
function espHit(p,v,c,T){if(!T)return 99;const x=T.o.position.x-p.x,z=T.o.position.z-p.z,h=Math.hypot(v.x,v.z)||1e-6,al=(x*v.x+z*v.z)/h,la=(x*v.z-z*v.x)/h,r=.2;if(al<=0||Math.abs(la)>=r)return 99;
 const s=(al-Math.sqrt(r*r-la*la))*ESP_D[c]/h;if(s<=0||s>=.97)return 99;const t=-Math.log(1-s)/ESP_D[c],y=p.y+v.y*(1-Math.exp(-ESP_D[c]*t))/ESP_D[c]-.5*ESP_G[c]*t*t-T.o.position.y;return y>.05&&y<1.8?t:99}
// luz de la escena con menos color: la espuma se tiene que ver blanca también al atardecer
const espLuz=(o,l)=>{o.copy(l.color);const y=.2126*o.r+.7152*o.g+.0722*o.b;o.setRGB(lerp(o.r,y,.62),lerp(o.g,y,.62),lerp(o.b,y,.62)).multiplyScalar(l.intensity)};
const espPx=()=>2/(cam.projectionMatrix.elements[5]*R.domElement.height),// metros por píxel a un metro de la cámara
 podPre=()=>{try{R.compile(scene,cam)}catch(e){}};
const _eA=new THREE.Vector3(),_eB=new THREE.Vector3(),_eC=new THREE.Vector3(),_eV=new THREE.Vector3(),_eP=new THREE.Vector3();
// una botella durante un cuadro: la presión arranca fuerte, afloja y late con las sacudidas; el pulgar abre el chorro en abanico
function espSale(E,f,t,dt){const u=t-f.dl-POD_T[1]-.72;f.bot.updateWorldMatrix(true,false);const p=f.bot.localToWorld(_eA.set(0,.372,0)),d=_eB.set(0,1,0).transformDirection(f.bot.matrixWorld);
 if(!f.eP){f.eP=p.clone();f.eD=d.clone();f.eN=[0,0,0,0]}
 if(u>0){const kq=[1,1,.75,.5][S.set.q]??1,pr=(.86+.3*Math.exp(-u*.9)+.09*Math.sin(u*17+f.o7)+.06*Math.sin(u*29))*(u<.12?.6+u*3.3:1),T=f.aim,g=(a=1)=>(Math.random()+Math.random()+Math.random()-1.5)*a,P=E.A.map(x=>x.array);let tot=0;if(!E.nu)E.lo=E.i;
  if(T){_eC.copy(T.o.position);_eC.y+=1.42;_eC.sub(p);const h=Math.hypot(_eC.x,_eC.z);_eC.y+=.062*h*h;_eC.normalize()}
  for(let c=0;c<4;c++){/* 3: espuma que desborda y chorrea por el cuello */const m=Math.min(40,(f.eN[c]+=dt*(c===3?16:ESP_HZ[c]*pr)*kq)|0);f.eN[c]-=m;tot+=m;const k=c===3?1:c;
   for(let j=0;j<m;j++){const i=E.i,b=Math.random(),x=i*4;E.i=(i+1)%E.n;_eP.copy(p).lerp(f.eP,b);_eV.copy(d).lerp(f.eD,b);
    if(c===3)_eV.set(g(.5),.25+g(.4),g(.5)).addScaledVector(d,.5);
    else{const a=c===0?.24+.16*Math.random():.18+.42*Math.random(),sp=(c===0?7.6+1.5*Math.random():c===1?5.6+3*Math.random():6+4.2*Math.random())*pr,j2=[.55,.95,1.5][c];if(T)_eV.multiplyScalar(a).addScaledVector(_eC,1-a).normalize();_eV.multiplyScalar(sp);_eV.x+=g(j2);_eV.y+=g(j2);_eV.z+=g(j2)}
    const th=c===3?99:espHit(_eP,_eV,k,T),lf=c===3?.45+.3*Math.random():c===0?.72+.2*Math.random():c===1?.8+.35*Math.random():1.1+.5*Math.random();
    P[0][x]=_eP.x;P[0][x+1]=_eP.y;P[0][x+2]=_eP.z;P[0][x+3]=t-dt*b;P[1][x]=_eV.x;P[1][x+1]=_eV.y;P[1][x+2]=_eV.z;P[1][x+3]=th<lf?th+.22+.3*Math.random():lf;
    P[2][x]=c===0?.0105+.005*Math.random():c===1?.022+.020*Math.random():c===2?.0035+.0035*Math.random():.011+.006*Math.random();P[2][x+1]=k+Math.random()*.98;P[2][x+2]=th;P[2][x+3]=0}}
  // se sube a la placa solo lo nuevo de las tres botellas (todo, si dio la vuelta)
  if(tot){E.nu+=tot;const ok=E.lo+E.nu<=E.n;for(const a of E.A){a.updateRange.offset=ok?E.lo*4:0;a.updateRange.count=ok?E.nu*4:-1;a.needsUpdate=true}}}
 f.eP.copy(p);f.eD.copy(d)}
// dónde va el podio, como en la realidad según la categoría: en las fórmulas es un balcón en el primer piso del edificio de boxes,
// sobre la calle de boxes y mirando a la recta principal; en karting es un podio bajo en el paddock, frente al edificio.
// Nunca en la calle de boxes ni en la pista: sin edificio se busca un lugar libre a un costado de la recta, lejos de todos los tramos.
function podSite(){const b=trk.bldg,t=new THREE.Vector3(trk.tx[0],0,trk.tz[0]);
 if(b){const X=new THREE.Vector3(Math.cos(b.ry),0,-Math.sin(b.ry)),D=new THREE.Vector3(Math.sin(b.ry),0,Math.cos(b.ry)),el=!!b.f,
   xl=el&&b.w>20?clamp(12*X.dot(t),4.4-b.w*.3,b.w*.3-4.4):0,zl=el?-1.2:1.85;
  return{B:new THREE.Vector3(b.x+X.x*xl+D.x*zl,0,b.z+X.z*xl+D.z*zl),D,Y0:el?b.h+.325:0,el}}
 /* kartódromos con entorno real: el lugar libre del paddock está medido en cada uno (T.pod: metros desde la línea y al costado del eje) */
 if(trk.T.pod&&trk.hz){const[m,l]=trk.T.pod,i=((Math.round(m/trk.ds)%trk.N)+trk.N)%trk.N,s=Math.sign(l);return{B:new THREE.Vector3(trk.px[i]+trk.nx[i]*l,0,trk.pz[i]+trk.nz[i]*l),D:new THREE.Vector3(-trk.nx[i]*s,0,-trk.nz[i]*s),Y0:0,el:false}}
 const p=trk.pit,sd=p?p.s:1,N=trk.N,lapL=N*trk.ds,free=(x,z,cl)=>{for(let j=0;j<N;j+=2){const dx=trk.px[j]-x,dz=trk.pz[j]-z;if(dx*dx+dz*dz<cl*cl)return false}return true},DM=[12,24,0,36,-12,48,-24];
 /* primero cerca de la recta principal; si no hay lugar libre, se recorre toda la vuelta (cada 8 m) y se aceptan más metros de separación */
 for(let d=56;d<lapL/2;d+=8)DM.push(d,-d);
 for(const cl of[trk.wall+6,trk.wall+3])for(const dm of DM)for(const s of p?[sd,-sd]:[1,-1])for(const ex of[0,5,10,16,24]){const i=((Math.round(dm/trk.ds)%N)+N)%N,lat=s*((p?p.o+6:trk.wall+6)+ex+4),
   B=new THREE.Vector3(trk.px[i]+trk.nx[i]*lat,0,trk.pz[i]+trk.nz[i]*lat),D=new THREE.Vector3(-trk.nx[i]*s,0,-trk.nz[i]*s),R=new THREE.Vector3(-D.z,0,D.x);
  if([[-4.3,-2],[4.3,-2],[-4.3,3.2],[4.3,3.2],[0,0]].every(([r,l])=>free(B.x+R.x*r-D.x*l,B.z+R.z*r-D.z*l,cl)))return{B,D,Y0:0,el:false}}
 const lat=sd*(trk.wall+10);return{B:new THREE.Vector3(trk.px[0]+trk.nx[0]*lat,0,trk.pz[0]+trk.nz[0]*lat),D:new THREE.Vector3(-trk.nx[0]*sd,0,-trk.nz[0]*sd),Y0:0,el:false}}
function podStart(){if(POD.on)return;POD.on=true;state='podium';calm();
 const rk0=podRank().slice(0,3);POD.champ=champClinch();POD.only=POD.champ&&!rk0.includes(player);const rk=POD.only?[player]:rk0,p=trk.pit,ds=trk.ds,N=trk.N,i=Math.round(12/ds)%N;
 // marco: B centro del escenario (Y0 = altura del piso del podio), L hacia el fondo del escenario, D hacia donde miran los pilotos (la recta)
 const site=podSite(),B=site.B,D=site.D,L=D.clone().negate(),R=new THREE.Vector3(-D.z,0,D.x);
 // el escenario va a nivel: se apoya en la esquina más alta y la base baja lo que haga falta en la otra punta
 let yA=-1e9,yB=1e9;if(trk.rel){for(const r of[-3.9,0,3.9])for(const l of[-1.5,2.7]){const y=trk.E(B.x+R.x*r+L.x*l,B.z+R.z*r+L.z*l);yA=Math.max(yA,y);yB=Math.min(yB,y)}}else yA=yB=0;const Y0=site.Y0+yA,bj=yA-yB;
 POD.B=B;POD.L=L;POD.R=R;POD.Y0=Y0;POD.Ey=yA;
 const grp=new THREE.Group();POD.grp=grp;scene.add(grp);
 const yaw=Math.atan2(D.x,D.z),place=(o,r,l,y)=>{o.position.copy(B).addScaledVector(R,r).addScaledVector(L,l);o.position.y=Y0+y;o.rotation.y=yaw;grp.add(o);return o};
 const mStep=new THREE.MeshStandardMaterial({color:0x34383f,roughness:.55}),mTop=new THREE.MeshStandardMaterial({color:0x3b3f46,roughness:.5}),mBack=new THREE.MeshBasicMaterial({map:podBack(),color:C(trk.tod===3?0x9a9a9a:0xd2d2d2)}),mSide=new THREE.MeshStandardMaterial({color:0x1b1e23,roughness:.8}),mBar=new THREE.MeshStandardMaterial({color:0xc9ccd1,roughness:.35,metalness:.6});
 {const h=(site.el?.14:.34)+(bj>.02?bj+.1:0);place(new THREE.Mesh(new THREE.BoxGeometry(7.6,h,4.2),new THREE.MeshStandardMaterial({color:0x26292e,roughness:.7})),0,.6,.14-h/2).receiveShadow=true}
 const H=[1.05,.72,.46],XO=[0,1.75,-1.75],AP=[],ap=(r,l,y,hx,hz,s,k)=>AP.push([B.x+R.x*r+L.x*l,Y0+y+.008,B.z+R.z*r+L.z*l,yaw,hx,hz,.02,s,k]);
 ap(0,1.6,.14,3.78,.08,.4,.7);if(site.el){ap(0,-1.48,.14,3.78,.01,.14,.5);for(const s of[-1,1])ap(s*3.8,.07,.14,.01,1.55,.14,.5)}else ap(0,.6,-.05,3.78,2.08,.6,.85);
 for(let j=0;j<3;j++){const g=new THREE.BoxGeometry(1.7,H[j],1.5),mf=new THREE.MeshStandardMaterial({map:podTex(j+1,H[j]/1.7),roughness:.6});
  ap(XO[j],0,.14,.84,.74,.3,.8);const m=place(new THREE.Mesh(g,[mStep,mStep,mTop,mStep,mf,mStep]),XO[j],0,.14+H[j]/2);m.castShadow=m.receiveShadow=true}
 const bk=place(new THREE.Mesh(new THREE.BoxGeometry(7.6,3.6,.16),[mSide,mSide,mSide,mSide,mBack,mSide]),0,1.6,1.8);bk.receiveShadow=true;place(new THREE.Mesh(new THREE.BoxGeometry(7.6,.08,.2),mBar),0,1.58,3.62);
 // en el balcón: baranda de vidrio al frente y a los costados (los números se siguen viendo a través)
 if(site.el){const mG=new THREE.MeshStandardMaterial({color:0xd5e4ee,roughness:.05,metalness:.1,transparent:true,opacity:.2,depthWrite:false});
  place(new THREE.Mesh(new THREE.BoxGeometry(7.6,1.05,.04),mG),0,-1.48,.665);place(new THREE.Mesh(new THREE.BoxGeometry(7.66,.06,.08),mBar),0,-1.48,1.22);
  for(const s of[-1,1]){place(new THREE.Mesh(new THREE.BoxGeometry(.04,1.05,3.1),mG),s*3.8,.07,.665);place(new THREE.Mesh(new THREE.BoxGeometry(.08,.06,3.1),mBar),s*3.8,.07,1.22)}}
 // ocultar autos y boxes mientras dura la ceremonia
 POD.hid=[];for(const k of karts)if(k.m.g.visible){k.m.g.visible=false;POD.hid.push(k.m.g)}if(CREW.grp&&CREW.grp.visible){CREW.grp.visible=false;POD.hid.push(CREW.grp)}if(debG&&debG.visible){debG.visible=false;POD.hid.push(debG)}
 // las rejas (el tejido sobre los muros) tapaban la celebración desde la cámara: se ocultan mientras dura
 if(typeof texFence!=='undefined')scene.traverse(o=>{if(o.isMesh&&o.visible&&(o.userData.rj||o.material&&o.material.map===texFence)){o.visible=false;POD.hid.push(o)}});
 /* árboles y rocas (instanciados) delante del podio, donde va la cámara: se esconden bajo el piso y vuelven al terminar */
 POD.ims=[];{const v=new THREE.Vector3();scene.traverse(o=>{if(!o.isInstancedMesh||!o.visible)return;for(let p=o.parent;p;p=p.parent)if(p===CREW.grp)return;const a=o.instanceMatrix.array,sv=[];for(let j=0;j<o.count;j++){v.set(a[j*16+12],a[j*16+13],a[j*16+14]).applyMatrix4(o.matrixWorld);const dx=v.x-B.x,dz=v.z-B.z,fl=dx*D.x+dz*D.z,lr=dx*R.x+dz*R.z;if(fl>-3&&fl<17&&Math.abs(lr)<9){sv.push(j,a[j*16+13]);a[j*16+13]-=900}}if(sv.length){o.instanceMatrix.needsUpdate=true;POD.ims.push([o,sv])}});
  /* y sus manchas en el piso */if(trk.apo){const A=trk.apo.geometry.attributes,a=A.iP.array,sv=[];for(let j=0;j<A.iO.count;j++){const dx=a[j*4]-B.x,dz=a[j*4+2]-B.z,fl=dx*D.x+dz*D.z;if(fl>-3&&fl<17&&Math.abs(dx*R.x+dz*R.z)<9){sv.push(j,A.iO.array[j]);A.iO.array[j]=0}}if(sv.length){A.iO.needsUpdate=true;POD.apv=[A.iO,sv]}}}
 const lbl=$('#podN');lbl.innerHTML=POD.only?'':rk.map((k,j)=>`<span><em>${j+1}</em>${esc(k.name||"")}</span>`).join('');show('pod');snd('cheer');
 POD.t=POD.only?POD_T[2]:0;POD.f=[];POD.ph=-1;POD.end=POD.champ?POD_T[2]+7.5:POD_T[2];if(POD.champ)S.car.cel=S.car.season;
 grp.add(APY.fijo(AP));podFig(rk,XO,H,yaw,place);
 // champagne
 POD.sp=podEsp(1600);grp.add(POD.sp.o);
 // papelitos del campeón en los colores del equipo
 if(POD.champ){const m=700,cg=new THREE.BufferGeometry(),col=new Float32Array(m*3),pos=new Float32Array(m*3),tc=new THREE.Color(player.color||0xff3b24),pal=[tc,new THREE.Color(0xffffff),new THREE.Color(0xf0c050)];
  for(let i=0;i<m;i++){const c=pal[i%3];col.set([c.r,c.g,c.b],i*3);pos.set([0,-999,0],i*3)}cg.setAttribute('position',new THREE.BufferAttribute(pos,3));cg.setAttribute('color',new THREE.BufferAttribute(col,3));
  POD.cf={pts:new THREE.Points(cg,new THREE.PointsMaterial({size:.07,vertexColors:true})),v:new Float32Array(m*3),n:m,go:false};POD.cf.pts.frustumCulled=false;grp.add(POD.cf.pts)}else POD.cf=null;
 // copas, botellas y espuma se compilan acá, detrás del corte, y no en medio de la ceremonia
 podPre()}
/* ---------- los pilotos ----------
   Marco de cada figura: x hacia su izquierda, y hacia arriba, z hacia adelante; origen entre los pies. */
// por trofeo (m): radio de la base, altura para tomarla, radio y altura del pie (toma con una mano), altura y radio de donde se besa
const POD_M={cup:[.098,.055,.022,.205,.43,.137],spire:[.078,.05,.024,.2,.5,.058],bowl:[.091,.045,.018,.18,.335,.188],ring:[.078,.045,0,0,.296,.029],champ:[.144,.07,.034,.3,.66,.2]};
const _pdT=new Float32Array(CUE.N*4+3),_pdA=[0,0,0],_pdF=[0,0,0],_pdN=[0,0,0],_pdE=[0,0,0],_pdD=new THREE.Vector3(),_pdU=new THREE.Vector3(),_pdW=new THREE.Vector3(),_pdY=new THREE.Vector3(0,1,0),_pd3=(o,x,y,z)=>{o[0]=x;o[1]=y;o[2]=z;return o};
// botella magnum: cuerpo de vidrio, cápsula y etiqueta. Origen en la base, eje hacia el pico (0,37 m)
function podBot(){const g=new THREE.Group(),v=new THREE.MeshStandardMaterial({color:_lin(0x16301c),roughness:.16,metalness:.1,envMapIntensity:1.1}),f=new THREE.MeshStandardMaterial({color:_lin(0xd9b45a),metalness:.8,roughness:.38,envMapIntensity:.8}),l=new THREE.MeshStandardMaterial({color:_lin(0xe9e3d2),roughness:.8});
 g.add(tLathe([[0,.012],[.04,0],[.051,.006],[.053,.02],[.053,.175],[.05,.2],[.04,.226],[.026,.252],[.0185,.28]],v,20),tLathe([[.0193,.272],[.0185,.3],[.0165,.345],[.0175,.35],[.0175,.366],[.013,.37],[0,.37]],f,16),tLathe([[.0538,.06],[.0538,.15]],l,20));return g}
// nombres que van sin barba: la cara sale del nombre de cada uno, siempre la misma
const POD_SB=new Set('Valentina Agustina Camila Gabriela Mariana Giulia Chiara Lucía Marta Camille Léa Freya Isla Lena Mia Lotte Fleur Elise Lien Ximena Regina Madison Avery Yuna Chloe Ruby Aino Freja Zofia Oliwia Lara Elin Émilie Maya Valeria Isabella Florencia Javiera Inês Tove Priya Lin Nicha'.split(' '));
function podCara(k,s){let x=(s%97)/100;const n=String(k.name||'').split(' ')[0];for(let i=0;i<97&&POD_SB.has(n)&&x*3.3%1>=.4;i++)x=(x+.17)%.97;return x}
function podFig(rk,XO,H,yaw,place){const U=CUE,n=rk.length;if(!POD.ok||!POD.grp)return;const tx=POD.tx=U.huesos(n),mt=U.mat({tex:tx,b:4,team:1,civ:1}),sm=U.matS({tex:tx,b:4,civ:1});vehIbl(mt).userData.gp={value:new THREE.Vector3(0,0,POD.Ey)};
 POD.bd=U.lote(POD.m,mt,n,sm);POD.hl={};for(const g in POD.h)POD.hl[g]=U.lote(POD.h[g],mt,n,sm);POD.grp.add(POD.bd,...Object.values(POD.hl));POD.hA=new Float32Array(n*32);POD.grp.add(POD.ap=APY.lote(n*6));
 // un gesto distinto para cada uno, y distintos de una ceremonia a la otra
 const mez=a=>a.map(x=>[rnd(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),g0=mez(['saluda','aplaude','dos']),g1=mez(['alto','beso','mano']);
 rk.forEach((k,j)=>{const o=place(new THREE.Group(),XO[j],0,.14+H[j]),me=k===player,s=[...String(k.name||'')].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7),su=k.m&&k.m.M&&(k.m.M.suit||k.m.M.suitb),
   /* el buzo es el mismo que usa en carrera (el tuyo, el del creador de piloto) */col=su?su.color:C(k.color||0xffffff),u=su&&su.userData.su,co2=u?u.uSp.value:suitCols(col,k.color2).p,
   ch=POD.champ&&me,kind=trophyKind(j),tro=trophyFor(j),bot=podBot();tro.visible=bot.visible=false;o.add(tro,bot);let ctro=null;if(ch){ctro=makeTrophy('champ');ctro.visible=false;o.add(ctro)}
   let b=g1[j%3];if(b==='mano'&&!POD_M[kind][2])b='alto';
   POD.f.push({k,o,tro,ctro,bot,kind,me,yaw,dl:j*.25,tw:0,sd:podCara(k,s)+1,o7:(s%89)/9,z:s%2?1:-1,a:j===0?(rnd()<.6?'salta':'dos'):g0[j]==='dos'&&POD.f[0].a==='dos'?'saluda':g0[j],b,h:['a','a'],col,co2})})}
// de dónde a dónde: valor entre claves [t, a, b, c…] con salida y llegada suaves
function podKey(K,t,o){let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],u=b===a?0:clamp((t-a[0])/(b[0]-a[0]),0,1),w=u*u*(3-2*u);for(let j=1;j<a.length;j++)o[j-1]=a[j]+(b[j]-a[j])*w;return o}
// las dos manos a los costados de la base
function podBase(o,ax,m,up){const U=CUE;for(const s of['l','r']){const k=s==='l'?1:-1;U.grab(s,_pd3(_pdA,o.x+ax.x*m[1]+k*(m[0]+.003),o.y+ax.y*m[1],o.z+ax.z*m[1]),_pd3(_pdF,ax.x*.8,ax.y*.8+ax.z*-.45,ax.z*.8+ax.y*(up?.25:.6)),_pd3(_pdN,-k,0,0),_pd3(_pdE,k*lerp(.75,1,up),lerp(-.8,-.42,up),lerp(-.15,.12,up)),1)}}
const _pk=[0,0,0,0,0],_pdB=new Float32Array(CUE.N*4+3),_pdC=[0,0,0];
// el cuerpo de la figura: una captura (L = nombre, o tramos encadenados) sobre la postura de reposo; w = cuánto. La mitad de las personas va en espejo
function podCuerpo(f,t,L,tc,w){const U=CUE;U.samp(_pdT,'idle',t*.9+f.o7*3);if(w>0){if(typeof L==='string')U.samp(_pdB,L,tc);else U.cadena(_pdB,L,tc);U.mix(_pdT,_pdT,_pdB,w)}U.fk(_pdT);if(f.z<0)U.espejo();const l=U.low();if(l<0)U.move(0,-l,0);U.puntas()}
// lo que sostiene acompaña al pecho: cuánto se corrió respecto de la postura derecha
const podPecho=o=>{const p=CUE.p;o[0]=p[9];o[1]=p[10]-1.173;o[2]=p[11]+.024;return o};
// la copa: a dos manos (en alto, o primero un beso) o con una sola; el cuerpo es el de las capturas de festejo y las manos siguen a la copa
function podCopa(f,t,u,obj,kind,modo){const U=CUE,m=POD_M[kind],x=u*1.7+f.o7;let K,up;
 if(modo==='mano'){// la levanta con la mano libre de la captura; la otra sostiene la base hasta que sube y después cae sola
  const k=f.z>0?-1:1,s=k>0?'l':'r',q=k>0?'r':'l';up=sstep(.42,.98,u);podCuerpo(f,t,'puno',u<.98?1.95+.3*up:2.25+(u-.98)*.42,sstep(.3,.75,u));
  const c=podPecho(_pdF),a=1-up,X0=c[0]+k*.1,Y0=1.06+c[1]+m[3],Z0=.36+c[2],h=U.palm(s,_pdC),v=2*a*up,g=.03*festGolpe(x*.62)*up;
  const X=a*a*X0+v*(k*.26)+up*up*h[0],Y=a*a*Y0+v*1.62+up*up*(h[1]+g),Z=a*a*Z0+v*.56+up*up*h[2];
  _pdD.set(k*.12*up,1,lerp(-.12,.06,up)).normalize();obj.position.set(X-k*m[2],Y,Z).addScaledVector(_pdD,-m[3]);obj.quaternion.setFromUnitVectors(_pdY,_pdD);
  U.grab(s,_pd3(_pdA,X,Y,Z),_pd3(_pdF,-k*.12,.25,1),_pd3(_pdN,-k,0,0),_pd3(_pdE,k*.75,-.8,-.2*up),1);f.h[k>0?0:1]='g';
  const w=1-sstep(.4,.72,u);if(w>0)U.grab(q,_pd3(_pdA,obj.position.x-_pdD.x*.01,obj.position.y-.004,obj.position.z),_pd3(_pdF,k*.35,0,1),_pd3(_pdN,0,1,0),_pd3(_pdE,-k*.7,-.8,0),w);f.h[k>0?1:0]=w>.5?'b':'a';
  U.look(k*lerp(.1,.5,up),lerp(1.35,1.8,up),lerp(.5,6,up),lerp(.6,.35,up));return}
 const bs=modo==='beso',t0=bs?1.22:.3;up=0;podCuerpo(f,t,u>t0+3?[['punos',1,3.7],['ve',.9,3.1]]:'ve',u>t0+3?u-t0-3:Math.max(0,u-t0),sstep(t0,t0+.35,u));
 const c=podPecho(_pdC),cx=c[0],cy=c[1],cz=c[2],a=bs?.27:0,ky=m[4],kr=m[5],zz=Math.max(.36,.2+kr+.02);let bx=0,by=0,bz=0;
 if(bs){const M=podBoca(_pdF);bx=M[0];by=M[1]-ky*Math.cos(a)+kr*Math.sin(a)-cy;bz=M[2]+.012+ky*Math.sin(a)+kr*Math.cos(a)-cz}
 // claves: [t, alto, fondo, inclinación, cuánto subió]; en alto queda un poco adelante de la cabeza, con los codos apenas doblados
 K=bs?[[0,1.02,zz,.1,0],[.18,1.02,zz,.1,0],[.58,by,bz,a,0],[1.18,by,bz,a,0],[1.5,1.5,zz+.1,.08,.5],[1.86,1.88,.27,-.05,1],[9,1.88,.27,-.05,1]]:[[0,1.04,zz,.12,0],[.34,1.05,zz,.12,0],[.66,1.5,zz+.1,.05,.5],[1.02,1.88,.27,-.05,1],[9,1.88,.27,-.05,1]];
 podKey(K,u,_pk);up=_pk[3];const g=up>=1?festGolpe(x*.62)*.055:0,sw=up*.035*Math.sin(x*.9),be=bs?sstep(.3,.58,u)*(1-sstep(1.18,1.5,u)):0;
 _pdD.set(sw*1.2,Math.cos(_pk[2]),-Math.sin(_pk[2])).normalize();obj.position.set(lerp(cx,bx,be)+sw,_pk[0]+cy+g,_pk[1]+cz);obj.quaternion.setFromUnitVectors(_pdY,_pdD);
 if(g>0)U.drop(.016*(1-g/.055));podBase(obj.position,_pdD,m,up);f.h[0]=f.h[1]='b';
 if(up<.5)U.look(obj.position.x,obj.position.y+ky*.8,obj.position.z+.06,.55*(1-up*2)*(1-be));else U.look(.8*Math.sin(x*.5),1.9,6,.3*(up*2-1))}
// dónde está la boca (respecto del hueso de la cabeza en reposo: 2 cm abajo y 12,6 adelante)
const podBoca=o=>{const U=CUE,q=_pq;U.mul(q,0,U.q,20,U.iq,20);U.rot(o,0,q,0,0,-.023,.126);o[0]+=U.p[15];o[1]+=U.p[16];o[2]+=U.p[17];return o},_pq=new Float32Array(4);
// saludo al público: la captura entera, de principio a fin; si dura más (el campeón), sigue con tramos en ciclo
const POD_G={salta:['salta',.12,4.6,.35,2.8],dos:['dos',.25,5.3],saluda:['uno',0,2.5]},POD_L=[['dos',.9,4.2],['salta',3.15,4.4]];
function podSaludo(f,t,u,modo,lazo){const U=CUE;f.h[0]=f.h[1]='a';
 if(modo==='aplaude')podCuerpo(f,t,'clap',u+f.o7,sstep(0,.4,u));else if(lazo)podCuerpo(f,t,POD_L,u+f.o7,sstep(0,.4,u));
 else{const G=POD_G[modo],c=u+G[1];podCuerpo(f,t,G[0],c,sstep(0,.25,u)*(1-sstep(G[2]-.35,G[2],c)));if(G[3]&&c>G[3]&&c<G[4])f.h[0]=f.h[1]='p'}
 U.look(0,1.7,6,.3)}
// champagne: agita y después apunta (a: giro hacia el objetivo, positivo a su izquierda). Los pies quedan donde están y gira desde la cadera
const POD_C=[[['vamos',.1,4.3]],[['punos',.9,3.7],['talk',2,6]],[['talk',5,9],['vamos',1.6,4.3]]];
function podChamp(f,t,u,a,i){const U=CUE,p=U.p,b=f.bot,ag=1-sstep(.62,.8,u),y=a*.42,ya=a*.86+.1*Math.sin(u*2.3+f.o7),el=lerp(.72+.1*Math.sin(u*3.1+f.o7),1.2,ag),s=Math.sin(u*31)*.055*ag;
 podCuerpo(f,t,POD_C[i%3],u,sstep(0,.3,u));const L=[p[48],p[49],p[50],p[60],p[61],p[62]];U.turn(0,U.ax(0,1,0,y*.5));U.pie('l',L[0],L[1],L[2],.25,0,1);U.pie('r',L[3],L[4],L[5],-.25,0,1);U.lean(.05*ag-.04*(1-ag),y*.8,0);
 const c=podPecho(_pdC),d=_pdD.set(Math.sin(ya)*Math.cos(el),Math.sin(el),Math.cos(ya)*Math.cos(el)),w=y*1.3;b.position.set(c[0]+Math.sin(w)*.29+Math.cos(w)*.04,1.1+c[1]+s*d.y,c[2]+Math.cos(w)*.29).addScaledVector(d,s*.5);b.quaternion.setFromUnitVectors(_pdY,d);
 const r=_pdU.set(-d.z,0,d.x).normalize(),q=_pdW.copy(r).negate().cross(d),B=b.position;/* derecha en el cuello, con el pulgar hacia el pico; izquierda abraza la base */
 U.grab('r',_pd3(_pdA,B.x+d.x*.292+r.x*.019,B.y+d.y*.292,B.z+d.z*.292+r.z*.019),_pd3(_pdF,q.x,q.y,q.z),_pd3(_pdN,-r.x,0,-r.z),_pd3(_pdE,-Math.cos(w)*.9,-.55,Math.sin(w)*.9),1);
 U.grab('l',_pd3(_pdA,B.x-r.x*.052+d.x*.055,B.y+d.y*.055,B.z-r.z*.052+d.z*.055),_pd3(_pdF,q.x*.8+d.x*.35,q.y*.8+d.y*.35,q.z*.8+d.z*.35),_pd3(_pdN,r.x,0,r.z),_pd3(_pdE,Math.cos(w)*.7,-.8,-Math.sin(w)*.7),1);f.h[0]='b';f.h[1]='g';
 U.look(Math.sin(a)*3,1.65,Math.cos(a)*3+.2,.7)}
function podFigs(t,ph,dt){const U=CUE;if(!POD.bd)return;const all=[POD.bd,...Object.values(POD.hl)];for(const o of all)o.geometry.instanceCount=0;const d=POD.tx.image.data;APY.abre(POD.ap);
 POD.f.forEach((f,i)=>{const u=Math.max(0,t-(ph===0?0:POD_T[ph===4?2:ph-1])-f.dl*(ph===0?1:.45));
  f.tro.visible=ph>0;f.bot.visible=ph===2;if(f.ctro)f.ctro.visible=ph===4;if(ph>1){/* las copas quedan apoyadas en el escalón */f.tro.position.set(f.z*.52,0,.42);f.tro.quaternion.set(0,0,0,1)}
  // champagne cruzado: cada uno apunta a los otros dos
  f.tw+=((ph===2&&POD.f.length>1?podAim(f,t):0)-f.tw)*Math.min(1,dt*3.2);
  if(ph===0)podSaludo(f,t,Math.max(0,u-.2),f.a);else if(ph===1)podCopa(f,t,u,f.tro,f.kind,f.b);else if(ph===2)podChamp(f,t,u,f.tw,i);else if(ph===4&&f.ctro)podCopa(f,t,u,f.ctro,'champ','beso');else podSaludo(f,t,u,i?'aplaude':'dos',1);
  U.put(d,i);U.huella(POD.hA,i);U.ojos(d,i,t,f.sd);const p=f.o.position,q=f.sd;APY.gente(POD.ap,POD.hA,i,p.x,p.y+.008,p.z,f.yaw,1);
  if(ph>1){const c=Math.cos(f.yaw),s=Math.sin(f.yaw),x=f.tro.position.x,z=f.tro.position.z;APY.pon(POD.ap,p.x+c*x+s*z,p.y+.008,p.z+c*z-s*x,0,0,0,POD_M[f.kind][0]*.95,.1,.85)}
  U.pon(POD.bd,p.x,p.y,p.z,f.yaw,i,1,0,f.col,f.co2,q);U.pon(POD.hl[f.h[0]+'l'],p.x,p.y,p.z,f.yaw,i,1,0,f.col,f.co2,q);U.pon(POD.hl[f.h[1]+'r'],p.x,p.y,p.z,f.yaw,i,1,0,f.col,f.co2,q)});
 POD.tx.needsUpdate=true;APY.cierra(POD.ap);for(const o of all)U.cierra(o)}
// a quién apunta cada uno: el ganador alterna entre segundo y tercero; los otros, al ganador. Devuelve el giro hacia él
function podAim(f,t){const i=POD.f.indexOf(f),T=POD.f.length>2&&i===0?POD.f[1+(Math.floor(t*.9)%2)]:POD.f[0];f.aim=T===f?null:T;if(!f.aim)return 0;
 const d=T.o.position.clone().sub(f.o.position),a=Math.atan2(d.x,d.z);let w=a-f.yaw;while(w>Math.PI)w-=2*Math.PI;while(w<-Math.PI)w+=2*Math.PI;return clamp(w,-1.75,1.75)}
function podUpdate(dt){if(!POD.on)return;POD.t+=dt;const t=POD.t,B=POD.B,L=POD.L,R=POD.R;
 const ph=t<POD_T[0]?0:t<POD_T[1]?1:t<POD_T[2]?2:t<POD.end?4:3;
 podFigs(t,ph,dt);
 if(ph===4&&!POD.cb){POD.cb=1;const y=2025+S.car.season;$('#podN').innerHTML=`<span class="ch"><em>${L({es:'Campeón',en:'Champion',pt:'Campeão',it:'Titolo',fr:'Titre',de:'Titel'})} ${y}</em>${esc(tr(CATS[RC.ci].n))}</span>`;snd('cheer')}
 // cámara: plano general que se acerca, cambio de lado al trofeo y cerrado al champagne
 // [desde, hasta, cámara al empezar y al terminar (fondo, alto, costado), punto que mira (alto, costado)]
 const xm=POD.f.find(f=>f.me)||POD.f[0],xo=xm?xm.o.position.clone().sub(B).dot(R):0,ys=xm?xm.o.position.y-POD.Y0:1.2,T1=POD_T[0]+1.75,T2=POD_T[1]+2.35,sd=POD.sd=POD.sd||(rnd()<.5?-1:1),
  q=ph===0?[0,POD_T[0],[-13.5,3.4,-2*sd],[-10.5,2.9,-sd],1.7,0]:ph===4?[POD_T[2],POD_T[2]+2.5,[-9,1.6,xo+2.4],[-5.2,2.4,xo+.8],2.5,xo]:ph===1?t<T1?/* primer plano: vos, o el ganador */[POD_T[0],T1,[-4.3,ys+1.35,xo+1.5*sd],[-3.7,ys+1.5,xo+1.1*sd],ys+1.68,xo]:[T1,POD_T[1],[-8.6,2.4,2.6*sd],[-7.6,2.3,1.6*sd],2.15,0]:t<T2?[POD_T[1],T2,[-7.2,2.1,-1.4*sd],[-6.4,2.2,-.6*sd],1.95,0]:/* de costado, con los tres en fila */[T2,POD_T[2],[-2.5,2.35,-4.9*sd],[-3.1,2.45,-4.5*sd],2.05,-.35*sd],e=sstep(q[0],q[1],t),a=q[2],b=q[3];
 POD.cp.copy(B).addScaledVector(L,lerp(a[0],b[0],e)).addScaledVector(R,lerp(a[2],b[2],e));POD.cp.y=POD.Y0+lerp(a[1],b[1],e);POD.ct.copy(B).addScaledVector(L,.2).addScaledVector(R,q[5]);POD.ct.y=POD.Y0+q[4];
 // champagne desde la punta de cada botella
 const E=POD.sp;if(E){const m=E.m.uniforms;E.o.visible=ph===2;m.uT.value=t;m.uPx.value=espPx();espLuz(m.uS.value,sun);espLuz(m.uH.value,hemi);m.uL.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cam.matrixWorldInverse);
  if(ph===2)for(const f of POD.f)espSale(E,f,t,Math.min(dt,.05))}
 const C=POD.cf;if(C&&ph===4){const P=C.pts.geometry.attributes.position.array;
  if(!C.go){C.go=1;for(let i=0;i<C.n;i++){const r=Math.random()*3.4;P[i*3]=B.x+R.x*(Math.random()-.5)*7+L.x*(Math.random()*3-1);P[i*3+1]=POD.Y0+4+Math.random()*4;P[i*3+2]=B.z+R.z*(Math.random()-.5)*7+L.z*(Math.random()*3-1);C.v[i*3]=Math.random()*6;C.v[i*3+1]=.8+Math.random()*.9}}
  for(let i=0;i<C.n;i++){P[i*3+1]-=C.v[i*3+1]*dt;C.v[i*3]+=dt*3;P[i*3]+=Math.sin(C.v[i*3])*.25*dt;P[i*3+2]+=Math.cos(C.v[i*3]*.8)*.25*dt;if(P[i*3+1]<POD.Y0+.1)P[i*3+1]=POD.Y0+4+Math.random()*3}
  C.pts.geometry.attributes.position.needsUpdate=true}
 if(ph===3)podEnd()}
function podClear(){if(POD.grp){scene.remove(POD.grp);POD.grp.traverse(o=>{if(o.isMesh||o.isPoints){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map&&m.map!==suitTex())m.map.dispose();m.dispose()});if(o.customDepthMaterial)o.customDepthMaterial.dispose()}})}if(POD.tx){POD.tx.dispose();POD.tx=null}POD.bd=POD.hl=null;
 POD.grp=null;POD.sd=0;POD.f=[];POD.sp=null;POD.cf=null;POD.cb=0;POD.champ=false;POD.only=false;for(const o of POD.hid)o.visible=true;POD.hid=[];for(const[o,sv]of POD.ims||[]){const a=o.instanceMatrix.array;for(let q=0;q<sv.length;q+=2)a[sv[q]*16+13]=sv[q+1];o.instanceMatrix.needsUpdate=true}POD.ims=[];if(POD.apv){const[A,sv]=POD.apv;for(let q=0;q<sv.length;q+=2)A.array[sv[q]]=sv[q+1];A.needsUpdate=true;POD.apv=null}POD.ap=POD.hA=null;POD.on=false}
function podEnd(){if(!POD.on)return;podClear();finishRace()}
window.SCRPOD={ok(){podEnd()},back(){podEnd()}};
$('#bPod').onclick=()=>{snd('ok');podEnd()};
