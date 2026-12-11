// Copia el juego (la carpeta de arriba) a www/, que es lo que va adentro de la app.
// Deja afuera lo que no es del juego: la propia app y las herramientas de prueba.
const fs=require('fs'),path=require('path');
const src=path.resolve(__dirname,'..'),dst=path.join(__dirname,'www');
const DEJAR=new Set(['app','tools','.git','.gitignore','.nojekyll','README.md','licenses','node_modules']);
fs.rmSync(dst,{recursive:true,force:true});fs.mkdirSync(dst);
let n=0;
for(const f of fs.readdirSync(src)){if(DEJAR.has(f)||f.startsWith('.'))continue;fs.cpSync(path.join(src,f),path.join(dst,f),{recursive:true});n++}
// Modelos: la app usa el formato comprimido (.z.json). El .json común es el respaldo para navegadores sin
// DecompressionStream, que el WebView de Android tiene desde 2022; sacarlo achica mucho la descarga.
// Si un teléfono viejo no pudiera leerlo, el juego usa los autos de respaldo dibujados por código.
const M=path.join(dst,'models');let fuera=0;
for(const f of fs.readdirSync(M))if(f.endsWith('.z.json')){const plano=path.join(M,f.replace('.z.json','.json'));if(fs.existsSync(plano)){fs.rmSync(plano);fuera++}}
console.log('Copiados',n,'elementos a www/; modelos sin comprimir fuera:',fuera);
