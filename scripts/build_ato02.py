#!/usr/bin/env python3
"""Gera out/ATO_02_frames.json: copy (PT), cartões Z2, legenda Z3, alt, transição e prompt Gemini (EN) por clique."""
import importlib.util, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("pf", ROOT / "polis_frames.py")
pf = importlib.util.module_from_spec(spec); spec.loader.exec_module(pf)

SHEET = "1N5vZjAdOcRGU0XbSiKnjLmLvR0dQ5E1rJurOi4FPaiQ"
BG = "#FFFFFF"
SWISS = ("International Typographic Style (Swiss Style): strict modular grid, generous negative space, "
         "simple geometric primitives, uniform stroke weights, asymmetric balance.")
KG = ["#000000", "#6B6B73"]          # regra: token A DEFINIR -> traço #000000, secundário #6B6B73

SCENES = {
 "POLIS-A2-S01": dict(h1="Prática de outros parlamentos", g=KG,
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for outlines, badges, gear teeth and connecting lines; #6B6B73 for land masses, graticule lines and inactive regions. {SWISS} The badges differ by shape (square, circle, triangle, dashed ring), never by colour alone. Do not draw any flag, real parliament building, real chamber, emblem or identifiable person."),
 "POLIS-A2-S02": dict(h1="O motor por dentro", g=["#000000", "#2767DB", "#6B6B73"],
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for the frame, gears, document and outlines; #2767DB for the newest layer and the projected hologram; #6B6B73 for settled layers and empty slots. Newest and settled layers also differ by fill (solid, hatched or outline), not by colour alone. {SWISS} Pictograms are generic and contain no brand marks or logos."),
 "POLIS-A2-S03": dict(h1="Filas na saúde", g=KG,
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for outlines, the active corner, arrows, pipes and hatching; #6B6B73 for inactive links and the balancing loop. Dimensions are told apart by pictogram, and loops by line style and marker shape, never by colour alone. {SWISS} No real data, no values on any chart and no identifiable people."),
 "POLIS-A2-S04": dict(h1="A estrutura do problema", g=KG,
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for outlines, hatching, ticks and chunk patterns; #6B6B73 for the mapping path and secondary lines. Depth is shown by hatching density in flat steps and categories by pattern, never by colour alone and never by a gradient. {SWISS}"),
 "POLIS-A2-S05": dict(h1="Do técnico ao claro", g=KG,
   p3=f"Colour roles: background {BG} as one flat white field; #6B6B73 for the dense technical network; #000000 for key variables, the scanning band, the clear pictograms and their arrows. Before and after differ by structure and line weight, not by colour alone. {SWISS} Pictograms are generic and carry no brand marks or institutional emblems."),
 "POLIS-A2-S06": dict(h1="Cenários lado a lado", g=KG,
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for blocks, axes and the main curves; #6B6B73 for dimmed curves and secondary elements. Scenarios differ by line style (solid, dashed, dotted) and end marker shape, never by colour alone. {SWISS} The chart carries no numbers, ticks or labels."),
 "POLIS-A2-S07": dict(h1="Agente que cruza fontes", g=KG,
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for the console, agent, active source, synthesis card and trace lines; #6B6B73 for idle sources and the chatbot bubble. Active and idle sources differ by fill (solid versus outline), not by colour alone. {SWISS} Text-like bars are abstract and must never form readable words; no brand logos."),
 "POLIS-A2-S08": dict(h1="A evidência na sessão", g=KG,
   p3=f"Colour roles: background {BG} as one flat white field; #000000 for the phone, hand, screen, seats, active timeline dots and check marks; #6B6B73 for inactive dots, the dimmed screen and the graticule. Timeline steps differ by fill (solid versus outline), not by colour alone. {SWISS} App screens use abstract bars, never readable text, and show no real interface or brand. Human figures are flat generic silhouettes with no face."),
}

def C(v, l, s): return {"value": v, "label": l, "source": s}
BENCH = "Fonte primária identificada (A VALIDAR, P-02)"
DATA = "DATASUS ou Prefeitura de Santos (A INVESTIGAR, P-04)"
SIM = "Simulação demonstrativa (P-04)"

F = [
 # ---------- A2-S01 · Global benchmark ----------
 ("22", "POLIS-A2-S01",
  "O globo volta, agora com a leitura da solução. A Finlândia mantém um comitê permanente que faz prospectiva.",
  [C("[X]", "ano de criação do comitê", "Eduskunta, Committee for the Future (A VALIDAR)")],
  "Fonte primária identificada; citação e foto a validar.", "fato",
  "Globo neutro parado no norte da Europa, com selo quadrado de método e moldura vazia para a foto licenciada.",
  "On the stage, a globe 380 px in diameter, centred at x 960 with its lowest point on y 870, seen from a three-quarter orbital angle and drawn as a 4 px black outline with eight thin #6B6B73 meridian and parallel lines and simplified flat #6B6B73 continents. A tilted elliptical orbit line, 820 px wide and 170 px tall, 2 px black, circles the globe. The globe has stopped with northern Europe facing the viewer: one country-sized region is outlined with a 6 px black stroke and topped by a small solid black square badge standing for a method. To the right, an empty landscape rectangle from x 1180 to x 1400 and y 650 to y 830, with a thin 2 px black border and a white interior, is reserved for a licensed photograph of that parliament; a 2 px black line joins the badge to it."),
 ("23", "POLIS-A2-S01",
  "O globo gira e para no Brasil, segundo caso. A Câmara dos Deputados usa o ecossistema de IA Ulysses.",
  [C("[X]", "ferramentas do ecossistema Ulysses", "OECD.AI, Ulysses (A VALIDAR)")],
  "Caso de IA; foto do plenário com licença pendente.", "fato",
  "O globo gira até a América do Sul; um selo circular marca o caso de IA e a moldura da foto segue vazia.",
  "Same stage as the previous frame, now the globe has turned so that South America faces the viewer: the European region returns to plain grey and a South American country-sized region is outlined with a 6 px black stroke and topped by a small solid black circle badge standing for artificial intelligence. The reserved photo rectangle stays in the same place, empty, and the 2 px line now joins it to the new badge. A small grey square badge remains visible near the left edge of the globe, marking the first case."),
 ("24", "POLIS-A2-S01",
  "A IPU publicou diretrizes globais para IA em parlamentos. Um quarto caso ainda está em investigação nas fontes. Nenhum desses casos usa a POLIS; eles mostram a prática.",
  [C("[X]", "mês de publicação das diretrizes", "IPU, Guidelines for AI in parliaments (A VALIDAR)")],
  "Caso D a investigar; logo IPU com uso a verificar.", "fato",
  "Quatro marcadores de formas diferentes orbitam o globo, que começa a ganhar dentes de engrenagem.",
  "Same stage as the previous frame, now the globe is pulled back to 320 px and four small markers travel on the orbit ellipse at equal spacing: a solid square, a solid circle, a solid triangle, and a hollow dashed circle for a case still under investigation. Above the globe, a second empty rectangle from x 880 to x 1040 and y 470 to y 560, with a thin 2 px black border, is reserved for an institutional logo. The globe outline begins to flatten into a gear: twelve short square teeth appear around its rim."),
 # ---------- A2-S02 · Motor POLIS ENG ----------
 ("25", "POLIS-A2-S02",
  "O motor aparece vazio dentro de um retângulo simples. Cada camada entra em ordem e acende ao chegar.",
  [], "Cliques do motor em proposta, a aprovar.", "proposta",
  "Retângulo vazio como um retroprojetor, com uma engrenagem à direita e quatro faixas tracejadas à espera.",
  "On the stage, one wide empty landscape rectangle from x 560 to x 1360 and y 470 to y 860, drawn with a 4 px black outline, stands like the frame of an abstract overhead projector, seen frontally from slightly above. At its right, centred at x 1180, y 665, sits one gear 180 px in diameter with twelve square teeth, drawn as a 4 px black outline with a hollow centre, just arrived from the previous scene. On the left, four empty horizontal slots, each 420 px wide and 56 px tall with dashed 2 px #6B6B73 borders, are stacked from x 600 to x 1020 between y 510 and y 820, waiting for layers."),
 ("26", "POLIS-A2-S02",
  "A primeira camada é a ciência dos sistemas complexos. O motor usa pensamento sistêmico e System Dynamics, de Forrester.",
  [C("[X]", "casos de System Dynamics em empresas", "systemdynamics.org (A INVESTIGAR, P-03)")],
  "Referência consolidada; prova de uso empresarial a investigar.", "fato",
  "A faixa de cima vira uma barra azul sólida com um ícone de laço de realimentação; a engrenagem gira um passo.",
  "Same stage as the previous frame, now the top slot is filled as layer one, science: a solid #2767DB bar with a thin black outline holding, at its left end, a white pictogram of a feedback loop drawn as a circle of four arrows. The three slots below stay dashed and empty. The gear has turned a quarter step, shown by its teeth offset by 15 degrees."),
 ("27", "POLIS-A2-S02",
  "A segunda camada reúne os métodos de análise do problema. Entram Iceberg, pontos de Meadows e análise quali e quanti.",
  [C("[X]", "pontos de alavancagem de Meadows", "Meadows (1999), Leverage Points")],
  "Meadows consolidado; fonte do Iceberg a escolher.", "fato",
  "A segunda faixa recebe hachura azul e três ícones de método; a primeira camada fica cinza.",
  "Same stage as the previous frame, now the second slot is filled as layer two, methods: a bar with #2767DB diagonal hatching holding, on a white plate at its left end, three small black pictograms: an iceberg triangle split by a waterline, a vertical scale of twelve short ticks, and a pair made of a circle and a small bar chart for qualitative and quantitative analysis. Layer one turns to solid #6B6B73 to show that it is settled, so the newest layer is the only blue one."),
 ("28", "POLIS-A2-S02",
  "A terceira camada é a tecnologia: dados públicos e agentes. As engrenagens giram juntas e ligam modelo, base e busca.",
  [], "Arquitetura proposta; nenhuma métrica de desempenho exibida.", "proposta",
  "As duas últimas faixas mostram a cadeia de dados e dois agentes; três engrenagens menores encaixam na principal.",
  "Same stage as the previous frame, now the third and fourth slots fill as the technology layers: the third bar carries a row of four small square nodes joined by arrows, standing for a language model, a database, a parliamentary intelligence store and a model hub; the fourth bar carries two small robot-head pictograms made of rounded squares, standing for a search agent and a session agent. Both new bars are solid #2767DB and layers one and two are solid #6B6B73. Three smaller gears of 90 px mesh with the main gear on its left, top and bottom, all teeth interlocking, showing the engine at work."),
 ("29", "POLIS-A2-S02",
  "O documento da pauta atravessa o motor em funcionamento. O resultado sai como um holograma visível para todos.",
  [], "Saída ilustrativa; conteúdo real entra na próxima cena.", "proposta",
  "Um documento atravessa as engrenagens e reaparece grande, em contorno azul tracejado, como holograma.",
  "Same stage as the previous frame, now a portrait document card, 90 by 120 px with a black outline and five black text-like bars, slides in from the left edge of the rectangle at y 600 and passes through the gears. It reappears in front of the whole rectangle as a projected hologram: a 220 by 300 px document drawn only with a 2 px dashed #2767DB stroke, centred at x 960 between y 470 and y 770, with four thin vertical #2767DB lines rising to its base from the gears. The four layer bars dim to #6B6B73 outlines."),
 # ---------- A2-S03 · Saúde, filas e espera ----------
 ("30", "POLIS-A2-S03",
  "A pauta sobre filas na saúde entra no motor. O texto vai ao pentágono das dimensões e ao agente.",
  [C("[X]", "tempo médio de espera em Santos", DATA)],
  "Caso ativo: filas na saúde; trânsito é variação.", "proposta",
  "Pentágono com cinco ícones de dimensão recebe o documento da pauta; um seletor de caso fica no canto.",
  "On the stage, a large regular pentagon 300 px wide, centred at x 960, y 670, drawn with a 4 px black outline; each of its five corners holds a 56 px circle with a different generic pictogram: a classical column for political, two figures for social, a stack of coins for economic, a leaf for environmental and a gear for technological. A portrait document card, 90 by 120 px with a black outline, enters the pentagon from the left at y 670, its text-like bars streaming in as a dotted path. Small at the lower right, near x 1360, y 840, a pill-shaped switch with two segments, the left one solid black and the right one outlined, stands for the case selector."),
 ("31", "POLIS-A2-S03",
  "Uma dimensão acende por vez e mostra suas ligações. A fila afeta orçamento, território e o tempo das pessoas.",
  [], "Ligações ilustrativas, a validar com dados reais.", "hipótese",
  "O pentágono vira uma rede: a dimensão social fica preta e envia setas grossas às outras.",
  "Same stage as the previous frame, now the document has gone and the pentagon has become a network: thick 4 px black arrows run from the social corner to the economic, environmental and political corners, and thin 2 px #6B6B73 arrows connect the remaining pairs, so that one dimension reads as active. The social corner circle is filled solid black with its pictogram reversed to white; the other four corner circles stay outlined."),
 ("32", "POLIS-A2-S03",
  "A fila vira um estoque de pacientes à espera. A entrada enche o estoque e o atendimento o esvazia. Um laço reforça a fila e outro a equilibra.",
  [C("[X]", "pacientes na fila", SIM)],
  "Dados demonstrativos até validar o indicador real.", "hipótese",
  "Diagrama de estoque e fluxo: um tanque meio cheio, cano de entrada e de saída, e dois laços acima.",
  "Same stage as the previous frame, now the pentagon shrinks to 140 px and moves to the left of the dome near x 640, y 600, and a stock-and-flow diagram takes the centre: one tall rectangle 160 by 220 px, centred at x 1000 with its base on y 860, partly filled from the bottom with dense black horizontal hatching to show patients waiting. A thick inflow pipe with a valve symbol made of two touching triangles enters from the left, from x 780, and a thick outflow pipe with a valve leaves to the right, up to x 1300. Above the rectangle, between y 560 and y 630, sit two curved loop arrows: one solid black loop marked inside by a small solid triangle for reinforcing, and one dashed #6B6B73 loop marked by a small solid bar for balancing."),
 # ---------- A2-S04 · Iceberg + Meadows ----------
 ("33", "POLIS-A2-S04",
  "O sistema mapeia a pauta e a divide em blocos. Cada bloco recebe a cor e a forma da categoria.",
  [], "Processo proposto de estruturação do documento.", "proposta",
  "O documento se parte em doze blocos com quatro padrões; uma linha horizontal marca a superfície da água.",
  "On the stage, a portrait document card, 140 by 190 px, stands at x 760 with its base on y 860 and breaks apart: to its right, twelve small rectangular chunks of 60 by 36 px fly out in a loose arc toward x 1220, each chunk carrying one of four fill patterns (solid black, diagonal hatching, dots, horizontal lines) that stand for four categories. A thin dashed #6B6B73 line traces the mapping path from the document to the chunks. A long horizontal 3 px black line on y 560 across the dome marks a water surface."),
 ("34", "POLIS-A2-S04",
  "Os blocos descem pelos níveis do Iceberg até o fundo. Eventos, padrões, estruturas e modelos mentais ficam separados.",
  [C("[X]", "níveis do Iceberg", "Modelo Iceberg (fonte A INVESTIGAR, P-03)")],
  "Fonte de referência do Iceberg a escolher.", "fato",
  "Corte lateral de um iceberg em quatro níveis de hachura; os blocos caem três por nível.",
  "Same stage as the previous frame, now an iceberg in lateral cross-section fills the centre: a small triangular tip above the water line on y 560 and a large irregular body below it, split by three horizontal lines into four stacked levels down to its base on y 870. The levels are filled with black hatching that gets denser from top to bottom in flat steps, with no gradient. The twelve chunks have dropped into the levels, three per level, each keeping its own pattern; the active level, the second from the top, has a 6 px black outline."),
 ("35", "POLIS-A2-S04",
  "Ao lado do Iceberg, surge a escala de Meadows. Quanto mais fundo o nível, mais dura a mudança. Blocos qualitativos e quantitativos ficam em colunas separadas.",
  [C("[X]", "pontos de alavancagem", "Meadows (1999), Leverage Points")],
  "Meadows consolidado; fonte do Iceberg a escolher.", "fato",
  "O iceberg vai para a esquerda; à direita, uma escala de doze traços cresce para baixo; dentro, colunas quali e quanti.",
  "Same stage as the previous frame, now the iceberg shifts left to centre on x 820, and on its right, from x 1120 to x 1360, a vertical scale of twelve short horizontal ticks runs from y 860 up to y 580; the ticks get longer toward the bottom, so the deepest places to intervene read as the strongest. Inside the iceberg outline, below the water line, sit two narrow columns separated by a 2 px vertical line: the left one of small circles for qualitative blocks and the right one of small bars for quantitative blocks."),
 # ---------- A2-S05 · ENG translate ----------
 ("36", "POLIS-A2-S05",
  "A análise técnica gera uma rede densa de variáveis. Muitos laços de causa e efeito tornam a leitura difícil.",
  [], "Rede ilustrativa; demonstração de interface.", "proposta",
  "Rede densa de cerca de quarenta nós cinza e muitos laços cruzados, com seis variáveis-chave em preto.",
  "On the stage, a dense network diagram fills the dome from x 520 to x 1400 and y 480 to y 860: about forty small circular nodes of 14 to 26 px outlined in #6B6B73, joined by about seventy thin 1.5 px #6B6B73 curved links with small arrowheads, forming many crossing cause-and-effect loops. Six nodes are larger, 34 px, and outlined in 3 px black to mark the key variables. Frontal camera, no focal point."),
 ("37", "POLIS-A2-S05",
  "Um feixe de tradução varre a rede para a direita. Cada termo técnico vira um ícone ou uma imagem simples. Antes e depois mostram a mesma informação, com menos esforço.",
  [], "Ganho de clareza a testar com usuários.", "hipótese",
  "Uma barra vertical divide o palco: à esquerda a rede densa, à direita seis ícones claros ligados por cinco setas.",
  "Same stage as the previous frame, now a vertical scanning band 24 px wide, drawn as a solid black bar with a thin white gap in its middle, stands at x 960 and divides the dome into before and after. Left of the band, the dense grey network remains. Right of the band, the same six key variables reappear as six clear 70 px pictograms in black outline: a house, a clock, a stethoscope, a coin, a bus and a group of people, arranged on a calm two-row grid and linked by only five straight 3 px black arrows."),
 # ---------- A2-S06 · G1, G2 e cenários ----------
 ("38", "POLIS-A2-S06",
  "O primeiro grupo de respostas aponta onde intervir no problema. Ele mostra alavancas, equilíbrio entre forças e um roteiro.",
  [], "Respostas demonstrativas; base do governo a inserir.", "proposta",
  "Três blocos lado a lado: uma alavanca, uma balança equilibrada e uma linha de roteiro com quatro marcos.",
  "On the stage, three equal tall blocks of 240 by 300 px stand side by side with 40 px gaps, centred on x 960 with their bases on y 860, each with a 4 px black outline: the left block holds a pictogram of a lever on a triangular fulcrum, the middle block a balance beam with two equal weights, and the right block a horizontal roadmap line with four milestones of growing size. All three blocks are visible, as if they had entered in order from left to right."),
 ("39", "POLIS-A2-S06",
  "O segundo grupo abre a visualização e a simulação. A simulação usa o estoque e fluxo da fila.",
  [], "Simulação demonstrativa, sem previsão exata.", "proposta",
  "Os três blocos sobem e encolhem; abaixo surge um gráfico vazio com o ícone do tanque de estoque.",
  "Same stage as the previous frame, now the three blocks slide up and shrink to 120 by 150 px in a row near the top of the dome, between y 470 and y 620, and below them a simple chart frame opens from x 600 to x 1320 and y 650 to y 860: a 3 px black horizontal axis and a vertical axis with no ticks or labels, and at its left a small icon of the stock-and-flow tank from the earlier scene, showing that the simulation uses that model."),
 ("40", "POLIS-A2-S06",
  "Os cenários A, B e C rodam ao mesmo tempo. Cada curva tem traço próprio e premissas visíveis.",
  [C("[X]", "redução da fila no cenário A", SIM)],
  "Curvas demonstrativas até validar os dados reais.", "hipótese",
  "Três curvas crescem no gráfico: contínua, tracejada e pontilhada, com marcadores de círculo, quadrado e triângulo.",
  "Same stage as the previous frame, now three curves grow inside the chart frame from the same starting point on the left: curve A as a solid 4 px black line, curve B as a dashed 4 px black line and curve C as a dotted 4 px #6B6B73 line, each ending at the right with a different end marker: a filled circle, a filled square and a filled triangle. The curves diverge gradually and cross at most once."),
 ("41", "POLIS-A2-S06",
  "A comparação dos cenários gera o primeiro resultado da análise. O cenário de melhor efeito recebe destaque e forma própria.",
  [C("[X]", "diferença entre melhor e pior cenário", SIM)],
  "Resultado demonstrativo; exige dados reais validados.", "hipótese",
  "A curva A engrossa e ganha um anel; uma seta sobe até um campo vazio de pergunta.",
  "Same stage as the previous frame, now the curves stop and a comparison bar appears at the right edge of the chart, from x 1330 to x 1390, divided into three stacked segments that repeat the three end markers. The best curve, A, is thickened to 7 px and its end circle is enclosed by a 6 px black ring, while curves B and C fade to #6B6B73. A short upward arrow rises from the chart toward an empty rounded field outline of 260 by 50 px, from x 830 to x 1090 and y 470 to y 520, which will become the question field."),
 # ---------- A2-S07 · Agente LLM ----------
 ("42", "POLIS-A2-S07",
  "O agente recebe a pauta e a pergunta central. A pergunta é como resolver as filas na saúde. Outras perguntas de apoio refinam a busca do agente.",
  [], "Console proposto; fontes de dados a selecionar.", "proposta",
  "Console com um campo de pergunta principal e dois de apoio; abaixo, o agente recebe o documento da pauta.",
  "On the stage, an agent console seen frontally: a wide rounded rectangle 640 by 70 px, centred at x 960 on y 520 with a 4 px black outline, is the question field and holds one long solid black bar for the central question; below it, two shorter outlined bars of 300 px stand for the supporting questions. Under them, at x 960, y 750, sits the agent pictogram: a 110 px rounded-square head with two square eyes and a short antenna, outlined in 4 px black, receiving a portrait document card of 70 by 90 px from its left."),
 ("43", "POLIS-A2-S07",
  "O agente de pesquisa consulta governo, academia e notícias. Cada fonte acende no momento em que é consultada.",
  [C("[X]", "fontes consultadas por pergunta", "Fontes a selecionar (planilha v2, A2-S07)")],
  "Fontes reais a selecionar; nenhuma citação inventada.", "proposta",
  "Cinco ícones de fonte orbitam o agente, ligados por linhas; a fonte de notícias está ativa, em preto sólido.",
  "Same stage as the previous frame, now five 70 px source icons orbit the agent on an ellipse 760 px wide and 220 px tall centred on it: a building with columns for government, a mortarboard for academia, a folded newspaper for news, a globe for other parliaments and a simple map outline for national data. Each icon is joined to the agent by a 2 px trace line. The icon being queried, the newspaper, is solid black with a reversed white pictogram; the others are #6B6B73 outlines."),
 ("44", "POLIS-A2-S07",
  "A síntese mostra a fonte de cada afirmação feita. Diferente de um chatbot, o agente usa ferramentas e dados. O argumento fica salvo para levar à sessão.",
  [], "Síntese ilustrativa; nível de confiança é hipótese.", "proposta",
  "As linhas convergem num cartão de síntese com etiquetas de fonte e marcador de salvo; ao lado, um balão de chatbot sem fontes.",
  "Same stage as the previous frame, now the five trace lines converge into a synthesis card of 300 by 200 px that rises above the agent at x 960, between y 470 and y 670: the card shows four text-like bars, each followed by a small square tag joined by a thin line to one of the source icons, so every statement points to its source. At the lower right corner of the card, a solid black bookmark shape marks it as saved. To the left, near x 600, a small speech bubble with a single bar stands for a plain chatbot answer, outlined in #6B6B73 and carrying no tags."),
 # ---------- A2-S08 · Encerramento ----------
 ("45", "POLIS-A2-S08",
  "Antes da sessão, o argumento já está salvo no app. O vereador revisa a análise pronta no celular.",
  [], "Uso proposto; não é resultado implementado.", "proposta",
  "Mão segura o celular com o cartão salvo na tela; na base, uma linha do tempo com o primeiro ponto ativo.",
  "On the stage, a close view of a smartphone held in a flat black generic hand, centred at x 960 with the hand's base on y 870: the phone outline is 220 by 400 px with rounded corners, and its screen shows the saved synthesis card as a white rectangle with four bars and a solid black bookmark. A horizontal timeline runs along the bottom of the dome on y 850 from x 560 to x 1360 with four dots: the first one, before the session, is solid black and larger; the other three are #6B6B73 outlines."),
 ("46", "POLIS-A2-S08",
  "Durante a sessão, o vereador pede a palavra pelo app. A simulação aparece no telão para todo o plenário. Um contador mostra as ocorrências da população sobre a pauta.",
  [], "Uso proposto; contador sem dados reais.", "proposta",
  "A câmera se afasta: o celular fica pequeno e um telão espelha a simulação diante de uma fileira de cadeiras.",
  "Same stage as the previous frame, now the camera pulls back: the phone and hand shrink to 120 px tall at x 600, y 800, and a wide projection screen of 560 by 230 px with a 4 px black outline appears from x 680 to x 1240 and y 490 to y 720, mirroring the phone: inside it sit three small curves of the simulation and, at its upper right, an empty rounded counter box of 120 by 50 px. A thin dashed line runs from the phone to the screen. Below the screen, one row of twelve small semicircular seats. The second timeline dot is now solid black."),
 ("47", "POLIS-A2-S08",
  "Depois da sessão, o app acompanha o andamento da pauta. Cada decisão fica ligada às evidências usadas no debate.",
  [], "Uso proposto; acompanhamento a desenhar.", "proposta",
  "O telão esmaece; o celular volta a crescer e mostra uma lista de acompanhamento com dois itens marcados.",
  "Same stage as the previous frame, now the projection screen dims to a #6B6B73 outline and the phone grows back to 260 px tall at x 900 with its base on y 860, showing a vertical checklist of four rows, each row a small square box followed by a bar; the first two boxes carry a black check mark, standing for the follow-up of the agenda item. The third timeline dot is now solid black."),
 ("48", "POLIS-A2-S08",
  "O histórico guarda cada pauta como memória do mandato. A câmera se afasta e revela o globo no app.",
  [], "Transição para a cidade, no próximo ato.", "proposta",
  "A tela do celular mostra uma pilha de cartões de histórico e, atrás dela, um pequeno globo.",
  "Same stage as the previous frame, now the phone screen shows a stack of five small cards slightly offset like an archive, standing for the history of agenda items, and the fourth timeline dot is solid black. Inside the phone screen, behind the card stack, a small globe of 70 px with a black outline and a grey graticule appears, ready to open onto the city in the next act."),
]

plan = json.load(open(ROOT.parent / "out" / "plan_ato02.json", encoding="utf-8"))
assert plan["ato"] == "ATO 02"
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
out = ROOT.parent / "out" / "ATO_02_frames.json"
json.dump({"ato": "ATO 02", "source": {"spreadsheet_id": SHEET, "tab": "Cenas"},
           "drum": plan["drum"], "frames": frames}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"build: {len(frames)} quadros → {out}")
