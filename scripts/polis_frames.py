#!/usr/bin/env python3
"""POLIS frames: plano de cliques e validação de quadros.

Uso:
  python3 scripts/polis_frames.py plan  --cenas data/cenas.json --ato "ATO 01" --out out/plan.json
  python3 scripts/polis_frames.py check --frames out/frames.json --plan out/plan.json

--cenas aceita:
  * JSON no formato de get_values do Google Sheets ({"values": [[cabeçalho], [linha], ...]})
  * JSON lista de listas (cabeçalho na primeira linha)
  * CSV exportado da aba Cenas
Sai com código 1 se houver qualquer falha.
"""
import argparse, csv, json, re, sys
from pathlib import Path

# Regras do usuário (fonte: briefing do croqui, 16/12/2026)
H1_WORDS = (3, 4)
H2_SENTENCES = (2, 3)
H2_WORDS = (8, 10)
CARD_MAX = 2
CARD_LABEL_MAX_WORDS = 6
CAPTION_MAX_WORDS = 10
TEXT_CONTRAST = 4.5
GRAPHIC_CONTRAST = 3.0
PROMPT_MUST = [
    "1920 by 1080",
    "x 120 to x 1090",
    "x 1398 to x 1800",
    "y 896 to y 952",
    "Render absolutely no text",
    "rotating drum",
]
SEAM_PX = 80
# Regras herdadas da v1 (mescla de 16/12/2026)
P1 = ("Render a single still frame at 1920 by 1080 pixels, 16:9, intended as the artwork layer of a "
      "presentation slide. Compose everything inside a safe area inset 120 px from every edge. All artwork "
      "belongs to one dome-shaped stage: an elliptical arc 1120 px wide and 460 px tall, horizontally centred "
      "at x 960, with its flat base resting on y 880. The upper-left region from x 120 to x 1090 and y 120 to "
      "y 400 stays completely empty, and so does the upper-right region from x 1398 to x 1800 and y 120 to "
      "y 444: flat background colour only. Keep a clean horizontal band from y 896 to y 952. Nothing may enter "
      "those three regions, because live typography is layered over them afterwards.")
P3_END = ("Keep the outer 80 px at both ends of the stage free of any element, so the image works as one face "
          "of a rotating drum. Keep every fill flat with hard edges: no gradients, no drop shadows, no glow, "
          "no photographic elements. Render absolutely no text, numerals, letters, labels, legends, watermarks "
          "or logos anywhere in the image. Output one PNG at 1920 by 1080 in sRGB.")
CONTINUITY = "Same stage as the previous frame, now"
PENDING = ("A INVESTIGAR", "A VALIDAR", "A SELECIONAR", "DEMONSTRATIVO")
DEIXIS = {"aqui", "isto", "isso", "ali", "aí", "este", "esta"}
CLAIMS = {"fato", "hipótese", "recomendação", "proposta"}
PT_CHARS = re.compile(r"[áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ]")
CLICK_RE = re.compile(r"\bC(\d{2})\b\s*[:.\-–]?\s*")
NUM_RE = re.compile(r"^\[X\]%?$|^\[X\]\s*[–-]\s*\[X\]$|^\d[\d.,]*\s*%?$")


def load_rows(path):
    p = Path(path)
    if p.suffix.lower() == ".csv":
        with p.open(encoding="utf-8-sig") as f:
            data = list(csv.reader(f))
    else:
        data = json.loads(p.read_text(encoding="utf-8"))
        if isinstance(data, dict):
            data = data.get("values") or data.get("content", {}).get("values")
    header, body = data[0], data[1:]
    rows = []
    for r in body:
        r = list(r) + [""] * (len(header) - len(r))
        rows.append(dict(zip(header, r)))
    return header, rows


def parse_click_actions(text):
    """Divide 'C02: ... C03: ...' em {'02': '...', '03': '...'}."""
    parts = CLICK_RE.split(text or "")
    out = {}
    for i in range(1, len(parts) - 1, 2):
        out[parts[i]] = parts[i + 1].strip().rstrip(".")
    return out


def cmd_plan(a):
    header, rows = load_rows(a.cenas)
    need = {"scene_id", "ordem", "ato", "click_inicio", "click_fim", "n_clicks", "storyboard_tecnico"}
    miss = need - set(header)
    if miss:
        sys.exit(f"FALHA: colunas ausentes na aba Cenas: {sorted(miss)}. A fonte não é a planilha v2.")
    if "origem_insume" not in header:
        sys.exit("FALHA: coluna origem_insume ausente. Isto parece o CSV legado v1; use a aba Cenas da v2.")
    sel = [r for r in rows if r["ato"].strip().upper() == a.ato.strip().upper()]
    if not sel:
        sys.exit(f"FALHA: nenhuma cena com ato = {a.ato!r}.")
    sel.sort(key=lambda r: int(r["ordem"]))
    errors, clicks = [], []
    expected_next = None
    n_faces = len(sel)
    step = round(360 / n_faces, 4)
    for face, r in enumerate(sel):
        ini, fim, n = int(r["click_inicio"]), int(r["click_fim"]), int(r["n_clicks"])
        if fim - ini + 1 != n:
            errors.append(f"{r['scene_id']}: click_inicio..click_fim = {fim-ini+1} cliques, n_clicks = {n}.")
        if expected_next is not None and ini != expected_next:
            errors.append(f"{r['scene_id']}: começa no clique {ini:02d}, esperado {expected_next:02d} (lacuna ou colisão).")
        expected_next = fim + 1
        acts = parse_click_actions(r["storyboard_tecnico"])
        for c in range(ini, fim + 1):
            k = f"{c:02d}"
            if k not in acts:
                errors.append(f"{r['scene_id']}: clique {k} sem ação em storyboard_tecnico.")
            clicks.append({
                "click": k,
                "scene_id": r["scene_id"],
                "ordem": int(r["ordem"]),
                "cena_titulo": r.get("cena_titulo", ""),
                "acao": acts.get(k, ""),
                "first_of_scene": c == ini,
                "face": face,
                "transition": ("entrada" if (c == ini and face == 0) else "roleta" if c == ini else "intra"),
                "status_evidencia": r.get("status_evidencia", ""),
                "pending": any(k2 in r.get("status_evidencia", "").upper() for k2 in PENDING),
            })
        extra = sorted(set(acts) - {f"{c:02d}" for c in range(ini, fim + 1)})
        if extra:
            errors.append(f"{r['scene_id']}: storyboard_tecnico cita cliques fora do intervalo: {extra}.")
    plan = {"ato": a.ato, "cenas": [r["scene_id"] for r in sel], "n_clicks": len(clicks),
            "drum": {"faces": n_faces, "step_deg": step, "face_width_px": 1120,
                     "radius_px": round(560 / __import__("math").tan(__import__("math").pi / n_faces), 1) if n_faces > 2 else None},
            "clicks": clicks, "errors": errors}
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{a.ato}: {len(sel)} cenas, {len(clicks)} cliques ({clicks[0]['click']}–{clicks[-1]['click']}).")
    d = plan["drum"]
    print(f"Tambor: {d['faces']} faces, passo {d['step_deg']}°, raio {d['radius_px']} px.")
    for e in errors:
        print("FALHA:", e)
    sys.exit(1 if errors else 0)


def words(s):
    return [w for w in re.split(r"\s+", s.strip()) if re.search(r"\w", w)]


def sentences(s):
    return [x for x in re.split(r"(?<=[.!?])\s+", s.strip()) if x]


def lum(hexc):
    h = hexc.lstrip("#")
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


def check_frame(f, pc=None):
    e, cid = [], f"clique {f.get('click', '??')}"
    pc = pc or {}
    h1 = f.get("h1", "")
    n = len(words(h1))
    if not H1_WORDS[0] <= n <= H1_WORDS[1]:
        e.append(f"{cid}: H1 com {n} palavras (regra {H1_WORDS[0]}–{H1_WORDS[1]}).")
    h2 = f.get("h2", "")
    h2 = " ".join(h2) if isinstance(h2, list) else h2
    ss = sentences(h2)
    if not H2_SENTENCES[0] <= len(ss) <= H2_SENTENCES[1]:
        e.append(f"{cid}: H2 com {len(ss)} frases (regra {H2_SENTENCES[0]}–{H2_SENTENCES[1]}).")
    for i, s in enumerate(ss, 1):
        k = len(words(s))
        if not H2_WORDS[0] <= k <= H2_WORDS[1]:
            e.append(f"{cid}: H2 frase {i} com {k} palavras (regra {H2_WORDS[0]}–{H2_WORDS[1]}).")
    for name, txt in (("H1", h1), ("H2", h2)):
        if re.search(r"\d", txt):
            e.append(f"{cid}: {name} contém número; número vai no cartão Z2.")
    cards = f.get("cards", [])
    if len(cards) > CARD_MAX:
        e.append(f"{cid}: {len(cards)} cartões (máximo {CARD_MAX}).")
    for j, c in enumerate(cards, 1):
        if not NUM_RE.match(str(c.get("value", "")).strip()):
            e.append(f"{cid}: cartão {j} valor {c.get('value')!r} não é número nem [X].")
        if len(words(c.get("label", ""))) > CARD_LABEL_MAX_WORDS:
            e.append(f"{cid}: cartão {j} rótulo acima de {CARD_LABEL_MAX_WORDS} palavras.")
        if not c.get("source"):
            e.append(f"{cid}: cartão {j} sem fonte.")
    cap = f.get("caption", "")
    if len(words(cap)) > CAPTION_MAX_WORDS:
        e.append(f"{cid}: legenda com {len(words(cap))} palavras (máximo {CAPTION_MAX_WORDS}).")
    if not f.get("alt"):
        e.append(f"{cid}: sem texto alternativo (WCAG 1.1.1).")
    col = f.get("colors", {})
    bg = col.get("bg")
    if bg:
        if col.get("text") and ratio(col["text"], bg) < TEXT_CONTRAST:
            e.append(f"{cid}: texto {col['text']} sobre {bg} = {ratio(col['text'], bg):.2f}:1 (mínimo {TEXT_CONTRAST}).")
        for g in col.get("graphics", []):
            r = ratio(g, bg)
            if r < GRAPHIC_CONTRAST:
                e.append(f"{cid}: gráfico {g} sobre {bg} = {r:.2f}:1 (mínimo {GRAPHIC_CONTRAST}).")
    else:
        e.append(f"{cid}: colors.bg ausente.")
    p = f.get("prompt_en", "")
    paras = [x for x in re.split(r"\n\s*\n", p.strip()) if x]
    if len(paras) != 3:
        e.append(f"{cid}: prompt com {len(paras)} parágrafos (regra 3).")
    for m in PROMPT_MUST:
        if m not in p:
            e.append(f"{cid}: prompt sem a cláusula obrigatória {m!r}.")
    if PT_CHARS.search(p):
        e.append(f"{cid}: prompt contém caracteres do português; o prompt deve estar em inglês.")
    # --- regras herdadas da v1 ---
    if any(ord(ch) > 127 for ch in p):
        e.append(f"{cid}: prompt contém caractere não ASCII; conferir idioma.")
    if len(paras) == 3:
        if paras[0] != P1:
            e.append(f"{cid}: parágrafo 1 difere do texto literal.")
        if pc and not pc.get("first_of_scene") and not paras[1].startswith(CONTINUITY):
            e.append(f"{cid}: parágrafo 2 sem a frase de continuidade {CONTINUITY!r}.")
        if not paras[2].endswith(P3_END):
            e.append(f"{cid}: parágrafo 3 sem o fecho obrigatório.")
        for hx in [bg] + col.get("graphics", []) if bg else []:
            if hx.upper() not in paras[2].upper():
                e.append(f"{cid}: parágrafo 3 sem a cor {hx}.")
    if any(len(w) > 1 and w.isupper() for w in words(h1)):
        e.append(f"{cid}: H1 em caixa-alta.")
    if {w.lower().strip(".,:;!?") for w in words(h1 + " " + h2)} & DEIXIS:
        e.append(f"{cid}: dêixis no H1 ou no H2.")
    if pc.get("pending"):
        for j, c in enumerate(cards, 1):
            if str(c.get("value", "")).strip() != "[X]":
                e.append(f"{cid}: cartão {j} precisa de [X]: evidência da cena está pendente.")
    if f.get("claim") not in CLAIMS:
        e.append(f"{cid}: marcador claim ausente ou inválido ({f.get('claim')!r}); use {sorted(CLAIMS)}.")
    return e


def cmd_check(a):
    data = json.loads(Path(a.frames).read_text(encoding="utf-8"))
    frames = data["frames"]
    errors = []
    if a.plan:
        plan = json.loads(Path(a.plan).read_text(encoding="utf-8"))
        want = [c["click"] for c in plan["clicks"]]
        got = [f.get("click") for f in frames]
        if got != want:
            missing = [c for c in want if c not in got]
            extra = [c for c in got if c not in want]
            errors.append(f"sequência de cliques difere do plano. faltam {missing}, sobram {extra}, ordem recebida {got}.")
        byclick = {c["click"]: c for c in plan["clicks"]}
        for f in frames:
            pc = byclick.get(f.get("click"))
            if not pc:
                continue
            t = f.get("transition", {})
            if t.get("type") != pc["transition"]:
                errors.append(f"clique {f.get('click')}: transition.type = {t.get('type')!r}, esperado {pc['transition']!r}.")
            if pc["transition"] == "roleta":
                if abs(float(t.get("step_deg", 0)) - plan["drum"]["step_deg"]) > 0.01:
                    errors.append(f"clique {f.get('click')}: step_deg = {t.get('step_deg')}, esperado {plan['drum']['step_deg']}.")
                if t.get("face") != pc["face"]:
                    errors.append(f"clique {f.get('click')}: face = {t.get('face')}, esperado {pc['face']}.")
    byclick = {c["click"]: c for c in plan["clicks"]} if a.plan else {}
    h1s = {}
    for f in frames:
        errors += check_frame(f, byclick.get(f.get("click")))
        h1s.setdefault(f.get("scene_id"), set()).add(f.get("h1"))
    for sid, hs in h1s.items():
        if len(hs) > 1:
            errors.append(f"{sid}: H1 muda dentro da cena {sorted(hs)}.")
    print(f"{len(frames)} quadros verificados.")
    for x in errors:
        print("FALHA:", x)
    if not errors:
        print("OK: todos os quadros passam nas regras.")
    sys.exit(1 if errors else 0)


def cmd_render(a):
    data = json.loads(Path(a.frames).read_text(encoding="utf-8"))
    plan = {c["click"]: c for c in json.loads(Path(a.plan).read_text(encoding="utf-8"))["clicks"]}
    out = [f"# {data['ato']} — storyboard por clique\n", f"Fonte: planilha `{data['source']['spreadsheet_id']}`, aba `{data['source']['tab']}`.\n"]
    groups = {}
    for f in data["frames"]:
        groups.setdefault(f["scene_id"], []).append(f)
    for sid, fs in groups.items():
        out.append(f"\n### {sid} — {plan[fs[0]['click']]['cena_titulo']} (cliques {fs[0]['click']}–{fs[-1]['click']})\n")
        out.append("| Clique | Transição | H1 | H2 | Cartões Z2 | Legenda Z3 |\n|---|---|---|---|---|---|")
        for f in fs:
            t = f.get("transition", {})
            tr = t.get("type", "") + (f" · face {t.get('face')} · {t.get('step_deg')}°" if t.get("type") == "roleta" else "")
            cards = "<br>".join(f"**{c['value']}** {c['label']} _({c['source']})_" for c in f.get("cards", [])) or "—"
            out.append(f"| {f['click']} | {tr} | {f['h1']} | {f['h2']} `[{f.get('claim', '').upper()}]` | {cards} | {f['caption']} |")
        for f in fs:
            out.append(f"\n**Clique {f['click']}** — alt: _{f['alt']}_\n\n```markdown\n{f['prompt_en']}\n```")
    Path(a.out).write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"render: {a.out}")


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest="cmd", required=True)
    p1 = sp.add_parser("plan"); p1.add_argument("--cenas", required=True); p1.add_argument("--ato", required=True); p1.add_argument("--out", required=True)
    p2 = sp.add_parser("check"); p2.add_argument("--frames", required=True); p2.add_argument("--plan")
    p3 = sp.add_parser("render"); p3.add_argument("--frames", required=True); p3.add_argument("--plan", required=True); p3.add_argument("--out", required=True)
    a = ap.parse_args()
    {"plan": cmd_plan, "check": cmd_check, "render": cmd_render}[a.cmd](a)


if __name__ == "__main__":
    main()
