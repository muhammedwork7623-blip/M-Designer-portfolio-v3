# -*- coding: utf-8 -*-
"""Web asset pipeline: strip metadata, emit responsive JPEG + WebP at two sizes."""
import os, json, io, sys
from PIL import Image, ImageOps
import io

SRC = r"C:\Users\M Deisgner\Pictures\Pictures Photoshop\Designs"

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.getcwd(), "site")
FULL_LONG, THUMB_LONG = 1720, 720
FULL_Q, THUMB_Q = 82, 78
FULL_WEBP, THUMB_WEBP = 80, 76

man = json.load(open("manifest.json", encoding="utf-8"))
os.makedirs(os.path.join(OUT, "assets", "img"), exist_ok=True)


def emit(im, base, long_edge, q, wq):
    """Write base.jpg + base.webp, downscaled so the long edge <= long_edge."""
    im = ImageOps.exif_transpose(im)
    w, h = im.size
    scale = min(1.0, long_edge / max(w, h))
    if scale < 1.0:
        im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    rgb = im.convert("RGB")
    rgb.save(base + ".jpg", "JPEG", quality=q, optimize=True, progressive=True)
    rgb.save(base + ".webp", "WebP", quality=wq, method=6, optimize=True)
    return rgb.size


def load(name):
    # A source name carrying a slash is a workspace-relative design handed over as a
    # finished file; anything else is a file in the Designs library.
    root = ROOT if "/" in name else SRC
    im = Image.open(os.path.join(root, name))
    im = ImageOps.exif_transpose(im)
    im.format = None  # drop source format so nothing leaks into output
    return im


assets = {}
for work in man["works"]:
    entries = []
    for i, img in enumerate(work["images"]):
        stem = os.path.join(OUT, "assets", "img", f'{work["id"]}-{i}')
        im = load(img["file"])
        fw, fh = emit(im, stem, FULL_LONG, FULL_Q, FULL_WEBP)
        tw, th = emit(im, stem + "-thumb", THUMB_LONG, THUMB_Q, THUMB_WEBP)
        entries.append({
            "src": img["file"], "full": f'assets/img/{work["id"]}-{i}',
            "thumb": f'assets/img/{work["id"]}-{i}-thumb',
            "full_w": fw, "full_h": fh, "thumb_w": tw, "thumb_h": th,
            "orig_w": img["w"], "orig_h": img["h"], "orient": img["orient"],
            "year": img["year"], "date": img["date"],
            "kb": {k: round(os.path.getsize(stem + "." + k) / 1024, 1) for k in ("jpg", "webp")},
            "kb_thumb": {k: round(os.path.getsize(stem + "-thumb." + k) / 1024, 1) for k in ("jpg", "webp")},
        })
    assets[work["id"]] = entries
    print(f'{work["id"]:<38} {len(entries)} fmt  full {entries[0]["kb"]}  thumb {entries[0]["kb_thumb"]}')

json.dump(assets, open("assets.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# --- personal brand mark (the blue ribbon M, delivered in sources/brand) ---
# The mark is a GRADIENT, so it is never flattened to one colour: the blue copy keeps
# its original ink, and the white/ink copies are luminance-mapped monochrome versions,
# which is the standard single-colour treatment for a gradient logo.
BRAND_SRC = os.path.join(ROOT, "sources", "brand", "m-mark-azraq.png")
os.makedirs(os.path.join(OUT, "assets", "brand"), exist_ok=True)


def _trim_square(im, pad_frac=0.055):
    a = im.split()[3]
    box = a.getbbox()
    if not box:
        return im
    arr = __import__("numpy").array(im)
    keep = arr[..., 3] > 8
    ys, xs = __import__("numpy").nonzero(keep)
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    cw, ch = x1 - x0, y1 - y0
    crop = im.crop((x0, y0, x1, y1))
    pad = int(max(cw, ch) * pad_frac)
    side = max(cw, ch) + 2 * pad
    out = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    out.paste(crop, ((side - cw) // 2, (side - ch) // 2), crop.split()[3])
    return out


def _mono(im, rgb):
    """Map the mark's own luminance onto one ink colour, keeping the gradient shape."""
    import numpy as np
    arr = np.array(im).astype(float)
    lum = arr[..., :3].sum(2) / 765.0
    out = arr.copy()
    for i in range(3):
        out[..., i] = rgb[i] * (0.30 + 0.70 * lum)
    out[..., :3] = __import__("numpy").clip(out[..., :3], 0, 255)
    return Image.fromarray(out.astype("uint8"))


def _png_kb(im):
    buf = io.BytesIO()
    im.save(buf, "PNG", optimize=True)
    return buf.tell()


def _emit(img, path, size):
    import io as _io
    img = img.resize((size, size), Image.LANCZOS)
    q = img.quantize(colors=256, method=2).convert("RGBA")
    if _png_kb(q) < _png_kb(img):
        img = q
    img.save(path, "PNG", optimize=True)
    print(f"brand {os.path.basename(path)}", img.size, round(os.path.getsize(path) / 1024, 1), "KB")


# ---------------------------------------------------------------- client logos
# Every client mark is delivered on a fixed canvas, but the ink inside it is not:
# some files carry 60%+ transparent padding, so a logo wall sized by height shows
# Jahez huge and Falafel Burak tiny. Trimming to the alpha bounding box makes every
# mark hug its own artwork, which is what lets CSS size them optically alike.
# Only transparent padding is removed - colours, shapes and letterforms are untouched.
import numpy as np
BRC = os.path.join(OUT, "assets", "brands")
trimmed = 0
for f in sorted(os.listdir(BRC)):
    if not f.endswith(".png"):
        continue
    path = os.path.join(BRC, f)
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    ys, xs = np.where(a[..., 3] > 8)
    if len(xs) == 0:
        continue
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    if (x0, y0, x1, y1) == (0, 0, im.width, im.height):
        continue
    pad = max(2, round(0.03 * max(x1 - x0, y1 - y0)))
    W, H = min(im.width, (x1 - x0) + 2 * pad), min(im.height, (y1 - y0) + 2 * pad)
    crop = im.crop((x0 - pad, y0 - pad, x1 + pad, y1 + pad)).resize((W, H), Image.LANCZOS)
    q = crop.quantize(colors=256, method=2).convert("RGBA")
    if _png_kb(q) < _png_kb(crop):
        crop = q
    crop.save(path, "PNG", optimize=True)
    trimmed += 1
print(f"client logos trimmed to ink box: {trimmed}")

if not os.path.exists(BRAND_SRC):
    print("!! brand source missing:", BRAND_SRC, "— keeping the assets already in site/assets/brand")
else:
    mark = _trim_square(Image.open(BRAND_SRC).convert("RGBA")).resize((900, 900), Image.LANCZOS)
    BLUE, INK, WHITE = (16, 94, 254), (11, 18, 38), (255, 255, 255)
    B = os.path.join(OUT, "assets", "brand")
    _emit(mark, os.path.join(B, "m-mark-blue.png"), 320)
    _emit(_mono(mark, WHITE), os.path.join(B, "m-mark-white.png"), 320)
    _emit(_mono(mark, INK), os.path.join(B, "m-mark-ink.png"), 320)
    # Favicons stay FULLY TRANSPARENT. A paper-coloured square behind the mark reads as a
    # sticker in the browser tab and clashes with both light and dark chrome. iOS is the one
    # exception: it composites a transparent apple-touch-icon onto black, so that single file
    # keeps an opaque background.
    for size, name, bg in [(64, "favicon.png", None), (32, "favicon-32.png", None),
                           (48, "favicon-48.png", None), (180, "apple-touch-icon.png", (244, 245, 249, 255))]:
        f = mark.resize((size, size), Image.LANCZOS)
        if bg is None:
            out = f
        else:
            t = Image.new("RGBA", (size, size), bg)
            t.paste(f, (0, 0), f.split()[3])
            out = t
        out.save(os.path.join(B, name), "PNG", optimize=True)
    print("brand favicon sizes written (transparent, apple-touch opaque)")

total = 0
for root, _, fs in os.walk(OUT):
    for f in fs:
        total += os.path.getsize(os.path.join(root, f))
print("TOTAL site bytes:", round(total / 1e6, 1), "MB")
