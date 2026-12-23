# Saves the painted footer PNG as the two web-sized pictures. Usage: python3 webp.py garden.png
import os, sys
from PIL import Image
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "photos", "footer")
os.makedirs(out, exist_ok=True)
im = Image.open(sys.argv[1]).convert("RGBA")
im.save(os.path.join(out, "garden.webp"), quality=80, method=6)
im.resize((1920, 900), Image.LANCZOS).save(os.path.join(out, "garden-small.webp"), quality=78, method=6)
