from PIL import Image, ImageDraw
import json, os

T = (0, 0, 0, 0)
W = (255, 255, 255, 255)
BK = (40, 40, 48, 255)
MAGIC = (255, 0, 255)

# paletas por tipo
N_B, N_L, N_D, N_A, N_BELLY, N_OUT = (168, 168, 120, 255), (208, 205, 160, 255), (110, 110, 80, 255), (248, 248, 240, 255), (240, 236, 208, 255), (74, 74, 48, 255)
F_B, F_L, F_D, F_A, F_BELLY, F_OUT = (240, 128, 48, 255), (255, 190, 90, 255), (180, 70, 30, 255), (250, 220, 80, 255), (248, 224, 176, 255), (122, 48, 16, 255)
A_B, A_L, A_D, A_A, A_BELLY, A_OUT = (104, 144, 240, 255), (160, 200, 255, 255), (60, 90, 180, 255), (152, 216, 216, 255), (232, 244, 255, 255), (36, 64, 110, 255)
G_B, G_L, G_D, G_A, G_BELLY, G_OUT = (120, 200, 80, 255), (176, 232, 140, 255), (74, 150, 50, 255), (248, 208, 48, 255), (232, 240, 192, 255), (46, 90, 32, 255)
T_B, T_L, T_D, T_A, T_BELLY, T_OUT = (184, 160, 56, 255), (220, 200, 110, 255), (120, 104, 40, 255), (160, 82, 45, 255), (232, 216, 160, 255), (74, 58, 24, 255)
V_B, V_L, V_D, V_A, V_BELLY, V_OUT = (152, 216, 216, 255), (210, 245, 245, 255), (90, 160, 170, 255), (72, 140, 220, 255), (248, 255, 255, 255), (46, 90, 96, 255)
Z_B, Z_L, Z_D, Z_A, Z_BELLY, Z_OUT = (216, 224, 48, 255), (245, 250, 140, 255), (150, 160, 30, 255), (160, 112, 48, 255), (248, 240, 192, 255), (74, 80, 16, 255)


def canvas():
    im = Image.new("RGBA", (32, 32), T)
    return im, ImageDraw.Draw(im)


def ell(d, box, fill, outline=None):
    d.ellipse(box, fill=fill, outline=outline, width=1)


def poly(d, pts, fill, outline=None):
    d.polygon(pts, fill=fill, outline=outline)


def body_head(d, body, light, belly, outline):
    ell(d, (10, 28, 15, 31), body, outline)
    ell(d, (18, 28, 23, 31), body, outline)
    ell(d, (8, 16, 24, 30), body, outline)
    d.ellipse((12, 20, 20, 28), fill=belly)
    ell(d, (5, 20, 9, 24), body, outline)
    ell(d, (23, 20, 27, 24), body, outline)
    ell(d, (7, 6, 25, 21), body, outline)
    d.ellipse((9, 8, 17, 14), fill=light)


def face(d, out, cheek=None, cheek_box=False):
    d.ellipse((10, 12, 14, 16), fill=BK)
    d.ellipse((18, 12, 22, 16), fill=BK)
    d.point((11, 13), fill=W)
    d.point((19, 13), fill=W)
    if cheek is not None:
        ell(d, (6, 15, 10, 19), cheek, out)
        ell(d, (22, 15, 26, 19), cheek, out)
    d.point((15, 16), fill=out)
    d.point((16, 16), fill=out)
    d.line([(13, 19), (16, 20), (19, 19)], fill=out)


# ---------- Rumi (normal) ----------
def rumi():
    im, d = canvas()
    ell(d, (25, 24, 30, 28), N_B, N_OUT)
    body_head(d, N_B, N_L, N_BELLY, N_OUT)
    ell(d, (6, 4, 11, 10), N_B, N_OUT)
    ell(d, (21, 4, 26, 10), N_B, N_OUT)
    d.rectangle((9, 19, 23, 20), fill=N_D)
    d.rectangle((10, 24, 22, 25), fill=N_D)
    face(d, N_OUT, cheek=N_A)
    return im


# ---------- Brasa (fire) ----------
def brasa():
    im, d = canvas()
    d.line([(23, 26), (27, 22)], fill=F_B, width=2)
    poly(d, [(28, 23), (26, 18), (28, 17), (27, 13), (30, 15), (31, 12), (31, 18), (30, 23)], F_D, F_OUT)
    poly(d, [(28, 22), (27, 18), (29, 17), (29, 14), (30, 17), (30, 22)], F_B)
    poly(d, [(28, 21), (28, 18), (29, 17), (29, 21)], F_A)
    body_head(d, F_B, F_L, F_BELLY, F_OUT)
    poly(d, [(8, 9), (5, 3), (10, 4), (11, 8)], F_B, F_OUT)
    poly(d, [(24, 9), (27, 3), (22, 4), (21, 8)], F_B, F_OUT)
    poly(d, [(6, 4), (5, 3), (8, 3), (9, 5)], F_A)
    poly(d, [(26, 4), (27, 3), (24, 3), (23, 5)], F_A)
    poly(d, [(15, 9), (17, 6), (17, 10)], F_A, F_OUT)
    face(d, F_OUT, cheek=F_D)
    return im


# ---------- Marea (water) ----------
def marea():
    im, d = canvas()
    poly(d, [(24, 25), (29, 20), (31, 27), (26, 29)], A_B, A_OUT)
    d.line([(26, 26), (29, 23)], fill=A_L)
    body_head(d, A_B, A_L, A_BELLY, A_OUT)
    poly(d, [(8, 9), (3, 5), (6, 12), (10, 12)], A_B, A_OUT)
    poly(d, [(24, 9), (29, 5), (26, 12), (22, 12)], A_B, A_OUT)
    d.arc((13, 7, 19, 12), 200, 340, fill=A_A)
    face(d, A_OUT, cheek=A_A)
    return im


# ---------- Brota (grass) ----------
def brota():
    im, d = canvas()
    poly(d, [(24, 25), (28, 19), (31, 21), (27, 27)], G_B, G_OUT)
    d.line([(26, 25), (29, 22)], fill=G_D)
    body_head(d, G_B, G_L, G_BELLY, G_OUT)
    d.line([(16, 8), (16, 3)], fill=G_D, width=2)
    poly(d, [(16, 5), (10, 1), (12, 7)], G_B, G_OUT)
    poly(d, [(16, 5), (22, 1), (20, 7)], G_B, G_OUT)
    for box in [(9, 12, 12, 15), (18, 11, 21, 14), (11, 23, 14, 26), (19, 22, 22, 25)]:
        d.ellipse(box, fill=G_D)
    face(d, G_OUT, cheek=G_A)
    return im


# ---------- Terra (ground) ----------
def terra():
    im, d = canvas()
    poly(d, [(24, 26), (29, 23), (30, 28), (24, 29)], T_B, T_OUT)
    body_head(d, T_B, T_L, T_BELLY, T_OUT)
    ell(d, (6, 5, 11, 11), T_B, T_OUT)
    ell(d, (21, 5, 26, 11), T_B, T_OUT)
    ell(d, (7, 6, 10, 9), T_A)
    ell(d, (22, 6, 25, 9), T_A)
    for pts in [[(9, 8), (12, 7), (13, 11), (10, 12)], [(19, 8), (22, 7), (23, 11), (20, 12)],
                [(10, 20), (13, 19), (14, 23), (11, 24)], [(19, 19), (22, 19), (23, 23), (20, 24)]]:
        poly(d, pts, T_D, T_OUT)
    d.line([(10, 21), (12, 20)], fill=T_L)
    d.line([(20, 20), (21, 22)], fill=T_L)
    ell(d, (13, 16, 19, 20), T_A, T_OUT)
    d.point((15, 17), fill=T_OUT)
    d.point((17, 17), fill=T_OUT)
    d.line([(14, 19), (16, 20), (18, 19)], fill=T_OUT)
    face(d, T_OUT, cheek=T_L)
    return im


# ---------- Brisa (flying) ----------
def brisa():
    im, d = canvas()
    poly(d, [(23, 26), (29, 22), (31, 27), (27, 30)], V_L, V_OUT)
    d.line([(25, 26), (29, 24)], fill=V_D)
    body_head(d, V_B, V_L, V_BELLY, V_OUT)
    poly(d, [(5, 18), (10, 21), (7, 26), (2, 23)], V_L, V_OUT)
    poly(d, [(27, 18), (22, 21), (25, 26), (30, 23)], V_L, V_OUT)
    poly(d, [(12, 7), (10, 2), (14, 6)], V_L, V_OUT)
    poly(d, [(16, 6), (16, 1), (18, 6)], V_L, V_OUT)
    poly(d, [(20, 7), (22, 2), (18, 6)], V_L, V_OUT)
    poly(d, [(15, 16), (17, 16), (16, 18)], F_A, F_OUT)
    d.ellipse((10, 12, 14, 16), fill=BK)
    d.ellipse((18, 12, 22, 16), fill=BK)
    d.point((11, 13), fill=W)
    d.point((19, 13), fill=W)
    ell(d, (6, 15, 10, 19), V_A, V_OUT)
    ell(d, (22, 15, 26, 19), V_A, V_OUT)
    return im


# ---------- Zumbi (bug) ----------
def zumbi():
    im, d = canvas()
    ell(d, (23, 22, 30, 29), Z_B, Z_OUT)
    d.line([(24, 25), (29, 25)], fill=Z_D)
    d.line([(24, 27), (29, 27)], fill=Z_D)
    poly(d, [(29, 25), (31, 23), (31, 27)], Z_A, Z_OUT)
    body_head(d, Z_B, Z_L, Z_BELLY, Z_OUT)
    d.line([(12, 7), (9, 1)], fill=Z_A, width=2)
    d.line([(20, 7), (23, 1)], fill=Z_A, width=2)
    d.point((9, 1), fill=Z_D)
    d.point((23, 1), fill=Z_D)
    d.rectangle((9, 21, 23, 22), fill=Z_A)
    d.rectangle((10, 25, 22, 26), fill=Z_A)
    poly(d, [(5, 18), (10, 21), (6, 25), (3, 22)], Z_L, Z_OUT)
    poly(d, [(27, 18), (22, 21), (26, 25), (29, 22)], Z_L, Z_OUT)
    face(d, Z_OUT, cheek=Z_A)
    return im


CREATURES = {
    "rumi": (rumi, N_B, [(10, 12, 14, 16), (18, 12, 22, 16)], 15),
    "brasa": (brasa, F_B, [(10, 12, 14, 16), (18, 12, 22, 16)], 15),
    "marea": (marea, A_B, [(10, 12, 14, 16), (18, 12, 22, 16)], 15),
    "brota": (brota, G_B, [(10, 12, 14, 16), (18, 12, 22, 16)], 15),
    "terra": (terra, T_B, [(10, 12, 14, 16), (18, 12, 22, 16)], 15),
    "brisa": (brisa, V_B, [(10, 12, 14, 16), (18, 12, 22, 16)], 15),
    "zumbi": (zumbi, Z_B, [(10, 12, 14, 16), (18, 12, 22, 16)], 15),
}

base = os.path.dirname(os.path.abspath(__file__))
outdir = os.path.join(base, "criaturas_originales")
os.makedirs(outdir, exist_ok=True)


def blink(im, face_color, eyes, y_line):
    im2 = im.copy()
    d = ImageDraw.Draw(im2)
    for box in eyes:
        d.rectangle(box, fill=face_color)
    for box in eyes:
        d.line([(box[0], y_line), (box[2] - 1, y_line)], fill=BK)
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


for name, (fn, face_col, eyes, yline) in CREATURES.items():
    im = fn()
    im.save(os.path.join(outdir, name + ".png"))
    save_indexed(im, os.path.join(outdir, name + ".bmp"), 32)
    bl = blink(im, face_col, eyes, yline)
    sheet = Image.new("RGBA", (64, 32), T)
    sheet.alpha_composite(im, (0, 0))
    sheet.alpha_composite(bl, (32, 0))
    sheet.save(os.path.join(outdir, name + "_idle.png"))
    save_indexed(sheet, os.path.join(outdir, name + "_idle.bmp"), 32)
    print("creado", name)

# preview 4x2 con Voltín
order = ["rumi", "brasa", "marea", "brota", "terra", "brisa", "zumbi", "voltin"]
scale = 6
gap = 10
cols = 4
rows = 2
w = cols * 32 * scale + (cols - 1) * gap
h = rows * 32 * scale + (rows - 1) * gap
sheet = Image.new("RGBA", (w, h), (40, 40, 48, 255))
for i, name in enumerate(order):
    path = os.path.join(base, "criatura_original", "voltin.png") if name == "voltin" else os.path.join(outdir, name + ".png")
    im = Image.open(path).resize((32 * scale, 32 * scale), Image.NEAREST)
    x = (i % cols) * (32 * scale + gap)
    y = (i // cols) * (32 * scale + gap)
    sheet.alpha_composite(im, (x, y))
sheet.save(os.path.join(outdir, "_preview.png"))
print("preview", sheet.size)
