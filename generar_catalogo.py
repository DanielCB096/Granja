import json, os

base = os.path.dirname(os.path.abspath(__file__))

# id, nombre, horas, rendimiento, precio venta producto, precio compra semilla, horas rebrote, tier, categoria, descripcion
DATA = [
    ("lechuga",   "Lechuga",   12, 2, 10,  4, None, 1, "verdura", "Hojas tiernas y de crecimiento rápido."),
    ("zanahoria", "Zanahoria", 16, 2, 12,  5, None, 1, "verdura", "Raíz dulce y crujiente."),
    ("patata",    "Patata",    20, 3, 14,  7, None, 1, "verdura", "Tubérculo resistente; da varias por planta."),
    ("cebolla",   "Cebolla",   24, 2, 18,  8, None, 1, "verdura", "Bulbo aromático de cultivo sencillo."),
    ("tomate",    "Tomate",    28, 3, 22, 10,   18, 2, "verdura", "Jugoso y productivo; vuelve a dar tras la cosecha."),
    ("maiz",      "Maíz",      36, 3, 24, 11, None, 2, "verdura", "Grano dorado de ciclo medio."),
    ("fresa",     "Fresa",     32, 3, 26, 12,   20, 2, "fruta",   "Dulce y delicada; regresa cada pocos días."),
    ("calabacin", "Calabacín", 30, 3, 28, 13,   20, 2, "verdura", "Alargado y muy productivo."),
    ("pimiento",  "Pimiento",  36, 3, 30, 14,   24, 3, "verdura", "Crujiente y colorido."),
    ("chile",     "Chile",     38, 3, 32, 15,   24, 3, "verdura", "Picante; sigue produciendo tras cosechar."),
    ("berenjena", "Berenjena", 40, 2, 36, 16,   28, 3, "verdura", "Fruto morado de ciclo largo."),
    ("calabaza",  "Calabaza",  48, 2, 45, 20, None, 4, "verdura", "Grande y valiosa; dos frutos por planta."),
    ("sandia",    "Sandía",    56, 2, 55, 25, None, 4, "fruta",   "Fruta grande de verano."),
    ("uva",       "Uva",       60, 3, 45, 24,   30, 4, "fruta",   "Racimo dulce; produce varias veces."),
]

stage_names = ["brote", "joven", "maduro", "cosecha"]
crops = []
errors = []

for cid, name, hours, yld, sell, seed_buy, regrow, tier, cat, desc in DATA:
    stage_hours = [0, round(hours / 3), round(2 * hours / 3), hours]
    crop = {
        "id": cid,
        "name": name,
        "tier": tier,
        "category": cat,
        "description": desc,
        "seed": {
            "id": f"semilla_{cid}",
            "name": f"Semilla de {name.lower()}",
            "buy": seed_buy,
            "sell": max(1, seed_buy // 2),
            "icon": f"iconos/semilla/{cid}.bmp",
        },
        "product": {
            "id": cid,
            "name": name,
            "sell": sell,
            "icon": f"iconos/producto/{cid}.bmp",
        },
        "growth": {
            "hours": hours,
            "stage_hours": stage_hours,
            "stages": 4,
            "stage_names": stage_names,
            "yield": yld,
            "regrow_hours": regrow,
        },
        "sprite": f"cultivos/{cid}.bmp",
        "stage_preview": f"cultivos/etapas/{cid}_3.png",
    }
    crops.append(crop)

    for p in (crop["seed"]["icon"], crop["product"]["icon"], crop["sprite"], crop["stage_preview"]):
        if not os.path.exists(os.path.join(base, p)):
            errors.append(p)

catalog = {
    "version": 1,
    "generated": "2026-12-03",
    "currency": "monedas",
    "asset_base": ".",
    "paths_relative_to": "este archivo (sprites-nuevos/)",
    "notes": [
        "Los tiempos growth.hours y stage_hours están en horas de juego.",
        "stage_hours son tiempos acumulados para mostrar los frames 0..3 de sprite.",
        "regrow_hours null = hay que replantar tras la cosecha.",
        "Los precios son una propuesta inicial; se pueden ajustar sin tocar los assets.",
        "Para farm-gba, copia los assets a graphics/ y antepón graphics/ a las rutas.",
    ],
    "crops": crops,
}

with open(os.path.join(base, "catalogo.json"), "w", encoding="utf-8") as f:
    json.dump(catalog, f, ensure_ascii=False, indent=2)

# Markdown de apoyo
lines = []
lines.append("# Catálogo de cultivos\n")
lines.append("Generado desde `generar_catalogo.py`. Precios y tiempos en horas de juego.\n")
lines.append("| Tier | Cultivo | Semilla (compra) | Producto (venta) | Horas | Rendimiento | Rebrote | Beneficio/ciclo |")
lines.append("|---:|---|---:|---:|---:|---:|---:|---:|")
for c in crops:
    g = c["growth"]
    profit = g["yield"] * c["product"]["sell"] - c["seed"]["buy"]
    reg = f'{g["regrow_hours"]} h' if g["regrow_hours"] else "—"
    lines.append(f'| {c["tier"]} | {c["name"]} | {c["seed"]["buy"]} | {c["product"]["sell"]} | {g["hours"]} | {g["yield"]} | {reg} | {profit} |')
lines.append("\n## Rutas\n")
lines.append("- Sprites de cultivo: `cultivos/<id>.bmp` (128×32, 4 frames de 32×32).")
lines.append("- Icono de producto: `iconos/producto/<id>.bmp` (16×16).")
lines.append("- Icono de semilla: `iconos/semilla/<id>.bmp` (16×16).")
lines.append("- JSON: `catalogo.json`.\n")
if errors:
    lines.append("## ⚠️ Assets que faltan\n")
    for e in errors:
        lines.append(f"- `{e}`")
else:
    lines.append("## ✅ Validación\nTodos los assets referenciados existen.\n")

with open(os.path.join(base, "CATALOGO.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(lines))

# ---------- cabecera C++ para Butano ----------
import unicodedata


def ascii_name(text):
    return "".join(c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn")


h = []
h.append("// Generado automaticamente desde catalogo.json. No editar a mano.")
h.append("// farm-gba / Butano - datos de cultivos, tienda e inventario.")
h.append("#pragma once")
h.append("")
h.append("#include <cstdint>")
h.append("")
h.append("namespace catalogo {")
h.append("")
h.append("enum class CropId : std::uint8_t {")
ids = [c["id"].upper() for c in crops]
for i, cid in enumerate(ids):
    h.append(f"    {cid} = {i},")
h.append("    COUNT")
h.append("};")
h.append("")
h.append("enum class Category : std::uint8_t { VERDURA = 0, FRUTA = 1 };")
h.append("")
h.append("struct CropDef {")
h.append("    CropId id;")
h.append("    const char* name;")
h.append("    Category category;")
h.append("    std::uint8_t tier;")
h.append("    std::uint16_t seed_buy;")
h.append("    std::uint16_t seed_sell;")
h.append("    std::uint16_t product_sell;")
h.append("    std::uint16_t growth_hours;")
h.append("    std::uint8_t stage_hours[4];")
h.append("    std::uint8_t yield;")
h.append("    std::int16_t regrow_hours; // -1 = no rebrota")
h.append("};")
h.append("")
h.append("inline constexpr CropDef CROPS[] = {")
for c in crops:
    g = c["growth"]
    sh = g["stage_hours"]
    cat = "FRUTA" if c["category"] == "fruta" else "VERDURA"
    reg = g["regrow_hours"] if g["regrow_hours"] is not None else -1
    h.append(
        f'    {{CropId::{c["id"].upper()}, "{ascii_name(c["name"])}", Category::{cat}, '
        f'{c["tier"]}, {c["seed"]["buy"]}, {c["seed"]["sell"]}, {c["product"]["sell"]}, '
        f'{g["hours"]}, {{{sh[0]}, {sh[1]}, {sh[2]}, {sh[3]}}}, {g["yield"]}, {reg}}},'
    )
h.append("};")
h.append("")
h.append("inline constexpr int CROP_COUNT = static_cast<int>(CropId::COUNT);")
h.append("inline constexpr int STAGE_COUNT = 4;")
h.append('inline constexpr const char* STAGE_NAMES[STAGE_COUNT] = {"brote", "joven", "maduro", "cosecha"};')
h.append("")
h.append("inline constexpr const CropDef& crop(CropId id) {")
h.append("    return CROPS[static_cast<int>(id)];")
h.append("}")
h.append("")
h.append("inline constexpr std::uint16_t profit_per_cycle(const CropDef& c) {")
h.append("    return static_cast<std::uint16_t>(c.yield * c.product_sell - c.seed_buy);")
h.append("}")
h.append("")
h.append("// Devuelve el frame 0..3 segun las horas acumuladas de crecimiento.")
h.append("inline constexpr std::uint8_t stage_for_hours(const CropDef& c, std::uint16_t hours) {")
h.append("    return hours >= c.stage_hours[3] ? 3 : hours >= c.stage_hours[2] ? 2 : hours >= c.stage_hours[1] ? 1 : 0;")
h.append("}")
h.append("")
h.append("static_assert(CROP_COUNT == 14, \"actualiza CROP_COUNT\");")
h.append("")
h.append("// Assets (rutas en catalogo.json):")
h.append("//   cultivos/<id>.bmp            -> hoja de 4 frames de 32x32")
h.append("//   iconos/producto/<id>.bmp     -> icono 16x16")
h.append("//   iconos/semilla/<id>.bmp      -> icono 16x16")
h.append("")
h.append("} // namespace catalogo")

with open(os.path.join(base, "catalogo.h"), "w", encoding="utf-8", newline="\n") as f:
    f.write("\n".join(h) + "\n")

print("catalogo.json, CATALOGO.md y catalogo.h generados")
print("cultivos:", len(crops), "| errores de assets:", len(errors))
for e in errors:
    print("FALTA", e)
