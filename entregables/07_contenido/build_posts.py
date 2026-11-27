"""Sample finished posts for Aram (AI mock-ups made from her REAL pieces via Higgsfield).
Run: python entregables/07_contenido/build_posts.py  -> entregables/07_contenido/posts/*.jpg
Copy uses only catalogue facts (data/products.json) and Aram's own lines."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "entregables/_assets/contenido-ia"
OUT = Path(__file__).parent / "posts"; OUT.mkdir(exist_ok=True)
FONTS = ROOT / "entregables/05_papeleria/fuentes"
LOGO = ROOT / "brand/logo-v2/png"

ONYX, CREAM, MARFIL, ARENA, ROUGE, BRONZE, INK = "#100D0B", "#F2EDE2", "#EFE6D6", "#DAC293", "#8C0F24", "#7A5C24", "#1C1814"

def font(name, size, wght):
    f = ImageFont.truetype(str(FONTS / name), size)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f
SERIF = lambda s, w=300: font("CormorantGaramond-Variable.ttf", s, w)
SERIF_I = lambda s, w=300: font("CormorantGaramond-Italic-Variable.ttf", s, w)
SANS = lambda s, w=400: font("Jost-Variable.ttf", s, w)

def cover(path, W, H):
    im = Image.open(path).convert("RGB"); r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x = (im.width - W) // 2; y = (im.height - H) // 2
    return im.crop((x, y, x + W, y + H))

def gradient(im, frm=0.45, color=(16, 13, 11), strength=235, top=False):
    W, H = im.size; g = Image.new("L", (1, H))
    for y in range(H):
        t = (y / H) if not top else (1 - y / H)
        a = 0 if t < frm else int(strength * ((t - frm) / (1 - frm)) ** 1.3)
        g.putpixel((0, y), a)
    g = g.resize((W, H)); shade = Image.new("RGB", (W, H), color)
    return Image.composite(shade, im, g)

def logo(kind, color, width):
    """Rasterise straight from the vector at the exact target width (keeps Bodoni hairlines crisp)."""
    import pymupdf, io
    width = max(width, 320)
    doc = pymupdf.open(stream=(ROOT / f"brand/logo-v2/svg/aramtaj-{kind}-{color}.svg").read_bytes(), filetype="svg")
    pg = doc[0]; z = width / pg.rect.width
    pix = pg.get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=True)
    return Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGBA")

def tracked(d, xy, text, f, fill, track=0.3, anchor="l"):
    """Draw letter-spaced uppercase text. anchor l|m|r on x."""
    sp = f.size * track; widths = [d.textlength(c, font=f) for c in text]
    total = sum(widths) + sp * (len(text) - 1); x, y = xy
    if anchor == "m": x -= total / 2
    if anchor == "r": x -= total
    for c, w in zip(text, widths):
        d.text((x, y), c, font=f, fill=fill); x += w + sp
    return total

def title(d, x, y, plain, italic, size, fill, accent, anchor="l"):
    f1, f2 = SERIF(size), SERIF_I(size)
    w1 = d.textlength(plain, font=f1); w2 = d.textlength(italic, font=f2)
    tot = w1 + w2
    if anchor == "m": x -= tot / 2
    d.text((x, y), plain, font=f1, fill=fill); d.text((x + w1, y), italic, font=f2, fill=accent)

def save(im, name):
    im.save(OUT / f"{name}.jpg", quality=90); print("ok", name)

# 1 · Just in — Ciner (post 4:5)
def p1():
    W, H = 1080, 1350; im = gradient(cover(SRC / "01-lapis-oreja-post.jpg", W, H), 0.5)
    im = gradient(im, 0.78, strength=150, top=True); d = ImageDraw.Draw(im)
    lg = logo("wordmark", "arena", 300); im.paste(lg, ((W - lg.width) // 2, 70), lg)
    tracked(d, (80, 1010), "JUST IN · 1 OF 1", SANS(22, 500), ARENA, 0.32)
    title(d, 78, 1050, "Ciner ", "faux lapis", 92, MARFIL, ARENA)
    d.line((80, 1190, W - 80, 1190), fill=(218, 194, 147), width=1)
    tracked(d, (80, 1215), "CLIP EARRINGS WITH CHAIN HALO", SANS(20), MARFIL, 0.22)
    tracked(d, (W - 80, 1215), "$155 USD", SANS(20, 500), ARENA, 0.18, anchor="r")
    tracked(d, (80, 1262), "ASK ABOUT THIS PIECE ON WHATSAPP", SANS(18), (239, 230, 214), 0.28)
    save(im, "01-post-just-in-ciner")

# 2 · Christmas in vintage (post 4:5) — Aram's line
def p2():
    W, H = 1080, 1350; im = cover(SRC / "02-lapis-terciopelo-navidad.jpg", W, H)
    im = gradient(im, 0.55, color=(60, 4, 14), strength=230); d = ImageDraw.Draw(im)
    band = Image.new("RGB", (W, 110), ROUGE); im.paste(band, (0, 0)); d = ImageDraw.Draw(im)
    tracked(d, (W / 2, 42), "THE WINTER SEASON", SANS(24, 500), ARENA, 0.4, anchor="m")
    title(d, W / 2, 1020, "Christmas in ", "vintage", 104, MARFIL, ARENA, anchor="m")
    tracked(d, (W / 2, 1170), "ONE OF ONE · SIGNED · CURATED IN EUROPE", SANS(20), MARFIL, 0.26, anchor="m")
    lg = logo("wordmark", "arena", 230); im.paste(lg, ((W - lg.width) // 2, 1240), lg)
    save(im, "02-post-christmas-in-vintage")

# 3 · Story — Avon Bold Scroll (9:16)
def p3():
    W, H = 1080, 1920; im = gradient(cover(SRC / "04-carneola-story.jpg", W, H), 0.55)
    d = ImageDraw.Draw(im)
    lg = logo("wordmark", "ink", 300); im.paste(lg, ((W - lg.width) // 2, 130), lg)
    tracked(d, (W / 2, 1380), "AVON · 1990s", SANS(26, 500), ARENA, 0.36, anchor="m")
    title(d, W / 2, 1420, "Bold ", "Scroll", 120, MARFIL, ARENA, anchor="m")
    tracked(d, (W / 2, 1590), "FAUX CARNELIAN DANGLE CLIP EARRINGS · $125 USD", SANS(21), MARFIL, 0.2, anchor="m")
    # WhatsApp CTA pill
    pw, ph = 560, 92; x0 = (W - pw) // 2; y0 = 1680
    d.rounded_rectangle((x0, y0, x0 + pw, y0 + ph), radius=46, fill=MARFIL)
    tracked(d, (W / 2, y0 + 30), "CLAIM IT ON WHATSAPP", SANS(24, 500), ONYX, 0.24, anchor="m")
    save(im, "03-story-claim-avon")

# 4 · Piece of the week — St. John (cream editorial frame, 4:5)
def p4():
    W, H = 1080, 1350; im = Image.new("RGB", (W, H), CREAM); d = ImageDraw.Draw(im)
    tracked(d, (72, 62), "PIECE OF THE WEEK", SANS(20, 500), BRONZE, 0.34)
    tracked(d, (W - 72, 62), "1 OF 1", SANS(20, 500), BRONZE, 0.34, anchor="r")
    ph = cover(SRC / "05-stjohn-libros-post.jpg", W - 144, 760); im.paste(ph, (72, 112))
    title(d, 70, 905, "St. John ", "door knockers", 76, INK, BRONZE)
    rows = [("01", "Textured gold-tone with pavé"), ("02", "Clip earrings · signed"), ("03", "$185 USD")]
    y = 1030
    for n, t in rows:
        d.line((72, y, W - 72, y), fill="#D6CBB9", width=1)
        d.text((72, y + 18), n, font=SERIF(34, 400), fill=BRONZE); d.text((150, y + 22), t, font=SANS(28), fill=INK); y += 78
    d.line((72, y, W - 72, y), fill="#D6CBB9", width=1)
    lg = logo("wordmark", "ink", 200); im.paste(lg, (W - 72 - lg.width, H - 70 - lg.height), lg)
    save(im, "04-post-piece-of-the-week-stjohn")

# 5 · Story — manifesto (Aram's line)
def p5():
    W, H = 1080, 1920; im = cover(SRC / "06-stjohn-perfil-story.jpg", W, H)
    im = gradient(im, 0.5, strength=245); d = ImageDraw.Draw(im)
    lines = [("For the women who", False), ("collect memories,", True), ("not just jewellery.", False)]
    y = 1330
    for t, it in lines:
        f = SERIF_I(82) if it else SERIF(82); w = d.textlength(t, font=f)
        d.text(((W - w) / 2, y), t, font=f, fill=ARENA if it else MARFIL); y += 100
    tracked(d, (W / 2, 1660), "— ARAM TAJ", SANS(22, 500), ARENA, 0.4, anchor="m")
    lg = logo("logo", "marfil", 330); im.paste(lg, ((W - lg.width) // 2, 1740), lg)
    save(im, "05-story-manifesto")

# 6 · Givenchy (post 4:5)
def p6():
    W, H = 1080, 1350; im = gradient(cover(SRC / "07-givenchy-camisa-post.jpg", W, H), 0.6, strength=225)
    d = ImageDraw.Draw(im)
    tracked(d, (80, 1060), "GIVENCHY · 1980s", SANS(22, 500), ARENA, 0.34)
    title(d, 78, 1095, "Triple curb ", "collar", 88, MARFIL, ARENA)
    tracked(d, (80, 1235), "$400 USD · 1 OF 1", SANS(20, 500), MARFIL, 0.24)
    lg = logo("wordmark", "marfil", 200); im.paste(lg, (W - 80 - lg.width, 1238), lg)
    save(im, "06-post-givenchy-collar")

# 7 · Gift guide (post 4:5)
def p7():
    W, H = 1080, 1350; im = cover(SRC / "11-gift-guide-trio.jpg", W, H); d = ImageDraw.Draw(im)
    panel = Image.new("RGB", (W, 250), CREAM); im.paste(panel, (0, H - 250)); d = ImageDraw.Draw(im)
    tracked(d, (72, H - 215), "GIFT GUIDE · UNDER $160", SANS(22, 500), BRONZE, 0.34)
    title(d, 70, H - 178, "Gifts no one else ", "can give", 70, INK, ROUGE)
    tracked(d, (72, H - 70), "CINER $155 · AVON $125 · PEARL $84", SANS(19), INK, 0.2)
    lg = logo("wordmark", "ink", 180); im.paste(lg, (W - 72 - lg.width, H - 74), lg)
    save(im, "07-post-gift-guide")

# 8 · Story — unboxing + Circle
def p8():
    W, H = 1080, 1920; im = gradient(cover(SRC / "12-givenchy-unboxing-reel.jpg", W, H), 0.62, strength=240)
    im = gradient(im, 0.85, strength=140, top=True); d = ImageDraw.Draw(im)
    lg = logo("wordmark", "marfil", 300); im.paste(lg, ((W - lg.width) // 2, 120), lg)
    tracked(d, (W / 2, 1450), "PACKED BY ARAM, FOR YOU", SANS(24, 500), ARENA, 0.36, anchor="m")
    title(d, W / 2, 1490, "Every piece has a ", "story", 84, MARFIL, ARENA, anchor="m")
    d.line((300, 1650, W - 300, 1650), fill=(218, 194, 147), width=1)
    tracked(d, (W / 2, 1690), "JOIN THE CIRCLE · 10% OFF YOUR FIRST PIECE", SANS(21, 500), MARFIL, 0.22, anchor="m")
    tracked(d, (W / 2, 1740), "LINK IN BIO", SANS(19), ARENA, 0.4, anchor="m")
    save(im, "08-story-unboxing-circle")

if __name__ == "__main__":
    for f in (p1, p2, p3, p4, p5, p6, p7, p8): f()
