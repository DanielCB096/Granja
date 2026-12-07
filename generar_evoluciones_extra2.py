from PIL import Image, ImageDraw
import json, os

T = (0, 0, 0, 0)
W = (255, 255, 255, 255)
BK = (40, 40, 48, 255)
MAGIC = (255, 0, 255)

F_A, F_OUT = (250, 220, 80, 255), (122, 48, 16, 255)
V_B, V_L, V_D, V_A, V_BELLY, V_OUT = (152, 216, 216, 255), (210, 245, 245, 255), (90, 160, 170, 255), (72, 140, 220, 255), (248, 255, 255, 255), (46, 90, 96, 255)
Z_B, Z_L, Z_D, Z_A, Z_BELLY, Z_OUT = (216, 224, 48, 255), (245, 250, 140, 255), (150, 160, 30, 255), (160, 112, 48, 255), (248, 240, 192, 255), (74, 80, 16, 255)
LANCE = (225, 225, 235, 255)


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


def tempestad():
    im, d = canvas()
    # cola de plumas
    poly(d, [(24, 24), (31, 18), (31, 30), (26, 31)], V_L, V_OUT)
    poly(d, [(25, 22), (30, 13), (31, 23)], V_B, V_OUT)
    d.line([(26, 24), (30, 19)], fill=V_D)
    big_body(d, V_B, V_L, V_BELLY, V_OUT)
    # alas grandes
    poly(d, [(6, 15), (0, 7), (2, 22), (9, 26)], V_L, V_OUT)
    poly(d, [(26, 15), (32, 7), (30, 22), (23, 26)], V_L, V_OUT)
    for pts in [[(2, 12), (7, 18)], [(2, 17), (8, 22)], [(30, 12), (25, 18)], [(30, 17), (24, 22)]]:
        d.line(pts, fill=V_D)
    # cresta larga
    poly(d, [(12, 6), (8, 0), (15, 4)], V_L, V_OUT)
    poly(d, [(16, 5), (16, 0), (18, 5)], V_L, V_OUT)
    poly(d, [(20, 6), (24, 0), (18, 5)], V_L, V_OUT)
    # pico
    poly(d, [(14, 16), (18, 16), (16, 20)], F_A, F_OUT)
    d.ellipse((10, 12, 15, 17), fill=BK)
    d.ellipse((17, 12, 22, 17), fill=BK)
    d.point((11, 13), fill=W)
    d.point((18, 13), fill=W)
    ell(d, (5, 15, 9, 20), V_A, V_OUT)
    ell(d, (23, 15, 27, 20), V_A, V_OUT)
    # viento
    d.arc((0, 9, 6, 17), 270, 90, fill=V_A)
    d.arc((26, 9, 32, 17), 90, 270, fill=V_A)
    return im


def aguijon():
    im, d = canvas()
    # abdomen grande
    ell(d, (22, 18, 31, 29), Z_B, Z_OUT)
    for y in (21, 24, 27):
        d.line([(23, y), (30, y)], fill=Z_D)
    poly(d, [(30, 24), (31, 21), (31, 28)], Z_A, Z_OUT)
    big_body(d, Z_B, Z_L, Z_BELLY, Z_OUT)
    # alas dobles
    poly(d, [(4, 15), (10, 19), (5, 24), (0, 20)], Z_L, Z_OUT)
    poly(d, [(28, 15), (22, 19), (27, 24), (32, 20)], Z_L, Z_OUT)
    poly(d, [(6, 11), (11, 15), (6, 19), (1, 15)], Z_L, Z_OUT)
    poly(d, [(26, 11), (21, 15), (26, 19), (31, 15)], Z_L, Z_OUT)
    # lanzas
    poly(d, [(5, 21), (0, 13), (3, 13), (8, 21)], LANCE, Z_OUT)
    poly(d, [(27, 21), (32, 13), (29, 13), (24, 21)], LANCE, Z_OUT)
    # antenas
    d.line([(12, 6), (8, 0)], fill=Z_A, width=2)
    d.line([(20, 6), (24, 0)], fill=Z_A, width=2)
    d.point((8, 0), fill=Z_D)
    d.point((24, 0), fill=Z_D)
    # ojos y cara
    d.ellipse((10, 12, 15, 17), fill=BK)
    d.ellipse((17, 12, 22, 17), fill=BK)
    d.point((11, 13), fill=W)
    d.point((18, 13), fill=W)
    ell(d, (5, 15, 9, 20), Z_A, Z_OUT)
    ell(d, (23, 15, 27, 20), Z_A, Z_OUT)
    # ceño agresivo
    d.line([(9, 10), (14, 11)], fill=Z_D)
    d.line([(23, 10), (18, 11)], fill=Z_D)
    d.line([(13, 20), (16, 21), (19, 20)], fill=Z_OUT)
    return im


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


EXTRA = {
    "tempestad": (tempestad, V_B, "Tempestad", "Tempest", "flying", "none", "vendaval", 11,
                  "Pidgeot: cresta larga, alas amplias y plumas de cola"),
    "aguijon": (aguijon, Z_B, "Aguijón", "Sting", "bug", "farmer", "enjambre", 12,
                "Beedrill: lanzas y aguijón grandes, alas dobles"),
}

new_entries = []
for name, (fn, face, es, en, typ, job, frm, days, insp) in EXTRA.items():
    im = fn()
    im.save(os.path.join(outdir, name + ".png"))
    save_indexed(im, os.path.join(outdir, name + ".bmp"), 32)
    bl = blink(im, face)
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
        "inspiration": insp,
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

# preview de las dos nuevas
sheet = Image.new("RGBA", (2 * 32 * 6 + 10, 32 * 6), (40, 40, 48, 255))
for i, name in enumerate(("tempestad", "aguijon")):
    im = Image.open(os.path.join(outdir, name + ".png")).resize((32 * 6, 32 * 6), Image.NEAREST)
    sheet.alpha_composite(im, (i * (32 * 6 + 10), 0))
sheet.save(os.path.join(outdir, "_preview_extra.png"))
print("preview extra", sheet.size)
