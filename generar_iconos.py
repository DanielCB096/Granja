from PIL import Image, ImageDraw
import json, os

S = 16
T = (0, 0, 0, 0)
OUT = (36, 24, 20, 255)
G0, G1, G2, G3 = (34, 74, 34, 255), (58, 110, 45, 255), (92, 150, 60, 255), (140, 190, 90, 255)
R0, R1, R2, R3 = (120, 30, 30, 255), (190, 50, 45, 255), (230, 90, 70, 255), (250, 150, 120, 255)
O0, O1, O2 = (140, 70, 20, 255), (210, 120, 35, 255), (240, 165, 70, 255)
Y0, Y1 = (170, 140, 30, 255), (240, 210, 70, 255)
P0, P1, P2 = (70, 30, 90, 255), (120, 60, 150, 255), (165, 100, 190, 255)
B0, B1 = (70, 45, 25, 255), (120, 80, 45, 255)
W, PK, CREAM = (250, 250, 240, 255), (240, 160, 180, 255), (240, 224, 180, 255)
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


def tomato():
    im, d = canvas()
    ell(d, (4, 4, 12, 12), R1)
    d.point((6, 6), fill=R3)
    line(d, [(8, 4), (8, 2)], G0)
    poly(d, [(5, 4), (7, 2), (8, 4), (9, 2), (11, 4), (8, 5)], G1)
    return im


def carrot():
    im, d = canvas()
    poly(d, [(5, 4), (10, 4), (9, 12), (7, 15), (5, 10)], O1)
    line(d, [(6, 7), (9, 7)], O0)
    line(d, [(6, 10), (8, 10)], O0)
    for x in (5, 7, 9):
        line(d, [(x, 4), (x - 1, 1)], G1)
    line(d, [(7, 4), (7, 1)], G2)
    return im


def corn():
    im, d = canvas()
    ell(d, (5, 2, 11, 13), Y1)
    for x, y in ((6, 4), (9, 5), (7, 7), (10, 8), (6, 9), (9, 10)):
        d.point((x, y), fill=Y0)
    poly(d, [(5, 3), (2, 6), (5, 10)], G1)
    poly(d, [(11, 3), (14, 6), (11, 10)], G1)
    line(d, [(8, 2), (8, 0)], G0)
    return im


def strawberry():
    im, d = canvas()
    poly(d, [(4, 6), (12, 6), (11, 10), (8, 15), (5, 10)], R1)
    poly(d, [(4, 6), (6, 2), (8, 6)], G1)
    poly(d, [(8, 6), (10, 2), (12, 6)], G1)
    for x, y in ((6, 8), (9, 8), (7, 11), (10, 11)):
        d.point((x, y), fill=Y1)
    return im


def pumpkin():
    im, d = canvas()
    ell(d, (2, 5, 13, 14), O1)
    for x in (5, 8, 11):
        d.arc((x - 2, 5, x + 2, 14), 90, 270, fill=O0)
    d.rectangle((7, 2, 9, 5), fill=B1, outline=B0)
    line(d, [(8, 2), (7, 1)], G0)
    return im


def eggplant():
    im, d = canvas()
    ell(d, (5, 3, 12, 14), P1)
    ell(d, (7, 5, 9, 8), P2)
    poly(d, [(5, 4), (8, 1), (11, 4), (9, 5), (7, 5)], G2)
    line(d, [(8, 1), (8, 4)], G0)
    return im


def chili():
    im, d = canvas()
    poly(d, [(5, 3), (9, 3), (10, 6), (9, 10), (8, 15), (7, 10), (6, 6)], R1)
    line(d, [(7, 5), (7, 11)], R3)
    line(d, [(7, 3), (6, 1)], G0)
    line(d, [(7, 3), (9, 1)], G1)
    return im


def watermelon():
    im, d = canvas()
    d.pieslice((2, 2, 14, 14), 0, 180, fill=G2, outline=G0)
    d.pieslice((3, 3, 13, 13), 0, 180, fill=R1, outline=R0)
    for x, y in ((5, 9), (8, 10), (11, 9), (7, 12)):
        d.point((x, y), fill=OUT)
    return im


def zucchini():
    im, d = canvas()
    d.rounded_rectangle((5, 3, 10, 14), radius=3, fill=G1, outline=G0)
    line(d, [(7, 5), (7, 12)], G0)
    line(d, [(9, 5), (9, 12)], G0)
    line(d, [(7, 3), (7, 1)], G0)
    d.point((6, 5), fill=G3)
    return im


def pepper():
    im, d = canvas()
    d.rounded_rectangle((4, 5, 12, 13), radius=3, fill=R1, outline=R0)
    d.rectangle((6, 3, 8, 6), fill=R1, outline=R0)
    d.rectangle((9, 4, 11, 7), fill=R1, outline=R0)
    line(d, [(6, 6), (6, 10)], R3)
    line(d, [(8, 2), (8, 4)], G0)
    line(d, [(8, 2), (10, 1)], G1)
    return im


def lettuce():
    im, d = canvas()
    ell(d, (3, 7, 13, 14), G1)
    ell(d, (1, 9, 8, 14), G2)
    ell(d, (8, 9, 15, 14), G2)
    ell(d, (6, 4, 10, 10), G3)
    return im


def grape():
    im, d = canvas()
    for x, y in ((5, 7), (9, 7), (7, 9), (11, 9), (5, 10), (9, 11), (7, 13)):
        d.ellipse((x - 1, y - 1, x + 1, y + 1), fill=P1, outline=P0)
    line(d, [(7, 5), (7, 7)], G0)
    line(d, [(7, 5), (10, 3)], G1)
    return im


def onion():
    im, d = canvas()
    ell(d, (4, 8, 12, 14), W)
    line(d, [(5, 14), (4, 15)], B1)
    line(d, [(11, 14), (12, 15)], B1)
    line(d, [(6, 8), (5, 2)], G1)
    line(d, [(8, 8), (8, 1)], G2)
    line(d, [(10, 8), (11, 2)], G1)
    d.arc((6, 10, 10, 14), 200, 340, fill=PK)
    return im


def potato():
    im, d = canvas()
    ell(d, (3, 5, 13, 13), B1)
    d.point((5, 7), fill=B0)
    d.point((9, 9), fill=B0)
    d.point((7, 11), fill=B0)
    d.point((5, 6), fill=(160, 120, 80, 255))
    return im


PRODUCTS = {
    "tomate": tomato, "zanahoria": carrot, "maiz": corn, "fresa": strawberry,
    "calabaza": pumpkin, "berenjena": eggplant, "chile": chili, "sandia": watermelon,
    "calabacin": zucchini, "pimiento": pepper, "lechuga": lettuce, "uva": grape,
    "cebolla": onion, "patata": potato,
}

STRIPES = {
    "tomate": R1, "zanahoria": O1, "maiz": Y1, "fresa": R1, "calabaza": O1,
    "berenjena": P1, "chile": R1, "sandia": G2, "calabacin": G1, "pimiento": R1,
    "lechuga": G2, "uva": P1, "cebolla": Y1, "patata": B1,
}

base = os.path.dirname(os.path.abspath(__file__))
outdir = os.path.join(base, "iconos")
prod_dir = os.path.join(outdir, "producto")
seed_dir = os.path.join(outdir, "semilla")
os.makedirs(prod_dir, exist_ok=True)
os.makedirs(seed_dir, exist_ok=True)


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
    px = im.convert("RGBA").load()
    used = []
    for y in range(im.height):
        for x in range(im.width):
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

    data = []
    for y in range(im.height):
        for x in range(im.width):
            c = px[x, y]
            data.append(0 if c[3] == 0 else nearest(c))
    idx = Image.new("P", im.size)
    idx.putdata(data)
    flat = []
    for c in pal:
        flat += [c[0], c[1], c[2]]
    for _ in range(256 - len(pal)):
        flat += [0, 0, 0]
    idx.putpalette(flat)
    idx.save(path_bmp, format="BMP")
    with open(os.path.splitext(path_bmp)[0] + ".json", "w") as f:
        json.dump({"type": "sprite", "width": S, "height": S}, f, indent=4)


def seed_packet(product, color):
    im, d = canvas()
    d.rounded_rectangle((2, 2, 13, 14), radius=2, fill=CREAM, outline=OUT)
    d.rectangle((2, 2, 13, 4), fill=(205, 175, 115), outline=OUT)
    d.rectangle((4, 5, 11, 13), fill=(52, 42, 32), outline=OUT)
    small = product.resize((8, 8), Image.NEAREST)
    im.alpha_composite(small, (4, 5))
    d.rectangle((6, 0, 9, 2), fill=B0, outline=OUT)
    d.rectangle((4, 2, 11, 3), fill=color)
    return im


for name, fn in PRODUCTS.items():
    prod = fn()
    prod.save(os.path.join(prod_dir, name + ".png"))
    save_bmp(prod, os.path.join(prod_dir, name + ".bmp"))
    seed = seed_packet(prod, STRIPES[name])
    seed.save(os.path.join(seed_dir, name + ".png"))
    save_bmp(seed, os.path.join(seed_dir, name + ".bmp"))
    print("icono", name)

scale = 10
rows = len(PRODUCTS)
sheet = Image.new("RGBA", (2 * S * scale, rows * S * scale), (40, 40, 48, 255))
for r, name in enumerate(PRODUCTS):
    p = Image.open(os.path.join(prod_dir, name + ".png")).resize((S * scale, S * scale), Image.NEAREST)
    s = Image.open(os.path.join(seed_dir, name + ".png")).resize((S * scale, S * scale), Image.NEAREST)
    sheet.alpha_composite(p, (0, r * S * scale))
    sheet.alpha_composite(s, (S * scale, r * S * scale))
sheet.save(os.path.join(outdir, "_preview_iconos.png"))
print("preview", sheet.size)
