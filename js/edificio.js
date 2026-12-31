/* Edificio de boxes: un módulo de 13 m por equipo, de diseño propio, modelado en Blender con la luz ya calculada (tools/boxes, js/boxmod.js). La imagen tex/boxluz.webp
   guarda, para cada superficie, cuánto cielo ve (R), cuánta luz blanca le llega de las luminarias del voladizo y del garage (G) y cuánta cálida del balcón (B).
   Con esos tres datos la misma pieza sirve de día, al anochecer, de noche o con lluvia, con rebotes y sombras suaves de verdad y sin una sola luz en vivo.
   tex/boxdet.webp trae lo que se ve en cada cara (hormigón, persianas, muebles, herramientas), pasado de una escena detallada con objetos escaneados CC0 a estas mismas caras livianas */
const EDT={},EDN={luz:'boxluz.webp',det:'boxdet.webp',piso:'boxpiso.jpg',sala:'boxsala.jpg',gente:'boxgente.webp'};
const edTex=k=>{if(EDT[k])return EDT[k];const t=EDT[k]=new THREE.TextureLoader().load('tex/'+EDN[k]);t.anisotropy=Math.min(k==='piso'||k==='det'?8:4,R.capabilities.getMaxAnisotropy());if(k!=='luz'&&k!=='det')t.encoding=THREE.sRGBEncoding;if(k==='piso')t.wrapS=THREE.MirroredRepeatWrapping;if(k==='sala'||k==='gente')t.wrapS=THREE.RepeatWrapping;return t};
// cuánto pesan las luminarias según la hora (EDU.fr blancas, EDU.ca cálidas), brillo propio del tubo y de las salas
const EDU={fr:{value:new THREE.Color(1,1,1)},ca:{value:new THREE.Color(1,1,1)},wet:null},EDH={dia:[.34,.30,1.1,.10],man:[.45,.40,1.2,.16],tar:[.62,.62,1.5,.34],crep:[1,1,2.2,.85],noc:[1.15,1.05,2.4,1]};
const edHora=(E,night)=>EDH[night?'noc':E.crep?'crep':E.dusk?'tar':E.morn?'man':'dia'];
/* datos del módulo: caras [cara, x0, x1, l0, l1, y0, y1 (cm), tono, capa, u, v, ancho, alto (px), girada], luces [cara, límites, color], vidrios [cara, límites, capa] y barandas */
let EDD=null;function edDat(){if(EDD)return EDD;const b=atob(BXD),n=b.length>>1,d=new Int16Array(n);for(let i=0;i<n;i++)d[i]=(b.charCodeAt(2*i)|b.charCodeAt(2*i+1)<<8)<<16>>16;let o=4;const lee=(k,w)=>{const L=[];for(let i=0;i<k;i++,o+=w)L.push(Array.from(d.subarray(o,o+w)));return L};return EDD={Q:lee(d[0],14),E:lee(d[1],8),G:lee(d[2],8),B:lee(d[3],7)}}
// esquinas de cada cara en (x, l, y), en el orden en que se ven de frente: x-, x+, l-, l+, y-, y+
const EDF=[(a,b,c,d,e,f)=>[[a,d,e],[a,c,e],[a,c,f],[a,d,f]],(a,b,c,d,e,f)=>[[b,c,e],[b,d,e],[b,d,f],[b,c,f]],(a,b,c,d,e,f)=>[[a,c,e],[b,c,e],[b,c,f],[a,c,f]],(a,b,c,d,e,f)=>[[b,d,e],[a,d,e],[a,d,f],[b,d,f]],(a,b,c,d,e,f)=>[[a,d,e],[b,d,e],[b,c,e],[a,c,e]],(a,b,c,d,e,f)=>[[a,c,f],[b,c,f],[b,d,f],[a,d,f]]],
 EDP=[0,0,[[0,1],[3,2]],[[1,0],[2,3]],[[0,1],[3,2]],[[0,1],[3,2]]];// en qué esquinas está cada punta de x, para recortar
/* luz calculada sobre cualquier material: atributo uvl = lugar en la imagen. ag: el piso, que además se moja */
function edLuz(m,ag){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tLz:{value:edTex('luz')},uFr:EDU.fr,uCa:EDU.ca},ag?{uAgE:CINE.wet}:{tDe:{value:edTex('det')}});
  s.vertexShader='attribute vec2 uvl;varying vec2 vLz;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLz=uvl;');
  s.fragmentShader='uniform sampler2D tLz;uniform vec3 uFr,uCa;varying vec2 vLz;'+(ag?'uniform float uAgE;':'uniform sampler2D tDe;')+'\n'+s.fragmentShader.replace('#include <aomap_fragment>',`{vec3 lz=texture2D(tLz,vLz).rgb;lz.gb*=lz.gb;reflectedLight.directDiffuse*=min(1.,lz.r*lz.r*4.);
  #ifdef STANDARD
  reflectedLight.directSpecular*=min(1.,lz.r*lz.r*4.);reflectedLight.indirectSpecular*=mix(lz.r,1.,.25);
  #endif
  reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*lz.r+diffuseColor.rgb*(uFr*lz.g*1.6+uCa*lz.b*1.1);}`);
  if(!ag)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n {vec3 dt=texture2D(tDe,vLz).rgb;diffuseColor.rgb*=dt*(dt*(dt*.305306+.682171)+.012523);}');
  else s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float mjE=uAgE*smoothstep(.62,.30,diffuseColor.g);diffuseColor.rgb*=mix(1.,.55,uAgE);').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,mix(.34,.10,mjE),uAgE);')};
 m.customProgramCacheKey=()=>'edl'+(ag?1:0);return m}
function edArma(o){const{E,mesh,std,night,lam,po,RQ}=o,PL=o.PL,n=PBX.n,fz=PL.fa-PL.bx,D=edDat(),{c1:C1=0xe6e8eb,c2:C2=0x2b2e34,fr:C3=0xd8301f}=o.tono||{},UQ=S.set.q===0,H=edHora(o.ho,night),g3=(r,g,b)=>new THREE.Color(r,g,b);
 EDU.fr.value.setRGB(1,.98,.94).multiplyScalar(H[0]);EDU.ca.value.setRGB(1,.74,.46).multiplyScalar(H[1]);
 const BL=g3(1,1,1),TO=[C(C1).multiplyScalar(2),C(C2).multiplyScalar(4),C(C3).multiplyScalar(2),BL,(night||o.ho.crep||T5.has(o.tid)?g3(.36,.235,.15):g3(.52,.515,.50)).multiplyScalar(2),BL,BL,BL,BL,g3(1,1,1),g3(1,1,1),BL,BL,BL,BL,BL],LC=[g3(1,.98,.94),g3(1,.74,.46),g3(.62,.62,.62)];
 const P=[],N=[],K=[],U=[],I=[],LP=[],LK=[],LU=[],LI=[],GP=[],GN=[],GU=[],GI=[],BP=[],BI=[],HP=[],HN=[],HU=[],HV=[],HI=[],FP=[],FN=[],FU=[],FL=[],FI=[],DO=[],EQ=[],bri=D.Q.find(q=>q[0]===3&&q[8]===1&&q[7]===0)||D.Q[0],lat=D.Q.find(q=>q[0]===1&&q[7]===7),pis=D.Q.find(q=>q[0]===5&&q[7]===6),tec=D.Q.find(q=>q[0]===4&&q[7]===15);
 for(let j=0;j<n;j++){const c=PL.box[j],q=PL.box[j?j-1:1],O=[c.x+c.nx*fz,c.z+c.nz*fz],kf=clamp(Math.hypot(O[0]-q.x-q.nx*fz,O[1]-q.z-q.nz*fz)/(j>1?PBX.P:PBX.P+PBX.E),1,1.25),dos=j>1&&j<n-2,gi=c.tx*c.nz-c.tz*c.nx>0,
   W=(L,x,l,y)=>{const X=O[0]+c.tx*x*kf+c.nx*l,Z=O[1]+c.tz*x*kf+c.nz*l;L.push(X,y+E(X,Z),Z)},NV=[[-c.tx,0,-c.tz],[c.tx,0,c.tz],[-c.nx,0,-c.nz],[c.nx,0,c.nz],[0,-1,0],[0,1,0]],tri=(L,i)=>gi?L.push(i,i+2,i+1,i,i+3,i+2):L.push(i,i+1,i+2,i,i+2,i+3),
   // una cara: límites en metros, color y lugar en la imagen de luz (por esquina)
   cara=(f,a,b,c0,d,e,h,col,uv)=>{const i=P.length/3,V=EDF[f](a,b,c0,d,e,h);for(let k=0;k<4;k++){W(P,V[k][0],V[k][1],V[k][2]);N.push(...NV[f]);K.push(col.r,col.g,col.b);U.push(uv[k][0],uv[k][1])}tri(I,i)},
   esq=q=>{const u=q[9]+.5,v=q[10]+.5,w=q[11],h=q[12],K=[[u,v],[u+w,v],[u+w,v+h],[u,v+h]].map(p=>[p[0]/1024,1-p[1]/1024]);return q[13]?[K[0],K[3],K[2],K[1]]:K},
   // recorte a lo largo de la calle: devuelve los límites nuevos y las esquinas corridas dentro de la misma imagen
   corta=(f,a,b,uv,A,B)=>{const x0=Math.max(a,A),x1=Math.min(b,B);if(f<2)return a>=A-1e-6&&b<=B+1e-6?[a,b,uv]:null;if(x1-x0<.004)return null;const u=uv.map(p=>p.slice()),t0=(x0-a)/(b-a),t1=(x1-a)/(b-a);for(const[i,k]of EDP[f])for(const c of[0,1]){u[i][c]=lerp(uv[i][c],uv[k][c],t0);u[k][c]=lerp(uv[i][c],uv[k][c],t1)}return[x0,x1,u]},
   luz=(f,a,b,c0,d,e,h,k)=>{const i=LP.length/3,V=EDF[f](a,b,c0,d,e,h),c=LC[Math.min(k,2)],p=(k+j)%3;V.forEach((v,q)=>{W(LP,v[0],v[1],v[2]);LK.push(c.r,c.g,c.b);k<2?LU.push(24/2048,1-1520/2048):LU.push((49+p*392+(q===1||q===2?382:0))/2048,1-(1505+(q>1?0:222))/2048)});tri(LI,i)},
   // persianas: cada equipo deja abiertas las puertas que usa (bits: 1 izquierda, 2 medio, 4 derecha)
   ce=EDC[j%EDC.length];
  EQ[j]=[];
  for(const q of D.Q){if(q[8]===(dos?2:1)||q[8]>2&&!(ce>>q[8]-3&1))continue;const m=q.slice(1,7).map(v=>v/100),uv=esq(q),t=q[7];if(t===9||t===10)EQ[j].push([P.length/3,t]);cara(q[0],...m,TO[t],uv);
   // el pasillo que queda a la izquierda del box del jugador: por arriba el edificio sigue, con las mismas piezas
   if(!j&&m[4]>=3.29){const r=corta(q[0],m[0],m[1],uv,-9,-4);if(r)cara(q[0],r[0]-5,r[1]-5,m[2],m[3],m[4],m[5],TO[t===9||t===10?1:t],r[2])}}
  for(const q of D.E){const m=q.slice(1,7).map(v=>v/100);if(!dos&&m[4]>8)continue;/* las luces del segundo piso, solo donde hay segundo piso */luz(q[0],...m,q[7]);if(!j&&m[4]>=3.29&&m[0]<-4)luz(q[0],m[0]-5,Math.min(m[1],-4)-5,m[2],m[3],m[4],m[5],q[7])}
  for(const q of D.G){if(q[7]===1&&!dos)continue;const m=q.slice(1,7).map(v=>v/100);for(const[a,b]of j?[[m[0],m[1]]]:[[m[0],m[1]],[m[0]-5,m[0]]]){const i=GP.length/3,V=EDF[2](a,b,m[2],m[3],m[4],m[5]);for(let k=0;k<4;k++){W(GP,V[k][0],V[k][1],V[k][2]);GN.push(...NV[2]);GU.push((V[k][0]+9)/26+(j*7%4)*.25,(k>1?1:0)*.5+(q[7]?0:.5))}tri(GI,i)}}
  for(const q of D.B){const m=q.slice(1,7).map(v=>v/100);for(const[a,b]of j?[[m[0],m[1]]]:[[m[0],m[1]],[m[0]-5,m[0]]]){const i=BP.length/3,V=EDF[2](a,b,m[2],m[3],m[4],m[5]);for(const v of V)W(BP,v[0],v[1],v[2]);tri(BI,i);
    // la gente del balcón, dos pasos atrás de la baranda
    const h=HP.length/3,z=EDF[2](a,b,-1.12,-1.12,4.45,6.45),u0=((j*5)%8)/8;for(let k=0;k<4;k++){W(HP,z[k][0],z[k][1],z[k][2]);HN.push(-c.nx*.6,.8,-c.nz*.6);HU.push(u0+(z[k][0]+9)/26,k>1?1:0);HV.push(.78,.78,.78)}tri(HI,h)}}
  // cierres: extremos de las losas y del segundo piso, y las paredes del pasillo
  const u0=esq(bri),ub=[0,1,2,3].map(()=>[(u0[0][0]+u0[2][0])/2,(u0[0][1]+u0[2][1])/2]),ul=esq(lat),up=esq(pis),ut=esq(tec);if(j===0||j===n-1){const f=j?0:1,x=j?-9:4;for(const[c0,d,e,h]of[[-1.55,.1,4.25,4.45],[-1.9,.1,6.72,7.36]])cara(f,x,x,c0,d,e,h,TO[0],ub);for(const y of[7.05])DO.push([[x+(j?-.05:.05),.06,0],[x+(j?-.05:.05),11.97,0],[x+(j?-.05:.05),11.97,7.34],[x+(j?-.05:.05),.06,7.34]].map(p=>{const L=[];W(L,...p);return L}))}
  if(j===2)cara(1,4.02,4.02,3.4,12,7.36,11,TO[0],ub);if(j===n-3)cara(0,-9.02,-9.02,3.4,12,7.36,11,TO[0],ub);
  if(!j){for(const[a,b]of[[0,6],[6,12]]){cara(0,-9.02,-9.02,a,b,0,3.32,BL,[ul[1],ul[0],ul[3],ul[2]]);cara(1,-13.98,-13.98,a,b,0,3.32,BL,ul)}cara(4,-14,-9,.4,12,3.3,3.3,BL,ut);cara(5,-14,-9,-.06,12,.02,.02,BL,up)}
  // piso del box: hormigón con su luz, en una grilla que sigue la pendiente
  const x0=j?-9:-14,nx=j?6:8,nl=4;{const b=FP.length/3;for(let a=0;a<=nx;a++)for(let q=0;q<=nl;q++){const x=lerp(x0,4,a/nx),l=lerp(-8.2,.04,q/nl);W(FP,x,l,.0365);FN.push(0,1,0);FU.push((x+9)/13,1+l/8.2);const xx=x<-9?-18-x:x;FL.push((8.5+(xx+9)/13*415)/1024,1-(752.5+Math.min(1,-l/8.2)*263)/1024)}
   for(let a=0;a<nx;a++)for(let q=0;q<nl;q++){const i=b+a*(nl+1)+q,k=i+nl+1;gi?FI.push(i,i+1,k+1,i,k+1,k):FI.push(i,k+1,i+1,i,k,k+1)}}}
 const geo=(p,x)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));for(const k in x)g.setAttribute(k,new THREE.Float32BufferAttribute(x[k][0],x[k][1]));return g},ix=(g,i)=>{g.setIndex(i);return g};
 const M=mesh(ix(geo(P,{normal:[N,3],color:[K,3],uvl:[U,2]}),I),edLuz(new THREE.MeshLambertMaterial({vertexColors:true,shadowSide:THREE.DoubleSide})),true,true);
 {const m=new THREE.MeshBasicMaterial({vertexColors:true,map:edTex('det'),color:new THREE.Color(H[2],H[2],H[2])});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','{vec3 dt=texture2D(map,vUv).rgb;diffuseColor.rgb*=dt*(dt*(dt*.305306+.682171)+.012523);}')};m.customProgramCacheKey=()=>'edt';mesh(ix(geo(LP,{color:[LK,3],uv:[LU,2]}),LI),m,false,false)}
 mesh(ix(geo(GP,{normal:[GN,3],uv:[GU,2]}),GI),UQ?new THREE.MeshStandardMaterial({color:0x4a5560,roughness:.08,metalness:.5,emissive:new THREE.Color(H[3],H[3],H[3]),emissiveMap:edTex('sala')}):std(0x2a3642,.16,.55,{emissive:new THREE.Color(H[3],H[3],H[3]),emissiveMap:edTex('sala')}),false,false);
 const piso=mesh(ix(geo(FP,{normal:[FN,3],uv:[FU,2],uvl:[FL,2]}),FI),edLuz(UQ?new THREE.MeshStandardMaterial({map:edTex('piso'),color:C(0xd9d2c8),roughness:.82,metalness:0}):new THREE.MeshLambertMaterial({map:edTex('piso'),color:C(0xd9d2c8)}),1),false,true);
 mesh(ix(geo(HP,{normal:[HN,3],uv:[HU,2],color:[HV,3]}),HI),new THREE.MeshLambertMaterial({map:edTex('gente'),vertexColors:true,alphaTest:.5,side:THREE.DoubleSide,emissive:new THREE.Color(.42,.36,.29).multiplyScalar(H[1]),emissiveMap:edTex('gente')}),false,false);
 {const b=mesh(ix(geo(BP,{}),BI),new THREE.MeshBasicMaterial({color:C(night||o.ho.crep?0x6f7a88:0xc4d2dc),transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}),false,false);b.renderOrder=1}
 const v=y=>y+3.68;if(DO.length)mesh(mergeGeos(DO.map(p=>panoG(p,[[0,v(0)],[12,v(0)],[12,v(7.36)],[0,v(7.36)]]))),lam(C1,{map:texDorso,side:THREE.DoubleSide}),false,true);
 PL.ed={M,EQ,piso}}
/* qué persianas están bajas en cada garage */
const EDC=[4,1,6,3,4,5,2,7,1,6,3,4];
const T5=new Set(['abudhabi','lusail','singapur','vegas','sepang']);
// colores del equipo en la franja del garage: se pintan cuando ya se sabe quién corre en cada box
function edEquipo(j,c1,c2){const e=trk.pit&&trk.pit.ed;if(!e||!e.EQ[j])return;const a=e.M.geometry.attributes.color,A=C(c1).multiplyScalar(2),B=C(c2).multiplyScalar(2);for(const[i,t]of e.EQ[j])for(let k=0;k<4;k++){const c=t===9?A:B;a.setXYZ(i+k,c.r,c.g,c.b)}a.needsUpdate=true}
/* Entorno del box: durante la parada, el auto, los cascos y las herramientas reflejan lo que de verdad tienen alrededor (las barras LED del voladizo, el garage encendido, el piso
   claro y el muro de enfrente), no el cielo abierto de la pista. Se calcula una vez al armar los boxes y se cambia junto con el corte de cámara, así no se nota */
let EDV=null;
function edEnv(){if(EDV){EDV.dispose();EDV=null}const p=trk&&trk.pit;if(!p||!p.bld||!p.ed||!ENVA||S.set.q>1)return;const E=ENVA[0],nt=trk.night,H=edHora(E,nt),c=p.box[0],h0=.55,l0=PBX.fa-PBX.bx,am=nt?.05:E.crep?.16:E.dusk?.34:.62;
 EDV=buildEnvPhoto(E,ENVA[1],add=>{const q=(f,a,b,c0,d,e,h,r,g,bl)=>{const V=EDF[f](a,b,c0,d,e,h).map(([x,l,y])=>[c.tx*x+c.nx*(l+l0),y-h0,c.tz*x+c.nz*(l+l0)]),G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute([V[0],V[1],V[2],V[0],V[2],V[3]].flat(),3));add(G,new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,bl),side:THREE.DoubleSide}))},k=H[0],w=H[3];
  q(5,-35,35,-8.2,0,0,.02,.30*am+.13*k,.29*am+.127*k,.275*am+.118*k);
  for(let j=-3;j<3;j++){const o=j*13;[[-8.7,-4.96],[-4.37,-.63],[-.04,3.7]].forEach(([a,b],i)=>{const v=EDC[Math.abs(j)%EDC.length]>>i&1;q(2,o+a,o+b,.3,.3,0,3.3,(v?.5:.10)*am+(v?.30:.36)*k,(v?.48:.10)*am+(v?.29:.355)*k,(v?.43:.10)*am+(v?.255:.34)*k)});for(const[a,b]of[[-9.3,-8.7],[-4.96,-4.37],[-.63,-.04]])q(2,o+a,o+b,-.06,-.06,0,3.3,.55*am+.2*k,.55*am+.2*k,.55*am+.19*k);
   for(let i=0;i<10;i++){const x=o-9+.65+i*1.3;for(const l of[-.52,-1.22])q(4,x-.45,x+.45,l-.11,l+.11,4.22,4.23,15*k,14.7*k,14.1*k)}}
  q(2,-39,39,-.08,-.08,3.3,4.25,.03+.05*am,.03+.05*am,.035+.05*am);q(4,-39,39,-1.55,-.08,4.25,4.25,.10*k+.1*am,.075*k+.09*am,.05*k+.08*am);q(2,-39,39,-1.55,-1.55,4.25,4.45,.7*am,.7*am,.7*am);
  q(2,-39,39,.7,.7,4.5,6.7,.10*am+.42*w,.10*am+.30*w,.11*am+.18*w);q(2,-39,39,-1.9,-1.9,6.7,7.36,.7*am,.7*am,.7*am);q(2,-26,13,3.4,3.4,7.4,10.7,.10*am+.3*w,.10*am+.21*w,.11*am+.13*w);
  q(3,-39,39,-15,-14.6,0,1.1,.45*am,.44*am,.43*am);q(3,-60,60,-40,-39,2,15,.22*am,.2*am,.19*am)})}
// el corte a la cámara de la parada trae el entorno del box; cualquier otra vista, el de la pista
function edPaso(){if(!envRT)return;const b=EDV&&typeof CREW!=='undefined'&&CREW.tv&&CREW.on,t=b?EDV.texture:envRT.texture;if(scene.environment!==t&&(b||EDV&&scene.environment===EDV.texture))scene.environment=t}
