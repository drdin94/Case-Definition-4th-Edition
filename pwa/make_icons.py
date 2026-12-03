# Draws the app icons: python pwa/make_icons.py  (text stays inside the safe area Android may crop to)
import pathlib
from PIL import Image, ImageDraw, ImageFont

out = pathlib.Path(__file__).parent.parent / "public" / "icons"
out.mkdir(exist_ok=True)
S = 1024
img = Image.new("RGB", (S, S), "#0071e3")
d = ImageDraw.Draw(img)
font = lambda size: ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", size)
d.text((S / 2, S * 0.45), "CD", font=font(380), fill="white", anchor="mm")
d.text((S / 2, S * 0.69), "4th Ed.", font=font(120), fill="white", anchor="mm")
for name, size in [("icon-192.png", 192), ("icon-512.png", 512), ("apple-touch-icon.png", 180)]:
    img.resize((size, size), Image.LANCZOS).save(out / name, optimize=True)
