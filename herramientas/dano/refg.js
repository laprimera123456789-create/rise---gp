// la referencia con pilas de cubiertas más o menos agarradoras (cinta transportadora adelante o goma pelada)
const fs=require('fs');const src=fs.readFileSync(__dirname+'/refe.js','utf8');
for(const mu of [.7,1,1.3]){const m={exports:{}};new Function('module','exports','require',src.replace('t:7e4,mu:1.7,d:.9','t:7e4,mu:'+mu+',d:.9').replace('require.main===module','false'))(m,m.exports,require);const{choque,K1,F1}=m.exports;
 const f=o=>o?`v${(o.v*100).toFixed(0)}% sale${o.a.toFixed(0)}° psi${o.psi.toFixed(0)}° n${o.n.toFixed(1)}`:'-';
 for(const[C,n,V]of[[K1,'kart',90],[F1,'mund',250]])for(const a of[8,15,25,45]){const o=choque(C,V,a,'goma');console.log('mu',mu,n,a+'°',f(o[.15]),'|',f(o[.6]),'| fin psi',o.fin.psi.toFixed(0),'n',o.fin.n.toFixed(1))}}
