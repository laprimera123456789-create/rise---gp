'use strict';
/* ================= movimiento suave de las opciones =================
   Cuando cambia lo elegido, la marca (placa roja, segmento blanco, perilla del interruptor, marco de la tarjeta) no salta: viaja hasta
   la opción nueva. El borde de adelante sale antes que el de atrás, así la pieza se estira al arrancar y se asienta al llegar, como una
   gota. Las posiciones se mueven con transform y opacity: las lleva el compositor y no dependen de los cuadros del 3D. Si el sistema
   pide menos movimiento, no corre y las opciones cambian en el lugar. En reposo no queda nada agregado: cada pieza tiene su estilo de siempre. */
const SOFT=(()=>{
 const rm=window.matchMedia?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false},can='animate'in Element.prototype,D=460,N=30;
 const ok=()=>can&&!rm.matches,now=()=>performance.now();
 // resortes en forma cerrada (0→1): el de adelante es rápido y se pasa apenas; el de atrás llega más tarde y sin rebote
 const spr=(t,w,z)=>{if(t<=0)return 0;const d=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))};
 const F=t=>spr(t,25,.8),B=t=>spr(t,16.5,.9);
 // bordes [inicio, fin] de la pieza al ir de a a b, en el segundo t
 const edge=(a,b,t)=>{const fw=b[0]+b[1]>a[0]+a[1],p=fw?B(t):F(t),q=fw?F(t):B(t);return[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*q]};
 // cuadros clave muestreados; el último es siempre el estado de reposo exacto
 const keys=(f,end)=>{const k=[];for(let i=0;i<N;i++)k.push(f(i/N*D/1000));k.push(end);return k};
 const px=v=>v.toFixed(2)+'px',sc=v=>v.toFixed(4),run=(e,k,o)=>{try{return e.animate(k,Object.assign({duration:D,easing:'linear'},o))}catch(_){return null}};
 const done=(a,f)=>{if(!a){f();return}a.onfinish=a.oncancel=f};
 // viaje en curso de cada selector: si se toca otra opción antes de que llegue, la pieza sigue desde donde está
 const live=new WeakMap(),cur=k=>{const v=live.get(k);if(!v)return null;const t=(now()-v.t0)/1000;return t<D/1000?{v,t}:null};
 const from=(k,a)=>{const c=cur(k);return c?edge(c.v.a,c.v.b,c.t):a};

 /* ---- placas de las listas (menú, ajustes, piloto, garaje, pausa) ---- */
 const its=l=>[...l.children].filter(e=>e.classList.contains('it')),txt=e=>e.querySelector('.tx b'),mid=e=>e.querySelectorAll(':scope>.ic,:scope>.v');
 // foto de la lista antes de cambiar la elección
 function mark(l){if(!ok()||!l||!l.classList.contains('pl')||!l.offsetHeight)return null;const e=its(l),s=e.findIndex(x=>x.classList.contains('sel'));if(s<0)return null;
  const c=cur(l),k=c&&c.v.d.length===e.length?1-B(c.t):0,z=k?c.v.d:0;
  return{l,s,p:c?edge(c.v.a,c.v.b,c.t):null,r:e.map((x,i)=>{const b=txt(x),q=z?z[i]:[0,0,0];return{t:x.offsetTop+q[0]*k,h:x.offsetHeight+q[2]*k,b:(b?b.offsetTop:0)+q[1]*k}})}}
 // y el viaje, ya con la lista cambiada: la placa roja va de la opción anterior a la nueva por detrás de los textos
 function play(M){if(!M||!M.l.isConnected)return;const e=its(M.l),n=e.findIndex(x=>x.classList.contains('sel'));if(n<0||n===M.s||e.length!==M.r.length)return;
  const g=e.map(x=>{const b=txt(x);return{x,b,t:x.offsetTop,h:x.offsetHeight,y:b?b.offsetTop:0}}),q=g[n],H=q.h,o=M.r[M.s],a=M.p||[o.t,o.t+o.h],b=[q.t,q.t+H];
  const d=g.map((c,i)=>[M.r[i].t-c.t,c.b?M.r[i].b-c.y:0,M.r[i].h-c.h]),me={a,b,d,t0:now()},Y=(v,s='')=>keys(t=>({transform:`translateY(${px(v*(1-B(t)))})${s}`}),{transform:s||'none'});live.set(M.l,me);
  g.forEach((c,i)=>{c.x.classList.toggle('fly',i===n);const[y,yb,yh]=d[i];if(Math.abs(y)>.4)run(c.x,Y(y));
   // el nombre y el ícono se acomodan cuando aparece o se va la segunda línea
   if(Math.abs(yb)>.4)run(c.b,Y(yb));if(Math.abs(yh)>.8)mid(c.x).forEach(m=>run(m,Y(yh/2)))});
  const dy=d[n][0];done(run(q.x,keys(t=>{const w=edge(a,b,t);return{transform:`translateY(${px(w[1]-q.t-dy*(1-B(t))-H)}) skewX(-14deg) scaleY(${sc(Math.max(1,w[1]-w[0])/H)})`}},{transform:'translateY(0px) skewX(-14deg) scaleY(1)'}),{pseudoElement:'::before'}),()=>{if(live.get(M.l)===me)e.forEach(x=>x.classList.remove('fly'))});
  const s=q.x.querySelector('.tx small');if(s&&s.offsetHeight)run(s,[{opacity:0,transform:'translateY(-5px)'},{opacity:0,transform:'translateY(-5px)',offset:.28},{opacity:1,transform:'none'}],{easing:'ease-out'})}

 /* ---- pestañas inclinadas (hangar, resultados) ---- */
 function tabs(A,C){if(!ok()||!A||!C||A===C||!C.offsetWidth)return;const L=C.parentElement,W=C.offsetWidth,a=from(L,[A.offsetLeft,A.offsetLeft+A.offsetWidth]),b=[C.offsetLeft,C.offsetLeft+W],me={a,b,t0:now()};live.set(L,me);
  [...L.children].forEach(x=>x.classList.toggle('fly',x===C));const T=[...L.children],i0=T.indexOf(A),i1=T.indexOf(C);
  T.forEach((x,i)=>{if(x!==C&&i>=Math.min(i0,i1)&&i<=Math.max(i0,i1))run(x,x===A?[{opacity:0},{opacity:.6,offset:.2},{opacity:1,offset:.5},{opacity:1}]:[{opacity:1},{opacity:.4,offset:.14},{opacity:.4,offset:.34},{opacity:1,offset:.7},{opacity:1}],{pseudoElement:'::before'})});
  done(run(C,keys(t=>{const w=edge(a,b,t);return{transform:`translateX(${px(w[0]-b[0])}) skewX(-14deg) scaleX(${sc(Math.max(1,w[1]-w[0])/W)})`}},{transform:'translateX(0px) skewX(-14deg) scaleX(1)'}),{pseudoElement:'::before'}),()=>{if(live.get(L)===me)C.classList.remove('fly')})}

 /* ---- segmentos: la pieza blanca se despega como un vidrio, crece apenas, viaja y vuelve a ser blanca al llegar ----
    key: dueño del viaje cuando el control se redibuja al cambiar */
 function seg(g,o,n,key){if(!ok()||!g||o===n||o<0||n<0)return;const e=g.querySelectorAll('i[data-o]'),A=e[o],C=e[n];if(!A||!C||!C.offsetWidth)return;
  const k=key||g,W=C.offsetWidth,a=from(k,[A.offsetLeft,A.offsetLeft+A.offsetWidth]),b=[C.offsetLeft,C.offsetLeft+W];live.set(k,{a,b,t0:now()});
  g.querySelectorAll('.lens').forEach(x=>x.remove());const u=document.createElement('u'),w=document.createElement('b');u.className='lens';u.setAttribute('aria-hidden','true');u.style.width=W+'px';u.appendChild(w);g.appendChild(u);g.classList.add('mv');
  done(run(u,keys(t=>{const q=edge(a,b,t);return{transform:`translateX(${px(q[0])}) scale(${sc(Math.max(1,q[1]-q[0])/W)},${sc(1+.16*Math.sin(Math.PI*Math.min(1,t/.34)))})`}},{transform:`translateX(${px(b[0])}) scale(1,1)`})),()=>{if(!u.isConnected)return;u.remove();g.classList.remove('mv')});
  run(w,[{opacity:1},{opacity:.05,offset:.18},{opacity:.05,offset:.46},{opacity:1,offset:.8},{opacity:1}]);
  // la letra cambia de color cuando la pieza sale y cuando llega
  const c0=getComputedStyle(A).color,c1=getComputedStyle(C).color;run(A,[{color:c1},{color:'#fff',offset:.14},{color:c0}]);run(C,[{color:c0},{color:'#fff',offset:.2},{color:'#fff',offset:.46},{color:c1,offset:.66},{color:c1}])}

 /* ---- interruptor Sí/No: la perilla se estira y se asienta; el color la acompaña ---- */
 function tog(e,on){if(!ok()||!e||!e.offsetWidth)return;const S=20,a=on?[0,S]:[S,2*S],b=on?[S,2*S]:[0,S],off='rgba(255,255,255,.16)',red='#ff3b24';
  run(e,keys(t=>{const q=edge(a,b,t),w=(q[1]-q[0])/S;return{transform:`translateX(${px(q[0])}) scale(${sc(w)},${sc(1-Math.max(0,w-1)*.4)})`}},{transform:`translateX(${on?S:0}px) scale(1,1)`}),{pseudoElement:'::after'});
  run(e,[{backgroundColor:on?off:red},{backgroundColor:on?red:off}],{duration:D*.6,easing:'ease-out'})}

 /* ---- ‹ valor ›: el que estaba se va para un lado y el nuevo entra por el otro ---- */
 function cyc(e,old,d){if(!ok()||!e||!old)return;const b=e.querySelector('b');if(!b||!b.firstChild||old===b.textContent)return;
  const u=document.createElement('u'),n=document.createElement('u');u.className='gone';u.setAttribute('aria-hidden','true');u.textContent=old;n.className='cin';while(b.firstChild)n.appendChild(b.firstChild);b.append(n,u);
  done(run(u,[{transform:'none',opacity:1},{transform:`translateX(${-16*d}px)`,opacity:0}],{duration:110,easing:'ease-in',fill:'forwards'}),()=>u.remove());
  done(run(n,keys(t=>({transform:`translateX(${px(22*d*(1-F(t-.09)))})`,opacity:Math.min(1,Math.max(0,(t-.11)/.12))}),{transform:'none',opacity:1})),()=>{if(n.isConnected)n.replaceWith(...n.childNodes)})}

 /* ---- barras de volumen: suben o bajan en cascada ---- */
 function lvl(e,v0,v1){if(!ok()||!e||v0===v1)return;const up=v1>v0,K='skewX(-12deg) ',on='#ff3b24';e.querySelectorAll('i[data-o]').forEach((x,i)=>{const n=i+1;if(n<=Math.min(v0,v1)||n>Math.max(v0,v1))return;
  run(x,up?[{transform:K+'scaleY(.4)',opacity:.35},{transform:K+'scaleY(1.16)',opacity:1,offset:.55},{transform:K+'scaleY(1)',opacity:1}]:[{transform:K+'scaleY(1)',backgroundColor:on},{transform:K+'scaleY(.72)',offset:.5},{transform:K+'scaleY(1)',backgroundColor:'rgba(255,255,255,.18)'}],{duration:240,delay:(up?i-v0:v0-n)*22,easing:'ease-out',fill:'backwards'})})}
 // fila de Ajustes ya redibujada: v0 y t0 son el valor y el texto que tenía
 function row(it,v0,v1,t0,d){if(!it)return;const g=it.querySelector('.tg'),l=it.querySelector('.lvl');if(g){if(!!v0!==!!v1)tog(g,!!v1)}else if(l)lvl(l,v0,v1);else cyc(it.querySelector('.cyc'),t0,d<0?-1:1)}

 /* ---- marco blanco de tarjetas y colores: cuatro lados y cuatro esquinas que viajan sin engordar ni deformarse ----
    A y C son hermanos (o A es el que estaba en el mismo lugar antes de redibujar); la distancia del marco a la pieza sale del estilo; key, dueño del viaje */
 const onCard=e=>e&&e.matches('.qc,.qt')?e.parentElement.querySelector(document.body.classList.contains('touch')?'.on':'.sel'):null;
 function ring(A,C,key,skew=0){if(!ok()||!A||!C||A===C||!C.offsetWidth||A.parentElement!==C.parentElement)return;const L=C.parentElement,k=key||L,cs=getComputedStyle(C),gap=parseFloat(cs.outlineOffset)+parseFloat(cs.outlineWidth),br=parseFloat(cs.borderTopLeftRadius)||0,R=br?Math.round((br+gap*(1+(Math.min(1,br/Math.max(.1,gap))-1)**3))*2)/2:0;
  const box=e=>{const z=e.matches('.it.sel')&&!document.documentElement.classList.contains('h430')?1.04:1,w=e.offsetWidth/2,h=e.offsetHeight/2,x=e.offsetLeft+w,y=e.offsetTop+h;return{x:[x-(w+gap)*z,x+(w+gap)*z],y:[y-(h+gap)*z,y+(h+gap)*z]}};
  const c=cur(k),f=c?{x:edge(c.v.a.x,c.v.b.x,c.t),y:edge(c.v.a.y,c.v.b.y,c.t)}:box(A),b=box(C),W=b.x[1]-b.x[0],H=b.y[1]-b.y[0];
  L.querySelectorAll('.softf').forEach(x=>x.remove());for(const x of L.children)x.classList.remove('fr');live.set(k,{a:f,b,t0:now()});C.classList.add('fr');
  const u=document.createElement('u');u.className='softf';u.setAttribute('aria-hidden','true');u.innerHTML='<b></b>'.repeat(R?8:4);L.appendChild(u);const l=u.children,tn=Math.tan(skew*Math.PI/180),K=skew?` skewX(${skew}deg)`:'';
  l[0].style.width=l[1].style.width=W-2*R+'px';l[2].style.height=l[3].style.height=H-2*R+'px';
  // con las piezas inclinadas, los lados horizontales se corren lo que se inclina el borde a esa altura
  const at=t=>{const x=edge(f.x,b.x,t),y=edge(f.y,b.y,t);return{x,y,w:Math.max(2*R+1,x[1]-x[0]),h:Math.max(2*R+1,y[1]-y[0])}};
  const hz=q=>t=>{const p=at(t);return{transform:`translate(${px(p.x[0]+R+(q?1:-1)*p.h/2*tn)},${px(q?p.y[1]-2:p.y[0])}) scaleX(${sc((p.w-2*R)/(W-2*R))})`}},vt=q=>t=>{const p=at(t);return{transform:`translate(${px((q?p.x[1]-2:p.x[0])-p.h/2*tn)},${px(p.y[0]+R)})${K} scaleY(${sc((p.h-2*R)/(H-2*R))})`}};
  const co=(i,j)=>t=>{const p=at(t);return{transform:`translate(${px(j?p.x[1]-R:p.x[0])},${px(i?p.y[1]-R:p.y[0])})`}};
  if(R)for(let i=0;i<4;i++){const s=l[4+i].style,v=i>>1,h=i&1;s.cssText=`width:${R}px;height:${R}px;background:none;border:solid #fff;border-width:${v?0:2}px ${h?2:0}px ${v?2:0}px ${h?0:2}px;border-${v?'bottom':'top'}-${h?'right':'left'}-radius:${R}px`}
  [hz(0),hz(1),vt(0),vt(1),...(R?[co(0,0),co(0,1),co(1,0),co(1,1)]:[])].forEach((q,i)=>{const r=run(l[i],keys(q,q(9)));if(!i)done(r,()=>{if(!u.isConnected)return;u.remove();C.classList.remove('fr')})})}
 return{mark,play,tabs,seg,tog,cyc,lvl,row,ring,onCard,D}})();
