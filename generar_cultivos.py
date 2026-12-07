from PIL import Image, ImageDraw
import json, os, math

S = 32
T = (0, 0, 0, 0)
OUT = (36, 24, 20, 255)
G0, G1, G2, G3 = (34, 74, 34, 255), (58, 110, 45, 255), (92, 150, 60, 255), (140, 190, 90, 255)
R0, R1, R2, R3 = (120, 30, 30, 255), (190, 50, 45, 255), (230, 90, 70, 255), (250, 150, 120, 255)
O0, O1, O2, O3 = (140, 70, 20, 255), (210, 120, 35, 255), (240, 165, 70, 255), (255, 210, 130, 255)
Y0, Y1, Y2 = (170, 140, 30, 255), (240, 210, 70, 255), (255, 240, 150, 255)
P0, P1, P2, P3 = (70, 30, 90, 255), (120, 60, 150, 255), (165, 100, 190, 255), (205, 150, 220, 255)
B0, B1 = (70, 45, 25, 255), (120, 80, 45, 255)
W, PK = (250, 250, 240, 255), (240, 160, 180, 255)
MAGIC = (255, 0, 255)


def canvas():
    im = Image.new("RGBA", (S, S), T)
    return im, ImageDraw.Draw(im)


def ell(d, box, fill, outline=OUT):
    d.ellipse(box, fill=fill, outline=outline, width=1)


def poly(d, pts, fill, outline=OUT):
    d.polygon(pts, fill=fill, outline=outline)


def line(d, pts, fill, width=1):
    d.line(pts, fill=fill, width=width)


def sparkle(d, x, y):
    for dx, dy in ((0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)):
        d.point((x + dx, y + dy), fill=W)
    d.point((x, y), fill=Y2)


def sprout(d, leaf=G3):
    line(d, [(16, 28), (16, 21)], G1, 2)
    ell(d, (9, 19, 16, 25), G2)
    ell(d, (16, 19, 23, 25), G2)
    line(d, [(16, 23), (12, 20)], G1)
    line(d, [(16, 23), (20, 20)], G1)
    ell(d, (14, 16, 18, 21), leaf)


def tomato(d, s):
    if s == 0:
        return sprout(d)
    line(d, [(16, 5), (16, 14)], G0, 2)
    ell(d, (3, 12, 13, 23), G1)
    ell(d, (19, 11, 29, 22), G1)
    ell(d, (7, 8, 25, 26), G2)
    ell(d, (10, 11, 22, 23), G2)
    d.ellipse((11, 12, 17, 18), fill=G3)
    if s == 1:
        for x, y in ((7, 12), (24, 12), (18, 7)):
            d.rectangle((x, y, x + 1, y + 1), fill=Y1, outline=Y0)
    if s >= 2:
        fruits = [(10, 16, 3), (20, 17, 3), (15, 23, 3)]
        if s == 3:
            fruits += [(23, 23, 2), (12, 24, 2)]
        for x, y, r in fruits:
            d.ellipse((x - r, y - r, x + r, y + r), fill=R1, outline=R0)
            d.point((x - 1, y - 1), fill=R3)
    if s == 3:
        sparkle(d, 25, 8)


def carrot(d, s):
    if s == 0:
        return sprout(d)
    for (bx, by), tx, ty in [((16, 14), 8, 3), ((16, 14), 12, 2), ((16, 14), 16, 1),
                             ((16, 14), 20, 2), ((16, 14), 24, 4)]:
        poly(d, [(bx, by), (tx - 2, ty + 1), (tx, ty), (tx + 2, ty + 1)], G1)
        line(d, [(bx, by), (tx, ty)], G2)
    if s >= 2:
        poly(d, [(12, 14), (20, 14), (18, 28), (14, 28)], O1)
        line(d, [(14, 17), (18, 17)], O0)
        line(d, [(14, 21), (18, 21)], O0)
        line(d, [(15, 25), (17, 25)], O0)
        line(d, [(13, 15), (13, 26)], O2)
    if s == 3:
        sparkle(d, 24, 8)


def corn(d, s):
    if s == 0:
        return sprout(d)
    d.rectangle((15, 3, 17, 28), fill=G1, outline=G0)
    poly(d, [(15, 9), (3, 17), (15, 14)], G2)
    poly(d, [(17, 13), (29, 21), (17, 18)], G2)
    poly(d, [(15, 18), (5, 27), (15, 23)], G2)
    poly(d, [(17, 22), (27, 28), (17, 26)], G2)
    if s == 1:
        d.rounded_rectangle((14, 15, 19, 21), radius=2, fill=G1, outline=G0)
    if s >= 2:
        d.rounded_rectangle((12, 11, 21, 24), radius=3, fill=Y1, outline=Y0)
        for yy in range(13, 23, 3):
            for xx in range(14, 20, 2):
                d.point((xx, yy), fill=Y0)
        poly(d, [(12, 20), (9, 26), (13, 24)], G1)
        poly(d, [(21, 20), (24, 26), (20, 24)], G1)
    if s == 3:
        sparkle(d, 25, 7)


def strawberry(d, s):
    if s == 0:
        return sprout(d)
    for x, y in ((16, 13), (10, 16), (22, 16), (16, 19)):
        ell(d, (x - 5, y - 4, x + 5, y + 4), G2)
    line(d, [(16, 20), (16, 25)], G0)
    if s == 1:
        ell(d, (21, 12, 25, 16), W)
        d.point((23, 14), fill=Y1)
    if s >= 2:
        berries = [(11, 21, 4), (19, 22, 4), (15, 27, 3)]
        if s == 3:
            berries += [(25, 25, 2), (7, 25, 2)]
        for x, y, r in berries:
            d.ellipse((x - r, y - r + 1, x + r, y + r), fill=R1, outline=R0)
            d.point((x - 1, y), fill=R3)
            d.point((x + 1, y + 1), fill=Y1)
    if s == 3:
        sparkle(d, 26, 13)


def pumpkin(d, s):
    if s == 0:
        return sprout(d)
    line(d, [(6, 12), (12, 16)], G0, 2)
    ell(d, (5, 10, 13, 17), G2)
    if s == 1:
        ell(d, (11, 19, 21, 27), G2)
    if s >= 2:
        ell(d, (7, 14, 25, 28), O1)
        d.arc((10, 14, 15, 28), 90, 270, fill=O0)
        d.arc((16, 14, 21, 28), 90, 270, fill=O0)
        d.arc((11, 15, 18, 27), 90, 270, fill=O2)
        d.rectangle((14, 11, 17, 15), fill=B1, outline=B0)
        line(d, [(14, 11), (13, 9)], G0)
    if s == 3:
        sparkle(d, 27, 12)


def eggplant(d, s):
    if s == 0:
        return sprout(d)
    line(d, [(16, 5), (16, 13)], G0, 2)
    ell(d, (5, 12, 15, 21), G1)
    ell(d, (18, 12, 28, 21), G1)
    if s == 1:
        ell(d, (13, 18, 21, 27), G2)
    if s >= 2:
        d.ellipse((10, 13, 22, 28), fill=P1, outline=P0)
        d.ellipse((13, 15, 17, 22), fill=P2)
        d.point((14, 17), fill=P3)
        poly(d, [(12, 13), (16, 10), (20, 13), (17, 14), (15, 14)], G2)
        line(d, [(16, 10), (16, 13)], G0)
    if s == 3:
        sparkle(d, 25, 9)


def chili(d, s):
    if s == 0:
        return sprout(d)
    line(d, [(16, 6), (16, 16)], G0, 2)
    ell(d, (7, 9, 25, 18), G2)
    ell(d, (10, 7, 22, 14), G1)
    peppers = [(9, 15, 4, 10), (15, 17, 4, 9), (21, 14, 4, 11)]
    if s == 3:
        peppers += [(6, 17, 3, 7), (25, 16, 3, 7)]
    for x, y, w, h in peppers:
        col, hi = (G2, G3) if s == 1 else (R1, R3)
        poly(d, [(x, y), (x + w, y), (x + w - 1, y + h), (x + 1, y + h)], col)
        line(d, [(x + 1, y + 2), (x + 1, y + h - 2)], hi)
        line(d, [(x + 2, y - 2), (x + 2, y)], G0)
    if s == 3:
        sparkle(d, 26, 8)


def watermelon(d, s):
    if s == 0:
        return sprout(d)
    line(d, [(8, 9), (14, 15)], G0, 2)
    ell(d, (3, 10, 11, 17), G2)
    if s == 1:
        ell(d, (14, 20, 24, 28), G2)
    if s >= 2:
        d.ellipse((6, 12, 28, 30), fill=G1, outline=G0)
        for x in (10, 14, 18, 22):
            d.arc((x - 6, 12, x + 6, 30), 70, 110, fill=G0)
        d.arc((9, 14, 17, 26), 200, 330, fill=G2)
        d.rectangle((15, 10, 18, 14), fill=B1, outline=B0)
        line(d, [(16, 10), (15, 8)], G0)
    if s == 3:
        sparkle(d, 27, 10)


def calabacin(d, s):
    if s == 0:
        return sprout(d)
    line(d, [(16, 8), (16, 15)], G0, 2)
    ell(d, (6, 9, 26, 20), G2)
    ell(d, (10, 7, 22, 16), G1)
    if s == 1:
        ell(d, (14, 18, 20, 27), G2)
    if s >= 2:
        d.rounded_rectangle((9, 16, 23, 29), radius=5, fill=G1, outline=G0)
        d.rounded_rectangle((12, 18, 20, 27), radius=4, fill=G2, outline=G0)
        line(d, [(11, 19), (11, 26)], G3)
        d.rectangle((15, 15, 17, 18), fill=G0)
    if s == 3:
        ell(d, (21, 14, 27, 20), Y1)
        d.point((24, 17), fill=Y0)
        sparkle(d, 6, 13)


def pimiento(d, s):
    if s == 0:
        return sprout(d)
    line(d, [(16, 7), (16, 15)], G0, 2)
    ell(d, (7, 9, 25, 19), G2)
    ell(d, (11, 7, 21, 15), G1)
    if s == 1:
        d.rounded_rectangle((12, 17, 20, 25), radius=3, fill=G2, outline=G0)
    if s >= 2:
        d.rounded_rectangle((9, 16, 23, 28), radius=4, fill=R1, outline=R0)
        d.rectangle((12, 18, 14, 24), fill=R3)
        poly(d, [(10, 16), (13, 13), (16, 16), (19, 13), (22, 16)], G2)
        line(d, [(16, 13), (16, 16)], G0)
    if s == 3:
        sparkle(d, 26, 12)


def lechuga(d, s):
    if s == 0:
        return sprout(d)
    if s == 1:
        ell(d, (10, 19, 22, 28), G2)
        ell(d, (7, 22, 14, 28), G3)
        ell(d, (18, 22, 25, 28), G3)
    if s >= 2:
        ell(d, (6, 15, 26, 29), G1)
        ell(d, (9, 12, 23, 26), G2)
        ell(d, (12, 10, 20, 23), G3)
        d.arc((10, 14, 16, 22), 90, 270, fill=G0)
        d.arc((16, 14, 22, 22), 90, 270, fill=G0)
    if s == 3:
        ell(d, (3, 20, 10, 29), G2)
        ell(d, (22, 20, 29, 29), G2)
        sparkle(d, 26, 8)


def uva(d, s):
    if s == 0:
        return sprout(d)
    line(d, [(16, 4), (16, 14)], G0, 2)
    ell(d, (7, 6, 17, 14), G2)
    ell(d, (16, 8, 26, 16), G2)
    if s == 1:
        ell(d, (14, 18, 18, 22), G2)
    if s >= 2:
        clusters = [(12, 20), (20, 21)]
        if s == 3:
            clusters.append((16, 25))
        for cx, cy in clusters:
            for dx, dy in ((0, -2), (-3, 0), (3, 0), (0, 2), (-2, 4), (2, 4), (0, 6)):
                d.ellipse((cx + dx - 2, cy + dy - 2, cx + dx + 2, cy + dy + 2), fill=P1, outline=P0)
            d.point((cx - 1, cy - 1), fill=P3)
        line(d, [(16, 14), (16, 18)], G0)
        line(d, [(16, 16), (12, 18)], G0)
        line(d, [(16, 16), (20, 19)], G0)
    if s == 3:
        sparkle(d, 26, 8)


def cebolla(d, s):
    if s == 0:
        return sprout(d)
    for x, tx in ((12, 8), (16, 16), (20, 24)):
        line(d, [(16, 20), (x, 6)], G1, 2)
        line(d, [(16, 20), (tx, 4)], G2)
    if s >= 2:
        ell(d, (10, 19, 22, 29), W)
        d.arc((12, 21, 20, 29), 250, 290, fill=B0)
        line(d, [(11, 27), (7, 29)], B1)
        line(d, [(21, 27), (25, 29)], B1)
        d.point((17, 22), fill=PK)
    if s == 3:
        sparkle(d, 25, 10)


def patata(d, s):
    if s == 0:
        return sprout(d)
    line(d, [(16, 10), (16, 22)], G0, 2)
    ell(d, (6, 9, 16, 19), G2)
    ell(d, (16, 9, 26, 19), G2)
    ell(d, (10, 7, 22, 17), G1)
    if s == 1:
        ell(d, (14, 20, 18, 24), G3)
    if s >= 2:
        tubers = [(10, 26, 4), (20, 27, 4)] if s == 2 else [(8, 27, 3), (16, 28, 4), (24, 27, 3)]
        for x, y, r in tubers:
            d.ellipse((x - r, y - r + 1, x + r, y + r), fill=B1, outline=B0)
            d.point((x - 1, y), fill=(160, 120, 80, 255))
            d.point((x + 1, y + 1), fill=B0)
    if s == 3:
        sparkle(d, 26, 9)


CROPS = {
    "tomate": tomato, "zanahoria": carrot, "maiz": corn, "fresa": strawberry,
    "calabaza": pumpkin, "berenjena": eggplant, "chile": chili, "sandia": watermelon,
    "calabacin": calabacin, "pimiento": pimiento, "lechuga": lechuga, "uva": uva,
    "cebolla": cebolla, "patata": patata,
}

base = os.path.dirname(os.path.abspath(__file__))
outdir = os.path.join(base, "cultivos")
etapasdir = os.path.join(outdir, "etapas")
os.makedirs(etapasdir, exist_ok=True)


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


def to_indexed(sheet, path_bmp):
    px = sheet.convert("RGBA").load()
    used = []
    for y in range(sheet.height):
        for x in range(sheet.width):
            c = px[x, y]
            if c[3] > 0 and c[:3] not in [u[:3] for u in used]:
                used.append(c)
    used = reduce_palette(used, 15)
    pal = [(MAGIC[0], MAGIC[1], MAGIC[2], 255)] + used

    def nearest(c):
        best_i, best_d = 1, 10 ** 9
        for i, p in enumerate(pal[1:], 1):
            dd = dist(c, p)
            if dd < best_d:
                best_d, best_i = dd, i
        return best_i

    data = []
    for y in range(sheet.height):
        for x in range(sheet.width):
            c = px[x, y]
            data.append(0 if c[3] == 0 else nearest(c))
    idx = Image.new("P", sheet.size)
    idx.putdata(data)
    flat = []
    for c in pal:
        flat += [c[0], c[1], c[2]]
    for _ in range(256 - len(pal)):
        flat += [0, 0, 0]
    idx.putpalette(flat)
    idx.save(path_bmp, format="BMP")


for name, fn in CROPS.items():
    frames = []
    for s in range(4):
        im, d = canvas()
        fn(d, s)
        frames.append(im)
        im.save(os.path.join(etapasdir, f"{name}_{s}.png"))
    sheet = Image.new("RGBA", (4 * S, S), T)
    for i, im in enumerate(frames):
        sheet.alpha_composite(im, (i * S, 0))
    sheet.save(os.path.join(outdir, name + ".png"))
    to_indexed(sheet, os.path.join(outdir, name + ".bmp"))
    with open(os.path.join(outdir, name + ".json"), "w") as f:
        json.dump({"type": "sprite", "width": S, "height": S}, f, indent=4)
    print("creado", name)

scale = 6
cols = 4
rows = len(CROPS)
sheet = Image.new("RGBA", (cols * S * scale, rows * S * scale), (40, 40, 48, 255))
for r, name in enumerate(CROPS):
    for s in range(4):
        im = Image.open(os.path.join(etapasdir, f"{name}_{s}.png")).resize((S * scale, S * scale), Image.NEAREST)
        sheet.alpha_composite(im, (s * S * scale, r * S * scale))
sheet.save(os.path.join(outdir, "_preview_etapas.png"))
print("preview", sheet.size)
