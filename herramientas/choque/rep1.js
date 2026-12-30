// repetición en comisarios. node rep1.js TI CI Q SALIDA [idioma] [agua] : arma choques, termina la carrera, abre la pestaña y mira cada uno
const { boot, race, lock, shot } = require('../cuerpo/pit.js');const [ti='4',ci='7',q='1',sal='r',lang='es',ag='0',W='986',H='452']=process.argv.slice(2);const S='/tmp/claude-0/s/622943549152/scratchpad/k7/choque/st/';
(async () => { const { b, p } = await boot({ w: +W, h: +H, azar: 1, lang });
  if(lang!=='es')await p.evaluate(l=>{S.set.lang=l;if(typeof setLang==='function')setLang(l)},lang);
  await race(p,{q:+q,ti:+ti,ci:+ci,cfg:{tod:1,clima:+ag?2:0,laps:1}});await p.evaluate(()=>{window.__draw=0});
  const r=await p.evaluate(async()=>{state='race';AUTOP=true;player.nm='ROMERO';window.__draw=0;const N=trk.N,ds=trk.ds,F=player.T.type==='f',out=[];
    let best=0,ini=0;{let c=0;for(let j=0;j<N*2;j++){if(Math.abs(trk.k[j%N])<.0012){c++;if(c>best){best=c;ini=j-c+1}}else c=0}}const rec=(ini+Math.round(best*.35))%N;
    let ic=0;for(let i=60;i<N-60;i++){const a=Math.abs(trk.kl[i]);if(a>(F?.006:.02)&&a<(F?.013:.05)&&Math.abs(trk.kl[(i+12)%N])>(F?.005:.015)&&!(trk.pit&&(i>N-trk.pit.n||i<trk.pit.nf))){ic=i;break}}
    const cor=s=>{for(let i=0;i<s*60;i++)raceTick(1/60)};
    const pon=(k,i,dl,v,h=0)=>{golpeCero(k);dmReset(k);k.tro=k.tv=null;const lp=Math.floor(k.prog/N);i=(i+N)%N;k.idx=i;k.h=k.h0=Math.atan2(trk.tx[i],trk.tz[i])+h;k.x=k.x0=trk.px[i]+trk.nx[i]*dl;k.z=k.z0=trk.pz[i]+trk.nz[i]*dl;k.d=dl;k.vf=v;k.vx=Math.sin(k.h)*v;k.vz=Math.cos(k.h)*v;k.steer=0;k.wy=0;k.off=false;k.ghost=0;k.stk=0;k.hn=0};
    const at=(k,m)=>{k.x+=trk.tx[k.idx]*m;k.z+=trk.tz[k.idx]*m;k.x0=k.x;k.z0=k.z},V=F?66:25,L=player.T.len,W=player.T.width,riv=karts.filter(k=>k!==player&&!k.dnf);
    // 1: el jugador le pega de atrás a uno; 2: un rival le cierra el paso; 3: dos rivales se tocan en una curva
    raceT=Math.max(raceT,45);const ai0=aiInput;let modo=null;aiInput=k=>modo&&modo[karts.indexOf(k)]?modo[karts.indexOf(k)](k):ai0(k);
    const B=riv[4];pon(B,rec,.4,V*.72);pon(player,rec-Math.round(22/ds),0,V*1.05);modo={[karts.indexOf(player)]:()=>({steer:0,thr:1,brk:0}),[karts.indexOf(B)]:()=>({steer:0,thr:.6,brk:0})};cor(2.2);modo=null;cor(9);
    const C=riv[6];const s=1;pon(player,rec,-.6,V);pon(C,rec+1,1.9+W,V);modo={[karts.indexOf(player)]:()=>({steer:0,thr:.7,brk:0}),[karts.indexOf(C)]:k=>({steer:k.d>.8?-.09:0,thr:.7,brk:0})};cor(1.7);modo=null;cor(9);
    const D=riv[1],E=riv[2];if(!D.fin&&!E.fin){const v=D.vt[ic]*.97;pon(D,ic,trk.lo[ic],v);const g=trk.lo[ic]>0?-1:1;pon(E,ic,trk.lo[ic]+g*(W+.1),v);at(E,-L*.5);E.vx-=g*trk.nx[ic]*4;E.vz-=g*trk.nz[ic]*4;cor(9)}
    aiInput=ai0;out.push(COM.L.map(c=>[c.t.toFixed(1),c.m,c.s,c.ver?'V':'-',c.a.short,c.b.short,c.h.toFixed(1),JSON.stringify(c.ev,(k,v)=>typeof v==='number'?+v.toFixed(2):v)]).slice(0,14));
    let g=0;while(!player.fin&&!player.dnf&&g<240){cor(1);g++;if(state==='done')break}cor(2);out.push({g,state,clips:RCH.C.length,pd:RCH.pd.length});return out});
  for(const x of r[0])console.log(x.join(' ').slice(0,330));console.log(JSON.stringify(r[1]));
  await p.evaluate(q=>{S.set.q=q;applyQuality();fpsLow=9;window.__draw=1;S.set.pod=0},+q);
  await p.evaluate(()=>{if(state!=='results'){try{raceEnd?.()}catch(e){}}});
  await p.waitForFunction(()=>state==='results'||state==='podium',null,{timeout:60000}).catch(()=>console.log('sin resultados'));
  await p.evaluate(()=>{if(state==='podium'&&typeof podEnd==='function')podEnd()});
  await p.waitForFunction(()=>state==='results',null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(700);
  await p.evaluate(()=>rTab(2));await p.waitForTimeout(400);await p.screenshot({path:S+sal+'_lista.jpg',type:'jpeg',quality:88});
  const n=await p.evaluate(()=>rchLista().length);console.log('con repetición',n);
  await p.evaluate(()=>rchAbre(0));await lock(p);
  const EL=await p.evaluate(()=>{const L=RCH.l.map((c,i)=>[i,c.s?2:0,c.a===player||c.b===player?1:0]);return L.sort((a,b)=>b[1]+b[2]-a[1]-a[2]).slice(0,3).map(x=>x[0])}).then(L=>process.env.SOLO?L.filter((_,i)=>process.env.SOLO.includes(i)):L);
  for(let c=0;c<EL.length;c++){await p.evaluate(i=>{RCH.li=i;RCH.cm=0;rchCarga(RCH.l[i])},EL[c]);const I=await p.evaluate(()=>({t:RCH.c.t-RCH.c.T[0],m:RCH.c.m,K:RCH.c.K.length,ev:RCH.c.ev.length,qY:+Math.max(...RCH.c.K.slice(0,2).map((_,j)=>{let x=0;for(let i=0;i<RCH.c.m;i++)x=Math.max(x,RCH.c.D[(i*RCH.c.K.length+j)*RCHW+11]);return x})).toFixed(2)}));const T=process.env.TT?JSON.parse(process.env.TT):[-1,-.1,.5,2.2];if(process.env.CAM)await p.evaluate(c=>{RCH.cm=c;rchCamara();repUi()},+process.env.CAM);
    for(let i=0;i<T.length;i++){await p.evaluate(t=>{let g=0;while(REP.t<RCH.c.t+t&&!REP.pause&&g++<900)__vstep()},T[i]);await shot(p,`${S}${sal}${c}_0${i}.jpg`)}
    const s=await p.evaluate(()=>({t:document.querySelector('#rpExT').textContent,p:[...document.querySelectorAll('#rpExP li')].map(x=>x.textContent),r:document.querySelector('#rpExR').textContent,d:document.querySelector('#rpExD').textContent,ov:(e=>[e.scrollHeight,e.clientHeight,e.offsetWidth])(document.querySelector('#rpEx'))}));console.log(JSON.stringify(I),JSON.stringify(s))}
  await p.evaluate(()=>{__vstop();repExit()});await p.waitForTimeout(500);console.log(await p.evaluate(()=>state+' '+cur+' com:'+!document.querySelector('#rCom').hidden));
  console.log('ERR', p.errs.length, p.errs.slice(0, 3).join(' | ').slice(0, 700)); await b.close() })().catch(e => { console.log('F', e.message.slice(0, 900)); process.exit(1) });
