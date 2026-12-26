'use strict';
/* ================= instrumento de carrera =================
   Escudo al centro (trece luces de cambio, marcha y velocidad) y dos alas. Izquierda: vueltas del motor y una barra que dice DRS, rebufo o,
   en las sesiones a solas, la diferencia contra tu mejor vuelta. Derecha: el compuesto y cuánto le queda; donde las gomas no se gastan, la
   última y la mejor vuelta. Se dibuja en unidades propias (524 de ancho por 145 de alto) y --u las pasa a píxeles.
   La placa va en una capa fija; en cada cuadro se toca solo lo que cambió.
   Formas: f completo, abajo · m corto, abajo, para pantallas angostas · t a bordo: la misma pieza en versión fina, arriba y con el tiempo de vuelta en el medio,
   así no tapa nada del auto · s a bordo en pantallas angostas: un solo renglón, encima del tiempo · h nada: en la cabina de las fórmulas ya lo muestra el volante */
const DSH={key:'',m:'',dib:'',x0:0,n:-1,sg:'',gp:-1,t:0,rt:0,aid:'',dl:NaN,pop:!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)};
let hudCam=0;/* 0 desde afuera, 1 cabina de fórmula (el volante tiene pantalla), 2 las demás cámaras a bordo */
const DLED=[0,0,0,1,1,1,2,2,2,2,3,3,3],DLC=['#3fdc6c','#ffd23c','#ff4938','#3f9dff'],DLH=['#d4ffe0','#fff4c4','#ffd0c8','#d0e8ff'],DCN=15,DCM=10;/* celdas de la barra y dónde va la marca */
const DESC='M-84 3.4Q0-2.6 84 3.4Q91.5 4 95.8 9.6L113.5 32.5Q118 39 109 39.4Q99.5 40 94 48.5L68.5 88Q63.4 96 54 96H-54Q-63.4 96-68.5 88L-94 48.5Q-99.5 40-109 39.4Q-118 39-113.5 32.5L-95.8 9.6Q-91.5 4-84 3.4Z';
const dashForma=m=>m==='m'?'M-128 205V145C-121 144.5-118.4 141-117.4 134L-106 40H106L117.4 134C118.4 141 121 144.5 128 145V205Z':'M-262 205V145C-253 144.5-247.5 140-243.5 131L-208 54Q-201 38.5-184 36.6L-112 28H112L184 36.6Q201 38.5 208 54L243.5 131C247.5 140 253 144.5 262 145V205Z';
// celdas inclinadas de la barra izquierda, de la a a la b (sin incluirla)
const dashCel=(x,a,b)=>{let d='';for(let i=a;i<b;i++){const q=x+i*7.8;d+=`M${(q+3.4).toFixed(1)} 116.2h5.6l-3.4 7.6h-5.6z`}return d};
const dgL=(id,x1,y1,x2,y2,s)=>`<linearGradient id="${id}" x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" gradientUnits="userSpaceOnUse">${s}</linearGradient>`,dgS=(o,c,a=1)=>`<stop offset="${o}" stop-color="${c}"${a<1?` stop-opacity="${a}"`:''}/>`,
 dgLed=DLC.map((c,i)=>`<radialGradient id="dl${i}">${dgS(0,DLH[i])+dgS(.5,c)+dgS(1,c)}</radialGradient><radialGradient id="dw${i}">${dgS(0,c,.6)+dgS(.4,c,.32)+dgS(1,c,0)}</radialGradient>`).join(''),dI13=[...Array(13).keys()];
// luces: apagadas en la placa fija, prendidas en la capa que cambia. p = paso, r = radio, y = altura de cada una
const dashOff=(p,r,y)=>dI13.map(i=>`<circle cx="${((i-6)*p).toFixed(1)}" cy="${y(i).toFixed(1)}" r="${r}" fill="#262e36" stroke="#fff" stroke-opacity=".1"/>`).join(''),
 dashOn=(p,r,y)=>dI13.map(i=>{const c=`cx="${((i-6)*p).toFixed(1)}" cy="${y(i).toFixed(1)}"`;return`<g class="l"><circle ${c} r="${(r*2.7).toFixed(1)}" fill="url(#dw${DLED[i]})"/><circle ${c} r="${r+.4}" fill="url(#dl${DLED[i]})"/></g>`}).join('');
function dashDibuja(m){const H=DSH,c2=139,al=m==='f',y=i=>12.7+3.6*((i-6)/6)**2;
 H.x0=-c2-59;/* primera celda */H.xt=c2-59;/* comienzo del relleno de neumáticos */H.dibF=0;
 $('#dPl').innerHTML='<defs>'+dgL('dgP',0,26,0,148,dgS(0,'#2b343d')+dgS(1,'#12161b'))+dgL('dgS',0,0,0,96,dgS(0,'#1b2229')+dgS(1,'#33404a'))+dgL('dgA',-206,0,-73,0,dgS(0,'#93a1ae',0)+dgS(.3,'#93a1ae',.6)+dgS(1,'#93a1ae',.6))+dgL('dgB',73,0,206,0,dgS(0,'#93a1ae',.6)+dgS(.7,'#93a1ae',.6)+dgS(1,'#93a1ae',0))+'</defs>'+
  `<path d="${dashForma(m)}" fill="url(#dgP)" fill-opacity=".93" stroke="#75828e" stroke-width="1.4"/>`+
  (al?`<path d="M-206 84H-73" stroke="url(#dgA)" stroke-width="1.2"/><path d="M73 84H206" stroke="url(#dgB)" stroke-width="1.2"/><rect class="tro" x="${-c2-62}" y="113.2" width="124" height="13.6" rx="4.4"/><rect class="tro nt" x="${c2-62}" y="113.2" width="124" height="13.6" rx="4.4"/><path d="${dashCel(H.x0,0,DCN)}" fill="#2a323a"/>`:'')+
  `<path d="${DESC}" fill="url(#dgS)" stroke="#8b99a6" stroke-width="1.6"/><path d="M-90 26.4Q0 21 90 26.4" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="1.2"/>`+dashOff(14.1,4.5,y);
 $('#dDy').innerHTML='<defs>'+dgLed+dgL('dgT',H.xt,0,H.xt+118,0,dgS(0,'#ff4a2e')+dgS(.16,'#ff8a2b')+dgS(.42,'#ffc93a')+dgS(.72,'#c9e04a')+dgS(1,'#4fdd74'))+`</defs><path id="dSh" d="${DESC}"/>`+dashOn(14.1,4.5,y)+
  (al?`<path id="dSeg"/><path id="dMk"/><g class="nt"><rect id="hTyre" x="${H.xt}" y="116.2" width="0" height="7.6" rx="1.8" fill="url(#dgT)"/><path id="dMt" d="M0 111.8v16.4"/></g>`:'')}
/* a bordo, arriba. t: dos alas a los costados del recuadro del tiempo, con las luces adentro de ese recuadro. s: un renglón solo.
   xg, xs, xr, xp, xa: dónde van la marcha, la velocidad, el anillo del compuesto, su porcentaje y la ayuda (DRS, rebufo o diferencia); yb: línea de base común */
const DTIR={t:{hw:220,xg:-186,dv:[-166],xs:-122.5,xk:-147,xr:113,xp:130,xa:147,yb:42,yc:32.3,rr:10.4,fg:34,fv:27,fp:27,ly:9.4},
 s:{hw:107,xg:-87,dv:[-72,14],xs:-29,xk:-43,xr:31,xp:46,xa:58,yb:37.5,yc:29.4,rr:9,fg:31,fv:25.5,fp:21.5,ly:9},
 n:{hw:85,xg:-67,dv:[-53,5],xs:-24,xk:-36,xr:21,xp:35,xa:44,yb:37.5,yc:29.4,rr:9,fg:31,fv:25.5,fp:19.5,ly:9}};
function dashTira(m,q){const H=DSH,D=$('#dash'),k=D.classList.contains('kart'),g=D.classList.contains('gom'),{hw:w,rr:r}=q,
  a=m==='t'?['M-82 14H-195Q-203 14-206 21.5L-215.4 43.5Q-218 50-210.5 50H-82','M82 14H195Q203 14 206 21.5L215.4 43.5Q218 50 210.5 50H82']:[`M${14-w} .7H${w-14}Q${w-6} .7 ${w-4.6} 8L${w-.4} 36.5Q${w+.6} 43.6 ${w-6.5} 43.6H${6.5-w}Q${-w-.6} 43.6 ${.4-w} 36.5L${4.6-w} 8Q${6-w} .7 ${14-w} .7Z`],y=()=>q.ly;
 H.dibF=1;$('#dPl').innerHTML='<defs>'+dgL('dgP',0,m==='t'?12:0,0,m==='t'?52:46,dgS(0,'#2b343d')+dgS(1,'#12161b'))+'</defs>'+a.map(d=>`<path d="${d}" fill="url(#dgP)" fill-opacity=".93" stroke="#75828e" stroke-width="1.3"/>`).join('')+
  q.dv.map((x,i)=>k&&i===0?'':`<path d="M${x} ${q.yc-11}v22" stroke="#93a1ae" stroke-opacity=".42" stroke-width="1.2"/>`).join('')+(g?`<circle cx="${q.xr}" cy="${q.yc}" r="${r}" fill="#0c0f12" stroke="#3d4751" stroke-width="3.4"/>`:'')+dashOff(10.6,3.5,y);
 $('#dDy').innerHTML='<defs>'+dgLed+`</defs><path id="dSh" d="${a[0]}"/>`+(g?`<circle id="dRg" cx="${q.xr}" cy="${q.yc}" r="${r}" transform="rotate(-90 ${q.xr} ${q.yc})"/>`:'')+dashOn(10.6,3.5,y);H.rg=2*Math.PI*r;
 for(const n of['xg','xr','xp','xa','yb','yc','fg','fv','fp'])D.style.setProperty('--'+n,q[n]);D.style.setProperty('--xs',k?q.xk:q.xs)}
/* tamaño y forma según la cámara y el lugar que dejan los controles. Abajo va centrado; si ni el corto entra en el medio, se corre al centro del hueco.
   A bordo va arriba: entre la tabla y el mapa si hay ancho para las alas, y si no en un renglón encima del tiempo */
function dashFit(ya){const D=$('#dash'),hud=$('#hud'),c=$('#ctl');if(!D||!vpW)return;const H=DSH,Z=S.set,desk=!isTouch,man=c.classList.contains('man'),
  key=[vpW,vpH,Z.hud,Z.btn,Z.steer,Z.auto,Z.hand,Z.mirror,c.classList.contains('on'),c.dataset.m,man,hudCam,hud.classList.contains('pit')].join();if(!ya&&key===H.key)return;H.key=key;
 const z=parseFloat(getComputedStyle(hud).zoom)||1,W=vpW/z,Hh=vpH/z;let u=.74*[.84,1,1.16][Z.hud]*clamp(Hh/452,.7,desk?.95:1.15),m='f',cx='50%',L=0,X=W,top=Hh,hw=262,q=null,my=0;
 if(!desk)for(const s of['#wheel','#arrows','#tiltW','#bRecen','#gUp','#pBrk','#pGas','#boxB']){const e=$(s),r=e&&lrect(e);if(!r||!r.width||!r.height)continue;if((r.left+r.right)/2<W/2)L=Math.max(L,r.right);else X=Math.min(X,r.left);if(/pBrk|pGas|boxB/.test(s))top=Math.min(top,r.top)}
 if(top<Hh)hud.style.setProperty('--pb',Math.round(Hh-top)+'px');
 if(hudCam===1&&!desk)m='h';
 else if(hudCam){const hs=parseFloat(hud.style.getPropertyValue('--hs'))||1,a=lrect($('#tower')),b=lrect($('#mm')),li=Math.min(a.width?W/2-a.right/z:W/2-226*hs,b.width?b.left/z-W/2:W/2-(58+194*hs))-9;
  q=DTIR.t;m='t';if(li/q.hw<.86*hs){m='s';q=li/DTIR.s.hw>=.88*hs?DTIR.s:DTIR.n}u=Math.min(hs,li/q.hw);hw=q.hw;if(m==='t'&&Z.mirror)my=46*hs}
 else{const ha=Math.min(W/2-L,X-W/2)-8;
  if(ha<262*u){if(ha/262>=.84*u)u=ha/262;else{m='m';hw=128;let h=ha;const g=(X-L)/2-8;if(h<128*u&&g>h+6){h=g;cx=((L+X)/2).toFixed(1)+'px'}u=Math.min(u,Math.max(.42,h/128))}}}
 D.className=D.className.replace(/\b(?:[fmhts]|tp|dn)\b/g,'').replace(/\s+/g,' ').trim()+' '+m+(q?' tp':m==='h'?'':' dn');D.classList.toggle('nu',q===DTIR.n);
 D.style.setProperty('--u',u.toFixed(3)+'px');D.style.setProperty('--hw',hw);D.style.setProperty('--my',my.toFixed(1)+'px');D.style.left=cx;hud.style.setProperty('--tu',u.toFixed(3)+'px');
 const up=m==='t'?1:m==='s'?2:0;if(H.up!==up){H.up=up;hud.classList.toggle('up',up===1);hud.classList.toggle('up2',up===2);setTimeout(mirLayout,30)}
 H.m=m;if(m==='h')return;const dib=[m,q&&q.hw,q&&D.classList.contains('kart'),q&&D.classList.contains('gom')].join();
 if(H.dib!==dib){H.dib=dib;if(q)dashTira(m,q);else dashDibuja(m);H.L=[...$('#dDy').querySelectorAll('.l')];H.n=-1;H.sg='?';H.gp=-1;H.dm='';H.dk='?';HD.ty='';HD.dz=HD.dc=undefined;if(RC&&RC.pit&&player)tyreHud()}}
// al armar cada carrera: qué dice cada ala
function dashRace(){const D=$('#dash'),C=CATS[RC.ci];D.classList.toggle('kart',!C.en.gears);D.classList.toggle('gom',!!RC.pit);
 DSH.aid=tmSolo()?'dif':player.st.drs?'drs':'reb';D.classList.toggle('sdrs',DSH.aid!=='drs');D.classList.toggle('dif',DSH.aid==='dif');
 $('#dAid').textContent=DSH.aid==='drs'?'DRS':DSH.aid==='reb'?L({es:'Rebufo',en:'Slipstream',pt:'Vácuo',it:'Scia',fr:'Aspiration',de:'Windschatten'}):L({es:'Diferencia',en:'Delta',pt:'Diferença',it:'Distacco',fr:'Écart',de:'Delta'});$('#dDif').textContent='';
 $('#dUl').textContent=L({es:'Última',en:'Last',pt:'Última',it:'Ultimo',fr:'Dernier',de:'Letzte'});$('#dMe').textContent=L({es:'Mejor',en:'Best',pt:'Melhor',it:'Migliore',fr:'Meilleur',de:'Beste'});
 DSH.dl=NaN;DSH.dk='?';DSH.n=-1;DSH.sg='?';DSH.gp=-1;DSH.dm='';HD.ty='';dashFit(1)}
// neumáticos: compuesto, porcentaje que queda y barra
function dashTy(T,l,st,cold){const e=$('#hCmp');e.textContent=l;e.style.borderColor=T.c;$('#hCmpN').textContent=cold?L({es:'Fríos',en:'Cold',pt:'Frios',it:'Fredde',fr:'Froids',de:'Kalt'}):tyS(T);
 $('#hTyreT').textContent=st+'%';$('#dash').classList.toggle('cold',cold);$('#dash').classList.toggle('tw1',st<=35&&st>12);$('#dash').classList.toggle('tw2',st<=12);
 const g=$('#dRg'),b=$('#hTyre');if(g){g.style.stroke=T.c;g.setAttribute('stroke-dasharray',(DSH.rg*st/100).toFixed(1)+' 99')}if(b){b.setAttribute('width',(118*st/100).toFixed(1));$('#dMt').setAttribute('transform',`translate(${(DSH.xt+118*st/100).toFixed(1)} 0)`)}}
// auto de adelante en la pista, sea de tu vuelta o rezagado: metros hasta él
function dashGap(){const k=player,N=trk.N;let d=1e9;for(const o of karts){if(o===k||o.dnf||o.fin||o.pitPh)continue;const q=(((o.prog-k.prog)%N)+N)%N*trk.ds;if(q>.5&&q<d)d=q}return d}
function dashTick(dt){const H=DSH,k=player,en=CATS[k.ci].en,now=performance.now(),dif=H.aid==='dif';
 if(dif)H.dl=bestTrace&&k.lap>=2&&!k.fin&&!isNaN(bestTrace[k.idx])?raceT-k.ls-bestTrace[k.idx]:NaN;/* también la muestra la pantalla del volante */
 if(H.m==='h'||!H.L)return;
 const r=k.rpm/en.red,g=en.gears;setT('#hSpd',String(Math.round(Math.abs(k.vf)*(S.set.unit?2.237:3.6))));setT('#hUnit',S.set.unit?'mph':'km/h');
 if(g){const gr=k.vf<-.5?'R':String(k.gear);if(HD.gear!==gr){const h=$('#hGear'),pr=HD.gear!==undefined;HD.gear=gr;h.textContent=gr;if(pr&&H.pop&&h.animate)h.animate([{transform:'scale(1.24)',opacity:.6},{transform:'none',opacity:1}],{duration:190,easing:'cubic-bezier(.2,.8,.2,1)'})}}
 // luces: mismo tramo del motor que las del volante. En el corte titilan todas
 const n=Math.round(clamp(g?(r-.78)/.18:(r-.4)/.58,0,1)*13);if(n!==H.n){const a=H.n<0?0:Math.min(n,H.n),b=H.n<0?13:Math.max(n,H.n);for(let i=a;i<b;i++)H.L[i].classList.toggle('on',i<n);H.n=n}
 const c=(n>=13||k.lim)&&now%140>=70?'cut':'',z=k.lim?'lim':g&&r>.94&&k.thr>.3?'sh':'';if(HD.dc!==c){HD.dc=c;$('#dDy').setAttribute('class',c)}if(HD.dz!==z){HD.dz=z;$('#dSh').setAttribute('class',z)}
 if((H.rt-=dt)<=0){H.rt=.1;const v=String(Math.round(k.rpm/100)*100);setT('#hRpm',v.length>3?v.slice(0,-3)+(LANG==='en'?',':LANG==='fr'?'\u00a0':'.')+v.slice(-3):v)}
 if((H.t-=dt)<=0){H.t=.1;let a=0,b=0,cl='',tx='',ec='';
  if(dif){if(isFinite(H.dl)){const q=Math.min(7,Math.round(Math.abs(H.dl)*7));if(H.dl<0){a=8;b=8+q}else{a=7-q;b=7}cl=H.dl<0?'g':'r';ec=cl;tx=(H.dl<0?'−':'+')+decT(Math.abs(H.dl),2)}}
  else{const F=k.T.type==='f',d=dashGap(),lim=H.aid==='drs'?Math.max(20,k.vf):F?45:18,q=clamp((1-d/(lim*3))*DCN,0,DCN),off=H.aid==='drs'&&CLI.sd,on=H.aid==='drs'?k.drsAv||k.drsOn:k.draft>0;
   if(H.gp<0||Math.abs(q-H.gp)>.65)H.gp=Math.round(q);b=k.drsOn?DCN:off||state==='countdown'?0:H.gp;cl=on?'g':'w';ec=off?'off':k.drsOn?'on':on?'g':''}
  const s=a+'|'+b+'|'+cl;if(H.sg!==s){H.sg=s;const e=$('#dSeg');if(e){e.setAttribute('d',dashCel(H.x0,a,b));e.setAttribute('class',cl)}}
  if(H.dk!==ec){H.dk=ec;$('#dAid').className=ec}if(dif)setT('#dDif',tx);
  const mk=dif?7.5:DCM;if(H.dm!==mk){H.dm=mk;const e=$('#dMk');if(e){e.setAttribute('d',`M${(H.x0+mk*7.8+(dif?1.7:1.2)+.4).toFixed(1)} 127.6l4.8-15`);e.setAttribute('class',dif?'w':'')}}
  if(!RC.pit){setT('#hLast',isFinite(k.lt)&&k.lt>0?fmt(k.lt):'—');const be=Math.min(k.best,tmSolo()?S.best[recKey()]??1/0:1/0);setT('#hBst',isFinite(be)?fmt(be):'—')}}}
// Boxes va pegado al acelerador en las pantallas táctiles; con teclado queda al lado del mapa. La elección de compuesto sale justo arriba de los pedales
if(isTouch)$('#hud').appendChild($('#tsel'));else $('.hcol').appendChild($('#boxB'));
