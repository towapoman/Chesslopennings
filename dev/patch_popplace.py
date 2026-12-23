"""The Engine and Drill menus never cover their own button, nor go under the tab bar. python patch_popplace.py <index.html>..."""
import sys,pathlib
def cut(s,a,b,new):
    assert s.count(a)==1,(s.count(a),a);i=s.index(a);j=s.index(b,i);return s[:i]+new+s[j:]
for f in sys.argv[1:]:
    P=pathlib.Path(f);s=P.read_bytes().decode('utf-8')
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a);s=s.replace(a,b)
    r('#drillPop{position:absolute;right:0;top:calc(100% + 6px);z-index:30;','#drillPop{position:fixed;z-index:400;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;')
    r('.wrap>#acts #drillPop{top:auto;bottom:calc(100% + 6px)}','')
    s=cut(s,'/* beside the board, never on top of it: under or over','function engSet()',r'''/* a menu next to its button: under or over it, whole, never on top of the button (a second tap closes it) nor under the tab bar. Too tall for both (a phone on its side): beside it, or else on the roomier side, and it scrolls */
function popPut(m,b,x,w,up){const q=b.getBoundingClientRect(),n=$('#appNav').getBoundingClientRect(),H=n.width>n.height&&n.top>innerHeight/2?Math.min(innerHeight,n.top):innerHeight;
  m.style.width=w+'px';m.style.maxHeight='none';const h=m.offsetHeight,o=q.top-14,u=H-q.bottom-14,over=up?h<=o||h>u&&o>=u:h>u&&(h<=o||o>u),k=Math.min(h,Math.max(60,over?o:u));
  if(h>o&&h>u&&h<=H-16&&Math.max(q.left,innerWidth-q.right)>=w+14){m.style.left=(q.left>=w+14?q.left-6-w:q.right+6)+'px';m.style.top=Math.max(8,Math.min(q.top,H-h-8))+'px';return;}
  m.style.maxHeight=k+'px';m.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';m.style.top=(over?q.top-6-k:q.bottom+6)+'px';}
/* the page moves under an open menu: the menu goes with its button */
addEventListener('scroll',e=>{if(e.target.closest?.('#engMenu,#drillPop'))return;const b=[...document.querySelectorAll('.egB')].find(b=>b.getAttribute('aria-expanded')==='true');if(b)engShow(b);if(!$('#drillPop').hidden)popFit();},true);
function engShow(b){const m=$('#engMenu'),d=(engPz()?$('#pzBoard'):boardEl).getBoundingClientRect(),q=b.getBoundingClientRect(),w=Math.min(350,innerWidth-16);
  engUI();m.hidden=false;b.setAttribute('aria-expanded','true');popPut(m,b,q.left>=d.right-4?Math.max(d.right+8,q.right-w):(d.left+d.right-w)/2,w);}
''')
    s=cut(s,'/* keep the menu fully on screen (it hangs from the Drill button','/* while the Drill menu is open','''/* over the Drill button if it fits there */
function popFit(){const b=$('#bDrill'),w=Math.min(290,innerWidth*.86);popPut(pop,b,b.getBoundingClientRect().right-w,w,true);}
addEventListener('resize',()=>{if(!pop.hidden)popFit();});
''')
    r("$('#dSel').onchange=e=>{dGrp=e.target.value;drillPopUI();};","$('#dSel').onchange=e=>{dGrp=e.target.value;drillPopUI();popFit();};")
    P.write_bytes(s.encode('utf-8'))
