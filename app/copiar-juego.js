// Copia el juego (la carpeta de arriba) a www/, que es lo que va adentro de la app.
// Deja afuera lo que no es del juego: la propia app y las herramientas de prueba.
const fs=require('fs'),path=require('path');
const src=path.resolve(__dirname,'..'),dst=path.join(__dirname,'www');
const DEJAR=new Set(['app','tools','.git','.gitignore','.nojekyll','README.md','licenses','node_modules']);
fs.rmSync(dst,{recursive:true,force:true});fs.mkdirSync(dst);
let n=0;
for(const f of fs.readdirSync(src)){if(DEJAR.has(f)||f.startsWith('.'))continue;fs.cpSync(path.join(src,f),path.join(dst,f),{recursive:true});n++}
// Van los modelos comprimidos (.z.json) y también los comunes (.json), que son el respaldo para teléfonos con un WebView viejo.
console.log('Copiados',n,'elementos a www/');
