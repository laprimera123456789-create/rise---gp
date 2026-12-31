/* ================= espejos del auto =================
   El vidrio es una pieza propia: rectángulo de puntas redondeadas, apenas convexo y con su marco. Cada espejo tiene su cámara, parada en el vidrio y mirando para
   atrás: se ven la goma trasera propia, el pontón y la pista, como en un auto de verdad. Qué punto de esa imagen va en cada punto del vidrio sale de la ley de
   reflexión (el rayo del ojo rebotado en la normal), así el reflejo cambia bien entre la cámara T y la cabina. Se dibuja un espejo por vez, alternando.
   R: curvatura (1/radio en metros). D: hacia dónde queda apuntado el centro (afuera, abajo). fx, fy: medio campo de la cámara, en tangentes. al: alto mínimo del vidrio */
const RTV={R:1/.95,D:[.15,-.045],fx:.47,fy:.15,al:.058,rc:.011,bo:.0032,t:null,c:null,m:null,f:0};
const _rvB=new THREE.Matrix4(),_rvI=new THREE.Matrix4(),_rvE=new THREE.Vector3(),_rvN=new THREE.Vector3(),_rvD=new THREE.Vector3();
// plano y medidas del vidrio de cada lado, sacados de los triángulos del modelo (s 1 = izquierda)
function rtvLados(M){const t=M.tri,V=THREE.Vector3,o=[];for(const s of[1,-1]){const n=new V(),a=new V(),b=new V(),c=new V(),P=[];
  for(let i=0;i<t.length;i+=9){if(t[i]*s<0)continue;a.fromArray(t,i);b.fromArray(t,i+3);c.fromArray(t,i+6);P.push(a.clone(),b.clone(),c.clone());b.sub(a);c.sub(a);b.cross(c);if(b.z>0)b.negate();n.add(b)}
  if(!P.length)return null;n.normalize();const x=new V(0,1,0).cross(n).normalize(),y=n.clone().cross(x).normalize();let u0=9,u1=-9,v0=9,v1=-9,w1=-9;for(const p of P){const u=p.dot(x),v=p.dot(y);u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);w1=Math.max(w1,p.dot(n))}
  o.push({s,n,x,y,w:(u1-u0)/2,h:(v1-v0)/2,c:x.clone().multiplyScalar((u0+u1)/2).addScaledVector(y,(v0+v1)/2).addScaledVector(n,w1)})}return o}
// el vidrio del modelo es más bajo que el reglamentario (200 × 60 mm): la carcasa se estira en alto alrededor de su centro. Se hace una vez, al armar el modelo
function rtvCaja(T){const M=T&&T.mir;if(!M||!M.tri||M.k)return;const L=rtvLados(M);if(!L)return;const l=L[0],k=M.k=Math.max(1,RTV.al/2/l.h);if(k<1.03)return;const yc=l.c.y,z0=l.c.z-.05,z1=l.c.z+.17,x0=M.x0-.035,x1=M.x1+.045,y0=yc-l.h-.03,y1=yc+l.h+.035,S=new Set();
 const st=g=>{if(!g||!g.attributes||!g.attributes.position||S.has(g.attributes.position))return;const p=g.attributes.position;S.add(p);let t=0;for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);if(x<x0||x>x1||y<y0||y>y1||z<z0||z>z1)continue;const w=Math.min(1,(x-x0)/.035);p.setY(i,y+(y-yc)*(k-1)*w);t=1}if(t)p.needsUpdate=true};
 for(const q in T.stat||{})st(T.stat[q]);const t=M.tri;for(let i=1;i<t.length;i+=3)t[i]=yc+(t[i]-yc)*k;M.y0=yc+(M.y0-yc)*k;M.y1=yc+(M.y1-yc)*k}
// el vidrio que se ve desde afuera (todas las cámaras y todos los autos con espejo modelado): puntas redondeadas, apenas convexo, y un marco de goma
function rtvVidrio(T){const M=T&&T.mir,g=T&&T.stat&&T.stat.glass;if(!M||!M.tri||!g||M.v)return;const L=rtvLados(M);if(!L)return;M.v=1;const mk=T.stat.black?'black':T.stat.dark?'dark':T.stat.carbon?'carbon':null,G=[],B=[];
 const bo=(w,h,r)=>{const o=[];for(let q=0;q<4;q++)for(let i=0;i<=4;i++){const a=(q+i/4)*Math.PI/2,cx=(q===0||q===3?1:-1)*(w-r),cy=(q<2?1:-1)*(h-r);o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o};
 for(const l of L){const p=(u,v,z)=>l.c.clone().addScaledVector(l.x,u).addScaledVector(l.y,v).addScaledVector(l.n,z),n=(u,v)=>l.n.clone().addScaledVector(l.x,u*RTV.R).addScaledVector(l.y,v*RTV.R).normalize(),A=bo(l.w,l.h,RTV.rc),C=bo(l.w+RTV.bo,l.h+RTV.bo,RTV.rc+RTV.bo);
  for(let i=0;i<A.length;i++){const j=(i+1)%A.length,a=A[i],b=A[j],c=C[i],d=C[j];G.push([p(0,0,.0022),n(0,0)],[p(a[0],a[1],.0008),n(a[0],a[1])],[p(b[0],b[1],.0008),n(b[0],b[1])]);for(const[q,z]of[[a,.001],[c,.0004],[d,.0004],[a,.001],[d,.0004],[b,.001]])B.push([p(q[0],q[1],z+.0009),l.n])}}
 const l0=v=>v[1].clone().multiplyScalar(.0009);
 const suma=(g0,V,sin)=>{const q=g0.index?g0.toNonIndexed():g0,N=q.attributes.position.count,ok=[];for(let i=0;i<N;i+=3)if(!sin||[0,1,2].some(e=>Math.abs(q.attributes.position.getX(i+e))<.25))ok.push(i,i+1,i+2);const o=new THREE.BufferGeometry(),m=ok.length+V.length;
  for(const k in q.attributes){const A=q.attributes[k],z=A.itemSize,D=new A.array.constructor(m*z);ok.forEach((i,e)=>{for(let c=0;c<z;c++)D[e*z+c]=A.array[i*z+c]});V.forEach((v,e)=>{const w=(ok.length+e)*z,s=k==='position'?v[0]:k==='normal'?v[1]:null;if(s&&!A.normalized){D[w]=s.x;D[w+1]=s.y;D[w+2]=s.z}else if(s){const f=A.array.constructor===Int8Array?127:32767;D[w]=s.x*f;D[w+1]=s.y*f;D[w+2]=s.z*f}else for(let c=0;c<z;c++)D[w+c]=k==='color'?(A.normalized?A.array.BYTES_PER_ELEMENT>1?65535:255:1):0});o.setAttribute(k,new THREE.BufferAttribute(D,z,A.normalized))}return o};
 {const N=G.length,P=new Float32Array(N*3),Q=new Float32Array(N*3);G.forEach((v,i)=>{P.set([v[0].x+l0(v).x,v[0].y+l0(v).y,v[0].z+l0(v).z],i*3);Q.set([v[1].x,v[1].y,v[1].z],i*3)});M.vg=new THREE.BufferGeometry();M.vg.setAttribute('position',new THREE.BufferAttribute(P,3));M.vg.setAttribute('normal',new THREE.BufferAttribute(Q,3))}
 T.stat.glass=suma(g,G,1);if(mk)T.stat[mk]=suma(T.stat[mk],B)}
const rtvPon=T=>{try{rtvCaja(T);rtvVidrio(T)}catch(e){if(window.errNote)errNote(e,'espejos')}return T};
function rtvMat(){if(RTV.m)return RTV.m;const V=()=>[new THREE.Vector3(),new THREE.Vector3()];
 RTV.m=new THREE.ShaderMaterial({toneMapped:false,uniforms:{tE:{value:null},uEye:{value:new THREE.Vector3()},uN:{value:V()},uX:{value:V()},uY:{value:V()},uVP:{value:[new THREE.Matrix4(),new THREE.Matrix4()]},uM:{value:new THREE.Vector4()},uC:{value:RTV.R},uAl:{value:1},uAg:{value:0},uT:{value:0}},
 vertexShader:`attribute vec3 aL;uniform vec3 uEye,uN[2],uX[2],uY[2];uniform mat4 uVP[2];uniform float uC;varying vec2 vL;varying vec3 vT;varying float vS;
void main(){vec3 n,x,y;vec4 q;vec3 i=normalize(position-uEye);if(aL.z<.5){n=normalize(uN[0]+(uX[0]*aL.x+uY[0]*aL.y)*uC);q=uVP[0]*vec4(reflect(i,n),0.);}else{n=normalize(uN[1]+(uX[1]*aL.x+uY[1]*aL.y)*uC);q=uVP[1]*vec4(reflect(i,n),0.);}
vL=aL.xy;vS=aL.z;vT=q.xyw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tE;uniform vec4 uM;uniform float uAl,uAg,uT;varying vec2 vL;varying vec3 vT;varying float vS;
float az(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 d=abs(vL)-uM.xy+uM.z;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-uM.z;if(s>uM.w)discard;
 vec2 t=vT.xy/max(vT.z,.05)*.5+.5;float br=0.;
 if(uAg>.02){/* gotas pegadas al vidrio: cada una es una lentecita que da vuelta la imagen */vec2 g=vL*118.,c=floor(g),f=fract(g)-.5;c.x+=vS*37.;float a=az(c),r=.16+.24*az(c+9.1);vec2 o=(vec2(az(c+3.7),az(c+5.3))-.5)*(.9-2.*r);float e=length((f-o)*vec2(1.,.86));if(a<.42*uAg&&e<r){t-=(f-o)/r*vec2(.075,.2);br=.10*smoothstep(r*.45,r,e);}}
 t=clamp(t,vec2(.004,.012),vec2(.996,.988));t.x=(t.x+vS)*.5;vec2 b=vec2(.0011,.0042);
 vec3 c=texture2D(tE,t).rgb*.4+texture2D(tE,t+vec2(b.x,b.y)).rgb*.15+texture2D(tE,t+vec2(-b.x,b.y)).rgb*.15+texture2D(tE,t+vec2(b.x,-b.y)).rgb*.15+texture2D(tE,t-b).rgb*.15;
 c=c*vec3(.90,.935,.95)+br;c*=1.-.3*smoothstep(-.010,-.0005,s);
 /* marco: goma negra con un filo de luz arriba */c=mix(c,vec3(.035,.036,.04)+.16*smoothstep(uM.w*.35,uM.w,s)*step(0.,vL.y),smoothstep(-.0006,.0004,s));gl_FragColor=vec4(c,uAl);}`});
 return RTV.m}
function rtvGeo(T){if(T._rtv!==undefined)return T._rtv;const M=T.mir,L=M&&M.tri?rtvLados(M):null;if(!L)return T._rtv=null;const P=[],A=[],I=[],nx=12,ny=4,W=L[0].w,H=L[0].h,sm=(W*W+H*H)*RTV.R/2;
 const cm=RTV.c||(RTV.c=new THREE.PerspectiveCamera(20,3,.05,900));cm.matrixAutoUpdate=false;cm.fov=2*Math.atan(RTV.fy)*180/Math.PI;cm.aspect=RTV.fx/RTV.fy;cm.updateProjectionMatrix();
 L.forEach((l,k)=>{const b=P.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=(i/nx*2-1)*(W+RTV.bo),v=(j/ny*2-1)*(H+RTV.bo),q=l.c.clone().addScaledVector(l.x,u).addScaledVector(l.y,v).addScaledVector(l.n,.0012+sm*1.08-(u*u+v*v)*RTV.R/2);P.push(q.x,q.y,q.z);A.push(u,v,k)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=b+j*(nx+1)+i;I.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}
  const z=new THREE.Vector3(-l.s*RTV.D[0],-RTV.D[1],1).normalize(),x=new THREE.Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x);l.D=z.clone().negate();const p=l.c.clone().addScaledVector(l.n,sm+.015);l.M=new THREE.Matrix4().makeBasis(x,y,z).setPosition(p);l.VP=l.M.clone().invert().premultiply(cm.projectionMatrix)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aL',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);return T._rtv={g,L,W,H}}
// malla del vidrio (una sola para los dos espejos); si el modelo no trae vidrio devuelve null y queda el método viejo
function rtvMalla(k){const G=rtvGeo(k.T);if(!G)return null;const m=new THREE.Mesh(G.g,rtvMat());m.visible=false;m.frustumCulled=false;m.renderOrder=1;m.onBeforeRender=()=>{RTV.m.uniforms.uAl.value=typeof BRD!=='undefined'&&BRD.act?0:1};k.m.b.add(m);m.userData.rtv=G;return k.m.mirG=m}
function rtvPaso(k,ms){const G=ms.userData.rtv,U=RTV.m.uniforms,q=S.set.q,w=[384,320,256,192][q],h=Math.round(w*RTV.fy/RTV.fx);let t=RTV.t;
 if(!t||t.width!==w*2||t.height!==h){if(t)t.dispose();t=RTV.t=new THREE.WebGLRenderTarget(w*2,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,encoding:THREE.sRGBEncoding});t.scissorTest=true;RTV.v=0}
 const b=k.m.b;k.m.g.updateMatrixWorld();_rvB.copy(b.matrixWorld);_rvI.copy(_rvB).invert();_rvE.copy(cam.position).applyMatrix4(_rvI);U.tE.value=t.texture;U.uEye.value.copy(_rvE);U.uM.value.set(G.W,G.H,RTV.rc,RTV.bo);U.uAg.value=typeof CLI!=='undefined'&&(CLI.on||CLI.ag>.05)?Math.min(1,CLI.ll*1.6+.25*CLI.ag):0;U.uAl.value=typeof BRD!=='undefined'&&BRD.act?0:1;
 G.L.forEach((l,i)=>{_rvN.copy(l.c).sub(_rvE).normalize();U.uN.value[i].copy(l.D).sub(_rvN).normalize();U.uX.value[i].copy(l.x);U.uY.value[i].copy(l.y);U.uVP.value[i].copy(l.VP)});
 /* uno por vez: en Ultra, uno por cuadro; en las otras, uno cada dos. La primera vez, los dos */
 if(state==='paused'&&RTV.v)return;const n=RTV.v?1:2;RTV.f=RTV.f+1&3;if(RTV.v&&(q>0||mirRect&&mirOn())&&RTV.f&1)return;RTV.v=1;
 const sa=R.shadowMap.autoUpdate,au=scene.autoUpdate,hv=k.m.hd.visible;k.m.hd.visible=true;ms.visible=false;R.shadowMap.autoUpdate=false;scene.autoUpdate=false;
 for(let j=0;j<n;j++){const i=n>1?j:q>0||mirRect&&mirOn()?RTV.f>>1&1:RTV.f&1,c=RTV.c;c.matrix.multiplyMatrices(_rvB,G.L[i].M);c.matrixWorldNeedsUpdate=true;t.viewport.set(i*w,0,w,h);t.scissor.set(i*w,0,w,h);R.setRenderTarget(t);R.render(scene,c)}
 R.setRenderTarget(null);scene.autoUpdate=au;R.shadowMap.autoUpdate=sa;ms.visible=true;k.m.hd.visible=hv}
