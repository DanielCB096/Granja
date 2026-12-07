from PIL import Image, ImageDraw
import json, os
from generar_personajes import (
    CHARS, MAGIC, DARK, SKIN, SKIN_S, STRAW, STRAW_S, BROWN, BROWN_S,
    GREEN, GREEN_S, BLUE, BLUE_S, RED, RED_S, WHITE, GRAY, GRAY_S,
    PINK, PINK_S, PURPLE, PURPLE_S, YELLOW, LEATHER, LEATHER_S,
    NAVY, NAVY_S, CAP, CAP_S, BLONDE, BLONDE_S, TEAL, TEAL_S,
)

S = 32
T = (0, 0, 0, 0)


def make_portrait(c):
    im = Image.new("RGBA", (S, S), T)
    d = ImageDraw.Draw(im)
    shirt, shirt_s = c["shirt"], c["shirt_s"]
    hair, hair_s = c["hair_col"], c["hair_s"]
    hat = c.get("hat")

    # hombros / ropa
    d.polygon([(1, 31), (4, 26), (10, 23), (22, 23), (28, 26), (31, 31)], fill=shirt, outline=DARK)
    d.polygon([(17, 24), (22, 23), (28, 26), (31, 31), (17, 31)], fill=shirt_s)

    # cuello
    d.rectangle((13, 19, 19, 25), fill=SKIN_S, outline=DARK)

    # pelo largo detrás
    if c.get("long_hair"):
        d.polygon([(3, 8), (9, 8), (9, 30), (3, 30)], fill=hair, outline=DARK)
        d.polygon([(23, 8), (29, 8), (29, 30), (23, 30)], fill=hair, outline=DARK)

    # cabeza
    d.ellipse((8, 3, 24, 22), fill=SKIN, outline=DARK)
    d.ellipse((6, 11, 9, 17), fill=SKIN, outline=DARK)
    d.ellipse((23, 11, 26, 17), fill=SKIN, outline=DARK)

    # pelo base y flequillo (si no hay sombrero completo)
    if hat in (None, "bandana"):
        d.ellipse((7, 1, 25, 10), fill=hair, outline=DARK)
        d.polygon([(8, 9), (9, 4), (13, 8), (16, 5), (19, 8), (23, 4), (24, 9)], fill=hair)
    d.rectangle((7, 6, 8, 15), fill=hair, outline=DARK)
    d.rectangle((24, 6, 25, 15), fill=hair, outline=DARK)

    if c.get("pigtails"):
        d.ellipse((1, 12, 7, 22), fill=hair, outline=DARK)
        d.ellipse((25, 12, 31, 22), fill=hair, outline=DARK)
        d.rectangle((4, 12, 6, 13), fill=RED)
        d.rectangle((26, 12, 28, 13), fill=RED)

    if c.get("bun"):
        d.ellipse((11, 0, 21, 5), fill=hair, outline=DARK)

    # sombreros
    if hat == "straw":
        d.ellipse((4, 7, 28, 13), fill=STRAW, outline=DARK)
        d.ellipse((9, 1, 23, 11), fill=STRAW, outline=DARK)
        d.rectangle((9, 9, 23, 11), fill=STRAW_S)
    elif hat == "top":
        d.rectangle((10, 0, 22, 8), fill=(62, 62, 78), outline=DARK)
        d.rectangle((5, 8, 27, 10), fill=(62, 62, 78), outline=DARK)
        d.rectangle((10, 7, 22, 8), fill=RED)
    elif hat == "cap":
        d.ellipse((8, 3, 24, 13), fill=CAP, outline=DARK)
        d.rectangle((5, 11, 27, 13), fill=CAP_S, outline=DARK)
    elif hat == "chef":
        d.ellipse((9, 0, 23, 7), fill=WHITE, outline=DARK)
        d.rectangle((9, 7, 23, 10), fill=GRAY, outline=DARK)
        d.ellipse((8, 1, 14, 6), fill=WHITE, outline=DARK)
        d.ellipse((18, 1, 24, 6), fill=WHITE, outline=DARK)
    elif hat == "helmet":
        d.ellipse((7, 2, 25, 12), fill=GRAY, outline=DARK)
        d.rectangle((5, 11, 27, 13), fill=GRAY_S, outline=DARK)
        d.rectangle((14, 0, 18, 3), fill=YELLOW, outline=DARK)
    elif hat == "bucket":
        d.ellipse((7, 3, 25, 12), fill=TEAL, outline=DARK)
        d.rectangle((5, 11, 27, 13), fill=TEAL_S, outline=DARK)
    elif hat == "bandana":
        d.rectangle((7, 7, 25, 11), fill=RED, outline=DARK)
        d.polygon([(24, 9), (30, 7), (28, 12)], fill=RED, outline=DARK)

    # ojos
    d.rectangle((11, 13, 13, 15), fill=WHITE, outline=DARK)
    d.rectangle((19, 13, 21, 15), fill=WHITE, outline=DARK)
    d.rectangle((12, 14, 12, 15), fill=DARK)
    d.rectangle((20, 14, 20, 15), fill=DARK)
    d.line([(10, 11), (13, 11)], fill=DARK)
    d.line([(19, 11), (22, 11)], fill=DARK)
    d.point((15, 17), fill=SKIN_S)
    d.point((16, 17), fill=SKIN_S)

    if c.get("glasses"):
        d.ellipse((10, 12, 15, 17), outline=GRAY_S)
        d.ellipse((17, 12, 22, 17), outline=GRAY_S)
        d.line([(15, 14), (17, 14)], fill=GRAY_S)

    # boca
    d.line([(14, 20), (18, 20)], fill=DARK)

    if c.get("mustache"):
        d.rectangle((13, 18, 18, 18), fill=DARK)
    if c.get("beard"):
        d.polygon([(9, 19), (23, 19), (23, 24), (16, 26), (9, 24)], fill=GRAY, outline=DARK)
        d.line([(14, 21), (18, 21)], fill=DARK)

    # ropa
    apron_col = c.get("apron_col", WHITE)
    if c.get("apron"):
        d.polygon([(11, 24), (21, 24), (20, 31), (12, 31)], fill=apron_col, outline=DARK)
        d.rectangle((12, 22, 13, 27), fill=apron_col)
        d.rectangle((19, 22, 20, 27), fill=apron_col)
    if c.get("coat"):
        d.polygon([(3, 31), (6, 25), (12, 23), (20, 23), (26, 25), (29, 31)], fill=WHITE, outline=DARK)
        d.polygon([(15, 23), (17, 23), (17, 31), (15, 31)], fill=GRAY_S)
    if c.get("cross"):
        d.rectangle((8, 26, 10, 26), fill=RED)
        d.rectangle((9, 25, 9, 27), fill=RED)
    if c.get("badge"):
        d.rectangle((22, 26, 23, 27), fill=YELLOW, outline=DARK)
    if c.get("tie"):
        d.polygon([(15, 23), (17, 23), (16, 29)], fill=RED)
    if c.get("bowtie"):
        d.polygon([(12, 23), (16, 25), (12, 27)], fill=RED)
        d.polygon([(20, 23), (16, 25), (20, 27)], fill=RED)
    if c.get("kerchief"):
        d.polygon([(12, 23), (20, 23), (16, 27)], fill=RED)

    return im


def dist(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2


def reduce_palette(cols, maxn=15):
    cols = [tuple(c) for c in cols]
    while len(cols) > maxn:
        best = None
        for i in range(len(cols)):
            for j in range(i + 1, len(cols)):
                dd = dist(cols[i], cols[j])
                if best is None or dd < best[0]:
                    best = (dd, i, j)
        _, i, j = best
        a, b = cols[i], cols[j]
        cols[i] = ((a[0] + b[0]) // 2, (a[1] + b[1]) // 2, (a[2] + b[2]) // 2, 255)
        cols.pop(j)
    return cols


def save_bmp(im, path_bmp):
    px = im.load()
    used = []
    for y in range(S):
        for x in range(S):
            c = px[x, y]
            if c[3] > 0 and c[:3] not in [u[:3] for u in used]:
                used.append(c)
    used = reduce_palette(used, 15)
    pal = [MAGIC + (255,)] + used

    def nearest(c):
        bi, bd = 1, 10 ** 9
        for i, p in enumerate(pal[1:], 1):
            dd = dist(c, p)
            if dd < bd:
                bd, bi = dd, i
        return bi

    data = [0 if px[x, y][3] == 0 else nearest(px[x, y]) for y in range(S) for x in range(S)]
    idx = Image.new("P", (S, S))
    idx.putdata(data)
    flat = []
    for c in pal:
        flat += [c[0], c[1], c[2]]
    for _ in range(256 - len(pal)):
        flat += [0, 0, 0]
    idx.putpalette(flat)
    idx.save(path_bmp, format="BMP")


if __name__ == "__main__":
    base = os.path.dirname(os.path.abspath(__file__))
    outdir = os.path.join(base, "personajes", "retratos")
    os.makedirs(outdir, exist_ok=True)

    for c in CHARS:
        im = make_portrait(c)
        im.save(os.path.join(outdir, c["id"] + ".png"))
        save_bmp(im, os.path.join(outdir, c["id"] + ".bmp"))
        with open(os.path.join(outdir, c["id"] + ".json"), "w") as f:
            json.dump({"type": "sprite", "width": S, "height": S}, f, indent=4)
        print("retrato", c["id"])

    scale = 5
    gap = 6
    cols = 4
    rows = (len(CHARS) + cols - 1) // cols
    w = cols * S * scale + (cols - 1) * gap
    h = rows * S * scale + (rows - 1) * gap
    sheet = Image.new("RGBA", (w, h), (40, 40, 48, 255))
    for i, c in enumerate(CHARS):
        im = Image.open(os.path.join(outdir, c["id"] + ".png")).resize((S * scale, S * scale), Image.NEAREST)
        x = (i % cols) * S * scale + (i % cols) * gap
        y = (i // cols) * S * scale + (i // cols) * gap
        sheet.alpha_composite(im, (x, y))
    sheet.save(os.path.join(base, "_preview_retratos.png"))
    print("preview retratos", sheet.size)
