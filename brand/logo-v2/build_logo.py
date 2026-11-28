"""Aram Taj logo v2 (nov 2026, chosen by Jair): ARAM TAJ in Bodoni Moda (opsz 60, wght 400)
+ VINTAGE BIJOUX in Jost 400, both converted to outlines. Run: python brand/logo-v2/build_logo.py
Outputs svg/ (currentColor + fixed colors) and png/ (transparent, several widths)."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = Path(__file__).parent
SRC = HERE / "src"
COLORS = {"ink": "#100D0B", "arena": "#DAC293", "marfil": "#EFE6D6", "white": "#FFFFFF", "rouge": "#8C0F24"}

def instance(path, **axes):
    return instantiateVariableFont(TTFont(path), axes)

def set_text(font, text, size, tracking_em, x0, y0):
    """Return SVG path data for text laid out with letter-spacing; baseline at y0. Also bbox."""
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font["head"].unitsPerEm
    s = size / upm; x = x0; d = []; bp = BoundsPen(gs)
    for i, ch in enumerate(text):
        gname = cmap[ord(ch)]; g = gs[gname]
        pen = SVGPathPen(gs)
        g.draw(TransformPen(pen, (s, 0, 0, -s, x, y0)))
        d.append(pen.getCommands())
        g.draw(TransformPen(bp, (s, 0, 0, -s, x, y0)))
        x += g.width * s + (tracking_em * size if i < len(text) - 1 else 0)
    return " ".join(d), bp.bounds, x - x0

def build():
    bodoni = instance(SRC / "BodoniModa-VF.ttf", wght=400, opsz=60)
    jost = instance(SRC / "Jost-VF.ttf", wght=400)
    # Wordmark
    W_SIZE = 200
    wd, wb, ww = set_text(bodoni, "ARAM TAJ", W_SIZE, 0.12, 0, 0)
    # Sub line, centered under the wordmark
    S_SIZE = 34
    sd_probe, sb, sw = set_text(jost, "VINTAGE BIJOUX", S_SIZE, 0.62, 0, 0)
    wx0, wy0, wx1, wy1 = wb
    cx = (wx0 + wx1) / 2
    gap = 70
    sub_y = wy1 + gap + S_SIZE * 0.70
    sd, sb, _ = set_text(jost, "VINTAGE BIJOUX", S_SIZE, 0.62, cx - sw / 2, sub_y)
    pad = 2
    def svg(d, bounds, fill, label):
        x0, y0, x1, y1 = bounds
        vb = f"{x0-pad:.2f} {y0-pad:.2f} {x1-x0+2*pad:.2f} {y1-y0+2*pad:.2f}"
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="{fill}" role="img" '
                f'aria-label="{label}"><path d="{d}"/></svg>\n'), vb
    full_bounds = (min(wb[0], sb[0]), wb[1], max(wb[2], sb[2]), sb[3])
    out_svg = HERE / "svg"; out_svg.mkdir(exist_ok=True)
    vbs = {}
    for name, d, b, label in [("aramtaj-logo", wd + " " + sd, full_bounds, "Aram Taj Vintage Bijoux"),
                              ("aramtaj-wordmark", wd, wb, "Aram Taj")]:
        s, vb = svg(d, b, "currentColor", label); vbs[name] = vb
        (out_svg / f"{name}.svg").write_text(s, encoding="utf-8")
        for c, hexv in COLORS.items():
            (out_svg / f"{name}-{c}.svg").write_text(svg(d, b, hexv, label)[0], encoding="utf-8")
    # PNG exports
    import pymupdf
    out_png = HERE / "png"; out_png.mkdir(exist_ok=True)
    for name in ("aramtaj-logo", "aramtaj-wordmark"):
        for c in COLORS:
            svgb = (out_svg / f"{name}-{c}.svg").read_bytes()
            doc = pymupdf.open(stream=svgb, filetype="svg"); page = doc[0]
            for w in (480, 1920):
                z = w / page.rect.width
                pix = page.get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=True)
                pix.save(out_png / f"{name}-{c}-{w}w.png")
    print(vbs)
    return vbs

if __name__ == "__main__":
    build()
