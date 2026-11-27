#!/usr/bin/env python3
"""Stack the same region of a Figma ref and a page shot, scaled up, for a look.
   python3 tools/qa/figma-crop.py ref.png page.png x,y,w,h out.png [scale]"""
import sys
from PIL import Image
ref, page, box, out = sys.argv[1:5]
k = int(sys.argv[5]) if len(sys.argv) > 5 else 3
x, y, w, h = map(int, box.split(","))
a = Image.open(ref).convert("RGB").crop((x, y, x + w, y + h))
b = Image.open(page).convert("RGB").crop((x, y, x + w, y + h))
c = Image.new("RGB", (w * k, h * k * 2 + 4), (255, 0, 0))
c.paste(a.resize((w * k, h * k), Image.NEAREST), (0, 0))
c.paste(b.resize((w * k, h * k), Image.NEAREST), (0, h * k + 4))
c.save(out)
