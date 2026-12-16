#!/usr/bin/env python3
"""Extrai as cenas do Insumo B para o Projeto 3, sem texto.

Entrada: workspace/insumo-b/apresentacao.dc.html
Saída:   workspace/projeto3/insumo-b-cenas.js (constantes, formas e cfg() copiados sem alteração)
Uso:     python3 -I scripts/build_projeto3_cenas.py
"""
import re, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / 'workspace/insumo-b/apresentacao.dc.html').read_text(encoding='utf-8')

def between(a, b, inc_b=False):
    i = src.index(a); j = src.index(b, i)
    return src[i:j + (len(b) if inc_b else 0)]

parts = [between("const RB = [", "const TILT"), between("const TILT", "const LABELS")]
ids = re.findall(r"id: '(\w+)'", between("const LABELS = [", "];\n", True))
parts.append("const LABELS = [" + ", ".join("{ id: '%s' }" % i for i in ids) + "]; // só ids: nenhum texto é importado\n")
parts += [between("const HL = ", "\nconst QS"), between("function rrSetup(", "\nfunction cfg("), between("function cfg(", "\nclass Component")]
steps = re.findall(r"\{ id: '(\d[a-z])'", between("const STEPS = [", "STEPS.forEach"))
if len(steps) != 31:
    sys.exit('esperado 31 passos, achou %d' % len(steps))
body = "\n".join(parts)
out = ("/* GERADO por scripts/build_projeto3_cenas.py a partir de workspace/insumo-b/apresentacao.dc.html.\n"
       "   Cenas do Insumo B sem texto: constantes, formas e cfg() de cada passo, sem alteração. Não editar à mão. */\n"
       "(function (g) {\n'use strict';\nconst PI = Math.PI, TAU = PI * 2;\n" + body +
       "\nconst STEP_IDS = [" + ", ".join("'%s'" % s for s in steps) + "];\n"
       "g.InsumoB = { PI, TAU, RB, TILT, LABELS, HL, NN, CARS, SEG, TIER_R, TIER_Y, clamp, clone, lerpObj, rrSetup, rrEval, cfg, STEP_IDS };\n"
       "})(window);\n")
(ROOT / 'workspace/projeto3/insumo-b-cenas.js').write_text(out, encoding='utf-8')
print('ok: %d passos -> workspace/projeto3/insumo-b-cenas.js' % len(steps))
