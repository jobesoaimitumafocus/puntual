#!/usr/bin/env python3
"""Genera favicon, icono de inicio y la imagen para compartir (og.png). Requiere Pillow.
Uso: python3 tools/make_images.py /ruta/a/fuentes/ttf
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "src" / "static"
IMG = ROOT / "src" / "assets" / "img"
FONTS = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
BRAND = (15, 122, 95)
ACCENT = (242, 179, 61)
INK = (11, 18, 32)
MUTED = (91, 101, 119)
BG = (248, 248, 245)


def mark(size, radius_ratio=9 / 32):
    s = size * 4  # sobremuestreo
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * radius_ratio), fill=BRAND)
    u = s / 32
    cx, cy, r = 16 * u, 16.5 * u, 8.5 * u
    w = int(2.4 * u)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline="white", width=w)
    d.rounded_rectangle([cx - w / 2, 11.2 * u - w / 2, cx + w / 2, cy], radius=w // 2, fill="white")
    d.ellipse([cx - 1.9 * u, cy - 1.9 * u, cx + 1.9 * u, cy + 1.9 * u], fill="white")
    d.ellipse([24.6 * u - 3 * u, 7.4 * u - 3 * u, 24.6 * u + 3 * u, 7.4 * u + 3 * u], fill=ACCENT)
    return im.resize((size, size), Image.LANCZOS)


def main():
    STATIC.mkdir(parents=True, exist_ok=True)
    IMG.mkdir(parents=True, exist_ok=True)
    mark(64).save(STATIC / "favicon.png")
    # Icono de inicio: fondo lleno (iOS redondea solo)
    m = mark(180, radius_ratio=0)
    m.save(STATIC / "apple-touch-icon.png")
    mark(192).save(STATIC / "icon-192.png")
    mark(512).save(STATIC / "icon-512.png")

    # Imagen para compartir 1200×630
    W, H = 1200, 630
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    bold = ImageFont.truetype(str(FONTS / "extras/ttf/InterDisplay-Bold.ttf"), 76)
    semi = ImageFont.truetype(str(FONTS / "extras/ttf/Inter-SemiBold.ttf"), 30)
    brandf = ImageFont.truetype(str(FONTS / "extras/ttf/InterDisplay-Bold.ttf"), 44)
    med = ImageFont.truetype(str(FONTS / "extras/ttf/Inter-Medium.ttf"), 26)
    im.paste(mark(84), (80, 78), mark(84))
    d.text((184, 92), "Puntual", font=brandf, fill=INK)
    d.text((80, 228), "Tus fechas y tus pagos,", font=bold, fill=INK)
    d.text((80, 318), "claros.", font=bold, fill=BRAND)
    x = 80
    for label in ["Feriados 2027", "Gratificación", "CTS", "Aguinaldo y prima"]:
        tw = d.textlength(label, font=semi)
        d.rounded_rectangle([x, 450, x + tw + 44, 506], radius=28, fill=(230, 243, 238))
        d.text((x + 22, 462), label, font=semi, fill=(10, 92, 71))
        x += tw + 60
    d.text((80, 546), "Gratis · Sin registro · Sin publicidad · Con la ley vigente", font=med, fill=MUTED)
    # Tarjeta decorativa a la derecha
    d.rounded_rectangle([930, 70, 1120, 260], radius=28, fill="white", outline=(229, 231, 235), width=2)
    d.rounded_rectangle([930, 70, 1120, 122], radius=28, fill=BRAND)
    d.rectangle([930, 100, 1120, 122], fill=BRAND)
    d.text((1025, 96), "DIC", font=semi, fill="white", anchor="mm")
    d.text((1025, 192), "25", font=ImageFont.truetype(str(FONTS / "extras/ttf/InterDisplay-Bold.ttf"), 92), fill=INK, anchor="mm")
    im.save(IMG / "og.png", optimize=True)
    print("Imágenes listas")


if __name__ == "__main__":
    main()
