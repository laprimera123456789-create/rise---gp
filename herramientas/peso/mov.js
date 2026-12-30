// corre la vuelta con el auto manejado por la IA, sin dibujar, y mide cuadro por cuadro lo que se vería
(()=>{const HZ=window.__hz||60,SEG=window.__seg||75,W=vpW,H=vpH;const c0=window.__cam,f0=window.__form;window.__cam=null;window.__form=null;S.set.cam=window.__c??0;raceCamT=5;__draw=0;const cs=[...CINE.wet?[]:[]];
 for(const k of karts)if(k!==player){k.x+=0}
 player.ai=player.ai||{off:0,tOff:0,skill:.97};const A0=AUTOP;AUTOP=true;const dt0=__VT.dt;__VT.dt=1000/HZ;
 // los rivales, lejos, para medir el auto solo
 const N=trk.N;const v=new THREE.Vector3(),pr=(p)=>{v.copy(p).project(cam);return[(v.x*.5+.5)*986,(.5-v.y*.5)*452]};
 const L=[];const T=player.m.T,q=new THREE.Vector3();for(let i=0;i<HZ*3;i++)__vstep();
 for(let i=0;i<HZ*SEG;i++){__vstep();const k=player,m=k.m;cam.updateMatrixWorld(true);m.g.updateMatrixWorld(true);const vh=Math.atan2(k.vx,k.vz);let b=m.g.rotation.y-vh;b-=Math.round(b/6.28318530718)*6.28318530718;let cy=m.g.rotation.y-camH;cy-=Math.round(cy/6.28318530718)*6.28318530718;
  const rl=pr(q.set(T.rx,0,T.rz).applyMatrix4(m.g.matrixWorld)),rr=pr(q.set(-T.rx,0,T.rz).applyMatrix4(m.g.matrixWorld)),al=pr(q.set(0,.85,T.rz-.3).applyMatrix4(m.b.matrixWorld));
  L.push([k.vf,k.steer,b*57.2958,cy*57.2958,(k.vy||0)*57.2958,rl[0],rl[1],rr[0],rr[1],al[0],al[1],k.kerb?1:0,k.off?1:0,shake,m.b.rotation.x*57.2958,m.b.rotation.z*57.2958,m.b.position.y*100,k.gp*57.2958,k.gr*57.2958,k.gy,k.brkIn||0,k.thr||0,k.idx,k.h,k.x,k.z,cam.position.y,k.gd*100])}
 __VT.dt=dt0;AUTOP=A0;window.__cam=c0;window.__form=f0;return JSON.stringify(L.map(a=>a.map(x=>+(+x).toFixed(4))))})()
