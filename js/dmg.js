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
/* Lo que cada rotura le saca al auto, por eje. En un monoplaza la carga la hacen el alerón delantero, el piso y el trasero, y crece con la velocidad al cuadrado.
   Sin una parte del de adelante las gomas delanteras quedan con menos peso encima: el auto se va de trompa, casi nada a 60 km/h y muchísimo a 250. Sin el flap de
   atrás se suelta la cola y, como el aire frena menos, gana punta (es lo mismo que abre el DRS). Con media ala tira hacia el lado que todavía tiene la otra media.
   Los números salen de repartos de carga publicados (alerón delantero 10 a 30 % del total, trasero 25 a 33 %) y de cuánto cuelga cada uno por delante o por detrás
   de su eje. Control: perder sólo una deriva costó 2 a 3 décimas por vuelta en Shanghái 2025, y es lo que da acá.
   dmF, dmR: parte de la carga que pierde cada eje · dmM, dmN: agarre que dejan las suspensiones torcidas · dmV: velocidad final · dmP: tirón de las ruedas torcidas ·
   dmQ: tirón que crece con la velocidad · std: las prestaciones del auto como quedó, para los que calculan a qué velocidad se dobla y dónde se frena */
const DMA=[0,.04,.46];
function dmFx(k){const d=dmOf(k),st=k.st,isF=k.T.type!=='kart',fs=Math.max(d.fl,d.fr),rs=Math.max(d.rl,d.rr),e=isF?k.ala|0:0,l=DMA[pzL(e)],r=DMA[pzD(e)];
 k.dmF=e>9?.84:e>8?.8:Math.min(.74,l+r);k.dmR=!isF||d.rw<.3?0:d.rw<.6?.14:.34;k.dmM=1-.08*fs;k.dmN=1-.08*rs;
 k.dmV=(isF?d.rw>=.6?1.04:1:fs>=.45?.985:1)*(1-.035*Math.max(fs,rs));
 k.dmP=clamp((d.fr+d.rr-d.fl-d.rl)*.05,-.09,.09);k.dmQ=e<9?(l-r)*.12:0;k.dmg=e>8?2:e%3>1||e>5?1:0;
 const M=Math.round(Math.min(k.dmM,k.dmN)*50)/50,V=Math.round(k.dmV*200)/200,a=Math.max(k.dmF,k.dmR),o=k.std;if(!o&&!a&&M===1&&V===1)return;
 const n=a||M<1||V!==1?Object.assign({},st,{lat:st.lat*M,df:st.df*(1-a)*M,dfb:st.df*(1-.45*k.dmF)*(1-.35*k.dmR)*M,brk:st.brk*M,vmax:st.vmax*V}):null;
 if(o&&n&&o.lat===n.lat&&o.df===n.df&&o.dfb===n.dfb&&o.vmax===n.vmax)return;k.std=n;k.dmL=undefined;
 if(trk&&k.vt){const q=k.vq??1;k.vt=vtK(k,q);if(k===player&&!SIM&&trk.lineMesh)paintLine(stQ(n||st,q))}}
function dmReset(k){k.dm={fw:0,rw:0,fl:0,fr:0,rl:0,rr:0};k.dmV=k.dmM=k.dmN=1;k.dmP=k.dmQ=k.dmF=k.dmR=0;k.std=null;k.dmL=undefined;k.ala=0;k.dmTip=0;k.dmg=0;k.ret=0;k.stk=0;k.ghost=0;k.dmBoxSaid=0;k.dmSusSaid=0;k.pch=null;k.gNu=0;golpeCero(k)}
// ¿vale la pena parar? solo si hay algo que boxes arregla (alerones)
const dmRoto=k=>{const d=dmOf(k);return k.T.type!=='kart'&&(k.dmg>0||d.rw>=.3)},dmBoxWorth=k=>dmRoto(k)||pchMala(k);
// un rival entra si se quedó sin alerón (con la bandera negra y naranja lo obligan) o si lo que pierde hasta el final es más que lo que cuesta parar
const dmBoxAI=k=>{const d=dmOf(k);return k.T.type!=='kart'&&(pchMala(k)&&k.lap<laps||k.dmg>1||d.rw>=.6||(k.dmg>0||d.rw>=.3)&&k.lap>0&&trk.pit&&dmGana(k)>pitLoss()+dmPitTime(k))};
// una vuelta calculada: la velocidad que permite cada curva, la frenada y lo que empuja el motor
function dmVta(s){const v=vtFor(s,.8),N=trk.N,ds=trk.ds;let t=0,u=Math.min(v[0],s.vmax*.9);for(let p=0;p<2;p++){t=0;for(let i=0;i<N;i++){u=Math.min(v[i],Math.sqrt(Math.max(1,u*u+2*accOf(s,Math.min(u,s.vmax),s.vmax)*ds)));t+=ds/u}}return t}
// segundos por vuelta que se van con los alerones rotos: la vuelta del auto como está menos la del mismo auto con alerones nuevos
function dmPier(k){if(k.dmL===undefined){if(!k.std||!(k.dmF||k.dmR))k.dmL=0;else{const st=k.st,M=k.std.brk/st.brk,q=rqDe(trk.ti,k.ci)*(k.vq??1);k.dmL=Math.max(0,dmVta(stQ(k.std,q))-dmVta(stQ(Object.assign({},st,{lat:st.lat*M,df:st.df*M,brk:st.brk*M}),q)))}}return k.dmL}
// segundos que se recuperan de acá al final si se cambian los alerones rotos
function dmGana(k){return Math.max(0,laps-k.lap)*(dmPier(k)+(pchMala(k)?30:0))}
// ¿paga la parada por el arreglo? Hay que contar la calle de boxes, y a favor lo que se gane de paso con gomas nuevas
const dmConv=k=>{if(!dmBoxWorth(k)||!trk.pit)return false;const q=boxCuenta(k);return q.d>1&&q.g>q.c};
const dmTotal=k=>{const d=dmOf(k);return DMP.reduce((s,p)=>s+d[p],0)};
/* Qué se parte adelante. El alerón es lo primero que toca y lo más débil: con un golpe de unos 10 km/h en la punta salta la deriva, con 20 a 25 se parte la mitad de
   ese lado, de lleno contra algo plano cede de los dos lados a la vez y arriba de 40 se va entero. La trompa es la estructura de choque: aguanta casi hasta el final */
function dmAla(k,b,d,lx,lz,v,car,inc){const a=k.ala|0;if(a>9||d.fw>=.97)return 10;if(a>8||d.fw>=.6)return 9;if(lz<k.T.len*.36)return a;
 const S=[pzL(a),pzD(a)],g=d.fw-b.fw,x=Math.abs(lx)/(k.T.width/2),pl=car?x<.3:inc>.86,n=g>=.12||d.fw>=.2&&S[0]<2&&S[1]<2?2:(pl&&!car||x>.5)&&inc>.1/* más paralelo que eso, contra el muro llega antes la rueda */&&v>=(k===player&&!SIM?2.6:3.4)?1:0;if(!n)return a;
 const up=i=>{S[i]=Math.max(S[i],n>1||S[i]&&g>=.05?2:1)};if(pl||lx>=0)up(0);if(pl||lx<0)up(1);return S[0]+3*S[1]}
// golpe en coordenadas locales del auto (lx: izquierda, lz: adelante), con la velocidad de impacto en m/s
// car: roce entre autos (más tolerante que un muro). La IA se rompe menos y abandona como mucho dos autos por carrera,
// como en una carrera real: los toques en el pelotón son frecuentes y casi nunca terminan en abandono
// v: velocidad del golpe (m/s). Arriba de unos 80 km/h de frente contra el muro (60 en karting) la suspensión no aguanta y se termina la carrera.
// inc: contra un muro, cuánto apuntaba hacia él (0 de costado, 1 de punta)
function dmHit(k,lx,lz,v,car,inc=1){if(!dmOn()||k.fin||k.dnf||k.pitPh||k.ghost>0)return;const isF=k.T.type!=='kart',human=k===player&&!SIM,th=(isF?3.2:2.6)+(car?1.2:0),sp=isF?17:12;
 const a=Math.max(0,Math.min(car?1.2:2,(v-th)/sp*(human?DIF().dm:.75))*(car?.75:1));if(!a&&!(isF&&v>=2.6&&lz>k.T.len*.36))return;
 const d=dmOf(k),hl=k.T.len/2,hw=k.T.width/2,zf=lz/hl,xs=lx>=0?'l':'r',add=(p,x)=>{d[p]=Math.min(1,d[p]+x)},b0={...d,ala:k.ala|0},ex=Math.max(0,a-1)*1.3;
 if(!car&&inc<.6){/* de refilón: una esquina y la rueda de ese lado; casi paralelo, también la otra */const f=lz>=0;if(isF)add(f?'fw':'rw',a*(.25+1.2*inc));add((f?'f':'r')+xs,a*.6+ex);if(inc<.3)add((f?'r':'f')+xs,a*.3)}
 else if(zf>.55){if(isF)add('fw',a*(car?1.7:1.15));if(Math.abs(lx)>hw*.35)add('f'+xs,a*.45+ex);else{add('fl',a*.12+ex);add('fr',a*.12+ex)}}
 else if(zf<-.55){if(isF)add('rw',a*.85+ex*.5);add('r'+xs,a*(isF?.35:.55)+ex)}
 else add((zf>=0?'f':'r')+xs,a*.6+ex);
 if(isF)k.ala=dmAla(k,b0,d,lx,lz,v,car,inc);if(!a&&k.ala===b0.ala)return;pzaGolpe(k,b0,d,lx,lz,v,car);dmFx(k);if(isF&&b0.ala<9&&k.ala>8&&!SIM)vscDebris(k);
 let broke=['fl','fr','rl','rr'].some(p=>d[p]>=.95)||(isF&&d.rw>=.98)||dmTotal(k)>=3.2;
 if(broke&&!human&&(RC.aiRet||0)>=2&&a<.8/* un golpe así de fuerte lo deja afuera siempre; lo que se junta de a toques, no */){for(const p of['fl','fr','rl','rr','rw'])d[p]=Math.min(d[p],.88);broke=false;dmFx(k)}
 if(broke){if(!human)RC.aiRet=(RC.aiRet||0)+1;dmRetire(k);return}
 if(k===player&&!SIM){const la=e=>e>8?2:e%3>1||e>5?1:0,nw=DMP.filter(p=>p==='fw'?la(k.ala|0)>la(b0.ala):dmLv(d[p])>dmLv(b0[p]));if(!nw.length&&k.ala!==b0.ala){vib(35);flash(L({es:'Se rompió la punta del alerón',en:'Front wing endplate broken',pt:'Quebrou a ponta da asa dianteira',it:'Rotta la punta dell’ala anteriore',fr:'Bout de l’aileron avant cassé',de:'Spitze vom Frontflügel abgebrochen'}),1800)}if(nw.length){snd('deny');vib(60);const p=nw[0],red=dmLv(d[p])===2;
   flash(p==='fw'?(k.ala>8?L({es:'Perdiste el alerón delantero',en:'You lost the front wing',pt:'Você perdeu a asa dianteira',it:'Hai perso l’ala anteriore',fr:'Tu as perdu l’aileron avant',de:'Du hast den Frontflügel verloren'}):L({es:'Alerón delantero dañado: el auto subvira',en:'Front wing damaged: the car understeers',pt:'Asa dianteira danificada: o carro sai de frente',it:'Ala anteriore danneggiata: la macchina sottosterza',fr:'Aileron avant abîmé : la voiture sous-vire',de:'Frontflügel beschädigt: Das Auto untersteuert'}))
    :p==='rw'?L({es:red?'Alerón trasero roto: la cola se mueve':'Alerón trasero tocado',en:red?'Rear wing broken: the rear is loose':'Rear wing damaged',pt:red?'Asa traseira quebrada: a traseira escapa':'Asa traseira tocada',it:red?'Ala posteriore rotta: il retrotreno scappa':'Ala posteriore danneggiata',fr:red?'Aileron arrière cassé : l’arrière décroche':'Aileron arrière abîmé',de:red?'Heckflügel gebrochen: Das Heck bricht aus':'Heckflügel beschädigt'})
    :L({es:'Suspensión '+dmName(p)+(red?' muy dañada: el auto tira para un lado':' tocada'),en:dmName(p)+' suspension '+(red?'badly damaged: the car pulls to one side':'damaged'),pt:'Suspensão '+dmName(p)+(red?' muito danificada: o carro puxa para um lado':' tocada'),it:'Sospensione '+dmName(p)+(red?' molto danneggiata: la macchina tira da un lato':' danneggiata'),fr:'Suspension '+dmName(p)+(red?' très abîmée : la voiture tire d’un côté':' abîmée'),de:'Aufhängung '+dmName(p)+(red?' schwer beschädigt: Das Auto zieht zur Seite':' beschädigt')}),2000,true)}
  dmAdvise();updBoxB();updDmg()}}
const DMN={es:['delantera izquierda','delantera derecha','trasera izquierda','trasera derecha'],en:['front left','front right','rear left','rear right'],pt:['dianteira esquerda','dianteira direita','traseira esquerda','traseira direita'],it:['anteriore sinistra','anteriore destra','posteriore sinistra','posteriore destra'],fr:['avant gauche','avant droite','arrière gauche','arrière droite'],de:['vorne links','vorne rechts','hinten links','hinten rechts']};
function dmName(p){return L(DMN)[['fl','fr','rl','rr'].indexOf(p)]}
// consejo del ingeniero: parar solo si sirve
function dmAdvise(){const k=player,d=dmOf(k);if(!RC.box||k.pitReq||k.pitPh)return;
 if(dmRoto(k)){const s=dmConv(k)||tyDebe(k)?2:1;if((k.dmBoxSaid||0)<s){k.dmBoxSaid=s;setTimeout(()=>{const ok=()=>player===k&&state==='race'&&dmRoto(k)&&!k.pitReq&&!k.pitPh;if(!ok())return;const nz=k.dmg>0;
   if(s>1)radSay(()=>{const n=Math.max(1,laps-k.lap),x=dec(dmGana(k)/n);return L({es:`Box, box: ${nz?'dañaste la nariz':'dañaste el alerón trasero'} y perdés unos ${x} s por vuelta. Entrá y ${nz?'la':'lo'} cambiamos.`,en:`Box, box: ${nz?'front':'rear'} wing damage is costing about ${x} s a lap. Come in and we change it.`,pt:`Box, box: ${nz?'você danificou o bico':'você danificou a asa traseira'} e perde uns ${x} s por volta. Entre para trocarmos.`,it:`Box, box: con l’ala ${nz?'anteriore':'posteriore'} rotta perdiamo circa ${x} s al giro. Rientra e la cambiamo.`,fr:`Box, box : avec l’aileron ${nz?'avant':'arrière'} cassé, on perd environ ${x} s par tour. Rentre, on le change.`,de:`Box, Box: Der Schaden am ${nz?'Frontflügel':'Heckflügel'} kostet etwa ${x} s pro Runde. Komm rein, wir tauschen ihn.`})+radBoxHint()},3,'dmg'+s,20,ok)||flash(L({es:'Box recomendado: '+(nz?'cambiamos la nariz':'cambiamos el alerón trasero'),en:'Box recommended: '+(nz?'we change the nose':'we change the rear wing'),pt:'Box recomendado: '+(nz?'trocamos o bico':'trocamos a asa traseira'),it:'Sosta consigliata: '+(nz?'cambiamo il musetto':'cambiamo l’ala posteriore'),fr:'Arrêt conseillé : '+(nz?'on change le museau':'on change l’aileron arrière'),de:'Stopp empfohlen: '+(nz?'Wir wechseln die Nase':'Wir wechseln den Heckflügel')}),2000,true);
   else radSay(()=>{const n=laps-k.lap;return(nz?L({es:'Dañaste la nariz: el auto se va a ir de trompa. ',en:'Front wing damage: the car will understeer. ',pt:'Você danificou o bico: o carro vai sair de frente. ',it:'Hai danneggiato l’ala anteriore: la macchina sottosterzerà. ',fr:'Tu as abîmé l’aileron avant : la voiture va sous-virer. ',de:'Frontflügel beschädigt: Das Auto wird untersteuern. '}):L({es:'Dañaste el alerón trasero: la cola está suelta. ',en:'Rear wing damage: the rear is loose. ',pt:'Você danificou a asa traseira: a traseira está solta. ',it:'Hai danneggiato l’ala posteriore: il retrotreno è instabile. ',fr:'Tu as abîmé l’aileron arrière : l’arrière est instable. ',de:'Heckflügel beschädigt: Das Heck ist instabil. '}))+(n<1?L({es:'Es la última vuelta: traelo así.',en:'Last lap: bring it home.',pt:'É a última volta: traga assim mesmo.',it:'Ultimo giro: portala a casa.',fr:'Dernier tour : ramène-la.',de:'Letzte Runde: Bring es nach Hause.'}):L({es:`${n===1?'Queda una vuelta':'Quedan '+n+' vueltas'}, no conviene parar: frená un poco antes.`,en:`${n===1?'One lap':n+' laps'} left, not worth a stop: brake a little earlier.`,pt:`${n===1?'Falta uma volta':'Faltam '+n+' voltas'}, não vale a pena parar: freie um pouco antes.`,it:`${n===1?'Manca un giro':`Mancano ${n} giri`}, non conviene fermarsi: frena un po' prima.`,fr:`${n===1?'Il reste un tour':`Il reste ${n} tours`}, un arrêt ne vaut pas le coup : freine un peu plus tôt.`,de:`${n===1?'Noch eine Runde':`Noch ${n} Runden`}, ein Stopp lohnt sich nicht: Brems etwas früher.`}))},3,'dmg'+s,20,ok)||flash(nz?L({es:'Nariz dañada: no conviene parar',en:'Front wing damage: not worth a stop',pt:'Bico danificado: não vale a pena parar',it:'Ala anteriore danneggiata: non conviene fermarsi',fr:'Aileron avant abîmé : un arrêt ne vaut pas le coup',de:'Frontflügel beschädigt: Stopp lohnt sich nicht'}):L({es:'Alerón trasero dañado: no conviene parar',en:'Rear wing damage: not worth a stop',pt:'Asa traseira danificada: não vale a pena parar',it:'Ala posteriore danneggiata: non conviene fermarsi',fr:'Aileron arrière abîmé : un arrêt ne vaut pas le coup',de:'Heckflügel beschädigt: Stopp lohnt sich nicht'}),2000,true)},2100)}}
 else if(k.ala&&!k.dmTip){k.dmTip=1;setTimeout(()=>{if(state==='race'&&player===k&&k.ala&&!k.dmg)radSay(()=>{const n=Math.round(dmPier(k)*10);return L({es:'Se rompió la punta del alerón. ',en:'You lost a front wing endplate. ',pt:'Quebrou a ponta da asa dianteira. ',it:'Si è rotta la punta dell’ala anteriore. ',fr:'Le bout de l’aileron avant est cassé. ',de:'Die Spitze vom Frontflügel ist weg. '})+(n<1?L({es:'Casi no se nota: seguí.',en:'You’ll hardly feel it: keep going.',pt:'Quase não se nota: siga.',it:'Quasi non si sente: continua.',fr:'Ça ne se sent presque pas : continue.',de:'Das merkst du kaum: weiter.'}):n<2?L({es:'Es una décima por vuelta: seguí.',en:'It costs a tenth a lap: keep going.',pt:'É um décimo por volta: siga.',it:'È un decimo al giro: continua.',fr:'Ça coûte un dixième au tour : continue.',de:'Das kostet ein Zehntel pro Runde: weiter.'}):L({es:`Son unas ${n} décimas por vuelta: seguí.`,en:`It costs about ${n} tenths a lap: keep going.`,pt:`São uns ${n} décimos por volta: siga.`,it:`Sono circa ${n} decimi al giro: continua.`,fr:`Ça coûte environ ${n} dixièmes au tour : continue.`,de:`Das kostet rund ${n} Zehntel pro Runde: weiter.`}))},2,'tip',20)},2100)}
 else if(!k.dmSusSaid&&['fl','fr','rl','rr'].some(p=>d[p]>=.2)){k.dmSusSaid=1;setTimeout(()=>{if(state==='race')radSay(L({es:'La suspensión está tocada y en boxes no se arregla: seguí en pista y cuidala.',en:'The suspension is damaged and cannot be fixed in the pits: stay out and nurse it.',pt:'A suspensão foi atingida e nos boxes não se conserta: siga na pista e cuide dela.',it:'La sospensione è danneggiata e ai box non si ripara: resta fuori e gestisci.',fr:'La suspension est abîmée et ne se répare pas aux stands : reste en piste et ménage-la.',de:'Die Aufhängung ist beschädigt und lässt sich an der Box nicht reparieren: Bleib draußen und schone das Auto.'}),2,'sus',60)||flash(L({es:'La suspensión no se arregla en boxes: seguí en pista',en:'Suspension cannot be fixed in the pits: stay out',pt:'A suspensão não se conserta nos boxes: siga na pista',it:'Sospensione non riparabile ai box: resta fuori',fr:'Suspension irréparable aux stands : reste en piste',de:'Aufhängung an der Box nicht reparierbar: Bleib draußen'}),2000)},2100)}}
function dmRepair(k){const d=dmOf(k),fx=k.dmg>0,rx=d.rw>=.3;if(fx){d.fw=0;k.ala=0;k.dmTip=0}if(rx)d.rw=0;if(k.pch)pchCero(k);k.gNu=0;dmFx(k);k.dmBoxSaid=0;return{fx,rx}}
const dmPitTime=k=>{const d=dmOf(k);return(k.dmg>0?3.4:0)+(d.rw>=.3?7.5:0)+(pchMala(k)&&!RC.pit?k.dmg>0||d.rw>=.3?1.2:3.9:0)};
// abandono: el auto se va al costado y se detiene
function dmRetire(k){if(k.dnf)return;k.dnf=true;k.ret=raceT;k.pitReq=false;
 if(k===player&&!SIM){snd('deny');vib(200);flash(L({es:'Abandono: el auto no puede seguir',en:'Retired: the car cannot go on',pt:'Abandono: o carro não pode seguir',it:'Ritiro: la macchina non può continuare',fr:'Abandon : la voiture ne peut pas continuer',de:'Ausgeschieden: Das Auto kann nicht weiterfahren'}),2600,true);updDmg();
  setTimeout(()=>{if(state==='race'&&player.dnf)through(()=>finishRace({dnf:true}),200,300)},3200)}
 else if(!SIM&&state==='race')flash(L({es:'Abandono: ',en:'Retired: ',pt:'Abandono: ',it:'Ritiro: ',fr:'Abandon : ',de:'Ausgeschieden: '})+k.short,1600)}
// auto abandonado: frena y se estaciona fuera de la pista
function dmPark(k,dt){golpeStep(k,dt);k.wy=0;k.vf*=Math.exp(-dt*1.6);const s=Math.sign(k.d)||1,i=k.idx,P=trk.pit,pc=P&&s===P.s&&(i>=trk.N-P.n||i<P.nf),tgt=s*(pc?P.wo-1.3:trk.W/2+Math.max(1,Math.min(6,trk.wr[s>0?0:1][i]-trk.W/2-1.5)));
 const dd=(tgt-k.d)*Math.min(1,dt*.8);k.x+=trk.nx[i]*dd;k.z+=trk.nz[i]*dd;k.vx=Math.sin(k.h)*k.vf;k.vz=Math.cos(k.h)*k.vf;k.x+=k.vx*dt;k.z+=k.vz*dt;k.thr=0;
 /* ya parado, los comisarios lo dejan a lo largo del borde: cruzado ocupaba media pista. Solo cuando nadie lo está mirando de cerca */
 if(Math.abs(k.vf)<1.5&&(SIM||(cam.position.x-k.x)**2+(cam.position.z-k.z)**2>4900)){let e=chqW(Math.atan2(trk.tx[i],trk.tz[i])-k.h);if(Math.abs(e)>Math.PI/2)e-=Math.sign(e)*Math.PI;k.h+=clamp(e,-.5*dt,.5*dt)}}

/* ---------- contacto entre dos autos ----------
   La huella de cada auto son varias cajas [atrás, adelante, medio ancho] medidas sobre el modelo: ruedas, pontones, alerones. Entre las ruedas
   hay lugar de verdad, así que el toque pasa donde se ve que se tocan (antes, con un rectángulo entero, dos karts chocaban con 20 cm de aire).
   El golpe es un impulso en el punto donde se superponen, con masa, inercia, rebote y roce. La superposición que quede se corrige de a poco,
   no de un salto, y el auto responde con guiñada, rolido y suspensión (golpeVis). Lo que pasa después, trompo incluido, está en choque.js. */
const CTB={cad:[[-.8,.66,.55],[.66,.92,.41],[-.86,-.8,.36]],jun:[[-.78,.72,.6],[.72,1,.44],[-.87,-.78,.45]]};CTB.sen=CTB.jun;
const CTF={f4:[-2.03,1.95,2.53,.85,.72],freg:[-2.13,2.15,2.73,.885,.75],f3:[-2.25,2.25,2.83,.9,.75],f2:[-2.35,2.05,2.82,.91,.75],fm:[-2.42,2.08,2.84,.91,.74]};
// cajas de una categoría; la cuarta cifra marca las ruedas. ct.r es el radio que las contiene; ct.i, el momento de inercia sobre la masa (m²)
function ctOf(ci){const c=CATS[ci];if(c._ct)return c._ct;let q=CTB[c.id];if(!q){const g=c.car,f=CTF[c.id],w=g.Wd/2,h=g.wb/2,a=h-g.tf[0],b=g.tr[0]-h;q=[[a,h+g.tf[0],w,1],[-h-g.tr[0],b,w,1],[b,a,f[4]],[f[1],f[2],f[3]],[f[0],-h-g.tr[0],.61]]}
 q=q.map(([a,b,w,r])=>({c:(a+b)/2,l:(b-a)/2,w,r}));q.r=Math.max(...q.map(o=>Math.hypot(Math.abs(o.c)+o.l,o.w)));const L=2*Math.max(...q.map(o=>Math.abs(o.c)+o.l));q.i=c.type==='kart'?.24:.05*L*L;return c._ct=q}
const _cP=[],_cQ=[];
// polígono común a dos cajas, en el sistema de la primera (recorte por los cuatro lados): su centro es el punto de contacto
function ctCentro(dx,dz,s,c,o,q){let P=_cP,Q=_cQ;P.length=0;for(const[a,b]of[[1,1],[1,-1],[-1,-1],[-1,1]]){const z=q.c+q.l*a,x=q.w*b;P.push([dx+c*x+s*z,dz-s*x+c*z])}
 for(let e=0;e<4;e++){const ax=e<2?0:1,sg=e%2?-1:1,lim=ax?o.l+sg*o.c:o.w,d=p=>sg*p[ax]-lim;Q.length=0;for(let i=0;i<P.length;i++){const u=P[i],v=P[(i+1)%P.length],du=d(u),dv=d(v);if(du<=0)Q.push(u);if(du*dv<0){const t=du/(du-dv);Q.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t])}}
  const t=P;P=Q;Q=t;if(!P.length)return null}
 let x=0,z=0;for(const p of P){x+=p[0];z+=p[1]}return[x/P.length,z/P.length]}
function carContact(A,B){if(Math.abs((A.y||0)-(B.y||0))>2||Math.abs((A.qY||0)-(B.qY||0))>.42/* le pasa por arriba */)return;const SA=ctOf(A.ci),SB=ctOf(B.ci),dx=B.x-A.x,dz=B.z-A.z,R=SA.r+SB.r;if(dx*dx+dz*dz>R*R)return;
 const ha=A.h+(A.yO||0),hb=B.h+(B.yO||0),sa=Math.sin(ha),ca=Math.cos(ha),s=Math.sin(hb-ha),c=Math.cos(hb-ha),as=Math.abs(s),ac=Math.abs(c),
  X=dx*ca-dz*sa,Z=dx*sa+dz*ca;// B visto desde A: X a la derecha, Z adelante
 // ejes separadores de cada par de cajas: el par que más se mete manda
 let best=0,nx=0,nz=0,bi=null,bj=null;for(const o of SA)for(const q of SB){const x=X+s*q.c,z=Z+c*q.c-o.c;
  const o1=o.w+q.w*ac+q.l*as-Math.abs(x);if(o1<=best)continue;const o2=o.l+q.w*as+q.l*ac-Math.abs(z);if(o2<=best)continue;
  const u=x*c-z*s,v=x*s+z*c,o3=q.w+o.w*ac+o.l*as-Math.abs(u);if(o3<=best)continue;const o4=q.l+o.w*as+o.l*ac-Math.abs(v);if(o4<=best)continue;
  const m=Math.min(o1,o2,o3,o4);best=m;bi=o;bj=q;if(m===o1){nx=Math.sign(x)||1;nz=0}else if(m===o2){nx=0;nz=Math.sign(z)||1}else if(m===o3){const g=Math.sign(u)||1;nx=c*g;nz=-s*g}else{const g=Math.sign(v)||1;nx=s*g;nz=c*g}}
 if(!bi)return;const P=ctCentro(X,Z,s,c,bi,bj);if(!P)return;
 // al sistema del mundo: normal de A hacia B y brazos desde cada centro
 const Nx=nx*ca+nz*sa,Nz=-nx*sa+nz*ca,ax=P[0]*ca+P[1]*sa,az=-P[0]*sa+P[1]*ca,bx=ax-dx,bz=az-dz,k0=Math.max(0,best-.012),k1=k0>.5?.2:.11;
 A.x-=Nx*k0*k1;A.z-=Nz*k0*k1;B.x+=Nx*k0*k1;B.z+=Nz*k0*k1;
 const wa=(A.wz||0)+(A.wy||0),wb=(B.wz||0)+(B.wy||0),vx=B.vx+wb*bz-A.vx-wa*az,vz=B.vz-wb*bx-A.vz+wa*ax,vn=vx*Nx+vz*Nz;if(vn>=0)return;comGolpe(A,B,-vn);
 const ia=1/SA.i,ib=1/SB.i,ra=az*Nx-ax*Nz,rb=bz*Nx-bx*Nz,rr=bi.r&&bj.r,hit=-vn,j=hit*(1+(rr?.28:.14)*Math.min(1,hit/2))/(2+ra*ra*ia+rb*rb*ib),
  Tx=-Nz,Tz=Nx,vt=vx*Tx+vz*Tz,qa=az*Tx-ax*Tz,qb=bz*Tx-bx*Tz,jt=clamp(-vt/(2+qa*qa*ia+qb*qb*ib),-.2*j,.2*j),Jx=Nx*j+Tx*jt,Jz=Nz*j+Tz*jt;
 const q=A===player||B===player?1:.5;/* entre rivales, los pilotos corrigen mejor el coletazo: sin esto, una carrera tenía 14 trompos */
 // al jugador, en Fácil e Intermedio, el golpe lo cruza un poco menos
 const pa=A===player&&!SIM?.4+.6*DIF().dm:1,pb=B===player&&!SIM?.4+.6*DIF().dm:1;golpe(A,-Jx,-Jz,ax,az,ia*q*pa,rr);golpe(B,Jx,Jz,bx,bz,ib*q*pb,rr);
 if((A===player||B===player)&&hit>1.2){if(hit>3)player.hits=(player.hits||0)+1;thud(Math.min(1,hit/9),'car');shake=Math.max(shake,Math.min(.3,hit/34));vib(Math.round(clamp(hit*7,12,70)))}
 if(!SIM&&hit>1.6)golpeFx(A.x+ax,A.z+az,(A.y||0),(A.vx+B.vx)/2,(A.vz+B.vz)/2,Nx,Nz,hit,A.T.type==='f',rr,A.color,B.color,A.idx);
 if(hit>1.2)pchToque(A,B,P[0],P[1],bx*Math.cos(hb)-bz*Math.sin(hb),bx*Math.sin(hb)+bz*Math.cos(hb),hit);
 if(hit>2.6){dmHit(A,P[0],P[1],hit,1);dmHit(B,bx*Math.cos(hb)-bz*Math.sin(hb),bx*Math.sin(hb)+bz*Math.cos(hb),hit,1)}}
// lo que recibe cada auto: velocidad, guiñada y un empujón a la suspensión. Mientras patina, las gomas frenan el deslizamiento con el agarre que hay
function golpe(k,Jx,Jz,rx,rz,ii,rr){const J=Math.hypot(Jx,Jz);k.vx+=Jx;k.vz+=Jz;const hb=k.h+(k.yO||0),s=Math.sin(hb),c=Math.cos(hb);if(rx*s+rz*c>.15*k.T.len)ii*=.6;/* golpeó con la trompa: el tren trasero sigue agarrado y lo sostiene */k.wz=clamp((k.wz||0)+(rz*Jx-rx*Jz)*ii,-4.5,4.5);k.slT=Math.max(k.slT||0,Math.min(.75,.1+J*.12));chqSalto(k,J,rx*c-rz*s,rx*s+rz*c,rr);chqCola(k,Math.abs(rz*Jx-rx*Jz)*ii,rx*s+rz*c);
 if(SIM)return;const l=Jx*c-Jz*s,f=Jx*s+Jz*c;k.sR=clamp((k.sR||0)-l*.42,-1.1,1.1);k.sP=clamp((k.sP||0)-f*.1,-.5,.5);if(rr&&J>1)k.sY=Math.min(.7,(k.sY||0)+J*.16)}
// lo visible, una vez por cuadro: rolido, cabeceo y salto de la carrocería como masa sobre resortes
function golpeVis(k,dt){if(k.sR===undefined&&k.sP===undefined&&k.sY===undefined)return false;if(!(k.bR||k.bP||k.bY||k.sR||k.sP||k.sY))return false;const h=Math.min(dt,.05)/2;for(let i=0;i<2;i++){k.sR=(k.sR||0)-(210*(k.bR||0)+9*(k.sR||0))*h;k.bR=clamp((k.bR||0)+k.sR*h,-.075,.075);k.sP=(k.sP||0)-(260*(k.bP||0)+11*(k.sP||0))*h;k.bP=clamp((k.bP||0)+k.sP*h,-.03,.03);
  k.sY=(k.sY||0)-(190*(k.bY||0)+10*(k.sY||0))*h;k.bY=(k.bY||0)+k.sY*h;if(k.bY<0){k.bY=0;k.sY=Math.max(0,-k.sY*.2)}k.bY=Math.min(k.bY,.07)}
 if(Math.abs(k.bR)+Math.abs(k.bP)+k.bY<5e-4&&Math.abs(k.sR)+Math.abs(k.sP)+Math.abs(k.sY)<.01)k.bR=k.bP=k.bY=k.sR=k.sP=k.sY=0;return true}
const golpeCero=k=>{k.wz=k.yO=k.slT=k.sR=k.sP=k.sY=k.bR=k.bP=k.bY=0;chqCero(k)};
/* chispas donde rozan dos fórmulas y astillas si el golpe es fuerte: un solo lote de placas que caen y quedan un rato en el piso. En las fórmulas son casi todas
   de carbono y alguna pintada; en karting, plástico del color de la carrocería. Las que pasan pegadas a la cámara se achican: a esa distancia tapaban la vista */
const ESQ={m:null,p:[],i:0,on:0};const _esM=new THREE.Matrix4(),_esQ=new THREE.Quaternion(),_esE=new THREE.Euler(),_esS=new THREE.Vector3(),_esP=new THREE.Vector3(),_esC=new THREE.Color();
// las placas de las esquirlas: se arman en la carga (prewarm) y quedan guardadas
function esqArma(){if(!ESQ.m){const g=new THREE.BufferGeometry(),V=[[-.5,-.22],[-.12,-.3],[.1,-.22],[.5,-.32],[.28,-.1],[.47,.02],[.18,.1],[.29,.31],[.02,.17],[-.11,.35],[-.2,.14],[-.43,.2]],P=[],y=i=>.05*Math.sin(i*2.3);V.forEach(([x,z],i)=>{const n=(i+1)%V.length;P.push(0,.03,0,V[n][0],y(n),V[n][1],x,y(i),z)});g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();
  /* un pedazo de carrocería tiene la pintura de un solo lado: del otro se ve el carbono */
  const t=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});t.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=gl_FrontFacing?vColor:min(vColor,vec3(.014,.014,.016));')};t.customProgramCacheKey=()=>'esquirla';
  ESQ.m=new THREE.InstancedMesh(g,t,36);ESQ.m.instanceColor=new THREE.BufferAttribute(new Float32Array(108).fill(1),3);ESQ.m.frustumCulled=false;ESQ.m.userData.keep=true;ESQ.m.count=0;scene.add(ESQ.m)}}
function esquirla(x,y,z,vx,vy,vz,s,c,g,gx=0,gz=0){esqArma();const p={x,y,z,vx,vy,vz,a:rnd()*6,b:rnd()*6,wa:(rnd()-.5)*26,wb:(rnd()-.5)*26,s,kx:.45+rnd()*.75,kz:.4+rnd()*.6,c,g:g+.02,/* cuánto subió el piso desde el golpe: en una pendiente la caída se mide desde ahí */q:0,gx,gz,t:3.5+rnd()*2};if(ESQ.p.length<36)ESQ.p.push(p);else ESQ.p[ESQ.i=(ESQ.i+1)%36]=p}
/* dos autos que se tocan. Rueda con rueda: humo y migas de goma. Alerón, trompa o pontón: carbono que se astilla y polvo negro. Ahí no hay metal
   contra metal, así que no hay chispas; y el plástico de un kart no se astilla */
function golpeFx(x,z,y,vx,vz,nx,nz,hit,F,rr,c1,c2,ix){rchEv([x,z,y,vx,vz,nx,nz,hit,F,rr,c1,c2,ix]);const d2=(cam.position.x-x)**2+(cam.position.z-z)**2;if(d2>14400)return;const sp=Math.hypot(vx,vz);
 if(rr){if(sp>10&&hit>2){for(let j=0;j<2;j++)emit(x+(rnd()-.5)*.4,z+(rnd()-.5)*.4,0x9e9e9e,.5+rnd()*.4,y);if(S.set.q<3)for(let j=0,n=Math.min(6,hit|0);j<n;j++)esquirla(x+(rnd()-.5)*.3,y+.2+rnd()*.3,z+(rnd()-.5)*.3,vx*(.5+rnd()*.4)+(rnd()-.5)*4,.6+rnd()*2.4,vz*(.5+rnd()*.4)+(rnd()-.5)*4,.012+rnd()*.02,0x0c0c0d,y)}return}
 if(!F||hit<2.6)return;pzaAstillas(x,z,y,vx,vz,hit<3.6?2:Math.min(12,2+(hit-3)*1.6|0),rnd()<.5?c1:c2,ix)}
function esqTick(dt){const m=ESQ.m;if(!m||!ESQ.p.length&&!m.count)return;let n=0;const P=ESQ.p,cp=cam.position;for(let i=0;i<P.length;i++){const p=P[i];p.t-=dt;if(p.t<=0)continue;p.q+=(p.gx*p.vx+p.gz*p.vz)*dt;if(p.y>p.g||p.vy>0){p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=p.wa*dt;p.b+=p.wb*dt;const r=Math.exp(-dt*.9);p.vx*=r;p.vz*=r;if(p.y<=p.g){p.y=p.g;p.vy=p.vy<-1.4?-p.vy*.28:0;p.vx*=.55;p.vz*=.55;p.wa*=.5;p.wb*=.5}}
   else{const r=Math.exp(-dt*7);p.vx*=r;p.vz*=r;p.x+=p.vx*dt;p.z+=p.vz*dt;p.a+=(Math.round(p.a/Math.PI)*Math.PI-p.a)*Math.min(1,dt*14)}
  P[n]=p;_esP.set(p.x,p.y+p.q,p.z);const e=p.s*Math.min(1,p.t*2)*clamp((_esP.distanceTo(cp)-1)/1.6,0,1);_esM.compose(_esP,_esQ.setFromEuler(_esE.set(p.a,p.b,0)),_esS.set(e*p.kx,e,e*p.kz));m.setColorAt(n,_esC.set(p.c));m.setMatrixAt(n++,_esM)}P.length=n;m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}

/* ---------- muro: la esquina del auto que más se pasa define el choque ---------- */
let pitHint=-1;
// columna del arco al alcance de los autos (la horquilla que desemboca en la meta comparte la escapatoria): obstáculo sólido, como un muro
function postContact(k){const P=trk.posts;if(!P||!P.length)return;const N=trk.N,i=k.idx;if(Math.min(i,N-i)*trk.ds>45)return;
 const hl=k.T.len/2,hw=k.T.width/2,hb=k.h+(k.yO||0),fx=Math.sin(hb),fz=Math.cos(hb),rx=fz,rz=-fx;
 for(const[cx,cz,r]of P){const dx=cx-k.x,dz=cz-k.z;if(dx*dx+dz*dz>(r+hl+hw)**2)continue;
  // punto del auto (caja orientada) más cercano al centro de la columna
  const a=clamp(dx*fx+dz*fz,-hl,hl),b=clamp(dx*rx+dz*rz,-hw,hw),qx=k.x+fx*a+rx*b,qz=k.z+fz*a+rz*b;let ux=qx-cx,uz=qz-cz,d=Math.hypot(ux,uz);if(d>=r)continue;
  if(d<1e-4){d=Math.hypot(dx,dz)||1;ux=-dx/d;uz=-dz/d;d=0}else{ux/=d;uz/=d}
  const pen=r-d;k.x+=ux*pen;k.z+=uz*pen;k.d+=(ux*trk.nx[i]+uz*trk.nz[i])*pen;const vn=chqMuro(k,ux,uz,fx*a+rx*b,fz*a+rz*b,b,a);if(vn<=0)continue;
  if(k===player&&vn>2.5){thud(Math.min(1,vn/14),'wall');shake=Math.min(.5,vn/22);vib(Math.min(80,vn*6))}
  if(vn>(k.T.type==='kart'?3:2.3))dmHit(k,b,a,vn*1.1)}}
function wallContact(k){postContact(k);const WL=trk.wall,i=k.idx,ux=trk.nx[i],uz=trk.nz[i],hl=k.T.len/2,hw=k.T.width/2,hb=k.h+(k.yO||0),fx=Math.sin(hb),fz=Math.cos(hb),rx=fz,rz=-fx;
 // zona de boxes: el muro exterior se corre hasta los garajes y el muro de boxes separa la calle de la pista desde los dos lados
 const Wr=trk.wr;let lo=Wr[1][i],hi=Wr[0][i],inr=0,shut=false;const P=trk.pit;if(P){const N=trk.N,core=i>=N-P.n||i<P.nf;if(core||i>=N-P.n-P.en||i<P.nf+P.ex){let lim;
  // la calle de boxes solo se abre con la parada pedida: sin pedirla, la línea blanca de la entrada (y de la salida) hace de muro
  shut=!k.pitReq&&!k.pitPh&&RC&&RC.box&&state==='race';
  const wz=Wr[P.s>0?0:1][i];if(core){const ln=!shut&&k.d*P.s>P.wo+.25;lim=ln?wz:P.wo;if(ln)inr=P.wo+.5}else lim=shut?Math.min(wz,Math.max(trk.W/2+1.2,P.sep(i)-.3)):wz;if(P.s>0)hi=lim;else lo=lim}}
 let ex=0,s=0,ca=0,cb=0;for(const a of[1,-1])for(const b of[1,-1]){const o=(fx*hl*a+rx*hw*b)*ux+(fz*hl*a+rz*hw*b)*uz,dl=k.d+o,Lm=dl>0?hi:lo;if(Math.abs(dl)-Lm>ex){ex=Math.abs(dl)-Lm;s=Math.sign(dl);ca=a;cb=b}if(inr&&inr-dl*P.s>ex){ex=inr-dl*P.s;s=-P.s;ca=a;cb=b}}
 if(ex<=0)return;k.x-=ux*s*ex;k.z-=uz*s*ex;k.d-=s*ex;
 if(shut&&s===P.s&&Math.abs(k.d)<WL-1){const vn=(k.vx*ux+k.vz*uz)*s;if(vn<=0)return;k.vx-=ux*s*vn;k.vz-=uz*s*vn;if(k===player&&!SIM&&pitHint!==k.lap){pitHint=k.lap;flash(L({es:'Para entrar a boxes, tocá Boxes',en:'To enter the pits, tap Box',pt:'Para entrar nos boxes, toque em Boxes',it:'Per entrare ai box, tocca Box',fr:'Pour entrer aux stands, touche Stands',de:'Für den Boxenstopp auf Box tippen'}),1800,true)}return}
 // dónde se apoya: de costado, a lo largo de todo el auto; apenas entra en ángulo, en la esquina, y ahí el golpe lo hace girar
 const inc=Math.abs(fx*ux+fz*uz),pa=Math.min(1,inc/.06)*ca,vn=chqMuro(k,-ux*s,-uz*s,fx*hl*pa+rx*hw*cb,fz*hl*pa+rz*hw*cb,hw*cb,hl*pa);if(vn<=0)return;
 roce(k,hw*cb*.98,inc<.42?(ca>0?k.T.fz:k.T.rz):hl*ca,-ux*s,-uz*s,vn);/* de costado roza la rueda; de punta, la trompa */
 if(k===player&&vn>2.5){thud(Math.min(1,vn/14),'wall');shake=Math.min(.5,vn/22);vib(Math.min(80,vn*6))}
 if(vn>(k.T.type==='kart'?3:2.3))dmHit(k,hw*cb,hl*ca,vn*1.1,0,inc)}

/* ---------- auto trabado: aviso de marcha atrás y, si sigue, vuelta a la pista ---------- */
function stuckTick(k,dt){if(state!=='race'||k.fin||k.dnf||k.pitPh)return;if(k.ghost>0){k.ghost-=dt;if(k.ghost<=0&&chqEncima(k))k.ghost=.2}
 if(k!==player||SIM){/* rival parado: si quedó cruzado se da vuelta; si no arranca y no tiene a nadie adelante, lo acomodan. Sin esto un choque múltiple podía tapar la pista para siempre */
  k.par=Math.abs(k.vf)<1.2?(k.par||0)+dt:0;if(k.par>1.2&&!k.tro&&!k.tv&&Math.abs(chqDesvio(k))>.6)k.tv={t:0,w:0};if(k.par>8&&!chqTapa(k)){k.par=0;k.tv=k.tro=null;rescue(k);return}}
 if(k.tro||k.tv&&(k!==player||SIM)){k.stk=0;return}
 const slow=Math.abs(k.vf)<1.2&&(Math.abs(k.d)>trk.W/2-1||k.off);k.stk=slow?(k.stk||0)+dt:0;
 if(k===player&&!SIM&&slow&&k.stk>1.6&&k.stk-dt<=1.6)flash(L({es:'Mantené el freno para ir marcha atrás',en:'Hold brake to reverse',pt:'Segure o freio para andar de ré',it:'Tieni il freno per la retromarcia',fr:'Garde le frein pour reculer',de:'Bremse halten zum Rückwärtsfahren'}),1800,true);
 if(k.stk>(k===player?6:2.5))rescue(k)}
function rescue(k){const i=k.idx,N=trk.N,j=(i+2)%N,s=Math.sign(k.d)||1,d=s*Math.min(Math.abs(k.d),trk.W/2-1.4);
 k.x=trk.px[i]+trk.nx[i]*d;k.z=trk.pz[i]+trk.nz[i]*d;k.h=Math.atan2(trk.px[j]-trk.px[i],trk.pz[j]-trk.pz[i]);k.vx=k.vz=k.vf=0;k.d=d;k.stk=0;k.ghost=2.5;k.steer=0;golpeCero(k);
 if(k===player&&!SIM){flash(L({es:'Los comisarios te devolvieron a la pista',en:'Marshals put you back on track',pt:'Os comissários colocaram você de volta na pista',it:'I commissari ti hanno rimesso in pista',fr:'Les commissaires ont remis ta voiture en piste',de:'Die Streckenposten haben dich zurückgestellt'}),1800,true);snd('ok')}}

/* ---------- diagrama del auto en la HUD ---------- */
// diagramas vistos desde arriba: carrocería gris, cockpit oscuro, piezas que se rompen en blanco/ámbar/rojo; todo con contorno para leerse sobre cualquier fondo
const DMSVG={f:`<svg viewBox="0 0 40 84" aria-hidden="true"><path class="s" d="M10.4 16.5 17.6 15.2M10.4 22.5 17.4 23.4M29.6 16.5 22.4 15.2M29.6 22.5 22.6 23.4M10 60.5 13.6 58.6M10 66 15.6 66.6M30 60.5 26.4 58.6M30 66 24.4 66.6"/><path class="b" d="M18.7 9.4H21.3L22.6 22 24.6 24V33L29.6 37.5 30.6 43V52L28.6 58.5 25 63 23.2 68.5 24.8 71V74.5H15.2V71L16.8 68.5 15 63 11.4 58.5 9.4 52V43L10.4 37.5 15.4 33V24L17.4 22Z"/><ellipse class="c" cx="20" cy="31" rx="2.5" ry="4.8"/>
 <path data-p="fw" d="M2.5 7.8 4 3.2H36L37.5 7.8V9.6H2.5Z"/><rect data-p="fl" x="4" y="13" width="6.4" height="13" rx="1.8"/><rect data-p="fr" x="29.6" y="13" width="6.4" height="13" rx="1.8"/><rect data-p="rl" x="2" y="57" width="8" height="16" rx="2"/><rect data-p="rr" x="30" y="57" width="8" height="16" rx="2"/><path data-p="rw" d="M7 71.5H9.6V75H30.4V71.5H33V82H7Z"/></svg>`,
 kart:`<svg viewBox="0 0 40 60" aria-hidden="true"><path class="s" d="M8.5 15H13M31.5 15H27M9 45.5H31"/><path class="b" d="M12.5 2H27.5L30 9.5H10Z"/><rect class="b" x="13" y="9" width="14" height="38" rx="2"/><rect class="b" x="5.5" y="24" width="6.5" height="14" rx="2"/><rect class="b" x="28" y="24" width="6.5" height="14" rx="2"/><path class="c" d="M15.5 27H24.5L25.5 40.5Q20 44 14.5 40.5Z"/><path class="s" d="M16 21.5Q20 19 24 21.5"/><rect class="b" x="6" y="54" width="28" height="4" rx="1.5"/><rect data-p="fl" x="1.5" y="9" width="7" height="12" rx="2"/><rect data-p="fr" x="31.5" y="9" width="7" height="12" rx="2"/><rect data-p="rl" x=".5" y="38" width="8.5" height="15" rx="2.2"/><rect data-p="rr" x="31" y="38" width="8.5" height="15" rx="2.2"/></svg>`};
function dmHudInit(){const e=$('#hCar');if(!e)return;const on=!!(RC&&RC.dmg&&player);e.classList.toggle('on',on);if(!on)return;const ty=player.T.type==='kart'?'kart':'f';if(e.dataset.ty!==ty){e.innerHTML=DMSVG[ty];e.dataset.ty=ty}e.querySelectorAll('[data-p]').forEach(p=>p.setAttribute('class',''))}
// «Box recomendado» va en la columna de avisos (en celular y en compu); el botón de boxes solo titila: un cartel colgado de él tapaba la cubierta
function updDmg(){const e=$('#hDmg'),c=$('#hCar');if(!player)return;const d=dmOf(player);
 if(c&&c.classList.contains('on')){let any=0;c.querySelectorAll('[data-p]').forEach(p=>{const w=p.dataset.p,lv=w==='fw'?player.dmg|0||(player.ala?1:0):player.pch&&DMR[player.pch.w]===w&&player.pch.f>.05?2:dmLv(d[w]);if(lv)any=1;p.setAttribute('class',lv===2?'r':lv?'y':'')});c.classList.toggle('dmg',!!any)}
 if(!e)return;let t='';if(player.dnf)t=L({es:'Abandono',en:'Retired',pt:'Abandono',it:'Ritiro',fr:'Abandon',de:'Ausgeschieden'});else if(boxRec(player))t=L({es:'Box recomendado',en:'Box recommended',pt:'Box recomendado',it:'Sosta consigliata',fr:'Arrêt conseillé',de:'Stopp empfohlen'});if(window.updBoxB)updBoxB();
 e.textContent=t;e.classList.toggle('on',!!t)}
