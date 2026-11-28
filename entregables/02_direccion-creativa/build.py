# -*- coding: utf-8 -*-
"""Aram Taj · Creative Direction album, v2 (visual edition).

    python build.py            -> Aram-Taj-Creative-Direction.html
    python build.py --debug    -> _debug.html, flags pages whose content overflows
    bash ../_shared/pdf.sh Aram-Taj-Creative-Direction.html Aram-Taj-Creative-Direction.pdf

Reads the shared brand files (_shared/doc-base.css, _shared/brand-symbols.svg.html) at build time.
Aram's product photos are read from git HEAD (her original shots): the working copies in
public/pieces have since been retouched, and "Your photo" must mean her photo.
"""
import base64, io, os, re, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
ENT = os.path.join(ROOT, "entregables")
DEBUG = "--debug" in sys.argv
GIT_REF = "ffea3e5"  # commit holding Aram's original piece photos

# ------------------------------------------------------------------ images
SRC = {
    # Aram's real photos (editorial: unchanged in the repo)
    "hero_wide": "public/editorial/hero-wide.jpg",
    "hero_tall": "public/editorial/hero-tall.jpg",
    "aram": "public/editorial/aram.jpg",
    "edit_band": "public/editorial/edit-band.jpg",
}
for k in ["n004", "n004-2", "n006", "e015", "e026", "e025", "n002-2", "s002-2", "br001", "b008",
          "e027", "r001", "b002", "e017", "e004", "e020", "e021", "n001", "e016"]:
    SRC[k.replace("-", "_")] = f"git:public/pieces/vb-{k}.jpg"
# AI references (set-ups, not her pieces)
for k, f in {"ai_flatlay": "01-flatlay-ventana", "ai_macro": "02-firma-macro", "ai_ear": "03-oreja-escala",
             "ai_winter": "04-winter-terciopelo", "ai_hand": "05-mano-escala", "ai_setup": "06-setup-casero",
             "ai_unbox": "07-reel-unboxing", "ai_grid": "08-grid-catalogo", "ai_neck": "09-cuello-editorial",
             "ai_gift": "10-regalo-navidad"}.items():
    SRC[k] = f"entregables/_assets/ref-ia/{f}.jpg"
for k in ["bodegon", "cognac", "firma", "piel", "salon"]:
    SRC["ai_" + k] = f"brand/photo-direction/{k}.png"
# AI mock-ups made from her real pieces
for i, f in enumerate(["01-lapis-oreja-post", "02-lapis-terciopelo-navidad", "03-carneola-mano-post", "04-carneola-story",
                       "05-stjohn-libros-post", "06-stjohn-perfil-story", "07-givenchy-camisa-post",
                       "08-givenchy-terciopelo-navidad", "09-perlas-caja-regalo", "10-perlas-flatlay-navidad",
                       "11-gift-guide-trio", "12-givenchy-unboxing-reel"], 1):
    SRC[f"c{i:02d}"] = f"entregables/_assets/contenido-ia/{f}.jpg"
for i, f in enumerate(["01-post-just-in-ciner", "02-post-christmas-in-vintage", "03-story-claim-avon",
                       "04-post-piece-of-the-week-stjohn", "05-story-manifesto", "06-post-givenchy-collar",
                       "07-post-gift-guide", "08-story-unboxing-circle"], 1):
    SRC[f"p{i:02d}"] = f"entregables/07_contenido/posts/{f}.jpg"

BIG = {"hero_wide", "hero_tall", "aram", "edit_band", "e015", "ai_setup", "c01", "c03", "c05", "c07", "c10",
       "p01", "c12", "c08", "c02"}
_cache = {}


def _open(path):
    if path.startswith("git:"):
        raw = subprocess.run(["git", "show", f"{GIT_REF}:{path[4:]}"], cwd=ROOT, capture_output=True, check=True).stdout
        return Image.open(io.BytesIO(raw))
    return Image.open(os.path.join(ROOT, path))


def img(key):
    if key not in _cache:
        im = _open(SRC[key]).convert("RGB")
        lim = 1200 if key in BIG else 760
        im.thumbnail((lim, lim), Image.LANCZOS)
        b = io.BytesIO()
        im.save(b, "JPEG", quality=80, optimize=True, progressive=True)
        _cache[key] = "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
    return _cache[key]


def is_mock(key):
    return key[:1] in "pc" and key[1:3].isdigit()


def tag(key):
    if key.startswith("ai_"):
        return '<span class="tag-ai">AI reference</span>'
    if is_mock(key):
        return '<span class="tag-ai tag-mock">AI mock-up from your piece</span>'
    return ""


def fig(key, h, cap="", pos="center", cls="", style="", inner=""):
    capd = f"<figcaption>{cap}</figcaption>" if cap else ""
    return (f'<figure class="f {cls}" style="{style}"><div class="fi" style="height:{h}">'
            f'<img src="{img(key)}" style="object-position:{pos}" alt="">{tag(key)}{inner}</div>{capd}</figure>')


def bleed(key, side="right", width="46%", pos="center", cap=""):
    c = f'<span class="bleed-cap">{cap}</span>' if cap else ""
    return (f'<div class="bleed {side}" style="width:{width}"><img src="{img(key)}" '
            f'style="object-position:{pos}" alt="">{tag(key)}{c}</div>')


def annot(key, h, calls, pos="center", cap="", w="100%"):
    """Annotated photo. calls: (x, y, lx, ly, text, side) in % of the box; side l = label right of point."""
    lines, dots, labels = "", "", ""
    for i, (x, y, lx, ly, t, side) in enumerate(calls, 1):
        lines += f'<line x1="{x}" y1="{y}" x2="{lx}" y2="{ly}" vector-effect="non-scaling-stroke"/>'
        dots += f'<i class="adot" style="left:{x}%;top:{y}%"></i>'
        labels += f'<span class="alab {side}" style="left:{lx}%;top:{ly}%"><b>{i}</b>{t}</span>'
    inner = f'<svg class="aline" viewBox="0 0 100 100" preserveAspectRatio="none">{lines}</svg>{dots}{labels}'
    return fig(key, h, cap, pos, style=f"width:{w}", inner=inner)


# ------------------------------------------------------------------ icons (24×24, stroke)
IC = {
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    "window": '<rect x="4" y="3" width="16" height="18"/><path d="M12 3v18M4 12h16"/>',
    "bulboff": '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/><path d="M3 3l18 18"/>',
    "flashoff": '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/><path d="M3 3l18 18"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "phone": '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    "tripod": '<rect x="8" y="2" width="8" height="5" rx="1"/><path d="M12 7v4M12 11l-6 10M12 11l6 10M12 11v10"/>',
    "grid": '<rect x="3" y="3" width="18" height="18"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
    "lock": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    "timer": '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>',
    "lens": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
    "sparkle": '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    "sign": '<path d="M3 16c3 0 4-8 6-8s0 8 2 8 3-5 5-5 2 3 5 3"/><path d="M3 20h18"/>',
    "pin": '<path d="M12 21s-7-6.3-7-11a7 7 0 0 1 14 0c0 4.7-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    "heart": '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    "send": '<path d="M3 11l18-8-7 18-3-7z"/><path d="M11 14l10-11"/>',
    "cal": '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "mail": '<rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/>',
    "gift": '<rect x="3" y="9" width="18" height="5"/><rect x="5" y="14" width="14" height="7"/><path d="M12 9v12M12 9c-2-4-6-4-6-1.5S12 9 12 9c2-4 6-4 6-1.5S12 9 12 9"/>',
    "eye": '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    "save": '<path d="M6 3h12v18l-6-4-6 4z"/>',
    "chat": '<path d="M4 5h16v11H9l-5 4z"/>',
    "box": '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    "camera": '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l2-3h4l2 3"/>',
    "play": '<circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/>',
    "mic": '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    "text": '<path d="M4 6V4h16v2M12 4v16M9 20h6"/>',
    "check": '<path d="M4 12l5 5L20 6"/>',
    "x": '<path d="M5 5l14 14M19 5L5 19"/>',
    "hand": '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7c0 4.5-3 8-7 8-3 0-4.5-1.5-6-4l-2-3.5a1.5 1.5 0 0 1 2.5-1.6L8 14"/>',
    "users": '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 3-5.5 6-5.5s6 2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c3 0 5 2 5 5"/>',
    "link": '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
    "chart": '<path d="M5 20V11M11 20V5M17 20v-6M3 20h18"/>',
    "edit": '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
    "battery": '<rect x="2" y="8" width="18" height="9" rx="1"/><path d="M22 11v3M5 11v3M8 11v3M11 11v3"/>',
    "cloud": '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.5 3.5 0 0 1 0 7z"/>',
    "shirt": '<path d="M8 3l4 3 4-3 5 4-3 3v11H6V10L3 7z"/>',
    "folder": '<path d="M3 6h6l2 2h10v11H3z"/>',
    "tag": '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    "music": '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    "cc": '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 11h4M13 11h4M7 14h10"/>',
    "frame": '<path d="M6 2v16h16M2 6h16v16"/>',
    "star": '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    "ruler": '<rect x="2" y="8" width="20" height="8"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
    "drop": '<path d="M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12z"/>',
    "board": '<rect x="6" y="3" width="12" height="18" transform="rotate(-8 12 12)"/>',
    "cloth": '<path d="M4 6h16l-2 14H6z"/><path d="M8 6c0-2 1.5-3 4-3s4 1 4 3"/>',
    "repeat": '<path d="M4 10a8 8 0 0 1 14-4l2 2M20 4v4h-4M20 14a8 8 0 0 1-14 4l-2-2M4 20v-4h4"/>',
    "cut": '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5 20 18M8.5 16.5 20 6"/>',
}


def ic(name, cls=""):
    return f'<svg class="ic {cls}" viewBox="0 0 24 24">{IC[name]}</svg>'


# ------------------------------------------------------------------ pages
PAGES = []


def page(html, cls="", section="", head=True, foot=True, hl=None, fl=None, hr=None, fr=None, chapter=None):
    PAGES.append(dict(cls=cls, section=section, html=html, head=head, foot=foot, hl=hl, fl=fl, hr=hr, fr=fr,
                      chapter=chapter))


def src(t):
    return f'<p class="srcs">{t}</p>'


def opener(num, label, title, lede, extra=""):
    return f"""<div class="opener"><span class="bignum">{num}</span><p class="eyebrow">{label}</p>
    <h2 class="op-h">{title}</h2><p class="lede op-lede">{lede}</p>{extra}</div>"""


def tiles(items, cls=""):
    """Icon-led tiles: (icon, title, caption)."""
    return f'<div class="tiles {cls}">' + "".join(
        f'<div class="tile">{ic(i)}<b>{t}</b><span>{c}</span></div>' for i, t, c in items) + "</div>"


# =========================================================== COVER
page(f"""
{bleed('hero_tall', 'right', '44%', 'center 30%', 'Your photo · Elizabeth Taylor for Avon set, worn')}
<div class="cover-l">
  <svg class="logo cov-logo"><use href="#at-logo"/></svg>
  <div>
    <p class="eyebrow">Creative Direction</p>
    <h1 class="cov-title">Photo, Video<br>&amp; <em>Brand</em></h1>
    <p class="lede cov-lede">A visual guide to plan every shoot, every reel and every drop of Vintage Bijoux by Aram&nbsp;Taj.</p>
  </div>
  <div class="cov-meta"><span>Prepared for Aram Taj</span><span>by <b>VANTA Creative Lab</b></span><span>November 2026 · v2</span></div>
</div>
""", cls="dark", head=False, foot=False)

# =========================================================== CONTENTS
CHAPTERS = [
    ("brand", "The brand", "Who you are, who you speak to, how you sound."),
    ("bench", "What the best do", "Lessons from the vintage houses we admire."),
    ("styled", "Your pieces, styled", "What your content can look like, and how to shoot it."),
    ("photo", "Photography", "Light, set-up, six shots, phone, formats."),
    ("video", "Video", "Eight reels, storyboarded and timed."),
    ("system", "Content system", "Mix, grid, drop day, Stories, WhatsApp."),
    ("paid", "Paid content", "Phase 3: when and how."),
    ("planner", "Shoot planner", "Printable checklist and December calendar."),
]
rows = "".join(
    f'<li><span class="n">0{i+1}</span><div><h4>{t}</h4><p class="small">{d}</p></div>'
    f'<span class="pg">{{{{PG:{k}}}}}</span></li>' for i, (k, t, d) in enumerate(CHAPTERS))
page(f"""
{bleed('c07', 'left', '38%', 'center 40%')}
<div style="margin-left:3.75in">
  <p class="eyebrow">Contents</p>
  <h2>Inside this <em>album</em></h2>
  <p class="lede" style="font-size:13pt;max-width:5.2in;margin-bottom:14px">Look first, read second. Keep chapters 03, 04 and 08 next to your window.</p>
  <ol class="rows toc">{rows}</ol>
</div>
""", section="Contents", hl="4.6in", fl="4.6in")

# =========================================================== 01 BRAND
page(f"""
{bleed('hero_wide', 'right', '50%', '60% center', 'Your photo · crystal necklace, worn')}
<div style="width:4.4in">{opener('01', 'Chapter 01', 'The <em>brand</em>', '', '<p class="pull" style="font-size:20pt;margin-top:4px">“For the women who collect memories, not just jewellery.”</p><p class="small light">Aram Taj, on Instagram</p>')}</div>
""", cls="dark", section="01 · The brand", chapter="brand", hr="5.9in", fr="5.9in")

truths = [("star", "1 of 1", "Every piece exists once. When it’s gone, it goes to the Archive."),
          ("sign", "The signature is the filter", "~95% signed. The mark on the back is proof, and content."),
          ("pin", "Curated in Europe", "Found piece by piece. The hunt is a story."),
          ("heart", "Memories, not just jewellery", "Your words. Pieces with a past."),
          ("send", "Mexico, then the USA", "One brand, bilingual, the same look in both places.")]
page(f"""
<p class="eyebrow">01 · Who Aram Taj is</p>
<div class="hrow"><h2>One of one, <em>signed</em>.</h2><p class="lede" style="font-size:13pt;max-width:4.6in;margin:0">Signed costume jewellery, 1960s–1990s, chosen by one eye. Every photo should feel the same way: unhurried, precise, personal.</p></div>
{tiles(truths, 't5')}
<div class="strip3">{fig('c01', '2.9in', '', 'center 30%')}{fig('edit_band', '2.9in', 'Your photo · The current Edit', 'center 45%')}{fig('c05', '2.9in', '', 'center')}</div>
<div class="kw">Signed <i>·</i> Curated <i>·</i> Storied <i>·</i> Warm <i>·</i> Feminine <i>·</i> Collected</div>
""", section="01 · The brand")


def persona(key, pos, when, name, who, needs):
    n = "".join(f'<li>{ic(i)}<span>{t}</span></li>' for i, t in needs)
    return f"""<div class="persona">{fig(key, '2.2in', '', pos)}<span class="when">{when}</span><h3>{name}</h3>
    <p class="pw">{who}</p><p class="lbl">She needs to see</p><ul class="icl">{n}</ul></div>"""


page(f"""
<p class="eyebrow">01 · Audience</p>
<h2 style="margin-bottom:12px">Who you’re <em>shooting</em> for</h2>
<div class="cols-3" style="gap:.4in">
{persona('n002_2', 'center 40%', 'Now · Monterrey', 'The collector', 'Knows the names. Buys from Stories and DMs.',
         [("sign", "The signature, clearly"), ("hand", "The piece worn, real scale"), ("tag", "Condition and price, upfront")])}
{persona('c09', 'center 50%', 'December · gifting', 'The gift giver', 'Wants something no one else will give.',
         [("gift", "Ideas by price"), ("box", "How it arrives"), ("cal", "The last day to order")])}
{persona('c10', 'center', 'After the move · USA', 'The vintage hunter', 'Searches by designer and decade, buys online at night.',
         [("ruler", "Size in cm and inches"), ("eye", "Backs, clasps, wear"), ("frame", "The same clean background")])}
</div>
{src('Working personas built from how you sell today: validate them with the questions you get in DMs. Images: your photo (left), AI mock-ups from your pieces.')}
""", section="01 · The brand")

page(f"""
<p class="eyebrow">01 · Tone of voice</p>
<div class="cols-2" style="grid-template-columns:3.3in 1fr;gap:.45in">
  <div>
    <h2>A collector, talking to a <em>friend</em></h2>
    <ul class="dd2">
      <li><span class="ok">{ic('check')}</span>“Signed Kenneth Jay Lane, 1980s.”<s>“Beautiful earrings!!”</s></li>
      <li><span class="ok">{ic('check')}</span>“Small wear on the clip, photo 4.”<s>Hiding wear</s></li>
      <li><span class="ok">{ic('check')}</span>“1 of 1.” Calm and true.<s>“Only today!!! Hurry!!!”</s></li>
      <li><span class="ok">{ic('check')}</span>Gold-tone, glass, crystal.<s>“Gold” or “diamonds”</s></li>
    </ul>
    <p class="pull" style="font-size:17pt;margin-top:18px">“Some pieces are simply too special…”</p>
    <p class="small" style="padding-left:21px">Your words. This is the voice.</p>
  </div>
  <div class="igcmp">
    <div class="igp before"><p class="igl">Before</p><div class="igimg">{fig('e004', '2.6in', '', 'center')}</div>
      <p class="igc"><b>vintagebijouxbyaramtaj</b> Hermosos aretes azules disponibles!! Manda DM 💙💙</p></div>
    <div class="igp after"><p class="igl">After</p><div class="igimg">{fig('p01', '2.6in', '', 'center 30%')}</div>
      <p class="igc"><b>vintagebijouxbyaramtaj</b> <span class="serif">Evening blue, signed Ciner.</span> Faux lapis clip earrings with a chain halo, 3.5&nbsp;cm. Excellent vintage condition. $155 USD · 1 of 1. Claim it on WhatsApp, link in bio.</p></div>
  </div>
</div>
{src('Left image: your photo of the Ciner clips. Right: AI mock-up from the same piece. Details from your catalogue.')}
""", section="01 · The brand")


# positioning map (unchanged logic)
def dot(x, y, label, kind="o", anchor="start", dx=10, dy=4):
    X, Y = 40 + x * 440, 420 - y * 400
    if kind == "aram":
        c = f'<circle cx="{X}" cy="{Y}" r="9" fill="#7A5C24"/>'
    elif kind == "goal":
        c = f'<circle cx="{X}" cy="{Y}" r="11" fill="none" stroke="#7A5C24" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="{X}" cy="{Y}" r="4" fill="#7A5C24"/>'
    elif kind == "ref":
        c = f'<circle cx="{X}" cy="{Y}" r="5" fill="none" stroke="#6B6156" stroke-width="1.2"/>'
    else:
        c = f'<circle cx="{X}" cy="{Y}" r="5" fill="#6B6156"/>'
    fw = "500" if kind in ("aram", "goal") else "400"
    col = "#7A5C24" if kind in ("aram", "goal") else "#1C1814"
    return c + f'<text x="{X+dx}" y="{Y+dy}" text-anchor="{anchor}" font-family="Jost" font-size="12.5" font-weight="{fw}" fill="{col}">{label}</text>'


map_svg = f"""<svg viewBox="0 0 500 450" class="map">
<line x1="260" y1="20" x2="260" y2="420" stroke="#D6CBB9"/><line x1="40" y1="220" x2="480" y2="220" stroke="#D6CBB9"/>
<rect x="260" y="20" width="220" height="200" fill="#E9E1D2" opacity=".55"/>
<text x="470" y="210" text-anchor="end" font-family="Jost" font-size="9" letter-spacing="2" fill="#7A5C24">THE SPACE TO OWN</text>
<text x="260" y="14" text-anchor="middle" font-family="Jost" font-size="9.5" letter-spacing="2.5" fill="#6B6156">CURATED</text>
<text x="260" y="440" text-anchor="middle" font-family="Jost" font-size="9.5" letter-spacing="2.5" fill="#6B6156">MASS</text>
<text x="34" y="224" text-anchor="end" font-family="Jost" font-size="9.5" letter-spacing="2" fill="#6B6156" transform="rotate(-90 22 220)">MARKETPLACE</text>
<text x="490" y="224" font-family="Jost" font-size="9.5" letter-spacing="2" fill="#6B6156" transform="rotate(90 492 220)">EDITORIAL</text>
{dot(.74,.86,"Susan Caplan")}{dot(.85,.74,"Erstwhile")}{dot(.66,.6,"WGACA")}
{dot(.93,.45,"Logan Hollowell*", "ref", "end", -10)}{dot(.36,.72,"IG-native sellers")}
{dot(.16,.48,"Costura (Whatnot live)")}{dot(.3,.36,"Mexico DM sellers")}{dot(.1,.1,"Open marketplaces")}
{dot(.36,.9,"Aram today", "aram", "end", -14)}{dot(.82,.94,"Aram, next", "goal", "start", 16, 4)}
<path d="M 200 52 Q 290 22 382 38" fill="none" stroke="#7A5C24" stroke-width="1.2" marker-end="url(#arr)"/>
<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#7A5C24"/></marker></defs>
</svg>"""

page(f"""
<p class="eyebrow">01 · Positioning</p>
<div class="cols-2" style="grid-template-columns:5.5in 1fr;gap:.4in;align-items:start">
  <div>{map_svg}</div>
  <div>
    <h2 style="font-size:28pt">The curation is there. The <em>image</em> is the gap.</h2>
    {tiles([("users", "A person, not an algorithm", "Your eye and your face are the brand."),
            ("sign", "Signed and documented", "Show the mark, the decade, the condition."),
            ("repeat", "One look, everywhere", "Same light and backgrounds on site, feed and WhatsApp.")], 'tcol')}
  </div>
</div>
{src('Our reading of each brand’s public site and social channels, November 2026: a qualitative map, not a measurement. *Logan Hollowell is fine jewellery, included as your reference for tone and imagery.')}
""", section="01 · The brand")

sw = [("Ink", "#1C1814"), ("Onyx", "#100D0B"), ("Cream", "#F2EDE2"), ("Marfil", "#EFE6D6"), ("Sand", "#E9E1D2"),
      ("Line", "#D6CBB9"), ("Muted", "#6B6156"), ("Bronze", "#7A5C24"), ("Arena", "#DAC293"), ("Rouge", "#8C0F24"), ("Cognac", "#9A5B2E")]
swh = "".join(f'<div class="swatch"><i style="background:{c}"></i><span>{n}<br><small>{c}</small></span></div>' for n, c in sw)
page(f"""
<p class="eyebrow">01 · Visual identity</p>
<h2>The <em>system</em>, in one page</h2>
<div class="id-grid">
  <div class="id-b" style="background:var(--onyx);color:var(--arena)"><svg class="logo" style="width:86%"><use href="#at-logo"/></svg><span>Logo · arena on onyx (main)</span></div>
  <div class="id-b" style="background:var(--marfil);color:var(--ink)"><svg class="iso" style="width:40%"><use href="#at-iso"/></svg><span>Isotipo · AT</span></div>
  <div class="id-b" style="background:var(--velvet);color:var(--marfil)"><svg class="wordmark" style="width:84%"><use href="#at-wordmark"/></svg><span>Wordmark · marfil on rouge</span></div>
  <div class="id-b type" style="background:var(--sand)"><p class="t1">Cormorant <em>Garamond</em></p><p class="t2">Jost · details, prices</p><p class="t3">$185 USD · 1 OF 1 · CLIP</p></div>
</div>
<div class="sw-row">{swh}</div>
{tiles([("text", "Titles", "Cormorant, light, one word in italic."),
        ("frame", "Backgrounds", "Marfil, sand, linen by day; onyx and rouge for evening and Winter."),
        ("sign", "Sign-off", "Isotipo on the last frame. Full logo only from 240&nbsp;px wide, otherwise the wordmark.")], 't3 compact')}
""", section="01 · The brand")

# =========================================================== 02 BENCHMARK
def bm(icon, name, where, does, lesson, key=None, h="2.6in", pos="center"):
    d = "".join(f"<li>{x}</li>" for x in does)
    return f"""<div class="bm">{ic(icon, 'big')}<h3>{name}</h3><p class="where">{where}</p>
    <p class="lesson">{lesson}</p><ul class="dash small">{d}</ul>{fig(key, h, "Your version", pos) if key else ""}</div>"""


page(f"""
<p class="eyebrow">Chapter 02 · What the best do</p>
<h2>Lessons from the <em>best</em></h2>
<div class="cols-3" style="gap:.42in">
{bm("cal", "Susan Caplan", "UK · signed, curated vintage", ["New pieces every Friday, “when the new pieces go live”", "Edits: “Pearl Edit”, “Swarovski Crystals”", "Browse by designer, decade, material"], "A <em>ritual</em>: one fixed drop day.", "c01", "2.6in", "center 30%")}
{bm("mail", "Erstwhile", "New York · vintage &amp; antique since 2010", ["Literary voice: “Join the hunt”", "Newsletter with early access", "Clear 14-day returns"], "A <em>circle</em>: insiders see it first.", "c12", "2.6in", "center 55%")}
{bm("gift", "Logan Hollowell", "Los Angeles · your reference for feeling", ["Gift Guide in the navigation", "“Ready to Ship Gifts”", "Early-access “Goddess Collective”"], "An <em>edit</em>: gifts, guided.", "c11", "2.6in")}
</div>
{src('Sources: susancaplan.co.uk · erstwhilejewelry.com · loganhollowell.com, read November 2026. Quotes from their own sites.')}
""", cls="sand", section="02 · What the best do", chapter="bench")

page(f"""
<p class="eyebrow">02 · What the best do</p>
<div class="cols-4">
{bm("tag", "WGACA", "New York · luxury vintage", ["Gift guides by recipient and by price (“Under $750”)", "10% for joining the list"], "Gift edits by price: under $100 · $150 · $250.", "c09", "1.75in")}
{bm("camera", "IG-native sellers", "Big Oh Bijoux, Rare Bird, shopGemGossip", ["Big Oh Bijoux: “over 90 percent” of sales via Instagram", "New pieces almost daily"], "Instagram is the shop window; the site proves trust.", "c05", "1.75in")}
{bm("play", "Costura", "Live auctions on Whatnot", ["From ~$25k to $250k+ a year, selling live", "Lives previewed a week ahead"], "One monthly Live: “Open the suitcase”.", "n006", "1.75in", "center 55%")}
{bm("chat", "Mexico, by DM", "Tiempo al Tiempo, Betty Blue…", ["Sales close in DMs with an apartado (e.g. 50%)", "No signed vintage jewellery seller found in Monterrey"], "Write your apartado rules once and pin them.", "c03", "1.75in", "center 40%")}
</div>
<div class="nolonger"><p class="lbl">Stopped working in 2026</p>
<div class="cols-3"><p>{ic('x')} Product photos with no context</p><p>{ic('x')} Long sales sequences in Stories</p><p>{ic('x')} Polished perfection</p></div></div>
{src('Sources: whatgoesaroundnyc.com · Inverse 2021 · Coveteur 2022 · Glossy, Mar 2026 · Food &amp; Pleasure, Chilango · Journal of Antiques, Nov 2025. Monterrey finding not verified directly on Instagram.')}
""", section="02 · What the best do")

trend = [("80s luxury", 225), ("Brooch aesthetic", 110), ("Maximalist accessories", 105), ("Heirloom jewelry", 45)]
bars = "".join(f'<div class="tb"><span class="tl">{n}</span><div class="tbar"><i style="width:{v/225*100}%"></i><b>+{v}%</b></div></div>' for n, v in trend)
page(f"""
<p class="eyebrow">02 · The wind is with you</p>
<div class="cols-3" style="grid-template-columns:1.5fr 1fr 2in;gap:.42in">
  <div>
    <h2>2026 is asking for <em>exactly</em> this</h2>
    <p class="lbl">Pinterest Predicts 2026 · search growth</p>
    <div class="tbars">{bars}</div>
    <p class="for"><span>For Aram</span>Give your 1980s statement pieces and brooches their own edits.</p>
  </div>
  <div>
    <p class="lbl" style="margin-top:6px">What Instagram rewards</p>
    {tiles([("clock", "Watch time", "Hook in 1.5 seconds."), ("heart", "Likes", "Make her stop."), ("send", "Sends", "“This is so you.”"), ("star", "Originality", "Your own footage, no watermarks.")], 'tcol')}
  </div>
  <div>{fig('br001', '5.6in', 'Your photo · Ivana brooch', 'center 45%')}</div>
</div>
{src('Sources: Pinterest Predicts 2026 via National Jeweler, Jan 2026 · Adam Mosseri on ranking, Jan 2025 (Social Media Today; creators.instagram.com).')}
""", section="02 · What the best do")

# =========================================================== 03 YOUR PIECES, STYLED
page(f"""
<div class="show">
  <div class="show-t"><p class="eyebrow">Chapter 03 · Your pieces, styled</p><h2 class="op-h" style="font-size:34pt;margin:0">This is what your content <em>can look like</em></h2>
    <p class="small light" style="max-width:3.3in;margin:0">Eight posts and Stories made from five of your real pieces. They show the direction; your own photos, shot as in chapter 04, replace them.</p></div>
  <div class="show-r1">{fig('p01', '2.6in')}{fig('p02', '2.6in')}{fig('p04', '2.6in')}{fig('p06', '2.6in')}</div>
  <div class="show-r2">{fig('p07', '2.6in')}{fig('p03', '2.6in')}{fig('p05', '2.6in')}{fig('p08', '2.6in')}</div>
</div>
""", cls="dark", section="03 · Your pieces, styled", chapter="styled")

page(f"""
<p class="eyebrow">03 · Anatomy of a post</p>
<div class="cols-2" style="grid-template-columns:3.9in 1fr 2.74in;display:grid;gap:.32in;align-items:start">
  {annot('p01', '4.88in', [(18, 22, 4, 8, 'Window light from the side', 'l'), (70, 41, 60, 58, 'The piece, sharp, at eye line', 'l'),
                          (35, 82, 30, 70, 'Designer + one italic word', 'l'), (85, 93, 60, 97, 'Price · 1 of 1 · WhatsApp', 'l'),
                          (50, 4, 64, 14, 'Wordmark, small', 'l')], 'center')}
  <div>
    <h2 style="font-size:25pt">Five things every post <em>has</em></h2>
    {tiles([("sun", "One soft light", "From a window, from the side."), ("sparkle", "One hero", "One piece, in focus."),
            ("frame", "A brand background", "Marfil, sand, onyx or rouge."), ("text", "Few words", "Designer, one italic word, price."),
            ("sign", "A quiet sign-off", "Wordmark or isotipo, small.")], 'tcol')}
  </div>
  {annot('p03', '4.88in', [(50, 20, 8, 10, 'Window behind, warm rim', 'l'), (42, 58, 8, 48, 'Earring at real scale', 'l'), (50, 88, 8, 80, 'One button: claim it', 'l')], 'center')}
</div>
{src('Post: AI mock-up from your Ciner faux lapis clips. Story: AI mock-up from your Avon “Bold Scroll” earrings.')}
""", section="03 · Your pieces, styled")


def mini_setup(window="left", bg="#EFE6D6", view="top", board=True):
    wx = 8 if window == "left" else 172
    rays = (f'<path d="M22 40 L78 58M22 60 L76 62M22 80 L78 66" stroke="#C9A86A" stroke-width="2" fill="none"/>' if window == "left"
            else f'<path d="M158 40 L102 58M158 60 L104 62M158 80 L102 66" stroke="#C9A86A" stroke-width="2" fill="none"/>')
    bx = 160 if window == "left" else 14
    brd = f'<rect x="{bx}" y="34" width="6" height="56" fill="#fff" stroke="#1C1814"/>' if board else ""
    ph = {"top": '<rect x="82" y="96" width="16" height="24" rx="3" fill="#1C1814"/><text x="90" y="134" text-anchor="middle" font-size="8" font-family="Jost" fill="#6B6156">overhead</text>',
          "angle": '<rect x="82" y="96" width="16" height="24" rx="3" fill="#1C1814" transform="rotate(-20 90 108)"/><text x="90" y="134" text-anchor="middle" font-size="8" font-family="Jost" fill="#6B6156">45°</text>',
          "eye": '<rect x="82" y="96" width="16" height="24" rx="3" fill="#1C1814"/><text x="90" y="134" text-anchor="middle" font-size="8" font-family="Jost" fill="#6B6156">eye level, 1×–2×</text>'}[view]
    return f"""<svg viewBox="0 0 180 140" class="mini-setup"><rect x="{wx}" y="20" width="10" height="84" fill="#E9E1D2" stroke="#1C1814"/>
    <text x="{wx if window == "left" else wx+10}" y="14" text-anchor="{"start" if window == "left" else "end"}" font-size="8" font-family="Jost" fill="#1C1814">WINDOW</text>{rays}
    <rect x="62" y="38" width="56" height="48" fill="{bg}" stroke="#D6CBB9"/><circle cx="90" cy="62" r="7" fill="#DAC293" stroke="#7A5C24"/>{brd}{ph}</svg>"""


def pair(eyebrow, title, real, real_pos, main, main_pos, alt, alt_pos, recipe, diag, note, alt2=None, alt2_pos="center"):
    rec = "".join(f'<li>{ic(i)}<b>{k}</b><span>{v}</span></li>' for i, k, v in recipe)
    a2 = fig(alt2, '2.25in', '', alt2_pos) if alt2 else ""
    return f"""
<p class="eyebrow">03 · {eyebrow}</p>
<div class="pair">
  <div class="pr-real">{fig(real, '1.43in', 'Your photo, today', real_pos)}<div class="pr-arrow"><span>the content direction</span></div>
    <h2 class="pr-h">{title}</h2><div class="pr-diag">{diag}<p class="small">Set-up seen from above</p></div></div>
  <div class="pr-main">{fig(main, '5.6in', '', main_pos)}</div>
  <div class="pr-side">
    <div class="pr-alts">{fig(alt, '2.25in', '', alt_pos)}{a2}</div>
    <p class="lbl">How to shoot it</p><ul class="recipe">{rec}</ul>
    <p class="small" style="margin-top:8px">{note}</p>
  </div>
</div>"""


page(pair("Ciner faux lapis clips", "From flat lay to <em>worn</em>", "e004", "center", "c01", "center 35%", "c02", "center",
          [("sun", "Light", "Window to her left, soft, no lamps"), ("shirt", "Background", "Black turtleneck, plain wall"),
           ("hand", "Props", "None: hair up, face calm"), ("frame", "Framing", "Ear at eye line, 4:5, 1×–2×")],
          mini_setup("left", "#100D0B", "eye", True), "Winter variant: same clips on rouge velvet, brass dish, candle unlit."),
     section="03 · Your pieces, styled")
page(pair("Avon “Bold Scroll” earrings", "Give it a <em>hand</em>", "e020", "center", "c03", "center 40%", "c04", "center 40%",
          [("sun", "Light", "Window behind the linen, side-back"), ("cloth", "Background", "Ivory linen, softly creased"),
           ("hand", "Props", "Your hand, clean neutral nails"), ("frame", "Framing", "Pair centred, 4:5, 2× lens")],
          mini_setup("left", "#EFE6D6", "eye", False), "The Story version: worn, in golden-hour window light."),
     section="03 · Your pieces, styled")
page(pair("St. John door knockers", "Context, not <em>clutter</em>", "e021", "center", "c05", "center", "c06", "center 30%",
          [("sun", "Light", "Warm window light from the right"), ("folder", "Background", "Two old books, plain covers"),
           ("sparkle", "Props", "A brass dish, dried flowers: two max"), ("frame", "Framing", "45° from above, 4:5")],
          mini_setup("right", "#C9B48A", "angle", True), "Evening variant: onyx backdrop, profile, light from one side."),
     section="03 · Your pieces, styled")
page(pair("Givenchy triple curb collar · 1980s", "Necklaces need a <em>neckline</em>", "n001", "center", "c07", "center 40%", "c08", "center",
          [("sun", "Light", "Big window in front-side, very soft"), ("shirt", "Background", "Crisp white shirt, open collar"),
           ("eye", "Props", "None. Crop at lips: the collar leads"), ("frame", "Framing", "Neckline centred, 4:5, 1×")],
          mini_setup("left", "#FFFFFF", "eye", True), "Winter variant: rouge velvet tray, pine, lit candle in the back only.", "c12", "center 60%"),
     section="03 · Your pieces, styled")
page(pair("Faux pearl cornucopia clips", "The gift-ready <em>flat lay</em>", "e016", "center", "c10", "center", "c09", "center 50%",
          [("sun", "Light", "Window from the left, diffused"), ("frame", "Background", "Ivory paper, from above"),
           ("gift", "Props", "Handwritten card, orange slice, pine"), ("camera", "Framing", "Phone overhead, parallel, 1:1 or 4:5")],
          mini_setup("left", "#F4EEE2", "top", True), "Gift variant: a rouge velvet box, one ribbon."),
     section="03 · Your pieces, styled")

page(f"""
<p class="eyebrow">03 · One set-up, three pieces</p>
<div class="cols-2" style="grid-template-columns:3.2in 1fr 3.2in;display:grid;gap:.35in;align-items:start">
  {fig('c11', '4.0in', '', 'center')}
  <div>
    <h2 style="font-size:30pt">The gift guide, <em>shot once</em></h2>
    <p>Three pieces from three price points on one rouge board, overhead, window light. One frame becomes a post, a Story and a website banner.</p>
    {tiles([("frame", "Rouge board", "Matte card or velvet, no shine."), ("camera", "Overhead", "Phone parallel to the board."), ("tag", "Prices in the caption", "Ciner $155 · Avon $125 · Pearls $84.")], 'tcol')}
  </div>
  {fig('p07', '4.0in', 'Finished post', 'center')}
</div>
{src('All three prices from your catalogue. Images: AI mock-ups from your Ciner, Avon and faux pearl pieces.')}
""", section="03 · Your pieces, styled")

# =========================================================== 04 PHOTOGRAPHY
page(f"""
{bleed('e015', 'right', '52%', '45% center', 'Your photo · Swarovski S.A.L. earrings in window light')}
<div style="width:4.1in">{opener('04', 'Chapter 04', 'Photography: <em>light</em> first',
     'You already have the eye: this photo of yours proves it. What changes everything is light, and repeating it.',
     tiles([("window", "One light", "A window, from the side."), ("repeat", "One look", "Same backgrounds, every session."), ("camera", "Six shots", "The same six frames, every piece.")], 'tcol dark'))}</div>
""", cls="dark", section="04 · Photography", chapter="photo", hr="6.0in", fr="6.0in")


def best(key, h, title, why, pos="center"):
    return f"""<div class="best">{fig(key, h, '', pos)}<p class="bt">{title}</p><p class="bw">{why}</p></div>"""


page(f"""
<p class="eyebrow">04 · Your best work</p>
<h2 style="margin-bottom:12px">Do more of <em>this</em></h2>
<div class="best-grid">
{best('hero_wide', '2.2in', 'Skin, shadow, sparkle', 'Dark background: the crystals become the light.', '55% 40%')}
{best('n004', '2.2in', 'Window on satin', 'Soft side light, real shadows.', 'center 60%')}
{best('e026', '2.2in', 'Fill the frame', 'The chain becomes the background.')}
{best('n006', '2.2in', 'The hunt, in one frame', '“I found this for you.”', 'center 55%')}
{best('hero_tall', '2.2in', 'Worn, with intention', 'A set, a calm pose.', 'center 22%')}
{best('aram', '2.2in', 'You, wearing it', 'The founder on camera sells most.', 'center 25%')}
</div>
{src('All six are your own photos.')}
""", section="04 · Photography")

page(f"""
<p class="eyebrow">04 · The light · issue #1</p>
<div class="cols-2" style="grid-template-columns:5.2in 1fr;gap:.4in;align-items:start">
  {annot('ai_setup', '6.1in', [(8, 30, 30, 12, 'Light comes from here: the window, at the side', 'l'),
                              (20, 50, 26, 34, 'Sheer curtain diffuses it', 'l'),
                              (90, 58, 60, 46, 'Foam board bounces it back', 'r'),
                              (58, 52, 70, 74, 'The piece, on linen', 'l'),
                              (30, 70, 8, 88, 'Phone on a tripod, 1× lens', 'l')], 'center')}
  <div>
    <h2 style="font-size:30pt">Your home <em>studio</em></h2>
    {tiles([("window", "Side window", "Light at 90° to the piece."), ("drop", "Diffuse", "Sheer curtain or baking paper on the glass."),
            ("board", "Bounce", "White foam board opposite. Black card = more contrast."), ("bulboff", "Lights off", "Ceiling bulbs turn gold orange."),
            ("flashoff", "No flash", "Never."), ("clock", "The hour", "Mid-morning or mid-afternoon; cloudy is perfect.")], 'tcol')}
  </div>
</div>
""", section="04 · Photography")

angles = """<svg viewBox="0 0 660 230" class="diag">
<defs><marker id="a3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#C9A86A"/></marker></defs>
<g font-family="Jost" font-size="12" fill="#1C1814">
<g transform="translate(0 0)"><rect x="10" y="40" width="14" height="120" fill="#E9E1D2" stroke="#1C1814"/><path d="M28 70 L88 95M28 100 L86 100M28 130 L88 105" stroke="#C9A86A" stroke-width="3" marker-end="url(#a3)"/>
<circle cx="105" cy="100" r="14" fill="#DAC293" stroke="#7A5C24"/><rect x="96" y="160" width="18" height="30" rx="3" fill="#1C1814"/>
<circle cx="190" cy="40" r="16" fill="#7A5C24"/><path d="M182 40l6 6 11-12" stroke="#fff" stroke-width="2.5" fill="none"/>
<text x="10" y="215" font-weight="500">Side light</text><text x="10" y="229" fill="#6B6156" font-size="11">shape, depth and sparkle</text></g>
<g transform="translate(225 0)"><rect x="40" y="10" width="120" height="14" fill="#E9E1D2" stroke="#1C1814"/><path d="M70 28 L95 80M100 28 L100 80M130 28 L105 80" stroke="#C9A86A" stroke-width="3" marker-end="url(#a3)"/>
<circle cx="100" cy="100" r="14" fill="#6b5a3a" stroke="#7A5C24"/><rect x="91" y="160" width="18" height="30" rx="3" fill="#1C1814"/>
<circle cx="190" cy="40" r="16" fill="#8C0F24"/><path d="M183 33l14 14M197 33l-14 14" stroke="#fff" stroke-width="2.5"/>
<text x="10" y="215" font-weight="500">Backlight</text><text x="10" y="229" fill="#6B6156" font-size="11">dark piece, glare in the lens</text></g>
<g transform="translate(450 0)"><rect x="40" y="196" width="120" height="14" fill="#E9E1D2" stroke="#1C1814"/><path d="M70 192 L95 120M100 192 L100 120M130 192 L105 120" stroke="#C9A86A" stroke-width="3" marker-end="url(#a3)"/>
<circle cx="100" cy="100" r="14" fill="#efe3c4" stroke="#7A5C24"/><rect x="74" y="150" width="18" height="30" rx="3" fill="#1C1814"/>
<circle cx="190" cy="40" r="16" fill="#8C0F24"/><path d="M183 33l14 14M197 33l-14 14" stroke="#fff" stroke-width="2.5"/>
<text x="10" y="215" font-weight="500">Front light</text><text x="10" y="229" fill="#6B6156" font-size="11">flat, no depth</text></g>
</g></svg>"""

heights = """<svg viewBox="0 0 420 250" class="diag">
<g font-family="Jost" font-size="12" fill="#1C1814">
<line x1="20" y1="210" x2="400" y2="210" stroke="#1C1814"/><rect x="190" y="198" width="40" height="12" fill="#DAC293" stroke="#7A5C24"/>
<rect x="196" y="40" width="28" height="14" rx="3" fill="#1C1814"/><path d="M210 58v128" stroke="#7A5C24" stroke-dasharray="4 4"/>
<text x="232" y="44" font-weight="500">01 · Overhead 90°</text><text x="232" y="58" fill="#6B6156" font-size="11">flat lays, hero on paper</text>
<rect x="320" y="96" width="14" height="28" rx="3" fill="#1C1814" transform="rotate(-45 327 110)"/><path d="M318 122 L232 196" stroke="#7A5C24" stroke-dasharray="4 4"/>
<text x="300" y="80" font-weight="500">02 · 45°</text><text x="300" y="94" fill="#6B6156" font-size="11">angle shot, depth</text>
<rect x="40" y="186" width="14" height="28" rx="3" fill="#1C1814" transform="rotate(90 47 200)" /><path d="M62 200 L186 204" stroke="#7A5C24" stroke-dasharray="4 4"/>
<text x="20" y="160" font-weight="500">03 · Eye level</text><text x="20" y="174" fill="#6B6156" font-size="11">bracelets standing, worn</text>
<text x="190" y="235" fill="#6B6156" font-size="11">30–40 cm from the piece</text>
</g></svg>"""

page(f"""
<p class="eyebrow">04 · Angle, height, distance</p>
<h2 style="margin-bottom:6px">Where the light and the phone <em>go</em></h2>
<div class="cols-2" style="grid-template-columns:1.6fr 1fr;gap:.4in;align-items:start">
  <div><p class="lbl">Light angle · seen from above</p>{angles}</div>
  <div><p class="lbl">Phone height · seen from the side</p>{heights}</div>
</div>
<div class="dist">
  <div><b>30–60 cm</b><span>window to piece</span></div><div><b>20–30 cm</b><span>piece to foam board</span></div>
  <div><b>30–40 cm</b><span>phone to piece, 2× lens</span></div><div><b>1 spot</b><span>same place every session</span></div>
</div>
""", section="04 · Photography")


def phone(step, title, cap, overlay):
    return f"""<div class="pstep"><div class="phone"><div class="scr"><img src="{img('ai_flatlay')}" alt="">{overlay}</div></div>
    <p class="psn">{step}</p><p class="pst">{title}</p><p class="psc">{cap}</p></div>"""


page(f"""
<p class="eyebrow">04 · Lock the camera</p>
<div class="hrow"><h2>Four taps before <em>every</em> session</h2><p class="small" style="max-width:3.2in">Same steps on iPhone and Android. The photo inside the phones is an AI reference.</p></div>
<div class="psteps">
{phone('01', 'Grid on', 'Settings › Camera › Grid. Piece centred, air around it.', '<i class="g g1"></i><i class="g g2"></i><i class="g g3"></i><i class="g g4"></i>')}
{phone('02', 'Tap &amp; hold', 'On the piece until “AE/AF Lock” appears.', '<span class="aebadge">AE/AF LOCK</span><i class="focus"></i>')}
{phone('03', 'Slide down', 'Drag the sun a little down until the metal keeps its detail.', '<i class="focus"></i><span class="sunbar">' + ic('sun') + '<i></i></span>')}
{phone('04', 'Shoot hands-free', '3-second timer or a Bluetooth remote: no blur.', '<span class="tmr">' + ic('timer') + '<b>3</b></span>')}
</div>
""", section="04 · Photography")


def surf(color, name, use, tex=""):
    return f'<div class="surf"><i style="background:{color};{tex}"></i><b>{name}</b><span>{use}</span></div>'


page(f"""
<p class="eyebrow">04 · Backgrounds &amp; props</p>
<div class="cols-2" style="grid-template-columns:1fr 3.3in;gap:.4in">
  <div>
    <h2>A small, <em>quiet</em> palette</h2>
    <div class="surfs">
      {surf('#EFE6D6', 'Ivory linen', 'Website, daily posts', 'background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.025) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(0,0,0,.025) 0 1px,transparent 1px 3px)')}
      {surf('#E2D3B6', 'Sand paper', 'Flat lays, grids')}
      {surf('#14110F', 'Onyx velvet', 'Crystals, evening', 'background-image:radial-gradient(circle at 30% 30%,#2a2420,#100D0B 70%)')}
      {surf('#8C0F24', 'Rouge velvet', 'Winter &amp; gifts', 'background-image:radial-gradient(circle at 30% 30%,#a8213a,#6e0a1c 75%)')}
    </div>
    <div class="props"><p class="lbl">Props, one or two</p>{tiles([("folder", "Old books", "plain covers"), ("sparkle", "Brass dish", "small"), ("cloth", "Satin", "yours"), ("gift", "Velvet ribbon", "Winter")], 't4 compact')}</div>
    <p class="avoid">{ic('x')} Busy prints · marble veins · coloured paper · plastic · fingerprints (wear cotton gloves)</p>
  </div>
  <div class="stack2">{fig('c05', '2.95in', 'Books + brass dish', 'center')}{fig('c08', '2.95in', 'Rouge velvet, Winter', 'center')}</div>
</div>
""", section="04 · Photography")


def shot(n, key, title, how, pos="center"):
    return f"""<div class="shot">{fig(key, '3.45in', '', pos)}<span class="sn">{n}</span><p class="st">{title}</p><p class="sh">{how}</p></div>"""


page(f"""
<p class="eyebrow">04 · The system</p>
<div class="hrow"><h2>Six shots, <em>every</em> piece</h2><p class="small" style="max-width:3.6in">Same order, same names: VB-E001-01.jpg … VB-E001-06.jpg.</p></div>
<div class="shots">
{shot('01', 'ai_flatlay', 'Hero, front', 'Centred, 4:5. The website image.', 'center 60%')}
{shot('02', 'ai_cognac', 'Angle', 'Three-quarter view, depth.')}
{shot('03', 'ai_macro', 'Signature', 'Macro of the mark, readable.')}
{shot('04', 'ai_firma', 'Detail', 'Clasp, stones, any wear.')}
{shot('05', 'c03', 'Scale', 'In your hand, on the ear.', 'center 40%')}
{shot('06', 'hero_tall', 'Worn', 'On you, styled.', 'center 35%')}
</div>
{src('AI references illustrate set-ups only. Shot 05 is an AI mock-up from your Avon earrings; shot 06 is your photo.')}
""", section="04 · Photography")


def cat(key, pos, name, n, hero, detail, scale, watch):
    return f"""<div class="catc">{fig(key, '3.1in', '', pos)}<h3>{name}<small>{n}</small></h3>
    <ul class="icl"><li>{ic('camera')}<span>{hero}</span></li><li>{ic('eye')}<span>{detail}</span></li><li>{ic('hand')}<span>{scale}</span></li></ul>
    <p class="watch">{ic('star')}{watch}</p></div>"""


page(f"""
<p class="eyebrow">04 · Framing by category</p>
<h2 style="margin-bottom:12px">What each piece <em>needs</em></h2>
<div class="cats">
{cat('c01', 'center 30%', 'Earrings', '31', 'Pair angled in, 4:5', 'Clip or post + mark', 'On the ear, hair back', 'Say clip or pierced')}
{cat('c07', 'center 45%', 'Necklaces', '11', 'Soft “U”, clasp hidden', 'Clasp + signature tag', 'Neckline, plain top', 'Length in cm &amp; in')}
{cat('b008', 'center', 'Bracelets', '11', 'Standing, or a circle', 'Hinge + inner mark', 'On the wrist', 'Inner diameter')}
{cat('ai_hand', 'center', 'Rings', '6', 'Fill 60% of the frame', 'Shank + stamp', 'On the finger', 'Size, always')}
{cat('br001', 'center 40%', 'Brooches', '2', 'Flat, centred', 'Pin + catch', 'Lapel or coat', 'Give them an edit')}
</div>
{src('Images: AI mock-ups from your Ciner clips and Givenchy collar; your photos of the Joan Rivers bangles and Ivana brooch; AI reference for rings.')}
""", section="04 · Photography")

lensbar = f"""<div class="lensbar"><span class="no">.5×{ic("x")}</span><span class="yes">1×</span><span class="yes">2×</span><span class="yes">3×</span></div>"""


def tog(name, on, note=""):
    return f'<div class="tog"><span>{name}<small>{note}</small></span><i class="{"on" if on else "off"}"></i></div>'


def slider(name, pos, note):
    return f'<div class="sld"><span>{name}</span><div class="track"><i class="mid"></i><b style="left:{pos}%"></b></div><small>{note}</small></div>'


page(f"""
<p class="eyebrow">04 · Phone &amp; editing</p>
<h2>Settings that <em>stay</em></h2>
<div class="cols-3" style="grid-template-columns:1fr 1fr 1.25fr;gap:.45in">
  <div><p class="lbl">Lens</p>{lensbar}<p class="small">Ultra-wide bends the piece. Step back to 30–40&nbsp;cm and use 2×.</p>
    <p class="lbl" style="margin-top:18px">Android Pro mode</p>
    <div class="chips"><span>WB 5000–5500 K</span><span>ISO 50–200</span><span>Main or tele lens</span><span>No beauty / AI scene</span></div></div>
  <div><p class="lbl">iPhone switches</p>
    {tog('Grid', True)}{tog('Macro Control', True, 'Pro models')}{tog('Portrait mode', False, 'for product')}{tog('Flash', False)}{tog('ProRAW', False, 'optional')}</div>
  <div><p class="lbl">Editing recipe · Lightroom Mobile or Photos</p>
    {slider('Exposure', 60, 'up, until the background is clean')}{slider('Highlights', 35, 'down: protect the gold')}
    {slider('Shadows', 60, 'slightly up')}{slider('Warmth', 53, 'a touch at most')}{slider('Saturation', 50, 'leave it: true stones')}
    <p class="save">{ic('save')} Save as preset “Aram Taj Daylight” and apply it to the whole session.</p></div>
</div>
{src('White balance: use the eyedropper on the background first. Free tools: Lightroom Mobile, Snapseed, Photos.')}
""", section="04 · Photography")


def ratio(w, h, scale, label, px, note, key=None, pos="center", safe=False):
    W, H = w * scale, h * scale
    s = '<i class="safe-t"></i><i class="safe-b"></i>' if safe else ""
    bg = f'<img src="{img(key)}" style="object-position:{pos}" alt="">' if key else ""
    return f"""<div class="ratio"><div class="rbox" style="width:{W}in;height:{H}in">{bg}{s}<span>{label}</span></div>
    <p class="rp">{px}</p><p class="rn">{note}</p></div>"""


page(f"""
<p class="eyebrow">04 · Formats &amp; file names</p>
<h2>One shoot, <em>every</em> format</h2>
<div class="ratios">
{ratio(4, 5, .48, '4:5', 'Website · 1600 × 2000', 'Same crop, same background', 'c10', 'center')}
{ratio(4, 5, .38, '4:5', 'Feed · 1080 × 1350', 'Posts &amp; carousels', 'c07', 'center 40%')}
{ratio(9, 16, .19, '9:16', 'Stories &amp; Reels · 1080 × 1920', 'Text in the middle: ~250 px top, ~340 px bottom free', 'c04', 'center 40%', True)}
{ratio(1, 1, 1.45, '1:1', 'WhatsApp · 1080 × 1080', 'Square crop of shot 01', 'e004', 'center')}
{ratio(2, 3, .9, '2:3', 'Pinterest · 1000 × 1500', 'Worn and styled', 'c06', 'center 30%')}
</div>
<div class="names">
  <div class="fname"><code>VB-E001</code><span>SKU from your catalogue</span></div><div class="fname"><code>-01</code><span>shot number (01–06)</span></div>
  <div class="fname"><code>.jpg</code><span>or <code>-reel.mp4</code></span></div><div class="fname">{ic('folder')}<span>One Drive folder per drop: <code>2026-12-03 Drop/</code></span></div>
</div>
""", section="04 · Photography")


def bd(key, verdict, title, txt, good=False, pos="center"):
    c = "good" if good else "bad"
    return f"""<div class="bd {c}">{fig(key, '1.95in', '', pos)}<p class="vd">{ic('check' if good else 'x')}{verdict}</p><p class="bt2">{title}</p><p class="bw2">{txt}</p></div>"""


page(f"""
<p class="eyebrow">04 · Do / Don’t</p>
<div class="hrow"><h2 style="white-space:nowrap">The fix is light, not <em>talent</em></h2><p class="small" style="max-width:3.9in">Top: early catalogue photos. Bottom: your photos that already get it right.</p></div>
<div class="bd-grid">
{bd('e027', 'Don’t', 'Yellow cast + glare', 'Bulb light. Lights off.')}
{bd('r001', 'Don’t', 'Lost in the frame', 'Fill the frame.')}
{bd('b002', 'Don’t', 'Orange gold', 'Mixed light, too saturated.')}
{bd('e017', 'Don’t', 'Muddy and dark', 'Window + white board.')}
{bd('e026', 'Do', 'Warm and even', 'Rich but true, frame full.', True)}
{bd('e015', 'Do', 'Light with intention', 'Shadows as design.', True, '45% center')}
{bd('n004_2', 'Do', 'Soft side light', 'Shine without glare.', True, 'center 60%')}
{bd('s002_2', 'Do', 'Worn, true colour', 'Turquoise reads true.', True, 'center 72%')}
</div>
""", section="04 · Photography")

page(f"""
<p class="eyebrow">04 · Winter edit</p>
<div class="hrow"><h2>“Christmas in <em>vintage</em>”</h2><p class="small" style="max-width:4.2in">Your words, the December theme. Darker and richer, but the light stays daylight from the window.</p></div>
<div class="wgrid">
  {annot('c02', '4.6in', [(30, 44, 6, 8, 'Same window, from the left', 'l'), (55, 70, 40, 90, 'Rouge velvet, soft folds', 'l'), (72, 12, 56, 26, 'Candle: a prop, not the light', 'l')], 'center')}
  {fig('c08', '2.2in', '', 'center')}{fig('c09', '2.2in', '', 'center 45%')}{fig('c10', '2.2in', '', 'center')}{fig('c12', '2.2in', '', 'center 60%')}
</div>
{tiles([("window", "Daylight", "Window stays the key light."), ("frame", "Rouge or onyx", "Velvet, matte card."), ("sparkle", "Three props max", "Pine, brass, ribbon."), ("gift", "Gift-ready", "Box, ribbon, card.")], 't4 compact')}
""", section="04 · Photography")

# =========================================================== 05 VIDEO
page(f"""
{bleed('c12', 'right', '40%', 'center 45%')}
<div style="width:5.2in">{opener('05', 'Chapter 05', 'Video: the first <em>1.5 seconds</em>',
     'Reels decide in a blink. Every concept opens with movement, a close-up or a question.',
     tiles([("sparkle", "Product first", "On screen in frame one."), ("mic", "Real sound", "Clasps, paper, your voice."), ("clock", "Short", "7–15 s reveals, 30 s max."), ("cc", "Subtitles", "Most watch on mute.")], 't2 dark'))}</div>
""", cls="velvet", section="05 · Video", chapter="video", hr="7.0in", fr="7.0in")

anat = [("c06", "0–1.5 s", "Hook", "movement + 3 words", 1.5), ("ai_macro", "1.5–6 s", "Reveal", "signature, front, detail", 4.5),
        ("c01", "6–11 s", "Worn", "scale and feeling", 5), ("c04", "11–13 s", "Close", "name · price · claim", 2)]
af = "".join(f'<div class="anf" style="flex:{d}">{fig(k, "4.3in", "", "center 35%")}<p><b>{t}</b> {n}<br><span>{c}</span></p></div>' for k, t, n, c, d in anat)
page(f"""
<p class="eyebrow">05 · Anatomy of a reel</p>
<h2 style="margin-bottom:12px">How a reel is <em>built</em></h2>
<div class="anat">{af}</div>
<div class="tbarline"><i style="flex:1.5" class="h"></i><i style="flex:4.5"></i><i style="flex:5"></i><i style="flex:2" class="e"></i></div>
<p class="small" style="margin-top:8px">Frame widths follow the timing: the hook is short, the worn moment is long. AI mock-ups from your St. John and Ciner pieces; AI reference for the macro.</p>
""", section="05 · Video")


def concept(n, title, hook, cap, frames):
    total = sum(f[3] for f in frames)
    fr = "".join(frame(k, t, lab, pos) for k, t, lab, d, pos in frames)
    bar = "".join(f'<i style="flex:{d}" class="{"h" if i == 0 else ""}"><span>{t}</span></i>' for i, (k, t, lab, d, pos) in enumerate(frames))
    return f"""<div class="concept"><div><div class="sb">{fr}</div><div class="tbar2">{bar}</div></div>
    <div class="ctext"><p class="cn">{n} · {total:g} s</p><h3>{title}</h3>
    <p class="hook"><span>Hook · first 1.5 s</span>{hook}</p><p class="cap"><span>Caption idea</span>{cap}</p></div></div>"""


def frame(key, t, txt, pos="center"):
    return (f'<div class="sbf"><div class="sbi"><img src="{img(key)}" style="object-position:{pos}" alt="">'
            f'{tag(key).replace("AI mock-up from your piece", "AI mock-up").replace("AI reference", "AI ref")}</div><div class="sbt">{txt}</div></div>')


CS = [
    ("01", "The signature <em>reveal</em>", "Piece face down. A fingertip flips it. “Turn it over.”", "“Always turn it over. St. John, signed. 1 of 1.”",
     [("ai_macro", "1.5", "Back, macro", 1.5, "center"), ("c05", "4", "Flip to front", 3, "center"), ("ai_hand", "3", "In hand", 3, "center"), ("c06", "3", "Worn", 3, "center 30%")]),
    ("02", "How I’d <em>wear</em> it", "You in the mirror, clip already in your fingers.", "“Clips on, hair back, black turtleneck. That’s it.”",
     [("aram", "2", "You, on camera", 2, "center 20%"), ("c01", "6", "On the ear", 6, "center 30%"), ("c07", "6", "Necklace", 6, "center 40%"), ("hero_tall", "6", "The look", 6, "center 30%")]),
    ("03", "Where it <em>came from</em>", "A piece held up against a European street.", "“Found this one today. Coming Thursday.”",
     [("n006", "3", "The find", 3, "center 55%"), ("ai_hand", "7", "Close look", 7, "center"), ("e004", "8", "At home", 8, "center"), ("c01", "7", "The drop", 7, "center 30%")]),
    ("04", "Packing <em>your</em> order", "Hands untie a velvet ribbon. Sound first.", "“Every piece leaves wrapped like a gift. Because it usually is one.”",
     [("c12", "3", "The box", 3, "center 40%"), ("c09", "5", "On satin", 5, "center 50%"), ("ai_gift", "4", "The card", 4, "center 70%"), ("p08", "4", "Circle invite", 4, "center 40%")]),
    ("05", "One piece, <em>three</em> looks", "“1 necklace, 3 looks.” Cut on the beat.", "“Which one is you? Tell me 1, 2 or 3.”",
     [("c07", "5", "Day: white shirt", 5, "center 40%"), ("ai_neck", "5", "Work: turtleneck", 5, "center"), ("c08", "5", "Night: velvet", 5, "center"), ("c07", "3", "Price", 3, "center 70%")]),
    ("06", "Guess the <em>designer</em>", "Only the front, very close: “Guess the designer?”", "“Did you get it? Comment before the end.”",
     [("c05", "3", "Front, close", 3, "center"), ("e021", "3", "Slow turn", 3, "center"), ("ai_firma", "3", "The mark", 3, "center"), ("c06", "3", "The answer", 3, "center 30%")]),
    ("07", "Christmas in <em>vintage</em>", "A candle flickers beside rouge velvet.", "“Christmas in vintage. One of each, wrapped and ready.”",
     [("c02", "3", "Velvet set", 3, "center"), ("c08", "5", "Sparkle", 5, "center"), ("c10", "5", "Flat lay", 5, "center"), ("c09", "4", "Gift box", 4, "center 50%")]),
    ("08", "The week’s <em>drop</em>", "Fast grid of the drop, “Claimed” stamps across.", "“This week’s drop found new homes. Next one Thursday.” Only when true.",
     [("c11", "2", "The drop", 2, "center"), ("c10", "2", "Pieces", 2, "center"), ("c03", "2", "Claimed", 2, "center 40%"), ("p05", "2", "Next drop", 2, "center 60%")]),
]
for i in range(0, 8, 2):
    a, b = CS[i], CS[i + 1]
    page(f"""<p class="eyebrow">05 · Reels {a[0]}–{b[0]}</p>{concept(*a)}{concept(*b)}
<p class="srcs">Bars under each storyboard show how long each shot stays on screen. Tags: AI mock-up = made from your piece; AI ref = set-up reference.</p>""", section="05 · Video")

page(f"""
<p class="eyebrow">05 · Filming tips</p>
<h2>Eight habits, one <em>glance</em></h2>
{tiles([("tripod", "Stabilise", "Tripod or elbows down. Move the piece, not the phone."),
        ("phone", "Vertical, 1×", "9:16, 30 fps, same window light."),
        ("mic", "Real sound", "Clasp clicks and paper; music low."),
        ("cut", "+3 seconds", "Before and after every move."),
        ("cc", "Subtitles", "Short lines, centred, safe zone."),
        ("frame", "Pick the cover", "Clean frame + Cormorant title; check the 3:4 grid crop."),
        ("star", "Original", "Export without other apps’ watermarks."),
        ("folder", "Film a bank", "5–10 s per piece: flip, clasp, on the ear.")], 't4 big')}
""", section="05 · Video")

# =========================================================== 06 CONTENT SYSTEM
mix = [("The piece &amp; its signature", 30, "#DAC293"), ("Aram wears it", 25, "#C9A86A"),
       ("The hunt &amp; the care", 15, "#9A5B2E"), ("Edits &amp; gifts", 15, "#7A5C24"), ("Proof &amp; the Circle", 15, "#8C0F24")]
off, segs = 25, ""
for n, v, c in mix:
    segs += f'<circle cx="21" cy="21" r="15.915" fill="none" stroke="{c}" stroke-width="7" stroke-dasharray="{v-0.6} {100-v+0.6}" stroke-dashoffset="{off}"/>'
    off -= v
donut = f'<svg viewBox="0 0 42 42" class="donut">{segs}<text x="21" y="20" text-anchor="middle" font-family="Cormorant Garamond" font-size="5" fill="#EFE6D6">5 pillars</text><text x="21" y="25" text-anchor="middle" font-family="Jost" font-size="2.2" letter-spacing=".3" fill="#DAC293">CONTENT MIX</text></svg>'
leg_ex = ["Signature reveals, guess the designer", "How I’d wear it, three looks", "Sourcing, packing", "Gift guides, themed edits", "Clients wearing theirs, the Circle"]
leg_k = ["p01", "aram", "n006", "p07", "p08"]
leg = "".join(f'<li><i style="background:{c}"></i>{fig(leg_k[k], ".62in", "", "center 30%")}<div><b>{n} · {v}%</b><span>{leg_ex[k]}</span></div></li>' for k, (n, v, c) in enumerate(mix))
page(f"""
<div class="opener" style="padding-top:.05in"><span class="bignum" style="right:0;left:auto">06</span>
<p class="eyebrow">Chapter 06</p><h2 class="op-h">Content <em>system</em></h2></div>
<div class="cols-2" style="grid-template-columns:3.6in 1fr;gap:.5in;align-items:center;margin-top:6px">
  <div>{donut}</div><ul class="legend">{leg}</ul>
</div>
<p class="small light" style="margin-top:8px">Suggested mix: adjust after four weeks with your own numbers (page {{{{PG:metrics}}}}).</p>
""", cls="dark", section="06 · Content system", chapter="system")

grid9 = [("p01", "center 30%"), ("c10", "center"), ("p06", "center 40%"), ("hero_tall", "center 30%"), ("p04", "center"),
         ("c03", "center 40%"), ("p02", "center"), ("n004", "center 60%"), ("p07", "center")]
gtiles = "".join(f'<div class="gt"><img src="{img(k)}" style="object-position:{p}" alt=""></div>' for k, p in grid9)
page(f"""
<p class="eyebrow">06 · Your grid</p>
<div class="cols-2" style="grid-template-columns:4.1in 1fr;gap:.5in;align-items:start">
  <div class="igprof">
    <div class="iph"><div class="av"><svg class="iso"><use href="#at-iso"/></svg></div><div><b>vintagebijouxbyaramtaj</b><span>Vintage Bijoux by Aram Taj</span>
      <span class="bio">Signed vintage jewellery, 60s–90s · 1 of 1 · Curated in Europe · New drop every Thursday</span></div></div>
    <div class="g9">{gtiles}</div>
    <p class="small" style="margin-top:6px">Mock-up: AI mock-ups from your pieces mixed with your own photos. Bio is a proposal.</p>
  </div>
  <div>
    <h2 style="font-size:30pt">Nine tiles that read as <em>one</em> collection</h2>
    {tiles([("repeat", "Alternate", "Worn, flat lay, title card: row by row."), ("frame", "Same light", "Every tile shares the window and the palette."),
            ("text", "Title cards", "One in three has words: designer, edit, price."), ("grid", "3:4 crop", "The profile grid crops posts: keep the piece centred.")], 'tcol')}
  </div>
</div>
""", section="06 · Content system")

dd = [("3 days before", "Preview reel", "“Thursday, 8 pm.”", "c06", "center 30%"), ("1 day before", "Circle early access", "Email + broadcast, 24 h before", "p08", "center 40%"),
      ("8 pm", "Drop", "Stories · carousel · website", "p01", "center 30%"), ("+1 hour", "Reply to every DM", "Label: Claimed", "c03", "center 40%"),
      ("+1 day", "Signature reveal", "One piece, turned over", "ai_macro", "center"), ("+2 days", "Proof", "Claimed pieces, clients", "p07", "center")]
ddh = "".join(f'<div class="ddi{" now" if t == "8 pm" else ""}"><span class="dt">{t}</span><i class="ddot"></i>{fig(k, "2.7in", "", p)}<b>{h}</b><span class="dc">{c}</span></div>' for t, h, c, k, p in dd)
page(f"""
<p class="eyebrow">06 · Day of a drop</p>
<div class="hrow"><h2>A drop is an <em>appointment</em></h2><p class="small" style="max-width:3.6in">One fixed day and hour. We suggest Thursday, 8 pm Monterrey time; you decide.</p></div>
<div class="ddline">{ddh}</div>
<div class="week7">{''.join(f'<span class="{"d" if d == "Thu" else ""}"><b>{d}</b>{x}</span>' for d, x in [("Mon", "Hunt story"), ("Tue", "Preview reel"), ("Wed", "Circle first"), ("Thu", "DROP"), ("Fri", "Reveal reel"), ("Sat", "Proof"), ("Sun", "Rest")])}</div>
""", section="06 · Content system")


def story(key, n, txt, pos="center", extra="", desc=""):
    return f"""<div class="story"><div class="sfr"><img src="{img(key)}" style="object-position:{pos}" alt="">{tag(key)}
    <div class="stx">{txt}</div>{extra}</div><p class="sno"><b>{n}</b></p><p class="sdesc">{desc}</p></div>"""


page(f"""
<p class="eyebrow">06 · Stories for a drop</p>
<div class="hrow"><h2>Six frames, <em>one</em> story</h2><p class="small" style="max-width:3.6in">Posted at drop time. Over in 30 seconds, one link at the end.</p></div>
<div class="stories">
{story('c08', '01 · The appointment', '<p class="s-ey">Tonight</p><p class="s-h">The <em>Winter</em> drop</p><p class="s-sm">8 pm</p>', 'center', desc='Countdown sticker = reminder.')}
{story('ai_macro', '02 · The proof', '<p class="s-h">Signed.</p>', desc='3-second macro of a mark.')}
{story('c06', '03 · Worn', '', 'center 30%', desc='You, wearing one piece.')}
{story('p03', '04 · Name &amp; price', '', 'center', desc='One piece per frame.')}
{story('c11', '05 · Ask', '<p class="s-h">Which one is <em>yours</em>?</p>', 'center', extra='<div class="poll"><span>Lapis</span><span>Pearls</span></div>', desc='Poll: replies open DMs.')}
{story('p08', '06 · Claim', '', 'center', extra='<div class="link">aramtajvintage.com</div>', desc='One link sticker.')}
</div>
""", section="06 · Content system")

page(f"""
<p class="eyebrow">06 · Captions &amp; hashtags</p>
<div class="cols-2" style="grid-template-columns:3.1in 1fr;gap:.5in;align-items:start">
  {fig('p06', '4.4in', '', 'center 40%')}
  <div>
    <h2>The caption, <em>decoded</em></h2>
    <div class="capx">
      <p><span class="k k1">Hook</span><span class="serif">Three rows of gold, signed Givenchy.</span></p>
      <p><span class="k k2">Fact</span>1980s triple curb link collar. Excellent vintage condition.</p>
      <p><span class="k k3">Story</span>Found in Europe, worn with a white shirt.</p>
      <p><span class="k k4">Price</span>$400 USD · 1 of 1.</p>
      <p><span class="k k5">Action</span>Claim it on WhatsApp, link in bio.</p>
      <p><span class="k k6">ES</span><i>Collar Givenchy, años 80. Pieza única.</i></p>
    </div>
    <div class="htags"><p class="lbl">3–5 hashtags, specific</p><span>#givenchyvintage</span><span>#signedvintagejewelry</span><span>#80sjewelry</span><span>#joyeriavintage</span><span>#monterrey</span></div>
  </div>
</div>
{src('Designer, decade and price from your catalogue. The “Story” line is an example to adapt. Image: AI mock-up from your Givenchy collar.')}
""", section="06 · Content system")

page(f"""
<p class="eyebrow">06 · WhatsApp &amp; the Circle</p>
<div class="cols-2" style="grid-template-columns:2.9in 1fr;gap:.5in;align-items:start">
  <div class="wa">
    <div class="wah"><svg class="iso"><use href="#at-iso"/></svg><b>Aram Taj</b><span>Business account</span></div>
    <div class="wab">
      <p class="in">Hi! Are the Ciner lapis clips still available?</p>
      <div class="card">{fig('e004', '1.1in', '', 'center')}<b>Ciner Faux Lapis Clip Earrings</b><span>$155 USD</span></div>
      <p class="out">Yes, 1 of 1 and still yours to claim. I can hold them while we arrange payment.</p>
      <p class="lab">Label: <b>Claimed</b></p>
      <div class="qr"><span>/claim</span><span>/pay</span><span>/ship</span><span>/care</span></div>
    </div>
  </div>
  <div>
    <h2>Where the sale <em>happens</em></h2>
    <div class="pipe"><div><b>New lead</b><span>She asked</span></div><div><b>Claimed</b><span>Held, apartado</span></div><div><b>Paid</b><span>Received</span></div><div><b>Shipped</b><span>Ask for a photo</span></div><div class="circ"><b>Circle</b><span>Next drop</span></div></div>
    {tiles([("tag", "Catalogue", "SKU in the name, square photo, USD."), ("chat", "Quick replies", "/claim · /pay · /ship · /care"),
            ("mail", "The Aram Taj Circle", "10% off the first piece (proposal) + 24 h early access."), ("users", "“Circle Insiders”", "Instagram broadcast channel, if your account can create one.")], 't2')}
    <p class="quote-s">“I love how you wore it! May I share your photo, with credit?”</p>
  </div>
</div>
{src('Chat is an example. You set the hold time and deposit. Check WhatsApp Business broadcast limits in the official help.')}
""", section="06 · Content system")

met = [("clock", "Watch time", "Reel insights", "Is the hook working?"), ("send", "Sends", "Post insights", "Would she show a friend?"),
       ("save", "Saves", "Post insights", "Desire."), ("chat", "Conversations", "DMs + WhatsApp", "How many asked."),
       ("link", "WhatsApp clicks", "GA4 · whatsapp_click", "Which pieces make people ask."), ("mail", "Circle sign-ups", "GA4 · launch_list_signup", "Is the US list growing?"),
       ("chart", "DM to sale", "WhatsApp “Paid” label", "Paid ÷ conversations.")]
mh = "".join(f'<div class="mt">{ic(i)}<b>{n}</b><code>{w}</code><span>{t}</span></div>' for i, n, w, t in met)
page(f"""
<p class="eyebrow">06 · What to watch</p>
<div class="cols-2" style="grid-template-columns:1.55fr 1fr;gap:.5in">
<div><h2>Seven numbers, <em>fifteen</em> minutes a week</h2><div class="mgrid">{mh}</div></div>
<div><p class="lbl" style="margin-top:6px">Sunday scorecard · print me</p>
  <div class="score">{''.join(f'<p><span>{x}</span><i></i></p>' for x in ['Week of', 'Pieces dropped', 'Pieces claimed', 'Best reel (sends)', 'Conversations', 'Paid', 'Circle sign-ups', 'Repeat next week'])}</div>
  <p class="small" style="margin-top:10px">The website already sends these events to GA4 and Meta Pixel; reports once your IDs are connected.</p></div>
</div>
""", section="06 · Content system", chapter="metrics")

# =========================================================== 07 PAID
page(f"""
<div class="opener" style="padding-top:1.7in"><span class="bignum" style="right:0;left:auto">07</span>
<p class="eyebrow">Chapter 07 · Phase 3, when you’re ready</p><h2 class="op-h">Paid content: <em>later</em>, on purpose</h2>
<p class="lede op-lede">Ads amplify what already works. First the presence, then the boost.</p></div>
{tiles([("star", "Every piece is 1 of 1", "When it’s claimed, the ad has nothing left to sell."), ("chart", "Proof before budget", "Promote only reels that earned watch time and sends."), ("send", "Ads go where checkout is", "With the move to the USA, in USD.")], 't3 dark')}
<div class="phases"><div><b>Phase 1 · Now</b><span>Website + WhatsApp, Mexico</span></div><div><b>Phase 2 · USA</b><span>Checkout in USD</span></div><div class="on"><b>Phase 3 · Growth</b><span>Meta Ads on top of what works</span></div></div>
""", cls="dark", section="07 · Paid content", chapter="paid")

page(f"""
<p class="eyebrow">07 · When you start</p>
<div class="cols-3 paid2" style="grid-template-columns:2.7in 2.3in 1fr;gap:.4in">
  <div><h2 style="font-size:26pt">Three tests, in&nbsp;<em>order</em></h2>
    <ol class="rows"><li><span class="n">01</span><div><h4>Click-to-WhatsApp</h4><p>Boost a proven reel; track to the sale.</p></div></li>
    <li><span class="n">02</span><div><h4>Retargeting</h4><p>Site visitors and engagers, last 30 days.</p></div></li>
    <li><span class="n">03</span><div><h4>Lookalikes</h4><p>Similar to the Circle, once it’s large enough.</p></div></li></ol>
    <p class="small" style="margin-top:10px">Measured with GA4 <code>whatsapp_click</code> and Pixel <code>Contact</code> / <code>Lead</code> / <code>ViewContent</code>, already on the site.</p></div>
  <div><p class="lbl" style="margin-top:4px">An ad that looks like a post</p>
    <div class="admock"><img src="{img('c03')}" style="object-position:center 40%" alt="">{tag('c03')}
      <div class="ad-top"><svg class="iso"><use href="#at-iso"/></svg><span>vintagebijouxbyaramtaj<br><small>Sponsored</small></span></div>
      <div class="ad-cta">Send WhatsApp message</div></div></div>
  <div><p class="lbl" style="margin-top:4px">Creative rules</p>
    <div class="chips v"><span>{ic('phone')} Native 9:16, filmed by you</span><span>{ic('hand')} Your hands or face, second one</span><span>{ic('sign')} The signature on screen</span><span>{ic('tag')} The real price, one action</span><span>{ic('x')} No invented urgency</span></div>
    <p class="lbl" style="margin-top:14px">Budget, as a starting point</p>
    <table class="t"><tr><td>Start</td><td>from ~$5 USD / day</td></tr><tr><td>LATAM · per click</td><td>$0.30–1.00</td></tr><tr><td>LATAM · per conversation</td><td>$1–3</td></tr><tr><td>USA · CPM / CPC</td><td>~$13 / ~$1.40</td></tr><tr><td>Mexico · CPM</td><td>not verified</td></tr></table>
    <p class="small" style="margin-top:6px">Vendor estimates (creatify.ai, aurorainbox.com), USD, not guarantees. Paid media is quoted separately.</p></div>
</div>
""", section="07 · Paid content")


# =========================================================== 08 PLANNER
def ck(items):
    return "".join(f'<li><i></i>{x}</li>' for x in items)


page(f"""
<p class="eyebrow">Chapter 08 · Shoot planner · print me</p>
<div class="hrow"><h2>Shoot-day <em>checklist</em></h2><p class="small">Date ______________ &nbsp; Drop ______________ &nbsp; Pieces ______</p></div>
<div class="cols-4 checks">
  <div><h4>{ic('cal')}The day before</h4><ul class="ck">{ck(['Charge phone, free up storage', 'Choose 6–10 pieces; list SKUs', 'Clean pieces, soft cloth', 'Iron linen, check velvet', 'Outfit: white shirt or black turtleneck'])}</ul></div>
  <div><h4>{ic('window')}The set</h4><ul class="ck">{ck(['Window to the side, lights off', 'Curtain or baking paper', 'Foam board opposite', 'Tripod, grid, lens clean', '1× or 2×, Portrait off', 'Test: white looks white'])}</ul></div>
  <div><h4>{ic('camera')}Every piece</h4><ul class="ck">{ck(['01 Hero · 02 Angle', '03 Signature · 04 Detail', '05 Scale · 06 Worn', 'Video: 5–10 s flip + clasp', 'Note size and condition'])}</ul></div>
  <div><h4>{ic('folder')}After</h4><ul class="ck">{ck(['Best of each shot', 'Preset “Aram Taj Daylight”', 'Export 1600 × 2000', 'Rename VB-E001-01.jpg …', 'Upload to the drop folder', 'Back up originals'])}</ul></div>
</div>
<div class="notes"><p class="lbl">Notes</p><i></i><i></i><i></i><i></i></div>
""", section="08 · Shoot planner", chapter="planner")

ev = {1: ("Preview reel", ""), 2: ("Circle early access", ""), 3: ("Drop · Christmas in vintage", "drop"), 4: ("Signature reveal", ""),
      5: ("Proof stories", ""), 6: ("Q&amp;A box", ""), 7: ("Shoot morning", "shoot"), 8: ("Preview reel", ""), 9: ("Circle early access", ""),
      10: ("Drop · Gift guide: under $100 · $150 · $250", "drop"), 11: ("How I’d wear it", ""), 12: ("IG Live · Open the suitcase", "live"),
      14: ("Shoot morning", "shoot"), 15: ("Preview reel", ""), 16: ("Circle early access", ""), 17: ("Drop · Evening sparkle", "drop"),
      18: ("Last order date, Mexico (TBC with courier)", "key"), 19: ("Packing your order reel", ""), 21: ("One piece, three looks", ""),
      22: ("Gift reminders", ""), 24: ("Nochebuena · thank-you story", "key"), 25: ("Navidad · rest", ""), 28: ("Shoot morning", "shoot"),
      29: ("Guess the designer", ""), 31: ("Year in pieces (only real sales)", "")}
thumbs = {3: "p02", 10: "p07", 17: "p06"}
cells = ['<div class="cd empty"></div>']
for d in range(1, 32):
    t, k = ev.get(d, ("", ""))
    th = f'<img src="{img(thumbs[d])}" alt="">' if d in thumbs else ""
    cells.append(f'<div class="cd {k}"><b>{d}</b><span>{t}</span>{th}</div>')
while len(cells) % 7:
    cells.append('<div class="cd empty"></div>')
wd = "".join(f"<p>{x}</p>" for x in ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
page(f"""
<p class="eyebrow">08 · Content calendar</p>
<div class="hrow"><h2>December <em>2026</em>, an example</h2>
<p class="small cal-key"><span class="k drop"></span>Drop <span class="k shoot"></span>Shoot <span class="k live"></span>Live <span class="k key"></span>Key date</p></div>
<div class="cal"><div class="cal-h">{wd}</div><div class="cal-g">{''.join(cells)}</div></div>
{src('Themes, days and hours are proposals. Website launch date and Mexican courier cut-offs still to confirm. Thumbnails: AI mock-ups from your pieces.')}
""", section="08 · Shoot planner")

page(f"""
<div class="closing">
  <svg class="iso" style="width:.95in;color:var(--arena);margin:0 auto 30px"><use href="#at-iso"/></svg>
  <svg class="wordmark" style="width:3.2in;color:var(--arena);margin:0 auto 26px"><use href="#at-wordmark"/></svg>
  <h1 style="text-align:center;font-size:50pt">Every piece has a <em>story</em>.</h1>
  <p class="lede" style="text-align:center;max-width:6.2in;margin:20px auto 0;color:rgba(239,230,214,.8)">Now every photo can tell it. Start with one window, one piece and six shots, and send us the first session: we’ll review it together.</p>
  <div class="sign"><span class="vanta-sign"><b>VANTA Creative Lab</b></span><span class="vanta-sign">Creative direction · November 2026</span></div>
</div>
""", cls="dark", head=False, foot=False)

# ------------------------------------------------------------------ assemble
FONT_DIR = os.path.join(ENT, "05_papeleria", "fuentes")  # OFL fonts, read only
FONTS = [("Cormorant Garamond", "CormorantGaramond-Variable.ttf", "normal", "300 700"),
         ("Cormorant Garamond", "CormorantGaramond-Italic-Variable.ttf", "italic", "300 700"),
         ("Jost", "Jost-Variable.ttf", "normal", "100 900")]


def font_css():
    from fontTools import subset
    from fontTools.ttLib import TTFont
    cache = os.path.join(HERE, "_fonts")
    os.makedirs(cache, exist_ok=True)
    out = []
    for fam, fn, style, w in FONTS:
        dst = os.path.join(cache, fn.replace(".ttf", ".woff2"))
        if not os.path.exists(dst):
            f = TTFont(os.path.join(FONT_DIR, fn))
            opts = subset.Options(); opts.flavor = "woff2"; opts.layout_features = ["*"]
            sub = subset.Subsetter(opts)
            sub.populate(unicodes=list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) +
                         [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x203A, 0x00D7, 0x00F7, 0x2212, 0x2715])
            sub.subset(f); f.save(dst)
        b64 = base64.b64encode(open(dst, "rb").read()).decode()
        out.append(f"@font-face{{font-family:'{fam}';src:url(data:font/woff2;base64,{b64}) format('woff2');font-style:{style};font-weight:{w};font-display:block}}")
    return chr(10).join(out)


DEBUG_JS = r"""
<script>
window.addEventListener('load', () => setTimeout(() => {
  document.querySelectorAll('.page').forEach((pg, i) => {
    const pr = pg.getBoundingClientRect(); const lim = pr.bottom - 0.62 * 96; let bad = [];
    pg.querySelectorAll('*').forEach(el => {
      if (el.closest('.run-head,.run-foot,.bleed,.srcs,.closing,.ovf')) return;
      if (el.closest('svg') && el.tagName !== 'svg') return;
      const r = el.getBoundingClientRect(); if (!r.height) return;
      if (r.bottom > lim + 1 || r.right > pr.right - 0.5 * 96 + 1 && !el.closest('.bleed')) bad.push((typeof el.className === 'string' ? el.className : el.tagName) + ':' + Math.round(r.bottom - lim));
    });
    const s = pg.querySelector(':scope > .srcs');
    if (s) { const sr = s.getBoundingClientRect(); pg.querySelectorAll(':scope > *:not(.srcs):not(.run-head):not(.run-foot):not(.bleed)').forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom > sr.top + 1) bad.push('SRCS-OVERLAP:' + Math.round(r.bottom - sr.top)); }); }
    if (bad.length) { const d = document.createElement('div'); d.className = 'ovf'; d.textContent = 'OVERFLOW p' + (i + 1) + ' ' + bad.slice(0, 4).join(' | '); pg.appendChild(d); }
  });
}, 1500));
</script>"""


IMG_RE = re.compile(r'<img src="(data:image/jpeg;base64,[^"]+)"(?: style="object-position:([^"]*)")? alt="">')


def dedupe(html):
    """Each embedded photo is stored once, as a CSS class, however many times it is used."""
    ids = {}

    def rep(m):
        n = ids.setdefault(m.group(1), len(ids))
        pos = m.group(2) or "center"
        return f'<i class="im im{n}" style="background-position:{pos}"></i>'
    body = IMG_RE.sub(rep, html)
    css = "".join(f".im{n}{{background-image:url({d})}}" for d, n in ids.items())
    return css, body


def build():
    css = open(os.path.join(ENT, "_shared", "doc-base.css"), encoding="utf-8").read()
    syms = open(os.path.join(ENT, "_shared", "brand-symbols.svg.html"), encoding="utf-8").read()
    own = "".join(open(os.path.join(HERE, f), encoding="utf-8").read() for f in ("style.css", "style-v2.css"))
    pg = {p["chapter"]: i + 1 for i, p in enumerate(PAGES) if p["chapter"]}
    out, total = [], len(PAGES)
    for i, p in enumerate(PAGES):
        n = i + 1
        head = foot = ""
        hs = f' style="right:{p["hr"]}"' if p.get("hr") else (f' style="left:{p["hl"]}"' if p.get("hl") else "")
        fs = f' style="right:{p["fr"]}"' if p.get("fr") else (f' style="left:{p["fl"]}"' if p.get("fl") else "")
        if p["head"]:
            head = (f'<div class="run-head"{hs}><span class="rh-l"><svg class="iso"><use href="#at-iso"/></svg>'
                    f'Creative Direction</span><span>{p["section"]}</span></div>')
        if p["foot"]:
            lab = "Aram Taj × <b>VANTA Creative Lab</b>" + ("" if (p.get("fl") or p.get("fr")) else " · Creative Direction")
            foot = f'<div class="run-foot"{fs}><span>{lab}</span><span>Page {n:02d} / {total}</span></div>'
        html = re.sub(r"\{\{PG:(\w+)\}\}", lambda m: f"{pg.get(m.group(1), 0):02d}", p["html"])
        out.append(f'<section class="page landscape {p["cls"]}">{head}{html}{foot}</section>')
    imcss, body = dedupe(''.join(out))
    doc = f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aram Taj Creative Direction</title>
<style>{font_css()}
{css}
{own}
{imcss}</style></head><body>
{syms}
{body}
{DEBUG_JS if DEBUG else ''}
</body></html>"""
    path = os.path.join(HERE, "_debug.html" if DEBUG else "Aram-Taj-Creative-Direction.html")
    open(path, "w", encoding="utf-8").write(doc)
    print(path, total, "pages", round(len(doc) / 1e6, 2), "MB")


build()
