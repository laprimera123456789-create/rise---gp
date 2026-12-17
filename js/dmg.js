'use strict';
/* ================= daños por pieza, contacto entre autos y rescate =================
   Cada auto es una caja orientada (largo y ancho reales del modelo, ruedas incluidas): el contacto se resuelve por
   separación de ejes (SAT), con el punto de contacto, el giro que produce el golpe y el roce lateral.
   El daño va a la pieza que recibió el golpe: alerón delantero, alerón trasero o una de las cuatro suspensiones.
   Los alerones se cambian en boxes; la suspensión no. Una suspensión rota o demasiado daño junto es abandono. */
const DMP=['fw','rw','fl','fr','rl','rr'];
const dmOf=k=>k.dm||(k.dm={fw:0,rw:0,fl:0,fr:0,rl:0,rr:0});
const dmLv=v=>v>=.6?2:v>=.2?1:0;
const dmOn=()=>!!(RC&&RC.dmg&&state==='race');
// efectos: agarre, velocidad final y tirón de la dirección (se recalculan solo cuando cambia algo)
function dmFx(k){const d=dmOf(k),isF=k.T.type!=='kart',fs=Math.max(d.fl,d.fr),rs=Math.max(d.rl,d.rr);
 k.dmG=(isF?(1-.115*Math.min(1,d.fw/.6))*(1-.08*d.rw):1)*(1-.07*fs)*(1-.06*rs);
 k.dmV=(isF?1-.025*d.rw:1)*(1-.035*Math.max(fs,rs));
 k.dmP=clamp((d.fr+d.rr-d.fl-d.rl)*.05,-.09,.09);
 k.dmg=isF?(d.fw>=.6?2:d.fw>=.2?1:0):0}
function dmReset(k){k.dm={fw:0,rw:0,fl:0,fr:0,rl:0,rr:0};k.dmG=k.dmV=1;k.dmP=0;k.dmg=0;k.ret=0;k.stk=0;k.ghost=0;k.dmBoxSaid=0;k.dmSusSaid=0}
// ¿vale la pena parar? solo si hay algo que boxes arregla (alerones)
const dmBoxWorth=k=>{const d=dmOf(k);return k.T.type!=='kart'&&(d.fw>=.2||d.rw>=.3)};
const dmBoxAI=k=>{const d=dmOf(k);return k.T.type!=='kart'&&(d.fw>=.4||d.rw>=.5)};
const dmTotal=k=>{const d=dmOf(k);return DMP.reduce((s,p)=>s+d[p],0)};
// golpe en coordenadas locales del auto (lx: derecha, lz: adelante), con la velocidad de impacto en m/s
// car: roce entre autos (más tolerante que un muro). La IA se rompe menos y abandona como mucho dos autos por carrera,
// como en una carrera real: los toques en el pelotón son frecuentes y casi nunca terminan en abandono
function dmHit(k,lx,lz,v,car){if(!dmOn()||k.fin||k.dnf||k.pitPh||k.ghost>0)return;const isF=k.T.type!=='kart',human=k===player&&!SIM,th=(isF?3.2:2.6)+(car?2.4:0),sp=isF?17:12;
 let a=clamp((v-th)/sp,0,1)*(car?.6:1)*(human?1:.55);if(a<=0)return;
 const d=dmOf(k),hl=k.T.len/2,hw=k.T.width/2,zf=lz/hl,xs=lx>=0?'r':'l',add=(p,x)=>{d[p]=Math.min(1,d[p]+x)},b0={...d};
 if(zf>.55){if(isF)add('fw',a*1.15);if(Math.abs(lx)>hw*.35)add('f'+xs,a*.45);else{add('fl',a*.12);add('fr',a*.12)}}
 else if(zf<-.55){if(isF)add('rw',a*.85);add('r'+xs,a*(isF?.35:.55))}
 else add((zf>=0?'f':'r')+xs,a*.6);
 dmFx(k);const lost=isF&&b0.fw<.6&&d.fw>=.6;
 if(lost&&!SIM){if(k.m&&k.m.nose)noseDebris(k);vscDebris(k)}
 let broke=['fl','fr','rl','rr'].some(p=>d[p]>=.95)||(isF&&d.rw>=.98)||dmTotal(k)>=3.2;
 if(broke&&!human&&(RC.aiRet||0)>=2){for(const p of['fl','fr','rl','rr','rw'])d[p]=Math.min(d[p],.88);broke=false;dmFx(k)}
 if(broke){if(!human)RC.aiRet=(RC.aiRet||0)+1;dmRetire(k);return}
 if(k===player&&!SIM){const nw=DMP.filter(p=>dmLv(d[p])>dmLv(b0[p]));if(nw.length){snd('deny');vib(60);const p=nw[0],red=dmLv(d[p])===2;
   flash(p==='fw'?(d.fw>=.6?L({es:'Perdiste el alerón delantero',en:'You lost the front wing'}):L({es:'Alerón delantero dañado: el auto subvira',en:'Front wing damaged: the car understeers'}))
    :p==='rw'?L({es:red?'Alerón trasero roto: la cola se mueve':'Alerón trasero tocado',en:red?'Rear wing broken: the rear is loose':'Rear wing damaged'})
    :L({es:'Suspensión '+dmName(p)+(red?' muy dañada: el auto tira para un lado':' tocada'),en:dmName(p)+' suspension '+(red?'badly damaged: the car pulls to one side':'damaged')}),2000,true)}
  dmAdvise();updBoxB();updDmg()}}
function dmName(p){return LANG==='en'?{fl:'front left',fr:'front right',rl:'rear left',rr:'rear right'}[p]:{fl:'delantera izquierda',fr:'delantera derecha',rl:'trasera izquierda',rr:'trasera derecha'}[p]}
// consejo del ingeniero: parar solo si sirve
function dmAdvise(){const k=player,d=dmOf(k);if(!RC.box||k.pitReq||k.pitPh)return;
 if(dmBoxWorth(k)){if(!k.dmBoxSaid){k.dmBoxSaid=1;setTimeout(()=>{if(state==='race'&&dmBoxWorth(player)&&!player.pitReq&&!player.pitPh)radSay(L({es:'Box, box: '+(d.fw>=.2?'dañaste la nariz, entrá y la cambiamos.':'dañaste el alerón trasero, entrá y lo cambiamos.'),en:'Box, box: '+(d.fw>=.2?'front wing damage, come in for a new nose.':'rear wing damage, come in and we change it.')})+radBoxHint(),3,'dmg',20)||flash(L({es:'Box recomendado: '+(d.fw>=.2?'cambiamos la nariz':'cambiamos el alerón trasero'),en:'Box recommended: '+(d.fw>=.2?'we change the nose':'we change the rear wing')}),2000,true)},2100)}}
 else if(!k.dmSusSaid&&['fl','fr','rl','rr'].some(p=>d[p]>=.2)){k.dmSusSaid=1;setTimeout(()=>{if(state==='race')flash(L({es:'La suspensión no se arregla en boxes: seguí en pista',en:'Suspension cannot be fixed in the pits: stay out'}),2000)},2100)}}
function dmRepair(k){const d=dmOf(k),fx=d.fw>=.2,rx=d.rw>=.3;if(fx)d.fw=0;if(rx)d.rw=0;dmFx(k);k.dmBoxSaid=0;return{fx,rx}}
const dmPitTime=k=>{const d=dmOf(k);return(d.fw>=.2?3.4:0)+(d.rw>=.3?7.5:0)};
// abandono: el auto se va al costado y se detiene
function dmRetire(k){if(k.dnf)return;k.dnf=true;k.ret=raceT;k.pitReq=false;
 if(k===player&&!SIM){snd('deny');vib(200);flash(L({es:'Abandono: el auto no puede seguir',en:'Retired: the car cannot go on'}),2600,true);updDmg();
  setTimeout(()=>{if(state==='race'&&player.dnf)through(()=>finishRace({dnf:true}),200,300)},3200)}
 else if(!SIM&&state==='race')flash(L({es:'Abandono: ',en:'Retired: '})+k.short,1600)}
// auto abandonado: frena y se estaciona fuera de la pista
function dmPark(k,dt){k.vf*=Math.exp(-dt*1.6);const s=Math.sign(k.d)||1,i=k.idx,P=trk.pit,pc=P&&s===P.s&&(i>=trk.N-P.n||i<P.n),tgt=s*(pc?P.wo-1.3:trk.W/2+Math.min(6,trk.wall-trk.W/2-1.5));
 const dd=(tgt-k.d)*Math.min(1,dt*.8);k.x+=trk.nx[i]*dd;k.z+=trk.nz[i]*dd;k.vx=Math.sin(k.h)*k.vf;k.vz=Math.cos(k.h)*k.vf;k.x+=k.vx*dt;k.z+=k.vz*dt;k.thr=0}

/* ---------- contacto entre dos autos (cajas orientadas) ---------- */
const _ax=[[0,0],[0,0],[0,0],[0,0]];
function obbCorners(k,o){const hl=k.T.len/2,hw=k.T.width/2,fx=Math.sin(k.h),fz=Math.cos(k.h),rx=fz,rz=-fx;let n=0;
 for(const a of[1,-1])for(const b of[1,-1]){o[n][0]=k.x+fx*hl*a+rx*hw*b;o[n][1]=k.z+fz*hl*a+rz*hw*b;n++}return o}
const _cA=[[0,0],[0,0],[0,0],[0,0]],_cB=[[0,0],[0,0],[0,0],[0,0]];
function inBox(k,x,z){const dx=x-k.x,dz=z-k.z,fx=Math.sin(k.h),fz=Math.cos(k.h);return Math.abs(dx*fx+dz*fz)<=k.T.len/2&&Math.abs(dx*fz-dz*fx)<=k.T.width/2}
function carContact(A,B){if(Math.abs((A.y||0)-(B.y||0))>2)return;
 const fA=[Math.sin(A.h),Math.cos(A.h)],fB=[Math.sin(B.h),Math.cos(B.h)];_ax[0]=fA;_ax[1]=[fA[1],-fA[0]];_ax[2]=fB;_ax[3]=[fB[1],-fB[0]];
 const dx=B.x-A.x,dz=B.z-A.z,hlA=A.T.len/2,hwA=A.T.width/2,hlB=B.T.len/2,hwB=B.T.width/2;let best=1e9,nx=0,nz=0;
 for(const u of _ax){const rA=hlA*Math.abs(fA[0]*u[0]+fA[1]*u[1])+hwA*Math.abs(fA[1]*u[0]-fA[0]*u[1]),rB=hlB*Math.abs(fB[0]*u[0]+fB[1]*u[1])+hwB*Math.abs(fB[1]*u[0]-fB[0]*u[1]),dd=dx*u[0]+dz*u[1],o=rA+rB-Math.abs(dd);
  if(o<=0)return;if(o<best){best=o;const s=dd<0?-1:1;nx=u[0]*s;nz=u[1]*s}}
 // punto de contacto: esquinas de uno dentro del otro
 obbCorners(A,_cA);obbCorners(B,_cB);let cx=0,cz=0,c=0;for(const p of _cB)if(inBox(A,p[0],p[1])){cx+=p[0];cz+=p[1];c++}for(const p of _cA)if(inBox(B,p[0],p[1])){cx+=p[0];cz+=p[1];c++}
 if(c){cx/=c;cz/=c}else{cx=(A.x+B.x)/2;cz=(A.z+B.z)/2}
 const ov=best/2;A.x-=nx*ov;A.z-=nz*ov;B.x+=nx*ov;B.z+=nz*ov;
 const rv=(B.vx-A.vx)*nx+(B.vz-A.vz)*nz;if(rv>=0)return;
 const j=-rv*.6,tx=-nz,tz=nx,vt=(B.vx-A.vx)*tx+(B.vz-A.vz)*tz,jt=clamp(-vt*.12,-j*.5,j*.5);
 A.vx-=nx*j+tx*jt;A.vz-=nz*j+tz*jt;B.vx+=nx*j+tx*jt;B.vz+=nz*j+tz*jt;
 // giro por el golpe fuera del centro de masa (más liviano el kart)
 const kr=(k,sx,sz)=>{const rx=cx-k.x,rz=cz-k.z,Jx=sx*(nx*j+tx*jt),Jz=sz*(nz*j+tz*jt),g=k.T.type==='kart'?.03:.016;k.h+=clamp((rz*Jx-rx*Jz)*g,-.14,.14)};kr(A,-1,-1);kr(B,1,1);
 const hit=-rv;if((A===player||B===player)&&hit>1.5){if(hit>3)player.hits=(player.hits||0)+1;thud(Math.min(1,hit/10),'car');shake=Math.min(.35,hit/30);vib(25)}
 if(hit>3){const loc=(k)=>{const dx2=cx-k.x,dz2=cz-k.z,fx=Math.sin(k.h),fz=Math.cos(k.h);return[dx2*fz-dz2*fx,dx2*fx+dz2*fz]};const la=loc(A),lb=loc(B);dmHit(A,la[0],la[1],hit,1);dmHit(B,lb[0],lb[1],hit,1)}}

/* ---------- muro: la esquina del auto que más se pasa define el choque ---------- */
let pitHint=-1;
// columna del arco al alcance de los autos (la horquilla que desemboca en la meta comparte la escapatoria): obstáculo sólido, como un muro
function postContact(k){const P=trk.posts;if(!P||!P.length)return;const N=trk.N,i=k.idx;if(Math.min(i,N-i)*trk.ds>45)return;
 const hl=k.T.len/2,hw=k.T.width/2,fx=Math.sin(k.h),fz=Math.cos(k.h),rx=fz,rz=-fx;
 for(const[cx,cz,r]of P){const dx=cx-k.x,dz=cz-k.z;if(dx*dx+dz*dz>(r+hl+hw)**2)continue;
  // punto del auto (caja orientada) más cercano al centro de la columna
  const a=clamp(dx*fx+dz*fz,-hl,hl),b=clamp(dx*rx+dz*rz,-hw,hw),qx=k.x+fx*a+rx*b,qz=k.z+fz*a+rz*b;let ux=qx-cx,uz=qz-cz,d=Math.hypot(ux,uz);if(d>=r)continue;
  if(d<1e-4){d=Math.hypot(dx,dz)||1;ux=-dx/d;uz=-dz/d;d=0}else{ux/=d;uz/=d}
  const pen=r-d;k.x+=ux*pen;k.z+=uz*pen;k.d+=(ux*trk.nx[i]+uz*trk.nz[i])*pen;const vn=-(k.vx*ux+k.vz*uz);if(vn<=0)continue;
  k.vx+=ux*vn*1.3;k.vz+=uz*vn*1.3;k.vx*=.82;k.vz*=.82;
  if(k===player&&vn>2.5){thud(Math.min(1,vn/14),'wall');shake=Math.min(.5,vn/22);vib(Math.min(80,vn*6))}
  if(vn>3)dmHit(k,b,a,vn*1.1)}}
function wallContact(k){postContact(k);const WL=trk.wall,i=k.idx,ux=trk.nx[i],uz=trk.nz[i],hl=k.T.len/2,hw=k.T.width/2,fx=Math.sin(k.h),fz=Math.cos(k.h),rx=fz,rz=-fx;
 // zona de boxes: el muro exterior se corre hasta los garajes y el muro de boxes separa la calle de la pista desde los dos lados
 let lo=WL,hi=WL,inr=0,shut=false;const P=trk.pit;if(P){const N=trk.N,core=i>=N-P.n||i<P.n;if(core||i>=N-P.n-P.en||i<P.n+P.ex){let lim;
  // la calle de boxes solo se abre con la parada pedida: sin pedirla, la línea blanca de la entrada (y de la salida) hace de muro
  shut=!k.pitReq&&!k.pitPh&&RC&&RC.box&&state==='race';
  if(core){const ln=!shut&&k.d*P.s>P.wo+.25;lim=ln?P.o+4.4:P.wo;if(ln)inr=P.wo+.5}else lim=shut?Math.min(WL,Math.max(trk.W/2+1.2,P.sep(i)-.3)):Math.max(WL,P.road(i)+.4);if(P.s>0)hi=lim;else lo=lim}}
 let ex=0,s=0,ca=0,cb=0;for(const a of[1,-1])for(const b of[1,-1]){const o=(fx*hl*a+rx*hw*b)*ux+(fz*hl*a+rz*hw*b)*uz,dl=k.d+o,Lm=dl>0?hi:lo;if(Math.abs(dl)-Lm>ex){ex=Math.abs(dl)-Lm;s=Math.sign(dl);ca=a;cb=b}if(inr&&inr-dl*P.s>ex){ex=inr-dl*P.s;s=-P.s;ca=a;cb=b}}
 if(ex<=0)return;k.x-=ux*s*ex;k.z-=uz*s*ex;k.d-=s*ex;const vn=(k.vx*ux+k.vz*uz)*s;if(vn<=0)return;
 if(shut&&s===P.s&&Math.abs(k.d)<WL-1){k.vx-=ux*s*vn;k.vz-=uz*s*vn;if(k===player&&!SIM&&pitHint!==k.lap){pitHint=k.lap;flash(L({es:'Para entrar a boxes, tocá Boxes',en:'To enter the pits, tap Box'}),1800,true)}return}
 k.vx-=ux*s*vn*1.3;k.vz-=uz*s*vn*1.3;k.vx*=.82;k.vz*=.82;
 // el golpe en una esquina hace girar el auto contra el muro
 const lever=(fx*hl*ca+rx*hw*cb)*(-uz*s)-(fz*hl*ca+rz*hw*cb)*(-ux*s);k.h+=clamp(-lever*vn*.004,-.12,.12);
 if(k===player&&vn>2.5){thud(Math.min(1,vn/14),'wall');shake=Math.min(.5,vn/22);vib(Math.min(80,vn*6))}
 if(vn>3)dmHit(k,hw*cb,hl*ca*(Math.abs((fx*ux+fz*uz))>.55?1:.3),vn*1.1)}

/* ---------- auto trabado: aviso de marcha atrás y, si sigue, vuelta a la pista ---------- */
function stuckTick(k,dt){if(state!=='race'||k.fin||k.dnf||k.pitPh)return;if(k.ghost>0)k.ghost-=dt;
 const slow=Math.abs(k.vf)<1.2&&(Math.abs(k.d)>trk.W/2-1||k.off);k.stk=slow?(k.stk||0)+dt:0;
 if(k===player&&!SIM&&slow&&k.stk>1.6&&k.stk-dt<=1.6)flash(L({es:'Mantené el freno para ir marcha atrás',en:'Hold brake to reverse'}),1800,true);
 if(k.stk>(k===player?6:2.5))rescue(k)}
function rescue(k){const i=k.idx,N=trk.N,j=(i+2)%N,s=Math.sign(k.d)||1,d=s*Math.min(Math.abs(k.d),trk.W/2-1.4);
 k.x=trk.px[i]+trk.nx[i]*d;k.z=trk.pz[i]+trk.nz[i]*d;k.h=Math.atan2(trk.px[j]-trk.px[i],trk.pz[j]-trk.pz[i]);k.vx=k.vz=k.vf=0;k.d=d;k.stk=0;k.ghost=2.5;k.steer=0;
 if(k===player&&!SIM){flash(L({es:'Los comisarios te devolvieron a la pista',en:'Marshals put you back on track'}),1800,true);snd('ok')}}

/* ---------- diagrama del auto en la HUD ---------- */
// diagramas vistos desde arriba: carrocería gris, cockpit oscuro, piezas que se rompen en blanco/ámbar/rojo; todo con contorno para leerse sobre cualquier fondo
const DMSVG={f:`<svg viewBox="0 0 40 84" aria-hidden="true"><path class="s" d="M10.4 16.5 17.6 15.2M10.4 22.5 17.4 23.4M29.6 16.5 22.4 15.2M29.6 22.5 22.6 23.4M10 60.5 13.6 58.6M10 66 15.6 66.6M30 60.5 26.4 58.6M30 66 24.4 66.6"/><path class="b" d="M18.7 9.4H21.3L22.6 22 24.6 24V33L29.6 37.5 30.6 43V52L28.6 58.5 25 63 23.2 68.5 24.8 71V74.5H15.2V71L16.8 68.5 15 63 11.4 58.5 9.4 52V43L10.4 37.5 15.4 33V24L17.4 22Z"/><ellipse class="c" cx="20" cy="31" rx="2.5" ry="4.8"/>
 <path data-p="fw" d="M2.5 7.8 4 3.2H36L37.5 7.8V9.6H2.5Z"/><rect data-p="fl" x="4" y="13" width="6.4" height="13" rx="1.8"/><rect data-p="fr" x="29.6" y="13" width="6.4" height="13" rx="1.8"/><rect data-p="rl" x="2" y="57" width="8" height="16" rx="2"/><rect data-p="rr" x="30" y="57" width="8" height="16" rx="2"/><path data-p="rw" d="M7 71.5H9.6V75H30.4V71.5H33V82H7Z"/></svg>`,
 kart:`<svg viewBox="0 0 40 60" aria-hidden="true"><path class="s" d="M8.5 15H13M31.5 15H27M9 45.5H31"/><path class="b" d="M12.5 2H27.5L30 9.5H10Z"/><rect class="b" x="13" y="9" width="14" height="38" rx="2"/><rect class="b" x="5.5" y="24" width="6.5" height="14" rx="2"/><rect class="b" x="28" y="24" width="6.5" height="14" rx="2"/><path class="c" d="M15.5 27H24.5L25.5 40.5Q20 44 14.5 40.5Z"/><path class="s" d="M16 21.5Q20 19 24 21.5"/><rect class="b" x="6" y="54" width="28" height="4" rx="1.5"/><rect data-p="fl" x="1.5" y="9" width="7" height="12" rx="2"/><rect data-p="fr" x="31.5" y="9" width="7" height="12" rx="2"/><rect data-p="rl" x=".5" y="38" width="8.5" height="15" rx="2.2"/><rect data-p="rr" x="31" y="38" width="8.5" height="15" rx="2.2"/></svg>`};
function dmHudInit(){const e=$('#hCar');if(!e)return;const on=!!(RC&&RC.dmg&&player);e.classList.toggle('on',on);if(!on)return;const ty=player.T.type==='kart'?'kart':'f';if(e.dataset.ty!==ty){e.innerHTML=DMSVG[ty];e.dataset.ty=ty}e.querySelectorAll('[data-p]').forEach(p=>p.setAttribute('class',''))}
// «Box recomendado» va en la columna de avisos (en celular y en compu); el botón de boxes solo titila: un cartel colgado de él tapaba la cubierta
function updDmg(){const e=$('#hDmg'),c=$('#hCar');if(!player)return;const d=dmOf(player);
 if(c&&c.classList.contains('on')){let any=0;c.querySelectorAll('[data-p]').forEach(p=>{const lv=dmLv(d[p.dataset.p]);if(lv)any=1;p.setAttribute('class',lv===2?'r':lv?'y':'')});c.classList.toggle('dmg',!!any)}
 if(!e)return;let t='';if(player.dnf)t=L({es:'Abandono',en:'Retired'});else if(RC&&RC.box&&dmBoxWorth(player)&&!player.pitPh&&!player.pitReq)t=L({es:'Box recomendado',en:'Box recommended'});if(window.updBoxB)updBoxB();
 e.textContent=t;e.classList.toggle('on',!!t)}
