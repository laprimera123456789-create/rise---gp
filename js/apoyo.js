'use strict';
/* ================= sombra de contacto =================
   Todo lo que apoya en el piso lleva la suya, como los autos: zapatos, rodillas, ruedas sueltas, gatos, narices, carros de herramientas, pilas
   de cubiertas, postes, muros, tribunas y árboles. La del sol no alcanza para eso: en los últimos centímetros se despega del objeto, de noche casi
   no se ve y en calidad Baja no existe. Cada mancha es un rectángulo de medio ancho hx y medio largo hz, con las puntas redondeadas (radio r) y el
   borde difuso (s metros): oscura donde toca y apagada a pocos centímetros. Un solo dibujo por lote, esté lo que esté adentro. */
const APY=(()=>{
 // para que no titile contra el piso se acerca a la cámara unos centímetros medidos, y no con polygonOffset: visto de costado, ese corrimiento
 // crece con la pendiente y la mancha de atrás de una pared terminaba asomando por delante
 const AC=`vec4 cerca(vec4 m){float d=length(m.xyz);m.xyz*=1.-min(.5,(.02+d*.0008)/d);return projectionMatrix*m;}`,
  V=`attribute vec4 iP,iS;attribute float iO;attribute vec2 iG;varying vec2 vQ;varying vec4 vS;varying float vO;${AC}
void main(){vec2 h=iS.xy+iS.z+iS.w;vQ=position.xz*h;vS=iS;float c=cos(iP.w),s=sin(iP.w);vO=iO*(1.-smoothstep(130.,210.,-(viewMatrix*vec4(iP.xyz,1.)).z));
vec2 d=vec2(c*vQ.x+s*vQ.y,c*vQ.y-s*vQ.x);gl_Position=vO>.004?cerca(viewMatrix*vec4(iP.x+d.x,iP.y+dot(d,iG),iP.z+d.y,1.)):vec4(0.,0.,3.,1.);}`,
  F=`uniform float uO;varying vec2 vQ;varying vec4 vS;varying float vO;
void main(){float a=1.-clamp((length(max(abs(vQ)-vS.xy,0.))-vS.z)/vS.w,0.,1.);gl_FragColor=vec4(0.,0.,0.,a*a*vO*uO);}`,
  VM=`attribute float aK;varying float vK;${AC}void main(){vec4 m=viewMatrix*vec4(position,1.);vK=aK*(1.-smoothstep(90.,170.,-m.z));gl_Position=cerca(m);}`,
  FM=`uniform float uO;varying float vK;void main(){gl_FragColor=vec4(0.,0.,0.,vK*vK*uO);}`;
 const mat=(v,f)=>new THREE.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:{uO:{value:.8}},transparent:true,depthWrite:false}),
 // suave: se nota el apoyo sin que aparezca un aro negro, que en los pisos claros (podio, garage) salta enseguida. Con las sombras del sol
 // prendidas va más liviana todavía, porque las dos se suman
  pinta=(o,k)=>{o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.renderOrder=-1;o.onBeforeRender=()=>{o.material.uniforms.uO.value=k*(S.set.q<3?APY.f*APY.sl:APY.f*1.3)};return o};
 function lote(max,fijo){const g=new THREE.InstancedBufferGeometry(),I=n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(max*n),n);if(!fijo)a.setUsage(THREE.DynamicDrawUsage);return a};
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));g.setIndex([0,2,1,0,3,2]);g.setAttribute('iP',I(4));g.setAttribute('iS',I(4));g.setAttribute('iO',I(1));g.setAttribute('iG',I(2));g.instanceCount=0;
  const o=pinta(new THREE.Mesh(g,mat(V,F)),1);o.userData.max=max;o.name='apoyo';return o}
 // gx, gz: pendiente del piso (metros por metro) en cada eje del mundo
 function pon(o,x,y,z,yaw,hx,hz,r,s,k,gx=0,gz=0){const G=o.geometry,n=G.instanceCount;if(k<.02||n>=o.userData.max)return;const A=G.attributes,a=A.iP.array,b=A.iS.array,i=n*4;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=yaw;b[i]=hx;b[i+1]=hz;b[i+2]=r;b[i+3]=s*1.35;A.iO.array[n]=k>1?1:k;A.iG.array[n*2]=gx;A.iG.array[n*2+1]=gz;G.instanceCount=n+1}
 // una persona: las cuatro manchas de su fila (CUE.huella), llevadas a su lugar
 function gente(o,A,fila,x,y,z,yaw,e,k=1,gx=0,gz=0){const c=Math.cos(yaw)*e,s=Math.sin(yaw)*e;for(let i=fila*32,j=0;j<4;j++,i+=8)if(A[i+7]>.02){const dx=c*A[i]+s*A[i+1],dz=c*A[i+1]-s*A[i];pon(o,x+dx,y+dx*gx+dz*gz,z+dz,yaw+A[i+2],A[i+3]*e,A[i+4]*e,A[i+5]*e,A[i+6]*e,A[i+7]*k,gx,gz)}}
 const abre=o=>{o.geometry.instanceCount=0},cierra=o=>{const G=o.geometry,n=G.instanceCount;o.visible=n>0;if(n)for(const k of['iP','iS','iO','iG']){const a=G.attributes[k];a.updateRange.count=n*a.itemSize;a.needsUpdate=true}};
 // lo que no se mueve: lista de [x,y,z,giro,hx,hz,r,s,fuerza,pendiente x,pendiente z]
 function fijo(L){const o=lote(Math.max(1,L.length),true);for(const a of L)pon(o,...a);return o}
 // al pie de los muros: cinta que sigue la pista. P = vértices, K = fuerza de cada uno (1 contra el muro, 0 en el borde)
 function muro(P,K){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,1));const o=pinta(new THREE.Mesh(g,mat(VM,FM)),.75);o.material.side=THREE.DoubleSide;o.name='apoyo';return o}
 return{f:.36,sl:1,/* más firme cuando el sol ya no hace sombra */lote,pon,gente,abre,cierra,fijo,muro}})();
