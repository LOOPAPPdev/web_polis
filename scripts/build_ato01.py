#!/usr/bin/env python3
"""Gera out/ATO_01_frames.json: copy (PT), cartões Z2, legenda Z3, alt e prompt Gemini (EN) por clique."""
import importlib.util, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("pf", ROOT / "polis_frames.py")
pf = importlib.util.module_from_spec(spec); spec.loader.exec_module(pf)

SHEET = "1N5vZjAdOcRGU0XbSiKnjLmLvR0dQ5E1rJurOi4FPaiQ"
BG = "#FFFFFF"
SWISS = ("International Typographic Style (Swiss Style): strict modular grid, generous negative space, "
         "simple geometric primitives, uniform stroke weights, asymmetric balance.")

# ---------- estilo por cena (parágrafo 3) ----------
SCENES = {
 "POLIS-A1-S01": dict(h1="Um problema, uma pauta", g=["#000000"],
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for every outline, line and bullet. {SWISS} Line art only, no fills except the small square bullets."),
 "POLIS-A1-S02": dict(h1="Filtros antes do debate", g=["#000000", "#2767DB", "#17703F", "#B45309"],
   p3=(f"Colour roles: background {BG} as one flat white field; #000000 for the ring, outlines, pictograms and arrows; "
       "#2767DB solid fill for stage A; #17703F diagonal hatching for stage B; #B45309 dot grid for stage C. "
       f"Each stage is told apart by pattern as well as colour. {SWISS} Pictograms are generic and contain no real institution, emblem or person.")),
 "POLIS-A1-S03": dict(h1="Pauta densa demais", g=["#000000", "#6B6B73"],
   p3=(f"Colour roles: background {BG} as one flat white field; #000000 for outlines, the hand, seats and calendar; "
       f"#6B6B73 for secondary elements such as text-like lines, motion arcs and the shoulder silhouette. {SWISS} "
       "Text-like lines are abstract bars and must never form readable words. Human figures are flat generic silhouettes with no face.")),
 "POLIS-A1-S04": dict(h1="O problema é global", g=["#000000", "#6B6B73"],
   p3=(f"Colour roles: background {BG} as one flat white field; #000000 for outlines, pins, hatching and orbit lines; "
       f"#6B6B73 for land masses, graticule lines and waiting elements. {SWISS} Do not draw any flag, real parliament building, "
       "real chamber, emblem or identifiable person; speech balloons stay empty.")),
 "POLIS-A1-S05": dict(h1="Consequências na decisão", g=["#000000", "#6B6B73"],
   p3=(f"Colour roles: background {BG} as one flat white field; #000000 for the head outline, figures, pictograms and links; "
       f"#6B6B73 for dimmed figures and placeholder dots. {SWISS} The three figures differ by outline style (solid, dashed, double) "
       "and not only by tone. The head is a generic silhouette with no facial features.")),
}

def C(v, l, s): return {"value": v, "label": l, "source": s}
PAUTA = "Pauta real da Câmara de Santos (A SELECIONAR, P-05)"
REG = "Regimento Interno da Câmara de Santos (A INVESTIGAR, P-06)"
PAG = "Pauta real e Diário Oficial de Santos (A VALIDAR, P-07)"
EVI = "IPU, OECD ou estudo primário (A INVESTIGAR, P-01)"

# ---------- quadros: click, scene, h2, cards, caption, claim, alt, p2 ----------
F = [
 ("02","POLIS-A1-S01",
  "Problemas públicos complexos chegam à Câmara em um só documento. Esse documento de pauta concentra muitas variáveis ligadas entre si.",
  [C("[X]","número e data do processo",PAUTA)], "Pauta real a selecionar.", "fato",
  "Card de documento em traço preto, centralizado, logo após saltar à frente.",
  "On the stage, a single portrait document card, 300 px wide and 400 px tall, stands upright at the centre of the dome with its centre on x 960 and its base on y 860. The card is drawn as a 4 px black outline with a folded top-right corner and eight thin horizontal bars standing in for text, left aligned, each between 60 and 220 px long. Frontal camera at card height, framed as if the card has just jumped forward toward the viewer. The dome floor is marked only by one thin 2 px horizontal line on y 880 spanning the base of the arc."),
 ("03","POLIS-A1-S01",
  "O giro mostra a outra face do mesmo problema. Um wicked problem não tem definição única nem solução final. Caso-guia desta apresentação: filas e tempo de espera na saúde.",
  [C("[X]","número e data do processo",PAUTA)], "Conceito consolidado; pauta real a selecionar.", "fato",
  "O card gira no eixo vertical, mostra o verso com três tópicos e se liga a sete pequenos círculos.",
  "Same stage as the previous frame, now the card is caught mid-turn, rotated about 60 degrees on its vertical axis so that it reads as a narrow parallelogram and reveals its reverse face. The reverse face carries three short horizontal bars stacked on the left half, each preceded by a solid black 16 px square bullet, standing in for three bullet points. Around the card, seven hollow 24 px circles sit on an invisible ring 520 px wide and 300 px tall centred on the card, each joined to the card edge by a thin 2 px line, suggesting many linked variables. Frontal camera, unchanged."),
 ("04","POLIS-A1-S02",
  "A pauta entra inteira no centro do fluxo circular. Antes do debate, ela atravessa filtros jurídicos e técnicos.",
  [C("[X]","etapas no Regimento Interno",REG)], "Etapas e atores a validar no Regimento.", "hipótese",
  "Fluxo circular visto do alto, com três nós vazios e o documento da pauta no centro.",
  "On the stage, a circular flow seen from a slightly raised top-down angle: a ring drawn as an ellipse 680 px wide and 360 px tall with a 4 px black stroke, centred at x 960, y 680. Three empty node circles of 90 px with black outlines sit on the ring: node A upper left at x 700, y 560; node B upper right at x 1220, y 560; node C at the bottom at x 960, y 830. Thin 2 px radial lines divide the ring into three equal sectors, all unfilled. At the centre of the ring stands one portrait document card, 140 by 190 px, black outline, with six thin black text-like bars."),
 ("05","POLIS-A1-S02",
  "Primeiro filtro: o ator A protocola a entrada da pauta. A função exata desse ator ainda precisa de validação.",
  [], "Ator A a validar no Regimento Interno.", "hipótese",
  "Zoom no nó A, azul sólido, com pictograma de bandeja de documentos; o restante fica esmaecido.",
  "Same stage as the previous frame, now the camera pushes in toward node A, which grows to 180 px and moves to x 760, y 640. Node A is filled solid #2767DB; a white 100 px disc at its centre holds a black pictogram of a paper tray with one sheet sliding into it, standing for document intake. The sector of the ring nearest node A is filled solid #2767DB. Node B, node C and the centre document drop to 30 percent opacity."),
 ("06","POLIS-A1-S02",
  "Segundo filtro: o ator B faz a análise jurídica. Ele confere a legalidade e a constitucionalidade da proposta.",
  [], "Função jurídica a confirmar no Regimento Interno.", "hipótese",
  "Zoom no nó B, com hachura verde e pictograma de balança; o setor A segue azul.",
  "Same stage as the previous frame, now the camera returns to the full ring and pushes in toward node B, which grows to 180 px at x 1160, y 640. Node B is filled with #17703F diagonal hatching, 6 px lines at 45 degrees with 6 px gaps; a white 100 px disc at its centre holds a black pictogram of a balance scale, standing for legal review. Sector A keeps its solid #2767DB fill and sector B now carries the same #17703F diagonal hatching. Node A, node C and the document stay at 30 percent opacity."),
 ("07","POLIS-A1-S02",
  "Terceiro filtro: o ator C faz a análise técnica. Essa análise acontece nas comissões, com etapas a validar.",
  [], "Comissões técnicas a validar no Regimento Interno.", "hipótese",
  "Zoom no nó C, com pontos laranja e pictograma de comissão em volta de uma mesa.",
  "Same stage as the previous frame, now the camera pushes in toward node C, which grows to 160 px at x 960, y 790. Node C is filled with a #B45309 dot grid, 8 px dots on a 16 px grid; a white 90 px disc at its centre holds a black pictogram of three generic seated silhouettes around a round table seen from above, standing for a technical committee. Sectors A and B keep their fills and sector C now carries the same #B45309 dot grid. Node A, node B and the document stay at 30 percent opacity."),
 ("08","POLIS-A1-S02",
  "O documento percorre os filtros A, B e C. Cada etapa soma uma camada e uma fatia de cor.",
  [], "Sequência proposta; validar no Regimento Interno.", "proposta",
  "O documento percorre os três nós e acumula três faixas, uma por etapa.",
  "Same stage as the previous frame, now the camera returns to the full ring at its original size with all three nodes at full opacity and their own fill patterns. The document card has left the centre and appears three times along the ring as a motion trail: a ghost copy at 30 percent opacity beside node A with one solid #2767DB band on its left edge; a ghost copy beside node B with the blue band plus a #17703F hatched band; and the solid current copy beside node C with three stacked bands in solid blue, green hatching and orange dots. Small 2 px black arrowheads on the ring point clockwise from A to B to C."),
 ("09","POLIS-A1-S02",
  "O ciclo se completa e o documento fica pronto. A pauta é projetada no telão do plenário para debate.",
  [C("[X]","atores até o plenário",REG)], "Fluxo AS-IS proposto; fontes a investigar.", "proposta",
  "O anel se fecha e o documento, com três faixas, aparece projetado no telão do plenário.",
  "Same stage as the previous frame, now the ring has completed one full turn and collapsed into a single thin black line on y 880. One large portrait document card, 200 by 270 px, stands at x 960 with its base on y 860, carrying the three stacked bands in solid blue, green hatching and orange dots on its left edge. Behind it, a wide landscape rectangle 860 px wide and 280 px tall with a 4 px black outline and its top edge on y 500 stands for the projection screen of the plenary; inside it sits a faint enlarged outline of the same document. In front of the screen, one row of twelve small black semicircles stands for the seats of the chamber."),
 ("10","POLIS-A1-S03",
  "A pauta chega pronta, mas longa demais para ler. Informação disponível não é o mesmo que informação compreendida.",
  [C("[X]","páginas de uma pauta real",PAG)], "Número de páginas real a validar.", "hipótese",
  "Documento alto, coberto de linhas cinza densas, com outras páginas atrás.",
  "On the stage, one tall portrait document, 320 px wide and 420 px tall, stands at the centre with its base on y 870, drawn as a 4 px black outline. Its face is packed edge to edge with thirty dense #6B6B73 horizontal bars of uneven length, 3 px thick and 6 px apart, with no margins and no headings, so it reads as a wall of unstructured text. Behind it, two identical pages fan out 20 px to the left and 20 px to the right, suggesting a long stack. Frontal camera."),
 ("11","POLIS-A1-S03",
  "O documento inteiro entra na tela do celular. Sem estrutura visual, a leitura fica lenta e cansativa.",
  [], "Hipótese de comunicação, não achado empírico.", "hipótese",
  "O documento encolhe para a tela de um celular, visto por cima do ombro do vereador.",
  "Same stage as the previous frame, now the document has shrunk into the screen of a smartphone: a black rounded-rectangle phone outline, 220 px wide and 420 px tall, centred on x 960 with its base on y 870. The screen is filled completely with the same dense #6B6B73 bars, now smaller and tighter. Over-the-shoulder viewpoint: a flat #6B6B73 silhouette of the back of a head and one shoulder fills the lower-left part of the dome, between x 420 and x 640, with no facial features."),
 ("12","POLIS-A1-S03",
  "O scroll acelera e mostra o excesso de páginas. A responsabilidade da leitura fica na mão do vereador.",
  [C("[X]","páginas de uma pauta real",PAG)], "Texto ilegível de propósito; conteúdo não validado.", "hipótese",
  "Mão segura o celular; setas indicam rolagem rápida e uma pilha de páginas sobe ao lado.",
  "Same stage as the previous frame, now a flat black generic silhouette of a hand holds the phone from below, palm up, fingers wrapping the left edge and the thumb touching the screen. Three short curved #6B6B73 motion arcs above the screen and a vertical column of five black chevrons along the right side of the phone point upward to show rapid scrolling. To the right of the phone, a staircase of eight thin page outlines climbs from y 860 to y 580, each page 30 px higher than the last, standing for a page count that keeps rising."),
 ("13","POLIS-A1-S03",
  "Do celular, a cena se abre para o plenário. O debate começa sem um critério comum para priorizar evidências.",
  [], "Hipótese de comunicação, a validar com vereadores.", "hipótese",
  "Afastamento da câmera: a mão com o celular fica pequena e o plenário surge atrás.",
  "Same stage as the previous frame, now the camera pulls out: the hand and phone shrink to 90 px tall at the lower right of the dome, near x 1300, y 820, and the plenary chamber opens behind them. The chamber is drawn as three concentric arcs of small black semicircular seat outlines, with 14, 18 and 22 seats from front to back, curving around a central podium rectangle at x 960, y 760. All seats are empty outlines except one seat in the front row, filled solid black, standing for the councillor who holds the phone."),
 ("14","POLIS-A1-S03",
  "O calendário mostra o ritmo semanal de novas pautas. Esse ritmo deixa pouco tempo para analisar cada documento.",
  [C("[X]","pautas por semana","Premissa do briefing; calendário da Câmara (A VALIDAR, P-07)")], "Premissa do briefing, a validar no calendário.", "hipótese",
  "Calendário mensal com dois dias marcados por semana; a mão com o celular segue no canto.",
  "Same stage as the previous frame, now a wall calendar replaces the chamber at the centre: a black outlined grid of seven columns and four rows of square day cells, 80 px each, 560 by 320 px in total, with its base on y 860, a solid black header band 40 px tall on top and two small ring binders. In every row, two cells hold a solid black 36 px circle and the other cells stay empty, showing two agenda items each week. The small hand and phone remain at the lower right of the dome."),
 ("15","POLIS-A1-S04",
  "O globo gira e para no primeiro país citado. Legisladores relatam pouco tempo para analisar informação demais.",
  [C("[X]","evidências com fonte primária",EVI)], "País e evidência a investigar.", "hipótese",
  "Globo cinza em órbita, parado, com uma região de país contornada e um alfinete preto.",
  "On the stage, a globe 380 px in diameter, centred at x 960 with its lowest point on y 870, seen from a three-quarter orbital angle and drawn as a 4 px black outline with eight thin #6B6B73 meridian and parallel lines. Continents are simplified flat #6B6B73 shapes. A tilted elliptical orbit line, 900 px wide and 180 px tall, 2 px black, circles the globe. The globe has stopped turning: one country-sized region near the centre of its visible face is outlined with a thick 6 px black stroke and marked by a solid black map pin, while all other land stays flat grey."),
 ("16","POLIS-A1-S04",
  "Uma foto real do parlamento ocupa a moldura reservada. A imagem só entra com licença de uso verificada.",
  [], "Foto e bandeira com licença a verificar.", "hipótese",
  "Globo à esquerda com o país hachurado; à direita, moldura vazia reservada para a foto licenciada.",
  "Same stage as the previous frame, now the highlighted country region is filled with dense black diagonal hatching instead of flag colours, and the globe shrinks to 340 px and slides left to x 720. To its right, an empty landscape rectangle from x 1000 to x 1300 and y 600 to y 840, with a thin 2 px black border and a flat white interior, is reserved for a licensed photograph of that parliament. A thin 2 px black line runs from the map pin to the left edge of the rectangle. The rectangle stays completely empty: no building, flag, chamber or person inside it."),
 ("17","POLIS-A1-S04",
  "O balão abre espaço para a evidência do país. A citação real entra com fonte, data e país.",
  [C("[X]","ano da evidência",EVI)], "Balão vazio até validar a citação real.", "hipótese",
  "Um balão de fala vazio aponta para o país; a moldura da foto segue vazia abaixo.",
  "Same stage as the previous frame, now a large empty speech balloon appears to the upper right of the globe: a rounded rectangle from x 880 to x 1200 and y 490 to y 610, 4 px black outline, white interior, with a short tail pointing down to the map pin. The reserved photo rectangle shrinks to the area from x 1020 to x 1280 and y 660 to y 850 and stays empty with its thin border. The globe stays at x 720 with its hatched country."),
 ("18","POLIS-A1-S04",
  "Outros países entram em órbita ao redor do globo. A sobrecarga de informação aparece como problema estrutural dos parlamentos.",
  [C("[X]","países com evidência validada",EVI)], "Hipótese até reunir evidências reais.", "hipótese",
  "Três pequenos globos percorrem a órbita, cada um com um país hachurado e um balão vazio.",
  "Same stage as the previous frame, now the balloon and the photo rectangle have gone and the main globe returns to the centre at x 960 at 340 px, lowest point on y 870. On the orbit ellipse, three small globes of 90 px travel at the left, right and back of the orbit; each carries one outlined country region and a small empty speech balloon of 70 by 40 px. The front small globe is drawn in black; the other two are drawn in #6B6B73 to show that they wait their turn. The three country regions use three different hatch patterns: diagonal lines, dots and horizontal lines."),
 ("19","POLIS-A1-S05",
  "A órbita de problemas agora gira dentro da cabeça. Pouca evidência na decisão abre a pergunta: como decidir melhor?",
  [C("1988","teoria da carga cognitiva","Sweller (1988), doi:10.1207/s15516709cog1202_4")],
  "Evidência: ligação com o legislativo é hipótese.", "hipótese",
  "Perfil de cabeça com uma pequena órbita dentro; à esquerda surge a primeira figura, uma balança quase vazia.",
  "On the stage, a large flat side-profile silhouette of a generic human head, facing right, outlined with a 4 px black stroke and white inside, 340 px tall, centred on x 960 with the neck base on y 870 and no facial features. Inside the head, a small tilted orbit ellipse 200 px wide circles a tiny globe of 50 px: the orbit of the previous scene, now shrunk inside the mind. Three figure positions surround the head: left at x 620, y 700; top at x 960, y 470; right at x 1300, y 700. Figure 1 appears at the left: a 120 px circle with a solid 4 px black outline holding a black pictogram of a balance scale with one almost empty pan, standing for decisions with little evidence. The top and right positions show only small 12 px #6B6B73 dots."),
 ("20","POLIS-A1-S05",
  "Sem visualizar cenários, os argumentos ficam frágeis no debate. Daí surge a pergunta: como ver e simular cenários?",
  [C("1988","teoria da carga cognitiva","Sweller (1988), doi:10.1207/s15516709cog1202_4")],
  "Visão: ligação com o legislativo é hipótese.", "hipótese",
  "Surge a segunda figura no topo, um olho com a linha de visão interrompida, ligada à primeira.",
  "Same stage as the previous frame, now figure 2 appears at the top position: a 120 px circle with a dashed 4 px black outline holding a black pictogram of an eye whose line of sight is broken into short dashes, standing for the inability to see and simulate scenarios. Figure 1 dims to #6B6B73. A 2 px black line links figure 1 to figure 2 around the outside of the head."),
 ("21","POLIS-A1-S05",
  "Sem cruzar dados, a análise fica rasa e isolada. Daí surge a pergunta: como achar padrões nos dados? Essas perguntas guiam todo o restante da apresentação.",
  [C("1988","teoria da carga cognitiva","Sweller (1988), doi:10.1207/s15516709cog1202_4")],
  "Padrão: ligação com o legislativo é hipótese.", "hipótese",
  "A terceira figura, pontos soltos, surge à direita; linhas ligam as três figuras em volta da cabeça.",
  "Same stage as the previous frame, now figure 3 appears at the right position: a 120 px circle with a double 3 px black outline holding a pictogram of scattered, disconnected black dots that never form a line, standing for patterns lost because data are never crossed. Figures 1 and 2 return to full black. Three 2 px black lines link all three figures into a closed triangle around the head, and the small orbit inside the head turns into three short black arrows pointing upward, ready to rise out of the stage."),
]

plan = json.load(open(ROOT.parent / "out" / "plan.json", encoding="utf-8"))
assert plan["ato"] == "ATO 01", "rodar plan do ATO 01 antes"
pc = {c["click"]: c for c in plan["clicks"]}
frames = []
for click, sid, h2, cards, cap, claim, alt, p2 in F:
    c = pc[click]
    tr = {"type": c["transition"], "face": c["face"]}
    if c["transition"] == "roleta":
        tr.update(step_deg=plan["drum"]["step_deg"], dir=1)
    s = SCENES[sid]
    frames.append({"click": click, "scene_id": sid, "h1": s["h1"], "h2": h2, "cards": cards,
                   "caption": cap, "claim": claim, "alt": alt,
                   "colors": {"bg": BG, "text": "#000000", "graphics": s["g"]}, "transition": tr,
                   "prompt_en": "\n\n".join([pf.P1, p2, s["p3"] + " " + pf.P3_END])})

out = ROOT.parent / "out" / "ATO_01_frames.json"
json.dump({"ato": "ATO 01", "source": {"spreadsheet_id": SHEET, "tab": "Cenas"}, "frames": frames},
          open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"build: {len(frames)} quadros → {out}")
