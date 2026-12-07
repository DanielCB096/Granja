from PIL import Image
import os

base = os.path.dirname(os.path.abspath(__file__))
orig = os.path.join(base, "criaturas_originales")
evo = os.path.join(orig, "evoluciones")
BG = (40, 40, 48, 255)


def path_for(name):
    if name == "voltin":
        return os.path.join(base, "criatura_original", "voltin.png")
    if name in ("rumi", "brasa", "marea", "brota", "terra", "brisa", "zumbi"):
        return os.path.join(orig, name + ".png")
    return os.path.join(evo, name + ".png")


pairs = [("rumi", "rumion"), ("brasa", "brason"), ("marea", "mareon"), ("brota", "broton"),
         ("terra", "terraton"), ("brisa", "vendaval"), ("zumbi", "enjambre"), ("voltin", "voltazo")]
scale, gap = 6, 10
# 2 pares por fila, 4 filas
w = 2 * (2 * 32 * scale + gap) + gap
h = 4 * (32 * scale + gap)
sheet = Image.new("RGBA", (w, h), BG)
for i, (b, e) in enumerate(pairs):
    x = (i % 2) * (2 * 32 * scale + gap)
    y = (i // 2) * (32 * scale + gap)
    sheet.alpha_composite(Image.open(path_for(b)).resize((32 * scale, 32 * scale), Image.NEAREST), (x, y))
    sheet.alpha_composite(Image.open(path_for(e)).resize((32 * scale, 32 * scale), Image.NEAREST), (x + 32 * scale, y))
sheet.save(os.path.join(evo, "_preview_evoluciones.png"))
print("preview evoluciones", sheet.size)

lines = [("brasa", "brason", "brasario"), ("marea", "mareon", "mareasol"),
         ("brota", "broton", "arboreo"), ("voltin", "voltazo", "voltan"),
         ("brisa", "vendaval", "tempestad"), ("zumbi", "enjambre", "aguijon"),
         ("rumi", "rumion", None), ("terra", "terraton", None)]
scale2, gap2 = 5, 8
cols, rows = 3, len(lines)
w = cols * 32 * scale2 + (cols - 1) * gap2
h = rows * 32 * scale2 + (rows - 1) * gap2
sheet = Image.new("RGBA", (w, h), BG)
for r, names in enumerate(lines):
    for c, name in enumerate(names):
        if not name:
            continue
        im = Image.open(path_for(name)).resize((32 * scale2, 32 * scale2), Image.NEAREST)
        sheet.alpha_composite(im, (c * (32 * scale2 + gap2), r * (32 * scale2 + gap2)))
sheet.save(os.path.join(evo, "_preview_lineas.png"))
print("preview lineas", sheet.size)
