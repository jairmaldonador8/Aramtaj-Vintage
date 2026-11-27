# Builds Aram-Taj-Brand-Book.html (self-contained: CSS, symbols, fonts, base64 images) and the kit/ folder.
# Usage: python build.py            -> HTML + kit/
#        bash ../_shared/pdf.sh Aram-Taj-Brand-Book.html Aram-Taj-Brand-Book.pdf
# Post Studio screenshots in _src/studio/ were exported from 04_post-studio with ?template=<id>&autoexport=1.
import base64, io, pathlib, re, shutil, sys
from PIL import Image, ImageEnhance

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
REPO = ROOT.parent
SRC = HERE / "_src"
LOGO2 = REPO / "brand/logo-v2"
ISO = REPO / "brand/isotipo"
FONTS_DIR = ROOT / "05_papeleria/fuentes"

# ------------------------------------------------------------------ images
def _enc(im, q=82):
    buf = io.BytesIO(); im.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

def img64(path, maxside=1400, q=82, crop=None):
    im = Image.open(path).convert("RGB")
    if crop:  # crop as fractions (l, t, r, b)
        w, h = im.size; im = im.crop((int(crop[0]*w), int(crop[1]*h), int(crop[2]*w), int(crop[3]*h)))
    im.thumbnail((maxside, maxside), Image.LANCZOS)
    return _enc(im, q)

P = REPO / "public/pieces"; E = REPO / "public/editorial"; AI = ROOT / "_assets/ref-ia"
IMG = {
    "hero_wide": img64(E / "hero-wide.jpg", 2000),
    "hero_tall": img64(E / "hero-tall.jpg", 1400),
    "band":      img64(E / "edit-band.jpg", 1800),
    "aram":      img64(E / "aram.jpg", 1300),
    "n004_2":    img64(P / "vb-n004-2.jpg", 1100),
    "n004_3":    img64(P / "vb-n004-3.jpg", 1100),
    "s002":      img64(P / "vb-s002.jpg", 1100),
    "s002_2":    img64(P / "vb-s002-2.jpg", 1100),
    "n002_2":    img64(P / "vb-n002-2.jpg", 1100),
    "e021":      img64(P / "vb-e021.jpg", 1200),
    "e021_det":  img64(P / "vb-e021.jpg", 1100, crop=(.2, .3, .5, .75)),
    "e016":      img64(P / "vb-e016.jpg", 1200),
    "e020":      img64(P / "vb-e020.jpg", 1200),
    "e004":      img64(P / "vb-e004.jpg", 1200),
    "n001":      img64(P / "vb-n001.jpg", 1200),
    "n007":      img64(P / "vb-n007.jpg", 1200),
    "e026_2":    img64(P / "vb-e026-2.jpg", 1200),
    "e009":      img64(P / "vb-e009.jpg", 1100),
    "r002":      img64(P / "vb-r002.jpg", 1100),
    "ai_macro":  img64(AI / "02-firma-macro.jpg", 900),
    "ai_hand":   img64(AI / "05-mano-escala.jpg", 900),
    "ai_winter": img64(AI / "04-winter-terciopelo.jpg", 900),
    "ai_gift":   img64(AI / "10-regalo-navidad.jpg", 900),
}
# "Don't" photos: real photo altered on purpose
_base = Image.open(P / "vb-e016.jpg").convert("RGB"); _base.thumbnail((900, 900))
_r, _g, _b = _base.split()
_cold = Image.merge("RGB", (_r.point(lambda v: v * .80), _g.point(lambda v: v * .93), _b.point(lambda v: min(255, v * 1.22 + 10))))
_flash = ImageEnhance.Brightness(ImageEnhance.Color(ImageEnhance.Contrast(_base).enhance(1.7)).enhance(1.9)).enhance(1.12)
_tilt = _base.rotate(11, resample=Image.BICUBIC, fillcolor=(40, 34, 30)).crop((330, 40, 900, 560))
IMG["dont_cold"], IMG["dont_flash"], IMG["dont_tilt"] = _enc(_cold), _enc(_flash), _enc(_tilt)

for f in sorted((SRC / "studio").glob("*.png")):
    IMG["st_" + f.stem.replace("-", "_")] = img64(f, 900, 85)
IMG["studio_ui"] = img64(SRC / "studio-ui.png", 1800, 85)
CP = ROOT / "07_contenido/posts"; CI = ROOT / "_assets/contenido-ia"
for f in sorted(CP.glob("*.jpg")):
    IMG["cp_" + f.stem[:2]] = img64(f, 1000, 85)
for n in ("01", "03", "08", "09", "10"):
    f = next(CI.glob(n + "-*.jpg")); IMG["ci_" + n] = img64(f, 900, 84)

# ------------------------------------------------------------------ fonts
def font_face(family, path, style, weights="100 900"):
    b = base64.b64encode(path.read_bytes()).decode()
    return ('@font-face{font-family:"' + family + '";src:url(data:font/ttf;base64,' + b + ') format("truetype");'
            'font-weight:' + weights + ';font-style:' + style + ';font-display:block}')
FONTS = (font_face("Cormorant Garamond", FONTS_DIR / "CormorantGaramond-Variable.ttf", "normal")
         + font_face("Cormorant Garamond", FONTS_DIR / "CormorantGaramond-Italic-Variable.ttf", "italic")
         + font_face("Jost", FONTS_DIR / "Jost-Variable.ttf", "normal")
         + font_face("Jost", FONTS_DIR / "Jost-Italic-Variable.ttf", "italic")
         + font_face("Bodoni Moda", LOGO2 / "src/BodoniModa-VF.ttf", "normal", "400 900"))

BASE_CSS = (ROOT / "_shared/doc-base.css").read_text(encoding="utf-8")
SYMBOLS = (ROOT / "_shared/brand-symbols.svg.html").read_text(encoding="utf-8")

# ------------------------------------------------------------------ palette
PALETTE = [  # key, name, hex, role, usage
    ("cream",  "Cream",  "#F2EDE2", "Primary",   "Page grounds, website background, paper"),
    ("onyx",   "Onyx",   "#100D0B", "Primary",   "Dark grounds, the logo’s home, footer"),
    ("arena",  "Arena",  "#DAC293", "Primary",   "The signature gold: logo and accents on dark"),
    ("rouge",  "Rouge",  "#8C0F24", "Accent",    "Campaigns, SOLD / RESERVED, Christmas"),
    ("ink",    "Ink",    "#1C1814", "Primary",   "Text on light grounds, buttons"),
    ("marfil", "Marfil", "#EFE6D6", "Secondary", "Text and logo on dark or rouge"),
    ("bronze", "Bronze", "#7A5C24", "Secondary", "Eyebrows, numbers, italic accents on light"),
    ("cognac", "Cognac", "#9A5B2E", "Accent",    "Warm grounds, leather, autumn"),
    ("sand",   "Sand",   "#E9E1D2", "Neutral",   "Secondary bands, image placeholders"),
    ("line",   "Line",   "#D6CBB9", "Neutral",   "Hairlines and dividers only"),
    ("muted",  "Muted",  "#6B6156", "Neutral",   "Captions and secondary text"),
]
HEX = {k: h for k, _, h, _, _ in PALETTE}
NAME = {k: n for k, n, _, _, _ in PALETTE}

def rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def cmyk(h):
    r, g, b = (v / 255 for v in rgb(h)); k = 1 - max(r, g, b)
    if k >= 1: return (0, 0, 0, 100)
    c, m, y = ((1 - v - k) / (1 - k) for v in (r, g, b))
    return tuple(round(v * 100) for v in (c, m, y, k))
def lum(h):
    def ch(v):
        v /= 255; return v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
    r, g, b = rgb(h); return .2126 * ch(r) + .7152 * ch(g) + .0722 * ch(b)
def contrast(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True); return (la + .05) / (lb + .05)

# ------------------------------------------------------------------ CSS
EXTRA_CSS = r"""
:root { --rouge: #8C0F24; --white: #FFFFFF; }
.page.rouge { background: var(--rouge); color: var(--marfil); }
.page.full { padding: 0; }
.page.rouge .eyebrow { color: var(--arena); }
.page.rouge h1 em, .page.rouge h2 em { color: var(--arena); }
.page.rouge .run-foot, .page.rouge .run-head { color: rgba(239,230,214,.65); border-color: rgba(239,230,214,.22); }
.page.rouge .run-head .iso { color: var(--arena); }
.page.dark .small, .page.rouge .small { color: rgba(239,230,214,.66); }
.bodoni { font-family: "Bodoni Moda", serif; font-weight: 400; font-variation-settings: "opsz" 60; }
svg.logo, svg.wordmark, svg.iso { fill: currentColor; }
h2 { font-size: 34pt; margin-bottom: 14px; }
h2.sm { font-size: 26pt; }
.hrow { display: flex; justify-content: space-between; align-items: flex-end; gap: 30px; margin-bottom: 22px; }
.hrow h2 { margin: 0; }
.hrow .small { max-width: 3.4in; margin: 0; }
.kicker { font-family: var(--serif); font-size: 14pt; font-weight: 300; line-height: 1.42; }
.mini-h { font-size: 7pt; letter-spacing: .28em; text-transform: uppercase; color: var(--bronze); font-weight: 500; margin: 0 0 8px; }
.page.dark .mini-h, .page.rouge .mini-h { color: var(--arena); }
.num { font-family: var(--serif); color: var(--bronze); font-weight: 400; }
.imgbox { position: relative; overflow: hidden; background: var(--sand); }
.imgbox > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.tag-ai { position: absolute; left: 8px; top: 8px; background: rgba(242,237,226,.92); color: var(--ink); border-color: rgba(28,24,20,.35); z-index: 2; }
.cap { font-size: 7pt; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); margin-top: 6px; line-height: 1.45; }
.cap b { color: var(--ink); font-weight: 500; }
.page.dark .cap, .page.rouge .cap { color: rgba(239,230,214,.6); }
.page.dark .cap b, .page.rouge .cap b { color: var(--marfil); }
.rows > li p { margin: 0; font-size: 9.4pt; line-height: 1.5; }
.rows.tight > li { padding: 10px 0; grid-template-columns: 38px 1fr; gap: 10px; }
.rows.tight > li > .n { font-size: 14pt; }
.page.dark .rows > li h4 { color: var(--marfil); }
ul.plain { list-style: none; margin: 0; padding: 0; }
ul.plain li { padding: 7px 0 7px 18px; position: relative; font-size: 9.2pt; line-height: 1.45; border-bottom: 1px solid var(--line); }
ul.plain li::before { content: "—"; position: absolute; left: 0; color: var(--bronze); }
ul.plain.do li::before { content: "✓"; color: var(--bronze); font-family: var(--sans); }
ul.plain.dont li::before { content: "✕"; color: var(--rouge); font-family: var(--sans); }
.page.dark ul.plain li { border-color: rgba(239,230,214,.18); }

/* contents */
.toc { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--ink); columns: 2; column-gap: 40px; }
.toc li { break-inside: avoid; display: grid; grid-template-columns: 44px 1fr 30px; align-items: baseline; padding: 11px 0; border-bottom: 1px solid var(--line); }
.toc .n { font-family: var(--serif); font-size: 17pt; color: var(--bronze); }
.toc .t { font-family: var(--serif); font-size: 17pt; font-weight: 400; line-height: 1.1; }
.toc .t small { display: block; font-family: var(--sans); font-size: 7.6pt; letter-spacing: .04em; color: var(--muted); margin-top: 3px; font-weight: 400; }
.toc .p { font-size: 8pt; letter-spacing: .14em; text-align: right; color: var(--muted); }

/* openers */
.opener { position: relative; height: 8.5in; color: var(--marfil); }
.opener > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.opener .veil { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(16,13,11,.88) 0%, rgba(16,13,11,.55) 45%, rgba(16,13,11,0) 75%); }
.opener .txt { position: absolute; left: .85in; bottom: .9in; max-width: 5.2in; }
.opener .big-n { font-family: var(--serif); font-weight: 300; font-size: 120pt; line-height: .8; color: var(--arena); margin-bottom: 10px; }
.opener h1 { font-size: 54pt; line-height: 1; }
.opener h1 em { color: var(--arena); }

/* sliders */
.slider { display: grid; grid-template-columns: 1.1in 1fr 1.1in; align-items: center; gap: 14px; padding: 9px 0; border-bottom: 1px solid var(--line); font-size: 8pt; letter-spacing: .14em; text-transform: uppercase; }
.slider span:last-child { text-align: right; color: var(--muted); }
.slider .track { position: relative; height: 1px; background: var(--line); }
.slider .track::before, .slider .track::after { content: ""; position: absolute; top: -3px; width: 1px; height: 7px; background: var(--line); }
.slider .track::after { right: 0; }
.slider .dot { position: absolute; top: -6px; width: 13px; height: 13px; margin-left: -6px; border-radius: 50%; background: var(--bronze); }

/* logo */
.lockup-card { position: relative; display: flex; align-items: center; justify-content: center; }
.lockup-card .lbl { position: absolute; left: 12px; bottom: 10px; font-size: 6.6pt; letter-spacing: .2em; text-transform: uppercase; }
.lockup-card .lbl.r { left: auto; right: 12px; }
.cw-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.cw { height: 2.15in; }
.cw .logo { width: 72%; }
.iso-sq { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; }
.iso-sq .iso { width: 50%; }
.mis { position: relative; height: 2.3in; background: var(--marfil); display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1px solid var(--line); }
.mis .x { position: absolute; inset: 0; pointer-events: none; }
.mis-cap { display: flex; gap: 8px; align-items: baseline; margin-top: 8px; font-size: 8.6pt; line-height: 1.35; }
.mis-cap b { color: var(--rouge); font-weight: 500; font-size: 7pt; letter-spacing: .2em; }

/* colour */
.band-row { display: flex; height: 8.5in; }
.band-row > div { position: relative; }
.band-row .lab { position: absolute; left: .3in; bottom: .9in; }
.band-row .pct { font-family: var(--serif); font-weight: 300; font-size: 60pt; line-height: .9; }
.band-row .vl { position: absolute; bottom: .9in; left: 50%; writing-mode: vertical-rl; transform: translateX(-50%) rotate(180deg); font-size: 7.5pt; letter-spacing: .3em; text-transform: uppercase; white-space: nowrap; }
.sw-big { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; height: 5.3in; }
.sw-big > div { display: flex; flex-direction: column; justify-content: space-between; padding: 22px 18px 18px; }
.sw-big .nm { font-family: var(--serif); font-size: 30pt; font-weight: 300; line-height: 1; }
.sw-big .role { font-size: 7pt; letter-spacing: .26em; text-transform: uppercase; margin-top: 8px; opacity: .8; }
.spec { font-size: 7.6pt; line-height: 1.85; letter-spacing: .06em; font-variant-numeric: tabular-nums lining-nums; }
.spec b { display: inline-block; width: 44px; font-weight: 500; letter-spacing: .18em; opacity: .7; }
.spec .use { display: block; margin-top: 8px; font-family: var(--serif); font-size: 11.5pt; letter-spacing: 0; line-height: 1.3; }
.sw-sm { display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px; }
.sw-sm .chip { height: 2.3in; border: 1px solid rgba(16,13,11,.07); position: relative; }
.sw-sm .chip span { position: absolute; left: 10px; bottom: 9px; font-family: var(--serif); font-size: 15pt; }
.sw-sm .spec { margin-top: 8px; font-size: 7pt; line-height: 1.7; }
.sw-sm .spec b { width: 36px; }
.sw-sm .role-t { display: block; font-size: 6.6pt; letter-spacing: .22em; text-transform: uppercase; color: var(--bronze); font-weight: 500; margin: 8px 0 2px; }
.ratio-bar { display: flex; height: .55in; border: 1px solid var(--line); }
.combo-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; }
.combo { height: 1.55in; padding: 10px 11px; display: flex; flex-direction: column; justify-content: space-between; border: 1px solid rgba(16,13,11,.08); }
.combo .aa { font-family: var(--serif); font-size: 21pt; line-height: 1; }
.combo .aa i { font-style: italic; }
.combo .meta { font-size: 6.6pt; letter-spacing: .12em; text-transform: uppercase; line-height: 1.4; }
.combo-cap { font-size: 7.4pt; margin-top: 6px; line-height: 1.4; }
.combo-cap .v { font-variant-numeric: tabular-nums; font-weight: 500; }
.pass, .fail, .lg { display: inline-block; font-size: 6.3pt; letter-spacing: .16em; text-transform: uppercase; padding: 1px 5px; font-weight: 500; margin-left: 4px; }
.pass { background: var(--ink); color: var(--cream); }
.lg { border: 1px solid var(--bronze); color: var(--bronze); }
.fail { border: 1px solid var(--rouge); color: var(--rouge); }

/* type */
.fam { border-top: 1px solid var(--ink); padding-top: 14px; display: flex; flex-direction: column; }
.fam .glyph { font-size: 92pt; line-height: 1; margin: 4px 0 10px; }
.fam .abc { font-size: 15pt; line-height: 1.4; word-break: break-all; }
.fam .use { font-size: 8.8pt; line-height: 1.5; margin-top: 10px; color: var(--ink); }
.scale { width: 100%; border-collapse: collapse; }
.scale td { border-bottom: 1px solid var(--line); padding: 8px 12px 8px 0; vertical-align: baseline; }
.scale td.k { width: 1.05in; font-size: 6.8pt; letter-spacing: .2em; text-transform: uppercase; color: var(--bronze); font-weight: 500; }
.scale td.m { width: 1.85in; font-size: 7.2pt; color: var(--muted); line-height: 1.4; font-variant-numeric: tabular-nums; }
.scale td.s { white-space: nowrap; overflow: hidden; max-width: 5.5in; }
.eb { font-family: var(--sans); font-weight: 500; text-transform: uppercase; letter-spacing: .3em; }

/* graphic elements */
.ge-cell { border-top: 1px solid var(--ink); padding-top: 12px; }
.badge-1of1 { width: 1.15in; height: 1.15in; border-radius: 50%; border: 1px solid var(--arena); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-style: italic; font-size: 17pt; color: var(--arena); }
.badge-rect { display: inline-block; font-size: 7.4pt; letter-spacing: .3em; text-transform: uppercase; font-weight: 500; padding: 6px 12px 5px 14px; }
.arch { border-radius: 999px 999px 0 0; overflow: hidden; position: relative; }
.arch img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

/* photo */
.shots { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; }
.shot .imgbox { height: 2.2in; }
.shot .sn { font-family: var(--serif); font-size: 18pt; color: var(--bronze); line-height: 1; display: block; margin-top: 8px; }
.shot .st { font-weight: 500; font-size: 7.4pt; letter-spacing: .14em; text-transform: uppercase; margin: 4px 0 2px; }
.shot .sh { font-size: 8pt; color: var(--muted); margin: 0; line-height: 1.4; }
.dont-img { position: relative; }
.dont-img::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top right, transparent calc(50% - 1px), var(--rouge) calc(50% - 1px), var(--rouge) calc(50% + 1px), transparent calc(50% + 1px)); }

/* social */
.post { box-shadow: 0 1px 2px rgba(16,13,11,.1), 0 10px 26px rgba(16,13,11,.14); display: block; width: 100%; }

/* mock paper */
.paper { background: #FBF8F2; box-shadow: 0 1px 2px rgba(16,13,11,.1), 0 14px 34px rgba(16,13,11,.16); position: relative; overflow: hidden; }
.field { display: grid; grid-template-columns: 22px 1.05in 1fr; gap: 6px; border-bottom: 1px solid var(--line); padding: 3.4px 0; font-size: 6.2pt; align-items: baseline; }
.field .fn { color: var(--bronze); font-family: var(--serif); font-size: 8pt; }
.field .fl { letter-spacing: .18em; text-transform: uppercase; font-size: 5.4pt; color: var(--muted); font-weight: 500; }
.field .fv { font-family: var(--serif); font-size: 8.4pt; }

/* digital */
.browser { border: 1px solid var(--line); background: var(--cream); box-shadow: 0 12px 34px rgba(16,13,11,.14); overflow: hidden; }
.browser .bar { height: 22px; background: var(--sand); display: flex; align-items: center; gap: 5px; padding: 0 10px; border-bottom: 1px solid var(--line); }
.browser .bar i { width: 7px; height: 7px; border-radius: 50%; background: var(--line); display: block; }
.browser .bar span { margin-left: 14px; font-size: 6.5pt; letter-spacing: .1em; color: var(--muted); }
.btn { display: inline-flex; align-items: center; justify-content: center; font-size: 7pt; letter-spacing: .26em; text-transform: uppercase; font-weight: 500; padding: 11px 18px 10px 20px; white-space: nowrap; }
.annc { background: var(--onyx); color: var(--arena); font-size: 5.6pt; letter-spacing: .3em; text-align: center; padding: 5px 0; text-transform: uppercase; }

/* assets */
table.t td code { font-family: var(--sans); font-size: 8pt; color: var(--bronze); }
table.t.files td { padding: 7px 10px 7px 0; font-size: 8.6pt; line-height: 1.4; }
table.t.files th { padding: 6px 10px 6px 0; }
.note { border-left: 1px solid var(--bronze); padding: 2px 0 2px 14px; font-size: 8.8pt; line-height: 1.5; }
.page.dark .note, .page.rouge .note { border-color: var(--arena); }
/* content in practice */
.phone { background: #FBF8F2; border: 1px solid var(--line); box-shadow: 0 14px 36px rgba(16,13,11,.16); padding: 12px 10px 10px; }
.ig-head { display: flex; align-items: center; gap: 12px; padding: 0 4px 10px; border-bottom: 1px solid var(--line); margin-bottom: 6px; }
.ig-av { width: .5in; height: .5in; border-radius: 50%; background: var(--onyx); display: flex; align-items: center; justify-content: center; flex: none; }
.ig-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; }
.ig-grid div { aspect-ratio: 4 / 5; position: relative; overflow: hidden; }
.ig-grid img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.story { position: relative; aspect-ratio: 9 / 16; overflow: hidden; border-radius: 10px; box-shadow: 0 12px 30px rgba(16,13,11,.18); }
.story img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.story .tag-ai, .ig-tag .tag-ai, .proc .tag-ai { font-size: 5.6pt; }
.ig-tag { position: relative; height: 18px; margin-bottom: 8px; }
.ig-tag .tag-ai { left: 0; top: 0; }
.proc { display: grid; grid-template-columns: 1fr 14px 1fr 14px 1fr; align-items: center; gap: 6px; }
.proc .arr { font-family: var(--serif); color: var(--bronze); font-size: 14pt; text-align: center; }
"""

# ------------------------------------------------------------------ page helpers
pages = []
sections = []   # (num, title, sub, page)

def head(section):
    return ('<div class="run-head"><span style="display:flex;align-items:center;gap:10px">'
            '<svg class="iso"><use href="#at-iso"/></svg>Aram Taj · Brand Book</span><span>' + section + '</span></div>')

def foot(n):
    return ('<div class="run-foot"><span>Aram Taj · Brand Book · Edition 01 · VANTA Creative Lab</span><span>'
            + str(n).zfill(2) + '</span></div>')

def page(cls, section, body, chrome=True, sec=None):
    n = len(pages) + 1
    if sec: sections.append((*sec, n))
    inner = (head(section) + body + foot(n)) if chrome else body
    pages.append('<section class="page landscape ' + cls + '">' + inner + '</section>')

def logo(w, color, kind="logo", style=""):
    return f'<svg class="{kind}" style="width:{w};color:{color};{style}"><use href="#at-{ "iso" if kind == "iso" else kind}"/></svg>'

def box(key, h, pos="center", extra="", w="100%", tag=None, style=""):
    t = f'<span class="tag-ai">{tag}</span>' if tag else ""
    return (f'<div class="imgbox" style="height:{h};width:{w};{style}">{t}<img src="{{{{{key}}}}}" alt="" '
            f'style="object-position:{pos};{extra}"></div>')

def x_svg():
    return ('<svg class="x" viewBox="0 0 100 100" preserveAspectRatio="none">'
            '<line x1="0" y1="100" x2="100" y2="0" stroke="#8C0F24" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>')

# ================================================================== 01 Cover
page("dark full", "", f"""
<div style="height:8.5in;display:flex;flex-direction:column;justify-content:space-between;padding:.7in .85in .6in">
  <div style="display:flex;justify-content:space-between;align-items:flex-start">
    {logo('.42in', 'var(--arena)', 'iso')}
    <p class="eyebrow" style="margin:0;text-align:right">Brand Book<br><span style="color:rgba(239,230,214,.55)">Edition 01 · November 2026</span></p>
  </div>
  <div style="text-align:center">
    {logo('6.6in', 'var(--arena)', 'logo', 'margin:0 auto')}
    <p style="font-family:var(--serif);font-style:italic;font-weight:300;font-size:17pt;color:rgba(239,230,214,.78);margin:.5in 0 0">Signed vintage costume jewellery · 1960s–1990s · every piece 1 of 1</p>
  </div>
  <div class="meta" style="display:flex;justify-content:space-between;color:rgba(239,230,214,.6);border-top:1px solid rgba(239,230,214,.18);padding-top:12px">
    <span class="vanta-sign">Prepared by <b style="color:var(--arena)">VANTA Creative Lab</b></span>
    <span class="vanta-sign">aramtajvintage.com · @vintagebijouxbyaramtaj</span>
  </div>
</div>""", chrome=False)

# ================================================================== 02 Contents (filled at the end)
page("", "Contents", "{{TOC}}")

# ================================================================== 03 Essence opener
page("full", "", f"""
<div class="opener"><img src="{{{{hero_wide}}}}" alt="" style="object-position:70% 40%"><div class="veil"></div>
 <div class="txt">
  <div class="big-n">01</div>
  <p class="eyebrow">Brand essence</p>
  <h1>The signature <em>is</em> the filter.</h1>
  <p class="kicker" style="margin-top:18px;color:rgba(239,230,214,.82)">Signed costume jewellery from the 1960s to the 1990s, chosen piece by piece in Europe, and sold one at a time.</p>
 </div>
 <div style="position:absolute;right:.85in;bottom:.5in" class="cap">Aram’s own photograph</div>
</div>""", chrome=False, sec=("01", "Brand essence", "Purpose, promise, values, personality"))

# ================================================================== 04 Purpose / promise / values
page("", "01 · Brand essence", f"""
<div style="display:grid;grid-template-columns:3.3in 1fr;gap:.55in;height:6.85in">
  <div style="display:flex;flex-direction:column;gap:14px">
    {box('aram', '4.7in', 'center 25%')}
    <p class="cap"><b>Aram Taj</b> · founder and curator · Monterrey, soon the USA</p>
    <p class="small" style="margin:0">Wording on this page is VANTA’s framing for Aram’s approval. Aram’s own lines always appear in quotation marks.</p>
  </div>
  <div>
    <p class="eyebrow">Why we exist</p>
    <h2>Jewellery with a <em>past</em>, chosen for its next life.</h2>
    <div class="cols-2" style="gap:30px;margin:6px 0 20px">
      <div><p class="mini-h">Purpose</p><p class="kicker" style="font-size:12.5pt">To find signed vintage pieces worth keeping and place each one with the woman who will wear it and remember it.</p></div>
      <div><p class="mini-h">Promise</p><p class="kicker" style="font-size:12.5pt">Every piece is real, signed where stated, honestly described and personally checked by Aram. There is only one of each.</p></div>
    </div>
    <p class="mini-h">Values</p>
    <ul class="rows tight">
      <li><span class="n">01</span><div><h4>Authenticity</h4><p>The mark on the back is the proof. We show it, name it and never guess.</p></div></li>
      <li><span class="n">02</span><div><h4>Rarity</h4><p>1 of 1. When a piece is sold it moves to the Archive; it is never restocked.</p></div></li>
      <li><span class="n">03</span><div><h4>Curation</h4><p>Few pieces, well chosen. Drops, not an endless catalogue.</p></div></li>
      <li><span class="n">04</span><div><h4>Warmth</h4><p>Bought from a person, not a warehouse: Aram answers every message herself.</p></div></li>
    </ul>
  </div>
</div>""")

# ================================================================== 05 Personality + 1 of 1
def slider(a, b, pos):
    return f'<div class="slider"><span>{a}</span><div class="track"><i class="dot" style="left:{pos}%"></i></div><span>{b}</span></div>'
page("", "01 · Brand essence", f"""
<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6in;height:6.85in">
  <div>
    <p class="eyebrow">Personality</p>
    <h2 class="sm">Where Aram Taj <em>sits</em></h2>
    <p class="small" style="margin:0 0 14px">The dot shows where the brand leans. Use it to check a caption, a photo or a post before it goes out.</p>
    <div style="border-top:1px solid var(--ink)">
      {slider('Classic', 'Trend-led', 14)}
      {slider('Warm', 'Cool', 18)}
      {slider('Quiet', 'Loud', 24)}
      {slider('Expert', 'Casual', 30)}
      {slider('Personal', 'Corporate', 10)}
      {slider('Editorial', 'Catalogue', 28)}
      {slider('Feminine', 'Neutral', 30)}
    </div>
    <p class="mini-h" style="margin-top:22px">In three words</p>
    <p style="font-family:var(--serif);font-size:24pt;font-weight:300;line-height:1.1;margin:0">Curated · <em style="color:var(--bronze)">intimate</em> · assured</p>
  </div>
  <div style="display:grid;grid-template-rows:1fr 1fr;gap:16px">
    <div style="background:var(--onyx);color:var(--marfil);padding:28px 30px;display:flex;flex-direction:column;justify-content:space-between">
      <p class="eyebrow" style="color:var(--arena);margin:0">Rule one</p>
      <p style="font-family:var(--serif);font-weight:300;font-size:58pt;line-height:.9;margin:0;color:var(--arena)">1 <em style="font-style:italic">of</em> 1</p>
      <p style="margin:0;font-size:9.2pt;color:rgba(239,230,214,.8)">Each piece exists once. Say it, show it with the badge, and let sold pieces live on in the Archive.</p>
    </div>
    <div style="background:var(--rouge);color:var(--marfil);padding:28px 30px;display:flex;flex-direction:column;justify-content:space-between">
      <p class="eyebrow" style="color:var(--arena);margin:0">Rule two</p>
      <p style="font-family:var(--serif);font-weight:300;font-size:34pt;line-height:1;margin:0">The signature <em style="color:var(--arena)">is</em> the filter.</p>
      <p style="margin:0;font-size:9.2pt;color:rgba(239,230,214,.85)">Designer first: in titles, in the shop filters, in every photo set (shot 03 is always the mark).</p>
    </div>
  </div>
</div>""")

# ================================================================== 06 Voice & tone
page("", "01 · Brand essence", f"""
<div class="hrow"><div><p class="eyebrow">Voice &amp; tone</p><h2>Speak like Aram: <em>warm</em>, precise, unhurried.</h2></div>
<p class="small">She writes as a collector talking to a friend. Short sentences. The designer’s name before the adjective. No pressure.</p></div>
<div style="display:grid;grid-template-columns:1fr 1fr 1.15fr;gap:.4in">
  <div><p class="mini-h">Do</p><ul class="plain do">
    <li>Lead with the designer and the decade</li>
    <li>Describe condition honestly, wear included</li>
    <li>Say “piece”, “signed”, “1 of 1”</li>
    <li>One idea per sentence; one emoji at most</li>
    <li>Invite: “Ask about this piece”</li>
    <li>Write prices as $185 USD</li>
  </ul></div>
  <div><p class="mini-h" style="color:var(--rouge)">Don’t</p><ul class="plain dont">
    <li>Shout: “LAST CHANCE!!!”, countdowns</li>
    <li>Say cheap, dupe, replica or “inspired by”</li>
    <li>Claim a designer without a mark</li>
    <li>Hashtag walls and emoji strings</li>
    <li>Pressure: “only today”, fake scarcity</li>
    <li>Slang that dates the brand</li>
  </ul></div>
  <div>
    <p class="mini-h">Aram’s own lines</p>
    <div style="border-top:1px solid var(--ink)">
      <p style="font-family:var(--serif);font-style:italic;font-weight:300;font-size:17pt;line-height:1.22;margin:12px 0 10px">“For the women who collect memories, not just jewellery.”</p>
      <p style="font-family:var(--serif);font-style:italic;font-weight:300;font-size:15pt;line-height:1.25;margin:0 0 10px;border-top:1px solid var(--line);padding-top:10px">“Every piece has a story.”</p>
      <p style="font-family:var(--serif);font-style:italic;font-weight:300;font-size:15pt;line-height:1.25;margin:0 0 10px;border-top:1px solid var(--line);padding-top:10px">“Some pieces are simply too special…”</p>
      <p style="font-family:var(--serif);font-style:italic;font-weight:300;font-size:15pt;line-height:1.25;margin:0;border-top:1px solid var(--line);padding-top:10px">“Christmas in vintage”</p>
    </div>
  </div>
</div>
<div style="margin-top:22px">
  <p class="mini-h">Neutral examples, in the house style</p>
  <table class="t"><tr><th style="width:18%">Moment</th><th>Write</th><th style="width:31%">Not</th></tr>
  <tr><td>New piece</td><td style="font-family:var(--serif);font-size:11.5pt">Givenchy, triple curb link collar. Signed. One available.</td><td class="small">Gorgeous gold necklace!! Grab it fast 🔥🔥</td></tr>
  <tr><td>Reserved</td><td style="font-family:var(--serif);font-size:11.5pt">Reserved. This piece is being closed on WhatsApp.</td><td class="small">SOLD OUT almost!!! DM now</td></tr>
  <tr><td>Sold</td><td style="font-family:var(--serif);font-size:11.5pt">Sold. Gone to its new home. Thank you.</td><td class="small">Another one gone, don’t miss the next 😱</td></tr>
  </table>
</div>""")

# ================================================================== 07 Logo hero (rouge)
page("rouge", "02 · Logo", f"""
<div style="height:6.9in;display:flex;flex-direction:column;justify-content:space-between">
  <div><div class="big-n" style="font-family:var(--serif);font-weight:300;font-size:80pt;line-height:.8;color:var(--arena)">02</div>
  <p class="eyebrow" style="margin-top:14px">Logo · primary lockup</p></div>
  <div style="text-align:center">{logo('7.2in', 'var(--marfil)', 'logo', 'margin:0 auto')}</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:30px;border-top:1px solid rgba(239,230,214,.25);padding-top:14px">
    <p style="margin:0;font-size:9pt"><span class="mini-h" style="display:block">Wordmark</span>“ARAM TAJ” set in Bodoni Moda, optical size 60, regular, tracked +120. High contrast, like an engraved hallmark.</p>
    <p style="margin:0;font-size:9pt"><span class="mini-h" style="display:block">Descriptor</span>“VINTAGE BIJOUX” in Jost regular, tracked +620, centred under the wordmark. It names the category.</p>
    <p style="margin:0;font-size:9pt"><span class="mini-h" style="display:block">Artwork</span>Both lines are converted to outlines. Never retype the logo: always use the supplied files.</p>
  </div>
</div>""", sec=("02", "Logo", "Lockups, construction, colourways, misuse"))

# ================================================================== 08 Lockup family + min sizes
page("", "02 · Logo", f"""
<div class="hrow"><div><p class="eyebrow">The family</p><h2>Three marks, <em>one</em> signature.</h2></div>
<p class="small">Choose by the space available. The smaller the space, the simpler the mark.</p></div>
<div style="display:grid;grid-template-columns:1.45fr 1.25fr .8fr;gap:12px">
  <div><div class="lockup-card" style="height:2.7in;background:var(--onyx)">{logo('78%', 'var(--arena)')}</div>
    <p class="mini-h" style="margin-top:12px">01 · Primary lockup</p><p style="font-size:9pt;margin:0">Website header on desktop, covers, packaging, stationery. First choice whenever it fits.</p></div>
  <div><div class="lockup-card" style="height:2.7in;background:var(--cream);border:1px solid var(--line)">{logo('80%', 'var(--ink)', 'wordmark')}</div>
    <p class="mini-h" style="margin-top:12px">02 · Wordmark</p><p style="font-size:9pt;margin:0">Narrow or small spaces: social posts, mobile header, labels, ribbon.</p></div>
  <div><div class="lockup-card" style="height:2.7in;background:var(--onyx)">{logo('52%', 'var(--arena)', 'iso')}</div>
    <p class="mini-h" style="margin-top:12px">03 · Isotipo</p><p style="font-size:9pt;margin:0">Aram’s original AT monogram. Avatar, favicon, seals, watermark.</p></div>
</div>
<div style="margin-top:22px;border-top:1px solid var(--ink);padding-top:12px">
  <p class="mini-h">Minimum sizes · shown at real size on screen (96 px = 1 in)</p>
  <div style="display:grid;grid-template-columns:2.9in 1.6in 1fr;gap:28px;align-items:end">
    <div>{logo('240px', 'var(--ink)')}<p class="cap"><b>Primary · 240 px</b> wide · print 50 mm</p></div>
    <div>{logo('90px', 'var(--ink)', 'wordmark')}<p class="cap"><b>Wordmark · 90 px</b> · print 20 mm</p></div>
    <div style="display:flex;gap:26px;align-items:flex-end">
      <div>{logo('32px', 'var(--ink)', 'iso')}<p class="cap"><b>Isotipo · 32 px</b> · print 8 mm</p></div>
      <p class="small" style="margin:0;max-width:2.4in">Below 240 px switch to the wordmark; below 90 px switch to the isotipo. Under 48 px use the isotipo on a solid square (the favicons are already drawn this way).</p>
    </div>
  </div>
</div>""")

# ================================================================== 09 Construction & clear space
X = 152.99  # cap height of A
VB = (1.86, -154.99, 1174.64, 264.37)
pad = X + 40
vx, vy, vw, vh = VB[0] - pad, VB[1] - pad, VB[2] + 2 * pad, VB[3] + 2 * pad
g = 'stroke="#7A5C24" stroke-width="1.6" fill="none"'
gd = 'stroke="#7A5C24" stroke-width="1.4" stroke-dasharray="7 6" fill="none"'
def lbl(x, y, t, anchor="middle", size=22):
    return f'<text x="{x}" y="{y}" font-family="Jost" font-size="{size}" letter-spacing="3" fill="#7A5C24" text-anchor="{anchor}">{t}</text>'
L, R, T, B = 3.86, 1174.5, -152.99, 107.38
construct = f"""
<svg viewBox="{vx:.1f} {vy:.1f} {vw:.1f} {vh:.1f}" style="width:100%;display:block">
 <rect x="{L - X}" y="{T - X}" width="{R - L + 2 * X}" height="{B - T + 2 * X}" fill="#EFE6D6"/>
 <rect x="{L}" y="{T}" width="{R - L}" height="{B - T}" fill="#F7F2E8"/>
 <rect x="{L - X}" y="{T - X}" width="{R - L + 2 * X}" height="{B - T + 2 * X}" {gd}/>
 <rect x="{L}" y="{T}" width="{R - L}" height="{B - T}" stroke="#D6CBB9" stroke-width="1.2" fill="none"/>
 <line x1="{L - X}" y1="0" x2="{R + X}" y2="0" {g} opacity=".5"/>
 <line x1="{L - X}" y1="{T}" x2="{R + X}" y2="{T}" {g} opacity=".5"/>
 <line x1="{L - X}" y1="74.9" x2="{R + X}" y2="74.9" {g} opacity=".5"/>
 <line x1="{L - X}" y1="{B}" x2="{R + X}" y2="{B}" {g} opacity=".5"/>
 <line x1="588.2" y1="{T - X}" x2="588.2" y2="{B + X}" {g} opacity=".35" stroke-dasharray="3 5"/>
 <use href="#at-logo" x="{VB[0]}" y="{VB[1]}" width="{VB[2]}" height="{VB[3]}" style="color:#1C1814"/>
 <!-- A in the clear-space corners -->
 <rect x="{L - X}" y="{T - X}" width="{X}" height="{X}" fill="rgba(122,92,36,.10)"/>
 <rect x="{R}" y="{B}" width="{X}" height="{X}" fill="rgba(122,92,36,.10)"/>
 {lbl(L - X / 2, T - X / 2 + 9, 'X', size=34)}{lbl(R + X / 2, B + X / 2 + 9, 'X', size=34)}
 <!-- dimension: cap height -->
 <line x1="{L - 22}" y1="{T}" x2="{L - 22}" y2="0" {g}/><line x1="{L - 30}" y1="{T}" x2="{L - 14}" y2="{T}" {g}/><line x1="{L - 30}" y1="0" x2="{L - 14}" y2="0" {g}/>
 {lbl(L - 40, -66, 'X', 'end', 30)}
 <!-- gap and descriptor -->
 <line x1="{R + 22}" y1="0" x2="{R + 22}" y2="74.9" {g}/><line x1="{R + 14}" y1="0" x2="{R + 30}" y2="0" {g}/><line x1="{R + 14}" y1="74.9" x2="{R + 30}" y2="74.9" {g}/>
 {lbl(R + 40, 46, '0.5 X', 'start', 24)}
 <line x1="{R + 22}" y1="74.9" x2="{R + 22}" y2="{B}" {g}/><line x1="{R + 14}" y1="{B}" x2="{R + 30}" y2="{B}" {g}/>
 {lbl(R + 40, 100, '0.2 X', 'start', 24)}
 <!-- descriptor width -->
 <line x1="325.8" y1="{B + 34}" x2="852.4" y2="{B + 34}" {g}/><line x1="325.8" y1="{B + 24}" x2="325.8" y2="{B + 44}" {g}/><line x1="852.4" y1="{B + 24}" x2="852.4" y2="{B + 44}" {g}/>
 {lbl(588.2, B + 76, 'DESCRIPTOR = 45% OF WORDMARK WIDTH', size=20)}
</svg>"""
iso_cs = f"""
<svg viewBox="-744 -744 4464.4 4260" style="width:100%;display:block">
 <rect x="-744" y="-744" width="4464.4" height="4260" fill="#100D0B"/>
 <rect x="0" y="0" width="2976.4" height="2772" stroke="#DAC293" stroke-width="10" stroke-dasharray="40 30" fill="none" opacity=".55"/>
 <use href="#at-iso" x="0" y="0" width="2976.4" height="2772" style="color:#DAC293"/>
 <line x1="-744" y1="1386" x2="0" y2="1386" stroke="#DAC293" stroke-width="10" opacity=".7"/>
 <text x="-372" y="1300" font-family="Jost" font-size="170" fill="#DAC293" text-anchor="middle" letter-spacing="10">25%</text>
</svg>"""
page("", "02 · Logo", f"""
<div class="hrow"><div><p class="eyebrow">Construction &amp; clear space</p><h2>Room to <em>breathe</em>.</h2></div>
<p class="small">X is the height of the capital A in “ARAM”. Keep at least X clear on every side of the logo: no text, edges or other marks inside the dashed line.</p></div>
<div style="display:grid;grid-template-columns:1fr 2.35in;gap:.45in;align-items:start">
  <div>{construct}
    <div style="display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--ink);margin-top:18px">
      <div style="padding:12px 12px 0 0"><span class="num" style="font-size:30pt;font-weight:300">X</span><p class="cap">Cap height of the A · the unit</p></div>
      <div style="padding:12px 12px 0 0"><span class="num" style="font-size:30pt;font-weight:300">7.7 X</span><p class="cap">Logo width</p></div>
      <div style="padding:12px 12px 0 0"><span class="num" style="font-size:30pt;font-weight:300">1.7 X</span><p class="cap">Logo height</p></div>
      <div style="padding:12px 0 0 0"><span class="num" style="font-size:30pt;font-weight:300">+120</span><p class="cap">Wordmark tracking · descriptor +620</p></div>
    </div>
  </div>
  <div>
    <div>{iso_cs}</div>
    <p class="cap"><b>Isotipo</b> · clear space 25% of its longest side, already built into the square files</p>
    <ul class="rows tight" style="margin-top:14px">
      <li><span class="n">01</span><div><p>Gap between the lines = 0.5 X</p></div></li>
      <li><span class="n">02</span><div><p>Descriptor cap height ≈ 0.2 X</p></div></li>
      <li><span class="n">03</span><div><p>Both lines share one centre axis</p></div></li>
    </ul>
  </div>
</div>""")

# ================================================================== 10 Colourways
cws = [("onyx", "arena", "Arena on Onyx", "Primary"), ("cream", "ink", "Ink on Cream", "Everyday light"),
       ("marfil", "rouge", "Rouge on Marfil", "Accent"), ("rouge", "marfil", "Marfil on Rouge", "Campaigns"),
       ("arena", "onyx", "Onyx on Arena", "Gold ground"), ("cognac", "marfil", "Marfil on Cognac", "Warm"),
       ("sand", "ink", "Ink on Sand", "Quiet"), (None, "marfil", "Marfil on photo", "Dark, calm area only")]
cells = []
for bg, fg, name, note in cws:
    bgcss = f"background:{HEX[bg]}" if bg else ""
    inner = (f'<img src="{{{{hero_tall}}}}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 8%">'
             f'<div style="position:absolute;inset:0;background:rgba(16,13,11,.35)"></div>') if not bg else ""
    col = HEX.get(fg, "#FFFFFF")
    lc = "rgba(239,230,214,.7)" if bg in (None, "onyx", "rouge", "cognac") else "var(--muted)"
    border = "border:1px solid var(--line);" if bg in ("cream", "marfil", "sand") else ""
    cells.append(f'<div class="lockup-card cw" style="{bgcss};{border}overflow:hidden">{inner}'
                 f'<svg class="logo" style="width:72%;color:{col};position:relative"><use href="#at-logo"/></svg>'
                 f'<span class="lbl" style="color:{lc}">{name}</span><span class="lbl r" style="color:{lc}">{note}</span></div>')
page("", "02 · Logo", f"""
<div class="hrow"><div><p class="eyebrow">Colourways</p><h2>Approved <em>combinations</em></h2></div>
<p class="small">The logo is always one flat colour from the palette. Arena on Onyx is the signature pairing; Ink on Cream is the everyday one.</p></div>
<div class="cw-grid">{''.join(cells)}</div>
<p class="small" style="margin-top:14px">Files: <code style="font-family:var(--sans);color:var(--bronze)">aramtaj-logo-{{arena|ink|marfil|rouge|white}}.svg</code> and the matching wordmark files. On photos use Marfil or White, only over a calm, dark area.</p>""")

# ================================================================== 11 Isotipo
sq = [("onyx", "arena", "Onyx · Arena", "Primary"), ("marfil", "onyx", "Marfil · Ink", ""), ("rouge", "marfil", "Rouge · Marfil", ""),
      ("cognac", "marfil", "Cognac · Marfil", ""), ("arena", "onyx", "Arena · Ink", "")]
sqs = "".join(f'<div><div class="iso-sq" style="background:{HEX[b]};{"border:1px solid var(--line);" if b == "marfil" else ""}">'
              f'<svg class="iso" style="color:{HEX[f]}"><use href="#at-iso"/></svg></div><p class="cap"><b>{n}</b> {t}</p></div>' for b, f, n, t in sq)
page("", "02 · Logo", f"""
<div style="display:grid;grid-template-columns:3.1in 1fr;gap:.5in;height:6.85in">
  <div style="background:var(--onyx);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px">
    {logo('1.9in', 'var(--arena)', 'iso')}
    <p class="eyebrow" style="color:var(--arena);margin:0">The monogram</p>
  </div>
  <div>
    <p class="eyebrow">Isotipo</p>
    <h2 class="sm">Aram’s <em>original</em> AT</h2>
    <p class="kicker" style="font-size:12.5pt;margin-bottom:16px">The interlaced A and T come from Aram’s own vector file. It is the mark that signs a piece: on the avatar, the seal, the favicon and as a watermark.</p>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px">{sqs}</div>
    <div class="cols-2" style="gap:26px;margin-top:18px">
      <div><p class="mini-h">Always</p><ul class="plain do"><li>Keep A and T interlaced exactly as drawn</li><li>Use a solid background below 48 px</li><li>Use the square files for avatars</li></ul></div>
      <div><p class="mini-h" style="color:var(--rouge)">Never</p><ul class="plain dont"><li>Separate, redraw or re-space the letters</li><li>Add a circle, frame or crown to it</li><li>Use it as a pattern at full contrast</li></ul></div>
    </div>
  </div>
</div>""")

# ================================================================== 12 Misuse
mis = [
    ('<svg viewBox="0 0 1174.64 264.37" preserveAspectRatio="none" style="width:2.2in;height:1.35in;color:var(--ink)"><use href="#at-logo" width="1174.64" height="264.37"/></svg>',
     "Don’t stretch or squash it"),
    (logo('2.6in', '#3D6FE0'), "Don’t recolour off-palette"),
    (logo('2.6in', 'var(--arena)', 'logo', 'filter:drop-shadow(5px 6px 3px rgba(16,13,11,.55))'), "Don’t add shadows, glows or bevels"),
    ('<div style="text-align:center"><p style="font-family:var(--sans);letter-spacing:.5em;font-size:9pt;margin:0 0 6px;color:var(--ink)">VINTAGE BIJOUX</p>'
     '<p style="font-family:Cormorant Garamond;font-size:32pt;font-weight:500;margin:0;letter-spacing:.02em;color:var(--ink)">Aram Taj</p></div>', "Don’t retype or rearrange it"),
    (logo('2.6in', 'transparent', 'logo', 'stroke:var(--ink);stroke-width:2.2'), "Don’t outline it"),
    (f'<img src="{{{{band}}}}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:30% 40%">'
     + '<svg class="logo" style="width:1.9in;color:var(--ink);position:relative"><use href="#at-logo"/></svg>', "Don’t place it on a busy photo"),
]
mcells = "".join(f'<div><div class="mis">{m}{x_svg()}</div><div class="mis-cap"><b>0{i + 1}</b><span>{c}</span></div></div>' for i, (m, c) in enumerate(mis))
page("", "02 · Logo", f"""
<div class="hrow"><div><p class="eyebrow">Misuse</p><h2>Please <em>don’t</em></h2></div>
<p class="small">The logo only works when it is left alone. If a layout needs one of these, the layout is what has to change.</p></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:22px 16px">{mcells}</div>""")

# ================================================================== 13 Colour opener: ratio bands
page("full", "", f"""
<div class="band-row">
  <div style="width:60%;background:var(--cream);padding:.7in .85in">
    <div class="big-n" style="font-family:var(--serif);font-weight:300;font-size:80pt;line-height:.8;color:var(--bronze)">03</div>
    <p class="eyebrow" style="margin-top:14px">Colour</p>
    <h1 style="font-size:46pt;max-width:4.6in">Warm ivory, deep onyx, a <em>thread</em> of gold.</h1>
    <p class="kicker" style="max-width:4.3in;margin-top:16px">These bands are the ratio: mostly light and calm, onyx for weight, arena as the signature, rouge in small doses.</p>
    <div class="lab"><div class="pct" style="color:var(--ink)">60</div><p class="cap"><b>Cream</b> · Marfil · Sand</p></div>
  </div>
  <div style="width:25%;background:var(--onyx);color:var(--marfil)"><div class="lab"><div class="pct" style="color:var(--marfil)">25</div><p class="cap" style="color:rgba(239,230,214,.6)"><b style="color:var(--marfil)">Onyx</b> · Ink</p></div></div>
  <div style="width:10%;background:var(--arena)"><span class="vl" style="color:var(--onyx)">10 · Arena · Bronze</span></div>
  <div style="width:5%;background:var(--rouge)"><span class="vl" style="color:var(--marfil)">5 · Rouge</span></div>
</div>""", chrome=False, sec=("03", "Colour", "Palette, ratios, contrast"))

# ================================================================== 14 Primaries
def spec_lines(k, light):
    h = HEX[k]; r, g_, b = rgb(h); c, m, y, kk = cmyk(h)
    return (f'<div class="spec"><b>HEX</b>{h}<br><b>RGB</b>{r} · {g_} · {b}<br><b>CMYK</b>{c} · {m} · {y} · {kk}</div>')
prim = [("cream", "var(--ink)"), ("onyx", "var(--marfil)"), ("arena", "var(--onyx)"), ("rouge", "var(--marfil)")]
pc = ""
for k, fg in prim:
    _, n, h, role, use = next(p for p in PALETTE if p[0] == k)
    bd = "border:1px solid var(--line);" if k == "cream" else ""
    pc += (f'<div style="background:{h};color:{fg};{bd}"><div><div class="nm">{n}</div><div class="role">{role}</div></div>'
           f'<div>{spec_lines(k, True)}<span class="spec"><span class="use">{use}</span></span></div></div>')
page("", "03 · Colour", f"""
<div class="hrow"><div><p class="eyebrow">Core palette</p><h2>The four that make it <em>Aram Taj</em></h2></div>
<p class="small">CMYK values are approximate conversions. Always ask the printer for a proof before a run.</p></div>
<div class="sw-big">{pc}</div>""")

# ================================================================== 15 Secondary & neutrals + ratio bar
sec_keys = ["ink", "marfil", "bronze", "cognac", "sand", "line", "muted"]
sc = ""
for k in sec_keys:
    _, n, h, role, use = next(p for p in PALETTE if p[0] == k)
    r, g_, b = rgb(h); c, m, y, kk = cmyk(h)
    light = lum(h) > .4
    sc += (f'<div><div class="chip" style="background:{h}"><span style="color:{"var(--ink)" if light else "var(--marfil)"}">{n}</span></div>'
           f'<span class="role-t">{role}</span><div class="spec" style="margin-top:2px"><b>HEX</b>{h}<br><b>RGB</b>{r} {g_} {b}<br><b>CMYK</b>{c} {m} {y} {kk}</div>'
           f'<p style="font-size:7.8pt;line-height:1.35;margin:6px 0 0;color:var(--muted)">{use}</p></div>')
page("", "03 · Colour", f"""
<div class="hrow"><div><p class="eyebrow">Supporting palette</p><h2>Text, <em>warmth</em>, structure</h2></div>
<p class="small">Rouge replaces the earlier velvet wine everywhere: one stronger red for SOLD, RESERVED and the season.</p></div>
<div class="sw-sm">{sc}</div>
<div style="margin-top:22px">
  <p class="mini-h">Usage ratio on any page, post or screen</p>
  <div class="ratio-bar">
    <div style="width:60%;background:var(--cream);display:flex;align-items:center;padding-left:12px" class="cap"><b>60 · Cream / Marfil / Sand</b></div>
    <div style="width:25%;background:var(--onyx);display:flex;align-items:center;padding-left:12px;color:var(--marfil)" class="cap"><b style="color:var(--marfil)">25 · Onyx / Ink</b></div>
    <div style="width:10%;background:var(--arena);display:flex;align-items:center;justify-content:center" class="cap"><b>10</b></div>
    <div style="width:5%;background:var(--rouge);display:flex;align-items:center;justify-content:center;color:var(--marfil)" class="cap"><b style="color:var(--marfil)">5</b></div>
  </div>
  <p class="small" style="margin-top:8px">Campaign pages (Christmas, launch) may flip to rouge or onyx as the main ground; the gold and the red still stay in small doses.</p>
</div>""")

# ================================================================== 16 Combos & contrast
combos = [("ink", "cream"), ("onyx", "marfil"), ("arena", "onyx"), ("marfil", "rouge"), ("bronze", "cream"), ("muted", "cream"),
          ("onyx", "arena"), ("marfil", "cognac"), ("rouge", "cream"), ("arena", "rouge"), ("arena", "cream"), ("line", "cream")]
cc = ""
for fg, bg in combos:
    r_ = contrast(HEX[fg], HEX[bg])
    if r_ >= 4.5: v = '<span class="pass">AA text</span>'
    elif r_ >= 3: v = '<span class="lg">AA large only</span>'
    else: v = '<span class="fail">Decoration only</span>'
    bd = "border-color:var(--line);" if bg in ("cream", "marfil") else ""
    cc += (f'<div><div class="combo" style="background:{HEX[bg]};color:{HEX[fg]};{bd}"><span class="aa">Aa <i>Bijoux</i></span>'
           f'<span class="meta">{NAME[fg]} on {NAME[bg]}</span></div>'
           f'<p class="combo-cap"><span class="v">{r_:.1f} : 1</span>{v}</p></div>')
page("", "03 · Colour", f"""
<div class="hrow"><div><p class="eyebrow">Combinations &amp; contrast</p><h2>Readable <em>first</em>, beautiful always</h2></div>
<p class="small">WCAG 2.1 contrast, computed from the HEX values. AA body text needs 4.5 : 1; large titles (24 px+, or 19 px bold) need 3 : 1.</p></div>
<div class="combo-grid">{cc}</div>
<div class="cols-3" style="margin-top:18px;gap:22px">
  <p class="note"><b>Body text</b> is Ink on Cream or Marfil on Onyx. Nothing else for long reading.</p>
  <p class="note"><b>Arena</b> is a dark-ground colour. On cream it is a line or a tint, never text.</p>
  <p class="note"><b>Line</b> is for hairlines only. Eyebrows on light grounds are Bronze.</p>
</div>""")

# ================================================================== 17 Typography families
page("", "04 · Typography", f"""
<div class="hrow"><div><p class="eyebrow">Typography</p><h2>Three typefaces, <em>three</em> jobs</h2></div>
<p class="small">All three are free under the SIL Open Font License and included in the kit. Never substitute Times, Arial or a script font.</p></div>
<div style="display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:.4in">
  <div class="fam"><p class="mini-h">Logo · Bodoni Moda</p>
    <div class="glyph bodoni">Aa</div>
    <div class="abc bodoni">ABCDEFGHIJKLM<br>NOPQRSTUVWXYZ</div>
    <p class="use">Reserved for the logo. Optionally a single very large display moment (a cover, a window sign) in capitals, tracked +120.</p></div>
  <div class="fam"><p class="mini-h">Titles · Cormorant Garamond</p>
    <div class="glyph" style="font-family:var(--serif);font-weight:300">Aa <em style="color:var(--bronze)">Aa</em></div>
    <div class="abc" style="font-family:var(--serif);font-size:17pt">Light 300 · Regular 400 · <em>Italic accent</em></div>
    <p class="use">Titles, piece names and quotes. Light or Regular, with one italic accent word per title. Never smaller than 20 px.</p></div>
  <div class="fam"><p class="mini-h">Interface &amp; text · Jost</p>
    <div class="glyph" style="font-family:var(--sans);font-weight:400">Aa</div>
    <div class="abc" style="font-family:var(--sans);font-size:12pt">Regular 400 · <b style="font-weight:500">Medium 500</b><br><span class="eb" style="font-size:8pt;color:var(--bronze)">Eyebrow · +300</span></div>
    <p class="use">Body copy, buttons, navigation, prices, eyebrows. Eyebrows are uppercase Medium, tracked +300.</p></div>
</div>""", sec=("04", "Typography", "Typefaces, scale, pairing"))

# ================================================================== 18 Scale + pairing
rows = [
    ("Display XL", "Hero · 48–104 px<br>Print 54–60 pt", '<span style="font-family:var(--serif);font-weight:300;font-size:54pt;line-height:1">Signed, <em style="color:var(--bronze)">sealed</em></span>'),
    ("Display LG", "Page titles · 44–80 px<br>Print 40–46 pt", '<span style="font-family:var(--serif);font-weight:300;font-size:38pt">The current <em style="color:var(--bronze)">Edit</em></span>'),
    ("Display MD", "Sections · 36–60 px<br>Print 30–34 pt", '<span style="font-family:var(--serif);font-weight:300;font-size:28pt">Shop by <em style="color:var(--bronze)">designer</em></span>'),
    ("Display SM", "Sub-sections · 28–36 px<br>Print 22–26 pt", '<span style="font-family:var(--serif);font-weight:400;font-size:21pt">Why <em style="color:var(--bronze)">Aram Taj</em></span>'),
    ("Piece name", "20–22 px · never < 20<br>Cormorant 400", '<span style="font-family:var(--serif);font-weight:400;font-size:16pt">Givenchy Triple Curb Link Collar Necklace</span>'),
    ("Eyebrow", "Jost 500 · 10.5–12 px<br>uppercase · +300", '<span class="eb" style="font-size:8pt;color:var(--bronze)">New in · Necklaces · 1 of 1</span>'),
    ("Body", "Jost 400 · 15–16 px<br>Print 10–10.5 pt · 1.6", '<span style="font-size:10.5pt">Gold-tone triple curb link collar, signed on the clasp. Chosen in Europe.</span>'),
    ("Price", "Jost 500 · tabular<br>always with USD", '<span style="font-size:11pt;font-weight:500;letter-spacing:.04em">$400 USD</span>'),
]
srows = "".join(f'<tr><td class="k">{k}</td><td class="m">{m}</td><td class="s">{s}</td></tr>' for k, m, s in rows)
page("", "04 · Typography", f"""
<div style="display:grid;grid-template-columns:1fr 2.35in;gap:.45in">
  <div><p class="eyebrow">Scale &amp; hierarchy</p>
    <table class="scale" style="border-top:1px solid var(--ink)">{srows}</table></div>
  <div style="padding-top:26px">
    <p class="mini-h">Pairing rules</p>
    <ul class="rows tight">
      <li><span class="n">01</span><div><p>Serif for what is <em>felt</em> (titles, names, quotes); sans for what is <em>read or tapped</em>.</p></div></li>
      <li><span class="n">02</span><div><p>One italic accent word per title, in Bronze on light or Arena on dark.</p></div></li>
      <li><span class="n">03</span><div><p>Eyebrow, then title, then text. Never two eyebrows in a row.</p></div></li>
      <li><span class="n">04</span><div><p>Titles in sentence case. Uppercase only for eyebrows, buttons and badges.</p></div></li>
      <li><span class="n">05</span><div><p>Titles are big and light (300). Bold is never used for Cormorant.</p></div></li>
      <li><span class="n">06</span><div><p>Line length 45–75 characters for body copy.</p></div></li>
    </ul>
  </div>
</div>""")

# ================================================================== 19 Graphic elements
page("", "05 · Graphic elements", f"""
<div class="hrow"><div><p class="eyebrow">Graphic elements</p><h2>Quiet, <em>precise</em> details</h2></div>
<p class="small">No cards, no drop shadows, no icons for decoration. Structure comes from fine lines, numbers and space.</p></div>
<div style="display:grid;grid-template-columns:1.2fr 1fr 1.25fr;gap:.4in">
  <div class="ge-cell">
    <p class="mini-h">01 · Hairline rules</p>
    <div style="border-top:1px solid var(--ink);margin:12px 0 6px"></div><p class="cap">1 px Ink · section start</p>
    <div style="border-top:1px solid var(--line);margin:10px 0 6px"></div><p class="cap">1 px Line · between rows</p>
    <div style="border-top:1px solid var(--bronze);width:1in;margin:10px 0 6px"></div><p class="cap">1 px Bronze · short accent</p>
    <p class="mini-h" style="margin-top:20px">02 · Numbered lists</p>
    <ul class="rows tight"><li><span class="n">01</span><div><h4>Signed</h4><p>The mark is shown in every set.</p></div></li>
    <li><span class="n">02</span><div><h4>Checked</h4><p>Condition described honestly.</p></div></li></ul>
  </div>
  <div class="ge-cell">
    <p class="mini-h">03 · The italic accent</p>
    <p style="font-family:var(--serif);font-weight:300;font-size:30pt;line-height:1.05;margin:8px 0 6px">Christmas in <em style="color:var(--bronze)">vintage</em></p>
    <p class="cap">One word, the emotional one</p>
    <p class="mini-h" style="margin-top:20px">04 · Badges</p>
    <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
      <div style="background:var(--onyx);padding:10px"><div class="badge-1of1">1 of 1</div></div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <span class="badge-rect" style="background:var(--rouge);color:var(--marfil)">Sold</span>
        <span class="badge-rect" style="background:var(--rouge);color:var(--marfil)">Reserved</span>
        <span class="badge-rect" style="border:1px solid var(--ink);color:var(--ink)">New</span>
      </div>
    </div>
    <p class="cap" style="margin-top:8px">Rouge = the piece is taken or being taken</p>
  </div>
  <div class="ge-cell">
    <p class="mini-h">05 · Arch frames</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div><div class="arch" style="height:3.5in"><img src="{{{{e021}}}}" alt="" style="object-position:34% 50%"></div><p class="cap">Single piece</p></div>
      <div><div class="arch" style="height:3.5in;border:1px solid var(--bronze);padding:6px;background:var(--cream)"><div class="arch" style="height:100%"><img src="{{{{n002_2}}}}" alt="" style="object-position:50% 30%"></div></div><p class="cap">Framed · hairline</p></div>
    </div>
    <p class="small" style="margin-top:8px">The arch recalls a jewellery-shop window. Use it for one image per layout, never a whole grid.</p>
  </div>
</div>""", sec=("05", "Graphic elements", "Rules, numbers, badges, arches"))

# ================================================================== 20 Photography principles
page("", "06 · Photography", f"""
<div style="display:grid;grid-template-columns:1fr 1.05fr;gap:.45in;height:6.85in">
  <div style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:10px">
    <div style="grid-row:span 2;position:relative">{box('s002', '100%', '50% 30%')}</div>
    {box('n004_2', '100%', '50% 50%')}
    {box('e021', '100%', '62% 50%')}
  </div>
  <div>
    <p class="eyebrow">Photography</p>
    <h2 class="sm">Daylight, linen, <em>skin</em>, and the piece in focus</h2>
    <ul class="rows tight" style="margin-top:8px">
      <li><span class="n">01</span><div><h4>Light</h4><p>Soft window light from the side. No flash, no ceiling lights, no ring light on metal.</p></div></li>
      <li><span class="n">02</span><div><h4>Grounds</h4><p>Cream paper, ivory silk or linen; rouge or onyx velvet in winter. One texture per photo.</p></div></li>
      <li><span class="n">03</span><div><h4>Colour</h4><p>Warm whites, true gold. Shadows soft and brown, never blue.</p></div></li>
      <li><span class="n">04</span><div><h4>Composition</h4><p>Centred, with air around the piece. 4:5 for the shop and the feed.</p></div></li>
      <li><span class="n">05</span><div><h4>Worn</h4><p>On Aram, natural skin, white blouse or black knit. Face can crop out.</p></div></li>
    </ul>
    <p class="cap" style="margin-top:12px"><b>All photos on this page</b> are Aram’s own: Elizabeth Taylor for Avon set · Mary McFadden for Franklin Mint knot necklace · St. John door knocker earrings</p>
  </div>
</div>""", sec=("06", "Photography", "Light, grounds, the six-shot system"))

# ================================================================== 21 Six shots + don'ts
def shot(n, key, title, how, pos="center", tag=None):
    return f'<div class="shot">{box(key, "1.9in", pos, tag=tag)}<span class="sn">{n}</span><p class="st">{title}</p><p class="sh">{how}</p></div>'
page("", "06 · Photography", f"""
<div class="hrow"><div><p class="eyebrow">The six-shot system</p><h2 class="sm">Six frames, <em>every</em> piece</h2></div>
<p class="small">Same order and file names every time: VB-E021-01.jpg … VB-E021-06.jpg.</p></div>
<div class="shots">
  {shot('01', 'e016', 'Hero, front', 'Centred on cream, 4:5. The shop image.')}
  {shot('02', 'n004_3', 'Angle', 'Three-quarter view on silk or linen.')}
  {shot('03', 'ai_macro', 'Signature', 'Macro of the mark. The proof.', tag='AI reference')}
  {shot('04', 'e021_det', 'Detail', 'Clasp, stones and any wear.')}
  {shot('05', 'ai_hand', 'Scale', 'In the hand or on the ear.', tag='AI reference')}
  {shot('06', 'hero_tall', 'Worn', 'On Aram, natural light.', '50% 25%')}
</div>
<div style="margin-top:18px;border-top:1px solid var(--ink);padding-top:12px;display:grid;grid-template-columns:1.25fr repeat(3,1fr);gap:14px;align-items:start">
  <div><p class="mini-h" style="color:var(--rouge)">Avoid</p><p style="font-size:9pt;margin:0">The same real photo, altered on purpose to show what goes wrong. If a photo looks like one of these, reshoot by the window.</p></div>
  <div><div class="mis" style="height:1.95in;border:0">{box('dont_cold', '100%')}{x_svg()}</div><p class="cap"><b>Cold, blue cast</b> · gold turns grey</p></div>
  <div><div class="mis" style="height:1.95in;border:0">{box('dont_flash', '100%')}{x_svg()}</div><p class="cap"><b>Flash, over-saturated</b> · fake glare</p></div>
  <div><div class="mis" style="height:1.95in;border:0">{box('dont_tilt', '100%')}{x_svg()}</div><p class="cap"><b>Tilted, cut-off crop</b> · no air</p></div>
</div>""")

# ================================================================== 22 Social 1
page("", "07 · Applications", f"""
<div class="hrow"><div><p class="eyebrow">Social templates</p><h2>A feed that reads like a <em>catalogue raisonné</em></h2></div>
<p class="small">Made in the Aram Taj Post Studio: 14 templates in post, square, story and Pinterest sizes. Demo photos shown; Aram swaps in her own.</p></div>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:14px">
  <div><img class="post" src="{{{{st_new_drop}}}}" alt=""><p class="cap"><b>New drop</b></p></div>
  <div><img class="post" src="{{{{st_piece_week}}}}" alt=""><p class="cap"><b>Piece of the week</b></p></div>
  <div><img class="post" src="{{{{st_christmas}}}}" alt=""><p class="cap"><b>Christmas in vintage</b></p></div>
  <div><img class="post" src="{{{{st_reserved}}}}" alt=""><p class="cap"><b>Reserved</b></p></div>
  <div><img class="post" src="{{{{st_manifesto}}}}" alt=""><p class="cap"><b>Manifesto</b></p></div>
</div>
<div class="cols-3" style="margin-top:20px;gap:22px">
  <p class="note">One eyebrow, one title with an italic accent, the wordmark small. Nothing more.</p>
  <p class="note">Grounds stay in the palette: onyx, cream, rouge for the season, arena for the Circle.</p>
  <p class="note">The designer’s name is the headline of every piece post.</p>
</div>""", sec=("07", "Applications", "Social, stationery, packaging, digital"))

# ================================================================== 23 Social 2 (studio)
page("", "07 · Applications", f"""
<div style="display:grid;grid-template-columns:1fr 1.55in 1.55in;gap:16px;align-items:start">
  <div>
    <p class="eyebrow">The Post Studio</p>
    <h2 class="sm" style="margin-bottom:12px">Brand-safe by <em>design</em></h2>
    <img src="{{{{studio_ui}}}}" alt="" style="width:100%;display:block;border:1px solid var(--line);box-shadow:0 10px 28px rgba(16,13,11,.14)">
    <p class="cap" style="margin-top:8px"><b>Aram-Taj-Post-Studio.html</b> · works offline · palette, logo and fonts built in · exports PNG/JPG at full size</p>
  </div>
  <div style="padding-top:.1in"><img class="post" src="{{{{st_story_ask}}}}" alt=""><p class="cap"><b>Story</b> · Ask about this piece</p></div>
  <div style="padding-top:.1in;display:flex;flex-direction:column;gap:10px">
    <div><img class="post" src="{{{{st_sold}}}}" alt=""><p class="cap"><b>Sold</b></p></div>
    <div><img class="post" src="{{{{st_usa}}}}" alt=""><p class="cap"><b>Moving to the USA</b></p></div>
  </div>
</div>""")

# ================================================================== Content in practice
_tiles = ["cp_01", "ci_09", "cp_02", "ci_03", "cp_04", "ci_08", "cp_06", "ci_10", "cp_07"]
_grid = "".join('<div><img src="{{' + k + '}}" alt=""></div>' for k in _tiles)
page("", "07 · Applications", f"""
<div style="display:grid;grid-template-columns:4.05in 1fr;gap:.45in;align-items:start">
  <div class="phone">
    <div class="ig-head"><div class="ig-av">{logo('.28in', 'var(--arena)', 'iso')}</div>
      <div><p style="margin:0;font-size:8pt;font-weight:500">vintagebijouxbyaramtaj</p><p style="margin:0;font-size:6.8pt;color:var(--muted)">Vintage Bijoux by Aram Taj · signed vintage, 1 of 1</p></div></div>
    <div class="ig-tag"><span class="tag-ai">AI mock-up from your piece</span></div>
    <div class="ig-grid">{_grid}</div>
  </div>
  <div>
    <p class="eyebrow">Content in practice</p>
    <h2 class="sm">Her real pieces, <em>styled</em> for the feed</h2>
    <p style="font-size:9.2pt">Every image on this spread starts from a photo of one of Aram’s own pieces (Ciner, St. John, Givenchy, Avon). The scene is generated around it, then the brand overlay is added. The piece itself stays exactly as it is.</p>
    <ul class="rows tight" style="margin-top:10px">
      <li><span class="n">01</span><div><h4>Rhythm</h4><p>Alternate a branded post with a clean image: the grid breathes, and the titles stand out.</p></div></li>
      <li><span class="n">02</span><div><h4>Colour blocks</h4><p>Rouge, cream and dark tiles in a loose diagonal. Never three rouge tiles in a row.</p></div></li>
      <li><span class="n">03</span><div><h4>Designer first</h4><p>Ciner, St. John, Givenchy: the name is the headline, the price is in USD.</p></div></li>
      <li><span class="n">04</span><div><h4>Honest labels</h4><p>AI scenes are labelled internally and always show the real piece, unaltered. The shop keeps Aram’s own photos.</p></div></li>
    </ul>
  </div>
</div>""")

page("", "07 · Applications", f"""
<div class="hrow"><div><p class="eyebrow">Content in practice · stories</p><h2 class="sm">Three frames, <em>one</em> action</h2></div>
<p class="small">Stories end in WhatsApp or the Circle. One eyebrow, one title with an italic accent, one button.</p></div>
<div style="display:grid;grid-template-columns:repeat(3,1.8in) 1fr;gap:.2in;align-items:start">
  <div><div class="story"><span class="tag-ai">AI mock-up from your piece</span><img src="{{{{cp_03}}}}" alt=""></div><p class="cap"><b>Claim it</b> · Avon Bold Scroll · WhatsApp</p></div>
  <div><div class="story"><span class="tag-ai">AI mock-up from your piece</span><img src="{{{{cp_05}}}}" alt=""></div><p class="cap"><b>Manifesto</b> · Aram’s own line</p></div>
  <div><div class="story"><span class="tag-ai">AI mock-up from your piece</span><img src="{{{{cp_08}}}}" alt=""></div><p class="cap"><b>Unboxing</b> · join the Circle</p></div>
  <div>
    <p class="mini-h">From piece to post</p>
    <div class="proc">
      <div>{box('e004', '1.55in')}<p class="cap"><b>01</b> Aram’s photo</p></div><span class="arr">›</span>
      <div>{box('ci_01', '1.55in', '60% 40%')}<p class="cap"><b>02</b> AI mock-up</p></div><span class="arr">›</span>
      <div>{box('cp_01', '1.55in', 'center 30%')}<p class="cap"><b>03</b> Branded post</p></div>
    </div>
    <ul class="rows tight" style="margin-top:14px">
      <li><span class="n">01</span><div><p>The piece is never redrawn: if the AI changes a stone, a clasp or the metal, the image is discarded.</p></div></li>
      <li><span class="n">02</span><div><p>Light and grounds follow the photography rules: warm daylight, cream, rouge velvet in winter.</p></div></li>
      <li><span class="n">03</span><div><p>Overlay type, logo and colours come from this book; files live in <b>07_contenido/posts</b>.</p></div></li>
    </ul>
  </div>
</div>""")

# ================================================================== 24 Stationery
fields = [("SKU", "VB-N001"), ("Title", "Givenchy Triple Curb Link Collar Necklace"), ("Designer · mark", "Givenchy"), ("Decade", ""),
          ("Category", "Necklaces"), ("Materials", ""), ("Measurements", ""), ("Condition", ""),
          ("Price", "$400 USD"), ("Status", "Available ○  Reserved ○  Sold ○"), ("Photos", "01 ○ 02 ○ 03 ○ 04 ○ 05 ○ 06 ○")]
frows = "".join(f'<div class="field"><span class="fn">{str(i + 1).zfill(2)}</span><span class="fl">{k}</span><span class="fv">{v}</span></div>' for i, (k, v) in enumerate(fields))
lines = "".join('<div style="border-bottom:1px solid var(--line);height:17px"></div>' for _ in range(12))
paper_foot = '<div style="position:absolute;left:.34in;right:.34in;bottom:.24in;border-top:1px solid var(--line);padding-top:5px;display:flex;justify-content:space-between;font-size:4.8pt;letter-spacing:.24em;text-transform:uppercase;color:var(--muted)"><span>aramtajvintage.com</span><span>@vintagebijouxbyaramtaj</span></div>'
watermark = '<svg class="iso" style="position:absolute;right:-.3in;bottom:.4in;width:2in;color:var(--line);opacity:.45"><use href="#at-iso"/></svg>'
page("sand", "07 · Applications", f"""
<div style="display:grid;grid-template-columns:2.35in 1fr;gap:.4in;align-items:start">
  <div>
    <p class="eyebrow">Stationery</p>
    <h2 class="sm">Paper that <em>feels</em> like the pieces</h2>
    <p style="font-size:9.2pt">Letterhead and piece record share one system: centred logo, a hairline, the isotipo as a soft watermark and the contact line in the footer.</p>
    <ul class="rows tight" style="margin-top:12px">
      <li><span class="n">01</span><div><h4>Paper</h4><p>Uncoated ivory, 120 g for letters, 300 g for cards.</p></div></li>
      <li><span class="n">02</span><div><h4>Ink</h4><p>Ink text; logo in Ink or foil in gold.</p></div></li>
      <li><span class="n">03</span><div><h4>Files</h4><p>Editable .docx and PDF, fonts included.</p></div></li>
    </ul>
  </div>
  <div style="position:relative;height:6.75in">
    <div style="position:absolute;left:0;top:0;width:3.9in">
     <div class="paper" style="height:5.05in;padding:.34in .36in">
      {watermark}
      <div style="text-align:center">{logo('1.45in', 'var(--ink)', 'logo', 'margin:0 auto')}</div>
      <div style="border-top:1px solid var(--line);margin:.18in 0 .16in"></div>
      <p style="font-size:5.4pt;letter-spacing:.24em;text-transform:uppercase;color:var(--muted);margin:0 0 3px">Date</p>
      <p style="font-size:5.4pt;letter-spacing:.24em;text-transform:uppercase;color:var(--muted);margin:0 0 6px">To</p>
      {lines}
      <p style="font-family:var(--serif);font-style:italic;font-size:10pt;margin:14px 0 0">With love,<br>Aram Taj</p>
      {paper_foot}
     </div><p class="cap"><b>Letterhead</b> · US Letter</p></div>
    <div style="position:absolute;left:3.05in;top:.75in;width:3.9in">
     <div class="paper" style="height:5.05in;padding:.34in .36in">
      {watermark}
      <div style="text-align:center">{logo('1.45in', 'var(--ink)', 'logo', 'margin:0 auto')}</div>
      <div style="border-top:1px solid var(--line);margin:.18in 0 .12in"></div>
      <p style="font-size:5.2pt;letter-spacing:.26em;text-transform:uppercase;color:var(--bronze);margin:0;font-weight:500">Piece record</p>
      <p style="font-family:var(--serif);font-size:14pt;font-weight:300;margin:0 0 5px">One piece, <em style="color:var(--bronze)">one story</em></p>
      {frows}
      {paper_foot}
     </div><p class="cap"><b>Piece record</b> · a real catalogue piece; blanks wait for Aram</p></div>
  </div>
</div>""")

# ================================================================== 25 Packaging (concept)
tissue = "".join(f'<svg class="iso" style="width:.32in;color:var(--line);position:absolute;left:{(i % 6) * .5 + (.25 if (i // 6) % 2 else 0)}in;top:{(i // 6) * .42 + .1}in"><use href="#at-iso"/></svg>' for i in range(42))
page("", "07 · Applications", f"""
<div class="hrow"><div><p class="eyebrow">Packaging · concept</p><h2 class="sm">The unboxing is the <em>last</em> photograph</h2></div>
<p class="small">A proposal for discussion, drawn as simple vectors: nothing here has been produced yet. Sizes and suppliers to confirm with Aram.</p></div>
<div style="display:grid;grid-template-columns:2.85in 1fr 1fr;gap:.3in;align-items:start">
  <div>
    <div style="height:3.3in;background:var(--onyx);position:relative;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 34px rgba(16,13,11,.22)">
      <div style="position:absolute;top:0;bottom:0;left:50%;width:.34in;margin-left:-.17in;background:var(--rouge)"></div>
      <div style="position:absolute;left:0;right:0;top:50%;height:.34in;margin-top:-.17in;background:var(--rouge)"></div>
      <div style="position:relative;width:.95in;height:.95in;border-radius:50%;background:var(--rouge);border:1px solid var(--arena);display:flex;align-items:center;justify-content:center">{logo('.5in', 'var(--arena)', 'iso')}</div>
    </div>
    <p class="cap"><b>Box lid</b> · onyx board, rouge ribbon, arena seal</p>
    <div style="height:.42in;background:var(--rouge);margin-top:14px;display:flex;align-items:center;gap:.3in;overflow:hidden;padding-left:.15in">
      {''.join(logo('1.05in', 'var(--marfil)', 'wordmark', 'flex:none') for _ in range(3))}
    </div>
    <p class="cap"><b>Ribbon</b> · rouge grosgrain, wordmark in marfil</p>
  </div>
  <div>
    <div style="height:2.5in;background:var(--cream);border:1px solid var(--line);box-shadow:0 10px 26px rgba(16,13,11,.14);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:16px">
      {logo('.32in', 'var(--bronze)', 'iso')}
      <p style="font-family:var(--serif);font-style:italic;font-weight:300;font-size:17pt;line-height:1.2;margin:12px 0 8px">“Every piece has a story.”</p>
      <p class="eb" style="font-size:5.6pt;color:var(--muted);margin:0">This one is now yours</p>
    </div>
    <p class="cap"><b>Note card</b> · A6, handwritten on the back by Aram</p>
    <div style="height:2in;margin-top:14px;background:var(--onyx);display:flex;align-items:center;justify-content:center;gap:24px">
      <div style="width:1.15in;height:1.15in;border-radius:50%;background:var(--arena);display:flex;align-items:center;justify-content:center">{logo('.55in', 'var(--onyx)', 'iso')}</div>
      <div style="width:1.15in;height:1.15in;border-radius:50%;background:var(--rouge);display:flex;align-items:center;justify-content:center">{logo('.55in', 'var(--marfil)', 'iso')}</div>
    </div>
    <p class="cap"><b>Seals</b> · round stickers, 40 mm</p>
  </div>
  <div>
    <div style="height:2.5in;background:var(--marfil);position:relative;overflow:hidden;border:1px solid var(--line)">{tissue}</div>
    <p class="cap"><b>Tissue</b> · marfil with a tone-on-tone isotipo</p>
    <div style="height:2in;margin-top:14px;background:var(--cognac);display:flex;align-items:center;justify-content:center;position:relative">
      <div style="width:1.25in;height:1.35in;background:rgba(16,13,11,.18);border-radius:.62in .62in .12in .12in;display:flex;align-items:flex-end;justify-content:center;padding-bottom:.18in">{logo('.8in', 'var(--arena)', 'wordmark')}</div>
    </div>
    <p class="cap"><b>Pouch</b> · cognac suede, arena print</p>
  </div>
</div>""")

# ================================================================== 26 Digital
page("", "07 · Applications", f"""
<div style="display:grid;grid-template-columns:5.3in 1fr;gap:.45in;align-items:start">
  <div class="browser">
    <div class="bar"><i></i><i></i><i></i><span>aramtajvintage.com</span></div>
    <div class="annc">Now available via WhatsApp · Launching in the USA soon · Join the list</div>
    <div style="position:relative;height:2.9in;overflow:hidden">
      <img src="{{{{hero_wide}}}}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 40%">
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(16,13,11,.75),rgba(16,13,11,0) 70%)"></div>
      <div style="position:absolute;left:18px;right:18px;top:12px;display:flex;justify-content:space-between;align-items:center;color:var(--marfil);font-size:5.6pt;letter-spacing:.24em;text-transform:uppercase">
        <span>Shop · Designers · About</span>{logo('1in', 'var(--arena)', 'wordmark')}<span>USD · EN</span></div>
      <div style="position:absolute;left:22px;bottom:22px;color:var(--marfil)">
        <p class="eb" style="font-size:5.6pt;color:var(--arena);margin:0 0 6px">New in</p>
        <p style="font-family:var(--serif);font-weight:300;font-size:26pt;line-height:1;margin:0 0 12px">The current <em style="color:var(--arena)">Edit</em></p>
        <span class="btn" style="background:var(--arena);color:var(--ink);padding:7px 12px;font-size:5.6pt">Shop the edit</span>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:14px 18px 16px">
      <div>{box('e021', '1.45in')}<p style="font-size:5.4pt;color:var(--bronze);margin:5px 0 1px;letter-spacing:.2em">01</p><p style="font-family:var(--serif);font-size:8pt;line-height:1.15;margin:0">St. John Door Knocker Clip Earrings</p><p style="font-size:6.4pt;margin:2px 0 0;font-weight:500">$185 USD</p></div>
      <div>{box('n001', '1.45in')}<p style="font-size:5.4pt;color:var(--bronze);margin:5px 0 1px;letter-spacing:.2em">02</p><p style="font-family:var(--serif);font-size:8pt;line-height:1.15;margin:0">Givenchy Triple Curb Link Collar</p><p style="font-size:6.4pt;margin:2px 0 0;font-weight:500">$400 USD</p></div>
      <div>{box('e004', '1.45in')}<p style="font-size:5.4pt;color:var(--bronze);margin:5px 0 1px;letter-spacing:.2em">03</p><p style="font-family:var(--serif);font-size:8pt;line-height:1.15;margin:0">Ciner Faux Lapis Cabochon Clip Earrings</p><p style="font-size:6.4pt;margin:2px 0 0;font-weight:500">$155 USD</p></div>
    </div>
  </div>
  <div>
    <p class="eyebrow">Digital</p>
    <h2 class="sm">aramtajvintage.com</h2>
    <p style="font-size:9pt">Cream page, onyx bands, arena on dark. Every piece has one action: “Ask about this piece”, which opens WhatsApp.</p>
    <p class="mini-h" style="margin-top:14px">Buttons</p>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px">
      <span class="btn" style="background:var(--ink);color:var(--cream)">Ask about this piece</span>
      <span class="btn" style="border:1px solid var(--ink);color:var(--ink);padding:10px 17px 9px 19px">View piece</span>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;background:var(--onyx);padding:10px">
      <span class="btn" style="background:var(--arena);color:var(--ink)">Join the list</span>
      <span class="btn" style="border:1px solid rgba(239,230,214,.5);color:var(--marfil);padding:10px 17px 9px 19px">Our story</span>
    </div>
    <p class="cap">Ink sweeps to bronze on hover · Arena sweeps to cream</p>
    <table class="t" style="margin-top:12px;font-size:8.2pt">
      <tr><th>Element</th><th>Spec</th></tr>
      <tr><td>Page / text</td><td>Cream #F2EDE2 · Ink #1C1814</td></tr>
      <tr><td>Bands, footer</td><td>Onyx #100D0B · Marfil text</td></tr>
      <tr><td>Badges</td><td>Rouge #8C0F24 · Marfil</td></tr>
      <tr><td>Favicon</td><td>Isotipo, Arena on Onyx</td></tr>
      <tr><td>Touch targets</td><td>40–44 px; text ≥ 13 px</td></tr>
    </table>
  </div>
</div>""")

# ================================================================== 27 Assets & files
files = [
    ("Primary logo", "01_logo/svg/aramtaj-logo-{arena|ink|marfil|rouge|white}.svg", "SVG · PNG 480 / 1920 px", "Everything; SVG for print and web"),
    ("Logo, code version", "01_logo/svg/aramtaj-logo.svg", "SVG, currentColor", "Website and apps"),
    ("Wordmark", "01_logo/svg/aramtaj-wordmark-*.svg", "SVG · PNG 480 / 1920 px", "Small or narrow spaces"),
    ("Isotipo", "02_isotipo/svg/aramtaj-isotipo-{arena|ink|marfil|white}.svg", "SVG · PNG 120–1920 px", "Seals, watermark"),
    ("Isotipo squares", "02_isotipo/svg/aramtaj-isotipo-square-*.svg", "SVG · PNG 64–2048 px", "Avatars, app icons"),
    ("Web icons", "02_isotipo/icons/", "ICO · PNG 16–512 px", "Favicon, home screen"),
    ("Profile pictures", "02_isotipo/social/", "PNG 1080 px", "Instagram, WhatsApp"),
    ("Fonts", "03_fonts/{Bodoni Moda|Cormorant Garamond|Jost}/", "TTF + OFL licence", "Install on any computer"),
    ("Palette", "04_colour/palette.txt · palette.css", "TXT · CSS", "Designers, printers, web"),
    ("Post Studio", "04_post-studio/Aram-Taj-Post-Studio.html", "HTML, offline", "Instagram, WhatsApp, Pinterest"),
    ("Stationery", "05_papeleria/", "DOCX · PDF", "Letters, piece records"),
    ("Finished content", "07_contenido/posts/", "JPG 1080 px", "Ready-to-post feed and stories"),
]
frows2 = "".join(f'<tr><td style="width:17%"><b style="font-weight:500">{a}</b></td><td><code>{b}</code></td><td style="width:20%">{c}</td><td style="width:24%" class="small">{d}</td></tr>' for a, b, c, d in files)
page("", "08 · Assets", f"""
<div class="hrow"><div><p class="eyebrow">Assets &amp; files</p><h2 class="sm">Everything, in <em>one</em> place</h2></div>
<p class="small">The brand kit sits in the folder <b>kit/</b> next to this book. Paths 01–04 are inside the kit; the Post Studio and stationery live in their own deliverable folders.</p></div>
<table class="t files"><tr><th>Asset</th><th>Where</th><th>Formats</th><th>Use for</th></tr>{frows2}</table>
<div class="cols-3" style="margin-top:16px;gap:22px">
  <p class="note"><b>SVG</b> for anything printed or scaled; <b>PNG</b> for quick posts and documents.</p>
  <p class="note">Never screenshot the logo. Always take it from the kit.</p>
  <p class="note">Questions or new formats: VANTA Creative Lab prepares them from the masters.</p>
</div>""", sec=("08", "Assets & files", "Where every file lives"))

# ================================================================== 28 Closing
page("dark full", "", f"""
<div style="height:8.5in;display:grid;grid-template-columns:1fr 3.6in">
  <div style="padding:.85in .85in .6in;display:flex;flex-direction:column;justify-content:space-between">
    {logo('.6in', 'var(--arena)', 'iso')}
    <div>
      <p class="eyebrow">In Aram’s words</p>
      <p style="font-family:var(--serif);font-weight:300;font-size:36pt;line-height:1.1;margin:0 0 14px">“For the women who collect memories, <em style="color:var(--arena)">not just jewellery</em>.”</p>
      <p class="small">— Aram Taj</p>
    </div>
    <div>
      {logo('2.8in', 'var(--arena)')}
      <div style="display:flex;justify-content:space-between;margin-top:26px;border-top:1px solid rgba(239,230,214,.18);padding-top:12px;color:rgba(239,230,214,.6)">
        <span class="vanta-sign">Brand Book prepared by <b style="color:var(--arena)">VANTA Creative Lab</b></span><span class="vanta-sign">Edition 01 · November 2026</span>
      </div>
    </div>
  </div>
  <div style="position:relative"><img src="{{{{aram}}}}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%"></div>
</div>""", chrome=False)

# ------------------------------------------------------------------ contents
toc = "".join(f'<li><span class="n">{n}</span><span class="t">{t}<small>{s}</small></span><span class="p">{str(p).zfill(2)}</span></li>' for n, t, s, p in sections)
TOC = f"""
<div style="display:grid;grid-template-columns:2.6in 1fr;gap:.6in;height:6.85in">
  <div style="display:flex;flex-direction:column;justify-content:space-between">
    <div><p class="eyebrow">Contents</p><h1 style="font-size:50pt">The <em>book</em></h1></div>
    {box('e026_2', '3.9in', '50% 30%')}
  </div>
  <div style="padding-top:.15in">
    <p class="kicker" style="max-width:5.6in;margin-bottom:22px">Everything that makes Aram Taj recognisable, in one place: what the brand stands for, how it speaks, and how the logo, colour, type and photographs work together.</p>
    <ul class="toc">{toc}</ul>
  </div>
</div>"""
pages[1] = pages[1].replace("{{TOC}}", TOC)

# ------------------------------------------------------------------ write HTML
check_js = r"""<script>
window.addEventListener('load',()=>setTimeout(()=>{const out=[];document.querySelectorAll('.page').forEach((p,i)=>{
 const r=p.getBoundingClientRect(); if(r.height>816.5) out.push((i+1)+': page height '+Math.round(r.height));
 if(p.classList.contains('full')) return; const lim=r.bottom-0.55*96;
 p.querySelectorAll('*').forEach(e=>{ if(e.closest('.run-foot')) return; const b=e.getBoundingClientRect(); if(b.height>0 && b.bottom>lim+0.5) out.push((i+1)+': '+e.tagName+'.'+e.className+' '+Math.round(b.bottom-lim)); });
 if(p.scrollWidth>p.clientWidth+1) out.push((i+1)+': horizontal overflow'); });
 const pre=document.createElement('pre');pre.id='OVF';pre.className='no-print';pre.textContent=out.join('\n')||'OK';document.body.appendChild(pre);},800));
</script>"""
html = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>Aram Taj Brand Book</title>'
        '<style>' + FONTS + BASE_CSS + EXTRA_CSS + '</style></head><body>' + SYMBOLS + "\n".join(pages)
        + (check_js if "--check" in sys.argv else "") + '</body></html>')
head_part, body_part = html.split("<body>", 1)
body_part = re.sub(r">[^<]+<", lambda m: re.sub(r"(?<=[A-Za-z0-9])'(?=[A-Za-z])", "’", m.group(0)), body_part)
html = head_part + "<body>" + body_part
for k, v in IMG.items():
    html = html.replace("{{" + k + "}}", v)
left = re.findall(r"\{\{[a-z_0-9]+\}\}", html)
assert not left, left
out = HERE / ("_check.html" if "--check" in sys.argv else "Aram-Taj-Brand-Book.html")
out.write_text(html, encoding="utf-8")
print("pages:", len(pages), "size KB:", len(html) // 1024, "->", out.name)

# ------------------------------------------------------------------ kit
def build_kit():
    import pymupdf
    K = HERE / "kit"
    if K.exists(): shutil.rmtree(K)
    # 01 logo
    shutil.copytree(LOGO2 / "svg", K / "01_logo/svg"); shutil.copytree(LOGO2 / "png", K / "01_logo/png")
    # 02 isotipo (velvet squares replaced by rouge #8C0F24)
    for sub in ("svg", "png", "icons", "social"):
        shutil.copytree(ISO / sub, K / "02_isotipo" / sub, ignore=shutil.ignore_patterns("*velvet*"))
    src = (ISO / "svg/aramtaj-isotipo-square-velvet-marfil.svg").read_text(encoding="utf-8")
    rouge_svg = re.sub("#6B1F2A", "#8C0F24", src, flags=re.I)
    (K / "02_isotipo/svg/aramtaj-isotipo-square-rouge-marfil.svg").write_text(rouge_svg, encoding="utf-8")
    pd = K / "02_isotipo/png/aramtaj-isotipo-square-rouge-marfil"; pd.mkdir(parents=True)
    doc = pymupdf.open(stream=rouge_svg.encode(), filetype="svg"); pg = doc[0]
    for w in (64, 128, 256, 512, 1024, 2048):
        z = w / pg.rect.width; pg.get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=False).save(pd / f"aramtaj-isotipo-square-rouge-marfil-{w}.png")
    # 03 fonts
    F = K / "03_fonts"
    (F / "Bodoni Moda").mkdir(parents=True); shutil.copy(LOGO2 / "src/BodoniModa-VF.ttf", F / "Bodoni Moda/BodoniModa-VariableFont.ttf")
    shutil.copy(LOGO2 / "src/OFL-BodoniModa.txt", F / "Bodoni Moda/OFL.txt")
    (F / "Jost").mkdir(); (F / "Cormorant Garamond").mkdir()
    for f in ("Jost-Variable.ttf", "Jost-Italic-Variable.ttf"): shutil.copy(FONTS_DIR / f, F / "Jost" / f)
    for f in ("CormorantGaramond-Variable.ttf", "CormorantGaramond-Italic-Variable.ttf"): shutil.copy(FONTS_DIR / f, F / "Cormorant Garamond" / f)
    ofl = (FONTS_DIR / "LICENCIA-OFL.txt").read_text(encoding="utf-8")
    shutil.copy(FONTS_DIR / "LICENCIA-OFL.txt", F / "Jost/OFL.txt")
    (F / "Cormorant Garamond/OFL.txt").write_text(ofl.replace(
        "Copyright 2020 The Jost Project Authors (https://github.com/indestructible-type)",
        "Copyright 2015 The Cormorant Project Authors (https://github.com/CatharsisFonts/Cormorant)"), encoding="utf-8")
    # 04 colour
    C = K / "04_colour"; C.mkdir()
    txt = ["ARAM TAJ · BRAND PALETTE (Edition 01, November 2026) · VANTA Creative Lab",
           "CMYK values are approximate conversions: request a printed proof.", "",
           f"{'Name':<8}{'Role':<11}{'HEX':<10}{'RGB':<16}{'CMYK':<18}Use"]
    css = ["/* Aram Taj · brand palette · Edition 01 · VANTA Creative Lab */", ":root {"]
    for k, n, h, role, use in PALETTE:
        r, g_, b = rgb(h); c, m, y, kk = cmyk(h)
        txt.append(f"{n:<8}{role:<11}{h:<10}{f'{r} {g_} {b}':<16}{f'{c} {m} {y} {kk}':<18}{use}")
        css.append(f"  --{k}: {h}; /* {role} · {use} */")
    txt += ["", "Usage ratio: 60 Cream/Marfil/Sand · 25 Onyx/Ink · 10 Arena/Bronze · 5 Rouge",
            "Body text: Ink on Cream, or Marfil on Onyx. Arena is for dark grounds only."]
    css += ["", "  --font-logo: \"Bodoni Moda\", serif;      /* logo only */",
            "  --font-serif: \"Cormorant Garamond\", serif; /* titles, piece names; never < 20px */",
            "  --font-sans: \"Jost\", sans-serif;           /* UI, body, eyebrows, prices */", "}"]
    (C / "palette.txt").write_text("\n".join(txt) + "\n", encoding="utf-8")
    (C / "palette.css").write_text("\n".join(css) + "\n", encoding="utf-8")
    (K / "README.txt").write_text(
        "ARAM TAJ · BRAND KIT · Edition 01 · November 2026 · prepared by VANTA Creative Lab\n\n"
        "01_logo     Primary logo (ARAM TAJ / VINTAGE BIJOUX) and wordmark. SVG (vector) + PNG (transparent).\n"
        "            Full logo min 240 px wide; below that use the wordmark; below ~90 px use the isotipo.\n"
        "02_isotipo  Aram's AT monogram: SVG, PNG, square avatars, web icons, profile pictures.\n"
        "            Primary: arena on onyx. Clear space 25% (built into the square files).\n"
        "03_fonts    Bodoni Moda (logo only), Cormorant Garamond (titles), Jost (text). SIL Open Font License.\n"
        "04_colour   palette.txt (HEX / RGB / CMYK) and palette.css.\n\n"
        "See Aram-Taj-Brand-Book.pdf for all the rules.\n", encoding="utf-8")
    print("kit files:", sum(1 for _ in K.rglob("*") if _.is_file()))

if "--check" not in sys.argv:
    build_kit()
