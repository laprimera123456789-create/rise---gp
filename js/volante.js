'use strict';
/* ================= volante de fórmula =================
   Cara impresa (tex/volante.webp: leyendas propias, marco de la pantalla y sombra de contacto) proyectada de frente sobre las piezas del
   volante; carbono sarga 2x2; leds de cambio, leds de aviso y pantalla armados con cuadritos de un solo atlas: un dibujo por cuadro y
   ningún lienzo que se vuelva a subir a la placa mientras se corre. Lo que muestra es lo que pasa en la carrera, nada inventado. */
const VOL={x0:.1422,w:.2844,y0:.0982,h:.1778,t:null,p:null,at:{},m:{},u:{value:null},c:null};
function volTx(){if(VOL.t)return VOL.t;VOL.p=new Promise(r=>{VOL.t=new THREE.TextureLoader().load('tex/volante.webp',()=>r(),undefined,()=>r())});VOL.t.flipY=false;VOL.t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());VOL.u.value=VOL.t;return VOL.t}
// proyecta la gráfica sobre lo que mira al conductor; el resto lleva su sombra en el color por vértice
function volImp(m){volTx();m.vertexColors=true;m.onBeforeCompile=s=>{s.uniforms.uVo=VOL.u;
  s.vertexShader='varying vec3 vVo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvVo=vec3((.1422-position.x)/.2844,(.0982-position.y)/.1778,normal.z);');
  s.fragmentShader='uniform sampler2D uVo;varying vec3 vVo;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec4 vo=texture2D(uVo,vVo.xy,-.5);vo.a*=smoothstep(-.25,-.5,vVo.z);diffuseColor.rgb=mix(diffuseColor.rgb,pow(vo.rgb,vec3(2.2)),vo.a);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.5,vo.a*.7);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,geometryNormal,vo.a));')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.3;')};/* con el sol bajo de atrás el carbono brillaba dorado */
 m.customProgramCacheKey=()=>'vol';return m}
// sarga 2x2 de 2 mm por mecha: color y relieve de las mechas que cruzan por arriba y por abajo
function volCarb(){if(VOL.c)return VOL.c;const n=128,C=new Uint8Array(n*n*4),N=new Uint8Array(n*n*4),h=(x,y)=>{x=(x+n)%n;y=(y+n)%n;const i=x>>4,j=y>>4,o=(i+j)&3,w=o<2,u=((w?x:y)&15)/16+1/32-.5,t=(w?o:o-2)+(((w?y:x)&15)+.5)/16;return[Math.cos(u*2.7)*.7+Math.sin(Math.PI*Math.min(t,2)/2)*.75,w]},r=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=(y*n+x)*4,[,w]=h(x,y),dx=(h(x+1,y)[0]-h(x-1,y)[0])*.9,dy=(h(x,y+1)[0]-h(x,y-1)[0])*.9,l=Math.hypot(dx,dy,1),v=(w?27:20)+r((w?x:y)+(w?0:400))*6;C[q]=v;C[q+1]=v+1;C[q+2]=v+3;N[q]=127.5-dx/l*127.5;N[q+1]=127.5-dy/l*127.5;N[q+2]=127.5+127.5/l;C[q+3]=N[q+3]=255}
 const T=(d,e)=>{const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(e)t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t};
 return VOL.c={map:T(C,1),normalMap:T(N)}}

/* ---------- atlas: fondo fijo de la pantalla, letras y luces (se arma una vez por idioma) ---------- */
const VA={W:1024,H:832,k:1.4,w:480,h:260};
function volAtlas(){const id=LANG+(S.set.unit?1:0);if(VOL.at[id])return VOL.at[id];for(const q in VOL.at){VOL.at[q].t.dispose();delete VOL.at[q]}const c=document.createElement('canvas');c.width=VA.W;c.height=VA.H;const g=c.getContext('2d'),G={},k=VA.k;let X=2,Y=2,rh=0;
 const put=(id,w,h,fn)=>{w=Math.ceil(w);h=Math.ceil(h);if(X+w+4>VA.W){X=2;Y+=rh+4;rh=0}g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,w,h);g.clip();fn(w,h);g.restore();G[id]=[X/VA.W,Y/VA.H,(X+w)/VA.W,(Y+h)/VA.H];X+=w+4;rh=Math.max(rh,h)},
  font=(cap,wt=700)=>{g.font=wt+' 100px RiseD, sans-serif';const a=g.measureText('H').actualBoundingBoxAscent||70;g.font=wt+' '+(100*cap/a).toFixed(1)+'px RiseD, sans-serif'};
 const set=(id,s,cap,k)=>{const px=cap*k,wt=700;font(px,wt);let ad=0;for(const ch of'0123456789')ad=Math.max(ad,g.measureText(ch).width);const p=Math.ceil(px*.12)+2;G['_'+id]={cap,a:{},p:p/k};
   for(const ch of s){const w0=g.measureText(ch).width,w=ch==='1'?(ad+w0)/2:/[0-9]/.test(ch)?ad:w0;/* el 1 es angosto: con el ancho de los demás quedaría suelto */put(id+ch,w+2*p,px+2*p,(W,H)=>{font(px,wt);g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillText(ch,W/2,H-p)});G['_'+id].a[ch]=w/k}};
 set('G','RN12345678',106,.92);set('M','0123456789%',46,k);set('S','0123456789:.+-/PLV',21,k);
 const word=(id,s,cap)=>{font(cap*k,700);const w=g.measureText(s).width,p=4,ex=/[ÁÉÍÓÚÜÑ]/.test(s)?Math.ceil(cap*k*.34):0;/* lugar para la tilde */put('w'+id,w+2*p,cap*k+2*p+ex,(W,H)=>{font(cap*k,700);g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillText(s,W/2,H-p)});G['w'+id].push((w+2*p)/k,cap+(2*p+ex)/k,ex/k)};
 word('drs','DRS',24);word('vsc','VSC',24);word('pit',L({es:'LÍMITE DE BOXES',en:'PIT LIMITER',pt:'LIMITE DOS BOXES',it:'LIMITE BOX',fr:'LIMITEUR',de:'LIMITER'}),34);word('box','BOX',24);word('ok','OK',24);
 X=VA.W;
 // fondo: columnas, marco de la marcha y rótulos
 put('bg',VA.w*k,VA.h*k,()=>{g.scale(k,k);g.fillStyle='#06070a';g.fillRect(0,0,480,260);g.fillStyle='#14171d';g.fillRect(0,0,480,38);g.fillStyle='#ff3b24';g.fillRect(0,38,480,2);
  const b=(x,y,w,h,f,s)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,7):g.rect(x,y,w,h);g.fillStyle=f;g.fill();if(s){g.strokeStyle=s;g.lineWidth=2;g.stroke()}},t=(s,x,y,cap,al,col)=>{font(cap,600);g.textAlign=al;g.textBaseline='alphabetic';g.fillStyle=col||'#8e96a3';g.fillText(s,x,y)};
  b(184,50,112,140,'#0e1116','#39414d');b(8,140,168,50,'#0e1116');b(304,140,168,50,'#0e1116');
  t(S.set.unit?'MPH':'KM/H',92,128,11,'center');t(L({es:'GOMAS',en:'TYRES',pt:'PNEUS',it:'GOMME',fr:'PNEUS',de:'REIFEN'}),388,128,11,'center');t(L({es:'ÚLTIMA',en:'LAST',pt:'ÚLTIMA',it:'ULTIMO',fr:'DERNIER',de:'LETZTE'}),18,159,10,'left');t(L({es:'DIFERENCIA',en:'GAP',pt:'DIFERENÇA',it:'DISTACCO',fr:'ÉCART',de:'ABSTAND'}),314,159,10,'left');
  t(L({es:'FRENO',en:'BRAKE',pt:'FREIO',it:'FRENO',fr:'FREIN',de:'BREMSE'}),8,216,10,'left');t(L({es:'ACELERADOR',en:'THROTTLE',pt:'ACELERADOR',it:'GAS',fr:'GAZ',de:'GAS'}),472,216,10,'right');b(8,224,168,14,'#171b21');b(304,224,168,14,'#171b21');b(184,202,112,46,'#0e1116','#2a3038');
  const q=g.createLinearGradient(0,0,300,260);q.addColorStop(0,'rgba(255,255,255,.07)');q.addColorStop(.5,'rgba(255,255,255,.02)');q.addColorStop(.51,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,480,260)});
 put('wh',12,12,(w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h)});
 const rad=(id,n,st)=>put(id,n,n,()=>{const q=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);st.forEach(([a,o])=>q.addColorStop(a,`rgba(255,255,255,${o})`));g.fillStyle=q;g.fillRect(0,0,n,n)});
 rad('led',48,[[0,1],[.78,1],[.93,.0],[1,0]]);rad('core',48,[[0,1],[.35,.85],[1,0]]);rad('glow',96,[[0,.75],[.22,.5],[.5,.16],[.8,.03],[1,0]]);
 {const w=G.wh,e=3/VA.W,f=3/VA.H;G.wh=[w[0]+e,w[1]+f,w[2]-e,w[3]-f]}
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.premultiplyAlpha=true;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
 const m=new THREE.MeshBasicMaterial({map:t,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,fog:false,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 tq=texture2D(map,vUv,-.6);tq.rgb/=max(tq.a,.004);diffuseColor*=mapTexelToLinear(tq);')};m.customProgramCacheKey=()=>'volp';
 return VOL.at[id]={G,t,m}}
const VC={w:C(0xf4f5f7),g:C(0x33e07a),y:C(0xffc92e),r:C(0xff3b24),b:C(0x4f8bff),v:C(0xb05cff),d:C(0x8e96a3),k:C(0x050608),off:C(0x23272d),pb:C(0x3d5bff)};
/* pantalla + leds. sc = {w,h,p}: tamaño y centro de la pantalla en el marco del volante; ld = {y,z,x,dx} de la fila de 15 y sd = lista de los de aviso */
function volPanel(sc,ld,sd){let A=volAtlas();const N=190,g=new THREE.BufferGeometry(),P=new Float32Array(N*12),U=new Float32Array(N*8),K=new Float32Array(N*12),I=new Uint16Array(N*6);
 for(let i=0;i<N;i++){const a=i*4;I.set([a,a+1,a+2,a,a+2,a+3],i*6)}const at=(n,v,s)=>{const b=new THREE.BufferAttribute(v,s);b.usage=THREE.DynamicDrawUsage;g.setAttribute(n,b);return b};
 const bp=at('position',P,3),bu=at('uv',U,2),bk=at('color',K,3);g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(sc.p.clone(),.12);const o=new THREE.Mesh(g,A.m);o.renderOrder=2;o.castShadow=o.receiveShadow=false;
 let n=0;const s=sc.w/VA.w,sy=sc.h/VA.h,
  // cuadrito en metros: centro x,y (x crece hacia la izquierda del conductor), medio ancho y medio alto
  q=(id,x,y,hw,hh,z,c)=>{if(n>=N)return;const u=A.G[id],a=n*12,b=n*8;P[a]=P[a+9]=x+hw;P[a+3]=P[a+6]=x-hw;P[a+1]=P[a+4]=y+hh;P[a+7]=P[a+10]=y-hh;P[a+2]=P[a+5]=P[a+8]=P[a+11]=z;U[b]=U[b+6]=u[0];U[b+2]=U[b+4]=u[2];U[b+1]=U[b+3]=u[1];U[b+5]=U[b+7]=u[3];for(let i=0;i<12;i+=3){K[a+i]=c.r;K[a+i+1]=c.g;K[a+i+2]=c.b}n++},
  // en unidades de la pantalla (480x260, origen arriba a la izquierda del conductor)
  r=(id,x,y,w,h,c)=>q(id,sc.p.x+(240-x-w/2)*s,sc.p.y+(130-y-h/2)*sy,w*s/2,h*sy/2,sc.p.z,c),
  t=(k,str,x,y,cap,c,al)=>{const F=A.G['_'+k],e=cap/F.cap,p=F.p*e;let w=0;for(const ch of str)w+=(F.a[ch]||0)*e;x-=al==='c'?w/2:al==='r'?w:0;for(const ch of str){const a=(F.a[ch]||0)*e;if(F.a[ch])r(k+ch,x-p,y-cap-p,a+2*p,cap+2*p,c);x+=a}},
  w=(id,x,y,c,e=1)=>{const G=A.G['w'+id];r('w'+id,x-G[4]*e/2,y-(G[5]+G[6])*e/2,G[4]*e,G[5]*e,c)},
  led=(x,y,z,on,c,R=.0021)=>{q('led',x,y,R,R,z,on?c:VC.off);if(on){q('core',x,y,R*.72,R*.72,z-1e-4,VC.w);q('glow',x,y,R*3.6,R*3.6,z-.0026,c)}};
 return{o,at(){const B=volAtlas();if(B!==A){A=B;o.material=B.m;this.k0=''}},r0:(x,y,hw,hh,z)=>q('wh',x,y,hw,hh,z,VC.k),begin(){n=0},end(){g.setDrawRange(0,n*6);bp.needsUpdate=bu.needsUpdate=bk.needsUpdate=true},r,t,w,led,ld,sd}}
const VS={key:'',pos:1,n:1,gap:'',pt:0};
// qué se ve ahora: marcha, velocidad, vuelta, posición, tiempos, gomas, freno y acelerador, y los avisos (límite de boxes, VSC, DRS)
function volPos(k,now){if(now-VS.pt>400||VS.pt>now){VS.pt=now;const rk=ranking(),i=rk.indexOf(k);VS.pos=i+1;VS.n=rk.length;VS.gap=i>0&&rk[i-1]&&state==='race'?'+'+decT(Math.max(0,(rk[i-1].prog-k.prog)*trk.ds/(k.st.vmax*.72)),1):i===0&&rk[1]&&state==='race'?'-'+decT(Math.max(0,(k.prog-rk[1].prog)*trk.ds/(k.st.vmax*.72)),1):'';
 /* a solas, contra tu mejor vuelta */if(tmSolo()&&isFinite(DSH.dl))VS.gap=(DSH.dl<0?'-':'+')+decT(Math.abs(DSH.dl),2)}}
const volT=x=>{const m=Math.floor(x/60),s=x-m*60;return m+':'+(s<9.95?'0':'')+s.toFixed(1)};
function volTick(V,k){V.at();const en=CATS[k.ci].en,now=performance.now(),f=clamp((k.rpm-en.red*.78)/(en.red*.18),0,1),n=Math.round(f*15),cut=n>=15&&(now/70|0)%2,pit=!!k.pitPh,vsc=typeof VSC!=='undefined'&&VSC.on,bl=(now/260|0)%2,
  sp=Math.round(Math.abs(k.vf)*3.6*(S.set.unit?.6214:1)),gr=k.gear<0?'R':k.gear===0?'N':String(k.gear),th=Math.round(clamp(k.thr||0,0,1)*20),br=Math.round(clamp(k.brkIn||0,0,1)*20),tw=k.tw!=null?Math.round((1-k.tw)*100):100,
  T=state==='countdown'||k.lap<1?0:k.fin?k.lt||0:raceT-k.ls,dr=k.drsOn?2:k.drsAv?1:0;
 volPos(k,now);
 const ct=volT(T),lt=isFinite(k.lt)&&k.lt>0?fmt(k.lt):'',key=[n,cut,pit,vsc,bl&&(pit||vsc),sp,gr,th,br,tw,ct,lt,dr,VS.pos,VS.gap,k.lap,k.pitReq?1:0].join();
 if(key===VS.key&&V.k0===key)return;VS.key=V.k0=key;
 V.begin();V.r('bg',0,0,480,260,VC.w);
 if(vsc){V.r('wh',0,0,480,38,VC.y);V.w('vsc',240,19,VC.k,.9)}
 const c0=vsc?VC.k:VC.w;V.t('S','P'+VS.pos,12,30,21,c0);if(!vsc)V.t('S',ct,240,30,21,VC.w,'c');V.t('S',vueL+Math.max(1,k.lap|0)+'/'+laps,468,30,21,c0,'r');
 if(pit){V.r('wh',0,42,480,158,VC.k);V.r('wh',0,48,480,70,bl?VC.pb:VC.k);V.w('pit',240,83,VC.w,.9);V.t('M',String(sp),240,182,46,VC.w,'c')}else{
 V.t('M',String(sp),92,103,46,VC.w,'c');V.t('M',tw+'%',388,103,46,tw>40?VC.g:tw>20?VC.y:VC.r,'c');V.t('G',gr,240,173,106,n>=14?VC.r:VC.w,'c');
 if(lt)V.t('S',lt,168,184,18,VC.y,'r');if(VS.gap)V.t('S',VS.gap,464,184,20,VS.gap[0]==='-'?VC.g:VC.w,'r')}
 if(br)V.r('wh',176-168*br/20,224,168*br/20,14,VC.r);if(th)V.r('wh',304,224,168*th/20,14,VC.g);
 if(k.pitReq&&!pit){V.r('wh',186,204,108,42,VC.b);V.w('box',240,225,VC.w)}else if(k.st.drs){if(dr===2)V.r('wh',186,204,108,42,VC.g);V.w('drs',240,225,dr===2?VC.k:dr===1?VC.g:VC.off)}
 // 15 leds de cambio (verdes, rojos y azules, de izquierda a derecha del conductor) y los de aviso a los costados de la pantalla
 const L0=V.ld;if(L0&&V.sd){V.r0(0,.0877,.0488,.0057,-.01655);for(const x of[.057,-.057])V.r0(x,.0726,.0046,.0112,-.01655)}if(L0)for(let i=0;i<15;i++)V.led(L0.x-i*L0.dx,L0.y-Math.abs(i-7)*(L0.c||0),L0.z,i<n&&!cut,i<5?VC.g:i<10?VC.r:VC.b);
 if(V.sd)V.sd.forEach(([x,y,z])=>{const c=vsc?VC.y:pit?VC.pb:dr===1?VC.g:null;V.led(x,y,z,!!c&&(bl||dr===1&&!vsc&&!pit),c||VC.off,.0019)});
 V.end()}

/* ================= volante de kart =================
   Malla y textura propias (aro forrado en gamuza con costura, rayos alivianados, maza y tablero). El tablero del jugador va vivo con los
   mismos cuadritos: vueltas del motor, vuelta en curso, velocidad, posición y mejor vuelta. */
const KVT={t:null,p:null};
function kvwTx(){if(KVT.t)return KVT.t;KVT.p=new Promise(r=>{KVT.t=new THREE.TextureLoader().load('tex/volkart.webp',()=>r(),undefined,()=>r())});const t=KVT.t;t.flipY=false;t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());return t}
function kvwPart(lo,ks){const sc=GLB[lo&&GLB.swkart_lo?'swkart_lo':'swkart'],o={};sc.traverse(q=>{if(q.isMesh)o[q.material.name]=q.geometry.clone().scale(ks,ks,ks)});return o}
// el tablero de kart: pantalla y siete luces de cambio, todo con datos de la carrera
function kartDash(m){const ks=m.T.kvs,V0=volPanel({w:.103,h:.103*260/480,p:V(0,.0225-.103*130/480,-.0117)},null,null),g=new THREE.Group();g.position.set(0,.0655*ks,-.0085*ks);g.rotation.x=-.15708;g.scale.setScalar(ks);g.add(V0.o);m.sw.add(g);m.kd=V0;V0.w0=0}
const KDC=C(0x0b0e12);
function kartTick(m,k,dt){const V=m.kd;V.w0-=dt;if(V.w0>0)return;V.w0=.05;V.at();const en=CATS[k.ci].en,now=performance.now(),n=Math.round(clamp((k.rpm-en.red*.4)/(en.red*.58),0,1)*22),sp=Math.round(Math.abs(k.vf)*3.6*(S.set.unit?.6214:1));volPos(k,now);
 const T=state==='countdown'||k.lap<1?0:k.fin?k.lt||0:raceT-k.ls,ct=volT(T),bt=isFinite(k.best)&&k.best>0?fmt(k.best):'',key=[n,sp,ct,bt,VS.pos,k.lap].join();if(key===V.k0)return;V.k0=key;
 V.begin();V.r('wh',-4,-4,488,199,KDC);for(let i=0;i<22;i++)V.r('wh',14+i*20.6,34-11-i*.6,15.5,11+i*.6,i<n?(i<13?VC.g:i<18?VC.y:VC.r):VC.off);
 V.t('S',ct,14,112,58,VC.w);V.t('S',String(sp),466,112,58,VC.w,'r');V.t('S','P'+VS.pos,14,176,30,VC.y);V.t('S',vueL+Math.max(1,k.lap|0)+'/'+laps,170,176,30,VC.d,'c');if(bt)V.t('S',bt,466,176,30,VC.v,'r');
 /* las luces acompañan el último tramo del motor */for(let i=0,l=Math.round(clamp((n-8)/14,0,1)*7);i<l;i++)V.led(.0391-i*.01304,.0268,-.0118,1,i<3?VC.g:i<5?VC.y:VC.r,.0019);V.end()}
