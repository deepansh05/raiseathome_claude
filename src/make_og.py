"""Builds og-preview.jpg (repo root and site/): the 1200x630 picture shown when a link to the site is shared
(WhatsApp, Facebook, LinkedIn, X). Three photos side by side: skill programs, books, musical storytelling.
Run: python3 -I src/make_og.py (from the repo root)."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
W, H, GAP = 1200, 630, 6
# (photo, horizontal focus 0..1, vertical focus 0..1)
# Photos chosen by the founder's team (13 Dec 2026), kept in photos/og/.
PANELS = [
    ("photos/og/storytelling.jpg", 0.45, 0.5),  # musical storytelling session at CORO
    ("photos/og/books.jpg", 0.70, 0.5),         # Creative Writing books
    ("photos/og/worksheet.jpg", 0.30, 0.5),     # skill development: child with worksheet
]

def cover(im, w, h, fx, fy):
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = min(max(round(im.width * fx - w / 2), 0), im.width - w)
    y = min(max(round(im.height * fy - h / 2), 0), im.height - h)
    return im.crop((x, y, x + w, y + h))

def main():
    out = Image.new("RGB", (W, H), "white")
    pw = (W - GAP * (len(PANELS) - 1)) // len(PANELS)
    x = 0
    for i, (f, fx, fy) in enumerate(PANELS):
        w = pw if i < len(PANELS) - 1 else W - x
        out.paste(cover(Image.open(ROOT / f).convert("RGB"), w, H, fx, fy), (x, 0))
        x += w + GAP
    # Saved at the top of both the repo and site/, so https://www.raiseathome.com/og-preview.jpg
    # works whether the domain serves the repo root (GitHub Pages) or site/ (Cloudflare Pages).
    for dest in (ROOT / "og-preview.jpg", ROOT / "site/og-preview.jpg"):
        out.save(dest, quality=84, optimize=True, progressive=True)
        print(dest, dest.stat().st_size // 1024, "KB")

if __name__ == "__main__":
    main()
