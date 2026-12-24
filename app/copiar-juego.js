// Copia el juego (la carpeta de arriba) a www/, que es lo que va adentro de la app.
const fs=require('fs'),path=require('path');
const src=path.resolve(__dirname,'..'),dst=path.join(__dirname,'www');
// solo lo que es del juego: cualquier otra cosa en la carpeta (pruebas, capturas, documentos) queda afuera
const JUEGO=['index.html','js','lib','models','snd','tex','hor','img','fonts','licenses'];
fs.rmSync(dst,{recursive:true,force:true});fs.mkdirSync(dst);
let n=0;
for(const f of JUEGO){fs.cpSync(path.join(src,f),path.join(dst,f),{recursive:true});n++}
// Van los modelos comprimidos (.z.json) y también los comunes (.json), que son el respaldo para teléfonos con un WebView viejo.
// Excepción: los modelos con licencia de terceros (tools/licenciados.txt) van solo comprimidos. Si apareciera su copia común, se borra.
// En un WebView viejo, sin la copia común, el juego dibuja el kart o la fórmula armados por código (sin volante detallado ni conductor nuevo).
const LIC=fs.readFileSync(path.join(src,'tools','licenciados.txt'),'utf8').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));
for(const z of LIC){const plain=path.join(dst,z.replace(/\.z\.json$/,'.json'));if(fs.existsSync(plain)){fs.rmSync(plain);console.warn('Quitada la copia común de un modelo con licencia:',z)}
 if(!fs.existsSync(path.join(dst,z)))console.warn('Falta un modelo con licencia:',z)}
console.log('Copiados',n,'elementos a www/');
