#!/usr/bin/env python3
"""POLIS — plano de cliques (gate 1), validação de quadros (gate 2) e render Markdown.

Uso:
  polis_frames.py plan   --cenas data/cenas.json --ato "ATO 01" --out out/plan.json
  polis_frames.py check  --frames out/ATO01_frames.json --plan out/plan.json
  polis_frames.py render --frames out/ATO01_frames.json --plan out/plan.json --out out/ATO01_frames.md
Código de saída: 0 = OK, 1 = falha.
"""
import argparse, json, re, sys, unicodedata

P1 = ("Render a single still frame at 1920 by 1080 pixels, 16:9, intended as the artwork layer of a "
      "presentation slide. Compose everything inside a safe area inset 120 px from every edge. All artwork "
      "belongs to one dome-shaped stage: an elliptical arc 1120 px wide and 460 px tall, horizontally centred "
      "at x 960, with its flat base resting on y 880. The upper-left region from x 120 to x 1090 and y 120 to "
      "y 400 stays completely empty, and so does the upper-right region from x 1398 to x 1800 and y 120 to "
      "y 444: flat background colour only. Keep a clean horizontal band from y 896 to y 952. Nothing may enter "
      "those three regions, because live typography is layered over them afterwards.")
P3_END = ("Keep every fill flat with hard edges: no gradients, no drop shadows, no glow, no photographic "
          "elements. Render absolutely no text, numerals, letters, labels, legends, watermarks or logos "
          "anywhere in the image. Output one PNG at 1920 by 1080 in sRGB.")
CONTINUITY = "Same stage as the previous frame, now"
PENDING = ("A INVESTIGAR", "A VALIDAR", "A SELECIONAR", "DEMONSTRATIVO")
DEIXIS = {"aqui", "isto", "isso", "ali", "aí", "este", "esta"}
CLAIMS = {"fato", "hipótese", "recomendação", "proposta"}


# ---------- utilidades ----------
def words(s):
    return [w for w in re.split(r"\s+", s.strip()) if re.search(r"\w", w)]

def sentences(s):
    return [x for x in re.split(r"(?<=[.!?])\s+", s.strip()) if x]

def lum(hexc):
    h = hexc.lstrip("#")
    def ch(v):
        v = int(v, 16) / 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(h[i:i + 2]) for i in (0, 2, 4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contrast(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)

def rows(path):
    data = json.load(open(path, encoding="utf-8"))
    vals = data["values"] if isinstance(data, dict) else data
    head = vals[0]
    return [dict(zip(head, r + [""] * (len(head) - len(r)))) for r in vals[1:]]


# ---------- gate 1 ----------
def parse_actions(text):
    """Lê 'C02: ação.' ou 'C02 ação.' até o próximo marcador CNN."""
    marks = list(re.finditer(r"\bC(\d{2})\b:?\s*", text))
    out = {}
    for i, m in enumerate(marks):
        end = marks[i + 1].start() if i + 1 < len(marks) else len(text)
        out[m.group(1)] = text[m.end():end].strip().rstrip(";").strip()
    return out

def cmd_plan(a):
    fails = []
    scenes = [r for r in rows(a.cenas) if r.get("ato", "").strip() == a.ato]
    if not scenes:
        fails.append(f"nenhuma cena para {a.ato}")
    scenes.sort(key=lambda r: float(r["ordem"]))
    clicks, seen, prev_end = [], {}, None
    for s in scenes:
        sid = s["scene_id"]
        try:
            ini, fim = int(s["click_inicio"]), int(s["click_fim"])
        except ValueError:
            fails.append(f"{sid}: click_inicio/click_fim inválido"); continue
        if fim < ini:
            fails.append(f"{sid}: click_fim < click_inicio")
        if s.get("n_clicks") and int(s["n_clicks"]) != fim - ini + 1:
            fails.append(f"{sid}: n_clicks={s['n_clicks']} difere de {fim - ini + 1}")
        if prev_end is not None and ini != prev_end + 1:
            fails.append(f"{sid}: {'lacuna' if ini > prev_end + 1 else 'colisão'} entre cliques {prev_end:02d} e {ini:02d}")
        prev_end = fim
        acts = parse_actions(s["storyboard_tecnico"])
        for n in range(ini, fim + 1):
            c = f"{n:02d}"
            if c in seen:
                fails.append(f"clique {c}: colisão {seen[c]} × {sid}")
            seen[c] = sid
            if not acts.get(c):
                fails.append(f"{sid}: clique {c} sem ação em storyboard_tecnico")
            clicks.append({"click": c, "scene_id": sid, "first_in_scene": n == ini,
                           "action": acts.get(c, ""), "cena_titulo": s["cena_titulo"],
                           "status_evidencia": s["status_evidencia"],
                           "pending": any(k in s["status_evidencia"].upper() for k in PENDING),
                           "cor_fundo": s["cor_fundo"], "cor_elemento": s["cor_elemento"]})
        extra = sorted(set(acts) - {f"{n:02d}" for n in range(ini, fim + 1)})
        if extra:
            fails.append(f"{sid}: ações fora do intervalo: {extra}")
    json.dump({"ato": a.ato, "clicks": clicks}, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return report("plan", len(clicks), fails)


# ---------- gate 2 ----------
def cmd_check(a):
    plan = json.load(open(a.plan, encoding="utf-8"))
    fr = json.load(open(a.frames, encoding="utf-8"))
    frames, fails = fr["frames"], []
    pk = [(c["click"], c["scene_id"]) for c in plan["clicks"]]
    fk = [(f.get("click"), f.get("scene_id")) for f in frames]
    if pk != fk:
        fails.append(f"cliques divergem do plano: plano={pk} quadros={fk}")
    pmap = {c["click"]: c for c in plan["clicks"]}
    h1_by_scene = {}
    for f in frames:
        tag = f"C{f.get('click')}"
        p = pmap.get(f.get("click"), {})
        h1, h2 = f.get("h1", ""), f.get("h2", "")
        # H1
        n = len(words(h1))
        if not 3 <= n <= 4: fails.append(f"{tag} H1 tem {n} palavras (3–4)")
        if any(len(w) > 1 and w.isupper() for w in words(h1)): fails.append(f"{tag} H1 em caixa-alta")
        if {w.lower().strip(".,:;!?") for w in words(h1 + " " + h2)} & DEIXIS: fails.append(f"{tag} dêixis no H1/H2")
        h1_by_scene.setdefault(f["scene_id"], set()).add(h1)
        # H2
        ss = sentences(h2)
        if not 2 <= len(ss) <= 3: fails.append(f"{tag} H2 tem {len(ss)} frases (2–3)")
        for s in ss:
            k = len(words(s))
            if not 8 <= k <= 10: fails.append(f"{tag} H2 frase com {k} palavras (8–10): «{s}»")
        if re.search(r"\d", h1 + h2): fails.append(f"{tag} número no H1/H2")
        # Cartões
        cards = f.get("cards", [])
        if len(cards) > 2: fails.append(f"{tag} {len(cards)} cartões (máx. 2)")
        for c in cards:
            if len(words(c.get("label", ""))) > 6: fails.append(f"{tag} rótulo do cartão > 6 palavras")
            if not c.get("source"): fails.append(f"{tag} cartão sem fonte")
            if p.get("pending") and c.get("value") != "[X]": fails.append(f"{tag} evidência pendente exige value=[X]")
        # Legenda, alt, marcador
        k = len(words(f.get("caption", "")))
        if not 1 <= k <= 10: fails.append(f"{tag} legenda com {k} palavras (1–10)")
        if not f.get("alt", "").strip().endswith("."): fails.append(f"{tag} alt ausente ou sem ponto final")
        if f.get("claim") not in CLAIMS: fails.append(f"{tag} marcador claim inválido: {f.get('claim')}")
        # Cores
        col = f.get("colors", {})
        bg = col.get("bg", "#FFFFFF")
        if contrast(col.get("text", "#000000"), bg) < 4.5: fails.append(f"{tag} contraste de texto < 4,5:1")
        for g in col.get("graphics", []):
            if contrast(g, bg) < 3: fails.append(f"{tag} contraste gráfico {g} < 3:1 ({contrast(g, bg):.2f})")
        # Prompt
        pr = f.get("prompt_en", "").split("\n\n")
        if len(pr) != 3:
            fails.append(f"{tag} prompt com {len(pr)} parágrafos (3)")
        else:
            if pr[0] != P1: fails.append(f"{tag} parágrafo 1 difere do texto literal")
            if not p.get("first_in_scene") and not pr[1].startswith(CONTINUITY):
                fails.append(f"{tag} parágrafo 2 sem frase de continuidade")
            if not pr[2].endswith(P3_END): fails.append(f"{tag} parágrafo 3 sem o fecho obrigatório")
            for h in [bg] + col.get("graphics", []):
                if h.upper() not in pr[2].upper(): fails.append(f"{tag} parágrafo 3 sem a cor {h}")
        if any(unicodedata.category(ch) == "Mn" or ord(ch) > 127 for ch in unicodedata.normalize("NFD", f.get("prompt_en", ""))):
            fails.append(f"{tag} prompt com caractere não ASCII (idioma?)")
    for sid, hs in h1_by_scene.items():
        if len(hs) > 1: fails.append(f"{sid}: H1 muda dentro da cena {sorted(hs)}")
    return report("check", len(frames), fails)


# ---------- render ----------
def cmd_render(a):
    fr = json.load(open(a.frames, encoding="utf-8"))
    plan = {c["click"]: c for c in json.load(open(a.plan, encoding="utf-8"))["clicks"]}
    out, groups = [f"# {fr['ato']} — storyboard por clique\n",
                   f"Fonte: planilha `{fr['source']['spreadsheet_id']}`, aba `{fr['source']['tab']}`.\n"], {}
    for f in fr["frames"]:
        groups.setdefault(f["scene_id"], []).append(f)
    for sid, fs in groups.items():
        t = plan[fs[0]["click"]]["cena_titulo"]
        out.append(f"\n### {sid} — {t} (cliques {fs[0]['click']}–{fs[-1]['click']})\n")
        out.append("| Clique | H1 | H2 | Cartões Z2 | Legenda Z3 |\n|---|---|---|---|---|")
        for f in fs:
            cards = "<br>".join(f"**{c['value']}** {c['label']} _({c['source']})_" for c in f["cards"]) or "—"
            out.append(f"| {f['click']} | {f['h1']} | {f['h2']} `[{f['claim'].upper()}]` | {cards} | {f['caption']} |")
        for f in fs:
            out.append(f"\n**Clique {f['click']}** — alt: _{f['alt']}_\n\n```markdown\n{f['prompt_en']}\n```")
    open(a.out, "w", encoding="utf-8").write("\n".join(out) + "\n")
    print(f"render: {a.out}")
    return 0


def report(name, n, fails):
    if fails:
        print(f"{name}: FALHA — {len(fails)} problema(s) em {n} item(ns)")
        for x in fails: print("  ✗", x)
        return 1
    print(f"{name}: OK — {n} item(ns)")
    return 0


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest="cmd", required=True)
    p = sp.add_parser("plan"); p.add_argument("--cenas", required=True); p.add_argument("--ato", default="ATO 01"); p.add_argument("--out", required=True)
    c = sp.add_parser("check"); c.add_argument("--frames", required=True); c.add_argument("--plan", required=True)
    r = sp.add_parser("render"); r.add_argument("--frames", required=True); r.add_argument("--plan", required=True); r.add_argument("--out", required=True)
    a = ap.parse_args()
    if a.cmd == "plan" and not a.ato.strip(): a.ato = "ATO 01"
    sys.exit({"plan": cmd_plan, "check": cmd_check, "render": cmd_render}[a.cmd](a))


if __name__ == "__main__":
    main()
