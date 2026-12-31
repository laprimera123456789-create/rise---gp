/* ============================================================
   RISE GP — hitos.js: la pieza icónica de cada circuito, hecha en detalle.
   Sólo formas: sin nombres, marcas ni carteles de los edificios reales. Medidas de datos públicos.
   ============================================================ */
const HIT={t:{value:0},n:{value:0},o:{value:new THREE.Vector3(1,0,0)},e:null};
/* ---------- piel de rombos: una malla de acero con un panel de vidrio en cada rombo, apenas girado respecto del vecino.
   Todo se dibuja en el sombreador, con el borde suavizado según la distancia: así no titila y pesa un solo dibujo.
   uv en rombos: x a lo largo, y a lo ancho. De noche cada panel lleva su luz de color, que va cambiando de a poco ---------- */
function hitMalla(){const u=S.set.q===0,o={color:0xffffff,transparent:true,depthWrite:false,side:THREE.DoubleSide},m=u?new THREE.MeshStandardMaterial(Object.assign(o,{roughness:.14,metalness:0,envMapIntensity:1.25})):new THREE.MeshLambertMaterial(o);
 m.onBeforeCompile=s=>{s.uniforms.uHt=HIT.t;s.uniforms.uHn=HIT.n;
  s.vertexShader=s.vertexShader.replace('void main() {','varying vec2 vHu;varying float vHy;\nvoid main() {\n vHu=uv;vHy=position.y;');
  s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform float uHt,uHn;varying vec2 vHu;varying float vHy;
float hiR(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main() {
 vec2 hq=vec2(vHu.x+vHu.y,vHu.x-vHu.y),hi=floor(hq),hf=hq-hi,hd=min(hf,1.-hf);float hw=max(fwidth(hq.x),fwidth(hq.y)),hb=min(hd.x,hd.y),hl=smoothstep(.22,.62,hw),h1=hiR(hi),h2=hiR(hi+17.3),
  fr=mix(1.-smoothstep(.030,.030+hw,hb),.13,hl),pn=mix(smoothstep(.072,.072+hw,hb),.73,hl);`)
  .replace('#include <map_fragment>','diffuseColor=vec4(mix(vec3(.60,.65,.68)*(.72+.42*h2),vec3(.80,.81,.80),fr),max(fr*.96,pn*(.40+.26*h1)));')
  .replace('#include <normal_fragment_maps>','normal=normalize(normal+(vec3(h1,h2,hiR(hi+5.7))-.5)*.36*(1.-.6*hl)*(1.-fr));')
  .replace('#include <emissivemap_fragment>',`{float w=.5+.5*sin(vHu.x*.13+uHt*.33+sin(vHu.y*.21-uHt*.20)*1.4),v=smoothstep(.62,1.,.5+.5*sin(vHu.x*.071-uHt*.19+vHu.y*.12));
   vec3 le=mix(mix(vec3(.24,.075,1.),vec3(.03,.24,1.),w),vec3(.92,.07,.58),v);float br=(.26+.95*h1*h1)*mix(1.25-1.1*smoothstep(0.,.62,length(hf-.5)),.80,hl);
   totalEmissiveRadiance+=(le*br*pn*1.05+le*fr*.30+vec3(.75,.80,1.)*step(.985,h2)*pn*.9)*uHn;}`)
  .replace('#include <output_fragment>','#include <output_fragment>')
  .replace('#include <tonemapping_fragment>','{float g=dot(outgoingLight,vec3(.3333));gl_FragColor.a=clamp(max(gl_FragColor.a,g*(pn+fr)*.85),0.,1.);}\n#include <tonemapping_fragment>')};
 m.customProgramCacheKey=()=>'hitMalla'+(u?1:0);return m}
/* frente de vidrio con balcones: 8 paños de 3,6 m por 4 pisos. k 0: de día; 1: sus luces de noche (mismas cortinas) */
const hitVid=k=>ctex(512,512,(g,w,h)=>{const r=rng(91),W=w/8,H=h/4;for(let y=0;y<4;y++)for(let x=0;x<8;x++){const X=x*W,Y=y*H,pr=r(),cu=r(),an=.25+.55*r(),iz=r()<.5,tn=r();
  if(!k){const q=g.createLinearGradient(0,Y,0,Y+H);q.addColorStop(0,'#1c262d');q.addColorStop(.55,'#3b4c57');q.addColorStop(1,'#56666e');g.fillStyle=q;g.fillRect(X,Y,W,H);g.fillStyle=`rgba(190,210,222,${.05+.16*tn})`;g.beginPath();g.moveTo(X+W*.1,Y);g.lineTo(X+W*.5,Y);g.lineTo(X+W*.25,Y+H);g.lineTo(X,Y+H);g.lineTo(X,Y+H*.3);g.fill()}
  else{const on=pr<.42,q=g.createRadialGradient(X+W*(.3+.4*tn),Y+H*.42,2,X+W*.5,Y+H*.5,W*1.25);if(on){q.addColorStop(0,tn<.5?'#ffdfae':'#ffe9cf');q.addColorStop(.5,'#c98d4c');q.addColorStop(1,'#5a3a1e')}else{q.addColorStop(0,pr<.6?'#2a2219':'#080a0d');q.addColorStop(1,'#040506')}g.fillStyle=q;g.fillRect(X,Y,W,H)}
  if(cu<.7){const cw=W*an,cx=iz?X:X+W-cw,n=Math.max(3,Math.round(cw/5));for(let i=0;i<n;i++){const a=.55+.35*Math.abs(Math.sin(i*1.9+x));g.fillStyle=k?(pr<.42?`rgba(214,150,84,${.35+.3*a})`:'rgba(8,8,9,.8)'):`rgba(${198*a|0},${190*a|0},${174*a|0},.86)`;g.fillRect(cx+i*cw/n,Y+5,cw/n+.6,H-5)}}
  g.fillStyle=k?'#050607':'#aab2b5';g.fillRect(X,Y,3,H);g.fillRect(X+W/2-1,Y,2,H);g.fillRect(X,Y,W,4);g.fillStyle=k?'#0a0b0c':'#8d9699';g.fillRect(X,Y+H-3,W,3)}},true);
/* puente: vuelta entera alrededor del tubo. De arriba abajo: techo blanco, vidrio con costillas, panza clara con su línea de luz */
const hitPue=k=>ctex(128,512,(g,w,h)=>{const r=rng(37),B=(a,b,c)=>{g.fillStyle=c;g.fillRect(0,a*h,w,(b-a)*h)};B(0,1,k?'#020203':'#d9dcdc');for(const[a,b]of[[.13,.40],[.60,.87]]){{/* de noche se ve el pasillo por dentro: cielorraso encendido arriba, piso más oscuro, alguna puerta apenas marcada */const G=g.createLinearGradient(0,a*h,0,b*h);if(k){G.addColorStop(0,'#e9b679');G.addColorStop(.16,'#d8a062');G.addColorStop(.62,'#b27a45');G.addColorStop(1,'#7d5230')}else{G.addColorStop(0,'#3d4f5b');G.addColorStop(.5,'#31414b');G.addColorStop(1,'#26333c')}g.fillStyle=G;g.fillRect(0,a*h,w,(b-a)*h)}
   for(let i=0;i<4;i++){const x=(i+.18+.3*r())*w/4,z=w*(.09+.05*r()),y=(a+(b-a)*.36)*h;g.fillStyle=k?`rgba(${r()<.4?'255,232,196':'92,58,32'},.16)`:'rgba(196,212,220,.07)';g.fillRect(x,y,z,(b-a)*.60*h)}if(k)for(let i=0;i<8;i++){const x=(i+.5)*w/8,y=(a+(b-a)*.09)*h,G=g.createRadialGradient(x,y,0,x,y,7);G.addColorStop(0,'rgba(255,244,222,.75)');G.addColorStop(1,'rgba(255,244,222,0)');g.fillStyle=G;g.fillRect(x-7,y-7,14,14)}
   g.fillStyle=k?'#1a120b':'#e4e6e6';g.fillRect(0,a*h,5,(b-a)*h);g.fillRect(w/2-1,a*h,3,(b-a)*h);g.fillRect(0,(a+b)/2*h-2,w,4)}if(k){B(.488,.512,'#dfe4ff');B(.405,.415,'#6a4dff');B(.585,.595,'#6a4dff')}else{g.fillStyle='#b9bebf';for(let i=0;i<4;i++)g.fillRect(i*w/4,.4*h,2,.2*h)}},true);
/* ---------- Abu Dabi: el hotel que cruza la pista. Dos torres de pisos ovalados, un puente vidriado por encima del asfalto y, sobre todo, la gran piel de rombos ---------- */
function hitHotel(o){const{g,p,W,WV,N,ds,px,pz,nx,nz,E,near,lam,std,vara,merge,mergeGeos}=o,q=S.set.q,hc=Math.cos(p.h),hs=Math.sin(p.h),wx=(x,z)=>p.x+x*hc+z*hs,wz=(x,z)=>p.z-x*hs+z*hc,lib=(x,z)=>near(wx(x,z),wz(x,z),WV+3)>=WV+1.2,e0=E(p.x,p.z),add=(ge,m,c,r=1)=>{const e=new THREE.Mesh(ge,m);e.castShadow=!!c;e.receiveShadow=!!r;e.userData.keep=true;g.add(e);return e};
 HIT.n.value=o.night?1:o.crep?.8:0;g.position.set(p.x,e0,p.z);g.rotation.y=p.h;
 const sp=W+2*WV,a=15,A=sp/2+2*a+30,cx=sp/2+a+5,z0=x=>11*Math.sin(x/A*1.7);
 // cada torre gira y se estira hasta donde la pista la deja
 const torre=s=>{let best=null;for(const L of[124,112,100,88,76,64,52])for(const f of[.26,.16,.34,.06,-.06,-.16,-.28]){const c=Math.cos(f*s),n=Math.sin(f*s);let ok=true;for(let k=0;k<32&&ok;k++){const t=k/32*6.2832,u=(a+2)*Math.cos(t),v=(L/2+2)*Math.sin(t);ok=lib(s*cx+u*c+v*n,z0(s*cx)-u*n+v*c)}if(ok&&(!best||L>best.L))best={L,f:f*s}}return best||{L:44,f:0}},TW=[torre(-1),torre(1)];
 const Bm=Math.max(TW[0].L,TW[1].L)/2+17,bor=x=>{const s=x/A;return 10.5+6.5*Math.exp(-((s/.34)**2))+1.8*Math.sin(s*5.1)},cim=x=>{const s=x/A;return 35+11*Math.exp(-(((s+.50)/.27)**2))+8*Math.exp(-(((s-.52)/.25)**2))},an=x=>{const s=Math.min(1,Math.abs(x/A));return Bm*Math.sqrt(Math.max(0,1-s**2.5))*(1-.13*Math.exp(-((s/.24)**2)))},
  hP=(x,t)=>{const s=Math.min(1,Math.abs(x/A)),b=bor(x);return b+(cim(x)-b)*Math.pow(1-s**5,.8)*Math.pow(1-Math.abs(t)**2.7,.86)},hS=(x,z)=>{const w=an(x);return Math.abs(x)>=A||w<.1?0:hP(x,Math.max(-1,Math.min(1,(z-z0(x))/w)))};
 // piel
 const nu=q>1?44:84,nv=q>1?14:26,P=[],U=[],I=[],bo=[[],[]];let lu=0,ax=0,ay=0;for(let i=0;i<=nu;i++){const x=-A*Math.cos(i/nu*Math.PI),yc=hP(x,0),w=an(x);if(i)lu+=Math.hypot(x-ax,yc-ay);ax=x;ay=yc;const row=[];for(let j=0;j<=nv;j++){const t=-Math.cos(j/nv*Math.PI);row.push([x,hP(x,t),z0(x)+w*t])}
   const L=[0];for(let j=1;j<=nv;j++)L.push(L[j-1]+Math.hypot(row[j][1]-row[j-1][1],row[j][2]-row[j-1][2]));const m=L[nv/2];row.forEach((v,j)=>{P.push(...v);U.push(lu/4.6,(L[j]-m)/3.5)});bo[0].push(row[0]);bo[1].push(row[nv]);
   if(i<nu)for(let j=0;j<nv;j++){const k=i*(nv+1)+j;I.push(k,k+1,k+nv+1,k+1,k+nv+2,k+nv+1)}}
 const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));cg.setIndex(I);cg.computeVertexNormals();{const n=cg.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}
 const pi=add(cg,hitMalla(),0,0);pi.renderOrder=3;pi.userData.siEspejo=true;
 // caño del borde y columnas en V donde no estorban
 const T=[],V=v=>new THREE.Vector3(v[0],v[1],v[2]);for(const b of bo)for(let i=0;i<nu;i++)vara(T,V(b[i]),V(b[i+1]),.42,0xe6e8e8,6);
 for(const b of bo)for(let k=6;k<nu-5;k+=q>1?6:9){const c=b[k],x=c[0]*.955,z=z0(c[0])+(c[2]-z0(c[0]))*.90;if(!lib(x,z))continue;const y=E(wx(x,z),wz(x,z))-e0-.3;for(const d of[-3,3])vara(T,new THREE.Vector3(x,y,z),V(b[Math.max(0,Math.min(nu,k+d))]),.36,0xe6e8e8,8,.26)}
 add(merge(T),lam(0xffffff,{vertexColors:true}),1);
 // torres: 11 pisos de 3,25 m; cada losa entra en la piel, así que arriba se van retirando en terrazas
 const hf=3.25,y0=4.6,sg=q>1?40:72,GP=[],GU=[],SP=[],SN=[],BP=[],BN=[],RP=[],LP=[],LU=[],quad=(A0,a0,b0,c0,d0)=>A0.push(...a0,...b0,...c0,...a0,...c0,...d0);
 for(const s of[-1,1]){const w=TW[s<0?0:1],c=Math.cos(w.f),n=Math.sin(w.f),b=w.L/2,X=s*cx,Z=z0(X),pt=(t,e,k,y)=>{const u=(a+e)*k*Math.cos(t),v=(b+e)*k*Math.sin(t);return[X+u*c+v*n,y,Z-u*n+v*c]};let pk=1;
  for(let f=0;f<12;f++){const y=y0+f*hf;let k=pk;for(;k>.3;k-=.02){let ok=true;for(let i=0;i<24&&ok;i++){const v=pt(i/24*6.2832,1.4,k,0);ok=hS(v[0],v[2])>y+(f<11?hf:0)+1.6}if(ok)break}if(k<=.3)break;const per=Math.PI*(3*(a+b)-Math.sqrt((3*a+b)*(a+3*b)))*k,nb=Math.round(per/28.8)||1;
   for(let i=0;i<sg;i++){const t0=i/sg*6.2832,t1=(i+1)/sg*6.2832,O0=pt(t0,1.35,k,y),O1=pt(t1,1.35,k,y),o0=pt(t0,1.35,k,y-.46),o1=pt(t1,1.35,k,y-.46),K0=pt(t0,-3,Math.max(.3,k-.12),y),K1=pt(t1,-3,Math.max(.3,k-.12),y),k0=pt(t0,-1,pk,y-.46),k1=pt(t1,-1,pk,y-.46),nx0=Math.cos((t0+t1)/2),nz0=Math.sin((t0+t1)/2)*a/b,l=Math.hypot(nx0,nz0),N0=[(nx0*c+nz0*n)/l,0,(-nx0*n+nz0*c)/l];
    quad(SP,O0,o0,o1,O1);quad(SP,O0,O1,K1,K0);for(let h=0;h<6;h++)SN.push(...N0);for(let h=0;h<6;h++)SN.push(0,1,0);quad(BP,o0,k0,k1,o1);for(let h=0;h<6;h++)BN.push(0,-1,0);
    if(f<11){const g0=pt(t0,-.35,k,y),g1=pt(t1,-.35,k,y),h0=pt(t0,-.35,k,y+hf-.46),h1=pt(t1,-.35,k,y+hf-.46);quad(GP,g0,g1,h1,h0);const u0=i/sg*nb,u1=(i+1)/sg*nb,v0=f/4,v1=(f+1)/4;GU.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);if(q<2){const r0=pt(t0,1.25,k,y),r1=pt(t1,1.25,k,y);quad(RP,r0,r1,[r1[0],y+1.05,r1[2]],[r0[0],y+1.05,r0[2]])}}
    if(!f){const l0=pt(t0,-2.6,1,-1.2),l1=pt(t1,-2.6,1,-1.2);quad(LP,l0,l1,[l1[0],y-.4,l1[2]],[l0[0],y-.4,l0[2]]);const u0=i/sg*nb,u1=(i+1)/sg*nb;LU.push(u0,0,u1,0,u1,.25,u0,0,u1,.25,u0,.25)}}pk=k}}
 const geo=(P0,U0,N0)=>{const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));if(U0)e.setAttribute('uv',new THREE.Float32BufferAttribute(U0,2));if(N0)e.setAttribute('normal',new THREE.Float32BufferAttribute(N0,3));else e.computeVertexNormals();return e},ds2={side:THREE.DoubleSide},on=o.night||o.crep,lz=t=>on?{emissive:C(0xffffff),emissiveMap:t,emissiveIntensity:o.night?.95:.7}:{};
 add(geo(GP,GU),q?lam(0xffffff,Object.assign({map:hitVid(0)},ds2,lz(hitVid(1)))):std(0xffffff,.10,0,Object.assign({map:hitVid(0),envMapIntensity:1.5},ds2,lz(hitVid(1)))),1);
 add(geo(SP,null,SN),lam(0xe9eaea,ds2),1);add(geo(BP,null,BN),on?new THREE.MeshBasicMaterial({color:C(o.night?0x4a3a2a:0x5d5044),side:THREE.DoubleSide}):lam(0xc9cbcb,ds2),0);
 if(RP.length){const r=add(geo(RP),q?new THREE.MeshLambertMaterial({color:C(0x9fb4bd),transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}):std(0xa9bcc4,.06,0,{transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:1.6}),0,0);r.renderOrder=2}
 add(geo(LP,LU),on?new THREE.MeshBasicMaterial({map:hitVid(1),color:C(0xffe2b8),side:THREE.DoubleSide}):lam(0xaeb9be,Object.assign({map:hitVid(0)},ds2)),0);
 // puente entre las torres, con la panza curva a 15 m del asfalto
 {const L=cx-a*.55,ns=30,nr=q>1?12:22,P0=[],U0=[],I0=[];for(let i=0;i<=ns;i++){const x=-L+2*L*i/ns,s=x/L,yc=19.4+1.5*(1-s*s),z=z0(x),e=1+.10*s*s;for(let j=0;j<=nr;j++){const t=j/nr*6.2832,S1=Math.sin(t),C1=Math.cos(t);P0.push(x,yc+3.7*e*Math.sign(C1)*Math.pow(Math.abs(C1),.72),z+7.2*e*Math.sign(S1)*Math.pow(Math.abs(S1),.72));U0.push((x+L)/6,j/nr)}if(i<ns)for(let j=0;j<nr;j++){const k=i*(nr+1)+j;I0.push(k,k+nr+1,k+1,k+1,k+nr+1,k+nr+2)}}
  const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(U0,2));e.setIndex(I0);e.computeVertexNormals();const t0=hitPue(0),t1=hitPue(1);add(e,q?lam(0xffffff,Object.assign({map:t0},ds2,lz(t1))):std(0xffffff,.22,0,Object.assign({map:t0,envMapIntensity:1.2},ds2,lz(t1))),1)}
 // de noche la piel tiñe el asfalto de abajo
 if(on&&q<3){const P1=[],C1=[],I1=[],M=Math.round(70/ds),wd=W/2+Math.min(WV-W/2,9);let k=0;for(let j=-M;j<=M;j++){const i=(p.i+j+N)%N,d=1-Math.min(1,Math.abs(j)/M),v=d*d*(3-2*d);for(const t of[-1,-.5,0,.5,1]){const x=px[i]+nx[i]*wd*t,z=pz[i]+nz[i]*wd*t,f=v*(1-.55*t*t),m=.5+.5*Math.sin(j*.05);P1.push(x,o.H[i]+.055,z);C1.push(f*(.050+.03*m),f*.022,f*(.150-.03*m))}if(j<M)for(let s=0;s<4;s++){const b=k*5+s;I1.push(b,b+5,b+1,b+1,b+5,b+6)}k++}
  const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P1,3));e.setAttribute('color',new THREE.Float32BufferAttribute(C1,3));e.setIndex(I1);const m=new THREE.Mesh(e,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-8}));m.renderOrder=2;m.userData.keep=true;m.userData.sinEspejo=true;o.grp.add(m)}
 for(const s of[-1,1]){const x=s*cx,z=z0(x);o.excl.push([wx(x,z),wz(x,z),TW[s<0?0:1].L/2+5])}return{A,Bm,TW}}
/* ---------- Las Vegas: la esfera de 157 m, toda pantalla. Cuatro contenidos propios que se turnan cada diez segundos: un ojo que sigue a tu auto,
   un planeta que gira, el nombre del juego entre banderas a cuadros y tinta de neón. Se dibuja en el sombreador: no pesa memoria y no se repite ---------- */
const hitLet=(()=>{let t=null;return()=>t||(t=ctex(1024,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font=`italic 800 ${h*.74|0}px RiseD,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('RISE GP',w/2,h*.53,w*.90)},true))})();
function hitEsfera(){const oc=S.set.q>1?2:S.set.q?3:4,m=new THREE.MeshBasicMaterial({color:0xffffff});m.defines={LUZLEJ:''};
 m.onBeforeCompile=s=>{s.uniforms.uHt=HIT.t;s.uniforms.uHn=HIT.n;s.uniforms.uEo=HIT.o;s.uniforms.tEl={value:hitLet()};
  s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vEd,vEw;\nvoid main() {\n vEd=normalize(position);vEw=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('void main() {',`varying vec3 vEd,vEw;uniform float uHt,uHn;uniform vec3 uEo;uniform sampler2D tEl;
float eH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float eN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(eH(i),eH(i+vec3(1.,0.,0.)),f.x),mix(eH(i+vec3(0.,1.,0.)),eH(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(eH(i+vec3(0.,0.,1.)),eH(i+vec3(1.,0.,1.)),f.x),mix(eH(i+vec3(0.,1.,1.)),eH(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float eF(vec3 p){float a=.5,s=0.;for(int i=0;i<${oc};i++){s+=a*eN(p);p=p*2.03+vec3(7.1,3.3,5.7);a*=.5;}return s/(1.-pow(.5,${oc}.));}
vec3 eOjo(vec3 d,float t){vec3 g=normalize(uEo+vec3(.16*sin(t*.9),.10*sin(t*1.3),.16*cos(t*.7))),u=normalize(cross(vec3(0.,1.,0.),g)),v=cross(g,u);float a=acos(clamp(dot(d,g),-1.,1.)),th=atan(dot(d,v),dot(d,u)),r=a/.66;
 float ve=smoothstep(.055,.0,abs(eF(d*5.)-.5))*smoothstep(.75,1.5,a);vec3 c=mix(vec3(.72,.66,.62),vec3(.50,.06,.04),ve*.7)*(1.-.45*smoothstep(.9,1.7,a));
 vec2 k=vec2(cos(th),sin(th));float f=eN(vec3(k*15.,r*2.2)),f2=eN(vec3(k*38.,r*4.));vec3 ir=mix(vec3(.010,.10,.19),vec3(.06,.55,.62),f*.75+f2*.35);ir=mix(ir,vec3(.95,.50,.08),smoothstep(.74,.40,r)*(.35+.65*f));ir*=mix(.16,1.,smoothstep(1.,.80,r));
 float p=.40+.045*sin(t*.8);ir*=smoothstep(p-.015,p+.035,r);c=mix(ir,c,smoothstep(.97,1.04,r));
 c+=vec3(1.05)*smoothstep(.983,.990,dot(d,normalize(g-u*.20+v*.24)))+vec3(.35)*smoothstep(.993,.997,dot(d,normalize(g+u*.17-v*.20)));return c;}
vec3 ePla(vec3 d,float t,float nv){float a=t*.05,c=cos(a),s=sin(a);vec3 r=vec3(d.x*c-d.z*s,d.y,d.x*s+d.z*c);float n=eF(r*2.0+eF(r*1.4+3.)*1.5),l=smoothstep(.505,.53,n),w=eF(r*2.6+vec3(t*.012,0.,0.)+vec3(eF(r*4.2+9.))*1.5);
 vec3 k=mix(mix(vec3(.006,.030,.12),vec3(.015,.17,.30),smoothstep(.40,.51,n)),mix(vec3(.045,.13,.030),vec3(.42,.28,.12),smoothstep(.42,.62,eF(r*3.1+6.))),l);k=mix(k,vec3(.80,.86,.90),smoothstep(.84,.90,abs(d.y)+.10*n));
 k=mix(k,vec3(.88,.90,.94),smoothstep(.50,.70,w)*.92);return k*(.35+.75*nv)+vec3(.10,.32,.85)*pow(1.-nv,3.)*1.3;}
vec3 eNom(vec3 d,float t){float el=asin(clamp(d.y,-1.,1.)),u=atan(d.z,d.x)/6.2831853,ub=fract(u+.5)-.5;float fu=min(fwidth(u),fwidth(ub));vec2 q=vec2(-u*3.+t*.045,(el-.30)/.34*.5+.5);float ban=smoothstep(.36,.34,abs(el-.30));
 float x=textureGrad(tEl,vec2(q.x,clamp(q.y,0.,1.)),vec2(fu*3.,0.),vec2(0.,fwidth(q.y))).r*step(abs(q.y-.5),.5);
 float on=sin(u*6.2831853*5.+t*1.6)*.05,ev=(el+on)*9.5,cu=u*36.;float kx=clamp((abs(fract(cu)-.5)-.25)/max(fu*36.,1e-3)+.5,0.,1.),ky=clamp((abs(fract(ev)-.5)-.25)/max(fwidth(ev),1e-3)+.5,0.,1.),ch=mix(kx,1.-kx,ky);
 vec3 a=mix(vec3(.012),vec3(.78),ch)*(.72+.38*cos(u*6.2831853*5.+t*1.6));vec3 b=mix(vec3(.62,.012,.010)*(.8+.35*smoothstep(-.1,.6,el)),vec3(1.05),x);float fi=smoothstep(.012,.0,abs(abs(el-.30)-.35));return mix(a,b,ban)+vec3(1.)*fi*.8;}
vec3 eTin(vec3 d,float t){vec3 p=d*1.5,w=vec3(eF(p+vec3(0.,t*.05,0.)),eF(p+vec3(5.2,1.3,t*.04)),eF(p+vec3(1.7,9.2,-t*.045)));float n=eF(p+2.6*w);vec3 c=.5+.5*cos(6.2831853*(n*1.55+vec3(.02,.36,.62)+t*.025));c=pow(c,vec3(2.4));return c*(.35+.95*smoothstep(.25,.75,w.x))+vec3(1.,.85,.95)*pow(1.-abs(2.*fract(n*3.)-1.),14.)*.45;}
void main() {
 vec3 eD=normalize(vEd);float eNv=clamp(dot(eD,normalize(-(viewMatrix[3].xyz*mat3(viewMatrix))-vEw)),0.,1.),eT=mod(uHt,40.),eS=floor(eT/10.),eR=fract(eT/10.)*10.,eX=smoothstep(9.2,10.,eR);vec3 eC=vec3(0.);
 for(int i=0;i<2;i++){float w=i==0?1.-eX:eX;if(w<.004)continue;float k=mod(eS+float(i),4.);eC+=w*(k<.5?eOjo(eD,uHt):k<1.5?ePla(eD,uHt,eNv):k<2.5?eNom(eD,uHt):eTin(eD,uHt));}
 {float f=asin(clamp(eD.y,-1.,1.))*70.,w=fwidth(f);eC*=1.-.22*(1.-smoothstep(.12,.45,w))*smoothstep(.34,.5,abs(fract(f)-.5));}/* hileras de luces: sólo de cerca */
 eC*=(.62+.38*eNv)*mix(.42,1.45,uHn);`).replace('#include <map_fragment>','diffuseColor.rgb=eC;')};
 m.customProgramCacheKey=()=>'hitEsf'+oc;return m}
/* ---------- Las Vegas: el bulevar de noche. Tres cosas: las fuentes que bailan en el lago, las pantallas de las fachadas que dan a la pista y los filos de luz de los hoteles.
   Las pantallas y los filos salen solos de los edificios reales del mapa: cada pared que mira a la pista es candidata ---------- */
const hitCar=(()=>{let t=null;return()=>t||(t=ctex(1024,1024,(g,w,h)=>{const W=512,H=256,rn=rng(77),cel=(i,f)=>{g.save();g.translate(i%2*W,(i>>1)*H);g.beginPath();g.rect(0,0,W,H);g.clip();f();g.restore()},
  fon=(...c)=>{const q=g.createLinearGradient(0,0,W,H);c.forEach((e,i)=>q.addColorStop(i/(c.length-1),e));g.fillStyle=q;g.fillRect(0,0,W,H)},
  txt=(s,c,y=.52,k=.40,b)=>{let z=H*k;g.textAlign='center';g.textBaseline='middle';do{g.font=`italic 800 ${z|0}px RiseD,sans-serif`;z*=.95}while(g.measureText(s).width>W*.88);if(b){g.shadowColor=b;g.shadowBlur=26}g.fillStyle=c;g.fillText(s,W/2,H*y);g.fillText(s,W/2,H*y);g.shadowBlur=0},
  fra=(c,a,n,d)=>{g.fillStyle=c;for(let i=0;i<n;i++){const x=i*d-H*.4;g.beginPath();g.moveTo(x,H);g.lineTo(x+H*.45,0);g.lineTo(x+H*.45+a,0);g.lineTo(x+a,H);g.fill()}};
  cel(0,()=>{fon('#14040a','#7a0b12','#e0201a');fra('rgba(0,0,0,.35)',46,9,92);txt('RISE GP','#fff',.52,.46,'#ff5a3a')});
  cel(1,()=>{fon('#02103a','#0a3cc0','#19b4ff');fra('rgba(255,255,255,.10)',10,20,40);txt('KESTREN','#fff',.52,.34,'#7fd0ff')});
  cel(2,()=>{fon('#1b0538','#8c1aa8','#ff4f7a','#ffb24a');const y=H*.62;g.fillStyle='#ffe08a';g.beginPath();g.arc(W*.5,y,H*.33,Math.PI,0);g.fill();g.fillStyle='#ff4f7a';for(let i=0;i<5;i++)g.fillRect(W*.3,y-H*.05-i*H*.055,W*.4,H*.022-i*.7);g.fillStyle='#16042a';g.fillRect(0,y,W,H);
   for(const[x,a,k]of[[.13,.1,1],[.24,-.06,.8],[.80,.05,.86],[.90,-.1,1.08]]){const X=W*x,h=H*.66*k,T=X+h*a;g.strokeStyle='#0d0218';g.lineWidth=8*k;g.beginPath();g.moveTo(X,H);g.quadraticCurveTo(X,H-h*.5,T,H-h);g.stroke();g.lineWidth=5*k;for(let i=0;i<9;i++){const b=Math.PI*(1+(i+.0)/8),l=H*.27*k;g.beginPath();g.moveTo(T,H-h);g.quadraticCurveTo(T+Math.cos(b)*l*.7,H-h+Math.sin(b)*l*.75,T+Math.cos(b)*l*1.05,H-h+Math.sin(b)*l*.30+l*.30);g.stroke()}}});
  cel(3,()=>{fon('#ffd21a','#ffb000');fra('rgba(0,0,0,.92)',22,3,60);txt('ARVENT','#0c0c0c',.52,.40)});
  cel(4,()=>{fon('#020414','#07103a');for(const[x,y,c,n,R]of[[.24,.40,'#ff4a7a',26,.36],[.56,.34,'#ffd070',30,.42],[.82,.52,'#5ad0ff',24,.34],[.42,.70,'#b06aff',20,.24]])for(let i=0;i<n;i++){const a=i/n*6.283,l=H*R*(.8+.3*rn()),X=W*x,Y=H*y,G=g.createLinearGradient(X,Y,X+Math.cos(a)*l,Y+Math.sin(a)*l);G.addColorStop(0,'rgba(255,255,255,0)');G.addColorStop(.35,c);G.addColorStop(1,'#fff');g.strokeStyle=G;g.lineWidth=2.6;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(a)*l*.6,Y+Math.sin(a)*l*.6,X+Math.cos(a)*l,Y+Math.sin(a)*l+H*.05);g.stroke()}});
  cel(5,()=>{fon('#f4f7fa','#9fe8f2','#0fb4c8');for(let i=0;i<5;i++){g.strokeStyle=`rgba(0,96,130,${.16+.05*i})`;g.lineWidth=16;g.beginPath();for(let x=0;x<=W;x+=8)g.lineTo(x,H*(.70+.07*i)+Math.sin(x/54+i)*13);g.stroke()}txt('ONDAREL','#053a52',.42,.32)});
  cel(6,()=>{const n=10;for(let y=0;y<6;y++)for(let x=0;x<n;x++){const o=Math.sin(x/n*6.28+.6)*12,l=.62+.38*Math.sin(x/n*6.28);const v=(x+y)%2?235*l:14;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x*W/n,y*H/5-20+o,W/n+1,H/5+1)}});
  cel(7,()=>{fon('#090014','#3a0a7a','#c012c0');g.lineWidth=5;for(let i=0;i<9;i++){g.strokeStyle=i%2?'#ff3ad0':'#37e6ff';g.globalAlpha=.55;g.beginPath();g.moveTo(-20,H*(.05+.13*i));g.lineTo(W*.5,H*(.30+.05*i));g.lineTo(W+20,H*(.05+.13*i));g.stroke()}g.globalAlpha=1;txt('TORVANE','#fff',.52,.34,'#ff3ad0')})},true))})();
function hitLed(){const m=new THREE.MeshBasicMaterial({color:0xffffff});m.defines={LUZLEJ:''};
 m.onBeforeCompile=s=>{s.uniforms.uHt=HIT.t;s.uniforms.uHn=HIT.n;s.uniforms.tCa={value:hitCar()};
  s.vertexShader=s.vertexShader.replace('void main() {','attribute vec4 aLe;varying vec2 vLu;varying vec4 vLe;\nvoid main() {\n vLu=uv;vLe=aLe;');
  s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform float uHt,uHn;uniform sampler2D tCa;varying vec2 vLu;varying vec4 vLe;
vec3 lC(float k,vec2 p,vec2 dx,vec2 dy){p=clamp(p,.004,.996);return textureGrad(tCa,vec2((mod(k,2.)+p.x)*.5,1.-(floor(k*.5)+1.-p.y)*.25),dx*vec2(.5,.25),dy*vec2(.5,.25)).rgb;}
vec3 lP(vec2 p,float s,float t){float a=p.y*vLe.y*.11,k=floor(s*4.);vec3 A=k<1.?vec3(.95,.10,.42):k<2.?vec3(.05,.45,1.):k<3.?vec3(1.,.50,.06):vec3(.42,.10,1.),B=k<1.?vec3(.25,.08,1.):k<2.?vec3(.02,.95,.85):k<3.?vec3(1.,.08,.10):vec3(.05,.75,1.);
 float w=.5+.5*sin(a*1.7-t*.9+sin(p.x*3.+t*.4)*.9),v=abs(p.x-.5)*2.,f=fract(a*.9-t*.45+v*.35);return mix(A,B,w)*(.30+.30*w)+mix(B,vec3(1.),.45)*smoothstep(.16,.0,abs(f-.5))*.95;}
void main() {
 vec3 lE;{vec2 p=vLu,dx=dFdx(p),dy=dFdy(p);float s=vLe.w,t=uHt;
  if(vLe.z<.5){float q=t/7.+s*9.,k=floor(q),f=fract(q)*7.,a=mod(k*3.+floor(s*8.),8.),b=mod(a+3.,8.),x=smoothstep(0.,.02,f*1.35-p.x-.15*p.y);lE=mix(lC(b==a?mod(a+1.,8.):mod(a+5.,8.),p,dx,dy),lC(a,p,dx,dy),x);}
  else lE=lP(p,s,t);
  vec2 r=vec2(vLe.x,vLe.y)*6.,g=p*r,w=fwidth(g);float n=max(w.x,w.y);lE*=mix(smoothstep(.62,.30,length(fract(g)-.5))*1.75,1.,smoothstep(.22,.55,n));lE*=lE*.55+.55;lE*=mix(.45,1.25,uHn);}`).replace('#include <map_fragment>','diffuseColor.rgb=lE;')};
 m.customProgramCacheKey=()=>'hitLed';return m}
/* chorros: cada uno es un cartel vertical que mira a la cámara; la altura la manda una coreografía de cuatro pasos. aJ: lado (-1..1), altura (0..1), alto máximo, ancho; aK: lugar en la fila, tipo, azar */
function hitFue(){const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uHt=HIT.t;s.uniforms.uHn=HIT.n;
  s.vertexShader=s.vertexShader.replace('void main() {',`attribute vec4 aJ;attribute vec3 aK;varying vec2 vJ;varying vec3 vK;varying float vFu;uniform float uHt;
float fB(float p,float u,float ty,float se){float i=u*22.;p=mod(p,4.);float w=p<1.?pow(.5+.5*sin(i*.34-uHt*1.25),2.):p<2.?pow(abs(sin(uHt*.62)),1.4)*(1.-.45*u*u):p<3.?smoothstep(-.35,.35,sin(uHt*1.05+3.1416*mod(floor(i+.5),2.)))*.8:pow(.5+.5*cos(abs(u)*6.-uHt*1.5),1.6);
 if(ty>1.5&&ty<2.5)w=pow(max(0.,sin(uHt*.62+u*2.2)),5.)*1.05;if(ty>.5&&ty<1.5)w=.35+.65*pow(.5+.5*sin(uHt*.9+se*6.),2.);return .16+.84*w;}
void main() {
 vJ=aJ.xy;`).replace('#include <begin_vertex>',`float fp=uHt/11.,fk=floor(fp),fx=smoothstep(.82,1.,fract(fp)),fe=mix(fB(fk,aK.x,aK.y,aK.z),fB(fk+1.,aK.x,aK.y,aK.z),fx),fh=aJ.z*fe;
 vec3 R3=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);R3/=max(length(R3),1e-3);vK=vec3(fh,aK.z,aK.y);
 /* vista de punta, la fila suma decenas de chorros uno detrás de otro y quemaba: ahí cada uno aporta menos */
 vFu=1.;if(aK.y<.5){vec3 cm=-(viewMatrix[3].xyz*mat3(viewMatrix));vFu=mix(.10,1.,smoothstep(.12,.80,abs(dot(normalize(position.xz-vec2(-603.,425.)),normalize(cm.xz-position.xz+1e-3)))));}float fl=sin(uHt*.8+aK.x*5.)*.16*(aK.y<.5?1.:.25);
 vec3 transformed=aK.y>3.5?position:aK.y>2.5?position+vec3(aJ.x*aJ.w,.06,aJ.y*aJ.w):position+R3*(aJ.x*(aJ.w+fh*.105))+vec3(0.,aJ.y*fh,fl*aJ.y*aJ.y*fh);if(aK.y>2.5)vK.x=fe;`);
  s.fragmentShader=s.fragmentShader.replace('void main() {',`varying vec2 vJ;varying vec3 vK;varying float vFu;uniform float uHt,uHn;
float fH(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float fN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fH(i),fH(i+vec2(1.,0.)),f.x),mix(fH(i+vec2(0.,1.)),fH(i+vec2(1.,1.)),f.x),f.y);}
void main() {
 vec3 fc;if(vK.z>3.5){float d=abs(fract(vJ.x/4.7)-.5)*2.,k=floor(vK.y*5.);vec3 c=k<1.?vec3(1.,.58,.22):k<2.?vec3(.16,.30,1.):k<3.?vec3(1.,.10,.42):k<4.?vec3(.55,.18,1.):vec3(1.,.72,.40);
  fc=c*(exp(-d*d/(.07+max(vJ.y,0.)*.045))*exp(-max(vJ.y,0.)*.135)*smoothstep(-.1,.7,vJ.y)*.40+.040);}
 else if(vK.z>2.5){float d=length(vJ);fc=vec3(1.,.70,.40)*pow(max(0.,1.-d),2.2)*.17*vK.x;}
 else{float y=vJ.y,m=y*vK.x,wd=mix(.12,.95,y*y*.35+y*.65),x=abs(vJ.x)/wd,n=fN(vec2(vJ.x*9.+vK.y*41.,m*.55-uHt*5.5)),n2=fN(vec2(vJ.x*6.+vK.y*17.,m*.42+uHt*3.1)),n3=fN(vec2(vJ.x*17.,m*1.3+uHt*4.7));
  float ta=1.-smoothstep(.70+.26*n,1.,y),co=smoothstep(.55,.0,x)*(.25+1.1*n*n)*ta,ca=smoothstep(1.,.25,x)*smoothstep(.06,.55,y)*ta*(.10+1.25*n2*n3);float lu=.40*exp(-m*.070)+.16;
  fc=mix(vec3(1.,.78,.50),vec3(.86,.91,1.),smoothstep(.05,.70,y))*(co*.80+ca*.95)*lu;fc+=vec3(1.,.70,.36)*exp(-m*.8)*smoothstep(1.,.0,abs(vJ.x))*.22;fc*=vFu;}`).replace('#include <map_fragment>','diffuseColor=vec4(fc*mix(.55,1.,uHn),1.);')};
 m.customProgramCacheKey=()=>'hitFue';return m}
/* so: versión sobria (Singapur): sólo las coronas de los rascacielos, en blancos y dorados */
function hitBulevar(K,o,so){if(!GL2)return;const{grp,near,px,pz,tx,tz,N,H,E,T,night,dusk,excl}=o,q=S.set.q;HIT.n.value=night?1:dusk?.8:0;const noche=night||dusk;
 const pone=(P,A,mat,at)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));for(const k in A)g.setAttribute(k,new THREE.Float32BufferAttribute(A[k][0],A[k][1]));if(!A.normal)g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(P.length),3));g.computeBoundingSphere();const e=new THREE.Mesh(g,mat);e.userData.keep=true;Object.assign(e,at||{});grp.add(e);return e};
 // fuentes: el arco grande de la fila, dos ruedas y nueve cañones
 if(q<3&&!so){const J=[],y0=E(-745,425),V=[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]],P=[],aJ=[],aK=[];const arc=u=>{const a=u*1.02;return[-603-139*Math.cos(a),425+139*Math.sin(a)*1.03]};
  const n=q<2?46:30;for(let i=0;i<n;i++){const u=i/(n-1)*2-1,[x,z]=arc(u);J.push([x,z,33,.9,u,0])}for(let i=0;i<9;i++){const u=(i-4)/4.4,[x,z]=arc(u);J.push([x-3,z,72,1.5,u,2])}for(const[cx,cz,r]of[[-778,368,17],[-776,466,15]])for(let i=0;i<14;i++){const a=i/14*6.283;J.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,15,.7,Math.cos(a),1])}
  const rn=rng(5);for(const[x,z,h,w,u,t]of J){const se=rn();for(const[a,b]of V){P.push(x,y0,z);aJ.push(a,b,h,w);aK.push(u,t,se)}}
  for(let i=0;i<n;i+=2){const u=i/(n-1)*2-1,[x,z]=arc(u);for(const[a,b]of V){P.push(x,y0,z);aJ.push(a,b*2-1,0,13);aK.push(u,3,0)}}
  const e=pone(P,{aJ:[aJ,4],aK:[aK,3]},hitFue(),{renderOrder:4});e.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(-740,y0+35,425),190);e.userData.siEspejo=true}
 // paredes de los edificios del mapa
 const D=HOR.d[T.id],e=D&&D.e;if(!e||q>2)return;const h=e.h,LP=[],LU=[],LA=[],WP=[],WJ=[],WK=[],usados=[],col=so?[0xffe3b8,0xf4f7ff,0xffcf8a,0xb9d2ff,0xfff3de,0x86b4ff,0xffe3b8,0xffffff]:[0xffb44a,0xfff0d2,0x2f62ff,0xff2a94,0x2fdcff,0xff3a2a,0x8f46ff,0xffd9a0];let v0=0,nl=0;const cand=[];
 for(let b=0;b<h.n[0];b++){const n=e.n[b],a=v0;v0+=n;const X=[],Z=[];let mx=0,mz=0;for(let i=0;i<n;i++){X.push(e.vx[a+i]*.1+h.cx);Z.push(e.vz[a+i]*.1+h.cz);mx+=X[i]/n;mz+=Z[i]/n}
  const top=e.t[b]*.1,gr=e.gr[b]*.1,al=top-gr,az=((b*7919+n*31)%997)/997;if(al<8||al>260)continue;const dm=near(mx,mz,330);if(dm>320)continue;
  // filos: coronamiento y aristas de los altos
  if(noche&&al>(so?62:34)&&dm<(so?325:300)&&nl<(q<2?90:46)&&az<.78){nl++;const c=col[Math.floor(az*37)%8],r=.16+al*.0024;let k=0;for(let i=0;i<n;i++){const j=(i+1)%n,L=Math.hypot(X[j]-X[i],Z[j]-Z[i]);if(L<2.5)continue;K.vara(c,[X[i],top+.2,Z[i]],[X[j],top+.2,Z[j]],r,'e');if(az>.36&&al>60)K.vara(c,[X[i],top-5.2,Z[i]],[X[j],top-5.2,Z[j]],r*.7,'e');
     const p=(i+n-1)%n,L0=Math.hypot(X[i]-X[p],Z[i]-Z[p]),cr=((X[i]-X[p])*(Z[j]-Z[i])-(Z[i]-Z[p])*(X[j]-X[i]))/(L*(L0||1));if(az<(so?.22:.5)&&k<6&&Math.abs(cr)>.6&&L0>4){k++;K.vara(c,[X[i],gr+12,Z[i]],[X[i],top,Z[i]],r,'e')}}}
  // pantallas: la pared más larga que mira a la pista
  if(so||dm>150)continue;const cn=noche&&al<=40&&az>.13,cc=col[Math.floor(az*53)%8];let me=null;for(let i=0;i<n;i++){const j=(i+1)%n,dx=X[j]-X[i],dz=Z[j]-Z[i],L=Math.hypot(dx,dz);if(L<2.5||L<11&&!cn)continue;const Nx=dz/L,Nz=-dx/L,cx=(X[i]+X[j])/2,cz=(Z[i]+Z[j])/2,d0=near(cx+Nx*2,cz+Nz*2,110);if(d0>95)continue;const d1=near(cx+Nx*12,cz+Nz*12,120);if(d0-d1<5.4)continue;const v=Math.min(L,40)/(12+d0);
     if(cn&&d0<62){/* cornisa de color y baño de luz desde la vereda */K.vara(cc,[X[i]+Nx*.2,top+.1,Z[i]+Nz*.2],[X[j]+Nx*.2,top+.1,Z[j]+Nz*.2],.11,'e');const wh=Math.min(al,15),q4=[[0,0],[L,0],[L,wh],[0,wh]];for(const k of[0,1,2,0,2,3]){const[u,y]=q4[k],t=u/L;WP.push(X[i]+dx*t+Nx*.16,gr+y,Z[i]+dz*t+Nz*.16);WJ.push(u,y,0,L);WK.push(0,4,az)}}
     if(L<11||d0-d1<7.2)continue;if(!me||v>me.v)me={v,L,Nx,Nz,cx,cz,d0,al,top,gr,b,az};if(L>52&&al<42)for(const f of[-.32,.32])cand.push({v:v*.8,L:L*.34,Nx,Nz,cx:cx+dx*f,cz:cz+dz*f,d0,al,top,gr,b,az:(az*7.3+f+1)%1})}if(me)cand.push(me)}
 cand.sort((a,b)=>b.v-a.v);
 for(const c of cand){if(usados.length>=(q<2?80:40))break;if(usados.some(u=>Math.hypot(u.cx-c.cx,u.cz-c.cz)<21))continue;const alta=c.al>42,w=alta?Math.min(c.L*.62,15):Math.min(c.L*.74,24),hh=alta?Math.min(c.al*.46,42):Math.min(w*.5,c.al-3.6);if(hh<3.4)continue;usados.push(c);const y0=alta?c.gr+Math.min(c.al*.30,20):c.top-hh-.7,F=K.marco(c.cx,y0,c.cz,Math.atan2(c.Nx,c.Nz)),w2=alta?w:Math.min(w,hh*2),t=[[-w2/2,0],[w2/2,0],[w2/2,hh],[-w2/2,hh]],U=[[0,0],[1,0],[1,1],[0,1]];
  K.caja('l',0x101215,F,-w2/2-.35,w2/2+.35,-.35,hh+.35,.02,.42);for(const i of[0,1,2,0,2,3]){LP.push(...F(t[i][0],t[i][1],.47));LU.push(...U[i]);LA.push(w2,hh,alta?1:0,c.az)}}
 if(LP.length)pone(LP,{uv:[LU,2],aLe:[LA,4]},hitLed(),{}).userData.siEspejo=true;if(WP.length)pone(WP,{aJ:[WJ,4],aK:[WK,3]},hitFue(),{renderOrder:3})}
function hitCuadro(t){HIT.t.value=t%1e3;if(HIT.e&&typeof cam!=='undefined')HIT.o.value.copy(cam.position).sub(HIT.e).normalize()}
