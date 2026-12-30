/* refe.js : choque de referencia en el plano. Cuerpo rígido con zonas que se aplastan (elastoplásticas), roce contra la barrera y cuatro gomas con agarre limitado.
   Eje s a lo largo del muro, n hacia la pista; psi: ángulo del auto respecto del muro (negativo: apunta hacia él). Muro del lado derecho. */
const F1={m:800,I:1000,mu:1.75,df:1.6*.0063*800/1.75/9.81*9.81,L:1.7,w:.8,
  // [adelante, lado, rigidez N/m, tope N, cuánto se aplasta m, roce]  (derecha = lado negativo)
  P:[[2.72,-.9,2.2e5,1.4e4,.45,.25],[2.55,-.45,4e5,2.5e4,.35,.25],[2.82,0,1.6e6,1.7e5,.65,.3],[2.02,-.92,3.8e5,9e4,.42,.55],[1.7,-.95,3.8e5,9e4,.42,.55],[1.5,-.42,2.5e6,4.5e5,1,.35],[.2,-.72,1.2e6,2.6e5,1,.35],[-1.7,-.95,4.2e5,1.1e5,.42,.55],[-2.03,-.92,4.2e5,1.1e5,.42,.55],[-2.45,-.45,1.2e6,2e5,.5,.35],[-2.45,.45,1.2e6,2e5,.5,.35],[2.02,.92,3.8e5,9e4,.42,.55],[-2.03,.92,4.2e5,1.1e5,.42,.55],[2,-.22,3e6,1.1e6,9,.35],[2,.22,3e6,1.1e6,9,.35],[.3,-.5,3e6,1.1e6,9,.35],[-2.15,-.35,3e6,1.1e6,9,.35],[-2.15,.35,3e6,1.1e6,9,.35]]};
const K1={m:175,I:175*.24,mu:1.9,df:0,L:.525,w:.5,P:[[1,-.42,9e4,5e3,.12,.35],[1,0,9e4,7e3,.14,.35],[.66,-.6,1.4e5,9e3,.12,.6],[.5,-.62,1.4e5,9e3,.12,.6],[0,-.66,1.2e5,8e3,.15,.4],[-.52,-.68,1.8e5,1.2e4,.12,.6],[-.78,-.62,1.8e5,1.2e4,.12,.6],[-.86,-.3,1.8e5,1.4e4,.12,.4],[-.86,.3,1.8e5,1.4e4,.12,.4],[-.78,.62,1.8e5,1.2e4,.12,.6],[.66,.6,1.4e5,9e3,.12,.6],[.78,-.28,4e5,7e4,9,.35],[.78,.28,4e5,7e4,9,.35],[0,-.52,4e5,7e4,9,.35],[-.74,-.4,4e5,7e4,9,.4],[-.74,.4,4e5,7e4,9,.4]]};
// barrera: rígida (hormigón), guardarraíl (cede) o gomas (blanda y agarra)
const B={horm:{k:1e9,t:1e9,mu:1},riel:{k:9e5,t:1.3e5,mu:1},goma:{k:1.6e5,t:7e4,mu:1,d:.9}/* pila con cinta adelante */};
function choque(C,kmh,ang,br='horm',o={}){const b=B[br],v=kmh/3.6,th=ang*Math.PI/180,dt=5e-5;let psi=-th,vs=v*Math.cos(th),vn=-v*Math.sin(th),r=o.r||0,s=0,n;const st=C.P.map(()=>({p:0}));
  n=-Math.min(...C.P.map(q=>q[0]*Math.sin(psi)+q[1]*Math.cos(psi)))+.02;const out={},E0=.5*v*v;let t1=null,tf=0,rm=0,pk=0,toc=0,Fz0=C.m*9.81/4;
  const T=o.T||4;let next=0;const marks=[.15,.3,.6,1,2];
  for(let t=0;t<T;t+=dt){const c=Math.cos(psi),sn=Math.sin(psi);let Fs=0,Fn=0,M=0,con=false;
    for(let i=0;i<C.P.length;i++){const q=C.P[i],S=st[i];if(S.p>=q[4]+(b.d||0)*.7){/* ya se rompió: no queda nada que apoye */continue}
      const rs=q[0]*c-q[1]*sn,rn=q[0]*sn+q[1]*c,pn=n+rn,d=-pn;if(d<=S.p)continue;con=true;
      const ke=1/(1/q[2]+1/b.k),tp=Math.min(q[3],b.d?b.t*(1+(S.p/b.d)**4*6):b.t),e=d-S.p;let f=ke*e;if(f>tp){S.p=d-tp/ke;f=tp}
      const us=vs-r*rn,un=vn+r*rs;/* velocidad del punto */if(un>0)f*=un>.4?.12:.35;/* al volver devuelve poco */
      const mu=q[5]*b.mu,ff=-mu*f*Math.tanh(us/.4);Fs+=ff;Fn+=f;M+=rs*f-rn*ff}
    if(con){tf=t;pk=Math.max(pk,Fn/C.m/9.81);if(t1===null)t1=t}
    // gomas: ruedan .3 s y después van clavadas
    const V=Math.hypot(vs,vn),lock=t>(o.fr??.3),Fz=Fz0+C.df*V*V/4*Math.max(.25,Math.abs(vs*c+vn*sn)/Math.max(V,1));
    for(const a of[C.L,-C.L])for(const l of[C.w,-C.w]){const rs=a*c-l*sn,rn=a*sn+l*c,us=vs-r*rn,un=vn+r*rs,uf=us*c+un*sn,ul=-us*sn+un*c,U=Math.hypot(us,un);if(U<.05)continue;
      if(lock){const f=C.mu*.78*Fz;Fs-=f*us/U;Fn-=f*un/U;M-=f*(rs*un-rn*us)/U}
      else{const al=Math.atan2(ul,Math.abs(uf)+.3),f=-C.mu*Fz*Math.sin(1.45*Math.atan(9*al))*(Math.abs(al)>.35?.9:1);const fs=-f*sn,fn=f*c;Fs+=fs;Fn+=fn;M+=rs*fn-rn*fs}}
    vs+=Fs/C.m*dt;vn+=Fn/C.m*dt;r+=M/C.I*dt;s+=vs*dt;n+=vn*dt;psi+=r*dt;rm=Math.max(rm,Math.abs(r));
    if(next<marks.length&&t>=marks[next]){out[marks[next]]={v:Math.hypot(vs,vn)/v,a:Math.atan2(vn,vs)*57.3,w:r,psi:psi*57.3,n};next++}
    if(Math.hypot(vs,vn)<.3&&Math.abs(r)<.2){out.fin={t,psi:psi*57.3,s,n};break}}
  out.rm=rm;out.pk=pk;out.tc=tf;out.rot=st.map((q,i)=>q.p>=C.P[i][4]*.98&&i<C.P.length-5?i:-1).filter(i=>i>=0);out.pl=st.map(q=>+q.p.toFixed(2));if(!out.fin)out.fin={t:T,psi:psi*57.3,s,n};return out}
module.exports={choque,F1,K1};
if(require.main===module){const f=o=>o?`v${(o.v*100).toFixed(0)}% sale${o.a.toFixed(0)}° gira${o.w.toFixed(1)} psi${o.psi.toFixed(0)}° n${o.n.toFixed(1)}`:'-';
 for(const[nm,C,Vs]of[['Mundial',F1,[120,250]],['kart',K1,[45,90]]])for(const br of['horm','goma'])for(const V of Vs)for(const a of[8,15,25,45,70]){const o=choque(C,V,a,br);console.log(nm,br,V+'km/h',a+'°','|',f(o[.15]),'|',f(o[.6]),'|',f(o[1]),'| wmax',o.rm.toFixed(1),'g',o.pk.toFixed(0),'fin psi',o.fin.psi.toFixed(0),'s',o.fin.s.toFixed(0),'n',o.fin.n.toFixed(1),'roto',o.rot.join())}}
