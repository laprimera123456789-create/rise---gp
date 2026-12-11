// Copia el juego (la carpeta de arriba) a www/, que es lo que va adentro de la app.
const fs=require('fs'),path=require('path');
const src=path.resolve(__dirname,'..'),dst=path.join(__dirname,'www');
// solo lo que es del juego: cualquier otra cosa en la carpeta (pruebas, capturas, documentos) queda afuera
const JUEGO=['index.html','js','lib','models','snd','tex','img','fonts'];
fs.rmSync(dst,{recursive:true,force:true});fs.mkdirSync(dst);
let n=0;
for(const f of JUEGO){fs.cpSync(path.join(src,f),path.join(dst,f),{recursive:true});n++}
// Van los modelos comprimidos (.z.json) y también los comunes (.json), que son el respaldo para teléfonos con un WebView viejo.
console.log('Copiados',n,'elementos a www/');
