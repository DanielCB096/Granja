from PIL import Image, ImageDraw
import json, os

BG = (40, 40, 48, 255)
W = (255, 255, 255, 255)
Y = (250, 220, 90, 255)

base_dir = os.path.dirname(os.path.abspath(__file__))
outdir = os.path.join(base_dir, "criaturas_originales", "evolucion_anim")
os.makedirs(outdir, exist_ok=True)

PAIRS = [
    ("rumi", "rumion", 2), ("brasa", "brason", 2), ("marea", "mareon", 2), ("brota", "broton", 2),
    ("terra", "terraton", 2), ("brisa", "vendaval", 2), ("zumbi", "enjambre", 2), ("voltin", "voltazo", 2),
    ("brason", "brasario", 3), ("mareon", "mareasol", 3), ("broton", "arboreo", 3), ("voltazo", "voltan", 3),
    ("vendaval", "tempestad", 3), ("enjambre", "aguijon", 3),
]


def path_for(name):
    if name == "voltin":
        return os.path.join(base_dir, "criatura_original", "voltin.png")
    if name in ("rumi", "brasa", "marea", "brota", "terra", "brisa", "zumbi"):
        return os.path.join(base_dir, "criaturas_originales", name + ".png")
    return os.path.join(base_dir, "criaturas_originales", "evoluciones", name + ".png")


def on_bg(im):
    out = Image.new("RGBA", (32, 32), BG)
    out.alpha_composite(im.convert("RGBA"))
    return out


def flash(im, alpha):
    white = Image.new("RGBA", (32, 32), (255, 255, 255, int(255 * alpha)))
    return Image.alpha_composite(im.convert("RGBA"), white)


def silhouette(im):
    mask = im.convert("RGBA").getchannel("A")
    out = Image.new("RGBA", (32, 32), (255, 255, 255, 0))
    out.putalpha(mask)
    return out


def sparkle(im):
    out = im.copy()
    d = ImageDraw.Draw(out)
    for x, y in ((4, 6), (27, 9), (6, 25), (26, 24)):
        d.line([(x - 1, y), (x + 1, y)], fill=W)
        d.line([(x, y - 1), (x, y + 1)], fill=W)
        d.point((x, y), fill=Y)
    return out


spec = {
    "version": 1,
    "flash_color": "#FFFFFF",
    "background": "#282830",
    "shake_px": 1,
    "frame_ms": [140, 130, 100, 90, 110, 100, 160, 320],
    "sequence": ["base", "flash_60", "base_silhouette", "white", "evo_silhouette", "flash_60", "evo", "sparkle"],
    "pairs": [],
}

for frm, to, stage in PAIRS:
    base_img = Image.open(path_for(frm)).convert("RGBA")
    evo_img = Image.open(path_for(to)).convert("RGBA")

    frames = [
        on_bg(base_img),
        on_bg(flash(base_img, 0.60)),
        on_bg(silhouette(base_img)),
        Image.new("RGBA", (32, 32), (255, 255, 255, 255)),
        on_bg(silhouette(evo_img)),
        on_bg(flash(evo_img, 0.60)),
        on_bg(evo_img),
        on_bg(sparkle(evo_img)),
    ]

    name = f"{frm}_to_{to}"
    gif_path = os.path.join(outdir, name + ".gif")
    frames[0].save(gif_path, save_all=True, append_images=frames[1:],
                   duration=spec["frame_ms"], loop=0, disposal=2)

    strip = Image.new("RGBA", (8 * 32, 32), BG)
    for i, fr in enumerate(frames):
        strip.alpha_composite(fr, (i * 32, 0))
    strip.save(os.path.join(outdir, name + "_frames.png"))

    spec["pairs"].append({
        "from": frm, "to": to, "stage": stage,
        "gif": f"{name}.gif",
        "frames": f"{name}_frames.png",
    })
    print("anim", name)

with open(os.path.join(outdir, "evolucion_anim.json"), "w", encoding="utf-8") as f:
    json.dump(spec, f, ensure_ascii=False, indent=2)

# preview de una secuencia
strip = Image.open(os.path.join(outdir, "voltin_to_voltazo_frames.png")).resize((8 * 32 * 4, 32 * 4), Image.NEAREST)
strip.save(os.path.join(outdir, "_preview_animacion.png"))
print("preview", strip.size)
