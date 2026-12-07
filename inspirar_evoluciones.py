from PIL import Image, ImageDraw
import json, os, shutil

T = (0, 0, 0, 0)
W = (255, 255, 255, 255)
BK = (40, 40, 48, 255)
MAGIC = (255, 0, 255)
YEL = (250, 220, 90, 255)

N_B, N_L, N_D, N_A, N_BELLY, N_OUT = (168, 168, 120, 255), (208, 205, 160, 255), (110, 110, 80, 255), (248, 248, 240, 255), (240, 236, 208, 255), (74, 74, 48, 255)
F_B, F_L, F_D, F_A, F_BELLY, F_OUT = (240, 128, 48, 255), (255, 190, 90, 255), (180, 70, 30, 255), (250, 220, 80, 255), (248, 224, 176, 255), (122, 48, 16, 255)
A_B, A_L, A_D, A_A, A_BELLY, A_OUT = (104, 144, 240, 255), (160, 200, 255, 255), (60, 90, 180, 255), (152, 216, 216, 255), (232, 244, 255, 255), (36, 64, 110, 255)
G_B, G_L, G_D, G_A, G_BELLY, G_OUT = (120, 200, 80, 255), (176, 232, 140, 255), (74, 150, 50, 255), (248, 208, 48, 255), (232, 240, 192, 255), (46, 90, 32, 255)
T_B, T_L, T_D, T_A, T_BELLY, T_OUT = (184, 160, 56, 255), (220, 200, 110, 255), (120, 104, 40, 255), (160, 82, 45, 255), (232, 216, 160, 255), (74, 58, 24, 255)
V_B, V_L, V_D, V_A, V_BELLY, V_OUT = (152, 216, 216, 255), (210, 245, 245, 255), (90, 160, 170, 255), (72, 140, 220, 255), (248, 255, 255, 255), (46, 90, 96, 255)
Z_B, Z_L, Z_D, Z_A, Z_BELLY, Z_OUT = (216, 224, 48, 255), (245, 250, 140, 255), (150, 160, 30, 255), (160, 112, 48, 255), (248, 240, 192, 255), (74, 80, 16, 255)
E_B, E_L, E_D, E_A, E_BELLY, E_OUT = (110, 205, 195, 255), (170, 235, 225, 255), (70, 160, 155, 255), (60, 110, 200, 255), (250, 240, 200, 255), (40, 70, 70, 255)

base = os.path.dirname(os.path.abspath(__file__))
outdir = os.path.join(base, "criaturas_originales", "evoluciones")
bakdir = os.path.join(outdir, "_v1")
os.makedirs(bakdir, exist_ok=True)


def ell(d, box, fill, outline=None):
    d.ellipse(box, fill=fill, outline=outline, width=1)


def poly(d, pts, fill, outline=None):
    d.polygon(pts, fill=fill, outline=outline)


def ov_rumion(im, d):
    for dy in (-3, 0, 3):
        d.line([(5, 17), (0, 17 + dy)], fill=N_OUT)
        d.line([(27, 17), (31, 17 + dy)], fill=N_OUT)
    d.rectangle((13, 20, 14, 22), fill=W, outline=N_OUT)
    d.rectangle((17, 20, 18, 22), fill=W, outline=N_OUT)


def ov_brason(im, d):
    poly(d, [(21, 5), (24, 0), (19, 4)], F_A, F_OUT)


def ov_mareon(im, d):
    ell(d, (25, 23, 30, 28), A_L, A_OUT)
    ell(d, (27, 20, 31, 24), A_L, A_OUT)
    d.line([(27, 23), (29, 26)], fill=A_D)
    ell(d, (2, 6, 6, 10), A_L, A_OUT)
    ell(d, (26, 6, 30, 10), A_L, A_OUT)


def ov_broton(im, d):
    d.ellipse((24, 12, 31, 19), fill=G_A, outline=G_OUT)
    d.ellipse((26, 14, 29, 17), fill=G_B, outline=G_OUT)
    d.line([(24, 15), (21, 14)], fill=G_D)


def ov_terraton(im, d):
    for pts in [[(7, 12), (10, 5), (13, 12)], [(13, 10), (17, 3), (21, 10)], [(21, 12), (24, 5), (27, 12)]]:
        poly(d, pts, T_D, T_OUT)
        d.line([(pts[1][0], pts[1][1] + 1), (pts[1][0], pts[1][1] + 4)], fill=T_L)
    for x in (7, 9, 11):
        poly(d, [(x, 29), (x + 1, 26), (x + 2, 29)], (248, 240, 200, 255), T_OUT)


def ov_vendaval(im, d):
    for pts in [[(12, 6), (9, 0), (14, 4)], [(16, 5), (16, 0), (18, 5)], [(20, 6), (23, 0), (18, 5)]]:
        poly(d, pts, V_L, V_OUT)


def ov_enjambre(im, d):
    poly(d, [(12, 4), (13, 1), (15, 3), (17, 1), (18, 4)], Z_A, Z_OUT)
    poly(d, [(30, 24), (31, 21), (31, 28)], Z_A, Z_OUT)


def ov_voltazo(im, d):
    d.line([(28, 13), (29, 9)], fill=(90, 90, 100, 255), width=2)
    poly(d, [(29, 9), (31, 4), (29, 5), (30, 2), (27, 6), (29, 6)], YEL, E_OUT)


def ov_brasario(im, d):
    poly(d, [(7, 15), (1, 9), (2, 20), (8, 24)], F_D, F_OUT)
    poly(d, [(25, 15), (31, 9), (30, 20), (24, 24)], F_D, F_OUT)
    for pts in [[(4, 12), (7, 17)], [(4, 18), (7, 21)], [(28, 12), (25, 17)], [(28, 18), (25, 21)]]:
        d.line(pts, fill=F_L)
    poly(d, [(6, 5), (4, 0), (9, 4)], F_A, F_OUT)
    poly(d, [(26, 5), (28, 0), (23, 4)], F_A, F_OUT)


def ov_mareasol(im, d):
    d.rectangle((3, 18, 7, 24), fill=A_D, outline=A_OUT)
    d.rectangle((2, 19, 4, 23), fill=A_A, outline=A_OUT)
    poly(d, [(1, 20), (0, 18), (0, 24), (2, 22)], A_A, A_OUT)
    d.rectangle((25, 18, 29, 24), fill=A_D, outline=A_OUT)
    d.rectangle((28, 19, 30, 23), fill=A_A, outline=A_OUT)
    poly(d, [(30, 20), (31, 18), (31, 24), (29, 22)], A_A, A_OUT)


def ov_arboreo(im, d):
    for box in [(24, 0, 31, 7), (27, 4, 31, 11), (27, 9, 31, 15), (22, 5, 28, 11), (25, 10, 30, 15)]:
        d.ellipse(box, fill=G_A, outline=G_OUT)
    d.ellipse((25, 6, 29, 10), fill=G_B, outline=G_OUT)


def ov_voltan(im, d):
    d.line([(30, 12), (31, 7)], fill=(90, 90, 100, 255), width=2)
    poly(d, [(31, 7), (31, 2), (29, 3), (30, 0), (27, 4), (29, 4)], YEL, E_OUT)
    for x, y in ((2, 10), (4, 6), (27, 25), (24, 28)):
        d.point((x, y), fill=YEL)


OVERLAYS = {
    "rumion": (ov_rumion, N_B),
    "brason": (ov_brason, F_B),
    "mareon": (ov_mareon, A_B),
    "broton": (ov_broton, G_B),
    "terraton": (ov_terraton, T_B),
    "vendaval": (ov_vendaval, V_B),
    "enjambre": (ov_enjambre, Z_B),
    "voltazo": (ov_voltazo, E_B),
    "brasario": (ov_brasario, F_B),
    "mareasol": (ov_mareasol, A_B),
    "arboreo": (ov_arboreo, G_B),
    "voltan": (ov_voltan, E_B),
}

INSPIRATION = {
    "rumion": "Raticate: incisivos, bigotes y cola larga",
    "brason": "Charmeleon: cuerno y llama",
    "brasario": "Charizard: alas, cuernos y llama",
    "mareon": "Wartortle: orejas/cola peludas y caparazon",
    "mareasol": "Blastoise: canones de agua y caparazon",
    "broton": "Ivysaur: bulbo/flor en el lomo",
    "arboreo": "Venusaur: flor gigante y cuerpo ancho",
    "terraton": "Sandslash: puas dorsales y garras",
    "vendaval": "Pidgeotto/Pidgeot: cresta y alas",
    "enjambre": "Vespiquen/Beedrill: corona, aguilijon y alas",
    "voltazo": "Raichu: cola larga y rayo",
    "voltan": "Raichu final original: cola/rayo y aura",
}


def blink(im, face_color):
    im2 = im.copy()
    d = ImageDraw.Draw(im2)
    for box in ((10, 12, 15, 17), (17, 12, 22, 17)):
        d.rectangle(box, fill=face_color)
        d.line([(box[0], 15), (box[2] - 1, 15)], fill=BK)
    return im2


def save_indexed(im, path_bmp, frame_size):
    px = im.load()
    used = []
    for y in range(im.height):
        for x in range(im.width):
            c = px[x, y]
            if c[3] > 0 and c[:3] not in [u[:3] for u in used]:
                used.append(c)
    if len(used) > 15:
        used = used[:15]
    pal = [MAGIC + (255,)] + used

    def dist(a, b):
        return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2

    def nearest(c):
        bi, bd = 1, 10 ** 9
        for i, p in enumerate(pal[1:], 1):
            dd = dist(c, p)
            if dd < bd:
                bd, bi = dd, i
        return bi

    data = [0 if px[x, y][3] == 0 else nearest(px[x, y]) for y in range(im.height) for x in range(im.width)]
    idx = Image.new("P", (im.width, im.height))
    idx.putdata(data)
    flat = []
    for c in pal:
        flat += [c[0], c[1], c[2]]
    for _ in range(256 - len(pal)):
        flat += [0, 0, 0]
    idx.putpalette(flat)
    idx.save(path_bmp, format="BMP")
    with open(os.path.splitext(path_bmp)[0] + ".json", "w") as f:
        json.dump({"type": "sprite", "width": frame_size, "height": frame_size}, f, indent=4)


for name, (fn, face_col) in OVERLAYS.items():
    png = os.path.join(outdir, name + ".png")
    if os.path.exists(png) and not os.path.exists(os.path.join(bakdir, name + ".png")):
        shutil.copy2(png, os.path.join(bakdir, name + ".png"))
    im = Image.open(png).convert("RGBA")
    fn(im, ImageDraw.Draw(im))
    im.save(png)
    save_indexed(im, os.path.join(outdir, name + ".bmp"), 32)
    bl = blink(im, face_col)
    sheet = Image.new("RGBA", (64, 32), T)
    sheet.alpha_composite(im, (0, 0))
    sheet.alpha_composite(bl, (32, 0))
    sheet.save(os.path.join(outdir, name + "_idle.png"))
    save_indexed(sheet, os.path.join(outdir, name + "_idle.bmp"), 32)
    print("inspirado", name)

# catalogo: añadir inspiracion
cat_path = os.path.join(base, "criaturas_originales", "evoluciones.json")
with open(cat_path, encoding="utf-8") as f:
    cat = json.load(f)
for e in cat["evolutions"]:
    if e["to"] in INSPIRATION:
        e["inspiration"] = INSPIRATION[e["to"]]
with open(cat_path, "w", encoding="utf-8") as f:
    json.dump(cat, f, ensure_ascii=False, indent=2)
print("catalogo actualizado")
