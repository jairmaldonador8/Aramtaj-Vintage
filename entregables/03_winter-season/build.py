# Builds Aram-Taj-Winter-Season-Strategy.html — v2 (visual edition, rouge brand update).
# Self-contained: shared CSS + symbols re-read at build time, embedded OFL fonts, images as CSS backgrounds.
# Usage: python build.py   then   bash ../_shared/pdf.sh Aram-Taj-Winter-Season-Strategy.html Aram-Taj-Winter-Season-Strategy.pdf
import base64, io, math, pathlib, re, datetime as dt
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
REPO = ROOT.parent
IA = ROOT / "_assets/contenido-ia"
POSTS = ROOT / "07_contenido/posts"

# ---------------------------------------------------------------- images (CSS classes, embedded once)
def b64(path, maxside, q=80):
    im = Image.open(path).convert("RGB")
    im.thumbnail((maxside, maxside), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

IMAGES = {  # key: (path, maxside)
    "hero": (REPO / "public/editorial/hero-tall.jpg", 1300),
    "band": (REPO / "public/editorial/edit-band.jpg", 1200),
    "aram": (REPO / "public/editorial/aram.jpg", 1100),
    "lapisVel": (IA / "02-lapis-terciopelo-navidad.jpg", 1120),
    "givVel": (IA / "08-givenchy-terciopelo-navidad.jpg", 1000),
    "pearlBox": (IA / "09-perlas-caja-regalo.jpg", 900),
    "pearlFlat": (IA / "10-perlas-flatlay-navidad.jpg", 900),
    "trio": (IA / "11-gift-guide-trio.jpg", 1120),
    "unbox": (IA / "12-givenchy-unboxing-reel.jpg", 900),
    "lapisEar": (IA / "01-lapis-oreja-post.jpg", 900),
    "carnHand": (IA / "03-carneola-mano-post.jpg", 800),
    "carnStory": (IA / "04-carneola-story.jpg", 900),
    "stjBooks": (IA / "05-stjohn-libros-post.jpg", 900),
    "stjProfile": (IA / "06-stjohn-perfil-story.jpg", 1000),
    "givShirt": (IA / "07-givenchy-camisa-post.jpg", 800),
    "p01": (POSTS / "01-post-just-in-ciner.jpg", 700),
    "p02": (POSTS / "02-post-christmas-in-vintage.jpg", 800),
    "p03": (POSTS / "03-story-claim-avon.jpg", 700),
    "p04": (POSTS / "04-post-piece-of-the-week-stjohn.jpg", 700),
    "p05": (POSTS / "05-story-manifesto.jpg", 700),
    "p06": (POSTS / "06-post-givenchy-collar.jpg", 700),
    "p07": (POSTS / "07-post-gift-guide.jpg", 900),
    "p08": (POSTS / "08-story-unboxing-circle.jpg", 700),
}
IMG_CSS = "".join('.im-%s{background-image:url(%s)}' % (k, b64(p, m)) for k, (p, m) in IMAGES.items())
REAL = {"hero", "band", "aram"}

def pic(key, h=None, pos="50% 50%", cls="", style="", tag=True, alt=""):
    st = "background-position:%s;" % pos + (("height:%s;" % h) if h else "") + style
    t = ""
    if tag and key not in REAL:
        t = '<span class="tag-ai fig-tag">AI mock-up from your piece</span>'
    return '<div class="pic im-%s %s" role="img" aria-label="%s" style="%s">%s</div>' % (key, cls, alt, st, t)

# ---------------------------------------------------------------- shared brand files (re-read every build)
BASE_CSS = (ROOT / "_shared/doc-base.css").read_text(encoding="utf-8")
SYMBOLS = (ROOT / "_shared/brand-symbols.svg.html").read_text(encoding="utf-8")

def font_face(family, file, style):
    b = base64.b64encode((ROOT / "05_papeleria/fuentes" / file).read_bytes()).decode()
    return ('@font-face{font-family:"%s";src:url(data:font/ttf;base64,%s) format("truetype");'
            'font-weight:100 900;font-style:%s;font-display:block}' % (family, b, style))
FONTS = (font_face("Cormorant Garamond", "CormorantGaramond-Variable.ttf", "normal")
         + font_face("Cormorant Garamond", "CormorantGaramond-Italic-Variable.ttf", "italic")
         + font_face("Jost", "Jost-Variable.ttf", "normal")
         + font_face("Jost", "Jost-Italic-Variable.ttf", "italic"))

# ---------------------------------------------------------------- icons (line, 24×24, currentColor)
ICONS = {
 "drop":  '<path d="M12 3l3 6 6 .9-4.5 4.3 1 6.3L12 17.6 6.5 20.5l1-6.3L3 9.9 9 9z"/>',
 "mail":  '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
 "chat":  '<path d="M4 18.5l1.3-3.6A7.5 7.5 0 1 1 8.6 18z"/><path d="M9 10.5h6M9 13.5h4"/>',
 "gift":  '<rect x="3.5" y="9" width="17" height="11" rx="1"/><path d="M2.5 9h19v-3h-19zM12 6v14M12 6C10 2.5 6.5 3 7 5.2 7.4 6.6 12 6 12 6zM12 6c2-3.5 5.5-3 5-.8C16.6 6.6 12 6 12 6z"/>',
 "truck": '<path d="M2.5 6.5h11v10h-11zM13.5 10h4.5l3 3.5v3h-7.5"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
 "pin":   '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
 "crown": '<path d="M3.5 8l4 4 4.5-6.5L16.5 12l4-4-1.8 10.5H5.3z"/><path d="M5.5 21h13"/>',
 "archive":'<rect x="3" y="4" width="18" height="4.5" rx=".8"/><path d="M4.5 8.5V20h15V8.5M10 12.5h4"/>',
 "play":  '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M10.5 9.2v5.6l4.5-2.8z"/>',
 "eye":   '<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 "lock":  '<rect x="4.5" y="10.5" width="15" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
 "tag":   '<path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
 "chart": '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
 "link":  '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
 "qr":    '<rect x="3.5" y="3.5" width="6" height="6"/><rect x="14.5" y="3.5" width="6" height="6"/><rect x="3.5" y="14.5" width="6" height="6"/><path d="M14.5 14.5h2.5v2.5M20.5 14.5v6h-6M17 20.5v-2"/>',
 "heart": '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
 "cal":   '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 "check": '<path d="M4.5 12.5l4.5 4.5 10.5-10.5"/>',
 "window":'<rect x="2.5" y="4" width="19" height="16" rx="1.5"/><path d="M2.5 8.5h19M6 6.3h.01M8.5 6.3h.01"/>',
 "pause": '<path d="M9 5v14M15 5v14"/>',
 "spark": '<path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5M5.3 5.3l3.2 3.2M15.5 15.5l3.2 3.2M5.3 18.7l3.2-3.2M15.5 8.5l3.2-3.2"/>',
 "user":  '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.3-4 4.2-6 7.5-6s6.2 2 7.5 6"/>',
 "card":  '<rect x="2.5" y="5.5" width="19" height="13" rx="1.5"/><path d="M2.5 9.5h19M6 15h4"/>',
 "sign":  '<path d="M3 17c3-1 4-7 6-7s1 6 3 6 2-4 4-4 2 3 5 3"/><path d="M3 20.5h18"/>',
 "star1": '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/>',
}
ICON_DEFS = ('<svg style="position:absolute;width:0;height:0" aria-hidden="true">' +
             "".join('<symbol id="i-%s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">%s</symbol>' % (k, v) for k, v in ICONS.items())
             + '</svg>')
def ic(name, size=18, color=None, extra=""):
    c = ("color:%s;" % color) if color else ""
    return '<svg class="ic" style="width:%dpx;height:%dpx;%s%s"><use href="#i-%s"/></svg>' % (size, size, c, extra, name)

# ---------------------------------------------------------------- CSS
EXTRA_CSS = r"""
svg.logo, svg.wordmark, svg.iso { fill: currentColor; }
.ic { display:inline-block; vertical-align: -3px; flex: none; }
.pic { position: relative; background-size: cover; background-repeat: no-repeat; overflow: hidden; }
.tag-ai { background: rgba(242,237,226,.92); color: var(--ink); border-color: rgba(28,24,20,.3); font-size: 5.4pt; letter-spacing: .12em; padding: 2px 5px; white-space: nowrap; }
.tight-tag .tag-ai { font-size: 4.4pt; letter-spacing: .06em; padding: 1px 4px; }
.fig-tag { position: absolute; left: 7px; top: 7px; z-index: 3; }
.fig-tag.br { left: auto; right: 7px; top: auto; bottom: 7px; }
.ph { font-family: var(--sans); font-size: .86em; letter-spacing: .02em; color: var(--velvet); background: rgba(140,15,36,.08); padding: 0 4px; white-space: nowrap; }
.page.velvet .ph, .page.dark .ph { color: var(--arena); background: rgba(218,194,147,.14); }
.prop { display:inline-block; font-size: 6.2pt; letter-spacing:.2em; text-transform: uppercase; padding: 1px 6px; border:1px solid var(--bronze); color: var(--bronze); vertical-align: 2px; font-weight: 500; white-space: nowrap; }
.dec  { display:inline-block; font-size: 6.2pt; letter-spacing:.2em; text-transform: uppercase; padding: 1px 6px; background: var(--velvet); color: var(--marfil); vertical-align: 2px; font-weight: 500; white-space: nowrap; }
.page.velvet .prop, .page.dark .prop { border-color: var(--arena); color: var(--arena); }
.page.velvet .dec, .page.dark .dec { background: var(--arena); color: var(--onyx); }
.page.velvet .small, .page.dark .small { color: rgba(239,230,214,.72); }
h2 { font-size: 30pt; }
h2.sm { font-size: 25pt; margin-bottom: 12px; }
.lead { font-family: var(--serif); font-size: 14pt; line-height: 1.38; font-weight: 300; margin: 0 0 14px; }
.cap { font-size: 7.6pt; line-height: 1.45; color: var(--muted); margin: 6px 0 0; }
.page.velvet .cap, .page.dark .cap { color: rgba(239,230,214,.7); }
.mini-h { font-size: 6.8pt; letter-spacing: .26em; text-transform: uppercase; color: var(--bronze); font-weight: 500; margin: 0 0 7px; }
.page.velvet .mini-h, .page.dark .mini-h { color: var(--arena); }
.lining { font-variant-numeric: lining-nums; }
.note { border-left: 1px solid var(--bronze); padding: 2px 0 2px 12px; font-size: 8.4pt; line-height: 1.5; }
.page.velvet .note, .page.dark .note { border-color: var(--arena); }
.grid { display: grid; }

/* cover */
.cover-split { display: grid; grid-template-columns: 1fr 3.35in; padding: 0; }
.cover-split .left { padding: .85in .5in .7in .85in; display:flex; flex-direction: column; justify-content: space-between; }
.big-title { font-family: var(--serif); font-weight: 300; font-size: 60pt; line-height: .95; margin: 0; }
.big-title em { font-style: italic; color: var(--arena); }

/* pillars / tiles */
.pillars { display:grid; grid-template-columns: repeat(4,1fr); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.pillars > div { padding: 14px 12px 14px 0; border-right: 1px solid var(--line); }
.pillars > div:last-child { border-right: 0; }
.pillars b { display:block; white-space: nowrap; font-family: var(--serif); font-weight: 400; font-size: 13pt; margin: 8px 0 3px; }
.pillars span { font-size: 7.8pt; color: var(--muted); line-height: 1.4; display:block; }
.vs { display:grid; grid-template-columns: 1fr 1fr; gap: 0; }
.vs > div { padding: 12px 16px; }
.vs .bad { border: 1px solid var(--line); color: var(--muted); }
.vs .good { background: var(--velvet); color: var(--marfil); }
.vs h4 { margin: 0 0 8px; font-family: var(--sans); font-size: 7pt; letter-spacing: .26em; text-transform: uppercase; font-weight: 500; }
.vs ul { list-style: none; padding: 0; margin: 0; }
.vs li { font-size: 8.6pt; padding: 5px 0; border-top: 1px solid rgba(127,110,90,.25); display:flex; gap: 8px; align-items: flex-start; }
.vs .good li { border-color: rgba(239,230,214,.22); }
.vs .bad li { text-decoration: line-through; text-decoration-color: rgba(107,97,86,.5); }

/* KPI tiles */
.kpis { display:grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
.kpi { min-height: 1.62in; border: 1px solid var(--line); padding: 12px 13px 11px; background: rgba(255,255,255,.28); display:flex; flex-direction: column; }
.kpi .top { display:flex; justify-content: space-between; align-items: center; color: var(--bronze); }
.kpi .lbl { font-size: 6.8pt; letter-spacing: .2em; text-transform: uppercase; font-weight: 500; color: var(--ink); }
.kpi .val { font-family: var(--serif); font-weight: 300; font-size: 25pt; line-height: 1; margin: 12px 0 4px; color: var(--velvet); }
.kpi .val small { font-size: 10pt; color: var(--muted); }
.kpi .bar { height: 3px; background: var(--sand); margin: 6px 0 8px; position: relative; }
.kpi .bar i { position:absolute; left:0; top:0; bottom:0; width: 0%; background: var(--velvet); }
.kpi .src { font-size: 7.2pt; color: var(--muted); line-height: 1.4; margin-top: auto; }
.kpi.out { background: var(--velvet); border-color: var(--velvet); color: var(--marfil); }
.kpi.out .lbl, .kpi.out .top { color: var(--arena); }
.kpi.out .val { color: var(--marfil); font-size: 16pt; line-height: 1.15; }

/* calendar grid */
.cal { display:grid; grid-template-columns: .62in repeat(7, 1fr); border-top: 1px solid var(--ink); }
.cal .dh { font-size: 6.4pt; letter-spacing: .24em; text-transform: uppercase; color: var(--bronze); font-weight: 500; padding: 6px 4px; border-bottom: 1px solid var(--line); }
.cal .wk { font-family: var(--serif); font-size: 10pt; color: var(--bronze); padding: 6px 6px 0 0; border-bottom: 1px solid var(--line); line-height: 1.1; }
.cal .wk i { display:block; font-family: var(--sans); font-style: normal; font-size: 5.8pt; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); margin-top: 3px; }
.cal .c { min-height: .95in; border-left: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 4px 4px 5px; position: relative; }
.cal .c.off { background: repeating-linear-gradient(135deg, transparent 0 5px, rgba(214,203,185,.35) 5px 6px); }
.cal .c .d { font-family: var(--serif); font-size: 11pt; line-height: 1; color: var(--ink); }
.cal .c .d.hol { color: var(--velvet); }
.cal .c .hn { font-size: 5.6pt; letter-spacing: .1em; text-transform: uppercase; color: var(--velvet); margin-left: 2px; }
.chip { display:block; font-size: 6.4pt; line-height: 1.25; padding: 2.5px 4px; margin-top: 3px; font-weight: 500; }
.chip .ic { vertical-align: -2px; margin-right: 2px; }
.k-teaser { border: 1px solid var(--arena); color: var(--ink); }
.k-reel { background: var(--sand); color: var(--ink); }
.k-circle { background: var(--bronze); color: var(--marfil); }
.k-drop { background: var(--velvet); color: var(--marfil); }
.k-launch { background: var(--onyx); color: var(--arena); }
.k-guide { background: var(--cognac); color: var(--marfil); }
.k-ship { border: 1px dashed var(--ink); color: var(--ink); }
.k-local { background: var(--arena); color: var(--ink); }
.k-pause { color: var(--muted); border: 1px solid var(--line); font-weight: 400; }
.k-recap { background: var(--ink); color: var(--marfil); }
.legend { display:flex; flex-wrap: wrap; gap: 6px 12px; margin-top: 10px; }
.legend span { display:flex; align-items:center; gap: 5px; font-size: 7pt; }
.legend i { display:inline-block; width: 16px; height: 9px; }

/* post gallery */
.posts { display:grid; grid-template-columns: repeat(4, 1fr); gap: 14px 14px; }
.post .frame { border: 1px solid var(--line); }
.post .when { display:flex; align-items:center; gap: 6px; font-size: 6.6pt; letter-spacing: .18em; text-transform: uppercase; color: var(--bronze); font-weight: 500; margin: 7px 0 2px; }
.post b { display:block; font-family: var(--serif); font-weight: 400; font-size: 12pt; line-height: 1.15; }
.post span.s { display:block; font-size: 7.2pt; color: var(--muted); line-height: 1.35; margin-top: 2px; }

/* offer cards */
.offers { display:grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.offer { border: 1px solid var(--line); padding: 14px 16px 13px; display:flex; flex-direction: column; min-height: 2.05in; }
.offer .n { font-family: var(--serif); font-size: 30pt; font-weight: 300; line-height: .9; color: var(--bronze); }
.offer h4 { margin: 10px 0 6px; font-family: var(--serif); font-size: 16pt; font-weight: 400; line-height: 1.1; }
.offer p { font-size: 8.4pt; line-height: 1.45; margin: 0; }
.offer .foot { margin-top: auto; padding-top: 10px; display:flex; gap: 6px; flex-wrap: wrap; align-items:center; font-size: 7pt; color: var(--muted); }
.offer.hero { background: var(--velvet); border-color: var(--velvet); color: var(--marfil); }
.offer.hero .n, .offer.hero .foot { color: var(--arena); }
.offer.ink { background: var(--onyx); border-color: var(--onyx); color: var(--marfil); }
.offer.ink .n { color: var(--arena); } .offer.ink .foot { color: rgba(239,230,214,.7); }
.offer.ink .dec, .offer.hero .dec { background: var(--arena); color: var(--onyx); }
.offer.ink .prop, .offer.hero .prop { border-color: var(--arena); color: var(--arena); }
.nolist { display:flex; gap: 10px; }
.nolist div { flex:1; border-top: 1px solid var(--line); padding-top: 7px; font-size: 8pt; display:flex; gap: 7px; color: var(--muted); }

/* gift guide */
.bands { display:grid; grid-template-columns: repeat(3,1fr); border-top: 1px solid var(--ink); }
.bands > div { padding: 10px 12px 10px 0; }
.bands > div + div { padding-left: 12px; border-left: 1px solid var(--line); }
.bands b { display:block; font-family: var(--serif); font-size: 18pt; font-weight: 300; color: var(--velvet); line-height: 1; margin: 4px 0; }
.bands span { font-size: 7.6pt; color: var(--muted); }
.trio-list { list-style:none; margin: 0; padding: 0; }
.trio-list li { display:flex; justify-content: space-between; gap: 10px; padding: 7px 0; border-bottom: 1px solid var(--line); font-size: 8.6pt; }
.trio-list li b { font-weight: 500; }
.trio-list li .p { font-family: var(--serif); font-size: 13pt; color: var(--velvet); }
.recips { display:grid; grid-template-columns: repeat(4,1fr); gap: 12px; }
.recips b { display:block; font-family: var(--serif); font-size: 12.5pt; font-weight: 400; margin-top: 7px; line-height: 1.15; }
.recips span { font-size: 7.2pt; color: var(--muted); line-height: 1.35; display:block; margin-top: 2px; }

/* radial / email */
.mails { display:grid; grid-template-columns: repeat(3,1fr); gap: 16px 14px; position: relative; }
.mailwrap .when { display:flex; align-items:center; gap: 6px; margin-bottom: 7px; font-size: 6.8pt; letter-spacing: .18em; text-transform: uppercase; color: var(--velvet); font-weight: 500; }
.mailwrap .when i { width: 9px; height: 9px; border-radius: 50%; background: var(--velvet); display:inline-block; }
.mail { border: 1px solid var(--line); background: #FBF8F2; }
.mail .mh { padding: 6px 8px 5px; border-bottom: 1px solid var(--line); font-size: 6.2pt; color: var(--muted); letter-spacing: .04em; display:flex; justify-content: space-between; }
.mail .subj { padding: 7px 9px 6px; font-family: var(--serif); font-size: 11.5pt; line-height: 1.15; font-weight: 500; color: var(--ink); min-height: 2.6em; }
.mail .body { padding: 7px 9px 9px; }
.mail .body .wm { display:block; width: 96px; color: var(--ink); margin: 0 auto 6px; }
.mail .line { height: 3px; background: var(--sand); margin: 4px 0; }
.mail .line.s { width: 70%; }
.mail .btn { display:block; text-align:center; margin: 8px auto 0; width: 70%; background: var(--velvet); color: var(--marfil); font-size: 5.8pt; letter-spacing: .2em; text-transform: uppercase; padding: 4px 0; font-weight: 500; }
.mailwrap .why { font-size: 7.2pt; color: var(--muted); line-height: 1.38; margin-top: 6px; }
.rail { position:absolute; left: 4px; right: 4px; height: 1px; background: var(--velvet); opacity: .35; }

/* funnel */
.funnel2 { display:flex; flex-direction: column; align-items: center; gap: 4px; }
.funnel2 .st { display:flex; align-items:center; justify-content: space-between; color: var(--marfil); padding: 0 16px; height: .58in; clip-path: polygon(0 0, 100% 0, 96% 100%, 4% 100%); }
.funnel2 .st .l { display:flex; align-items:center; gap: 9px; }
.funnel2 .st .l b { font-family: var(--serif); font-size: 13pt; font-weight: 400; white-space: nowrap; }
.funnel2 .st .l em { font-style: normal; font-family: var(--serif); font-size: 18pt; font-weight: 300; color: var(--arena); width: 26px; }
.funnel2 .st .r { font-size: 5.8pt; letter-spacing: .14em; text-transform: uppercase; text-align: right; line-height: 1.5; }
.funnel2 .st .r .ph { color: var(--arena); background: rgba(218,194,147,.16); }
.wlabels { display:flex; gap: 5px; flex-wrap: wrap; }
.wlabels span { font-size: 6.4pt; letter-spacing: .14em; text-transform: uppercase; padding: 2px 7px; border: 1px solid var(--line); }
.intent { display:grid; grid-template-columns: repeat(3,1fr); gap: 10px; }
.intent > div { border-top: 2px solid var(--velvet); padding-top: 8px; }
.intent b { display:block; font-family: var(--serif); font-size: 13pt; font-weight: 400; margin: 4px 0 2px; }
.intent span { font-size: 7.6pt; color: var(--muted); line-height: 1.38; display:block; }

/* phone + chat */
.phones { display:grid; grid-template-columns: 1fr 1fr; gap: 26px; justify-items: center; align-items: stretch; }
.phones > div { display:flex; flex-direction: column; }
.phones .phone { flex: 1; display:flex; }
.phones .phone .scr { flex: 1; }
.phone { width: 3.12in; background: var(--onyx); border-radius: 30px; padding: 9px; }
.phone .scr { background: #EFE8DC; border-radius: 22px; overflow: hidden; }
.phone .bar { background: var(--velvet); color: var(--marfil); display:flex; align-items:center; gap: 8px; padding: 9px 12px; }
.phone .bar .av { width: 26px; height: 26px; border-radius: 50%; background: var(--marfil); color: var(--velvet); display:flex; align-items:center; justify-content:center; }
.phone .bar .av svg { width: 17px; }
.phone .bar b { display:block; font-size: 8pt; font-weight: 500; letter-spacing: .04em; }
.phone .bar span { font-size: 6pt; opacity: .75; letter-spacing: .1em; text-transform: uppercase; }
.phone .msgs { padding: 9px 9px 10px; display:flex; flex-direction: column; gap: 5px;
  background-image: radial-gradient(rgba(122,92,36,.07) 1px, transparent 1px); background-size: 9px 9px; }
.lbl-t { align-self: center; font-size: 5.6pt; letter-spacing: .2em; text-transform: uppercase; color: var(--bronze); background: rgba(242,237,226,.95); padding: 2px 7px; border-radius: 8px; margin-top: 3px; font-weight: 500; }
.bub { max-width: 86%; padding: 6px 8px 5px; border-radius: 9px; font-size: 7.25pt; line-height: 1.38; position: relative; font-variant-numeric: lining-nums; }
.bub.in { align-self: flex-start; background: #FFFFFF; border-top-left-radius: 2px; }
.bub.out { align-self: flex-end; background: #F3E3C2; border-top-right-radius: 2px; }
.bub .tm { display:block; text-align: right; font-size: 5.4pt; color: var(--muted); margin-top: 1px; }
.bub .ph { font-size: .95em; }
.phone-cap { text-align:center; margin-top: 8px; font-size: 6.8pt; letter-spacing: .22em; text-transform: uppercase; color: var(--bronze); font-weight: 500; }

/* wheel */
.rhythm-cap { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
.rhythm-cap li { display:grid; grid-template-columns: 70px 1fr; gap: 8px; padding: 8px 0; border-bottom: 1px solid var(--line); font-size: 8.2pt; line-height: 1.4; }
.rhythm-cap li b { font-size: 6.6pt; letter-spacing: .2em; text-transform: uppercase; color: var(--bronze); font-weight: 500; padding-top: 2px; }

/* stories */
.stories { display:grid; grid-template-columns: repeat(4,1fr); gap: 14px 12px; }
.story { aspect-ratio: 9 / 16; border-radius: 10px; position: relative; overflow: hidden; color: var(--marfil); }
.story .pic { position:absolute; inset:0; }
.story .shade { position:absolute; inset:0; background: linear-gradient(180deg, rgba(16,13,11,.45) 0%, rgba(16,13,11,0) 22%, rgba(16,13,11,0) 52%, rgba(16,13,11,.78) 100%); z-index: 1; }
.story .prog { position:absolute; top: 6px; left: 6px; right: 6px; display:flex; gap: 2px; z-index: 2; }
.story .prog i { flex:1; height: 2px; background: rgba(239,230,214,.35); }
.story .prog i.on { background: var(--marfil); }
.story .who { position:absolute; top: 12px; left: 7px; z-index:2; display:flex; align-items:center; gap: 4px; font-size: 5.4pt; letter-spacing: .08em; }
.story .who .av { width: 13px; height: 13px; border-radius: 50%; background: var(--velvet); display:flex; align-items:center; justify-content:center; color: var(--arena); }
.story .who .av svg { width: 9px; }
.story .ov { position:absolute; left: 8px; right: 8px; bottom: 10px; z-index: 2; text-align:center; }
.story .ov .k { font-size: 5.4pt; letter-spacing: .26em; text-transform: uppercase; color: var(--arena); font-weight: 500; }
.story .ov .t { font-family: var(--serif); font-size: 12pt; line-height: 1.05; margin-top: 3px; }
.story .ov .t em { color: var(--arena); }
.story .stk { display:inline-block; margin-top: 6px; background: var(--marfil); color: var(--onyx); font-size: 5.6pt; letter-spacing: .14em; text-transform: uppercase; padding: 4px 8px; border-radius: 12px; font-weight: 500; }
.story .poll { margin-top: 6px; background: rgba(242,237,226,.95); color: var(--ink); border-radius: 8px; padding: 5px; font-size: 6pt; }
.story .poll div { display:flex; gap: 4px; margin-top: 4px; }
.story .poll div span { flex: 1; border: 1px solid var(--line); border-radius: 6px; padding: 3px 0; font-weight: 500; }
.story .stamp { position:absolute; z-index: 2; top: 38%; left: 50%; transform: translate(-50%,-50%) rotate(-12deg); border: 2px solid var(--marfil); color: var(--marfil); font-size: 9pt; letter-spacing: .3em; padding: 4px 10px; font-weight: 500; background: rgba(140,15,36,.75); }
.story .tag-ai { font-size: 4.8pt; padding: 1px 4px; top: auto; bottom: auto; }
.story .fig-tag { top: 26px; left: 7px; }
.scap { margin-top: 6px; font-size: 7.4pt; line-height: 1.35; }
.scap b { font-family: var(--serif); font-size: 12pt; color: var(--velvet); font-weight: 400; margin-right: 4px; }

/* reels */
.reels { display:grid; grid-template-columns: repeat(3,1fr); gap: 14px 16px; }
.reel .pic { height: 2.45in; border-radius: 8px; }
.reel .play { position:absolute; inset: 0; display:flex; align-items:center; justify-content:center; z-index: 2; color: var(--marfil); }
.reel .play span { width: 40px; height: 40px; border-radius: 50%; background: rgba(16,13,11,.45); border: 1px solid rgba(239,230,214,.7); display:flex; align-items:center; justify-content:center; }
.reel b { display:block; font-family: var(--serif); font-size: 14pt; font-weight: 400; margin-top: 6px; line-height: 1.1; }
.reel span.s { display:block; font-size: 7.8pt; color: var(--muted); line-height: 1.35; margin-top: 2px; }
.reel .fig-tag { top: 7px; left: 7px; }
.formula { display:grid; grid-template-columns: repeat(4,1fr); gap: 0; border-top: 1px solid var(--ink); }
.formula > div { padding: 10px 12px 0 0; }
.formula > div + div { padding-left: 12px; border-left: 1px solid var(--line); }
.formula .n { font-family: var(--serif); font-size: 22pt; color: var(--velvet); line-height: 1; font-weight: 300; }
.formula b { display:block; font-size: 7pt; letter-spacing: .2em; text-transform: uppercase; font-weight: 500; margin: 5px 0 3px; }
.formula span { font-size: 8pt; line-height: 1.4; display:block; }
.formula i { font-family: var(--serif); font-size: 11pt; color: var(--bronze); }

/* website wireframe */
.browser { border: 1px solid var(--ink); background: #FBF8F2; }
.browser .chrome { display:flex; align-items:center; gap: 4px; padding: 5px 8px; border-bottom: 1px solid var(--line); font-size: 6pt; color: var(--muted); }
.browser .chrome i { width: 6px; height: 6px; border-radius: 50%; background: var(--line); display:inline-block; }
.browser .chrome span { margin-left: 8px; background: var(--sand); padding: 1px 10px; border-radius: 8px; }
.wf { position: relative; }
.wf .abar { background: var(--onyx); color: var(--arena); font-size: 5.6pt; letter-spacing: .2em; text-transform: uppercase; text-align:center; padding: 4px 0; }
.wf .nav { display:flex; justify-content: space-between; align-items:center; padding: 6px 10px; border-bottom: 1px solid var(--line); font-size: 5.6pt; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
.wf .nav .wordmark { width: 64px; color: var(--ink); }
.wf .wblock { background: var(--velvet); color: var(--marfil); padding: 10px; }
.wf .wblock .t { font-family: var(--serif); font-size: 13pt; } .wf .wblock .t em { color: var(--arena); }
.wf .thumbs { display:grid; grid-template-columns: repeat(5,1fr); gap: 4px; margin-top: 7px; }
.wf .thumbs .pic { aspect-ratio: 4/5; }
.wf .popup { position:absolute; right: 12px; top: 58px; width: 42%; background: var(--cream); border: 1px solid var(--ink); padding: 8px; z-index: 2; }
.wf .popup .t { font-family: var(--serif); font-size: 10.5pt; line-height: 1.1; }
.wf .popup .in { border: 1px solid var(--line); height: 12px; margin: 5px 0 4px; background: #fff; }
.wf .popup .btn, .wf .claim .btn { background: var(--velvet); color: var(--marfil); font-size: 5.2pt; letter-spacing: .18em; text-transform: uppercase; text-align:center; padding: 3px 0; }
.wf .claim { display:grid; grid-template-columns: 1fr 1fr; gap: 9px; padding: 10px; }
.wf .claim .pic { aspect-ratio: 4/5; }
.wf .claim .t { font-family: var(--serif); font-size: 11pt; line-height: 1.1; }
.wf .claim .opt { border: 1px solid var(--line); font-size: 5.6pt; padding: 3px 5px; margin-top: 3px; }
.wf .claim .opt.on { border-color: var(--velvet); color: var(--velvet); }
.wf .claim .pr { font-size: 7pt; margin: 3px 0 5px; }
.callout { position:absolute; z-index: 4; width: 17px; height: 17px; border-radius: 50%; background: var(--bronze); color: var(--marfil); font-size: 7.5pt; font-weight: 500; display:flex; align-items:center; justify-content:center; font-variant-numeric: lining-nums; box-shadow: 0 0 0 2px var(--cream); }
.levers { list-style:none; margin:0; padding:0; border-top: 1px solid var(--line); }
.levers li { display:grid; grid-template-columns: 22px 1fr auto; gap: 8px; padding: 8px 0; border-bottom: 1px solid var(--line); font-size: 8.2pt; line-height: 1.4; align-items: start; }
.levers li .callout { position: static; box-shadow: none; }
.levers li b { font-weight: 500; }
.levers li .u { font-size: 6.4pt; letter-spacing: .14em; text-transform: uppercase; color: var(--bronze); white-space: nowrap; padding-top: 2px; }

/* stats */
.stat-row { display:grid; grid-template-columns: repeat(4,1fr); border-top: 1px solid rgba(239,230,214,.25); border-bottom: 1px solid rgba(239,230,214,.25); }
.stat-row div { padding: 14px 12px 14px 0; }
.stat-row b { display:block; font-family: var(--serif); font-weight: 300; font-size: 25pt; color: var(--arena); line-height: 1; font-variant-numeric: lining-nums; }
.stat-row span { font-size: 6.6pt; letter-spacing: .2em; text-transform: uppercase; }
.steps { display:grid; grid-template-columns: repeat(4,1fr); gap: 12px; }
.steps > div { border-top: 1px solid rgba(239,230,214,.3); padding-top: 10px; font-size: 8.2pt; line-height: 1.42; }
.steps .ic { color: var(--arena); margin-bottom: 6px; display:block; }

/* responsibilities */
.lanes { display:grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
.lane h4 { margin: 0 0 8px; padding: 8px 10px; font-family: var(--sans); font-size: 7pt; letter-spacing: .26em; text-transform: uppercase; font-weight: 500; display:flex; justify-content: space-between; align-items: center; }
.lane.a h4 { background: var(--velvet); color: var(--marfil); }
.lane.v h4 { background: var(--onyx); color: var(--arena); }
.lane.b h4 { background: var(--arena); color: var(--onyx); }
.lane ul { list-style: none; margin: 0; padding: 0; }
.lane li { display:grid; grid-template-columns: 14px 1fr; gap: 7px; padding: 11px 0; border-bottom: 1px solid var(--line); font-size: 8pt; line-height: 1.38; }
.lane li .bx { width: 11px; height: 11px; border: 1px solid var(--bronze); margin-top: 2px; }
.lane li .w { display:block; font-size: 6.4pt; letter-spacing: .14em; text-transform: uppercase; color: var(--bronze); font-weight: 500; margin-top: 2px; }

/* decisions */
.decs { display:grid; grid-template-columns: repeat(3,1fr); gap: 10px; }
.decs > div { border: 1px solid rgba(239,230,214,.25); padding: 11px 12px 10px; display:flex; flex-direction: column; min-height: 1.45in; }
.decs > div.key { background: rgba(239,230,214,.08); border-color: var(--arena); }
.decs .n { font-family: var(--serif); font-size: 20pt; font-weight: 300; color: var(--arena); line-height: 1; }
.decs b { display:block; font-family: var(--serif); font-size: 14pt; font-weight: 400; margin: 6px 0 3px; line-height: 1.1; }
.decs span { font-size: 7.4pt; line-height: 1.38; color: rgba(239,230,214,.78); }
.decs .by { margin-top: auto; padding-top: 7px; font-size: 6.4pt; letter-spacing: .18em; text-transform: uppercase; color: var(--arena); font-weight: 500; }
"""

# ---------------------------------------------------------------- page helpers
def head(section):
    return ('<div class="run-head"><span style="display:flex;align-items:center;gap:10px">'
            '<svg class="iso"><use href="#at-iso"/></svg>The Winter Season</span><span>%s</span></div>' % section)
def foot(n):
    return ('<div class="run-foot"><span>Aram Taj × VANTA Creative Lab · The Winter Season</span><span>%02d</span></div>' % n)
PH = lambda s: '<span class="ph">[[%s]]</span>' % s
PROP = '<span class="prop">Proposal</span>'
DEC = '<span class="dec">Aram decides</span>'

pages = []
def page(cls, section, body, chrome=True):
    n = len(pages) + 1
    inner = (head(section) + body + foot(n)) if chrome else body
    pages.append('<section class="page %s">%s</section>' % (cls, inner))

# ================================================================= 1 · COVER
page("velvet cover-split", "", """
<div class="left">
  <svg class="logo" style="width:2.75in;color:var(--arena)"><use href="#at-logo"/></svg>
  <div>
    <p class="eyebrow">Launch &amp; Sales Strategy · Mexico 2026</p>
    <h1 class="big-title">The Winter <em>Season</em></h1>
    <p class="lead" style="margin-top:22px;max-width:3.3in;color:rgba(239,230,214,.9)">Christmas in vintage — from the website launch to Día de Reyes.</p>
  </div>
  <div>
    <hr class="rule" style="margin:0 0 12px;border-color:rgba(239,230,214,.25)">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px">
      <div class="vanta-sign" style="color:var(--arena);line-height:1.9;white-space:nowrap">Prepared by <b>VANTA Creative Lab</b><br><span style="color:rgba(239,230,214,.66)">for Aram Taj</span></div>
      <div class="vanta-sign" style="color:rgba(239,230,214,.66);text-align:right;line-height:1.9;white-space:nowrap">25 Nov 2026<br>Version 2</div>
    </div>
  </div>
</div>
""" + pic("lapisVel", pos="50% 45%", style="height:11in", alt="Ciner faux lapis clip earrings on red velvet with candlelight"), chrome=False)

# ================================================================= 2 · THE IDEA
page("", "01 · The idea", """
<div style="display:grid;grid-template-columns:1fr 2.55in;gap:26px;align-items:start">
  <div>
    <p class="eyebrow">01 · Positioning</p>
    <h2>Christmas in <em>vintage</em></h2>
    <p class="lead">The gift no one else can give: one of one, signed, with a story — and chosen with Aram.</p>
    <div class="pillars">
      <div>""" + ic("star1", 22, "var(--velvet)") + """<b>One of one</b><span>No second piece exists.</span></div>
      <div>""" + ic("sign", 22, "var(--velvet)") + """<b>Signed</b><span>Kenneth Jay Lane, Givenchy, Trifari, St. John…</span></div>
      <div>""" + ic("heart", 22, "var(--velvet)") + """<b>A story</b><span>Designer, decade, found in Europe.</span></div>
      <div>""" + ic("chat", 22, "var(--velvet)") + """<b>With Aram</b><span>A conversation, not a checkout.</span></div>
    </div>
  </div>
  <div>""" + pic("p02", h="3.2in", pos="50% 50%", alt="Christmas in vintage post") + """
    <p class="cap">Launch post: “Christmas in vintage” — Ciner faux lapis, $155.</p></div>
</div>
<p class="mini-h" style="margin-top:22px">Why early access beats discounts for one-of-one pieces</p>
<div class="vs">
  <div class="bad"><h4>A discount</h4><ul>
    <li>Teaches buyers to wait</li><li>Says “something is wrong with it”</li><li>Costs 10%+ on every sale</li></ul></div>
  <div class="good"><h4>Circle early access</h4><ul>
    <li>""" + ic("lock", 13) + """Rewards deciding fast</li><li>""" + ic("drop", 13) + """Reads as privilege</li><li>""" + ic("check", 13) + """Costs nothing, repeats weekly</li></ul></div>
</div>
<p class="pull" style="font-size:17pt;margin:20px 0 4px">“For the women who collect memories, not just jewellery.”</p>
<p class="cap" style="padding-left:21px;margin:0">— Aram Taj. Her line, on every channel this season.</p>
<div class="grid tight-tag" style="grid-template-columns:1.2fr 1fr 1fr;gap:12px;margin-top:20px">
  <div>""" + pic("aram", h="1.95in", pos="50% 28%") + """<p class="cap">Aram, in her own pieces.</p></div>
  <div>""" + pic("lapisEar", h="1.95in", pos="50% 35%") + """<p class="cap">Signed: Ciner, worn.</p></div>
  <div>""" + pic("givShirt", h="1.95in", pos="50% 45%") + """<p class="cap">With a story: Givenchy, 1980s.</p></div>
</div>
""")

# ================================================================= 3 · KPI DASHBOARD
def kpi(icon, label, src, unit=""):
    return ('<div class="kpi"><div class="top"><span class="lbl">%s</span>%s</div>'
            '<div class="val">%s<small>%s</small></div><div class="bar"><i></i></div><div class="src">%s</div></div>'
            % (label, ic(icon, 16), PH("target").replace('class="ph"', 'class="ph" style="font-size:12pt"'), unit, src))
page("", "02 · Goals & KPIs", """
<p class="eyebrow">02 · Season dashboard """ + PROP + """</p>
<h2 class="sm">What a good season <em>looks</em> like</h2>
<p class="lead" style="font-size:12.5pt;max-width:5.6in">Nine numbers, read every Monday. Aram and Jair set the targets together.</p>
<div class="kpis" style="margin-bottom:12px">
  <div class="kpi out"><div class="top"><span class="lbl">Outcome 1</span>""" + ic("window", 16) + """</div><div class="val">Launch the site as Aram’s shop window</div></div>
  <div class="kpi out"><div class="top"><span class="lbl">Outcome 2</span>""" + ic("mail", 16) + """</div><div class="val">Grow the Circle — the audience she owns</div></div>
  <div class="kpi out"><div class="top"><span class="lbl">Outcome 3</span>""" + ic("gift", 16) + """</div><div class="val">Turn chats into paid, shipped gifts</div></div>
</div>
<div class="kpis">
""" + kpi("mail", "Circle sign-ups", "GA4 <b>launch_list_signup</b> by source · Pixel Lead") + \
      kpi("chat", "WhatsApp claims", "GA4 <b>whatsapp_click</b> by location &amp; piece · Pixel Contact") + \
      kpi("user", "Qualified chats", "WhatsApp label <i>Qualified</i> ÷ claims") + \
      kpi("check", "Claim → paid", "Label <i>Paid</i> ÷ chats from the site") + \
      kpi("archive", "Pieces sold", "Pieces marked <i>Sold</i> (Archive)") + \
      kpi("tag", "Average ticket", "USD before shipping, from Aram’s sales sheet", " USD") + \
      kpi("lock", "Circle share", "Orders with the Circle code ÷ all orders") + \
      kpi("heart", "IG sends &amp; saves", "Instagram Insights, per reel") + \
      kpi("cal", "Reply time", "First reply to a new WhatsApp chat") + """
</div>
<p class="cap" style="margin-top:12px">GA4 and Pixel report once their IDs (accounts in Aram’s name) are added in Vercel. Until then, sign-ups and WhatsApp labels are the record. VANTA sends a one-screen snapshot every Monday.</p>
""")

# ================================================================= 4 · SEASON TIMELINE (landscape)
D0 = dt.date(2026, 11, 26); D1 = dt.date(2027, 1, 10)
NDAYS = (D1 - D0).days + 1
TW, X0 = 900, 46
def X(d): return X0 + (d - D0).days * (TW - 2 * X0) / (NDAYS - 1)
def dd(m, d): return dt.date(2026 if m >= 11 else 2027, m, d)

def timeline_svg():
    s = ['<svg viewBox="0 0 %d 250" style="width:100%%;display:block" font-family="Jost, sans-serif">' % TW]
    # band rows
    bands = [  # (start, end, row, fill, text, textcolor, dashed)
        (dd(11,26), dd(11,30), 0, "#DAC293", "Pre-launch", "#1C1814", False),
        (dd(12,1), dd(12,2), 0, "#100D0B", "Go", "#DAC293", False),
        (dd(12,3), dd(12,18), 0, "#8C0F24", "Weekly drops · Circle Thu, public Fri", "#EFE6D6", False),
        (dd(12,19), dd(12,23), 0, "#DAC293", "Monterrey", "#1C1814", False),
        (dd(12,24), dd(12,27), 0, "#E9E1D2", "Pause", "#6B6156", False),
        (dd(12,28), dd(1,6), 0, "#8C0F24", "Reyes & New Year’s Eve", "#EFE6D6", False),
        (dd(1,7), dd(1,10), 0, "#1C1814", "Recap", "#EFE6D6", False),
        (dd(12,7), dd(12,13), 1, "#9A5B2E", "Gift guides", "#EFE6D6", False),
        (dd(12,14), dd(12,18), 1, "none", "Ship push", "#1C1814", True),
    ]
    for a, b, row, fill, txt, tc, dash in bands:
        x1 = X(a) - 4; x2 = X(b) + 4; y = 70 + row * 30
        st = 'stroke="#1C1814" stroke-dasharray="4 3"' if dash else ''
        s.append('<rect x="%.1f" y="%d" width="%.1f" height="22" fill="%s" %s/>' % (x1, y, x2 - x1, fill, st))
        s.append('<text x="%.1f" y="%d" font-size="8.6" fill="%s" text-anchor="middle" letter-spacing=".6">%s</text>' % ((x1 + x2) / 2, y + 14.5, tc, txt))
    # axis
    s.append('<line x1="%d" y1="150" x2="%d" y2="150" stroke="#1C1814" stroke-width="1"/>' % (X0, TW - X0))
    d = D0
    while d <= D1:
        x = X(d)
        big = d.weekday() == 0
        s.append('<line x1="%.1f" y1="150" x2="%.1f" y2="%d" stroke="#1C1814" stroke-width="%s"/>' % (x, x, 156 if big else 153, ".9" if big else ".5"))
        if big or d == D0:
            s.append('<text x="%.1f" y="170" font-size="8" fill="#6B6156" text-anchor="middle">%s</text>' % (x, d.strftime("%d %b").lstrip("0")))
        d += dt.timedelta(days=1)
    # circle (Thu) + drops (Fri) markers above axis
    for m, day in [(12,3),(12,10),(12,17),(12,28)]:
        x = X(dd(m, day)); s.append('<circle cx="%.1f" cy="138" r="4.5" fill="#7A5C24"/>' % x)
    for m, day in [(12,4),(12,11),(12,18),(12,29)]:
        x = X(dd(m, day)); s.append('<path d="M%.1f 129 l7 8 -7 8 -7 -8z" fill="#8C0F24"/>' % x)
    # launch star
    x = X(dd(12,1)); s.append('<path d="M%.1f 127 l3 6.5 7 .8 -5.2 4.6 1.5 7 -6.3 -3.6 -6.3 3.6 1.5 -7 -5.2 -4.6 7 -.8z" fill="#100D0B"/>' % x)
    # holidays below
    hol = [(dd(11,27),"Black Friday"),(dd(11,30),"Cyber Monday"),(dd(12,12),"Guadalupe"),(dd(12,25),"Christmas"),(dd(1,1),"New Year"),(dd(1,6),"Reyes")]
    for i,(d, t) in enumerate(hol):
        x = X(d); y = 196 + (i % 2) * 22
        s.append('<line x1="%.1f" y1="176" x2="%.1f" y2="%d" stroke="#8C0F24" stroke-width=".6" stroke-dasharray="2 2"/>' % (x, x, y - 9))
        s.append('<circle cx="%.1f" cy="150" r="3" fill="#F2EDE2" stroke="#8C0F24"/>' % x)
        s.append('<text x="%.1f" y="%d" font-size="8.4" fill="#8C0F24" text-anchor="middle" font-style="italic" font-family="Cormorant Garamond, serif">%s · %s</text>' % (x, y, t, d.strftime("%d %b").lstrip("0")))
    # header labels
    s.append('<text x="%d" y="40" font-size="7.4" fill="#7A5C24" letter-spacing="2">PHASES</text>' % X0)
    s.append('<g transform="translate(%d,48)" font-size="7.6" fill="#1C1814">'
             '<path d="M0 -7 l2.5 5.2 5.6 .6 -4.2 3.7 1.2 5.6 -5.1 -2.9 -5.1 2.9 1.2 -5.6 -4.2 -3.7 5.6 -.6z" transform="translate(4,0) scale(.8)" fill="#100D0B"/><text x="14" y="3">Launch ' % (TW - 470))
    s.append('[[confirm]]</text><circle cx="110" cy="0" r="4" fill="#7A5C24"/><text x="119" y="3">Circle early access (Thu)</text>'
             '<path d="M245 -6 l6 6 -6 6 -6 -6z" fill="#8C0F24"/><text x="256" y="3">Public drop (Fri)</text>'
             '<circle cx="345" cy="0" r="3" fill="#F2EDE2" stroke="#8C0F24"/><text x="353" y="3">Fixed date</text></g>')
    s.append('</svg>')
    return "".join(s)

def tl_post(key, when, title, sub):
    return ('<div class="post">%s<div class="when">%s</div><b>%s</b><span class="s">%s</span></div>'
            % (pic(key, pos="50% 50%", style="aspect-ratio:4/5", tag=False), when, title, sub))
page("landscape", "03 · The season", """
<div style="display:flex;justify-content:space-between;align-items:flex-end">
 <div><p class="eyebrow">03 · The season at a glance · 26 Nov → 10 Jan</p>
 <h2 class="sm" style="margin:0">Eight moments, one <em>story</em></h2></div>
 <p class="cap" style="max-width:3.6in;text-align:right">Dates are a proposal. Courier cut-offs for Christmas and Reyes were not published on 25 Nov — """ + PH("confirm with courier") + """.</p>
</div>
""" + timeline_svg() + """
<div class="grid" style="grid-template-columns:repeat(8,1fr);gap:10px;margin-top:2px">
""" + tl_post("p05", "26 Nov · Teaser", "Manifesto", "Her line, no discount") + \
      tl_post("p02", "Launch", "Christmas in vintage", "Site + Circle open") + \
      tl_post("p01", "Fri 4 Dec · Drop I", "Just in: Ciner", "$155, one of one") + \
      tl_post("p07", "Mon 7 Dec · Guide", "Under $160", "The real trio") + \
      tl_post("p03", "Fri 11 Dec · Drop II", "Claim the Avon", "Story with a CTA") + \
      tl_post("p06", "Mon 14 Dec · Guide II", "The investment", "Givenchy, $400") + \
      tl_post("p08", "Order-by push", "Packed by Aram", "Gift + Circle") + \
      tl_post("p04", "28 Dec · Reyes", "Piece of the week", "St. John, $185") + """
</div>
<p class="cap" style="margin-top:8px"><span class="tag-ai" style="position:static">AI mock-up from your piece</span> All eight posts are ready-made mock-ups from Aram’s real pieces. If a piece sells before its slot, swap it for an available one — never post a sold piece as available.</p>
""")

# ================================================================= 5 · CALENDAR GRID
EV = {
 (11,26): [("teaser","eye","Teaser")],
 (11,27): [("teaser","eye","No-discount story")],
 (11,30): [("circle","mail","Circle push")],
 (12,1):  [("launch","drop","Launch " + PH("confirm"))],
 (12,2):  [("reel","play","Site tour")],
 (12,3):  [("circle","lock","Circle · Drop I")],
 (12,4):  [("drop","drop","Drop I")],
 (12,6):  [("recap","archive","Recap")],
 (12,7):  [("guide","gift","Guide · under $160")],
 (12,9):  [("reel","play","Reel")],
 (12,10): [("circle","lock","Circle · Drop II")],
 (12,11): [("drop","drop","Drop II")],
 (12,12): [("teaser","spark","Party sparkle")],
 (12,13): [("recap","archive","Recap")],
 (12,14): [("guide","gift","Guide II")],
 (12,15): [("ship","truck","Order-by? " + PH("courier"))],
 (12,16): [("reel","play","Reel")],
 (12,17): [("circle","lock","Circle · Drop III")],
 (12,18): [("drop","drop","Drop III · last")],
 (12,19): [("local","pin","MTY local")],
 (12,21): [("local","pin","MTY local")],
 (12,22): [("local","pin","MTY local")],
 (12,23): [("local","pin","MTY last day")],
 (12,24): [("pause","pause","Thank-you")],
 (12,26): [("pause","pause","Pause")],
 (12,27): [("pause","pause","Pause")],
 (12,28): [("circle","lock","Circle · Reyes drop")],
 (12,29): [("drop","crown","Reyes &amp; NYE drop")],
 (1,4):   [("ship","truck","Reyes order-by " + PH("confirm"))],
 (1,6):   [("teaser","crown","Reyes greeting")],
 (1,7):   [("recap","archive","Archive recap")],
 (1,10):  [("recap","mail","Thank-you email")],
}
HOL = {(11,27):"Black Fri",(11,30):"Cyber Mon",(12,12):"Guadalupe",(12,25):"Christmas",(12,31):"NYE",(1,1):"New Year",(1,6):"Reyes"}
def cal_grid():
    out = ['<div class="cal"><div class="dh"></div>'] + ['<div class="dh">%s</div>' % d for d in ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]]
    start = dt.date(2026, 11, 23)
    weeks = ["Pre-launch","Launch · Drop I","Drop II · Guides","Drop III · Ship","Monterrey · Xmas","Reyes · NYE","Recap"]
    for w in range(7):
        ws = start + dt.timedelta(days=7 * w)
        out.append('<div class="wk">W%d<i>%s</i></div>' % (w + 1, weeks[w]))
        for k in range(7):
            d = ws + dt.timedelta(days=k)
            off = d < D0 or d > D1
            key = (d.month, d.day)
            hol = HOL.get(key)
            cell = '<span class="d%s">%d</span>' % (" hol" if hol else "", d.day)
            if d.day == 1 or (w == 0 and k == 0): cell += '<span class="hn" style="color:var(--muted)">%s</span>' % d.strftime("%b")
            if hol: cell += '<span class="hn">%s</span>' % hol
            for kind, icon, txt in EV.get(key, []):
                cell += '<span class="chip k-%s">%s%s</span>' % (kind, ic(icon, 9), txt)
            out.append('<div class="c%s">%s</div>' % (" off" if off else "", cell))
    out.append('</div>')
    return "".join(out)
LEG = [("teaser","Teaser / story"),("reel","Reel"),("circle","Circle early access"),("drop","Public drop"),("launch","Launch"),("guide","Gift guide"),("ship","Order-by (courier)"),("local","Monterrey local"),("pause","Pause"),("recap","Recap")]
page("", "03 · Calendar", """
<p class="eyebrow">03 · The calendar, day by day """ + PROP + """</p>
<h2 class="sm">Seven weeks, one <em>rhythm</em></h2>
""" + cal_grid() + """
<div class="legend">""" + "".join('<span><i class="k-%s"></i>%s</span>' % (k, t) for k, t in LEG) + """</div>
<p class="cap" style="margin-top:8px">Fixed drop hour """ + PH("drop time") + """ (Monterrey). Order-by date = one business day before the courier’s own cut-off, so Aram dispatches next business day. Copy rule: “order by [date] for delivery before Christmas, per [courier]’s schedule” — never promise a date.</p>
""")

# ================================================================= 6 · OFFER CARDS
page("", "04 · Offer", """
<p class="eyebrow">04 · Offer architecture</p>
<h2 class="sm">Generous, never <em>discounted</em></h2>
<p class="lead" style="font-size:12.5pt">Four levers. None needs a sale; all survive the move to the USA checkout.</p>
<div class="offers">
  <div class="offer hero"><span class="n">01</span>""" + ic("lock", 22, "var(--arena)", "position:absolute;") .replace("position:absolute;", "") + """
    <h4>Circle early access</h4><p>Thursday the Circle gets the link. Friday, everyone else. Free, and a reason to stay.</p>
    <div class="foot">""" + ic("cal", 12) + """ 24 h before every drop</div></div>
  <div class="offer"><span class="n">02</span>
    <h4>CIRCLE10 · 10% welcome</h4><p>First piece only. The code travels in the WhatsApp message; Aram applies it when quoting.</p>
    <div class="foot">""" + PROP + DEC + """ one use? shipping? expiry?</div></div>
  <div class="offer"><span class="n">03</span>
    <h4>“One for her, one for you — shipping is on us”</h4><p>Aram’s policy: free standard shipping for 2+ items from MXN $3,100. Otherwise MXN $130 per item.</p>
    <div class="foot">""" + ic("truck", 12) + """ Lifts the average ticket</div></div>
  <div class="offer ink"><span class="n">04</span>
    <h4>Gift wrap &amp; handwritten card</h4><p>Box, ribbon, a card with designer and decade — and the Circle QR. Cost """ + PH("cost") + """.</p>
    <div class="foot">""" + DEC + """ included or add-on?</div></div>
</div>
<div style="display:grid;grid-template-columns:1fr 1.9in;gap:20px;margin-top:16px;align-items:start">
  <div>
    <p class="mini-h">We don’t</p>
    <div class="nolist">
      <div>""" + ic("star1", 14, "var(--velvet)") + """Site-wide or Black Friday %</div>
      <div>""" + ic("star1", 14, "var(--velvet)") + """Fake countdowns, “only 2 left”</div>
      <div>""" + ic("star1", 14, "var(--velvet)") + """Holding a piece without payment</div>
    </div>
    <div class="note" style="margin-top:14px"><b>“Seasonal prices” — decision needed</b> """ + DEC + """<br>The announcement bar mentions seasonal prices, but no piece has a reduced price. Set real before/after prices, or remove the line before launch.</div>
  </div>
  <div>""" + pic("unbox", h="2.3in", pos="50% 40%", alt="Givenchy collar in a gift box with red velvet ribbon") + """<p class="cap">Lever 04 in practice: the Givenchy collar, packed by Aram.</p></div>
</div>
""")

# ================================================================= 7 · GIFT GUIDES
page("sand", "05 · Gift guides", """
<div style="display:grid;grid-template-columns:2.85in 1fr;gap:24px">
  <div>""" + pic("p07", h="3.55in", alt="Gift guide under $160 post") + """
    <p class="cap">Ready-made post for Guide 01.</p></div>
  <div>
    <p class="eyebrow">05 · Gift guides</p>
    <h2 class="sm">Gifts no one else can <em>give</em></h2>
    <p class="mini-h" style="margin-top:8px">Guide 01 · Under $160 · real catalogue pieces</p>
    <ul class="trio-list lining">
      <li><span><b>Ciner</b> faux lapis clip earrings, chain halo</span><span class="p">$155</span></li>
      <li><span><b>Avon</b> “Bold Scroll” faux carnelian, 1990s</span><span class="p">$125</span></li>
      <li><span><b>Faux pearl</b> cornucopia clip earrings</span><span class="p">$84</span></li>
    </ul>
    <p class="mini-h" style="margin-top:16px">Three price bands · USD</p>
    <div class="bands lining">
      <div><b>Under $100</b><span>The easy yes</span></div>
      <div><b>$100–$200</b><span>The real present</span></div>
      <div><b>$200+</b><span>The investment piece</span></div>
    </div>
  </div>
</div>
<p class="mini-h" style="margin-top:18px">Four guides by recipient — Aram selects 4–6 pieces each</p>
<div class="recips tight-tag">
  <div>""" + pic("pearlBox", h="2.05in", pos="50% 55%") + """<b>For her mother</b><span>Pearls, gold tones, classic signatures.</span></div>
  <div>""" + pic("givVel", h="2.05in", pos="50% 45%") + """<b>For the collector</b><span>Rare designers; lead with the hallmark.</span></div>
  <div>""" + pic("pearlFlat", h="2.05in", pos="50% 30%") + """<b>Stocking stuffers</b><span>Small pairs — always say clip or pierced.</span></div>
  <div>""" + pic("stjBooks", h="2.05in", pos="50% 35%") + """<b>NYE sparkle</b><span>Pavé and crystal for the 31st.</span></div>
</div>
<p class="cap" style="margin-top:10px">Each guide = IG carousel + Circle email + “Gifts” highlight; every piece links to its page. Sold pieces are swapped at once. Closing line, Aram’s own: “Choosing a gift? Ask Aram on WhatsApp — she’ll help you find the piece.”</p>
""")

# ================================================================= 8 · CIRCLE CAPTURE (radial)
def radial():
    W, H, cx, cy, R = 470, 400, 235, 200, 150
    nodes = [("window","Pop-up","7 s / 45% scroll","Built"),("cal","Home block","Join the Circle","Built"),
             ("tag","Piece page","“See pieces 24 h early”","Proposal"),("link","IG bio link","Site + Circle","At launch"),
             ("eye","Stories sticker","Every teaser &amp; drop","Weekly"),("chat","WhatsApp","Invite after a chat","Template 07"),
             ("qr","Card QR","Inside every package","Proposal")]
    s = ['<svg viewBox="0 0 %d %d" style="width:100%%;display:block" font-family="Jost, sans-serif">' % (W, H)]
    s.append('<circle cx="%d" cy="%d" r="%d" fill="none" stroke="#D6CBB9" stroke-dasharray="3 4"/>' % (cx, cy, R))
    for i, (icn, t, sub, st) in enumerate(nodes):
        a = -math.pi / 2 + i * 2 * math.pi / len(nodes)
        x, y = cx + R * math.cos(a), cy + R * math.sin(a)
        s.append('<line x1="%d" y1="%d" x2="%.1f" y2="%.1f" stroke="#7A5C24" stroke-width=".7"/>' % (cx, cy, x, y))
        prop = st == "Proposal"
        s.append('<circle cx="%.1f" cy="%.1f" r="21" fill="%s" stroke="#7A5C24" %s/>' % (x, y, "#F2EDE2", 'stroke-dasharray="3 2"' if prop else ""))
        s.append('<use href="#i-%s" x="%.1f" y="%.1f" width="20" height="20" style="color:#8C0F24"/>' % (icn, x - 10, y - 10))
        ty = y + 36 if y > cy - 10 else y - 44
        if abs(x - cx) > 60 and abs(y - cy) < 120:
            ty = y + 34
        s.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="12" font-weight="500" fill="#1C1814">%s</text>' % (x, ty, t))
        s.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="9.4" fill="#6B6156">%s</text>' % (x, ty + 13, sub))
        s.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="7.6" letter-spacing="1.2" fill="%s">%s</text>' % (x, ty + 25, "#7A5C24", st.upper()))
    s.append('<circle cx="%d" cy="%d" r="58" fill="#8C0F24"/>' % (cx, cy))
    s.append('<text x="%d" y="%d" text-anchor="middle" font-size="7" letter-spacing="2" fill="#DAC293">THE ARAM TAJ</text>' % (cx, cy - 8))
    s.append('<text x="%d" y="%d" text-anchor="middle" font-size="22" font-style="italic" font-family="Cormorant Garamond, serif" fill="#EFE6D6">Circle</text>' % (cx, cy + 14))
    s.append('</svg>')
    return "".join(s)
page("", "06 · The Circle", """
<p class="eyebrow">06 · Email capture · The Aram Taj Circle</p>
<h2 class="sm">Seven doors into the <em>Circle</em></h2>
<div style="display:grid;grid-template-columns:1fr 2.1in;gap:22px;align-items:start">
  <div>""" + radial() + """</div>
  <div>""" + pic("p08", style="aspect-ratio:9/16", alt="Unboxing story with Join the Circle") + """
    <p class="cap">The Stories sticker in action: the unboxing story ends on “Join the Circle · 10% off your first piece”.</p></div>
</div>
<div class="cols-2" style="gap:24px;margin-top:10px">
  <div><p class="mini-h">Pop-up headline · our pick """ + DEC + """</p>
    <p style="font-family:var(--serif);font-size:14pt;font-style:italic;line-height:1.3;margin:0">“See every drop 24 hours before everyone else — and 10% off your first piece.”</p>
    <p class="cap">Alternatives: “First look on Thursdays, one of one on Fridays.” · “For the women who collect memories: early access and a welcome gift.”</p></div>
  <div><p class="mini-h">Consent line · under every form</p>
    <p style="font-size:8.2pt;border:1px solid var(--line);padding:8px 10px;margin:0">By joining you agree to receive emails from Aram Taj about new pieces and offers. Unsubscribe at any time. See our """ + PH("privacy notice") + """.</p>
    <p class="cap">The privacy notice (text from Aram) must be live before the pop-up collects emails.</p></div>
</div>
""")

# ================================================================= 9 · EMAIL SEQUENCE (mock-ups)
def mail(when, subj, key, pos, why, prop=True):
    return ('<div class="mailwrap"><div class="when"><i></i>%s</div><div class="mail">'
            '<div class="mh"><span>From: Aram Taj</span><span>Circle</span></div>'
            '<div class="subj">%s</div>%s<div class="body"><svg class="wordmark wm"><use href="#at-wordmark"/></svg>'
            '<div class="line"></div><div class="line s"></div><span class="btn">Shop the drop</span></div></div>'
            '<div class="why">%s</div></div>' % (when, subj, pic(key, h="1.3in", pos=pos), why))
page("", "06 · The Circle", """
<p class="eyebrow">06 · The winter email sequence """ + PROP + """</p>
<h2 class="sm">A welcome and four <em>letters</em></h2>
<div class="mails">
""" + mail("On sign-up", "Welcome to the Circle", "aram", "50% 25%", "Aram’s welcome, how early access works, the CIRCLE10 code and its rules.") + \
      mail("Thu 3 Dec", "Tomorrow’s drop, tonight", "lapisEar", "50% 40%", "Drop I, 24 h early: 4–6 pieces with designer, decade, USD price.") + \
      mail("Thu 10 Dec", "Gifts no one else can give", "trio", "50% 45%", "Gift guide + Drop II early access + “two pieces, shipping on us”.") + \
      mail(PH("order-by") + " −2 days", "Last days to send across Mexico", "pearlBox", "50% 50%", "Clear order-by date, Monterrey last-minute, Drop III, gift wrap.") + \
      mail("Mon 28 Dec", "Sparkle for the 31st, gifts for Reyes", "stjProfile", "50% 35%", "Holiday-week drop, Reyes order-by date, New Year’s Eve pieces.") + \
      mail("Thu 7 Jan · optional", "The Winter Season, sold", "band", "50% 50%", "Thank-you, Archive recap, next drop date, a hint of the USA.") + """
</div>
<div class="cols-2" style="gap:24px;margin-top:14px">
  <div><p class="mini-h">List hygiene</p><p class="cap" style="margin:0">Tag each contact by source (the webhook sends it) · opt-in only — WhatsApp buyers join after a yes · one-click unsubscribe · remove hard bounces · send as “Aram Taj”.</p></div>
  <div><p class="mini-h">Provider · open item for Jair</p><p class="cap" style="margin:0"><b>Klaviyo free tier now</b> (our pick — check current limits); Shopify Email when Shopify is connected (Phase 2). Decide by Fri 27 Nov so the welcome is live at launch.</p></div>
</div>
""")

# ================================================================= 10 · FUNNEL
def stage(n, title, icon, right, width, color):
    return ('<div class="st" style="width:%s;background:%s"><span class="l"><em>%s</em>%s<b>%s</b></span><span class="r">%s</span></div>'
            % (width, color, n, ic(icon, 18, "var(--arena)"), title, right))
page("", "07 · WhatsApp", """
<p class="eyebrow">07 · WhatsApp sales playbook</p>
<h2 class="sm">From claim to <em>gift</em></h2>
<div style="display:grid;grid-template-columns:1fr 1.75in;gap:20px;align-items:start">
<div class="funnel2">
""" + stage("01", "Piece page", "window", "GA4 view_item<br>Pixel ViewContent", "100%", "#100D0B") + \
      stage("02", "Claim sheet · intent", "tag", "GA4 whatsapp_click<br>Pixel Contact · " + PH("n"), "94%", "#3A2A20") + \
      stage("03", "WhatsApp chat", "chat", "Label <b>New</b> → <b>Qualified</b>", "88%", "#6B4A2A") + \
      stage("04", "Quote + shipping", "card", "Label <b>Quoted</b>", "82%", "#7A5C24") + \
      stage("05", "One payment", "check", "Label <b>Paid</b> · site: <b>Reserved</b>", "76%", "#8C0F24") + \
      stage("06", "Shipped", "truck", "Label <b>Shipped</b> · site: <b>Sold</b>", "70%", "#6E0C1D") + \
      stage("07", "Review &amp; photo", "heart", "UGC · with OK", "64%", "#4A0814") + """
</div>
<div>""" + pic("p03", style="aspect-ratio:9/16", alt="Claim the Avon Bold Scroll story") + """<p class="cap">Step 02 starts here: “Claim it on WhatsApp” — Avon Bold Scroll, $125.</p></div>
</div>
<p class="mini-h" style="margin-top:16px">Qualify with the intent the buyer picked</p>
<div class="intent">
  <div>""" + ic("gift", 18, "var(--velvet)") + """<b>Buy</b><span>Confirm and quote in one reply (bubbles 01 + 02).</span></div>
  <div>""" + ic("eye", 18, "var(--velvet)") + """<b>Photos / video</b><span>2–3 photos or a 10-second video on the hand, then quote.</span></div>
  <div>""" + ic("chart", 18, "var(--velvet)") + """<b>Measures / condition</b><span>Exact cm, clasp, any wear — then quote.</span></div>
</div>
<div class="note" style="margin-top:14px"><b>Reserved only once payment is confirmed</b> (Aram’s policy) — first confirmed payment secures the piece. Lost = no reply after follow-up, or sold to someone else. Reply within """ + PH("1 hour") + """ in """ + PH("Aram’s hours") + """ """ + PROP + """.</div>
""")

# ================================================================= 11–12 · CHAT PHONES
def phone(title, msgs):
    return ('<div><div class="phone"><div class="scr"><div class="bar"><span class="av"><svg class="iso"><use href="#at-iso"/></svg></span>'
            '<span><b>Aram Taj · Vintage Bijoux</b><span>WhatsApp Business</span></span></div><div class="msgs">%s</div></div></div>'
            '<div class="phone-cap">%s</div></div>' % ("".join(msgs), title))
def lab(t): return '<span class="lbl-t">%s</span>' % t
def b_in(t, tm="10:02"): return '<div class="bub in">%s<span class="tm">%s</span></div>' % (t, tm)
def b_out(t, tm="10:05"): return '<div class="bub out">%s<span class="tm">%s ✓✓</span></div>' % (t, tm)

EN1 = [
 b_in("Hi! I’d like to buy this piece: <b>Avon “Bold Scroll” earrings</b> · SKU [SKU] · $125 USD · aramtajvintage.com/… · Name: [Name] · City: [City] · Circle code: CIRCLE10", "10:02"),
 lab("01 · Greeting &amp; availability"),
 b_out("Hi [Name], thank you for writing! Yes — they’re still available. They’re one of one, so they’re yours the moment payment is confirmed. Would you like more photos or a short video first?"),
 lab("02 · Quote with shipping"),
 b_out("Here’s your quote:<br>Avon Bold Scroll ([SKU]) — $125 USD<br>CIRCLE10: −10% <i>(if it applies)</i><br>Shipping to [City]: MXN $130<br>Total: " + PH("total &amp; currency") + "<br>2+ pieces from MXN $3,100? Shipping is on me.", "10:07"),
 lab("03 · Payment"),
 b_out("One payment covers piece + shipping: " + PH("total") + "<br>" + PH("bank details") + "<br>Send the receipt here — it’s reserved for you as soon as payment is confirmed.", "10:12"),
 lab("04 · Reserved"),
 b_out("Payment received — thank you, [Name]! They’re officially yours. Dispatch [next business day]; I’ll send tracking. Is it a gift? Shall I wrap it with a card?", "11:30"),
]
ES1 = [
 b_in("¡Hola! Quiero comprar esta pieza: <b>aretes Avon “Bold Scroll”</b> · SKU [SKU] · $125 USD · aramtajvintage.com/… · Nombre: [Nombre] · Ciudad: [Ciudad] · Código del Circle: CIRCLE10", "10:02"),
 lab("01 · Saludo y disponibilidad"),
 b_out("¡Hola, [Nombre]! Gracias por escribir. Sí, siguen disponibles. Son pieza única: quedan apartados en cuanto se confirma el pago. ¿Quieres más fotos o un video corto antes?"),
 lab("02 · Cotización con envío"),
 b_out("Tu cotización:<br>Avon Bold Scroll ([SKU]) — $125 USD<br>CIRCLE10: −10% <i>(si aplica)</i><br>Envío a [Ciudad]: MXN $130<br>Total: " + PH("total y moneda") + "<br>¿2+ piezas desde MXN $3,100? El envío va por mi cuenta.", "10:07"),
 lab("03 · Pago"),
 b_out("Un solo pago cubre pieza y envío: " + PH("total") + "<br>" + PH("datos bancarios") + "<br>Mándame el comprobante: quedan apartados en cuanto se confirma el pago.", "10:12"),
 lab("04 · Apartada"),
 b_out("¡Pago recibido, gracias, [Nombre]! Ya son tuyos. Salen [el siguiente día hábil] y te mando la guía. ¿Es regalo? ¿Los envuelvo con tarjeta?", "11:30"),
]
EN2 = [
 lab("05 · Shipped"),
 b_out("Your piece is on its way! Courier: [courier] · Tracking: [number]. Thank you for giving a vintage piece its next chapter. ✦", "09:10"),
 lab("06 · Follow-up · once, after 24 h"),
 b_out("Hi [Name], just checking in about the [piece]. It’s still available today — happy to send a video on the hand. No pressure at all.", "18:00"),
 lab("07 · Sold → similar + Circle"),
 b_out("I’m so sorry, [Name] — the [piece] just found its new home. These might be for you: [1–2 links]. Join the Circle to see every drop 24 h early: [link].", "12:40"),
 lab("08 · Review &amp; photo"),
 b_out("I hope you love it, [Name]! A few words about your piece would mean a lot — and if you share a photo wearing it, may I repost it? (@vintagebijouxbyaramtaj)", "16:20"),
 b_in("I love them!! Of course ✦", "16:41"),
]
ES2 = [
 lab("05 · Enviada"),
 b_out("¡Tu pieza ya va en camino! Paquetería: [paquetería] · Guía: [número]. Gracias por darle a una pieza vintage su siguiente capítulo. ✦", "09:10"),
 lab("06 · Seguimiento · una vez, a las 24 h"),
 b_out("Hola, [Nombre], te escribo por [pieza]. Hoy sigue disponible; con gusto te mando un video puesta. Sin presión.", "18:00"),
 lab("07 · Vendida → similares + Circle"),
 b_out("Lo siento mucho, [Nombre]: [pieza] acaba de encontrar nuevo hogar. Quizá te gusten estas: [1–2 links]. Únete al Circle y ve cada drop 24 h antes: [link].", "12:40"),
 lab("08 · Reseña y foto"),
 b_out("¡Espero que te encante, [Nombre]! Unas palabras sobre tu pieza significarían mucho. Si compartes una foto usándola, ¿puedo publicarla? (@vintagebijouxbyaramtaj)", "16:20"),
 b_in("¡Me encantaron! Claro que sí ✦", "16:41"),
]
page("", "07 · WhatsApp", """
<p class="eyebrow">07 · Message templates · part one</p>
<h2 class="sm">The conversation, <em>start to paid</em></h2>
<div class="phones">""" + phone("English", EN1) + phone("Español", ES1) + """</div>
<p class="cap" style="margin-top:10px;text-align:center">The first bubble is the message the site pre-fills. [Brackets] change per chat; """ + PH("double brackets") + """ need Aram’s data once. Save each as a WhatsApp Business quick reply.</p>
""")
page("", "07 · WhatsApp", """
<p class="eyebrow">07 · Message templates · part two</p>
<h2 class="sm">After the sale — and when it’s <em>gone</em></h2>
<div class="phones">""" + phone("English", EN2) + phone("Español", ES2) + """</div>
<div class="grid" style="grid-template-columns:repeat(3,1fr);gap:18px;margin-top:18px">
  <div><p class="mini-h">Labels</p><div class="wlabels"><span>New</span><span>Qualified</span><span>Quoted</span><span style="background:var(--velvet);color:var(--marfil);border-color:var(--velvet)">Paid</span><span style="background:var(--ink);color:var(--marfil);border-color:var(--ink)">Shipped</span><span style="color:var(--muted)">Lost</span></div></div>
  <div><p class="mini-h">Quick replies</p><p class="cap" style="margin:0">/hola /quote /pay /reserved /shipped /follow /sold /review</p></div>
  <div><p class="mini-h">Tone</p><p class="cap" style="margin:0">Her name first · one ✦ at most · never pushy · USD exactly as on the site · Aram confirms the final price.</p></div>
  <div>""" + ic("chat", 20, "var(--velvet)") + """<p class="mini-h" style="margin-top:6px">Thursday broadcast</p><p class="cap" style="margin:0">A WhatsApp list of buyers who said yes to news: three photos, one link — same day as the Circle email.</p></div>
  <div>""" + ic("eye", 20, "var(--velvet)") + """<p class="mini-h" style="margin-top:6px">Status as shop window</p><p class="cap" style="margin:0">On drop days, repost the hero piece to WhatsApp status.</p></div>
  <div>""" + ic("chart", 20, "var(--velvet)") + """<p class="mini-h" style="margin-top:6px">One sheet, every sale</p><p class="cap" style="margin:0">Date, SKU, city, USD price, shipping, Circle code y/n, courier — it feeds the Monday snapshot.</p></div>
</div>
""")

# ================================================================= 13 · WEEKLY RHYTHM WHEEL
def wheel():
    days = [("MON","Teaser","#DAC293","#1C1814","eye"),("TUE","Reply","#E9E1D2","#6B6156","chat"),("WED","Reel","#9A5B2E","#EFE6D6","play"),
            ("THU","Circle","#7A5C24","#EFE6D6","lock"),("FRI","Drop","#8C0F24","#EFE6D6","drop"),("SAT","Reply","#E9E1D2","#6B6156","chat"),("SUN","Recap","#1C1814","#EFE6D6","archive")]
    cx = cy = 190; R1, R2 = 70, 175
    s = ['<svg viewBox="0 0 380 380" style="width:100%;display:block" font-family="Jost, sans-serif">']
    n = len(days)
    for i, (d, t, fill, tc, icn) in enumerate(days):
        a1 = -math.pi / 2 + i * 2 * math.pi / n + .012; a2 = -math.pi / 2 + (i + 1) * 2 * math.pi / n - .012
        p = lambda r, a: (cx + r * math.cos(a), cy + r * math.sin(a))
        x1, y1 = p(R2, a1); x2, y2 = p(R2, a2); x3, y3 = p(R1, a2); x4, y4 = p(R1, a1)
        s.append('<path d="M%.1f %.1f A%d %d 0 0 1 %.1f %.1f L%.1f %.1f A%d %d 0 0 0 %.1f %.1f Z" fill="%s"/>' % (x1, y1, R2, R2, x2, y2, x3, y3, R1, R1, x4, y4, fill))
        am = (a1 + a2) / 2; mx, my = p((R1 + R2) / 2 + 8, am)
        s.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="7.5" letter-spacing="1.6" fill="%s" opacity=".85">%s</text>' % (mx, my - 18, tc, d))
        s.append('<use href="#i-%s" x="%.1f" y="%.1f" width="16" height="16" style="color:%s"/>' % (icn, mx - 8, my - 12, tc))
        s.append('<text x="%.1f" y="%.1f" text-anchor="middle" font-size="15" font-family="Cormorant Garamond, serif" fill="%s">%s</text>' % (mx, my + 18, tc, t))
    s.append('<text x="%d" y="%d" text-anchor="middle" font-size="7" letter-spacing="2" fill="#7A5C24">EVERY</text>' % (cx, cy - 6))
    s.append('<text x="%d" y="%d" text-anchor="middle" font-size="22" font-style="italic" font-family="Cormorant Garamond, serif" fill="#8C0F24">week</text></svg>' % (cx, cy + 16))
    return "".join(s)
page("", "08 · Content", """
<p class="eyebrow">08 · Content rhythm</p>
<h2 class="sm">A rhythm people can <em>learn</em></h2>
<div style="display:grid;grid-template-columns:3.7in 1fr;gap:24px;align-items:center">
  <div>""" + wheel() + """</div>
  <ul class="rhythm-cap">
    <li><b>Mon</b>2–3 Stories: a detail, a signature, the drop hour.</li>
    <li><b>Wed</b>One reel, Aram wearing a piece.</li>
    <li><b>Thu</b>Circle email + WhatsApp broadcast — link only for them.</li>
    <li><b>Fri</b>Public drop at a fixed hour; 8-frame Stories.</li>
    <li><b>Sun</b>Recap: reserved, sold, what’s left.</li>
    <li><b>Tue · Sat</b>Reply, pack, ship. No new posts needed.</li>
  </ul>
</div>
<div class="grid tight-tag" style="grid-template-columns:repeat(4,1fr);gap:12px;margin-top:18px">
  <div>""" + pic("p04", style="aspect-ratio:4/5.4") + """<p class="cap">Mon · piece of the week</p></div>
  <div>""" + pic("carnHand", style="aspect-ratio:4/5.4") + """<p class="cap">Wed · reel still</p></div>
  <div>""" + pic("p08", style="aspect-ratio:4/5.4", pos="50% 30%") + """<p class="cap">Thu · Circle first</p></div>
  <div>""" + pic("p01", style="aspect-ratio:4/5.4") + """<p class="cap">Fri · just in</p></div>
</div>
""")

# ================================================================= 14 · DROP-DAY STORIES
def story(i, key, pos, kicker, title, extra="", stamp=""):
    prog = "".join('<i class="%s"></i>' % ("on" if k <= i else "") for k in range(1, 9))
    return ('<div><div class="story">%s<div class="shade"></div><div class="prog">%s</div>'
            '<div class="who"><span class="av"><svg class="iso"><use href="#at-iso"/></svg></span>vintagebijouxbyaramtaj</div>%s'
            '<div class="ov"><div class="k">%s</div><div class="t">%s</div>%s</div></div></div>'
            % (pic(key, pos=pos, alt=title), prog, stamp, kicker, title, extra))
page("", "08 · Content", """
<p class="eyebrow">08 · Drop day · eight Stories</p>
<h2 class="sm">Friday, frame by <em>frame</em></h2>
<div class="stories">
""" + story(1, "lapisVel", "50% 50%", "Drop II", "Today at <em>" + "[[time]]" + "</em>", '<span class="stk">⏱ Countdown</span>') + \
      story(2, "givVel", "38% 50%", "Givenchy · 1980s", "The mark on the <em>clasp</em>") + \
      story(3, "carnStory", "50% 40%", "Worn by Aram", "Bold <em>Scroll</em>") + \
      story(4, "trio", "50% 40%", "Each exists once", "The <em>drop</em>") + \
      story(5, "lapisEar", "50% 30%", "Ciner · $155", "Faux <em>lapis</em>", '<span class="stk">🔗 Shop the drop</span>') + \
      story(6, "stjProfile", "50% 30%", "St. John · $185", "Which to <em>gift</em>?", '<div class="poll">Poll<div><span>This one</span><span>Show more</span></div></div>') + \
      story(7, "unbox", "50% 40%", "Circle saw it first", "Join the <em>Circle</em>", '<span class="stk">🔗 Join · 10% off</span>') + \
      story(8, "givShirt", "50% 30%", "Evening update", "What’s <em>left</em>", "", '<div class="stamp">RESERVED</div>') + """
</div>
<div class="grid lining" style="grid-template-columns:repeat(4,1fr);gap:4px 12px;margin-top:10px">
  <p class="scap"><b>1</b>Cover + countdown sticker</p><p class="scap"><b>2</b>Macro of the signature</p><p class="scap"><b>3</b>Worn, 5–8 s video</p><p class="scap"><b>4</b>The whole drop, one frame</p>
  <p class="scap"><b>5</b>Link sticker to the site</p><p class="scap"><b>6</b>Poll — sends and replies</p><p class="scap"><b>7</b>Circle link sticker</p><p class="scap"><b>8</b>Reserved / sold stamps</p>
</div>
<p class="cap" style="margin-top:6px">Short and subtitled — long selling sequences no longer perform. All frames are AI mock-ups from Aram’s real pieces; prices are catalogue prices.</p>
""")

# ================================================================= 15 · REELS
def reel(key, pos, title, sub, real=False):
    return ('<div class="reel"><div class="pic im-%s" style="background-position:%s"><div class="play"><span>%s</span></div>%s</div><b>%s</b><span class="s">%s</span></div>'
            % (key, pos, ic("play", 14).replace("i-play", "i-drop") if False else '<svg style="width:11px;height:11px" viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z" fill="#EFE6D6"/></svg>',
               "" if real else '<span class="tag-ai fig-tag">AI mock-up from your piece</span>', title, sub))
page("", "08 · Content", """
<p class="eyebrow">08 · Six reels for the season</p>
<h2 class="sm">Six reels, one <em>formula</em></h2>
<div class="reels">
""" + reel("givVel", "40% 50%", "The mark on the back", "Macro of a signature, then worn.") + \
      reel("carnStory", "50% 40%", "One piece, three nights", "Posada, Christmas Eve, the 31st.") + \
      reel("unbox", "50% 40%", "Wrapping a one of one", "Box, ribbon, the card — 20 s.") + \
      reel("trio", "50% 50%", "30-second gift guide", "Under $160, price on screen.") + \
      reel("stjBooks", "50% 40%", "Where it has been", "Designer, decade, found in Europe.") + \
      reel("band", "50% 50%", "Gone to a new home", "Archive montage for January.", real=True) + """
</div>
<p class="mini-h" style="margin-top:18px">Caption formula</p>
<div class="formula">
  <div><span class="n">1</span><b>Hook</b><span>Designer + decade.<br><i>“Givenchy, 1980s.”</i></span></div>
  <div><span class="n">2</span><b>Story</b><span>One line on why it’s special.</span></div>
  <div><span class="n">3</span><b>Detail</b><span>Clasp, clip or pierced, condition.</span></div>
  <div><span class="n">4</span><b>Ask</b><span><i>“One of one. Ask about this piece — link in bio.”</i></span></div>
</div>
<p class="cap" style="margin-top:12px">English first, Spanish below. Watch sends and saves, not likes. The Archive is social proof: every sold piece stays visible — screenshot it for Sunday recaps and the January reel.</p>
""")

# ================================================================= 16 · WEBSITE LEVERS (wireframe)
def co(n, top, left): return '<span class="callout" style="top:%s;left:%s">%d</span>' % (top, left, n)
page("", "09 · Website", """
<p class="eyebrow">09 · Website levers · already built</p>
<h2 class="sm">The site sells between <em>chats</em></h2>
<div style="display:grid;grid-template-columns:3.55in 1fr;gap:22px;align-items:start">
 <div>
  <div class="browser"><div class="chrome"><i></i><i></i><i></i><span>aramtajvintage.com</span></div>
   <div class="wf">
    <div class="abar">The Winter Season · Join the Circle (10%)</div>
    <div class="nav"><span>Shop · Designers</span><svg class="wordmark"><use href="#at-wordmark"/></svg><span>USD · MXN</span></div>
    """ + pic("lapisVel", h="1.05in", pos="50% 55%", tag=False) + """
    <div class="wblock"><div class="t">Christmas in <em>vintage</em></div>
     <div class="thumbs">""" + "".join(pic(k, tag=False) for k in ["lapisEar","carnHand","pearlFlat","stjBooks","givShirt"]) + """</div></div>
    <div class="popup"><div class="t">See every drop <em>24 h early</em></div><div class="in"></div><div class="btn">Join the Circle</div></div>
    """ + co(1, "1px", "calc(100% - 24px)") + co(2, "150px", "calc(100% - 24px)") + co(3, "52px", "50%") + """
   </div></div>
  <div class="browser" style="margin-top:10px"><div class="chrome"><i></i><i></i><i></i><span>/piece/avon-bold-scroll…</span></div>
   <div class="wf"><div class="claim">""" + pic("carnHand", tag=False) + """
    <div><div class="t">Avon “Bold Scroll” faux carnelian</div><div class="pr lining">$125 USD · ≈ MXN</div>
     <div class="opt on">● I want to buy it</div><div class="opt">○ More photos / video</div><div class="opt">○ Measurements / condition</div>
     <div class="btn" style="margin-top:6px">Continue on WhatsApp</div></div></div>
    """ + co(4, "10px", "calc(100% - 26px)") + co(5, "auto;bottom:8px", "8px") + """
   </div></div>
  <p class="cap"><span class="tag-ai" style="position:static">AI mock-up from your piece</span> Schematic of the live site, not a screenshot.</p>
 </div>
 <ul class="levers">
  <li><span class="callout">1</span><span><b>Announcement bar.</b> Add the order-by date in the last shipping week. Remove “seasonal prices” unless real.</span><span class="u">Each phase</span></li>
  <li><span class="callout">2</span><span><b>Winter block.</b> 5 festive pieces on rouge. Swap sold pieces at once; rotate after each drop.</span><span class="u">Mondays</span></li>
  <li><span class="callout">3</span><span><b>Circle pop-up.</b> 7 s / 45% scroll, once per session. Live after the privacy notice.</span><span class="u">At launch</span></li>
  <li><span class="callout">4</span><span><b>Claim sheet.</b> Intent + name + city → pre-filled WhatsApp. Fires <i>whatsapp_click</i> + Pixel Contact.</span><span class="u">Built</span></li>
  <li><span class="callout">5</span><span><b>Reserved / Sold · Archive.</b> Reserved blocks enquiries; Sold moves to the Archive. VANTA updates within """ + PH("SLA") + """ until Shopify is connected.</span><span class="u">Same day</span></li>
 </ul>
</div>
<div class="note" style="margin-top:14px"><b>Monday checklist, Aram → VANTA:</b> 5 festive pieces · drop list (SKUs) and hour · pieces paid (→ Reserved) and shipped (→ Sold) · new photos to replace 600 px images.</div>
""")

# ================================================================= 17 · PAID BOOST
page("dark", "10 · Paid boost", """
<div style="display:grid;grid-template-columns:1fr 2.2in;gap:24px;align-items:start">
 <div>
  <p class="eyebrow">10 · Paid boost · optional, small</p>
  <h2>Only if a reel has already <em>earned</em> it</h2>
  <p class="lead" style="color:rgba(239,230,214,.86)">Ads are Phase 3. But one standout December reel can get a small Click-to-WhatsApp push.</p>
 </div>
 """ + pic("stjProfile", h="3.1in", pos="50% 30%") + """
</div>
<div class="stat-row" style="margin:22px 0 6px">
 <div><b>$0.30–1.00</b><span>CPC · LATAM · USD</span></div>
 <div><b>$1–3</b><span>Per conversation</span></div>
 <div><b>~$5</b><span>Per day to start</span></div>
 <div><b>7–10</b><span>Test days """ + PROP + """</span></div>
</div>
<p class="cap">Vendor estimates from our research, not Aram’s data; Mexico CPM unverified. Order of magnitude only.</p>
<p class="mini-h" style="margin-top:20px">If Aram says yes</p>
<div class="steps">
 <div>""" + ic("heart", 22) + """Pick the reel with the most sends in 72 h.</div>
 <div>""" + ic("chat", 22) + """Boost in Mexico, Click-to-WhatsApp, pre-filled with the piece.</div>
 <div>""" + ic("card", 22) + """Budget """ + PH("USD / day") + """, set by Aram.</div>
 <div>""" + ic("check", 22) + """Measure to the sale: chats labelled <i>Paid</i>.</div>
</div>
<p class="pull" style="font-size:16pt;border-color:var(--arena);margin-top:22px">Organic first. Pay only to amplify what people already send to their friends.</p>
""")

# ================================================================= 18 · RESPONSIBILITIES
def lane(cls, who, items):
    return ('<div class="lane %s"><h4>%s<span>%d</span></h4><ul>%s</ul></div>' % (cls, who, len(items),
            "".join('<li><span class="bx"></span><span>%s<span class="w">%s</span></span></li>' % (t, w) for t, w in items)))
page("", "11 · Who does what", """
<p class="eyebrow">11 · Responsibilities &amp; checklist</p>
<h2 class="sm">Who does <em>what</em>, by when</h2>
<div class="lanes">
""" + lane("a", "Aram", [("Launch date; CIRCLE10, seasonal prices, gift wrap", "Fri 27 Nov"),
                         ("Call courier(s); choose the main one", "Mon 30 Nov"),
                         ("Payment details; privacy notice text", "Mon 30 Nov"),
                         ("WhatsApp Business: labels, quick replies, hours", "Before launch"),
                         ("Drop I list, 5 festive pieces, teaser footage", "Mon 30 Nov"),
                         ("Gift guide picks I and II", "Fri 4 · Fri 11 Dec"),
                         ("Monday checklist; film the Wednesday reel", "Weekly")]) + \
      lane("v", "VANTA", [("Email provider + welcome email + webhook", "Before launch"),
                          ("Privacy page + footer link; bar and pop-up copy", "Before launch"),
                          ("Launch email, Stories copy, captions", "Launch −2 days"),
                          ("Gift guide carousels + emails", "Mon 7 · Mon 14 Dec"),
                          ("Update site, Thursday email, KPI snapshot", "Weekly"),
                          ("Swap sold pieces out of posts and guides", "Same day")]) + \
      lane("b", "Both", [("GA4 + Meta Pixel accounts in Aram’s name; IDs in Vercel", "Before launch"),
                         ("30-min call: the first four decisions", "This week"),
                         ("Launch-day check", "Launch day"),
                         ("Post-season review: what to keep for the USA", "Week of 11 Jan")]) + """
</div>
<p class="cap" style="margin-top:14px">VANTA Creative Lab is Jair’s studio. Anything touching Aram’s Shopify store, DNS or payments waits for his explicit go-ahead.</p>
""")

# ================================================================= 19 · OPEN DECISIONS
DECS = [("Launch date","Proposal: Tue 1 Dec, Circle email in the morning.","Aram · 27 Nov",True),
        ("CIRCLE10","10%? One use, piece price only, expiry, with free shipping?","Aram · 27 Nov",True),
        ("Seasonal prices","Real reduced pieces — or remove the line.","Aram · 27 Nov",True),
        ("Gift wrap &amp; card","Offer it? Included or charged? Cost.","Aram · 27 Nov",True),
        ("Courier &amp; dates","Main courier; Christmas and Reyes order-by.","Aram · 30 Nov",False),
        ("Email provider","Klaviyo now (our pick) vs Shopify Email later.","Jair · 27 Nov",False),
        ("Payment &amp; currency","Bank details; total charged in USD or MXN?","Aram · 30 Nov",False),
        ("Drop day &amp; hour","Proposal: Circle Thu, public Fri, fixed time.","Aram · 30 Nov",False),
        ("WhatsApp number &amp; hours","Sales number on WA Business; reply hours.","Aram · 30 Nov",False),
        ("Privacy notice","Legal text from Aram; needed before collecting emails.","Aram · 30 Nov",False),
        ("Paid boost","Yes with a daily budget, or wait for Phase 3.","Aram · mid-Dec",False),
        ("The featured pieces","Confirm the 8 post pieces are still available before scheduling.","Aram · weekly",False)]
page("velvet", "12 · Open decisions", """
<p class="eyebrow">12 · Open decisions</p>
<h2 class="sm">Twelve <em>answers</em> we need</h2>
<p class="lead" style="font-size:12.5pt;color:rgba(239,230,214,.88)">Nothing here is invented. The four outlined tiles unlock the launch.</p>
<div class="decs">""" + "".join('<div class="%s"><span class="n lining">%02d</span><b>%s</b><span>%s</span><span class="by">%s</span></div>' % ("key" if k else "", i + 1, t, s, b) for i, (t, s, b, k) in enumerate(DECS)) + """</div>
""")

# ================================================================= 20 · CLOSING
page("velvet cover-split", "", """
<div class="left" style="justify-content:space-between">
  <svg class="iso" style="width:.8in;color:var(--arena)"><use href="#at-iso"/></svg>
  <div>
    <p class="eyebrow">Christmas in vintage</p>
    <p style="font-family:var(--serif);font-weight:300;font-size:32pt;line-height:1.1;margin:0 0 16px">“For the women who collect memories, <em style="color:var(--arena)">not just jewellery</em>.”</p>
    <p class="small">— Aram Taj</p>
    <hr class="rule" style="width:1in;margin:22px 0;border-color:var(--arena)">
    <p class="lead" style="font-size:13pt;color:rgba(239,230,214,.9)">Next step: a 30-minute call to settle the first four decisions, so the Circle opens before the first Friday of December.</p>
  </div>
  <div>
    <svg class="logo" style="width:2.6in;color:var(--arena);margin-bottom:18px"><use href="#at-logo"/></svg>
    <div class="vanta-sign" style="color:rgba(239,230,214,.7);line-height:1.9">Prepared by <b style="color:var(--arena)">VANTA Creative Lab</b><br>aramtajvintage.com · @vintagebijouxbyaramtaj</div>
  </div>
</div>
""" + pic("stjProfile", pos="50% 30%", style="height:11in", alt="St. John door knocker earrings in profile"), chrome=False)

# ---------------------------------------------------------------- assemble
html = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>The Winter Season</title>'
        '<style>' + FONTS + BASE_CSS + EXTRA_CSS + IMG_CSS + '</style></head><body>' + SYMBOLS + ICON_DEFS + "\n".join(pages) + '</body></html>')

def smart(m):
    return re.sub(r"(?<=[A-Za-z0-9\]])'(?=[A-Za-z])", "’", m.group(0))
head_part, body_part = html.split("<body>", 1)
body_part = re.sub(r">[^<]+<", smart, body_part)
html = head_part + "<body>" + body_part

out = HERE / "Aram-Taj-Winter-Season-Strategy.html"
out.write_text(html, encoding="utf-8")
print("pages:", len(pages), "size KB:", len(html) // 1024)
