"""Extract the visible copy of each built page into docs/copy/*.md (structure kept: headings, paragraphs, lists, links).
Usage: python3 -I tools/copydeck.py <site-dir> <out-dir>"""
import sys, re, json
from html.parser import HTMLParser
from pathlib import Path
SITE, OUT = Path(sys.argv[1]), Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
SKIP = {"script", "style", "svg", "dialog", "header", "footer", "noscript"}
class P(HTMLParser):
    def __init__(s): super().__init__(); s.o=[]; s.skip=0; s.note=0; s.depth=[]
    def handle_starttag(s, t, a):
        a=dict(a); c=a.get("class","") or ""
        if t in SKIP or "stagebar" in c or "dock" in c: s.skip+=1; s.depth.append(("skip",t)); return
        if t=="aside" and "note" in c: s.note+=1; s.depth.append(("note",t)); s.o.append("\n\n> **Annotation** "); return
        s.depth.append(("n",t))
        if t in("h1","h2","h3"): s.o.append("\n\n"+"#"*int(t[1])+" ")
        elif t in("p","dt","figcaption","summary","legend","label","caption"): s.o.append("\n\n")
        elif t in("li",): s.o.append("\n- ")
        elif t in("dd","td","th"): s.o.append(" | ")
        elif t=="tr": s.o.append("\n")
        elif t=="blockquote": s.o.append("\n\n> ")
        elif t=="a" and not s.skip: s.o.append("[")
        if "flag" in c: s.o.append("⚑")
        if t=="textarea" and a.get("placeholder"): s.o.append(f"\n\n_(placeholder: {a['placeholder']})_")
        if t=="input" and a.get("placeholder"): s.o.append(f" _(placeholder: {a['placeholder']})_")
        if t=="a": s.href=a.get("href","")
    def handle_endtag(s, t):
        if not s.depth: return
        k,_=s.depth.pop()
        if k=="skip": s.skip-=1; return
        if k=="note": s.note-=1; return
        if t in("span","strong","figcaption") and not s.skip: s.o.append(" ")
        if t=="a" and not s.skip: s.o.append(f"]({getattr(s,'href','')})")
    def handle_data(s, d):
        if not s.skip: s.o.append(re.sub(r"\s+"," ",d))
pages=json.load(open(SITE.parent/"data"/"pages.json"))
for pg in pages:
    path=pg["path"]
    f=SITE/("404.html" if path=="/404/" else path.strip("/")+"/index.html" if path!="/" else "index.html")
    html=f.read_text()
    m=re.search(r"<main[^>]*>(.*)</main>",html,re.S)
    p=P(); p.feed(m.group(1))
    txt="".join(p.o); txt=re.sub(r"\[\s*\]\([^)]*\)","",txt); txt=re.sub(r"[ \t]+"," ",txt); txt=re.sub(r"\n\s*\n\s*\n+","\n\n",txt).strip()
    name=("home" if path=="/" else path.strip("/").split("/")[-1])
    (OUT/f"{name}.md").write_text(f"# Copy deck: {path}\n\n**Title tag:** {pg['title']}  \n**Meta description:** {pg['description']}  \n**Canonical:** https://helensons.ae{path}\n\n_Generated from the built page by tools/copydeck.py. ⚑ marks items to confirm. Annotation lines are staging notes, not page copy._\n\n---\n\n{txt}\n")
    print(name)
