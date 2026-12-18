/* Back that follows Chrome's history intervention: an entry the page pushes from with no user input since the last navigation is skipped by Back. */
const {chromium,devices}=require('playwright');const {view}=require('./nav.js');
const port=process.argv[2]||8767,scen=process.argv[3];
(async()=>{const b=await chromium.launch();const c=await b.newContext(devices['Pixel 5']);
await c.addInitScript(()=>{let g=false;window.__skip=new Set();const set=e=>{if(e.isTrusted)g=true;};for(const t of ['pointerdown','keydown','click'])addEventListener(t,set,true);
 const ps=history.pushState.bind(history);history.pushState=(...a)=>{if(!g)window.__skip.add(navigation.currentEntry.key);g=false;return ps(...a);};
 addEventListener('popstate',()=>{g=false;},true);});
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto(`http://localhost:${port}/?z=${Math.random()}`);await p.waitForTimeout(900);
const out=[];const V=async()=>p.url().startsWith('http')?(await p.evaluate(view)).replace(/ st=.*/,'')+(await p.evaluate(()=>document.querySelector('#learn').hidden?'':' '+document.querySelector('#learnTitle').textContent)):'LEFT';
const back=async()=>{if(!p.url().startsWith('http')){out.push('LEFT');return;}
 const r=await p.evaluate(()=>{const E=navigation.entries();let i=navigation.currentEntry.index-1;while(i>=0&&window.__skip.has(E[i].key))i--;if(i<0)return 'out';navigation.traverseTo(E[i].key);return i;});
 if(r==='out'){await p.goto('about:blank');}await p.waitForTimeout(800);out.push(await V());};
const tapT=async re=>{const h=await p.evaluateHandle(r=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().width).find(b=>new RegExp(r).test(b.textContent+' '+b.id+' '+(b.getAttribute('aria-label')||''))),re);
 const el=h.asElement();if(!el)throw 'no '+re;await el.click();await p.waitForTimeout(900);out.push('['+re+'] '+await V());};
const S={
 puzHist:['#landLinks button >> text=Learn','Puzzles','History','B','B','B','B'],
 puzTrain:['#landLinks button >> text=Learn','Puzzles','New.training','Start.training','B','B','B','B','B'],
 board:['#landLinks button >> text=Board','B','B'],
 boardLearn:['#landLinks button >> text=Board','#appNav [data-tab=learn]','Puzzles','History','B','B','B','B','B','B'],
 tabsHop:['#landLinks button >> text=Learn','#appNav [data-tab=profile]','B','B'],
 vision:['#landLinks button >> text=Learn','Vision.training','B','B','B'],
}[scen];
for(const s of S){if(s==='B')await back();else if(s.startsWith('#')){await p.click(s);await p.waitForTimeout(1000);out.push('['+s.replace(/.*(text=|tab=)/,'')+'] '+await V());}else await tapT(s);}
console.log(scen.padEnd(10),out.join(' → '),er.length?er:'');await b.close();})();
