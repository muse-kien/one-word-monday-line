"""Render the showcase screenshots for the One Word Monday entry.

Draws the same design as index.html with Pillow: dark navy card, the word
in large serif type, a loading bar stuck at 9 percent, and three spinner
dots. Pure vector/text drawing, no external assets.
"""

import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "screenshots")

BG = (14, 20, 32)
CARD = (22, 32, 47)
BORDER = (43, 58, 82)
INK = (232, 238, 247)
MUTED = (185, 198, 216)
FAINT = (143, 161, 184)
BLUE = (127, 179, 255)
AMBER = (255, 183, 3)
DARK_BAR = (11, 18, 32)


def font(name, size):
    for path in (
        f"/usr/share/fonts/truetype/dejavu/{name}",
        f"/usr/share/fonts/{name}",
    ):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


SERIF_BOLD = "DejaVuSerif-Bold.ttf"
SERIF = "DejaVuSerif.ttf"
MONO = "DejaVuSansMono.ttf"


def rounded(draw, box, radius, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def text_center(draw, cx, y, text, fnt, fill):
    w = draw.textlength(text, font=fnt)
    draw.text((cx - w / 2, y), text, font=fnt, fill=fill)
    return w


def draw_cover(path, width, height):
    img = Image.new("RGB", (width, height), BG)
    draw = ImageDraw.Draw(img)
    margin = 48
    rounded(draw, [margin, margin, width - margin, height - margin],
            radius=24, fill=CARD, outline=BORDER, width=2)
    cx = width // 2
    y = margin + 52
    text_center(draw, cx, y, "O N E   W O R D   M O N D A Y",
                font(MONO, 26), BLUE)
    y += 92
    text_center(draw, cx, y, "Buffering.", font(SERIF_BOLD, 150), INK)
    y += 185
    text_center(draw, cx, y,
                "Monday, in a single word. Everything is loading",
                font(SERIF, 34), MUTED)
    y += 52
    text_center(draw, cx, y, "and nothing is done yet.",
                font(SERIF, 34), MUTED)
    # Spinner dots.
    y += 92
    for i, color in enumerate((BLUE, AMBER, BLUE)):
        x = cx - 44 + i * 44
        draw.ellipse([x - 11, y, x + 11, y + 22], fill=color)
    # Loading bar.
    bar_w, bar_h = 560, 16
    bar_x, bar_y = cx - bar_w // 2, y + 62
    rounded(draw, [bar_x, bar_y, bar_x + bar_w, bar_y + bar_h],
            radius=8, fill=DARK_BAR, outline=BORDER, width=2)
    fill_w = int(bar_w * 0.09)
    if fill_w > 16:
        rounded(draw, [bar_x + 2, bar_y + 2, bar_x + 2 + fill_w, bar_y + bar_h - 2],
                radius=6, fill=AMBER)
    text_center(draw, cx, bar_y + 34, "L O A D I N G    9 %",
                font(MONO, 22), FAINT)
    img.save(path)


def draw_detail(path, width, height):
    img = Image.new("RGB", (width, height), BG)
    draw = ImageDraw.Draw(img)
    margin = 48
    rounded(draw, [margin, margin, width - margin, height - margin],
            radius=24, fill=CARD, outline=BORDER, width=2)
    cx = width // 2
    y = margin + 70
    text_center(draw, cx, y, "T H E   W O R D", font(MONO, 26), BLUE)
    y += 96
    text_center(draw, cx, y, "Buffering", font(SERIF_BOLD, 170), INK)
    y += 210
    chips = ["9 / 16 chars", "one word", "no trailing newline", "entry.txt"]
    widths = [draw.textlength(c, font=font(MONO, 26)) + 44 for c in chips]
    total = sum(widths) + 16 * (len(chips) - 1)
    x = cx - total // 2
    for label, w in zip(chips, widths):
        rounded(draw, [x, y, x + w, y + 58], radius=29, fill=DARK_BAR,
                outline=BORDER, width=2)
        draw.text((x + 22, y + 15), label, font=font(MONO, 26), fill=MUTED)
        x += w + 16
    y += 130
    text_center(draw, cx, y, "node main.ts  →  /output/entry.txt",
                font(MONO, 30), FAINT)
    img.save(path)


def draw_mobile(path, width, height):
    img = Image.new("RGB", (width, height), BG)
    draw = ImageDraw.Draw(img)
    margin = 40
    rounded(draw, [margin, margin, width - margin, height - margin],
            radius=28, fill=CARD, outline=BORDER, width=2)
    cx = width // 2
    y = margin + 90
    text_center(draw, cx, y, "ONE WORD MONDAY", font(MONO, 26), BLUE)
    y += 130
    text_center(draw, cx, y, "Buffering.", font(SERIF_BOLD, 120), INK)
    y += 170
    text_center(draw, cx, y, "Monday, in a single word.",
                font(SERIF, 32), MUTED)
    y += 54
    text_center(draw, cx, y, "Everything is loading and",
                font(SERIF, 32), MUTED)
    y += 54
    text_center(draw, cx, y, "nothing is done yet.", font(SERIF, 32), MUTED)
    y += 110
    for i, color in enumerate((BLUE, AMBER, BLUE)):
        x = cx - 44 + i * 44
        draw.ellipse([x - 11, y, x + 11, y + 22], fill=color)
    bar_w, bar_h = 480, 16
    bar_x, bar_y = cx - bar_w // 2, y + 70
    rounded(draw, [bar_x, bar_y, bar_x + bar_w, bar_y + bar_h],
            radius=8, fill=DARK_BAR, outline=BORDER, width=2)
    rounded(draw, [bar_x + 2, bar_y + 2, bar_x + 2 + int(bar_w * 0.09),
                   bar_y + bar_h - 2], radius=6, fill=AMBER)
    text_center(draw, cx, bar_y + 36, "LOADING  9%", font(MONO, 24), FAINT)
    y = bar_y + 110
    for label in ("9 / 16 chars", "one word", "entry.txt"):
        w = draw.textlength(label, font=font(MONO, 26)) + 44
        rounded(draw, [cx - w // 2, y, cx + w // 2, y + 58], radius=29,
                fill=DARK_BAR, outline=BORDER, width=2)
        draw.text((cx - w // 2 + 22, y + 15), label, font=font(MONO, 26),
                  fill=MUTED)
        y += 82
    img.save(path)


def main():
    os.makedirs(OUT, exist_ok=True)
    draw_cover(os.path.join(OUT, "cover.png"), 1280, 720)
    draw_detail(os.path.join(OUT, "detail.png"), 1280, 720)
    draw_mobile(os.path.join(OUT, "mobile.png"), 800, 1100)
    for name in ("cover.png", "detail.png", "mobile.png"):
        print("wrote", os.path.join(OUT, name))


if __name__ == "__main__":
    main()
