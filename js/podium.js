/* ---------- ceremonia de podio ----------
   Escenario frente a los boxes, a la altura de la largada. Los tres primeros son el mismo piloto con esqueleto
   (modelado y animado en Blender: idle, wave, trophy, spray), cada uno con el color de su equipo. */
const POD={txt:null,src:null,on:false,t:0,grp:null,f:[],cp:new THREE.Vector3(),ct:new THREE.Vector3(),c0:null,c1:null,sp:null,hid:[],Y0:0};
const POD_SK=[0xe2b597,0xc99a78,0xa87454,0x8a5a3c,0xd9a888,0x6e452e],POD_T=[3.1,6.3,10.6];// fin del saludo, del trofeo y del champagne

/* ---------- trofeos ----------
   Cada Gran Premio entrega un trofeo propio y su diseño cambia casi todos los años. Acá hay familias inspiradas en las formas
   reales (no son copias): copa clásica de dos asas (Mónaco, Silverstone, Monza, Spa), espiga moderna, cuenco sobre pedestal y anillo.
   El de campeón es una copa grande de plata con base alta. Origen en la mano, eje Y hacia arriba, medidas en metros. */
const TROPHY_GP={monaco:'cup',silverstone:'cup',monza:'cup',spa:'cup',interlagos:'cup',montreal:'bowl',spielberg:'bowl',mogyorod:'bowl',zandvoort:'bowl',mexico:'bowl',
 singapur:'ring',abudhabi:'ring',vegas:'ring',lusail:'ring',baku:'ring',miami:'spire',austin:'spire',suzuka:'spire',shanghai:'spire',melbourne:'spire',madrid:'spire',montmelo:'spire'};
const _lin=c=>new THREE.Color(c).convertSRGBToLinear();
function trophyMats(){return{gold:new THREE.MeshStandardMaterial({color:_lin(0xf0c050),metalness:.9,roughness:.3,envMapIntensity:.7}),silver:new THREE.MeshStandardMaterial({color:_lin(0xdfe3e8),metalness:.85,roughness:.34,envMapIntensity:.6}),
 dark:new THREE.MeshStandardMaterial({color:_lin(0x1d2026),metalness:.2,roughness:.45}),glass:new THREE.MeshStandardMaterial({color:_lin(0xcfe8ff),metalness:.1,roughness:.05,transparent:true,opacity:.55})}}
const tLathe=(pts,m,seg=40)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);const o=new THREE.Mesh(g,m);o.castShadow=true;return o};
function makeTrophy(kind,metal){const M=trophyMats(),g=new THREE.Group(),mt=M[metal]||M.gold;
 const base=(h,r)=>{const b=tLathe([[0,0],[r,0],[r,h],[r*.82,h+.008],[0,h+.008]],M.dark,6);b.rotation.y=Math.PI/6;g.add(b);return h+.008};
 if(kind==='cup'||kind==='champ'){const k=kind==='champ'?1.45:1,y0=base(.07*k,.075*k);
  g.add(tLathe([[0,y0],[.05*k,y0],[.045*k,y0+.02*k],[.018*k,y0+.05*k],[.016*k,y0+.11*k],[.03*k,y0+.13*k],[.075*k,y0+.17*k],[.1*k,y0+.24*k],[.105*k,y0+.3*k],[.098*k,y0+.31*k],[.09*k,y0+.25*k],[0,y0+.2*k]].map(p=>p),kind==='champ'?M.silver:mt));
  for(const sd of[-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.055*k,.009*k,8,24,Math.PI*1.25),kind==='champ'?M.silver:mt);h.position.set(sd*.1*k,y0+.23*k,0);h.rotation.z=sd>0?-Math.PI*.62:Math.PI*1.62;h.castShadow=true;g.add(h)}
  if(kind==='champ'){const lid=tLathe([[0,y0+.36*k],[.08*k,y0+.3*k],[.1*k,y0+.31*k],[.02*k,y0+.37*k],[.025*k,y0+.4*k],[0,y0+.42*k]],M.silver);g.add(lid)}}
 else if(kind==='spire'){const y0=base(.06,.06);g.add(tLathe([[0,y0],[.04,y0],[.012,y0+.05],[.03,y0+.2],[.045,y0+.33],[.008,y0+.46],[0,y0+.46]],mt))}
 else if(kind==='bowl'){const y0=base(.05,.07);g.add(tLathe([[0,y0],[.045,y0],[.012,y0+.03],[.012,y0+.16],[.06,y0+.19],[.14,y0+.25],[.145,y0+.265],[.13,y0+.255],[0,y0+.21]],mt))}
 else{const y0=base(.06,.06);const r=new THREE.Mesh(new THREE.TorusGeometry(.13,.022,16,48),mt);r.position.y=y0+.16;r.castShadow=true;g.add(r);
  const st=tLathe([[0,y0],[.03,y0],[.014,y0+.035],[0,y0+.04]],mt);g.add(st);const d=new THREE.Mesh(new THREE.CircleGeometry(.108,40),M.glass);d.position.y=y0+.16;g.add(d)}
 g.scale.setScalar(kind==='champ'?1.15:1.3);return g}
// trofeo según categoría y fecha: Fórmula Mundial por Gran Premio; F2 y F3 plata; F4, Regional y karting copa dorada
function trophyFor(pos){const cid=CATS[RC.ci].id,tid=trk.T.id,metal=pos===0?'gold':'silver';
 if(cid==='fm'){const k=TROPHY_GP[tid]||'spire';return makeTrophy(k,k==='ring'||k==='spire'?(pos===0?'gold':'silver'):metal)}
 if(cid==='f2'||cid==='f3')return makeTrophy('spire',metal);return makeTrophy('cup',metal)}
// campeón matemático: tu ventaja supera los puntos que quedan en juego (contando esta carrera como terminada)
function wkMaxLeft(c,from){let s=0;for(let r=c.round;r<c.tracks.length;r++){const ss=wkSessions(c.ci,(c.flags||[])[r]||{}),i0=r===c.round?from:0;
  ss.forEach((x,i)=>{if(i<i0)return;if(x.k==='r')s+=x.pts[0]+(x.fl?1:0);else if(ss.some(y=>y.pole===x.id))s+=2})}return s}
function champClinch(){if(!RC||RC.mode!=='career'||!S.car)return false;const c=S.car;if(c.cel===c.season)return false;const se=RC.ses||wkSes(c);if(!se||se.k!=='r')return false;
 const rk=podRank(),tot=Object.assign({},c.pts);const flk=flWin(rk,{dnf:player.dnf});rk.forEach((k,i)=>{const n=k===player?'Vos':k.name;tot[n]=(tot[n]||0)+sesPts(se,i,k,{dnf:player.dnf},flk)});
 const me=tot.Vos||0,oth=Math.max(0,...Object.entries(tot).filter(([n])=>n!=='Vos').map(e=>e[1]));return me>oth&&me-oth>wkMaxLeft(c,wkOf(c).s+1)}
function podLoad(){if(POD.src||!THREE.GLTFLoader)return POD.src;const plain=()=>fetch('models/stand.json').then(r=>r.ok?r.text():null).then(t=>{POD.txt=t});
 POD.src=(QZ_OK?fetch('models/stand.z.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(qzGLB).then(b=>{POD.txt=b}).catch(plain):plain()).catch(()=>{});return POD.src}
function podRank(){const rk=karts.slice();rk.sort((a,b)=>raceEstimate(a)-raceEstimate(b));return rk}
function podWant(){if(!POD.txt||SIM||!RC||['tt','quali','prac','preview'].includes(RC.mode)||karts.length<3)return false;const m=S.set.pod??1;if(m===2)return false;return m===0||podRank().indexOf(player)<3||champClinch()}
function podFig(){return new Promise((res,rej)=>new THREE.GLTFLoader().parse(POD.txt,'models/',res,rej))}
// número del escalón: el lienzo tiene la proporción de la cara (1,7 m de ancho por la altura de cada escalón), así el número no se estira ni se aplasta
function podTex(n,a=1){const w=256,h=Math.max(48,Math.round(w*a)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#2b2f36';x.fillRect(0,0,w,h);
 const fs=Math.round(Math.min(h*.74,150));x.fillStyle='#e9ebee';x.font=`700 ${fs}px RiseD,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),w/2,h*.54);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function podDot(){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,15);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)}
// dónde va el podio, como en la realidad según la categoría: en las fórmulas es un balcón en el primer piso del edificio de boxes,
// sobre la calle de boxes y mirando a la recta principal; en karting es un podio bajo en el paddock, frente al edificio.
// Nunca en la calle de boxes ni en la pista: sin edificio se busca un lugar libre a un costado de la recta, lejos de todos los tramos.
function podSite(){const b=trk.bldg,t=new THREE.Vector3(trk.tx[0],0,trk.tz[0]);
 if(b){const X=new THREE.Vector3(Math.cos(b.ry),0,-Math.sin(b.ry)),D=new THREE.Vector3(Math.sin(b.ry),0,Math.cos(b.ry)),el=!!b.f,
   xl=el?clamp(12*X.dot(t),4.4-b.w*.3,b.w*.3-4.4):0,zl=el?-1.2:1.85;
  return{B:new THREE.Vector3(b.x+X.x*xl+D.x*zl,0,b.z+X.z*xl+D.z*zl),D,Y0:el?b.h+.325:0,el}}
 const p=trk.pit,sd=p?p.s:1,N=trk.N,lapL=N*trk.ds,free=(x,z,cl)=>{for(let j=0;j<N;j+=2){const dx=trk.px[j]-x,dz=trk.pz[j]-z;if(dx*dx+dz*dz<cl*cl)return false}return true},DM=[12,24,0,36,-12,48,-24];
 /* primero cerca de la recta principal; si no hay lugar libre, se recorre toda la vuelta (cada 8 m) y se aceptan más metros de separación */
 for(let d=56;d<lapL/2;d+=8)DM.push(d,-d);
 for(const cl of[trk.wall+6,trk.wall+3])for(const dm of DM)for(const s of p?[sd,-sd]:[1,-1])for(const ex of[0,5,10,16,24]){const i=((Math.round(dm/trk.ds)%N)+N)%N,lat=s*((p?p.o+6:trk.wall+6)+ex+4),
   B=new THREE.Vector3(trk.px[i]+trk.nx[i]*lat,0,trk.pz[i]+trk.nz[i]*lat),D=new THREE.Vector3(-trk.nx[i]*s,0,-trk.nz[i]*s),R=new THREE.Vector3(-D.z,0,D.x);
  if([[-4.3,-2],[4.3,-2],[-4.3,3.2],[4.3,3.2],[0,0]].every(([r,l])=>free(B.x+R.x*r-D.x*l,B.z+R.z*r-D.z*l,cl)))return{B,D,Y0:0,el:false}}
 const lat=sd*(trk.wall+10);return{B:new THREE.Vector3(trk.px[0]+trk.nx[0]*lat,0,trk.pz[0]+trk.nz[0]*lat),D:new THREE.Vector3(-trk.nx[0]*sd,0,-trk.nz[0]*sd),Y0:0,el:false}}
async function podStart(){if(POD.on)return;POD.on=true;state='podium';calm();
 const rk0=podRank().slice(0,3);POD.champ=champClinch();POD.only=POD.champ&&!rk0.includes(player);const rk=POD.only?[player]:rk0,p=trk.pit,ds=trk.ds,N=trk.N,i=Math.round(12/ds)%N;
 // marco: B centro del escenario (Y0 = altura del piso del podio), L hacia el fondo del escenario, D hacia donde miran los pilotos (la recta)
 const site=podSite(),B=site.B,D=site.D,L=D.clone().negate(),R=new THREE.Vector3(-D.z,0,D.x),Y0=site.Y0;
 POD.B=B;POD.L=L;POD.R=R;POD.Y0=Y0;
 const grp=new THREE.Group();POD.grp=grp;scene.add(grp);
 const yaw=Math.atan2(D.x,D.z),place=(o,r,l,y)=>{o.position.copy(B).addScaledVector(R,r).addScaledVector(L,l);o.position.y=Y0+y;o.rotation.y=yaw;grp.add(o);return o};
 const mStep=new THREE.MeshStandardMaterial({color:0x34383f,roughness:.55}),mTop=new THREE.MeshStandardMaterial({color:0x3b3f46,roughness:.5}),mBack=new THREE.MeshStandardMaterial({color:0x1b1e23,roughness:.8}),mBar=new THREE.MeshStandardMaterial({color:0xc9ccd1,roughness:.35,metalness:.6});
 place(new THREE.Mesh(new THREE.BoxGeometry(7.6,.14,4.2),new THREE.MeshStandardMaterial({color:0x26292e,roughness:.7})),0,.6,.07).receiveShadow=true;
 const H=[1.05,.72,.46],XO=[0,1.75,-1.75];
 for(let j=0;j<3;j++){const g=new THREE.BoxGeometry(1.7,H[j],1.5),mf=new THREE.MeshStandardMaterial({map:podTex(j+1,H[j]/1.7),roughness:.6});
  const m=place(new THREE.Mesh(g,[mStep,mStep,mTop,mStep,mf,mStep]),XO[j],0,.14+H[j]/2);m.castShadow=m.receiveShadow=true}
 const bk=place(new THREE.Mesh(new THREE.BoxGeometry(7.6,3.6,.16),mBack),0,1.6,1.8);bk.receiveShadow=true;place(new THREE.Mesh(new THREE.BoxGeometry(7.6,.08,.2),mBar),0,1.58,3.62);
 // en el balcón: baranda de vidrio al frente y a los costados (los números se siguen viendo a través)
 if(site.el){const mG=new THREE.MeshStandardMaterial({color:0xd5e4ee,roughness:.05,metalness:.1,transparent:true,opacity:.2,depthWrite:false});
  place(new THREE.Mesh(new THREE.BoxGeometry(7.6,1.05,.04),mG),0,-1.48,.665);place(new THREE.Mesh(new THREE.BoxGeometry(7.66,.06,.08),mBar),0,-1.48,1.22);
  for(const s of[-1,1]){place(new THREE.Mesh(new THREE.BoxGeometry(.04,1.05,3.1),mG),s*3.8,.07,.665);place(new THREE.Mesh(new THREE.BoxGeometry(.08,.06,3.1),mBar),s*3.8,.07,1.22)}}
 // ocultar autos y boxes mientras dura la ceremonia
 POD.hid=[];for(const k of karts)if(k.m.g.visible){k.m.g.visible=false;POD.hid.push(k.m.g)}if(CREW.grp&&CREW.grp.visible){CREW.grp.visible=false;POD.hid.push(CREW.grp)}if(debG&&debG.visible){debG.visible=false;POD.hid.push(debG)}
 // las rejas (el tejido sobre los muros) tapaban la celebración desde la cámara: se ocultan mientras dura
 if(typeof texFence!=='undefined')scene.traverse(o=>{if(o.isMesh&&o.visible&&o.material&&o.material.map===texFence){o.visible=false;POD.hid.push(o)}});
 /* árboles y rocas (instanciados) delante del podio, donde va la cámara: se esconden bajo el piso y vuelven al terminar */
 POD.ims=[];{const v=new THREE.Vector3();scene.traverse(o=>{if(!o.isInstancedMesh||!o.visible)return;for(let p=o.parent;p;p=p.parent)if(p===CREW.grp)return;const a=o.instanceMatrix.array,sv=[];for(let j=0;j<o.count;j++){v.set(a[j*16+12],a[j*16+13],a[j*16+14]).applyMatrix4(o.matrixWorld);const dx=v.x-B.x,dz=v.z-B.z,fl=dx*D.x+dz*D.z,lr=dx*R.x+dz*R.z;if(fl>-3&&fl<17&&Math.abs(lr)<9){sv.push(j,a[j*16+13]);a[j*16+13]-=900}}if(sv.length){o.instanceMatrix.needsUpdate=true;POD.ims.push([o,sv])}})}
 const lbl=$('#podN');lbl.innerHTML=POD.only?'':rk.map((k,j)=>`<span><em>${j+1}</em>${esc(k.name||"")}</span>`).join('');show('pod');snd('cheer');
 POD.t=POD.only?POD_T[2]:0;POD.f=[];POD.ph=-1;POD.end=POD.champ?POD_T[2]+7.5:POD_T[2];if(POD.champ)S.car.cel=S.car.season;
 const lin=c=>new THREE.Color(c).convertSRGBToLinear();
 try{const gs=await Promise.all(rk.map(()=>podFig()));if(!POD.on){return}
  gs.forEach((g,j)=>{const o=g.scene,k=rk[j];o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.frustumCulled=false;const n=m.material.name;
    const sm=k.m&&k.m.M&&(k.m.M.suit||k.m.M.suitb);/* el traje es el mismo que usa en carrera (el tuyo, el del creador de piloto) */if(n==='suitb')m.material.color.copy(sm?sm.color:lin(k.color||0xffffff));if(n==='cap')m.material.color.copy(lin(k.color||0xffffff));if(n==='gold'){m.material.metalness=.35;m.material.roughness=.28;m.material.color.setRGB(.95,.66,.22)}if(n==='skin')m.material.color.copy(lin(POD_SK[[...String(k.name||'')].reduce((a,c)=>a+c.charCodeAt(0),0)%POD_SK.length]))});
   place(o,XO[j],0,.14+H[j]);const mx=new THREE.AnimationMixer(o),A={};for(const c of g.animations)A[c.name]=mx.clipAction(c);
   const tr0=o.getObjectByName('trophy'),bot=o.getObjectByName('bottle');let tro=null;if(tr0){tr0.visible=false;tro=trophyFor(j);tro.position.copy(tr0.position);tro.quaternion.copy(tr0.quaternion);tro.visible=false;tr0.parent.add(tro)}if(bot)bot.visible=false;
   let ctro=null;if(POD.champ&&k===player&&tr0){ctro=makeTrophy('champ');ctro.position.copy(tr0.position);ctro.quaternion.copy(tr0.quaternion);ctro.visible=false;tr0.parent.add(ctro)}
   if(A.idle){A.idle.play();A.idle.time=j*.4}POD.f.push({o,mx,A,tro,ctro,bot,cur:A.idle,dl:j*.25,yaw,me:k===player,tw:0})})}catch(e){console.warn('podio',e)}
 // champagne
 const n=900,pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3).fill(-999),3));
 POD.sp={pts:new THREE.Points(pg,new THREE.PointsMaterial({color:0xfff4d6,size:.055,map:podDot(),alphaTest:.02,transparent:true,opacity:.9,depthWrite:false})),v:new Float32Array(n*3),life:new Float32Array(n),i:0,n};POD.sp.pts.frustumCulled=false;grp.add(POD.sp.pts);
 // papelitos del campeón en los colores del equipo
 if(POD.champ){const m=700,cg=new THREE.BufferGeometry(),col=new Float32Array(m*3),pos=new Float32Array(m*3),tc=new THREE.Color(player.color||0xff3b24),pal=[tc,new THREE.Color(0xffffff),new THREE.Color(0xf0c050)];
  for(let i=0;i<m;i++){const c=pal[i%3];col.set([c.r,c.g,c.b],i*3);pos.set([0,-999,0],i*3)}cg.setAttribute('position',new THREE.BufferAttribute(pos,3));cg.setAttribute('color',new THREE.BufferAttribute(col,3));
  POD.cf={pts:new THREE.Points(cg,new THREE.PointsMaterial({size:.07,vertexColors:true})),v:new Float32Array(m*3),n:m,go:false};POD.cf.pts.frustumCulled=false;grp.add(POD.cf.pts)}else POD.cf=null}
function podPlay(f,nm,fade=.35){const a=f.A[nm];if(!a||a===f.cur)return;a.reset().play();if(f.cur)f.cur.crossFadeTo(a,fade,false);f.cur=a}
const _podv=new THREE.Vector3(),_podd=new THREE.Vector3(),_podt=new THREE.Vector3();
// a quién apunta cada uno: el ganador alterna entre segundo y tercero; los otros, al ganador. Devuelve el giro del cuerpo
function podAim(f,t){const i=POD.f.indexOf(f),T=POD.f.length>2&&i===0?POD.f[1+(Math.floor(t*.9)%2)]:POD.f[0];f.aim=T===f?null:T;if(!f.aim)return 0;
 const d=T.o.position.clone().sub(f.o.position),a=Math.atan2(d.x,d.z);let w=a-f.yaw;while(w>Math.PI)w-=2*Math.PI;while(w<-Math.PI)w+=2*Math.PI;return w*.55}
function podUpdate(dt){if(!POD.on)return;POD.t+=dt;const t=POD.t,B=POD.B,L=POD.L,R=POD.R;
 const ph=t<POD_T[0]?0:t<POD_T[1]?1:t<POD_T[2]?2:t<POD.end?4:3;
 for(const f of POD.f){const tl=t-f.dl;
  if(ph===0&&tl>.4)podPlay(f,'wave');if(ph===1){podPlay(f,'trophy');if(f.tro)f.tro.visible=true}
  if(ph===2){podPlay(f,'spray');if(f.tro)f.tro.visible=false;if(f.bot)f.bot.visible=true}
  // champagne cruzado: cada uno gira hacia los otros dos
  const tg=ph===2&&POD.f.length>1?podAim(f,t):0;f.tw+=(tg-f.tw)*Math.min(1,dt*3);f.o.rotation.y=f.yaw+f.tw;
  if(ph===4){if(f.me){podPlay(f,'trophy');if(f.bot)f.bot.visible=false;if(f.ctro)f.ctro.visible=true}else{podPlay(f,'wave');if(f.bot)f.bot.visible=false}}
  f.mx.update(dt)}
 if(ph===4&&!POD.cb){POD.cb=1;const y=2025+S.car.season;$('#podN').innerHTML=`<span class="ch"><em>${LANG==='en'?'Champion':'Campeón'} ${y}</em>${esc(tr(CATS[RC.ci].n))}</span>`;snd('cheer')}
 // cámara: plano general que se acerca, cambio de lado al trofeo y cerrado al champagne
 const e=ph===0?sstep(0,POD_T[0],t):ph===1?sstep(POD_T[0],POD_T[1],t):ph===4?sstep(POD_T[2],POD_T[2]+2.5,t):sstep(POD_T[1],POD_T[2],t);
 const xm=POD.f.find(f=>f.me),xo=xm?xm.o.position.clone().sub(B).dot(R):0;
 const shot=ph===0?[[-13.5,3.4,-2],[-10.5,2.9,-1]]:ph===1?[[-8.6,2.4,2.6],[-7.6,2.3,1.6]]:ph===4?[[-9,1.6,xo+2.4],[-5.2,2.4,xo+.8]]:[[-7.2,2.1,-1.4],[-6.4,2.2,-.6]];
 const a=shot[0],b=shot[Math.min(1,shot.length-1)],dl=lerp(a[0],b[0],e),h=lerp(a[1],b[1],e),dr=lerp(a[2],b[2],e);
 POD.cp.copy(B).addScaledVector(L,dl).addScaledVector(R,dr);POD.cp.y=POD.Y0+h;POD.ct.copy(B).addScaledVector(L,.2);if(ph===4)POD.ct.addScaledVector(R,xo);POD.ct.y=POD.Y0+(ph===0?1.7:ph===4?2.5:1.95);
 // champagne desde la punta de cada botella
 const S2=POD.sp;if(S2){const P=S2.pts.geometry.attributes.position.array;
  if(ph===2)for(const f of POD.f){if(!f.bot||t-f.dl<POD_T[1]+.75)continue;f.bot.updateWorldMatrix(true,false);f.bot.localToWorld(_podv.set(0,.34,0));_podd.set(0,1,0).transformDirection(f.bot.matrixWorld);
   if(f.aim){_podt.copy(f.aim.o.position);_podt.y+=1.75;_podt.sub(_podv).normalize();_podd.multiplyScalar(.35).addScaledVector(_podt,.65);_podd.y+=.22;_podd.normalize()}
   for(let q=0;q<9;q++){const i=S2.i;S2.i=(S2.i+1)%S2.n;const sp=5+Math.random()*3.5;P[i*3]=_podv.x;P[i*3+1]=_podv.y;P[i*3+2]=_podv.z;
    S2.v[i*3]=_podd.x*sp+(Math.random()-.5)*1.4;S2.v[i*3+1]=_podd.y*sp+(Math.random()-.5)*1.4;S2.v[i*3+2]=_podd.z*sp+(Math.random()-.5)*1.4;S2.life[i]=1.1+Math.random()*.5}}
  for(let i=0;i<S2.n;i++){if(S2.life[i]<=0)continue;S2.life[i]-=dt;if(S2.life[i]<=0||P[i*3+1]<POD.Y0+.05){P[i*3+1]=-999;S2.life[i]=0;continue}
   S2.v[i*3+1]-=9*dt;P[i*3]+=S2.v[i*3]*dt;P[i*3+1]+=S2.v[i*3+1]*dt;P[i*3+2]+=S2.v[i*3+2]*dt}
  S2.pts.geometry.attributes.position.needsUpdate=true}
 const C=POD.cf;if(C&&ph===4){const P=C.pts.geometry.attributes.position.array;
  if(!C.go){C.go=1;for(let i=0;i<C.n;i++){const r=Math.random()*3.4;P[i*3]=B.x+R.x*(Math.random()-.5)*7+L.x*(Math.random()*3-1);P[i*3+1]=POD.Y0+4+Math.random()*4;P[i*3+2]=B.z+R.z*(Math.random()-.5)*7+L.z*(Math.random()*3-1);C.v[i*3]=Math.random()*6;C.v[i*3+1]=.8+Math.random()*.9}}
  for(let i=0;i<C.n;i++){P[i*3+1]-=C.v[i*3+1]*dt;C.v[i*3]+=dt*3;P[i*3]+=Math.sin(C.v[i*3])*.25*dt;P[i*3+2]+=Math.cos(C.v[i*3]*.8)*.25*dt;if(P[i*3+1]<POD.Y0+.1)P[i*3+1]=POD.Y0+4+Math.random()*3}
  C.pts.geometry.attributes.position.needsUpdate=true}
 if(ph===3)podEnd()}
function podClear(){if(POD.grp){scene.remove(POD.grp);POD.grp.traverse(o=>{if(o.isMesh||o.isPoints){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}})}
 POD.grp=null;POD.f=[];POD.sp=null;POD.cf=null;POD.cb=0;POD.champ=false;POD.only=false;for(const o of POD.hid)o.visible=true;POD.hid=[];for(const[o,sv]of POD.ims||[]){const a=o.instanceMatrix.array;for(let q=0;q<sv.length;q+=2)a[sv[q]*16+13]=sv[q+1];o.instanceMatrix.needsUpdate=true}POD.ims=[];POD.on=false}
function podEnd(){if(!POD.on)return;podClear();finishRace()}
window.SCRPOD={ok(){podEnd()},back(){podEnd()}};
$('#bPod').onclick=()=>{snd('ok');podEnd()};
