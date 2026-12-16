#!/usr/bin/env python3
"""Monta workspace/: área de trabalho (insumos) e projeto3/ (player de 1 slide, clique 01, preenchido pela seleção)."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
W = ROOT / "workspace"

frames = []
for a in ("01", "02", "03"):
    for f in json.load(open(ROOT / f"out/ATO_{a}_frames.json", encoding="utf-8"))["frames"]:
        frames.append({"ato": a, "click": f["click"], "scene": f["scene_id"], "h1": f["h1"], "h2": f["h2"],
                       "cards": f.get("cards") or [], "caption": f.get("caption", ""), "claim": f.get("claim", ""), "href": "insumo-a/#" + f["click"]})
three_d = [
    {"id": "3d-hero", "href": "insumo-b/#topo", "t": "Hero · anéis em rotação", "d": "Anéis concêntricos que giram com o scroll."},
    {"id": "3d-01", "href": "insumo-b/#decisao", "t": "01 · A decisão", "d": "Decisão no centro e dimensões social, econômica, ambiental e jurídica."},
    {"id": "3d-02", "href": "insumo-b/#complexidade", "t": "02 · Complexidade e ciência", "d": "Rede de nós: sistemas, complexidade, simulação, lacuna de acesso."},
    {"id": "3d-03", "href": "insumo-b/#cenarios", "t": "03 · Simulação de cenários", "d": "Mapa da orla, trânsito, corredor e gráfico A/B com intervalo."},
    {"id": "3d-04", "href": "insumo-b/#produto", "t": "04 · Do sistema ao dispositivo", "d": "Celular com 7 telas: documento a sessão."},
    {"id": "3d-05", "href": "insumo-b/#plenario", "t": "05 · Aplicação parlamentar", "d": "Plenário em semicírculo e telão."},
    {"id": "3d-06", "href": "insumo-b/#sintese", "t": "06 · Síntese", "d": "Analisar. Simular. Decidir."},
]
DATA = json.dumps({"frames": frames, "three_d": three_d}, ensure_ascii=False)

CSS = """
:root{--k:#000;--g:#595960;--b:#2767DB;--w:#fff;--l:#E4E4E7}
*{box-sizing:border-box}
body{margin:0;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;color:var(--k);background:#F4F4F5}
a{color:var(--b)}:focus-visible{outline:3px solid var(--b);outline-offset:2px}
button{font:inherit;cursor:pointer}
/* slide 1920x1080 (mesma grade do storyboard) */
.slide{position:absolute;left:0;top:0;width:1920px;height:1080px;background:var(--w);overflow:hidden;transform-origin:0 0}
.z{position:absolute}.z.empty{border:2px dashed var(--l)}
.z1{left:120px;top:120px;width:970px;height:280px}
.z1 h1{margin:0;font-size:76px;line-height:1.04;font-weight:700;letter-spacing:-1.5px}
.z1 .h2{margin:22px 0 0;font-size:30px;line-height:1.32;max-width:940px}
.z1 .claim{display:inline-block;margin-top:14px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;border:1.5px solid var(--g);color:var(--g);padding:2px 8px}
.z2{left:1398px;top:120px;width:402px;height:324px;display:grid;align-content:start;gap:22px}
.card{border-top:4px solid var(--k);padding-top:10px}
.card b{display:block;font-size:60px;line-height:1;font-weight:700}
.card span{display:block;font-size:22px;margin-top:6px}
.card small{display:block;font-size:15px;color:var(--g);margin-top:6px;line-height:1.3}
.dome{left:360px;top:380px;width:1200px;height:500px;clip-path:ellipse(600px 500px at 50% 100%);display:grid;place-items:center;align-content:center;gap:14px;text-align:center}
.st{border:3px solid var(--k);padding:12px 24px;max-width:620px}.st b{display:block;font-size:26px}.st span{display:block;font-size:18px;color:var(--g);margin-top:4px}
.baseline{position:absolute;left:400px;top:879px;width:1120px;height:2px;background:var(--k)}
.z3{left:320px;top:896px;width:1280px;height:56px;display:grid;place-items:center;font-size:24px;color:var(--g);text-align:center}
.tag{position:absolute;left:8px;top:6px;font-size:16px;color:var(--g)}
"""

FILL = r"""
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const KEY="polis.projeto3.sel";
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}};
const label=id=>{const f=D.frames.find(x=>"f"+x.click===id);if(f)return "Clique "+f.click+" · "+f.h1;const t=D.three_d.find(x=>x.id===id);return t?"3D · "+t.t:id};
function compose(sel){
  const fr=sel.map(id=>D.frames.find(x=>"f"+x.click===id)).filter(Boolean);
  const td=sel.map(id=>D.three_d.find(x=>x.id===id)).filter(Boolean);
  const first=fr[0]||null, cards=[];
  fr.forEach(f=>(f.cards||[]).forEach(c=>{if(cards.length<3&&!cards.some(x=>x.label===c.label))cards.push(c)}));
  return {first,cards,td};
}
function fillSlide(root,sel){
  const c=compose(sel),f=c.first,q=s=>root.querySelector(s);
  q(".z1").innerHTML=f?`<h1>${esc(f.h1)}</h1><p class="h2">${esc(f.h2)}</p>${f.claim?`<span class="claim">${esc(f.claim)}</span>`:""}`:`<span class="tag">Z1 · H1 + H2</span>`;
  q(".z2").innerHTML=c.cards.length?c.cards.map(k=>`<div class="card"><b>${esc(k.value)}</b><span>${esc(k.label)}</span><small>${esc(k.source)}</small></div>`).join(""):`<span class="tag">Z2 · cartões</span>`;
  q(".dome").innerHTML=c.td.length?c.td.map(t=>`<div class="st"><b>${esc(t.t)}</b><span>${esc(t.d)}</span></div>`).join(""):`<span class="tag" style="left:560px;top:380px">Palco em domo</span>`;
  q(".z3").innerHTML=f?esc(f.caption):`<span class="tag">Z3 · legenda</span>`;
  ["z1","z2","dome","z3"].forEach(k=>q("."+k).classList.toggle("empty",!(k==="z1"?f:k==="z2"?c.cards.length:k==="dome"?c.td.length:f)));
}
"""

SLIDE = """<div class="slide" id="__ID__" role="group" aria-label="Slide 01 · clique 01">
  <div class="z z1"></div><div class="z z2"></div><div class="z dome"></div><div class="baseline"></div><div class="z z3"></div>__BAR__
</div>"""

work = """<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>POLIS — Área de trabalho</title>
<style>__CSS__
.slide{position:absolute}
header{padding:16px 24px;background:var(--k);color:#fff;display:flex;gap:16px;align-items:baseline;flex-wrap:wrap}
header h1{margin:0;font-size:20px;letter-spacing:.2em}header span{color:#C9C9CF;font-size:15px}
main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 440px;gap:16px;padding:16px;align-items:start}
@media(max-width:1100px){main{grid-template-columns:1fr}}
section{background:#fff;border:2px solid var(--k);padding:12px 16px;max-height:calc(100vh - 100px);overflow:auto}
section h2{margin:0 0 4px;font-size:18px}section p.sub{margin:0 0 10px;color:var(--g);font-size:14px}
details{border-top:1px solid var(--l);padding:6px 0}summary{font-weight:700;cursor:pointer}
.it{display:flex;gap:8px;padding:6px 0;font-size:14px;line-height:1.3}.it input{margin-top:3px;width:18px;height:18px;flex:none}
.it small{display:block;color:var(--g)}.it label{flex:1;cursor:pointer}.open{font-size:13px;white-space:nowrap;align-self:flex-start;margin-top:2px}
.tools{display:flex;gap:8px;margin:8px 0;flex-wrap:wrap}
.btn{border:2px solid var(--k);background:#fff;padding:8px 14px;font-weight:700;min-height:44px;text-decoration:none;color:var(--k);display:inline-flex;align-items:center}
.btn.p{background:var(--k);color:#fff}
.mini{aspect-ratio:16/9;border:2px solid var(--k);position:relative;overflow:hidden;margin:8px 0;background:#fff}
ol{padding-left:20px;margin:6px 0;font-size:14px}ol li{margin:4px 0}
.note{font-size:13px;color:var(--g)}
</style></head><body>
<header><h1>POLIS</h1><span>Área de trabalho · insumos → Projeto 3</span></header>
<main>
<section aria-labelledby="a1"><h2 id="a1">Insumo A · Projeto atual</h2><p class="sub">Storyboard ATO 01–03 (59 cliques). O 1º clique marcado dá H1, H2, selo e legenda; os cartões vêm de todos (máx. 3).</p><div id="listA"></div></section>
<section aria-labelledby="a2"><h2 id="a2">Insumo B · 3D (POLIS Landing)</h2><p class="sub">Capítulos do scrollytelling. Entram no palco em domo.</p><div id="listB"></div></section>
<section aria-labelledby="a3"><h2 id="a3">Projeto 3 · slide 01 · clique 01</h2>
<div class="mini" id="mini" role="img" aria-label="Pré-visualização do slide 01"></div>
<div aria-live="polite"><strong id="cnt"></strong><ol id="sel"></ol></div>
<div class="tools"><button class="btn" id="clr">Limpar</button><button class="btn" id="exp">Baixar JSON</button><a class="btn p" href="projeto3/#01">Abrir Projeto 3</a></div>
<p class="note">Valores <code>[X]</code> são pendências da planilha: ficam visíveis de propósito.</p>
</section></main>
__SLIDE__
<script>
const D=__DATA__;
__FILL__
const $=s=>document.querySelector(s);
let sel=new Set(load());
const atos={};D.frames.forEach(f=>(atos[f.ato]=atos[f.ato]||[]).push(f));
const item=(id,t,s,h)=>`<div class="it"><input type="checkbox" id="c-${id}" data-id="${id}" aria-label="Selecionar ${esc(t)}" ${sel.has(id)?"checked":""}><label for="c-${id}">${esc(t)}<small>${esc(s)}</small></label><a class="open" href="${h}" target="_blank" rel="noopener" aria-label="Abrir ${esc(t)}">abrir ↗</a></div>`;
$("#listA").innerHTML=Object.keys(atos).map(a=>`<details ${a==="01"?"open":""}><summary>ATO ${a} · ${atos[a].length} cliques</summary>${atos[a].map(f=>item("f"+f.click,"Clique "+f.click+" · "+f.h1,f.h2,f.href)).join("")}</details>`).join("");
$("#listB").innerHTML=D.three_d.map(t=>item(t.id,t.t,t.d,t.href)).join("");
const big=$("#big"),mini=$("#mini");big.style.display="none";
function render(){
  localStorage.setItem(KEY,JSON.stringify([...sel]));
  $("#cnt").textContent=sel.size+(sel.size===1?" insumo selecionado":" insumos selecionados");
  $("#sel").innerHTML=[...sel].map(i=>"<li>"+esc(label(i))+"</li>").join("");
  fillSlide(big,[...sel]);
  const k=mini.clientWidth/1920;big.style.display="block";mini.appendChild(big);big.style.transform="scale("+k+")";
}
document.addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.id;if(!id)return;e.target.checked?sel.add(id):sel.delete(id);render()});
addEventListener("resize",render);
$("#clr").onclick=()=>{sel.clear();document.querySelectorAll("input[data-id]").forEach(i=>i.checked=false);render()};
$("#exp").onclick=()=>{const out={projeto:"Projeto 3",slides:[{click:"01",insumos:[...sel].map(i=>({id:i,titulo:label(i)}))}]};const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:"application/json"}));a.download="projeto3.json";a.click()};
render();
</script></body></html>"""

BAR = """<div class="bar"><button disabled aria-label="Clique anterior">←</button><button disabled aria-label="Próximo clique">→</button><div class="prog" aria-hidden="true"><i></i></div><div class="pos">Slide 1/1 · clique 01</div></div>"""
PCSS = """
html,body{height:100%;overflow:hidden;background:#18181B}
.slide{left:50%;top:50%}
.bar{position:absolute;left:120px;right:120px;top:992px;height:56px;display:flex;align-items:center;gap:12px;font-size:18px;color:var(--g)}
.bar button{min-width:56px;height:48px;border:2px solid var(--k);background:var(--w);font-weight:700;font-size:18px}
.bar button:disabled{opacity:.4;cursor:not-allowed}
.prog{flex:1;height:6px;background:var(--l);position:relative}.prog i{position:absolute;inset:0;background:var(--k)}
.pos{min-width:250px;text-align:right;font-variant-numeric:tabular-nums}
"""
proj = """<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>POLIS — Projeto 3 · clique 01</title>
<style>__CSS____PCSS__</style></head><body>
__SLIDE__
<script>
const D=__DATA__;
__FILL__
const s=document.getElementById("slide");
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);s.style.transformOrigin="50% 50%";s.style.transform="translate(-50%,-50%) scale("+k+")"}
addEventListener("resize",fit);fit();
fillSlide(s,load());
addEventListener("storage",()=>fillSlide(s,load()));
if(!location.hash)history.replaceState(null,"","#01");
</script></body></html>"""

NAV = """<nav id="wsnav" aria-label="Área de trabalho POLIS" style="position:fixed;__POS__;z-index:99999;display:flex;gap:2px;font:600 13px/1 Helvetica,Arial,sans-serif;background:#000;box-shadow:0 2px 8px rgba(0,0,0,.35)">__LINKS__</nav>"""
def nav(prefix, cur, pos):
    items = [("", "Área de trabalho", "area"), ("insumo-a/", "Insumo A", "a"), ("insumo-b/", "Insumo B", "b"), ("projeto3/#01", "Projeto 3", "p3")]
    links = "".join(f'<a href="{prefix}{h}" style="color:#fff;text-decoration:none;padding:10px 12px;min-height:36px;display:inline-flex;align-items:center;{"background:#2767DB;" if k == cur else ""}"{" aria-current=\"page\"" if k == cur else ""}>{t}</a>' for h, t, k in items)
    return NAV.replace("__POS__", pos).replace("__LINKS__", links)

def mk(t, slide_id, bar):
    return (t.replace("__SLIDE__", SLIDE.replace("__ID__", slide_id).replace("__BAR__", bar))
             .replace("__CSS__", CSS).replace("__PCSS__", PCSS).replace("__DATA__", DATA).replace("__FILL__", FILL))

import re, shutil
(W / "projeto3").mkdir(parents=True, exist_ok=True)
def inject(html, n): return html.replace("</body>", n + "</body>", 1)
(W / "index.html").write_text(inject(mk(work, "big", ""), nav("", "area", "right:12px;bottom:12px")), encoding="utf-8")
(W / "projeto3/index.html").write_text(inject(mk(proj, "slide", BAR), nav("../", "p3", "left:8px;top:8px")), encoding="utf-8")
# Insumo A: player de slides completo (ATOS 01–03), sem alterar o original
(W / "insumo-a").mkdir(exist_ok=True)
a = (ROOT / "out/site/index.html").read_text(encoding="utf-8")
(W / "insumo-a/index.html").write_text(inject(a, nav("../", "a", "left:8px;top:8px")), encoding="utf-8")
# Insumo B: landing 3D (build estático de web_polisss: npx vite build -c vite.polis.config.ts)
B = ROOT.parent / "web_polisss" / "dist-polis"
if B.exists():
    tgt = W / "insumo-b"; shutil.rmtree(tgt, ignore_errors=True); (tgt / "assets").mkdir(parents=True)
    for f in (B / "assets").iterdir(): shutil.copy(f, tgt / "assets" / f.name)
    h = (B / "polis.html").read_text(encoding="utf-8").replace("<title>POLIS — Insumo B · 3D", "<title>POLIS — Insumo B · 3D")
    (tgt / "index.html").write_text(inject(h, nav("../", "b", "left:8px;bottom:12px")), encoding="utf-8")
print("workspace:", *sorted(str(p.relative_to(W)) for p in W.rglob("*.html")))
