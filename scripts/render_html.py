#!/usr/bin/env python3
"""Gera out/<ato>.html: um slide 16:9 por clique (zonas Z1, Z2, Z3 e palco) + prompt Gemini."""
import json, sys, html
fr = json.load(open(sys.argv[1], encoding="utf-8")); out = sys.argv[2]
e = html.escape
slides = []
for f in fr["frames"]:
    cards = "".join(f'<div class="card"><b>{e(c["value"])}</b><span>{e(c["label"])}</span><small>{e(c["source"])}</small></div>' for c in f["cards"])
    slides.append(f'''<article class="frame" aria-label="Clique {f["click"]}">
<header class="meta"><span>Clique {f["click"]}</span><span>{e(f["scene_id"])}</span><span class="tag">{e(f["claim"])}</span></header>
<div class="slide" role="img" aria-label="{e(f["alt"])}">
 <div class="stage"></div>
 <section class="z1"><h2>{e(f["h1"])}</h2><p>{e(f["h2"])}</p></section>
 <aside class="z2">{cards}</aside><p class="z3">{e(f["caption"])}</p></div>
<details><summary>Prompt Gemini</summary><pre>{e(f["prompt_en"])}</pre></details></article>''')
doc = f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>POLIS — {e(fr["ato"])} storyboard</title><style>
:root{{--k:#000;--g:#6B6B73;--b:#2767DB}}*{{box-sizing:border-box}}body{{margin:0;font:16px/1.4 "Helvetica Neue",Arial,sans-serif;color:var(--k);background:#F4F4F5}}
main{{max-width:1200px;margin:auto;padding:32px 16px}}h1{{font-size:28px;margin:0 0 4px}}.lead{{color:var(--g);margin:0 0 24px}}
.frame{{background:#fff;margin:0 0 32px;padding:16px;border:1px solid #D4D4D8}}.meta{{display:flex;gap:16px;font-size:13px;color:var(--g);margin-bottom:8px}}.tag{{border:1px solid var(--g);padding:0 6px;text-transform:uppercase}}
.slide{{position:relative;width:100%;aspect-ratio:16/9;background:#fff;border:1px solid var(--k);container-type:inline-size;overflow:hidden}}
.stage{{position:absolute;left:23.33%;top:38.89%;width:58.33%;height:42.59%;border:1px dashed var(--g);border-bottom:2px solid var(--k);border-radius:50% 50% 0 0/100% 100% 0 0}}
.z1{{position:absolute;left:6.25%;top:11.11%;width:50.5%}}.z1 h2{{margin:0;font-size:3.6cqw;line-height:1.05}}.z1 p{{margin:.6cqw 0 0;font-size:1.45cqw;max-width:46cqw}}
.z2{{position:absolute;left:72.8%;top:11.11%;width:20.95%;display:grid;gap:1cqw}}.card{{border-top:.25cqw solid var(--k);padding-top:.4cqw;display:grid}}.card b{{font-size:2.6cqw}}.card span{{font-size:1.1cqw}}.card small{{font-size:.8cqw;color:var(--g)}}
.z3{{position:absolute;left:16.67%;top:82.96%;width:66.67%;margin:0;text-align:center;font-size:1.2cqw;color:var(--g)}}
details{{margin-top:8px}}pre{{white-space:pre-wrap;font-size:13px;background:#FAFAFA;padding:12px;border:1px solid #E4E4E7}}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important;transition:none!important}}}}</style></head>
<body><main><h1>POLIS — {e(fr["ato"])}: storyboard por clique</h1><p class="lead">{len(fr["frames"])} quadros · validados por <code>polis_frames.py check</code> · fonte: planilha v2, aba Cenas · palco tracejado = área da arte Gemini</p>
{"".join(slides)}</main></body></html>'''
open(out, "w", encoding="utf-8").write(doc); print("html:", out)
