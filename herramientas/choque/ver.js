// tira de fotos de un choque. node ver.js CASO Q CAM SALIDA [ti ci] ; CASO: toque rival muro monta frente
const { boot, race, lock, shot } = require('../cuerpo/pit.js');const [caso='toque',q='1',cam='0',sal='x',ti='4',ci='7',cada='0.25',n='12',ag='0']=process.argv.slice(2);const fs=require('fs');
(async () => { const { b, p } = await boot({ w: 986, h: 452, azar: 1 });
  await race(p,{q:+q,ti:+ti,ci:+ci,cfg:{tod:1,clima:+ag?2:0,laps:5}});await p.evaluate(c=>{S.set.cam=c;fpsLow=9;AUTOP=true;player.ai=player.ai||{off:0,tOff:0,skill:.96};try{player.nm='ROMERO'}catch(e){}},+cam);
  await lock(p);
  const inf=await p.evaluate(([caso,ty])=>{state='race';const A=player,B=karts.find(k=>k!==A&&!k.dnf),N=trk.N,dt=1/120;
    let best=0,ini=0;{let c=0;for(let j=0;j<N*2;j++){if(Math.abs(trk.k[j%N])<.0008){c++;if(c>best){best=c;ini=j-c+1}}else c=0}}let i0=(ini+Math.round(best*.3))%N;
    // una curva rápida: la de menor curvatura entre .006 y .014
    let ic=0;for(let i=0;i<N;i++){const a=Math.abs(trk.kl[i]);if(a>(ty==='f'?.007:.02)&&a<(ty==='f'?.013:.05)&&Math.abs(trk.kl[(i+20)%N])>(ty==='f'?.006:.015)){ic=i;break}}
    const pon=(k,i,dl,v,h=0)=>{golpeCero(k);dmReset(k);k.tro=k.tv=null;i=(i+N)%N;k.idx=i;k.h=k.h0=Math.atan2(trk.tx[i],trk.tz[i])+h;k.x=k.x0=trk.px[i]+trk.nx[i]*dl;k.z=k.z0=trk.pz[i]+trk.nz[i]*dl;k.d=dl;k.vf=v;k.vx=Math.sin(k.h)*v;k.vz=Math.cos(k.h)*v;k.steer=0;k.wy=0;k.off=false;k.ghost=0;k.dnf=false;k.stk=0;k.prog=i+N*Math.max(1,k.lap||1)};
    for(const k of karts)if(k!==A&&k!==B)pon(k,i0+Math.round(N/2)+karts.indexOf(k)*9,karts.indexOf(k)%2?2.5:-2.5,30);
    const V=ty==='f'?62:24,L=A.T.len,W=A.T.width,at=(k,m)=>{k.x+=trk.tx[k.idx]*m;k.z+=trk.tz[k.idx]*m;k.x0=k.x;k.z0=k.z};window.__ev=null;
    if(caso==='toque'){const v=A.vt[ic]*.98;pon(A,ic,trk.lo[ic],v);const s=trk.lo[ic]>0?-1:1;pon(B,ic,trk.lo[ic]+s*(W+.05),v);at(B,-L*.55);B.vx-=s*trk.nx[ic]*5;B.vz-=s*trk.nz[ic]*5;B.slT=.5;window.__ev=()=>{const q=s>0?1:-1;A.wz=q*3;A.gol=.8;A.slT=.6}}
    if(caso==='rival'){pon(A,i0,0,V);pon(B,i0+Math.round(26/trk.ds),1.2,V);window.__ev=()=>{B.wz=3.2;B.yO=.35;troVa(B)}}
    if(caso==='muro'){const s=-1,g=25/57.3,w=trk.wr[1][(i0+10)%N];pon(A,i0,s*(w-V*Math.sin(g)*.45),V,-s*g);pon(B,i0+60,3,V)}
    if(caso==='frente'){const s=-1,g=70/57.3,w=trk.wr[1][(i0+3)%N];pon(A,i0,s*(w-V*Math.sin(g)*.35),V,-s*g);pon(B,i0+60,3,V)}
    if(caso==='monta'){pon(A,i0,0,V);pon(B,i0,W*.55,V+13);at(B,-L*1.25)}
    if(caso==='monto'){pon(B,i0,0,V-13);pon(A,i0,W*.55,V);at(A,-L*1.25)}
    snapCam();return{i0,ic,lo:trk.lo[ic],muro:trk.wr[1][i0]}},[caso,(+ci<3)?'k':'f']);
  if(caso==='muro'||caso==='frente')await p.evaluate(()=>{const ai0=aiInput;let t0=raceT;aiInput=k=>k===player&&raceT<t0+.7?{steer:0,thr:1,brk:0}:ai0(k)});
  if(process.env.LADO)await p.evaluate(o=>{const [quien,al,la,al2,fov]=o.split(',');const k=quien==='B'?karts.find(k=>k!==player&&!k.dnf):player;const C={x:0,z:0};window.__cam=()=>{const i=k.idx,x=k.x+trk.tx[i]*+al+trk.nx[i]*+la,z=k.z+trk.tz[i]*+al+trk.nz[i]*+la;cam.position.set(x,(k.y||0)+ +al2,z);cam.up.set(0,1,0);cam.lookAt(k.x,(k.y||0)+.5,k.z);cam.fov=+fov||42;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)};__hide(true)},process.env.LADO);
  await p.evaluate(()=>{for(let i=0;i<2;i++)__vstep();if(__ev)__ev()});
  const F=[];for(let i=0;i<+n;i++){const f=`/tmp/claude-0/s/622943549152/scratchpad/k7/choque/st/${sal}_${String(i).padStart(2,'0')}.jpg`;await shot(p,f);F.push(f);F[i]=[f,await p.evaluate(()=>({t:+raceT.toFixed(1),v:+(player.vf*3.6).toFixed(0),g:Math.round((player.yO||0)*57),e:player.tro?'tro':player.tv?'tv':player.dnf?'dnf':'',dm:+dmTotal(player).toFixed(2)}))];await p.evaluate(n=>__vstep(n),Math.round(+cada*30))}
  console.log(JSON.stringify(inf));console.log(F.map(x=>JSON.stringify(x[1])).join('\n'));console.log('ERR', p.errs.length, p.errs.slice(0, 2).join(' ').slice(0, 400)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 700)); process.exit(1) });
