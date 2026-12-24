/* The sound is one recording (score.js, make_sound.py). It starts with a tick nobody hears: what comes after it goes with the first instant of the film,
   whatever silence each browser adds in front. The blow goes to the right; if in the picture it goes to the left, the two sides are swapped. */
let AC=null,bus=null,sound=true,tape=null;
const loadTape=()=>tape||(tape=(async()=>{const s=atob(TAPE),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const b=await new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,48000).decodeAudioData(u.buffer),x=b.getChannelData(0);let m=0,at=0;for(let i=0;i<b.sampleRate*.16;i++)if(Math.abs(x[i])>m){m=Math.abs(x[i]);at=i;}return{b,at:at/b.sampleRate+.045};})().catch(e=>{tape=null;throw e;}));
function stopSnd(){if(bus){const b=bus;bus=null;b.g.gain.setTargetAtTime(0,b.c.currentTime,.03);b.n.stop(b.c.currentTime+.25);}}
const wakeSnd=()=>{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();return AC.resume();};
/* returns how many ms until it is heard, so that the film starts with it. Slow: like a tape that turns slowly */
function playSnd(tp,slow=1,dir=1,c=AC){stopSnd();const n=c.createBufferSource(),g=c.createGain(),D=.05;n.buffer=tp.b;n.playbackRate.value=1/slow;if(dir<0){const a=c.createChannelSplitter(2),m=c.createChannelMerger(2);n.connect(a);a.connect(m,0,1);a.connect(m,1,0);m.connect(g);}else n.connect(g);g.connect(c.destination);n.start(c.currentTime+D,tp.at);bus={n,g,c};return(D+Math.min(.26,c.outputLatency||c.baseLatency||0))*1000;}
