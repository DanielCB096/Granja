"""Arte del oficio de minería.

Genera iconos de mineral (16x16), vetas y puestos de oficio (32x32) con la
misma paleta, tamaño y formato Butano que el resto de los recursos.

Salida:
  iconos/producto/{mineral_cobre,mineral_hierro,mineral_oro,piedra}.{bmp,json,png}
  props/{veta_cobre,veta_hierro,veta_oro,boca_mina,yunque,horno_fundicion}.{bmp,json,png}
  herramientas/martillo.{bmp,json,png}
  _preview_mineria.png
"""

from PIL import Image, ImageDraw
import json, os

T = (0, 0, 0, 0)
OUT = (36, 24, 20, 255)
ST0, ST1, ST2, ST3 = (70, 70, 80, 255), (115, 115, 125, 255), (160, 160, 170, 255), (200, 200, 210, 255)
B0, B1, B2 = (70, 45, 25, 255), (120, 80, 45, 255), (165, 120, 75, 255)
O0, O1, O2 = (140, 70, 20, 255), (210, 120, 35, 255), (240, 165, 70, 255)
GOLD, GOLD2 = (200, 150, 30, 255), (250, 205, 80, 255)
IRON, IRON2 = (120, 130, 150, 255), (185, 195, 210, 255)
R1, R2 = (190, 50, 45, 255), (230, 90, 70, 255)
Y1 = (240, 210, 70, 255)
MAGIC = (255, 0, 255)

BASE = os.path.dirname(os.path.abspath(__file__))
PRODUCTO = os.path.join(BASE, "iconos", "producto")
PROPS = os.path.join(BASE, "props")
HERRAMIENTAS = os.path.join(BASE, "herramientas")


def make(size):
    im = Image.new("RGBA", (size, size), T)
    return im, ImageDraw.Draw(im)


def ell(d, box, fill, outline=OUT):
    d.ellipse(box, fill=fill, outline=outline, width=1)


def poly(d, pts, fill, outline=OUT):
    d.polygon(pts, fill=fill, outline=outline)


def line(d, pts, fill, width=1):
    d.line(pts, fill=fill, width=width)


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


# ---------------- MINERALES 16x16 ----------------
def mineral(base, light, dark, esquirlas):
    im, d = make(16)
    poly(d, [(3, 12), (4, 6), (8, 3), (12, 5), (13, 11), (10, 14), (5, 14)], base)
    poly(d, [(5, 7), (8, 5), (10, 7), (9, 10), (6, 10)], light)
    line(d, [(5, 12), (9, 13)], dark)
    for x, y in esquirlas:
        d.point((x, y), fill=light)
    d.point((7, 8), fill=dark)
    return im


def piedra():
    im, d = make(16)
    poly(d, [(3, 12), (4, 6), (8, 3), (12, 5), (13, 11), (10, 14), (5, 14)], ST1)
    poly(d, [(5, 7), (8, 5), (10, 7), (9, 10), (6, 10)], ST2)
    line(d, [(5, 12), (9, 13)], ST0)
    d.point((7, 8), fill=ST0)
    return im


# ---------------- VETAS 32x32 ----------------
def veta(ore, ore_light, ore_dark):
    im, d = make(32)
    poly(d, [(5, 28), (4, 20), (9, 14), (16, 11), (24, 15), (28, 23), (27, 28)], ST1)
    poly(d, [(9, 17), (16, 13), (21, 17), (18, 21)], ST2)
    line(d, [(8, 22), (14, 24), (20, 22)], ST0)
    line(d, [(20, 18), (23, 24)], ST0)
    line(d, [(11, 18), (14, 16), (17, 18), (20, 16), (22, 19)], ore, width=2)
    line(d, [(12, 21), (15, 20)], ore_dark, width=2)
    for x, y in ((13, 14), (18, 15), (22, 17), (10, 20), (16, 19)):
        d.point((x, y), fill=ore_light)
    d.point((14, 17), fill=ore_light)
    d.point((21, 21), fill=ore_dark)
    return im


# ---------------- PROPS DE OFICIO 32x32 ----------------
def boca_mina():
    im, d = make(32)
    poly(d, [(3, 29), (3, 10), (10, 4), (22, 4), (29, 10), (29, 29)], ST1)
    line(d, [(6, 12), (13, 7), (20, 7), (26, 12)], ST2)
    line(d, [(5, 18), (8, 16)], ST0)
    line(d, [(27, 20), (24, 17)], ST0)
    ell(d, (8, 11, 24, 30), (24, 20, 18, 255))
    ell(d, (10, 14, 22, 29), (16, 13, 12, 255), outline=(16, 13, 12, 255))
    d.rectangle((6, 9, 25, 11), fill=B1, outline=B0)
    d.rectangle((7, 11, 9, 30), fill=B1, outline=B0)
    d.rectangle((22, 11, 24, 30), fill=B1, outline=B0)
    line(d, [(8, 12), (8, 29)], B2)
    line(d, [(23, 12), (23, 29)], B2)
    return im


def yunque():
    im, d = make(32)
    # tajo de madera
    d.rectangle((11, 24, 21, 30), fill=B1, outline=B0)
    line(d, [(13, 25), (13, 29)], B2)
    line(d, [(19, 25), (19, 29)], B0)
    # cuerpo del yunque: base, cintura y mesa ancha con cuerno
    d.rectangle((10, 20, 22, 24), fill=ST1, outline=OUT)
    poly(d, [(12, 15), (20, 15), (22, 20), (10, 20)], ST1)
    poly(d, [(5, 10), (27, 10), (27, 15), (5, 15)], ST1)
    poly(d, [(5, 10), (1, 12), (5, 14)], ST1)
    line(d, [(6, 11), (26, 11)], ST2)
    d.point((9, 14), fill=ST2)
    d.point((18, 18), fill=ST0)
    d.point((14, 21), fill=ST0)
    return im


def horno_fundicion():
    im, d = make(32)
    d.rectangle((5, 9, 26, 30), fill=ST1, outline=OUT)
    line(d, [(5, 14), (26, 14)], ST0)
    line(d, [(5, 22), (26, 22)], ST0)
    d.point((9, 12), fill=ST2)
    d.point((20, 18), fill=ST2)
    d.point((16, 26), fill=ST2)
    ell(d, (10, 16, 21, 29), (28, 20, 18, 255))
    ell(d, (12, 23, 19, 29), R1, outline=OUT)
    d.ellipse((13, 25, 18, 29), fill=Y1)
    d.point((16, 27), fill=R2)
    d.rectangle((12, 3, 19, 8), fill=ST1, outline=OUT)
    d.rectangle((13, 4, 18, 7), fill=(60, 50, 50, 255), outline=ST0)
    d.rectangle((4, 7, 27, 10), fill=ST2, outline=OUT)
    return im


def martillo():
    im, d = make(16)
    line(d, [(5, 13), (9, 8)], B1, width=2)
    d.rectangle((9, 3, 14, 7), fill=ST1, outline=OUT)
    line(d, [(10, 4), (13, 4)], ST2)
    d.point((13, 6), fill=ST0)
    return im


MINERALES = {
    "mineral_cobre": lambda: mineral(O1, O2, O0, [(6, 9), (10, 8), (8, 11)]),
    "mineral_hierro": lambda: mineral(IRON, IRON2, ST0, [(6, 9), (10, 8), (8, 11)]),
    "mineral_oro": lambda: mineral(GOLD, GOLD2, O0, [(6, 9), (10, 8), (8, 11)]),
    "piedra": piedra,
}

VETAS = {
    "veta_cobre": lambda: veta(O1, O2, O0),
    "veta_hierro": lambda: veta(IRON, IRON2, ST0),
    "veta_oro": lambda: veta(GOLD, GOLD2, O0),
}

PUESTOS = {
    "boca_mina": boca_mina,
    "yunque": yunque,
    "horno_fundicion": horno_fundicion,
}

HERRAMIENTAS_NUEVAS = {
    "martillo": martillo,
}


def exportar(grupo, carpeta, tamano):
    os.makedirs(carpeta, exist_ok=True)
    for nombre, fn in grupo.items():
        im = fn()
        im.save(os.path.join(carpeta, nombre + ".png"))
        save_bmp(im, os.path.join(carpeta, nombre + ".bmp"), tamano)
        print("creado", nombre)


exportar(MINERALES, PRODUCTO, 16)
exportar(VETAS, PROPS, 32)
exportar(PUESTOS, PROPS, 32)
exportar(HERRAMIENTAS_NUEVAS, HERRAMIENTAS, 16)

# Vista ampliada de todo el paquete
piezas = (
    [(PRODUCTO, n, 16) for n in MINERALES]
    + [(PROPS, n, 32) for n in VETAS]
    + [(PROPS, n, 32) for n in PUESTOS]
    + [(HERRAMIENTAS, n, 16) for n in HERRAMIENTAS_NUEVAS]
)
escala = 4
ancho = sum(p[2] * escala for p in piezas) + 8 * (len(piezas) - 1)
alto = 32 * escala
hoja = Image.new("RGBA", (ancho, alto), (40, 40, 48, 255))
x = 0
for carpeta, nombre, tamano in piezas:
    im = Image.open(os.path.join(carpeta, nombre + ".png")).resize((tamano * escala, tamano * escala), Image.NEAREST)
    hoja.alpha_composite(im, (x, alto - tamano * escala))
    x += tamano * escala + 8
hoja.save(os.path.join(BASE, "_preview_mineria.png"))
print("preview", hoja.size)
