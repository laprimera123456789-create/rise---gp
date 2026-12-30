// quién queda parado y por qué, T segundos después de un choque múltiple. node traba.js "pista:ci:I:N:semilla" T [cada] (corta ahí la carrera)
const { boot } = require('../cuerpo/pit.js');const fs=require('fs'),V=process.env.V,ruta={};if(V)for(const f of fs.readdirSync(__dirname+'/v/'+V))ruta['**/js/'+f]=__dirname+'/v/'+V+'/'+f;
(async () => { const { b, p } = await boot({ w: 480, h: 270, azar: 1, ruta: V ? ruta : undefined });
  for(const q of process.argv[2].split(' ')){const r=await p.evaluate(([pi,ci,I,NN,se,T,cada])=>{window.__draw=0;S.tut=1;__seed(+se);let hechos=0,t0=0,out=[],nx=0;const N0=+NN,inp=new Map();
    const ai0=aiInput;aiInput=function(k){const r=ai0(k);inp.set(k,{...r});return r};const nres=new Map(),re=rescue;rescue=function(k){nres.set(k,(nres.get(k)||0)+1);re(k)};
    const r0=raceTick;raceTick=function(dt){r0(dt);
      if(raceT>30)for(const k of karts){if(hechos>=N0||k.__p||k===player)continue;const f=((k.idx-+I)%trk.N+trk.N)%trk.N;if(f<6&&k.vf>7){k.__p=1;hechos++;if(!t0)t0=raceT;k.wz=(hechos%2?1:-1)*3.8;k.yO=(hechos%2?1:-1)*.35;troVa(k)}}
      if(t0&&raceT>=t0+T-(cada?cada*2:0)&&raceT>=nx){nx=raceT+(cada||999);const q=karts.filter(k=>!k.fin&&!k.pitPh&&(k.dnf||Math.abs(k.vf)<2)).sort((a,b)=>b.idx-a.idx);out.push(`t0+${(raceT-t0).toFixed(0)}: ${q.length} parados`);
        for(const k of q){const i=inp.get(k)||{};out.push(`  i${k.idx} d${k.d.toFixed(1)} (${(-trk.wr[1][k.idx]).toFixed(1)}..${trk.wr[0][k.idx].toFixed(1)}) v${k.vf.toFixed(1)} g${Math.round((((k.h+(k.yO||0)-Math.atan2(trk.tx[k.idx],trk.tz[k.idx]))*57.3+540)%360+360)%360-180)}° st${(i.steer||0).toFixed(2)} th${(i.thr||0).toFixed(2)} br${(i.brk||0).toFixed(2)} ${k.dnf?'DNF ':''}${k.tv?'TV ':''}${k.tro?'TRO ':''}par${(k.par||0).toFixed(1)} gh${(k.ghost||0).toFixed(1)} tapa${chqTapa(k)?1:0} enc${chqEncima(k)?1:0} off${k.off?1:0} res${nres.get(k)||0} dm${DMP.map(p=>dmOf(k)[p].toFixed(1)).join('/')}${k===player?' YO':''}`)}}
      if(t0&&raceT>t0+T)throw new Error('__fin')};
    try{__apex.sim(typeTracks(CATS[+ci].type)[+pi],+ci,1,.95,3)}catch(e){if(e.message!=='__fin')out.push('E '+e.message)}raceTick=r0;rescue=re;aiInput=ai0;SIM=false;return out},[...q.split(':'),+process.argv[3]||80,+process.argv[4]||0]).catch(e=>['E '+e.message.slice(0,300)]);
    console.log(q);console.log(r.join('\n'))}
  console.log('ERR', p.errs.length, p.errs.slice(0, 2).join(' ').slice(0, 300)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 500)); process.exit(1) });
