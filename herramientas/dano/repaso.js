// repaso.js SALIDA CI TI Q AG [casos] : fotos de un auto roto en todas las cámaras y calidades, en un solo arranque
const { boot, race, lock, shot } = require('../cuerpo/pit.js');const path=require('path');const [sal='rp',ci='7',ti='4',q='0',ag='0',casos='']=process.argv.slice(2);
const C={ // nombre: [cámara, daño, dónde mira (adelante, a la derecha, alto, fov) o nada, calidad]
 T:[3,'ala=6;d.fw=.33',null],cab:[2,'ala=9;d.fw=.7',null],lej:[0,'ala=2;d.fw=.33;d.rl=.7',null],cer:[1,'ala=8;d.fw=.6;d.rw=.7',null],
 rued:[1,'ala=0;d.fl=.8;d.rl=.55',[3.4,-2.2,.9,40]],cola:[1,'ala=0;d.rw=.7',[-4.6,1.8,1.5,40]],trom:[1,'ala=10;d.fw=1;d.fr=.7',[4.6,1.9,1.2,42]],
 arr:[1,'ala=0',[4.4,-1.2,3.6,46]],ar2:[1,'ala=2;d.fw=.33',[4.4,-1.2,3.6,46]],ar9:[1,'ala=9;d.fw=.7',[4.4,-1.2,3.6,46]],a10:[1,'ala=10;d.fw=1',[4.4,-1.2,3.6,46]],
 q1:[1,'ala=2;d.fw=.33',[4.4,-1.9,1.1,42],1],q2:[1,'ala=2;d.fw=.33',[4.4,-1.9,1.1,42],2],q3:[1,'ala=2;d.fw=.33',[4.4,-1.9,1.1,42],3],q0:[1,'ala=2;d.fw=.33',[4.4,-1.9,1.1,42],0]};
(async () => { const { b, p } = await boot({ w: 986, h: 452, azar: 1 });
  await race(p,{q:+q,ti:+ti,ci:+ci,cfg:{tod:1,clima:+ag?2:0,laps:5,field:[]}});await lock(p);
  await p.evaluate(ag=>{state='race';AUTOP=true;fpsLow=9;player.ai=player.ai||{off:0,tOff:0,skill:.96};if(ag&&typeof CLI!=='undefined'){CLI.ll=.9;CLI.ag=.9}},+ag);
  const F=[];for(const n of(casos?casos.split(','):Object.keys(C).filter(n=>n[0]!=='a'))){const [cam_,dn,mir,cal]=C[n];
    await p.evaluate(([cam_,dn,mir,cal])=>{const k=player;S.set.cam=cam_;dmReset(k);golpeCero(k);k.tro=k.tv=null;k.dnf=false;const d=dmOf(k);(0,eval)('(function(k,d){'+dn.replace('ala=','k.ala=')+';dmFx(k)})')(k,d);if(cal!==undefined&&cal!==null&&S.set.q!==cal){S.set.q=cal;applyQualityLive()}
      window.__cam=mir?()=>{const h=k.h+(k.yO||0),s=Math.sin(h),c=Math.cos(h),X=(a,l)=>[k.x+s*a-c*l,k.z+c*a+s*l],P=X(mir[0],mir[1]),L=X(mir[0]>0?1.6:-1.4,0);cam.position.set(P[0],(k.y||0)+mir[2],P[1]);cam.up.set(0,1,0);cam.lookAt(L[0],(k.y||0)+.35,L[1]);cam.fov=mir[3];cam.clearViewOffset&&cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld(true)}:null;__hide(!!mir);if(!mir)snapCam()},[cam_,dn,mir,cal===undefined?null:cal]);
    await p.waitForTimeout(cal!==undefined?2500:150);await p.evaluate(()=>{__vstep(12)});const f=path.join(__dirname,'st',`${sal}_${String(F.length).padStart(2,'0')}.jpg`);await shot(p,f);F.push(f);
    console.log(n,JSON.stringify(await p.evaluate(()=>({q:S.set.q,ala:player.ala,pz:player.m.pzE,v:Math.round(player.vf*3.6),dmF:player.dmF,dmR:player.dmR,dibujos:R.info.render.calls}))))}
  console.log('ERR', p.errs.length, p.errs.slice(0, 3).join(' ').slice(0, 500)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 700)); process.exit(1) });
