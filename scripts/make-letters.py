"""Bara naam SVG shape mein, taake har phone par aik jaisa dikhe. Chalana: python3 scripts/make-letters.py
(fonttools, brotli, uharfbuzz)"""
import io, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
SRC = 'node_modules/@fontsource-variable/anek-latin/files/anek-latin-latin-standard-normal.woff2'
def word(text, wdth, track):
    f = instantiateVariableFont(TTFont(SRC), {'wght': 800, 'wdth': wdth}); f.flavor = None
    b = io.BytesIO(); f.save(b); font = hb.Font(hb.Face(b.getvalue()))
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf)
    gs, order = f.getGlyphSet(), f.getGlyphOrder(); out, x = [], 0; box = [1e9, 1e9, -1e9, -1e9]
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        g = gs[order[i.codepoint]]; bp = BoundsPen(gs); g.draw(TransformPen(bp, (1, 0, 0, 1, x, 0)))
        if bp.bounds: box = [min(box[0], bp.bounds[0]), min(box[1], bp.bounds[1]), max(box[2], bp.bounds[2]), max(box[3], bp.bounds[3])]
        out.append((g, x)); x += p.x_advance + track
    return gs, out, box
def draw(w, width, y):
    gs, glyphs, b = w; k = width / (b[2] - b[0]); h = (b[3] - b[1]) * k; pen = SVGPathPen(gs, lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    for g, x in glyphs: g.draw(TransformPen(pen, (k, 0, 0, -k, (x - b[0]) * k, y + b[3] * k)))
    return pen.getCommands(), h
one, h1 = draw(word('DOODH PATTI', 80, 6), 1000, 0)
a, ha = draw(word('DOODH', 100, 6), 1000, 0); c, hc = draw(word('PATTI', 100, 6), 1000, ha + 26)
open('src/lib/letters.ts', 'w').write(f"""// scripts/make-letters.py se bani hai. Naam badalna ho to wahan badlein.
export const WIDE = {{ box: '0 0 1000 {h1:.1f}', path: '{one}' }};
export const TALL = {{ box: '0 0 1000 {ha + 26 + hc:.1f}', path: '{a}{c}' }};
""")
print('wide ratio', round(h1 / 1000, 4), 'tall ratio', round((ha + 26 + hc) / 1000, 4), 'aakhri line', round(hc / 1000, 4))
