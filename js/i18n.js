'use strict';
/* ================= idioma =================
   El juego está escrito en español. Para otro idioma, cada texto que aparece en pantalla pasa por tr():
   primero se busca la frase exacta en el diccionario y, si no está, se prueban los patrones (frases con
   números o nombres adentro). Un observador traduce solo todo lo que el juego escribe en la página, así
   que el resto del código no cambia. Cambiar de idioma recarga el juego. */
const LANGS=[['es','Español'],['en','English'],['pt','Português'],['it','Italiano'],['fr','Français'],['de','Deutsch']];
// el juego antes se llamaba Ápex Karting: lo guardado con el prefijo viejo pasa una sola vez al nuevo
try{const old=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('apexkart.'))old.push(k)}
 for(const k of old){const n='risegp.'+k.slice(9);if(localStorage.getItem(n)===null)localStorage.setItem(n,localStorage.getItem(k));localStorage.removeItem(k)}}catch(e){}
/* quien ya eligió idioma lo conserva; quien ya jugaba sin elegir sigue en español, como lo tenía. En un juego recién instalado se toma el
   primero de los idiomas del teléfono que esté en la lista (las otras lenguas de España y de Latinoamérica van a español) y, si no hay ninguno, inglés */
let LANG=(()=>{let o=null;try{o=JSON.parse(localStorage.getItem('risegp.v4')||'null')||(localStorage.getItem('risegp.v3')?{}:null)}catch(e){}if(o)return o.set&&LANGS.some(l=>l[0]===o.set.lang)?o.set.lang:'es';
 try{for(const x of navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']){const c=String(x).toLowerCase().split(/[-_]/)[0];if(LANGS.some(l=>l[0]===c))return c;if(['ca','gl','eu','ast','an','gn','qu','ay'].includes(c))return'es'}}catch(e){}return'en'})();
if(!LANGS.some(l=>l[0]===LANG))LANG='es';
const PTB=LANG==='pt';/* portugués de Brasil */
const I18N={},I18R={};
const MISS=new Set();
function tr(s){if(LANG==='es'||typeof s!=='string')return s;const k=s.trim();if(!k||!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(k))return s;
 const d=I18N[LANG];if(d){const v=d[k];if(v!==undefined)return v===k?s:s.replace(k,v)}
 const R=I18R[LANG];if(R)for(const[re,f]of R){const m=k.match(re);if(m)return s.replace(k,typeof f==='function'?f(...m):k.replace(re,f))}
 MISS.add(k);return s}
// texto armado en el código con variables: L({es:`...`,en:`...`})
const L=o=>o[LANG]??o.es;
// traducción automática del DOM
const TRA=['placeholder','title','aria-label'];
function trNode(n){if(LANG==='es')return;if(n.nodeType===3){if(n.__tr===n.data)return;const t=tr(n.data);if(t!==n.data)n.data=t;n.__tr=n.data;return}
 if(n.nodeType!==1||n.tagName==='SCRIPT'||n.tagName==='STYLE')return;for(const a of TRA)if(n.hasAttribute&&n.hasAttribute(a)){const v=n.getAttribute(a),t=tr(v);if(t!==v)n.setAttribute(a,t)}
 for(let c=n.firstChild;c;c=c.nextSibling)trNode(c)}
function i18nStart(){if(LANG==='es')return;document.documentElement.lang=PTB?'pt-BR':LANG;trNode(document.body);document.title=tr(document.title);
 new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')trNode(m.target);else for(const n of m.addedNodes)trNode(n)}}).observe(document.body,{childList:true,subtree:true,characterData:true})}
// ordinales: 1º, 2º… en español, portugués e italiano; 1st, 2nd… en inglés; 1er, 2e… en francés; P1, P2… en alemán
function ordL(n){if(LANG==='en'){const s=n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th';return n+s}return LANG==='fr'?n+(n===1?'er':'e'):LANG==='de'?'P'+n:n+'º'}
// a minúsculas para seguir una frase; en alemán los sustantivos van siempre con mayúscula
const minL=s=>LANG==='de'?s:s.toLowerCase();
// letra de «vuelta» en el volante y en los comisarios
const vueL=({en:'L',it:'G',fr:'T',de:'R'})[LANG]||'V';
