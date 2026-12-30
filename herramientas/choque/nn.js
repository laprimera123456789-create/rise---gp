const { boot } = require('../cuerpo/pit.js');
(async () => { const { b, p } = await boot({ w: 480, h: 270, azar: 1 });
  const r = await p.evaluate(async () => { fpsLow = 9; S.set.q = 3; applyQuality(); S.tut = 1; startRace({ mode: 'race', ci: 7, ti: typeTracks('f')[4], laps: 3, grid: 4, tod: 1, clima: 0, field: makeField(7,5).slice(0,3) }); for(let j=0;j<200&&state!=='countdown';j++)await new Promise(r => setTimeout(r, 200));
    let a=0,b=0,mal=[];for(let i=0;i<trk.N;i++){const h=Math.atan2(trk.tx[i],trk.tz[i]),d=Math.cos(h)*trk.nx[i]-Math.sin(h)*trk.nz[i];if(d>0)a++;else{b++}}
    const i=900,k=player;k.x=trk.px[i];k.z=trk.pz[i];k.idx=i;k.h=Math.atan2(trk.tx[i],trk.tz[i]);k.vf=0;S.set.cam=0;raceCamT=5;camH=k.h;for(let j=0;j<60;j++)updCam(.1);snapCam();updCam(.016);cam.updateMatrixWorld();cam.updateProjectionMatrix();
    const P=(x,z)=>new THREE.Vector3(x,(k.y||0)+.5,z).project(cam).x.toFixed(3),h=k.h;
    return{mas:a,menos:b,izq:P(k.x+Math.cos(h)*2,k.z-Math.sin(h)*2),der:P(k.x-Math.cos(h)*2,k.z+Math.sin(h)*2),n:P(k.x+trk.nx[i]*2,k.z+trk.nz[i]*2),cx:(cam.position.x-k.x)*Math.sin(h)+(cam.position.z-k.z)*Math.cos(h),centro:P(k.x,k.z)} });
  console.log(JSON.stringify(r)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 500)); process.exit(1) });
