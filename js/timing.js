'use strict';
/* ================= cronometraje =================
   Sectores con los colores de la televisión (violeta: el mejor de todos; verde: tu mejor; amarillo: más lento),
   fantasma de la mejor vuelta, medallas por circuito y categoría, análisis curva por curva contra tu referencia
   y clasificación con el formato real de cada categoría. */

/* ---------- medallas ---------- */
const MEDALS=[{n:'Rise',f:1,c:'#ff5236'},{n:'Oro',f:1.03,c:'#e5b84a'},{n:'Plata',f:1.06,c:'#bfc5cc'},{n:'Bronce',f:1.1,c:'#c17a47'}];
const medalIx=(t,ref)=>{if(!ref||!isFinite(t))return -1;for(let i=0;i<MEDALS.length;i++)if(t<=ref*MEDALS[i].f+5e-4)return i;return -1};
// los tiempos de referencia cambiaron dos veces (el empuje real de cada categoría y, después, los tiempos reales de cada pista): las medallas ganadas
// antes quedan guardadas en S.md, medidas con la tabla de su momento
if((S.vl|0)<3){const v=S.vl|0,f=v<2?{cad:1.054,jun:1.015,sen:1.017,f4:1.007,freg:1.016,f3:1.006,f2:1.007,fm:1.055}:{};if(v<2||!S.md)S.md={};
 for(const k in S.best){const m=medalIx(S.best[k],REF0[k]*(f[k.split('|')[1]]||1));if(m>=0)S.md[k]=S.md[k]>=0?Math.min(S.md[k],m):m}S.vl=3}
const medalKy=(k,t)=>{const [d,c]=k.split('|'),a=medalIx(t,refT(d,c)),q=S.md?+S.md[k]:NaN,b=q>=0&&q<4?q|0:-1;return a<0?b:b<0?a:Math.min(a,b)};
const medalOf=(tid,cid)=>medalKy(tid+'|'+cid,S.best[tid+'|'+cid]??Infinity);
const medalSvg=(i,sz=18)=>i<0?'':`<svg class="medal m${i}" width="${sz}" height="${sz}" viewBox="0 0 20 20" role="img" aria-label="${tr(MEDALS[i].n)}"><path d="M4.5 0h4.2l2.3 6.2H6.8zM15.5 0h-4.2L9 6.2h4.2z" fill="${MEDALS[i].c}" opacity=".5"/><circle cx="10" cy="12.6" r="6.6" fill="${MEDALS[i].c}"/><circle cx="10" cy="12.6" r="4.4" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.1"/>${i===0?'<path d="M10 9.6l.9 1.9 2 .2-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.2z" fill="rgba(0,0,0,.42)"/>':''}</svg>`;
function medalTargets(tid,cid){const r=refT(tid,cid);return r?MEDALS.map((m,i)=>({i,n:m.n,t:Math.floor(r*m.f*1000)/1000})):[]}
function medalCount(){const c=[0,0,0,0];for(const T of TRACKS)for(const C of CATS){if(C.type!==T.type)continue;const m=medalOf(T.id,C.id);if(m>=0)c[m]++}return c}

/* ---------- referencia guardada (fantasma + telemetría de la mejor vuelta) ---------- */
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s)};
const unb64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const GKEY=k=>'risegp.ref.'+k;
function packLap(L){const n=L.g.x.length,g=new Int16Array(n*3);for(let i=0;i<n;i++){g[i*3]=Math.round(L.g.x[i]*10);g[i*3+1]=Math.round(L.g.z[i]*10);let h=L.g.h[i];h=Math.atan2(Math.sin(h),Math.cos(h));g[i*3+2]=Math.round(h*10000)}
 const N=L.tr.length,tl=new Uint16Array(N),vb=new Uint8Array(N*2);for(let i=0;i<N;i++){tl[i]=isNaN(L.tr[i])?65535:Math.min(65534,Math.round(L.tr[i]*100));vb[i*2]=clamp(Math.round((L.v[i]||0)*2),0,255);vb[i*2+1]=clamp(Math.round((L.b[i]||0)*255),0,255)}
 return JSON.stringify({t:L.t,sec:L.sec,n:N,g:b64(new Uint8Array(g.buffer)),tl:b64(new Uint8Array(tl.buffer)),vb:b64(vb)})}
function unpackLap(s){try{const o=JSON.parse(s),g=new Int16Array(unb64(o.g).buffer),n=g.length/3,G={x:new Float32Array(n),z:new Float32Array(n),h:new Float32Array(n)};
 for(let i=0;i<n;i++){G.x[i]=g[i*3]/10;G.z[i]=g[i*3+1]/10;G.h[i]=g[i*3+2]/10000}
 const tl=new Uint16Array(unb64(o.tl).buffer),vb=unb64(o.vb),N=o.n,tr=new Float32Array(N),v=new Float32Array(N),b=new Float32Array(N);
 for(let i=0;i<N;i++){tr[i]=tl[i]===65535?NaN:tl[i]/100;v[i]=vb[i*2]/2;b[i]=vb[i*2+1]/255}
 return{t:o.t,sec:o.sec,tr,v,b,g:G}}catch(e){return null}}
// la largada (y en tres kartódromos el sentido de giro) pasó a ser la real: un fantasma grabado antes de eso no sirve
const gSirve=g=>{const d=(i,k)=>Math.hypot(g.x[i]-trk.px[k],g.z[i]-trk.pz[k]);if(d(0,0)>25)return false;for(let i=0;i<g.x.length;i++)if(d(i,0)>45)return(g.x[i]-trk.px[0])*trk.tx[0]+(g.z[i]-trk.pz[0])*trk.tz[0]>0;return false};
function loadRef(key){if(!trk)return null;try{const s=localStorage.getItem(GKEY(key));if(!s)return null;const L=unpackLap(s);return L&&L.tr.length===trk.N&&gSirve(L.g)?L:null}catch(e){return null}}
function saveRef(key,L){try{SAV.pone(GKEY(key),packLap(L))}catch(e){}}

/* ---------- estado de la sesión ---------- */
const TM={b1:0,b2:0,ov:[],me:[],at:[],laps:[],best:null,ref:null,cmp:null,rec:null,cv:null,cb:null,offT:0,gm:null,gsrc:null,note:'',noteT:0,cs:null,csK:'',chips:[0,0,0]};
const tmMode=()=>RC?RC.mode:'';
const tmSolo=()=>tmMode()==='tt'||tmMode()==='quali'||tmMode()==='prac';
function tmStart(cfg){const N=trk.N;TM.b1=Math.round(N/3);TM.b2=Math.round(N*2/3);TM.ov=[1/0,1/0,1/0];TM.me=[1/0,1/0,1/0];
 const key=recKey();TM.at=(S.bs&&S.bs[key])?S.bs[key].slice():[1/0,1/0,1/0];TM.laps=[];TM.best=null;TM.rec=null;TM.offT=0;TM.note='';TM.noteT=0;TM.chips=[0,0,0];
 TM.ref0=loadRef(key);TM.ref=tmSolo()?TM.ref0:null;TM.recT=Math.min(S.best[key]??1/0,TM.ref0?TM.ref0.t:1/0);TM.cmp=TM.ref;bestTrace=TM.cmp?TM.cmp.tr:null;TM.gsrc=tmSolo()&&S.set.ghost?TM.ref&&TM.ref.g:null;
 for(const k of karts){k.s1=k.s2=NaN}
 tmGhostMake();if(!SIM)tmHudReset()}
function tmClear(){if(TM.gm)disposeVehicle(TM.gm);if(TM.gm){scene.remove(TM.gm.g);TM.gm=null}}
function tmLapStart(){const N=trk.N;TM.cv=new Float32Array(N).fill(NaN);TM.cb=new Float32Array(N);TM.rec={x:[],z:[],h:[]};TM.offT=0}
// paso de física: sectores de todos y telemetría del jugador
function tmKart(k,prev,dt){if(k.lap<1||k.fin)return;const N=trk.N,i=k.idx;
 if(prev<TM.b1&&i>=TM.b1&&i-prev<N/4){k.s1=raceT-k.ls;tmSector(k,0,k.s1)}
 else if(prev<TM.b2&&i>=TM.b2&&i-prev<N/4&&isFinite(k.s1)){k.s2=raceT-k.ls;tmSector(k,1,k.s2-k.s1)}
 if(k!==player||SIM&&!TM.simRec)return;
 if(TM.cv&&isNaN(TM.cv[i])){TM.cv[i]=Math.abs(k.vf)}if(TM.cb)TM.cb[i]=Math.max(TM.cb[i],k.brkIn||0);
 if(k.off&&!k.kerb&&Math.abs(k.vf)>3)TM.offT+=dt;
 const R=TM.rec;if(R){const tl=raceT-k.ls;while(R.x.length*.05<=tl){R.x.push(k.x);R.z.push(k.z);R.h.push(k.h)}}}
const SEC_C=['','#a34dff','#33e07a','#f2c230'];
function tmSector(k,j,t){if(!isFinite(t)||t<=0)return;const solo=tmSolo();
 if(k!==player){if(t<TM.ov[j])TM.ov[j]=t;(k.secL||(k.secL=[]))[j]=t;return}
 const pur=solo?t<TM.at[j]:t<TM.ov[j],grn=t<TM.me[j],pm=TM.me[j],po=TM.ov[j];TM.chips[j]=pur?1:grn?2:3;if(t<TM.ov[j])TM.ov[j]=t;if(t<TM.me[j])TM.me[j]=t;
 if(SIM)return;
 if(!solo&&typeof radSector==='function')radSector(k,j,t,pm,po,pur);
 tmChips()}
// fin de vuelta del jugador: devuelve si la vuelta vale
function tmPlayerLap(lt){const k=player,N=trk.N,solo=tmSolo(),inv=solo&&TM.offT>1.2||!!k.tlInv;
 const s3=isFinite(k.s2)?lt-k.s2:NaN;if(isFinite(s3)&&!SIM)tmSector(k,2,s3);else if(isFinite(s3)){if(s3<TM.me[2])TM.me[2]=s3}
 const Lp={t:lt,sec:[k.s1,k.s2-k.s1,s3],tr:curTrace,v:TM.cv,b:TM.cb,g:TM.rec,inv};k.s1=k.s2=NaN;
 if(SIM)return!inv;
 TM.laps.push(Lp);
 if(inv){tmNote(solo?tr('Vuelta anulada: te saliste de la pista'):L({es:'Vuelta sin valor: límites de pista',en:'Lap deleted: track limits',pt:'Volta sem valor: limites de pista',it:'Giro annullato: limiti della pista',fr:'Tour annulé : limites de piste',de:'Runde gestrichen: Streckenlimits'}),'r',3.2);return false}
 const prevCmp=TM.cmp,key=recKey();
 if(!TM.best||lt<TM.best.t){TM.best=Lp;if(solo&&S.set.ghost&&(!TM.gsrc||!TM.ref||lt<TM.ref.t))TM.gsrc=Lp.g}
 if(solo){if(!TM.cmp||lt<TM.cmp.t){TM.cmp=Lp;bestTrace=Lp.tr}}else if(!TM.cmp||lt<TM.cmp.t){TM.cmp=Lp;bestTrace=Lp.tr}
 if(Lp.sec.every(isFinite)){if(!S.bs)S.bs={};S.bs[key]=TM.at.map((a,j)=>Math.min(a,Lp.sec[j]));TM.at=S.bs[key].slice()}
 if(lt<TM.recT&&Lp.g&&Lp.g.x.length>10){saveRef(key,Lp);TM.recT=lt;if(solo)TM.ref=Lp}
 // devolución curva por curva contra la vuelta de comparación anterior (en contrarreloj y clasificación)
 if(solo&&prevCmp&&prevCmp!==Lp){if(lt<prevCmp.t)tmNote(L({es:'Mejoraste ',en:'Improved by ',pt:'Você melhorou ',it:'Migliorato di ',fr:'Amélioré de ',de:'Verbessert um '})+decT(prevCmp.t-lt,3)+' s','g',3.4);
  else{const A=tmAnalyze(Lp,prevCmp);if(A.length){const w=A.slice().sort((a,b)=>b.d-a.d)[0];if(w.d>.04)setTimeout(()=>{if(state==='race')tmNote(tmSay(w),'r',4.4)},1700)}}}
 tmTargetUpd();return true}
// fantasma: copia translúcida de tu mejor vuelta, del mismo auto
const ghostMat=new THREE.MeshBasicMaterial({color:0xbfe3ff,transparent:true,opacity:.26,depthWrite:false}),ghostMatS=ghostMat.clone();ghostMatS.skinning=true;
function tmGhostMake(){tmClear();if(SIM||!tmSolo()||!S.set.ghost)return;const m=makeVehicle(player.ci,0xffffff,0xffffff,'',1,true,null);
 m.g.traverse(o=>{if(o.isMesh){if(o.userData.blob||o.name==='calco'){o.visible=false;return}if(o.geometry.userData.base)o.geometry=o.geometry.userData.base;o.material=o.isSkinnedMesh?ghostMatS:ghostMat;o.castShadow=o.receiveShadow=false;o.renderOrder=2}});m.g.visible=false;scene.add(m.g);TM.gm=m}
function tmFrame(){const m=TM.gm;if(!m)return;const G=TM.gsrc,k=player;if(!G||!k||k.lap<1||k.fin||!['race','done','paused'].includes(state)){m.g.visible=false;return}
 const t=raceT-k.ls-(1-clamp(acc*120,0,1))/120,f=t/.05,i=Math.floor(f),n=G.x.length;if(i<0||i>=n-1){m.g.visible=false;return}
 const a=f-i;let dh=G.h[i+1]-G.h[i];while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;
 const x=G.x[i]+(G.x[i+1]-G.x[i])*a,z=G.z[i]+(G.z[i+1]-G.z[i])*a;const N=trk.N;let gi=TM.gi??k.idx??0,bd=1e18;{let bi=gi;for(let q=-6;q<=12;q++){const j=(gi+q+N)%N,ex=x-trk.px[j],ez=z-trk.pz[j],e=ex*ex+ez*ez;if(e<bd){bd=e;bi=j}}if(bd>225)for(let j=0;j<N;j++){const ex=x-trk.px[j],ez=z-trk.pz[j],e=ex*ex+ez*ez;if(e<bd){bd=e;bi=j}}TM.gi=gi=bi}
 const h=G.h[i]+dh*a,sh=Math.sin(h),ch=Math.cos(h),yf=groundAt(gi,x+sh*1.5,z+ch*1.5),yr=groundAt(gi,x-sh*1.5,z-ch*1.5);m.g.position.set(x,(yf+yr)/2,z);m.g.rotation.set(-Math.atan2(yf-yr,3),h,0,'YXZ');
 const d=Math.hypot(x-k.x,z-k.z);ghostMatS.opacity=ghostMat.opacity=.07+.21*clamp((d-1.5)/7,0,1);m.g.visible=true}

/* ---------- análisis curva por curva ---------- */
function tmCorners(){const key=trk.ti+'|'+player.ci;if(TM.cs&&TM.csK===key)return TM.cs;const N=trk.N,ds=trk.ds,vt=player.vt,w=Math.max(1,Math.round(6/ds)),sm=new Float32Array(N);
 for(let i=0;i<N;i++){let s=0;for(let j=-w;j<=w;j++)s+=vt[(i+j+N)%N];sm[i]=s/(2*w+1)}
 const W=Math.round(320/ds),out=[];
 for(let i=0;i<N;i++){const v=sm[i];if(!(v<=sm[(i-1+N)%N]&&v<sm[(i+1)%N]))continue;let mx=0;for(let j=1;j<=W;j++)mx=Math.max(mx,sm[(i-j+N)%N]);if(mx-v>Math.max(2.2,mx*.07))out.push({a:i,v})}
 const mg=[];for(const c of out){const l=mg[mg.length-1];if(l&&c.a-l.a<Math.round(55/ds)){if(c.v<l.v)mg[mg.length-1]=c}else mg.push(c)}
 for(const c of mg){let s=c.a,n=0;while(n<W&&sm[(s-1+N)%N]>=sm[s]-.02){s=(s-1+N)%N;n++}c.s=s;let e=c.a;n=0;while(n<Math.round(220/ds)&&sm[(e+1)%N]>=sm[e]-.02&&sm[e]<c.v+(sm[s]-c.v)*.85){e=(e+1)%N;n++}c.e=e}
 mg.forEach((c,i)=>c.n=i+1);TM.cs=mg;TM.csK=key;return mg}
const tAt=(tr,i)=>{const N=tr.length;for(let o=0;o<8;o++){const a=tr[(i+o)%N];if(!isNaN(a))return a;const b=tr[(i-o+N)%N];if(!isNaN(b))return b}return NaN};
function tmAnalyze(A,B){if(!A||!B||!A.tr||!B.tr||A.tr.length!==B.tr.length)return[];const ds=trk.ds,out=[],N=trk.N;
 for(const c of tmCorners()){if(c.e<c.s)continue;const s=Math.max(0,c.s-Math.round(10/ds)),e=Math.min(N-1,c.e);
  const da=tAt(A.tr,e)-tAt(A.tr,s),db=tAt(B.tr,e)-tAt(B.tr,s);if(!isFinite(da)||!isFinite(db))continue;
  let va=1e9,vb=1e9;for(let i=c.a-Math.round(15/ds);i<=c.a+Math.round(15/ds);i++){const j=(i+N)%N;if(!isNaN(A.v[j]))va=Math.min(va,A.v[j]);if(!isNaN(B.v[j]))vb=Math.min(vb,B.v[j])}
  const bp=L=>{for(let i=Math.max(0,c.s-Math.round(40/ds));i<=c.a;i++)if(L.b[i]>.3)return i;return -1},ba=bp(A),bb=bp(B);
  const xo=Math.min(N-1,c.e),ve=(L)=>L.v[xo];
  out.push({n:c.n,d:da-db,dv:isFinite(va)&&isFinite(vb)&&va<1e8&&vb<1e8?va-vb:0,db:ba>=0&&bb>=0?(ba-bb)*ds:0,dx:(ve(A)||0)-(ve(B)||0)})}
 return out}
const kmhD=v=>Math.round(Math.abs(v)*(S.set.unit?2.237:3.6))+(S.set.unit?' mph':' km/h');
function tmSay(w){return L({es:'Curva ',en:'Turn ',pt:'Curva ',it:'Curva ',fr:'Virage ',de:'Kurve '})+w.n+': '+(w.d>=0?'+':'−')+decT(Math.abs(w.d),2)+' s. '+tmWhy(w)}
function tmWhy(w){const en=LANG==='en',c='';
 if(w.d>=0){if(w.db<-6)return c+(L({es:`Frenaste ${Math.round(-w.db)} m antes`,en:`You braked ${Math.round(-w.db)} m earlier`,pt:`Você freou ${Math.round(-w.db)} m antes`,it:`Hai frenato ${Math.round(-w.db)} m prima`,fr:`Tu as freiné ${Math.round(-w.db)} m plus tôt`,de:`Du hast ${Math.round(-w.db)} m früher gebremst`}));
  if(w.dv<-.9)return c+(L({es:`Pasaste ${kmhD(w.dv)} más lento por el vértice`,en:`${kmhD(w.dv)} slower at the apex`,pt:`Passou ${kmhD(w.dv)} mais lento pelo ápice`,it:`${kmhD(w.dv)} più lento a centro curva`,fr:`${kmhD(w.dv)} plus lent au point de corde`,de:`${kmhD(w.dv)} langsamer am Scheitelpunkt`}));
  if(w.dx<-.9)return c+(L({es:`Saliste ${kmhD(w.dx)} más lento`,en:`You exited ${kmhD(w.dx)} slower`,pt:`Saiu ${kmhD(w.dx)} mais lento`,it:`${kmhD(w.dx)} più lento in uscita`,fr:`${kmhD(w.dx)} plus lent en sortie`,de:`${kmhD(w.dx)} langsamer am Ausgang`}));
  if(w.dv>.9)return c+(L({es:'Entraste muy rápido y perdiste la salida',en:'Too fast on entry, you lost the exit',pt:'Entrou rápido demais e perdeu a saída',it:'Ingresso troppo veloce, hai perso l’uscita',fr:'Entrée trop rapide, tu as perdu la sortie',de:'Zu schnell rein, Ausgang verloren'}));
  return c+(L({es:'Perdiste en la trazada',en:'Lost on the line through the corner',pt:'Perdeu no traçado',it:'Perso nella traiettoria',fr:'Perdu sur la trajectoire',de:'Auf der Linie durch die Kurve verloren'}))}
 return c+(w.db>6?(L({es:`Frenaste ${Math.round(w.db)} m más tarde`,en:`You braked ${Math.round(w.db)} m later`,pt:`Freou ${Math.round(w.db)} m mais tarde`,it:`Hai frenato ${Math.round(w.db)} m dopo`,fr:`Tu as freiné ${Math.round(w.db)} m plus tard`,de:`Du hast ${Math.round(w.db)} m später gebremst`})):w.dv>.9?(L({es:`Pasaste ${kmhD(w.dv)} más rápido por el vértice`,en:`${kmhD(w.dv)} faster at the apex`,pt:`Passou ${kmhD(w.dv)} mais rápido pelo ápice`,it:`${kmhD(w.dv)} più veloce a centro curva`,fr:`${kmhD(w.dv)} plus rapide au point de corde`,de:`${kmhD(w.dv)} schneller am Scheitelpunkt`})):(L({es:'Mejor salida',en:'Better exit',pt:'Melhor saída',it:'Uscita migliore',fr:'Meilleure sortie',de:'Besserer Ausgang'})))}
// vuelta modelo: la velocidad límite de cada punto (agarre y frenada, ya en vtFor, con el agarre que da el tiempo de referencia) acotada además por la aceleración del auto
function tmModelLap(){if(!player||!trk)return null;const N=trk.N,ds=trk.ds,st=player.st,vt=vtFor(stQ(st,rqDe(trk.ti,RC.ci)*(player.vq??1)),.8),v=new Float32Array(N),b=new Float32Array(N),tr=new Float32Array(N);
 let u=Math.min(vt[0],st.vmax*.8);for(let p=0;p<2;p++)for(let i=0;i<N;i++){u=Math.min(vt[i],Math.min(st.vmax,Math.sqrt(u*u+1.9*accOf(st,u)*ds)));v[i]=u}
 let t=0;for(let i=0;i<N;i++){tr[i]=t;t+=ds/Math.max(3,v[i]);b[i]=v[(i+3)%N]<v[i]-.4?1:0}
 // se lleva al tiempo de referencia del circuito para la categoría (el de la medalla más alta), así la vara es real
 const rf=refT(trk.T.id,CATS[RC.ci].id);if(rf&&isFinite(rf)){const f=rf/t;for(let i=0;i<N;i++){tr[i]*=f;v[i]/=f}t=rf}return{t,tr,v,b}}
const idealOf=a=>a&&a.every(isFinite)?a[0]+a[1]+a[2]:1/0;

/* ---------- HUD de tiempos ---------- */
function tmHudReset(){const s=$('#secs');if(s)s.querySelectorAll('i').forEach(i=>{i.style.background='';i.className=''});const n=$('#hNote');if(n){n.className='';n.textContent=''}
 const tg=$('#hTarget');if(tg)tg.textContent='';tmTargetUpd()}
function tmChips(){const s=$('#secs');if(!s)return;const is=s.querySelectorAll('i'),cur=!player||player.lap<1?-1:!isFinite(player.s1)?0:!isFinite(player.s2)?1:2;
 is.forEach((e,j)=>{const c=TM.chips[j];e.style.background=c?SEC_C[c]:'';e.className=j===cur?'now':''})}
function tmNote(t,cls,sec=2.5){if(SIM)return;TM.note=t;TM.noteT=sec;const n=$('#hNote');if(!n)return;n.textContent=t;n.className='on '+(cls||'')}
function tmHud(dt){if(TM.noteT>0){TM.noteT-=dt;if(TM.noteT<=0){const n=$('#hNote');if(n)n.className=''}}
 if(player&&player.lap>=1&&!isFinite(player.s1)&&TM.chips[0]&&raceT-player.ls<.5){TM.chips=[0,0,0];tmChips()}}
function tmTargetUpd(){const tg=$('#hTarget');if(!tg||!RC)return;if(!tmSolo()){tg.textContent='';return}
 const T=trk.T,C=CATS[RC.ci],b=Math.min(S.best[recKey()]??1/0,player&&isFinite(player.best)?player.best:1/0),m=medalKy(recKey(),b),tg2=medalTargets(T.id,C.id);
 const nx=m<0?tg2[3]:m>0?tg2[m-1]:null;tg.innerHTML=nx?medalSvg(nx.i,13)+' '+tr(nx.n)+' '+fmt(nx.t):m===0?medalSvg(0,13)+' Rise':''}

/* ================= clasificación =================
   Karting: cronometrada (una sesión, el mejor tiempo arma la grilla). F4, Regional, F3 y F2: sesión única.
   Fórmula Mundial: Q1, Q2 y Q3 con eliminación, como en la máxima categoría (con 22 autos quedan afuera 6 y 6; Q3 es de 10). Cada sesión son dos vueltas lanzadas
   precedidas de un tramo de lanzamiento; los rivales marcan sus tiempos durante la sesión. */
let QW=null;
const qFmt=(ci,n)=>CATS[ci].id==='fm'?{ko:true,ses:['Q1','Q2','Q3'],out:(n||fieldN(ci)+1)>=20?[(n||fieldN(ci)+1)-16,6]:(n||fieldN(ci)+1)>=10?[3,3]:[1,1]}:{ko:false,ses:[CATS[ci].type==='kart'?'Cronometrada':'Clasificación']};
function startWeekend(race){const f=qFmt(race.ci,race.field.length+1);QW={race,f,stage:0,alive:null,grid:[],res:[]};const w=race.mode==='career'&&race.ses&&S.car?wkOf(S.car).qk:null;if(w&&f.ko&&w.id===race.ses.id&&w.stage>0&&w.stage<3){QW.stage=w.stage;QW.alive=w.alive.slice();QW.grid=w.grid.slice()}startQuali()}
function startQuali(){const Q=QW,R=Q.race,ref=refT(TRACKS[R.ti].id,CATS[R.ci].id)||90;
 if(!Q.alive)Q.alive=R.field.map(r=>r.n);
 Q.ai=R.field.filter(r=>Q.alive.includes(r.n)).map(r=>{const s=aiLvl(r,R),base=lapModel(ref,s.sk,s.lv)*(1+(Q.stage*-.002));
  let t=base*(1+((rnd()+rnd()+rnd())/3-.5)*.012);if(rnd()<.1)t+=ref*.01*(1+rnd());return{r,t:Math.round(t*1000)/1000,at:(.35+rnd()*.95)*ref}});
 startRace({mode:'quali',ci:R.ci,ti:R.ti,tod:R.tod,laps:2,field:[],q:Q})}
// en la sesión el auto sale desde un tramo antes de la línea, con la pista libre
function qPlace(roll=true){const N=trk.N,ds=trk.ds,mx=Math.round(Math.min(trk.L*.22,380)/ds),mn=Math.round(120/ds),k=player;
 // se busca la recta que termina en la línea: el auto sale alineado, sin curva por delante
 let b=0;while(b<mx&&Math.abs(trk.k[(N-1-b)%N])<.0035)b++;const back=b>=mn?Math.max(mn,b-Math.round(10/ds)):mx;
 const i=(N-back)%N,j=(i+2)%N;k.x=trk.px[i];k.z=trk.pz[i];k.h=Math.atan2(trk.px[j]-trk.px[i],trk.pz[j]-trk.pz[i]);k.idx=i;k.idx=locate(k);k.d=0;k.prog=k.prog0=k.idx;k.x0=k.x;k.z0=k.z;k.h0=k.h;k.steer=0;
 if(roll){const en=CATS[k.ci].en,vm=k.st.vmax,v=vm*.42;k.vf=v;k.vx=Math.sin(k.h)*v;k.vz=Math.cos(k.h)*v;if(en.gears){const G=en.gears;let g=1;while(g<G&&v>gTop(k.st,g)*.85)g++;k.gear=g;k.rpm=en.red*v/gTop(k.st,g)}}
 syncKart(k,0);camH=k.h}
function qRows(){const Q=QW,me={n:pilName(),sh:pilShort(),cc:S.pilot.cc,me:true,t:player&&isFinite(player.best)?player.best:1/0};
 const ai=Q.ai.map(a=>({n:a.r.n,sh:a.r.sh,cc:a.r.cc,c1:a.r.c1,t:raceT>=a.at||state==='results'?a.t:1/0}));
 return[me,...ai].sort((a,b)=>a.t-b.t)}
function qTowerBuild(){const r=$('#tRows');r.innerHTML='';const Q=QW;const all=[{n:pilName(),sh:pilShort(),cc:S.pilot.cc,me:true,c1:player.color},...Q.ai.map(a=>({n:a.r.n,sh:a.r.sh,cc:a.r.cc,c1:a.r.c1}))];
 Q.rowEl={};all.forEach(x=>{const el=document.createElement('div');el.className='tr'+(x.me?' me':'');el.innerHTML='<span class="p"></span><i></i><span class="n"></span><span class="g"></span>';el.querySelector('i').style.background=hexs(x.c1);el.querySelector('.n').textContent=x.sh;r.appendChild(el);Q.rowEl[x.me?'me':x.n]=el});
 $('#tower').classList.remove('solo');towN=Math.min(5,towFit(all.length));$('#tRows').style.height=`calc(${towN*23}px*var(--hs))`}
function qTower(){const Q=QW;if(!Q||!Q.rowEl)return;const rows=qRows(),pi0=rows.findIndex(x=>x.me),cut=Q.f.ko&&Q.stage<2?rows.length-Q.f.out[Q.stage]:99;const lo=towLo(pi0,rows.length);
 rows.forEach((x,i)=>{const el=Q.rowEl[x.me?'me':x.n];if(!el)return;const vis=i>=lo&&i<lo+towN;el.style.opacity=vis?1:0;el.style.transform=`translateY(${(i-lo)*100}%)`;el.children[0].textContent=i+1;el.classList.toggle('ko',i>=cut);
  el.children[3].textContent=!isFinite(x.t)?'—':i===0?fmt(x.t):'+'+decT(x.t-rows[0].t,3)});
 setT('#hPos',(pi0+1)+'/'+rows.length);setT('#hLap',(QW.f.ko?QW.f.ses[QW.stage]:tr(CATS[RC.ci].type==='kart'?'Crono':'Clasif.'))+' '+clamp(player.lap,1,laps)+'/'+laps)}
// fin de una sesión: tabla con la zona de eliminación y la grilla que va quedando
function qFinish(){const Q=QW,rows=qRows(),ko=Q.f.ko&&Q.stage<2,out=ko?Q.f.out[Q.stage]:0,cut=rows.length-out;
 Q.res[Q.stage]=rows.map(x=>({n:x.n,me:!!x.me,t:x.t,sh:x.sh,cc:x.cc,c1:x.c1}));
 const meOut=ko&&rows.findIndex(x=>x.me)>=cut;
 if(ko){const el=rows.slice(cut).map(x=>x.me?'me':x.n);Q.grid=el.concat(Q.grid);Q.alive=rows.slice(0,cut).filter(x=>!x.me).map(x=>x.n)}else Q.grid=rows.map(x=>x.me?'me':x.n).concat(Q.grid);
 return{rows,cut:ko?cut:99,meOut,last:!ko||Q.stage>=2}}
// si quedaste afuera, el resto de las sesiones se completa sin vos
function qSimRest(){const Q=QW,R=Q.race,ref=refT(TRACKS[R.ti].id,CATS[R.ci].id)||90;
 while(Q.stage<2){Q.stage++;const fld=R.field.filter(r=>Q.alive.includes(r.n)).map(r=>{const s=aiLvl(r,R);return{n:r.n,t:lapModel(ref,s.sk,s.lv)*(1+((rnd()+rnd()+rnd())/3-.5)*.012)}}).sort((a,b)=>a.t-b.t);
  if(Q.stage<2){const cut=fld.length-Q.f.out[Q.stage];Q.grid=fld.slice(cut).map(x=>x.n).concat(Q.grid);Q.alive=fld.slice(0,cut).map(x=>x.n)}else Q.grid=fld.map(x=>x.n).concat(Q.grid)}}
// saltar lo que queda de la clasificación: si ya marcaste un tiempo vale ese; si no, tu lugar sale de la dificultad, igual que con la clasificación apagada
const qSkipP=()=>{const Q=QW,t=player&&isFinite(player.best)?player.best:0;return t?Q.ai.filter(a=>a.t<t).length:Math.min(difGrid(Q.race.field.length+1),Q.ai.length)};
function qSkip(){const Q=QW;if(!Q)return;const p=qSkipP(),v=Q.ai.slice().sort((a,b)=>a.t-b.t).map(a=>a.r.n);v.splice(p,0,'me');Q.grid=v.concat(Q.grid);qToRace()}
function qGuarda(cont){const Q=QW,c=S.car;if(!Q||Q.hecha||Q.race.mode!=='career'||!Q.race.ses||!c)return;const w=wkOf(c);if(cont)w.qk={id:Q.race.ses.id,stage:Q.stage+1,alive:Q.alive.slice(),grid:Q.grid.slice()};else{Q.hecha=1;delete w.qk;wkPole(c,wkSes(c),Q.grid.slice());wkAdvance(c)}save()}
function qToRace(){const Q=QW;if(!Q)return;const g=Q.grid.slice();QW=null;if(Q.race.mode==='career'&&Q.race.ses){if(Q.hecha)careerSession();else{delete wkOf(S.car).qk;wkQDone(g)}return}startRace(Object.assign({},Q.race,{grid:g,qres:Q.res}))}

/* ---------- análisis en la pantalla de resultados ---------- */
function tmAnaHTML(){const en=LANG==='en',B=TM.best,key=recKey();let h='';
 const cell=(t,j,row)=>{if(!isFinite(t))return'<b>—</b>';const c=t<=TM.at[j]+1e-6?'p':row==='me'&&t<=TM.me[j]+1e-6?'g':'y';return`<b class="${c}">${decT(t,3)}</b>`};
 h+=`<h3>${L({es:'Sectores',en:'Sectors',pt:'Setores',it:'Settori',fr:'Secteurs',de:'Sektoren'})}</h3><div class="secg"><div class="sh"><span></span><span>S1</span><span>S2</span><span>S3</span><span>${L({es:'Vuelta ideal',en:'Ideal lap',pt:'Volta ideal',it:'Giro ideale',fr:'Tour idéal',de:'Ideale Runde'})}</span></div>`+
  `<div><span>${L({es:'Tu mejor de hoy',en:'Best today',pt:'Sua melhor de hoje',it:'Migliore di oggi',fr:'Meilleur du jour',de:'Beste heute'})}</span>${TM.me.map((t,j)=>cell(t,j,'me')).join('')}<b>${fmt(idealOf(TM.me))}</b></div>`+
  `<div><span>${L({es:'Tu mejor histórico',en:'All-time best',pt:'Sua melhor histórica',it:'Migliore di sempre',fr:'Meilleur absolu',de:'Beste aller Zeiten'})}</span>${TM.at.map((t,j)=>cell(t,j,'at')).join('')}<b>${fmt(idealOf(TM.at))}</b></div></div>`;
 // curvas: la mejor vuelta de hoy contra tu récord anterior; si no había, la última vuelta contra la mejor
 let A=null,lbl='';const valid=TM.laps.filter(l=>!l.inv&&l.tr),any=TM.laps.filter(l=>l.tr);
 if(B&&TM.ref0&&TM.ref0.tr){A=tmAnalyze(B,TM.ref0);lbl=B.t<TM.ref0.t?(L({es:`Tu mejor vuelta contra tu récord anterior (${fmt(TM.ref0.t)})`,en:`Best lap against your previous record (${fmt(TM.ref0.t)})`,pt:`Sua melhor volta contra o seu recorde anterior (${fmt(TM.ref0.t)})`,it:`Miglior giro contro il tuo record precedente (${fmt(TM.ref0.t)})`,fr:`Meilleur tour contre ton record précédent (${fmt(TM.ref0.t)})`,de:`Beste Runde gegen deinen vorigen Rekord (${fmt(TM.ref0.t)})`})):(L({es:`Tu mejor vuelta contra tu récord (${fmt(TM.ref0.t)})`,en:`Best lap against your record (${fmt(TM.ref0.t)})`,pt:`Sua melhor volta contra o seu recorde (${fmt(TM.ref0.t)})`,it:`Miglior giro contro il tuo record (${fmt(TM.ref0.t)})`,fr:`Meilleur tour contre ton record (${fmt(TM.ref0.t)})`,de:`Beste Runde gegen deinen Rekord (${fmt(TM.ref0.t)})`}))}
 else if(B&&valid.length>1){const o=valid.filter(l=>l!==B).pop();A=tmAnalyze(o,B);lbl=L({es:`Vuelta de ${fmt(o.t)} contra tu mejor (${fmt(B.t)})`,en:`Lap ${fmt(o.t)} against your best (${fmt(B.t)})`,pt:`Volta de ${fmt(o.t)} contra a sua melhor (${fmt(B.t)})`,it:`Giro da ${fmt(o.t)} contro il tuo migliore (${fmt(B.t)})`,fr:`Tour de ${fmt(o.t)} contre ton meilleur (${fmt(B.t)})`,de:`Runde ${fmt(o.t)} gegen deine beste (${fmt(B.t)})`})}
 // sin dos vueltas limpias: también cuentan las anuladas; con una sola (o ninguna completa), contra la vuelta modelo del auto
 if(!A||!A.length){const inv=any.some(l=>l.inv),srt=any.slice().sort((a,b)=>a.t-b.t),nt=L({es:' Incluye vueltas anuladas.',en:' Includes deleted laps.',pt:' Inclui voltas anuladas.',it:' Include i giri annullati.',fr:' Tours annulés compris.',de:' Mit gestrichenen Runden.'});
  if(any.length>1){const b=srt[0],o=any.filter(l=>l!==b).pop();A=tmAnalyze(o,b);lbl=(L({es:`Vuelta de ${fmt(o.t)} contra tu más rápida (${fmt(b.t)}).`,en:`Lap ${fmt(o.t)} against your fastest (${fmt(b.t)}).`,pt:`Volta de ${fmt(o.t)} contra a sua mais rápida (${fmt(b.t)}).`,it:`Giro da ${fmt(o.t)} contro il tuo più veloce (${fmt(b.t)}).`,fr:`Tour de ${fmt(o.t)} contre ton plus rapide (${fmt(b.t)}).`,de:`Runde ${fmt(o.t)} gegen deine schnellste (${fmt(b.t)}).`}))+(inv?nt:'')}
  else{const one=any[0]||(curTrace&&TM.cv?{tr:curTrace,v:TM.cv,b:TM.cb,part:1}:null),Mo=one&&tmModelLap();
   if(one&&TM.ref0&&TM.ref0.tr&&!one.part){A=tmAnalyze(one,TM.ref0);lbl=L({es:`Tu vuelta contra tu récord (${fmt(TM.ref0.t)})`,en:`Your lap against your record (${fmt(TM.ref0.t)})`,pt:`Sua volta contra o seu recorde (${fmt(TM.ref0.t)})`,it:`Il tuo giro contro il tuo record (${fmt(TM.ref0.t)})`,fr:`Ton tour contre ton record (${fmt(TM.ref0.t)})`,de:`Deine Runde gegen deinen Rekord (${fmt(TM.ref0.t)})`})}
   else if(one&&Mo){A=tmAnalyze(one,Mo).map(w=>Object.assign(w,{model:1}));lbl=(one.part?(L({es:'Las curvas que llegaste a hacer',en:'The corners you completed',pt:'As curvas que você chegou a fazer',it:'Le curve che hai completato',fr:'Les virages que tu as terminés',de:'Die Kurven, die du beendet hast'})):(L({es:'Tu vuelta',en:'Your lap',pt:'Sua volta',it:'Il tuo giro',fr:'Ton tour',de:'Deine Runde'})))+(L({es:` contra la vuelta de referencia (${fmt(Mo.t)}).`,en:` against the reference lap (${fmt(Mo.t)}).`,pt:` contra a volta de referência (${fmt(Mo.t)}).`,it:` contro il giro di riferimento (${fmt(Mo.t)}).`,fr:` contre le tour de référence (${fmt(Mo.t)}).`,de:` gegen die Referenzrunde (${fmt(Mo.t)}).`}))}}}
 h+=`<h3>${L({es:'Curva por curva',en:'Corner by corner',pt:'Curva a curva',it:'Curva per curva',fr:'Virage par virage',de:'Kurve für Kurve'})}</h3>`;
 if(A&&A.length){const L2=A.slice().sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,5),mx=Math.max(.05,...L2.map(x=>Math.abs(x.d)));
  h+=`<p class="anote">${lbl}</p>`+L2.map(w=>{const p=Math.min(50,Math.abs(w.d)/mx*50),lost=w.d>0;return`<div class="cn"><b>${L({es:'Curva',en:'Turn',pt:'Curva',it:'Curva',fr:'Virage',de:'Kurve'})} ${w.n}</b><div class="bar"><i style="${lost?`left:50%;width:${p}%;background:#ff6a52`:`right:50%;width:${p}%;background:#33e07a`}"></i></div><em>${(lost?'+':'−')+decT(Math.abs(w.d),2)}</em><small>${tmWhy(w)}</small></div>`}).join('')}
 else h+=`<p class="anote">${L({es:'Todavía no hay datos de curvas: pasá por lo menos una curva para ver dónde ganás y dónde perdés tiempo.',en:'No corner data yet: drive through at least one corner to see where you gain and lose time.',pt:'Ainda não há dados de curvas: passe por pelo menos uma curva para ver onde você ganha e onde perde tempo.',it:'Ancora nessun dato: percorri almeno una curva per vedere dove guadagni e dove perdi tempo.',fr:'Pas encore de données : passe au moins un virage pour voir où tu gagnes et où tu perds du temps.',de:'Noch keine Daten: Fahr mindestens eine Kurve, um zu sehen, wo du Zeit gewinnst und verlierst.'})}</p>`;
 const T=trk.T,C=CATS[RC.ci],tg=medalTargets(T.id,C.id),bb=S.best[key]??1/0,m=medalKy(key,bb);
 if(tg.length)h+=`<h3>${L({es:'Medallas',en:'Medals',pt:'Medalhas',it:'Medaglie',fr:'Médailles',de:'Medaillen'})}</h3><div class="mdl">`+tg.map(x=>`<div class="${m>=0&&m<=x.i?'got':''}">${medalSvg(x.i,16)}<b>${tr(x.n)}</b>${fmt(x.t)}</div>`).join('')+'</div>';
 return h}
// pestaña de los comisarios: solo en carreras, con la cantidad de decisiones
function rTabCom(on){const b=$('#rTabs [data-rt="2"]');b.hidden=!on;if(on){const n=comFilas().length;b.innerHTML=L({es:'Comisarios',en:'Stewards',pt:'Comissários',it:'Commissari',fr:'Commissaires',de:'Kommissare'})+(n?`<i>${n}</i>`:'')}}
const rTabN=()=>$$('#rTabs .rtab').filter(b=>!b.hidden).length,rTabI=()=>$$('#rTabs .rtab').findIndex(b=>b.classList.contains('on'));
function rTab(i){const t0=$('#rTabs .rtab');if(t0)t0.textContent=L({es:'Clasificación',en:'Results',pt:'Classificação',it:'Risultati',fr:'Résultats',de:'Ergebnis'});// «Clasificación» suelta se traduce como la sesión del sábado
 const o=$('#rTabs .on'),q=$$('#rTabs .rtab');q.forEach((b,j)=>b.classList.toggle('on',j===i));SOFT.tabs(o,q[i]);$('#rTbl').hidden=i!==0;$('#rAna').hidden=i!==1;$('#rCom').hidden=i!==2;if(i===1)$('#rAna').innerHTML=tmAnaHTML();if(i===2)$('#rCom').innerHTML=comHTML();if(i===0)requestAnimationFrame(()=>{rCabe();rShowMe()})}
// si un nombre no entra (nombre largo más la marca de sanción): primero se juntan las columnas y, si no alcanza, toda la tabla pasa al apellido, como en la tele
function rCabe(){const t=$('#rTbl');if(!t||t.hidden)return;const no=()=>[...t.querySelectorAll('tbody td:nth-child(2)')].some(d=>d.scrollWidth>d.clientWidth+1);t.classList.remove('ap','cor');if(no()){t.classList.add('ap');if(no())t.classList.add('cor')}}
// al abrir la clasificación, tu fila queda a la vista (centrada si la tabla se desplaza)
function rShowMe(){const t=$('#rTbl'),m=t&&t.querySelector('tr.me');if(!m||t.hidden)return;const th=t.querySelector('th'),rows=[...t.querySelectorAll('tbody tr')],R=e=>typeof lrect==='function'?lrect(e):e.getBoundingClientRect();/* con el celular vertical el juego se dibuja girado: medir en el sistema de la página, no de la pantalla */
 t.style.maxHeight='';t.scrollTop=0;if(!th||t.scrollHeight<=t.clientHeight+1)return;const sc=R(t).height/(t.offsetHeight||1)||1;
 // alto visible en filas enteras (medido, sirve con cualquier escala): el borde de abajo cae justo entre dos filas
 const bot=R(t).top+(t.clientTop+t.clientHeight)*sc;for(const q of rows){const g=R(q);if(g.bottom>bot+.5){if(bot-g.top>.5)t.style.maxHeight=(t.offsetHeight-(bot-g.top)/sc)+'px';break}}
 // tu fila al centro, en filas enteras; al final se corrige lo que falte para que la primera fila arranque justo debajo del encabezado
 const top=R(th).bottom,rh=R(m).height/sc||1,h=(top-R(t).top)/sc-t.clientTop,want=m.offsetTop-h-(t.clientHeight-h)/2+rh/2;t.scrollTop=Math.max(0,Math.round(want/rh)*rh);
 const f=rows.find(q=>R(q).bottom>top+.5);if(f){const d=(R(f).top-top)/sc;if(Math.abs(d)>.5)t.scrollTop+=d}}
addEventListener('resize',()=>{const t=$('#rTbl');if(t&&!t.hidden&&t.offsetParent)setTimeout(()=>{rCabe();rShowMe()},120)});
