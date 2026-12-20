# Last drill page: no line list; Drill again / Show on tree sit in the top box, on the right, smaller.
from pathlib import Path

ROOTS = [
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings"),
    Path(r"C:\Users\comer\OneDrive\Documentos\t3 bullshi\Chesslopennings-test"),
]

A0 = "    let h=`<div class=\"dhV\"><b>${esc(I.title)}</b><small>"
B_START = "    h+=`<div class=\"dsAct\"><button class=\"pri\" data-action=\"dsetGo\""
B_END = "'líneas borradas desde entonces')}</span></div>`:'')+`</div>`;\n"

CSS_OLD = ".dsAct{display:flex;gap:8px;flex-wrap:wrap}\n#learn .dsAct button{flex:1 1 140px;min-height:48px;font-size:16px;font-weight:800}"
CSS_NEW = (".dsHead{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap}\n.dsHead>div:first-child{flex:1 1 240px;min-width:0}\n"
           ".dsAct{flex:none;display:flex;gap:8px;flex-wrap:wrap}\n#learn .dsAct button{min-height:38px;padding:0 14px;font-size:14px;font-weight:800}")

for root in ROOTS:
    p = root / "index.html"
    s = p.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert s.count(A0) == 1 and s.count(B_START) == 1 and s.count(B_END) == 1 and s.count(CSS_OLD) == 1
    s = s.replace(CSS_OLD, CSS_NEW)
    i = s.index(A0)
    head_end = s.index("`;\n", i)  # end of the header line
    head = s[i:head_end]
    j = s.index(B_START)
    k = s.index(B_END) + len(B_END)
    btn_line = s[j:s.index("\n", j)]
    btns = btn_line[len("    h+=`"):-len("`;")]
    new_head = head.replace('<div class="dhV"><b>', '<div class="dhV dsHead"><div><b>', 1)
    assert new_head.endswith("</small></div>")
    new_head = new_head + btns + "</div>"
    s = s[:i] + new_head + "`;\n" + s[k:]
    p.write_bytes(s.replace("\n", "\r\n").encode("utf-8"))
    print("patched", root.name)
