#!/usr/bin/env python3
"""Gera out/ATO_03_frames.json: copy (PT), cartões Z2, legenda Z3, alt, transição e prompt Gemini (EN) por clique."""
import importlib.util, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("pf", ROOT / "polis_frames.py")
pf = importlib.util.module_from_spec(spec); spec.loader.exec_module(pf)

SHEET = "1N5vZjAdOcRGU0XbSiKnjLmLvR0dQ5E1rJurOi4FPaiQ"
BG = "#FFFFFF"
SWISS = ("International Typographic Style (Swiss Style): strict modular grid, generous negative space, "
         "simple geometric primitives, uniform stroke weights, asymmetric balance.")
# Tokens da planilha: S01 "multicolor PASTEL (A DEFINIR)" e S02 "3 grupos (A DEFINIR)" -> paleta P-14 [PROPOSTA];
# S01b "Prefeitura verde, Parlamentares #2767DB (A VALIDAR)".
P14 = ["#000000", "#6B6B73", "#2767DB", "#17703F", "#B45309"]

SCENES = {
 "POLIS-A3-S01": dict(h1="A cidade como sensor", g=P14,
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for outlines, the funnel, tickets and the phone; #6B6B73 for neutral low city blocks and inactive elements; #2767DB, #17703F and #B45309 for the five template dimensions and the heat marks, always paired with a distinct fill (solid, diagonal hatching or dots) so meaning never relies on colour alone. {SWISS} The city is an abstract isometric low-poly grid, never a recognisable real skyline or landmark. Human figures are flat generic silhouettes with no face; tickets and app screens carry abstract bars only and no personal data."),
 "POLIS-A3-S01b": dict(h1="Da ocorrência à pauta", g=["#000000", "#6B6B73", "#17703F", "#2767DB"],
   p3=f"Colour roles: background {BG} as one flat white field; #17703F for the city hall panel, which also uses diagonal hatching; #2767DB for the council panel, which uses solid fills; #000000 for the question balloon, arrows, counter and outlines; #6B6B73 for inactive blocks and the dimmed panel. {SWISS} Panels are generic dashboards with abstract bars and grids, no readable figures, no institutional emblems and no brand marks."),
 "POLIS-A3-S02": dict(h1="Oito entregas do sistema", g=P14,
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for card outlines, pictograms and the pentagon; #6B6B73 for inactive cards; #2767DB with a solid top band for the analysis group, #17703F with a hatched top band for the deliberation group and #B45309 with a dotted top band for the intervention group, so groups differ by pattern as well as colour. {SWISS} Cards are empty rectangles with one generic pictogram each and no words. Never draw the POLIS logo or any letter; the final logo position is an empty square outline only."),
}

def C(v, l, s): return {"value": v, "label": l, "source": s}
DEMO = "Dados demonstrativos (A VALIDAR)"

F = [
 # ---------- A3-S01 · cidade 3D e participação ----------
 ("49", "POLIS-A3-S01",
  "O globo do app desce até a cidade de Santos. Cada ocorrência registrada vira um ponto no mapa de calor.",
  [C("[X]", "ocorrências registradas no bairro", DEMO)],
  "Dados demonstrativos; benchmarks OECD, FixMyStreet e Colab a validar.", "proposta",
  "Cidade isométrica de blocos baixos; um bairro cresce e pontos de ocorrência se acumulam numa mancha; à direita, um celular com a pauta em linguagem simples.",
  "On the stage, an abstract isometric low-poly city seen from a three-quarter isometric angle: a grid of about forty rectangular blocks of different heights, drawn as flat #6B6B73 tops with black 2 px outlines, filling the stage from x 520 to x 1340 and resting on y 880. One neighbourhood block group near x 900, y 760 rises higher than the rest and is outlined in 4 px black. Around it, about twenty small dots in #2767DB, #17703F and #B45309, each with its own fill pattern, cluster into a soft-edged heat patch drawn as three concentric flat rings, with no gradient. At the right, near x 1300, a small smartphone of 120 by 220 px in black outline shows a white card with four abstract bars."),
 ("50", "POLIS-A3-S01",
  "O cidadão escolhe o modelo Social e depois Saúde. Ele descreve filas no posto e anexa foto ou áudio.",
  [], "Ticket sem dado pessoal do cidadão.", "proposta",
  "O celular cresce: cinco chips de dimensão, o chip social ativo, um campo de texto abstrato e três ícones de anexo.",
  "Same stage as the previous frame, now the smartphone grows to 220 by 400 px and moves to the centre right, near x 1180, while the city stays visible and lower on the left. Its screen shows a row of five round template chips, each with its own colour from #2767DB, #17703F, #B45309, #000000 and #6B6B73 and its own fill pattern; the second chip, standing for the social dimension, is enlarged with a 4 px black ring, and a smaller sub-chip with a simple cross pictogram for health appears below it. Under them, an abstract text field of three bars and three small attachment pictograms: a camera, a microphone and a film frame."),
 ("51", "POLIS-A3-S01",
  "Agentes normalizam os relatos e geram tickets com campos fixos. O gráfico conta tickets por nível em duas séries. Acima do limiar, o bairro pulsa uma vez no mapa.",
  [C("[X]", "limiar de ocorrências para alerta", "Exemplo do briefing; parâmetro A VALIDAR")],
  "Limiar e contagens demonstrativos, não parâmetros validados.", "proposta",
  "Relatos descem por um funil e saem como tickets iguais; um gráfico de cinco níveis com duas séries cruza uma linha tracejada e o bairro pulsa.",
  "Same stage as the previous frame, now a wide funnel shape in 3 px black outline stands at the centre near x 900, its mouth 260 px wide at y 520 and its spout at y 680; many small irregular report shapes fall into it and come out below as identical small ticket rectangles with three short bars each. At the right, a simple bar chart from x 1120 to x 1360 and y 600 to y 860 shows five level groups, each with two bars: series A solid #2767DB and series B hatched #17703F. A horizontal dashed black threshold line crosses the chart; the tallest bar passes it. On the city at the left, the active neighbourhood is surrounded by one single black ring for the alert."),
 ("52", "POLIS-A3-S01",
  "A ocorrência acima do limiar vira uma pauta da Câmara. O ciclo liga cidadão, dados e decisão pública sem parar.",
  [], "Fluxo proposto; hoje o caminho passa pela mídia.", "proposta",
  "Os tickets se juntam num documento de pauta; uma seta em laço liga cidadão, dados e Câmara.",
  "Same stage as the previous frame, now the tickets stack and merge into one portrait agenda document card of 140 by 190 px with a black outline and a small solid black corner fold, standing at x 960 on the stage base. A closed loop arrow made of three arcs circles the stage: from a generic citizen silhouette at the left, to a small database cylinder at the top, to a simple columned building pictogram at the right, and back to the citizen. The city and the heat patch remain visible behind in #6B6B73."),
 # ---------- A3-S01b · painéis e pergunta central ----------
 ("53", "POLIS-A3-S01b",
  "A Prefeitura recebe ocorrências organizadas por bairro, horário e nível. A gestão vê onde e quando a fila cresce.",
  [C("[X]", "ocorrências por bairro", "Dados demonstrativos (GOV_02, R5)")],
  "Painel da Prefeitura com dados demonstrativos.", "proposta",
  "A mancha de calor se divide em dois painéis; o painel verde da Prefeitura fica ativo com barras por bairro e uma grade de horários.",
  "On the stage, two equal dashboard panels stand side by side, each 380 by 300 px with a 4 px outline, the left one from x 560 to x 940 and the right one from x 980 to x 1360, both with their base on y 860, as if the heat patch had split in two. The left panel, for the city hall, is active: a #17703F outline, a top band in #17703F diagonal hatching, a column of six horizontal bars of different lengths for neighbourhoods, and a grid of seven by four small squares filled with #17703F hatching in varying density for hours of the day. The right panel is dimmed to a thin #6B6B73 outline."),
 ("54", "POLIS-A3-S01b",
  "O painel dos parlamentares acende quatro blocos, um por vez. Saúde, filas no tempo, bairros e horários formam o problema.",
  [C("[X]", "ocorrências de saúde", "Dados demonstrativos (GOV_02, R6)")],
  "Números do painel são demonstrativos.", "proposta",
  "O painel azul dos parlamentares fica ativo com quatro blocos: saúde, curva de filas no tempo, mapa de bairros e um nó de problema complexo.",
  "Same stage as the previous frame, now the left city hall panel dims to a #6B6B73 outline and the right council panel becomes active with a 4 px #2767DB outline and a solid #2767DB top band. Inside it, four blocks in a two by two grid light up: a block with a simple cross pictogram for health, a block with a rising line over a time axis for queues, a block with a small map of six neighbourhood shapes and dots for hours, and a block with a tangled knot of lines for a complex problem. Each block is a white square with a 3 px black outline; the active block has a 6 px #2767DB outline."),
 ("55", "POLIS-A3-S01b",
  "A população influencia a pergunta central sobre filas na saúde. A pergunta entra na pauta e volta ao agente.",
  [C("[X]", "pessoas que apoiam a pergunta", "Contador demonstrativo (GOV_02)")],
  "Mesma pergunta central do agente no ATO 02.", "proposta",
  "Um balão de pergunta sobe do painel e cresce com um contador de barras; entra num cartão de pauta, e uma seta volta ao agente.",
  "Same stage as the previous frame, now a large rounded speech balloon in 4 px black outline, 300 by 110 px, rises from the council panel to the centre of the stage near x 960, y 620, holding one long solid black bar for the central question. Beside it, a vertical counter made of eight stacked small black squares grows from the panel. The balloon then docks into a portrait agenda card at x 960 on the stage base. A curved return arrow in 4 px black runs from the agenda card to a small robot-head pictogram at the left near x 620, standing for the agent of the previous act."),
 # ---------- A3-S02 · oito entregas e assinatura ----------
 ("56", "POLIS-A3-S02",
  "Quatro entregas estruturam inteligência e análise antes da sessão. Decompor, simular, visualizar e comparar preparam a pauta técnica.",
  [], "Referências OECD e Comissão Europeia a validar.", "proposta",
  "Grade de oito cartões em duas linhas; os quatro de cima acendem com faixa azul sólida e um pictograma cada.",
  "On the stage, a modular grid of eight equal empty cards in two rows of four, each card 215 by 135 px with 20 px gaps, spanning x 500 to x 1420, the top row from y 570 to y 705 and the bottom row from y 720 to y 855. The four cards of the top row are active: a 3 px black outline, a solid #2767DB top band 14 px tall and one generic black pictogram each: a document split into parts, a branching path, an eye over a chart and a pair of scales comparing two circles. The four cards of the bottom row are thin #6B6B73 outlines without pictograms."),
 ("57", "POLIS-A3-S02",
  "Duas entregas qualificam a deliberação no plenário da Câmara. Argumentos usam evidências, e demandas sociais viram informação útil.",
  [], "Exemplos são aplicações propostas, não resultados implementados.", "proposta",
  "Os dois primeiros cartões de baixo acendem com faixa verde hachurada: um escudo de evidência e um grupo de pessoas com um ponto de dado.",
  "Same stage as the previous frame, now the top row of cards dims slightly to a 2 px black outline and the first two cards of the bottom row become active with a 3 px black outline, a #17703F diagonally hatched top band and one generic black pictogram each: a shield containing a check mark for evidence-based arguments, and three simple people silhouettes linked to a small data dot for social participation."),
 ("58", "POLIS-A3-S02",
  "Duas entregas ligam a decisão política à intervenção pública. Avaliações anteriores e instrumentos adequados orientam a escolha final.",
  [], "Exemplos propostos; referências institucionais a validar.", "proposta",
  "Os dois últimos cartões acendem com faixa laranja pontilhada: um alvo com seta e uma caixa de ferramentas.",
  "Same stage as the previous frame, now the last two cards of the bottom row become active with a 3 px black outline, a #B45309 dotted top band and one generic black pictogram each: a target with an arrow at its centre for evidence-based intervention, and a simple toolbox for policy instruments. All eight cards are now complete; the three groups read by their band patterns: solid, hatched and dotted."),
 ("59", "POLIS-A3-S02",
  "Os oito cards se fecham em um pentágono. O ciclo volta ao início e a marca assina.",
  [], "Logo oficial da POLIS a inserir em SVG.", "proposta",
  "Os oito cartões encolhem e viram os pontos de um pentágono; no centro, um quadrado vazio reserva o lugar do logo oficial.",
  "Same stage as the previous frame, now the eight cards shrink into eight small squares that travel along curved paths and settle on the outline of one regular pentagon 300 px wide, centred at x 960 with its base on y 860, drawn with a 4 px black stroke. In the centre of the pentagon sits one empty square outline of 120 by 120 px with a thin dashed #6B6B73 border, reserved for the official logo that is placed afterwards. The camera has pulled back slightly, so the pentagon sits small within generous white space."),
]

plan = json.load(open(ROOT.parent / "out" / "plan_ato03.json", encoding="utf-8"))
assert plan["ato"] == "ATO 03"
pc = {c["click"]: c for c in plan["clicks"]}
frames = []
for click, sid, h2, cards, cap, claim, alt, p2 in F:
    s, c = SCENES[sid], pc[click]
    tr = {"type": c["transition"], "face": c["face"]}
    if c["transition"] == "roleta":
        tr.update(step_deg=plan["drum"]["step_deg"], dir=1)
    frames.append({"click": click, "scene_id": sid, "h1": s["h1"], "h2": h2, "cards": cards,
                   "caption": cap, "claim": claim, "alt": alt,
                   "colors": {"bg": BG, "text": "#000000", "graphics": s["g"]}, "transition": tr,
                   "prompt_en": "\n\n".join([pf.P1, p2, s["p3"] + " " + pf.P3_END])})
out = ROOT.parent / "out" / "ATO_03_frames.json"
json.dump({"ato": "ATO 03", "source": {"spreadsheet_id": SHEET, "tab": "Cenas"},
           "drum": plan["drum"], "frames": frames}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"build: {len(frames)} quadros → {out}")
