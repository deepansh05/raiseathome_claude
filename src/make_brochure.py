"""Builds the page pictures for the brochure page (brochure.html) from the brochure PDF.
Each PDF page is a two-page spread; it becomes media/brochure/pages/spread-NN.jpg.
Run after replacing media/brochure/RAH-brochure-all-ages.pdf: python3 -I src/make_brochure.py (from the repo root).
Needs pdftoppm (poppler-utils) and Pillow."""
import glob, os, subprocess, tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / "media" / "brochure" / "RAH-brochure-all-ages.pdf"
OUT = ROOT / "media" / "brochure" / "pages"

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for f in OUT.glob("spread-*.jpg"):
        f.unlink()
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["pdftoppm", "-r", "110", "-png", str(PDF), os.path.join(tmp, "p")], check=True)
        for i, f in enumerate(sorted(glob.glob(os.path.join(tmp, "p-*.png"))), 1):
            im = Image.open(f).convert("RGB")
            im.thumbnail((1800, 1800), Image.LANCZOS)
            im.save(OUT / f"spread-{i:02d}.jpg", quality=80, optimize=True, progressive=True)
            print(OUT / f"spread-{i:02d}.jpg", im.size)

if __name__ == "__main__":
    main()
