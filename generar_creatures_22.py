from PIL import Image
import json, os, shutil

base = os.path.dirname(os.path.abspath(__file__))
orig = os.path.join(base, "criaturas_originales")
evo = os.path.join(orig, "evoluciones")
out = os.path.join(orig, "creatures_22")
items = os.path.join(orig, "creatures_items")
os.makedirs(out, exist_ok=True)
os.makedirs(items, exist_ok=True)

ORDER = [
    ("rumi", "base"), ("rumion", "evo"), ("brasa", "base"), ("brason", "evo"), ("brasario", "evo"),
    ("marea", "base"), ("mareon", "evo"), ("mareasol", "evo"),
    ("brota", "base"), ("broton", "evo"), ("arboreo", "evo"),
    ("terra", "base"), ("terraton", "evo"),
    ("brisa", "base"), ("vendaval", "evo"), ("tempestad", "evo"),
    ("zumbi", "base"), ("enjambre", "evo"), ("aguijon", "evo"),
    ("voltin", "voltin"), ("voltazo", "evo"), ("voltan", "evo"),
]

MAGIC = (255, 0, 255)
PALETTE = [
    (42, 42, 50),      # contorno
    (248, 248, 240),   # blanco
    (250, 240, 200),   # crema
    (248, 208, 48),    # amarillo
    (240, 128, 48),    # naranja
    (180, 70, 30),     # naranja oscuro
    (216, 48, 48),     # rojo
    (120, 200, 80),    # verde
    (176, 232, 140),   # verde claro
    (74, 150, 50),     # verde oscuro
    (152, 216, 216),   # cian
    (104, 144, 240),   # azul
    (60, 90, 180),     # azul oscuro
    (184, 160, 56),    # ocre
    (216, 224, 48),    # verde amarillo
]


def src_path(name, kind):
    if kind == "voltin":
        return os.path.join(base, "criatura_original", "voltin.png")
    if kind == "base":
        return os.path.join(orig, name + ".png")
    return os.path.join(evo, name + ".png")


sheet = Image.new("RGBA", (704, 32), (0, 0, 0, 0))
for i, (name, kind) in enumerate(ORDER):
    sheet.alpha_composite(Image.open(src_path(name, kind)).convert("RGBA"), (i * 32, 0))


def dist(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2


def nearest(c):
    bi, bd = 1, 10 ** 9
    for i, p in enumerate(PALETTE, 1):
        dd = dist(c, p)
        if dd < bd:
            bd, bi = dd, i
    return bi


px = sheet.load()
idx = Image.new("P", (704, 32))
data = []
for y in range(32):
    for x in range(704):
        c = px[x, y]
        data.append(0 if c[3] == 0 else nearest(c))
idx.putdata(data)
flat = list(MAGIC)
for c in PALETTE:
    flat += list(c)
flat += [0, 0, 0] * (256 - 16)
idx.putpalette(flat)
idx.save(os.path.join(out, "creatures_22.bmp"), format="BMP")
with open(os.path.join(out, "creatures_22.json"), "w") as f:
    json.dump({"type": "sprite", "width": 32, "height": 32}, f, indent=4)

rgba = idx.convert("RGBA")
q = rgba.load()
for y in range(32):
    for x in range(704):
        if idx.getpixel((x, y)) == 0:
            q[x, y] = (0, 0, 0, 0)
rgba.save(os.path.join(out, "creatures_22.png"))

# preview 11x2
scale, gap = 3, 4
cols, rows = 11, 2
W = cols * 32 * scale + (cols - 1) * gap
H = rows * 32 * scale + (rows - 1) * gap
prev = Image.new("RGBA", (W, H), (40, 40, 48, 255))
for i, (name, kind) in enumerate(ORDER):
    im = Image.open(os.path.join(out, "creatures_22.png")).crop((i * 32, 0, i * 32 + 32, 32))
    im = im.resize((32 * scale, 32 * scale), Image.NEAREST)
    prev.alpha_composite(im, ((i % cols) * (32 * scale + gap), (i // cols) * (32 * scale + gap)))
prev.save(os.path.join(out, "_preview_creatures_22.png"))

# pack de 22 sprites separados
for name, kind in ORDER:
    src = src_path(name, kind)
    for ext in (".png", ".bmp", ".json"):
        s = os.path.splitext(src)[0] + ext
        if os.path.exists(s):
            shutil.copy2(s, os.path.join(items, name + ext))

includes = "\n".join(f'#include "bn_sprite_items_{name}.h"' for name, _ in ORDER)
cases_create = "\n".join(
    f'        case {i}: return bn::sprite_items::{name}.create_sprite(x, y);'
    for i, (name, _) in enumerate(ORDER)
)
cases_tiles = "\n".join(
    f'        case {i}: sprite.set_tiles(bn::sprite_items::{name}.tiles_item()); break;'
    for i, (name, _) in enumerate(ORDER)
)
header = f'''// Assets separados por forma (22 sprite_items).
// Copia creatures_items/*.bmp y *.json a farm-gba/graphics/.
#pragma once

#include "bn_sprite_ptr.h"
{includes}

namespace farm
{{

inline bn::sprite_ptr create_creature_sprite(int species, int x, int y)
{{
    switch(species)
    {{
{cases_create}
        default: return bn::sprite_items::rumi.create_sprite(x, y);
    }}
}}

inline void set_creature_tiles(bn::sprite_ptr& sprite, int species)
{{
    switch(species)
    {{
{cases_tiles}
        default: break;
    }}
}}

}} // namespace farm
'''
with open(os.path.join(items, "creature_assets.h"), "w", encoding="utf-8", newline="\n") as f:
    f.write(header)

print("hoja 22 y pack de items generados")
print("orden:", ", ".join(name for name, _ in ORDER))
