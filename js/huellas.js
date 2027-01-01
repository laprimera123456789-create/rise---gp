/* huellas.js — lo que cada rueda deja escrito en el piso, y que sigue ahí en la vuelta siguiente.
   Cada superficie guarda la pisada a su manera:
   - pasto: la goma acuesta las hojas. Visto desde atrás, del lado para el que quedaron acostadas, el rastro es más claro; de frente, más oscuro. Si la rueda patina o
     pasan muchos por el mismo lugar, se arranca el verde y asoma la tierra, más oscura que la de la orilla porque está recién removida. Con lluvia se hace barro enseguida
   - leca: no se marca, se surca. La rueda se hunde, empuja las piedras a los costados y quedan dos lomos con el fondo en sombra
   - piano: queda goma, un hilo finito por pasada. De a poco, donde pisan todos, la pintura se pone negra
   - asfalto: el que vuelve de afuera trae tierra y piedritas en la goma y las va dejando en dos hileras que se apagan en unos 40 m. Y las marcas de frenada viejas,
     que antes se borraban para hacer lugar a las nuevas, pasan a este mapa y ya no se pierden
   Cómo está hecho: el mundo se divide en baldosas de 10,24 m con un punto cada 8 cm, y solo existen las que alguien pisó (una carrera entera ocupa menos de 20 MB). Cada
   baldosa lleva dos números por punto: A = pisado, hundido o goma; B = tierra suelta, o el lomo en la leca. La placa ve una ventana de 164 m alrededor de la cámara en una sola
   textura que da la vuelta sobre sí misma: por cuadro se suben nada más que los renglones que cambiaron. Para el piso son dos números leídos una sola vez, y nada si no hay huellas */
const HUL={T:new Map(),px:.08,n:128,W:16,m:10.24,max:950,tx:null,sl:null,id:'',de:null,f:0,cero:null,src:{isDataTexture:true,image:null},po:{x:0,y:0},
 u:{tHuM:{value:null},uHuV:{value:new THREE.Vector4(0,0,1/163.84,0)},uHuL:{value:new THREE.Vector4(0,0,0,0)},uHuT:{value:new THREE.Color(.19,.16,.11)},uHuD:{value:new THREE.Vector4(0,1,0,0)}}};
/* uHuV: centro de lo visible, de metros a textura, alcance (0: no hay nada que leer) · uHuL: hacia dónde está el sol, cuánto se marca el relieve, cuánto se mira a favor de la marcha (el pasto acostado hacia adelante brilla)
   uHuT: color de la tierra · uHuD: cuánto abre la lente (1 = la de carrera; con teleobjetivo lo lejano se ve grande y necesita su dibujo), libre, agua */
const HULF=`uniform sampler2D tHuM;uniform vec4 uHuV,uHuL,uHuD;uniform vec3 uHuT;
vec2 huM(vec2 p){return texture2D(tHuM,p*uHuV.z).ra;}
vec2 huLee(vec2 p){vec2 d=abs(p-uHuV.xy);return huM(p)*(1.-smoothstep(uHuV.w*.80,uHuV.w,max(d.x,d.y)));}
/* pasto: c = color, p = metros en el mundo, z = distancia, mc = mancha de ruido */
vec3 huPas(vec3 c,vec2 p,float z,sampler2D mc){if(uHuV.w<=0.)return c;vec2 h=huLee(p);if(h.x+h.y<.012)return c;
 /* el dibujo de la huella está fijo en el piso: si siguiera el rumbo de la pista, cambiaría a cada metro que avanza el auto */float ce=1.-smoothstep(12.,46.,z*uHuD.x),n=(texture2D(mc,p*1.9).r*.55+texture2D(mc,p*6.7+.3).r*.45-.5)*2.,r=(texture2D(mc,p*.83+.7).r-.5)*2.;
 /* de lejos, cada punto junta huella y pasto sano: cuenta la porción pisada, sin umbral, y así no se borra al alejarse */float a=mix(min(1.,h.x*2.7),smoothstep(.05,.40,h.x*(1.+(n*.45+r*.55)*ce)),ce),s=mix(clamp((h.y-.03)*1.35,0.,1.),smoothstep(.08,.55,h.y*(1.+(n*1.1+r*.5)*ce)),ce),l=dot(c,vec3(.2126,.7152,.0722));
 vec2 L=uHuL.xy*.11,e0=huLee(p-L),e1=huLee(p+L);float e=dot(e1-e0,vec2(-.35,-.9))*uHuL.z;/* hondo = bajo: la pared que mira al sol, clara */
 /* la tierra arrancada es más clara que el pasto si está seca y bastante más oscura apenas se moja */float mo=smoothstep(.08,.35,uHuD.z);vec3 t=uHuT*(.86+.42*n*ce+.16*r*ce)*(1.-.70*mo),k=mix(c,l*vec3(1.16,1.06,.66),.46)*mix(1.,1.30,uHuL.w)*(1.-.20*mo)*(1.+.12*r*ce);
 return mix(mix(c,k,a*.88),t,s)*clamp(1.-e,.62,1.42);}
/* leca: x = hondo del surco, y = lomo de piedras corridas */
vec3 huLec(vec3 c,vec2 p,float z,sampler2D mc){if(uHuV.w<=0.)return c;vec2 h=huLee(p);if(h.x+h.y<.012)return c;float ce=1.-smoothstep(10.,40.,z*uHuD.x),n=(texture2D(mc,p*2.7).r-.5)*2.*ce;h*=1.+n*.30;
 vec2 L=uHuL.xy*.13;float e=dot(huLee(p+L)-huLee(p-L),vec2(-1.,.62))*uHuL.z;/* sube hacia el sol = cara en sombra */
 return c*(1.-.46*mix(min(1.,h.x*1.25),smoothstep(.05,.85,h.x),ce))*(1.+.21*h.y)*clamp(1.-1.25*e,.50,1.55)*(1.-.22*uHuD.z*h.x);}
/* piano y asfalto: x = goma, y = tierra. gr = grano */
vec3 huDur(vec3 c,vec2 p,float z,float gr,sampler2D mc,float pia){if(uHuV.w<=0.)return c;vec2 h=huLee(p);if(h.x+h.y<.010)return c;
 float ce=1.-smoothstep(12.,46.,z*uHuD.x),n=(texture2D(mc,p*2.3).r*.5+texture2D(mc,p*8.3+.3).r*.5-.5)*2.,r=(texture2D(mc,p*.61+.2).r-.5)*2.;
 float g=mix(min(1.,h.x*1.45),smoothstep(.0,.78,h.x*(1.+(r*.45+n*.25+(gr-.5)*.5)*ce)),ce),t=h.y*(.62+(n*.95+r*.40)*ce)*(1.-.62*uHuD.z);
 c=mix(c,vec3(.020)+c*.13,g*mix(.64,.80,pia));return mix(c,uHuT*(1.12+.5*n*ce)*(1.-.45*uHuD.z),clamp(t*1.15,0.,.82));}
`;
/* para las hojas de verdad: donde pisó una rueda quedan acostadas, y donde se arrancó el pasto ya no están */
const HULV=`uniform sampler2D tHuM;uniform vec4 uHuV;float huAl(vec2 p){if(uHuV.w<=0.)return 1.;vec2 d=abs(p-uHuV.xy),h=texture2D(tHuM,p*uHuV.z).ra*step(max(d.x,d.y),uHuV.w);return 1.-.84*smoothstep(.08,.32,h.x)-.16*smoothstep(.16,.42,h.y);}\n`;
/* se engancha en cada material del piso, ya con el color final y antes de la luz. P: la posición en el mundo, con el nombre que le da ese material */
function hulPon(s,P,f,mc='uMac',gr='.5'){if(s.fragmentShader.includes('huLee'))return;Object.assign(s.uniforms,HUL.u);s.fragmentShader=s.fragmentShader.replace('void main() {',HULF+'void main() {').replace('#include <alphatest_fragment>',f==='huDur'?`#ifdef PIANO
 diffuseColor.rgb=huDur(diffuseColor.rgb,${P},1./gl_FragCoord.w,${gr},${mc},1.);
 #else
 diffuseColor.rgb=huDur(diffuseColor.rgb,${P},1./gl_FragCoord.w,${gr},${mc},0.);
 #endif
 #include <alphatest_fragment>`:` diffuseColor.rgb=${f}(diffuseColor.rgb,${P},1./gl_FragCoord.w,${mc});\n#include <alphatest_fragment>`)}
/* ---- las baldosas ---- */
const hulK=(x,z)=>(x+1024)*2048+z+1024;
function hulNueva(tx,tz){if(HUL.T.size>=HUL.max){/* llena (no debería pasar): se va la que hace más que nadie toca, lejos de la cámara */let w=null,b=1e18;for(const[k,t]of HUL.T){const f=t.f+(t.yo?1e9:0);/* las que pisó el jugador se van últimas: son las que va a buscar en la otra vuelta */if(f<b&&Math.hypot((t.x+.5)*HUL.m-cam.position.x,(t.z+.5)*HUL.m-cam.position.z)>200){b=f;w=k}}if(w===null)return null;HUL.T.delete(w)}
 const m=[];for(let l=0;l<8;l++)m.push(new Uint8Array((128>>l)*(128>>l)*2));const t={x:tx,z:tz,m,a:128,b:-1,f:HUL.f};HUL.T.set(hulK(tx,tz),t);return t}
/* un tramo de rueda, de (x0,z0) a (x1,z1), de ancho w. A y B: qué fracción de lo que falta hasta su tope se suma en esta pasada; por eso crece con cada una y nunca se pasa.
   lo: en la leca, cuánto lomo queda a cada lado */
function hulPinta(x0,z0,x1,z1,w,A,ta,B,tb,lo=0){const P=HUL.px,L=Math.hypot(x1-x0,z1-z0);if(L<1e-3||L>30)return;const dx=(x1-x0)/L,dz=(z1-z0)/L,n=Math.ceil(L/1.2),s=L/n,r=w/2+P*.5,an=w*.55,Q=r+(lo?an:0),TA=ta*255,TB=tb*255;
 for(let q=0;q<n;q++){const ax=x0+dx*s*q,az=z0+dz*s*q,bx=ax+dx*s,bz=az+dz*s,g0=Math.floor((Math.min(ax,bx)-Q)/P),g1=Math.floor((Math.max(ax,bx)+Q)/P),h0=Math.floor((Math.min(az,bz)-Q)/P),h1=Math.floor((Math.max(az,bz)+Q)/P);
  for(let gz=h0;gz<=h1;gz++){const z=(gz+.5)*P-az,tz=gz>>7,ro=gz&127;let T=null,tk=1e9;for(let gx=g0;gx<=g1;gx++){const x=(gx+.5)*P-ax,l=x*dx+z*dz;if(l<0||l>=s)continue;const d=Math.abs(z*dx-x*dz);if(d>=Q)continue;
    const tx=gx>>7;if(tx!==tk){tk=tx;T=HUL.T.get(hulK(tx,tz))||hulNueva(tx,tz);if(T){T.f=HUL.f;if(HUL.yo)T.yo=1;if(ro<T.a)T.a=ro;if(ro>T.b)T.b=ro}}if(!T)continue;const D=T.m[0],o=(ro*128+(gx&127))*2,c=Math.min(1,(r-d)/P);
    if(c>0){if(A&&D[o]<TA)D[o]=Math.min(TA,D[o]+(TA-D[o])*A*c+rnd());if(lo)D[o+1]*=1-.75*c;else if(B&&D[o+1]<TB)D[o+1]=Math.min(TB,D[o+1]+(TB-D[o+1])*B*c+rnd())}
    else if(lo&&D[o]<90){const v=lo*255*(1-Math.abs((d-r)/an*2-.8));if(v>D[o+1])D[o+1]=v}}}}}
// mapa vacío: lo que hubiera en la placa ya no vale, así que se vuelve a subir o se borra en el próximo cuadro
const hulVacia=()=>{HUL.T.clear();HUL.cx=0;if(HUL.sl)for(let i=0;i<HUL.sl.length;i++)if(HUL.sl[i])HUL.sl[i]=-1;for(const k of karts)k.hu=null},hulLimpia=()=>{HUL.T0=null;HUL.de=null;hulVacia()},
 /* la repetición empieza con el piso limpio y las huellas aparecen cuando el auto pasa, no antes. Al salir vuelve el mapa de la carrera */
 hulAparta=()=>{if(HUL.T0)return;const t=HUL.T;HUL.T=new Map();hulVacia();HUL.T0=t},hulVuelve=()=>{if(!HUL.T0)return;const t=HUL.T0;hulVacia();HUL.T=t;HUL.T0=null};
/* ---- por cuadro y por auto ---- */
// qué hay debajo de una rueda que está a d metros del eje: 0 asfalto, 1 piano, 2 pasto, 3 leca
function hulEn(i,d){const T=trk,a=Math.abs(d),q=d>0?0:1;if(a<=T.kin)return 0;if(T.kerb[i]&&a<T.kout&&!(T.kpx[i]&&d*T.pit.s>0))return 1;
 if(T.pit&&d*T.pit.s>0){const P=T.pit,r=P.road(i);if(r&&a<r-.3&&(!(i>=T.N-P.n||i<P.nf)||a>P.wo+.4))return 0}return a>T.esc.g0[q][i]&&a<T.esc.g1[q][i]+.4?3:a<T.esc.a[q][i]?0:2}
function hulPaso(k){if(S.set.q>2||!trk)return;HUL.yo=k===player;const V=Math.hypot(k.vx,k.vz),T=k.T,F=T.type!=='kart';let H=k.hu;if(!H)H=k.hu={x:[0,0,0,0],z:[0,0,0,0],t:[0,0,0,0],s:[0,0,0,0],on:0};
 if(k.pitPh||k.qY>.07||Math.abs(k.qR||0)>.6){H.on=0;H.s.fill(0);return}if(V<.35){H.quieto=1;return}
 const cerca=Math.abs(k.d)+T.fx+1.2>trk.kin,suc=H.t[0]+H.t[1]+H.t[2]+H.t[3]>.02,hb=k.h+(k.yOI??k.yO??0),s=Math.sin(hb),c=Math.cos(hb),i0=k.idx,nx=trk.nx[i0],nz=trk.nz[i0];
 const sl=k.slip||0,blq=!k.tro&&k.rue&&k.rue.lt>0&&k.lock,des=k.tro||k.tv||k.slT>0&&sl>2.5||sl>5,ag=cliAgK(k),cr=Math.abs(k.vx*s+k.vz*c)/V,se=Math.sqrt(Math.max(0,1-cr*cr)),yo=k===player,ca=Math.min(2,Math.abs(k.aY||0)/11);
 for(let i=0;i<4;i++){const dl=i<2,lx=(i&1?-1:1)*(dl?T.fx:T.rx||T.fx),lz=dl?T.fz:T.rz,ox=c*lx+s*lz,oz=-s*lx+c*lz,x=k.x+ox,z=k.z+oz,X=H.x[i],Z=H.z[i],L=Math.hypot(x-X,z-Z);
  const e=cerca?hulEn(i0,k.d+ox*nx+oz*nz):0;H.s[i]=e;if(!H.on||L>12){H.x[i]=x;H.z[i]=z;continue}if(L<.10)continue;H.x[i]=x;H.z[i]=z;
  if(!e&&!suc)continue;const tw=F?(dl?T.twF:T.twR)*.94:dl?.118:.19,w=tw*cr+(F?.34:.18)*se,/* la de tracción que patina al querer salir */pat=!dl&&k.thr>.45&&V<9,lk=blq&&(F||CATS[k.ci].fbrk?dl:!dl),ar=des||lk||pat;
  if(e===2){hulPinta(X,Z,x,z,w,F?.36:.26,1,ar?(F?.42:.30)*(pat?.7:1)+.2*ag:(F?.20:.10)+(F?.14:.09)*ag,1);H.t[i]=Math.min(1,H.t[i]+L*(ar?.22:.10+.12*ag))}
  else if(e===3){hulPinta(X,Z,x,z,w*1.12,ar?.95:F?.72:.5,ar?1:F?.86:.6,0,0,ar?.95:F?.70:.42);H.t[i]=Math.min(.85,H.t[i]+L*.2)}
  else{const t=H.t[i];/* piano: la pasada de un rival cuenta como una sola; la del jugador se tiene que ver cuando vuelve a pasar */const g=e===1&&ag<.35?(ar?.34:yo?.10+.10*ca:.006+.010*ca):0;
   if(g||t>.03)hulPinta(X,Z,x,z,tw*(e?.92:.86),g,ar?.95:.80,t>.03?t*.55:0,.95);H.t[i]=t>.03?t*Math.exp(-L/(ag>.3?22:13)):0}}
 H.on=1}
// una marca de goma del anillo que se va a pisar con otra nueva: antes de perderse, pasa al mapa
function hulGoma(x0,z0,x1,z1,w,a){if(a>.05){const y=HUL.yo;HUL.yo=false;hulPinta(x0,z0,x1,z1,w,Math.min(.75,a),.85,0,0);HUL.yo=y}}
/* ---- a la placa ---- */
function hulTex(){if(HUL.tx)return;const N=HUL.n*HUL.W,t=HUL.tx=new THREE.DataTexture(null,N,N,THREE.LuminanceAlphaFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=false;t.unpackAlignment=1;
 t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());for(let w=N;w>=1;w>>=1)t.mipmaps.push({data:null,width:w,height:w});t.needsUpdate=true;HUL.u.tHuM.value=t;HUL.sl=new Int32Array(HUL.W*HUL.W);HUL.cero=[];for(let l=0;l<8;l++)HUL.cero.push(new Uint8Array((128>>l)*(128>>l)*2))}
function hulMip(T){for(let l=1;l<8;l++){const w=128>>l,D=T.m[l],U=T.m[l-1],p=w*2,y1=T.b>>l;for(let y=T.a>>l;y<=y1;y++)for(let x=0;x<w;x++){const o=(y*w+x)*2,a=(y*2*p+x*2)*2,b=a+p*2;D[o]=(U[a]+U[a+2]+U[b]+U[b+2]+2)>>2;D[o+1]=(U[a+1]+U[a+3]+U[b+1]+U[b+3]+2)>>2}}}
function hulSube(M,tx,tz,a,b){const W=HUL.W,sx=(tx%W+W)%W,sz=(tz%W+W)%W;for(let l=0;l<8;l++){const w=128>>l,y0=a>>l,y1=b>>l;HUL.src.image={width:w,height:y1-y0+1,data:M[l].subarray(y0*w*2,(y1+1)*w*2)};HUL.po.x=sx*w;HUL.po.y=sz*w+y0;R.copyTextureToTexture(HUL.po,HUL.src,HUL.tx,l)}}
function hulCuadro(){HUL.f++;if(RUE.ag)RUE.ag.value=trk&&CLI.on?clamp(CLI.ag*1.5,0,1):0;const u=HUL.u,U=u.uHuV.value;u.uHuD.value.z=trk&&CLI.on?clamp(CLI.ag*1.4,0,1):0;if(!trk||S.set.q>2||!HUL.T.size){U.w=0;return}hulTex();const W=HUL.W,m=HUL.m,e=cam.matrixWorld.elements,f=Math.hypot(e[8],e[10])||1,fx=-e[8]/f,fz=-e[10]/f,/* el centro de lo visible: 46 m adelante; con la cámara lejos y la lente cerrada (repetición, televisión), donde la mirada toca el piso */D=cam.fov<32&&e[9]>.004?clamp((cam.position.y-trk.E(cam.position.x,cam.position.z))*f/e[9],46,130):46,cx=cam.position.x+fx*D,cz=cam.position.z+fz*D,X=Math.floor(cx/m-W/2+.5),Z=Math.floor(cz/m-W/2+.5);
 let nu=0;const sa=!HUL.cx||Math.hypot(cx-HUL.cx,cz-HUL.cz)>12,to=sa?W*W:24;/* girando la cámara entran muchas baldosas juntas: si quedan para después, se ve un instante la huella de otro lugar */HUL.cx=cx;HUL.cz=cz;
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){const tx=X+i,tz=Z+j,q=((tz%W+W)%W)*W+(tx%W+W)%W,k=hulK(tx,tz),T=HUL.T.get(k),h=HUL.sl[q];
  if(!T){if(h&&nu<to){hulSube(HUL.cero,tx,tz,0,127);HUL.sl[q]=0;nu++}continue}if(h!==k){if(nu>=to)continue;if(T.b>=0){hulMip(T)}hulSube(T.m,tx,tz,0,127);T.a=128;T.b=-1;HUL.sl[q]=k;nu++}else if(T.b>=0){hulMip(T);hulSube(T.m,tx,tz,T.a,T.b);T.a=128;T.b=-1}}
 U.set(cx,cz,1/(W*m),(W/2-1)*m-1);
 /* la luz: con sol alto el surco casi no hace sombra; rasante, mucha. Nublado o de noche, la justa para que se lea */const nb=trk.tod===3?1:clamp(CLI.on?CLI.u.nu.value:SKY.k==='nublado'?1:0,0,1),y=clamp(SUND.y,.12,1),g=Math.hypot(SUND.x,SUND.z)||1,T=trk;let i=RFL.T===trk?RFL.i%T.N:player?player.idx:0;
 u.uHuL.value.set(SUND.x/g,SUND.z/g,clamp(.55+.42*Math.sqrt(1-y*y)/y,.55,1.5)*(1-nb)+.42*nb,.5+.5*clamp(fx*T.tx[i]+fz*T.tz[i],-1,1));u.uHuD.value.x=Math.tan(cam.fov*.0087266)/.4663;
 if(HUL.de!==trk){HUL.de=trk;const p=PASQ[HUL.id]||[.5,1,.42];u.uHuT.value.copy(C(T.night?0x86795f:0xb9ab92)).lerp(C(0xe8d2ae),T.night?0:p[2]*.8).multiplyScalar(.33)}}
