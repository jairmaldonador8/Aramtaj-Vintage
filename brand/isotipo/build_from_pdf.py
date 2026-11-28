"""
Regenera todo el paquete del isotipo AT desde el vector original de Aram
(`source-original.pdf`). Uso, desde la raíz del repo:

    python brand/isotipo/build_from_pdf.py

Requiere PyMuPDF y Pillow (`pip install pymupdf pillow`).
Escribe: brand/isotipo/{svg,png,icons,social}, public/brand/aramtaj-isotipo*.svg,
src/app/{icon.png,apple-icon.png,favicon.ico} y el vector en línea de
src/components/brand-paths.ts.
"""

import io
import json
import re
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
HERE = ROOT / "brand" / "isotipo"
SRC = HERE / "source-original.pdf"

# Escala de coordenadas: 1 pt del PDF = 30 unidades (precisión de 0.1 en el SVG).
S = 30.0

COLORS = {
    "ink": "#100D0B",
    "onyx": "#100D0B",
    "arena": "#DAC293",
    "marfil": "#EFE6D6",
    "white": "#FFFFFF",
    "velvet": "#8C0F24",  # Rouge (nov 2026)
    "cognac": "#9A5B2E",
}


def fmt(v: float) -> str:
    s = f"{v:.1f}"
    return "0.0" if s == "-0.0" else s


def extract_paths():
    page = pymupdf.open(SRC)[0]
    drawings = [d for d in page.get_drawings() if d["type"] == "f"]
    x0 = min(d["rect"].x0 for d in drawings)
    y0 = min(d["rect"].y0 for d in drawings)
    x1 = max(d["rect"].x1 for d in drawings)
    y1 = max(d["rect"].y1 for d in drawings)

    def pt(p):
        return f"{fmt((p.x - x0) * S)} {fmt((p.y - y0) * S)}"

    paths = []
    for d in drawings:
        out, cur = [], None
        for item in d["items"]:
            kind, start = item[0], item[1]
            if cur is None or abs(start.x - cur.x) > 1e-3 or abs(start.y - cur.y) > 1e-3:
                if out:
                    out.append("Z")
                out.append("M" + pt(start))
            if kind == "l":
                out.append("L" + pt(item[2]))
                cur = item[2]
            elif kind == "c":
                out.append("C" + " ".join(pt(p) for p in item[2:5]))
                cur = item[4]
            else:
                raise ValueError(f"Segmento no soportado: {kind}")
        out.append("Z")
        paths.append("".join(out))
    w, h = (x1 - x0) * S, (y1 - y0) * S
    return paths, (0.0, 0.0, round(w, 1), round(h, 1))


PATHS, (VX, VY, VW, VH) = extract_paths()
VIEWBOX = f"{fmt(VX)} {fmt(VY)} {fmt(VW)} {fmt(VH)}"


def path_tags(fill: str) -> str:
    return "".join(f'<path fill="{fill}" d="{d}"/>' for d in PATHS)


def svg_fitted(fill: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VIEWBOX}" role="img" '
        f'aria-label="Aram Taj">{path_tags(fill)}</svg>\n'
    )


def svg_square(fill: str, bg: str | None = None, mark_frac: float = 2 / 3) -> str:
    """Cuadrado con el isotipo centrado; mark_frac = ancho del isotipo / lado."""
    side = max(VW, VH) / mark_frac
    sx = VX + VW / 2 - side / 2
    sy = VY + VH / 2 - side / 2
    box = f"{fmt(sx)} {fmt(sy)} {fmt(side)} {fmt(side)}"
    rect = f'<rect x="{fmt(sx)}" y="{fmt(sy)}" width="{fmt(side)}" height="{fmt(side)}" fill="{bg}"/>' if bg else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" '
        f'aria-label="Aram Taj">{rect}{path_tags(fill)}</svg>\n'
    )


def render(svg: str, width: int, height: int, alpha: bool) -> Image.Image:
    """Rasteriza a 4× y reduce con Lanczos para bordes limpios en tamaños chicos."""
    doc = pymupdf.open(stream=svg.encode(), filetype="svg")
    page = doc[0]
    scale = (width * 4) / page.rect.width
    pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=alpha)
    im = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGBA" if alpha else "RGB")
    return im.resize((width, height), Image.LANCZOS)


def write(path: Path, data: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(data, encoding="utf-8")


def save_png(im: Image.Image, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, optimize=True)


def main():
    svg_dir, png_dir = HERE / "svg", HERE / "png"

    # SVG ajustados al trazo
    write(svg_dir / "aramtaj-isotipo.svg", svg_fitted("currentColor"))
    for c in ("ink", "arena", "marfil", "white"):
        write(svg_dir / f"aramtaj-isotipo-{c}.svg", svg_fitted(COLORS[c]))

    # Cuadrados transparentes y con fondo (área de respeto 25% por lado del lado mayor)
    squares = {c: (COLORS[c], None) for c in ("ink", "arena", "marfil", "white")}
    for bg, fg in (("onyx", "arena"), ("marfil", "ink"), ("velvet", "marfil"), ("cognac", "marfil"), ("arena", "ink")):
        squares[f"{bg}-{fg}"] = (COLORS[fg], COLORS[bg])
    for name, (fg, bg) in squares.items():
        svg = svg_square(fg, bg)
        write(svg_dir / f"aramtaj-isotipo-square-{name}.svg", svg)
        for s in (64, 128, 256, 512, 1024, 2048):
            save_png(render(svg, s, s, alpha=bg is None), png_dir / f"aramtaj-isotipo-square-{name}" / f"aramtaj-isotipo-square-{name}-{s}.png")

    # PNG ajustados, por ancho
    for c in ("ink", "arena", "marfil", "white"):
        svg = svg_fitted(COLORS[c])
        for w in (120, 240, 480, 960, 1920):
            save_png(render(svg, w, round(w * VH / VW), alpha=True), png_dir / f"aramtaj-isotipo-{c}" / f"aramtaj-isotipo-{c}-{w}.png")

    # Íconos: arena sobre ónix. En tamaños chicos el isotipo ocupa más del cuadro (trazos finos).
    icon = lambda frac: svg_square(COLORS["arena"], COLORS["onyx"], frac)
    icons = HERE / "icons"
    small = {}
    for s, frac in ((16, 0.88), (32, 0.88), (48, 0.88), (64, 0.73), (96, 0.73), (128, 0.73), (256, 0.73)):
        small[s] = render(icon(frac), s, s, alpha=False)
        save_png(small[s], icons / f"favicon-{s}.png")
    # El decodificador de Next solo acepta PNG RGBA dentro del .ico.
    small[48].convert("RGBA").save(icons / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)],
                                   append_images=[small[16].convert("RGBA"), small[32].convert("RGBA")])
    save_png(render(icon(0.62), 180, 180, alpha=False), icons / "apple-touch-icon.png")
    save_png(render(icon(0.60), 192, 192, alpha=False), icons / "icon-192.png")
    save_png(render(icon(0.60), 512, 512, alpha=False), icons / "icon-512.png")
    save_png(render(icon(0.46), 512, 512, alpha=False), icons / "icon-maskable-512.png")

    # Foto de perfil para redes
    for bg, fg in (("onyx", "arena"), ("marfil", "ink"), ("cognac", "marfil")):
        save_png(render(svg_square(COLORS[fg], COLORS[bg], 0.5), 1080, 1080, alpha=False), HERE / "social" / f"profile-1080-{bg}.png")

    # Sitio: SVG públicos, íconos de Next y vector en línea
    pub = ROOT / "public" / "brand"
    write(pub / "aramtaj-isotipo.svg", svg_fitted("currentColor"))
    write(pub / "aramtaj-isotipo-arena.svg", svg_fitted(COLORS["arena"]))
    write(pub / "aramtaj-isotipo-ink.svg", svg_fitted(COLORS["ink"]))
    app = ROOT / "src" / "app"
    (app / "icon.png").write_bytes((icons / "icon-512.png").read_bytes())
    (app / "apple-icon.png").write_bytes((icons / "apple-touch-icon.png").read_bytes())
    (app / "favicon.ico").write_bytes((icons / "favicon.ico").read_bytes())

    ts = ROOT / "src" / "components" / "brand-paths.ts"
    src = ts.read_text(encoding="utf-8")
    src = re.sub(r'export const ISOTIPO_VIEWBOX = "[^"]*";', f'export const ISOTIPO_VIEWBOX = "{VIEWBOX}";', src)
    src = re.sub(r"export const ISOTIPO_PATHS = \[.*?\];", f"export const ISOTIPO_PATHS = {json.dumps(PATHS)};", src, flags=re.S)
    ts.write_text(src, encoding="utf-8")

    print(f"viewBox {VIEWBOX} · {len(PATHS)} trazos · ratio {VW / VH:.4f}")


if __name__ == "__main__":
    main()
