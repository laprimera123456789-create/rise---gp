// hoja.js SALIDA columnas ancho archivo… : junta fotos en una hoja (con el Chrome de la compu)
const {chromium}=require('playwright-core'),{hoja}=require('./cuerpo/pit.js');const [sal,c,w,...F]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});await hoja(b,F,+c,+w,sal);await b.close();console.log(sal,F.length)})().catch(e=>{console.log('F',e.message.slice(0,300));process.exit(1)});
