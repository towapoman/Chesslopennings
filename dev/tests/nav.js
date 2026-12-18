module.exports.view=`(()=>{const v=s=>{const e=document.querySelector(s);return e&&!e.hidden&&getComputedStyle(e).display!=='none'};
 const on=[...document.querySelectorAll('#appNav [data-tab].on')].map(b=>b.dataset.tab).join();
 const ovs=['#learn','#pzOv','#viOv','#onOv','#treeOv','#prof','#gmOv','#pzHist'].filter(v).join('+');
 return (document.querySelector('#landing').open?'MENU':'app['+on+']'+(ovs?' '+ovs:''))+' st='+JSON.stringify(history.state)+' len='+history.length;})()`;
