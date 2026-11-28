# -*- coding: utf-8 -*-
"""
Aram Taj x VANTA Creative Lab -- store policies typesetting.

Renders, from entregables/_research/policies-proposed.json (+ the questions in
policies-review.md):
  * Aram-Taj-Policies-Review.html / .pdf   (approval edition with margin notes)
  * Aram-Taj-<Policy>.html / .pdf           (4 clean customer editions, DRAFT)
  * policies-content.json                   (clean text for the website import)

Re-run after Aram answers:   python build.py          (HTML + JSON)
                             python build.py --pdf    (also exports PDFs)
Pages flow with CSS paged media (@page margin boxes, named pages), so long
sections continue on the next page instead of being clipped.
"""
import html, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = ROOT / "_research" / "policies-proposed.json"
REVIEW_MD = ROOT / "_research" / "policies-review.md"
SHARED = ROOT / "_shared"

REVIEW_DATE = "25 November 2026"
EMAIL = "vintagebijouxbyaramtaj@gmail.com"
SITE = "https://aramtajvintage.com"

FILES = {
    "terms-and-conditions": "Aram-Taj-Terms-and-Conditions",
    "shipping-and-delivery": "Aram-Taj-Shipping-and-Delivery",
    "returns-and-refunds": "Aram-Taj-Returns-and-Refunds",
    "privacy-notice": "Aram-Taj-Privacy-Notice",
}
# Display titles: one italic accent per title (wording unchanged)
TITLE_HTML = {
    "terms-and-conditions": ("Terms &amp; <em>Conditions</em>", ""),
    "shipping-and-delivery": ("Shipping &amp; <em>Delivery</em> Policy", ""),
    "returns-and-refunds": ("Returns &amp; <em>Refunds</em> Policy", ""),
    "privacy-notice": ("Privacy <em>Notice</em>", "(Aviso de Privacidad)"),
}
TYPE_LABEL = {"edit": "Edited", "add": "Added", "remove": "Removed", "question": "Question"}

# --------------------------------------------------------------------------- text
MOJIBAKE = {"Protecci�n": "Protección", "�": ""}


def fix_encoding(s: str) -> str:
    for a, b in MOJIBAKE.items():
        s = s.replace(a, b)
    # classic UTF-8-read-as-latin1 artefacts
    if "Ã" in s or "â€" in s:
        try:
            s = s.encode("latin-1").decode("utf-8")
        except Exception:
            pass
    return s


def typo(s: str) -> str:
    """Real typography: curly quotes, ellipsis, en-dash ranges."""
    s = fix_encoding(s)
    s = s.replace("...", "…")
    s = re.sub(r"(\d{4}s?)-(\d{4}s?)", "\\1–\\2", s)
    s = s.replace(" - ", " – ")
    out = []
    for i, ch in enumerate(s):
        prev = s[i - 1] if i else ""
        if ch == '"':
            out.append("“" if (not prev or prev.isspace() or prev in "([{—–‘") else "”")
        elif ch == "'":
            if prev and prev.isalnum():
                out.append("’")
            elif not prev or prev.isspace() or prev in "([{—–“":
                out.append("‘")
            else:
                out.append("’")
        else:
            out.append(ch)
    return "".join(out)


PH_RE = re.compile(r"\[\[(.*?)\]\]", re.S)


def pill(inner: str) -> str:
    inner = inner.strip()
    if inner in ("…", "..."):
        return '<span class="tc tc-x">…</span>'
    m = re.match(r"^(TO CONFIRM[^:]*?)(?::\s*(.*))?$", inner, re.S)
    if m:
        label = m.group(1).strip()
        label = "To confirm" + label[len("TO CONFIRM"):]
        body = (m.group(2) or "").strip()
    else:
        label, body = inner[:1].upper() + inner[1:], ""
    b = f' <span class="tc-b">{html.escape(body)}</span>' if body else ""
    return f'<span class="tc"><span class="tc-l">{html.escape(label)}</span>{b}</span>'


def lead_split(s: str):
    """Return index where a run-in lead label ends (after ':' or a short '.'), or -1."""
    depth, i = 0, 0
    while i < len(s) and i < 130:
        if s.startswith("[[", i):
            depth += 1; i += 2; continue
        if s.startswith("]]", i):
            depth -= 1; i += 2; continue
        c = s[i]
        if depth == 0 and c == ":" and not s.startswith("://", i):
            rest = s[i + 1:].strip()
            return i + 1 if rest else -1
        if depth == 0 and c == "." and i <= 32 and i > 3 and s[i + 1:i + 2] == " ":
            return i + 1
        if depth == 0 and c == "." and s[i + 1:i + 2] == " ":
            return -1
        i += 1
    return -1


def render(s: str, marks=None, lead=True) -> str:
    """s: typo'd raw text. marks: list of (start, end, cls, ref). Returns HTML."""
    marks = sorted(marks or [])
    bounds = []
    for m in PH_RE.finditer(s):
        bounds.append((m.start(), m.end(), m.group(1)))
    lead_end = lead_split(s) if lead else -1

    def text_html(a, b):
        out, pos = [], a
        for (ms, me, cls, ref) in marks:
            if me <= a or ms >= b:
                continue
            ms2, me2 = max(ms, a), min(me, b)
            out.append(html.escape(s[pos:ms2]))
            sup = f'<sup class="ref">{ref}</sup>' if me <= b and me == me2 else ""
            out.append(f'<span class="mk mk-{cls}">{html.escape(s[ms2:me2])}</span>{sup}')
            pos = me2
        out.append(html.escape(s[pos:b]))
        return "".join(out)

    # piecewise: placeholders vs text; marks fully containing a placeholder keep it styled
    out, pos = [], 0
    for (ps, pe, inner) in bounds:
        out.append(text_html(pos, ps))
        p = pill(inner)
        for (ms, me, cls, ref) in marks:
            if ms <= ps and me >= pe:
                p = f'<span class="mk mk-{cls}">{p}</span>'
        out.append(p)
        pos = pe
    out.append(text_html(pos, len(s)))
    res = "".join(out)
    if lead_end > 0:
        # wrap lead: find same cut in rendered output by re-rendering the two halves
        a = render_plain(s[:lead_end], marks, 0)
        b = render_plain(s[lead_end:], marks, lead_end)
        res = f"<strong class=\"lead\">{a}</strong>{b}"
    return res


def render_plain(sub, marks, offset):
    shifted = [(ms - offset, me - offset, c, r) for (ms, me, c, r) in marks
               if me - offset > 0 and ms - offset < len(sub)]
    shifted = [(max(0, a), min(len(sub), b), c, r if b <= len(sub) else "") for (a, b, c, r) in shifted]
    return render(sub, shifted, lead=False)


def find_marks(paras, changes):
    """Locate verbatim added/edited text in paragraphs -> marks per paragraph."""
    marks = {i: [] for i in range(len(paras))}
    for n, ch in enumerate(changes, 1):
        if ch["type"] not in ("add", "edit"):
            continue
        prop = typo(ch.get("proposed", ""))
        frags = re.split(r"\s*…\s*|\[\[.*?\]\]|\[\[…", prop)
        for frag in frags:
            frag = frag.strip(" .,;:'‘’“”")
            if len(frag) < 12 or frag.startswith("("):
                continue
            for i, p in enumerate(paras):
                k = p.find(frag)
                if k < 0:
                    continue
                rng = (k, k + len(frag))
                clash = any(not (rng[1] <= a or rng[0] >= b) for (a, b, _, _) in marks[i])
                inside_ph = any(ps < rng[0] < pe or ps < rng[1] < pe for (ps, pe) in
                                [(m.start(), m.end()) for m in PH_RE.finditer(p)])
                if clash or inside_ph:
                    continue
                marks[i].append((rng[0], rng[1], ch["type"], n))
                break
    # only the last fragment of a change carries the reference number
    for i in marks:
        seen = {}
        for idx, m in enumerate(marks[i]):
            seen[m[3]] = idx
        marks[i] = [(a, b, c, r if seen[r] == idx else "") for idx, (a, b, c, r) in enumerate(marks[i])]
    return marks


def count_ph(obj) -> int:
    if isinstance(obj, str):
        return len(PH_RE.findall(obj))
    if isinstance(obj, list):
        return sum(count_ph(x) for x in obj)
    if isinstance(obj, dict):
        return sum(count_ph(v) for v in obj.values())
    return 0


# --------------------------------------------------------------------------- data
def load():
    d = json.loads(SRC.read_text(encoding="utf-8"))
    md = REVIEW_MD.read_text(encoding="utf-8")
    sec = md.split("## 3.", 1)[1].split("## 4.", 1)[0]
    intro, groups = "", []
    for line in sec.splitlines()[1:]:
        line = line.strip()
        if not line:
            continue
        if line.startswith("**") and line.endswith("**"):
            groups.append({"title": line.strip("*"), "items": []})
        elif re.match(r"^\d+\.\s", line):
            num, q = line.split(".", 1)
            groups[-1]["items"].append((int(num), typo(q.strip())))
        elif not groups:
            intro = typo(line)
    return d, intro, groups


def split_heading(h):
    m = re.match(r"^(\d+)\.\s+(.*)$", h)
    return (f"{int(m.group(1)):02d}", m.group(2)) if m else ("", h)


SLUG_BY_TITLE = {}


def readlink_slug(p):
    m = re.match(r"^Read (.+)$", p)
    if m and m.group(1).replace("Privacy Notice (Aviso de Privacidad)", "Privacy Notice (Aviso de Privacidad)") in SLUG_BY_TITLE:
        return SLUG_BY_TITLE[m.group(1)]
    return None


# --------------------------------------------------------------------------- css
def svg_data(symbol, color, h_px):
    s = (SHARED / "brand-symbols.svg.html").read_text(encoding="utf-8")
    m = re.search(rf'<symbol id="{symbol}" viewBox="([^"]+)">(.*?)</symbol>', s, re.S)
    vb, inner = m.group(1), m.group(2)
    w, h = [float(x) for x in vb.split()[2:]]
    inner = inner.replace("currentColor", color)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{h_px * w / h:.2f}" '
           f'height="{h_px}" fill="{color}">{inner}</svg>')
    from urllib.parse import quote
    return "data:image/svg+xml," + quote(svg)


FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;'
         '1,300;1,400&family=Jost:wght@400;500&display=swap" rel="stylesheet">')

COMMON_CSS = r"""
/* ---- flowing paged layout (overrides doc-base fixed pages) ---- */
html { background: #F2EDE2; }
.logo, .wordmark, .iso { fill: currentColor; }
body { background: #F2EDE2; font-size: 9.6pt; line-height: 1.58; }
@media screen { body { max-width: 8.5in; margin: 0 auto; padding: .8in; box-shadow: 0 0 40px rgba(0,0,0,.12); } }
p { margin: 0 0 8px; orphans: 3; widows: 3; }
.tc { background: rgba(218,194,147,.42); border-radius: 2px; padding: 0 3px; -webkit-box-decoration-break: clone; box-decoration-break: clone; color: var(--ink); }
.tc-l { font-family: var(--sans); font-weight: 500; font-size: .74em; letter-spacing: .14em; text-transform: uppercase; color: var(--velvet); }
.tc-x { font-weight: 500; }
strong.lead { font-weight: 500; }
.readlink { break-before: avoid; font-size: 8pt; letter-spacing: .2em; text-transform: uppercase; font-weight: 500; margin-top: 4px; }
.readlink a, .readlink span { color: var(--bronze); text-decoration: none; border-bottom: 1px solid var(--arena); padding-bottom: 1px; }
h1 { font-size: 40pt; line-height: 1.02; }
h1 .sub { display: block; font-size: 19pt; font-style: normal; color: var(--muted); margin-top: 10px; font-weight: 300; }
.small-cap { font-size: 7.5pt; letter-spacing: .28em; text-transform: uppercase; color: var(--bronze); font-weight: 500; margin: 0 0 10px; }
.meta-line { font-size: 7.5pt; letter-spacing: .24em; text-transform: uppercase; color: var(--muted); }
.meta-line .tc { letter-spacing: 0; text-transform: none; font-size: 8.5pt; }
"""

REVIEW_CSS = r"""
@page {
  size: letter; margin: .82in .8in .78in; background: #F2EDE2;
  @top-left   { content: url("{ISO}") "\2002\2002" "Policies review"; font-family: Jost, sans-serif; font-size: 6.6pt; letter-spacing: .26em; text-transform: uppercase; color: #6B6156; vertical-align: bottom; padding-bottom: 14px; }
  @top-right  { content: "Review edition · {DATE}"; font-family: Jost, sans-serif; font-size: 6.6pt; letter-spacing: .26em; text-transform: uppercase; color: #6B6156; vertical-align: bottom; padding-bottom: 16px; }
  @bottom-left  { content: "Aram Taj × VANTA Creative Lab · Policies review"; font-family: Jost, sans-serif; font-size: 6.6pt; letter-spacing: .24em; text-transform: uppercase; color: #6B6156; vertical-align: top; padding-top: 10px; border-top: .6pt solid #D6CBB9; }
  @bottom-right { content: "Page " counter(page); font-family: Jost, sans-serif; font-size: 6.6pt; letter-spacing: .24em; text-transform: uppercase; color: #6B6156; vertical-align: top; padding-top: 10px; border-top: .6pt solid #D6CBB9; }
}
@page cover { margin: 0; @top-left { content: none } @top-right { content: none } @bottom-left { content: none } @bottom-right { content: none } }
{NAMED}
.cover-page { page: cover; height: 11in; width: 8.5in; background: var(--onyx); color: var(--marfil); position: relative; break-after: page; overflow: hidden; }
@media screen { .cover-page { margin: -.8in -.8in .8in; } }
.cover-page .inner { position: absolute; inset: .7in .8in .7in; display: flex; flex-direction: column; }
.cover-page .top { display: flex; justify-content: space-between; font-size: 7pt; letter-spacing: .3em; text-transform: uppercase; color: rgba(239,230,214,.62); }
.cover-page .mid { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; }
.cover-page .logo { width: 58%; color: var(--arena); margin-bottom: .75in; }
.cover-page .rule { width: 46px; border-top: 1px solid var(--arena); margin: 0 auto 26px; }
.cover-page h1 { font-size: 44pt; font-weight: 300; color: var(--marfil); }
.cover-page h1 em { color: var(--arena); }
.cover-page .prep { margin-top: 22px; font-size: 8pt; letter-spacing: .26em; text-transform: uppercase; color: rgba(239,230,214,.78); }
.cover-page .bottom { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid rgba(239,230,214,.18); padding-top: 14px; }
.cover-page .disc { font-family: var(--serif); font-style: italic; font-size: 12.5pt; line-height: 1.35; max-width: 4.1in; color: var(--marfil); }
.cover-page .stats { text-align: right; font-size: 7pt; letter-spacing: .26em; text-transform: uppercase; color: rgba(239,230,214,.62); line-height: 1.9; }
.cover-page .stats b { color: var(--arena); font-weight: 500; }

.front { page: front; }
.chapter { break-before: page; }
h2 { font-size: 32pt; margin-bottom: 12px; }
.lede { font-size: 12.5pt; line-height: 1.4; max-width: 5.8in; margin-bottom: 12px; }

/* legend */
.legend { border-top: 1px solid var(--ink); margin: 6px 0 26px; }
.legend > div > .badge, .legend > div > .tc { justify-self: start; }
.legend > div { display: grid; grid-template-columns: 1.1in 1.9in 1fr; gap: 16px; padding: 5px 0; border-bottom: 1px solid var(--line); align-items: baseline; }
.legend .ex { font-size: 9.2pt; }
.legend .d { font-size: 8.6pt; color: var(--muted); }
.findings > li { break-inside: avoid; }
.findings > li { padding: 7px 0 !important; }
.findings p { margin: 0; font-size: 8.5pt; line-height: 1.45; }
.findings h4 { font-size: 8pt !important; }
.small-cap { font-size: 7.5pt; letter-spacing: .28em; text-transform: uppercase; color: var(--bronze); font-weight: 500; margin: 0 0 10px; }

/* change markers */
.badge { display: inline-block; font-family: var(--sans); font-weight: 500; font-size: 6.4pt; letter-spacing: .2em; text-transform: uppercase; padding: 1px 6px 1px; line-height: 1.6; }
.b-edit { background: var(--bronze); color: var(--marfil); }
.b-add { background: var(--arena); color: var(--ink); }
.b-remove { background: var(--velvet); color: var(--marfil); }
.b-question { border: .8pt solid var(--ink); color: var(--ink); padding: 0 5px; }
.mk-add { text-decoration: underline; text-decoration-color: var(--arena); text-decoration-thickness: 2.2pt; text-underline-offset: 2.5pt; text-decoration-skip-ink: none; }
.mk-edit { text-decoration: underline; text-decoration-color: var(--bronze); text-decoration-thickness: 1pt; text-underline-offset: 2.5pt; text-decoration-skip-ink: none; }
.ex-remove, s.orig-remove { text-decoration: line-through; text-decoration-color: var(--velvet); text-decoration-thickness: 1pt; color: var(--muted); }
.ex-q { outline: .8pt solid var(--ink); outline-offset: 1px; padding: 0 3px; }
sup.ref { font-size: 6pt; font-weight: 500; color: var(--bronze); margin-left: 1px; vertical-align: super; line-height: 0; }

/* questions */
.qgroup { margin-top: 14px; }
.qgroup .small-cap { break-after: avoid; margin-bottom: 0; padding-bottom: 8px; border-bottom: 1px solid var(--ink); }
.qrow { display: grid; grid-template-columns: .5in 1fr; gap: 10px; padding: 8px 0 5px; border-bottom: 1px solid var(--line); break-inside: avoid; }
.qrow .n { font-family: var(--serif); font-size: 16pt; color: var(--bronze); line-height: 1.05; }
.qrow .q { font-size: 9.4pt; }
.qrow .ans { margin-top: 2px; }
.qrow .ans i { display: block; height: 18px; border-bottom: .6pt dashed #C9BCA6; }

/* policy opener */
.opener { break-before: page; }
.opener .eyebrow { margin-bottom: 18px; }
.opener h1 { margin-bottom: 16px; }
.opener .stats-line { font-size: 7.5pt; letter-spacing: .24em; text-transform: uppercase; color: var(--muted); margin: 14px 0 26px; }
.opener .stats-line b { color: var(--bronze); font-weight: 500; }
.toc { list-style: none; padding: 0; margin: 4px 0 30px; border-top: 1px solid var(--ink); columns: 2; column-gap: .35in; }
.toc li { break-inside: avoid; display: grid; grid-template-columns: .38in 1fr; padding: 6px 0; border-bottom: 1px solid var(--line); font-size: 8.8pt; }
.toc li .n { font-family: var(--serif); color: var(--bronze); font-size: 11pt; line-height: 1.2; }

/* section grid: text + margin notes */
.sec { display: grid; grid-template-columns: 1fr 2.28in; column-gap: .34in; border-top: 1px solid var(--line); padding: 16px 0 14px; }
.sec.first { border-top: 1px solid var(--ink); }
.sec h3 { margin: 0 0 9px; font-size: 16.5pt; font-weight: 400; line-height: 1.15; display: flex; gap: 12px; align-items: baseline; break-after: avoid; }
.sec h3 .num { color: var(--bronze); font-weight: 300; font-size: 15pt; min-width: .3in; }
.sec h3 .num.dash { min-width: .3in; }
.sec h3 .num.dash::before { content: ""; display: inline-block; width: 14px; border-top: 1px solid var(--bronze); vertical-align: middle; }
.sec .main p { font-size: 9.6pt; }
.sec .main .indent { padding-left: calc(.3in + 12px); }
.notes { font-size: 7.5pt; line-height: 1.48; color: var(--ink); border-left: 1px solid var(--line); padding-left: 12px; }
.notes .nhead { break-after: avoid; font-size: 6.4pt; letter-spacing: .26em; text-transform: uppercase; color: var(--muted); margin: 3px 0 8px; }
.note { margin: 0 0 11px; break-inside: avoid; }
.note .nh { display: flex; gap: 7px; align-items: center; margin-bottom: 3px; }
.note .nn { font-family: var(--serif); font-size: 10.5pt; color: var(--bronze); line-height: 1; min-width: 9px; }
.note .nt { font-size: 6.3pt; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
.note .orig { color: var(--muted); font-size: 7.1pt; margin: 2px 0 3px; }
.note .orig s { text-decoration-color: var(--velvet); text-decoration-thickness: .8pt; }
.note .now { color: var(--muted); font-size: 7.1pt; margin: 0 0 3px; }
.note .now b { font-weight: 500; color: var(--bronze); letter-spacing: .1em; text-transform: uppercase; font-size: 6.2pt; }
.note .why { margin: 0; }
.note .tc { font-size: .96em; }
.related { border-top: 1px solid var(--ink); margin-top: 6px; padding-top: 12px; display: grid; grid-template-columns: 1.6in 1fr; gap: 16px; break-inside: avoid; }
.related ul { list-style: none; margin: 0; padding: 0; }
.related li { padding: 5px 0; border-bottom: 1px solid var(--line); font-family: var(--serif); font-size: 13pt; }
.appendix { margin-top: 26px; break-inside: avoid; }
.appendix .box { border-top: 1px solid var(--ink); border-bottom: 1px solid var(--ink); padding: 14px 0 6px; }
"""

CLEAN_CSS = r"""
@page {
  size: letter; margin: .9in .95in .85in; background: #F2EDE2;
  @top-left   { content: url("{ISO}") "\2002\2002" "Aramtaj Vintage · {TITLE}"; font-family: Jost, sans-serif; font-size: 6.6pt; letter-spacing: .26em; text-transform: uppercase; color: #6B6156; vertical-align: bottom; padding-bottom: 14px; }
  @top-right  { content: "Draft — pending approval"; font-family: Jost, sans-serif; font-weight: 500; font-size: 6.6pt; letter-spacing: .26em; text-transform: uppercase; color: #8C0F24; vertical-align: bottom; padding-bottom: 16px; }
  @bottom-left  { content: "aramtajvintage.com · {EMAIL}"; font-family: Jost, sans-serif; font-size: 6.6pt; letter-spacing: .2em; text-transform: uppercase; color: #6B6156; vertical-align: top; padding-top: 10px; border-top: .6pt solid #D6CBB9; }
  @bottom-right { content: counter(page) " / " counter(pages); font-family: Jost, sans-serif; font-size: 6.6pt; letter-spacing: .24em; color: #6B6156; vertical-align: top; padding-top: 10px; border-top: .6pt solid #D6CBB9; }
}
@page :first { @top-left { content: none } @top-right { content: none } }
.masthead { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid var(--ink); padding-bottom: 18px; margin-bottom: 34px; }
.masthead .logo { width: 1.9in; color: var(--ink); }
.ribbon { font-size: 6.8pt; font-weight: 500; letter-spacing: .28em; text-transform: uppercase; color: var(--velvet); border: .8pt solid var(--velvet); padding: 4px 9px; margin-top: 6px; }
h1 { margin: 0 0 14px; }
.meta-line { margin-bottom: 26px; }
.intro { font-family: var(--serif); font-size: 13.5pt; line-height: 1.45; font-weight: 400; margin: 0 0 28px; max-width: 5.9in; }
.intro .tc { font-family: var(--sans); font-size: 9pt; }
.sec { display: grid; grid-template-columns: 1.75in 1fr; column-gap: .35in; border-top: 1px solid var(--line); padding: 15px 0 9px; }
.sec.first { border-top: 1px solid var(--ink); }
.sec h3 { margin: 0; font-size: 14.5pt; font-weight: 400; line-height: 1.18; break-after: avoid; }
.sec h3 .num { display: block; color: var(--bronze); font-weight: 300; font-size: 13pt; margin-bottom: 2px; }
.sec .main p { font-size: 9.7pt; }
.related { border-top: 1px solid var(--ink); margin-top: 22px; padding-top: 14px; display: grid; grid-template-columns: 1.75in 1fr; column-gap: .35in; break-inside: avoid; }
.related ul { list-style: none; margin: 0; padding: 0; }
.related li { display: block; padding: 6px 0; border-bottom: 1px solid var(--line); }
.related li a { font-family: var(--serif); font-size: 13.5pt; color: var(--ink); text-decoration: none; }
.related li span { display: block; font-size: 7pt; letter-spacing: .14em; color: var(--muted); }
.contact { margin-top: 16px; font-size: 8.6pt; color: var(--muted); }
"""


def head(title, css, extra=""):
    base = (SHARED / "doc-base.css").read_text(encoding="utf-8")
    base = base.replace("@page { size: letter portrait; margin: 0; }", "")
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width, initial-scale=1">'
            f'<title>{title}</title>{FONTS}<style>{base}\n{COMMON_CSS}\n{css}</style>{extra}</head><body>'
            + (SHARED / "brand-symbols.svg.html").read_text(encoding="utf-8"))


# --------------------------------------------------------------------------- review
def note_html(n, ch):
    t = ch["type"]
    orig = typo(ch.get("original", "") or "")
    prop = typo(ch.get("proposed", "") or "")
    why = typo(ch.get("why", "") or "")
    parts = [f'<div class="note"><div class="nh"><span class="nn">{n}</span>'
             f'<span class="badge b-{t}">{TYPE_LABEL[t]}</span>']
    if t == "question" and prop.strip(". ").lower() in ("no text change", "no change"):
        parts.append('<span class="nt">No text change</span>')
    parts.append("</div>")
    if orig and t in ("edit", "remove"):
        parts.append(f'<div class="orig"><s>{render(orig, lead=False)}</s></div>')
    elif orig and t == "question":
        parts.append(f'<div class="orig">On: “{render(orig, lead=False)}”</div>')
    if t == "remove" and prop and prop.strip("()").lower() != "removed":
        parts.append(f'<div class="now">{render(prop, lead=False)}</div>')
    if t == "edit" and prop.startswith("("):
        parts.append(f'<div class="now"><b>Now</b> {html.escape(prop.strip("()"))}</div>')
    parts.append(f'<p class="why">{render(why, lead=False)}</p></div>')
    return "".join(parts)


def notes_html(changes):
    if not changes:
        return '<aside class="notes empty"></aside>'
    return ('<aside class="notes"><div class="nhead">Notes</div>'
            + "".join(note_html(i, c) for i, c in enumerate(changes, 1)) + "</aside>")


def para_html(p, marks, link_href=None):
    slug = readlink_slug(p)
    if slug:
        a = f'<a href="{link_href(slug)}">{html.escape(p)}</a>' if link_href else f'<span>{html.escape(p)}</span>'
        return f'<p class="readlink">{a}</p>'
    return f"<p>{render(p, marks)}</p>"


def review_policy(i, pol, d):
    slug = pol["slug"]
    title_h, sub = TITLE_HTML[slug]
    secs = [s for s in pol["sections"] if s["heading"] != "Related Policies"]
    related = next((s for s in pol["sections"] if s["heading"] == "Related Policies"), None)
    n_changes = len(pol["introChanges"]) + sum(len(s["changes"]) for s in pol["sections"])
    n_ph = count_ph([s["paragraphs"] for s in pol["sections"]]) + count_ph(pol["intro"])
    n_q = sum(1 for s in pol["sections"] for c in s["changes"] if c["type"] == "question") + \
        sum(1 for c in pol["introChanges"] if c["type"] == "question")
    out = [f'<div class="pol" style="page: p-{slug}">']
    out.append('<div class="opener">')
    out.append(f'<p class="eyebrow">Policy {i:02d} of 04</p>')
    out.append(f'<h1>{title_h}{f"<span class=sub>{sub}</span>" if sub else ""}</h1>')
    out.append(f'<p class="stats-line"><b>{len(secs)}</b> sections · <b>{n_changes}</b> suggested changes · '
               f'<b>{n_q}</b> questions · <b>{n_ph}</b> details to confirm</p>')
    toc = "".join(f'<li><span class="n">{split_heading(s["heading"])[0] or "—"}</span>'
                  f'<span>{html.escape(typo(split_heading(s["heading"])[1]))}</span></li>' for s in secs)
    out.append(f'<ul class="toc">{toc}</ul>')
    intro = typo(pol["intro"])
    if intro or pol["introChanges"]:
        marks = find_marks([intro], pol["introChanges"]) if intro else {0: []}
        body = f'<p>{render(intro, marks[0])}</p>' if intro else ""
        out.append(f'<section class="sec first"><div class="main"><h3><span class="num dash"></span>Introduction</h3>'
                   f'{body}</div>{notes_html(pol["introChanges"])}</section>')
        first = False
    else:
        first = True
    out.append("</div>")  # opener
    for s in secs:
        paras = [typo(p) for p in s["paragraphs"]]
        marks = find_marks(paras, s["changes"])
        num, htxt = split_heading(typo(s["heading"]))
        numspan = f'<span class="num">{num}</span>' if num else '<span class="num dash"></span>'
        body = "".join(para_html(p, marks[k]) for k, p in enumerate(paras))
        out.append(f'<section class="sec{" first" if first else ""}"><div class="main"><h3>{numspan}'
                   f'<span>{html.escape(htxt)}</span></h3>{body}</div>{notes_html(s["changes"])}</section>')
        first = False
    if pol.get("simplifiedNotice"):
        sn = pol["simplifiedNotice"]
        body = "".join(f"<p>{render(typo(p))}</p>" for p in sn["paragraphs"])
        out.append(f'<div class="appendix"><p class="small-cap">Appendix · Short-form notice (aviso simplificado)</p>'
                   f'<section class="sec first"><div class="main">{body}</div>'
                   f'<aside class="notes"><div class="nhead">Note</div><div class="note"><div class="nh">'
                   f'<span class="badge b-add">Added</span></div><p class="why">{render(typo(sn["note"]), lead=False)}</p>'
                   f'</div></aside></section></div>')
    if related:
        lis = "".join(f"<li>{html.escape(typo(p))}</li>" for p in related["paragraphs"])
        out.append(f'<div class="related"><p class="small-cap">Related policies</p><ul>{lis}</ul></div>')
    out.append("</div>")
    return "".join(out)


FINDINGS = [
    ("The Privacy Notice must be completed before it goes live",
     "Mexico replaced its data-protection law in March 2025 and the INAI no longer exists. The notice must name "
     "who is legally responsible for the data and give a physical address, separate the purposes you need from the "
     "optional ones (newsletter, analytics, ads), explain how customers use their ARCO rights, and get express "
     "consent for payment proofs. We rewrote it around how the website really works; Shopify is no longer mentioned."),
    ("“Final sale” cannot apply during the first five business days",
     "For purchases made at a distance (website and WhatsApp), Mexican consumer law gives buyers five business days "
     "after delivery to cancel without giving a reason (LFPC art. 56). The customer pays the return shipping and you "
     "refund the price. Your “no returns” rule now applies after that period."),
    ("Customers must know who is selling and how to pay before they buy",
     "The policies need the seller’s legal name, physical address, sales WhatsApp number and accepted payment "
     "methods (LFPC art. 76 Bis), the total amount including any taxes (is IVA included?), and whether you can "
     "issue a factura. These are marked “To confirm” throughout."),
    ("Prices in pesos",
     "Mexican law asks for prices to be expressed in pesos, with another currency allowed in addition (LFPC art. 34). "
     "The website shows USD first and an approximate MXN second, and the free-shipping threshold is in MXN. This is "
     "flagged for your lawyer; we will adjust the site once it is confirmed."),
    ("One name, and policies that match the website",
     "Your texts say “Vintage Bijoux”, the website says “Aramtaj Vintage”. We used Aramtaj Vintage everywhere "
     "(question 4). We also aligned the policies with the site: the “Reserved” status, the Circle code CIRCLE10, "
     "and no mention of objects or “antique” until they are on sale."),
]


def build_review(d, qintro, groups):
    named = []
    named.append('@page front { @top-left { content: url("{ISO}") "\\2002\\2002" "Store policies · Review edition"; } }')
    for p in d["policies"]:
        t = typo(p["title"]).replace('"', '\\"')
        named.append(f'@page p-{p["slug"]} {{ @top-left {{ content: url("{{ISO}}") "\\2002\\2002" "{t}"; }} }}')
    iso = svg_data("at-iso", "#7A5C24", 11)
    css = REVIEW_CSS.replace("{NAMED}", "\n".join(named)).replace("{ISO}", iso).replace("{DATE}", REVIEW_DATE)

    n_changes = sum(len(p["introChanges"]) + sum(len(s["changes"]) for s in p["sections"]) for p in d["policies"])
    n_ph = sum(count_ph([s["paragraphs"] for s in p["sections"]]) + count_ph(p["intro"]) for p in d["policies"])
    n_q = sum(len(g["items"]) for g in groups)

    h = [head("Store Policies — Review Edition", css)]
    # cover
    h.append(f'''<div class="cover-page"><div class="inner">
<div class="top"><span>Aramtaj Vintage</span><span>Store policies</span></div>
<div class="mid"><svg class="logo" aria-label="Aram Taj"><use href="#at-logo"/></svg>
<div class="rule"></div><h1>Store Policies<br>— <em>Review</em> Edition</h1>
<p class="prep">Prepared for Aram Taj by VANTA Creative Lab · {REVIEW_DATE}</p></div>
<div class="bottom"><p class="disc">Editorial and compliance review, not legal advice. Please have a Mexican lawyer validate before publishing.</p>
<div class="stats">4 policies<br><b>{n_changes}</b> suggested changes<br><b>{n_q}</b> questions for you</div></div>
</div></div>''')
    # how to read
    h.append('<div class="front">')
    h.append('<p class="eyebrow">Before you start</p><h2>How to <em>read</em> this</h2>')
    h.append('<p class="lede">We kept your voice and your structure, and changed only what the law, the website '
             'or clarity required. Each page shows the proposed text on the left and our notes on the right, next '
             'to the section they belong to.</p>')
    ph_example = pill("TO CONFIRM: sales WhatsApp number")
    h.append(f'''<div class="legend">
<div><span class="badge b-edit">Edited</span><span class="ex"><span class="mk mk-edit">wording we changed</span><sup class="ref">2</sup></span><span class="d">Your sentence, reworded. The note shows your original <s class="orig-remove">struck through</s>.</span></div>
<div><span class="badge b-add">Added</span><span class="ex"><span class="mk mk-add">new text we added</span><sup class="ref">3</sup></span><span class="d">New sentences, underlined in sand. The small number points to its note.</span></div>
<div><span class="badge b-remove">Removed</span><span class="ex"><s class="ex-remove">text we took out</s></span><span class="d">Shown only in the notes, struck through in wine, with the reason.</span></div>
<div><span class="badge b-question">Question</span><span class="ex"><span class="ex-q">your decision</span></span><span class="d">No change yet: we need your answer or your lawyer’s.</span></div>
<div><span class="tc"><span class="tc-l">To confirm</span></span><span class="ex">{ph_example}</span><span class="d">Information only you (or your lawyer or accountant) can give. We did not invent any of it.</span></div>
</div>''')
    h.append('<p class="small-cap">What matters most</p><ol class="rows findings">')
    for k, (t, txt) in enumerate(FINDINGS, 1):
        h.append(f'<li><span class="n">{k:02d}</span><div><h4>{html.escape(t)}</h4><p>{html.escape(txt)}</p></div></li>')
    h.append('</ol>')
    h.append('</div>')
    # questions
    h.append('<div class="front chapter"><p class="eyebrow">Your answers</p><h2>Questions <em>for you</em></h2>')
    h.append(f'<p class="lede">{html.escape(qintro)}</p>')
    h.append('<p class="small" style="margin:-10px 0 6px">Write your answer under each question, or reply by WhatsApp with the number.</p>')
    for g in groups:
        h.append(f'<div class="qgroup"><p class="small-cap">{html.escape(g["title"])}</p>')
        for n, q in g["items"]:
            h.append(f'<div class="qrow"><span class="n">{n:02d}</span><div><div class="q">{html.escape(q)}</div>'
                     f'<div class="ans"><i></i><i></i></div></div></div>')
        h.append("</div>")
    h.append("</div>")
    for i, p in enumerate(d["policies"], 1):
        h.append(review_policy(i, p, d))
    h.append("</body></html>")
    return "".join(h)


# --------------------------------------------------------------------------- clean
def clean_url(slug):
    return f"{SITE}/en/policies/{slug}"


def build_clean(pol, d, all_pols):
    slug = pol["slug"]
    title_h, sub = TITLE_HTML[slug]
    iso = svg_data("at-iso", "#7A5C24", 11)
    css = (CLEAN_CSS.replace("{ISO}", iso).replace("{TITLE}", typo(pol["title"]).replace('"', '\\"'))
           .replace("{EMAIL}", EMAIL))
    h = [head(f"{typo(pol['title'])} — Aramtaj Vintage (draft)", css)]
    h.append('<div class="masthead"><svg class="logo" aria-label="Aram Taj"><use href="#at-logo"/></svg>'
             '<span class="ribbon">Draft — pending approval</span></div>')
    h.append(f'<h1>{title_h}{f"<span class=sub>{sub}</span>" if sub else ""}</h1>')
    h.append(f'<p class="meta-line">Last updated: {render(typo(d["lastUpdated"]), lead=False)}</p>')
    if pol["intro"]:
        h.append(f'<p class="intro">{render(typo(pol["intro"]), lead=False)}</p>')
    first = True
    for s in pol["sections"]:
        if s["heading"] == "Related Policies":
            continue
        num, htxt = split_heading(typo(s["heading"]))
        numspan = f'<span class="num">{num}</span>' if num else ""
        body = "".join(para_html(typo(p), [], clean_url) for p in s["paragraphs"])
        h.append(f'<section class="sec{" first" if first else ""}"><h3>{numspan}{html.escape(htxt)}</h3>'
                 f'<div class="main">{body}</div></section>')
        first = False
    lis = "".join(f'<li><a href="{clean_url(p["slug"])}">{html.escape(typo(p["title"]))}</a>'
                  f'<span>aramtajvintage.com/en/policies/{p["slug"]}</span></li>' for p in all_pols if p["slug"] != slug)
    h.append(f'<div class="related"><p class="small-cap">Related policies</p><div><ul>{lis}</ul>'
             f'<p class="contact">Questions? Write to <a href="mailto:{EMAIL}">{EMAIL}</a> '
             f'or message us on WhatsApp.</p></div></div>')
    h.append("</body></html>")
    return "".join(h)


def content_json(d):
    out = {"brandName": d["brandName"], "lastUpdated": typo(d["lastUpdated"]),
           "status": "draft-pending-approval",
           "note": "Clean proposed text (paragraphs only). Placeholders [[TO CONFIRM: …]] must be resolved before "
                   "publishing. Generated by entregables/01_politicas/build.py from _research/policies-proposed.json.",
           "contactEmail": EMAIL, "policies": []}
    for p in d["policies"]:
        secs = []
        for s in p["sections"]:
            if s["heading"] == "Related Policies":
                continue
            paras, read_more = [], None
            for x in s["paragraphs"]:
                sl = readlink_slug(typo(x))
                if sl:
                    read_more = sl
                else:
                    paras.append(typo(x))
            e = {"heading": typo(s["heading"]), "paragraphs": paras}
            if read_more:
                e["readMore"] = read_more
            secs.append(e)
        item = {"slug": p["slug"], "path": f"/en/policies/{p['slug']}", "title": typo(p["title"]),
                "intro": typo(p["intro"]), "sections": secs,
                "related": [q["slug"] for q in d["policies"] if q["slug"] != p["slug"]]}
        if p.get("simplifiedNotice"):
            item["simplifiedNotice"] = {"usage": typo(p["simplifiedNotice"]["note"]),
                                        "paragraphs": [typo(x) for x in p["simplifiedNotice"]["paragraphs"]]}
        out["policies"].append(item)
    return out


def main():
    d, qintro, groups = load()
    for p in d["policies"]:
        SLUG_BY_TITLE[typo(p["title"])] = p["slug"]
        SLUG_BY_TITLE[p["title"]] = p["slug"]
    outs = []
    f = HERE / "Aram-Taj-Policies-Review.html"
    f.write_text(build_review(d, qintro, groups), encoding="utf-8"); outs.append(f)
    for p in d["policies"]:
        f = HERE / f"{FILES[p['slug']]}.html"
        f.write_text(build_clean(p, d, d["policies"]), encoding="utf-8"); outs.append(f)
    (HERE / "policies-content.json").write_text(json.dumps(content_json(d), ensure_ascii=False, indent=2),
                                                encoding="utf-8")
    print("HTML:", *[o.name for o in outs], "policies-content.json", sep="\n  ")
    if "--pdf" in sys.argv:
        for o in outs:
            pdf = o.with_suffix(".pdf")
            subprocess.run(["bash", str(SHARED / "pdf.sh").replace("\\", "/"), str(o).replace("\\", "/"),
                            str(pdf).replace("\\", "/")], check=True)
            print("PDF:", pdf.name)


if __name__ == "__main__":
    main()
