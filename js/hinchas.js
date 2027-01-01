/* hinchas.js — el público que vive la carrera.
   Las filas de las tribunas (tex/publico.jpg) son una imagen quieta de gente sentada. Entre ellos va la gente de pie que aplaude, salta y saluda: 8 personas por
   16 cuadros de un movimiento real en ciclo (tex/hinchas.webp; personajes y capturas de Microsoft Rocketbox, MIT; armada en Blender). La remera viene en verde puro
   y acá se tiñe de un color distinto para cada uno. Siempre hay algunos parados; cuando se acerca el auto del jugador se levanta casi toda la fila, y en la largada y
   la llegada, la tribuna entera. Todo el circuito sale en un solo dibujo. */
const HIN={u:{p:{value:new THREE.Vector4(0,0,.2,0)},ll:{value:0}},L:[],S:[],ok:false,tx:null,T:0,t0:0,
 v:[14.1,12,18.5,18.5,21.8,24,8.6,9.2],/* cuadros por segundo de cada fila: el movimiento va a la velocidad a la que se grabó */
 h:{0xffb06a:[.80,.20,.015],0xffcf9f:[.72,.20,.03],0xffa59a:[.50,.018,.016],0xffaca0:[.50,.018,.016],0xffaea4:[.48,.02,.018]},/* hinchadas de un solo color (LUGH, lugares.js) */
 c:[[.74,.74,.72,24],[.03,.035,.05,14],[.06,.065,.075,9],[.46,.03,.026,15],[.64,.20,.03,9],[.64,.43,.04,6],[.03,.22,.24,6],[.035,.07,.27,10],[.22,.36,.52,5],[.30,.31,.33,6]]};
function hinTex(){if(HIN.tx)return HIN.tx;const t=HIN.tx=new THREE.Texture();t.encoding=texPub.encoding;t.anisotropy=2;new THREE.ImageLoader().load('tex/hinchas.webp',im=>{t.image=im;t.needsUpdate=true;HIN.ok=true});return t}
/* los sentados tampoco están congelados: cada uno se inclina unos centímetros a su ritmo. El corrimiento es cero en el borde de la butaca y en el asiento, así no se
   corta a nadie. La misma lectura sirve para el color y para la luz propia (antes eran dos) */
function hinVivo(m){m.onBeforeCompile=sh=>{sh.uniforms.uHi=HIN.u.p;sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform vec4 uHi;\nvoid main() {')
  .replace('#include <map_fragment>',`vec4 hT;{vec2 q=vec2(vUv.x*41.,vUv.y*8.),c=floor(q),f=q-c;float r=fract(sin(dot(mod(c,vec2(41.,8.)),vec2(12.9898,78.233)))*43758.5453),a=sin(uHi.w*(.7+1.6*r)+r*47.);
   hT=mapTexelToLinear(texture2D(map,vUv+vec2(.0016*a*a*a,.0007*sin(uHi.w*(1.3+2.1*r)+r*91.))*sin(3.14159*f.x)*smoothstep(.15,.75,f.y)));}diffuseColor*=hT;`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=hT.rgb;')};m.customProgramCacheKey=()=>'hinvivo'}
function hinAbre(...M){HIN.S=[];HIN.L=[];if(typeof BND!=='undefined'){BND.P=[];BND.o=null}for(const m of M)if(m.map===texPub)hinVivo(m)}
// una tribuna: los mismos datos con los que se arma la fila de sentados (publico, track.js), para que cada uno se pare en su butaca. m: pendiente a lo largo
function hinSuma(ln,rows,rd,rh,z0,sd,lz,M4,m=0){HIN.S.push({ln,rows,rd,rh,z0,sd,lz,M4,m})}
/* el que está sentado se esconde aplastándose en su propia butaca: cada punta del rectángulo decide sola, así que nunca hay que mandarlas a un lugar común (quedaba
   una punta en la tribuna y otra lejos, y eso se veía como una línea que cruzaba la pantalla) */
/* cuántos y dónde: hay un tope por calidad, y se gasta donde se ve desde el auto (filas de abajo, tribunas cerca de la pista). px, pz: el eje de la pista */
function hinReparte(Z,px,pz){const A=[],v=new THREE.Vector3(),tope=[1300,950,600,250][S.set.q]||600;for(const s of Z){v.set(0,0,s.z0).applyMatrix4(s.M4);let d=1e9;for(let i=0;i<px.length;i+=6)d=Math.min(d,Math.hypot(px[i]-v.x,pz[i]-v.z));s.d=d;
  const n=Math.max(0,(s.ln-.7)/.4995),w=1/(1+Math.max(0,d-14)/26);s.p=[];for(let f=0;f<s.rows;f++){const e=[n,w*w/(1+f*f/30),s.p,f];A.push(e)}}
 let a=0,b=200;for(let i=0;i<24;i++){const l=(a+b)/2;let t=0;for(const e of A)t+=e[0]*Math.min(.22,l*e[1]);if(t>tope)b=l;else a=l}for(const e of A)e[2][e[3]]=Math.min(.22,a*e[1])}
function hinCierra(poner,base,tono,px,pz,tr){const Z=HIN.S;HIN.S=[];if(!Z.length)return;hinReparte(Z,px,pz);
 const r=rng(4177),sum=HIN.c.reduce((a,c)=>a+c[3],0),P=[],N=[],U=[],K=[],H=[],T=[],I=[],v=new THREE.Vector3(),n=new THREE.Vector3(),n3=new THREE.Matrix3(),to=tono&&HIN.h[tono]||null;let q=0;
 for(const s of Z){n3.getNormalMatrix(s.M4);n.set(0,.5,.866).applyMatrix3(n3).normalize();const x=s.ln/2-.35;
  for(let f=0;f<s.rows;f++){const y=s.rh*(f+1)-.02,z=s.z0-s.rd*(f+.55)+.06,u=(s.sd*.37+f*.618)%1,du=(s.ln-.7)/20.48*((f+s.sd)&1?-1:1),c=s.lz*(s.rows>1?1-.3*f/(s.rows-1):1),a=Math.min(u,u+du),b=Math.max(u,u+du);
   for(let j=Math.ceil(a*41-.5);(j+.5)/41<b;j++){if(r()>s.p[f])continue;const X=(2*((j+.5)/41-u)/du-1)*x+(r()-.5)*.08;if(Math.abs(X)>x-.2)continue;
    const e=.93+.12*r(),w=.575*e*(r()<.5?-1:1),h=2.3*e,k=Math.floor(r()*8),g=c*(.72+.18*r()),th=.06+.94*r(),ph=r(),ve=HIN.v[k]*(.92+.16*r());let t;
    if(to&&r()<.72)t=to;else{let o=r()*sum;for(const l of HIN.c){t=l;if((o-=l[3])<0)break}}
    for(const[i,l]of[[0,0],[1,0],[1,1],[0,1]]){v.set(X+(i*2-1)*w,y+l*h+s.m*X,z).applyMatrix4(s.M4);P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);U.push(i?.985:.015,1-(k+(l?.012:.994))/8);K.push(g,g,g);H.push(ph,th,l*h,ve);T.push(t[0],t[1],t[2])}
    if(w>0)I.push(q,q+1,q+2,q,q+2,q+3);else I.push(q,q+2,q+1,q,q+3,q+2);q+=4;if(typeof BND!=='undefined')BND.P.push([s,X,y+s.m*X,z,e,w<0?-1:1,k,ph,th,ve,g])}}}
 if(!q)return;const g=new THREE.BufferGeometry();for(const[k,A,s]of[['position',P,3],['normal',N,3],['uv',U,2],['color',K,3],['aH',H,4],['aT',T,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(A,s));g.setIndex(I);
 const m=base.clone();m.name='hinchas';m.map=m.emissiveMap=hinTex();m.color.set(0xffffff);if(tono)m.color.lerp(C(tono),.45);m.alphaTest=.42;
 m.onBeforeCompile=sh=>{sh.uniforms.uHi=HIN.u.p;sh.uniforms.uPl=HIN.u.ll;
  sh.vertexShader=sh.vertexShader.replace('void main() {','attribute vec4 aH;attribute vec3 aT;uniform vec4 uHi;uniform float uPl;varying vec3 vTi;\nvoid main() {{float h=fract(aH.x*7.31);/* con lluvia, piloto de plástico: en la tribuna no se abren paraguas */vTi=mix(aT,h<.5?vec3(.60,.65,.70):h<.72?vec3(.05,.15,.42):h<.88?vec3(.66,.49,.04):vec3(.42,.05,.05),uPl*step(.12,fract(aH.x*3.77)));}')
   .replace('#include <uv_vertex>','#include <uv_vertex>\n vUv.x=(uv.x+floor(mod(uHi.w*aH.w+aH.x*16.,16.)))*.0625;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n {vec2 d=(modelMatrix*vec4(position,1.)).xz-uHi.xy;float k=smoothstep(aH.y-.10,aH.y+.10,uHi.z+.82*exp(-dot(d,d)*.00019));transformed.y-=aH.z*(k<.02?1.:.45*(1.-k));}');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','varying vec3 vTi;\nvoid main() {')
   .replace('#include <map_fragment>','vec4 hT=mapTexelToLinear(texture2D(map,vUv));{float e=max(0.,hT.g-max(hT.r,hT.b));hT.g-=e;hT.rgb+=vTi*e*1.55;}diffuseColor*=hT;')
   .replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n diffuseColor.a=1.;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=hT.rgb;')};
 m.customProgramCacheKey=()=>'hinchas';const o=poner(g,m,false,true);o.frustumCulled=false;o.visible=HIN.ok;HIN.L.push(o);HIN.n=q/4;if(typeof bndCierra==='function')bndCierra(Z,poner,base,tono,tr)}
// cada cuadro: dónde está el auto, cuánto se entusiasma la tribuna y el reloj de los movimientos (en pausa, quietos)
function hinCuadro(){const L=HIN.L;if(!L.length)return;for(const o of L)o.visible=HIN.ok;if(typeof BND!=='undefined'&&BND.o)BND.o.visible=HIN.ok&&!!BND.o.userData.li;if(!player)return;const t=performance.now()*.001,dt=Math.min(.1,Math.max(0,t-HIN.t0));HIN.t0=t;if(state==='paused')return;HIN.T=(HIN.T+dt)%4096;const p=HIN.u.p.value,
 q=state==='countdown'?.55:state==='race'?(player.fin?.85:.17):state==='replay'?.25:state==='done'||state==='podium'||state==='results'?.9:.2;p.x=player.x;p.y=player.z;p.z+=(q-p.z)*(1-Math.exp(-dt*1.3));p.w=HIN.T;if(typeof CLI!=='undefined'){const l=CLI.on?Math.min(1,Math.max(0,((CLI.ll||0)-.06)/.2)):0,u=HIN.u.ll;u.value+=(l-u.value)*(1-Math.exp(-dt*.12))}}
