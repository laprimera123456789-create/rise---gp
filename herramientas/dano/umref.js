/* umref.js : cuánto giro repentino (rad/s) aguanta un auto antes de hacer un trompo, con cuatro gomas reales y un piloto que contravolantea con demora. Para comparar con umbral.js (el juego) */
const {F1,K1}=require('./refe.js');const F4={...F1,m:645,I:645*1.15,mu:1.95,df:1.6*.002*645,L:1.38,w:.75};
function sim(C,V,w0,{use=0,B=14,dem=.2,cola=0,tq=.5}={}){let psi=0,r=w0,vx=V,vy=0,h=0;/* vx a lo largo del auto, vy a su izquierda */const dt=1/2000,W=C.m*9.81;let d=0,pk=0,bmax=0;const lat0=use*(C.mu*(W+C.df*V*V)/C.m);const r0=lat0/V;r+=r0;
  // ángulo de volante que hace falta para la curva en régimen
  const cr=a=>Math.sin(1.45*Math.atan(B*a));let aF=0;for(let i=0;i<60;i++){const e=use-cr(aF);aF+=e*.05;if(aF>.2)aF=.2}const dl0=aF*1+2*C.L*r0/V*1-aF;vy=-aF*V+C.L*r0;d=2*C.L*r0/V;
  const ref=[];let hist=[];for(let t=0;t<2.5;t+=dt){const v=Math.hypot(vx,vy),be=Math.atan2(vy,vx);hist.push(be);const bd=hist[Math.max(0,hist.length-1-Math.round(dem/dt))];const obj=t<dem?d:Math.max(-.32,Math.min(.32,2*C.L*r0/V+(bd+aF)*1.0*(Math.abs(bd)>.03?1:0)));d+=Math.max(-5*dt,Math.min(5*dt,obj-d));
    const Fz=(W+C.df*vx*Math.abs(vx))/2,q=C.mu*Fz,af=Math.atan2(vy+C.L*r,Math.abs(vx)+.5)-d,ar=Math.atan2(vy-C.L*r,Math.abs(vx)+.5),gt=t<.45?1-cola:1;
    const Ff=-q*cr(af)*(Math.abs(af)>.35?.88:1),Fr=-q*gt*cr(ar)*(Math.abs(ar)>.35?.88:1);
    const ax=(-Ff*Math.sin(d)-Math.abs(Fr)*.05*Math.sign(vx))/C.m-1.5*C.df*V*V/C.m*.12,ay=(Ff*Math.cos(d)+Fr)/C.m;vx+=(ax+r*vy)*dt;vy+=(ay-r*vx)*dt;r+=(C.L*Ff*Math.cos(d)-C.L*Fr)/C.I*dt;h+=r*dt;bmax=Math.max(bmax,Math.abs(be));if(Math.abs(be)>1.4)return{sp:1,b:bmax}}
  return{sp:0,b:bmax}}
const um=(C,V,o)=>{for(let w=.3;w<9;w+=.1)if(sim(C,V,w,o).sp)return w.toFixed(1);return'-'};
for(const[n,C,Vs]of[['Mundial',F1,[20,45,75]],['F4',F4,[20,40,60]],['kart',K1,[12,20,30]]])for(const[m,o]of[['recta',{}],['recta, goma trasera golpeada',{cola:.5}],['doblando al 70 %',{use:.7}],['doblando al 70 %, atrás golpeada',{use:.7,cola:.5}]])console.log(n.padEnd(8),m.padEnd(34),Vs.map(v=>`v${v}: ${um(C,v,o)} (1.5→${(sim(C,v,1.5,o).b*57.3).toFixed(0)}°)`).join('  '));
