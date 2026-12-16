#!/usr/bin/env python3
"""Monta out/site/: index.html (player de slides) e storyboard/index.html (revisão)."""
import json, pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parent.parent
fr = [f for a in ("01", "02", "03") for f in json.load(open(ROOT / f"out/ATO_{a}_frames.json", encoding="utf-8"))["frames"]]
keep = ["click", "scene_id", "h1", "h2", "cards", "caption", "claim", "alt"]
data = json.dumps([{k: f[k] for k in keep} for f in fr], ensure_ascii=False)
tpl = (ROOT / "web/slides.template.html").read_text(encoding="utf-8")
cv = json.load(open(ROOT / "data/cards.json", encoding="utf-8"))["values"][1:9]
cards = json.dumps([{"title": r[1], "ref": r[4], "status": r[6]} for r in cv], ensure_ascii=False)
assert "/*__CARDS__*/[]" in tpl
tpl = tpl.replace("/*__CARDS__*/[]", cards)
assert "/*__FRAMES__*/[]" in tpl
site = ROOT / "out/site"; (site / "storyboard").mkdir(parents=True, exist_ok=True)
(site / "index.html").write_text(tpl.replace("/*__FRAMES__*/[]", data), encoding="utf-8")
shutil.copy(ROOT / "out/ATO01.html", site / "storyboard/index.html")
print("site:", *sorted(str(p.relative_to(site)) for p in site.rglob("*.html")))
