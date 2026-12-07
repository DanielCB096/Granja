from PIL import Image, ImageDraw
import json, os

T = (0, 0, 0, 0)
W = (255, 255, 255, 255)
BK = (40, 40, 48, 255)
MAGIC = (255, 0, 255)

N_B, N_L, N_D, N_A, N_BELLY, N_OUT = (168, 168, 120, 255), (208, 205, 160, 255), (110, 110, 80, 255), (248, 248, 240, 255), (240, 236, 208, 255), (74, 74, 48, 255)
F_B, F_L, F_D, F_A, F_BELLY, F_OUT = (240, 128, 48, 255), (255, 190, 90, 255), (180, 70, 30, 255), (250, 220, 80, 255), (248, 224, 176, 255), (122, 48, 16, 255)
A_B, A_L, A_D, A_A, A_BELLY, A_OUT = (104, 144, 240, 255), (160, 200, 255, 255), (60, 90, 180, 255), (152, 216, 216, 255), (232, 244, 255, 255), (36, 64, 110, 255)
G_B, G_L, G_D, G_A, G_BELLY, G_OUT = (120, 200, 80, 255), (176, 232, 140, 255), (74, 150, 50, 255), (248, 208, 48, 255), (232, 240, 192, 255), (46, 90, 32, 255)
T_B, T_L, T_D, T_A, T_BELLY, T_OUT = (184, 160, 56, 255), (220, 200, 110, 255), (120, 104, 40, 255), (160, 82, 45, 255), (232, 216, 160, 255), (74, 58, 24, 255)
V_B, V_L, V_D, V_A, V_BELLY, V_OUT = (152, 216, 216, 255), (210, 245, 245, 255), (90, 160, 170, 255), (72, 140, 220, 255), (248, 255, 255, 255), (46, 90, 96, 255)
Z_B, Z_L, Z_D, Z_A, Z_BELLY, Z_OUT = (216, 224, 48, 255), (245, 250, 140, 255), (150, 160, 30, 255), (160, 112, 48, 255), (248, 240, 192, 255), (74, 80, 16, 255)
E_B, E_L, E_D, E_A, E_BELLY, E_OUT = (110, 205, 195, 255), (170, 235, 225, 255), (70, 160, 155, 255), (60, 110, 200, 255), (250, 240, 200, 255), (40, 70, 70, 255)


def canvas():
    im = Image.new("RGBA", (32, 32), T)
    return im, ImageDraw.Draw(im)


def ell(d, box, fill, outline=None):
    d.ellipse(box, fill=fill, outline=outline, width=1)


def poly(d, pts, fill, outline=None):
    d.polygon(pts, fill=fill, outline=outline)


def big_body(d, body, light, belly, outline):
    ell(d, (9, 27, 15, 31), body, outline)
    ell(d, (17, 27, 23, 31), body, outline)
    ell(d, (7, 15, 25, 30), body, outline)
    d.ellipse((11, 19, 21, 29), fill=belly)
    ell(d, (4, 19, 9, 24), body, outline)
    ell(d, (23, 19, 28, 24), body, outline)
    ell(d, (5, 4, 27, 22), body, outline)
    d.ellipse((8, 7, 17, 14), fill=light)


def face_big(d, out, cheek, mouth=True):
    d.ellipse((10, 12, 15, 17), fill=BK)
    d.ellipse((17, 12, 22, 17), fill=BK)
    d.point((11, 13), fill=W)
    d.point((18, 13), fill=W)
    if cheek is not None:
        ell(d, (5, 15, 9, 20), cheek, out)
        ell(d, (23, 15, 27, 20), cheek, out)
    if mouth:
        d.point((15, 16), fill=out)
        d.point((16, 16), fill=out)
        d.line([(13, 20), (16, 21), (19, 20)], fill=out)


def brasario():
    im, d = canvas()
    # cola de fuego enorme
    d.line([(22, 27), (27, 23)], fill=F_B, width=2)
    poly(d, [(28, 24), (24, 16), (28, 15), (27, 9), (30, 13), (31, 8), (31, 18), (30, 24)], F_D, F_OUT)
    poly(d, [(28, 23), (27, 16), (29, 15), (29, 10), (30, 15), (30, 23)], F_B)
    poly(d, [(28, 21), (28, 16), (29, 15), (29, 21)], F_A)
    big_body(d, F_B, F_L, F_BELLY, F_OUT)
    # melena de llamas
    for pts in [[(4, 18), (7, 10), (10, 18)], [(11, 18), (16, 8), (21, 18)], [(22, 18), (25, 10), (28, 18)]]:
        poly(d, pts, F_B, F_OUT)
        d.line([(pts[1][0], pts[1][1] + 2), (pts[1][0], pts[1][1] + 5)], fill=F_A)
    # corona
    poly(d, [(12, 5), (10, 0), (15, 4)], F_B, F_OUT)
    poly(d, [(16, 4), (16, 0), (18, 4)], F_A, F_OUT)
    poly(d, [(20, 5), (22, 0), (18, 4)], F_B, F_OUT)
    face_big(d, F_OUT, F_D)
    for x, y in ((3, 8), (29, 7), (2, 22)):
        d.point((x, y), fill=F_A)
    return im


def mareasol():
    im, d = canvas()
    # cola doble
    poly(d, [(24, 21), (31, 17), (31, 30), (25, 30)], A_B, A_OUT)
    poly(d, [(25, 21), (28, 14), (31, 21)], A_L, A_OUT)
    d.line([(26, 23), (30, 20)], fill=A_L)
    d.line([(26, 27), (30, 25)], fill=A_L)
    big_body(d, A_B, A_L, A_BELLY, A_OUT)
    # corona de ola
    poly(d, [(5, 7), (8, 2), (12, 6), (16, 1), (20, 6), (24, 2), (27, 7), (16, 9)], A_A, A_OUT)
    # aletas grandes
    poly(d, [(7, 9), (0, 4), (4, 14), (9, 14)], A_B, A_OUT)
    poly(d, [(25, 9), (32, 4), (28, 14), (23, 14)], A_B, A_OUT)
    d.line([(13, 22), (19, 22)], fill=A_L)
    d.line([(13, 25), (19, 25)], fill=A_L)
    face_big(d, A_OUT, A_A)
    for x, y in ((2, 18), (30, 18), (4, 26)):
        d.point((x, y), fill=A_A)
    return im


def arboreo():
    im, d = canvas()
    # copa de arbol detras
    ell(d, (2, 0, 16, 13), G_B, G_OUT)
    ell(d, (16, 0, 30, 13), G_B, G_OUT)
    ell(d, (8, 0, 24, 10), G_L, G_OUT)
    # cola hoja
    poly(d, [(24, 24), (29, 16), (31, 20), (27, 29)], G_B, G_OUT)
    d.line([(26, 24), (29, 20)], fill=G_D)
    big_body(d, G_B, G_L, G_BELLY, G_OUT)
    # tronco/vetas
    d.line([(16, 10), (16, 28)], fill=G_D)
    d.line([(12, 18), (12, 26)], fill=G_D)
    d.line([(20, 18), (20, 26)], fill=G_D)
    # flores en la copa
    for x, y in ((6, 4), (14, 3), (22, 4), (26, 8)):
        d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=G_A, outline=G_OUT)
        d.point((x, y), fill=G_B)
    # lianas
    d.line([(5, 20), (3, 27)], fill=G_D)
    d.line([(27, 20), (29, 27)], fill=G_D)
    face_big(d, G_OUT, G_A)
    return im


def voltan():
    im, d = canvas()
    # cola enchufe grande
    d.line([(23, 26), (26, 22), (28, 19)], fill=(90, 90, 100, 255), width=2)
    d.rectangle((25, 12, 31, 18), fill=E_A, outline=E_OUT)
    d.line([(26, 12), (26, 7)], fill=(90, 90, 100, 255))
    d.line([(30, 12), (30, 7)], fill=(90, 90, 100, 255))
    d.point((26, 6), fill=(250, 220, 90, 255))
    d.point((30, 6), fill=(250, 220, 90, 255))
    big_body(d, E_B, E_L, E_BELLY, E_OUT)
    # orejas largas
    ell(d, (2, 0, 10, 10), E_B, E_OUT)
    ell(d, (22, 0, 30, 10), E_B, E_OUT)
    ell(d, (4, 2, 7, 6), (245, 150, 70, 255))
    ell(d, (25, 2, 28, 6), (245, 150, 70, 255))
    d.point((5, 1), fill=(250, 220, 90, 255))
    d.point((26, 1), fill=(250, 220, 90, 255))
    # chispas
    for x, y in ((11, 1), (16, 0), (21, 1)):
        poly(d, [(x, y + 3), (x - 2, y + 1), (x, y + 1), (x - 1, y - 1), (x + 2, y + 1), (x, y + 1)], (250, 220, 90, 255), E_OUT)
    # rombos
    poly(d, [(14, 8), (16, 6), (18, 8), (16, 10)], E_A, E_OUT)
    face_big(d, E_OUT, None)
    poly(d, [(5, 15), (7, 13), (9, 15), (7, 17)], E_A, E_OUT)
    poly(d, [(23, 15), (25, 13), (27, 15), (25, 17)], E_A, E_OUT)
    return im


STAGES = {
    "brasario": (brasario, F_B, "Brasario", "Inferno", "fire", "cook", "brason", 11),
    "mareasol": (mareasol, A_B, "Mareasol", "Tsunami", "water", "waterer", "mareon", 11),
    "arboreo": (arboreo, G_B, "Arbóreo", "Forest", "grass", "farmer", "broton", 12),
    "voltan": (voltan, E_B, "Voltán", "Storm", "electric", "electrician", "voltazo", 12),
}

base = os.path.dirname(os.path.abspath(__file__))
outdir = os.path.join(base, "criaturas_originales", "evoluciones")
os.makedirs(outdir, exist_ok=True)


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


new_entries = []
for name, (fn, face_col, es, en, typ, job, frm, days) in STAGES.items():
    im = fn()
    im.save(os.path.join(outdir, name + ".png"))
    save_indexed(im, os.path.join(outdir, name + ".bmp"), 32)
    bl = blink(im, face_col)
    sheet = Image.new("RGBA", (64, 32), T)
    sheet.alpha_composite(im, (0, 0))
    sheet.alpha_composite(bl, (32, 0))
    sheet.save(os.path.join(outdir, name + "_idle.png"))
    save_indexed(sheet, os.path.join(outdir, name + "_idle.bmp"), 32)
    new_entries.append({
        "from": frm, "to": name, "name_es": es, "name_en": en,
        "type": typ, "job": job, "stage": 3,
        "condition": {"kind": "days", "value": days},
        "sprite": f"evoluciones/{name}.bmp",
        "idle": f"evoluciones/{name}_idle.bmp",
    })
    print("etapa 3", name)

cat_path = os.path.join(base, "criaturas_originales", "evoluciones.json")
with open(cat_path, encoding="utf-8") as f:
    cat = json.load(f)
existing = {e["to"] for e in cat["evolutions"]}
for e in new_entries:
    if e["to"] not in existing:
        cat["evolutions"].append(e)
with open(cat_path, "w", encoding="utf-8") as f:
    json.dump(cat, f, ensure_ascii=False, indent=2)

# preview lineas completas (4 lineas x 3 etapas)
lines = [("brasa", "brason", "brasario"), ("marea", "mareon", "mareasol"),
         ("brota", "broton", "arboreo"), ("voltin", "voltazo", "voltan")]
scale = 6
gap = 10
cols, rows = 3, 4
w = cols * 32 * scale + (cols - 1) * gap
h = rows * 32 * scale + (rows - 1) * gap
sheet = Image.new("RGBA", (w, h), (40, 40, 48, 255))
for r, (b, e2, e3) in enumerate(lines):
    paths = []
    for name in (b, e2, e3):
        if name == "voltin":
            paths.append(os.path.join(base, "criatura_original", "voltin.png"))
        elif name in ("brasa", "marea", "brota"):
            paths.append(os.path.join(base, "criaturas_originales", name + ".png"))
        else:
            paths.append(os.path.join(outdir, name + ".png"))
    for c, p in enumerate(paths):
        im = Image.open(p).resize((32 * scale, 32 * scale), Image.NEAREST)
        sheet.alpha_composite(im, (c * (32 * scale + gap), r * (32 * scale + gap)))
sheet.save(os.path.join(outdir, "_preview_lineas.png"))
print("preview lineas", sheet.size)
