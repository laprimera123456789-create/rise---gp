// ¿conviene ir raspando el muro? El jugador encara la curva pasado de velocidad, a fondo y doblando todo: tiempo contra el de un rival por la trazada. node pared.js PISTA CI
const { boot } = require('../cuerpo/pit.js');
(async () => { const { b, p } = await boot({ w: 480, h: 270, azar: 1 });const [pi,ci]=process.argv.slice(2);
  await p.evaluate(([pi,ci])=>{window.__draw=0;S.tut=1;window.fpsLow=9;fpsLow=9;S.set.q=3;applyQuality();startRace({mode:'race',ci:+ci,ti:typeTracks(CATS[+ci].type)[+pi],laps:3,grid:2,tod:1,clima:0,n:2,field:makeField(+ci,5).slice(0,1)})},[pi,ci]);
  await p.waitForFunction(()=>karts.length===2&&state==='countdown',null,{timeout:60000});
  const r=await p.evaluate(()=>{const N=trk.N,ds=trk.ds,kl=trk.kl,o=[];state='race';raceT=60;
    // curvas: máximos de curvatura separados
    const C=[];for(let i=0;i<N;i++){const a=Math.abs(kl[i]);if(a<.018)continue;let m=true;for(let j=-25;j<=25;j++)if(Math.abs(kl[(i+j+N)%N])>a)m=false;if(m)C.push(i)}
    const pone=(k,i,d,v)=>{k.idx=(i+N)%N;const q=k.idx,j=(q+1)%N;k.x=trk.px[q]+trk.nx[q]*d;k.z=trk.pz[q]+trk.nz[q]*d;k.h=Math.atan2(trk.tx[q],trk.tz[q]);k.vf=v;k.vx=Math.sin(k.h)*v;k.vz=Math.cos(k.h)*v;k.d=d;k.prog=q;k.lap=1;k.steer=0;k.tro=k.tv=null;golpeCero(k);dmReset(k);k.pitPh=0;k.fin=false;k.dnf=false;k.ghost=0};
    const corre=(ia,i0,i1,v,dir)=>{const k=karts.find(x=>x!==player),y=ia?k:player,z=ia?player:k;pone(z,i0+Math.round(N/2),0,0);pone(y,i0,ia?trk.lo[(i0+N)%N]:trk.lo[(i0+N)%N],v);const lim=((i1-i0)+N)%N;let t=0,m=0;const ai0=aiInput,pl0=playerInput;
      if(!ia)playerInput=()=>{const n=(y.idx+Math.round((6+y.vf*.25)/ds))%N,e=chqW(Math.atan2(trk.tx[n],trk.tz[n])-y.h);return{steer:clamp(-e*dir,-1,1),thr:1,brk:0}};const p0=y.idx;let av=0,li=y.idx;while(t<40&&av<lim){physicsStep(1/120);t+=1/120;let q=y.idx-li;if(q>N/2)q-=N;if(q<-N/2)q+=N;av+=q;li=y.idx;if(y.rozo||y.roT>0)m++;raceT+=1/120}playerInput=pl0;return{t:+t.toFixed(2),v:+(y.vf*3.6).toFixed(0),dm:+dmTotal(y).toFixed(2),tr:y.tv||y.tro?1:0}};
    for(const c of C.slice(0,12)){const i0=c-Math.round(40/ds),i1=c+Math.round(110/ds),v=karts.find(x=>x!==player).vt[(i0+N)%N];const dir=Math.sign(kl[c]);const a=corre(true,i0,i1,v,0),e=corre(false,i0,i1,v,2.5),f=corre(false,i0,i1,v,1.2);o.push(`i${c} kl${(kl[c]*1000).toFixed(0)} muros ${trk.wr[0][c].toFixed(1)}/${trk.wr[1][c].toFixed(1)} | trazada ${JSON.stringify(a)} | a fondo, paralelo al muro ${JSON.stringify(e)} | a fondo, apoyado en el muro ${JSON.stringify(f)}`)}
    return o});
  console.log(r.join('\n'));console.log('ERR', p.errs.length, p.errs.slice(0, 2).join(' ').slice(0, 300)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 500)); process.exit(1) });
