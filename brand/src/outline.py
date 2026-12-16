"""Outline Archivo text runs to one SVG path. stdin: JSON list of runs; stdout: path d."""
import json, sys, io, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

SRC = os.path.join(os.path.dirname(__file__), 'fonts', 'Archivo-100-900-latin.woff2')
_cache = {}

def instance(wght, wdth):
    key = (wght, wdth)
    if key not in _cache:
        f = TTFont(SRC)
        f.flavor = None
        inst = instantiateVariableFont(f, {'wght': wght, 'wdth': wdth})
        buf = io.BytesIO(); inst.save(buf)
        data = buf.getvalue()
        _cache[key] = (TTFont(io.BytesIO(data)), hb.Font(hb.Face(data)))
    return _cache[key]

def outline(run):
    tt, hbf = instance(run['weight'], run['stretch'])
    upem = tt['head'].unitsPerEm
    scale = run['size'] / upem
    buf = hb.Buffer(); buf.add_str(run['text']); buf.guess_segment_properties()
    hb.shape(hbf, buf, {'kern': True, 'liga': True})
    gs = tt.getGlyphSet(); order = tt.getGlyphOrder()
    pen = SVGPathPen(gs)
    x = run['x']
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        tp = TransformPen(pen, (scale, 0, 0, -scale, x + pos.x_offset * scale, run['y'] - pos.y_offset * scale))
        gs[name].draw(tp)
        x += pos.x_advance * scale + run.get('ls', 0)
    return pen.getCommands(), x

runs = json.load(sys.stdin)
cmds, ends = zip(*(outline(r) for r in runs)) if runs else ((), ())
print(json.dumps({'d': ' '.join(cmds), 'right': max(ends) if ends else 0}))
