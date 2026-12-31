/* desgaste.js — el asfalto usado. Una imagen por pista (14,9 m de ancho × la vuelta entera) que leen los pisos de todas las calidades:
   R = goma: la que dejan las pasadas sobre la trazada, más cargada donde se frena, se dobla y se tracciona, y las marcas sueltas de bloqueo
   G = tono del pavimento: las fajas de la terminadora, los tramos repavimentados y los parches (0,5 = neutro)
   B = polvo y tierra: los bordes y lo que no pisa nadie
   La goma se guarda medida desde la trazada y no desde el centro: cada fila cubre de 2 a 3,5 m y, donde la trazada cruza la pista de lado a lado,
   mezclar dos filas dejaba un peine de rayas. Dónde está la trazada lo trae la cinta: s.z = 1 + metros al costado / 1000
   Las juntas entre fajas (2 a 4 cm) no entran en una imagen así: las dibuja el sombreado. */
const DSG={W:14.9,nx:128,id:'',u:{t:{value:null},p:{value:new THREE.Vector4(1/14.9,1e-3,1,1)},j:{value:new THREE.Vector4(2.33,.018,.5,0)},c:{value:new THREE.Color(.20,.18,.15)}}};
{const d=new Uint8Array([0,128,0,255]),t=new THREE.DataTexture(d,1,1,THREE.RGBAFormat);t.needsUpdate=true;DSG.u.t.value=t}

// ruido suave a lo largo de la vuelta (cierra solo en la largada): nudos cada tantos metros
function dsgRuido(R,L,paso){const n=Math.max(3,Math.round(L/paso)),v=Array.from({length:n},()=>R()*2-1);return s=>{const q=((s/L)%1+1)%1*n,i=Math.floor(q),f=q-i,u=f*f*(3-2*f);return v[i%n]*(1-u)+v[(i+1)%n]*u}}
// dónde se frena, dónde se dobla y dónde se tracciona (0 a 1), con el perfil de velocidad de la trazada
function dsgPerfil(t,F){const N=t.N,ds=t.ds,a=F?27:19,vM=F?88:33,fr=F?36:10,ac=F?11:4.2,v=new Float32Array(N),b=new Float32Array(N),c=new Float32Array(N),e=new Float32Array(N);
 for(let i=0;i<N;i++)v[i]=Math.min(vM,Math.sqrt((F?a+.004*Math.min(vM,Math.sqrt(a/Math.max(1e-5,Math.abs(t.kl[i]))))**2:a)/Math.max(1e-5,Math.abs(t.kl[i]))));
 for(let p=0;p<2;p++)for(let i=N-1;i>=0;i--){const n=(i+1)%N,x=Math.sqrt(v[n]*v[n]+2*fr*ds);if(v[i]>x){v[i]=x;b[i]=1}else if(p)b[i]=0}
 for(let p=0;p<2;p++)for(let q=0;q<N;q++){const i=(q+1)%N,x=Math.sqrt(v[q]*v[q]+2*ac*(1.15-v[q]/vM*.95)*ds);if(v[i]>x){v[i]=x;if(p)e[i]=1-v[i]/vM}}
 for(let i=0;i<N;i++)c[i]=Math.min(1,Math.abs(t.kl[i])*v[i]*v[i]/a);
 const sua=(A,r)=>{const o=new Float32Array(N);let s=0;for(let i=-r;i<=r;i++)s+=A[(i+N)%N];for(let i=0;i<N;i++){o[i]=s/(2*r+1);s+=A[(i+r+1)%N]-A[(i-r+N)%N]}return o};return{b:sua(b,8),c:sua(c,6),e:sua(e,10),v}}
function dsgArma(t){const id=t.T.id+(S.set.q<3?'':'b');if(DSG.id===id)return;const nx=DSG.nx,F=t.T.type!=='kart',ny=S.set.q<3&&t.L>1900?4096:2048,W=DSG.W,L=t.L,N=t.N,R=pzR(hashS('piso'+t.T.id)),P=dsgPerfil(t,F),G=new Float32Array(nx*ny),lo=s=>{const q=((s/L)%1+1)%1*N,i=Math.floor(q)%N,f=q-Math.floor(q);return t.lo[i]*(1-f)+t.lo[(i+1)%N]*f},en=(A,s)=>A[Math.floor(((s/L)%1+1)%1*N)%N],px=W/nx,he=t.W/2;
 // una rueda: campana angosta sobre la fila
 const rueda=(f,x,w,sg)=>{if(w<=.002)return;const c=(x/W+.5)*nx-.5,r=Math.ceil(sg/px*2.4),a=Math.max(0,Math.ceil(c-r)),b=Math.min(nx-1,Math.floor(c+r)),k=.5/(sg/px*sg/px),o=f*nx;for(let i=a;i<=b;i++)G[o+i]+=w*Math.exp(-(i-c)*(i-c)*k)},tr=F?.8:.56,an=F?.17:.10;
 const nP=F?20:16,PS=Array.from({length:nP},(_,i)=>({a:dsgRuido(R,L,F?170:70),b:dsgRuido(R,L,F?55:26),w:.5+R(),l:i<nP*.7?1:2.1}));
 for(let f=0;f<ny;f++){const s=(f+.5)/ny*L,b=en(P.b,s),c=en(P.c,s),e=en(P.e,s),x0=0,w=.020+.075*b+.062*c+.055*e,am=1.25-.85*Math.max(b*.7,c);
  for(const q of PS){const x=x0+(q.a(s)*am*q.l+q.b(s)*.22)*(F?1:.62);rueda(f,x-tr,w*q.w,an);rueda(f,x+tr,w*q.w,an)}
  rueda(f,x0,.05+.13*c+.10*b+.06*e,F?1.15:.72)}
 // marcas sueltas: bloqueos al frenar (una o dos ruedas; nacen flojas, se cargan y se cortan de golpe) y patinadas al salir
 const fre=[],sal=[];for(let i=0;i<N;i++){if(P.b[i]>.35)fre.push(i);if(P.e[i]>.45&&P.c[i]<.8)sal.push(i)}
 const nM=Math.round((F?.046:.10)*L);for(let m=0;m<nM;m++){const q=R(),i0=q<.72&&fre.length?fre[R()*fre.length|0]:q<.93&&sal.length?sal[R()*sal.length|0]:R()*N|0,l=(F?14:5)+(F?58:17)*R()*R(),ox=(R()+R()+R()-1.5)*(F?1.9:1.2),dv=(R()-.5)*(F?1.3:.7),lad=R(),w=.28+.75*R(),s0=i0*t.ds,h=L/ny,n=Math.max(2,Math.round(l/h));
  for(let j=0;j<=n;j++){const u=j/n,s=s0+u*l,f=Math.floor(((s/L)%1+1)%1*ny)%ny,x=ox+dv*u*u,g=w*Math.min(1,u*2.6+.12)*(u>.94?.55:1);if(Math.abs(x+lo(s))>he+.2)continue;if(lad<.72)rueda(f,x-tr,g,an*.82);if(lad>.34)rueda(f,x+tr,g,an*.82)}}
 // pavimento: fajas, tramos repavimentados y parches
 const nf=t.W>11?3:2,af=t.W/nf,T=new Float32Array(nx*ny),faj=Array.from({length:nf},()=>{const o=[];let s=0;while(s<L){const l=90+190*R();o.push([s,(R()+R()-1)*.15]);s+=l}return o}),tot=[];{let s=0;while(s<L){const l=260+620*R();tot.push([s,(R()+R()-1)*.24]);s+=l}}
 const val=(A,s)=>{let a=0,b=A.length-1;while(a<b){const m=a+b+1>>1;if(A[m][0]<=s)a=m;else b=m-1}return A[a][1]};
 for(let f=0;f<ny;f++){const s=(f+.5)/ny*L,g=val(tot,s);for(let i=0;i<nx;i++){const x=((i+.5)/nx-.5)*W,k=Math.max(0,Math.min(nf-1,Math.floor((x+t.W/2)/af)));T[f*nx+i]=g+val(faj[k],s)}}
 const nR=Math.round(L/(F?210:150));for(let m=0;m<nR;m++){const s0=R()*L,l=(F?5:2.5)+(F?34:14)*R()*R(),k=R()*nf|0,ent=R()<.4,x0=ent?-t.W/2+k*af:-t.W/2+k*af+R()*af*.5,w=ent?af:Math.min(af,.9+R()*2.4),v=R()<.78?-.16-.20*R():.10+.12*R(),f0=Math.floor(s0/L*ny),n=Math.max(1,Math.round(l/L*ny)),a=Math.round((x0/W+.5)*nx),b=Math.round(((x0+w)/W+.5)*nx);for(let j=0;j<n;j++){const o=((f0+j)%ny)*nx;for(let i=Math.max(0,a);i<Math.min(nx,b);i++)T[o+i]=v+T[o+i]*.3}}
 // polvo: se junta en los bordes y donde no pasa nadie; la goma lo barre
 const p1=dsgRuido(R,L,38),p2=dsgRuido(R,L,31),p3=dsgRuido(R,L,140),D=new Uint8Array(nx*ny*4);
 for(let f=0;f<ny;f++){const s=(f+.5)/ny*L,x0=lo(s),q1=.55+.45*p1(s),q2=.55+.45*p2(s),q3=.5+.5*p3(s),c=en(P.c,s);for(let i=0;i<nx;i++){const x=((i+.5)/nx-.5)*W,o=f*nx+i,cg=i-x0/px,ig=Math.floor(cg),g=ig<0||ig>nx-2?0:1-Math.exp(-(G[f*nx+ig]*(1-cg+ig)+G[f*nx+ig+1]*(cg-ig))*1.25),be=x>0?1-(he-x)/(.5+1.5*q1):1-(he+x)/(.5+1.5*q2),fu=Math.min(1,Math.max(0,(Math.abs(x-x0)-2.2)/3.4)),po=Math.min(1,Math.max(0,be)*.85+fu*(.16+.22*q3+.10*c))*(1-g*.8);
   D[o*4]=i&&i<nx-1?(1-Math.exp(-G[o]*1.25))*255:0;D[o*4+1]=Math.max(0,Math.min(255,128+T[o]*255));D[o*4+2]=po*255;D[o*4+3]=255}}
 const v=DSG.u.t.value;if(v)v.dispose();const x=new THREE.DataTexture(D,nx,ny,THREE.RGBAFormat);x.wrapS=THREE.ClampToEdgeWrapping;x.wrapT=THREE.RepeatWrapping;x.magFilter=THREE.LinearFilter;x.minFilter=THREE.LinearMipmapLinearFilter;x.generateMipmaps=true;x.anisotropy=4;x.needsUpdate=true;
 MATU.pi.value.x=F?2.5:1.6;DSG.u.t.value=x;DSG.b0=F?1.4:1.15;DSG.u.p.value.set(1/W,1/L,DSG.b0,t.T.E&&t.T.E.dry?1.5:1);DSG.u.j.value.set(nf===3?af/2:0,.018,.42,0);DSG.id=id}
// lo que se suma al sombreado. dsgLee: goma, tono, polvo y junta en el punto de la cinta s = (metros al costado, metros a lo largo, 1)
const DSGF=`uniform sampler2D uDsT;uniform vec4 uDsP,uDsJ;uniform vec3 uDsC;
vec4 dsgLee(vec3 s,float pie){vec2 q=vec2(s.x*uDsP.x+.5,s.y*uDsP.y);vec3 d=texture2D(uDsT,q).rgb;d.r=texture2D(uDsT,q-vec2((s.z-1.)*1000.*uDsP.x,0.)).r;float en=step(abs(s.x*uDsP.x),.497)*step(.8,s.z),x=s.x+.035*sin(s.y*.21)+.02*sin(s.y*.83+1.7),w=max(pie,.004),j=(1.-smoothstep(uDsJ.y,uDsJ.y+w,abs(abs(x)-uDsJ.x)))*uDsJ.z*min(1.,uDsJ.y*2.2/w);
 return vec4(d.r*uDsP.z,(d.g-.502)*2.,d.b*uDsP.w,j)*en;}
/* la banda de goma está hecha de miles de pasadas: rayas finas y largas, no una mancha pareja (t: texMacro, estirada 55 a 1) */
float dsgRaya(sampler2D t,vec3 s){return .60+.80*texture2D(t,vec2((s.x-(s.z-1.)*1000.)*.6+.2,s.y*.011)).r;}
/* el árido: primero se tiñen las puntas (lo alto), el hueco conserva su color. gr = altura del grano, 0 a 1 */
vec3 dsgPinta(vec3 c,vec4 d,float gr){c*=1.+d.y*.62;c=mix(c,uDsC*(.72+.56*gr),clamp(d.z,0.,1.)*.34);float g=clamp(d.x*(.78+.44*gr),0.,1.);c=mix(c,vec3(.0125,.0122,.0125)+c*.16,g*.84);return c*(1.-d.w*.55);}
`;
const dsgUni=u=>Object.assign(u,{uDsT:DSG.u.t,uDsP:DSG.u.p,uDsJ:DSG.u.j,uDsC:DSG.u.c});
