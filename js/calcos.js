/* ============================================================
   RISE GP — calcos.js: patrocinadores inventados sobre la carrocería.
   Cada calco se proyecta sobre la chapa del auto ya cargado: se recortan los triángulos que caen dentro del rectángulo,
   así la letra sigue la curva de la pieza. Un solo dibujo por auto. Marcas propias (tex/calcos.webp), ninguna real.
   ============================================================ */
const CLC={t:null,g:new Map(),c:null};
const calTex=()=>{if(!CLC.t){const t=CLC.t=sueTex('calcos.webp',true);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=8}return CLC.t};
/* lugares por tipo de auto: [centro x, y, z (ejes del auto: +x izquierda, +z adelante), hacia dónde mira la chapa, qué lado es arriba, ancho m, puesto (0 principal, 1 segundo, 2 tercero), espejo].
   El centro se acomoda solo a la chapa de cada categoría */
const CALF=[
 [.64,.525,.02,[.98,-.1,0],[0,1,0],.80,0,1],     // costado del pontón
 [.50,.62,.02,[.05,.99,-.1],[0,0,1],.34,1,1],    // arriba del pontón: se lee desde las cámaras de atrás
 [.10,.745,-.62,[1,-.06,0],[0,1,0],.46,1,1],     // tapa del motor
 [.212,.55,1.28,[.99,0,.1],[0,1,0],.46,2,1]],    // costado de la trompa
// alerón trasero (ejes de la aleta que se abre) y alerón delantero (van con la trompa: si se rompe, se van con ella). Se leen de frente, como en la realidad
CALA=[[.31,-.025,.07,[0,.94,.34],[0,0,-1],.50,0,1]],CALT=(x,y,z,w)=>[[x,y,z,[0,.93,.37],[0,0,-1],w,1,1]],
CALG={f4:CALT(.50,.15,2.20,.38),freg:CALT(.50,.16,2.39,.38),f3:CALT(.50,.165,2.47,.38),f2:CALT(.36,.205,2.355,.30),fm:CALT(.36,.205,2.46,.30)},
// la deriva del alerón trasero, por fuera
CALD=z=>[...CALF,[.62,.868,z,[1,0,0],[0,1,0],.40,2,1]],CALP={f4:CALD(-1.74),freg:CALD(-1.83),f3:CALD(-1.92),f2:CALD(-2.02),fm:CALD(-2.13)};
// marcas de la hoja: 2 columnas x 8 filas de 512 x 128, letra blanca
const CALN=14;
// recorta la chapa una vez por modelo: queda la malla de todos los calcos, a qué lugar pertenece cada vértice y de qué parte de la pintura se apoya cada uno
/* g: '' la carrocería, 'a' la aleta trasera, 't' la trompa */
function calHace(T,ci,g=''){const L=g==='a'?CALA:g==='t'?CALG[CATS[ci].id]:CALP[CATS[ci].id],Q=g==='a'?T.flap:g==='t'?T.nose:T.stat;if(!L||!Q)return null;const id=ci+(T.lo?'l':'h')+g,tol=g?.05:.13;if(CLC.g.has(id))return CLC.g.get(id);
 const P=[],N=[],U=[],D=[],V=(a,b,c)=>new THREE.Vector3(a,b,c),pi=[];for(const k in Q)if(/^(paint|paint2|black|carb|dark|wing)/.test(k))pi.push([k,Q[k]]);
 const S=[];for(const[x,y,z,n0,u0,w,q,sm]of L)for(const s of sm?[1,-1]:[1]){const n=V(n0[0]*s,n0[1],n0[2]).normalize(),u=V(u0[0]*s,u0[1],u0[2]),r=V().crossVectors(u,n).normalize();u.crossVectors(n,r).normalize();S.push({c:V(x*s,y,z),n,r,u,w,h:w/4,q,a:null,e:9})}
 const p=[V(),V(),V()],m=[V(),V(),V()],q=V(),e=V(),f=V();
 const pasa=fn=>{for(const[k,g]of pi){const A=g.attributes.position,B=g.attributes.normal,I=g.index,t=I?I.count:A.count;for(let i=0;i<t;i+=3){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;const ix=[0,1,2].map(j=>I?I.getX(i+j):i+j);for(let j=0;j<3;j++){const v=p[j].fromBufferAttribute(A,ix[j]);if(B)m[j].fromBufferAttribute(B,ix[j]);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z)}
   let ln=null;for(const s of S){const R=s.w*.5+.05;if(x0>s.c.x+R||x1<s.c.x-R||y0>s.c.y+R||y1<s.c.y-R||z0>s.c.z+R||z1<s.c.z-R)continue;if(!ln)ln=e.subVectors(p[1],p[0]).cross(f.subVectors(p[2],p[0])).clone().normalize();let d=ln.dot(s.n);if(B)d=Math.max(d,(m[0].dot(s.n)+m[1].dot(s.n)+m[2].dot(s.n))/3);if(d<.38)continue;
    const po=[];for(let j=0;j<3;j++){q.subVectors(p[j],s.c);po.push([q.dot(s.r)/s.w+.5,q.dot(s.u)/s.h+.5,q.dot(s.n),B?m[j].x:ln.x,B?m[j].y:ln.y,B?m[j].z:ln.z])}fn(s,po,k,g,ix)}}}};
 // primero, dónde está la chapa debajo del centro de cada uno (y qué color lleva ahí)
 pasa((s,po,k,g,ix)=>{const[a,b,c]=po,de=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(de)<1e-9)return;const v=((.5-a[0])*(c[1]-a[1])-(c[0]-a[0])*(.5-a[1]))/de,w=((b[0]-a[0])*(.5-a[1])-(.5-a[0])*(b[1]-a[1]))/de;if(v<0||w<0||v+w>1)return;const d=a[2]+(b[2]-a[2])*v+(c[2]-a[2])*w;if(Math.abs(d)<Math.abs(s.e)&&Math.abs(d)<.12){s.e=d;const t=g.attributes.uv,cl=g.attributes.color,z=[1-v-w,v,w],o=[0,0,1,1,1];if(t){o[0]=o[1]=0;for(let j=0;j<3;j++){o[0]+=t.getX(ix[j])*z[j];o[1]+=t.getY(ix[j])*z[j]}}if(cl){o[2]=o[3]=o[4]=0;for(let j=0;j<3;j++){o[2]+=cl.getX(ix[j])*z[j];o[3]+=cl.getY(ix[j])*z[j];o[4]+=cl.getZ(ix[j])*z[j]}}s.a=[k,o]}});
 for(const s of S)if(s.a)s.c.addScaledVector(s.n,s.e);
 // después, el recorte
 pasa((s,po)=>{if(!s.a)return;const me=(po[0][2]+po[1][2]+po[2][2])/3;if(Math.abs(me)>tol)return;
  for(const[ax,li,sg]of[[0,0,1],[0,1,-1],[1,0,1],[1,1,-1]]){const o=[];for(let j=0;j<po.length;j++){const a=po[j],b=po[(j+1)%po.length],da=(a[ax]-li)*sg,db=(b[ax]-li)*sg;if(da>=0)o.push(a);if(da*db<0){const k=da/(da-db);o.push(a.map((v,h)=>v+(b[h]-v)*k))}}po=o;if(po.length<3)return}
  const pu=v=>{const l=Math.hypot(v[3],v[4],v[5])||1,nx=v[3]/l,ny=v[4]/l,nz=v[5]/l;q.copy(s.c).addScaledVector(s.r,(v[0]-.5)*s.w).addScaledVector(s.u,(v[1]-.5)*s.h).addScaledVector(s.n,v[2]);P.push(q.x+nx*.003,q.y+ny*.003,q.z+nz*.003);N.push(nx,ny,nz);U.push(v[0],v[1]);D.push(S.indexOf(s))};
  for(let j=1;j+1<po.length;j++){pu(po[0]);pu(po[j]);pu(po[j+1])}});
 const o=P.length?{p:new THREE.Float32BufferAttribute(P,3),n:new THREE.Float32BufferAttribute(N,3),u:U,d:D,s:S.map(s=>({q:s.q,a:s.a}))}:null;CLC.g.set(id,o);return o}
// cada equipo lleva siempre las mismas tres marcas
function calEq(c1){const h=hashS('calco'+c1),R=pzR(h),o=[];while(o.length<3){const b=Math.floor(R()*CALN);if(!o.includes(b))o.push(b)}return o}
/* la letra va blanca o negra según la pintura que tiene debajo: se lee el dibujo del auto, achicado, en ese punto */
function calPone(m,ci,c1){m.c1=c1;if(S.set.q>2||m.cal||!CALP[CATS[ci].id]||!m.T||!m.T.glb)return;const G=calHace(m.T,ci);if(!G)return;m.cal=calMalla(m,ci,c1,G,m.b);
 if(!m.T.lo){const A=m.flap&&calHace(m.T,ci,'a'),t=m.nose&&calHace(m.T,ci,'t');if(A)m.calA=calMalla(m,ci,c1,A,m.flap,m.cal.material);if(t)m.calT=calMalla(m,ci,c1,t,m.nose.children[0],m.cal.material)}
 // la marca chica que traía el modelo queda tapada por estas
 for(const c of m.b.children)if(c.name==='spon1'||c.name==='spon2')c.visible=false}
function calMalla(m,ci,c1,G,padre,mat){const mp=m.M.paint&&m.M.paint.map,im=mp&&mp.image;let px=null;if(im&&im.width){const cv=CLC.c||(CLC.c=document.createElement('canvas'));cv.width=64;cv.height=32;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,64,32);px=g.getImageData(0,0,64,32).data}
 const brs=calEq(c1),lin=v=>Math.pow(v/255,2.2),tin=G.s.map(s=>{if(!s.a)return 1;const[k,o]=s.a;let l=.02;if(/^paint/.test(k)){l=.2126*o[2]+.7152*o[3]+.0722*o[4];if(k==='paint'&&px){const w=v=>v-Math.floor(v),x=Math.min(63,w(o[0])*64|0),y=Math.min(31,(mp.flipY?1-w(o[1]):w(o[1]))*32|0),i=(y*64+x)*4;l*=.2126*lin(px[i])+.7152*lin(px[i+1])+.0722*lin(px[i+2])}if(k==='paint2'&&m.M.paint2){const c=m.M.paint2.color;l*=.2126*c.r+.7152*c.g+.0722*c.b}}return l>.30?.012:.90});
 const n=G.d.length,U=new Float32Array(n*2),K=new Float32Array(n*3);for(let i=0;i<n;i++){const s=G.s[G.d[i]],b=brs[s.q%3],co=b%2,fi=b>>1;U[i*2]=(co+.008+.984*G.u[i*2])/2;U[i*2+1]=1-(fi+1-(.03+.94*G.u[i*2+1]))/8;K[i*3]=K[i*3+1]=K[i*3+2]=tin[G.d[i]]}
 const g=new THREE.BufferGeometry();g.setAttribute('position',G.p);g.setAttribute('normal',G.n);g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('color',new THREE.BufferAttribute(K,3));
 const hi=S.set.q<3&&!m.T.lo,k=mat||new(hi?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)(Object.assign({map:calTex(),vertexColors:true,transparent:true,depthWrite:false,roughness:.34,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3},hi?{clearcoat:1,clearcoatRoughness:.04}:{})),e=new THREE.Mesh(g,k);e.name='calco';e.renderOrder=1;e.castShadow=false;e.receiveShadow=true;padre.add(e);return e}
