from PIL import Image, ImageDraw
import json, os

T = (0, 0, 0, 0)
OUT = (36, 24, 20, 255)
G0, G1, G2, G3 = (34, 74, 34, 255), (58, 110, 45, 255), (92, 150, 60, 255), (140, 190, 90, 255)
R0, R1, R2, R3 = (120, 30, 30, 255), (190, 50, 45, 255), (230, 90, 70, 255), (250, 150, 120, 255)
O0, O1, O2 = (140, 70, 20, 255), (210, 120, 35, 255), (240, 165, 70, 255)
Y0, Y1, Y2 = (170, 140, 30, 255), (240, 210, 70, 255), (255, 240, 150, 255)
B0, B1, B2 = (70, 45, 25, 255), (120, 80, 45, 255), (165, 120, 75, 255)
W, PK = (250, 250, 240, 255), (240, 160, 180, 255)
ST0, ST1, ST2, ST3 = (70, 70, 80, 255), (115, 115, 125, 255), (160, 160, 170, 255), (200, 200, 210, 255)
BL0, BL1, BL2 = (50, 80, 130, 255), (75, 120, 175, 255), (115, 165, 215, 255)
GOLD, GOLD2 = (200, 150, 30, 255), (250, 205, 80, 255)
MAGIC = (255, 0, 255)


def make(size):
    im = Image.new("RGBA", (size, size), T)
    return im, ImageDraw.Draw(im)


def ell(d, box, fill, outline=OUT):
    d.ellipse(box, fill=fill, outline=outline, width=1)


def poly(d, pts, fill, outline=OUT):
    d.polygon(pts, fill=fill, outline=outline)


def line(d, pts, fill, width=1):
    d.line(pts, fill=fill, width=width)


# ---------------- PROPS 32x32 ----------------
def tree():
    im, d = make(32)
    d.rectangle((14, 18, 18, 30), fill=B1, outline=B0)
    line(d, [(16, 22), (16, 29)], B0)
    ell(d, (4, 4, 28, 24), G1)
    ell(d, (2, 9, 15, 24), G1)
    ell(d, (17, 9, 30, 24), G1)
    ell(d, (8, 4, 24, 20), G2)
    d.ellipse((6, 8, 16, 18), fill=G3)
    d.point((11, 10), fill=G3)
    return im


def bush():
    im, d = make(32)
    ell(d, (3, 15, 17, 29), G1)
    ell(d, (15, 15, 29, 29), G1)
    ell(d, (8, 11, 24, 27), G2)
    d.ellipse((10, 14, 17, 21), fill=G3)
    for x, y in ((9, 22), (20, 23), (15, 26), (24, 20)):
        d.ellipse((x - 1, y - 1, x + 1, y + 1), fill=R1, outline=R0)
    return im


def rock():
    im, d = make(32)
    poly(d, [(5, 28), (4, 20), (9, 14), (16, 11), (24, 15), (28, 23), (27, 28)], ST1)
    poly(d, [(9, 17), (16, 13), (21, 17), (18, 21)], ST2)
    line(d, [(8, 22), (14, 24), (20, 22)], ST0)
    line(d, [(20, 18), (23, 24)], ST0)
    return im


def well():
    im, d = make(32)
    d.rounded_rectangle((4, 17, 28, 29), radius=2, fill=ST1, outline=OUT)
    for x in (8, 12, 16, 20, 24):
        line(d, [(x, 18), (x, 28)], ST0)
    line(d, [(5, 21), (27, 21)], ST0)
    d.rectangle((6, 6, 8, 18), fill=B1, outline=B0)
    d.rectangle((24, 6, 26, 18), fill=B1, outline=B0)
    poly(d, [(2, 8), (30, 8), (16, 1)], R1)
    line(d, [(4, 8), (28, 8)], R0)
    line(d, [(16, 8), (16, 13)], B0)
    d.rectangle((14, 12, 19, 16), fill=B1, outline=B0)
    return im


def scarecrow():
    im, d = make(32)
    d.rectangle((15, 10, 17, 30), fill=B1, outline=B0)
    d.rectangle((6, 15, 26, 17), fill=B1, outline=B0)
    d.rectangle((9, 17, 23, 26), fill=BL1, outline=BL0)
    d.rectangle((12, 20, 15, 23), fill=R1, outline=R0)
    ell(d, (12, 5, 20, 13), (240, 200, 150, 255))
    poly(d, [(8, 5), (24, 5), (20, 2), (12, 2)], Y1)
    line(d, [(8, 5), (24, 5)], Y0)
    for x in (4, 5, 6):
        line(d, [(x, 14), (x - 2, 18)], Y1)
    for x in (26, 27, 28):
        line(d, [(x, 14), (x + 2, 18)], Y1)
    return im


def crate():
    im, d = make(32)
    d.rectangle((6, 9, 26, 29), fill=B1, outline=B0)
    d.rectangle((7, 10, 25, 14), fill=B2, outline=B0)
    line(d, [(7, 18), (25, 18)], B0)
    line(d, [(7, 23), (25, 23)], B0)
    line(d, [(8, 10), (24, 28)], B0)
    line(d, [(24, 10), (8, 28)], B0)
    return im


def barrel():
    im, d = make(32)
    d.rectangle((8, 8, 24, 28), fill=B1, outline=B0)
    d.ellipse((8, 6, 24, 12), fill=B2, outline=B0)
    for y in (12, 19, 26):
        d.rectangle((8, y, 24, y + 1), fill=ST1, outline=ST0)
    line(d, [(12, 10), (12, 27)], B0)
    line(d, [(20, 10), (20, 27)], B0)
    return im


def sign():
    im, d = make(32)
    d.rectangle((15, 16, 17, 30), fill=B1, outline=B0)
    d.rectangle((4, 6, 28, 18), fill=B1, outline=B0)
    d.rectangle((4, 6, 28, 8), fill=B2, outline=B0)
    for y in (10, 13, 16):
        line(d, [(7, y), (21, y)], B0)
    poly(d, [(21, 9), (26, 12), (21, 15)], B2)
    return im


def hive():
    im, d = make(32)
    for box in [(9, 10, 23, 16), (8, 15, 24, 21), (9, 20, 23, 27)]:
        d.rounded_rectangle(box, radius=3, fill=Y1, outline=OUT)
    for y in (13, 18, 23):
        line(d, [(10, y), (22, y)], O1)
    d.ellipse((14, 18, 18, 22), fill=B0, outline=OUT)
    for x, y in ((5, 9), (25, 12)):
        d.rectangle((x, y, x + 1, y + 1), fill=Y2, outline=OUT)
    return im


PROPS = {"arbol": tree, "arbusto": bush, "roca": rock, "pozo": well,
         "espantapajaros": scarecrow, "caja": crate, "barril": barrel,
         "letrero": sign, "colmena": hive}


# ---------------- HERRAMIENTAS 16x16 ----------------
def hoe():
    im, d = make(16)
    line(d, [(3, 3), (10, 11)], B1, 2)
    poly(d, [(9, 10), (14, 12), (13, 15), (8, 13)], ST1)
    line(d, [(3, 3), (4, 2)], B0)
    return im


def watering_can():
    im, d = make(16)
    d.rounded_rectangle((3, 7, 10, 14), radius=1, fill=BL1, outline=BL0)
    line(d, [(10, 8), (14, 4)], BL1, 2)
    line(d, [(13, 4), (14, 3)], BL0)
    d.arc((2, 4, 8, 10), 180, 300, fill=BL0)
    for x, y in ((12, 6), (13, 8)):
        d.point((x, y), fill=ST3)
    return im


def axe():
    im, d = make(16)
    line(d, [(4, 14), (10, 3)], B1, 2)
    poly(d, [(9, 2), (14, 4), (13, 8), (8, 6)], ST1)
    line(d, [(9, 2), (8, 6)], ST3)
    return im


def pickaxe():
    im, d = make(16)
    line(d, [(8, 14), (8, 4)], B1, 2)
    d.arc((2, 2, 14, 10), 200, 340, fill=ST1, width=2)
    d.point((3, 6), fill=ST3)
    d.point((13, 6), fill=ST3)
    return im


def sickle():
    im, d = make(16)
    line(d, [(3, 14), (8, 10)], B1, 2)
    d.arc((4, 2, 15, 11), 180, 320, fill=ST1, width=2)
    line(d, [(8, 10), (11, 9)], ST1)
    d.point((5, 5), fill=ST3)
    return im


def shovel():
    im, d = make(16)
    line(d, [(8, 2), (8, 9)], B1, 2)
    d.rectangle((7, 0, 9, 2), fill=B0)
    poly(d, [(5, 9), (11, 9), (10, 14), (8, 15), (6, 14)], ST1)
    line(d, [(8, 10), (8, 14)], ST3)
    return im


def seed_bag():
    im, d = make(16)
    d.rounded_rectangle((3, 5, 13, 14), radius=2, fill=(205, 175, 115, 255), outline=B0)
    line(d, [(6, 5), (5, 3)], B0)
    line(d, [(10, 5), (11, 3)], B0)
    line(d, [(5, 3), (11, 3)], B0)
    for x, y in ((7, 9), (9, 8), (8, 11)):
        d.point((x, y), fill=Y1)
    d.point((11, 6), fill=G2)
    return im


def coin():
    im, d = make(16)
    ell(d, (3, 3, 13, 13), GOLD2)
    ell(d, (5, 5, 11, 11), GOLD)
    line(d, [(8, 6), (8, 10)], GOLD2)
    line(d, [(6, 8), (10, 8)], GOLD2)
    d.point((5, 4), fill=W)
    return im


def heart():
    im, d = make(16)
    d.ellipse((3, 3, 8, 8), fill=R1, outline=R0)
    d.ellipse((8, 3, 13, 8), fill=R1, outline=R0)
    poly(d, [(3, 6), (13, 6), (8, 14)], R1)
    d.point((6, 5), fill=R3)
    return im


def energy():
    im, d = make(16)
    poly(d, [(9, 1), (4, 9), (8, 9), (6, 15), (12, 6), (8, 6)], Y1)
    d.point((9, 2), fill=Y2)
    return im


def backpack():
    im, d = make(16)
    d.rounded_rectangle((4, 4, 12, 14), radius=2, fill=B1, outline=B0)
    d.rounded_rectangle((5, 7, 11, 11), radius=1, fill=B2, outline=B0)
    line(d, [(6, 4), (6, 2)], B0)
    line(d, [(10, 4), (10, 2)], B0)
    line(d, [(6, 2), (10, 2)], B0)
    return im


def map_icon():
    im, d = make(16)
    d.rectangle((2, 3, 14, 13), fill=(240, 225, 180, 255), outline=B0)
    line(d, [(2, 3), (2, 13)], B1)
    line(d, [(14, 3), (14, 13)], B1)
    line(d, [(5, 7), (8, 10)], B0)
    line(d, [(8, 10), (11, 6)], B0)
    line(d, [(9, 4), (9, 12)], B0)
    d.point((11, 9), fill=R1)
    return im


TOOLS = {"azada": hoe, "regadera": watering_can, "hacha": axe, "pico": pickaxe,
         "hoz": sickle, "pala": shovel, "semillas": seed_bag, "moneda": coin,
         "corazon": heart, "energia": energy, "mochila": backpack, "mapa": map_icon}


# ---------------- guardado ----------------
base = os.path.dirname(os.path.abspath(__file__))
props_dir = os.path.join(base, "props")
tools_dir = os.path.join(base, "herramientas")
os.makedirs(props_dir, exist_ok=True)
os.makedirs(tools_dir, exist_ok=True)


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


def save_bmp(im, path_bmp, size):
    px = im.convert("RGBA").load()
    used = []
    for y in range(size):
        for x in range(size):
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

    data = [0 if px[x, y][3] == 0 else nearest(px[x, y]) for y in range(size) for x in range(size)]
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
        json.dump({"type": "sprite", "width": size, "height": size}, f, indent=4)


def export(group, folder, size):
    for name, fn in group.items():
        im = fn()
        im.save(os.path.join(folder, name + ".png"))
        save_bmp(im, os.path.join(folder, name + ".bmp"), size)
        print("creado", name)


export(PROPS, props_dir, 32)
export(TOOLS, tools_dir, 16)

# previews
scale = 8
cols = 3
rows = (len(PROPS) + cols - 1) // cols
sheet = Image.new("RGBA", (cols * 32 * scale, rows * 32 * scale), (40, 40, 48, 255))
for i, name in enumerate(PROPS):
    im = Image.open(os.path.join(props_dir, name + ".png")).resize((32 * scale, 32 * scale), Image.NEAREST)
    sheet.alpha_composite(im, ((i % cols) * 32 * scale, (i // cols) * 32 * scale))
sheet.save(os.path.join(base, "_preview_props.png"))

scale2 = 10
cols2 = 4
rows2 = (len(TOOLS) + cols2 - 1) // cols2
sheet2 = Image.new("RGBA", (cols2 * 16 * scale2, rows2 * 16 * scale2), (40, 40, 48, 255))
for i, name in enumerate(TOOLS):
    im = Image.open(os.path.join(tools_dir, name + ".png")).resize((16 * scale2, 16 * scale2), Image.NEAREST)
    sheet2.alpha_composite(im, ((i % cols2) * 16 * scale2, (i // cols2) * 16 * scale2))
sheet2.save(os.path.join(base, "_preview_herramientas.png"))

print("previews", sheet.size, sheet2.size)
