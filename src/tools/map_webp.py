"""Turns the painted maps (photos/map/*.png, made by make_map.js) into the small WebP files the site uses."""
import os
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "photos", "map")
for n in ("world", "india"):
    src = os.path.join(D, n + ".png")
    Image.open(src).convert("RGB").save(os.path.join(D, n + ".webp"), quality=80, method=6)
    os.remove(src)
