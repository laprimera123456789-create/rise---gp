'use strict';
/* ================= piezas =================
   Qué se rompe en un choque y qué larga cada material cuando roza.
   - Fórmulas: alerón y trompa de fibra de carbono. El carbono no se abolla: se quiebra en seco, con el borde deshilachado, y suelta astillas y polvo
     negro. Se va la punta del lado golpeado; con un golpe más fuerte, el alerón entero; y de frente contra el muro, también la trompa.
   - Karting: el reglamento pide plásticos que no se astillen. La trompa se corre en sus soportes y, con un golpe fuerte, se sale entera.
   - Las ruedas no salen volando: van atadas al chasis con cables. Quedan dobladas y ese rincón del auto se arrastra.
   - Chispa saca solo el metal duro: los patines del piso, las llantas de magnesio y los brazos de acero. La goma deja humo y una raya negra en la
     pared; el carbono, el plástico y el aluminio no largan ninguna.
   Los trozos se cortan al cargar del mismo modelo que se ve entero, así que cada uno vuela, pega y queda apoyado con su forma real. */

/* ---------- qué es cada auto ----------
   n: cuánta chispa saca el piso y de qué tipo (t: 1 titanio, casi blanca; 0 acero, naranja); ll: llanta de magnesio, que también chispea.
   Mundial: patines de titanio. F2 y F3: tabla con bulones de acero. Regional y F4: tabla de madera con un refuerzo chico adelante, y llantas de
   aluminio, que no largan chispa. */
const PZM={fm:{n:1,t:1,ll:1},f2:{n:.5,t:0,ll:1},f3:{n:.5,t:0,ll:1},freg:{n:.25,t:0,ll:0},f4:{n:.25,t:0,ll:0}},PZM0={n:0,t:0,ll:0};
const pzM=k=>PZM[CATS[k.ci].id]||PZM0;
// contra qué roza: 0 cubiertas, 1 guardarraíl, 2 hormigón. s: lado (+1 derecha)
function pzMuro(i,s){const P=trk.pit;if(P&&s===P.s&&(i>=trk.N-P.n||i<P.nf))return 2;if(trk.tcu&&trk.tcu[s>0?0:1][i])return 0;return trk.T.urb&&!trk.T.riel?2:1}

/* ---------- cortar el modelo ---------- */
const pzR=s=>{let x=(s*48271+11)%2147483647||7;return()=>(x=x*16807%2147483647)/2147483647};
// una geometría como lista de vértices sueltos, cada uno con todos sus datos seguidos (posición, normal, color…)
function pzLee(g0){const g=g0.index?g0.toNonIndexed():g0,A=g.attributes,at=[];let S=0;for(const k in A){const a=A[k];at.push({k,z:a.itemSize,o:S,nz:a.normalized,C:a.array.constructor,a:a.array});S+=a.itemSize}
 const n=A.position.count,V=new Array(n);for(let i=0;i<n;i++){const v=new Array(S);for(const q of at)for(let j=0;j<q.z;j++)v[q.o+j]=q.a[i*q.z+j];V[i]=v}
 for(const q of at)delete q.a;return{at,S,V,n,o:at.find(q=>q.k==='position').o}}
const pzVacia=()=>({at:['position','normal','color'].map((k,i)=>({k,z:3,o:i*3,nz:false,C:Float32Array})),S:9,V:[],n:0,o:0});
function pzHace(q,L){const g=new THREE.BufferGeometry(),n=L.length;for(const a of q.at){const A=new a.C(n*a.z);for(let i=0;i<n;i++)for(let j=0;j<a.z;j++)A[i*a.z+j]=L[i][a.o+j];g.setAttribute(a.k,new THREE.BufferAttribute(A,a.z,a.nz))}return g}
// piezas del modelo que no se tocan entre sí: t los triángulos y b la caja [x0,x1,y0,y1,z0,z1]
function pzGrupos(q){const n=q.n/3,o=q.o,par=new Int32Array(n).map((_,i)=>i),fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},vk=new Map(),G=new Map();
 for(let t=0;t<n;t++)for(let v=0;v<3;v++){const p=q.V[t*3+v],y=(Math.round(p[o]*2e3)+8192)*268435456+(Math.round(p[o+1]*2e3)+8192)*16384+Math.round(p[o+2]*2e3)+8192,u=vk.get(y);if(u===undefined)vk.set(y,t);else{const a=fd(u),b=fd(t);if(a!==b)par[a]=b}}
 for(let t=0;t<n;t++){const r=fd(t);let c=G.get(r);if(!c)G.set(r,c={t:[],b:[9,-9,9,-9,9,-9]});c.t.push(t);for(let v=0;v<3;v++){const p=q.V[t*3+v];for(let j=0;j<3;j++){const x=p[o+j];if(x<c.b[j*2])c.b[j*2]=x;if(x>c.b[j*2+1])c.b[j*2+1]=x}}}
 return[...G.values()]}
// corta un polígono: los vértices con s<0, los demás y los puntos del corte
function pzParte(P,s){const A=[],B=[],C=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],u=s(a),v=s(b);(u<0?A:B).push(a);if(u<0!==v<0){const f=u/(u-v),m=a.map((x,j)=>x+(b[j]-x)*f);A.push(m);B.push(m);C.push(m)}}return[A,B,C]}
/* un trozo: g sus mallas, c el centro de masa, V los puntos con los que puede apoyarse (los extremos de verdad en 26 direcciones), n su eje fino,
   I la inversa de la inercia por kilo y kd lo que lo frena el aire. Una placa de carbono pesa tan poco que a 250 km/h se para en unos metros */
function pzDato(g,kd){let A=0;const c=[0,0,0],P=[],b=[0,0,0],V=[],ya=new Set();
 for(const k in g){const a=g[k].attributes.position,ix=g[k].index,n=ix?ix.count:a.count;for(let i=0;i<n;i+=3){const T=[];for(let j=0;j<3;j++){const t=ix?ix.getX(i+j):i+j;T.push([a.getX(t),a.getY(t),a.getZ(t)])}
  const[p,q,r]=T,ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=r[0]-p[0],vy=r[1]-p[1],vz=r[2]-p[2],s=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);A+=s;for(let j=0;j<3;j++)c[j]+=s*(p[j]+q[j]+r[j])/3;P.push(p,q,r)}}
 for(let j=0;j<3;j++)c[j]/=A||1;let R=0;for(const p of P){let d=0;for(let j=0;j<3;j++){const x=Math.abs(p[j]-c[j]);if(x>b[j])b[j]=x;d+=x*x}if(d>R)R=d}
 for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){if(!x&&!y&&!z)continue;let m=-1e9,w=0;for(let i=0;i<P.length;i++){const p=P[i],d=x*(p[0]-c[0])/b[0]+y*(p[1]-c[1])/b[1]+z*(p[2]-c[2])/b[2];if(d>m){m=d;w=i}}if(ya.has(w))continue;ya.add(w);const p=P[w];V.push(p[0]-c[0],p[1]-c[1],p[2]-c[2])}
 const q=b.map(x=>Math.max(.03,x*.8)**2);return{g,c,b,V:new Float32Array(V),r:Math.sqrt(R),kd,n:b.indexOf(Math.min(...b)),I:[3/(q[1]+q[2]),3/(q[0]+q[2]),3/(q[0]+q[1])]}}
/* El alerón se parte de cada lado en dos lugares: cerca de la punta (se va la deriva con el final de los flaps) y a media ala. Los vértices van una sola vez a la
   placa (q); cada combinación es nada más que otra lista de índices, así el auto roto se dibuja con las mismas llamadas que el entero.
   N trompa · M soportes arrancados · C centro · de cada lado (L izquierda, R derecha): i la mitad de adentro, e la deriva, y el carbono a la vista de cada corte:
   0 el del centro, 1 el de la mitad suelta, 2 el de la punta, 3 el de la deriva suelta
   f: los trozos que vuelan (L y R media ala con su deriva; Li y Ri sin ella; Le y Re la deriva sola; C el centro; N la trompa; A el flap de atrás; en karting F la trompa plástica) */
const PZO=['N','M','C','L0','L1','L2','L3','Li','Le','R0','R1','R2','R3','Ri','Re'],PZFR={L:[['Li','Le','L1'],.085],Li:[['Li','L1','L2'],.08],Le:[['Le','L3'],.12],R:[['Ri','Re','R1'],.085],Ri:[['Ri','R1','R2'],.08],Re:[['Re','R3'],.12],C:[['C','L0','R0'],.06],N:[['N','M'],.034]};
function pzJunta(Z,L){const g={};for(const k in Z.q){const{g:b,r,n}=Z.q[k];let c=0;for(const t of L)if(r[t])c+=r[t][1];if(!c)continue;const a=new(n>65535?Uint32Array:Uint16Array)(c);let j=0;for(const t of L)if(r[t])for(let i=r[t][0],e=i+r[t][1];i<e;i++)a[j++]=i;
 const o=g[k]=new THREE.BufferGeometry();for(const x in b.attributes)o.setAttribute(x,b.attributes[x]);o.setIndex(new THREE.BufferAttribute(a,1));o.boundingSphere=b.boundingSphere;o.userData.keep=true}return g}
function pzaArma(T){if(T._pz)return T._pz;const Z=T._pz={q:{},f:{}};if(T.type==='kart')return pzaArmaK(T,Z);if(T.flap&&Object.keys(T.flap).length)Z.f.A=pzDato(T.flap,.1);if(!T.nose||!Object.keys(T.nose).length)return Z;
 const q={},rn=pzR(7);let xm=0;for(const k in T.nose){const a=q[k]=pzLee(T.nose[k]);for(const v of a.V)xm=Math.max(xm,Math.abs(v[a.o]))}if(!q.carbon)q.carbon=pzVacia();
 // la deriva se corta donde se levanta la chapa vertical (en algunos modelos el alerón sigue un poco más hacia afuera)
 const al=new Float32Array(25);for(const k in q)for(const v of q[k].V){const i=Math.min(24,Math.abs(v[q[k].o])/xm*25|0);if(v[q[k].o+1]>al[i])al[i]=v[q[k].o+1]}let iD=13;while(iD<24&&al[iD]<.3)iD++;
 const P={},XC=xm*.43,XD=xm*Math.min(.9,iD/25-.01),DZ=.02,pon=(t,k,...v)=>{const o=P[t]||(P[t]={});(o[k]||(o[k]=[])).push(...v)},ab=(t,k,p)=>{for(let i=2;i<p.length;i++)pon(t,k,p[0],p[i-1],p[i])},Q=q.carbon,nO=(Q.at.find(a=>a.k==='normal')||{}).o,cO=Q.at.find(a=>a.k==='color'),
  // carbono a la vista: el relleno del corte y las fibras. De los dos lados, porque se ve desde cualquiera
  vt=(x,y,z,n,c)=>{const v=new Array(Q.S).fill(0);v[Q.o]=x;v[Q.o+1]=y;v[Q.o+2]=z;if(nO!==undefined){v[nO]=n[0];v[nO+1]=n[1];v[nO+2]=n[2]}if(cO)for(let j=0;j<cO.z;j++)v[cO.o+j]=j>2?1:c;return v},
  pla=(t,a,b,c,n,co)=>{const m=n.map(x=>-x);pon(t,'carbon',vt(...a,n,co),vt(...b,n,co),vt(...c,n,co),vt(...a,m,co),vt(...c,m,co),vt(...b,m,co))},
  // corta un polígono por la línea quebrada G: lo de adentro y lo de afuera (sd: 1 izquierda, -1 derecha)
  tajo=(p,G,sd,o)=>{const{X,z0,h,s,m}=G,I=[],O=[];let x0=9,x1=-9,a0=9,a1=-9;for(const v of p){const x=sd*v[o],z=v[o+2];if(x<x0)x0=x;if(x>x1)x1=x;if(z<a0)a0=z;if(z>a1)a1=z}
   if(x1<X-m)return[[p],O];if(x0>X+m)return[I,[p]];
   for(let i=Math.floor((a0-z0)/DZ),e=Math.floor((a1-z0)/DZ);i<=e;i++){const u=z0+i*DZ,w=u+DZ;let r=p;if(a0<u)r=pzParte(r,v=>u-v[o+2])[0];if(a1>=w)r=pzParte(r,v=>v[o+2]-w)[0];if(r.length<3)continue;
    const f=(h[i+1]-h[i])/DZ,g=h[i]-f*u,[D,E,M]=pzParte(r,v=>sd*v[o]-g-f*v[o+2]);if(D.length>2)I.push(D);if(E.length>2)O.push(E);if(M.length===2)s.push(M.map(v=>[v[o],v[o+1],v[o+2]]))}
   return[I,O]};
 for(const k in q){const a=q[k],o=a.o;for(const c of pzGrupos(a)){const mx=Math.max(-c.b[0],c.b[1]),V=t=>[a.V[t*3],a.V[t*3+1],a.V[t*3+2]];
  if(mx<.27||c.b[4]<T.noseZ+.06&&mx<.5){for(const t of c.t)pon('N',k,...V(t));
   // los soportes del alerón: cuando se va, queda la punta arrancada
   if(c.t.length<110&&c.b[3]-c.b[2]<.24&&c.b[2]<.24)for(const t of c.t)for(const v of V(t))if(v[o+1]<c.b[2]+.012&&rn()<.3){const l=.008+rn()*.035,x=v[o],y=v[o+1],z=v[o+2];pla('M',[x-.004,y+.006,z-.005],[x+.004,y+.006,z+.006],[x+(rn()-.5)*.03,y-l,z+(rn()-.5)*.03],[rn()-.5,0,1],.5+rn())}continue}
  // cada capa (plano, flaps) se parte en otro lugar y con otro dibujo: un zigzag de dos centímetros sobre una línea inclinada
  const J=[0,1].map(()=>[XC,XD].map((X,w)=>{const h=[],A=(rn()-.5)*(w?.03:.1),B=(rn()-.5)*(w?.2:.5),zc=(c.b[4]+c.b[5])/2,z0=c.b[4]-DZ;for(let i=0,n=Math.ceil((c.b[5]-z0)/DZ)+2;i<=n;i++)h.push(X+A+B*(z0+i*DZ-zc)+(rn()-.5)*(w?.035:.05));return{X,z0,h,s:[],m:w?.1:.16}}));
  for(const t of c.t){let L=[V(t)];for(let j=0;j<2;j++){const sd=j?-1:1,g=j?'R':'L',N=[];for(const p of L){const[I,O]=tajo(p,J[j][0],sd,o);N.push(...I);for(const r of O){const[y,z]=tajo(r,J[j][1],sd,o);for(const b of y)ab(g+'i',k,b);for(const b of z)ab(g+'e',k,b)}}L=N}for(const p of L)ab('C',k,p)}
  for(let j=0;j<2;j++)for(let w=0;w<2;w++){const S=J[j][w].s,sd=j?-1:1,g=j?'R':'L',lf=w?.03:.06;if(S.length<3)continue;const m=[0,0,0];for(const[u,v]of S)for(let i=0;i<3;i++)m[i]+=(u[i]+v[i])/2/S.length;
   for(const[u,v]of S)for(const[t,d]of[[g+w*2,sd],[g+(w*2+1),-sd]]){pla(t,u,v,m,[d,0,0],.3+rn()*.25);
    if(rn()<.85){const l=.006+rn()*rn()*lf,x=(u[0]+v[0])/2,y=(u[1]+v[1])/2,z=(u[2]+v[2])/2;pla(t,u,v,[x+d*l,y+(rn()-.5)*l*.7,z+(rn()-.5)*l*.9],[d*.3,.9,rn()-.5],rn()<.3?1.7:.55)}}}}}
 for(const k in q){const l=[],r={};for(const t of PZO)if(P[t]&&P[t][k]){r[t]=[l.length,P[t][k].length];for(const v of P[t][k])l.push(v)}if(!l.length)continue;const g=pzHace(q[k],l);g.computeBoundingSphere();Z.q[k]={g,r,n:l.length}}
 for(const t in PZFR)if(P[PZFR[t][0][0]])Z.f[t]=pzDato(pzJunta(Z,PZFR[t][0]),PZFR[t][1]);
 return Z}
// karting: la trompa plástica y los pontones están pegados al resto del chasis en una sola malla por color; se separan para poder correrlos
function pzaArmaK(T,Z){const P={r:{},F:{},L:{},R:{}},q={};for(const k of['paint','paint2','num','spon1','spon2'])if(T.stat[k]){const a=q[k]=pzLee(T.stat[k]);for(const c of pzGrupos(a)){const[x0,x1,,y1,z0,z1]=c.b,x=(x0+x1)/2,z=(z0+z1)/2,
  t=y1<.27&&z>T.fz*1.25&&x1-x0>.5?'F':y1<.27&&Math.abs(x)>.34&&Math.abs(z)<.3?x>0?'L':'R':'r',l=P[t][k]||(P[t][k]=[]);for(const i of c.t)l.push(a.V[i*3],a.V[i*3+1],a.V[i*3+2])}}
 const g=t=>{const r={};for(const k in P[t])r[k]=pzHace(q[k],P[t][k]);return r};Z.k=Object.keys(q);Z.q=null;Z.r=g('r');for(const t of['F','L','R'])if(Object.keys(P[t]).length)Z.f[t]=pzDato(g(t),.09);return Z}

/* ---------- el auto roto ---------- */
// mallas de un trozo con la pintura de este auto
function pzMallas(g,par,m,src){for(const k in g){const s=src.find(o=>o.name===k&&o.material)||m.b.children.find(o=>o.name===k&&o.material),o=new THREE.Mesh(g[k],s?s.material:m.M[k]||gmat(k));o.name=k;o.castShadow=o.receiveShadow=true;if(s)o.renderOrder=s.renderOrder;par.add(o)}return par}
/* cómo quedó el alerón (k.ala): lo que falta a la izquierda más tres veces lo que falta a la derecha (0 nada, 1 la deriva, 2 media ala); 9 sin alerón, 10 sin trompa */
const pzL=e=>e>8?2:e%3,pzD=e=>e>8?2:e/3|0,pzVe=e=>{if(e>9)return[];if(e>8)return['N','M'];const l=['N','C'],s=(g,n)=>n>1?l.push(g+'0'):l.push(g+'i',g+(n?'2':'e'));s('L',pzL(e));s('R',pzD(e));return l};
function pzaPon(m,e){const n=m.nose;if(!n)return;const i=n.children[0],H=m.pzH||(m.pzH={});if(e>0&&e<10&&!H[e]){const Z=pzaArma(m.T);if(Z.q){const o=H[e]=new THREE.Group();o.position.copy(i.position);o.userData.pz=1;pzMallas(pzJunta(Z,pzVe(e)),o,m,i.children);n.add(o)}}
 i.visible=e===0;for(const j in H)H[j].visible=+j===e;m.pzE=e}
// una copia de la trompa, entera (la nueva que traen los mecánicos)
function pzaEntera(o){o.children.forEach((c,i)=>{c.visible=i===0});return o}
// qué trozos se fueron entre un estado y otro
function pzaFalta(a,b){const t=[];for(const[g,f]of[['L',pzL],['R',pzD]]){const x=f(a),y=f(b);if(x<1&&y===1)t.push(g+'e');else if(x<2&&y>1)t.push(x?g+'i':g)}if(a<9&&b>8)t.push('C');if(a<10&&b>9)t.push('N');return t}
// una vez por cuadro y por auto: lo que se ve sale de los daños, así en la repetición y en una carrera retomada coincide solo
function pzaVista(k){const m=k.m,D=k.dm||DM0,rp=state==='replay'&&!PZA.mu;if(m.T.type==='kart'){pzaKart(k,m,D,rp);return}const n=m.nose;
 if(n){const a=m.pzE|0,e=k.ala|0;if(e!==a){if(rp)pzaTira(k,pzaFalta(a,e));pzaPon(m,e);smbRota(m,e)}/* lo que queda se vence hacia el lado que todavía pesa */n.visible=e<10;n.position.set(0,.22,m.T.noseZ);n.rotation.set(0,0,e<9?((pzL(e)>1)-(pzD(e)>1))*.02:0)}
 if(m.flap){const r=D.rw>=.6;if(r!==!!m.pzA){if(r&&rp)pzaTira(k,['A']);m.pzA=r}m.flap.visible=!r;m.flap.rotation.z=D.rw>=.3?.1:0}}
function pzaKart(k,m,D,rp){const f=Math.max(D.fl,D.fr),v={L:Math.max(D.rl,D.fl*.6),R:Math.max(D.rr,D.fr*.6)},on=f>=.2||v.L>=.3||v.R>=.3;let K=m.pzK;if(!on){if(K&&K.on){K.on=false;K.g.visible=false;for(const o of K.o)o.visible=true;K.e=0}return}
 if(!K){const Z=pzaArma(m.T);if(!Z.r)return;K=m.pzK={on:false,e:0,g:new THREE.Group(),o:m.b.children.filter(o=>Z.k.includes(o.name)&&o.geometry===m.T.stat[o.name]),q:{}};pzMallas(Z.r,K.g,m,K.o);
  for(const t in Z.f){const c=Z.f[t].c,g=new THREE.Group(),i=new THREE.Group();i.position.set(-c[0],-c[1],-c[2]);pzMallas(Z.f[t].g,i,m,K.o);g.add(i);g.userData.c=c;K.q[t]=g;K.g.add(g)}m.b.add(K.g)}
 if(!K.on){K.on=true;K.g.visible=true;for(const o of K.o)o.visible=false}
 const e=f>=PZKF?2:f>=.2?1:0,s=k.dmgS>0?1:-1,F=K.q.F;if(e!==K.e){if(rp&&e===2)pzaTira(k,['F']);K.e=e}
 // corrida hacia atrás y caída del lado golpeado; con el auto en marcha, tiembla
 if(F){const c=F.userData.c,a=e?.6+f:0,t=Math.min(1,Math.abs(k.vf)/22)*a*.006;F.visible=e<2;F.position.set(c[0],c[1]-.012*a,c[2]-.028*a);F.rotation.set(.05*a+t*Math.sin(raceT*61),.07*a*s,-.05*a*s+t*Math.sin(raceT*47))}
 for(const[t,q]of[['L',1],['R',-1]]){const g=K.q[t],x=v[t];if(!g)continue;const c=g.userData.c,a=x<.3?0:Math.min(1,.5+x);g.position.set(c[0]-q*.012*a,c[1]-.01*a,c[2]-.02*a);g.rotation.set(-.05*a,.05*a*q,-.09*a*q)}}

/* ---------- los trozos en el aire y en el piso ---------- */
const PZA={P:[],mu:0,ve:null,max:14,L:null};let debG=null,debA=null;
const _pzV=new THREE.Vector3(),_pzS=new THREE.Vector3(),_pzM=new THREE.Matrix4(),_pzD=new THREE.Vector3(),DEB=PZA.P;
// el choque acaba de pasar: b los daños de antes y d los de ahora (dmg.js)
const PZKF=.45;/* kart: con este daño la trompa se sale del anclaje (de 63 a 81 km/h de frente, según la dificultad) */
function pzaGolpe(k,b,d,lx,lz,v,car){const F=k.T.type!=='kart',s=lx>=0?1:-1,fa=Math.max(b.fl,b.fr),fb=Math.max(d.fl,d.fr);if(!F&&fa<.2&&fb>=.2)k.dmgS=s;if(SIM||!k.m)return;
 if(!F){if(fa<PZKF&&fb>=PZKF)pzaTira(k,['F']);return}
 const t=k.m.nose?pzaFalta(b.ala,k.ala|0):[];if(b.rw<.6&&d.rw>=.6&&k.m.flap)t.push('A');if(t.length)pzaTira(k,t);
 // contra el muro no pasa por golpeFx: las astillas y el polvo del carbono salen de acá
 if(!car&&v>4&&(lz>k.T.fz*.9||lz<k.T.rz*1.1||t.length)){const o=Math.sin(k.h),c=Math.cos(k.h);pzaAstillas(k.x+lx*c+lz*o,k.z-lx*o+lz*c,k.y||0,k.vx,k.vz,Math.min(11,2+v*.7),k.color,k.idx)}}
function pzaTira(k,L){const m=k.m,Z=pzaArma(m.T),j=karts.indexOf(k),kt=m.T.type==='kart';m.g.updateWorldMatrix(true,true);const C=m.g.matrixWorld.elements,V=Math.hypot(k.vx,k.vz),e=clamp(V/22,.35,1);
 for(const t of L){const fr=Z.f[t];if(!fr)continue;const r=pzR((j+1)*7919+t.charCodeAt(0)*131),A=t==='A',M=A?m.flap.matrixWorld:kt?m.b.matrixWorld:m.nose.children[0].matrixWorld,src=A?m.flap.children:kt?m.b.children:m.nose.children[0].children,
   // hacia afuera: la izquierda del auto es +x
   s=t[0]==='L'?1:t[0]==='R'?-1:kt?(k.dmgS>0?1:-1)*.5:(r()-.5)*.8,[f,o,u,w]={L:[.88,3.2+2.6*r(),3+3*r(),13],R:[.88,3.2+2.6*r(),3+3*r(),13],Li:[.9,2.6+2*r(),2.4+2.4*r(),11],Ri:[.9,2.6+2*r(),2.4+2.4*r(),11],Le:[.86,2.2+2.4*r(),2+3*r(),17],Re:[.86,2.2+2.4*r(),2+3*r(),17],C:[.97,1,.5+.9*r(),4],N:[.92,2,1.8+1.6*r(),6],A:[.74,2,3.6+2.6*r(),12],F:[.93,2,1+1.4*r(),5]}[t];
  pzaSuelta(k,fr,M,src,[k.vx*f+C[0]*s*o*e,u*e,k.vz*f+C[2]*s*o*e],[(r()-.5)*2*w*e,(r()-.5)*1.4*w*e,(r()-.5)*2*w*e])}}
function pzaSuelta(k,fr,M,src,v,w){if(!debG){debG=new THREE.Group();debG.userData.keep=true;debG.add(debA=APY.lote(44));scene.add(debG)}const o=new THREE.Group(),n=new THREE.Group(),c=fr.c;n.position.set(-c[0],-c[1],-c[2]);pzMallas(fr.g,n,k.m,src);o.add(n);M.decompose(_pzV,o.quaternion,_pzS);o.position.set(c[0],c[1],c[2]).applyMatrix4(M);debG.add(o);
 const p={o,fr,k,q:o.quaternion,x:o.position.x,y:o.position.y,z:o.position.z,a:v[0],b:v[1],c:v[2],u:w[0],v:w[1],w:w[2],i:k.idx,g:0,gx:0,gz:0,X:0,Z:0,mu:.42,t:0,qt:0,zz:false,kt:0,sa:false};pzaLugar(p);PZA.P.push(p);
 if(PZA.P.length>PZA.max){let i=PZA.P.findIndex(p=>!pzaVe(p));pzaSaca(i<0?0:i)}return p}
function pzaSaca(i){const p=PZA.P[i];if(debG)debG.remove(p.o);PZA.P.splice(i,1)}
// en qué parte de la pista está, qué altura tiene el piso ahí y dónde está el muro
function pzaLugar(p){const t=trk,N=t.N;for(let r=0;r<6;r++){const s=clamp(Math.round(((p.x-t.px[p.i])*t.tx[p.i]+(p.z-t.pz[p.i])*t.tz[p.i])/t.ds),-5,5);if(!s)break;p.i=(p.i+s+N)%N}
 const i=p.i,d=(p.x-t.px[i])*t.nx[i]+(p.z-t.pz[i])*t.nz[i],s=d>0?1:-1,P=t.pit,ad=Math.abs(d);let L=t.wr[s>0?0:1][i];if(P&&s===P.s&&(i>=N-P.n||i<P.nf)&&ad<P.wo+.3)L=Math.min(L,P.wo);L-=.1+p.fr.r*.35;
 if(ad>L&&p.y-p.g<6){const e=ad-L,v=(p.a*t.nx[i]+p.c*t.nz[i])*s;p.x-=t.nx[i]*s*e;p.z-=t.nz[i]*s*e;if(v>0){p.a-=t.nx[i]*s*v*1.35;p.c-=t.nz[i]*s*v*1.35;p.v+=(p.i&1?1:-1)*Math.min(6,v)}}
 p.X=p.x;p.Z=p.z;p.g=groundAt(i,p.x,p.z);[p.gx,p.gz]=t.grad(p.x,p.z,.7);p.mu=ad>t.W/2+.6?.85:.42}
function pzaPaso(p,h){const F=p.fr,q=p.q,x=q.x,y=q.y,z=q.z,w=q.w,A=1-2*(y*y+z*z),B=2*(x*y-w*z),C=2*(x*z+w*y),D=2*(x*y+w*z),E=1-2*(x*x+z*z),G=2*(y*z-w*x),H=2*(x*z-w*y),J=2*(y*z+w*x),K=1-2*(x*x+y*y);
 // el aire empuja sobre todo de plano: por eso una placa planea, se frena y cambia de rumbo mientras gira
 {const n=F.n,nx=n===0?A:n===1?B:C,ny=n===0?D:n===1?E:G,nz=n===0?H:n===1?J:K,V=Math.hypot(p.a,p.b,p.c),k=F.kd*V*h,vn=p.a*nx+p.b*ny+p.c*nz,f=1/(1+k),g=1/(1+k*.14),T=V>1?h*Math.min(240,1.6*F.kd*V*V/F.r)*vn/(V*V):0;
  p.u-=T*(p.b*nz-p.c*ny);p.v-=T*(p.c*nx-p.a*nz);p.w-=T*(p.a*ny-p.b*nx);/* el aire empuja por el borde de adelante: la placa se da vuelta sola en vez de planear derecho */p.a=p.a*g+nx*vn*(f-g);p.b=p.b*g+ny*vn*(f-g)-9.8*h;p.c=p.c*g+nz*vn*(f-g);const r=Math.exp(-h*(.35+V*F.kd*.8));p.u*=r;p.v*=r;p.w*=r}
 p.x+=p.a*h;p.y+=p.b*h;p.z+=p.c*h;
 {const X=q.x+.5*h*(p.u*w+p.v*z-p.w*y),Y=q.y+.5*h*(p.v*w+p.w*x-p.u*z),Z=q.z+.5*h*(p.w*w+p.u*y-p.v*x),W=q.w-.5*h*(p.u*x+p.v*y+p.w*z),l=1/Math.hypot(X,Y,Z,W);q.set(X*l,Y*l,Z*l,W*l)}
 const gy=p.g+p.gx*(p.x-p.X)+p.gz*(p.z-p.Z);if(p.y-gy>F.r+.02){p.qt=0;return}
 // rebote y roce en cada punto que toca, con la inercia de la pieza
 const I=F.I,a=A*A*I[0]+B*B*I[1]+C*C*I[2],b=A*D*I[0]+B*E*I[1]+C*G*I[2],c=A*H*I[0]+B*J*I[1]+C*K*I[2],d=D*D*I[0]+E*E*I[1]+G*G*I[2],e=D*H*I[0]+E*J*I[1]+G*K*I[2],f=H*H*I[0]+J*J*I[1]+K*K*I[2],V=F.V;let hu=0,tc=0;
 for(let i=0;i<V.length;i+=3){const rx=A*V[i]+B*V[i+1]+C*V[i+2],ry=D*V[i]+E*V[i+1]+G*V[i+2],rz=H*V[i]+J*V[i+1]+K*V[i+2],s=p.y+ry-gy-p.gx*rx-p.gz*rz;if(s>.004)continue;tc=1;if(-s>hu)hu=-s;
  const ux=p.a+p.v*rz-p.w*ry,uy=p.b+p.w*rx-p.u*rz,uz=p.c+p.u*ry-p.v*rx,vn=uy-p.gx*ux-p.gz*uz;if(vn>=0)continue;
  const ax=-a*rz+c*rx,ay=-b*rz+e*rx,az=-c*rz+f*rx,j=-(vn<-.8?1.3:1)*vn/(1+az*rx-ax*rz);p.b+=j;p.u+=ax*j;p.v+=ay*j;p.w+=az*j;
  const ut=Math.hypot(ux,uz);if(ut<1e-4)continue;const tx=-ux/ut,tz=-uz/ut,mx=ry*tz,my=rz*tx-rx*tz,mz=-ry*tx,bx=a*mx+b*my+c*mz,by=b*mx+d*my+e*mz,bz=c*mx+e*my+f*mz,k=1+(by*rz-bz*ry)*tx+(bx*ry-by*rx)*tz,t=Math.min(p.mu*j,ut/Math.max(.2,k));p.a+=tx*t;p.c+=tz*t;p.u+=bx*t;p.v+=by*t;p.w+=bz*t}
 if(hu>.001)p.y+=hu*.7;
 if(tc&&p.a*p.a+p.b*p.b+p.c*p.c<.05&&p.u*p.u+p.v*p.v+p.w*p.w<.5){p.qt+=h;if(p.qt>.3){p.zz=true;p.a=p.b=p.c=p.u=p.v=p.w=0;if(hu>0)p.y+=hu*.3}}else p.qt=0}
// un auto que pasa por encima lo patea
function pzaChoca(p){if(p.kt>0)return;for(const k of karts){const dx=p.x-k.x,dz=p.z-k.z;if(dx*dx+dz*dz>16||k===p.k&&p.t<.9)continue;const V=Math.hypot(k.vx,k.vz);if(V<4||p.y-p.g>.5)continue;const s=Math.sin(k.h),c=Math.cos(k.h),a=dx*s+dz*c,b=dx*c-dz*s;if(Math.abs(a)>k.T.len/2||Math.abs(b)>k.T.width/2+.08)continue;pchResto(k,p,b);
  const l=Math.sign(b)||1,f=.35+rnd()*.3;p.zz=false;p.qt=0;p.kt=.7;p.a=k.vx*f+c*l*(1+rnd()*3);p.c=k.vz*f-s*l*(1+rnd()*3);p.b=1+rnd()*2.8;p.u=(rnd()-.5)*22;p.v=(rnd()-.5)*14;p.w=(rnd()-.5)*22;
  if(k.T.type!=='kart')pzaAstillas(p.x,p.z,p.g,k.vx*.6,k.vz*.6,3,k.color,p.i);if(k===player&&state!=='replay')thud(.16,'car');return}}
const pzaVe=p=>{const dx=p.x-cam.position.x,dz=p.z-cam.position.z;return dx*dx+dz*dz<8100&&(cam.getWorldDirection(_pzD),dx*_pzD.x+dz*_pzD.z>-2)};
function pzaTick(dt){if(PZA.mu>0)PZA.mu--;const L=PZA.P;if(!L.length||!(dt>0))return;let mv=false;const n=Math.max(1,Math.ceil(dt*120-.01)),h=dt/n;
 for(let j=L.length;j--;){const p=L[j];p.t+=dt;if(p.kt>0)p.kt-=dt;pzaChoca(p);if(!p.zz){mv=true;for(let i=0;i<n;i++)pzaPaso(p,h);pzaLugar(p);p.o.position.set(p.x,p.y,p.z)}if((p.sa||p.t>200)&&!pzaVe(p)){pzaSaca(j);mv=true}}
 if(mv)pzaSombra()}
// la sombra de apoyo: lo que está pegado al piso, marcado; lo que está en el aire, más suave a medida que sube
const _pzO=new Float32Array(26*4);
function pzaSombra(){if(!debA)return;APY.abre(debA);for(const p of PZA.P){const F=p.fr,V=F.V,n=V.length/3,b=F.b,m=b[0]>=b[1]&&b[0]>=b[2]?0:b[1]>=b[2]?1:2;_pzV.set(m===0?1:0,m===1?1:0,m===2?1:0).applyQuaternion(p.q);const y=Math.abs(_pzV.y)>.92?0:Math.atan2(_pzV.x,_pzV.z),s=Math.sin(y),c=Math.cos(y);let lo=9;
  for(let i=0;i<n;i++){_pzV.set(V[i*3],V[i*3+1],V[i*3+2]).applyQuaternion(p.q);const o=i*4,h=p.y+_pzV.y-p.g-p.gx*_pzV.x-p.gz*_pzV.z;_pzO[o]=c*_pzV.x-s*_pzV.z;_pzO[o+1]=s*_pzV.x+c*_pzV.z;_pzO[o+2]=h;if(h<lo)lo=h}
  if(lo>1.8)continue;const f=Math.exp(-Math.max(0,lo)*1.7);for(const[H,w,k]of[[lo+.09,.1,.5*Math.exp(-Math.max(0,lo)*9)],[9,.24+Math.max(0,lo)*.5,.34*f]]){let a=9,e=-9,d=9,g=-9;for(let i=0;i<n;i++){const o=i*4;if(_pzO[o+2]>H)continue;const u=_pzO[o],v=_pzO[o+1];if(u<a)a=u;if(u>e)e=u;if(v<d)d=v;if(v>g)g=v}
   const u=(a+e)/2,v=(d+g)/2,X=c*u+s*v,Z=c*v-s*u;APY.pon(debA,p.x+X,p.g+.008+p.gx*X+p.gz*Z,p.z+Z,y,Math.max(.02,(e-a)/2*.92),Math.max(.02,(g-d)/2*.92),.04,w,k,p.gx,p.gz)}}APY.cierra(debA)}
function pzaLimpia(){while(PZA.P.length)pzaSaca(PZA.P.length-1);PZA.mu=3;if(debA)pzaSombra()}
// los comisarios limpian la pista: se van los trozos, pero nunca delante de los ojos del jugador
function pzaJunta(){for(const p of PZA.P)p.sa=true}
function debClear(){PZA.ve=null;PZA.P.length=0;if(debG){scene.remove(debG);debA.geometry.dispose();debA.material.dispose();debG=debA=null}murLimpia()}
// la repetición tiene sus propios trozos: los de la carrera se guardan y vuelven al salir
function pzaGuarda(){PZA.ve=PZA.P.splice(0);for(const p of PZA.ve)p.o.visible=false;PZA.mu=3;if(debA)pzaSombra()}
function pzaVuelve(){pzaLimpia();if(PZA.ve){PZA.P.push(...PZA.ve);PZA.ve=null;for(const p of PZA.P)p.o.visible=true;if(debA)pzaSombra()}}
// cortar los modelos lleva unos milisegundos: se hace en la carga
function pzaCarga(){const Y=new Set();for(const k of karts)if(!Y.has(k.m.T)){Y.add(k.m.T);pzaArma(k.m.T)}if(S.set.q<3)murArma()}

/* ---------- astillas y polvo de carbono ---------- */
function pzaAstillas(x,z,y,vx,vz,n,c1,ix){const d2=(cam.position.x-x)**2+(cam.position.z-z)**2;if(d2>14400)return;for(let j=0,m=Math.min(3,1+n*.25|0);j<m;j++)emit(x+(rnd()-.5)*.4,z+(rnd()-.5)*.4,0x242427,.35+rnd()*.5,y+.1);if(S.set.q>=3)return;const sl=trk.rel&&ix!=null?trk.SL[ix]:0,gx=sl?sl*trk.tx[ix]:0,gz=sl?sl*trk.tz[ix]:0;
 for(let j=0;j<n;j++)esquirla(x+(rnd()-.5)*.5,y+.12+rnd()*.35,z+(rnd()-.5)*.5,vx*(.55+rnd()*.35)+(rnd()-.5)*6,1.2+rnd()*3.4,vz*(.55+rnd()*.35)+(rnd()-.5)*6,.035+rnd()*rnd()*.15,rnd()<.45?c1:0x17181b,y,gx,gz)}

/* ---------- suspensión rota ----------
   Ese rincón va apoyado en el asfalto: arrastran los brazos de acero, el piso y la llanta. En el pasto o la leca no hay chispa, hay tierra */
function pzaRueda(k,dt){const D=k.dm,sp=Math.hypot(k.vx,k.vz);if(!D||sp<3||k.pitPh)return;let j=-1,m=.93;for(let i=0;i<4;i++){const v=D[DMR[i]];if(v>=m){m=v+1e-6;j=i}}if(j<0)return;
 const T=k.T,F=T.type!=='kart',lx=(j&1?-1:1)*(j<2?T.fx:T.rx||T.fx)*.84,lz=j<2?T.fz:T.rz,s=Math.sin(k.h),c=Math.cos(k.h),X=k.x+lx*c+lz*s,Z=k.z-lx*s+lz*c,g=pisoK(k,X,Z),q=S.set.q>=3?.4:1;
 if(k.off&&!k.asf){if(rnd()<dt*26*q)emit(X,Z,k.gv?0xc9b07a:0x7d6c4a,.7+rnd()*.7,g);return}
 const M=pzM(k),gx=k.gpv?k.gpv.x:0,gz=k.gpv?k.gpv.y:0,f=clamp(sp/30,.15,1)*q*(cliAgK(k)>.4?.55:1);k.arA=(k.arA||0)+(F?170:70)*f*dt;let n=Math.min(12,k.arA|0);k.arA-=k.arA|0;
 while(n-->0){const e=.4+rnd()*.5;chispa(X+(rnd()-.5)*.3,g+.03,Z+(rnd()-.5)*.3,k.vx*e+(rnd()-.5)*2.6,.3+rnd()*rnd()*3.6,k.vz*e+(rnd()-.5)*2.6,g,gx,gz,.2+rnd()*rnd()*.6,.004+rnd()*.007,0,0,M.ll&&rnd()<.5?1:0)}
 chiLuz(0,X,g+.03,Z,2.4,f*(.7+rnd()*.3)*chiLz(k)*.6,gx,gz,0,0,M.t);if(rnd()<dt*9*q)emit(X,Z,0x6d6d70,.4+rnd()*.4,g)}
const DMR=['fl','fr','rl','rr'];

/* ---------- la goma contra la pared ----------
   Deja una franja negra a la altura del eje, donde el neumático es más ancho. Va pegada a la pared dibujada, tramo por tramo */
const MUR={m:null,n:0,i:0,max:200};
function murTex(){const W=256,H=64,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),d=x.createImageData(W,H),D=d.data,r=pzR(31),fi=[],on=[];for(let j=0;j<H;j++)fi.push(.25+.75*r()*r());for(let i=0;i<7;i++)on.push([1+Math.floor(r()*6),r()*6.283,.4+r()*.6]);
 for(let i=0;i<W;i++){let l=0;for(const o of on)l+=Math.sin(i/W*6.2832*o[0]+o[1])*o[2];l=clamp(.72+l*.1,.12,1);const m=Math.sin(i/W*6.2832+on[1][1])*.035;for(let j=0;j<H;j++){const v=(j+.5)/H+m,b=Math.exp(-(((v-.5)/.24)**2)),e=Math.exp(-(((v-.22)/.035)**2))*.7+Math.exp(-(((v-.76)/.03)**2))*.55,q=(j*W+i)*4;
   D[q]=D[q+1]=D[q+2]=255;D[q+3]=255*clamp((b*fi[j]*1.15+e)*l*(.72+.4*r())-.05,0,1)}}
 x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;return t}
function murArma(){if(MUR.m)return;const M=MUR.max,g=new THREE.BufferGeometry(),ix=new Uint16Array(M*6),A=(n)=>new THREE.BufferAttribute(new Float32Array(M*4*n),n).setUsage(THREE.DynamicDrawUsage);for(let i=0;i<M;i++)ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);
 g.setAttribute('position',A(3));g.setAttribute('color',A(4));g.setAttribute('uv',A(2));g.setIndex(new THREE.BufferAttribute(ix,1));g.setDrawRange(0,0);
 MUR.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:murTex(),transparent:true,depthWrite:false,vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));MUR.m.frustumCulled=false;MUR.m.renderOrder=1;MUR.m.userData.keep=true;scene.add(MUR.m)}
function murLimpia(){MUR.n=MUR.i=0;if(MUR.m)MUR.m.geometry.setDrawRange(0,0);for(const k of karts)k.muP=null}
function murRoce(k,X,Z,nx,nz,s,F){if(S.set.q>=3||!trk.brl){k.muP=null;return}const B=trk.brl[s>0?0:1],N=trk.N;let bd=.6,x=0,z=0;for(let o=-3;o<=3;o++){const i=(k.idx+o+N)%N,j=(i+1)%N;if(!B.O[i]||!B.O[j])continue;const ax=B.X[i],az=B.Z[i],ex=B.X[j]-ax,ez=B.Z[j]-az,u=clamp(((X-ax)*ex+(Z-az)*ez)/(ex*ex+ez*ez||1),0,1),px=ax+ex*u,pz=az+ez*u,d=(px-X)**2+(pz-Z)**2;if(d<bd){bd=d;x=px;z=pz}}
 if(bd>=.6){k.muP=null;return}murArma();x+=nx*.02;z+=nz*.02;const y=groundAt(k.idx,x,z),p=k.muP;if(!p){k.muP={x,z,y,a:0,l:rnd()*4};return}const d=Math.hypot(x-p.x,z-p.z);if(d<.4)return;if(d>5){k.muP=null;return}
 const g=MUR.m.geometry,P=g.attributes.position,K=g.attributes.color,U=g.attributes.uv,i=MUR.i,a=.35+.5*F,l=p.l+d/3.4,r=k.T.fr*2,y0=.05*r,y1=.98*r;P.array.set([p.x,p.y+y0,p.z,p.x,p.y+y1,p.z,x,y+y0,z,x,y+y1,z],i*12);U.array.set([p.l,0,p.l,1,l,0,l,1],i*8);for(let j=0;j<4;j++)K.array.set([.03,.03,.032,j<2?p.a:a],i*16+j*4);
 P.needsUpdate=K.needsUpdate=U.needsUpdate=true;MUR.i=(i+1)%MUR.max;MUR.n=Math.min(MUR.max,MUR.n+1);g.setDrawRange(0,MUR.n*6);p.x=x;p.y=y;p.z=z;p.a=a;p.l=l>60?l-60:l}
