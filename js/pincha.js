/* ================= gomas que se gastan y se pinchan =================
   DESGASTE A LA VISTA. Cada rueda lleva su propio uso (gomUso): arranca lisa y satinada, a las pocas vueltas queda mate, a media vida le sale grano y polvo de goma, y pasada
   de uso el hombro de adentro muestra la carcasa. El dato viaja en la escala del eje de la rueda (y = uso, z = desinflada), como el giro: no hace falta un material por rueda.
   PINCHADURAS. Tres causas, cada una con la rueda que corresponde:
   - uso: con la goma pasada de su vida útil. El riesgo crece con el cuadrado de lo que se pasó: 20 % más, 15 %; 30 % más, 30 %; 45 % más, 56 %. Falla la que más trabajó.
   - resto: pisar un pedazo de carbono, con la rueda que le pasó por encima. El plástico de los karts no corta.
   - toque: la punta de un alerón delantero contra la goma trasera del otro.
   La goma pierde aire de golpe (1 a 2 s) o de a poco (8 a 18 s). Sin aire dobla y frena menos con ese tren, tira hacia ese lado y no pasa de la mitad de la máxima. Si se la
   sigue exigiendo se deshace: a 100 km/h aguanta más de un minuto, a 180 unos 12 s. En el Mundial se cambia el juego entero (las cuatro tienen que ser del mismo compuesto);
   en F2, F3, Regional y F4, solo la rueda dañada. */
const PCM={f:1,r:1,t:0,H:.066};
const pchOn=()=>dmOn()&&!!RC.box&&!!trk.pit;
// uso de cada rueda: 0 nueva, 1 en el límite de su vida útil. El lado que más curvas cargó va adelantado
function gomUso(k,i){if(!RC||!trk||k.gNu>>i&1)return 0;const kt=k.T.type==='kart',n=trk.N*Math.max(1,laps||1),pr=Math.max(0,k.prog||0);let u;
 if(RC.pit)u=(k.tu||0)/(TYRES[k.tc]||TYRES[1]).life;else if(RC.dmg)u=Math.max(0,pr/n-(k.gPu?k.gPu[i]||0:0))*(kt?.95:.85);else u=Math.min(.6,pr/trk.N*.12);
 const a=k.cgL||0,b=k.cgR||0,s=a+b>60?((i&1?b:a)/(a+b)-.5)*.7:0;return Math.max(0,u*(1+s)*(i<2?.97:1.05))}
function gomEsc(k,i,w){w.scale.y=1+.001*clamp(gomUso(k,i)/1.3,0,1);const p=k.pch;w.scale.z=1+.001*(p&&!(k.gNu>>p.w&1)&&(p.w===i||i===2&&p.w===3&&k.m.ru&&k.m.ru.length<4)?p.f+.5*p.d*(p.f>.99):0)}
// qué rueda trabajó más: girar a la izquierda carga las de la derecha. Las de atrás, además, traccionan
function pchCual(k){const a=k.cgL||1,b=k.cgR||1,q=clamp(a/(a+b),.15,.85);return(rnd()<.45?0:2)+(rnd()<q?0:1)}
function pchDa(k,w,c){if(k.pch||!pchOn()||k.dnf||k.fin||k.pitPh>1||k.T.type==='kart')return false;const q=rnd();k.pch={w,c,a:1,f:0,d:0,t:0,v:q<.3?1.1+rnd()*.9:8+rnd()*10,s:0,n:0};
 if(k!==player)RC.pchN=(RC.pchN||0)+1;else if(!SIM)thud(q<.3?.6:.25,'car');return true}
function pchCero(k){const p=k.pch;if(p&&trk){(k.gPu||(k.gPu=[0,0,0,0]))[p.w]=Math.max(0,k.prog||0)/(trk.N*Math.max(1,laps||1))}k.pch=null}
// un pedazo de carbono pasó por debajo del auto: ¿lo pisó una rueda? (b: a cuánto del medio, positivo a la izquierda)
function pchResto(k,p,b){if(k.pch||!pchOn()||SIM)return;const T=k.T,x=Math.abs(b),r=(p.r||.2)*.6,F=Math.abs(x-T.fx)<T.twF/2+r,A=Math.abs(x-T.rx)<T.twR/2+r;if(!F&&!A)return;
 if(k===player?rnd()<.37*DIF().dm:(RC.pchN||0)<2&&rnd()<.11)pchDa(k,(F&&(!A||rnd()<.45)?0:2)+(b>0?0:1),'r')}
// punta del alerón delantero de uno contra la goma trasera del otro. P y Q: el punto de contacto visto desde cada auto (x a la izquierda, z adelante)
function pchToque(A,B,ax,az,bx,bz,hit){if(!pchOn()||A.T.type==='kart'||hit<1.2)return;for(const[k,x,z,o,oz]of[[A,ax,az,B,bz],[B,bx,bz,A,az]]){const T=k.T;if(k.pch||oz<o.T.len*.34||Math.abs(z-T.rz)>.55||Math.abs(x)<T.rx-T.twR/2-.1)continue;
  if(rnd()<(k===player?.26*DIF().dm:SIM?.05:(RC.pchN||0)<2?.08:0)*Math.min(1,hit/4))pchDa(k,x>0?2:3,'t')}}
/* cada paso de física: cuánto trabajó cada lado, riesgo por uso, pérdida de aire y goma que se deshace */
function pchPaso(k,dt){const V=Math.abs(k.vf);if(V>6&&k.wy&&!k.pitPh){const c=V*k.wy*dt;if(c>0)k.cgR=(k.cgR||0)+c;else k.cgL=(k.cgL||0)-c}
 const p=k.pch;if(p){if(k.pitPh>2)return;p.t+=dt;p.a=Math.max(0,p.a-dt/p.v);p.f=sstep(.82,.18,p.a);if(p.f>.5&&V>14)p.d=Math.min(1,p.d+dt*.085*((V-14)/35)**2);
  if(!p.s&&p.a<.74){p.s=1;if(k===player&&!SIM&&!k.fin)pchAviso(k)}return}
 if(!RC.pit||k.pitPh||k.fin||k.dnf||!pchOn())return;const L=TYRES[k.tc].life,w=k.tu/L;if(w<.5){k.pchA=0;return}if(w<=1)return;
 if(rnd()<8*(w-1)*V*dt/(trk.L*laps)*cliUso(k)/L*(k===player?DIF().dm:.3)){pchDa(k,pchCual(k),'u');return}
 if(k===player&&!SIM&&w>1.07&&!k.pchA&&k.lap<laps){k.pchA=1;radSay(()=>L_pch('uso')+(k.pitReq?'':radBoxHint()),3,'pchu',40,()=>player===k&&!k.pch&&!k.pitPh)}}
/* cuánto le queda a cada tren. La rueda desinflada pesa más cuando va cargada: la izquierda, al doblar a la derecha */
function pchMal(k,inp){const p=k.pch,iz=!(p.w&1),c=clamp(.5+(iz?1:-1)*k.steer*.5,0,1),g=1-p.f*(.27+.42*c+.12*p.d);PCM.f=p.w<2?g:1;PCM.r=p.w<2?1:Math.max(.55,g);PCM.t=(iz?-1:1)*p.f*((k===player&&!AUTOP?.06:.035)+.06*(inp.brk||0));return PCM}
const pchTope=k=>k.pch?1-.50*k.pch.f:1,/* a qué velocidad se anima a doblar un rival con la goma en el piso */pchVt=k=>k.pch?1-.42*k.pch.f:1;
// ¿lleva una rueda para cambiar?
const pchMala=k=>!!(k.pch&&k.pch.f>.05);
function L_pch(q){return L({es:'Las gomas están pasadas de uso: si seguís, se puede pinchar una. Entrá a boxes.',en:'The tyres are past their life: one could let go. Box as soon as you can.',pt:'Os pneus passaram da vida útil: um pode furar. Entre nos boxes.',it:'Le gomme sono oltre la loro vita: se ne può forare una. Rientra ai box.',fr:'Les pneus ont dépassé leur durée de vie : l’un d’eux peut lâcher. Rentre aux stands.',de:'Die Reifen sind über ihre Lebensdauer: Einer kann platzen. Komm an die Box.'})}
const pchN=k=>dmName(DMR[k.pch.w]);
function pchAviso(k){const p=k.pch,n=pchN(k),j=RC.pit,u=k.lap>=laps,ok=()=>player===k&&k.pch===p&&!k.pitPh&&state==='race',c={u:L({es:': la goma no daba más',en:': the tyre was worn through',pt:': o pneu não aguentou',it:': la gomma era finita',fr:' : le pneu était à bout',de:': Der Reifen war durch'}),r:L({es:' con un resto de carbono',en:' on carbon debris',pt:' num resto de carbono',it:' su un detrito di carbonio',fr:' sur un débris de carbone',de:' durch ein Carbonteil'}),t:L({es:' en el toque',en:' in the contact',pt:' no toque',it:' nel contatto',fr:' dans le contact',de:' bei der Berührung'})}[p.c]||'';
 const f=L({es:'Pinchadura: rueda '+n,en:'Puncture: '+n,pt:'Pneu furado: roda '+n,it:'Foratura: '+n,fr:'Crevaison : roue '+n,de:'Reifenschaden: '+n});flash(f,2200,true);
 radSay(()=>u?L({es:`Pinchaste la ${n}${c}. Es la última vuelta: traelo despacio hasta la bandera.`,en:`Puncture, ${n}${c}. It is the last lap: nurse it to the flag.`,pt:`Furou a ${n}${c}. É a última volta: traga devagar até a bandeira.`,it:`Foratura, ${n}${c}. È l’ultimo giro: portala piano al traguardo.`,fr:`Crevaison, ${n}${c}. C’est le dernier tour : ramène-la doucement à l’arrivée.`,de:`Reifenschaden ${n}${c}. Letzte Runde: Bring ihn langsam ins Ziel.`})
  :L({es:`Pinchaste la ${n}${c}. Bajá el ritmo y entrá a boxes: ${j?'te ponemos un juego nuevo':'te cambiamos esa rueda'}.`,en:`Puncture, ${n}${c}. Slow down and box: ${j?'we fit a fresh set':'we change that wheel'}.`,pt:`Furou a ${n}${c}. Baixe o ritmo e entre nos boxes: ${j?'colocamos um jogo novo':'trocamos essa roda'}.`,it:`Foratura, ${n}${c}. Rallenta e rientra ai box: ${j?'montiamo un treno nuovo':'cambiamo quella ruota'}.`,fr:`Crevaison, ${n}${c}. Ralentis et rentre aux stands : ${j?'on monte un train neuf':'on change cette roue'}.`,de:`Reifenschaden ${n}${c}. Fahr langsam und komm an die Box: ${j?'Du bekommst einen neuen Satz':'Wir wechseln dieses Rad'}.`})+(k.pitReq?'':radBoxHint()),4,'pch',20,ok);updBoxB();updDmg()}
/* ---- a la vista: la rueda baja hasta que la goma aplastada apoya, el auto se inclina hacia esa punta y, si se sigue, quedan tiras de goma sueltas ---- */
const _pcG={g:null,m:null},_pcV={};
function pchVista(k,dt){const m=k.m,p=k.pch;if(!p||!(p.f>.01)||k.gNu>>p.w&1){if(m.pcT){for(const o of m.pcT)o.parent&&o.parent.remove(o);m.pcT=null}if(m.pcZ){m.pcZ=0;m.rw.rotation.z=0}return}
 const T=m.T,i=p.w,R=i<2?T.fr:T.rr,h=p.f*(PCM.H+.016*p.d)*R/.36,iz=i&1?-1:1,ad=i<2?1:-1,U=m.ru;
 if(i<2)m.fw[i].pv.position.y-=h;else if(U&&U.length>3&&U[2].w.parent===m.rw){U[i].w.position.y-=h}else if(m.rw){m.rw.position.y-=h*.5;m.rw.rotation.z=-iz*h*.5/T.rx;m.pcZ=1}
 const V=Math.abs(k.vf),a=k.rue?k.rue.a[Math.min(i,(U?U.length:3)-1)]:0,/* la goma vacía golpea el piso en cada vuelta: el auto entero cabecea de ese lado */z=(.0035+.0075*Math.min(1,p.d*2))*p.f*Math.min(1,V/16)*Math.sin(a*2)*(camOnb&&k===player?.35:1);m.b.rotation.z+=iz*z*.55;
 m.b.rotation.z-=iz*h*.50/(i<2?T.fx:T.rx)*.8;m.b.rotation.x+=ad*h*.5/(T.fz-T.rz);m.b.position.y-=h*.28-z;
 if(p.d>.06&&!m.pcT&&U){m.pcT=[];const w=(U[i]||U[2]).w,x0=U[i]?0:iz*T.rx,W=i<2?T.twF:T.twR;if(!_pcG.g){const g=_pcG.g=new THREE.PlaneGeometry(1,1,1,4),P=g.attributes.position;for(let q=0;q<P.count;q++){const y=P.getY(q)+.5;P.setXYZ(q,P.getX(q)*(1-.35*y),y,-.16*y*y+.03*Math.sin(P.getX(q)*9+y*7))}g.computeVertexNormals();_pcG.m=new THREE.MeshStandardMaterial({color:new THREE.Color(.018,.0175,.0175),roughness:.95,side:THREE.DoubleSide});if(window.vehIbl)vehIbl(_pcG.m)}
  for(let q=0;q<6;q++){const o=new THREE.Mesh(_pcG.g,_pcG.m),b=q*1.047+(q%3)*.21,s=R*(.55+.6*((q*37)%10)/10);o.scale.set(W*(.22+.13*(q%3)),s,s);o.position.set(x0+W*(-.32+.13*q),Math.cos(b)*R*.93,Math.sin(b)*R*.93);o.rotation.set(b+.9,0,0);o.castShadow=true;o.visible=false;w.add(o);m.pcT.push(o)}}
 if(m.pcT){const n=Math.ceil(sstep(.02,.42,p.d)*6);m.pcT.forEach((o,q)=>{o.visible=q<n})}}
/* ---- lo que larga: humo de goma recalentada, tiras que salen despedidas y, con la llanta en el piso, chispa si es de magnesio ---- */
const _pcC=new THREE.Color(.020,.0195,.0195);
/* el instante en que la goma cede: pedazos que salen despedidos, polvo, golpe seco y el auto que se cae sobre esa punta. Si perdía de a poco, apenas polvo */
function pchRevienta(k,X,Z,y){const p=k.pch,e=p.v<3?1:.3,V=Math.abs(k.vf),r=Math.random,n=Math.round(16*e*Math.min(1,V/25+.3)),iz=p.w&1?-1:1;
 for(let q=0;q<n;q++){const a=.45+r()*.5;esquirla(X+(r()-.5)*.25,y+.10+r()*.45,Z+(r()-.5)*.25,k.vx*a+(r()-.5)*7,1.4+r()*5.2,k.vz*a+(r()-.5)*7,.05+r()*r()*.20,_pcC,y)}
 for(let q=0;q<3+5*e;q++)emit(X+(r()-.5)*.3,Z+(r()-.5)*.3,q&1?0x8d8b88:0x686663,.6+.7*e*r(),y+.25*r());
 k.sY=Math.min(.6,(k.sY||0)+.30*e);k.sR=clamp((k.sR||0)-iz*.40*e,-.7,.7);k.sP=clamp((k.sP||0)+(p.w<2?.3:-.3)*e,-.5,.5);if(k===player){thud(.35+.75*e,'goma');vib(Math.round(30+80*e))}}
function pchFx(k,dt){const p=k.pch;if(!p||SIM||!(dt>0))return;const V=Math.abs(k.vf);if(p.b&&(p.f<.55||V<9))return;const T=k.T,i=p.w,x=(i&1?-1:1)*(i<2?T.fx:T.rx),z=i<2?T.fz:T.rz,s=Math.sin(k.h),c=Math.cos(k.h),X=k.x+s*z+c*x,Z=k.z+c*z-s*x,y=pisoK(k,X,Z);
 if(!p.b&&p.f>.3){p.b=1;pchRevienta(k,X,Z,y)}if(p.f<.55||V<9)return;
 if(Math.random()<dt*(7+30*p.d)*Math.min(1,V/40))emit(X-s*.3,Z-c*.3,0x8d8b88,.55+.5*p.d,y);
 const n=Math.floor(p.d*14);if(n>p.n){p.n=n;for(let q=0;q<4;q++)esquirla(X,y+.18,Z,k.vx*.55+(Math.random()-.5)*5,1.8+Math.random()*3.4,k.vz*.55+(Math.random()-.5)*5,.10+Math.random()*.10,_pcC,y)}
 if(p.d>=.7&&pzM(k).ll){let q=dt*80*Math.min(1,V/30);while(q>0){if(Math.random()<q){const e=.4+Math.random()*.5;chispa(X+(Math.random()-.5)*.12,y+.03,Z,k.vx*e+(Math.random()-.5)*2.6,.3+Math.random()*Math.random()*3.4,k.vz*e+(Math.random()-.5)*2.6,y,0,0,.16+Math.random()*.4,.004+Math.random()*.006,0,0,1)}q--}}}
// repeticiones: se graba qué rueda iba sin aire (0 = ninguna) y al reproducir se arma de nuevo
const pchCod=k=>k.pch&&k.pch.f>.35&&!(k.gNu>>k.pch.w&1)?k.pch.w+1:0;
function pchRep(k,c){k.gNu=0;if(!c){k.pch=null;return}const p=k.pchR||(k.pchR={w:0,c:'r',a:0,f:1,d:.6,t:9,v:1,s:1,n:0,b:1});p.w=c-1;k.pch=p}
