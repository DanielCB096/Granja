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


def rumion():
    im, d = canvas()
    ell(d, (25, 22, 31, 29), N_B, N_OUT)
    big_body(d, N_B, N_L, N_BELLY, N_OUT)
    ell(d, (4, 2, 11, 9), N_B, N_OUT)
    ell(d, (21, 2, 28, 9), N_B, N_OUT)
    ell(d, (6, 4, 9, 7), N_D)
    ell(d, (23, 4, 26, 7), N_D)
    ell(d, (5, 14, 13, 20), N_L, N_OUT)
    ell(d, (19, 14, 27, 20), N_L, N_OUT)
    ell(d, (12, 16, 20, 22), N_L, N_OUT)
    d.rectangle((8, 22, 24, 23), fill=N_D)
    d.rectangle((9, 26, 23, 27), fill=N_D)
    face_big(d, N_OUT, N_A)
    return im


def brason():
    im, d = canvas()
    d.line([(23, 26), (27, 22)], fill=F_B, width=2)
    poly(d, [(28, 23), (25, 17), (28, 16), (27, 11), (30, 14), (31, 10), (31, 18), (30, 23)], F_D, F_OUT)
    poly(d, [(28, 22), (27, 17), (29, 16), (29, 12), (30, 16), (30, 22)], F_B)
    poly(d, [(28, 21), (28, 17), (29, 16), (29, 21)], F_A)
    big_body(d, F_B, F_L, F_BELLY, F_OUT)
    poly(d, [(12, 5), (10, 1), (15, 4)], F_B, F_OUT)
    poly(d, [(16, 4), (16, 0), (18, 4)], F_A, F_OUT)
    poly(d, [(20, 5), (22, 1), (18, 4)], F_B, F_OUT)
    poly(d, [(7, 8), (4, 3), (9, 4), (10, 8)], F_B, F_OUT)
    poly(d, [(25, 8), (28, 3), (23, 4), (22, 8)], F_B, F_OUT)
    face_big(d, F_OUT, F_D)
    return im


def mareon():
    im, d = canvas()
    poly(d, [(24, 22), (31, 18), (31, 29), (25, 30)], A_B, A_OUT)
    d.line([(26, 24), (30, 21)], fill=A_L)
    d.line([(26, 27), (30, 25)], fill=A_L)
    big_body(d, A_B, A_L, A_BELLY, A_OUT)
    poly(d, [(7, 9), (1, 5), (5, 13), (9, 13)], A_B, A_OUT)
    poly(d, [(25, 9), (31, 5), (27, 13), (23, 13)], A_B, A_OUT)
    poly(d, [(12, 5), (16, 2), (20, 5), (18, 7), (14, 7)], A_A, A_OUT)
    d.line([(13, 22), (19, 22)], fill=A_L)
    d.line([(13, 25), (19, 25)], fill=A_L)
    face_big(d, A_OUT, A_A)
    return im


def broton():
    im, d = canvas()
    poly(d, [(24, 24), (29, 18), (31, 21), (27, 28)], G_B, G_OUT)
    d.line([(26, 24), (29, 21)], fill=G_D)
    big_body(d, G_B, G_L, G_BELLY, G_OUT)
    d.line([(16, 6), (16, 2)], fill=G_D, width=2)
    for box in [(12, 0, 17, 5), (15, 0, 20, 5), (14, 2, 18, 7)]:
        d.ellipse(box, fill=G_A, outline=G_OUT)
    d.ellipse((14, 2, 18, 6), fill=G_B, outline=G_OUT)
    poly(d, [(16, 5), (11, 3), (13, 8)], G_B, G_OUT)
    poly(d, [(16, 5), (21, 3), (19, 8)], G_B, G_OUT)
    for box in [(8, 11, 11, 14), (20, 10, 23, 13), (10, 24, 13, 27), (19, 23, 22, 26)]:
        d.ellipse(box, fill=G_D)
    face_big(d, G_OUT, G_A)
    return im


def terraton():
    im, d = canvas()
    poly(d, [(24, 25), (30, 22), (31, 29), (25, 30)], T_B, T_OUT)
    big_body(d, T_B, T_L, T_BELLY, T_OUT)
    poly(d, [(5, 8), (9, 5), (13, 8), (12, 13), (7, 13)], T_D, T_OUT)
    poly(d, [(19, 8), (23, 5), (27, 8), (25, 13), (20, 13)], T_D, T_OUT)
    d.line([(8, 7), (10, 10)], fill=T_L)
    d.line([(22, 7), (21, 10)], fill=T_L)
    for pts in [[(8, 19), (12, 17), (14, 22), (10, 24)], [(18, 17), (22, 19), (22, 24), (18, 22)]]:
        poly(d, pts, T_D, T_OUT)
        d.line([(pts[0][0], pts[0][1]), (pts[1][0], pts[1][1])], fill=T_L)
    ell(d, (12, 16, 20, 20), T_A, T_OUT)
    d.point((14, 18), fill=T_OUT)
    d.point((18, 18), fill=T_OUT)
    poly(d, [(11, 20), (12, 22), (13, 20)], (248, 240, 200, 255), T_OUT)
    poly(d, [(21, 20), (20, 22), (19, 20)], (248, 240, 200, 255), T_OUT)
    face_big(d, T_OUT, T_L)
    return im


def vendaval():
    im, d = canvas()
    poly(d, [(23, 24), (31, 20), (31, 28), (27, 31)], V_L, V_OUT)
    d.line([(25, 25), (30, 22)], fill=V_D)
    d.line([(26, 27), (30, 26)], fill=V_D)
    big_body(d, V_B, V_L, V_BELLY, V_OUT)
    poly(d, [(5, 16), (11, 20), (6, 27), (0, 22)], V_L, V_OUT)
    poly(d, [(27, 16), (21, 20), (26, 27), (32, 22)], V_L, V_OUT)
    d.line([(4, 18), (8, 21)], fill=V_D)
    d.line([(28, 18), (24, 21)], fill=V_D)
    poly(d, [(12, 6), (9, 1), (15, 5)], V_L, V_OUT)
    poly(d, [(16, 5), (16, 0), (18, 5)], V_L, V_OUT)
    poly(d, [(20, 6), (23, 1), (17, 5)], V_L, V_OUT)
    poly(d, [(14, 16), (18, 16), (16, 19)], F_A, F_OUT)
    d.ellipse((10, 12, 15, 17), fill=BK)
    d.ellipse((17, 12, 22, 17), fill=BK)
    d.point((11, 13), fill=W)
    d.point((18, 13), fill=W)
    ell(d, (5, 15, 9, 20), V_A, V_OUT)
    ell(d, (23, 15, 27, 20), V_A, V_OUT)
    return im


def enjambre():
    im, d = canvas()
    ell(d, (22, 19, 31, 30), Z_B, Z_OUT)
    for y in (22, 25, 28):
        d.line([(23, y), (30, y)], fill=Z_D)
    poly(d, [(30, 24), (32, 22), (32, 27)], Z_A, Z_OUT)
    big_body(d, Z_B, Z_L, Z_BELLY, Z_OUT)
    d.line([(12, 6), (8, 0)], fill=Z_A, width=2)
    d.line([(20, 6), (24, 0)], fill=Z_A, width=2)
    d.point((8, 0), fill=Z_D)
    d.point((24, 0), fill=Z_D)
    poly(d, [(4, 16), (10, 20), (6, 25), (1, 21)], Z_L, Z_OUT)
    poly(d, [(28, 16), (22, 20), (26, 25), (31, 21)], Z_L, Z_OUT)
    d.rectangle((7, 21, 25, 22), fill=Z_A)
    d.rectangle((8, 25, 24, 26), fill=Z_A)
    face_big(d, Z_OUT, Z_A)
    return im


def voltazo():
    im, d = canvas()
    d.line([(23, 26), (26, 22), (28, 19)], fill=(90, 90, 100, 255), width=2)
    d.rectangle((26, 13, 31, 18), fill=E_A, outline=E_OUT)
    d.line([(27, 13), (27, 9)], fill=(90, 90, 100, 255))
    d.line([(30, 13), (30, 9)], fill=(90, 90, 100, 255))
    d.point((27, 8), fill=(250, 220, 90, 255))
    d.point((30, 8), fill=(250, 220, 90, 255))
    big_body(d, E_B, E_L, E_BELLY, E_OUT)
    ell(d, (3, 1, 11, 9), E_B, E_OUT)
    ell(d, (21, 1, 29, 9), E_B, E_OUT)
    ell(d, (5, 3, 8, 6), (245, 150, 70, 255))
    ell(d, (24, 3, 27, 6), (245, 150, 70, 255))
    d.point((6, 2), fill=(250, 220, 90, 255))
    d.point((25, 2), fill=(250, 220, 90, 255))
    poly(d, [(14, 8), (16, 6), (18, 8), (16, 10)], E_A, E_OUT)
    face_big(d, E_OUT, None)
    poly(d, [(5, 15), (7, 13), (9, 15), (7, 17)], E_A, E_OUT)
    poly(d, [(23, 15), (25, 13), (27, 15), (25, 17)], E_A, E_OUT)
    return im


EVOS = {
    "rumion": (rumion, N_B, "Rumión", "Rumion", "normal", "none", "rumi", 4),
    "brason": (brason, F_B, "Brasón", "Blaze", "fire", "cook", "brasa", 5),
    "mareon": (mareon, A_B, "Mareón", "Tideon", "water", "waterer", "marea", 5),
    "broton": (broton, G_B, "Brotón", "Bloom", "grass", "farmer", "brota", 6),
    "terraton": (terraton, T_B, "Terratón", "Boulder", "ground", "builder", "terra", 7),
    "vendaval": (vendaval, V_B, "Vendaval", "Gale", "flying", "none", "brisa", 6),
    "enjambre": (enjambre, Z_B, "Enjambre", "Swarm", "bug", "farmer", "zumbi", 7),
    "voltazo": (voltazo, E_B, "Voltazo", "Boltz", "electric", "electrician", "voltin", 8),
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


catalog = []
for name, (fn, face_col, es, en, typ, job, frm, days) in EVOS.items():
    im = fn()
    im.save(os.path.join(outdir, name + ".png"))
    save_indexed(im, os.path.join(outdir, name + ".bmp"), 32)
    bl = blink(im, face_col)
    sheet = Image.new("RGBA", (64, 32), T)
    sheet.alpha_composite(im, (0, 0))
    sheet.alpha_composite(bl, (32, 0))
    sheet.save(os.path.join(outdir, name + "_idle.png"))
    save_indexed(sheet, os.path.join(outdir, name + "_idle.bmp"), 32)
    catalog.append({
        "from": frm, "to": name, "name_es": es, "name_en": en,
        "type": typ, "job": job, "stage": 2,
        "condition": {"kind": "days", "value": days},
        "sprite": f"evoluciones/{name}.bmp",
        "idle": f"evoluciones/{name}_idle.bmp",
    })
    print("evolucion", name)

with open(os.path.join(base, "criaturas_originales", "evoluciones.json"), "w", encoding="utf-8") as f:
    json.dump({"version": 1, "evolutions": catalog}, f, ensure_ascii=False, indent=2)

# preview 4x4: base + evolucion por linea
order = [
    ("rumi", "rumion"), ("brasa", "brason"), ("marea", "mareon"), ("brota", "broton"),
    ("terra", "terraton"), ("brisa", "vendaval"), ("zumbi", "enjambre"), ("voltin", "voltazo"),
]
scale = 6
gap = 10
cols, rows = 4, 4
w = cols * 32 * scale + (cols - 1) * gap
h = rows * 32 * scale + (rows - 1) * gap
sheet = Image.new("RGBA", (w, h), (40, 40, 48, 255))
for i, (b, e) in enumerate(order):
    bp = os.path.join(base, "criatura_original", "voltin.png") if b == "voltin" else os.path.join(base, "criaturas_originales", b + ".png")
    x = (i % cols) * (32 * scale + gap)
    y = (i // cols) * (32 * scale + gap)
    sheet.alpha_composite(Image.open(bp).resize((32 * scale, 32 * scale), Image.NEAREST), (x, y))
    x2 = x + 32 * scale
    # la evolucion va a la derecha del base, dentro de la misma celda ampliada
    ev = Image.open(os.path.join(outdir, e + ".png")).resize((32 * scale, 32 * scale), Image.NEAREST)
    sheet.alpha_composite(ev, (x2, y))
# rehacer con celdas de 2 sprites: 2 lineas por fila
w2 = 2 * (2 * 32 * scale + gap) + gap
h2 = 4 * (32 * scale + gap)
sheet = Image.new("RGBA", (w2, h2), (40, 40, 48, 255))
for i, (b, e) in enumerate(order):
    bp = os.path.join(base, "criatura_original", "voltin.png") if b == "voltin" else os.path.join(base, "criaturas_originales", b + ".png")
    x = (i % 2) * (2 * 32 * scale + gap)
    y = (i // 2) * (32 * scale + gap)
    sheet.alpha_composite(Image.open(bp).resize((32 * scale, 32 * scale), Image.NEAREST), (x, y))
    sheet.alpha_composite(Image.open(os.path.join(outdir, e + ".png")).resize((32 * scale, 32 * scale), Image.NEAREST), (x + 32 * scale, y))
sheet.save(os.path.join(outdir, "_preview_evoluciones.png"))
print("preview", sheet.size)
