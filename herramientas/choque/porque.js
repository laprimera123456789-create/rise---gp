// historia de cada golpe fuerte entre rivales en la primera vuelta. node porque.js "pista:ci:vueltas:dif:semilla" [tmax]
const { boot } = require('../cuerpo/pit.js');const fs=require('fs'),V=process.env.V,ruta={};if(V)for(const f of fs.readdirSync(__dirname+'/v/'+V))ruta['**/js/'+f]=__dirname+'/v/'+V+'/'+f;
(async () => { const { b, p } = await boot({ w: 480, h: 270, azar: 1, ruta: V ? ruta : undefined });
  for(const q of process.argv[2].split(' ')){const r = await p.evaluate(([pi,ci,lp,df,se,tm]) => { window.__draw=0;S.tut=1;__seed(+se);const H=new Map(),ev=[],ul={};let n=0,on=true;
    const ai0=aiInput;aiInput=function(k){const r=ai0(k);k.__i=r;return r};
    const ps0=physicsStep;physicsStep=function(dt){ps0(dt);if(++n%12)return;for(const k of karts){let h=H.get(k);if(!h)H.set(k,h=[]);h.push({t:raceT,x:k.x,z:k.z,h:k.h+(k.yO||0),v:k.vf,d:k.d,i:k.idx,p:k.prog,y:comYaw(k),b:k.__i?k.__i.brk:-1,a:k.__i?k.__i.thr:-1,s:k.__i?k.__i.steer:0,vt:k.vt[k.idx],tr:k.tro?1:0});if(h.length>16)h.shift()}};
    const cg=comGolpe;comGolpe=function(A,B,v){cg(A,B,v);if(!on||raceT>tm||v<2.5)return;const id=karts.indexOf(A)*50+karts.indexOf(B),u=ul[id]||-9;ul[id]=raceT;if(raceT-u<2)return;let L=A,F=B;if(B.prog>A.prog){L=B;F=A}
      const hl=H.get(L),hf=H.get(F),o=[];for(const j of[2,6,9,12,14,15]){const a=hl[hl.length-16+j],c=hf[hf.length-16+j];if(!a||!c)continue;const dx=a.x-c.x,dz=a.z-c.z,s=Math.sin(c.h),k=Math.cos(c.h);o.push(`-${(raceT-a.t).toFixed(1)}s al${(dx*s+dz*k).toFixed(1)} lt${(dx*k-dz*s).toFixed(1)} v${a.v.toFixed(0)}/${c.v.toFixed(0)} vt${a.vt.toFixed(0)}/${c.vt.toFixed(0)} d${a.d.toFixed(1)}/${c.d.toFixed(1)} g${Math.round(a.y*57)}/${Math.round(c.y*57)} f${a.b}/${c.b} a${a.a}/${c.a}${a.tr?' TL':''}${c.tr?' TF':''}`)}
      ev.push(`t${raceT.toFixed(1)} i${L.idx} golpe ${v.toFixed(1)} ${L===player?'YO':L.short} < ${F===player?'YO':F.short}\n      `+o.join('\n      '))};
    __apex.sim(typeTracks(CATS[+ci].type)[+pi],+ci,+df,.95,1);comGolpe=cg;physicsStep=ps0;aiInput=ai0;return ev },[...q.split(':'),+process.argv[3]||45]);
  console.log(q,r.length);console.log('   '+r.slice(0,+process.argv[4]||6).join('\n   '))}
  console.log('ERR', p.errs.length, p.errs.slice(0, 2).join(' ').slice(0, 400)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 700)); process.exit(1) });
