# Monta o storyboard DS-05: uma folha por view (visão geral + 6 fases × 3 momentos).
import sys
from PIL import Image, ImageDraw, ImageFont
try:
    FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except OSError:
    FONT = None
src, out = sys.argv[1], sys.argv[2]
for view in ['md', 'caderno', 'mobile']:
    w, h, pad = 384, 216, 8
    states = [(0, 1)] + [(s, b) for s in range(1, 7) for b in range(1, 4)]
    sheet = Image.new('RGB', (pad + 3 * (w + pad), pad + 7 * (h + 22 + pad)), 'white')
    d = ImageDraw.Draw(sheet)
    for k, (s, b) in enumerate(states):
        col, row = (0, 0) if k == 0 else ((k - 1) % 3, (k - 1) // 3 + 1)
        im = Image.open(f'{src}/{view}/{view}-{s}-{b}.png').convert('RGB').resize((w, h), Image.LANCZOS)
        x, y = pad + col * (w + pad), pad + row * (h + 22 + pad)
        d.text((x, y), f'{view} · fase {s} · momento {b}' if s else f'{view} · visão geral', fill=(60, 60, 60), font=FONT)
        sheet.paste(im, (x, y + 16))
    sheet.save(f'{out}/storyboard-{view}.png', optimize=True)
