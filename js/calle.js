/* ================= marcas de calle =================
   Los circuitos urbanos se corren sobre avenidas: quedan las líneas de carril, las flechas y los remiendos del asfalto. Todo va en una sola malla pegada al piso.
   o: a qué distancia del medio va cada línea · l, p: largo y paso de cada trazo en tramos de 1,5 m · f: qué parte del recorrido las conserva · fl: con flechas
   re: remiendos por cada 60 m · pit: la recta de boxes es asfalto propio, sin marcas */
const CALLE={singapur:{o:[-3.4,0,3.4],l:2,p:5,f:.86,fl:1,re:.9,pit:1},monaco:{o:[0],l:2,p:4,f:.62,re:1.1},baku:{o:[-3.5,0,3.5],l:2,p:6,f:.8,fl:1,re:.7},vegas:{o:[-3.6,0,3.6],l:2,p:8,f:.86,fl:1,re:.4,pit:1}};
function calleArma(t){const c=CALLE[t.T.id];if(!c)return;const{N,ds,px,pz,nx,nz,H,k,W}=t,P=[],S=[],C=[],r=rng(t.T.id.length*613+7),L=N*ds,hw=W/2-.75;
 const pt=(s,d,y)=>{const u=((s/ds)%N+N)%N,i=u|0,f=u-i,j=(i+1)%N,q=(a,b)=>a+(b-a)*f;return[q(px[i],px[j])+q(nx[i],nx[j])*d,q(H[i],H[j])+y,q(pz[i],pz[j])+q(nz[i],nz[j])*d]};
 const tri=(V,y,o)=>{for(const[s,d]of V){P.push(...pt(s,d,y));{const i=Math.round(s/ds);S.push(d,s,1+t.los[(i%N+N)%N]*.001)};C.push(o[0],o[1],o[2])}};
 /* se corta en los mismos tramos que la pista, así copia la pendiente */const franja=(a,b,d,e,y,o)=>{for(let s=a;s<b-.01;){const n=Math.min(b,(Math.floor(s/ds+1e-4)+1)*ds);tri([[s,d],[s,e],[n,e],[s,d],[n,e],[n,d]],y,o);s=n}};
 const nada=i=>{i=(i%N+N)%N;const u=t.T.tun;return i>N-150||i<14||u&&i>u[0]*N-24&&i<u[1]*N+4||c.pit&&t.pit&&t.pit(i)}/* bajo las lámparas del túnel el piso es uno solo */,gris=.0635/.62;
 if(t.uq)for(let s=30+r()*60;s<L-20;s+=60/c.re*(.45+1.1*r())){const l=5+r()*r()*34,w=1.2+r()*2.6,d=-hw+r()*(2*hw-w),v=r()<.62?.66+.16*r():1.14+.16*r(),i=Math.round(s/ds)%N;if(nada(i)||nada(i+Math.ceil(l/ds)))continue;const a=t.asT||[1,1,1],q=a.map(x=>gris*x*v),z=a.map(x=>gris*x*.34);
  franja(s,s+l,d,d+w,.031,q);franja(s,s+l,d-.02,d+.025,.033,z);franja(s,s+l,d+w-.025,d+w+.02,.033,z);franja(s-.03,s+.03,d,d+w,.033,z);franja(s+l-.03,s+l+.03,d,d+w,.033,z)}
 const bl=32;for(let b=0;b<N;b+=bl){if(r()>c.f)continue;const g=.50+.22*r(),o=[g,g*.985,g*.95];
  for(const d of c.o){if(Math.abs(d)>hw)continue;for(let i=b-b%c.p+c.p;i<b+bl&&i+c.l<N;i+=c.p){if(nada(i)||Math.abs(k[i])>.02)continue;franja(i*ds,(i+c.l)*ds,d-.07,d+.07,.036,o)}}
  if(c.fl&&r()<.34){const i=b+6;if(i+5<N&&!nada(i)&&Math.abs(k[i])<.006){const m=c.o.map((x,q)=>[x-1.75,q]).concat([[c.o[c.o.length-1]+1.75,9]]);for(const[d]of m){if(Math.abs(d)>hw-.4)continue;const s=i*ds;franja(s,s+3,d-.085,d+.085,.036,o);tri([[s+3,d-.34],[s+3,d+.34],[s+4.7,d]],.036,o)}}}}
 if(!P.length)return;const g=new THREE.BufferGeometry(),n=P.length/3,nr=new Float32Array(n*3);for(let i=1;i<nr.length;i+=3)nr[i]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(nr,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('sm',new THREE.Float32BufferAttribute(S,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 const f=t.po(-2,-3),m=t.uq&&window.cineAsf?cineAsf(0xffffff,Object.assign({vertexColors:true},f),1):cliPiso(t.lam(0xffffff,Object.assign({vertexColors:true},f)),.6),q=t.mesh(g,m,false,true);q.renderOrder=-3;return q}
