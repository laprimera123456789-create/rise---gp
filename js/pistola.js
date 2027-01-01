'use strict';
/* ================= pistola de boxes =================
   Modelo propio, con las medidas de catálogo de las pistolas neumáticas de Fórmula: cuerpo de 200 mm, cuadrante de 1", 3,7 kg, empuñadura a 90°.
   De adelante hacia atrás: dado de acero con la boca dentada, cuadrante, aro anodizado que marca el sentido de giro (azul de un lado del auto y
   rojo del otro, porque la rosca de la tuerca cambia), collar con dos luces para ver el dado, tapa de fibra de carbono, cuerpo de magnesio con
   nervios y tornillos, visor y selector de giro a los dos lados. Abajo, empuñadura de goma, gatillo y acople de la manguera.
   Origen en la boca del dado; z crece hacia la mano. Se dibuja en dos detalles: de cerca unas 2.600 caras y de lejos unas 300. */
const PNM=(()=>{
 // acabados: color, rugosidad, metal, luz propia y marca (1 = trama de carbono, 2 = toma el color del sentido de giro)
 const ACERO=[0xb4b9c1,.27,1,0,0],BRUTO=[0x6f747c,.42,1,0,0],BOCA=[0x5b4a35,.5,.85,0,0],MAG=[0x1b1d22,.44,.3,0,0],NEGRO=[0x0b0c0e,.62,0,0,0],GOMA=[0x0a0a0b,.88,0,0,0],CARB=[0x0e0f11,.24,0,0,1],ANOD=[0xffffff,.34,.55,0,2],
  LUZ=[0xeaf3ff,.3,0,2.2,0],VISOR=[0x07110b,.12,0,0,0],DIG=[0x35e08a,.4,0,.9,0],BRONCE=[0xa9823e,.34,1,0,0],BLANCO=[0xe9ebee,.5,0,0,0];
 function obra(det){const P=[],N=[],K=[],F=[],I=[],c0=new THREE.Color();let n=0;
  const V=(p,m,f)=>{P.push(p[0],p[1],p[2]);N.push(m[0],m[1],m[2]);c0.copy(C(f[0]));K.push(c0.r,c0.g,c0.b);F.push(f[1],f[2],f[3],f[4]);return n++};
  // sección (u,v) y largo w sobre los ejes del objeto, siempre a derechas: a lo largo de z, de y o de x
  const E=[(u,v,w)=>[u,v,w],(u,v,w)=>[v,w,u],(u,v,w)=>[w,u,v]];
  /* tubo por anillos [largo, medio ancho, medio alto, exponente de la sección (2 = redonda, 5 = cuadrada redondeada), centro u, centro v]. null = arista viva.
     Con el largo creciente la cara mira hacia afuera; decreciente, hacia adentro (la boca del dado) */
  const tubo=(R,m,f,e=0,g0=0)=>{const G=[[]];for(const r of R)r?G[G.length-1].push(r):G.push([]);for(const g0_ of G){const h=g0_.length;if(h<2)continue;/* un anillo de radio 0 va al centro de su vecino */const g=g0_.map((r,i)=>r[1]||r.length>2?r:[r[0],0,0,2,(g0_[i?i-1:1][4]||0),(g0_[i?i-1:1][5]||0)]);
    const Q=g.map(([w,a,b=a,x=2,cu=0,cv=0])=>{const o=[];for(let j=0;j<m;j++){const t=g0+j/m*Math.PI*2,c=Math.cos(t),s=Math.sin(t),k=2/x;o.push(E[e](cu+a*Math.sign(c)*Math.abs(c)**k,cv+b*Math.sign(s)*Math.abs(s)**k,w))}return o}),b0=n;
    // en las puntas cerradas (radio 0) la dirección alrededor se toma del anillo vecino
    for(let i=0;i<h;i++)for(let j=0;j<m;j++){const z=g[i][1]<1e-6?(i?i-1:1):i,A=Q[z][(j+1)%m],B=Q[z][(j+m-1)%m],D=Q[Math.min(h-1,i+1)][j],L=Q[Math.max(0,i-1)][j],a=[A[0]-B[0],A[1]-B[1],A[2]-B[2]],b=[D[0]-L[0],D[1]-L[1],D[2]-L[2]];
      let x=a[1]*b[2]-a[2]*b[1],y=a[2]*b[0]-a[0]*b[2],q=a[0]*b[1]-a[1]*b[0];const l=Math.hypot(x,y,q)||1;V(Q[i][j],[x/l,y/l,q/l],f)}
    for(let i=0;i<h-1;i++)for(let j=0;j<m;j++){const a=b0+i*m+j,b=b0+i*m+(j+1)%m,c=b+m,d=a+m;if(g[i][1]>1e-6)I.push(a,b,d);if(g[i+1][1]>1e-6)I.push(b,c,d)}}};
  // caja con las caras que se ven: centro, medidas y qué cara se omite (apoyada en otra pieza)
  const caja=(x,y,z,w,h,d,f,no='')=>{for(const[k,a,b,c]of[['+x',0,1,2],['-x',0,2,1],['+y',1,2,0],['-y',1,0,2],['+z',2,0,1],['-z',2,1,0]]){if(no.includes(k))continue;const s=k[0]==='+'?1:-1,M=[w/2,h/2,d/2],O=[x,y,z],nn=[0,0,0];nn[a]=s;const v=[];for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const t=[0,0,0];t[a]=O[a]+s*M[a];t[b]=O[b]+p*M[b];t[c]=O[c]+q*M[c];v.push(V(t,nn,f))}I.push(v[0],v[1],v[2],v[0],v[2],v[3])}};
  // repite lo hecho desde la marca i, espejado de lado a lado
  const espejo=(v0,i0)=>{const d=n-v0,m=I.length;for(let i=v0;i<v0+d;i++){P.push(-P[i*3],P[i*3+1],P[i*3+2]);N.push(-N[i*3],N[i*3+1],N[i*3+2]);K.push(K[i*3],K[i*3+1],K[i*3+2]);F.push(F[i*4],F[i*4+1],F[i*4+2],F[i*4+3]);n++}for(let i=i0;i<m;i+=3)I.push(I[i]+d,I[i+2]+d,I[i+1]+d)};
  if(det){const M=26;
   // dado: escalones torneados, boca con doce dientes y fondo oscuro
   tubo([[0,.0392],[.0022,.0420],[.0150,.0420],null,[.0150,.0420],[.0150,.0386],null,[.0150,.0386],[.0205,.0386],null,[.0205,.0386],[.0205,.0406],null,[.0205,.0406],[.0320,.0406],[.0340,.0388],null,[.0340,.0388],[.0470,.0325],[.0640,.0282],null,[.0640,.0282],[.0640,.0308],null,[.0640,.0308],[.0730,.0308],null,[.0730,.0308],[.0730,.0262],null,[.0730,.0262],[.0990,.0262]],M,ACERO);
   tubo([[.0420,0],[.0420,.0305],null,[.0420,.0305],[.0020,.0318],null,[.0020,.0318],[0,.0392]],M,BOCA);
   for(let i=0;i<12;i++){const a=i/12*Math.PI*2,c=Math.cos(a),s=Math.sin(a),r=.0292,q=.0042,b=n;for(const[u,z,nx,nz]of[[-q,.004,0,-1],[q,.004,0,-1],[q,.034,0,-1],[-q,.034,0,-1]])V([c*r-s*u,s*r+c*u,z],[-c,-s,0],BRUTO);I.push(b,b+2,b+1,b,b+3,b+2);
     const d=n;for(const[u,g]of[[-q,r],[q,r],[q,.0318],[-q,.0318]])V([c*g-s*u,s*g+c*u,.004],[0,0,-1],BRUTO);I.push(d,d+1,d+2,d,d+2,d+3)}
   tubo([[.0960,.0178,.0178,7],[.1120,.0178,.0178,7]],16,BRUTO,0,Math.PI/4);
   // aro anodizado, collar de las luces
   tubo([[.1060,0],[.1060,.0350],null,[.1060,.0350],[.1075,.0392],[.1190,.0404],[.1205,.0392]],M,ANOD);
   tubo([[.1195,0],[.1195,.0440,.0440,5],null,[.1195,.0440,.0440,5],[.1210,.0466,.0466,5],[.1400,.0470,.0470,5],[.1425,.0452,.0452,5]],M,NEGRO);
   {const v=n,i=I.length;caja(.0330,.0390,.1290,.0190,.0170,.0230,NEGRO,'-y');tubo([[.1168,0],[.1168,.0062,.0062,2,.0330,.0400],null,[.1168,.0062,.0062,2,.0330,.0400],[.1180,.0070,.0070,2,.0330,.0400]],10,LUZ);tubo([[.1180,.0070,.0070,2,.0330,.0400],[.1165,.0082,.0082,2,.0330,.0400]].reverse(),10,NEGRO);espejo(v,i)}
   // tapa de carbono y cuerpo
   tubo([[.1415,.0436],[.1470,.0468],[.1750,.0492],[.2050,.0516],[.2230,.0530,.0532,2.3],[.2275,.0545,.0550,2.7]],M,CARB);
   tubo([[.2262,.0540,.0550,4.6],[.2262,.0572,.0590,4.8],null,[.2262,.0572,.0590,4.8],[.2290,.0592,.0608,5],[.2370,.0594,.0610,5],null,[.2370,.0594,.0610,5],[.2385,.0566,.0582,5],[.2930,.0560,.0578,5],[.2945,.0584,.0600,5],null,[.2945,.0584,.0600,5],[.3030,.0584,.0600,5],[.3050,.0566,.0580,5],null,
     [.3050,.0566,.0580,5],[.3050,.0535,.0550,5],null,[.3050,.0535,.0550,5],[.3085,.0535,.0550,5],null,[.3085,.0535,.0550,5],[.3085,.0560,.0574,5],null,[.3085,.0560,.0574,5],[.3270,.0552,.0566,5],[.3350,.0505,.0520,4.4],[.3385,.0420,.0435,3.8],null,[.3385,.0420,.0435,3.8],[.3385,0]],M,MAG);
   for(const y of[-.022,-.002,.018]){const v=n,i=I.length;caja(.0578,y,.2655,.0050,.0050,.0480,MAG,'-x');espejo(v,i)}
   {const v=n,i=I.length;caja(.0596,.0085,.2655,.0024,.0270,.0470,ANOD,'-x');caja(.0611,.0085,.2655,.0010,.0050,.0330,BLANCO,'-x');
    // tornillos de la brida y de la tapa trasera
    for(const y of[-.0415,.0425])tubo([[.2215,0],[.2215,.0052,.0052,2,.0435,y],null,[.2215,.0052,.0052,2,.0435,y],[.2265,.0056,.0056,2,.0435,y]],8,ACERO);
    for(const y of[-.0290,.0290])tubo([[.3370,.0050,.0050,2,.0290,y],[.3412,.0046,.0046,2,.0290,y],null,[.3412,.0046,.0046,2,.0290,y],[.3412,0]],8,ACERO);
    // selector de giro: vástago y botón, a cada lado
    tubo([[.0500,.0090,.0090,2,-.0300,.3185],[.0655,.0090,.0090,2,-.0300,.3185]],10,ACERO,2);tubo([[.0640,0],[.0640,.0125,.0125,2,-.0300,.3185],null,[.0640,.0125,.0125,2,-.0300,.3185],[.0665,.0162,.0162,2,-.0300,.3185],[.0720,.0158,.0158,2,-.0300,.3185],[.0755,.0110,.0110,2,-.0300,.3185],[.0765,0,0,2,-.0300,.3185]],16,ANOD,2);
    espejo(v,i)}
   // visor arriba, atrás
   caja(0,.0608,.2790,.0440,.0050,.0270,NEGRO,'-y');caja(0,.0635,.2790,.0360,.0006,.0190,VISOR,'-y');for(const x of[-.0105,-.0035,.0035,.0105])caja(x,.0640,.2790,.0040,.0004,.0100,DIG,'-y');
   // empuñadura, gatillo y acople de la manguera
   tubo([[-.1820,.0200,.0140,3,.3075],[-.1800,.0248,.0172,3,.3075],[-.1730,.0252,.0176,3,.3070],[-.1500,.0222,.0148,3,.3045],[-.1200,.0228,.0152,3,.3010],[-.0900,.0222,.0150,3,.2985],[-.0680,.0270,.0182,3.2,.2960],[-.0520,.0350,.0250,3.6,.2930]],18,GOMA,1);
   tubo([[-.1050,.0024,.0062,3,.2610],[-.1040,.0036,.0076,3,.2612],[-.0920,.0038,.0082,3,.2655],[-.0760,.0038,.0082,3,.2668],[-.0610,.0036,.0076,3,.2630],[-.0560,.0030,.0066,3,.2600]],10,ACERO,1);caja(0,-.0770,.2745,.0070,.0090,.0130,BRUTO);
   tubo([[-.2360,0],[-.2360,.0100,.0100,2,.3075],null,[-.2360,.0100,.0100,2,.3075],[-.2340,.0122,.0122,2,.3075],[-.2160,.0122,.0122,2,.3075]],12,ACERO,1);tubo([[-.2160,.0122,.0122,2,.3075],[-.2160,.0152,.0152,2,.3075],null,[-.2160,.0152,.0152,2,.3075],[-.2010,.0152,.0152,2,.3075],null,[-.2010,.0152,.0152,2,.3075],[-.2010,.0110,.0110,2,.3075],null,[-.2010,.0110,.0110,2,.3075],[-.1800,.0110,.0110,2,.3075]],6,BRONCE,1)}
  else{const M=9;// de lejos: la misma silueta con un décimo de las caras
   tubo([[0,0],[0,.0420],null,[0,.0420],[.0330,.0406],[.0640,.0290],[.1060,.0262]],M,ACERO);tubo([[.1060,.0262],[.1060,.0400],null,[.1060,.0400],[.1200,.0400]],M,ANOD);tubo([[.1200,.0460,.0460,4],[.1420,.0460,.0460,4],[.2262,.0545,.0550,2.6]],M,CARB);
   tubo([[.2262,.0540],[.2262,.0590,.0605,4.6],null,[.2262,.0590,.0605,4.6],[.3050,.0580,.0595,4.6],[.3385,.0440,.0450,4],null,[.3385,.0440,.0450,4],[.3385,0]],10,MAG);{const v=n,i=I.length;caja(.0600,.0085,.2655,.0024,.0270,.0470,ANOD,'-x+y-y+z-z');tubo([[.0500,.0140,.0140,2,-.0300,.3185],[.0750,.0150,.0150,2,-.0300,.3185],null,[.0750,.0150,.0150,2,-.0300,.3185],[.0750,0,0,2,-.0300,.3185]],6,ANOD,2);espejo(v,i)}
   tubo([[-.2360,.0120,.0120,2,.3075],[-.1820,.0240,.0170,3,.3075],[-.0520,.0320,.0230,3,.2930]],7,GOMA,1)}
  const g=new THREE.BufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));A('position',P,3);A('normal',N,3);A('color',K,3);A('aFin',F,4);g.setIndex(I);g.userData.keep=1;return g}
 // un solo material: el acabado viene en cada vértice
 function mat(){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1});m.onBeforeCompile=sh=>{
   sh.vertexShader='attribute vec4 aFin;\nvarying vec4 vFin;\nvarying vec3 vPn;\n'+sh.vertexShader.replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(aFin.w>1.5)vColor=instanceColor;\n#endif\nvFin=aFin;vPn=position;');
   sh.fragmentShader='varying vec4 vFin;\nvarying vec3 vPn;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`float roughnessFactor=vFin.x;
 if(abs(vFin.w-1.)<.3){/* sarga 2x2 bajo el barniz; de lejos se funde en un tono parejo */float cf=1.-smoothstep(1.4,3.6,length(vViewPosition));if(cf>0.){vec2 cq=vec2(atan(vPn.y,vPn.x)*.052,vPn.z)/.0030,cc=floor(cq),cp=fract(cq);float cw=mod(cc.x-cc.y,4.)<2.?1.:0.,cb=mix(cp.x,cp.y,cw);cb=4.*cb*(1.-cb);diffuseColor.rgb*=mix(1.,.45+cw*1.5+cb*.7,cf);roughnessFactor+=cf*(.10*(1.-cw)-.03*cb);}}`).replace('#include <metalnessmap_fragment>','float metalnessFactor=vFin.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*vFin.z;')};
  m.customProgramCacheKey=()=>'pnm';return vehIbl(m)}
 const col=[new THREE.Color(),new THREE.Color()];
 return{
  geo:d=>G('pnm_g'+(d?1:0),()=>obra(d)),mat,
  // colores del sentido de giro: rosca derecha de un lado del auto e izquierda del otro
  azul:()=>col[0].copy(C(0x1b6fd0)),rojo:()=>col[1].copy(C(0xd0231c)),
  /* puntos sobre la pistola [largo desde la boca, altura sobre el eje]: palma derecha en la empuñadura, palma izquierda sobre la tapa, punta de la manguera */
  MD:[.301,-.112],MI:[.186,.050],MG:[.3075,-.236],
  // colgada de su manguera queda cabeza abajo, apenas inclinada; en espera, el mecánico la apunta al piso, entre las rodillas
  COL:2.72,REP:.80,ALTO:1.28}})();
