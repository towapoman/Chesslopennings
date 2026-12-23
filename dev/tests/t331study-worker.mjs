// the list of chapters of a public study (study/worker.js): node t331study-worker.mjs
import w from '../../study/worker.js';
let F=0,asked=[];const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
const S={public01:{visibility:'public',chapters:[{id:'aaaaaaa1',name:'One'},{id:'bad id',name:'x'},{id:'aaaaaaa2',name:'Two'}]},private1:{visibility:'private',chapters:[{id:'aaaaaaa1',name:'One'}]}};
globalThis.fetch=async(u,o)=>{asked.push([String(u),o]);const id=String(u).match(/study\/(\w+)/)[1];return S[id]?Response.json({study:S[id]}):new Response('',{status:{busy0001:429,login001:401,moved001:303}[id]||404});};
const go=async(path,o='https://towapoman.github.io')=>{const r=await w.fetch(new Request('https://x'+path,{headers:o?{Origin:o}:{}}),{LICHESS:'https://li.test'});return [r.status,r.status===200?await r.json():null];};
let r=await go('/public01');ok(r[0]===200&&JSON.stringify(r[1].ch)==='[{"id":"aaaaaaa1","name":"One"},{"id":"aaaaaaa2","name":"Two"}]','the chapters in order');
ok(!('Authorization' in asked[0][1].headers)&&!('Cookie' in asked[0][1].headers),'it asks as nobody');
ok((await go('/private1'))[0]===403&&(await go('/login001'))[0]===403,'private: closed');
ok((await go('/busy0001'))[0]===429&&(await go('/zzzzzzzz'))[0]===404&&(await go('/moved001'))[0]===502,'busy, unknown and other answers are passed on');
const n=asked.length;ok((await go('/public01','https://evil.com'))[0]===403&&(await go('/public01',''))[0]===403&&(await go('/a/../../x'))[0]===400&&asked.length===n,'other sites and other addresses: nothing is asked');
console.log('FAILS',F);process.exit(F?1:0);
