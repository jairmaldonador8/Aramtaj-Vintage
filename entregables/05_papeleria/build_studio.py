"""Build Aram-Taj-Stationery-Studio.html: one self-contained, offline HTML (fonts, CSS, JS, brand marks inlined).
Run:  python build_studio.py        (standard library only)
Sources (studio-src/): index.html, app.css, sheet.css, app.js, icons.svg.html, fonts/*.woff2
Shared:  ../_shared/brand-symbols.svg.html  (logo, wordmark, isotipo: new logo, approved nov 2026)
"""
import base64, pathlib

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / "studio-src"
OUT = HERE / "Aram-Taj-Stationery-Studio.html"

FONTS = [("Cormorant Garamond", "normal", "300 500", "CormorantGaramond-normal.woff2"),
         ("Cormorant Garamond", "italic", "300 500", "CormorantGaramond-italic.woff2"),
         ("Jost", "normal", "400 500", "Jost-normal.woff2")]
fontcss = "".join(
    "@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}"
    % (fam, st, w, base64.b64encode((SRC / "fonts" / fn).read_bytes()).decode()) for fam, st, w, fn in FONTS)

rd = lambda p: p.read_text(encoding="utf-8-sig")
sprite = rd(HERE.parent / "_shared" / "brand-symbols.svg.html") + rd(SRC / "icons.svg.html")
js = rd(SRC / "app.js").replace("</script", "<" + chr(92) + "/script")
html = rd(SRC / "index.html")
for key, val in (("{{FONTS}}", fontcss), ("{{CSS}}", rd(SRC / "app.css")), ("{{SHEETCSS}}", rd(SRC / "sheet.css")),
                 ("{{SPRITE}}", sprite), ("{{JS}}", js)):
    html = html.replace(key, val)
OUT.write_text(html, encoding="utf-8")
print(f"{OUT} -> {OUT.stat().st_size/1024:.0f} KB")
