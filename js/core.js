'use strict';
/* texturas en camino: la cortina no se levanta hasta que llegan las que pidió la pista (tope 4,5 s), así nada cambia de aspecto en plena largada */
const TXP={n:0};{const M=THREE.DefaultLoadingManager,a=M.itemStart,b=M.itemEnd;M.itemStart=u=>{TXP.n++;a(u)};M.itemEnd=u=>{TXP.n--;b(u)}}
const texLlega=(ms=4500)=>new Promise(r=>{const t0=performance.now(),f=()=>TXP.n<=0||performance.now()-t0>ms?r():setTimeout(f,60);f()});
/* ================= utilidades ================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// tipografía: Saira (SIL OFL 1.1) en dos cortes propios: RiseD (títulos, en mayúsculas) y RiseT (textos)
const FD='RiseD,sans-serif';
const isTouch=_coarse; /* se decide en index.html */
if(isTouch)document.body.classList.add('touch');
if(!window.THREE){$('#ldt').textContent='No se pudo cargar el motor 3D. Revisá la conexión y recargá la página.';throw new Error('three')}
const rnd=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hashS=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const fmt=t=>{if(!isFinite(t))return'—';const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(3)};
const money=n=>LANG==='en'?'$'+Math.round(n).toLocaleString('en-US'):LANG==='es'||PTB?'$ '+Math.round(n).toLocaleString('es-AR'):Math.round(n).toLocaleString('es-AR').replace(/\./g,LANG==='fr'?'\u00a0':'.')+'\u00a0$';
const ord=n=>ordL(n);
const hexs=c=>'#'+c.toString(16).padStart(6,'0');
const dec=(x,d=1)=>LANG==='en'?x.toFixed(d):x.toFixed(d).replace('.',',');
// cronometraje (diferencias, sectores, deltas): siempre con punto, igual que las vueltas (1:25.534); la coma queda para el texto corrido
const decT=(x,d=1)=>x.toFixed(d);
// diferencia con el ganador en la tabla final: doblados en vueltas (con su propio promedio de vuelta), un minuto o más en m:ss.mmm
const lapsTxt=n=>'+'+n+(n>1?L({es:' vueltas',en:' laps',pt:' voltas',it:' giri',fr:' tours',de:' Runden'}):L({es:' vuelta',en:' lap',pt:' volta',it:' giro',fr:' tour',de:' Runde'})),gapTxt=(t,lead)=>{const d=t-lead,lp=Math.floor(d*laps/t+1e-6);return lp>=1?lapsTxt(lp):d>=60?'+'+fmt(d):'+'+decT(d,3)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ================= datos ================= */
// Escalera de categorías: medidas y motores tomados de los autos de referencia de cada una (nombres genéricos)
// kmh: punta real, con rebufo (y DRS en F3 y F2) · st.vmax: punta en aire limpio, m/s · st.acc: tracción, m/s² · st.pw: potencia que llega al piso, W/kg
// en.red: corte o cambio de marcha, rpm · en.r: km/h de cada marcha en ese régimen · en.cut: s sin empuje al subir · en.lz: régimen de largada · en.d1: cuándo baja a primera
// reb: cuánto sube la punta detrás de otro auto (karts 1.08). El Mundial gana menos: su empuje eléctrico se corta entre 345 y 355 km/h (reglamento 2026, C5.2)
// F4: relaciones del reglamento italiano (juego largo). Mundial: telemetría pública de 2026. Regional, F3 y F2: estimadas, su caja no es pública
const CATS=[
 {id:'cad',n:'Kart Cadete',sh:'Cadete',type:'kart',spec:'60 cc dos tiempos, unos 10 CV, chasis de 950 mm entre ejes',age:'De 8 a 12 años',kmh:106,drv:.8,ksc:.92,
  st:{vmax:28,acc:6.5,pw:71,lat:17,brk:15.5,df:0},en:{fir:1,idle:3400,red:14000,gears:0,v:'2t'},mult:1,rim:'rimS'},
 {id:'jun',n:'Kart Junior',sh:'Junior',type:'kart',spec:'125 cc sin caja, unos 23 CV',age:'De 12 a 14 años',kmh:120,drv:.9,ksc:1,
  st:{vmax:31,acc:8.8,pw:273,lat:18.7,brk:17.6,df:0},en:{fir:1,idle:3800,red:14000,gears:0,v:'2t'},mult:1.4,rim:'rimG'},
 {id:'sen',n:'Kart Senior',sh:'Senior',type:'kart',spec:'125 cc sin caja, unos 32 CV, frenos en las cuatro ruedas',age:'Desde 14 años',kmh:140,drv:1,ksc:1,fbrk:1,
  st:{vmax:36.5,acc:9.92,pw:213,lat:17.8,brk:18.2,df:0},en:{fir:1,idle:4200,red:16000,gears:0,v:'2t'},mult:1.9,rim:'rimB'},
 {id:'f4',n:'Fórmula 4',sh:'F4',type:'f',spec:'1.4 turbo de 180 CV, caja de 6, chasis de carbono con halo',age:'Desde 15 años',kmh:240,
  st:{vmax:65.6,acc:7.96,pw:205,lat:20.2,brk:13.8,df:.002},en:{fir:2,idle:2400,red:6300,gears:6,r:[87,116,145,181,209,250],cut:.055,lz:.72,v:'i4t'},reb:1.07,mult:2.6,
  car:{v:0,L:4.45,wb:2.75,Wd:1.75,tf:[.276,.2],tr:[.29,.25],rim:'rimB'}},
 {id:'freg',n:'Fórmula Regional',sh:'Regional',type:'f',spec:'1.6 turbo de tres cilindros, caja de 6, llantas de 15 pulgadas',age:'Desde 15 años',kmh:270,
  st:{vmax:74.2,acc:8.6,pw:253,lat:20.1,brk:14.9,df:.0028},en:{fir:1.5,idle:2800,red:7600,gears:6,r:[101,139,177,214,249,284],cut:.05,lz:.75,v:'i3t'},reb:1.07,mult:3.3,
  car:{v:1,L:4.75,wb:2.85,Wd:1.85,tf:[.29,.23],tr:[.3,.28],rim:'rimS'}},
 {id:'f3',n:'Fórmula 3',sh:'F3',type:'f',spec:'3.4 V6 atmosférico, unos 380 CV, DRS, llantas de 16 pulgadas',age:'Desde 16 años',kmh:300,drs:1,
  st:{vmax:81.5,acc:9.13,pw:309,lat:21.1,brk:16,df:.0038},en:{fir:3,idle:3600,red:8000,gears:6,r:[112,154,195,235,274,312],cut:.05,lz:.8,v:'v6'},reb:1.09,mult:4.2,
  car:{v:2,L:4.97,wb:3,Wd:1.885,tf:[.3,.25],tr:[.31,.32],rim:'rimB'}},
 {id:'f2',n:'Fórmula 2',sh:'F2',type:'f',spec:'3.4 V6 turbo, unos 620 CV, DRS, llantas de 18 pulgadas',age:'Desde 17 años',kmh:335,drs:1,
  st:{vmax:87.5,acc:9.35,pw:383,lat:21.4,brk:17.1,df:.0048},en:{fir:3,idle:4000,red:8750,gears:6,r:[118,163,208,253,297,340],cut:.05,lz:.85,v:'v6t'},reb:1.09,mult:5.2,
  car:{v:3,L:5.28,wb:3.135,Wd:1.9,tf:[.36,.27],tr:[.36,.35],rim:'rimS'}},
 {id:'fm',n:'Fórmula Mundial',sh:'Mundial',type:'f',spec:'1.6 V6 turbo híbrido con la mitad de la potencia eléctrica y aerodinámica activa',age:'Superlicencia',kmh:350,ovt:1,pit:1,
  st:{vmax:95,acc:10.87,pw:776,lat:23.3,brk:18.7,df:.0063},en:{fir:3,idle:4500,red:12500,gears:8,r:[88,142,170,205,247,279,323,361],cut:.012,lz:.95,d1:.85,v:'v6h'},reb:1.045,mult:6.5,
  car:{v:4,L:5.4,wb:3.4,Wd:1.9,tf:[.36,.29],tr:[.36,.37],rim:'rimB'}}];
const CATI=Object.fromEntries(CATS.map((c,i)=>[c.id,i]));

// Circuitos reales (trazados en js/circuits.js). Nombres por localidad.
const TT={kart:{w:10,run:4.5,kerb:1.5,grav:3.4,grid:6.5,gx:2.5,fog:[160,900],tree:260},
          f:{ps:1,w:14,run:14,kerb:2.2,grav:12,grid:9.5,gx:3.3,fog:[420,3000],tree:900}};
// ps: lado de los boxes (1 = a la derecha del piloto, -1 = a la izquierda). pitf: metros de calle antes y después de la línea, de salida y de
// entrada, y dónde va el primer box (metros desde la línea): el edificio queda donde está el verdadero, medido en el mapa
const TRACKS=[
 {id:'lonato',pod:[-5,-15],n:'Lonato',cc:'it',type:'kart',env:'lago',d:'Dos horquillas casi pegadas y una recta corta. Se gana frenando derecho y abriendo el volante temprano a la salida.'},
 {id:'adria',pod:[25,15],n:'Adria',cc:'it',type:'kart',env:'llanura',d:'Ancho y fluido, con una secuencia de curvas en S que castiga cualquier error de línea en la primera.'},
 {id:'genk',pod:[-25,-15.5],n:'Genk',cc:'be',type:'kart',env:'bosque',d:'El más largo y variado de los kartódromos: rectas entre pinos, un codo muy cerrado y curvas rápidas en apoyo.'},
 {id:'zuera',pod:[-10,-18],n:'Zuera',cc:'es',type:'kart',env:'arido',d:'Casi 1,7 km en el desierto aragonés. Mucha velocidad y curvas largas donde el kart tiende a abrirse.'},
 {id:'zuerac',pod:[3,-16],n:'Zuera nocturno',cc:'es',type:'kart',env:'aridoN',night:1,d:'La variante corta, con luz artificial. Las frenadas se ven tarde: guiate por los carteles.'},
 {id:'baires',pitf:[306,80,150,160,-75],n:'Buenos Aires',cc:'ar',type:'f',env:'pampa',d:'Recta larga sobre el lago y un sector mixto de curvas lentas. Ideal para aprender a usar la caja.'},
 {id:'zandvoort',pitf:[91,168,150,160,140],n:'Zandvoort',cc:'nl',type:'f',env:'dunas',d:'Entre médanos frente al mar del Norte. Angosto, rápido y con curvas peraltadas donde casi no se puede adelantar.'},
 {id:'spielberg',pitf:[161,140,150,160,70],n:'Spielberg',cc:'at',type:'f',env:'alpes',d:'Corto y en subida entre montañas. Tres frenadas fuertes al final de rectas largas.'},
 {id:'mogyorod',pitf:[60,260,150,160,190],n:'Mogyoród',cc:'hu',type:'f',env:'llanura',d:'Curva tras curva y una sola recta de verdad. Exige tracción y paciencia.'},
 {id:'monza',pitf:[336,80,150,160,-105],n:'Monza',cc:'it',type:'f',env:'parque',d:'El templo de la velocidad: rectas eternas dentro de un parque y chicanas donde se frena desde más de 300 km/h.'},
 {id:'montmelo',pitf:[121,180,150,160,110],n:'Montmeló',cc:'es',type:'f',env:'seco',d:'Lo conocen todos los equipos de memoria. Curvas largas de alta y una recta principal para el rebufo.'},
 {id:'mexico',pitf:[296,80,150,160,-65],n:'Ciudad de México',cc:'mx',type:'f',env:'altura',d:'A 2200 metros de altura el aire es más liviano: más velocidad final y menos apoyo en las curvas.'},
 {id:'silverstone',pitf:[91,190,150,160,120],n:'Silverstone',cc:'gb',type:'f',env:'campo',d:'Ex aeródromo con curvas rápidas enlazadas. El auto tiene que ir pegado al piso para no perder tiempo.'},
 {id:'spa',pitf:[166,115,110,160,65],n:'Spa',cc:'be',type:'f',env:'ardenas',d:'Siete kilómetros por las Ardenas, con subida, bajada y la curva rápida más famosa del calendario.'},
 {id:'interlagos',pitf:[60,218,110,160,190],ps:-1,n:'São Paulo',cc:'br',type:'f',env:'tropico',d:'Antihorario y con desniveles. Una S de bajada después de la recta y un sector trabado en el medio.'},
 {id:'melbourne',pitf:[236,80,150,160,-5],n:'Melbourne',cc:'au',type:'f',env:'lagoP',d:'Alrededor de un lago en un parque de la ciudad. Rápido, con muros cerca y curvas de media velocidad.'},
 {id:'montreal',pitf:[251,80,150,135,-40],ps:-1,n:'Montreal',cc:'ca',type:'f',env:'isla',d:'En una isla del río. Rectas, chicanas y una horquilla: frenos al límite y muros sin margen.'},
 {id:'austin',pitf:[291,80,150,160,-60],ps:-1,n:'Austin',cc:'us',type:'f',env:'texas',dusk:1,d:'Antihorario y al atardecer. Subida brusca a la primera curva y una secuencia rápida copiada de los clásicos.'},
 {id:'monaco',n:'Mónaco',cc:'mc',type:'f',env:'riviera',urb:1,riel:3,tun:[.4562,.5804,6.2],kerb:1.1,w:11,run:2.5,grav:0,pitf:[150,78,92],lm:[['yate',.62,-1,0],['yate',.95,-1,0]],d:'Entre edificios y el puerto, sin escapatorias. Una sola recta de verdad, el túnel y la horquilla más lenta del año: adelantar es casi imposible.'},
 {id:'suzuka',pitf:[226,80,150,160,5],n:'Suzuka',cc:'jp',type:'f',env:'mie',br:1,run:11,lm:[['rueda',.985,-1,140]],d:'El único ocho del calendario: el trazado pasa por debajo de sí mismo. Las eses del primer sector exigen ritmo y la 130R se toma casi a fondo.'},
 {id:'shanghai',pitf:[161,140,150,160,70],n:'Shanghái',cc:'cn',type:'f',env:'shanghai',lm:[['alas',0,0,0]],d:'La primera curva se cierra sobre sí misma como un caracol y la contrarrecta es de más de un kilómetro, con una horquilla al final.'},
 {id:'miami',pitf:[216,85,150,160,15],n:'Miami',cc:'us',type:'f',env:'miami',lm:[['estadio',0,0,0]],run:9,d:'Alrededor del estadio de fútbol americano, entre palmeras. Rectas largas, un sector lento con muros y mucho calor.'},
 {id:'madrid',pitf:[151,130,150,160,80],n:'Madrid',cc:'es',type:'f',env:'meseta',run:10,d:'Circuito nuevo entre la feria y el barrio de Valdebebas, con una curva peraltada larga y tramos semiurbanos.'},
 {id:'baku',pitf:[130,93,105,160,65],ps:-1,n:'Bakú',cc:'az',type:'f',env:'caspio',urb:1,kerb:1.2,w:12,run:4,grav:0,lm:[['llamas',0,0,0],['arco',0,0,0]],d:'Callejero junto al Caspio: la recta más larga del año y un paso de siete metros entre las murallas de la ciudad vieja.'},
 {id:'sepang',pitf:[60,310,150,160,240],n:'Sepang',cc:'my',type:'f',env:'selva',d:'Ancho, caluroso y húmedo, rodeado de palmeras. Dos rectas largas unidas por una horquilla y curvas rápidas en subida.'},
 {id:'singapur',pitf:[155,110,150,135,40],ps:-1,n:'Singapur',cc:'sg',type:'f',env:'marina',night:1,urb:1,kerb:1.4,w:12,run:5,grav:0,lm:[['rueda',.12,1,180],['terraza',0,0,0]],d:'De noche entre rascacielos, junto a la bahía. Diecinueve curvas, muros en todas y un calor que agota al piloto.'},
 {id:'vegas',pitf:[190,43,105,160,5],ps:-1,n:'Las Vegas',cc:'us',type:'f',env:'vegas',night:1,urb:1,kerb:1.3,run:6,grav:0,lm:[['esfera',0,0,0],['rueda',.5,1,240]],d:'Callejero de noche sobre el bulevar de los casinos. Recta de casi dos kilómetros y frenadas fuertes con el asfalto frío.'},
 {id:'lusail',pitf:[246,80,150,160,-15],n:'Lusail',cc:'qa',type:'f',env:'lusail',night:1,d:'En el desierto, bajo los focos. Curvas rápidas enlazadas de media y alta velocidad, pianos altos y mucha carga en el cuello.'},
 {id:'abudhabi',pitf:[116,185,150,160,115],n:'Abu Dabi',cc:'ae',type:'f',env:'yas',night:1,lm:[['hotel',.9,1,0],['yate',.82,1,0]],d:'Cierra el año: empieza al atardecer y termina de noche. Pasa junto a la marina y por debajo del hotel.'},
 {id:'imola',pitf:[436,80,150,160,-205],n:'Imola',cc:'it',type:'f',env:'romana',run:10,lm:[['torre',0,0,0]],d:'Antihorario y a la antigua, junto al río. Subidas y bajadas, chicanas y pianos que hay que saber usar.'},
 {id:'mugello',pitf:[226,80,150,160,5],n:'Mugello',cc:'it',type:'f',env:'toscana',d:'Entre las colinas de la Toscana. Recta larga en bajada y una cadena de curvas rápidas que no perdonan.'},
 {id:'ricard',pitf:[291,80,150,160,-60],n:'Le Castellet',cc:'fr',type:'f',env:'provenza',pal:0,run:18,d:'Meseta de Provenza con escapatorias pintadas de azul y rojo. La recta del Mistral desemboca en una curva rápida a fondo.'},
 {id:'hockenheim',pitf:[60,178,90,160,150],n:'Hockenheim',cc:'de',type:'f',env:'hardt',d:'Recta larga entre los pinos del bosque y vuelta al estadio, rodeado de tribunas, para el sector lento final.'},
 {id:'misano',pitf:[136,165,150,160,95],ps:-1,n:'Misano',cc:'it',type:'f',env:'adriatico',d:'A un kilómetro del Adriático. Plano, con curvas lentas en serie y una curva rápida a la izquierda antes de la recta.'},
 {id:'vallelunga',pitf:[260,20,60,160,-65],n:'Vallelunga',cc:'it',type:'f',env:'lazio',d:'En el campo al norte de Roma. Curvón rápido después de la recta, una horquilla y un sector mixto en el valle.'},
 {id:'laconca',pod:[17,-15.5],n:'La Conca',cc:'it',type:'kart',env:'salento',d:'En el sur de Italia, entre olivares. Plano y técnico, con una horquilla al final de la recta y curvas en S.'},
 {id:'sarno',pod:[-20,-15.5],n:'Sarno',cc:'it',type:'kart',env:'campania',d:'Uno de los kartódromos más largos de Italia, al pie de las montañas. Ancho, rápido y con frenadas fuertes.'},
 {id:'viterbo',pod:[56,-15.5],n:'Viterbo',cc:'it',type:'kart',env:'lazio',d:'En las colinas del norte del Lacio. Mezcla de curvas rápidas y lentas con una recta que permite rebufo.'},
 {id:'franciacorta',pod:[47,-16],n:'Franciacorta',cc:'it',type:'kart',env:'vinas',d:'Entre viñedos de Lombardía, con los Alpes al fondo. Fluido y rápido, con curvas largas donde el kart se apoya.'},
 {id:'valencia',pod:[24,-14.6],n:'Valencia',cc:'es',type:'kart',env:'levante',d:'En los cerros secos de Chiva. Trazado ancho y fluido, con curvas largas que castigan los neumáticos.'},
 {id:'mulsen',pod:[60,-14.5],n:'Mülsen',cc:'de',type:'kart',env:'bosque',d:'En el bosque de Sajonia. Curvas lentas y medianas muy juntas y una recta corta: se gana en la tracción.'},
 {id:'kristianstad',pod:[31,-15.5],n:'Kristianstad',cc:'se',type:'kart',env:'escania',d:'Al sur de Suecia, plano y abierto, con viento. Curvas rápidas en serie y una horquilla que define la vuelta.'}];
TRACKS.forEach((T,i)=>{T.i=i;T.pts=[];const a=CIRC[T.id];for(let j=0;j<a.length;j+=2)T.pts.push([a[j],a[j+1]]);Object.assign(T,Object.assign({},TT[T.type],T),{tt:T.type})});
const TRI=Object.fromEntries(TRACKS.map(T=>[T.id,T.i]));
// calendario del modo historia por categoría (cuatro fechas)
const CAL={cad:['lonato','adria','genk','zuera'],jun:['adria','genk','zuerac','lonato'],sen:['genk','zuera','zuerac','lonato'],
 f4:['baires','zandvoort','spielberg','mogyorod'],freg:['spielberg','monza','montmelo','mexico'],f3:['silverstone','spa','mogyorod','monza'],
 f2:['interlagos','melbourne','spa','montreal'],fm:['austin','interlagos','silverstone','spa']};
// ambientes: cielo, pasto, cerros, sol y vegetación
const ENV={
 lago:{top:0x3f86d8,hor:0xd3e8f4,bot:0x9cb98a,grass:0x66a64c,sun:[.42,1,.28],sunC:0xfff2dc,tr:[['cypress',.45],['broad',.55]]},
 llanura:{top:0x4a8fdb,hor:0xdcecf5,bot:0xa3b98a,grass:0x78aa4e,sun:[.5,1,.22],sunC:0xfff4e0,tr:[['broad',.7],['poplar',.3]]},
 bosque:{top:0x6b8fb8,hor:0xdfe5ea,bot:0x8f9e84,grass:0x5b9446,sun:[.32,1,.4],sunC:0xf2f0ea,oc:1,tr:[['pine',.8],['broad',.2]],dense:1.6},
 arido:{top:0x3e88d6,hor:0xe6eef0,bot:0xb9a37e,grass:0xb3a46a,sun:[.5,1,.25],sunC:0xfff1d6,dry:1,tr:[['shrub',.85],['pine',.15]],dense:.5},
 aridoN:{top:0x04070e,hor:0x171d29,bot:0x0b0d11,grass:0x7c7049,sun:[.3,1,.4],sunC:0xa8bce8,dry:1,tr:[['shrub',.9],['pine',.1]],dense:.5},
 pampa:{top:0x3f86d8,hor:0xcfe6f6,bot:0x9cb98a,grass:0x6fae52,sun:[.42,1,.28],sunC:0xfff2dc,tr:[['broad',.6],['poplar',.25],['palm',.15]]},
 dunas:{top:0x5f93c9,hor:0xe4ecef,bot:0xc9bd98,grass:0x8fa560,sun:[.4,1,.35],sunC:0xfff4e6,tr:[['shrub',.8],['pine',.2]],dense:.6},
 alpes:{top:0x4486d0,hor:0xe2ecf2,bot:0x9db28a,grass:0x5f9c47,sun:[.45,1,.3],sunC:0xfff2dc,tr:[['pine',.85],['broad',.15]]},
 parque:{top:0x4a8ad3,hor:0xd9e8ef,bot:0x9cb98a,grass:0x5f9f45,sun:[.42,1,.3],sunC:0xfff0d6,tr:[['broad',.85],['poplar',.15]],dense:1.5},
 seco:{top:0x3d86d6,hor:0xe3edf2,bot:0xb5a988,grass:0x9fa65c,sun:[.5,1,.22],sunC:0xfff3dc,dry:1,tr:[['pine',.45],['shrub',.55]]},
 altura:{top:0x3a7fcc,hor:0xdde6ea,bot:0xa79f88,grass:0x7f9c4c,sun:[.45,1,.3],sunC:0xfff1dc,tr:[['broad',.6],['palm',.4]]},
 campo:{top:0x7d96b4,hor:0xe2e6ea,bot:0x9aa88c,grass:0x6aa24f,sun:[.35,1,.42],sunC:0xeef0f2,oc:1,tr:[['broad',.9],['pine',.1]],dense:.7},
 ardenas:{top:0x6d8fb3,hor:0xdde3e8,bot:0x8c9c84,grass:0x4f8d3f,sun:[.38,1,.36],sunC:0xf0efe9,oc:1,tr:[['pine',.75],['broad',.25]],dense:1.8},
 tropico:{top:0x3d88d4,hor:0xdfeaf0,bot:0x9cb08a,grass:0x5fa344,sun:[.42,1,.3],sunC:0xfff0d8,tr:[['palm',.35],['broad',.65]]},
 lagoP:{top:0x3c8ad8,hor:0xd6eaf5,bot:0x9cb98a,grass:0x67a64f,sun:[.42,1,.28],sunC:0xfff2dc,tr:[['broad',.7],['palm',.3]]},
 isla:{top:0x4489d4,hor:0xdaeaf3,bot:0x8fb6a8,grass:0x5e9e48,sun:[.42,1,.32],sunC:0xfff2dc,tr:[['broad',.8],['pine',.2]],dense:1.3},
 riviera:{top:0x3d8ad8,hor:0xdaeaf4,bot:0xa9b4a0,grass:0x6f9a52,sun:[.4,1,.4],sunC:0xfff2dc,tr:[['palm',.5],['cypress',.25],['broad',.25]],dense:.5},
 mie:{gr:0xb7a98d,top:0x4b8bd0,hor:0xdfe8ee,bot:0x9db28a,grass:0x5c9a44,sun:[.42,1,.32],sunC:0xfff2dc,tr:[['broad',.55],['pine',.45]],dense:1.3},
 shanghai:{top:0x8fa6bf,hor:0xe3e5e6,bot:0xa3a796,grass:0x6c9c4e,sun:[.38,1,.4],sunC:0xf0eee6,oc:1,tr:[['poplar',.5],['broad',.5]],dense:.6},
 miami:{top:0x3a8ce0,hor:0xd8ecf6,bot:0xa8b896,grass:0x6aa64c,sun:[.45,1,.3],sunC:0xfff4e0,tr:[['palm',.75],['broad',.25]],dense:.7},
 meseta:{top:0x3d86d6,hor:0xe5edf1,bot:0xbcae8c,grass:0xa6a35e,sun:[.5,1,.22],sunC:0xfff3dc,dry:1,tr:[['pine',.3],['broad',.25],['shrub',.45]],dense:.5},
 caspio:{top:0x4b8fd8,hor:0xe6ecee,bot:0xbfb08a,grass:0xa6a066,sun:[.5,1,.25],sunC:0xfff1d6,dry:1,tr:[['shrub',.4],['broad',.3],['palm',.15],['cypress',.15]],dense:.4},
 selva:{top:0x6f95c0,hor:0xe0e8ea,bot:0x8fa684,grass:0x4f9a3c,sun:[.4,1,.35],sunC:0xfff0d8,oc:1,tr:[['palm',.55],['broad',.45]],dense:1.6},
 marina:{dg:0x5e9e48,top:0x060910,hor:0x20242f,bot:0x0c0d11,grass:0x30522b,sun:[.3,1,.4],sunC:0xa8bce8,tr:[['palm',.4],['broad',.6]],dense:.6},
 vegas:{dg:0xb3a46a,top:0x06070d,hor:0x272430,bot:0x110f0f,grass:0x786d4c,sun:[.3,1,.4],sunC:0xa8bce8,dry:1,tr:[['palm',.55],['broad',.1],['shrub',.35]],dense:.3},
 lusail:{dg:0xc9b98a,top:0x05070d,hor:0x1d212b,bot:0x110f0d,grass:0x55693f/* césped sintético: frena la arena */,sun:[.3,1,.4],sunC:0xa8bce8,dry:1,tr:[['palm',.5],['shrub',.5]],dense:.25},
 yas:{dg:0xa0a468,top:0x05070d,hor:0x22242d,bot:0x100f0f,grass:0x666f42,sun:[.3,1,.4],sunC:0xa8bce8,dry:1,tr:[['palm',.8],['shrub',.2]],dense:.4},
 romana:{top:0x4489d2,hor:0xdee9ef,bot:0x9cb08a,grass:0x5f9c46,sun:[.42,1,.3],sunC:0xfff0d6,tr:[['broad',.6],['poplar',.25],['cypress',.15]],dense:1.3},
 toscana:{top:0x4488d4,hor:0xe0eaf0,bot:0xa5b08a,grass:0x6c9a46,sun:[.45,1,.3],sunC:0xfff0d6,tr:[['cypress',.55],['broad',.45]],dense:1.1},
 provenza:{top:0x3a85d8,hor:0xe2ecf2,bot:0xb9ad8c,grass:0x9aa05a,sun:[.5,1,.25],sunC:0xfff2dc,dry:1,tr:[['pine',.6],['shrub',.4]],dense:.8},
 hardt:{top:0x6a90bb,hor:0xdee4e9,bot:0x8f9c80,grass:0x5a9244,sun:[.36,1,.38],sunC:0xf2f0ea,tr:[['pine',.85],['broad',.15]],dense:2},
 adriatico:{top:0x4b8dd6,hor:0xdfeaf2,bot:0xb3b59a,grass:0x6aa24c,sun:[.45,1,.3],sunC:0xfff2dc,tr:[['broad',.5],['poplar',.3],['pine',.2]],dense:.7},
 lazio:{top:0x468ad4,hor:0xdee9ef,bot:0xa4b08a,grass:0x6a9c48,sun:[.45,1,.3],sunC:0xfff0d6,tr:[['broad',.6],['cypress',.25],['pine',.15]]},
 salento:{top:0x3c88d8,hor:0xe4edf2,bot:0xc2b48e,grass:0xa8a462,sun:[.5,1,.22],sunC:0xfff3dc,dry:1,tr:[['broad',.7],['shrub',.3]],dense:.8},
 campania:{top:0x4589d4,hor:0xdfe9ef,bot:0x9fae88,grass:0x67a04a,sun:[.45,1,.3],sunC:0xfff0d6,tr:[['broad',.6],['cypress',.2],['pine',.2]]},
 vinas:{top:0x4a8ed6,hor:0xdeeaf2,bot:0x9db48a,grass:0x6aa24c,sun:[.45,1,.3],sunC:0xfff2dc,tr:[['poplar',.45],['broad',.55]]},
 levante:{top:0x3b86d8,hor:0xe5edf1,bot:0xbcae8c,grass:0xa8a25e,sun:[.5,1,.22],sunC:0xfff3dc,dry:1,tr:[['pine',.55],['shrub',.45]],dense:.7},
 escania:{top:0x7a98bc,hor:0xe2e7ec,bot:0x98a68a,grass:0x67a04e,sun:[.32,1,.42],sunC:0xeef0f2,oc:1,tr:[['pine',.5],['broad',.5]],dense:.8},
 texas:{top:0x27427a,hor:0xf0a560,bot:0x8a6a4a,grass:0x959860,sun:[.92,.2,.32],sunC:0xffb26a,dusk:1,dry:1,tr:[['shrub',.6],['broad',.4]],dense:.6}};
// hora del día: cada circuito tiene la suya por defecto y se puede correr en cualquiera de las cuatro
const TOD=['Mañana','Mediodía','Atardecer','Noche'];
const todOf=T=>T.night?3:ENV[T.env].dusk?2:1;
const mixH=(a,b,t)=>{const r=(a>>16&255)+((b>>16&255)-(a>>16&255))*t,g=(a>>8&255)+((b>>8&255)-(a>>8&255))*t,l=(a&255)+((b&255)-(a&255))*t;const q=v=>Math.max(0,Math.min(255,Math.round(v)));return(q(r)<<16)|(q(g)<<8)|q(l)};
const mulH=(a,k)=>mixH(a,0,1-k);
const DAYSKY={top:0x3e88d6,hor:0xe2ecf1,bot:0xb5a988,sun:[.45,1,.3],sunC:0xfff2dc};
/* sol real: latitud del circuito y día del año de su carrera. La sombra cae para donde cae ahí a esa hora: a la mañana hacia el oeste, a la tarde hacia el este,
 y en el hemisferio sur el sol pasa por el norte. La altura al amanecer y al atardecer es la del sol de la foto del cielo */
const SOLT={baires:[-34.7,102],zandvoort:[52.4,242],spielberg:[47.2,179],mogyorod:[47.6,207],monza:[45.6,249],montmelo:[41.6,165],mexico:[19.4,305],silverstone:[52.1,186],spa:[50.4,200],interlagos:[-23.7,312],melbourne:[-37.8,67],montreal:[45.5,144],austin:[30.1,298],monaco:[43.7,158],suzuka:[34.8,88],shanghai:[31.3,74],miami:[26,123],madrid:[40.5,256],baku:[40.4,269],sepang:[2.8,91],singapur:[1.3,284],vegas:[36.1,325],lusail:[25.5,333],abudhabi:[24.5,340],imola:[44.3,137],mugello:[44,256],ricard:[43.3,205],hockenheim:[49.3,209],misano:[44,193],vallelunga:[42.2,263],lonato:[45.4,81],adria:[45,130],genk:[51,137],zuera:[41.8,158],zuerac:[41.8,158],laconca:[40.1,102],sarno:[40.8,116],viterbo:[42.5,123],franciacorta:[45.5,172],valencia:[39.5,67],mulsen:[50.8,249],kristianstad:[56,221]};
function solDe(T,tod){const q=SOLT[T.id];if(!q||tod===3)return null;const r=Math.PI/180,f=q[0]*r,d=-23.44*r*Math.cos(2*Math.PI*(q[1]+10)/365),sf=Math.sin(f),cf=Math.cos(f),sd=Math.sin(d),cd=Math.cos(d),hr=e=>Math.acos(Math.max(-1,Math.min(1,(Math.sin(e*r)-sf*sd)/(cf*cd))));
 let H=tod===0?-hr(25):tod===2?hr(11.6):22.5*r,s=sf*sd+cf*cd*Math.cos(H);if(tod===1&&s>Math.sin(62*r)){H=hr(62);s=Math.sin(62*r)}
 const A=Math.atan2(-cd*Math.sin(H),sd*cf-cd*sf*Math.cos(H)),e=tod===1?Math.max(38*r,Math.asin(s)):tod===0?25*r:11.6*r;return[Math.sin(A)*Math.cos(e),Math.sin(e),-Math.cos(A)*Math.cos(e)]}
function envFor(T,tod){const E=envBase(T,tod),s=solDe(T,tod);if(s)E.sun=s;/* la claridad viene de donde se puso el sol, pero de todo ese lado del cielo: la sombra es corta y muy suave */if(s&&E.crep){const h=Math.hypot(s[0],s[2]),k=.82/h;E.sun=[s[0]*k,.57,s[2]*k]}return E}
function envBase(T,tod){const E0=ENV[T.env],b=todOf(T);if(tod===b)return Object.assign({},E0,{night:tod===3});
 const D=Object.assign({},E0,b!==1?DAYSKY:{},{dusk:0,night:false});
 if(b===3){D.grass=E0.dg??mulH(E0.grass,2.6)}
 if(tod===1)return D;
 if(tod===0)return Object.assign(D,{top:mixH(D.top,0x7fa8d6,.3),hor:mixH(D.hor,0xf3dcc4,.45),bot:mixH(D.bot,0xc9b49a,.2),sun:[-.75,.42,.5],sunC:0xffdcb4,morn:1,oc:0});
 // en las pistas con torres de luz, el atardecer es con el sol recién puesto: cielo azul arriba y naranja donde se fue el sol, luz pareja y todo encendido
 if(tod===2&&T.night)return Object.assign(D,{top:0x4a5c8e,hor:0x8b8791,bot:0x47484d,grass:mulH(D.grass,.8),sun:[.75,.55,.36],sunC:0xffdcc6,dusk:1,crep:1,oc:0});
 if(tod===2)return Object.assign(D,{top:0x27427a,hor:0xf0a560,bot:mixH(D.bot,0x8a6a4a,.6),sun:[.92,.2,.32],sunC:0xffb26a,dusk:1,oc:0});
 return Object.assign(D,{top:0x04070e,hor:0x181e2a,bot:0x0b0d11,/* noche de pista iluminada: el cielo sale casi negro, con el resplandor de la ciudad abajo */grass:mulH(D.grass,.62),sun:[.3,1,.4],sunC:0xa8bce8,night:true,oc:0})}
const PAINT=[[0xd41c1c,'Rojo'],[0x1f4fd6,'Azul'],[0xf2c230,'Amarillo'],[0x16935a,'Verde'],[0xf07a1a,'Naranja'],[0x0d7f8c,'Petróleo'],[0xf1f2f4,'Blanco'],[0x2b2e34,'Grafito'],[0x5bb6e8,'Celeste'],[0x8c1c3a,'Bordó']];
const DETC=[[0xf4f5f7,'Blanco'],[0x16171a,'Negro'],[0xf2c230,'Amarillo'],[0xb9bdc4,'Plata'],[0xd41c1c,'Rojo'],[0x1f4fd6,'Azul'],[0x5bb6e8,'Celeste'],[0xf07a1a,'Naranja']];
const UPG=[
 {k:'motor',n:'Motor',d:'Más potencia: empujás más fuerte en las rectas y sube un poco la velocidad final.'},
 {k:'trans',n:'Transmisión',d:'Mejora la salida de las curvas lentas y la aceleración desde parado.'},
 {k:'tires',n:'Neumáticos',d:'Más agarre lateral: doblás más rápido antes de que el auto empiece a deslizar.'},
 {k:'brakes',n:'Frenos',d:'Frenás en menos metros, así podés entrar más tarde a cada curva.'},
 {k:'crew',n:'Mecánicos',d:'La parada en boxes dura menos y es más difícil que se trabe una tuerca. También cambian más rápido la nariz y el alerón.',d2:'Cambian la nariz y el alerón en menos tiempo cuando los rompés. En esta categoría no hay cambio de gomas.'}];
const COST=[150,320,560,900,1400],MAXL=5;
// los karts no paran en boxes: ahí no hay mecánicos para mejorar
const upgOf=ci=>CATS[ci].type==='f'?UPG:UPG.filter(u=>u.k!=='crew');
/* equipo de boxes del jugador por nivel (0 a 5): segundos de un cambio de gomas limpio, cuánto se estiran las reparaciones y chance de que se
   trabe una tuerca. Los rivales paran en 2,3 a 3,2 s: se arranca bastante más lento que ellos y con todo mejorado se les gana. */
const CREWL={t:[4.2,3.6,3.1,2.7,2.4,2.1],f:[1.35,1.2,1.1,1,.92,.85],e:[.18,.13,.09,.06,.03,.015]};
const crewT=(ci,l)=>CATS[ci].pit?CREWL.t[l]:4*CREWL.f[l];// lo que se muestra: cambio de gomas o, donde no hay, cambio de nariz
// escuderías que ofrecen butaca al subir de categoría. mot/chas/brk: ventaja del auto; pay: parte de los premios; upg: precio de las mejoras
const ESC=[
 {id:'tarsis',n:'Tarsis Corse',cc:'it',tier:1,c1:0xb3122e,c2:0xf2c230,mot:3,chas:1,brk:1,pay:.7,upg:1,
  pro:'El motor más fuerte de la categoría: llegás primero al final de cada recta.',con:'Paga el 70 % de los premios y el chasis sufre en las curvas lentas.'},
 {id:'halden',n:'Halden Racing',cc:'gb',tier:1,c1:0x1b2a6b,c2:0x5bb6e8,mot:1,chas:3,brk:2,pay:.8,upg:1,
  pro:'El mejor auto en curva y en frenada. Ideal para circuitos lentos y trabados.',con:'Motor justo en las rectas largas. Paga el 80 % de los premios.'},
 {id:'novara',n:'Novara Racing',cc:'it',tier:2,c1:0xf07a1a,c2:0x16171a,mot:2,chas:1,brk:0,pay:1,upg:.9,
  pro:'Buen motor y premio completo: el más parejo de los que llaman.',con:'Frenos de serie: hay que frenar antes que los de punta.'},
 {id:'boreal',n:'Boreal GP',cc:'se',tier:2,c1:0x0d7f8c,c2:0xf4f5f7,mot:0,chas:2,brk:1,pay:1.1,upg:1,
  pro:'Auto noble y estable en curva. Paga un 10 % más que el premio base.',con:'El motor más flojo del pelotón medio: en las rectas te pasan.'},
 {id:'altamira',n:'Altamira',cc:'es',tier:3,c1:0x16935a,c2:0xf2c230,mot:1,chas:0,brk:0,pay:1.3,upg:.75,
  pro:'Paga un 30 % más y la mejora de la temporada rinde el doble.',con:'Auto de mitad de tabla para atrás: vas a depender de esa mejora.'},
 {id:'ridgeway',n:'Ridgeway',cc:'us',tier:3,c1:0x2b2e34,c2:0xf07a1a,mot:0,chas:0,brk:1,pay:1.45,upg:.7,
  pro:'El mejor sueldo: 45 % más de premio, y la mejora de la temporada rinde el doble.',con:'El auto no tiene ninguna ventaja. Vas a largar a remar.'}];
const ESCI=Object.fromEntries(ESC.map(e=>[e.id,e]));
const teamOf=ci=>S.car&&S.car.team&&(ci===undefined||S.car.ci===ci)?ESCI[S.car.team]:null;
function teamStats(st,t){if(!t)return st;return Object.assign({},st,{vmax:st.vmax*(1+.006*t.mot),acc:st.acc*(1+.01*t.mot),pw:st.pw*(1+.045*t.mot),lat:st.lat*(1+.015*t.chas),brk:st.brk*(1+.025*t.brk)})}
const PTS=[25,18,15,12,10,8,6,4,2,1,0,0,0,0];
/* dificultad: los niveles altos manejan mejor (curva más rápida, frenada más tarde, menos errores) y la grilla queda más pareja; el auto casi no cambia,
   así en la recta nadie pasa por motor. sk: velocidad en curva; lv: mejoras del auto; cf: cuánto se separan los flojos del mejor; bf: parte del freno
   que usan; ra/rb: banda elástica (el que va adelante cede / el de atrás aprieta); er: errores; gr: lugar de largada (0 adelante, 1 último);
   dm: cuánto se rompe el auto del jugador con el mismo golpe */
const DIFFS=[{n:'Fácil',sk:-.015,lv:-.3,cf:1,bf:.8,cap:1.01,ra:.14,rb:.04,er:1.1,gr:.25,dm:.6},
 {n:'Intermedio',sk:.03,lv:.2,cf:.8,bf:.87,cap:1.04,ra:.08,rb:.06,er:.85,gr:.45,dm:.8},
 {n:'Difícil',sk:.052,lv:.35,cf:.72,bf:.91,cap:1.06,ra:.04,rb:.08,er:.65,gr:.62,dm:1},
 {n:'Extremo',sk:.092,lv:.65,cf:.55,bf:.96,cap:1.1,ra:.015,rb:.08,er:.45,gr:1,dm:1}];
const DIF=()=>DIFFS[S.set.diff]||DIFFS[0],difGrid=n=>Math.round(DIF().gr*(n-1));

/* ---------- países y pilotos ---------- */
// atlas de banderas (flag-icons, MIT): 16 columnas de 60x45, en orden alfabético de código ISO
const FLAGC='adaeafagaialamaoaqarasatauawaxazbabbbdbebfbgbhbibjblbmbnbobqbrbsbtbvbwbybzcacccdcfcgchcickclcmcncocpcrcucvcwcxcyczdedgdjdkdmdodzeceeegeheresetfifjfkfmfofrgagbgdgegfggghgiglgmgngpgqgrgsgtgugwgyhkhmhnhrhthuicidieiliminioiqirisitjejmjojpkekgkhkikmknkpkrkwkykzlalblclilklrlsltlulvlymamcmdmemfmgmhmkmlmmmnmompmqmrmsmtmumvmwmxmymznancnenfngninlnonpnrnunzompapcpepfpgphpkplpmpnprpsptpwpyqarerorsrurwsasbscsdsesgshsisjskslsmsnsosrssstsvsxsysztctdtftgthtjtktltmtntotrtttvtwtzuaugumusuyuzvavcvevgvivnvuwfwsyeytzazmzw';
const FLAGI={};for(let i=0;i<FLAGC.length;i+=2)FLAGI[FLAGC.substr(i,2)]=i/2;
// estados miembros de la ONU y observadores
const SOV='af al dz ad ao ag ar am au at az bs bh bd bb by be bz bj bt bo ba bw br bn bg bf bi cv kh cm ca cf td cl cn co km cg cd cr ci hr cu cy cz dk dj dm do ec eg sv gq er ee sz et fj fi fr ga gm ge de gh gr gd gt gn gw gy ht hn hu is in id ir iq ie il it jm jp jo kz ke ki kp kr kw kg la lv lb ls lr ly li lt lu mg mw my mv ml mt mh mr mu mx fm md mc mn me ma mz mm na nr np nl nz ni ne ng mk no om pk pw pa pg py pe ph pl pt qa ro ru rw kn lc vc ws sm st sa sn rs sc sl sg sk si sb so za ss es lk sd sr se ch sy tj tz th tl tg to tt tn tr tm tv ug ua ae gb us uy uz vu ve vn ye zm zw va ps'.split(' ');
const DN=(()=>{try{return new Intl.DisplayNames([LANG],{type:'region'})}catch(e){return null}})();
const cName=c=>{try{return DN?DN.of(c.toUpperCase()):c.toUpperCase()}catch(e){return c.toUpperCase()}};
const COUNTRIES=SOV.map(c=>({c,n:cName(c)})).sort((a,b)=>a.n.localeCompare(b.n,LANG));
const flagCSS=c=>{const i=FLAGI[c]??0;return `background-position:${(i%16)/15*100}% ${Math.floor(i/16)/15*100}%`};
const flagEl=(c,cl='')=>`<span class="flg ${cl}" style="${flagCSS(c)}" title="${esc(cName(c))}"></span>`;
// nombres ficticios por nacionalidad (combinaciones al azar; ninguno corresponde a un piloto real)
const NAMES={
 ar:[['Tomás','Lautaro','Valentina','Facundo','Agustina','Joaquín','Camila','Santiago'],['Ferreyra','Quiroga','Bustos','Arce','Medina','Villalba','Correa','Benítez']],
 br:[['João','Rafael','Gabriela','Lucas','Mariana','Thiago'],['Carvalho','Moreira','Teixeira','Barbosa','Nogueira','Rocha']],
 it:[['Matteo','Giulia','Lorenzo','Davide','Chiara','Federico'],['Moretti','Rinaldi','Galli','Ferraro','Bellini','Marchetti']],
 es:[['Iker','Lucía','Pablo','Álvaro','Marta','Unai'],['Zubiaurre','Navarro','Ortega','Delgado','Serrano','Calvo']],
 fr:[['Théo','Camille','Hugo','Louis','Léa','Mathis'],['Lambert','Girard','Rousseau','Fontaine','Mercier','Chevalier']],
 gb:[['Oliver','Harry','Freya','Callum','Isla','Rhys'],['Whitfield','Hargreaves','Pemberton','Ashworth','Kendall','Thorne']],
 de:[['Jonas','Lena','Felix','Leon','Mia','Lukas'],['Brandt','Krüger','Hoffmann','Vogel','Lehmann','Kessler']],
 nl:[['Daan','Sem','Lotte','Bram','Fleur','Ruben'],['Bakker','Visser','Smit','Mulder','Hendriks','Dekker']],
 be:[['Arne','Wout','Elise','Jens','Lien'],['Peeters','Claes','Wouters','Maes','Goossens']],
 mx:[['Diego','Ximena','Emiliano','Regina','Andrés'],['Salgado','Cárdenas','Ibarra','Zamora','Treviño']],
 us:[['Ethan','Madison','Tyler','Logan','Avery'],['Callahan','Whitaker','Donovan','Reyes','Mitchell']],
 jp:[['Kenji','Haruto','Yuna','Sota','Riku'],['Watanabe','Fujimoto','Morita','Ishikawa','Nakamura']],
 au:[['Liam','Chloe','Jack','Ruby','Cooper'],['Fletcher','Harding','McKenzie','Doyle','Kerr']],
 fi:[['Eetu','Aino','Lauri','Veeti'],['Lindholm','Koskinen','Heikkinen','Laine']],
 dk:[['Mads','Freja','Emil','Asger'],['Holm','Nørgaard','Kjær','Dahl']],
 pl:[['Kacper','Zofia','Jakub','Oliwia'],['Nowak','Wiśniewski','Zieliński','Kowalczyk']],
 ch:[['Noah','Lara','Nico','Elin'],['Meier','Brunner','Keller','Baumann']],
 ca:[['Owen','Émilie','Nathan','Maya'],['Tremblay','Gagnon','Fraser','Leblanc']],
 co:[['Sebastián','Valeria','Mateo','Isabella'],['Restrepo','Ospina','Gaviria','Arango']],
 uy:[['Bruno','Florencia','Nicolás'],['Acosta','Olivera','Pereyra']],
 cl:[['Benjamín','Javiera','Vicente'],['Fuentes','Contreras','Araya']],
 pt:[['Duarte','Inês','Tiago'],['Figueiredo','Pinto','Lopes']],
 se:[['Oskar','Tove','Viktor'],['Lindqvist','Sandberg','Holmberg']],
 nz:[['Finn','Isla','Hamish'],['McAllister','Thornton','Gallagher']],
 in:[['Arjun','Priya','Rohan'],['Nair','Mehta','Iyer']],
 cn:[['Wei','Lin','Hao'],['Liu','Chen','Huang']],
 th:[['Krit','Nicha','Pawin'],['Wongsa','Saelim','Boonmee']]};
const NCC=Object.keys(NAMES);
const TEAMS=['Kessler Motorsport','Novara Racing','Ardent','Boreal GP','Tarsis Corse','Velluto','Halden Racing','Mistral','Corvo','Altamira','Sentinel','Ridgeway'];
const NEM={n:'Tobias Lerner',sh:'Lerner',cc:'de',team:'Kessler Motorsport',col:0x17181b,col2:0xf2c230,nem:true,sk:.945,lv:1.1};
const RCOL=[[0x1f4fd6,0xf4f5f7],[0x16935a,0xf2c230],[0xf07a1a,0x16171a],[0x5bb6e8,0xf4f5f7],[0xf4f5f7,0xd41c1c],[0x0d7f8c,0xf4f5f7],[0xb3122e,0xb9bdc4],[0x2b2e34,0xf07a1a],[0xe85d9a,0x16171a],[0x9bc53d,0x16171a],[0x1b2a6b,0xf2c230],[0xc9a04a,0x16171a]];
const code3=s=>{const t=s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z]/g,'').toUpperCase();return(t+'XXX').slice(0,3)};
// diseños de casco
const HELM=['Franja','Rayo','Anillos','Picos','Mitad','Estrella'];

/* ================= guardado ================= */
const KEY='risegp.v4';
const DSET={com:1,wk:0,gbox:0,btn:1,ssens:50,assist:true,steer:0,tsens:50,tinv:false,auto:false,abs:false,line:false,diff:0,dv:1,len:1,cam:0,mirror:false,barr:true,hand:0,hud:1,unit:0,q:isTouch?2:1,qv:1,lang:'',eng:7,sfx:8,amb:6,mus:5,vib:true,ghost:1,quali:1,pod:1,tl:1,sv:3,fpsv:false,grid:0};
const DPIL={fn:'Alex',ln:'Romero',cc:'ar',num:17,hp:0,h1:1,h2:6,h3:2,vis:0,suit:1,made:false};
// paleta del casco y el buzo: arranca con la de pintura (mismos índices que las partidas guardadas) y suma ocho tonos
const HPAL=PAINT.concat([[0x101114,'Negro'],[0x14254f,'Azul marino'],[0x5b3cc4,'Violeta'],[0xe2417e,'Rosa'],[0x9ccc2c,'Lima'],[0x1fb5a8,'Turquesa'],[0xc9a13b,'Dorado'],[0xa9adb3,'Plata']]);
// visores: nombre, color lineal, rugosidad, metalicidad y color de muestra para la interfaz
const VISP=[['Iridio dorado',[.32,.16,.05],.08,1,'#a8742c'],['Ahumado',[.015,.015,.02],.05,.5,'#1b1c1f'],['Espejo azul',[.05,.16,.42],.05,1,'#2f5fb4'],['Espejo rojo',[.42,.05,.03],.05,1,'#b03322'],['Plateado',[.55,.57,.6],.06,1,'#b9bdc3']];
let PILD=null;// borrador del piloto mientras se edita; null fuera del editor
// rivales en pista: grilla real de 22 autos (Mundial y F2; en las demás categorías la real es más larga y se limita a 22 por rendimiento) o corta de 12/10
const fieldN=ci=>S.set.grid===1?(CATS[ci].type!=='kart'?11:9):21;
// rivales de Carrera rápida: los que elijas ahí; si todavía no elegiste, la grilla completa o la corta según Ajustes. Con menos autos el premio es menor
const RIVN=[5,11,21],rivI=()=>S.qs.riv??(S.set.grid===1?1:2),rivN=()=>RIVN[rivI()],rivK=n=>n>=20?1:n>=9?.9:.75;
// forma del fin de semana: cada rival tiene días buenos y malos. En el modo historia sale de la fecha (la misma en la clasificación
// y en las carreras de ese fin de semana); en Carrera rápida, de cada carrera. Gaussiana aproximada con cuatro uniformes, recortada
// a ±2,4 σ, sumada a la habilidad (en carrera la velocidad escala 1 a 1 con ella). El rival principal es algo más irregular.
// mis/mk: probabilidad por vuelta de un error de manejo (más en los pilotos flojos), multiplicada por la dificultad
const FORM={sd:.012,nem:1.3,cap:2.4,mis:.025,mk:.35};
function formOf(cfg,r){const c=S.car;let s;if(cfg&&cfg.mode==='career'&&c)s=hashS('fw'+c.season+'|'+c.round+'|'+c.ci);else if(cfg){if(cfg.fs==null)cfg.fs=Math.floor(rnd()*4294967295);s=cfg.fs}else return 0;
 const g=rng((hashS(r.n)^s)>>>0),z=(g()+g()+g()+g()-2)*1.7320508;return clamp(z,-FORM.cap,FORM.cap)*FORM.sd*(r.nem?FORM.nem:1)}
// ritmo de un rival en la dificultad elegida (carrera, clasificación y clasificación simulada usan la misma cuenta)
function aiLvl(r,cfg){const d=DIF();return{sk:clamp(NEM.sk+(r.sk-NEM.sk)*d.cf+formOf(cfg,r)+d.sk,.8,d.cap),lv:clamp(NEM.lv+(r.lv-NEM.lv)*d.cf+d.lv+(cfg&&cfg.mode==='career'&&S.car&&S.car.mj?.2:0),0,5)}}
const DEF={vl:3,tut:0,coins:600,ups:{},color:0,det:0,best:{},bs:{},qs:{cat:0,tr:0,mode:'race',tod:-1,quali:1,pd:1,clima:-1},qups:{},gcat:0,maxCat:0,car:null,set:DSET,pilot:DPIL};
let S;
try{let o=JSON.parse(localStorage.getItem(KEY)||'null');
 if(!o){const v3=JSON.parse(localStorage.getItem('risegp.v3')||'{}');o={coins:v3.coins,ups:v3.ups,color:v3.color,det:v3.det,gcat:v3.gcat,maxCat:v3.maxCat,set:v3.set};for(const k in o)if(o[k]===undefined)delete o[k]}
 S=Object.assign(JSON.parse(JSON.stringify(DEF)),o);S.set=Object.assign({},DSET,o.set);S.qs=Object.assign({},DEF.qs,o.qs);S.ups=Object.assign({},o.ups);S.qups=o.qups?Object.assign({},o.qups):JSON.parse(JSON.stringify(S.ups));S.best=Object.assign({},o.best);S.bs=Object.assign({},o.bs);S.pilot=Object.assign({},DPIL,o.pilot);
 if(!o.set||o.set.qv===undefined){S.set.q=Math.min(3,(o.set&&o.set.q!==undefined?o.set.q:DSET.q-1)+1);S.set.qv=1}if(S.set.steer===3)S.set.steer=1;if(!S.set.hv){S.set.mirror=false;S.set.hv=1}if(o.set&&o.set.sv===undefined){if(S.set.ssens<=2)S.set.ssens=[25,50,75][S.set.ssens]??50;if(S.set.tsens<=2)S.set.tsens=[25,50,75][S.set.tsens]??50;S.set.ssens=Math.max(1,Math.round(S.set.ssens*.8))}
 // escala de dirección 3: el 50 nuevo es el 75 de antes. Quien la había ajustado conserva lo que sentía; quien nunca la tocó pasa al valor inicial nuevo
 if(o.set&&(o.set.sv|0)<3){const v=+S.set.ssens||50;S.set.ssens=[undefined,50].includes(o.set.ssens)||o.set.sv===undefined&&o.set.ssens===1?50:v<=75?v/1.5:50+(v-75)*2}S.set.sv=3;
 // niveles nuevos (dv 1): el Normal de antes pasó a ser Fácil; Difícil y Experto equivalen a Intermedio y Difícil
 if(o.set&&o.set.dv===undefined)S.set.diff=[0,0,1,2][S.set.diff]??0;S.set.dv=1;S.set.diff=clamp(S.set.diff|0,0,DIFFS.length-1);S.set.ssens=Math.min(100,Math.max(1,Math.round(+S.set.ssens)||50));S.set.tsens=Math.min(100,Math.max(1,Math.round(+S.set.tsens)||50));if(S.color>=PAINT.length)S.color=0;if(S.det>=DETC.length)S.det=0;if(!TRACKS[S.qs.tr])S.qs.tr=0;
 // quien ya corrió con una versión anterior no recibe la pregunta del tutorial en su próxima carrera
 if(o.tut===undefined&&(Object.keys(S.best).length||S.maxCat>0||S.coins!==DEF.coins||S.car&&(S.car.round>0||S.car.season>0)))S.tut=1;
 // la largada de estos circuitos pasó a su lugar real: los mejores parciales guardados eran de otros sectores
 if((o.vl|0)<1)for(const k in S.bs)if('monaco lonato genk laconca sarno viterbo franciacorta valencia mulsen silverstone mogyorod shanghai sepang misano vallelunga zandvoort montreal melbourne madrid imola mexico'.split(' ').includes(k.split('|')[0]))delete S.bs[k];S.vl=o.vl|0||1}catch(e){S=JSON.parse(JSON.stringify(DEF))}
S.tut=S.tut?1:0;
// lo guardado puede venir de un código importado: los textos no pueden traer marcado y los números tienen que ser números
(function cl(o,d){if(d>8)return;for(const k in o){const v=o[k];if(typeof v==='string')o[k]=v.replace(/[<>"`\\]/g,'').slice(0,200);else if(v&&typeof v==='object')cl(v,d+1)}})(S,0);
S.pilot.num=clamp(parseInt(S.pilot.num,10)||17,2,99);S.coins=Math.max(0,+S.coins||0);
// el idioma con el que arrancó queda escrito: si no, en el segundo arranque ya hay partida guardada y volvería a español
if(!LANGS.some(l=>l[0]===S.set.lang))S.set.lang=LANG;

const pilName=()=>(S.pilot.fn+' '+S.pilot.ln).trim()||'Vos',pilShort=()=>S.pilot.ln||S.pilot.fn||'Vos';
const save=()=>{S.sn=(S.sn|0)+1;try{SAV.pone(KEY,JSON.stringify(S))}catch(e){}};
const UPG0=()=>({motor:0,trans:0,tires:0,brakes:0,crew:0});
const upsOf=ci=>S.ups[CATS[ci].id]||(S.ups[CATS[ci].id]=UPG0());
// mejoras del Garaje de Carrera rápida (y de las carreras con amigos): aparte de las del modo historia, que solo se instalan entre temporadas
const upsQ=ci=>S.qups[CATS[ci].id]||(S.qups[CATS[ci].id]=UPG0());
// niveles siempre enteros de 0 a 5, aunque vengan de un código importado
for(const U of[S.ups,S.qups])for(const id in U){const u=U[id];if(!u||typeof u!=='object'){delete U[id];continue}for(const k of['motor','trans','tires','brakes','crew'])u[k]=Math.max(0,Math.min(5,Math.round(+u[k]||0)))}
// mejor parada limpia por categoría
S.pst=S.pst&&typeof S.pst==='object'?S.pst:{};for(const id in S.pst)if(!(+S.pst[id]>.5))delete S.pst[id];
function catStats(ci,u){const c=CATS[ci],s=c.st;u=u||{motor:0,trans:0,tires:0,brakes:0};
 // el motor suma sobre todo empuje: la potencia extra se la come casi toda el aire, así que la punta sube menos de 1 % por nivel y queda cerca de la real
 return{ci,type:c.type,vmax:s.vmax*(1+.008*u.motor),acc:s.acc*(1+.05*u.trans+(c.type==='kart'?.04*u.motor:0)),pw:s.pw*(1+.09*u.motor+.02*u.trans),lat:s.lat*(1+.042*u.tires),brk:s.brk*(1+.065*u.brakes),df:s.df,yawMax:c.type==='kart'?2.3:1.45,drs:!!c.drs}}
// empuje (m/s²) a la velocidad v: abajo manda el agarre de las ruedas motrices (crece con la carga aerodinámica), arriba la potencia por kilo, y el aire resta
// con el cuadrado de la velocidad hasta igualarla en la punta vm. Da los 0 a 100 y 0 a 200 oficiales de F4, F3 y F2 y la largada medida del Mundial 2026
const empOf=(st,v)=>Math.min(st.acc+.32*st.df*v*v,st.pw/Math.max(v,.1)),accOf=(st,v,vm=st.vmax)=>Math.max(.03*st.acc,empOf(st,v)-empOf(st,vm)*v*v/(vm*vm));
// velocidad (m/s) de la marcha g en el corte, y punta real de la categoría, llevadas al auto con sus mejoras
const gTop=(st,g)=>CATS[st.ci].en.r[g-1]/3.6*st.vmax/CATS[st.ci].st.vmax,vPun=st=>CATS[st.ci].kmh/3.6*st.vmax/CATS[st.ci].st.vmax;
const latOf=(st,v)=>st.lat+st.df*v*v,brkOf=(st,v)=>st.brk+(st.dfb===undefined?st.df:st.dfb)*.7*v*v;
// los mecánicos salen la mitad (y un cuarto donde solo cambian la nariz): rinden menos por carrera que una mejora del auto
const costOf=(ci,l,k)=>Math.round(COST[l]*CATS[ci].mult*(teamOf(ci)?.upg??1)*(k==='crew'?CATS[ci].pit?.5:.25:1)/10)*10;

/* ================= three: base ================= */
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const V=(x,y,z)=>new THREE.Vector3(x,y,z),UP=V(0,1,0);
const R=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,alpha:true,powerPreference:'high-performance'});R.setClearAlpha(1);/* el alfa del lienzo guarda distancias: vacío = lejos */if(window.errGL)errGL(R.domElement);
// GL2: false en teléfonos viejos sin WebGL 2 o con WebGL 2 desactivado. Ahí los sombreadores se traducen al idioma anterior, no hay texturas por capas (el entorno cercano queda como en Baja) y Ultra pasa a Alta
const GL2=R.capabilities.isWebGL2;
if(!GL2){const g=R.getContext(),s0=g.shaderSource,dv=g.getExtension('OES_standard_derivatives'),lo=g.getExtension('EXT_shader_texture_lod');
 const tr='mat3 transpose(mat3 m){return mat3(m[0][0],m[1][0],m[2][0],m[0][1],m[1][1],m[2][1],m[0][2],m[1][2],m[2][2]);}\n',
  fr=(dv?'':'#define dFdx(a) ((a)*0.)\n#define dFdy(a) ((a)*0.)\n#define fwidth(a) ((a)*0.)\n')+(lo?'#define textureGrad texture2DGradEXT\n#define textureLod texture2DLodEXT\n':'#define textureGrad(a,b,c,d) texture2D(a,b)\n#define textureLod(a,b,c) texture2D(a,b)\n'),
  ex=(dv?'#extension GL_OES_standard_derivatives : enable\n':'')+(lo?'#extension GL_EXT_shader_texture_lod : enable\n':'');
 g.shaderSource=function(s,t){const F=g.getShaderParameter(s,g.SHADER_TYPE)===g.FRAGMENT_SHADER;t=t.replace(/precision \w+ int;\n/,m=>m+(F?fr:'')+(/\btranspose\(/.test(t)?tr:''));return s0.call(this,s,(F?ex:'')+t)}}
/* Android puede quitarle el contexto gráfico al juego (captura, cortina de notificaciones, cambio de app). Al volver,
   three.js arma un contexto nuevo pero las texturas ya subidas quedan huérfanas: se marcan todas para volver a subirse
   y se recompilan los materiales. Si había carrera, queda en pausa para no perder la curva. */
let GLLOST=false;
function glRefresh(){const seen=new Set(),/* solo lo que tiene una imagen para volver a subir: lo que dibuja la propia placa (sombras, espejos) se rehace aparte */ tx=t=>{const i=t&&t.isTexture&&!t.isDepthTexture&&t.image;if(i&&(i.nodeName||i.data||i.close||Array.isArray(i)))t.needsUpdate=true};
 const fix=m=>{if(!m||seen.has(m))return;seen.add(m);m.needsUpdate=true;for(const k in m)tx(m[k]);if(m.uniforms)for(const k in m.uniforms)tx(m.uniforms[k]&&m.uniforms[k].value)};
 const walk=o=>{if(o&&o.traverse)o.traverse(x=>{if(x.material)[].concat(x.material).forEach(fix)})};
 if(typeof scene!=='undefined'){walk(scene);tx(scene.background)}
 if(typeof STU!=='undefined'&&STU.sc){walk(STU.sc);tx(STU.sc.background)}
 if(typeof PBR!=='undefined')Object.values(PBR.t).forEach(tx);if(typeof texMacro!=='undefined')tx(texMacro)}
R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();GLLOST=true;
 try{if((state==='race'||state==='countdown')&&typeof pause==='function')pause()}catch(_){}},false);
R.domElement.addEventListener('webglcontextrestored',()=>{GLLOST=false;try{if(typeof smbVuelve==='function')smbVuelve();if(typeof CREF!=='undefined')CREF.pl=null}catch(e){console.warn('gl sombras',e)}glRefresh();
 try{if(typeof STU!=='undefined'&&STU.sc&&typeof stuEnvMap==='function'){STU.env=stuEnvMap();STU.sc.environment=STU.env.texture}}catch(e){}
 try{if(typeof hgVuelve==='function')hgVuelve()}catch(e){}
 // la pista se rearma entera: es lo único que garantiza materiales sanos en todos los navegadores
 try{if(typeof trk!=='undefined'&&trk&&!SIM){const vis=trk.lineMesh?trk.lineMesh.visible:false;buildTrack(trk.ti,trk.tod);if(player){paintLine(player.st);trk.lineMesh.visible=vis}for(const k in FOOT)if(FOOT[k]._ao)FOOT[k]._ao=FOOT[k]._var=0;if(player)smbPone(player.m)}}catch(e){console.warn('gl restore',e)}},false);
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
// sombras del sol: dejan pasar un 25 % de la luz directa. Con solo el cielo de relleno quedaban casi negras en el piso; en un día
// despejado la sombra recibe además el rebote del asfalto y del pasto, así que nunca llega a negro. Vale para todos los materiales
const SHK=.75,SHC=THREE.ShaderChunk,SHF='float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {';
if(SHC.shadowmap_pars_fragment.includes(SHF))SHC.shadowmap_pars_fragment=SHC.shadowmap_pars_fragment.replace(SHF,SHF.replace('getShadow(','getShadowRaw('))+
 '\n#ifdef USE_SHADOWMAP\n'+SHF+' return 1.0 - somK * ( 1.0 - min( somL, getShadowRaw( shadowMap, shadowMapSize, shadowBias, shadowRadius, shadowCoord ) ) ); }\n#endif\n';
/* sombra fija del entorno: lo que los edificios y el túnel le tapan a la pista no pasa por el mapa de sombras del sol, que solo llega a unos metros del auto
   y habría que redibujar en cada cuadro. Se calcula una vez al armar la pista (cerca.js) y queda en una textura en planta, común a todos los materiales:
   R hasta qué altura llega la sombra, G cuánto cielo se ve, B sombra en el piso con borde suave, A altura del piso. Una sola lectura por punto */
const SOM={v:new THREE.Vector4(0,0,1,1),h:new THREE.Vector4(0,0,0,0),t:new THREE.DataTexture(new Uint8Array([0,255,0,0]),1,1,THREE.RGBAFormat)};
for(const k of['v','h','t'])SOM[k].clone=function(){return this};SOM.t.magFilter=SOM.t.minFilter=THREE.LinearFilter;SOM.t.generateMipmaps=false;SOM.t.needsUpdate=true;
for(const k of['lambert','phong','toon','standard','physical','shadow'])Object.assign(THREE.ShaderLib[k].uniforms,{uSom:{value:SOM.t},uSomB:{value:SOM.v},uSomH:{value:SOM.h}});
/* cuánto más alumbra el cielo que su foto (la foto viene ya revelada: un cielo cubierto y uno azul salen igual de claros, pero el cubierto es el que da toda la luz). Lo leen todos los materiales físicos */
const AMBK=new THREE.Vector2(1,1);AMBK.clone=function(){return this};for(const k of['standard','physical'])THREE.ShaderLib[k].uniforms.uAmK={value:AMBK};
SHC.envmap_physical_pars_fragment=SHC.envmap_physical_pars_fragment.replace('#if defined( USE_ENVMAP )','#if defined( USE_ENVMAP )\nuniform vec2 uAmK;').replace('return PI * envMapColor.rgb * envMapIntensity;','return PI * envMapColor.rgb * envMapIntensity * uAmK.x;').replace('return envMapColor.rgb * envMapIntensity;','return envMapColor.rgb * envMapIntensity * uAmK.y;');
/* Reflejo del entorno. La biblioteca lee ocho puntos por consulta y los descomprime uno por uno: veinte lecturas en cada punto de la pintura, y el auto propio se llevaba casi la mitad
   del cuadro. Acá el mapa se guarda sin comprimir y lo mezcla la placa: dos lecturas por consulta y la misma imagen */
const ENVH=GL2&&!!(R.extensions.get('EXT_color_buffer_float')||R.extensions.get('EXT_color_buffer_half_float'));
if(ENVH){const P=THREE.PMREMGenerator.prototype,f0=P.fromScene;let es=null,cm,mt;
 P.fromScene=function(...a){const r=f0.apply(this,a);if(!es){mt=new THREE.ShaderMaterial({uniforms:{t:{value:null}},depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;void main(){vec4 c=texelFetch(t,ivec2(gl_FragCoord.xy),0);gl_FragColor=vec4(min(c.rgb*exp2(c.a*255.-128.),vec3(6e4)),1.);}'});const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mt);q.frustumCulled=false;es=new THREE.Scene();es.add(q);cm=new THREE.Camera()}
  const h=new THREE.WebGLRenderTarget(r.width,r.height,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.HalfFloatType,generateMipmaps:false,depthBuffer:false,stencilBuffer:false}),p=R.getRenderTarget();h.texture.mapping=r.texture.mapping;
  mt.uniforms.t.value=r.texture;R.setRenderTarget(h);R.render(es,cm);R.setRenderTarget(p);mt.uniforms.t.value=null;r.dispose();return h};
 const c=SHC.cube_uv_reflection_fragment,k=c.indexOf('vec4 textureCubeUV(');/* lo de antes queda: lo usa el generador del mapa */
 if(k>0)SHC.cube_uv_reflection_fragment=c.slice(0,k)+`vec3 cuvD(vec3 d){vec3 a=abs(d);
  if(a.x>a.z&&a.x>a.y)return vec3(.5*(vec2(d.x>0.?d.z:-d.z,d.y)/a.x+1.),d.x>0.?0.:3.);
  if(a.z>=a.x&&a.z>a.y)return vec3(.5*(vec2(d.z>0.?-d.x:d.x,d.y)/a.z+1.),d.z>0.?2.:5.);
  return vec3(.5*(vec2(-d.x,d.y>0.?-d.z:d.z)/a.y+1.),d.y>0.?1.:4.);}
 vec3 cuvL(sampler2D t,vec3 q,float mi){float fi=max(cubeUV_minMipLevel-mi,0.);mi=max(mi,cubeUV_minMipLevel);float fs=exp2(mi),ab=step(2.5,q.z);
  vec2 uv=q.xy*(fs-1.)+.5+vec2((q.z-3.*ab)*fs,ab*fs);uv.y+=step(mi,cubeUV_maxMipLevel-.5)*2.*cubeUV_maxTileSize+fi*2.*cubeUV_minTileSize;uv.x+=3.*max(0.,cubeUV_maxTileSize-2.*fs);return texture2D(t,uv/(3.*cubeUV_maxTileSize)).rgb;}
 vec4 textureCubeUV(sampler2D envMap,vec3 sampleDir,float roughness){float mip=clamp(roughnessToMip(roughness),m0,cubeUV_maxMipLevel),f=fract(mip),mi=floor(mip);vec3 q=cuvD(sampleDir),a=cuvL(envMap,q,mi);
  return vec4(f<.004?a:mix(a,cuvL(envMap,q,mi+1.),f),1.);}
#endif`}
SHC.shadowmap_pars_vertex+='\nvarying vec3 vSomW;\n';
SHC.shadowmap_vertex+=`
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP )
 vSomW=worldPosition.xyz;
#elif defined( USE_INSTANCING )
 vSomW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
 vSomW=(modelMatrix*vec4(transformed,1.)).xyz;
#endif
`;
SHC.shadowmap_pars_fragment=`
#define SOMF
varying vec3 vSomW;uniform sampler2D uSom;uniform vec4 uSomB,uSomH;float somL=1.,somA=1.,somU=0.,somG=1.,somW=1.,somK=${SHK.toFixed(2)};
void somIni(){if(uSomH.w<.5)return;vec4 t=texture2D(uSom,(vSomW.xz-uSomB.xy)*uSomB.zw);float h=vSomW.y-uSomH.y,e=h-t.a*uSomH.x,u=smoothstep(.62,.42,t.g),s=mix(mix(t.b,1.,u),smoothstep(-.7,.7,t.r*uSomH.z-h),smoothstep(1.6,3.4,e));
 somU=u*s;somW=mix(1.,t.b,somU);s*=mix(uSomH.w-1.,1.,u);somL=1.-s;somK=mix(${SHK.toFixed(2)},1.,u);somG=t.g;somA=mix(t.g,1.,max(u*somL,(1.-u)*clamp(e*.035,0.,.8)));}
float somSolo(){return 1.-somK*(1.-somL);}
`+SHC.shadowmap_pars_fragment;
SHC.clipping_planes_fragment='#ifdef SOMF\n somIni();\n#endif\n'+SHC.clipping_planes_fragment;
SHC.aomap_fragment='#ifdef SOMF\n reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*somA+diffuseColor.rgb*vec3(1.30,.82,.36)*(somU*somG*2.1);reflectedLight.indirectSpecular*=somA;\n#endif\n'+SHC.aomap_fragment;
{const c=(k,a,b)=>{if(!SHC[k].includes(a))console.warn('sombra fija: '+k);SHC[k]=SHC[k].split(a).join(b)};
 c('shadowmask_pars_fragment','directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;','directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : somSolo();');
 c('shadowmask_pars_fragment','\treturn shadow;','\t#if !defined( USE_SHADOWMAP ) || NUM_DIR_LIGHT_SHADOWS == 0\n\tshadow=somSolo();\n\t#endif\n\treturn shadow;');
 c('lights_fragment_begin','directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\t#endif','directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : somSolo();\n\t\t#elif defined( SOMF )\n\t\tdirectLight.color *= somSolo();\n\t\t#endif')}
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(50,1,0.15,2600);cam.layers.enable(2);// capa 2: detalles que solo ve la cámara principal (los espejos no)
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,0.6);
const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;
scene.add(hemi,sun,sun.target);
// dirección del sol y los dos ejes de su mapa de sombras: van siempre juntos (con los ejes del sol anterior la caja quedaba a 300 m del auto)
const SUND=new THREE.Vector3(),_LX=new THREE.Vector3(),_LY=new THREE.Vector3(),SUNP={value:0};
function sunPon(x,y,z){SUND.set(x,y,z).normalize();_LX.crossVectors(UP,SUND).normalize();_LY.crossVectors(SUND,_LX)}sunPon(.42,1,.28);
let PR=1;
function applyQuality(){const q=S.set.q;PR=Math.min(devicePixelRatio||1,[1.75,1.75,1.5,1][q]/* Ultra dibuja los mismos puntos que Alta y después afila (tope.js) */);R.setPixelRatio(PR*(typeof dynS!=='undefined'?dynS:1));const on=q<3;R.shadowMap.enabled=on;sun.castShadow=on;smbTam(q);if(typeof FOOT!=='undefined'&&!SMB.ok)for(const k in FOOT)FOOT[k].opacity=on?.8:1;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});resize()}
function resize(){layoutVP();if(window.fitQSide)requestAnimationFrame(fitQSide);const w=vpW,h=vpH;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(window.fxResize)fxResize();if(window.stuResize)stuResize();if(window.fxEnsure)fxEnsure();if(window.applyHud)applyHud()}
addEventListener('resize',resize);addEventListener('orientationchange',()=>{resize();setTimeout(resize,250);setTimeout(resize,700)});

/* texturas de canvas */
function ctex(w,h,draw,rep,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t}
const noise=(g,w,h,n,a,b,s=1.6,r=rnd)=>{for(let i=0;i<n;i++){const v=a+r()*(b-a)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(r()*w,r()*h,s,s)}};
const texAsph=ctex(256,256,(g,w,h)=>{g.fillStyle='#8c8f95';g.fillRect(0,0,w,h);for(let i=0;i<14;i++){g.fillStyle=`rgba(40,42,48,${.05+rnd()*.06})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*60,8+rnd()*20,rnd()*3,0,7);g.fill()}noise(g,w,h,9000,95,175,1.3)},true);
const texGrass=ctex(256,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.075)';g.fillRect(0,0,w/2,h);for(let i=0;i<5000;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,220'},${rnd()*.09})`;g.fillRect(rnd()*w,rnd()*h,1.2,3.5)}},true);
const texGravel=ctex(128,128,(g,w,h)=>{g.fillStyle='#ddd';g.fillRect(0,0,w,h);noise(g,w,h,4000,120,255,1.8)},true);
const texCheck=ctex(64,16,g=>{for(let x=0;x<16;x++)for(let y=0;y<4;y++){g.fillStyle=(x+y)%2?'#151515':'#f2f2f2';g.fillRect(x*4,y*4,4,4)}});texCheck.magFilter=THREE.NearestFilter;
const texTireF=ctex(256,128,(g,w,h)=>{g.fillStyle='#141416';g.fillRect(0,0,w,h);const cs=['#eeeeee','#d8301f'];for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=c*64+2,y=r*32+2;g.fillStyle=cs[c%2];g.fillRect(x+2,y+3,60,26);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+2,y+3,60,4);g.fillRect(x+2,y+25,60,4);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+2,y+10,60,2)}},true);
const texTireT=ctex(64,256,(g,w,h)=>{g.fillStyle='#1a1a1c';g.fillRect(0,0,w,h);for(let c=0;c<4;c++){const y=c*64+32;g.fillStyle=c%2?'#b62a1c':'#cfcfcf';g.beginPath();g.arc(32,y,30,0,7);g.fill();g.fillStyle='#0e0e10';g.beginPath();g.arc(32,y,15,0,7);g.fill()}},true);
// guardarraíl: chapas de perfil en W, una arriba de la otra, con sus solapes, bulones, postes en los huecos, óxido que chorrea y roces de goma y de pintura.
// El relieve sale del mismo perfil, con los bulones y las abolladuras. En Alta y Ultra, el doble de definición: es lo que pasa pegado a la cámara
const RIE={};function rielTex(n,alto){const K=S.set.q<2?2:1,ke=n+'_'+K;return RIE[ke]||(RIE[ke]=rielHace(n,alto,K))}
function rielHace(n,alto,K){const W=512*K,H=(n>2?256:192)*K,px=H/alto,vb=.312*px,hu=(H-n*vb)/(n+.35),prof=v=>.5-.5*Math.cos(v*Math.PI*4),r=rng(41+n),B=[],BU=[];for(let i=0;i<n;i++)B.push(hu*.55+i*(vb+hu));
 for(const y0 of B){for(const x of[14,30])for(const v of[.18,.40,.60,.82])BU.push([x*K,y0+vb*v,2.5*K]);for(const x of[73,329])BU.push([x*K,y0+vb*.5,3*K])}
 const c=ctex(W,H,g=>{g.fillStyle='#24272b';g.fillRect(0,0,W,H);for(const x of[60,316]){g.fillStyle='#6c7278';g.fillRect(x*K,0,26*K,H);g.fillStyle='#3d4247';g.fillRect((x+18)*K,0,8*K,H);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x*K,0,1.5*K,H)}
  const im=g.getImageData(0,0,W,H),d=im.data,ru=new Float32Array(1024);for(let x=0;x<1024;x++)ru[x]=r();const ce=4*K;for(const y0 of B)for(let y=0;y<vb;y++){const v=y/vb,s=Math.sin(v*Math.PI*4)*-1,l=.60+.24*s-(prof(v)<.12?.10:0),Y=Math.round(y0)+y|0,po=Math.max(0,s)*.5;if(Y>=H)continue;
   for(let x=0;x<W;x++){let k=l*(1+(ru[(x*7+Y*131)&1023]-.5)*.045)*(1+(ru[((x/ce|0)*37+(Y/ce|0)*151)&1023]-.5)*.075)*(1+.05*Math.sin(x/K*.0245+Y/K*.02+y0/K));const u=x/K%512;/* solape cada 4 m */if(u<2.5)k*=.38;else if(u<7)k*=1.12;else if(u>505)k*=.86;const j=(Y*W+x)*4,q=Math.pow(k,1/2.2)*255,t=po*(.5+ru[((x/(ce*9)|0)*61+Y*3)&1023]*.5);d[j]=q*(.965+.012*t);d[j+1]=q*(.985-.012*t);d[j+2]=q*(1-.065*t)}}g.putImageData(im,0,0);
  // bulones con su arandela, la sombra que dejan y, en algunos, el óxido que baja con la lluvia
  for(const[x,y,R]of BU){if(r()<.42){const h=(10+r()*26)*K,q=g.createLinearGradient(0,y,0,y+h),a=.12+r()*.20;q.addColorStop(0,`rgba(104,58,28,${a.toFixed(2)})`);q.addColorStop(1,'rgba(104,58,28,0)');g.fillStyle=q;g.fillRect(x-R*.7,y,R*1.4,h)}
   g.fillStyle='rgba(16,18,21,.60)';g.beginPath();g.arc(x+.5*K,y+.8*K,R*1.42,0,7);g.fill();g.fillStyle='#8d9399';g.beginPath();g.arc(x,y,R*1.25,0,7);g.fill();g.fillStyle='#c3c8cd';g.beginPath();g.arc(x,y,R*.82,0,7);g.fill();g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(x-R*.25,y-R*.3,R*.3,0,7);g.fill()}
  for(let i=0;i<40;i++){const y0=B[r()*n|0]+vb*(r()<.5?.25:.75)+(r()-.5)*6*K,x=r()*W,l=(30+r()*r()*230)*K,co=i<33?'18,19,22':['168,34,30','32,58,128','226,226,220','190,96,20'][i%4];g.strokeStyle=`rgba(${co},${(.05+r()*.17).toFixed(2)})`;g.lineWidth=(.8+r()*3.2)*K*(i<33?1:.5);g.beginPath();g.moveTo(x,y0);g.lineTo(x+l,y0+(r()-.5)*3*K);g.stroke()}
  const s=g.createLinearGradient(0,H*.66,0,H);s.addColorStop(0,'rgba(70,62,50,0)');s.addColorStop(1,'rgba(58,51,41,.42)');g.fillStyle=s;g.fillRect(0,H*.66,W,H*.34)},true);
 return{c,n:()=>c.__n||(c.__n=ctex(W,H,(g,w,h)=>{const im=g.createImageData(w,h),d=im.data,X=new Float32Array(w*h),Y=new Float32Array(w*h);for(let y=0;y<h;y++){let s=0,en=0;for(const y0 of B)if(y>=y0&&y<y0+vb){s=-Math.sin((y-y0)/vb*Math.PI*4)*.72;en=1}for(let x=0;x<w;x++){const o=y*w+x,u=x/K%512;Y[o]=s+(en?.05*Math.sin(x/K*.071+y/K*.05)*Math.sin(x/K*.019+2):0);X[o]=en?.055*Math.sin(x/K*.0491+y/K*.03)+.03*Math.sin(x/K*.147+1)+(u<3?-.8:0):0}}
   for(const[bx,by,R]of BU){const q=R*1.35;for(let y=Math.max(0,by-q|0);y<=Math.min(h-1,by+q);y++)for(let x=Math.max(0,bx-q|0);x<=Math.min(w-1,bx+q);x++){const a=(x-bx)/q,b=(y-by)/q,l=Math.hypot(a,b);if(l<1){const f=l>.5?1.1:.25;X[y*w+x]=a/Math.max(l,.01)*f;Y[y*w+x]=-b/Math.max(l,.01)*f}}}
   for(let o=0;o<w*h;o++){const l=Math.hypot(X[o],Y[o],1),j=o*4;d[j]=128+X[o]/l*127;d[j+1]=128+Y[o]/l*127;d[j+2]=128+127/l;d[j+3]=255}g.putImageData(im,0,0)},true,false))}}
const riel2=()=>rielTex(2,.78),riel3=()=>rielTex(3,1.06);
const texArmco=ctex(64,64,(g,w,h)=>{g.fillStyle='#7d828a';g.fillRect(0,0,w,h);for(const y of[10,34]){const gr=g.createLinearGradient(0,y,0,y+20);gr.addColorStop(0,'#d9dde2');gr.addColorStop(.5,'#9aa0a8');gr.addColorStop(1,'#cfd3d8');g.fillStyle=gr;g.fillRect(0,y,w,20)}g.fillStyle='#3a3e45';g.fillRect(30,0,4,h)},true);
// tejido romboidal de alambre: FENU metros por repetición, rombos de 5 cm
const FENU=.8,texFence=ctex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(const[c,l,o]of[['rgba(64,68,74,.8)',1.9,.6],['rgba(190,195,201,1)',1.25,0]]){g.strokeStyle=c;g.lineWidth=l;for(let i=-256;i<512;i+=16){g.beginPath();g.moveTo(i-4,-4+o);g.lineTo(i+260,260+o);g.stroke();g.beginPath();g.moveTo(i+260,-4+o);g.lineTo(i-4,260+o);g.stroke()}}},true);
// público: cuatro filas distintas de 10,24 m de largo por 1,28 de alto (100 píxeles por metro): dos llenas, una con lugares vacíos y una rala.
// Gente sentada vista de frente, con ropa como la de las fotos (mucho blanco, gris, negro y azul; algo de rojo, naranja y amarillo de las hinchadas).
// Entre cabeza y cabeza se ve la fila de atrás en sombra: así la tarjeta es opaca y no hace falta recortarla
const texCrowd=ctex(1024,512,(g,w,h)=>{const r=rng(911),pick=a=>a[(r()*a.length)|0],PI=Math.PI;
 const ropa=['#e6e5e1','#e2e2df','#dcdee0','#d2d4d6','#c6c9cd','#b9bdc2','#a3a8ae','#8f949b','#6b7077','#50555c','#2b2d31','#212327','#25282d','#1d1f23','#33405a','#2a3853','#3a4c6b','#54708f','#7f97ad','#9aaab8','#963a34','#8b2f2c','#a35234','#b0904a','#47684f','#73593e','#a99a80','#8a7f6d'];
 const piel=['#e8c0a0','#d9aa85','#c08f69','#99684a','#6a4732'],pelo=['#2a1f19','#3b2c22','#5a4330','#1a1a1a','#8a6a45','#a9a7a3'],pant=['#2c3444','#23262c','#3c4a62','#6d6a62','#9d927d','#1c1e22'],gor=['#a5332d','#dfe0e0','#1e2a44','#232529','#c58a2c'];
 const caja=(x,y,a,b,e,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+e,y);g.lineTo(x+a-e,y);g.quadraticCurveTo(x+a,y,x+a,y+e);g.lineTo(x+a,y+b);g.lineTo(x,y+b);g.lineTo(x,y+e);g.quadraticCurveTo(x,y,x+e,y);g.fill()};
 const elip=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,2*PI);g.fill()},linea=(P,a,c)=>{g.strokeStyle=c;g.lineWidth=a;g.lineCap='round';g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
 const persona=(x,y0)=>{const c=pick(ropa),s=pick(piel),p=pick(pant),y=y0+37+(r()-.5)*9,a=40+r()*7,hy=y-16,m=r(),gx=x+(r()-.5)*3;
  // piernas dobladas: rodillas al frente y pies en el escalón
  for(const q of[-1,1]){caja(x+q*10-8,y+45,16,60,6,p);elip(x+q*10,y+50,8,6,'rgba(255,255,255,.08)')}
  // pelo largo detrás de los hombros
  const lar=r()<.24,pe=pick(pelo);if(lar)caja(gx-10.5,hy-8,21,30,9,pe);
  caja(x-a/2+3,y,a-6,52,11,c);if(r()<.3){g.fillStyle=pick(['rgba(255,255,255,.34)','rgba(20,22,28,.4)','rgba(165,50,44,.6)']);g.fillRect(x-a/2+3,y+15+r()*8,a-6,5+r()*5)}
  g.fillStyle='rgba(255,255,255,.13)';g.fillRect(x-a/2+8,y,a-16,3);
  const man=r()<.6?s:c;// manga corta o larga
  for(const q of[-1,1]){const hx=x+q*(a/2-2);if(m<.09||m<.17&&q>0){linea([[hx,y+7],[hx+q*7,y-9]],10,c);linea([[hx+q*7,y-9],[hx+q*4,y-29]],7.5,man);elip(hx+q*4,y-32,4.6,5,s)}
   else if(m<.27&&q<0){linea([[hx,y+8],[hx+q*3,y+27]],10,c);linea([[hx+q*3,y+27],[gx-9,hy+8]],7.5,man);caja(gx-15,hy-4,8,14,2,'#15161a')}
   else if(m<.42){linea([[hx,y+8],[hx+q*2,y+28]],10,c);linea([[hx+q*2,y+28],[x+q*4,y+20]],7.5,man);elip(x+q*3,y+18,4.5,5.5,s)}
   else{linea([[hx,y+8],[hx+q*2,y+31]],10,c);linea([[hx+q*2,y+31],[x+q*8,y+46]],7.5,man);elip(x+q*7,y+47,4.6,4,s)}}
  g.fillStyle=s;g.fillRect(gx-4,y-7,8,9);g.fillStyle='rgba(0,0,0,.26)';g.fillRect(gx-4,y-6,8,4);
  elip(gx,hy,8.4,10.6,s);const k=r();
  if(k<.34){const q=pick(gor);g.fillStyle=q;g.beginPath();g.ellipse(gx,hy-2,9.2,9.8,0,PI,0);g.fill();caja(gx-9.5,hy-4,19,3.6,1.6,q);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(gx-8,hy-.6,16,2.2)}
  else if(k<.94||lar){g.fillStyle=pe;g.beginPath();g.ellipse(gx,hy-2.5,8.9,8.8,0,PI*.94,PI*.06);g.fill()}
  if(r()<.34)caja(gx-7,hy-1.5,14,4.2,1.8,'#17181c');else{g.fillStyle='rgba(20,14,10,.5)';g.fillRect(gx-5,hy-1,3,1.6);g.fillRect(gx+2,hy-1,3,1.6)}};
 for(let f=0;f<4;f++){const y0=f*128,vac=[.03,.1,.36,.74][f],n=20,P=w/n;g.save();g.beginPath();g.rect(0,y0,w,128);g.clip();
  g.fillStyle='#4a4e55';g.fillRect(0,y0,w,128);
  const but=(x,y,c,d)=>{caja(x-21,y+52,42,42,7,c);g.fillStyle=d;g.fillRect(x-19,y+88,38,8)};
  for(let i=0;i<=n;i++)if(i<n||true){const x=i*P;if(r()>vac&&i<n)persona(x+(i?0:0),y0-66);else but(x,y0-66,'#34486a','#50658a')}
  g.fillStyle='rgba(16,19,25,.52)';g.fillRect(0,y0,w,128);
  for(let i=0;i<n;i++)but((i+.5)*P,y0,'#3c5278','#5a7096');
  for(let i=0;i<n;i++)if(r()>vac)persona((i+.5)*P+(r()-.5)*7,y0);
  const s=g.createLinearGradient(0,y0+54,0,y0+128);s.addColorStop(0,'rgba(12,14,19,0)');s.addColorStop(1,'rgba(12,14,19,.66)');g.fillStyle=s;g.fillRect(0,y0+54,w,74);g.restore()}},false);
texCrowd.wrapS=THREE.RepeatWrapping;
// gente de las tribunas: 8 filas de 20,48 × 1,28 m con personas de verdad, sentadas y con sus sombras (tex/publico.jpg, hecha en Blender con los personajes libres de
// Rocketbox: tools/gente). 0 a 4 llenas, 5 llena con ropa del Golfo, 6 con claros y 7 a medias. Hasta que baja se ve la dibujada, con el mismo reparto
const texPub=new THREE.Texture();{const q=document.createElement('canvas'),g=q.getContext('2d');q.width=1024;q.height=512;[0,1,0,1,0,1,2,3].forEach((f,i)=>{for(const x of[0,512])g.drawImage(texCrowd.image,0,f*128,1024,128,x,i*64,512,64)});
 Object.assign(texPub,{image:q,wrapS:THREE.RepeatWrapping,encoding:texCrowd.encoding,anisotropy:texCrowd.anisotropy,needsUpdate:true});new THREE.ImageLoader().load('tex/publico.jpg',im=>{texPub.image=im;texPub.needsUpdate=true})}
// revés y costados de las tribunas, 12 × 12 m: abajo, los pasos abiertos entre columnas; arriba, el cerramiento de chapa con juntas, una banda de persianas y manchas de lluvia
const texDorso=ctex(512,512,(g,w,h)=>{const r=rng(77),M=w/12,Y=v=>h-v*M,R4=(x,v0,v1,a,c)=>{g.fillStyle=c;g.fillRect(x*M,Y(v1),a*M,(v1-v0)*M)};
 R4(0,0,12,12,'#b7bbbf');for(let x=0;x<12;x+=.3){R4(x,3.6,12,.05,'rgba(52,58,66,.13)');R4(x+.08,3.6,12,.05,'rgba(255,255,255,.16)')}
 R4(0,8.25,9.05,12,'#6f757c');for(let v=8.28;v<9.05;v+=.13){R4(0,v,v+.05,12,'#9aa0a6');R4(0,v+.05,v+.075,12,'#3d4248')}
 for(let v=5.1;v<12;v+=1.55){R4(0,v-.04,v,12,'rgba(40,45,52,.5)');R4(0,v,v+.03,12,'rgba(255,255,255,.35)')}for(const x of[0,3,6,9])R4(x,3.6,12,.05,'rgba(40,45,52,.42)');
 for(let i=0;i<46;i++){const x=r()*12,v=[5.1,6.65,8.2,9.75,11.3][(r()*5)|0],l=.4+r()*1.1,q=g.createLinearGradient(0,Y(v),0,Y(v-l));q.addColorStop(0,'rgba(70,72,70,.16)');q.addColorStop(1,'rgba(70,72,70,0)');g.fillStyle=q;g.fillRect(x*M,Y(v),(.05+r()*.16)*M,l*M)}
 {const q=g.createLinearGradient(0,Y(3.2),0,Y(0));q.addColorStop(0,'#15181d');q.addColorStop(.35,'#262b31');q.addColorStop(.8,'#3a3f45');q.addColorStop(1,'#565b60');g.fillStyle=q;g.fillRect(0,Y(3.2),w,3.2*M)}
 R4(1.1,0,2.6,3.4,'#7f858b');for(let v=.1;v<2.6;v+=.2)R4(1.1,v,v+.05,3.4,'#646a70');R4(6.9,0,1.05,4.6,'#8d9297');R4(6.9,1.05,1.13,4.6,'#c3c7ca');
 for(const x of[0,6]){R4(x+.6,0,3.2,.35,'rgba(10,12,16,.4)');R4(x,0,3.6,.6,'#a6aaae');R4(x,0,3.6,.1,'#c4c7ca');R4(x+.5,0,3.6,.1,'#83888d')}
 R4(0,3.2,3.62,12,'#a2a6aa');R4(0,3.54,3.62,12,'#ced1d3');R4(0,3.02,3.2,12,'rgba(8,10,14,.55)');
 {const q=g.createLinearGradient(0,Y(1),0,Y(0));q.addColorStop(0,'rgba(60,56,48,0)');q.addColorStop(1,'rgba(60,56,48,.34)');g.fillStyle=q;g.fillRect(0,Y(1),w,M)}},true);
// un paño con esa textura: cuatro puntos en orden (abajo A, abajo B, arriba B, arriba A) y sus medidas en metros [largo, alto]
const panoG=(P,U)=>{const g=new THREE.BufferGeometry(),p=[],u=[];for(const i of[0,1,2,0,2,3]){p.push(...P[i]);u.push(U[i][0]/12,Math.max(0,U[i][1])/12)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
// revés y dos costados de una tribuna de ln × dp con el escalón más alto en t (el muro de atrás sube 2,2 m más) y b metros de relleno bajo el piso
const dorsoG=(ln,dp,h1,t,b,z0=0,ex=2.2)=>{const x=ln/2+.03,z=z0-dp-.24,q=Math.min(1,11.9/(t+ex)),o=[panoG([[x,-b,z],[-x,-b,z],[-x,t+ex,z],[x,t+ex,z]],[[0,-b],[2*x,-b],[2*x,(t+ex)*q],[0,(t+ex)*q]])];/* más de 12 m de alto: el dibujo se estira para que no vuelva a empezar */
 for(const s of[-1,1]){const P=[[s*x,-b,z0+.02],[s*x,-b,z],[s*x,t+h1,z],[s*x,h1,z0+.02]],U=[[0,-b],[dp,-b],[dp,(t+h1)*q],[0,h1*q]];o.push(s>0?panoG(P,U):panoG([P[1],P[0],P[3],P[2]],[U[1],U[0],U[3],U[2]]))}return mergeGeos(o)};
// cielorraso de las tribunas, 8 × 8 m: chapa acanalada, correas cada 2 m y una viga por paño, con la sombra de cada pieza
const texCielo=ctex(256,256,(g,w,h)=>{g.fillStyle='#eceded';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle='rgba(60,66,74,.10)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+4,0,1.5,h)}
 for(let y=28;y<h;y+=64){g.fillStyle='rgba(38,42,48,.30)';g.fillRect(0,y-3,w,13);g.fillStyle='#b4b8bc';g.fillRect(0,y,w,6);g.fillStyle='#dfe2e4';g.fillRect(0,y,w,1.5)}
 g.fillStyle='rgba(34,38,44,.36)';g.fillRect(114,0,28,h);g.fillStyle='#a4a9ae';g.fillRect(120,0,14,h);g.fillStyle='#d6d9dc';g.fillRect(120,0,2.5,h);g.fillStyle='#868b91';g.fillRect(125.5,0,3,h)},true);
const texBlob=ctex(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(0,0,0,.62)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)},false,false);
// fogonazo: núcleo blanco azulado, cuerpo naranja; chispa: punto caliente chico
const texFlame=ctex(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,31);r.addColorStop(0,'rgba(235,245,255,1)');r.addColorStop(.22,'rgba(150,190,255,.95)');r.addColorStop(.45,'rgba(255,150,60,.75)');r.addColorStop(1,'rgba(255,80,20,0)');g.fillStyle=r;g.fillRect(0,0,64,64)},false,false);
const texSpark=ctex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,15);r.addColorStop(0,'rgba(255,250,225,1)');r.addColorStop(.35,'rgba(255,196,90,.9)');r.addColorStop(1,'rgba(255,110,20,0)');g.fillStyle=r;g.fillRect(0,0,32,32)},false,false);
const texPuff=ctex(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)},false,false);
// el sol en una cámara: núcleo chico saturado y un halo que cae rápido (con un degradé parejo quedaba un globo blanco de 9 grados; el sol real mide medio)
const texSol=ctex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);[[0,1],[.03,1],[.055,.6],[.09,.34],[.15,.18],[.26,.08],[.45,.03],[.7,.009],[1,0]].forEach(s=>r.addColorStop(s[0],`rgba(255,240,215,${s[1]})`));g.fillStyle=r;g.fillRect(0,0,128,128)},false,false);
const texGlow=ctex(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'rgba(255,214,150,.8)');r.addColorStop(.5,'rgba(255,200,130,.25)');r.addColorStop(1,'rgba(255,200,130,0)');g.fillStyle=r;g.fillRect(0,0,64,64)},false,false);
const texCont=ctex(64,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=4){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x,0,1.5,h)}g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)},true);
// cartel: marca a la izquierda y bajada a la derecha; la bajada se achica hasta entrar en el lugar que deja la marca (nunca se pisan)
const adTex=(bg,fg,t1,t2)=>ctex(512,96,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textBaseline='middle';t2=tr(t2);const m1=t2?w*.56:w-48;g.font='700 46px '+FD;const w1=Math.min(g.measureText(t1).width,m1);g.fillText(t1,24,h/2+3,m1);
 if(t2){const room=w-48-w1-24;let fs=26;g.font='600 '+fs+'px '+FD;while(fs>17&&g.measureText(t2).width>room){fs--;g.font='600 '+fs+'px '+FD}g.textAlign='right';g.fillText(t2,w-24,h/2+3,room)}});
let ADS=null;function ads(){return ADS||(ADS=[adTex('#ff3b24','#fff','Rise GP','Temporada 2026'),adTex('#111','#f2c230','Cóndor','Neumáticos de competición'),adTex('#f2f2f2','#1f4fd6','Lubricantes Ruta 3',''),adTex('#1f4fd6','#fff','Radio Pista 98.3','En vivo cada domingo'),adTex('#16935a','#fff','Café del Boxes','')])}
const banTex=()=>ctex(1024,96,(g,w,h)=>{g.fillStyle='#16181c';g.fillRect(0,0,w,h);g.fillStyle='#ff3b24';g.fillRect(0,0,w,8);g.fillStyle='#fff';g.font='700 53px '+FD;g.fontStretch='semi-expanded';g.textAlign='center';g.textBaseline='middle';g.fillText('RISE GP',w/2,h/2+5,w-60)});

/* superficies con texturas fotográficas (Poly Haven, CC0) en escala de grises que se tiñen con el color de cada pista.
   Ultra: color, relieve y rugosidad sobre material físico. Media y Alta: solo la foto de color sobre Lambert. Baja: lo de siempre.
   El suelo se mapea en coordenadas de mundo (sin costuras entre cintas) y una variación de gran escala rompe la repetición.
   Se bajan cuando la pista las pide; si fallan, el material queda con su color liso. */
/* niebla: con fogNear negativo pasa a ser la de la atmósfera de verdad (exponencial): arranca a -fogNear metros y cada fogFar metros deja pasar el 37 % */
const NIEF='(fogNear<0.?1.-exp(-max(0.,fogDepth+fogNear)/fogFar):smoothstep(fogNear,fogFar,fogDepth))';
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('smoothstep( fogNear, fogFar, fogDepth )',NIEF)
 .replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );','#ifdef LUZLEJ\n fogFactor*=.42;/* lo que da luz propia se ve a través de la bruma mucho más que lo iluminado */\n#endif\n gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );');
const PBR={t:{},cb:{},mats:[]};
const PBRDEF={asph:{c:'asph_c',n:'asph_n',r:'asph_r',s:1/3.4,ns:1.1},grass:{c:'grass_c',s:.625},grav:{c:'grav_c',n:'grav_n',s:1/2.25,ns:.9},conc:{c:'conc_c',n:'conc_n',ns:.8,uv:1}};
const texMacro=ctex(128,128,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);const r=rng(77);for(let i=0;i<260;i++){const x=r()*w,y=r()*h,s=6+r()*26,v=r()<.5?0:255,gr=g.createRadialGradient(x,y,0,x,y,s);gr.addColorStop(0,`rgba(${v},${v},${v},${.22+r()*.3})`);gr.addColorStop(1,`rgba(${v},${v},${v},0)`);for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.save();g.translate(ox,oy);g.fillStyle=gr;g.fillRect(x-s,y-s,2*s,2*s);g.restore()}}},true,false);
const pbrOn=()=>S.set.q===0;
// clave de lo que la pista toma de la calidad al construirse: si cambia, se rehace (también en plena carrera)
const trkQK=()=>['u','a','m','b'][S.set.q]||'m';
function pbrTex(f,cb){if(PBR.t[f]){cb();return}if(PBR.cb[f]){PBR.cb[f].push(cb);return}PBR.cb[f]=[cb];const done=()=>{const q=PBR.cb[f]||[];delete PBR.cb[f];q.forEach(x=>x())};
 new THREE.TextureLoader().load('tex/'+f+'.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(16,R.capabilities.getMaxAnisotropy());if(f.endsWith('_c'))t.encoding=THREE.sRGBEncoding;PBR.t[f]=t;done()},undefined,done)}
function pbrNeed(fs,cb){let n=fs.length;fs.forEach(f=>pbrTex(f,()=>{if(--n===0)cb()}))}
// fotos que faltan para la calidad elegida: la carrera las espera, porque si llegan después hay que compilar esos pisos de nuevo en plena vuelta
const pbrFal=()=>{const o=[];if(S.set.q<3)for(const k in PBRDEF){const D=PBRDEF[k];for(const f of pbrOn()?[D.c,D.n,D.r]:[D.c])if(f&&!PBR.t[f])o.push(f)}return o},pbrPide=()=>new Promise(r=>{const f=pbrFal();f.length?pbrNeed(f,r):r()});
function pbrApply(m){const D=PBRDEF[m.userData.pk],tc=PBR.t[D.c];if(!tc)return;m.map=tc;if(D.uv)tc.repeat.set(1,1);
 if(!m.userData.lam){m.normalMap=PBR.t[D.n]||null;m.normalScale.set(D.ns,-D.ns);if(D.r&&PBR.t[D.r])m.roughnessMap=PBR.t[D.r]}m.needsUpdate=true}
function wsPatch(m,D){if(D.uv)return;const pas=D===PBRDEF.grass;/* aL: metros al costado del eje de la pista; el terreno de lejos no lo trae y vale 0 */m.onBeforeCompile=sh=>{sh.uniforms.uWS={value:D.s};sh.uniforms.uMac={value:texMacro};if(pas)sh.uniforms.uMvP=MATU.pa;
  sh.vertexShader=sh.vertexShader.replace('void main() {','uniform float uWS;varying vec2 vWXZ;'+(pas?'attribute vec2 aL;varying vec2 vAL;':'')+'\nvoid main() {').replace('#include <uv_vertex>','#include <uv_vertex>\n vWXZ=(modelMatrix*vec4(position,1.)).xz;'+(pas?'vAL=aL;':'')+'\n #ifdef USE_UV\n vUv=vWXZ*uWS;\n #endif');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform sampler2D uMac;varying vec2 vWXZ;\n'+(pas?PASTF+'varying vec2 vAL;':'')+'void main() {').replace('#include <map_fragment>',pas?'#include <map_fragment>\n #ifdef USE_MAP\n {vec3 u3=vec3(.3333);float pm=.4916,p2=dot(mapTexelToLinear(texture2D(map,mat2(.7986,-.6018,.6018,.7986)*vUv*.31+.37)).rgb,u3)/pm;diffuseColor.rgb=pasto(diffuse*pm,dot(texelColor.rgb,u3)/pm,p2,vWXZ,1./gl_FragCoord.w)*corte(vAL.x,1./gl_FragCoord.w);}\n #endif':'#include <map_fragment>\n {float mv=texture2D(uMac,vWXZ*.013).r*.6+texture2D(uMac,vWXZ*.0037+.31).r*.4;diffuseColor.rgb*=clamp(1.+(mv-.5)*1.5,.62,1.35);}');if(pas)hulPon(sh,'vWXZ','huPas')}}
// Ultra: foto de color, relieve y rugosidad sobre material físico
function pbrMat(k,col,o={}){const D=PBRDEF[k],m=new THREE.MeshStandardMaterial(Object.assign({color:C(col),roughness:.9,metalness:0},o));m.userData.pk=k;wsPatch(m,D);
 PBR.mats.push(m);pbrNeed([D.c,D.n,D.r].filter(Boolean),()=>pbrApply(m));return m}
// Media y Alta: la misma foto de color sobre material Lambert (sin relieve ni brillo especular): mucho más liviano
function photoMat(k,col,o={}){const D=PBRDEF[k],m=new THREE.MeshLambertMaterial(Object.assign({color:C(col)},o));m.userData.pk=k;m.userData.lam=1;wsPatch(m,D);
 PBR.mats.push(m);pbrNeed([D.c],()=>pbrApply(m));return m}
/* Muro de hormigón armado con bloques de 4 m. La foto va a escala (antes se estiraba a lo largo) y encima, medido en metros sobre la cara: la junta y su bisel, el
   desagüe al pie, los agujeros para izarlo, el agua que chorrea desde el canto, la tierra que salpica abajo y la goma que dejan los autos. h: alto del muro */
function muroMat(m,h){m.onBeforeCompile=sh=>{sh.uniforms.uMh={value:h};sh.uniforms.uMac={value:texMacro};
  sh.vertexShader=sh.vertexShader.replace('void main() {','uniform float uMh;varying vec2 vMu;\nvoid main() {').replace('#include <uv_vertex>','#include <uv_vertex>\n vMu=vec2(uv.x,uv.y*uMh);\n #ifdef USE_UV\n vUv=vec2(uv.x*4.,uv.y*uMh)*.42;\n #endif');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uMh;uniform sampler2D uMac;varying vec2 vMu;\nfloat mC(float n){return clamp((n-.5)*2.6+.5,0.,1.);}\nvoid main() {').replace('#include <map_fragment>',`#include <map_fragment>
 {float u=vMu.x,y=vMu.y,x=u*4.,fx=fwidth(x)+.001,fy=fwidth(y)+.001,b=floor(u),rb=fract(sin(b*91.7)*437.5),jx=min(fract(u),1.-fract(u))*4.,cx=abs(fract(u)-.5)*4.;
  float g0=mC(texture2D(uMac,vec2(x*.11+rb,.3)).r),g1=mC(texture2D(uMac,vec2(x*1.13+rb,y*.06)).r),g2=mC(texture2D(uMac,vec2(x*.071+rb,y*3.1+rb)).r),g3=mC(texture2D(uMac,vec2(x*.62,y*.62)).r);
  float ju=1.-smoothstep(.010,.010+fx,jx),bi=(1.-smoothstep(.034,.034+fx,jx))*(1.-ju),de=(1.-smoothstep(.21,.21+fx,cx))*(1.-smoothstep(.065,.065+fy,y)),
   ag=1.-smoothstep(.019,.019+max(fx,fy),length(vec2(cx-.95,y-uMh*.74))),ca=smoothstep(uMh-.03-fy,uMh-.03,y);
  vec3 c=diffuseColor.rgb*(.90+.16*rb)*(.93+.14*g3);
  c*=1.-.30*g1*g1*smoothstep(.25,.9,g0)*smoothstep(0.,uMh*.9,y);                       // agua que chorrea del canto
  c*=mix(vec3(1.),vec3(.52,.46,.38),(1.-smoothstep(.02,.16+.34*g3,y))*.85);              // tierra al pie
  c=mix(c,vec3(.030),smoothstep(.60,.80,g2)*smoothstep(.12,.26,y)*(1.-smoothstep(.56,.78,y))*.50);   // goma
  c*=(1.-.78*ju)*(1.+.14*bi)*(1.-max(.88*de,.74*ag))*(1.+.12*ca);diffuseColor.rgb=c;}`)};m.customProgramCacheKey=()=>'muro'+(m.userData.lam?1:0);return m}
function pbrReset(){PBR.mats.length=0}

/* noche: máscara de iluminación en planta (1 = zona iluminada por las torres, 0 = oscuro) que multiplica el color final
   del suelo, el pasto, los cerros y los árboles. Uniformes compartidos: de día uNLo=0 y no cambia nada. */
const NLU={uNL:{value:null},uNLb:{value:new THREE.Vector4(0,0,1,1)},uNLo:{value:0}};
function nlPatch(m){if(!m||m.userData.nl)return m;m.userData.nl=1;const prev=m.onBeforeCompile&&m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile?m.onBeforeCompile:null;
 m.onBeforeCompile=(s,r)=>{if(prev)prev(s,r);Object.assign(s.uniforms,NLU);
  s.vertexShader=s.vertexShader.replace('void main() {','varying vec2 vNL;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n #ifdef USE_INSTANCING\n vNL=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xz;\n #else\n vNL=(modelMatrix*vec4(transformed,1.)).xz;\n #endif');
  s.fragmentShader=s.fragmentShader.replace('void main() {','uniform sampler2D uNL;uniform vec4 uNLb;uniform float uNLo;varying vec2 vNL;\nvoid main() {').replace('#include <fog_fragment>','if(uNLo>.5){float l=texture2D(uNL,(vNL-uNLb.xy)*uNLb.zw).r;gl_FragColor.rgb*=mix(.06,1.,smoothstep(.02,.8,l));}\n#include <fog_fragment>')};
 const pk=prev?prev.toString():'';m.customProgramCacheKey=()=>'nl|'+pk;m.needsUpdate=true;return m}
const texFlood=ctex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64),W=a=>`rgba(255,250,241,${a})`;for(const[p,a]of[[0,1],[.05,.86],[.10,.44],[.17,.20],[.30,.085],[.50,.035],[.75,.010],[1,0]])r.addColorStop(p,W(a));g.fillStyle=r;g.fillRect(0,0,128,128);
 // el destello fino que deja la lente alrededor de un foco: seis puntas
 g.globalCompositeOperation='lighter';for(let i=0;i<3;i++){g.save();g.translate(64,64);g.rotate(.3+i*Math.PI/3);for(const s of[1,-1]){const l=g.createLinearGradient(0,0,62*s,0);for(const[p,a]of[[0,.62],[.25,.3],[.6,.09],[1,0]])l.addColorStop(p,W(a));g.fillStyle=l;g.beginPath();g.moveTo(0,-1.5);g.lineTo(62*s,-.25);g.lineTo(62*s,.25);g.lineTo(0,1.5);g.fill()}g.restore()}}),
 // frente de los proyectores: reflectores LED separados sobre la carcasa oscura, no un panel blanco parejo
 texLed=ctex(256,128,(g,w,h)=>{g.fillStyle='#0b0d10';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<8;x++){const a=x*32+3,b=y*32+3,c=g.createRadialGradient(a+13,b+13,1,a+13,b+13,17);c.addColorStop(0,'#ffffff');c.addColorStop(.45,'#fffaf0');c.addColorStop(.8,'#ffe2b8');c.addColorStop(1,'#b98f5c');g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(a,b,26,26,6):g.rect(a,b,26,26);g.fill()}});

/* Media, Alta y Ultra: árboles como impostores (tres planos cruzados) con un atlas renderizado en Blender a partir de árboles
   procedurales de miles de hojas. Baja usa los árboles geométricos simples. [u0,u1,v0,v1,ancho,alto en m] */
const TREEA={"broad":[0.0,0.166,0.0,0.6074,5.456,6.63],"pine":[0.1667,0.3333,0.0,0.75,4.56,6.84],"cypress":[0.3835,0.4499,0.0,1.0,1.541,7.692],"poplar":[0.5397,0.627,0.0,0.998,2.176,8.291],"palm":[0.6667,0.8333,0.0,0.457,6.162,5.655],"shrub":[0.8333,1.0,0.0,0.2207,2.81,1.244]};
let treeTex=null,treeImpM=null,treeImpD=null;
function treeMats(){if(treeImpM)return[treeImpM,treeImpD];treeTex=new THREE.TextureLoader().load('tex/trees.webp',()=>{treeImpM.visible=true},undefined,()=>{treeImpM.map=null;treeImpM.alphaTest=0;treeImpM.color.set(0x3d6b35);treeImpM.visible=true;treeImpM.needsUpdate=true});
 treeTex.encoding=THREE.sRGBEncoding;treeTex.anisotropy=4;
 treeImpM=new THREE.MeshLambertMaterial({map:treeTex,alphaTest:.42,side:THREE.DoubleSide,color:new THREE.Color(1.2,1.2,1.2)});treeImpM.alphaToCoverage=true;treeImpM.visible=false;treeImpM.userData.moj=.32;/* con lluvia se oscurecen */treeImpM.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace(/\( gl_FrontFacing \) \?/g,'true ?')};verdePatch(treeImpM);
 treeImpD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:treeTex,alphaTest:.42});return[treeImpM,treeImpD]}
function treeImpGeo(k){return G('imp_'+k,()=>{const[u0,u1,v0,v1,w,h]=TREEA[k],pos=[],uv=[],nrm=[],idx=[];
 for(let p=0;p<3;p++){const a=p*Math.PI/3,cx=Math.cos(a)*w/2,cz=Math.sin(a)*w/2,b=pos.length/3;
  pos.push(-cx,0,-cz,cx,0,cz,cx,h,cz,-cx,h,-cz);uv.push(u0,v0,u1,v0,u1,v1,u0,v1);for(let i=0;i<4;i++)nrm.push(0,1,0);idx.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));g.setIndex(idx);return g})}

/* cielo */
const skyGeo=new THREE.SphereGeometry(1100,32,18);
const sky=new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));
// el cielo se dibuja al final y a la distancia máxima: solo se calcula lo que no tapa nada (antes se pintaba entero y después se cubría)
const alFondo=(m,z='.999995',inf)=>{/* inf: solo importa la dirección, como las estrellas */m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace(/(#include <project_vertex>|gl_Position = projectionMatrix \* mvPosition;)/,'$1\n'+(inf?' gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*transformed,1.);':'')+' gl_Position.z=gl_Position.w*'+z+';')};m.customProgramCacheKey=()=>'fondo'+z+(inf?'i':'');return m};
alFondo(sky.material);sky.renderOrder=4;scene.add(sky);
const sunSpr=new THREE.Sprite(new THREE.SpriteMaterial({map:texSol,color:0xffffff,fog:false,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending}));alFondo(sunSpr.material,'.99999');sunSpr.scale.set(260,260,1);sunSpr.renderOrder=-1;scene.add(sunSpr);
function skyCol(E,y,t){const a=C(E.top),b=C(E.hor),g=C(E.bot);if(y>=0)t.copy(b).lerp(a,Math.pow(y,E.dusk?.4:.55));else t.copy(b).lerp(g,Math.min(1,-y*5));return t}
function paintSky(E){const p=skyGeo.attributes.position,col=new Float32Array(p.count*3),t=new THREE.Color();for(let i=0;i<p.count;i++){skyCol(E,p.getY(i)/1100,t);if(E.dusk){const x=p.getX(i)/1100,z=p.getZ(i)/1100,y=p.getY(i)/1100,d=Math.max(0,x*SUND.x+y*SUND.y+z*SUND.z);t.lerp(C(0xffc98a),Math.pow(d,6)*.6)}col[i*3]=t.r;col[i*3+1]=t.g;col[i*3+2]=t.b}skyGeo.setAttribute('color',new THREE.BufferAttribute(col,3))}

/* cielos fotográficos (Poly Haven, CC0): solo el hemisferio de arriba, de -8,4° a 90°. u y el: dónde está el sol en la foto;
   hor: color medio del horizonte (la niebla toma ese color para que el fondo empalme con el cielo). De noche, el degradé de siempre */
const SKYS={nubes:{u:.5983,el:52.4,hor:0x999eac},claro:{u:.5998,el:50,hor:0xbdc4cc},nublado:{u:.5867,el:22.5,hor:0xb2b4b8},tarde:{u:.5998,el:6.2,hor:0xbeb2a3},manana:{u:.6016,el:19.8,hor:0xb9b9b7},/* sol ya puesto */crep:{u:.6,el:9,hor:0x82777f},/* nubes sobre una ciudad iluminada */noche:{u:.6,el:42,hor:0x202431}};
const SKYE=-8.4,SKY={k:null,t:{},a:0},SUNV=new THREE.Vector3().copy(SUND);
const skyKey=E=>E.night?'noche':E.crep?'crep':E.dusk?'tarde':E.morn?'manana':E.oc?'nublado':E.dry?'claro':'nubes';
const skyUV=(g,r)=>{const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const el=Math.asin(Math.max(-1,Math.min(1,p.getY(i)/r)))*57.29578;uv.setY(i,Math.max(0,Math.min(1,(el-SKYE)/(90-SKYE))))}return g};
const skyGeoP=skyUV(new THREE.SphereGeometry(1100,64,32),1100);
const skyMatV=sky.material,skyMatP=alFondo(new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));
function skyLoad(k,cb){const o=SKY.t[k];if(o&&o.tex){if(cb)cb(o.tex);return}if(o){if(cb)o.cb.push(cb);return}
 const n=SKY.t[k]={tex:null,cb:cb?[cb]:[],w:[]};new THREE.TextureLoader().load('tex/sky_'+k+'.jpg',t=>{t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;n.tex=t;const f=n.cb.splice(0);f.forEach(x=>x(t));n.w.splice(0).forEach(x=>x())},undefined,()=>{n.cb.length=0;delete SKY.t[k];SKY.no=performance.now();n.w.splice(0).forEach(x=>x())})}
// la carrera espera la foto del cielo de esa pista: si llega con los autos largados, hay que rehacer los reflejos y compilar en plena vuelta
const skyFal=(T,tod)=>{const k=skyKey(envFor(T,tod??todOf(T)));return k&&!(SKY.t[k]&&SKY.t[k].tex)&&!(SKY.no>performance.now()-2e4)?k:null},skyPide=(T,tod)=>new Promise(r=>{const k=skyFal(T,tod);if(!k)return r();skyLoad(k);const o=SKY.t[k];o&&!o.tex?o.w.push(r):r()});
// giro del cielo para que el sol de la foto quede del lado de donde viene la luz del juego
function skyYaw(k){const ph=2*Math.PI*SKYS[k].u;return Math.atan2(Math.sin(ph),-Math.cos(ph))-Math.atan2(SUND.z,SUND.x)}
function skyPlain(){SKY.k=null;sky.geometry=skyGeo;sky.material=skyMatV;sky.rotation.y=0;SUNV.copy(SUND)}
function skyPhoto(k,tex){SKY.k=k;SKY.a=skyYaw(k);sky.geometry=skyGeoP;if(skyMatP.map!==tex){if(skyMatP.map)skyMatP.map.dispose();skyMatP.map=tex;skyMatP.needsUpdate=true}sky.material=skyMatP;sky.rotation.y=SKY.a;
 const el=SKYS[k].el*Math.PI/180,az=Math.atan2(SUND.z,SUND.x);SUNV.set(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));
 // la niebla se mezcla después de la curva de tono y la codificación: el color va tal cual, sin pasarlo a lineal
 if(scene.fog)scene.fog.color.setHex(SKYS[k].hor)}
// elige el cielo de la pista; si la foto todavía no bajó, queda el degradé y se cambia apenas llega (con su mapa de reflejos)
function skySet(E,night,onPhoto){const k=skyKey(E);if(!k){skyPlain();return}const o=SKY.t[k];
 if(o&&o.tex){skyPhoto(k,o.tex);return}skyPlain();const tk=SKY.tok=(SKY.tok||0)+1;skyLoad(k,t=>{if(SKY.tok!==tk)return;skyPhoto(k,t);if(onPhoto)onPhoto()})}

/* mapa de entorno para reflejos (pintura, cromo, visera). De día: la foto del cielo con piso oscuro y una franja de árboles y
   tribunas en el horizonte, así los reflejos tienen contraste real (antes era un degradé muy claro que lavaba los colores) */
let envRT=null,envBand=null;
function envBandTex(){if(envBand)return envBand;envBand=ctex(1024,64,(g,w,h)=>{g.clearRect(0,0,w,h);const r=rng(31);g.fillStyle='#ffffff';g.beginPath();g.moveTo(0,h);
 for(let x=0;x<=w;x+=4){const t=x/w*Math.PI*2,y=h*(.34+.1*Math.sin(t*5)+.08*Math.sin(t*13+1)+.06*r());g.lineTo(x,y)}g.lineTo(w,h);g.closePath();g.fill();
 g.fillRect(w*.12,h*.12,w*.07,h);g.fillRect(w*.47,h*.2,w*.1,h);g.fillRect(w*.8,h*.16,w*.05,h)});return envBand}
function buildEnv(E,night){const k=!night&&SKY.k,tex=k&&SKY.t[k]&&SKY.t[k].tex;if(tex)return buildEnvPhoto(E,tex);
 const es=new THREE.Scene(),g=new THREE.SphereGeometry(50,40,20),p=g.attributes.position,col=new Float32Array(p.count*3),t=new THREE.Color(),gr=night?new THREE.Color(.05,.05,.052):C(E.grass).multiplyScalar(.55),h0=night?C(E.grass).multiplyScalar(.55):C(E.hor);
 for(let i=0;i<p.count;i++){const y=p.getY(i)/50;if(y>=0)skyCol(E,y,t).multiplyScalar(night?1:1.25);else t.copy(h0).lerp(gr,Math.min(1,-y*(night?9:6)));col[i*3]=t.r;col[i*3+1]=t.g;col[i*3+2]=t.b}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));es.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 const sd=new THREE.Mesh(new THREE.SphereGeometry(night?1.2:3.2,16,8),new THREE.MeshBasicMaterial({color:new THREE.Color(E.sunC).multiplyScalar(night?2:16)}));sd.position.copy(SUND).multiplyScalar(44);es.add(sd);
 const pl=(x,y,z,w,h,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
 /* de noche la carrocería refleja la pista iluminada (abajo), la pared clara en el horizonte, el cielo casi negro y las torres: a media distancia y altas las de cerca */
 if(night){const w=new THREE.CylinderGeometry(46,46,2.2,64,1,true),q=new Float32Array(w.attributes.position.count*3);for(let i=0;i<q.length/3;i++){const k=[.26,.26,.2,.24,.09,.22,.3,.12][Math.floor((i%65)/3)%8];q[i*3]=k;q[i*3+1]=k;q[i*3+2]=k*1.04}w.setAttribute('color',new THREE.BufferAttribute(q,3));w.translate(0,1.1,0);es.add(new THREE.Mesh(w,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
  for(let i=0;i<12;i++){const a=(i+[.1,-.15,.2][i%3])/12*6.2832,e=[.27,.42,.62][i%3],c=Math.cos(e)*40;pl(Math.cos(a)*c,Math.sin(e)*40,Math.sin(a)*c,[4.6,5.4,6.6][i%3],[1.8,2.2,2.6][i%3],9)}}
 else{pl(0,45,0,40,14,1.4);pl(-30,22,24,18,6,.9)}
 const pm=new THREE.PMREMGenerator(R);const rt=pm.fromScene(es,.02);pm.dispose();g.dispose();es.traverse(o=>{if(o.material)o.material.dispose();if(o.geometry)o.geometry.dispose()});
 if(envRT)envRT.dispose();envRT=rt;scene.environment=rt.texture}
let ENVA=null;
// xt: lo que se suma alrededor (el box, edificio.js); en ese caso devuelve el entorno sin ponerlo en la escena
function buildEnvPhoto(E,tex,xt){const es=new THREE.Scene(),gs=[],ms=[],L=h=>new THREE.Color(h).convertSRGBToLinear();
 const add=(g,m,f)=>{const o=new THREE.Mesh(g,m);gs.push(g);ms.push(m);if(f)f(o);es.add(o);return o};
 add(skyUV(new THREE.SphereGeometry(50,48,24),50),new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide,/* anochecer: la cámara equilibra el blanco con la luz de la pista; sin esto el asfalto sale azul */color:E.crep?new THREE.Color(1.82,1.71,.99):0xffffff}),o=>o.rotation.y=SKY.a);
 // piso: asfalto cerca, pasto más lejos (opacos: el generador guarda el brillo en el canal alfa y la transparencia lo rompe).
 // Pasto con poca saturación y franja de horizonte neutra: con el verde pleno, las partes negras de los autos se veían verdosas
 const g0=L(E.grass).multiplyScalar(.42),gl=g0.r*.2126+g0.g*.7152+g0.b*.0722,gr=new THREE.Color(gl,gl,gl).lerp(g0,.35).multiplyScalar(.85),as=L(0x47484b).multiplyScalar(.85);
 add(new THREE.CircleGeometry(49,48),new THREE.MeshBasicMaterial({color:gr}),o=>{o.rotation.x=-Math.PI/2;o.position.y=-1.4});
 add(new THREE.CircleGeometry(30,48),new THREE.MeshBasicMaterial({color:as}),o=>{o.rotation.x=-Math.PI/2;o.position.y=-1.39});
 const bc=L(0x2d302c);
 add(new THREE.CylinderGeometry(46,46,4.4,64,1,true),new THREE.MeshBasicMaterial({color:bc,map:envBandTex(),alphaTest:.5,side:THREE.BackSide}),o=>o.position.y=.8);if(xt)xt(add);
 const pm=new THREE.PMREMGenerator(R);const rt=pm.fromScene(es,0);pm.dispose();gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());
 if(xt)return rt;ENVA=[E,tex];if(envRT)envRT.dispose();envRT=rt;scene.environment=rt.texture}
/* autos: la luz ambiente la pone la luz hemisférica; del mapa de entorno se toma solo una parte de la difusa (los reflejos van
   completos). Sin esto el auto recibía relleno doble y quedaba sobreexpuesto al lado de la pista. En el estudio va entera (1) */
/* pintura (userData.paint): los colores de equipo están pensados para pantalla, no como reflectancia real. Usados tal cual, al sol
   el rojo pasaba de 1 y la curva de tono lo corría a salmón; y el reflejo del cielo a ras (lo que se ve de la trompa desde la cabina)
   lo terminaba de lavar. En pista: albedo al 58 % y reflejo del entorno al 60 % (la laca sigue reflejando nubes y árboles).
   En el estudio se ajusta aparte (drawScene) */
const IBLD={value:.35},PAINTK={value:.58},PAINTE={value:.6},/* 1 en pista, 0 en el hangar: laca de una sola capa. Un auto pintado refleja solo en la cara de la laca; el pigmento de abajo no tiene brillo propio.
   Con dos capas brillantes, la de abajo (rugosidad .3) devolvía el cielo borroso y parejo sobre todo el panel: una película lechosa, como un glaseado */PAINTL={value:1},PAINTS={k:.72,e:1};
const IBLC=THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getLightProbeIndirectIrradiance( geometry, maxMipLevel );','iblIrradiance += getLightProbeIndirectIrradiance( geometry, maxMipLevel ) * uIblD;');
const TUNU={a:{value:new THREE.Vector4()},b:{value:new THREE.Vector4(6,4,4.5,0)}};// túnel: origen y dirección; alto del techo, medio ancho entre filas de luces, paso, centro
const TUNG=`uniform vec4 uTuA,uTuB;float tunLuz(vec3 p,vec3 r){if(r.y<.04)return 0.;float k=(uTuB.x-p.y)/r.y;vec2 q=p.xz+r.xz*k-uTuA.xy;float s=dot(q,uTuA.zw),l=abs(dot(q,vec2(-uTuA.w,uTuA.z))-uTuB.w)-uTuB.y,w=.26+.02*k;return smoothstep(w,w*.3,abs(l))*smoothstep(.33,.19,abs(fract(s/uTuB.z+.5)-.5))*exp(-k*.05);}
 float tunPiso(vec3 p,vec3 r,float ro){float k=(uTuB.x-p.y)/max(r.y,.03);vec2 q=p.xz+r.xz*k-uTuA.xy;float l=abs(dot(q,vec2(-uTuA.w,uTuA.z))-uTuB.w)-uTuB.y,w=.30+k*(.03+.10*ro),c=.55+.45*cos(dot(q,uTuA.zw)/uTuB.z*6.2832);return exp(-l*l/(w*w))*mix(c*c*1.6,.62,smoothstep(.15,.6,ro+k*.012))*(.30/w)*exp(-k*.022);}
`;
const IBLCP=IBLC+`
#if defined( RE_IndirectSpecular )
radiance *= uPe;
#ifdef SOMF
float tuL=0.;if(somU>.01){tuL=somU*tunLuz(vSomW,inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix));radiance=mix(radiance,vec3(.110,.074,.036),somU*.85)+vec3(1.18,.86,.46)*tuL*1.3;}
#endif
#ifdef CLEARCOAT
clearcoatRadiance *= uPe;
#ifdef SOMF
if(somU>.01)clearcoatRadiance=mix(clearcoatRadiance,vec3(.110,.074,.036),somU*.85)+vec3(1.18,.86,.46)*tuL*4.5;
#endif
radiance*=1.-.9*uLq*material.clearcoat;
#endif
#endif
`;
const CARBN={value:0};/* 1 de noche: el reflejo directo del foco cubría entera la cara plana del alerón, del mismo gris que el asfalto, y parecía transparente */
function vehIbl(m){if(!m||!m.isMeshStandardMaterial||m.userData.ibl)return m;m.userData.ibl=1;const prev=m.onBeforeCompile,P0=THREE.Material.prototype.onBeforeCompile,pk=m.customProgramCacheKey,pt=!!m.userData.paint;m.defines=Object.assign({},m.defines,{AUTO:''});/* de noche la sombra propia la reciben solo los autos (sombra.js) */
 m.onBeforeCompile=function(sh,r){if(prev&&prev!==P0)prev.call(this,sh,r);sh.uniforms.uIblD=IBLD;let fs=sh.fragmentShader.replace('#include <lights_fragment_maps>',(pt?IBLCP:IBLC).replace(IBLC,IBLC+RFLC));
  if(pt){sh.uniforms.uPk=PAINTK;sh.uniforms.uPe=PAINTE;sh.uniforms.uLq=PAINTL;sh.uniforms.uTuA=TUNU.a;sh.uniforms.uTuB=TUNU.b;fs='uniform float uPk,uPe,uLq;\n'+fs.replace('void main() {',TUNG+'void main() {').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef CLEARCOAT\nmaterial.specularColor*=1.-.88*uLq*material.clearcoat;\n#endif').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb *= uPk;')}
  if(m.userData.carb){sh.uniforms.uCbn=CARBN;fs='uniform float uCbn;\n'+fs.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=1.-uCbn*.92*smoothstep(.6,.92,inverseTransformDirection(normal,viewMatrix).y);')}
  sh.fragmentShader='uniform float uIblD;\n'+fs;rflPon(sh,this);if(m.userData.su&&S.set.q<3)chpMat(sh,m);foPon(sh)};
 m.customProgramCacheKey=function(){return pk.call(this)+(pt?'|iblp':'|ibl')+(m.userData.carb?'|cb':'')+(rflM(this)?'|rf':'')+(rflV(this)?'v':'')+(S.set.q<2?'t':'')+(m.userData.su&&S.set.q<3?m.userData.su.jun?'|suj':'|su':'')};m.needsUpdate=true;return m}

/* paleta de materiales (atlas: color, rugosidad, metal y emisión por casillero) */
const SWL=[['chrome',0xdadde2,.14,1],['alu',0xb8bcc3,.34,.9],['steel',0x2c2f35,.45,.7],['black',0x16171a,.62,0],['gloss',0x0d0e11,.16,0],['seat',0x141518,.26,0],
 ['rubber',0x1d1d20,.86,0],['rimS',0xc9cdd3,.26,.88],['rimG',0xc8a04a,.28,.92],['rimB',0x232529,.3,.75],['visor',0x0b0d12,.04,.75],['glove',0x1e1f23,.78,0],
 ['tank',0xe6e7e8,.32,0],['disc',0x8d9095,.4,.95],['carbon',0x18191c,.28,.35],['rad',0x484c53,.55,.5],['red',0xc8211a,.38,0],['white',0xf0f1f2,.4,0],
 ['yellow',0xf2c230,.45,0],['tail',0xff2a14,.4,0],['grey',0x6b6f76,.5,.2],['gold',0xd8aa44,.2,1],['boot',0x202126,.5,0],['dash',0x1a2c3a,.2,0],
 ['tyreY',0xf2c230,.6,0],['tyreR',0xd8301f,.6,0],['tyreW',0xe8e8e8,.6,0],['mesh',0x2a2c30,.7,.3]];
const SW={};SWL.forEach((s,i)=>SW[s[0]]=i);
const AW=8,AH=Math.ceil(SWL.length/AW);
const atlasC=ctex(AW*4,AH*4,g=>SWL.forEach((s,i)=>{g.fillStyle=hexs(s[1]);g.fillRect((i%AW)*4,(i/AW|0)*4,4,4)}));
const atlasO=ctex(AW*4,AH*4,g=>SWL.forEach((s,i)=>{g.fillStyle=`rgb(0,${Math.round(s[2]*255)},${Math.round(s[3]*255)})`;g.fillRect((i%AW)*4,(i/AW|0)*4,4,4)}),false,false);
const atlasE=ctex(AW*4,AH*4,g=>{g.fillStyle='#000';g.fillRect(0,0,AW*4,AH*4);SWL.forEach((s,i)=>{if(s[0]==='tail'||s[0]==='dash'){g.fillStyle=s[0]==='tail'?'#ff2a14':'#2fd0ff';g.fillRect((i%AW)*4,(i/AW|0)*4,4,4)}})});
for(const t of[atlasC,atlasO,atlasE]){t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false}
const swUV=i=>[((i%AW)*4+2)/(AW*4),1-((i/AW|0)*4+2)/(AH*4)];
const atlasMat=new THREE.MeshStandardMaterial({map:atlasC,roughnessMap:atlasO,metalnessMap:atlasO,emissiveMap:atlasE,emissive:0xffffff,emissiveIntensity:.9,roughness:1,metalness:1});

/* ================= geometría utilitaria ================= */
const GC={};const G=(k,fn)=>GC[k]||(GC[k]=fn());
const cone=(r,h,s)=>new THREE.ConeGeometry(r,h,s),cyl=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s),ico=(r,d=0)=>new THREE.IcosahedronGeometry(r,d);
// perfil lateral (z,y) extruido a lo ancho (x)
function sideX(pts,w,bev=.02){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);s.closePath();const d=Math.max(.002,w-2*bev),g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev*.8,bevelSegments:2,curveSegments:6});g.applyMatrix4(new THREE.Matrix4().set(0,0,-1,d/2,0,1,0,0,1,0,0,0,0,0,0,1));return g}
function rbox(w,h,d,r){const b=r*.6,iw=w-2*b,ih=h-2*b,rr=Math.max(.002,Math.min(r-b,iw/2-.001,ih/2-.001)),s=new THREE.Shape(),x0=-iw/2,y0=-ih/2,x1=iw/2,y1=ih/2;s.moveTo(x0+rr,y0);s.lineTo(x1-rr,y0);s.quadraticCurveTo(x1,y0,x1,y0+rr);s.lineTo(x1,y1-rr);s.quadraticCurveTo(x1,y1,x1-rr,y1);s.lineTo(x0+rr,y1);s.quadraticCurveTo(x0,y1,x0,y1-rr);s.lineTo(x0,y0+rr);s.quadraticCurveTo(x0,y0,x0+rr,y0);const dd=Math.max(.002,d-2*b),g=new THREE.ExtrudeGeometry(s,{depth:dd,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:4});g.translate(0,0,-dd/2);return g}
// superficie lofteada: secciones superelípticas a lo largo de z (z ascendente)
function loft(S0,o={}){
 const S=S0[0].z>S0[S0.length-1].z?S0.slice().reverse():S0,seg=o.seg||20,sub=o.sub||4,K=['z','x','y','w','ht','hb','n'],L=S.length;
 const gv=(s,k)=>s[k]!==undefined?s[k]:k==='x'?0:k==='n'?2.5:k==='hb'?s.ht:0;
 const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 const rings=[];for(let i=0;i<L-1;i++){const n=i===L-2?sub+1:sub;for(let j=0;j<n;j++){const t=j/sub,p0=S[Math.max(0,i-1)],p1=S[i],p2=S[i+1],p3=S[Math.min(L-1,i+2)],r={};for(const k of K)r[k]=k==='z'?lerp(gv(p1,k),gv(p2,k),t):cr(gv(p0,k),gv(p1,k),gv(p2,k),gv(p3,k),t);r.w=Math.max(r.w,1e-4);r.ht=Math.max(r.ht,1e-4);r.hb=Math.max(r.hb,1e-4);r.n=Math.max(r.n,1.2);rings.push(r)}}
 const pos=[],uv=[],idx=[],RN=rings.length,W1=seg+1,sp=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
 rings.forEach((r,ri)=>{const e=2/r.n;for(let a=0;a<=seg;a++){const th=a/seg*Math.PI*2-Math.PI/2,c=Math.cos(th),s=Math.sin(th);pos.push(r.x+r.w*sp(c,e),r.y+(s>0?r.ht:r.hb)*sp(s,e),r.z);uv.push(a/seg,ri/(RN-1))}});
 for(let r=0;r<RN-1;r++)for(let a=0;a<seg;a++){const A=r*W1+a,B=A+1,Cc=A+W1,D=Cc+1;idx.push(A,B,Cc,B,D,Cc)}
 if(o.cap!==false)for(const[ri,dir]of[[0,-1],[RN-1,1]]){const r=rings[ri],c0=pos.length/3;pos.push(r.x,r.y,r.z);uv.push(.5,ri?1:0);for(let a=0;a<=seg;a++){const k=(ri*W1+a)*3;pos.push(pos[k],pos[k+1],pos[k+2]);uv.push(a/seg,ri?1:0)}for(let a=0;a<seg;a++){const p=c0+1+a,q=p+1;if(dir<0)idx.push(c0,q,p);else idx.push(c0,p,q)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const nA=g.attributes.normal;for(let r=0;r<RN;r++){const i0=r*W1,i1=i0+seg,x=nA.getX(i0)+nA.getX(i1),y=nA.getY(i0)+nA.getY(i1),z=nA.getZ(i0)+nA.getZ(i1),l=Math.hypot(x,y,z)||1;nA.setXYZ(i0,x/l,y/l,z/l);nA.setXYZ(i1,x/l,y/l,z/l)}
 return g}
// tubo de radio variable a lo largo de una curva suave
function tubeVar(pts,rf,radial=12,tub=40){const cv=new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2])),false,'catmullrom',.5);const g=new THREE.TubeGeometry(cv,tub,1,radial,false);const p=g.attributes.position;
 for(let i=0;i<=tub;i++){const c=cv.getPointAt(i/tub),r=typeof rf==='number'?rf:rf(i/tub);for(let j=0;j<=radial;j++){const k=i*(radial+1)+j;p.setXYZ(k,c.x+(p.getX(k)-c.x)*r,c.y+(p.getY(k)-c.y)*r,c.z+(p.getZ(k)-c.z)*r)}}g.computeVertexNormals();return g}
// cápsula (de y=0 a y=L), con radios distintos en cada punta
function capsule(r1,r2,L,seg=12,rs=5){const p=[];for(let i=0;i<=rs;i++){const a=-Math.PI/2+i/rs*Math.PI/2;p.push(new THREE.Vector2(Math.max(1e-4,Math.cos(a)*r1),Math.sin(a)*r1))}for(let i=0;i<=rs;i++){const a=i/rs*Math.PI/2;p.push(new THREE.Vector2(Math.max(1e-4,Math.cos(a)*r2),L+Math.sin(a)*r2))}return new THREE.LatheGeometry(p,seg)}
const lathe=(pts,seg=24)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
// geometrías con color por vértice (escenografía)
function merge(parts){const pos=[],nor=[],col=[];for(const[g0,c]of parts){const g=g0.index?g0.toNonIndexed():g0;g.computeVertexNormals();const p=g.attributes.position.array,n=g.attributes.normal.array,cc=C(c);for(let i=0;i<p.length;i++){pos.push(p[i]);nor.push(n[i])}for(let i=0;i<p.length/3;i++)col.push(cc.r,cc.g,cc.b)}const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G2.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G2.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return G2}
// une geometrías (posición, normal, uv) en una sola
/* Muchas mallas llegan con los triángulos sueltos: la esquina que comparten seis triángulos se calculaba seis veces por cuadro, y en un celular el doble (el chip primero reparte los
   triángulos en casilleros y después los pinta). Acá se juntan los puntos idénticos en todos sus datos: la imagen es la misma y el trabajo por vértice baja a menos de la mitad.
   Las que cambian en marcha llevan DynamicDrawUsage, un tramo de dibujo propio o userData.suelta, y no se tocan */
const SOLD=new WeakSet();
function soldar(g){if(!g||SOLD.has(g))return 0;SOLD.add(g);const n=g.attributes.position?g.attributes.position.count:0;if(n<240||g.index||g.isInstancedBufferGeometry||g.userData.suelta||g.drawRange.start||g.drawRange.count!==Infinity||Object.keys(g.morphAttributes).length)return 0;
 const K=Object.keys(g.attributes),V=[];let W=0;for(const k of K){const a=g.attributes[k];if(a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.usage!==THREE.StaticDrawUsage||a.count!==n)return 0;
  const b=a.array,z=a.itemSize*b.BYTES_PER_ELEMENT,w=Math.ceil(z/4);let u;if(z%4||b.byteOffset%4){const c=new Uint8Array(n*w*4),d=new Uint8Array(b.buffer,b.byteOffset,n*z);for(let i=0;i<n;i++)for(let j=0;j<z;j++)c[i*w*4+j]=d[i*z+j];u=new Uint32Array(c.buffer)}else u=new Uint32Array(b.buffer,b.byteOffset,n*w);V.push([u,w]);W+=w}
 let T=1;while(T<n*2)T<<=1;const H=new Int32Array(T).fill(-1),ix=new Uint32Array(n),de=new Uint32Array(n);let m=0;
 for(let i=0;i<n;i++){let h=5381;for(const[u,w]of V)for(let j=i*w,e=j+w;j<e;j++){h=Math.imul(h^u[j],0x5bd1e995);h^=h>>>15}h=(h^h>>>13)&T-1;
  for(;;){const q=H[h];if(q<0){H[h]=m;de[m]=i;ix[i]=m++;break}const o=de[q];let ok=true;for(const[u,w]of V){for(let j=0;j<w;j++)if(u[o*w+j]!==u[i*w+j]){ok=false;break}if(!ok)break}if(ok){ix[i]=q;break}h=h+1&T-1}}
 if(m>n*.8)return 0;g.dispose();
 for(const k of K){const a=g.attributes[k],z=a.itemSize,b=a.array,c=new b.constructor(m*z);for(let i=0;i<m;i++){const o=de[i]*z,d=i*z;for(let j=0;j<z;j++)c[d+j]=b[o+j]}g.setAttribute(k,new THREE.BufferAttribute(c,z,a.normalized))}
 g.setIndex(new THREE.BufferAttribute(m<65536?new Uint16Array(ix):ix,1));return n-m}
function soldarTodo(r){let t=0;r.traverse(o=>{if(o.isMesh)t+=soldar(o.geometry)});return t}
function mergeGeos(gs){let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),K=gs.length&&gs.every(g=>g.attributes.color)?new Float32Array(n*3):null;let o=0;for(const g of gs){const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)U.set(g.attributes.uv.array,o*2);if(K)K.set(g.attributes.color.array,o*3);o+=c}const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(P,3));m.setAttribute('normal',new THREE.BufferAttribute(N,3));m.setAttribute('uv',new THREE.BufferAttribute(U,2));if(K)m.setAttribute('color',new THREE.BufferAttribute(K,3));m.computeBoundingSphere();return m}
