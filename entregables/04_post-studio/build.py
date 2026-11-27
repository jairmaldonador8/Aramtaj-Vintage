"""Build Aram-Taj-Post-Studio.html: inlines CSS, JS, brand SVG symbols and downscaled demo photos.
Run:  python build.py      (needs Pillow)
Sources: src/index.html, src/app.css, src/app.js, src/icons.svg.html, ../_shared/brand-symbols.svg.html
Photos come from the website repo (read only): public/editorial and public/pieces.
"""
import base64, io, json, pathlib
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parent.parent
OUT = HERE / "Aram-Taj-Post-Studio.html"

PHOTOS = {  # key used in templates -> source file
    "pearl":   "public/pieces/vb-n004.jpg",
    "turq":    "public/pieces/vb-s002.jpg",
    "turq2":   "public/pieces/vb-s002-2.jpg",
    "brooch":  "public/pieces/vb-br001.jpg",
    "pearls2": "public/pieces/vb-n007.jpg",
    "chain":   "public/pieces/vb-e026-2.jpg",
    "model":   "public/pieces/vb-n002-2.jpg",
    "flat":    "public/pieces/vb-n002.jpg",
    "edit":    "public/editorial/edit-band.jpg",
    "aram":    "public/editorial/aram.jpg",
    "hero":    "public/editorial/hero-wide.jpg",
    "herotall": "public/editorial/hero-tall.jpg",
}
MAX = 1200

def b64(path):
    im = Image.open(REPO / path).convert("RGB")
    im.thumbnail((MAX, MAX), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=80, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

FONTS = [("Cormorant Garamond","normal","300 500","CormorantGaramond-normal.woff2"),
         ("Cormorant Garamond","italic","300 500","CormorantGaramond-italic.woff2"),
         ("Jost","normal","400 500","Jost-normal.woff2")]
fontcss = "".join(
    "@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}"
    % (fam, st, w, base64.b64encode((HERE/"src"/"fonts"/fn).read_bytes()).decode()) for fam, st, w, fn in FONTS)
demo = {k: b64(p) for k, p in PHOTOS.items()}
sprite = (HERE.parent / "_shared" / "brand-symbols.svg.html").read_text(encoding="utf-8-sig")
sprite += (HERE / "src" / "icons.svg.html").read_text(encoding="utf-8-sig")
html = (HERE / "src" / "index.html").read_text(encoding="utf-8-sig")
css = (HERE / "src" / "app.css").read_text(encoding="utf-8-sig")
js = (HERE / "src" / "app.js").read_text(encoding="utf-8-sig")
html = html.replace("{{CSS}}", css).replace("{{SPRITE}}", sprite).replace("{{JS}}", js.replace("</script", "<\\/script"))
html = html.replace("{{FONTS}}", fontcss)
html = html.replace("{{DEMO}}", json.dumps(demo))
html = html.replace('<div id="svgicons" hidden></div>\n', "")
OUT.write_text(html, encoding="utf-8")
print(f"{OUT} -> {OUT.stat().st_size/1024:.0f} KB")
