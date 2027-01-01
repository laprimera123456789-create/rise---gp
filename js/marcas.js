/* ================= marcas de goma en el piso =================
   Cómo se ven de verdad y de dónde sale cada cosa:
   - la goma no pinta: tiñe primero la punta de las piedras. Por eso la marca oscurece el asfalto (lo multiplica) y el grano se sigue viendo a través
   - rueda clavada: del ancho de lo que apoya la goma, con los hombros más oscuros que el centro y estrías a lo largo. Arranca clara y se oscurece en 1 a 3 m
   - auto cruzado: estrías oblicuas, paralelas al eje de la rueda, y una marca más ancha cuanto más de costado va
   - la largada y la salida de boxes dejan dos marcas cortas de las ruedas de atrás; una goma sin aire, dos hilos finos: los del flanco
   - con agua no marca. En tierra o leca no es goma: es el surco, con el color del suelo
   La goma de la trazada (desgaste.js) además crece vuelta a vuelta y la lluvia la lava: marPista.
   Un solo lote de tramos en anillo; solo sube a la placa lo que cambió en el cuadro */
const MAR={m:null,n:0,max:5400,i:0,lo:0,hi:0};
function marArma(){if(MAR.m)return;const M=MAR.max,g=new THREE.BufferGeometry(),ix=new Uint16Array(M*6),A=(n,z)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(M*4*z),z).setUsage(THREE.DynamicDrawUsage));for(let i=0;i<M;i++)ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);
 A('position',3);A('aM',4);A('aC',4);g.setIndex(new THREE.BufferAttribute(ix,1));g.setDrawRange(0,0);
 MAR.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:{tN:{value:texMacro},uW:{value:0},uQ:{value:1}},
  vertexShader:`attribute vec4 aM,aC;varying vec4 vM,vC;varying vec3 vP;void main(){vM=aM;vC=aC;vec4 q=modelViewMatrix*vec4(position,1.);vP=vec3(position.xz,-q.z);gl_Position=projectionMatrix*q;}`,
  /* vM: u de borde a borde (-1..1), largo y ancho en metros, 1 = suelo suelto · vC: cobertura, inclinación de las estrías, cuánto va de costado (-1: goma sin aire), 1 = leca */
  fragmentShader:`uniform sampler2D tN;uniform float uW,uQ;varying vec4 vM,vC;varying vec3 vP;
float h(float x){return fract(sin(x*127.1+3.7)*43758.5453);}float n(float x){float i=floor(x),f=x-i;return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
void main(){float c=vC.x;if(c<.004)discard;float u=vM.x,l=vM.y,x=u*vM.z*.5,au=abs(u),cer=1.-smoothstep(9.,38.,vP.z),tp=max(0.,vC.z);
 float f1=1.-smoothstep(4.,11.,vP.z),f2=1.-smoothstep(8.,21.,vP.z),lar=mix(.5,n(x*150.+7.),f1)*.65+mix(.5,n(x*46.+l*.35),f2)*.35,obl=mix(.5,n((l-x*vC.y)*44.),f1)*.6+mix(.5,n((l-x*vC.y)*17.+4.),f2)*.4/* lejos las estrías ya no entran en un punto de la pantalla: quedan en su promedio, sin dibujar una cadena */,es=mix(lar,obl,tp);
 float bo=1.-smoothstep(.80-.10*n(l*5.3),1.-.06*n(l*17.+u*2.),au),ho=mix(mix(.66,1.08,smoothstep(.22,.86,au)),1.,tp);if(vC.z<-.5)ho=smoothstep(.60,.80,au)*1.25;
 float pa=.70+.46*n(l*1.7+1.3)+.20*(n(l*6.1)-.5),a=c*bo*ho*pa*mix(1.,.30+1.36*es,.35+.45*cer);
 // el grano: primero las puntas; con mucha goma se llenan también los huecos
 float g=texture2D(tN,vP.xy*2.3).r*.6+texture2D(tN,vP.xy*.71+.4).r*.4;a*=mix(1.,smoothstep(.18,.74,g+a*.75),cer*.72);
 a=clamp(a,0.,1.)*(1.-smoothstep(170.,300.,vP.z));float A=mix(a*.60*(1.-.7*uW),min(.8,a*1.15),vM.w);gl_FragColor=vec4(mix(vec3(.43,.385,.30),vec3(.665,.615,.535),vC.w)*(.82+.3*g)*uQ*A*vM.w,A);}`}));
 MAR.m.frustumCulled=false;MAR.m.renderOrder=1;MAR.m.userData.keep=true;scene.add(MAR.m)}
function marLimpia(){if(HUL.T0)hulVacia();MAR.n=MAR.i=0;MAR.lo=MAR.hi=0;if(MAR.m)MAR.m.geometry.setDrawRange(0,0);for(const k of karts)k.mar=null}
function marTramo(p,x,z,y,dx,dz,w,a,sk,tp,su,le){const g=MAR.m.geometry,P=g.attributes.position,K=g.attributes.aC,U=g.attributes.aM,i=MAR.i,l=p.l||0,l1=l+Math.hypot(x-p.x,z-p.z),o=i*12,q=i*16,A=P.array,B=K.array,D=U.array,nx=-dz*w/2,nz=dx*w/2;
 /* el anillo dio la vuelta: la marca que se va a pisar pasa al mapa de huellas y no se pierde */if(MAR.n===MAR.max&&state!=='replay')hulGoma((A[o]+A[o+3])/2,(A[o+2]+A[o+5])/2,(A[o+6]+A[o+9])/2,(A[o+8]+A[o+11])/2,D[q+2],(B[q]+B[q+8])/2);
 A.set([p.x+p.nx,p.y,p.z+p.nz,p.x-p.nx,p.y,p.z-p.nz,x+nx,y,z+nz,x-nx,y,z-nz],o);for(let j=0;j<4;j++){const e=q+j*4,b=j<2;D[e]=j&1?1:-1;D[e+1]=b?l:l1;D[e+2]=b?p.w:w;D[e+3]=su;B[e]=b?p.a:a;B[e+1]=b?p.sk:sk;B[e+2]=b&&tp>=0?p.tp:tp;B[e+3]=le}
 p.l=l1>400?l1-400:l1;MAR.i=(i+1)%MAR.max;MAR.n=Math.min(MAR.max,MAR.n+1);g.setDrawRange(0,MAR.n*6);
 /* qué parte hay que subir: desde el primer tramo nuevo hasta este. Si el anillo dio la vuelta, todo */if(P.updateRange.count<0||MAR.lo===MAR.hi){MAR.lo=i;MAR.hi=i+1}else if(i>=MAR.lo)MAR.hi=i+1;else{MAR.lo=0;MAR.hi=MAR.max}
 for(const[t,s]of[[P,12],[K,16],[U,16]]){t.updateRange.offset=MAR.lo*s;t.updateRange.count=(MAR.hi-MAR.lo)*s;t.needsUpdate=true}
 p.x=x;p.y=y;p.z=z;p.nx=nx;p.nz=nz;p.a=a;p.w=w;p.sk=sk;p.tp=tp;p.dx=dx;p.dz=dz;p.su=su;p.le=le}
// donde la rueda deja de arrastrar, la marca se aclara en vez de cortarse derecha
function marFin(k,i){const p=k.mar&&k.mar[i];if(!p)return;k.mar[i]=null;if(p.a>.02&&p.dx!==undefined){const d=.3+.9*p.a,x=p.x+p.dx*d,z=p.z+p.dz*d;marTramo(p,x,z,pisoK(k,x,z)+.012,p.dx,p.dz,p.w*.92,0,p.sk,p.tp,p.su,p.le)}}
const marCierra=k=>{if(k.mar){for(let i=0;i<4;i++)marFin(k,i);k.mar=null}};
/* la trazada junta goma: verde al principio, cargada al final. La lluvia la lava y no vuelve hasta que se seca */
function marPista(){const z=DSG.u.p.value;if(!(DSG.b0>0)||MAR.lp&&Math.abs(raceT-MAR.lp)<.5)return;const dt=MAR.lp?clamp(raceT-MAR.lp,0,2):0;MAR.lp=raceT;if(DSG.bt!==trk){DSG.bt=trk;DSG.la=0}
 const c=RC&&RC.dmg?clamp(karts.reduce((s,k)=>s+Math.max(0,k.prog||0),0)/karts.length/(trk.N*Math.max(1,laps)),0,1):.5,ag=CLI.on?CLI.ag:0;DSG.la=clamp((DSG.la||0)+(ag>.25?ag*dt/70:-dt/240),0,1);z.z=DSG.b0*(.70+.46*c)*(1-.5*DSG.la)}
// una vez por cuadro y por auto
function chqFx(k){if(k===player)marPista();const V=Math.hypot(k.vx,k.vz),T=k.T,F=T.type!=='kart',blq=!k.tro&&k.rue&&k.rue.lt>0&&k.lock,sl=k.slip||0,des=!k.pitPh&&(k.tro||k.slT>0&&sl>3||k.tv&&sl>3),
  /* patinada al arrancar: en la largada y al salir del box */lar=F&&V>.6&&V<15&&(state==='race'&&raceT<6||k.pitPh===4),pin=k.pch&&k.pch.d>.3&&V>8&&!k.pitPh;
 if(!(blq&&!k.pitPh||des||lar||pin)||V<.6||(cam.position.x-k.x)**2+(cam.position.z-k.z)**2>90000){if(k.mar)marCierra(k);return}
 const hb=k.h+(k.yOI??k.yO??0),s=Math.sin(hb),c=Math.cos(hb),dx=k.vx/V,dz=k.vz/V,tr=k.off&&!k.asf,ag=cliAgK(k),cr=Math.abs(dx*s+dz*c),se=Math.sqrt(Math.max(0,1-cr*cr)),lt=dx*c-dz*s,tp=sstep(.12,.62,se),sk=clamp(se/Math.max(.05,cr),0,2.6)*(lt*(dx*s+dz*c)<0?-1:1);
 if(S.set.q<3&&ag<=.3){marArma();const M=MAR.m.material.uniforms;M.uW.value=CLI.on?CLI.ag:0;M.uQ.value=trk.night?.5:trk.crep?.62:1-.3*CLI.u.nu.value;if(!k.mar)k.mar=[null,null,null,null];
  for(let i=0;i<4;i++){const dl=i<2;let a=0,t=tp;if(k.hu&&k.hu.s[i]>1){/* en el pasto y la leca el rastro lo lleva huellas.js */marFin(k,i);continue}
   if(blq&&(F||CATS[k.ci].fbrk?dl&&i===k.rue.ls:!dl)){a=.80;t=0}else if(des&&!(k.tv&&dl))a=(k.tro?.42+.30*Math.min(1,V/30):.62*clamp((sl-2.2)/6,.25,1))*clamp((V-1.5)/6,.3,1);
   else if(lar&&!dl&&!tr){a=.62*(1-V/15)*(.4+.6*((k.bx*7+i*3+3)*.618%1));t=0}else if(pin&&i===k.pch.w){a=.34;t=-1}
   if(a<=0){marFin(k,i);continue}
   const lx=(i&1?-1:1)*(dl?T.fx:T.rx||T.fx),lz=dl?T.fz:T.rz,x=k.x+c*lx+s*lz,z=k.z-s*lx+c*lz,p=k.mar[i],tw=F?(dl?T.twF:T.twR)*.94:dl?.118:.19,w=tw*cr+(F?.30:.16)*se;
   if(!p){k.mar[i]={x,z,y:pisoK(k,x,z)+.012,nx:-dz*w/2,nz:dx*w/2,a:0,w,sk,tp:Math.max(0,t),l:(i*37+k.x)%50+50};continue}const d2=(x-p.x)**2+(z-p.z)**2,m=t<0?2.2:V>26?.6:.34;if(d2<m*m)continue;if(d2>49){k.mar[i]=null;continue}
   marTramo(p,x,z,pisoK(k,x,z)+.012,dx,dz,w,p.a+(a-p.a)*Math.min(1,Math.sqrt(d2)/(a>p.a?1.7:1)),sk,t,0,0)}}else if(k.mar)marCierra(k);
 // humo de goma en seco; tierra o pasto afuera
 if(k.pitPh||!des)return;if(k.tro||k.tv||k.slip>4){const n=k.tro?(V>18?3:2):1;for(let j=0;j<n;j++){if(rnd()>(tr?.7:ag>.3?.12:.85))continue;const lx=(rnd()<.5?1:-1)*(T.rx||T.fx),lz=rnd()<.72?T.rz:T.fz,x=k.x+c*lx+s*lz,z=k.z-s*lx+c*lz;emit(x,z,k.gv?0xc9b07a:tr?0x8f7f58:0xe2e2e2,(F?1.5:.9)+rnd()*(k.tro?1.1:.4),pisoK(k,x,z))}}}
