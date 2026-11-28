"""Winter Season campaign: Higgsfield velvet set (no jewelry) + the REAL vb-e006
earrings, cut out with an alpha mask only (RGB pixels untouched), with a soft
contact shadow. Run: python -I compose.py  (from this folder)."""
from PIL import Image, ImageFilter, ImageChops
import numpy as np

cut = Image.open("e006-cutout.png")
cut = cut.crop(cut.getbbox())

def shadow(piece, blur, offset, opacity):
    a = piece.split()[-1].point(lambda v: int(v * opacity))
    pad = blur * 3
    sh = Image.new("L", (piece.width + pad * 2, piece.height + pad * 2), 0)
    sh.paste(a, (pad, pad))
    return sh.filter(ImageFilter.GaussianBlur(blur)), pad, offset

def compose(set_path, out_path, pair_width_frac, cx, cy, out_w):
    bg = Image.open(set_path).convert("RGB")
    W, H = bg.size
    pw = int(W * pair_width_frac)
    piece = cut.resize((pw, int(cut.height * pw / cut.width)), Image.LANCZOS)
    x = int(W * cx - piece.width / 2)
    y = int(H * cy - piece.height / 2)
    # A pool of warm light on the velvet where the pieces rest (the set only; the piece is untouched)
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W * cx) / (pw * 1.1)) ** 2 + ((yy - H * cy) / (pw * 0.8)) ** 2)
    glow = np.clip(1 - r, 0, 1) ** 2
    arr = np.asarray(bg).astype(np.float32)
    arr *= 1 + 0.55 * glow[..., None] * np.array([1.0, 0.82, 0.7])
    bg = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    dark = Image.new("RGB", bg.size, (10, 1, 3))
    # wide soft cast shadow (light from upper left) + tight contact shadow
    for blur, (dx, dy), op in [(int(pw * 0.035), (int(pw * 0.03), int(pw * 0.04)), 0.9), (int(pw * 0.008), (int(pw * 0.006), int(pw * 0.01)), 0.95)]:
        sh, pad, _ = shadow(piece, blur, (dx, dy), op)
        mask = Image.new("L", bg.size, 0)
        mask.paste(sh, (x - pad + dx, y - pad + dy))
        bg = Image.composite(dark, bg, mask)
    bg.paste(piece, (x, y), piece)
    bg = bg.resize((out_w, int(H * out_w / W)), Image.LANCZOS)
    bg.save(out_path, quality=86, optimize=True, progressive=True)
    print(out_path, bg.size)

compose("set-wide.png", "../../public/editorial/winter-wide.jpg", 0.17, 0.7, 0.56, 2560)
compose("set-tall.png", "../../public/editorial/winter-tall.jpg", 0.38, 0.5, 0.6, 1440)
