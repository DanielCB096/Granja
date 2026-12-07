from PIL import Image, ImageDraw, ImageFont
import json, os

T = (0, 0, 0, 0)
PANEL = (30, 30, 36, 255)
PANEL_LINE = (62, 62, 74, 255)
WHITE = (240, 240, 245, 255)
GRAY = (160, 160, 172, 255)

TYPES = [
    dict(id="normal", es="Normal", en="Normal", job="none",
         base="#A8A878", light="#D0CDA0", dark="#6E6E50", accent="#F8F8F8",
         motif="bandas y puntos", placement="lomo y mejillas", ears="redondas", tail="simple", example="Rumi"),
    dict(id="fire", es="Fuego", en="Fire", job="cook",
         base="#F08030", light="#FFBE5A", dark="#B4461E", accent="#FADC50",
         motif="llama", placement="cola y vientre", ears="puntiagudas", tail="llama", example="Brasa"),
    dict(id="water", es="Agua", en="Water", job="waterer",
         base="#6890F0", light="#A0C8FF", dark="#3C5AB4", accent="#98D8D8",
         motif="ola y gota", placement="cola y aletas", ears="aletas", tail="aleta", example="Marea"),
    dict(id="electric", es="Eléctrico", en="Electric", job="electrician",
         base="#F8B010", light="#FFE15A", dark="#C87814", accent="#3C6EC8",
         motif="rayo y enchufe", placement="mejillas y cola", ears="cortas", tail="enchufe", example="Voltín"),
    dict(id="grass", es="Planta", en="Grass", job="farmer",
         base="#78C850", light="#B0E88C", dark="#4A9632", accent="#F8D030",
         motif="hoja y bulbo", placement="cabeza y lomo", ears="hoja", tail="hoja", example="Brota"),
    dict(id="ground", es="Tierra", en="Ground", job="builder",
         base="#B8A038", light="#DCC86E", dark="#786828", accent="#A0522D",
         motif="grietas y placas", placement="lomo y patas", ears="romas", tail="gruesa", example="Terra"),
    dict(id="flying", es="Volador", en="Flying", job="none",
         base="#98D8D8", light="#D2F5F5", dark="#5AA0AA", accent="#F8F8F8",
         motif="pluma y viento", placement="alas y cola", ears="pluma", tail="pluma", example="Brisa"),
    dict(id="bug", es="Bicho", en="Bug", job="farmer",
         base="#D8E030", light="#F5FA8C", dark="#96A01E", accent="#A07030",
         motif="segmentos y caparazón", placement="lomo y antenas", ears="antenas", tail="segmentos", example="Zumbi"),
]

base = os.path.dirname(os.path.abspath(__file__))
outdir = os.path.join(base, "diseno")
os.makedirs(outdir, exist_ok=True)


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def font(size):
    for p in (r"C:\Windows\Fonts\consola.ttf", r"C:\Windows\Fonts\arial.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


f14 = font(14)
f11 = font(11)
f12 = font(12)
f10 = font(10)


def motif(name, base_c, light_c, dark_c, accent_c):
    im = Image.new("RGBA", (24, 24), T)
    d = ImageDraw.Draw(im)
    if name == "normal":
        d.rectangle((4, 7, 20, 10), fill=base_c)
        d.rectangle((4, 13, 20, 16), fill=light_c)
        d.rectangle((8, 4, 10, 6), fill=accent_c)
    elif name == "fire":
        d.polygon([(12, 2), (17, 9), (14, 9), (19, 15), (12, 22), (7, 15), (10, 12), (6, 9)], fill=base_c)
        d.polygon([(12, 9), (15, 14), (12, 19), (9, 14)], fill=accent_c)
    elif name == "water":
        d.polygon([(12, 3), (19, 13), (18, 18), (12, 22), (6, 18), (5, 13)], fill=base_c)
        d.ellipse((9, 12, 13, 17), fill=light_c)
    elif name == "electric":
        d.polygon([(13, 2), (6, 12), (11, 12), (9, 22), (18, 10), (13, 10)], fill=base_c)
        d.polygon([(12, 5), (9, 11), (12, 11), (11, 17)], fill=accent_c)
    elif name == "grass":
        d.polygon([(12, 3), (20, 10), (18, 19), (12, 22), (6, 19), (4, 10)], fill=base_c)
        d.line([(12, 5), (12, 21)], fill=dark_c)
        d.line([(12, 12), (18, 9)], fill=dark_c)
        d.line([(12, 15), (7, 13)], fill=dark_c)
    elif name == "ground":
        d.polygon([(3, 21), (8, 8), (12, 14), (16, 7), (21, 21)], fill=base_c)
        d.line([(8, 9), (10, 15), (8, 18)], fill=dark_c)
        d.line([(16, 8), (15, 14), (18, 18)], fill=light_c)
    elif name == "flying":
        d.polygon([(18, 2), (21, 9), (13, 21), (6, 22), (10, 14), (8, 8)], fill=light_c)
        d.line([(18, 4), (11, 19)], fill=dark_c)
    elif name == "bug":
        d.ellipse((6, 6, 18, 19), fill=base_c)
        d.line([(6, 10), (18, 10)], fill=dark_c)
        d.line([(6, 14), (18, 14)], fill=dark_c)
        d.line([(9, 5), (6, 1)], fill=accent_c)
        d.line([(15, 5), (18, 1)], fill=accent_c)
        d.ellipse((10, 8, 14, 12), fill=accent_c)
    return im


# ---------- tipos.json ----------
data = {
    "version": 1,
    "canvas": {"width": 32, "height": 32, "palette_max": 16, "transparent_index": 0, "transparent": "#FF00FF"},
    "palette_roles": ["base", "light", "dark", "accent", "belly", "pattern", "eye", "outline"],
    "rules": [
        "Base = color dominante del tipo; light = luces/vientre; dark = sombra; accent = patrones y detalles.",
        "Maximo 15 colores + magenta (indice 0).",
        "Contorno de 1 px, mas oscuro que la base; sin antialiasing.",
        "Cabeza grande (12-16 px), ojos 3x4 con brillo, patas en y28-31, cola a la derecha.",
        "Maximo 2 patrones; no cubrir ojos, boca ni contorno.",
        "La silueta debe leerse a 1x; el tipo se comunica con acento + motivo + oficio.",
        "Variantes de cuerpo permitidas si se mantienen acento, motivo y oficio del tipo.",
        "No copiar siluetas, paletas ni marcas de Pokemon existentes.",
    ],
    "jobs": {"none": "Sin oficio", "electrician": "Electricista", "farmer": "Granjero", "waterer": "Regador", "cook": "Cocinero", "builder": "Constructor"},
    "types": [
        {**{k: t[k] for k in ("id", "es", "en", "job", "motif", "placement", "ears", "tail", "example")},
         "colors": {"base": t["base"], "light": t["light"], "dark": t["dark"], "accent": t["accent"], "outline": "#2A2A32"},
         "prompt_hint": f"Criatura original tipo {t['en']}, cuerpo {t['base']}, motivo {t['motif']}, cola {t['tail']}, oficio {t['job']}."}
        for t in TYPES
    ],
}
with open(os.path.join(outdir, "tipos.json"), "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

# ---------- preview de tipos ----------
pw, ph = 190, 170
gap = 12
cols, rows = 4, 2
W = cols * pw + (cols - 1) * gap
H = rows * ph + (rows - 1) * gap
chart = Image.new("RGBA", (W, H), (22, 22, 26, 255))
cd = ImageDraw.Draw(chart)
for i, t in enumerate(TYPES):
    x = (i % cols) * (pw + gap)
    y = (i // cols) * (ph + gap)
    cd.rounded_rectangle((x, y, x + pw - 1, y + ph - 1), radius=6, fill=PANEL, outline=PANEL_LINE)
    cd.text((x + 8, y + 6), f"{t['es']} / {t['en']}", font=f14, fill=WHITE)
    mtxt = "segmentos" if t["id"] == "bug" else t["motif"]
    cd.text((x + 8, y + 24), f"{t['job']} · {mtxt}", font=f10, fill=GRAY)
    sw = [t["base"], t["light"], t["dark"], t["accent"]]
    for j, hx in enumerate(sw):
        sx = x + 28 + j * 32
        cd.rectangle((sx, y + 42, sx + 26, y + 68), fill=rgb(hx), outline=(20, 20, 24))
    ic = motif({"bandas y puntos": "normal", "llama": "fire", "ola y gota": "water",
                "rayo y enchufe": "electric", "hoja y bulbo": "grass",
                "grietas y placas": "ground", "pluma y viento": "flying",
                "segmentos y caparazón": "bug"}[t["motif"]],
               rgb(t["base"]), rgb(t["light"]), rgb(t["dark"]), rgb(t["accent"])).resize((48, 48), Image.NEAREST)
    chart.alpha_composite(ic, (x + 71, y + 80))
    cd.text((x + 8, y + 138), f"ej: {t['example']}", font=f11, fill=GRAY)
chart.save(os.path.join(outdir, "_preview_tipos.png"))

# ---------- plantilla 32x32 ----------
scale = 10
TS = 32 * scale
pad = 24
legend_h = 92
tpl = Image.new("RGBA", (max(TS + pad * 2, 500), TS + pad * 2 + legend_h), (24, 24, 28, 255))
td = ImageDraw.Draw(tpl)
ox, oy = pad, pad
# fondo
td.rectangle((ox, oy, ox + TS, oy + TS), fill=(38, 38, 46, 255))
# rejilla 1px
for i in range(33):
    c = (70, 70, 82, 255) if i % 8 == 0 else (52, 52, 62, 255)
    td.line([(ox + i * scale, oy), (ox + i * scale, oy + TS)], fill=c)
    td.line([(ox, oy + i * scale), (ox + TS, oy + i * scale)], fill=c)
# zonas guia
td.rectangle((ox + scale, oy + scale, ox + TS - scale, oy + TS - scale), outline=(90, 90, 110, 255))
td.ellipse((ox + 8 * scale, oy + 4 * scale, ox + 24 * scale, oy + 20 * scale), outline=(255, 120, 120, 255))
td.ellipse((ox + 8 * scale, oy + 16 * scale, ox + 24 * scale, oy + 30 * scale), outline=(120, 200, 255, 255))
for ex in (12, 20):
    td.rectangle((ox + ex * scale, oy + 13 * scale, ox + (ex + 3) * scale, oy + 17 * scale), outline=(255, 230, 120, 255))
td.line([(ox + 4 * scale, oy + 28 * scale), (ox + 28 * scale, oy + 28 * scale)], fill=(160, 255, 160, 255))
# leyenda
ly = oy + TS + 22
td.text((ox, ly), "Plantilla 32x32 · cabeza 12-16 px · ojos 3x4", font=f12, fill=WHITE)
td.text((ox, ly + 20), "patas y28-31 · cola a la derecha · contorno 1 px", font=f12, fill=GRAY)
td.text((ox, ly + 40), "max. 15 colores + magenta #FF00FF · sin antialiasing", font=f12, fill=GRAY)
tpl.save(os.path.join(outdir, "plantilla_32x32.png"))

print("tipos.json, _preview_tipos.png y plantilla_32x32.png generados")
