"""Generate CodePath PWA icons (requires Pillow: pip install pillow).
Run: python3 scripts/generate-icons.py
Draws a rounded indigo→violet tile with a white route/path glyph —
matching the Route logo used in the UI."""
from PIL import Image, ImageDraw

TOP = (79, 70, 229)
BOT = (124, 58, 237)


def make(size: int, path: str, maskable: bool = False) -> None:
    s = size * 4  # supersample for smooth edges
    pad = 0 if maskable else int(s * 0.06)
    radius = int(s * 0.22)

    gradient = Image.new("RGBA", (s, s))
    gd = ImageDraw.Draw(gradient)
    for y in range(s):
        t = y / s
        color = tuple(int(TOP[i] + (BOT[i] - TOP[i]) * t) for i in range(3)) + (255,)
        gd.line([(0, y), (s, y)], fill=color)

    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).rounded_rectangle([pad, pad, s - pad, s - pad], radius, fill=255)

    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    img.paste(gradient, (0, 0), mask)
    d = ImageDraw.Draw(img)

    cx, cy, sc = s / 2, s / 2, s / 512
    pts = [
        (cx - 110 * sc, cy + 70 * sc),
        (cx - 30 * sc, cy + 70 * sc),
        (cx - 30 * sc, cy - 60 * sc),
        (cx + 110 * sc, cy - 60 * sc),
    ]
    d.line(pts, fill=(255, 255, 255, 255), width=int(26 * sc), joint="curve")
    for x, y in pts:
        r = 30 * sc
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 255))
    for x, y in pts:
        r = 13 * sc
        d.ellipse([x - r, y - r, x + r, y + r], fill=TOP + (255,))

    img.resize((size, size), Image.LANCZOS).save(path)
    print("wrote", path)


if __name__ == "__main__":
    make(192, "public/icons/icon-192.png")
    make(512, "public/icons/icon-512.png")
    make(512, "public/icons/icon-maskable-512.png", maskable=True)
    make(180, "public/icons/icon-180.png")
