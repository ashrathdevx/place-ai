"""Draw four UI style samples with Pillow 12.2.0. No downloaded images or fonts."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).resolve().parents[1]
OUT = BASE / "assets"
STYLES = [
    ("midnight", "Midnight Lab", "#101822", "#263644", "#192b3b", "#8ddfc6", "#ecf8f7", 12, "dots"),
    ("blueprint", "Blueprint", "#103250", "#345a7a", "#163f66", "#99e0ff", "#edfaff", 5, "grid"),
    ("notebook", "Notebook", "#fbf4e5", "#ded2b6", "#fffdf5", "#167a66", "#263631", 9, "ruled"),
    ("arcade", "Pixel Arcade", "#111e2a", "#2e4352", "#202e3b", "#fbc574", "#fff2d6", 0, "grid"),
]
def sample(style):
    key, title, bg, grid, tile, ink, text, radius, pattern = style
    im = Image.new("RGB", (480, 224), bg)
    draw = ImageDraw.Draw(im)
    if pattern == "dots":
        for y in range(8, 224, 16):
            for x in range(8, 480, 16):
                draw.point((x, y), fill=grid)
    elif pattern == "ruled":
        for y in range(14, 224, 20):
            draw.line((0, y, 480, y), fill=grid)
        draw.line((30, 0, 30, 224), fill="#db9987", width=2)
    else:
        for y in range(0, 224, 24):
            draw.line((0, y, 480, y), fill=grid)
        for x in range(0, 480, 24):
            draw.line((x, 0, x, 224), fill=grid)
    draw.text((18, 18), "SAMPLE  /  ARRAY", fill=text, font=ImageFont.load_default(size=16))
    for i, number in enumerate((8, 3, 13, 5)):
        x, y = 39 + i * 102, 80
        if key == "arcade":
            draw.rectangle((x + 5, y + 6, x + 78, y + 80), fill="#090e14")
        draw.rounded_rectangle((x, y, x + 73, y + 73), radius=radius, fill=tile,
                               outline=ink if i == 2 else grid, width=3 if i == 2 else 2)
        draw.text((x + 36, y + 38), str(number), anchor="mm",
                  font=ImageFont.load_default(size=27), fill=ink if i == 2 else text)
        draw.text((x + 36, y + 92), str(i), font=ImageFont.load_default(size=14),
                  fill=text, anchor="mm")
    return im

if __name__ == "__main__":
    for style in STYLES:
        sample(style).save(OUT / ("viz-style-" + style[0] + ".png"), optimize=True)

