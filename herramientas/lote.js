// lote.js W H COLS ANCHO "ci ti tod ag f[:cam[:v]],… NOMBRE" … : varias tandas de fotos en Ultra a la vez (de a tres) y una hoja por tanda en mate/st/H_NOMBRE.jpg
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');const [W,H,CO,AN,...T]=process.argv.slice(2),D=path.join(__dirname,'mate');
const uno=(a,cwd)=>new Promise(r=>{const c=spawn(process.execPath,a,{cwd,env:process.env});let s='';c.stdout.on('data',d=>s+=d);c.stderr.on('data',d=>s+=d);c.on('close',()=>r(s.trim().slice(0,600)))});
(async()=>{let i=0,pto=8780;const sigue=async()=>{while(i<T.length){const k=i++,[ci,ti,tod,ag,f,n]=T[k].split(' '),q=process.env.Q||'0';console.log(await uno(['mat.js',String(pto+k),q,ci,ti,tod,ag,f,n,W,H],D));
 const L=f.split(',').map((_,j)=>`${n}_${j}.jpg`).filter(x=>fs.existsSync(path.join(D,'st',x)));if(L.length)console.log(await uno([path.join(__dirname,'hoja.js'),`H_${n}.jpg`,CO,AN,...L],path.join(D,'st')))}};
 await Promise.all([sigue(),sigue(),sigue()])})();
