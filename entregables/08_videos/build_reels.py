"""Branded Instagram Reels from the Higgsfield studio clips.
Input : 08_videos/raw/NN-*.mp4 (1080x1920, silent, ~6 s)
Output: 08_videos/reels/NN-*-reel.mp4  (clip + lower-third + 2.5 s end card)
Run   : python entregables/08_videos/build_reels.py
Copy uses catalogue facts only (data/products.json)."""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "07_contenido"))
import build_posts as bp  # fonts, logo(), tracked(), title(), colours

HERE = Path(__file__).parent
RAW, OUT, TMP = HERE / "raw", HERE / "reels", HERE / "_tmp"
OUT.mkdir(exist_ok=True); TMP.mkdir(exist_ok=True)
W, H = 1080, 1920

PIECES = {
    "01-ciner-lapis":  dict(eyebrow="CINER · 1 OF 1", plain="Faux ", italic="lapis", line="CLIP EARRINGS WITH CHAIN HALO", price="$155 USD", dark=True),
    "02-avon-scroll":  dict(eyebrow="AVON · 1990s", plain="Bold ", italic="Scroll", line="FAUX CARNELIAN DANGLE CLIP EARRINGS", price="$125 USD", dark=False),
    "03-stjohn":       dict(eyebrow="ST. JOHN · 1 OF 1", plain="Door ", italic="knockers", line="TEXTURED GOLD-TONE PAVÉ CLIP EARRINGS", price="$185 USD", dark=True),
    "04-givenchy":     dict(eyebrow="GIVENCHY · 1980s", plain="Triple curb ", italic="collar", line="GOLD-TONE LINK NECKLACE", price="$400 USD", dark=False),
    "05-pearl":        dict(eyebrow="1 OF 1 · VINTAGE", plain="Pearl ", italic="cornucopia", line="FAUX PEARL CLIP EARRINGS", price="$84 USD", dark=False),
    "06-collection":   dict(eyebrow="THE EDIT · 1 OF 1 EACH", plain="Signed ", italic="vintage", line="CINER · AVON · ST. JOHN · PEARL", price="FROM $84 USD", dark=True),
}

def lower_third(name, p):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # soft gradient at the bottom for legibility
    g = Image.new("L", (1, H))
    for y in range(H):
        t = y / H; g.putpixel((0, y), 0 if t < 0.62 else int(205 * ((t - 0.62) / 0.38) ** 1.4))
    shade = Image.new("RGBA", (W, H), (16, 13, 11, 255)); shade.putalpha(g.resize((W, H)))
    im = Image.alpha_composite(im, shade); d = ImageDraw.Draw(im)
    bp.tracked(d, (W / 2, 1530), p["eyebrow"], bp.SANS(26, 500), bp.ARENA, 0.36, anchor="m")
    bp.title(d, W / 2, 1572, p["plain"], p["italic"], 112, bp.MARFIL, bp.ARENA, anchor="m")
    bp.tracked(d, (W / 2, 1730), p["line"], bp.SANS(21), bp.MARFIL, 0.22, anchor="m")
    lg = bp.logo("wordmark", "marfil" if p["dark"] else "ink", 340)
    im.alpha_composite(lg, ((W - lg.width) // 2, 150))
    f = TMP / f"{name}-lt.png"; im.save(f); return f

def end_card(name, p):
    im = Image.new("RGB", (W, H), bp.ONYX); d = ImageDraw.Draw(im)
    lg = bp.logo("logo", "arena", 620); im.paste(lg, ((W - lg.width) // 2, 560), lg)
    d.line((390, 860, W - 390, 860), fill=(218, 194, 147), width=1)
    bp.title(d, W / 2, 920, p["plain"], p["italic"], 92, bp.MARFIL, bp.ARENA, anchor="m")
    bp.tracked(d, (W / 2, 1060), p["price"], bp.SANS(30, 500), bp.ARENA, 0.3, anchor="m")
    pw, ph = 600, 100; x0 = (W - pw) // 2; y0 = 1180
    d.rounded_rectangle((x0, y0, x0 + pw, y0 + ph), radius=50, fill=bp.MARFIL)
    bp.tracked(d, (W / 2, y0 + 33), "ASK ON WHATSAPP", bp.SANS(28, 500), bp.ONYX, 0.28, anchor="m")
    bp.tracked(d, (W / 2, 1360), "ARAMTAJVINTAGE.COM", bp.SANS(22), bp.MARFIL, 0.4, anchor="m")
    bp.tracked(d, (W / 2, 1405), "@VINTAGEBIJOUXBYARAMTAJ", bp.SANS(20), (154, 140, 120), 0.36, anchor="m")
    f = TMP / f"{name}-end.png"; im.save(f); return f

def dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], capture_output=True, text=True)
    return float(out.stdout.strip())

def build(name, p):
    src = next(RAW.glob(f"{name}*.mp4"), None)
    if not src: print("missing raw", name); return
    lt, end = lower_third(name, p), end_card(name, p)
    D = dur(src); END = 2.5; XF = 0.6
    fc = (
        f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps=30,format=yuva420p[v];"
        f"[1:v]format=rgba,fade=t=in:st=0.8:d=0.7:alpha=1[lt];"
        f"[v][lt]overlay=0:0:shortest=1,format=yuv420p[base];"
        f"[2:v]scale={W}:{H},fps=30,format=yuv420p,trim=duration={END + XF}[end];"
        f"[base][end]xfade=transition=fade:duration={XF}:offset={D - XF:.2f},format=yuv420p[out]"
    )
    dst = OUT / f"{name}-reel.mp4"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-loop", "1", "-t", f"{D}", "-i", str(lt),
           "-loop", "1", "-t", f"{END + XF}", "-i", str(end), "-filter_complex", fc, "-map", "[out]",
           "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(dst)]
    subprocess.run(cmd, check=True); print("ok", dst.name, f"{dur(dst):.1f}s")

if __name__ == "__main__":
    for n, p in PIECES.items(): build(n, p)
