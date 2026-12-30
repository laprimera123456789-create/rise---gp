// t pista, tod hora (0 mañana 1 día 2 atardecer 3 noche), ag agua, ll lluvia, f fracción, v km/h, l costado; form: rivales fijos respecto del jugador [adelante, costado, m/s]
module.exports = {
  // 1. gancho: rueda delantera con agua, se abre al pelotón
  gancho: { sinLente: 1, t: 'singapur', tod: 3, ag: 1, ll: .9, f: .268, v: 205, n: 112, pre: 60, form: [[-9.6, -.5], [-17.2, -.1], [-26, -1.6], [-35, -1], [-45, -2]], K: [[0, -1.75, .42, 3.5, -.55, .4, 1.1, 40], [34, -2.3, .46, 4.6, -.1, .62, .5, 43], [111, -2.3, .5, 6.9, .4, 1.0, -.8, 44]] },
  heroe: { sinLente: 1, t: 'singapur', tod: 3, ag: 1, ll: .9, f: .3087, v: 205, n: 1, pre: 45, form: [[-9.6, -.5], [-17.2, -.1], [-26, -1.6], [-35, -1], [-45, -2]], K: [[0, -2.3, .5, 7.4, .15, .95, -.7, 46], [111, -2.3, .5, 7.4, .15, .95, -.7, 46]] },
  gancho0: { sinLente: 1, t: 'spa', ag: .95, ll: .75, f: .163, v: 235, n: 112, pre: 60, form: [[-9.6, -.5], [-17.2, -.1], [-26, -1.6], [-35, -1], [-45, -2]], K: [[0, -1.75, .42, 3.5, -.55, .4, 1.1, 40], [34, -2.3, .5, 4.6, -.2, .55, .6, 42], [111, -3.7, .62, 6.6, .25, 1.0, -1.6, 44]] },
  // 2. lluvia desde atrás: luz que titila y la estela
  estela: { sinLente: 1, t: 'spa', ag: 1, ll: .9, f: .15, v: 250, n: 58, pre: 60, form: [[15, .4], [27, -1.4], [40, .3], [-13, 1.2]], ref: 0, K: [[0, -1.5, .95, -6.4, .1, .55, 1, 46], [57, -1.0, .8, -4.9, .1, .55, 1, 48]] },
  rueda: { sinLente: 1, t: 'spa', ag: 1, ll: .9, f: .15, v: 250, n: 58, pre: 66, form: [[13, .8], [26, -1.1], [39, .5], [-13, 1.2]], K: [[0, 1.5, .7, -4.6, -.3, .6, 2, 50], [57, 1.75, .6, -3.5, -.3, .6, 2.2, 50]] },
  hsin: { sinLente: 1, t: 'singapur', tod: 3, ag: 1, ll: .9, f: .155, v: 205, n: 1, form: [[13, .8], [26, -1.1], [39, .5], [-13, 1.2]], K: [[0, 1.5, .7, -4.6, -.3, .6, 2, 50], [57, 1.5, .7, -4.6, -.3, .6, 2, 50]] },
  hveg: { sinLente: 1, t: 'vegas', tod: 3, ag: 1, ll: .9, f: .176, v: 250, n: 1, form: [[13, .8], [26, -1.1], [39, .5], [-13, 1.2]], K: [[0, 1.5, .7, -4.6, -.3, .6, 2, 50], [57, 1.5, .7, -4.6, -.3, .6, 2, 50]] },
  frente: { t: 'spa', ag: 1, ll: .9, f: .235, v: 250, n: 58, pre: 60, form: [[-7, 2.3, .8], [-16, -.4], [-25, 1.6], [-36, .2]], K: [[0, .9, 1.0, 11, .6, .75, 0, 34], [57, .2, .8, 9, .8, .75, -1, 36]] },
  visor: { t: 'spa', ag: 1, ll: .9, f: .215, v: 230, n: 58, pre: 70, gcam: 2, form: [[13, .3], [27, -1.2], [41, .6], [-12, 1.2]] },
  // 3. entorno real
  monaco: { t: 'monaco', f: .9915, v: 235, n: 58, pre: 6, form: [[-12, .9], [-23, -.7], [-35, .8], [-47, -.4], [-60, .6], [-72, -.8], [-85, .5], [-98, -.6], [-111, .7], [-125, -.3]], cp: [.9938, 6.2, 7.4], cpl: [.0110, -1.5, 1.2], K: [[0, 0, 0, 0, 0, 0, 0, 56], [57, 0, 0, 0, 0, 0, 0, 47]] },
  vegas: { t: 'vegas', tod: 3, f: .176, v: 270, n: 58, pre: 24, form: [[14, 1.2], [27, -.8]], K: [[0, 1.8, 1.7, -13, 0, 3.4, 12, 34], [57, .9, 1.3, -11, 0, 3.4, 12, 34]] },
  singapur: { t: 'singapur', tod: 3, f: .155, v: 205, n: 58, pre: 24, form: [[14, 1.2], [27, -.8]], K: [[0, 1.6, 1.6, -9, 0, 4.2, 12, 46], [57, .9, 1.3, -8, 0, 4.4, 12, 48]] },
  suzuka: { t: 'suzuka', f: .915, v: 200, n: 58, pre: 24, form: [[14, 1.2], [27, -.8]], K: [[0, 1.4, 1.5, -7.5, 0, 2.2, 12, 60], [57, .6, 1.2, -6.6, 0, 2.6, 12, 62]] },
  baku: { t: 'baku', f: .02, v: 280, n: 58, pre: 24, form: [[14, 1.2], [27, -.8]], K: [[0, 1.4, 1.5, -7.5, 0, 2.2, 12, 60], [57, .6, 1.2, -6.6, 0, 2.6, 12, 62]] },
  abudhabi: { t: 'abudhabi', tod: 3, f: .70, v: 200, n: 58, pre: 24, form: [[14, 1.2], [27, -.8]], K: [[0, 1.4, 1.5, -7.5, 0, 2.2, 12, 60], [57, .6, 1.2, -6.6, 0, 2.6, 12, 62]] },
  // 4. motores
  kart: { t: 'lonato', ci: 2, tod: 1, f: .02, v: 58, n: 58, pre: 20, pos: [[7, 1.2], [13, -1], [-6, -1.3], [-12, .6]], K: [[0, 1.5, .55, 2.3, 0, .5, .2, 48], [57, 1.9, .7, 2.7, 0, .5, -.3, 48]] },
  f3: { t: 'spielberg', ci: 5, tod: 2, f: .012, v: 125, n: 58, pre: 20, pos: [[14, 1.4], [27, -1.2], [-11, 1.8], [-22, -.8]], K: [[0, -2.3, .6, 4.4, 0, .55, .2, 44], [57, -2.9, .7, 5.4, 0, .6, -.6, 44]] },
  fm: { t: 'monza', ci: 7, tod: 1, f: .945, v: 296, n: 112, pre: 10, gcam: 3, pos: [[18, 1.2], [33, -1.2], [50, .5], [-11, 1.8]] },
  // 5. tablero nuevo (dos idiomas)
  tablero: { vp: [960, 440, 1.65], t: 'spa', ci: 7, f: .172, v: 165, n: 112, pre: 40, hud: 1, gcam: 1, pos: [[16, .8], [31, -.9], [-12, 1.4]] },
  // 6. comisarios: un rival embiste desde atrás
  choque: { rival: 'Brunner', vp: [960, 440, 1.65], t: 'silverstone', ci: 7, f: .40, v: 200, n: 112, pre: 6, hud: 1, gcam: 1, pos: [[-13, 1.5, 230], [24, -1.2], [40, .8]],
    cada: `{const k=R0,p=player,n=__n,fx=Math.sin(p.h),fz=Math.cos(p.h);if(n<window.E.cho){const u=n/window.E.cho,b=-13+(13-4.7)*u,l=1.7-.75*u*u;k.x=p.x+fx*b+fz*l;k.z=p.z+fz*b-fx*l;k.h=p.h-.02;k.vf=p.vf+7;k.vx=Math.sin(k.h)*k.vf;k.vz=Math.cos(k.h)*k.vf;k.idx=p.idx}else if(n===window.E.cho){k.vf=p.vf+13;k.vx=Math.sin(k.h-.10)*k.vf;k.vz=Math.cos(k.h-.10)*k.vf}else if(n===window.E.cho+58)COM.I.forEach(I=>{if(I.a===player||I.b===player)I.fin=-1})}`, ini: "window.R0=__R[0];raceT=171.4;for(const k of karts){k.lap=2;k.prog=2*trk.N+k.idx}", cho: 12, log: "COM.L.map(c=>[c.C&&c.C.short,c.V&&c.V.short,c.m,c.n,c.s,+c.h.toFixed(1),+c.q.toFixed(2)])" },
  // 7. boxes con cámaras de TV
  boxes: { t: 'monza', ci: 7, n: 192, pre: 0, libre: 1, hud: 1, pit: { d: 34, tyre: 1 }, pre2: 112 },
  // 8. largada
  grilla: { t: 'spielberg', ci: 7, tod: 1, ff: 0, libre: 1, n: 112, pre: 6, ref: 'pole', cpm: [15, -.9, 1.7], cplm: [-8, -.3, .7], cpk: 1, K: [[0, 0, 0, 0, 0, 0, 0, 37], [24, 0, .1, 0, 0, 0, 0, 37], [62, 0, 1.6, 0, 0, 0, 0, 39], [111, 0, 1.65, 0, 0, 0, 0, 40]], ini: "cdT=1.07" },
  // 9. festejo y podio
  puno: { t: 'monza', ci: 7, tod: 2, n: 112, pre: 0, libre: 1, espera: "CUE.ok&&CUE.pil&&GAN.grp", ini: `S.set.cam=1;GAN.pr={g:'puño',k:-1,c:'atras'};const N=trk.N,v=76;karts.forEach((k,i)=>{k.lap=laps;k.pitDone=1;k.used=[1,2];k.pitReq=false;if(k.ai)k.ai.pitLap=99;const d=k===player?46:46+220+i*16,j=((N-Math.round(d/trk.ds))%N+N)%N;k.idx=j;k.x=trk.px[j];k.z=trk.pz[j];k.h=Math.atan2(trk.tx[j],trk.tz[j]);k.vf=v;k.vx=Math.sin(k.h)*v;k.vz=Math.cos(k.h)*v;k.prog=k.lap*N+j;k.cp=true});camH=player.h;snapCam();vscTick=()=>{};let n=0;while(n<90&&!player.fin){__vstep();n++}` },
  podio: { t: 'monza', ci: 7, tod: 2, pt: 7.2, n: 70, pre: 0, libre: 1, espera: "CUE.ok&&POD.ok", ini: `const L=karts.filter(k=>k!==player);L.splice(0,0,player);L.forEach((k,i)=>{k.fin=true;k.ft=100+i});raceEstimate=k=>k.ft;player.lap=laps+1;state='done';podStart();let g=0;while(POD.t<(window.E.pt||5)&&g++<900)__vstep()` }
};
