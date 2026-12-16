#!/usr/bin/env python3
"""Monta out/site/: index.html (player de slides) e storyboard/index.html (revisão)."""
import json, pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parent.parent
fr = [f for a in ("01", "02") for f in json.load(open(ROOT / f"out/ATO_{a}_frames.json", encoding="utf-8"))["frames"]]
keep = ["click", "scene_id", "h1", "h2", "cards", "caption", "claim", "alt"]
data = json.dumps([{k: f[k] for k in keep} for f in fr], ensure_ascii=False)
tpl = (ROOT / "web/slides.template.html").read_text(encoding="utf-8")
assert "/*__FRAMES__*/[]" in tpl
site = ROOT / "out/site"; (site / "storyboard").mkdir(parents=True, exist_ok=True)
(site / "index.html").write_text(tpl.replace("/*__FRAMES__*/[]", data), encoding="utf-8")
shutil.copy(ROOT / "out/ATO01.html", site / "storyboard/index.html")
print("site:", *sorted(str(p.relative_to(site)) for p in site.rglob("*.html")))
