/* ============================================================
   Lugares característicos de los circuitos de fórmula: los puentes que de verdad cruzan cada pista, los techos propios de las tribunas
   principales y lo que identifica a cada lugar (el óvalo peraltado de Monza, las hojas de Sepang, el ala de Silverstone…).
   Posiciones y plantas: © OpenStreetMap contributors (ODbL). Las formas son dibujo propio: sin nombres ni marcas de nadie.
   Todo lo de una pista queda en unas pocas mallas, una por material.
   ============================================================ */
const LUGX={},REBOTE=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor;')};
/* texturas propias, en metros: chapa 4×4, vidrio 6×3,6 (un piso), hormigón 8×4, membrana 8×8, cartel 20×2 */
function lugTex(k){if(LUGX[k])return LUGX[k];const r=rng(k.length*13+1);let t;
 if(k==='liso')t=ctex(4,4,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h)},true);
 else if(k==='chapa')t=ctex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){const x=i*w/8;g.fillStyle='rgba(0,0,0,.20)';g.fillRect(x,0,1.8,h);g.fillStyle='rgba(0,0,0,.07)';g.fillRect(x+1.8,0,3.2,h)}g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,h-1.6,w,1.6);for(let i=0;i<14;i++){g.fillStyle=`rgba(60,56,50,${.02+.05*r()})`;g.fillRect(r()*w,0,2+r()*7,h)}},true);
 else if(k==='vid'||k==='vidN')t=ctex(256,160,(g,w,h)=>{const N=k==='vidN';g.fillStyle=N?'#000':'#fff';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=i*w/4,a=r(),b=r();if(N){g.fillStyle=a<.55?(b<.5?'#e8b878':'#d9d2c0'):'#15181c';g.fillRect(x+3,20,w/4-5,h-24);continue}const q=g.createLinearGradient(0,18,0,h);q.addColorStop(0,`rgb(${120+a*30},${146+a*28},${164+a*26})`);q.addColorStop(.55,`rgb(${66+a*20},${84+a*20},${100+a*20})`);q.addColorStop(1,`rgb(${34+b*14},${44+b*14},${54+b*14})`);g.fillStyle=q;g.fillRect(x+2.5,17,w/4-4,h-19)}if(!N){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,15,w,2.5)}},true);
 else if(k==='horm')t=ctex(256,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<46;i++){const x=r()*w,y=r()*h,a=14+r()*34,o=.03+.05*r();for(const dx of[-w,0,w])for(const dy of[-h,0,h]){if(x+dx+a<0||x+dx-a>w||y+dy+a<0||y+dy-a>h)continue;const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,a);q.addColorStop(0,`rgba(52,49,44,${o})`);q.addColorStop(1,'rgba(52,49,44,0)');g.fillStyle=q;g.fillRect(x+dx-a,y+dy-a,a*2,a*2)}}for(let i=0;i<900;i++){g.fillStyle=`rgba(${r()<.6?'40,38,34':'255,255,250'},${.03+.06*r()})`;g.fillRect(r()*w,r()*h,1.2,1.2)}for(let i=0;i<11;i++){const x=r()*w,c=1+r()*2.4,q=g.createLinearGradient(0,0,0,h*(.4+.6*r()));q.addColorStop(0,`rgba(40,38,32,${.07+.07*r()})`);q.addColorStop(1,'rgba(40,38,32,0)');g.fillStyle=q;g.fillRect(x,0,c,h)}g.fillStyle='rgba(0,0,0,.16)';for(const x of[0,w/2])g.fillRect(x,0,1.6,h);g.fillRect(0,0,w,1.6);g.fillStyle='rgba(0,0,0,.20)';for(const x of[w*.12,w*.38,w*.62,w*.88])for(const y of[h*.25,h*.75])g.fillRect(x,y,2.4,2.4)},true);
 else if(k==='memb')t=ctex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle='rgba(90,70,40,.16)';g.fillRect(i*w/4,0,1.4,h);const q=g.createLinearGradient(i*w/4,0,(i+1)*w/4,0);q.addColorStop(0,'rgba(120,95,60,.10)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(120,95,60,.10)');g.fillStyle=q;g.fillRect(i*w/4,0,w/4,h)}},true);
 else t=ctex(1024,104,(g,w,h)=>{g.fillStyle='#15171b';g.fillRect(0,0,w,h);g.fillStyle='#b8160f';g.fillRect(0,0,w*.2,h);g.fillRect(w*.8,0,w*.2,h);g.fillStyle='#eceef0';g.fillRect(w*.2,0,7,h);g.fillRect(w*.8-7,0,7,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fontStretch='semi-expanded';g.font='700 62px '+FD;g.fillText('RISE GP',w/2,h/2+4,w*.5);g.font='700 40px '+FD;g.fillText('CÓNDOR',w*.1,h/2+3,w*.17);g.fillText('CÓNDOR',w*.9,h/2+3,w*.17)});
 t.__keep=1;return LUGX[k]=t}

/* herramientas: todo se arma con cuadriláteros que se juntan por material. l liso, m chapa, c hormigón, v vidrio, t membrana, k cartel, e luz propia */
/* piedra de muralla: bloques escuadrados, con la foto a escala (3,2 m por baldosa). La altura sobre el piso viaja en la uv: arriba chorrea el agua de las almenas, abajo sube la tierra,
   y una mancha grande y suave corta la repetición. uLz: de noche la bañan reflectores cálidos puestos al pie */
const PIED={t:[]},piedTex=k=>PIED.t[k]||(PIED.t[k]=(()=>{const t=new THREE.TextureLoader().load('tex/muralla'+(k?'_n':'')+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(!k)t.encoding=THREE.sRGBEncoding;return t})());
function piedMat(lam,luz){const u=S.set.q===0,m=u?new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide,roughness:.94,metalness:0,map:piedTex(0),normalMap:piedTex(1)}):lam(0xffffff,{vertexColors:true,side:THREE.DoubleSide,map:piedTex(0)});if(u)m.normalScale.set(1.25,1.25);
 m.onBeforeCompile=h=>{h.uniforms.uMac={value:texMacro};h.uniforms.uLz={value:luz};h.fragmentShader=h.fragmentShader.replace('void main() {','uniform sampler2D uMac;uniform float uLz;\nvoid main() {')
  .replace('#include <map_fragment>',`#include <map_fragment>
 float pH=vUv.y*3.2,pA=vUv.x*3.2;{float a=texture2D(uMac,vUv*.11).r-.5,b=texture2D(uMac,vUv*vec2(.83,.042)+.37).r,c=texture2D(uMac,vUv*.47+.21).r-.5;
  diffuseColor.rgb*=1.+a*.44+c*.16;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.60,.56,.51),smoothstep(.47,.74,b)*smoothstep(4.6,9.4,pH)*.72);
  diffuseColor.rgb*=mix(vec3(.66,.60,.52),vec3(1.),smoothstep(-.3,1.9,pH+c*2.2));}`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(uLz>0.){float f=abs(fract(pA/5.6)-.5)*2.,w=.30+pH*.075;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.33)*uLz*(.10+2.1*exp(-f*f/(w*w))*exp(-max(pH,0.)*.21)*smoothstep(-.2,.5,pH));}`)};
 m.customProgramCacheKey=()=>'piedra'+(u?1:0);return m}
function lugKit(o){const{lam,std,mesh,night,RQ}=o,L={},cc=new Map(),col=h=>{let c=cc.get(h);if(!c){const q=C(h);cc.set(h,c=[q.r,q.g,q.b])}return c},bolsa=k=>L[k]||(L[k]={p:[],n:[],u:[],c:[]});
 const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],uni=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},res=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dis=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const q=(k,h,a,b,c,d,su=4,sv=4,uv=null,nn=null)=>{const B=bolsa(k),n=nn?null:uni(cruz(res(c,a),res(d,b))),U=uv||[0,0,dis(a,b)/su,0,dis(d,c)/su,dis(b,c)/sv,0,dis(a,d)/sv],K=col(h),P=[a,b,c,d];for(const i of[0,1,2,0,2,3]){const v=P[i],m=n||nn[i];B.p.push(v[0],v[1],v[2]);B.n.push(m[0],m[1],m[2]);B.u.push(U[i*2],U[i*2+1]);B.c.push(K[0],K[1],K[2])}};
 // superficie: G[i][j] son puntos; con «suave» la luz corre sin facetas. h puede ser una función de la celda
 const malla=(k,h,G,su=4,sv=4,suave=true)=>{const n=G.length,m=G[0].length,Nn=[];if(suave)for(let i=0;i<n;i++){Nn.push([]);for(let j=0;j<m;j++)Nn[i].push(uni(cruz(res(G[Math.min(n-1,i+1)][j],G[Math.max(0,i-1)][j]),res(G[i][Math.min(m-1,j+1)],G[i][Math.max(0,j-1)]))))}
  const A=[0],D=[0];for(let i=1;i<n;i++)A.push(A[i-1]+dis(G[i][0],G[i-1][0])/su);for(let j=1;j<m;j++)D.push(D[j-1]+dis(G[0][j],G[0][j-1])/sv);
  for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++)q(k,typeof h==='function'?h(i,j):h,G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],su,sv,[A[i],D[j],A[i+1],D[j],A[i+1],D[j+1],A[i],D[j+1]],suave?[Nn[i][j],Nn[i+1][j],Nn[i+1][j+1],Nn[i][j+1]]:null)};
 // marco: u a lo largo, y hacia arriba, w hacia el frente. a es el rumbo (como rotation.y) y m la pendiente a lo largo
 const marco=(x,y,z,a,m=0)=>{const c=Math.cos(a),s=Math.sin(a);return(u,h,w)=>[x+u*c+w*s,y+h+m*u,z-u*s+w*c]},rumbo=(ax,az,bx,bz)=>Math.atan2(-(bz-az),bx-ax);
 const caja=(k,h,F,u0,u1,y0,y1,w0,w1,kt,ht)=>{const p=(u,y,w)=>F(u,y,w);q(k,h,p(u0,y0,w1),p(u1,y0,w1),p(u1,y1,w1),p(u0,y1,w1));q(k,h,p(u1,y0,w0),p(u0,y0,w0),p(u0,y1,w0),p(u1,y1,w0));q(k,h,p(u1,y0,w1),p(u1,y0,w0),p(u1,y1,w0),p(u1,y1,w1));q(k,h,p(u0,y0,w0),p(u0,y0,w1),p(u0,y1,w1),p(u0,y1,w0));q(kt||k,ht??h,p(u0,y1,w1),p(u1,y1,w1),p(u1,y1,w0),p(u0,y1,w0));q(k,h,p(u0,y0,w0),p(u1,y0,w0),p(u1,y0,w1),p(u0,y0,w1))};
 // barra de sección cuadrada entre dos puntos
 const vara=(h,a,b,r,k='l')=>{const d=uni(res(b,a)),x=uni(cruz(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),y=cruz(x,d),e=(p,s,t)=>[p[0]+(x[0]*s+y[0]*t)*r,p[1]+(x[1]*s+y[1]*t)*r,p[2]+(x[2]*s+y[2]*t)*r],V=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const[s,t]=V[i],[s2,t2]=V[(i+1)%4];q(k,h,e(a,s,t),e(b,s,t),e(b,s2,t2),e(a,s2,t2))}};
 // paredes de una planta (y0 e y1 pueden depender del punto) y su tapa
 const val=(f,p)=>typeof f==='function'?f(p[0],p[1]):f,muro=(k,h,P,y0,y1,su,sv,abre)=>{for(let i=0;i<P.length-(abre?1:0);i++){const a=P[i],b=P[(i+1)%P.length];q(k,h,[a[0],val(y0,a),a[1]],[b[0],val(y0,b),b[1]],[b[0],val(y1,b),b[1]],[a[0],val(y1,a),a[1]],su,sv)}};
 const losa=(k,h,P,y,s=4)=>{for(const[a,b,c]of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[])){const v=[a,b,c].map(i=>[P[i][0],val(y,P[i]),P[i][1]]),U=[a,b,c].flatMap(i=>[P[i][0]/s,P[i][1]/s]);let n=uni(cruz(res(v[1],v[0]),res(v[2],v[0])));if(n[1]<0){v.reverse();const t=[U[4],U[5],U[2],U[3],U[0],U[1]];U.length=0;U.push(...t);n=n.map(e=>-e)}const B=bolsa(k),K=col(h);for(let i=0;i<3;i++){B.p.push(...v[i]);B.n.push(...n);B.u.push(U[i*2],U[i*2+1]);B.c.push(...K)}}};
 // curva pareja por una lista de puntos, con un punto cada «paso» metros
 const curva=(P,paso)=>{const G=[],n=P.length;for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)],L=Math.hypot(c[0]-b[0],c[1]-b[1]),m=Math.max(1,Math.ceil(L/2));for(let e=0;e<m;e++){const t=e/m,t2=t*t,t3=t2*t;G.push([0,1].map(w=>.5*(2*b[w]+(c[w]-a[w])*t+(2*a[w]-5*b[w]+4*c[w]-d[w])*t2+(3*b[w]-a[w]-3*c[w]+d[w])*t3)))}}G.push(P[n-1]);let s=0;const S=[0];for(let i=1;i<G.length;i++)S.push(s+=Math.hypot(G[i][0]-G[i-1][0],G[i][1]-G[i-1][1]));const Nn=Math.max(1,Math.round(s/paso)),R=[];for(let i=0,j=0;i<=Nn;i++){const v=s*i/Nn;while(j<S.length-2&&S[j+1]<v)j++;const f=(v-S[j])/(S[j+1]-S[j]||1);R.push([lerp(G[j][0],G[j+1][0],f),lerp(G[j][1],G[j+1][1],f),v])}return R};
 const fin=()=>{const D=THREE.DoubleSide,M=(t,e,x)=>{const m=lam(0xffffff,{vertexColors:true,side:D,map:lugTex(t),emissive:C(e),emissiveMap:lugTex(x||t)});m.onBeforeCompile=REBOTE;return m},f=night?0x1c1d20:0x34343a;
  // l liso, m chapa, c hormigón, d cielorraso (recibe el rebote del piso claro), t membrana que deja pasar luz, k cartel, v vidrio, e luz
  const mt={l:()=>M('liso',f),m:()=>M('chapa',f),c:()=>M('horm',f),d:()=>M('chapa',night?0x55555a:0x7c7b80),t:()=>M('memb',night?0x5a5346:0xa39c8c),k:()=>M('cartel',night?0x8a8a8e:f),v:()=>{const n=night?{emissive:C(0x9a8f7c),emissiveMap:lugTex('vidN')}:{};return RQ?std(0xffffff,.2,.45,{vertexColors:true,side:D,map:lugTex('vid'),...n}):M('vid',night?0x9a8f7c:f,night?'vidN':0)},e:()=>new THREE.MeshBasicMaterial({vertexColors:true,side:D}),p:()=>piedMat(lam,night?1:o.dusk?.55:0)};let n=0;
  for(const k in L){const B=L[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));n+=B.p.length/9;const m=mesh(g,mt[k](),k!=='e',k!=='e');m.userData.lug=k;if('lmcdp'.includes(k))m.userData.nl=1;delete L[k]}return n};
 return{q,malla,marco,rumbo,caja,vara,muro,losa,curva,fin,L}}

/* ---------- puentes ----------
   [fracción de la vuelta, extremo A (x, z), extremo B (x, z), ancho, tipo, color] con las coordenadas reales de cada uno.
   tipo 0: pasarela de caños de acero con barandas altas; 1: puente de hormigón para vehículos; 2: pasarela cubierta con vidrio */
const LUGP={
 zandvoort:[[.9333,-418,60,-397,71,10,1]],
 spielberg:[],
 mogyorod:[[.2130,-335,121,-359,151,5,1],[.0544,-386,290,-360,258,3,0]],
 monza:[[.7626,-201,823,-169,827,3,0],[.7122,-171,533,-140,536,3,0]],
 montmelo:[[.4709,-113,328,-92,371,3.4,0,0xb9bec3],[.3243,-271,135,-327,102,3.4,0,0xb9bec3]],
 mexico:[[.8717,-866,-321,-736,-301,4,0,0xd9dcdf],[.1450,359,-263,365,-300,11,1],[.2962,613,75,644,93,3.4,0,0xd9dcdf],[.0495,-48,-316,-43,-352,3.4,0,0xd9dcdf],[.3670,458,336,483,352,3.4,0,0xd9dcdf]],
 silverstone:[[.2542,56,-370,79,-394,14,1],[.7452,202,469,224,481,10,1]],
 spa:[[.0984,-7,-1040,-32,-1022,4,0,0x3a3f46]],
 interlagos:[[.0603,-149,567,-102,555,3.4,0]],
 madrid:[],
 mugello:[[.0096,18,-186,90,-155,4,0,0x7f1b16]],
 ricard:[[.0245,-156,-10,-178,17,3.4,0,0xe8eaec],[.4539,-76,-198,-94,-147,3.4,0,0xe8eaec],[.0488,-268,-97,-292,-64,3.4,0,0xe8eaec]],
 hockenheim:[[.1210,-378,-261,-397,-280,8,1],[.7392,23,293,10,272,10,1],[.7071,142,233,135,184,11,1]],
 misano:[[.3337,-71,40,10,84,3.2,0],[.0321,10,84,68,116,3.2,0]],
 vallelunga:[[.9585,-62,421,-22,415,3.4,0]],
 montreal:[[.5177,-108,-646,-84,-641,4,0]],
 austin:[[.7578,-262,47,-162,14,4,0],[.1479,-83,158,-35,238,4,0],[.3343,734,-116,719,-165,4,0]],
 miami:[[.2395,-570,-7,-581,55,4,2],[.2944,-620,146,-620,190,4,2]],
 baku:[[.9287,667,-261,681,-226,4,2],[.0405,1175,-534,1218,-552,4,2]],
 vegas:[[.7080,-688,248,-616,248,5,2],[.6883,-623,146,-658,120,5,2],[.7971,-700,790,-622,828,5,2],[.8261,-584,939,-576,884,5,2],[.4819,-262,-956,-230,-1006,5,2],[.3880,177,-628,174,-680,5,2]],
 imola:[[.7575,816,-268,835,-242,8,1]]};
/* autopistas que pasan por arriba: eje, ancho y fracciones de la vuelta por donde cruzan */
const LUGV={
 singapur:[[[[870,-389],[696,-353],[640,-341],[600,-323],[556,-298],[515,-266],[476,-229],[452,-190],[436,-143],[422,-75],[414,5],[405,106],[403,204],[401,350]],31,[.0465,.1330,.1978,.8750]]],
 miami:[[[[766,-192],[799,-200],[824,-212],[848,-231],[871,-260],[883,-282],[890,-312],[891,-357]],9,[.6225]],[[[886,-83],[883,-121],[876,-147],[862,-180],[843,-205],[814,-231],[760,-258],[690,-266],[632,-267]],10,[.6325]]],
 montreal:[[[[-300,-399],[-238,-392],[-203,-391],[-169,-378],[-100,-364],[-4,-345],[45,-347]],24,[.4465]]],
 madrid:[[[[180,91],[205,84],[228,71],[251,53],[270,25],[280,2]],10,[.7217]]],
 abudhabi:[[[[-322,290],[-301,277],[-250,240],[-236,233]],12,[.5226]]]};

/* dónde puede apoyar una pila: detrás del muro, y del lado de los boxes, detrás de la calle */
function lugBorde(o,i,s){const{BR,W,RUN,inPitX,pRoad}=o,B=BR&&BR[s>0?0:1];return Math.max(W/2+RUN+.8,B&&B.D?Math.min(B.D[i],W/2+60):0,inPitX(i,s)?pRoad(i)+1.8:0)}
function lugPuente(K,o,[f,ax,az,bx,bz,w,tp,hc]){const{N,ds,W,RUN,px,pz,nx,nz,tx,tz,H,E,near,night,excl}=o,i0=Math.round(f*N)%N,x0=px[i0],z0=pz[i0];let ux=bx-ax,uz=bz-az,l=Math.hypot(ux,uz);ux/=l;uz/=l;const cs=ux*nx[i0]+uz*nz[i0];if(Math.abs(cs)<.35)return;
 // a lo largo del puente, 0 es el eje de la pista; A queda del lado negativo
 let a=(ax-x0)*ux+(az-z0)*uz,b=(bx-x0)*ux+(bz-z0)*uz;const sg=Math.sign(cs),bo=s=>lugBorde(o,i0,s*sg)/Math.abs(cs)+1.5+w*.5*Math.sqrt(Math.max(0,1-cs*cs))/Math.abs(cs),pa=-bo(-1),pb=bo(1);a=Math.min(a,pa-1.6);b=Math.max(b,pb+1.6);a=Math.max(a,pa-26);b=Math.min(b,pb+26);
 const otra=(t,m)=>near(x0+ux*t,z0+uz*t,m+2)<m;let hi=-1e9;const r=Math.ceil((w/2+4)/ds);for(let d=-r;d<=r;d++)hi=Math.max(hi,H[(i0+d+N)%N]);
 const gA=E(x0+ux*a,z0+uz*a),gB=E(x0+ux*b,z0+uz*b),cl=tp===1?6.3:6.4,yb=Math.max(hi+cl,Math.max(gA,gB)-1.2),F=K.marco(x0,yb,z0,K.rumbo(0,0,ux,uz)),hw=w/2,st=hc||(tp===1?0xb7b4ac:0x8a9097),suelo=(t,v)=>{const p=F(t,0,v);return E(p[0],p[2])-yb};
 for(let t=a-3;t<=b+3;t+=4)if(Math.abs(t)>W/2+RUN)excl.push([x0+ux*t,z0+uz*t,hw+2.6]);
 const pila=t=>{if(otra(t,W/2+RUN*.6+1.2))return;if(tp===1){for(const v of w>6?[-hw+1,hw-1]:[0]){const g=suelo(t,v);if(g<-1.6)K.caja('c',0xa9a69e,F,t-.5,t+.5,g-.5,0,v-.55,v+.55)}K.caja('c',0xb2afa7,F,t-.6,t+.6,-.55,0,-hw+.2,hw-.2)}else for(const v of[-hw+.2,hw-.2]){const g=suelo(t,v);if(g<-1.2)K.vara(st,F(t,g-.4,v),F(t,0,v),.17)}};
 if(tp===1){// losa sobre vigas, pretiles, reja y el cartel sobre la pista
  K.caja('c',0xb4b1a9,F,a,b,.25,.95,-hw,hw,'l',0x4a4c50);for(let v=-hw+.7;v<=hw-.6;v+=Math.max(1.6,(w-1.4)/4))K.caja('c',0x9a978f,F,a,b,-.35,.26,v-.28,v+.28);for(const v of[-hw,hw-.22])K.caja('c',0xc3c0b8,F,a,b,.95,1.75,v,v+.22);
  for(const v of[-hw+.1,hw-.1]){K.vara(0x7d8389,F(a,2.95,v),F(b,2.95,v),.04);for(let t=a;t<=b+.01;t+=(b-a)/Math.max(1,Math.round((b-a)/2.6)))K.vara(0x7d8389,F(t,1.7,v),F(t,2.95,v),.035)}
  pila(pa);pila(pb);for(let t=pb+15;t<b-2;t+=15)pila(t);for(let t=pa-15;t>a+2;t-=15)pila(t);
  // estribos y terraplén que baja: solo hasta donde no molesta a otro tramo de la pista
  for(const[e,d,g]of[[a,-1,gA],[b,1,gB]]){const h0=yb+.95-g;if(h0<1)continue;K.caja('c',0xaaa79f,F,e-.4,e+.4,g-yb-.6,.95,-hw,hw);const lr=h0*5.2,n=8,G=[];let ok=true;for(let j=0;j<=n;j++){const t=e+d*lr*j/n;if(near(x0+ux*t,z0+uz*t,W/2+RUN+h0+9)<W/2+RUN+hw+h0*(1-j/n)+2){ok=j>2;if(!ok)break;break}const y=h0*(1-j/n)*(1-j/n*.15),R=[];for(const[v,k]of[[-hw-y*1.4-.6,0],[-hw-.5,1],[hw+.5,1],[hw+y*1.4+.6,0]]){const p=F(t,0,v),gy=E(p[0],p[2]);R.push([p[0],k?Math.max(gy+.04,g+y):gy-.15,p[2]])}G.push(R)}
   if(G.length>2)K.malla('l',(i,j)=>j===1?0x55565a:0x6f8a4c,G,4,4,false)}
 }else{const al=tp===2?3:2.35,n=Math.max(4,Math.round((b-a)/2.9)),d=(b-a)/n;K.caja('m',0x777d84,F,a,b,-.12,.16,-hw,hw);
  for(const v of[-hw,hw]){for(const y of[.05,al])K.vara(st,F(a,y,v),F(b,y,v),.11);if(tp===0)K.vara(st,F(a,1.15,v),F(b,1.15,v),.045);for(let i=0;i<=n;i++){const t=a+d*i;K.vara(st,F(t,0,v),F(t,al,v),.07);if(i<n&&tp===0)K.vara(st,i%2?F(t,al,v):F(t,.05,v),i%2?F(t+d,.05,v):F(t+d,al,v),.055)}
   if(tp===2)K.q('v',0xffffff,F(a,.2,v),F(b,.2,v),F(b,al,v),F(a,al,v),6,3.6)}
  for(let i=0;i<=n;i++)K.vara(st,F(a+d*i,al,-hw),F(a+d*i,al,hw),.06);if(tp===2)K.caja('m',0xd9dcdf,F,a-.4,b+.4,al,al+.24,-hw-.5,hw+.5);
  pila(pa);pila(pb);for(let t=pb+18;t<b-3;t+=18)pila(t);for(let t=pa-18;t>a+3;t-=18)pila(t);
  // en cada punta, una torre con la escalera de dos tramos
  for(const[e,s]of[[a,-1],[b,1]]){const p=F(e+s*1.6,0,0),g=E(p[0],p[2])-yb;if(g>-1.8)continue;if(near(p[0],p[2],W/2+RUN+6)<W/2+RUN+4.5)continue;const u0=e+(s<0?-3.2:0),u1=u0+3.2,m=g/2,L=6.2;excl.push([p[0],p[2],6.5]);for(const u of[u0,u1])for(const v of[-L/2,L/2])K.vara(st,F(u,g-.4,v),F(u,2.2,v),.09);K.caja('m',0x777d84,F,u0,u1,-.12,.1,-L/2,-L/2+1.7);K.caja('m',0x777d84,F,u0,u1,m-.12,m+.1,L/2-1.5,L/2);
   for(const[c,y0,y1,v0,v1]of[[u0+.1,m,0,L/2-1.5,-L/2+1.7],[u1-1.5,g,m,-L/2,L/2-1.5]]){K.q('m',0x6c7279,F(c,y0,v0),F(c+1.4,y0,v0),F(c+1.4,y1,v1),F(c,y1,v1));for(const k of[c,c+1.4]){K.vara(st,F(k,y0+1,v0),F(k,y1+1,v1),.045);K.vara(st,F(k,y0,v0),F(k,y1,v1),.12)}}
   for(const y of[1.05,m+1.05])for(const u of[u0,u1])K.vara(st,F(u,y,-L/2),F(u,y,L/2),.045)}}
 // cartel propio sobre la pista, a los dos lados
 {const c=Math.min(W/2+3.6,-pa-.8,pb-.8),h=tp===1?1.75:1.7,y=tp===1?-.25:-.1;if(!(tp===2)&&c>4)for(const v of[-1,1]){const w2=v*(hw+(tp===1?.06:.16)),A=F(-c*v,y,w2),B=F(c*v,y,w2),D=F(c*v,y+h,w2),G=F(-c*v,y+h,w2);K.q('k',0xffffff,A,B,D,G,1,1,[0,0,1,0,1,1,0,1])}}
 if(night&&tp===2)for(const v of[-hw+.3,hw-.3])K.caja('e',0xffe2b0,F,a,b,al2(tp)-.12,al2(tp)-.04,v-.07,v+.07)}
const al2=tp=>tp===2?3:2.35;

/* viaducto: tablero ancho a altura pareja, pilas en T cada 32 m donde no molestan, y una rampa que baja en cada punta */
function lugViad(K,o,[P,w,F]){const{N,W,RUN,px,pz,H,E,near,night,excl}=o;let hi=-1e9;for(const f of F)for(let d=-12;d<=12;d++)hi=Math.max(hi,H[(Math.round(f*N)+d+N)%N]);const R=K.curva(P,9),n=R.length,L=R[n-1][2],yt=hi+7.1,hw=w/2,Q=[],lat=i=>{const a=R[Math.max(0,i-1)],b=R[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
 // las puntas siguen derecho y bajan hasta el piso, salvo que ahí haya otro tramo de la pista
 const cola=(i,d)=>{const[nx,nz]=lat(i),tx=nz*d,tz=-nx*d,r=[];for(let k=1;k<=16;k++){const x=R[i][0]+tx*k*9,z=R[i][1]+tz*k*9,y=yt-(yt-E(x,z)-.4)*sstep(0,16,k);if(near(x,z,W/2+RUN+hw+4)<W/2+RUN+hw+2&&y<hi+6.8)break;r.push([x,z,y,nx,nz]);if(y<E(x,z)+.6)break}return r};
 const C0=cola(0,-1).reverse(),C1=cola(n-1,1);for(const c of C0)Q.push(c);for(let i=0;i<n;i++){const[nx,nz]=lat(i);Q.push([R[i][0],R[i][1],yt,nx,nz])}for(const c of C1)Q.push(c);
 const p=(c,v,y)=>[c[0]+c[3]*v,c[2]+y,c[1]+c[4]*v],sec=(pts)=>Q.map(c=>pts.map(([v,y])=>p(c,v,y)));K.malla('c',0xaeb0ae,sec([[-hw,.2],[-hw+1.6,-.35],[-hw*.45,-1.5],[hw*.45,-1.5],[hw-1.6,-.35],[hw,.2]]),8,4,false);K.malla('l',0x4d4f53,sec([[-hw+.3,.25],[hw-.3,.25]]),4,4,false);for(const s of[-1,1])K.malla('c',0xc4c5c2,sec([[s*hw,.2],[s*hw,1.15],[s*(hw-.35),1.15],[s*(hw-.35),.2]]),8,4,false);
 let u=0;for(let i=1;i<Q.length;i++){const c=Q[i];u+=Math.hypot(c[0]-Q[i-1][0],c[1]-Q[i-1][1]);excl.push([c[0],c[1],Math.min(hw,9)]);if(u<30)continue;const g=E(c[0],c[1]);if(c[2]-g<3.4)continue;if(near(c[0],c[1],W/2+RUN+5)<W/2+RUN+3)continue;u=0;const M=K.marco(c[0],g,c[1],Math.atan2(-c[4],c[3])),h=c[2]-1.5-g;for(const v of w>18?[-hw*.42,hw*.42]:[0])K.caja('c',0xa7a9a7,M,v-1.05,v+1.05,-.6,h,-.8,.8);K.caja('c',0xb0b2b0,M,-hw*.72,hw*.72,h-1.2,h+.02,-.95,.95)}
 if(night)for(let i=2;i<Q.length-1;i+=4){const c=Q[i];for(const s of[-1,1]){K.vara(0x6d7276,p(c,s*(hw-.2),1),p(c,s*(hw-.2),9),.08);K.vara(0x6d7276,p(c,s*(hw-.2),9),p(c,s*(hw-2.4),9.4),.06);const a=p(c,s*(hw-2.4),9.36),M=K.marco(a[0],a[1],a[2],Math.atan2(-c[4],c[3]));K.caja('e',0xffd9a0,M,-.5,.5,-.12,0,-.16,.16)}}}

/* ---------- techos de tribunas ----------
   s: tribuna ya ubicada { x, z, ry, ln, dp, top, y, m }. En su marco, w = 0 es la primera fila y w negativo, hacia atrás */
const lugF=(K,s)=>K.marco(s.x,s.y,s.z,s.ry,s.m);
// losa de sección libre a lo largo de la tribuna, con las puntas cerradas. A: puntos de arriba [w, y]; B: de abajo, en el mismo orden
function lugLosa(K,s,A,B,ka,ha,kb,hb,{e=1,paso=12,hc}={}){const F=lugF(K,s),h=s.ln/2+e,n=Math.max(1,Math.round(2*h/paso)),fila=P=>Array.from({length:n+1},(_,i)=>P.map(([w,y])=>F(-h+2*h*i/n,y,w)));K.malla(ka,ha,fila(A),4,4);K.malla(kb,hb,fila(B),4,4);const c=hc??ha;for(const i of[0,A.length-1])K.malla('l',c,fila([A[i],B[i]]),4,4,false);for(const u of[-h,h])for(let i=0;i<A.length-1;i++)K.q('l',c,F(u,A[i][1],A[i][0]),F(u,A[i+1][1],A[i+1][0]),F(u,B[i+1][1],B[i+1][0]),F(u,B[i][1],B[i][0]))}
// techo recto de acero: vuela hacia adelante, con cerchas a la vista y su frente de color
function lugRecto(K,s,{c=0xe3e5e7,b=0xc9ccd0,fr=0x2b2e34,sube=2.2,vuelo=2.6,al=4.4,paso=9,mast=0}={}){const F=lugF(K,s),y0=s.top+al,W0=-s.dp-1,W1=vuelo,y=w=>y0+(w-W0)/(W1-W0)*sube;lugLosa(K,s,[[W0,y(W0)+.34],[W1,y(W1)+.34]],[[W0,y(W0)],[W1,y(W1)]],'m',c,'d',b,{e:1.2,hc:fr});K.q('l',fr,F(-s.ln/2-1.2,y(W1)-.35,W1+.03),F(s.ln/2+1.2,y(W1)-.35,W1+.03),F(s.ln/2+1.2,y(W1)+.75,W1+.03),F(-s.ln/2-1.2,y(W1)+.75,W1+.03));
 const n=Math.max(2,Math.round(s.ln/paso));for(let i=0;i<=n;i++){const u=-s.ln/2+s.ln*i/n;K.vara(0x4a4f56,F(u,0,W0+.5),F(u,y(W0+.5),W0+.5),.2);K.vara(0x4a4f56,F(u,y(W0+.5)-2.6,W0+.5),F(u,y(W0*.45)-.1,W0*.45),.1);K.vara(0x4a4f56,F(u,y(W0)-.22,W0),F(u,y(W1)-.12,W1-.3),.13);if(mast){K.vara(mast,F(u,y(W0+.5),W0+.5),F(u,y0+sube+6.4,W0-1.4),.2);for(const w of[W1-.6,W0*.4])K.vara(mast,F(u,y0+sube+6.1,W0-1.3),F(u,y(w)+.36,w),.05)}}}
// hojas de membrana: una por módulo, con el frente en punta redondeada y la nervadura al medio
function lugHojas(K,s,{c=0xefe6cf,mod=21,al=4.6,sube=4.2,vuelo=4.2}={}){const F=lugF(K,s),n=Math.max(1,Math.round(s.ln/mod)),m=s.ln/n,W0=-s.dp-2.2,y0=s.top+al,nu=8,nw=5;for(let k=0;k<n;k++){const uc=-s.ln/2+m*(k+.5),G=[];for(let i=0;i<=nu;i++){const a=2*i/nu-1,R=[];for(let j=0;j<=nw;j++){const t=j/nw,fr=vuelo*(1-.62*a*a),w=lerp(W0,fr,t),y=y0+sube*t*t*(1-.55*a*a)+1.5*(1-a*a)*(1-t)*.6-1.25*Math.sin(Math.PI*t)*(1-Math.abs(a));R.push(F(uc+a*m*.5,y,w))}G.push(R)}K.malla('t',c,G,8,8);
  // nervio central, tirantes y columna de atrás
  const t0=F(uc,y0+.8,W0-.4),fr=F(uc,y0+sube+.1,vuelo-.2);K.vara(0xe9eaeb,F(uc,0,W0-.4),F(uc,y0+4.6,W0-1),.24);K.vara(0xe9eaeb,t0,fr,.12);K.vara(0xe9eaeb,F(uc,y0+4.4,W0-1),F(uc,y0+sube*.42+.6,W0*.35),.06);for(const e of[-1,1]){K.vara(0xe9eaeb,F(uc,y0-.8,W0-.2),F(uc+e*m*.5,y0+.1,W0+.6),.1);K.vara(0xdadcdd,F(uc+e*m*.5,y0+.05,W0),F(uc+e*m*.42,y0+sube*.5,vuelo*.5),.07)}}}
// bóvedas de cañón blancas, una al lado de la otra
function lugBovedas(K,s,{c=0xf0f1f1,mod=15,al=4,fl=2.4,vuelo=2.4,sube=1.4}={}){const F=lugF(K,s),n=Math.max(1,Math.round(s.ln/mod)),m=s.ln/n,W0=-s.dp-1,y0=s.top+al,nu=7;for(let k=0;k<n;k++){const u0=-s.ln/2+m*k,G=[];for(let i=0;i<=nu;i++){const a=i/nu,y=y0+fl*4*a*(1-a);G.push([F(u0+m*a,y,W0),F(u0+m*a,y+sube*.5,(W0+vuelo)/2),F(u0+m*a,y+sube,vuelo)])}K.malla('t',c,G,8,8);for(const[w,y]of[[W0,0],[vuelo,sube]])for(let i=0;i<nu;i++){const a=i/nu,b=(i+1)/nu;K.vara(0xc9cdd1,F(u0+m*a,y0+y+fl*4*a*(1-a),w),F(u0+m*b,y0+y+fl*4*b*(1-b),w),.1)}K.vara(0xc9cdd1,F(u0,y0+sube,vuelo),F(u0+m,y0+sube,vuelo),.07)}
 for(let k=0;k<=n;k++){const u=-s.ln/2+m*k;K.vara(0x9aa1a8,F(u,0,W0),F(u,y0,W0),.18);K.vara(0x9aa1a8,F(u,y0-2.2,W0),F(u,y0+sube*.45,W0*.5),.09);K.vara(0x9aa1a8,F(u,y0,W0),F(u,y0+sube,vuelo),.12)}}
// caparazón en C: nace en la espalda, da la vuelta y vuela por encima de toda la tribuna; adentro, los palcos vidriados
function lugCapa(K,s,{c=0xf3f3f1,b=0x8d8273,vuelo=5,alto=13.5}={}){const D=s.dp,T=s.top,A=[],B=[],n=12;for(let i=0;i<=n;i++){const t=i/n,a=Math.PI*(1.02-.60*t);if(t<.62){const e=t/.62,an=lerp(Math.PI*1.16,Math.PI*.56,e),R=8.2;A.push([-D+1.6+Math.cos(an)*R*.95,T+alto-8+Math.sin(an)*R]);B.push([-D+1.6+Math.cos(an)*(R-1.25)*.95,T+alto-8+Math.sin(an)*(R-1.25)])}else{const e=(t-.62)/.38,w0=A.w0||(A.w0=A[A.length-1]),b0=B.w0||(B.w0=B[B.length-1]);A.push([lerp(w0[0],vuelo,e),w0[1]+1.9*e]);B.push([lerp(b0[0],vuelo,e),lerp(b0[1],w0[1]+1.55,e)])}}
 lugLosa(K,s,A,B,'l',c,'d',b,{e:2,paso:24});const F=lugF(K,s),h=s.ln/2;K.caja('c',0xe4e4e1,F,-h,h,0,T+alto-9.5,-D-7,-D-.4);K.q('v',0xffffff,F(-h,T+1.2,-D-.2),F(h,T+1.2,-D-.2),F(h,T+5.4,-D-.2),F(-h,T+5.4,-D-.2),6,4.2);K.caja('c',0xdededb,F,-h,h,T+5.4,T+6,-D-1.5,-D+3.2);
 const m=Math.round(s.ln/18);for(let i=0;i<=m;i++){const u=-h+s.ln*i/m;K.caja('c',0xecece9,F,u-.45,u+.45,0,T+alto-6,-D-7.6,-D-6.4);for(let j=5;j<B.length-1;j++)K.vara(0x6f665a,F(u,B[j][1]-.25,B[j][0]),F(u,B[j+1][1]-.25,B[j+1][0]),.2)}
 for(const u of[-h-2,h+2])K.caja('l',c,F,u-.2,u+.2,0,T+alto-7,-D-7,-D-3.5)}
// cinta ondulada blanca, de punta a punta
function lugOnda(K,s,{c=0xf2f4f5,b=0xd5d9dc,vuelo=4,al=5.4,luz=0}={}){const F=lugF(K,s),n=Math.max(4,Math.round(s.ln/7)),h=s.ln/2+3,W0=-s.dp-2,A=[],B=[];for(let i=0;i<=n;i++){const u=-h+2*h*i/n,o=Math.sin(i/n*Math.PI*3)*.9,R=[],Q=[];for(let j=0;j<=5;j++){const t=j/5,w=lerp(W0,vuelo+o*.8,t),y=s.top+al+o*.7+3.2*t-1.6*t*t;R.push(F(u,y+.55-.35*t,w));Q.push(F(u,y,w))}A.push(R);B.push(Q)}K.malla('m',c,A,4,4);K.malla('d',b,B,4,4);for(let i=0;i<n;i++){K.q(luz?'e':'l',luz||c,B[i][5],B[i+1][5],A[i+1][5],A[i][5]);K.q('l',c,B[i][0],B[i+1][0],A[i+1][0],A[i][0])}for(const i of[0,n])for(let j=0;j<5;j++)K.q('l',c,B[i][j],B[i][j+1],A[i][j+1],A[i][j]);
 const m=Math.max(2,Math.round(s.ln/14));for(let i=0;i<=m;i++){const u=-s.ln/2+s.ln*i/m;for(const e of[-2.6,2.6])K.vara(0xdfe2e4,F(u,0,W0+.8),F(u+e,s.top+al+.2,W0+2.4),.17);K.vara(0xdfe2e4,F(u,s.top+1,W0+.8),F(u,s.top+al+1.6,-s.dp*.35),.12)}
 K.q('v',0xffffff,F(-s.ln/2,1.2,W0-.1),F(s.ln/2,1.2,W0-.1),F(s.ln/2,s.top+1,W0-.1),F(-s.ln/2,s.top+1,W0-.1),6,3.6)}

/* qué tribunas llevan techo propio: { circuito: { índice en STANDS: función } } */
const LUGT={
 sepang:{8:(K,s)=>lugHojas(K,s),9:(K,s)=>lugHojas(K,s),1:(K,s)=>lugHojas(K,s,{mod:15}),4:(K,s)=>lugHojas(K,s,{mod:16}),7:(K,s)=>lugHojas(K,s,{mod:20})},
 montmelo:{6:(K,s)=>lugCapa(K,s)},
 interlagos:{0:(K,s)=>lugBovedas(K,s),1:(K,s)=>lugBovedas(K,s),2:(K,s)=>lugBovedas(K,s)},
 mogyorod:{0:(K,s)=>lugOnda(K,s)},
 lusail:{0:(K,s,o)=>lugOnda(K,s,{c:0xe9e6df,b:0xc3b2aa,al:6.4,luz:o.night?0xfff3dc:0})},
 spa:{7:(K,s)=>lugRecto(K,s,{c:0xa3352b,b:0x7d2a23,fr:0xb23a2f,sube:4.2,al:3.6,vuelo:3.4}),2:(K,s)=>lugRecto(K,s,{c:0x9aa0a6,fr:0xb23a2f,sube:3}),3:(K,s)=>lugRecto(K,s,{c:0x9aa0a6,fr:0x2f3339,sube:3})},
 mugello:{0:(K,s)=>lugRecto(K,s,{c:0xeceeef,fr:0xb01f18,sube:2.8,mast:0xb01f18}),4:()=>{}},
 hockenheim:{0:(K,s)=>lugRecto(K,s,{c:0xe9ebed,fr:0x1f4f9c,sube:3.4,al:5}),5:(K,s)=>lugRecto(K,s,{c:0xe9ebed,fr:0x1f4f9c,sube:3.4,al:5}),16:(K,s)=>lugRecto(K,s,{c:0xe9ebed,fr:0x1f4f9c,sube:3.4,al:5}),10:(K,s)=>lugRecto(K,s,{c:0xe9ebed,fr:0x1f4f9c,sube:3,al:5}),6:(K,s)=>lugRecto(K,s,{c:0xe9ebed,fr:0x1f4f9c,sube:3,al:5}),11:(K,s)=>lugRecto(K,s,{c:0xdfe2e4,fr:0xc42a20,sube:2.6}),19:(K,s)=>lugRecto(K,s,{c:0xdfe2e4,fr:0xc42a20,sube:2.6})},
 spielberg:{1:(K,s)=>lugNegra(K,s),3:(K,s)=>lugRecto(K,s,{c:0x3a3e44,b:0x6a7078,fr:0x1c2f57,sube:3.2,al:4.6})},
 monza:{0:(K,s)=>lugRecto(K,s,{c:0xe6e4dd,b:0xd2d0c8,fr:0x2f6b3c,sube:2.6,al:4.2}),3:(K,s)=>lugRecto(K,s,{c:0xe6e4dd,b:0xd2d0c8,fr:0x2f6b3c}),4:(K,s)=>lugRecto(K,s,{c:0xe6e4dd,b:0xd2d0c8,fr:0x2f6b3c})},
 silverstone:{6:(K,s)=>lugRecto(K,s,{c:0xf0f1f2,fr:0x27406e,sube:3,mast:0xe6e8ea}),3:(K,s)=>lugRecto(K,s,{c:0xf0f1f2,fr:0x27406e,sube:3})}};
/* tribunas al aire libre: sin techo, como las reales */
const LUGA={baires:'todas',zandvoort:'todas',madrid:'todas',mexico:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,20,21,22,23,26,28,29,30],misano:[4,9,10,18]};
/* color de la hinchada: tiñe al público de la pista */
const LUGH={zandvoort:0xffb06a,spielberg:0xffcf9f,monza:0xffa59a,imola:0xffaca0,mugello:0xffaea4};

// tribuna de la recta de Spielberg: techo negro fino y, encima, el edificio oscuro en forma de ala que asoma sobre la pista
function lugNegra(K,s){lugRecto(K,s,{c:0x33373d,b:0x4c5159,fr:0x24272c,sube:1.6,al:3.8,vuelo:3.6,paso:12});const F=lugF(K,s),D=s.dp,y0=s.top+9.2,L=59,uc=clamp(-34,-s.ln/2+L+4,s.ln/2-L-4),S=[[-D-9,y0+.4],[-D+1,y0-.6],[1.5,y0+1.6],[5.6,y0+7.4],[4.6,y0+8.1],[-D-10,y0+7]],P=(u,[w,y],k)=>F(uc+u+k*(y-y0)*.42,y,w),n=S.length;for(let i=0;i<n;i++){const a=S[i],b=S[(i+1)%n],vi=i===2||i===5;for(let j=0;j<6;j++){const u0=-L+2*L*j/6,u1=-L+2*L*(j+1)/6,k0=j?0:-1,k1=j===5?1:0;K.q(vi?'v':'m',vi?0xffffff:0x2c3036,P(u0,a,k0),P(u1,a,k1),P(u1,b,k1),P(u0,b,k0),vi?6:4,vi?7:4)}}
 for(const[u,k]of[[-L,-1],[L,1]]){const c=P(u,[-D*.4,y0+3.6],k);for(let i=0;i<n;i++){const a=P(u,S[i],k),b=P(u,S[(i+1)%n],k);K.q('v',0xdfe6ea,a,b,c,c,6,7)}}
 for(let j=0;j<=6;j++){const u=uc-L*.86+L*1.72*j/6;for(const e of[-3,3])K.vara(0x1f2226,F(u+e,s.top+2.6,-D-1),F(u,y0+.2,-D-3),.32);K.vara(0x1f2226,F(u,0,-D-7),F(u,y0+.4,-D-7),.42)}}

/* edificios genéricos del entorno que quedan reemplazados por una pieza propia: [x, z, radio] alrededor de su centro (los mira cerca.js) */
const LUGZ={mexico:[[-1059,-283,30]],baku:[[-334.4,29.5,6],[-471.8,37.7,6],[-396.8,31,5]]},lugQuita=(id,x,z)=>!!LUGZ[id]&&LUGZ[id].some(e=>Math.hypot(x-e[0],z-e[1])<e[2]);

/* tribunas que el mapa todavía no tiene: la herradura que rodea la gran curva peraltada de Madrid, en tramos rectos que siguen el arco */
const LUGS={madrid:[.424,.509,24,21]};
function lugTrib(T,o){const B=typeof STANDS!=='undefined'&&STANDS[T.id],q=LUGS[T.id];if(!q)return B;const{px,pz,nx,nz,tx,tz,N,ds,W,RUN}=o,[f0,f1,ln,dp]=q,i0=Math.round(f0*N),i1=Math.round(f1*N),R=[],im=(i0+i1)>>1,s=(tx[(im+20)%N]-tx[im-20])*nx[im]+(tz[(im+20)%N]-tz[im-20])*nz[im]>0?-1:1,d=W/2+RUN+2.6;let u=0,k=0;for(let i=i0;i<=i1;i++){const x=px[i]+nx[i]*s*d,z=pz[i]+nz[i]*s*d;if(i>i0){const j=i-1;u+=Math.hypot(x-px[j]-nx[j]*s*d,z-pz[j]-nz[j]*s*d)}if(u<k*ln)continue;k++;if((k%7)===0)continue;R.push([x,z,ln*1.05,dp,Math.atan2(-nx[i]*s,-nz[i]*s),0,d])}return(B||[]).concat(R)}

/* ---------- piezas propias de cada circuito ---------- */
// edificios lejanos que en los datos son una caja del alto de la torre: [x, z, radio, alto que queda]
const LUGL={baires:[[904,-2485,30,9]]},lugLejos=(id,x,z,h)=>{for(const[a,b,r,al]of LUGL[id]||[])if(Math.hypot(a-x,b-z)<r&&h>al)return al;return h};
const LUG={
 vegas:(K,o)=>hitBulevar(K,o),singapur:(K,o)=>hitBulevar(K,o,1),/* hitos.js */
 // Bakú: la muralla de la ciudad vieja, en su lugar real, a la izquierda desde el final de la cuesta del castillo. El tramo del medio y sus torres están en el mapa; el resto sigue la calle de adentro
 baku(K,o){const{E,excl}=o,q=S.set.q,H=10.8,A=3.1,SU=3.2,TI=[0xffffff,0xf7efe0,0xfff5e2,0xefe8da],
  N=[[-302,40.8,2],[-313,41.2],[-328,37.4,1],[-341,29],[-352,27.2],[-360,27,1],[-386,25.6,1],[-402.6,18.8],[-423,18,1],[-451,25.2,1],[-476,38.8,1],[-500.5,51.2,1],[-525.5,62.5,1],[-547.5,71,1],[-569,90,1],[-591.5,106.5,1],[-614,123,1],[-633,142,1],[-650,157,1]];
  // recorrido parejo con su normal hacia afuera (el lado de la pista)
  const P=[];let s=0;for(let i=0;i<N.length-1;i++){const a=N[i],b=N[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],m=Math.max(1,Math.round(L/4));for(let k=0;k<=m;k++){const t=k/m;P.push({x:lerp(a[0],b[0],t),z:lerp(a[1],b[1],t),n:[-d[1],d[0]],s:s+L*t,i})}s+=L}
  for(let i=0;i<N.length-2;i++){const a=P.filter(p=>p.i===i).pop(),b=P.find(p=>p.i===i+1),n=[a.n[0]+b.n[0],a.n[1]+b.n[1]],l=Math.hypot(...n),c=(n[0]*a.n[0]+n[1]*a.n[1])/l;a.n=b.n=[n[0]/l/c,n[1]/l/c]}
  for(const p of P){p.g=E(p.x+p.n[0]*1.4,p.z+p.n[1]*1.4);excl.push([p.x,p.z,5.5])}
  const pt=(p,w,y)=>[p.x+p.n[0]*w,p.g+y,p.z+p.n[1]*w],GI=6,/* tramo de las dos puertas */
  // merlón de cabeza redonda con su tronera
  AL=q<2?6:4,almena=(x,y,z,nx,nz,s0,c)=>{const F=K.marco(x,y,z,Math.atan2(nx,nz)),W=.57,U=(u,h)=>[(s0+u)/SU,(H-.35+h)/SU],Q=[];for(let i=0;i<=AL;i++){const t=Math.PI*i/AL;Q.push([-W*Math.cos(t),.5+.47*Math.sin(t)])}
   const cara=(w,v)=>{const f=(a,b,c1,d)=>{const e=v?[a,b,c1,d]:[b,a,d,c1];K.q('p',c,...e.map(r=>F(r[0],r[1],w)),SU,SU,e.flatMap(r=>U(...r)))};f([-W,0],[W,0],[W,.5],[-W,.5]);for(let i=0;i<AL/2;i++)f(Q[i],Q[AL-i],Q[AL-i-1],Q[i+1])};cara(0,1);if(q<2)cara(-.5,0);
   for(const[a,b]of[[[-W,0],Q[0]],...Q.slice(0,-1).map((e,i)=>[e,Q[i+1]]),[Q[AL],[W,0]]])K.q('p',c,F(...a,0),F(...b,0),F(...b,-.5),F(...a,-.5),SU,SU,[...U(...a),...U(...b),...U(b[0]+.5,b[1]),...U(a[0]+.5,a[1])]);
   if(q<2)K.q('l',0x17130e,F(-.055,.12,.012),F(.055,.12,.012),F(.055,.62,.012),F(-.055,.62,.012))};
  for(let i=0;i<N.length-1;i++){const G=P.filter(p=>p.i===i),c=TI[i%4],u0=G[0].s/SU,fila=(w,y)=>G.map(p=>pt(p,w,y)),M=(R,sv)=>{/* filas de abajo hacia arriba, con la uv en metros */for(let j=0;j<R.length-1;j++)for(let k=0;k<G.length-1;k++){const a=R[j],b=R[j+1],v0=sv[j]/SU,v1=sv[j+1]/SU,ua=G[k].s/SU,ub=G[k+1].s/SU;K.q('p',c,a[k+1],a[k],b[k],b[k+1],SU,SU,[ub,v0,ua,v0,ua,v1,ub,v1])}};
   if(i!==GI)M([fila(.55,-.9),fila(.42,.6),fila(.12,4.2),fila(0,H-1.7)],[-.9,.6,4.2,H-1.7]);
   M([fila(0,H-1.7),fila(.14,H-1.66),fila(.14,H-1.46),fila(0,H-1.42),fila(0,H-.35),fila(-.5,H-.35),fila(-.5,H-1.9),fila(-A,H-1.9),fila(-A,-.9)],[H-1.7,H-1.6,H-1.4,H-1.42,H-.35,H,H-1.5,H-4,0]);
   const L=G[G.length-1].s-G[0].s,n=Math.max(1,Math.round(L/1.66));for(let k=0;k<n;k++){const t=(k+.5)/n*(G.length-1),a=G[Math.floor(t)],b=G[Math.min(G.length-1,Math.floor(t)+1)],f=t-Math.floor(t),nn=[lerp(a.n[0],b.n[0],f),lerp(a.n[1],b.n[1],f)],l=Math.hypot(...nn);almena(lerp(a.x,b.x,f),lerp(a.g,b.g,f)+H-.35,lerp(a.z,b.z,f),nn[0]/l,nn[1]/l,lerp(a.s,b.s,f),c)}}
  // torres de media caña, un metro y pico más altas; la primera es redonda entera
  N.forEach((e,i)=>{if(!e[2])return;const p=P.find(v=>v.i===i)||P[P.length-1],l=Math.hypot(...p.n),nx=p.n[0]/l,nz=p.n[1]/l,en=e[2]>1,r=en?4.4:3.35,T=H+(en?2.4:1.25),cx=p.x+nx*(en?0:.5),cz=p.z+nz*(en?0:.5),n=en?28:q<2?14:9,a0=en?0:-1.72,a1=en?Math.PI*2:1.72,g=Math.min(p.g,E(cx+nx*r,cz+nz*r)),c=TI[(i+1)%4],
    R=(k,rr,y)=>{const a=lerp(a0,a1,k/n),C1=Math.cos(a),S1=Math.sin(a),vx=nx*C1-nz*S1,vz=nz*C1+nx*S1;return[cx+vx*rr,g+y,cz+vz*rr,vx,vz]},M=(pf,sv)=>{for(let j=0;j<pf.length-1;j++)for(let k=0;k<n;k++){const[ra,ya]=pf[j],[rb,yb]=pf[j+1],A0=R(k,ra,ya),A1=R(k+1,ra,ya),B1=R(k+1,rb,yb),B0=R(k,rb,yb),u=k/n*(a1-a0)*r/SU+i*.37,w=(k+1)/n*(a1-a0)*r/SU+i*.37,pl=Math.abs(ya-yb)<.3&&Math.abs(ra-rb)>.05,s1=ra>rb&&pl?1:0,N0=pl?[0,1,0]:[A0[3],.06,A0[4]],N1=pl?[0,1,0]:[A1[3],.06,A1[4]],iv=j===pf.length-2?-1:1;K.q('p',c,A1.slice(0,3),A0.slice(0,3),B0.slice(0,3),B1.slice(0,3),SU,SU,[w,sv[j]/SU,u,sv[j]/SU,u,sv[j+1]/SU,w,sv[j+1]/SU],[N1,N0,N0,N1].map(v=>v.map(e=>e*iv)))}};
   M([[r+.75,-1.2],[r+.55,.7],[r+.14,4.8],[r,T-1.7],[r+.16,T-1.66],[r+.16,T-1.46],[r,T-1.42],[r,T-.35],[r-.5,T-.35],[r-.5,T-1.9]],[-1.2,.7,4.8,H-1.7,H-1.6,H-1.4,H-1.42,H-.35,H,H-1.5]);
   K.losa('p',c,Array.from({length:n+1},(_,k)=>{const v=R(k,r-.5,0);return[v[0],v[2]]}),g+T-1.9,SU);if(!en){const a=R(0,r,0),b=R(n,r,0);for(const w of[0,.5])K.q('p',c,[a[0]-nx*w,g+H-2,a[2]-nz*w],[b[0]-nx*w,g+H-2,b[2]-nz*w],[b[0]-nx*w,g+T-.35,b[2]-nz*w],[a[0]-nx*w,g+T-.35,a[2]-nz*w],SU,SU)}
   const m=Math.round((a1-a0)*r/1.62);for(let k=0;k<m;k++){const v=R((k+.5)/m*n,r,T-.35);almena(v[0],v[1],v[2],v[3],v[4],(k+.5)*1.62+i*1.2,c)}excl.push([cx+nx*2,cz+nz*2,7])});
  // las dos puertas gemelas: arco apuntado, umbral hondo y hoja de madera
  {const G=P.filter(p=>p.i===GI),a=G[0],b=G[G.length-1],L=b.s-a.s,nx=-(b.z-a.z)/L,nz=(b.x-a.x)/L,g=Math.min(a.g,b.g),F=K.marco((a.x+b.x)/2,0,(a.z+b.z)/2,Math.atan2(nx,nz)),c=TI[GI%4],yb=u=>lerp(b.g,a.g,(u+L/2)/L),Y=(u,h)=>yb(u)+h,V=(u,h,w)=>F(u,Y(u,h),w),pq=(u0,h0,u1,h1,u2,h2,u3,h3,w,co=c)=>K.q('p',co,V(u0,h0,w),V(u1,h1,w),V(u2,h2,w),V(u3,h3,w),SU,SU,[u0,h0,u1,h1,u2,h2,u3,h3].map(e=>e/SU)),mu=.28,B=[-3.9,3.9],m=q<2?6:4,top=H-1.7;
   const ar=[[1.75,-.9],[1.75,2.9]];for(let k=1;k<=m;k++){const t=k/m*Math.acos(.6/2.35);ar.push([-.6+2.35*Math.cos(t),2.9+2.35*Math.sin(t)])}
   pq(-L/2,-.9,-7.8,-.9,-7.8,top,-L/2,top,mu);pq(7.8,-.9,L/2,-.9,L/2,top,7.8,top,mu);
   for(const o0 of B){const ap=ar[ar.length-1][1];pq(o0-3.9,ap,o0+3.9,ap,o0+3.9,top,o0-3.9,top,mu);for(const s1 of[1,-1])for(let k=0;k<ar.length-1;k++){const[u,h]=ar[k],[u2,h2]=ar[k+1],x=o0+s1*u,x2=o0+s1*u2,e=o0+s1*3.9;if(s1>0)pq(x,h,e,h,e,h2,x2,h2,mu);else pq(e,h,x,h,x2,h2,e,h2,mu);
      K.q('p',0xe2d8c6,V(x,h,mu+.1),V(x2,h2,mu+.1),V(x2,h2,-1.7),V(x,h,-1.7),SU,SU,[0,h/SU,0,h2/SU,.55,h2/SU,.55,h/SU]);if(k){const q1=.42,l=(u0,h0)=>{const dx=u0+.6,dy=h0-2.9,r=Math.hypot(dx,dy)||1;return[o0+s1*(u0+dx/r*q1),h0+dy/r*q1]},A1=l(u,h),B1=l(u2,h2);K.q('p',0xffffff,V(x,h,mu+.1),V(...A1,mu+.1),V(...B1,mu+.1),V(x2,h2,mu+.1),SU,SU,[k*.31,1,k*.31+.13,1,k*.31+.13,1.16,k*.31,1.16])}}
     for(const s1 of[-1,1]){K.q('l',0x3a2819,V(o0+s1*.03,-.9,-1.55),V(o0+s1*1.8,-.9,-1.55),V(o0+s1*1.8,5.2,-1.55),V(o0+s1*.03,5.2,-1.55));for(let k=0;k<4;k++)K.q('l',0x241710,V(o0+s1*(.42+k*.4),-.9,-1.53),V(o0+s1*(.45+k*.4),-.9,-1.53),V(o0+s1*(.45+k*.4),5,-1.53),V(o0+s1*(.42+k*.4),5,-1.53));for(const h of[.9,2.6])K.q('l',0x15110d,V(o0+s1*.06,h,-1.52),V(o0+s1*1.75,h,-1.52),V(o0+s1*1.75,h+.12,-1.52),V(o0+s1*.06,h+.12,-1.52))}}}},
 // la torre de observación de 200 m del parque vecino, a 2,6 km (fuste hexagonal blanco, dos miradores y antena), el tanque de agua y el mástil de radio
 baires(K,o){const{E,excl}=o,P=(n,x,z,k,c,L)=>{for(let j=0;j<L.length-1;j++){const[y0,r0]=L[j],[y1,r1]=L[j+1];for(let i=0;i<n;i++){const a=i*6.2832/n,b=(i+1)*6.2832/n,p=(r,q,y)=>[x+Math.cos(q)*r,y,z+Math.sin(q)*r];K.q(k,c,p(r0,a,y0),p(r0,b,y0),p(r1,b,y1),p(r1,a,y1),6,3.6)}}};
  {const x=904,z=-2485,y=E(x,z)-2,H=L=>L.map(([h,r])=>[y+h,r]),bl=0xeceeec;P(6,x,z,'l',bl,H([[0,5.8],[60,4.7],[119,3.9]]));P(6,x,z,'l',0x565b61,H([[115.5,3.9],[120,13.6]]));P(6,x,z,'l',bl,H([[120,13.6],[121.6,14.4]]));P(6,x,z,'v',0xffffff,H([[121.6,14.4],[125.2,15]]));P(6,x,z,'l',bl,H([[125.2,15],[126.6,14.6]]));P(6,x,z,'l',0x9aa0a5,H([[126.6,14.6],[128,4]]));
   P(6,x,z,'l',bl,H([[128,3.5],[174,2.9]]));P(6,x,z,'l',0x565b61,H([[172,2.9],[175,7.6]]));P(6,x,z,'l',bl,H([[175,7.6],[176.4,8.2]]));P(6,x,z,'v',0xffffff,H([[176.4,8.2],[179.2,8.5]]));P(6,x,z,'l',bl,H([[179.2,8.5],[180.4,8.2]]));P(6,x,z,'l',0x9aa0a5,H([[180.4,8.2],[182,2.2]]));for(let i=0;i<6;i++)K.vara(i%2?0xc4372c:0xeceeec,[x,y+181+i*4.4,z],[x,y+185.4+i*4.4,z],1.05-.12*i)}
  {const x=-337.8,z=34.2,y=E(x,z),H=L=>L.map(([h,r])=>[y+h,r]);for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a)*2.7,d=Math.sin(a)*2.7;K.vara(0xc9c4ba,[x+c,y-.6,z+d],[x+c,y+17.6,z+d],.26);for(const h of[6,12]){const b=a+Math.PI/3;K.vara(0xc9c4ba,[x+c,y+h,z+d],[x+Math.cos(b)*2.7,y+h,z+Math.sin(b)*2.7],.16)}}P(14,x,z,'c',0xd6d1c7,H([[16.6,1.4],[17.8,3.2],[23.6,3.2],[24.6,1.2],[24.8,0]]));excl.push([x,z,6])}
  {const x=-449,z=270,y=E(x,z);for(let i=0;i<9;i++)K.vara(i%2?0xe8e9ea:0xc4372c,[x,y+i*5,z],[x,y+i*5+5,z],.3);for(let i=0;i<3;i++){const a=i*2.0944,c=Math.cos(a),d=Math.sin(a);for(const h of[22,43])K.vara(0x8d949a,[x,y+h,z],[x+c*20,E(x+c*20,z+d*20),z+d*20],.03)}excl.push([x,z,3])}},
 // el óvalo viejo de Monza: la curva norte peraltada, que cruza por arriba de la pista entre la segunda de Lesmo y Ascari, y la curva sur
 monza(K,o){const{N,W,RUN,px,pz,nx,nz,H,E,near,excl}=o,ic=Math.round(.5685*N)%N,yc=H[ic]+5.6,X0=px[ic],Z0=pz[ic];
  const anillo=(P,cx,cz,cruza)=>{const R=K.curva(P,6.5),n=R.length,S=[];for(let i=0;i<n;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let vx=-(b[1]-a[1])/l,vz=(b[0]-a[0])/l;const[x,z,s]=R[i];if((x-cx)*vx+(z-cz)*vz<0){vx=-vx;vz=-vz}
    const g0=E(x-vx*5.2,z-vz*5.2),g1=E(x+vx*5.2,z+vz*5.2),d=Math.hypot(x-X0,z-Z0),al=cruza?1-sstep(15,150,d):0,pe=Math.min(1,s/90,(R[n-1][2]-s)/90),bk=pe*pe*(3-2*pe),y=lerp(Math.max(g0,Math.min(g0,g1)+.1)+.12,yc+1.15,al),nr=Math.min(near(x-vx*5,z-vz*5,40),near(x+vx*5,z+vz*5,40),near(x,z,40)),lib=W/2+RUN;S.push({x,z,vx,vz,y,g0,g1,bk,al,nr,ok:cruza&&d<34||nr>lib+3,abre:nr<lib+2.4,s})}
   const Y=(e,v)=>e.y+4.9*e.bk*Math.pow((v+5.2)/10.4,1.65),p=(e,v,y)=>[e.x+e.vx*v,y,e.z+e.vz*v];let G=[],B=[],T=[];const V=[-5.2,-3.1,-1,1.1,3.2,5.2],sale=()=>{if(G.length>1){K.malla('c',(i,j)=>[0xa19e94,0xa8a59b,0x9f9c92,0xaaa79d,0xa4a197][(i*3+j*2)%5],G,8,4);K.malla('c',0xb9b6ab,B,8,4,false);K.malla('l',0x8f959a,T,4,4,false)}G=[];B=[];T=[]};
   for(let i=0;i<n;i++){const e=S[i];if(!e.ok){sale();continue}excl.push([e.x,e.z,9]);G.push(V.map(v=>p(e,v,Y(e,v))));const yo=Y(e,5.2);
    // canto de afuera y vigas; donde pasa la pista, el tablero por abajo
    B.push(e.abre||e.al>.55?[p(e,-5.25,Y(e,-5.2)),p(e,-5.25,e.y-1.1),p(e,5.3,e.y-1.1),p(e,5.3,yo-.05)]:[p(e,-5.25,Y(e,-5.2)),p(e,-5.25,Math.min(e.g0,e.y)-.4),p(e,4.5,Math.min(e.g1,e.y)-.4),p(e,4.5,yo-.7)]);T.push([p(e,5.25,yo+.34),p(e,5.25,yo+.72)]);
    if(i%2===0||e.al>.55){const h=yo-Math.min(e.g1,e.y);if(!e.abre&&h>.8){const M=K.marco(e.x+e.vx*5,Math.min(e.g1,e.y)-.4,e.z+e.vz*5,Math.atan2(-e.vz,e.vx));K.caja('c',0x9b988f,M,-.42,.42,0,h+.35,-.28,.28)}K.vara(0x6d7276,p(e,5.25,yo),p(e,5.25,yo+.74),.06);
     if(e.al>.3&&!e.abre)for(const v of[-4.6,0]){const gy=E(e.x+e.vx*v,e.z+e.vz*v),h2=e.y-1.1-gy;if(h2>.7){const M=K.marco(e.x+e.vx*v,gy-.5,e.z+e.vz*v,Math.atan2(-e.vz,e.vx));K.caja('c',0x93908a,M,-.45,.45,0,h2+.5,-.35,.35)}}}}sale();
   // boca del cruce: los dos muros que lo sostienen, a ras del muro de la pista, y el cartel propio en cada frente
   if(cruza){for(const s of[-1,1]){const d=lugBorde(o,ic,s)+.9,F=K.marco(X0+nx[ic]*s*d,H[ic]-.6,Z0+nz[ic]*s*d,Math.atan2(-o.tz[ic],o.tx[ic]));K.caja('c',0xc0bdb3,F,-6.6,6.6,0,5.9,-.7,.7)}
    let j=0;for(let i=0;i<n;i++)if(Math.hypot(S[i].x-X0,S[i].z-Z0)<Math.hypot(S[j].x-X0,S[j].z-Z0))j=i;const e=S[j],w=W/2+4,F=K.marco(X0,e.y-1.02,Z0,Math.atan2(e.vx,e.vz)),g=(X0-e.x)*e.vx+(Z0-e.z)*e.vz;for(const v of[-5.36,5.42]){const u=v-g;K.q('k',0xffffff,F(-w,.04,u),F(w,.04,u),F(w,1.9,u),F(-w,1.9,u),1,1,v<0?[1,0,0,0,0,1,1,1]:[0,0,1,0,1,1,0,1])}}};
  anillo([[-397.4,245.6],[-378.8,171.5],[-375.6,149.6],[-364.7,52.7],[-346,-23.4],[-322.1,-84.2],[-290.2,-133.6],[-253.6,-174.7],[-201.6,-212.9],[-141.1,-242.5],[-91.1,-256.5],[-22.6,-259.6],[45.9,-247.9],[114.1,-223.6],[153.2,-201.4],[198,-160.1],[225.1,-127],[248.8,-81.2],[267.3,-37.8],[281.5,50.1],[281,128]],-48,72,true);
  anillo([[160.5,1147.2],[152.5,1196.5],[130.3,1276.2],[96.1,1347.9],[45.1,1414.3],[-29.6,1459.9],[-103.1,1485.2],[-178.7,1489.8],[-221.3,1486.9],[-275.6,1473.6],[-340.7,1437.2],[-395.3,1389.1],[-434.4,1334.2],[-462.8,1266.3],[-477.5,1203.6],[-479,1103]],-158,1165,false)},
 // la C cubierta de Sepang termina en un gran paraguas redondo, por dentro de la horquilla
 sepang(K,o){const{E,excl}=o,x=453,z=14,y=E(x,z),G=[],n=32;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,on=.5+.5*Math.cos(a*16),R=[];for(let j=0;j<=5;j++){const t=j/5,r=3+t*(28+1.6*on);R.push([x+Math.cos(a)*r,y+25-7.4*Math.pow(t,1.25)-on*.9*t*t,z+Math.sin(a)*r])}G.push(R)}K.malla('t',0xefe6cf,G,8,8);
  for(let i=0;i<16;i++){const a=(i+.5)/16*Math.PI*2,c=Math.cos(a),s=Math.sin(a);K.vara(0xe6e7e8,[x+c*2.6,y+24.4,z+s*2.6],[x+c*29,y+17.6,z+s*29],.13);if(i%2)K.vara(0xe6e7e8,[x+c*19,y-1,z+s*19],[x+c*19,y+19.6,z+s*19],.3)}K.vara(0xe6e7e8,[x,y-1,z],[x,y+31,z],.7);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;K.vara(0xd0d3d6,[x,y+30.4,z],[x+Math.cos(a)*18,y+21.4,z+Math.sin(a)*18],.06)}excl.push([x,z,31])},
 // edificio de boxes de Silverstone: cuerpo vidriado de 390 m con techo blanco y tres aletas que se levantan
 silverstone(K,o){const{E,excl}=o,y0=E(-340,265),T=y=>y0+y,bl=0xf1f2f3,ri=0x9da3a9,fr=0xd4552a,ax=-.5813,az=.8137,A=(u,v)=>[-251.3+ax*u+az*v,116.5+az*u-ax*v],Z=(u,v,y)=>{const p=A(u,v);return[p[0],y0+y,p[1]]};// u: metros a lo largo del frente; v: hacia el fondo
  /* el vidrio baja hasta el piso sólo donde no hay garages: frente a los boxes arranca en la terraza */let g0=2,g1=2;const PB=o.PL&&o.PL.bld&&o.PL.box;if(PB&&PB.length){const U=PB.flatMap(c=>[c.b-9,c.b+4]).map(b=>{const p=o.PL.at(b,o.PL.fa),x=p.x+251.3,z=p.z-116.5;return ax*x+az*z}),lo=Math.min(...U),hi=Math.max(...U);g0=Math.max(2,Math.min(338,lo));g1=Math.max(2,Math.min(338,hi))}
  for(const[a,b,y]of[[2,g0,-1],[g0,g1,7.45],[g1,338,-1]])if(b-a>.5)K.muro('v',0xffffff,[A(a,1),A(b,1)],T(y),T(11.2),6,3.6,1);K.muro('m',0xb9bdc1,[A(338,1),A(338,26),A(2,26),A(2,1)],T(-1),T(11.4),4,4,1);
  const te=(u0,u1,f,g,n,v1=27)=>{const a=[],b=[];for(let i=0;i<=n;i++){const t=i/n,u=lerp(u0,u1,t),y=f(t);a.push([Z(u,-3,y+.5),Z(u,v1*.4,y+1.2),Z(u,v1,y+.2)]);b.push([Z(u,-3,y),Z(u,v1*.4,y+.5),Z(u,v1,y-.4)])}K.malla('m',bl,a,4,4);K.malla('d',g||0xd9dcdf,b,4,4);for(let i=0;i<n;i++)K.q('l',fr,b[i][0],b[i+1][0],a[i+1][0],a[i][0]);for(const i of[0,n])for(let j=0;j<2;j++)K.q('l',ri,b[i][j],b[i][j+1],a[i][j+1],a[i][j])};
  te(-6,192,t=>11.6+3.4*Math.sin(Math.PI*Math.min(1,t*1.08)*.93),0,14);te(186,229,t=>13.2+11*Math.pow(1-t,1.5),0,7,18);te(228,279,t=>13+15*Math.pow(t,1.55),0,8,18);te(286,343,t=>11.8+12*Math.pow(t,1.6),0,8,18);
  // costado macizo de las aletas y montantes del frente
  for(const[u0,u1,f]of[[190,228,t=>13.2+11*Math.pow(1-t,1.5)],[229,277,t=>13+15*Math.pow(t,1.55)],[288,341,t=>11.8+12*Math.pow(t,1.6)]])for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8;K.q('m',0xa7adb3,Z(lerp(u0,u1,a),3,11.2),Z(lerp(u0,u1,b),3,11.2),Z(lerp(u0,u1,b),3,f(b)+.1),Z(lerp(u0,u1,a),3,f(a)+.1))}
  for(let u=2;u<=338;u+=8.4)K.vara(0xe2e4e6,Z(u,.4,u>g0&&u<g1?7.45:-1),Z(u,.4,11.6),.16);K.caja('l',0x2f3338,K.marco(A(2,0)[0],y0,A(2,0)[1],K.rumbo(0,0,ax,az)),0,336,5.2,6,-.4,.5);for(let u=0;u<=340;u+=20)for(const v of[6,20])excl.push([...A(u,v),14])},
 // México: el estadio de béisbol con el techo blanco en tres flechas escalonadas y, al fondo, la gran cúpula de cobre
 mexico(K,o){const{E,excl,near}=o,gy=E(414,-164),ux=.49,uz=.872,A=(u,v)=>[368+ux*u-uz*v,-260+uz*u+ux*v],pt=(u,v,y)=>{const p=A(u,v);return[p[0],gy+y,p[1]]};
  // una flecha central y tres alas escalonadas a cada lado, plegadas a dos aguas; todas terminan sobre la misma V que abraza la cancha
  const fo=v=>128.5+Math.abs(v),al=(u,c)=>15+u*.1+(c?5.6:0),ban=[[0,20.5,v=>v*.95,1],[20.5,40,()=>80],[40,60.5,()=>100],[60.5,81,()=>120]];
  for(const s of[-1,1])for(const[v0,v1,u0,ce]of ban){const vm=ce?0:(v0+v1)/2;for(const[a,b]of ce?[[0,v1]]:[[v0,vm],[vm,v1]]){const ca=a===vm,cb=b===vm,p=[pt(u0(a),s*a,al(u0(a),ca)),pt(u0(b),s*b,al(u0(b),cb)),pt(fo(b),s*b,al(fo(b),cb)),pt(fo(a),s*a,al(fo(a),ca))],q=p.map(e=>[e[0],e[1]-.9,e[2]]);K.q('t',0xf8f8f5,...p,8,8);K.q('t',0xe6e6e1,...q,8,8);for(let i=0;i<4;i++)K.q('l',0xf4f4f1,p[i],p[(i+1)%4],q[(i+1)%4],q[i])}
   for(const u of[u0(vm)+14,(u0(vm)+fo(vm))/2,fo(vm)-7]){const v=ce?0:vm;if(ce&&s<0)break;const g=E(...A(u,s*v))-gy,y=al(u,1)-1;for(const e of[-7,7])K.vara(0xdfe2e4,pt(u,s*v,g+2),pt(u+e*.5,s*v+e*.8,al(u+e*.5,0)+1.4),.34);K.vara(0xdfe2e4,pt(u,s*v,g-.5),pt(u,s*v,Math.min(y,g+12)),.5)}}
  const cu=[[411,-28],[392,-63],[414,-138],[447,-158],[533,-138],[549,-109],[487,-130],[437,-124],[424,-98],[430,-96]];K.muro('m',0x9da39c,cu,gy-1,gy+10,4,4);K.losa('c',0x8f8f8a,cu,gy+10,8);excl.push([468,-95,112],[414,-164,70],[368,-240,34]);
  // cúpula de paños en punta sobre un tambor de hormigón
  const X=-1062,Z=-287,yg=E(X,Z),R=70,n=11,F=(u,v,e)=>{const r=Math.hypot(u,v),q=Math.min(1,r);return[X+u*R,yg+12+34*Math.sqrt(Math.max(0,1-q*q*.93))-9+e,Z+v*R]},m=(a,b)=>{const l=Math.max(Math.abs(a),Math.abs(b)),r=Math.hypot(a,b)||1;return[a*l/r,b*l/r]};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const g=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>F(...m(2*a/n-1,2*b/n-1),0)),c=F(...m(2*(i+.5)/n-1,2*(j+.5)/n-1),3.2);for(let k=0;k<4;k++)K.q('l',[0x7d6350,0x8a6d57,0x735a49,0x917460][(k+i+j)%4],g[k],g[(k+1)%4],c,c)}
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2,b=(i+.5)/24*Math.PI*2,c=(i+1)/24*Math.PI*2;for(const e of[a,c])K.vara(0x8c867c,[X+Math.cos(b)*R*1.03,yg-1,Z+Math.sin(b)*R*1.03],[X+Math.cos(e)*R*.99,yg+13,Z+Math.sin(e)*R*.99],.8)}excl.push([X,Z,76])},
 // Montmeló: la torre oscura del marcador, junto a la tribuna principal
 montmelo(K,o){const{E,excl,near,W,RUN}=o,x=252,z=52;if(near(x,z,60)<W/2+RUN+8)return;const y=E(x,z),F=K.marco(x,y,z,-2.136);K.caja('c',0x3a3e44,F,-2.1,2.1,-1,33,-2.1,2.1);K.caja('l',0x1d2024,F,-2.6,2.6,33,38.5,-2.6,2.6);for(let i=0;i<8;i++){const h=5+i*3.5;K.caja('e',i%2?0x3d4a2a:0x4a4326,F,-1.6,1.6,h,h+2.1,2.1,2.16);K.caja('e',i%2?0x3d4a2a:0x4a4326,F,-1.6,1.6,h,h+2.1,-2.16,-2.1)}K.vara(0x9aa0a6,F(0,38,0),F(0,46,0),.1);excl.push([x,z,7])},
 // Hockenheim: los mástiles altos del estadio y la torre de siete pisos junto a los boxes
 hockenheim(K,o){const{E,excl}=o;for(const[x,z,h]of[[-41,377,64],[-353,275,42],[560,-275,40]]){const y=E(x,z);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.vara(0xb8bdc2,[x+a*1.3,y-1,z+b*1.3],[x+a*.35,y+h,z+b*.35],.13);for(let i=0;i<12;i++){const t=i/12,t2=(i+1)/12,r=1.3-.95*t,r2=1.3-.95*t2;for(const[a,b,c,d]of[[-1,-1,1,-1],[1,1,-1,1],[-1,1,-1,-1],[1,-1,1,1]])K.vara(i%4<2?0xb8bdc2:0xc4372c,[x+a*r,y+h*t,z+b*r],[x+c*r2,y+h*t2,z+d*r2],.07)}excl.push([x,z,5])}}
};
/* edificio de boxes: color de paredes, losa y franja de cada circuito, y si lleva el piso de arriba */
const LUGB={silverstone:{c1:0xd9dcdf,c2:0x3a3f46,fr:0xd4552a,p2:0},spa:{c1:0x9fa4a9,c2:0x4b5057,fr:0xa8432f},ricard:{c1:0xf1efe8,c2:0xe4e2da,fr:0x2f6fb5},melbourne:{c1:0x5f6d7c,c2:0x343c46,fr:0x2f6ea3},monza:{c1:0xe9e6dc,c2:0x4a4f55,fr:0x2f6b3c},interlagos:{c1:0xf0f1f2,c2:0x2f3339,fr:0x2f8f4a},mexico:{c1:0xe2ded4,c2:0x3a3f45,fr:0xc0267a},montmelo:{c1:0xf0f0ee,c2:0xdad9d5,fr:0xc42a20},sepang:{c1:0xece8dc,c2:0xd8cfb8,fr:0x2f7d6a},lusail:{c1:0xe6e2da,c2:0x5a1f33,fr:0x7a2242},hockenheim:{c1:0xe3e6e9,c2:0x4a5058,fr:0x1f4f9c},spielberg:{c1:0x565c64,c2:0x24272c,fr:0x2a4f8f},mogyorod:{c1:0xf1f3f4,c2:0xc9ced2,fr:0x2f7f4f},zandvoort:{c1:0xe9ebec,c2:0x3a3f46,fr:0xe8741e},mugello:{c1:0xeeeae2,c2:0x5a5f66,fr:0xb01f18},misano:{c1:0xeef0f1,c2:0x4a5058,fr:0x2f7fb8},imola:{c1:0xe6e1d6,c2:0x5a5f66,fr:0xb23a2f}};

/* ---------- remate del edificio de boxes: lo que cambia la silueta de cada recta principal ----------
   En su marco: b son metros a lo largo de la pista, l hacia el fondo desde la fachada, h la altura sobre la calle.
   La planta alta termina a 7,4 m y el segundo piso, retirado (l de 3,4 a 11,4), a 11,5 m: todo va por encima para no tapar el podio de la terraza */
function lugRemate(K,o,[tipo,q={}]){const PL=o.PL,E=o.E;if(!PL||!PL.bld)return;const bs=PL.box.map(c=>c.b),B0=Math.min(...bs)-9,B1=Math.max(...bs)+4,bm=PL.box.slice(2,-2).map(c=>c.b),M0=Math.min(...bm)-9,M1=Math.max(...bm)+4,P=(b,l,h)=>{const p=PL.at(b,PL.fa+l);return[p.x,E(p.x,p.z)+h,p.z]},
  /* el podio de los fórmula va en la terraza, en el módulo más cercano a los 14 m de la línea (bldI, track.js): entre él y la recta no puede quedar ninguna columna ni parasol. A lo largo, PA y PB
     son los bordes de ese frente libre; corre() lleva un apoyo al borde más cercano y trozos() corta una pieza corrida */
  bp=PL.box.filter(q=>q.j>1&&q.j<PL.box.length-2).reduce((a,q)=>Math.abs(q.b-14)<Math.abs(a.b-14)?q:a).b-2.5,PA=bp-8.4,PB=bp+8.4,corre=b=>b>PA&&b<PB?(b<bp?PA:PB):b,trozos=(p,q)=>[[p,Math.min(q,PA)],[Math.max(p,PB),q]].filter(([x,y])=>y-x>.3),
  est=(b0,b1,d)=>{const n=Math.max(1,Math.round((b1-b0)/d));return Array.from({length:n+1},(_,i)=>b0+(b1-b0)*i/n)},{c=0xf1f2f3,b:cb=0xdfe1e3,fr=0x2b2e34,co=0xd3d7da}=q,
  bloque=(k,h,b0,b1,l0,l1,y0,y1,kt,ht)=>{const v=[[b0,l0],[b1,l0],[b1,l1],[b0,l1]],a=v.map(([b,l])=>P(b,l,y0)),d=v.map(([b,l])=>P(b,l,y1));for(let i=0;i<4;i++)K.q(k,h,a[i],a[(i+1)%4],d[(i+1)%4],d[i],k==='v'?6:4,k==='v'?3.6:4);K.q(kt||'l',ht??h,d[0],d[1],d[2],d[3]);K.q('l',ht??h,a[3],a[2],a[1],a[0])};
 if(tipo==='visera'){// losa fina que flota sobre el segundo piso: h0 altura del frente, h1 del fondo, on ondulación a lo largo, l0 vuelo al frente
  const{h0=14.6,h1=13.4,l0=-1.2,l1=13,on=0,gr=.34,pa=6.5,tr=0,luz=0}=q,X=est(M0-4,M1+4,pa),n=X.length-1,y=(t,w)=>lerp(h0,h1,w)+on*Math.sin(t*Math.PI)*(1-w*.6)+(q.cu||0)*4*w*(w-1),W5=[0,.25,.5,.75,1],G=k=>X.map((b,i)=>W5.map(w=>P(b,lerp(l0,l1,w),y(i/n,w)+k)));const A=G(gr),B=G(0);K.malla('m',c,A,4,4);K.malla('d',cb,B,4,4);for(let i=0;i<n;i++){K.q(luz&&o.night?'e':'l',luz&&o.night?luz:fr,B[i][0],B[i+1][0],A[i+1][0],A[i][0]);K.q('l',fr,B[i][4],B[i+1][4],A[i+1][4],A[i][4])}for(const i of[0,n])for(let j=0;j<4;j++)K.q('l',fr,B[i][j],B[i][j+1],A[i][j+1],A[i][j]);
  for(let i=1;i<n;i+=2){const b=X[i],t=i/n;for(const e of tr?[-2.4,2.4]:[0]){K.vara(co,P(corre(b),2.9,7.4),P(corre(b+e),l0+2.2,y(t,.16)),.13);K.vara(co,P(b,11.2,7.4),P(b+e,l1-1.4,y(t,.9)),.13)}}
 }else if(tipo==='marcos'){// pórticos altos con un prisma vidriado adentro
  const X=est(M0,M1,6.5),n=X.length-1,h=q.h||15.4;for(let i=0;i<=n;i++){const b=X[i];for(const l of[1.2,11.8])if(l>2)K.vara(c,P(b,l,7.3),P(b,l,h),.2);else K.vara(c,P(corre(b),l,7.3),P(corre(b),l,h),.2);K.vara(c,P(b,1,h),P(b,12,h),.2);if(i<n)for(const l of[1.2,11.8])K.vara(c,P(b,l,h),P(X[i+1],l,h),.2)}bloque('v',0xffffff,M0+.3,M1-.3,2.2,11.2,11.5,h-.5,'m',cb);for(let i=0;i<n;i+=1)K.vara(c,P(X[i],1.2,h),P(X[i+1],11.8,h),.07)
 }else if(tipo==='aguas'){// techo a dos aguas de punta a punta
  const X=est(M0-1,M1+1,6.5),h=q.h||15.2,G=[-.2,3.6,7.3,11,12.8],Y=l=>11.7+(h-11.7)*(1-Math.abs(l-6.3)/6.6);K.malla('m',c,X.map(b=>G.map(l=>P(b,l,Y(l)+.25))),4,4,false);K.malla('d',cb,X.map(b=>G.map(l=>P(b,l,Y(l)))),4,4,false);for(const b of[X[0]+.6,X[X.length-1]-.6])K.q('m',cb,P(b,.4,11.5),P(b,12.2,11.5),P(b,6.3,h-.1),P(b,6.3,h-.1));for(let i=0;i<X.length-1;i++)K.q('l',fr,P(X[i],-.2,Y(-.2)-.12),P(X[i+1],-.2,Y(-.2)-.12),P(X[i+1],-.2,Y(-.2)+.3),P(X[i],-.2,Y(-.2)+.3))
 }else if(tipo==='toldos'){// carpas blancas en punta
  const n=Math.max(3,Math.round((M1-M0)/12)),m=(M1-M0)/n;for(let i=0;i<n;i++){const b0=M0+m*i,bc=b0+m/2,l0=1.6,l1=12.4,lc=7,G=[];for(let a=0;a<=12;a++){const t=a/12*Math.PI*2,x=Math.cos(t),z=Math.sin(t),s=1/Math.max(Math.abs(x),Math.abs(z)),R=[];for(let j=0;j<=4;j++){const r=j/4;R.push(P(bc+x*s*r*m*.5,lc+z*s*r*(l1-l0)*.5,12.5+4.6*Math.pow(1-r,1.9)-.5*r*(1-Math.abs(Math.abs(x*s)-Math.abs(z*s)))))}G.push(R)}K.malla('t',c,G,8,8);for(const b of[b0,b0+m])for(const l of[l0,l1])K.vara(co,P(l<2?corre(b):b,l,7.3),P(b,l,12.5),.09)}
 }else if(tipo==='aletas'){// parasoles horizontales de punta a punta, sobre las dos plantas
  const X=est(B0+.5,B1-.5,13),Z=est(M0-1.5,M1+1.5,13);for(const[V,h,l0,l1]of[[X,6.72,-1.7,.1],[X,7.42,-1.7,.1],[Z,9,1.6,3.5],[Z,10.3,1.6,3.5],[Z,11.6,1,12.6],[Z,12.9,1.6,3.2]])for(let i=0;i<V.length-1;i++)for(const[p,r]of h>8&&h<11?trozos(V[i],V[i+1]):[[V[i],V[i+1]]])bloque('l',c,p,r,l0,l1,h,h+.22);for(const b of[...Z,PA,PB])if(b<=PA||b>=PB)K.vara(c,P(b,2,7.4),P(b,2,13.1),.09);
  if(q.ov){const b=(M0+M1)/2-22;for(let i=0;i<20;i++){const t=i/20*Math.PI*2,u=(i+1)/20*Math.PI*2;K.q('v',0x9fb4c4,P(b,1.55,10.6),P(b+Math.cos(t)*9,1.55,10.6+Math.sin(t)*2),P(b+Math.cos(u)*9,1.55,10.6+Math.sin(u)*2),P(b,1.55,10.6))}}
 }else if(tipo==='cinta'){// banda que ondula por encima del segundo piso
  const X=est(M0-9,M1+9,4),n=X.length-1,y=t=>12.9+1.5*Math.sin(t*Math.PI*4+.6),z=t=>1.2+1.5*Math.sin(t*Math.PI*4-.5);K.malla('m',c,X.map((b,i)=>[P(b,z(i/n)+.5,11.3-.4*Math.sin(i/n*Math.PI*4)),P(b,z(i/n),(11.3+y(i/n))/2),P(b,z(i/n)+.6,y(i/n)),P(b,7,y(i/n)+.5),P(b,12.6,12.3)]),4,4);K.malla('d',cb,X.map((b,i)=>[P(b,z(i/n)+.55,11.25-.4*Math.sin(i/n*Math.PI*4)),P(b,12.6,12)]),4,4);for(const b of[X[0],X[1],X[n-1],X[n]])K.vara(co,P(b,3,7.4),P(b,3,12),.14)
 }else if(tipo==='cajas'){// volúmenes vidriados que asoman en las puntas y al medio
  for(const[b,w]of[[M0-6,12],[(M0+M1)/2-30,13],[M1+5.6,12]]){bloque('v',0xffffff,b-w/2,b+w/2,-1.6,8,7.45,12.9,'m',fr);for(const e of[-w/2,-w/6,w/6,w/2])for(const l of[-1.65,8.05])K.vara(fr,P(b+e,l,7.4),P(b+e,l,13),.13);for(const h of[7.5,10.2,13])for(const l of[-1.65,8.05])K.vara(fr,P(b-w/2,l,h),P(b+w/2,l,h),.13);for(const e of[-w/2,w/2])K.vara(co,P(b+e,-1.4,.05),P(b+e,-1.4,7.4),.16)}
 }
 if(q.to){// torre de control vidriada en una punta del edificio
  const h=q.to,b=q.tb?B0-6.5:B1+6.5,ct=q.ct||c;bloque('c',ct,b-3.4,b+3.4,2.2,9.4,-.3,h);for(let y=4;y<h-3;y+=3.6)bloque('v',0xffffff,b-2.7,b+2.7,2.05,2.4,y,y+2);bloque('v',0xffffff,b-4.6,b+4.6,.8,10.6,h,h+3.4,'l',fr);bloque('l',fr,b-5.1,b+5.1,.3,11.1,h+3.4,h+3.8);bloque('l',ct,b-4.9,b+4.9,.5,10.9,h-.35,h);K.vara(co,P(b,6,h+3.8),P(b,6,h+11),.09);const p=PL.at(b,PL.fa+6);o.excl.push([p.x,p.z,8])}}
const LUGR={spa:['marcos',{cb:0x8f959b}],ricard:['aletas',{ov:1}],melbourne:['cajas',{fr:0x2b3440}],monza:['visera',{c:0xe9e6dc,fr:0x2f6b3c,h0:14,h1:13}],interlagos:['toldos'],mexico:['visera',{on:2.2,cu:.7,tr:1}],montmelo:['visera',{h0:15.2,h1:14.4,cu:1.1,tr:1,b:0xa79a88}],sepang:['visera',{c:0xefe6cf,b:0xd9cfb6,fr:0x2f7d6a,h0:14.6,h1:14.6,cu:-.6,to:19}],lusail:['visera',{h0:15,h1:14,fr:0x7a2242,on:1,luz:0xfff0d6,l0:-3}],hockenheim:['aguas',{c:0x9aa0a6,fr:0x1f4f9c}],spielberg:['visera',{c:0x33373d,b:0x565b62,fr:0x24272c,h0:16.4,h1:12.6,l0:-2.4,co:0x3a3e44}],mogyorod:['cinta'],zandvoort:['cajas',{fr:0x22262b,c:0x3a3f46}],mugello:['visera',{fr:0xb01f18,h0:15,h1:13.4,co:0xb01f18,tr:1}],misano:['aletas',{to:18}],imola:['visera',{c:0xd9d4c8,fr:0xb23a2f,h0:13.4,h1:13,to:27,ct:0xe9e5da}],madrid:['visera',{h0:15.4,h1:13.6,fr:0xc42a20,tr:1}],montreal:['visera',{c:0x3a3e44,b:0xb08a5e,fr:0x2b2e34,h0:15.6,h1:12.8,tr:1,l0:-2}],austin:['visera',{c:0xe6e8ea,fr:0xc42a20,h0:14.8,h1:14,cu:.6}],suzuka:['aletas',{fr:0xc42a20}],miami:['visera',{c:0xf3f4f4,b:0xbfe3df,fr:0x2fa7a0,h0:14.8,h1:14.4,on:1.4}],vegas:['visera',{c:0x24272c,b:0x3a3e44,fr:0xd8301f,h0:15,h1:14.6,luz:0xff4a34,l0:-3}],singapur:['cinta',{c:0xf3f4f5}],abudhabi:['visera',{c:0xeae5da,b:0xd8d0c0,fr:0x3f7fae,h0:15.2,h1:13.8,on:1.6,luz:0x9fd4ff}],baku:['aguas',{c:0xc9b792,b:0xb8a682,fr:0x6e5a3a}],vallelunga:['aletas']};

function lugArma(o){const id=o.T.id;if(o.T.type!=='f')return null;const K=lugKit(o),n0=o.excl.length;for(const p of LUGP[id]||[])lugPuente(K,o,p);for(const v of LUGV[id]||[])lugViad(K,o,v);if(LUG[id])LUG[id](K,o);if(LUGR[id])lugRemate(K,o,LUGR[id]);const tec=LUGT[id]||{},ab=LUGA[id];
 return{K,propio:i=>!!tec[i],abierta:i=>ab==='todas'||!!ab&&ab.includes(i),techo:(i,s)=>{if(tec[i])tec[i](K,s,o)},fin:()=>K.fin(),n:o.excl.length-n0}}
