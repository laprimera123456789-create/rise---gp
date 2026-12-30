// banco de choques: dos autos en una recta, sin dibujar. Mide qué le pasa a cada uno. node banco.js CI PISTA
const { boot } = require('../cuerpo/pit.js');const ci=+(process.argv[2]??7),pi=+(process.argv[3]??4),ag=+(process.argv[4]??0);
(async () => { const { b, p } = await boot({ w: 480, h: 270, azar: 1 });
  const r = await p.evaluate(async ([ci,pi,ag]) => { fpsLow = 9; S.set.q = 3; applyQuality(); S.tut = 1;window.__draw=0; const ty=CATS[ci].type;
    startRace({ mode: 'race', ci, ti: typeTracks(ty)[pi], laps: 3, grid: 2, tod: 1, clima: ag?2:0, n: 2 ,field:makeField(ci,5).slice(0,1)}); for(let j=0;j<200&&!(karts.length===2&&state==='countdown');j++)await new Promise(r => setTimeout(r, 200)); state = 'race';raceT=30;player.ai={off:0,tOff:0,skill:.95}; const A = player, B = karts.find(x => x !== A),dt=1/120;
    // recta más larga
    let best=0,ini=0;{let c=0;for(let j=0;j<trk.N*2;j++){if(Math.abs(trk.k[j%trk.N])<.0008){c++;if(c>best){best=c;ini=j-c+1}}else c=0}}const i0=(ini+Math.round(best*.25))%trk.N;
    const pon=(k,i,dl,v,h=0)=>{golpeCero(k);dmReset(k);k.idx=i;k.h=Math.atan2(trk.tx[i],trk.tz[i])+h;k.x=trk.px[i]+trk.nx[i]*dl;k.z=trk.pz[i]+trk.nz[i]*dl;k.d=dl;k.vf=v;const t=k.h;k.vx=Math.sin(t)*v;k.vz=Math.cos(t)*v;k.steer=0;k.wy=0;k.off=false;k.ghost=0;k.dnf=false;k.stk=0};
    const mide=(prep,seg=5)=>{prep();RC.aiRet=0;const X0=A.x,Z0=A.z,c0=trk.tx[i0],s0=trk.tz[i0],n0=trk.nx[i0],n1=trk.nz[i0],th=Math.atan2(c0,s0),TR=[[],[]];const M=[A,B].map(k=>({k,y:0,t:0,al:0,r:0,x0:k.x,z0:k.z,vm:9,tr:-1,gi:0,h0:k.h,tv:0,fin:-1,off:0}));let hmx=0;const cg0=window.__cg0||(window.__cg0=comGolpe);comGolpe=(a,b,v)=>{hmx=Math.max(hmx,v)};
      for(let n=0;n<seg*120;n++){for(const k of karts){chqGuarda(k);k.x0=k.x;k.z0=k.z;k.h0=k.h;if(k.dnf){if(!chqPaso(k,dt,CHQ0))dmPark(k,dt)}else{const inp={steer:0,thr:k===A?0:0,brk:0};let I=inp;if(n>90&&!k.tro)I=aiInput(k);if(k.__dob&&n<90)I={steer:1,thr:.6,brk:0};if(n>=90)k.__dob=0;stepKart(k,dt,I);pesoPaso(k,dt,k.vf)}}
        carContact(A,B);raceT+=dt;
        for(const m of M){const k=m.k;k.idx=locate(k);k.y=pisoEje(k);tlCheck(k,dt);wallContact(k);if(k.tro&&m.tr<0)m.tr=n*dt;if(!k.tro&&m.tr>=0&&m.fin<0){m.fin=n*dt;m.vf=k.vf;m.ang=Math.abs(chqW(k.h-m.h0))*57.3;m.dist=Math.hypot(k.x-m.x0,k.z-m.z0)}m.y=Math.max(m.y,Math.abs(k.yO||0));m.w=Math.max(m.w||0,Math.abs(k.wz||0));m.al=Math.max(m.al,chqAlto(k));m.r=Math.max(m.r,Math.abs(k.qR||0));if(k.tv)m.tv+=dt;if(k.off)m.off=1;if(n%12===0&&n<540){const u=TR[M.indexOf(m)];u.push([+((k.x-trk.px[i0])*c0+(k.z-trk.pz[i0])*s0).toFixed(2),+((k.x-trk.px[i0])*n0+(k.z-trk.pz[i0])*n1).toFixed(2),+chqW(k.h+(k.yO||0)-th).toFixed(3),+(n/120).toFixed(1)])}}}
      window.__tr=TR;
      return M.map(m=>({hit:+hmx.toFixed(1),wz:+m.w.toFixed(1),gui:+(m.y*57.3).toFixed(0),trompo:m.tr>=0?`sí ${(m.fin-m.tr).toFixed(1)}s ${m.dist?.toFixed(0)}m queda ${m.ang?.toFixed(0)}° a ${m.vf?.toFixed(1)}`:'no',alto:+(m.al*100).toFixed(0),rol:+(m.r*57.3).toFixed(0),vuelta:+m.tv.toFixed(1),dm:DMP.map(p=>+(m.k.dm[p]||0).toFixed(2)).join(' '),aband:!!m.k.dnf}))};
    const T=A.T,hl=T.len/2,L=T.len,hw=T.width/2,V=ty==='f'?70:24,out=[];
    const caso=(n,f,s)=>{const r=mide(f,s);out.push([n,r[0],r[1],n.includes('muro')?[__tr[0]]:__tr])};
    // B le pega a A
    for(const dv of [2,5,10])caso(`de atrás centrado, ${dv} m/s más`,()=>{pon(A,i0,0,V-dv);pon(B,i0,0,V);B.x-=trk.tx[i0]*(L+.3);B.z-=trk.tz[i0]*(L+.3)});
    for(const dv of [2,4,7])caso(`de atrás a la rueda trasera (medio auto corrido), ${dv} m/s más`,()=>{pon(A,i0,0,V-dv);pon(B,i0,hw*1.15,V);B.x-=trk.tx[i0]*(L*.72);B.z-=trk.tz[i0]*(L*.72)});
    for(const dv of [2,4,7])caso(`de costado a la rueda trasera, ${dv} m/s de lado`,()=>{pon(A,i0,0,V);pon(B,i0,T.width+.02,V);B.x-=trk.tx[i0]*(L*.55);B.z-=trk.tz[i0]*(L*.55);B.vx-=trk.nx[i0]*dv;B.vz-=trk.nz[i0]*dv;B.slT=.5});
    for(const dv of [2,5])caso(`de costado a la par, ${dv} m/s de lado`,()=>{pon(A,i0,0,V);pon(B,i0,T.width+.2,V);B.vx-=trk.nx[i0]*dv;B.vz-=trk.nz[i0]*dv;B.slT=.5});
    // doblando a fondo: el mismo toque en la rueda trasera
    for(const dv of [2.5,4])caso(`doblando, a la rueda trasera, ${dv} m/s`,()=>{pon(A,i0,0,V*.7);pon(B,i0,T.width+.02,V*.7);B.x-=trk.tx[i0]*(L*.55);B.z-=trk.tz[i0]*(L*.55);A.wy=B.wy=0;B.vx-=trk.nx[i0]*dv;B.vz-=trk.nz[i0]*dv;B.slT=.5;A.__dob=1},5);
    for(const a of [5,12,25,45,75])caso(`contra el muro a ${a}° y ${Math.round(V*3.6)} km/h`,()=>{const q=a/57.3;const sg=ty==='f'?-1:1,w=trk.wr[sg>0?0:1][(i0+8)%trk.N];pon(A,i0,sg*(w-L/2*Math.sin(q)-hw*Math.cos(q)-V*Math.sin(q)*.2),V,-q*sg);pon(B,(i0+(trk.N>>1))%trk.N,0,0)});
    return {V,L:T.len,A:T.width,cat:CATS[ci].id,pista:trk.T.id,W:trk.W,muro:trk.wr[0][i0],muro2:trk.wr[1][(i0+8)%trk.N],out} },[ci,pi,ag]);
  console.log(r.cat,r.pista,'v',r.V,'muro',r.muro);require('fs').writeFileSync('tr_'+ci+'.json',JSON.stringify({W:r.W,m:r.muro,m2:r.muro2,L:r.L,A:r.A,casos:r.out.map(o=>({n:o[0],a:o[3]}))}));for(const[n,a,q]of r.out){console.log('· '+n);for(const[e,x]of[['A',a],['B',q]])if(!(n.includes('muro')&&e==='B'))console.log(`   ${e} toque ${x.hit} wz ${x.wz} guiñada ${x.gui}° trompo ${x.trompo} | salto ${x.alto}cm rol ${x.rol}° | vuelta ${x.vuelta}s | daño ${x.dm}${x.aband?' ABANDONA':''}`)}
  console.log('ERR', p.errs.length, p.errs.slice(0, 2).join(' ').slice(0, 400)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 700)); process.exit(1) });
