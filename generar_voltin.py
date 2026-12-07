from PIL import Image, ImageDraw
import json, os

T = (0, 0, 0, 0)
BODY = (110, 205, 195, 255)
LIGHT = (170, 235, 225, 255)
DARK = (70, 160, 155, 255)
CREAM = (250, 240, 200, 255)
ORANGE = (245, 150, 70, 255)
BLUE = (60, 110, 200, 255)
BLUE_L = (120, 170, 240, 255)
GRAY = (90, 90, 100, 255)
OUT = (40, 70, 70, 255)
BK = (35, 35, 40, 255)
W = (255, 255, 255, 255)
YEL = (250, 220, 90, 255)
MAGIC = (255, 0, 255)


def canvas():
    im = Image.new("RGBA", (32, 32), T)
    return im, ImageDraw.Draw(im)


def ell(d, box, fill, outline=None):
    d.ellipse(box, fill=fill, outline=outline, width=1)


def poly(d, pts, fill, outline=None):
    d.polygon(pts, fill=fill, outline=outline)


def voltin():
    im, d = canvas()
    # cola: cable + enchufe
    d.line([(24, 25), (27, 22), (28, 18)], fill=GRAY, width=2)
    d.rectangle((26, 14, 30, 18), fill=BLUE, outline=OUT)
    d.line([(27, 14), (27, 11)], fill=GRAY)
    d.line([(29, 14), (29, 11)], fill=GRAY)
    d.point((27, 10), fill=YEL)
    d.point((29, 10), fill=YEL)

    # patas
    ell(d, (10, 28, 15, 31), BODY, OUT)
    ell(d, (18, 28, 23, 31), BODY, OUT)
    d.point((12, 30), fill=CREAM)
    d.point((21, 30), fill=CREAM)

    # cuerpo
    ell(d, (8, 16, 24, 30), BODY, OUT)
    d.ellipse((12, 20, 20, 28), fill=CREAM)
    d.ellipse((15, 23, 17, 25), fill=ORANGE, outline=OUT)

    # brazos
    ell(d, (5, 20, 9, 24), BODY, OUT)
    ell(d, (23, 20, 27, 24), BODY, OUT)

    # cabeza
    ell(d, (7, 6, 25, 21), BODY, OUT)
    d.ellipse((9, 8, 17, 14), fill=LIGHT)

    # orejas cortas con interior naranja
    ell(d, (5, 3, 11, 10), BODY, OUT)
    ell(d, (21, 3, 27, 10), BODY, OUT)
    ell(d, (7, 4, 9, 7), ORANGE)
    ell(d, (23, 4, 25, 7), ORANGE)

    # ojos
    d.ellipse((10, 12, 14, 16), fill=BK)
    d.ellipse((18, 12, 22, 16), fill=BK)
    d.point((11, 13), fill=W)
    d.point((19, 13), fill=W)

    # mejillas en rombo azul
    poly(d, [(6, 15), (8, 13), (10, 15), (8, 17)], BLUE, OUT)
    poly(d, [(22, 15), (24, 13), (26, 15), (24, 17)], BLUE, OUT)
    d.point((8, 15), fill=BLUE_L)
    d.point((24, 15), fill=BLUE_L)

    # morro
    d.point((15, 16), fill=BK)
    d.point((16, 16), fill=BK)
    d.line([(13, 19), (16, 20), (19, 19)], fill=OUT)
    return im


def blink():
    im = voltin()
    d = ImageDraw.Draw(im)
    d.ellipse((10, 12, 14, 16), fill=BODY)
    d.ellipse((18, 12, 22, 16), fill=BODY)
    d.line([(10, 14), (14, 14)], fill=BK)
    d.line([(18, 14), (22, 14)], fill=BK)
    return im


base = os.path.dirname(os.path.abspath(__file__))
outdir = os.path.join(base, "criatura_original")
os.makedirs(outdir, exist_ok=True)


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


im = voltin()
im.save(os.path.join(outdir, "voltin.png"))
save_indexed(im, os.path.join(outdir, "voltin.bmp"), 32)

bl = blink()
sheet = Image.new("RGBA", (64, 32), T)
sheet.alpha_composite(im, (0, 0))
sheet.alpha_composite(bl, (32, 0))
sheet.save(os.path.join(outdir, "voltin_idle.png"))
save_indexed(sheet, os.path.join(outdir, "voltin_idle.bmp"), 32)

prev = Image.new("RGBA", (64 * 8, 32 * 8), (40, 40, 48, 255))
prev.alpha_composite(sheet.resize((64 * 8, 32 * 8), Image.NEAREST), (0, 0))
prev.save(os.path.join(outdir, "_preview.png"))
print("Voltin listo", prev.size)
