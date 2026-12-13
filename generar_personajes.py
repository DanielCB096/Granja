from PIL import Image, ImageDraw
import json, os

BASE_SIZE = 16
S = 32
FRAMES = [
    [  # abajo
        "0000000000000000", "0000044444400000", "0000444444440000", "0004444444444000",
        "0044444444444400", "0000222222220000", "0000212222120000", "0000222222220000",
        "0006666666666000", "0022666666662200", "0022666666662200", "0000066666600000",
        "0000088888800000", "0000088008800000", "0000099009900000", "0000000000000000",
    ],
    [  # arriba
        "0000000000000000", "0000044444400000", "0000444444440000", "0004444444444000",
        "0044444444444400", "0000222222220000", "0000222222220000", "0000222222220000",
        "0006666666666000", "0022666666662200", "0022666666662200", "0000066666600000",
        "0000088888800000", "0000088008800000", "0000099009900000", "0000000000000000",
    ],
    [  # izquierda
        "0000000000000000", "0000044444400000", "0000444444440000", "0004444444444000",
        "0044444444444400", "0000222222200000", "0000122222200000", "0000222222200000",
        "0000666666600000", "0002666666660000", "0002666666660000", "0000066666600000",
        "0000088888000000", "0000088088000000", "0000099099000000", "0000000000000000",
    ],
    [  # derecha
        "0000000000000000", "0000044444400000", "0000444444440000", "0004444444444000",
        "0044444444444400", "0000022222220000", "0000022222210000", "0000022222220000",
        "0000066666660000", "0000666666662000", "0000666666662000", "0000066666600000",
        "0000008888800000", "0000008808800000", "0000009909900000", "0000000000000000",
    ],
]

MAGIC = (255, 0, 255)
DARK = (24, 24, 32)
SKIN, SKIN_S = (240, 200, 160), (200, 150, 110)
STRAW, STRAW_S = (232, 196, 96), (184, 144, 56)
BROWN, BROWN_S = (112, 72, 40), (72, 48, 32)
GREEN, GREEN_S = (88, 168, 72), (48, 112, 48)
BLUE, BLUE_S = (72, 120, 200), (40, 80, 150)
RED, RED_S = (216, 72, 64), (150, 40, 40)
WHITE = (248, 248, 240)
GRAY, GRAY_S = (200, 200, 210), (150, 150, 160)
PINK, PINK_S = (216, 120, 150), (160, 70, 110)
PURPLE, PURPLE_S = (120, 80, 150), (80, 50, 100)
YELLOW = (248, 216, 72)
LEATHER, LEATHER_S = (140, 90, 50), (90, 55, 30)
NAVY, NAVY_S = (50, 60, 100), (30, 35, 70)
CAP, CAP_S = (200, 60, 50), (130, 35, 30)
BLONDE, BLONDE_S = (240, 210, 100), (190, 160, 60)
TEAL, TEAL_S = (70, 110, 150), (40, 70, 100)


def palette(head, head_s, shirt, shirt_s, pants, shoes, a1, a2):
    return [
        MAGIC, DARK, SKIN, SKIN_S, head, head_s, shirt, shirt_s, pants, shoes,
        a1, a2, YELLOW, RED, WHITE, GRAY,
    ]


CHARS = [
    dict(id="granjero", name="Granjero", head=STRAW, head_s=STRAW_S, shirt=GREEN, shirt_s=GREEN_S,
         pants=BROWN, shoes=BROWN_S, a1=BROWN, a2=BROWN_S, hair=10, hat="straw",
         hair_col=BROWN, hair_s=BROWN_S, kerchief=True),
    dict(id="granjera", name="Granjera", head=STRAW, head_s=STRAW_S, shirt=PINK, shirt_s=PINK_S,
         pants=(90, 60, 80), shoes=BROWN_S, a1=BROWN, a2=BROWN_S, hair=10, hat="straw",
         hair_col=BROWN, hair_s=BROWN_S, long_hair=True, apron=14),
    dict(id="tendero", name="Tendero", head=BROWN, head_s=BROWN_S, shirt=RED, shirt_s=RED_S,
         pants=GRAY_S, shoes=BROWN_S, a1=BROWN, a2=BROWN_S, hair=4, hat=None,
         hair_col=BROWN, hair_s=BROWN_S, apron=14),
    dict(id="herrera", name="Herrera", head=RED, head_s=RED_S, shirt=(120, 120, 130), shirt_s=(80, 80, 90),
         pants=BROWN, shoes=DARK, a1=LEATHER, a2=LEATHER_S, hair=4, hat="bandana",
         hair_col=DARK, hair_s=DARK, apron=10, bandana_tails=True),
    dict(id="alcalde", name="Alcalde", head=(62, 62, 78), head_s=(38, 38, 50), shirt=WHITE, shirt_s=GRAY,
         pants=NAVY, shoes=DARK, a1=NAVY_S, a2=GRAY, hair=4, hat="top",
         hair_col=GRAY, hair_s=GRAY_S, top_hat=True, mustache=True, bowtie=True),
    dict(id="anciana", name="Anciana", head=GRAY, head_s=GRAY_S, shirt=PURPLE, shirt_s=PURPLE_S,
         pants=(60, 50, 60), shoes=DARK, a1=(170, 140, 190), a2=(120, 90, 140), hair=4, hat=None,
         hair_col=GRAY, hair_s=GRAY_S, long_hair=True, bun=True, cane=True),
    dict(id="nina", name="Niña", head=BLONDE, head_s=BLONDE_S, shirt=PINK, shirt_s=PINK_S,
         pants=WHITE, shoes=RED, a1=BLONDE, a2=BLONDE_S, hair=4, hat=None,
         hair_col=BLONDE, hair_s=BLONDE_S, pigtails=True),
    dict(id="nino", name="Niño", head=CAP, head_s=CAP_S, shirt=YELLOW, shirt_s=(190, 160, 40),
         pants=BLUE, shoes=BROWN_S, a1=CAP, a2=CAP_S, hair=4, hat="cap",
         hair_col=BROWN, hair_s=BROWN_S, cap=True),
    dict(id="medica", name="Médica", head=BROWN, head_s=BROWN_S, shirt=(180, 220, 240), shirt_s=BLUE_S,
         pants=WHITE, shoes=GRAY, a1=GRAY, a2=GRAY_S, hair=4, hat=None,
         hair_col=BROWN, hair_s=BROWN_S, coat=True, cross=True),
    dict(id="pescador", name="Pescador", head=TEAL, head_s=TEAL_S, shirt=LEATHER, shirt_s=LEATHER_S,
         pants=BLUE, shoes=BROWN_S, a1=TEAL, a2=TEAL_S, hair=4, hat="bucket",
         hair_col=GRAY, hair_s=GRAY_S, bucket=True, beard=True),
    dict(id="panadero", name="Panadero", head=WHITE, head_s=GRAY, shirt=WHITE, shirt_s=GRAY,
         pants=BROWN, shoes=BROWN_S, a1=BROWN, a2=BROWN_S, hair=10, hat="chef",
         hair_col=BROWN, hair_s=BROWN_S, chef=True, apron=14, mustache=True),
    dict(id="maestro", name="Maestro", head=BROWN, head_s=BROWN_S, shirt=NAVY, shirt_s=NAVY_S,
         pants=GRAY, shoes=DARK, a1=BROWN, a2=BROWN_S, hair=4, hat=None,
         hair_col=BROWN, hair_s=BROWN_S, glasses=True, tie=True),
    dict(id="guardia", name="Guardia", head=GRAY, head_s=GRAY_S, shirt=BLUE, shirt_s=BLUE_S,
         pants=NAVY, shoes=DARK, a1=BROWN, a2=BROWN_S, hair=4, hat="helmet",
         hair_col=BROWN, hair_s=BROWN_S, helmet=True, badge=True),
    dict(id="posadera", name="Posadera", head=RED, head_s=RED_S, shirt=GREEN, shirt_s=GREEN_S,
         pants=(80, 50, 40), shoes=BROWN_S, a1=RED, a2=RED_S, hair=4, hat=None,
         hair_col=RED, hair_s=RED_S, long_hair=True, apron=14),
    dict(id="guia_bosque", name="Lira", head=BROWN, head_s=BROWN_S, shirt=GREEN, shirt_s=(46, 92, 62),
         pants=(74, 56, 40), shoes=DARK, a1=(150, 112, 70), a2=(104, 74, 44), hair=4, hat=None,
         hair_col=BROWN, hair_s=BROWN_S, long_hair=True),
    dict(id="minero", name="Minero", head=BROWN, head_s=BROWN_S, shirt=LEATHER, shirt_s=LEATHER_S,
         pants=DARK, shoes=DARK, a1=GRAY, a2=GRAY_S, hair=4, hat="helmet",
         hair_col=BROWN, hair_s=BROWN_S, helmet=True, beard=True, mustache=True),
]


def frame_image(grid, pal):
    im = Image.new("P", (BASE_SIZE, BASE_SIZE))
    flat = []
    for c in pal:
        flat += list(c)
    for _ in range(256 - len(pal)):
        flat += [0, 0, 0]
    im.putpalette(flat)
    im.putdata([int(ch) for row in grid for ch in row])
    return im


def draw_accessories(im, f, c):
    d = ImageDraw.Draw(im)
    hi = c.get("hair", 4)
    hs = hi + 1 if hi == 4 else 11

    if c.get("long_hair"):
        if f in (0, 1):
            for y in range(5, 10):
                d.point((3, y), fill=hi)
                d.point((12, y), fill=hs)
        elif f == 2:
            for y in range(5, 10):
                d.point((11, y), fill=hi)
                d.point((12, y), fill=hs)
        else:
            for y in range(5, 10):
                d.point((4, y), fill=hi)
                d.point((3, y), fill=hs)

    if c.get("pigtails"):
        if f in (0, 1):
            d.rectangle((2, 5, 3, 8), fill=hi)
            d.rectangle((12, 5, 13, 8), fill=hi)
            d.point((2, 5), fill=13)
            d.point((13, 5), fill=13)
        elif f == 2:
            d.rectangle((10, 5, 12, 8), fill=hi)
            d.point((11, 5), fill=13)
        else:
            d.rectangle((3, 5, 5, 8), fill=hi)
            d.point((4, 5), fill=13)

    if c.get("bun"):
        d.rectangle((7, 0, 9, 1), fill=hi)
        d.point((8, 2), fill=hs)

    if c.get("top_hat"):
        d.rectangle((5, 0, 10, 3), fill=4)
        d.rectangle((3, 4, 12, 4), fill=4)
        d.rectangle((5, 3, 10, 3), fill=13)

    if c.get("cap"):
        if f == 0:
            d.rectangle((3, 4, 12, 4), fill=5)
        elif f == 1:
            d.rectangle((4, 4, 11, 4), fill=5)
        elif f == 2:
            d.rectangle((2, 4, 8, 4), fill=5)
        else:
            d.rectangle((7, 4, 13, 4), fill=5)

    if c.get("chef"):
        d.rectangle((5, 0, 10, 2), fill=14)
        d.rectangle((4, 3, 11, 4), fill=15)
        d.rectangle((5, 3, 10, 3), fill=14)

    if c.get("helmet"):
        d.rectangle((3, 4, 12, 4), fill=5)
        d.rectangle((7, 0, 8, 2), fill=12)

    if c.get("bandana_tails"):
        if f in (0, 1):
            d.rectangle((11, 4, 13, 6), fill=4)
            d.point((13, 6), fill=5)
        elif f == 2:
            d.rectangle((11, 4, 13, 6), fill=4)
        else:
            d.rectangle((2, 4, 4, 6), fill=4)

    apron = c.get("apron")
    if apron:
        col = apron
        if f == 0:
            d.rectangle((5, 9, 10, 11), fill=col)
            d.rectangle((5, 8, 5, 8), fill=col)
            d.rectangle((10, 8, 10, 8), fill=col)
        elif f == 1:
            d.rectangle((5, 9, 10, 11), fill=col)
            d.rectangle((5, 8, 5, 8), fill=col)
            d.rectangle((10, 8, 10, 8), fill=col)
        elif f == 2:
            d.rectangle((4, 9, 9, 11), fill=col)
            d.point((4, 8), fill=col)
        else:
            d.rectangle((6, 9, 11, 11), fill=col)
            d.point((11, 8), fill=col)

    if c.get("coat"):
        if f in (0, 1):
            d.rectangle((4, 8, 11, 11), fill=14)
            d.rectangle((7, 9, 7, 11), fill=15)
        elif f == 2:
            d.rectangle((3, 8, 10, 11), fill=14)
            d.rectangle((6, 9, 6, 11), fill=15)
        else:
            d.rectangle((5, 8, 12, 11), fill=14)
            d.rectangle((9, 9, 9, 11), fill=15)

    if c.get("mustache"):
        if f == 0:
            d.rectangle((6, 7, 9, 7), fill=1)
        elif f == 2:
            d.rectangle((4, 7, 6, 7), fill=1)
        else:
            d.rectangle((9, 7, 11, 7), fill=1)

    if c.get("beard"):
        if f == 0:
            d.rectangle((5, 7, 10, 7), fill=15)
        elif f == 2:
            d.rectangle((4, 7, 7, 7), fill=15)
        else:
            d.rectangle((8, 7, 11, 7), fill=15)

    if c.get("glasses"):
        pts = []
        if f == 0:
            pts = [(4, 6), (6, 6), (9, 6), (11, 6), (7, 6), (8, 6)]
        elif f == 2:
            pts = [(3, 6), (5, 6), (6, 6)]
        else:
            pts = [(9, 6), (11, 6), (10, 6)]
        for p in pts:
            d.point(p, fill=15)

    if c.get("cross"):
        if f in (0, 1):
            d.rectangle((6, 9, 9, 9), fill=13)
            d.rectangle((7, 8, 8, 10), fill=13)
        elif f == 2:
            d.rectangle((5, 9, 8, 9), fill=13)
            d.point((6, 8), fill=13)
            d.point((6, 10), fill=13)
        else:
            d.rectangle((7, 9, 10, 9), fill=13)
            d.point((8, 8), fill=13)
            d.point((8, 10), fill=13)

    if c.get("badge"):
        if f == 2:
            d.rectangle((7, 9, 7, 10), fill=12)
        else:
            d.rectangle((9, 9, 9, 10), fill=12)

    if c.get("tie"):
        if f == 0:
            d.rectangle((7, 9, 8, 10), fill=13)
        elif f == 2:
            d.rectangle((6, 9, 6, 10), fill=13)
        else:
            d.rectangle((9, 9, 9, 10), fill=13)

    if c.get("kerchief"):
        if f == 0:
            d.rectangle((7, 8, 8, 8), fill=13)
            d.point((7, 9), fill=13)
        elif f == 2:
            d.rectangle((5, 8, 7, 8), fill=13)
        else:
            d.rectangle((8, 8, 10, 8), fill=13)

    if c.get("bowtie"):
        if f == 0:
            d.rectangle((7, 8, 8, 8), fill=13)
        elif f == 2:
            d.rectangle((5, 8, 7, 8), fill=13)
        else:
            d.rectangle((8, 8, 10, 8), fill=13)

    if c.get("cane"):
        if f == 0:
            d.line((13, 10, 13, 15), fill=8)
        elif f == 2:
            d.line((1, 10, 1, 15), fill=8)
        else:
            d.line((14, 10, 14, 15), fill=8)


def lift_shoe(im, f, side):
    if f in (0, 1):
        cols = (5, 6) if side == 0 else (9, 10)
    elif f == 2:
        cols = (5, 6) if side == 0 else (8, 9)
    else:
        cols = (6, 7) if side == 0 else (9, 10)
    for x in range(cols[0], cols[1] + 1):
        if im.getpixel((x, 14)) == 9:
            im.putpixel((x, 13), 9)
            im.putpixel((x, 14), 0)


def make_character_frame(im, vertical_offset=0):
    frame = Image.new("P", (S, S), 0)
    frame.putpalette(im.getpalette())
    scaled = im.resize((S - 4, S - 4), Image.NEAREST)
    frame.paste(scaled, (2, 2 + vertical_offset))

    pixels = frame.load()
    visible = {
        (x, y)
        for y in range(S)
        for x in range(S)
        if pixels[x, y] != 0
    }
    outline = set()
    for x, y in visible:
        for offset_y in (-1, 0, 1):
            for offset_x in (-1, 0, 1):
                neighbor = (x + offset_x, y + offset_y)
                if 0 <= neighbor[0] < S and 0 <= neighbor[1] < S and neighbor not in visible:
                    outline.add(neighbor)
    for x, y in outline:
        pixels[x, y] = 1
    return frame


def make_static_sheet(c):
    pal = palette(c["head"], c["head_s"], c["shirt"], c["shirt_s"], c["pants"], c["shoes"], c["a1"], c["a2"])
    sheet = Image.new("P", (4 * S, S))
    flat = []
    for col in pal:
        flat += list(col)
    for _ in range(256 - len(pal)):
        flat += [0, 0, 0]
    sheet.putpalette(flat)
    for f in range(4):
        im = frame_image(FRAMES[f], pal)
        draw_accessories(im, f, c)
        sheet.paste(make_character_frame(im), (f * S, 0))
    return sheet


def make_walk_sheet(c):
    pal = palette(c["head"], c["head_s"], c["shirt"], c["shirt_s"], c["pants"], c["shoes"], c["a1"], c["a2"])
    sheet = Image.new("P", (8 * S, S))
    flat = []
    for col in pal:
        flat += list(col)
    for _ in range(256 - len(pal)):
        flat += [0, 0, 0]
    sheet.putpalette(flat)
    for f in range(4):
        base = frame_image(FRAMES[f], pal)
        draw_accessories(base, f, c)
        for side in (0, 1):
            im = base.copy()
            lift_shoe(im, f, side)
            bounce = -1 if side == 0 else 1
            sheet.paste(make_character_frame(im, bounce), ((f * 2 + side) * S, 0))
    return sheet


def alpha_png(sheet, path):
    rgba = sheet.convert("RGBA")
    px = rgba.load()
    for y in range(sheet.height):
        for x in range(sheet.width):
            if sheet.getpixel((x, y)) == 0:
                px[x, y] = (0, 0, 0, 0)
    rgba.save(path)


if __name__ == "__main__":
    base = os.path.dirname(os.path.abspath(__file__))
    outdir = os.path.join(base, "personajes")
    walkdir = os.path.join(outdir, "walk")
    os.makedirs(walkdir, exist_ok=True)

    for c in CHARS:
        static = make_static_sheet(c)
        static.save(os.path.join(outdir, c["id"] + ".bmp"), format="BMP")
        with open(os.path.join(outdir, c["id"] + ".json"), "w") as f:
            json.dump({"type": "sprite", "width": S, "height": S}, f, indent=4)
        alpha_png(static, os.path.join(outdir, c["id"] + ".png"))

        walk = make_walk_sheet(c)
        walk.save(os.path.join(walkdir, c["id"] + ".bmp"), format="BMP")
        with open(os.path.join(walkdir, c["id"] + ".json"), "w") as f:
            json.dump({"type": "sprite", "width": S, "height": S}, f, indent=4)
        alpha_png(walk, os.path.join(walkdir, c["id"] + ".png"))
        print("creado", c["id"])

    # preview estatico: 2 personajes por fila
    scale = 6
    gap = 6
    cols = 8
    rows = (len(CHARS) + 1) // 2
    w = cols * S * scale + (cols - 1) * gap
    h = rows * S * scale + (rows - 1) * gap
    sheet = Image.new("RGBA", (w, h), (40, 40, 48, 255))
    for i, c in enumerate(CHARS):
        im = Image.open(os.path.join(outdir, c["id"] + ".png")).resize((4 * S * scale, S * scale), Image.NEAREST)
        row, pair = i // 2, i % 2
        x = pair * 4 * S * scale + pair * 4 * gap
        y = row * S * scale + row * gap
        sheet.alpha_composite(im, (x, y))
    sheet.save(os.path.join(base, "_preview_personajes.png"))

    # preview caminar: 2 personajes por fila, 8 frames cada uno
    scale = 3
    gap = 4
    cols = 16
    rows = (len(CHARS) + 1) // 2
    w = cols * S * scale + (cols - 1) * gap
    h = rows * S * scale + (rows - 1) * gap
    sheet = Image.new("RGBA", (w, h), (40, 40, 48, 255))
    for i, c in enumerate(CHARS):
        im = Image.open(os.path.join(walkdir, c["id"] + ".png")).resize((8 * S * scale, S * scale), Image.NEAREST)
        row, pair = i // 2, i % 2
        x = pair * 8 * S * scale + pair * 8 * gap
        y = row * S * scale + row * gap
        sheet.alpha_composite(im, (x, y))
    sheet.save(os.path.join(base, "_preview_caminar.png"))
    print("previews listos")
