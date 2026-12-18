const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1320,height:440},deviceScaleFactor:1});
const set=process.argv[2],th=[['#f0d9b5','#b58863']];let h='<body style="margin:0;background:#222">';
for(const [l,d] of th){for(const s of 'wb'){h+='<div style="display:flex">';'PNBRQK'.split('').forEach((n,i)=>{for(const c of [l,d])h+=`<div style="width:110px;height:110px;background:${c} url(file://${require('path').resolve(__dirname,'../../pieces')}/${set}/${s}${n}.svg) center/88% no-repeat"></div>`;});h+='</div>';}}
require('fs').writeFileSync(__dirname+'/prev.html',h);await p.goto('file://'+__dirname+'/prev.html');await p.waitForTimeout(300);await p.screenshot({path:'prevL_'+set+'.png'});await b.close();})();
