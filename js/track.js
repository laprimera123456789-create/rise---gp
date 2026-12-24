'use strict';
/* ================= pista =================
   Trazados reales a escala (m). La línea central sale de una spline centrípeta sobre los puntos
   relevados; con eso se arman asfalto, pianos, escapatorias, muros, tribunas y escenografía. */
let trk=null;
function curveOf(T){const c=new THREE.CatmullRomCurve3(T.pts.map(p=>V(p[0],0,p[1])),true,'centripetal');c.arcLengthDivisions=T.pts.length*30;return c}
TRACKS.forEach(T=>{const c=curveOf(T);T.len=c.getLength();T.prev=c.getSpacedPoints(160)});
// mapa con el norte arriba, como en cualquier plano del circuito
function svgOf(T,cls='map'){const P=T.prev,q=cls==='qmap';let a=1e9,b=-1e9,c=1e9,d=-1e9;P.forEach(p=>{a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.z);d=Math.max(d,p.z)});const W2=q?160:360,H2=q?126:150,pad=q?11:24,s=Math.min((W2-pad)/(b-a),(H2-pad)/(d-c)),ox=(W2-(b-a)*s)/2,oy=(H2-(d-c)*s)/2,pt=p=>[((p.x-a)*s+ox).toFixed(1),((p.z-c)*s+oy).toFixed(1)];
 const pts=P.map(p=>pt(p).join(',')).join(' '),s0=pt(P[0]),s1=pt(P[3]),ang=Math.atan2(s1[1]-s0[1],s1[0]-s0[0])*180/Math.PI;
 return `<svg class="${cls}" viewBox="0 0 ${W2} ${H2}" preserveAspectRatio="${q?'xMidYMid':'xMinYMid'} meet" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="${q?8:11}" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${q?2.4:3}" stroke-linejoin="round"/><g transform="translate(${s0[0]} ${s0[1]}) rotate(${ang})"><rect x="${q?-1.6:-2}" y="${q?-6.5:-9}" width="${q?3.2:4}" height="${q?13:18}" fill="#ff3b24"/></g></svg>`}
const texRub=ctex(64,8,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.3,'rgba(0,0,0,.9)');gr.addColorStop(.7,'rgba(0,0,0,.9)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)},false,false);
const PITX={};function pitTex(k){if(PITX[k])return PITX[k];const bl='#1f4fd6',F8='700 ';let t;
 if(k==='nose')t=ctex(64,128,(g,w,h)=>{g.fillStyle='#f2c230';g.fillRect(0,0,w,h);g.fillStyle='#16171a';for(let y=-w;y<h+w;y+=28){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+w*.6);g.lineTo(w,y+w*.6+14);g.lineTo(0,y+14);g.fill()}});
 else if(k==='paint')t=ctex(128,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.font=F8+'96px '+FD;g.textAlign='center';g.textBaseline='middle';g.save();g.translate(w/2,h/2);g.scale(1,2.4);g.fillText('PIT',0,4);g.restore()},false,true);
 else if(k[0]==='8')t=ctex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.arc(64,64,63,0,7);g.fill();if(k==='80x'){g.fillStyle='#9aa0a8';g.font=F8+'58px '+FD;g.textAlign='center';g.textBaseline='middle';g.fillText('80',64,68);g.strokeStyle='#2b2e34';g.lineWidth=12;g.beginPath();g.moveTo(26,102);g.lineTo(102,26);g.stroke()}else{g.strokeStyle='#d8301f';g.lineWidth=14;g.beginPath();g.arc(64,64,55,0,7);g.stroke();g.fillStyle='#16171a';g.font=F8+'58px '+FD;g.textAlign='center';g.textBaseline='middle';g.fillText('80',64,68)}});
 else t=ctex(256,148,(g,w,h)=>{const r=k[0]==='r',d=k.slice(1);g.fillStyle=bl;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(7,7,w-14,h-14);g.fillStyle='#fff';g.font=F8+(d!=='0'?'62px ':'74px ')+FD;g.textAlign='center';g.textBaseline='middle';const tx=r?96:160;g.fillText('PIT',tx,d!=='0'?56:h/2+4);if(d!=='0'){g.font=F8+'34px '+FD;g.fillText(d+' m',tx,112)}
  // flecha en diagonal hacia el lado de boxes
  g.save();g.translate(r?200:56,h/2);g.scale(r?1:-1,1);g.rotate(-Math.PI/4);g.beginPath();g.moveTo(-34,-9);g.lineTo(10,-9);g.lineTo(10,-24);g.lineTo(38,0);g.lineTo(10,24);g.lineTo(10,9);g.lineTo(-34,9);g.closePath();g.fill();g.restore()});
 return PITX[k]=t}
const boardTex=n=>ctex(128,128,(g,w,h)=>{g.fillStyle='#16306e';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(6,6,w-12,h-12);g.fillStyle='#16306e';g.fillRect(12,12,w-24,h-24);g.fillStyle='#fff';g.font='700 55px '+FD;g.fontStretch='semi-expanded';g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2,h/2+4)});
const texWinN=ctex(64,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let y=4;y<h;y+=10)for(let x=4;x<w;x+=10){const r=rnd();g.fillStyle=r<.45?'#ffd9a0':r<.6?'#cfe4ff':'#000';g.fillRect(x,y,6,6)}},true);
const texWin=ctex(64,128,(g,w,h)=>{g.fillStyle='#8c95a3';g.fillRect(0,0,w,h);for(let y=4;y<h;y+=10)for(let x=4;x<w;x+=10){g.fillStyle=rnd()<.25?'#c9d6e6':'#56606e';g.fillRect(x,y,6,6)}},true);
function buildTrack(ti,tod){
 const T=TRACKS[ti];if(tod===undefined)tod=todOf(T);const E=envFor(T,tod),night=!!E.night,isF=T.type==='f',W=T.w,RUN=T.run,rr=rng(hashS(T.id)),oc=!!E.oc;
 if(trk){scene.remove(trk.group);trk.group.traverse(o=>{if(o.geometry&&!o.userData.keep)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>{if(m.map&&m.map.__own)m.map.dispose();if(!m.userData.keep)m.dispose()})})}
 SUND.set(E.sun[0],E.sun[1],E.sun[2]).normalize();
 const curve=curveOf(T),L=curve.getLength(),N=Math.round(L/1.5),ds=L/N,P=curve.getSpacedPoints(N).slice(0,N);
 const F=()=>new Float32Array(N),px=F(),pz=F(),tx=F(),tz=F(),nx=F(),nz=F();
 for(let i=0;i<N;i++){px[i]=P[i].x;pz[i]=P[i].z}
 for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N,x=px[b]-px[a],z=pz[b]-pz[a],l=Math.hypot(x,z);tx[i]=x/l;tz[i]=z/l;nx[i]=-tz[i];nz[i]=tx[i]}
 // puente: donde el trazado se cruza a sí mismo, la pasada más tardía de la vuelta va por arriba
 const H=F();if(T.br){let ci=0,cj=0,bd=1e12;const gap=Math.round(400/ds);for(let i=0;i<N;i+=2)for(let j=i+gap;j<N-(gap-i>0?gap-i:0);j+=2){const d=(px[i]-px[j])**2+(pz[i]-pz[j])**2;if(d<bd){bd=d;ci=i;cj=j}}
  const fl=Math.round(70/ds),rp=Math.round(230/ds),hb=8.5;for(let o=-fl-rp;o<=fl+rp;o++){const a=Math.abs(o),f=a<=fl?1:.5+.5*Math.cos(Math.PI*(a-fl)/rp);H[(cj+o+N)%N]=hb*f}var brX={ci,cj,rp:fl+rp}}
 const curv=(X,Z)=>{const o=F();for(let i=0;i<N;i++){const a=(i-3+N)%N,c=(i+3)%N,b=i;const ax=X[b]-X[a],az=Z[b]-Z[a],bx=X[c]-X[b],bz=Z[c]-Z[b];o[i]=Math.atan2(ax*bz-az*bx,ax*bx+az*bz)/(Math.hypot(ax,az)+Math.hypot(bx,bz))*2}return o};
 const smooth=(a,r,p)=>{for(let q=0;q<p;q++){const o=F();for(let i=0;i<N;i++){let s=0;for(let j=-r;j<=r;j++)s+=a[(i+j+N)%N];o[i]=s/(2*r+1)}a=o}return a};
 const k=smooth(curv(px,pz),3,3);
 // línea ideal: afuera-adentro-afuera
 const lim=W/2-1.6,K=smooth(k,isF?16:10,2),m=Math.round(T.lineM/ds),lo=F();
 for(let i=0;i<N;i++)lo[i]=clamp(T.lineG*(K[i]-0.5*(K[(i-m+N)%N]+K[(i+m)%N])),-lim,lim);
 const los=smooth(lo,isF?14:8,3),lx=F(),lz=F();for(let i=0;i<N;i++){lx[i]=px[i]+nx[i]*los[i];lz[i]=pz[i]+nz[i]*los[i]}
 const kl=smooth(curv(lx,lz),3,3);
 const kth=isF?[.0034,.0062]:[.011,.02],kerb=new Uint8Array(N),gravel=new Int8Array(N),kx=F();
 for(let i=0;i<N;i++){let mx=0;for(let j=-10;j<=10;j++){const v=k[(i+j+N)%N];if(Math.abs(v)>Math.abs(mx))mx=v}kx[i]=mx;kerb[i]=Math.abs(k[i])>kth[0]?1:0;gravel[i]=Math.abs(mx)>kth[1]?-Math.sign(mx):0}
 // zona de DRS: la recta más larga
 let best=[0,0],run0=-1;for(let q=0;q<2*N;q++){const i=q%N,st=Math.abs(k[i])<(isF?.0022:.006);if(st&&run0<0)run0=q;if((!st||q===2*N-1)&&run0>=0){if(q-run0>best[1]-best[0]&&q-run0<N)best=[run0,q];run0=-1}}
 const dz=[(best[0]+Math.round((best[1]-best[0])*.18))%N,(best[1]-Math.round((best[1]-best[0])*.12))%N];
 // entradas de curva fuerte después de una recta (carteles de frenado y tribunas)
 const brakeZ=[];{const hi=isF?.011:.03,loK=isF?.003:.009,back=Math.round((isF?220:50)/ds);for(let i=0;i<N;i++){const a=Math.abs(K[i]),p=Math.abs(K[(i-1+N)%N]);if(a>=hi&&p<hi){let st=0;for(let j=1;j<=back;j++)if(Math.abs(K[(i-j+N)%N])<loK)st++;if(st>back*.75)brakeZ.push({i,s:Math.sign(K[i]),a:0})}}
  for(const b of brakeZ){let mx=0;for(let j=0;j<Math.round(80/ds);j++)mx=Math.max(mx,Math.abs(K[(b.i+j)%N]));b.a=mx}}
 // grilla espacial
 const GR=new Map(),CS=10;for(let i=0;i<N;i++){const kk=Math.floor(px[i]/CS)*100003+Math.floor(pz[i]/CS);if(!GR.has(kk))GR.set(kk,[]);GR.get(kk).push(i)}
 const near=(x,z,r)=>{const cr=Math.ceil(r/CS),cx=Math.floor(x/CS),cz=Math.floor(z/CS);let mm=r*r;for(let a=-cr;a<=cr;a++)for(let b=-cr;b<=cr;b++){const l=GR.get((cx+a)*100003+cz+b);if(l)for(const i of l){const dx=x-px[i],dz2=z-pz[i],d=dx*dx+dz2*dz2;if(d<mm)mm=d}}return Math.sqrt(mm)};
 // boxes (monoplazas): lado de la calle y tramos de entrada y salida que se abren desde el borde de la pista
 const head=Math.atan2(tx[0],tz[0]);
 const place=(off,len,dep)=>{for(const s of[1,-1]){const o=s*off,x=px[0]+nx[0]*o,z=pz[0]+nz[0]*o;let ok=true;for(let t=-len/2;t<=len/2;t+=6){if(near(x+tx[0]*t,z+tz[0]*t,60)<off-dep/2-2){ok=false;break}}if(ok)return s}return 0};
 const pitO=isF?W/2+PBX.fa-4.5:W/2+RUN+10.5,pitS=isF?place(W/2+22,120,12):0,pitN=Math.round(150/ds);
 const inPit=(i,s)=>isF&&pitS===s&&(i<pitN||i>N-pitN);
 const pEN=Math.round(160/ds),pEX=Math.round(150/ds),pwo=W/2+3.2,pL0=N-pitN;
 const pPh=i=>i>=pL0-pEN&&i<pL0?{e:1,t:(i-(pL0-pEN))/pEN}:i>=pitN&&i<pitN+pEX?{e:0,t:(i-pitN)/pEX}:null;
 // borde exterior del asfalto de boxes y línea blanca que separa la pista del carril de boxes (distancias al eje, sin signo)
 const pRoad=i=>{const q=pPh(i);if(q)return q.e?lerp(W/2+.45,pitO+4.6,sstep(0,.88,q.t)):lerp(pitO+4.6,W/2+.45,sstep(.12,1,q.t));return i>=pL0||i<pitN?pitO+4.6:0};
 const pSep=i=>{const q=pPh(i);if(q)return q.e?lerp(W/2+.1,pwo+.25,sstep(.3,1,q.t)):lerp(pwo+.25,W/2+.1,sstep(0,.7,q.t));return i>=pL0||i<pitN?pwo+.25:0};
 const inPitX=(i,s)=>isF&&pitS===s&&(i<pitN+pEX||i>=pL0-pEN);
 if(pitS)for(let i=0;i<N;i++)if(inPitX(i,pitS)&&gravel[i]===pitS)gravel[i]=0;
 const pPL=pitS?pitPlan({N,ds,px,pz,nx,nz,tx,tz,W,s:pitS,n:pitN,near}):null;
 let minx=1e9,maxx=-1e9,minz=1e9,maxz=-1e9;for(let i=0;i<N;i++){minx=Math.min(minx,px[i]);maxx=Math.max(maxx,px[i]);minz=Math.min(minz,pz[i]);maxz=Math.max(maxz,pz[i])}
 const cx0=(minx+maxx)/2,cz0=(minz+maxz)/2,rad=Math.max(maxx-minx,maxz-minz)/2;
 const grp=new THREE.Group(),excl=[];
 const lam=(c,o={})=>new THREE.MeshLambertMaterial(Object.assign({color:C(c)},o));
 const UQ=pbrOn(),RQ=S.set.q<3;pbrReset();// UQ: Ultra (materiales físicos); RQ: Media, Alta y Ultra (fotos y árboles reales); Baja queda simple
 // Ultra: colores más cercanos a la reflectancia real (pasto menos saturado y más oscuro, asfalto oscuro)
 const ug=(c,s=.78,l=.8)=>{const k=new THREE.Color(c),h={};k.getHSL(h);k.setHSL(h.h,h.s*s,h.l*l);return k.getHex()};
 const std=(c,r=.7,mt=0,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:r,metalness:mt},o));
 const mesh=(g,m,cast=true,recv=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=recv;grp.add(o);return o};
 // ambiente
 paintSky(E);const fogF=isF?[Math.max(500,rad*.45),Math.max(3200,rad*2.6)]:T.fog;scene.fog=new THREE.Fog(C(E.hor),fogF[0],fogF[1]);skySet(E,night,()=>buildEnv(E,night));buildEnv(E,night);cam.far=Math.max(2600,fogF[1]+400);cam.updateProjectionMatrix();
 hemi.color.copy(C(night?0xc9d3e6:E.dusk?0xffd2a8:E.morn?0xffe8d2:oc?0xe4ebf2:0xd4e4fb));hemi.groundColor.copy(C(night?0x34383f:0x5c6346));hemi.intensity=night?(isF?.78:.7):oc?.8:E.dusk||E.morn?.5:.46;
 sun.color.copy(C(night?0xfff3e4:E.sunC));sun.intensity=night?1.3:E.dusk?2:oc?1.05:E.morn?2.25:2.45;
 sunSpr.material.color.copy(night?C(0xc8d6ff):C(E.dusk?0xffc070:oc?0xb8bcc4:0xfff1d0));sunSpr.scale.setScalar(night?70:E.dusk?360:oc?520:260);sunSpr.material.map=night?texPuff:texGlow;
 R.toneMappingExposure=night?1.02:oc?.86:E.morn?.84:E.dusk?.86:.8;if(window.fxTune)fxTune(night);
 // suelo
 const GS=rad*2+(isF?2600:1100);texGrass.repeat.set(GS/20,GS/20);
 const gr=mesh(new THREE.PlaneGeometry(GS,GS,16,16)/* en tramos: un solo triángulo de 3 km pierde precisión de profundidad cerca de la cámara y tapa el asfalto */,RQ?photoMat('grass',ug(E.grass)):lam(E.grass,{map:texGrass}),false,true);gr.rotation.x=-Math.PI/2;gr.position.set(cx0,-.06,cz0);gr.userData.nl=1;
 // cintas a lo largo de la pista (opcionalmente sobre la línea ideal)
 const strip=(prof,mat,filt,colFn,uvL=10,X=px,Z=pz)=>{const pos=[],uv=[],col=[];for(let i=0;i<N;i++){if(filt&&!filt(i))continue;const j=(i+1)%N;for(let p=0;p<prof.length-1;p++){const[o1,y1]=prof[p],[o2,y2]=prof[p+1],A0=[X[i]+nx[i]*o1,y1+H[i],Z[i]+nz[i]*o1],B=[X[i]+nx[i]*o2,y2+H[i],Z[i]+nz[i]*o2],Cc=[X[j]+nx[j]*o1,y1+H[j],Z[j]+nz[j]*o1],D=[X[j]+nx[j]*o2,y2+H[j],Z[j]+nz[j]*o2],u1=p/(prof.length-1),u2=(p+1)/(prof.length-1),v0=i*ds/uvL,v1=(i+1)*ds/uvL;
   for(const[Q,u,v]of[[A0,u1,v0],[B,u2,v0],[D,u2,v1],[A0,u1,v0],[D,u2,v1],[Cc,u1,v1]]){pos.push(Q[0],Q[1],Q[2]);uv.push(u,v);if(colFn){const c=colFn(i,p);col.push(c.r,c.g,c.b)}}}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(colFn)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return mesh(g,mat,false,true)};
 const po=(f,u)=>({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:u});
 const asC=E.dry?0xaaa9a6:0xa1a4aa,asM=(c,o)=>UQ?pbrMat('asph',c,Object.assign({roughness:.88},o)):RQ?photoMat('asph',c,o):lam(c,Object.assign({map:texAsph},o));
 strip([[-W/2-.45,.03],[W/2+.45,.03]],asM(RQ?(E.dry?0x6a6967:0x606163):asC,po(-1,-2)),null,null,W*.75);
 // goma sobre la trazada
 const rw=isF?2.1:.95;strip([[-rw,.035],[rw,.035]],new THREE.MeshBasicMaterial({map:texRub,color:0x000000,transparent:true,opacity:night?.1:RQ?.2:.13,depthWrite:false,...po(-2,-3)}),null,null,40,lx,lz);
 const lineM=lam(0xf2f2f2,po(-2,-4));
 strip([[W/2-.5,.04],[W/2-.22,.04]],lineM);strip([[-W/2+.22,.04],[-W/2+.5,.04]],lineM);
 const RED=C(RQ?0xc23a2e:0xd8301f),WH=C(RQ?0xe6e6e2:0xf0f0f0),kc=i=>Math.floor(i*ds/(isF?2.5:1.6))%2?RED:WH,kM=UQ?std(0xffffff,.55,0,{vertexColors:true}):lam(0xffffff,{vertexColors:true}),kw=T.kerb;
 const kin=W/2+.4,kout=W/2+.4+kw;
 strip([[kin,.035],[kin+kw*.3,.09],[kout-kw*.2,.11],[kout,.03]],kM,i=>kerb[i],kc);
 strip([[-kout,.03],[-kout+kw*.2,.11],[-kin-kw*.3,.09],[-kin,.035]],kM,i=>kerb[i],kc);
 const gvM=UQ?pbrMat('grav',E.dry?0xd7c59f:0xd9c49a,Object.assign({roughness:.95},po(-1,-2))):RQ?photoMat('grav',E.dry?0xd7c59f:0xd9c49a,po(-1,-2)):lam(E.dry?0xd7c59f:0xd9c49a,Object.assign({map:texGravel},po(-1,-2))),gw=T.grav;
 nlPatch(gvM);strip([[kout,.025],[kout+gw,.025]],gvM,i=>gravel[i]===1);strip([[-kout-gw,.025],[-kout,.025]],gvM,i=>gravel[i]===-1);
 if(isF){const rM=asM(RQ?0x6e7176:0x8c9096,po(-1,-2));const ok=(i,s)=>!gravel[i]&&kerb[i]&&kx[i]*s<0&&!inPitX(i,s);
  strip([[kout,.022],[W/2+RUN-.5,.022]],rM,i=>ok(i,1),null,8);strip([[-W/2-RUN+.5,.022],[-kout,.022]],rM,i=>ok(i,-1),null,8);
  // franja pintada en la escapatoria asfaltada
  const pal=[[0x2f5fd0,0xc8352a],[0x3f8f45,0x2f7a3a],[0x2f5fd0,0x2f5fd0]][T.pal??Math.floor(rr()*3)],pa=C(pal[0]),pb=C(pal[1]),pc=i=>Math.floor(i*ds/6)%2?pa:pb,pM=lam(0xffffff,Object.assign({vertexColors:true},po(-2,-3)));
  strip([[kout,.026],[kout+1.8,.026]],pM,i=>ok(i,1),pc);strip([[-kout-1.8,.026],[-kout,.026]],pM,i=>ok(i,-1),pc)}
 // línea ideal (los colores dependen de la categoría: paintLine)
 const lw=isF?.42:.28,lnM=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.6,depthWrite:false,...po(-3,-6)});
 const lpos=[];for(let i=0;i<N;i++){const j=(i+1)%N;const a=[lx[i]-nx[i]*lw,lz[i]-nz[i]*lw],b=[lx[i]+nx[i]*lw,lz[i]+nz[i]*lw],cc=[lx[j]-nx[j]*lw,lz[j]-nz[j]*lw],d=[lx[j]+nx[j]*lw,lz[j]+nz[j]*lw];for(const q of[a,b,d,a,d,cc])lpos.push(q[0],.05+H[q===a||q===b?i:j],q[1])}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lpos,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(lpos.length).fill(1),3));const lineMesh=mesh(lg,lnM,false,false);lineMesh.visible=!!S.set.line;
 // altura de la superficie sobre H a una distancia o del eje (con signo), con las mismas cintas de arriba:
 // asfalto, pianos, calle de boxes, grava, escapatoria o pasto. Las ruedas se apoyan con esto (game.js: groundAt).
 const kpf=[[kin,.035],[kin+kw*.3,.09],[kout-kw*.2,.11],[kout,.03]];
 const surf=(i,o)=>{const a=Math.abs(o),s=o<0?-1:1;
  if(kerb[i]&&a>=kin&&a<=kout)for(let p=0;p<3;p++){const[o1,y1]=kpf[p],[o2,y2]=kpf[p+1];if(a<=o2)return y1+(y2-y1)*(a-o1)/(o2-o1)}
  if(a<=W/2+.45||H[i]>1.2)return .03;
  if(pitS===s&&(inPit(i,s)?a>=pwo+.5&&a<=pitO+4.6:inPitX(i,s)&&a<=pRoad(i)))return .032;
  if(gravel[i]===s&&a>=kout&&a<=kout+gw)return .025;
  if(isF&&!gravel[i]&&kerb[i]&&kx[i]*s<0&&!inPitX(i,s)&&a>=kout&&a<=W/2+RUN-.5)return a<=kout+1.8?.026:.022;
  return -.06};
 // sombra de contacto de lo que está parado en el piso (apoyo.js). AP: [x, y, z, giro, medio ancho, medio largo, radio, borde, fuerza]; el pasto
 // está 6 cm por debajo del asfalto. zoc: cinta al pie de un muro, oscura contra él y apagada w metros más acá
 const AP=[],GY=-.06,apy=(x,z,ry,hx,hz,r,s,k,y=GY)=>AP.push([x,y+.01,z,ry,hx,hz,r,s,k]),mP=[],mK=[],
  // lo mismo entre dos puntos sueltos, de un solo lado de la pared: (ox, oz) es hasta dónde se apaga
  pie=(ax,az,bx,bz,ox,oz,y=GY)=>{y+=.01;mP.push(ax,y,az,bx,y,bz,bx+ox,y,bz+oz,ax,y,az,bx+ox,y,bz+oz,ax+ox,y,az+oz);mK.push(1,1,0,1,0,0)},
  zoc=(s,off,filt,w=.7)=>{const fo=typeof off==='function'?off:()=>off,P=(i,o)=>{const l=s*o;return[px[i]+nx[i]*l,H[i]+surf(i,l)+.01,pz[i]+nz[i]*l]};for(let i=0;i<N;i++){const j=(i+1)%N;if(!filt(i)||!filt(j))continue;const a=P(i,fo(i)),b=P(j,fo(j)),c=P(j,fo(j)-w),d=P(i,fo(i)-w);mP.push(...a,...b,...c,...a,...c,...d);mK.push(1,1,0,1,0,0)}};
 // boxes: calle de boxes con muro sobre la recta principal (monoplazas)
 // barreras: cubiertas en karting; guardarraíl con cubiertas en las curvas en monoplazas
 const WV=W/2+RUN+.7,wallOK=(i,s,off)=>H[i]>1.5||near(px[i]+nx[i]*s*off,pz[i]+nz[i]*s*off,isF?24:12)>=off-.6;
 const vwall=(s,off,h,mat,filt,uvL)=>{const pos=[],uv=[],dy=mat===conM||mat===amM||mat===tfM?.08:0,vv=mat.map===texFence?h/uvL:1,fo=typeof off==='function';for(let i=0;i<N;i++){const j=(i+1)%N;if(!filt(i)||!filt(j))continue;const o=s*(fo?off(i):off),o2=s*(fo?off(j):off),ax=px[i]+nx[i]*o,az=pz[i]+nz[i]*o,bx=px[j]+nx[j]*o2,bz=pz[j]+nz[j]*o2,v0=i*ds/uvL,v1=(i+1)*ds/uvL;
   const ha=H[i],hb2=H[j];let q=[[ax,ha-dy,az,v0,0],[bx,hb2-dy,bz,v1,0],[bx,h+hb2,bz,v1,vv],[ax,ha-dy,az,v0,0],[bx,h+hb2,bz,v1,vv],[ax,h+ha,az,v0,vv]];const e1=[bx-ax,0,bz-az],cxn=-e1[2]*h,czn=e1[0]*h;if((cxn*nx[i]+czn*nz[i])*-s<0)q=[q[0],q[2],q[1],q[3],q[5],q[4]];
   for(const p of q){pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return mesh(g,mat,true,true)};
 const tfM=lam(0xffffff,{map:texTireF,side:THREE.DoubleSide}),ttM=lam(0xffffff,{map:texTireT}),amM=UQ?std(0xffffff,.32,.75,{map:texArmco,side:THREE.DoubleSide}):lam(0xffffff,{map:texArmco,side:THREE.DoubleSide}),conM=UQ?pbrMat('conc',0xe2e3e5,{side:THREE.DoubleSide,roughness:.85}):RQ?photoMat('conc',0xe2e3e5,{side:THREE.DoubleSide}):lam(0xd9dbde,{side:THREE.DoubleSide});
 for(const s of[-1,1]){const ok=i=>wallOK(i,s,WV+.5)&&!inPitX(i,s);
  if(isF&&T.urb){vwall(s,WV,1.05,conM,ok,4);strip(s>0?[[WV,1.05],[WV+.45,1.05]]:[[-WV-.45,1.05],[-WV,1.05]],conM,ok,null,4);zoc(s,WV,ok);vwall(s,WV+.2,4.4,fenM(),ok,FENU).castShadow=false}
  else if(isF){vwall(s,WV,.78,amM,ok,4);const ok2=i=>ok(i)&&gravel[i]===s;vwall(s,WV-.5,.9,tfM,ok2,2.4);zoc(s,i=>gravel[i]===s?WV-.5:WV,ok)}
  else{vwall(s,WV,.9,tfM,ok,2.4);zoc(s,WV,ok);strip(s>0?[[WV,.9],[WV+.6,.9]]:[[-WV-.6,.9],[-WV,.9]],ttM,ok,null,2.4).castShadow=true}}
 if(T.br){const up=i=>H[i]>1.2,ed=WV+.7;vwall(1,ed,-1.6,conM,up,4);vwall(-1,ed,-1.6,conM,up,4);strip([[-ed,-1.6],[ed,-1.6]],conM,up,null,8);
  const pG=new THREE.BoxGeometry(1.4,1,1.4);for(let o=-brX.rp;o<=brX.rp;o+=Math.round(16/ds)){const i=(brX.cj+o+N)%N;if(H[i]<3)continue;for(const s of[-1,1]){const x=px[i]+nx[i]*s*(W/2+1),z=pz[i]+nz[i]*s*(W/2+1);let clear=true;for(let q=-60;q<=60;q+=2){const j=(brX.ci+Math.round(q/ds)+N)%N;if(Math.hypot(x-px[j],z-pz[j])<W/2+RUN+1.5){clear=false;break}}if(!clear)continue;const pl=mesh(pG,conM,true,true);pl.scale.y=H[i]-1.6;pl.position.set(x,(H[i]-1.6)/2,z)}}}
 const fM=fenM();
 if(pitS){const sg=pitS,core=i=>inPit(i,sg),tap=i=>inPitX(i,sg)&&!core(i),wo=pwo,lo2=(a,b)=>sg>0?[a,b]:[-b,-a];
  pitBuild({zoc,apy,pie,PL:pPL,H,mesh,lam,std,strip,vwall,asM,conM,po,core,N,ds,W,RQ,night});
  const stl=std(0x2a2d33,.6,.4),pl=asM(RQ?0x7b7e83:0x8f9399,po(-2,-3));
  // tramos de entrada y salida: asfalto que se abre desde la pista, línea blanca continua y cebrado en el triángulo
  const stripF=(fa,fb,y,mat,filt)=>{const pos=[];for(let i=0;i<N;i++){if(!filt(i))continue;const j=(i+1)%N,[a1,b1]=lo2(fa(i),fb(i)),[a2,b2]=lo2(fa(j),fb(j));const A=[px[i]+nx[i]*a1,y+H[i],pz[i]+nz[i]*a1],B=[px[i]+nx[i]*b1,y+H[i],pz[i]+nz[i]*b1],Cc=[px[j]+nx[j]*a2,y+H[j],pz[j]+nz[j]*a2],D=[px[j]+nx[j]*b2,y+H[j],pz[j]+nz[j]*b2];for(const Q of[A,B,D,A,D,Cc])pos.push(Q[0],Q[1],Q[2])}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return mesh(g,mat,false,true)};
  stripF(()=>W/2+.3,pRoad,.032,pl,tap);
  const wl=lam(0xf4f4f4,po(-3,-5));stripF(i=>pSep(i)-.17,i=>pSep(i)+.17,.045,wl,i=>tap(i)||core(i)&&(i===pL0||i===pitN-1));
  const hb=Math.max(1,Math.round(1.2/ds)),hz=i=>tap(i)&&pSep(i)-W/2>.7&&Math.floor(i/hb)%3===0;stripF(()=>W/2+.08,i=>pSep(i)-.25,.04,wl,hz);
  // muro exterior a lo largo de los tramos y de la calle donde no hay edificio
  const wOut=i=>Math.max(WV,pRoad(i)+1.1),oF=i=>tap(i)&&wallOK(i,sg,wOut(i)+.5);vwall(sg,wOut,1.05,conM,oF,4);zoc(sg,wOut,oF);vwall(sg,i=>wOut(i)+.2,3.6,fM,oF,FENU).castShadow=false;
  // líneas de límite de velocidad (comienzo y fin) y carteles de 80
  const v0=(pL0+Math.round(30/ds))%N,v1=(pitN-Math.round(25/ds)+N)%N;stripF(()=>W/2+PBX.l0,()=>W/2+PBX.l1,.046,wl,i=>i===v0||i===v1);
  for(const[i,end]of[[v0,0],[v1,1]]){const o=sg*(wo+.55),x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o,sgn=mesh(G('pitSpd',()=>new THREE.CircleGeometry(.62,28)),lam(0xffffff,{map:pitTex(end?'80x':'80')}),false,false);sgn.position.set(x,H[i]+2.1,z);sgn.rotation.y=Math.atan2(tx[i],tz[i])+Math.PI;const pp=mesh(G('pitPost',()=>new THREE.BoxGeometry(.09,1.8,.09)),stl,false,false);pp.userData.keep=sgn.userData.keep=true;pp.position.set(x,H[i]+.84,z);apy(x,z,0,0,0,.05,.22,.6,H[i]+surf(i,o))}
  // nariz del muro con amortiguador amarillo y negro, y cartel PIT encima
  {const i=pL0,o=sg*(wo+.25),h=Math.atan2(tx[i],tz[i]),x=px[i]+nx[i]*o-tx[i]*1.6,z=pz[i]+nz[i]*o-tz[i]*1.6,at=mesh(G('pitNose',()=>new THREE.BoxGeometry(1.15,1.1,3.2)),lam(0xffffff,{map:pitTex('nose')}),true,true);at.userData.keep=true;at.position.set(x,H[i]+.48,z);at.rotation.y=h;apy(x,z,h,.55,1.58,0,.5,.8,H[i]+surf((i-Math.round(1.6/ds)+N)%N,o))}
  // carteles PIT con flecha hacia el lado de boxes: 300, 200 y 100 m antes de que se abra el carril, y en la nariz
  const rgt=(-tz[pL0]*nx[pL0]+tx[pL0]*nz[pL0])*sg>0,bG=G('pitBrd2',()=>new THREE.BoxGeometry(4.4,2.5,.16)),lgG=G('pitLeg2',()=>new THREE.BoxGeometry(.16,3.4,.16));
  for(const d of[300,200,100,0]){const i=d?(pL0-pEN-Math.round(d/ds)+N)%N:pL0,off=d?Math.max(WV+2.6,pRoad(i)+3.2):wo+.25,o=sg*off,x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(d&&near(x,z,24)<off-1.5)continue;
   const tm=lam(0xffffff,{map:pitTex((rgt?'r':'l')+d)}),b=mesh(bG,[stl,stl,stl,stl,tm,stl],true,false);b.userData.keep=true;const k=d?1:.5;b.scale.set(k,k,1);b.position.set(x,H[i]+(d?4.6:2.45),z);b.rotation.y=Math.atan2(tx[i],tz[i])+Math.PI;
   for(const q of d?[-1.6,1.6]:[-.48,.48]){const lg=mesh(lgG,stl,false,false);lg.userData.keep=true;lg.scale.y=d?1:.75;lg.position.set(x+nx[i]*q,H[i]+(d?1.62:1.2),z+nz[i]*q);apy(x+nx[i]*q,z+nz[i]*q,0,0,0,.08,.3,.6,H[i]+surf(i,o+q))}}
  // PIT pintado sobre el carril de entrada
  {const i=(pL0-Math.round(pEN*.22))%N,o=sg*(pSep(i)+pRoad(i))/2,m=mesh(G('pitPaint',()=>new THREE.PlaneGeometry(3,6.4)),new THREE.MeshLambertMaterial({map:pitTex('paint'),transparent:true,depthWrite:false,...po(-4,-6)}),false,true);m.userData.keep=true;m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,Math.atan2(tx[i],tz[i])+Math.PI,0);m.position.set(px[i]+nx[i]*o,H[i]+.05,pz[i]+nz[i]*o)}}
 // largada: línea, grilla y pórtico con semáforo
 const sl=mesh(new THREE.PlaneGeometry(W,1.6),lam(0xffffff,Object.assign({map:texCheck},po(-2,-4))),false,true);sl.rotation.set(-Math.PI/2,0,head);sl.position.set(px[0],.045,pz[0]);
 const tk={N,ds,px,pz,nx,nz,tx,tz,T};for(let s=0;s<8;s++){const gp=gridPos(s,tk);const gm=mesh(new THREE.PlaneGeometry(isF?2.8:2.2,.16),lineM,false,true);gm.rotation.set(-Math.PI/2,0,head);gm.position.set(gp.x+Math.sin(head)*(isF?3:1.3),.045,gp.z+Math.cos(head)*(isF?3:1.3))}
 const gan=new THREE.Group();gan.position.set(px[0],0,pz[0]);gan.rotation.y=head;grp.add(gan);
 const steel=std(0x2a2d33,.6,.4),gh=isF?7.5:6;
 // columnas en la línea de la barrera (del lado de boxes, sobre el muro de boxes): el arco cubre todo el ancho por donde se puede andar,
 // así nadie pasa por afuera ni atraviesa una columna (el muro frena antes). Si otro tramo comparte la escapatoria, la columna va
 // justo entre los dos corredores; si ni así queda fuera de alcance (la horquilla que desemboca en la meta), es un obstáculo sólido
 // con cubiertas al pie (trk.posts, ver postContact). En el grupo, +x local apunta hacia -n
 const WL0=W/2+RUN,gPost=[],gSol=[],gpo=s=>{if(pitS===s)return[pwo+.25,0];const at=d=>near(px[0]+nx[0]*s*d,pz[0]+nz[0]*s*d,d+2),d0=WV+.3;if(at(d0)>=WL0+.7)return[d0,0];
  let bd=WL0+.5,bv=-1;for(let d=WL0+.5;d<=WV+1.6;d+=.05){const v=at(d);if(v>bv){bv=v;bd=d}}return bv>=WL0+.45?[bd,0]:[d0,1]},gA=gpo(1),gB=gpo(-1),ga=-gA[0],gb=gB[0];
 for(const[x,sol]of[[ga,gA[1]],[gb,gB[1]]]){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,gh,.5),steel),wx=px[0]-nx[0]*x,wz=pz[0]-nz[0]*x;p.position.set(x,gh/2-.08,0);p.castShadow=true;gan.add(p);gPost.push([wx,wz]);if(sol)gSol.push([wx,wz,.5]);const fy=surf(0,-x);apy(wx,wz,head,.24,.24,0,.5,.75,fy);
  // sin muro de ese lado (o al alcance de los autos): pila de cubiertas pintadas al pie de la columna
  const s=-Math.sign(x);if(sol||pitS!==s&&!wallOK(0,s,WV+.5)){const tg=new THREE.CylinderGeometry(.5,.5,.2,18),tm=[lam(0xe9e9e9),lam(0xd8301f)];for(let j=0;j<4;j++){const t=new THREE.Mesh(tg,tm[j%2]);t.position.set(x,fy+.1+j*.22,0);t.castShadow=t.receiveShadow=true;gan.add(t)}apy(wx,wz,0,0,0,.48,.35,.85,fy)}}
 const bv=new THREE.Mesh(new THREE.BoxGeometry(gb-ga+.5,.7,.42),steel);bv.position.set((ga+gb)/2,gh-.4,0);bv.castShadow=true;gan.add(bv);
 const bt=banTex();bt.__own=1;const bm=new THREE.Mesh(new THREE.BoxGeometry(W+4.2,1.2,.5),[steel,steel,steel,steel,lam(0xffffff,{map:bt}),lam(0xffffff,{map:bt})]);bm.position.y=gh-.4;bm.castShadow=true;gan.add(bm);
 const lightMats=[];for(let i=0;i<3;i++){const hm=new THREE.Mesh(new THREE.BoxGeometry(.7,1.1,.55),steel);hm.position.set((i-1)*1.1,gh-1.7,-.05);gan.add(hm);const lm=new THREE.MeshStandardMaterial({color:0x1a0605,emissive:0x000000,roughness:.3});lightMats.push(lm);for(const y of[gh-1.45,gh-1.95]){const b=new THREE.Mesh(G('bulb',()=>new THREE.SphereGeometry(.17,12,8)),lm);b.userData.keep=true;b.position.set((i-1)*1.1,y,-.3);gan.add(b)}}
 // tribunas: frente a la largada y en las curvas lentas más vistosas
 const conc=lam(0xb9bcc2),seatM=lam(0xffffff,{map:texCrowd}),roofC=RQ?[0xdcdee0,0x8f9499,0x3a3e44,0x56677c]:[0xff3b24,0x1f4fd6,0xeceef0,0x2b2e34];let stand=null;// techos: chapa blanca, gris y azul acero (Baja mantiene los colores plenos)
 const mkStand=(x,z,ry,wd,rows,rc)=>{const tb=new THREE.Group();tb.position.set(x,-.08,z);tb.rotation.y=ry;grp.add(tb);{const c=.2-rows*.6;apy(x+Math.sin(ry)*c,z+Math.cos(ry)*c,ry,wd/2,.4+rows*.6,0,1.5,.6)}
  for(let r=0;r<rows;r++){const b=new THREE.Mesh(new THREE.BoxGeometry(wd,.7*(r+1),1.2),[conc,conc,conc,conc,seatM,conc]);b.position.set(0,.35*(r+1),-r*1.2);b.castShadow=b.receiveShadow=true;tb.add(b)}
  const back=new THREE.Mesh(new THREE.BoxGeometry(wd,rows*.7+2.3,.4),conc);back.position.set(0,(rows*.7+2.3)/2,-rows*1.2);back.castShadow=true;tb.add(back);
  for(let x2=-wd/2+1;x2<=wd/2-1;x2+=Math.max(8,wd/4)){const p=new THREE.Mesh(new THREE.BoxGeometry(.35,rows*.7+3.4,.35),steel);p.position.set(x2,(rows*.7+3.4)/2,-rows*1.2+.4);p.castShadow=true;tb.add(p)}
  const roof=new THREE.Mesh(new THREE.BoxGeometry(wd+2,.3,rows*1.2+3.5),lam(rc));roof.position.set(0,rows*.7+3.5,-rows*.6+.3);roof.rotation.x=-.06;roof.castShadow=true;tb.add(roof);return tb};
 // tribunas reales del circuito (OpenStreetMap): todas en dos mallas (estructura y público) para no sumar llamadas de dibujo
 // toda tribuna (real o generada): la huella entera, con escalones, columnas y el techo que vuela 2 m al frente, tiene que quedar detrás del muro
 // y lejos de cualquier otro tramo y de las columnas del arco; si no entra se corre hacia atrás (hasta 30 m) y, si tampoco, no se pone
 // (ni encima del edificio de boxes: algunas tribunas reales están sobre su techo)
 const enBox=(x,z)=>!!(pPL&&pPL.bld)&&pPL.box.some(c=>{const dx=x-c.x,dz=z-c.z,f=dx*c.tx+dz*c.tz,l=dx*c.nx+dz*c.nz;return f>-15&&f<5&&l>-12&&l<PBX.fa-PBX.bx+15});
 const clr=W/2+RUN+1.5,fits=(x0,z0,ln,dp,ry)=>{const c=Math.cos(ry),s=Math.sin(ry);for(const[gx,gz]of gPost){const dx=gx-x0,dz=gz-z0,a=dx*c-dz*s,b=dx*s+dz*c;if(Math.abs(a)<ln/2+1.4&&b>-dp-1.8&&b<2.46)return false}for(let a=-ln/2-1;a<=ln/2+1.01;a+=Math.max(2,ln/24))for(let b=-dp-1;b<=2.21;b+=Math.max(1.5,(dp+3.2)/8))if(near(x0+a*c+b*s,z0-a*s+b*c,clr+2)<clr||enBox(x0+a*c+b*s,z0-a*s+b*c))return false;return true};
 const fitBack=(x,z,ln,dp,ry)=>{for(let back=0;back<=30;back+=3){const x0=x-Math.sin(ry)*back,z0=z-Math.cos(ry)*back;if(fits(x0,z0,ln,dp,ry))return[x0,z0]}return null};
 const RS=typeof STANDS!=='undefined'&&STANDS[T.id];
 if(RS&&RS.length){const sp=[],cp=[],cu=[],e4=new THREE.Matrix4(),eq=new THREE.Quaternion(),UPV=V(0,1,0);let bi=1e9;
    for(let[fx,fz,ln,dp,ry,hh]of RS){const fb=fitBack(fx,fz,ln,dp,ry);if(!fb)continue;[fx,fz]=fb;const rows=Math.max(2,Math.min(isF?18:6,Math.round(dp/1.25))),rd=dp/rows,rh=Math.max(.55,Math.min(.8,(hh||rows*.9)/rows/1.35)),top=rows*rh,rc=roofC[Math.abs(Math.round(fx*7+fz*3))%4];
   eq.setFromAxisAngle(UPV,ry);e4.compose(V(fx,-.08,fz),eq,V(1,1,1));apy(fx-Math.sin(ry)*dp/2,fz-Math.cos(ry)*dp/2,ry,ln/2,dp/2+.15,0,1.5,.6);const add=(g,c)=>{g.applyMatrix4(e4);sp.push([g,c])};
   for(let r=0;r<rows;r++)add(new THREE.BoxGeometry(ln,rh*(r+1),rd).translate(0,rh*(r+1)/2,-rd*(r+.5)),0xb9bcc2);
   add(new THREE.BoxGeometry(ln,top+2.2,.4).translate(0,(top+2.2)/2,-dp),0xb0b3b8);
   if(dp>6){for(let x2=-ln/2+1;x2<=ln/2-1;x2+=Math.max(9,ln/6))add(new THREE.BoxGeometry(.35,top+3.4,.35).translate(x2,(top+3.4)/2,-dp+.4),0x2a2d33);add(new THREE.BoxGeometry(ln+2,.3,dp+3).translate(0,top+3.5,-dp/2+.6),rc)}
   // público: un plano inclinado sobre los escalones
   const pl=new THREE.PlaneGeometry(ln,Math.hypot(dp,top),1,1);pl.rotateX(-Math.atan2(top,dp));pl.translate(0,top/2+.06,-dp/2-.02);const uv=pl.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*ln/14,uv.getY(i)*rows);pl.applyMatrix4(e4);cp.push(pl);
   excl.push([fx,fz,Math.max(ln,dp)*.55]);const d0=Math.hypot(fx-px[0],fz-pz[0]);if(d0<bi){bi=d0;stand=[fx,fz]}}
  if(sp.length){const m=mesh(merge(sp),lam(0xffffff,{vertexColors:true}),true,true);m.userData.nl=1}
  if(cp.length){const tc=texCrowd.clone();tc.__own=1;tc.wrapS=tc.wrapT=THREE.RepeatWrapping;tc.needsUpdate=true;const g=mergeGeos(cp.map(g=>g.index?g.toNonIndexed():g));mesh(g,lam(0xffffff,{map:tc}),false,true)}
  if(stand&&bi>(isF?300:120))stand=null}
 else{
 {const so=W/2+RUN+11,sG=-pitS||place(so,36,10);
  if(sG){const o=sG*so,ry=head+sG*Math.PI/2,rows=isF?8:6;let put=null;
   // en una recta curva (Mónaco) la tribuna larga no entra: se acorta antes de resignarla
   for(const wd of isF?[90,70,50,36]:[34,26,20]){const fb=fitBack(px[0]+nx[0]*o,pz[0]+nz[0]*o,wd,rows*1.2,ry);if(fb){put=[fb[0],fb[1],wd];break}}
   if(put){mkStand(put[0],put[1],ry,put[2],rows,RQ?0xdcdee0:0xff3b24);excl.push([put[0],put[1],put[2]*.58]);stand=[put[0],put[1]]}}}
 const cs=brakeZ.slice().sort((a,b)=>b.a-a.a);let nst=0;
 for(const b of cs){if(nst>=(RS?0:isF?5:2))break;const i=(b.i+Math.round((isF?30:10)/ds))%N,s=-b.s,off=WV+(isF?14:9),x=px[i]+nx[i]*s*off,z=pz[i]+nz[i]*s*off,wd=isF?50:22;
  if(near(x,z,80)<off-3||excl.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]+wd/2))continue;const ry=Math.atan2(-nx[i]*s,-nz[i]*s),rows=isF?7:5,fb=fitBack(x,z,wd,rows*1.2,ry);if(!fb)continue;
  mkStand(fb[0],fb[1],ry,wd,rows,roofC[nst%4]);excl.push([fb[0],fb[1],wd*.6]);nst++}}
 // edificio de boxes
 let pitBld=false,bldI=null;const sP=isF?pitS:(-(stand?Math.sign((stand[0]-px[0])*nx[0]+(stand[1]-pz[0])*nz[0]):0)||place(pitO,40,9));
 // ancho del edificio: el más grande cuya huella (con el alero) no pise ningún tramo de la pista
 const pbW=(()=>{if(!sP||isF)return 0;const o=sP*(pitO+4.5),bx=px[0]+nx[0]*o,bz=pz[0]+nz[0]*o,ry=head+sP*Math.PI/2,c=Math.cos(ry),sn=Math.sin(ry);
  for(let w=40;w>=24;w-=8){let ok=true;for(let a=-w/2-1;a<=w/2+1.01&&ok;a+=4)for(const b of[1.5,-6,-12.5])if(near(bx+a*c+b*sn,bz-a*sn+b*c,pitO+6)<pitO+2.5){ok=false;break}if(ok)return w}return 0})();
 if(pbW){const pb=new THREE.Group(),o=sP*(pitO+4.5);pb.position.set(px[0]+nx[0]*o,0,pz[0]+nz[0]*o);pb.rotation.y=head+sP*Math.PI/2;grp.add(pb);excl.push([pb.position.x,pb.position.z,26]);
  const wd=pbW,hh=4.4,wall=lam(0xeceef0),dark=lam(0x1d2026),b=new THREE.Mesh(new THREE.BoxGeometry(wd,hh+.1,12),wall);b.position.set(0,hh/2-.05,-6);b.castShadow=b.receiveShadow=true;pb.add(b);apy(pb.position.x-Math.sin(pb.rotation.y)*6,pb.position.z-Math.cos(pb.rotation.y)*6,pb.rotation.y,wd/2,6,0,1.3,.65);
  const nd=Math.floor(wd/5.2);for(let i=0;i<nd;i++){const d=new THREE.Mesh(new THREE.PlaneGeometry(4.3,3.4),dark);d.position.set(-wd/2+2.6+i*5.2,1.7,.02);pb.add(d)}
  const r2=new THREE.Mesh(new THREE.BoxGeometry(wd+2,.35,14),lam(0x2b2e34));r2.position.set(0,hh+.15,-5.5);r2.castShadow=true;pb.add(r2);
  const st=new THREE.Mesh(new THREE.BoxGeometry(wd,.12,.9),lam(0xff3b24));st.position.set(0,hh-.6,.1);pb.add(st);bldI={x:pb.position.x,z:pb.position.z,ry:pb.rotation.y,w:wd,h:hh,f:false}}
 if(pitS){pitBld=pPL.bld;for(const c of pPL.box)for(const f of[-6,0])for(const l of[1.5,7,13])excl.push([c.x+c.tx*f+c.nx*l,c.z+c.tz*f+c.nz*l,8]);
  // el podio va en la terraza del módulo que queda unos metros después de la largada
  if(pitBld){let c=pPL.box[2];for(const q of pPL.box)if(q.j>1&&q.j<PBX.n-2&&Math.abs(q.b-14)<Math.abs(c.b-14))c=q;const l=pPL.fa-pPL.bx;bldI={x:c.x-c.tx*2.5+c.nx*l,z:c.z-c.tz*2.5+c.nz*l,ry:Math.atan2(-c.nx,-c.nz),w:PBX.P,h:PBX.h,f:true}}}
 if(pitS){const cw=i=>{const b=(i>N/2?i-N:i)*ds;return inPit(i,pitS)&&(!pitBld||b<pPL.b0-.5||b>pPL.b1+.5)&&wallOK(i,pitS,pitO+5.6)};vwall(pitS,pitO+5.1,1.05,conM,cw,4);zoc(pitS,pitO+5.1,cw);vwall(pitS,pitO+5.3,3.6,fM,cw,FENU).castShadow=false}
 // alambrado frente a la tribuna principal, carteles de frenado, puestos de banderilleros y publicidad
 for(const s of[-1,1]){const ok=i=>(i<Math.round(80/ds)||i>N-Math.round(80/ds))&&wallOK(i,s,WV+1.7)&&!inPitX(i,s);vwall(s,WV+1.2,isF?4:3.4,fM,ok,FENU).castShadow=false}
 if(isF){const bG=G('brdG',()=>new THREE.BoxGeometry(1.3,1.3,.12)),legG=G('brdL',()=>new THREE.BoxGeometry(.1,1.2,.1)),bms={};
  for(const b of brakeZ){const s=-b.s;for(const d of[150,100,50]){const i=(b.i-Math.round((d+40)/ds)+N)%N,o=s*(WV-.3),x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(near(x,z,20)<WV-1.4||inPitX(i,s))continue;
   const tm=bms[d]||(bms[d]=lam(0xffffff,{map:boardTex(String(d))}));const m=mesh(bG,[steel,steel,steel,steel,tm,steel],true,false);m.userData.keep=true;m.position.set(x,1.75,z);m.rotation.y=Math.atan2(tx[i],tz[i])+Math.PI;
   const lg=mesh(legG,steel,false,false);lg.userData.keep=true;lg.position.set(x,.5,z);apy(x,z,0,0,0,.06,.28,.6,surf(i,o))}}
  const mpG=G('mpost',()=>new THREE.BoxGeometry(2.2,2.4,2)),mpM=lam(0xf07a1a);for(let i=Math.round(120/ds);i<N;i+=Math.round(330/ds)){const s=(i/Math.round(330/ds)|0)%2?1:-1,o=s*(WV+3.2),x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(near(x,z,30)<WV+1.5||inPitX(i,s))continue;const m=mesh(mpG,mpM,true,false);m.userData.keep=true;m.position.set(x,1.12,z);m.rotation.y=Math.atan2(tx[i],tz[i]);apy(x,z,m.rotation.y,1.08,.98,0,.8,.7)}}
 const adG=new THREE.BoxGeometry(isF?8:6,isF?1.4:1.1,.18),adL=ads();let ac=0;
 for(let i=Math.round(40/ds);i<N;i+=Math.round((isF?60:34)/ds)){if(Math.abs(kx[i])>kth[0]*.6)continue;const s=(ac%2?1:-1);if(inPitX(i,s))continue;const o=s*(WV+1.7),x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(near(x,z,20)<WV+1)continue;const tex=adL[ac++%adL.length];const am=lam(0xffffff,{map:tex});const b=mesh(adG,[steel,steel,steel,steel,am,am],true,false);b.position.set(x,isF?1.25:1.05,z);
   b.rotation.y=Math.atan2(-nx[i]*s,-nz[i]*s);for(const e of[-2.6,2.6]){const lg2=mesh(G('adleg',()=>new THREE.BoxGeometry(.12,.7,.12)),steel,false,false);lg2.userData.keep=true;lg2.position.set(x+tx[i]*e,.25,z+tz[i]*e);apy(x+tx[i]*e,z+tz[i]*e,0,0,0,.07,.32,.65)}apy(x,z,b.rotation.y,isF?3.7:2.7,.02,0,.7,.38)}
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sv=V(1,1,1),pv=V(0,0,0);
 // agua: lago o río a un costado, mar, o lago dentro del circuito
 const DIRV=g=>[Math.sin(g*Math.PI/180),-Math.cos(g*Math.PI/180)];
 let wet=null;const wm=new THREE.MeshPhongMaterial({color:C(night?0x0c1a2c:E.sea?0x3b7a96:0x2f7ea6),specular:C(night?0x334466:0xbfe6ff),shininess:90});
 if(E.water||E.sea||E.river){const dv=T.wd!==undefined?DIRV(T.wd):(rr()<.5?[0,1]:[0,-1]);let mx=-1e9;for(let i=0;i<N;i++)mx=Math.max(mx,px[i]*dv[0]+pz[i]*dv[1]);
  const big=E.sea?1600:E.river?260:420,edge=mx+(T.urb?W/2+RUN+14:isF?90:46),dep=E.river?big:2*big+GS,ry=Math.atan2(dv[0],dv[1]);wet={d:dv,e:edge};
  const ctr=(o)=>[cx0+dv[0]*(edge+o-(cx0*dv[0]+cz0*dv[1])),cz0+dv[1]*(edge+o-(cx0*dv[0]+cz0*dv[1]))];
  const w=mesh(new THREE.PlaneGeometry(GS*1.6,dep,12,12),wm,false,false);w.rotation.set(-Math.PI/2,0,ry,'YXZ');const c1=ctr(dep/2);w.position.set(c1[0],.06,c1[1]);
  if(!E.sea||T.urb){const qy=mesh(new THREE.BoxGeometry(GS*1.6,1.2,3),lam(0x9a9a96),false,true);qy.rotation.y=ry;const c2=ctr(0);qy.position.set(c2[0],.1,c2[1])}else{const sd=mesh(new THREE.PlaneGeometry(GS*1.6,60),lam(0xe2d3a8),false,true);sd.rotation.set(-Math.PI/2,0,ry,'YXZ');const c2=ctr(-20);sd.position.set(c2[0],.05,c2[1])}}
 if(E.lake){let bx=0,bz=0,bd=0;for(let a=0;a<900;a++){const x=minx+rr()*(maxx-minx),z=minz+rr()*(maxz-minz),d=near(x,z,400);if(d>bd){bd=d;bx=x;bz=z}}const r=bd-W/2-RUN-14;if(r>30){const w=mesh(new THREE.CircleGeometry(r,48),wm,false,false);w.rotation.x=-Math.PI/2;w.position.set(bx,.06,bz);excl.push([bx,bz,r+6])}}
 const inWet=(x,z,m=6)=>wet&&x*wet.d[0]+z*wet.d[1]>wet.e-m;
 const freeAt=(x,z,r)=>{if(inWet(x,z))return false;for(const e of excl)if(Math.hypot(x-e[0],z-e[1])<e[2])return false;return near(x,z,r+8)>=r};
 // vegetación: la mayor parte cerca de la pista, donde se ve
 const pine=G('pine',()=>merge([[cyl(.16,.24,1.6,6).translate(0,.8,0),0x6b4a2e],[cone(1.9,3.1,7).translate(0,2.5,0),0x2e6b3a],[cone(1.5,2.6,7).translate(0,3.8,0),0x337741],[cone(1,2.1,7).translate(0,4.9,0),0x3a8447]]));
 const broad=G('broad',()=>merge([[cyl(.2,.3,2.3,6).translate(0,1.15,0),0x6b4a2e],[ico(1.7).translate(0,3.3,0),0x4c8a38],[ico(1.3).translate(1.1,2.8,.4),0x58973f],[ico(1.25).translate(-.95,3,-.35),0x478334],[ico(1.05).translate(.1,4.3,.2),0x5aa043]]));
 const palm=G('palm',()=>{const p=[[cyl(.14,.22,5,6).translate(0,2.5,0),0x8a6a45]];for(let i=0;i<6;i++){const f=new THREE.BoxGeometry(.5,.06,2.6).translate(0,0,1.3).rotateX(.35).rotateY(i*Math.PI/3).translate(0,5,0);p.push([f,0x3f8a3c])}return merge(p)});
 const shrub=G('shrub',()=>merge([[ico(1,1).scale(1.3,.7,1.2).translate(0,.4,0),0x8a8a4e],[ico(.7,1).scale(1,.7,1).translate(.9,.3,.3),0x7d7a44]]));
 const cypress=G('cypress',()=>merge([[cyl(.12,.16,.8,6).translate(0,.4,0),0x5a4028],[ico(1,1).scale(.75,3.6,.75).translate(0,3.6,0),0x2c5a34]]));
 const poplar=G('poplar',()=>merge([[cyl(.14,.2,1.6,6).translate(0,.8,0),0x6b5a3e],[ico(1,1).scale(1.1,3.4,1.1).translate(0,4.6,0),0x5d9a43]]));
 const rock=G('rock',()=>merge([[new THREE.DodecahedronGeometry(1,0).scale(1.2,.7,1),0x8d877a]]));
 const TG={pine,broad,palm,shrub,cypress,poplar},treeM=lam(0xffffff,{vertexColors:true});
 const nTree=Math.round(T.tree*(E.dense||1)*(night?.5:1)*([1.25,1,.8,.55][S.set.q]??1)),spread=isF?260:100;
 const spot=()=>{if(rr()<.75){const i=rr()*N|0,s=rr()<.5?1:-1,o=s*(WV+6+Math.pow(rr(),1.6)*(isF?200:70));return[px[i]+nx[i]*o,pz[i]+nz[i]*o]}return[minx-spread+rr()*(maxx-minx+2*spread),minz-spread+rr()*(maxz-minz+2*spread)]};
 const[tiM,tiD]=RQ?treeMats():[null,null];for(const[gk,share]of E.tr){const n=Math.round(nTree*share),im=new THREE.InstancedMesh(RQ?treeImpGeo(gk):TG[gk],RQ?tiM:treeM,n);if(RQ)im.customDepthMaterial=tiD;im.userData.keep=true;let c=0;for(let a=0;a<n*8&&c<n;a++){const[x,z]=spot();if(!freeAt(x,z,W/2+RUN+7))continue;const s=.75+rr()*.7;q.setFromAxisAngle(UP,rr()*6.3);im.setMatrixAt(c,m4.compose(pv.set(x,-.08,z),q,sv.set(s,s*(0.9+rr()*.3),s)));apy(x,z,0,0,0,.1*s,(gk==='shrub'?1.5:gk==='cypress'?1.2:1.9)*s,.62);im.setColorAt(c,new THREE.Color().setScalar(.82+rr()*.3));c++}im.count=c;im.castShadow=true;im.receiveShadow=true;im.userData.nl=1;grp.add(im)}
 if(E.rocks||E.dunes){const n=isF?220:90,im=new THREE.InstancedMesh(E.dunes?G('dune',()=>merge([[ico(1,1).scale(1,.32,1),0xd8c9a0]])):rock,treeM,n);im.userData.keep=true;let c=0;for(let a=0;a<n*8&&c<n;a++){const[x,z]=spot(),s=E.dunes?6+rr()*16:.5+rr()*2.4;if(!freeAt(x,z,W/2+RUN+3+s))continue;/* el radio del médano (hasta 22 m) también cuenta: el borde no toca la pista */q.setFromEuler(new THREE.Euler(E.dunes?0:rr()*.5,rr()*6,E.dunes?0:rr()*.5));im.setMatrixAt(c,m4.compose(pv.set(x,E.dunes?-.5:s*.25,z),q,sv.set(s,s,s)));im.setColorAt(c,new THREE.Color().setScalar(.85+rr()*.25));if(!E.dunes)apy(x,z,0,0,0,.75*s,.6*s,.6);c++}im.count=c;im.castShadow=!E.dunes;im.receiveShadow=true;im.userData.nl=1;grp.add(im)}
 // noche: torres de iluminación (mástil, cabezal con paneles LED orientado a la pista y su destello) y una máscara en planta
 // de la zona iluminada que oscurece el pasto, los cerros y los árboles lejos de la pista
 if(night){const hp=[],lp=[],gp=[],mp=[],ph=isF?22:13,hw=isF?3.6:2.4,hh=isF?1.5:1,mo=isF?5:3,lo2=WV+mo,step=Math.round((isF?44:26)/ds),eu=new THREE.Euler(0,0,0,'YXZ');
   const put=(arr,g,c,x,y,z,yaw,pit)=>{eu.set(pit,yaw,0);q.setFromEuler(eu);arr.push([g.clone().applyMatrix4(m4.compose(pv.set(x,y,z),q,sv.set(1,1,1))),c])};
   const poleG=new THREE.CylinderGeometry(isF?.17:.12,isF?.32:.2,ph,6,1,true),frG=new THREE.BoxGeometry(hw,hh,.28),lmG=new THREE.BoxGeometry(hw-.3,hh-.24,.08),armG=new THREE.BoxGeometry(.14,.14,1.3);
   for(let i=0;i<N;i+=step){const s=(i/step|0)%2?1:-1,o=s*lo2,x=px[i]+nx[i]*o,z=pz[i]+nz[i]*o;if(near(x,z,lo2+6)<lo2-2||(isF&&inPitX(i,s)))continue;
     const yaw=Math.atan2(-s*nx[i],-s*nz[i]),fx=Math.sin(yaw),fz=Math.cos(yaw),hx=x+fx*.65,hz=z+fz*.65,hy=ph-.2;
     put(hp,poleG,0x50545c,x,ph/2-.1,z,0,0);apy(x,z,0,0,0,.28,.5,.6);put(hp,armG,0x50545c,x+fx*.35,ph-.5,z+fz*.35,yaw,0);put(hp,frG,0x2c2f35,hx,hy,hz,yaw,.62);
     put(lp,lmG,0xffffff,hx+fx*.1,hy-.09,hz+fz*.1,yaw,.62);gp.push(hx+fx*.35,hy-.3,hz+fz*.35);mp.push([px[i]+nx[i]*s*W*.25,pz[i]+nz[i]*s*W*.25])}
   if(hp.length){const a=mesh(merge(hp),std(0xffffff,.55,.6,{vertexColors:true}),true,false);a.userData.keep=true;
     const b=mesh(merge(lp),new THREE.MeshBasicMaterial({color:C(0xfff8ee),toneMapped:false}),false,false);b.userData.keep=true;
     const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));
     const pts=new THREE.Points(pg,new THREE.PointsMaterial({map:texFlood,size:isF?13:7,sizeAttenuation:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,color:C(0xfff6ea)}));pts.userData.keep=true;grp.add(pts)}
   // máscara de luz: banda a lo largo de la pista con caída suave + charcos bajo cada torre
   const MG=140,ww=maxx-minx+2*MG,hh2=maxz-minz+2*MG,mpp=Math.max(ww,hh2)/1024,cw=Math.ceil(ww/mpp),ch=Math.ceil(hh2/mpp),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
   const g=cv.getContext('2d'),X=x=>(x-minx+MG)/mpp,Z=z=>(z-minz+MG)/mpp;g.fillStyle='#000';g.fillRect(0,0,cw,ch);g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round';
   for(const[wd,al]of[[W+2*RUN+(isF?90:50),.1],[W+2*RUN+(isF?36:20),.16],[W+2*RUN+8,.3]]){g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=wd/mpp;g.beginPath();for(let i=0;i<=N;i+=2){const j=i%N;i?g.lineTo(X(px[j]),Z(pz[j])):g.moveTo(X(px[j]),Z(pz[j]))}g.closePath();g.stroke()}
   const pr=(isF?80:40)/mpp;for(const[x,z]of mp){const r=g.createRadialGradient(X(x),Z(z),0,X(x),Z(z),pr);r.addColorStop(0,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(X(x)-pr,Z(z)-pr,pr*2,pr*2)}
   if(NLU.uNL.value)NLU.uNL.value.dispose();const mt=new THREE.CanvasTexture(cv);mt.flipY=false;mt.minFilter=mt.magFilter=THREE.LinearFilter;mt.generateMipmaps=false;NLU.uNL.value=mt;NLU.uNLb.value.set(minx-MG,minz-MG,1/(cw*mpp),1/(ch*mpp))}
 NLU.uNLo.value=night?1:0;
 if(night){const sp=new Float32Array(900*3);for(let i=0;i<900;i++){const t=rr()*6.283,ph2=Math.acos(rr()*.95);sp.set([Math.cos(t)*Math.sin(ph2)*1000,Math.cos(ph2)*1000,Math.sin(t)*Math.sin(ph2)*1000],i*3)}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.8}));stars.userData.sky=true;grp.add(stars)}
 // ciudad y cerros
 const bM=()=>lam(0xffffff,night?{map:texWin,emissive:C(0xffffff),emissiveMap:texWinN,emissiveIntensity:.9,color:C(0x5a6270)}:{map:texWin});
 if(E.city){const n=E.city>2?150:E.city>1?90:45,im=new THREE.InstancedMesh(G('bld',()=>new THREE.BoxGeometry(1,1,1).translate(0,.5,0)),bM(),n);let c=0;const a0=T.cd!==undefined?(()=>{const d=DIRV(T.cd);return Math.atan2(d[1],d[0])})():rr()*6.28,spr=T.cd!==undefined?1.5:2.4;for(let a=0;a<n*6&&c<n;a++){const t=a0+(rr()-.5)*spr,r=rad*(T.urb?.6:1)+(isF?(T.urb?260:520):300)+rr()*360,x=cx0+Math.cos(t)*r,z=cz0+Math.sin(t)*r;if(inWet(x,z)||near(x,z,60)<50)continue;const h=18+Math.pow(rr(),2)*(E.city>2?190:E.city>1?140:60),w=14+rr()*22;im.setMatrixAt(c,m4.compose(pv.set(x,0,z),q.setFromAxisAngle(UP,rr()*3),sv.set(w,h,w*(.6+rr()*.8))));im.setColorAt(c,new THREE.Color().setScalar(.7+rr()*.35));c++}im.count=c;grp.add(im)}
 if(T.urb){const n=320,im=new THREE.InstancedMesh(G('bld',()=>new THREE.BoxGeometry(1,1,1).translate(0,.5,0)),bM(),n);let c=0;const st=Math.round(26/ds);
  for(let i=0;i<N&&c<n;i+=st)for(const s of[-1,1]){const dpt=14+rr()*16,off=WV+6+dpt/2+rr()*8,x=px[i]+nx[i]*s*off,z=pz[i]+nz[i]*s*off;if(c>=n||inPitX(i,s)||inWet(x,z,dpt)||near(x,z,off+dpt)<off-1||excl.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]+dpt/2))continue;
   const h=12+Math.pow(rr(),1.6)*(E.city>2?70:40),w=18+rr()*14;im.setMatrixAt(c,m4.compose(pv.set(x,-.08,z),q.setFromAxisAngle(UP,Math.atan2(tx[i],tz[i])),sv.set(dpt,h,w)));apy(x,z,Math.atan2(tx[i],tz[i]),dpt/2,w/2,0,2.2,.6);im.setColorAt(c,new THREE.Color().setScalar(.62+rr()*.45));c++}
  im.count=c;im.castShadow=true;im.receiveShadow=true;grp.add(im)}
 if(T.lm)landmarks(T,{grp,mesh,lam,std,px,pz,nx,nz,tx,tz,N,ds,W,WV,near,minx,maxx,minz,maxz,rr,night,wet,excl,inWet,cx0,cz0});
 // cordillera continua en el horizonte (alto, color y nieve según el ambiente)
 {const NA=160,R0=rad+(isF?700:320),D=isF?900:420,hmax=(isF?120:60)*(E.tall===2?3.4:E.tall?1.9:.8),ph=[rr()*6,rr()*6,rr()*6],pos=[],col=[],hc=C(E.hill),hd=hc.clone().multiplyScalar(.72),sn=C(0xf2f4f6),tmp=new THREE.Color();
  const hAt=a=>{const n=.55+.25*Math.sin(a*3+ph[0])+.15*Math.sin(a*7+ph[1])+.08*Math.sin(a*17+ph[2]);return Math.max(.12,n)*hmax};
  const rows=[[0,0],[.35,.55],[.7,1],[1,.75]];
  for(let i=0;i<NA;i++){const a0=i/NA*Math.PI*2,a1=(i+1)/NA*Math.PI*2,h0=hAt(a0),h1=hAt(a1);
   for(let r=0;r<rows.length-1;r++){const[d0,f0]=rows[r],[d1,f1]=rows[r+1];const P=(a,d,f,h)=>[cx0+Math.cos(a)*(R0+D*d),f*h-2,cz0+Math.sin(a)*(R0+D*d)];
    const q=[P(a0,d0,f0,h0),P(a1,d0,f0,h1),P(a1,d1,f1,h1),P(a0,d0,f0,h0),P(a1,d1,f1,h1),P(a0,d1,f1,h0)];
    for(const v of q){pos.push(v[0],v[1],v[2]);const t=v[1]/(hmax*1.0);tmp.copy(hd).lerp(hc,clamp(t*1.6,0,1));if(E.snow&&v[1]>hmax*.62)tmp.copy(sn);col.push(tmp.r,tmp.g,tmp.b)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  mesh(g,RQ?photoMat('grass',0xffffff,{vertexColors:true,side:THREE.DoubleSide}):lam(0xffffff,{vertexColors:true,side:THREE.DoubleSide}),false,false).userData.nl=1}
 // la máscara nocturna afecta solo a lo que está lejos de la pista
 for(const o of grp.children)if(o.userData.nl)nlPatch(o.material);
 let apo=null;if(mP.length)grp.add(APY.muro(mP,mK));if(AP.length)grp.add(apo=APY.fijo(AP));
 scene.add(grp);
 // karting: lado y línea donde se asoman los mecánicos a festejar, atrás de las cubiertas y apenas pasada la meta (festejo.js)
 const fes=(()=>{if(isF)return null;const o=WV+.6,A=[];for(const s of sP?[sP,-sP]:[1,-1]){let k=0,l=0,a=null;for(let b=2;b<=10;b++){const i=((Math.round(b/ds)%N)+N)%N,x=px[i]+nx[i]*s*o,z=pz[i]+nz[i]*s*o;if(wallOK(i,s,WV+1.1)&&H[i]<.1)k++;if(!a)a=[x,z];l=Math.hypot(x-a[0],z-a[1])}if(k===9)A.push({s,o,l})}
  // si de un lado la barrera va por adentro de una curva cerrada, queda chico: se usa el más largo
  return A.find(a=>a.l>6)||A.sort((a,b)=>b.l-a.l)[0]||null})();
 trk={ti,tod,night,fes,apo,uq:UQ,qk:trkQK(),T,N,ds,L,W,H,surf,pit:pitS?Object.assign(pPL,{o:pitO,n:pitN,wo:pwo,en:pEN,ex:pEX,road:pRoad,sep:pSep}):null,wall:W/2+RUN,posts:gSol,bldg:bldI,kin,kout,px,pz,tx,tz,nx,nz,k,kl,lo:los,lx,lz,kerb,gravel,group:grp,near,bounds:{minx,maxx,minz,maxz},center:[cx0,cz0],rad,lights:lightMats,lineMesh,head,drs:dz,stand,vtc:{},brakeZ};
 setGantry(0,false);
}
function inDRS(i){const[a,b]=trk.drs;return a<=b?i>=a&&i<=b:i>=a||i<=b}
// velocidad objetivo por punto de la línea para una configuración de auto
function vtFor(st,bf=.8){const key=st.ci+'|'+st.vmax.toFixed(2)+'|'+st.lat.toFixed(2)+'|'+st.brk.toFixed(2)+'|'+bf;if(trk.vtc[key])return trk.vtc[key];
 const N=trk.N,ds=trk.ds,kl=trk.kl,v=new Float32Array(N);for(let i=0;i<N;i++){const k=Math.abs(kl[i]);v[i]=k<=st.df+1e-5?st.vmax*1.05:Math.min(st.vmax*1.05,Math.sqrt(st.lat/(k-st.df)))}
 for(let p=0;p<2;p++)for(let i=N-1;i>=0;i--){const n=v[(i+1)%N];v[i]=Math.min(v[i],Math.sqrt(n*n+2*brkOf(st,n)*bf*ds))}return trk.vtc[key]=v}
function paintLine(st){const vt=vtFor(st),N=trk.N,col=trk.lineMesh.geometry.attributes.color,r=C(0xff3b24),w=C(0xffffff);
 for(let i=0;i<N;i++){const k=Math.abs(trk.kl[i]),vr=k<=st.df?st.vmax:Math.sqrt(st.lat/Math.max(1e-6,k-st.df)),b=vt[i]<Math.min(vr,st.vmax)-1.2&&vt[(i+3)%N]<vt[i],c=b?r:w;for(let j=0;j<6;j++)col.setXYZ(i*6+j,c.r,c.g,c.b)}col.needsUpdate=true}
function setGantry(n,green){if(!trk)return;trk.lights.forEach((m,i)=>{m.emissive.copy(green?C(0x2bff6a):(i<n?C(0xff2a14):C(0x000000)));m.emissiveIntensity=green||i<n?3:0})}
function gridPos(slot,t=trk){const T=t.T,row=slot>>1,side=slot%2?-1:1,i=(t.N-Math.round((7+row*T.grid+(slot%2)*T.grid*.37)/t.ds))%t.N;return{i,x:t.px[i]+t.nx[i]*side*T.gx,z:t.pz[i]+t.nz[i]*side*T.gx,h:Math.atan2(t.tx[i],t.tz[i])}}
/* ---------- hitos de cada lugar: rueda gigante, esfera, estadio, hotel sobre la pista, torres y yates ---------- */
function landmarks(T,o){const{grp,mesh,lam,std,px,pz,nx,nz,tx,tz,N,W,WV,near,rr,night,wet,excl,inWet}=o,isF=T.type==='f';
 const at=(f,s,off)=>{const i=Math.round(f*N)%N;return{i,x:px[i]+nx[i]*s*off,z:pz[i]+nz[i]*s*off,h:Math.atan2(tx[i],tz[i])}};
 // lugar libre más grande dentro del trazado (para el estadio de Miami y la esfera de Las Vegas)
 const hole=()=>{let bx=0,bz=0,bd=0;for(let a=0;a<1400;a++){const x=o.minx+rr()*(o.maxx-o.minx),z=o.minz+rr()*(o.maxz-o.minz),d=near(x,z,500);if(d>bd&&!inWet(x,z)){bd=d;bx=x;bz=z}}return{x:bx,z:bz,r:bd}};
 const glow=(c,i=1.4)=>new THREE.MeshStandardMaterial({color:C(0x111111),emissive:C(c),emissiveIntensity:night?i:i*.35,roughness:.5});
 for(const[t,f,s,off]of T.lm){const g=new THREE.Group();grp.add(g);
  if(t==='rueda'){const p=at(f,s||1,off||150);if(near(p.x,p.z,90)<60)continue;const R2=42,steel=std(0xdfe3e8,.4,.6),hub=R2+8;g.position.set(p.x,0,p.z);g.rotation.y=p.h+Math.PI/2;
   const ring=new THREE.Mesh(new THREE.TorusGeometry(R2,.8,6,64),night?glow(0x7fd0ff,1.6):steel);ring.position.y=hub;g.add(ring);
   for(let k=0;k<16;k++){const a=k/16*Math.PI*2,sp=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,R2,4),steel);sp.position.set(Math.cos(a)*R2/2,hub+Math.sin(a)*R2/2,0);sp.rotation.z=a+Math.PI/2;g.add(sp);
    const cb=new THREE.Mesh(new THREE.BoxGeometry(3,3.4,3),night?glow([0xff4a6a,0xffd24a,0x5affc0,0x6aa8ff][k%4],1.2):lam([0xff3b24,0xf2c230,0x1f4fd6,0xeceef0][k%4]));cb.position.set(Math.cos(a)*R2,hub+Math.sin(a)*R2-2,0);g.add(cb)}
   for(const sx of[-1,1]){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.7,1.1,hub*1.1,6),steel);lg.position.set(sx*hub*.25,hub/2,0);lg.rotation.z=sx*.24;g.add(lg)}
   excl.push([p.x,p.z,R2])}
  else if(t==='esfera'){const h=hole();if(h.r<60)continue;const R2=Math.min(55,h.r-30);g.position.set(h.x,0,h.z);
   const sm=new THREE.MeshStandardMaterial({color:C(0x101418),emissive:C(0xffffff),emissiveMap:sphTex(),emissiveIntensity:night?1.25:.45,roughness:.4});const sp=new THREE.Mesh(new THREE.SphereGeometry(R2,48,32),sm);sp.position.y=R2*.92;sp.castShadow=true;g.add(sp);excl.push([h.x,h.z,R2+10])}
  else if(t==='estadio'){const h=hole();if(h.r<70)continue;const R2=Math.min(130,h.r-25);g.position.set(h.x,0,h.z);g.scale.set(1,1,.72);
   const bowl=new THREE.Mesh(new THREE.CylinderGeometry(R2,R2*.86,26,48,1,true),lam(0xd9dde2,{side:THREE.DoubleSide}));bowl.position.y=13;bowl.castShadow=true;g.add(bowl);
   const seat=new THREE.Mesh(new THREE.CylinderGeometry(R2*.84,R2*.5,22,48,1,true),lam(0x1e8a8a,{side:THREE.DoubleSide}));seat.position.y=12;g.add(seat);
   const roof=new THREE.Mesh(new THREE.RingGeometry(R2*.62,R2*1.04,48),lam(0xf2f3f4,{side:THREE.DoubleSide}));roof.rotation.x=-Math.PI/2;roof.position.y=31;g.add(roof);
   const fld=new THREE.Mesh(new THREE.PlaneGeometry(R2*.9,R2*.5),lam(0x3f9a46));fld.rotation.x=-Math.PI/2;fld.position.y=1.1;g.add(fld);
   for(let k=0;k<8;k++){const a=k/8*Math.PI*2,m=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,40,6),lam(0xeceef0));m.position.set(Math.cos(a)*R2*1.02,20,Math.sin(a)*R2*1.02);g.add(m)}excl.push([h.x,h.z,R2+12])}
  else if(t==='hotel'){const p=at(f,1,0),span=W+2*WV,bm=lam(0xeceef0),hc=Math.cos(p.h),hs=Math.sin(p.h);
   // los dos edificios son rectos y la pista curva por debajo: se acortan hasta que ninguno pise la escapatoria
   const clear=L2=>{for(const sx of[-1,1])for(let a=span/2+5;a<=span/2+39;a+=4)for(let b=-L2/2;b<=L2/2;b+=5){const x=sx*a;if(near(p.x+x*hc+b*hs,p.z-x*hs+b*hc,WV+3)<WV+1)return false}return true};
   const len=[180,150,120,90,70,50].find(clear)||40,gm=night?glow(0x7a5cff,1.1):std(0xc8d0da,.3,.5);g.position.set(p.x,0,p.z);g.rotation.y=p.h;
   for(const sx of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(34,30,len),bm);b.position.set(sx*(span/2+22),15,0);b.castShadow=true;g.add(b)}
   const br=new THREE.Mesh(new THREE.BoxGeometry(span+8,6,22),bm);br.position.set(0,27,0);g.add(br);
   const sh=new THREE.Mesh(new THREE.SphereGeometry(1,40,12,0,Math.PI*2,0,Math.PI/2),gm);sh.scale.set(span/2+60,22,len/2+30);sh.position.y=30;g.add(sh)}
  else if(t==='llamas'){const p=at(f,s||1,off||400);g.position.set(p.x,0,p.z);g.rotation.y=p.h;const hill=new THREE.Mesh(new THREE.ConeGeometry(130,40,24),lam(0xb7a07c));hill.position.y=18;g.add(hill);
   const fm=night?glow(0xff7a2a,1.5):std(0x5e7f9a,.15,.7);[[0,0,160],[-38,22,140],[36,26,130]].forEach(([x,z,h])=>{const t2=new THREE.Mesh(new THREE.CylinderGeometry(4,15,h,8),fm);t2.position.set(x,38+h/2,z);t2.scale.set(1,1,.62);t2.rotation.z=(x<0?.08:x>0?-.08:0);t2.castShadow=true;g.add(t2)})}
  else if(t==='yate'&&wet){const p=at(f,s||-1,0),d=wet.d,base=wet.e+14,hull=lam(0xf4f5f6),dk=lam(0x2b2e34);
   for(let k=0;k<14;k++){const along=(k-7)*22+rr()*6,out=base+(k%2)*26+rr()*6,px0=p.x-d[0]*(p.x*d[0]+p.z*d[1])+d[0]*out+(-d[1])*along,pz0=p.z-d[1]*(p.x*d[0]+p.z*d[1])+d[1]*out+d[0]*along;
    const b=new THREE.Group();b.position.set(px0,0,pz0);b.rotation.y=Math.atan2(d[0],d[1]);const L2=16+rr()*22;
    const hl=new THREE.Mesh(new THREE.BoxGeometry(L2*.28,2.2,L2),hull);hl.position.y=1.1;b.add(hl);const cab=new THREE.Mesh(new THREE.BoxGeometry(L2*.22,2,L2*.5),hull);cab.position.set(0,3.2,-L2*.08);b.add(cab);
    const win=new THREE.Mesh(new THREE.BoxGeometry(L2*.23,.7,L2*.48),night?glow(0xffd9a0,.9):dk);win.position.set(0,3.4,-L2*.08);b.add(win);g.add(b)}}}}
const sphTex=(()=>{let t=null;return()=>t||(t=ctex(256,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);['#ff3a6a','#ffb22a','#3ad0ff','#9a5aff','#ff3a6a'].forEach((c,i)=>gr.addColorStop(i/4,c));g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1)},true))})();
