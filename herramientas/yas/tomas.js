// tomas.js SALIDA TOD Q [tomas] [pista] [dmg] : la parada en boxes en las mismas tomas que el video de referencia, vertical
const { boot, race, toPit, lock } = require('../cuerpo/pit.js');const fs=require('fs'),path=require('path');const [sal='y',tod='2',q='0',ts='A,B,C,D',ti='23',dmg='0']=process.argv.slice(2);
const W=+(process.env.W||450),H=+(process.env.H||800);
// cámara en ejes del box: [a lo ancho (hacia los garajes), adelante, alto], mira a [ídem], fov vertical, segundos desde que frena
const T={A:[[-3.4,-7.5,1.75],[-1.6,14,1.5],62,1.0],B:[[-1.2,7.2,2.9],[-.2,0,.6],58,1.3],C:[[3.4,5.6,2.3],[-.6,-.4,.7],58,1.7],E:[[-9,1,2.2],[2,0,1.3],60,1.2],F:[[3.3,3.6,.75],[-.4,.4,.45],46,1.2],G:[[-1.5,4.9,1.15],[.1,.4,.45],42,1.5],P:[[-5.5,-26,2.4],[-1.5,20,2.2],58,-1.2]};
(async () => { const t0=Date.now(),{ b, p } = await boot({ w: W, h: H, azar: 1 });
  await race(p,{q:+q,ti:+ti,ci:7,cfg:{tod:+tod,clima:0,laps:3}});await p.waitForFunction(()=>!window.CUE||CUE.ok,null,{timeout:60000}).catch(()=>{});
  await p.evaluate(()=>{__hide(true);window.__K=null;window.__cam=()=>{if(!__K)return;const c=CREW.list.find(c=>c.k===player);if(!c)return;const V=v=>[c.B.x+c.L.x*v[0]+c.F.x*v[1],0,c.B.y+c.L.y*v[0]+c.F.y*v[1]],A=V(__K[0]),L=V(__K[1]),y=trk.E(c.B.x,c.B.y);cam.position.set(A[0],y+__K[0][2],A[2]);cam.up.set(0,1,0);cam.lookAt(L[0],y+__K[1][2],L[2]);cam.fov=__K[2];cam.clearViewOffset&&cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld(true)}});
  await lock(p);console.log(JSON.stringify(await toPit(p,{d:120,dmg:+dmg})));
  const st=()=>p.evaluate(()=>({ph:player.pitPh,pt:player.pitT,h:player.hold,tP:window.__tP}));
  const foto=async n=>{const d=await p.evaluate(()=>{__draw=1;const d=__VT.dt;__VT.dt=.001;__vstep();__VT.dt=d;const s=R.domElement.toDataURL('image/jpeg',.92).split(',')[1];__draw=0;return s});fs.writeFileSync(path.join(__dirname,'st',`${sal}_${n}.jpg`),Buffer.from(d,'base64'));console.log(n,((Date.now()-t0)/1000).toFixed(0)+'s',JSON.stringify(await p.evaluate(()=>({q:S.set.q,d:R.info.render.calls,t:R.info.render.triangles}))))};
  const L=ts.split(',').filter(n=>T[n]).sort((a,b)=>T[a][3]-T[b][3]);let i=0;
  // corre hasta cada toma; el cero es cuando el auto queda clavado en el box
  await p.evaluate(()=>{window.__z=null;window.__paso=()=>{__vstep();if(__z===null&&player.pitPh===3)__z=raceT}});
  for(let n=0;n<1500&&i<L.length;n++){await p.evaluate(()=>__paso());const t=await p.evaluate(()=>__z===null?-boxD(player)/22:raceT-__z);while(i<L.length&&t>=T[L[i]][3]&&(T[L[i]][3]<0||await p.evaluate(()=>__z!==null))){await p.evaluate(k=>{__K=k;__vstep()},T[L[i]]);await foto(L[i]);i++}}
  if(ts.includes('D')){await p.evaluate(()=>{window.__cam=()=>{const k=player,s=Math.sin(k.h),c=Math.cos(k.h);cam.position.set(k.x-s*8.2,(k.y||0)+4.6,k.z-c*8.2);cam.up.set(0,1,0);cam.lookAt(k.x+s*9,(k.y||0)+.8,k.z+c*9);cam.fov=62;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)}});
    for(let n=0;n<900;n++){await p.evaluate(()=>__vstep());if(await p.evaluate(()=>player.pitPh!==3&&__z!==null))break}await p.evaluate(()=>{__vstep(60)});await foto('D')}
  console.log('ERR', p.errs.length, p.errs.slice(0, 3).join(' ').slice(0, 500)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 700)); process.exit(1) });
