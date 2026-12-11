import json, os, unicodedata

base = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(base, "dialogos.json"), encoding="utf-8") as f:
    data = json.load(f)

errors = []
warnings = []

# ids de objetos del catalogo (para validar give_item / has_item)
item_ids = set()
cat_path = os.path.join(base, "catalogo.json")
if os.path.exists(cat_path):
    with open(cat_path, encoding="utf-8") as f:
        cat = json.load(f)
    for c in cat["crops"]:
        item_ids.add(c["seed"]["id"])
        item_ids.add(c["product"]["id"])
item_ids.update({"carta_granjero", "carta_guardia", "carta_pescador"})

npc_ids = {npc.get("id") for npc in data["npcs"] if npc.get("id")}
COND_TYPES = {"flag", "quest", "has_item", "day_min", "friendship"}
ACTION_TYPES = {"set_flag", "give_item", "remove_item", "give_coins", "gain_friendship", "open_shop", "start_quest", "complete_quest", "heal", "sleep"}
QUEST_STATES = {"none", "active", "done"}


def req_text(obj, where):
    if not isinstance(obj, dict) or "es" not in obj or "en" not in obj:
        errors.append(f"{where}: falta texto es/en")
        return {"es": "", "en": ""}
    return obj


def check_conditions(conds, where):
    if len(conds) > 2:
        errors.append(f"{where}: maximo 2 condiciones")
    for c in conds:
        t = c.get("type")
        if t not in COND_TYPES:
            errors.append(f"{where}: condicion desconocida '{t}'")
            continue
        if t in ("flag", "quest", "has_item") and not c.get("key"):
            errors.append(f"{where}: condicion {t} sin key")
        if t == "friendship" and c.get("key") not in npc_ids:
            errors.append(f"{where}: NPC desconocido en condicion friendship '{c.get('key')}'")
        if t == "friendship" and (not isinstance(c.get("value"), int) or c["value"] < 1):
            errors.append(f"{where}: nivel friendship invalido '{c.get('value')}'")
        if t == "quest" and c.get("value") not in QUEST_STATES:
            errors.append(f"{where}: quest state invalido '{c.get('value')}'")
        if t == "has_item" and c.get("key") not in item_ids:
            errors.append(f"{where}: item desconocido '{c.get('key')}'")


def check_actions(acts, where):
    for a in acts:
        t = a.get("type")
        if t not in ACTION_TYPES:
            errors.append(f"{where}: accion desconocida '{t}'")
            continue
        if t in ("set_flag", "give_item", "remove_item", "open_shop", "start_quest", "complete_quest") and not a.get("key"):
            errors.append(f"{where}: accion {t} sin key")
        if t == "gain_friendship" and a.get("key") not in npc_ids:
            errors.append(f"{where}: NPC desconocido en accion gain_friendship '{a.get('key')}'")
        if t == "gain_friendship" and (not isinstance(a.get("value"), int) or a["value"] < 1):
            errors.append(f"{where}: cantidad gain_friendship invalida '{a.get('value')}'")
        if t in ("give_item", "remove_item") and a.get("key") not in item_ids:
            errors.append(f"{where}: {t} desconocido '{a.get('key')}'")
        if t == "remove_item" and (not isinstance(a.get("value", 1), int) or a.get("value", 1) < 1):
            errors.append(f"{where}: cantidad remove_item invalida '{a.get('value')}'")


seen_npc = set()
for npc in data["npcs"]:
    nid = npc.get("id")
    if not nid or nid in seen_npc:
        errors.append(f"NPC id duplicado o vacio: {nid}")
    seen_npc.add(nid)
    req_text(npc.get("name"), f"{nid}.name")
    for key in ("sprite", "portrait"):
        p = npc.get(key, "")
        if p and not os.path.exists(os.path.join(base, p)):
            errors.append(f"{nid}.{key}: no existe {p}")
    if not npc.get("dialogues"):
        errors.append(f"{nid}: sin dialogos")
    has_fallback = False
    seen_dlg = set()
    for d in npc.get("dialogues", []):
        did = d.get("id")
        if not did or did in seen_dlg:
            errors.append(f"{nid}: dialogo duplicado o vacio '{did}'")
        seen_dlg.add(did)
        where = f"{nid}.{did}"
        conds = d.get("conditions", [])
        if not conds:
            has_fallback = True
        check_conditions(conds, where)
        check_actions(d.get("actions", []), where)
        if not d.get("lines"):
            errors.append(f"{where}: sin lineas")
        for line in d.get("lines", []):
            req_text(line.get("speaker"), f"{where}.speaker")
            req_text(line.get("text"), f"{where}.text")
    if not has_fallback:
        warnings.append(f"{nid}: no tiene dialogo por defecto (sin condiciones)")

# ---------------- volcado C++ ----------------
def ascii_safe(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return (s.replace("¿", "?").replace("¡", "!").replace("—", "-").replace("–", "-")
             .replace("…", "...").replace("“", '"').replace("”", '"'))


def cstr(s):
    s = ascii_safe(s)
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def cond_cpp(c):
    t = c["type"]
    if t == "flag":
        typ = "FLAG_TRUE" if c.get("value") else "FLAG_FALSE"
        return f'{{CondType::{typ}, {cstr(c["key"])}, 0}}'
    if t == "quest":
        typ = {"none": "QUEST_NONE", "active": "QUEST_ACTIVE", "done": "QUEST_DONE"}[c["value"]]
        return f'{{CondType::{typ}, {cstr(c["key"])}, 0}}'
    if t == "has_item":
        return f'{{CondType::HAS_ITEM, {cstr(c["key"])}, {int(c.get("value", 1))}}}'
    if t == "friendship":
        return f'{{CondType::FRIENDSHIP, {cstr(c["key"])}, {int(c["value"])}}}'
    return f'{{CondType::DAY_MIN, nullptr, {int(c.get("value", 0))}}}'


def action_cpp(a):
    t = a["type"]
    if t == "set_flag":
        return f'{{ActionType::SET_FLAG, {cstr(a["key"])}, {1 if a.get("value") else 0}}}'
    if t == "give_item":
        return f'{{ActionType::GIVE_ITEM, {cstr(a["key"])}, {int(a.get("value", 1))}}}'
    if t == "remove_item":
        return f'{{ActionType::REMOVE_ITEM, {cstr(a["key"])}, {int(a.get("value", 1))}}}'
    if t == "give_coins":
        return f'{{ActionType::GIVE_COINS, nullptr, {int(a.get("value", 0))}}}'
    if t == "gain_friendship":
        return f'{{ActionType::GAIN_FRIENDSHIP, {cstr(a["key"])}, {int(a["value"])}}}'
    if t == "open_shop":
        return f'{{ActionType::OPEN_SHOP, {cstr(a["key"])}, 0}}'
    if t == "start_quest":
        return f'{{ActionType::START_QUEST, {cstr(a["key"])}, 0}}'
    if t == "complete_quest":
        return f'{{ActionType::COMPLETE_QUEST, {cstr(a["key"])}, 0}}'
    if t == "heal":
        return '{ActionType::HEAL, nullptr, 0}'
    return '{ActionType::SLEEP, nullptr, 0}'


lines_cpp, actions_cpp, dialogues_cpp, npcs_cpp = [], [], [], []
line_i = action_i = dialogue_i = 0

for npc in data["npcs"]:
    first_dialogue = dialogue_i
    for d in npc["dialogues"]:
        first_line = line_i
        for line in d["lines"]:
            sp = line["speaker"]
            tx = line["text"]
            lines_cpp.append(f'    {{{{{cstr(sp["es"])}, {cstr(sp["en"])}}}, {{{cstr(tx["es"])}, {cstr(tx["en"])}}}}},')
            line_i += 1
        first_action = action_i
        for a in d.get("actions", []):
            actions_cpp.append("    " + action_cpp(a) + ",")
            action_i += 1
        conds = d.get("conditions", [])
        cpp_conds = [cond_cpp(c) for c in conds] + ["{}"] * (2 - len(conds))
        cond_str = ", ".join(cpp_conds)
        dialogues_cpp.append(
            f'    {{{cstr(d["id"])}, {int(d.get("priority", 0))}, {{{cond_str}}}, {len(conds)}, '
            f'{first_line}, {line_i - first_line}, {first_action}, {action_i - first_action}}},'
        )
        dialogue_i += 1
    npcs_cpp.append(
        f'    {{{cstr(npc["id"])}, {{{cstr(npc["name"]["es"])}, {cstr(npc["name"]["en"])}}}, '
        f'{cstr(npc["portrait"])}, {cstr(npc["sprite"])}, {first_dialogue}, {dialogue_i - first_dialogue}}},'
    )

h = []
h.append("// Generado automaticamente desde dialogos.json. No editar a mano.")
h.append("// Textos en ASCII para la fuente GBA; los acentos estan en dialogos.json.")
h.append("#pragma once")
h.append("")
h.append("#include <cstdint>")
h.append("")
h.append("namespace dialogos {")
h.append("")
h.append("enum class Lang : std::uint8_t { ES = 0, EN = 1 };")
h.append("")
h.append("enum class CondType : std::uint8_t { FLAG_FALSE, FLAG_TRUE, QUEST_NONE, QUEST_ACTIVE, QUEST_DONE, HAS_ITEM, DAY_MIN, FRIENDSHIP };")
h.append("struct Condition { CondType type; const char* key; std::int16_t value; };")
h.append("")
h.append("enum class ActionType : std::uint8_t { SET_FLAG, GIVE_ITEM, REMOVE_ITEM, GIVE_COINS, GAIN_FRIENDSHIP, OPEN_SHOP, START_QUEST, COMPLETE_QUEST, HEAL, SLEEP };")
h.append("struct Action { ActionType type; const char* key; std::int16_t value; };")
h.append("")
h.append("struct Line { const char* speaker[2]; const char* text[2]; };")
h.append("struct Dialogue {")
h.append("    const char* id;")
h.append("    std::uint8_t priority;")
h.append("    Condition conditions[2];")
h.append("    std::uint8_t condition_count;")
h.append("    std::uint16_t first_line;")
h.append("    std::uint16_t line_count;")
h.append("    std::uint16_t first_action;")
h.append("    std::uint16_t action_count;")
h.append("};")
h.append("struct Npc {")
h.append("    const char* id;")
h.append("    const char* name[2];")
h.append("    const char* portrait;")
h.append("    const char* sprite;")
h.append("    std::uint16_t first_dialogue;")
h.append("    std::uint8_t dialogue_count;")
h.append("};")
h.append("")
h.append("inline constexpr Line LINES[] = {")
h += lines_cpp
h.append("};")
h.append("")
h.append("inline constexpr Action ACTIONS[] = {")
h += actions_cpp
h.append("};")
h.append("")
h.append("inline constexpr Dialogue DIALOGUES[] = {")
h += dialogues_cpp
h.append("};")
h.append("")
h.append("inline constexpr Npc NPCS[] = {")
h += npcs_cpp
h.append("};")
h.append("")
h.append(f"inline constexpr int NPC_COUNT = {len(data['npcs'])};")
h.append(f"inline constexpr int DIALOGUE_COUNT = {len(dialogues_cpp)};")
h.append(f"inline constexpr int LINE_COUNT = {len(lines_cpp)};")
h.append(f"inline constexpr int ACTION_COUNT = {len(actions_cpp)};")
h.append("")
h.append("inline constexpr const char* tr(Lang lang, const char* es, const char* en) {")
h.append("    return lang == Lang::EN ? en : es;")
h.append("}")
h.append("")
h.append("} // namespace dialogos")

with open(os.path.join(base, "dialogos.h"), "w", encoding="utf-8", newline="\n") as f:
    f.write("\n".join(h) + "\n")

# ---------------- documentacion ----------------
def cond_txt(c):
    if c["type"] == "flag":
        return f'flag {c["key"]}={"true" if c.get("value") else "false"}'
    if c["type"] == "quest":
        return f'quest {c["key"]}={c["value"]}'
    if c["type"] == "has_item":
        return f'item {c["key"]}>={c.get("value", 1)}'
    if c["type"] == "friendship":
        return f'friendship {c["key"]}>={c["value"]}'
    return f'dia>={c.get("value", 0)}'


def action_txt(a):
    t = a["type"]
    if t == "set_flag":
        return f'set_flag {a["key"]}={"true" if a.get("value") else "false"}'
    if t == "give_item":
        return f'give_item {a["key"]} x{a.get("value", 1)}'
    if t == "remove_item":
        return f'remove_item {a["key"]} x{a.get("value", 1)}'
    if t == "give_coins":
        return f'give_coins {a.get("value", 0)}'
    if t == "gain_friendship":
        return f'gain_friendship {a["key"]} +{a["value"]}'
    if t == "open_shop":
        return f'open_shop {a["key"]}'
    if t == "start_quest":
        return f'start_quest {a["key"]}'
    if t == "complete_quest":
        return f'complete_quest {a["key"]}'
    return t


md = []
md.append("# Dialogos / Dialogue catalog\n")
md.append("Fuente editable: `dialogos.json` (ES/EN). Generado por `generar_dialogos.py`.\n")
md.append("## Esquema\n")
md.append("- `npcs[]`: id, nombre, sprite, retrato, rol y dialogos.")
md.append("- Cada dialogo: `priority` (mayor gana), `conditions[]`, `lines[]`, `actions[]`.")
md.append("- Condiciones: `flag`, `quest` (none/active/done), `has_item`, `day_min`, `friendship`.")
md.append("- Acciones: `set_flag`, `give_item`, `remove_item`, `give_coins`, `gain_friendship`, `open_shop`, `start_quest`, `complete_quest`, `heal`, `sleep`.")
md.append("- El juego elige el primer dialogo cuya condicion se cumpla; debe haber uno sin condiciones.\n")

md.append("## Resumen\n")
md.append("| NPC | Rol | Dialogos |")
md.append("|---|---|---:|")
for npc in data["npcs"]:
    md.append(f'| {npc["name"]["es"]} / {npc["name"]["en"]} (`{npc["id"]}`) | {npc.get("role", "")} | {len(npc["dialogues"])} |')
md.append("")

for npc in data["npcs"]:
    md.append(f'## {npc["name"]["es"]} / {npc["name"]["en"]} (`{npc["id"]}`)\n')
    md.append(f'- Sprite: `{npc["sprite"]}`')
    md.append(f'- Retrato: `{npc["portrait"]}`\n')
    for d in npc["dialogues"]:
        conds = ", ".join(cond_txt(c) for c in d.get("conditions", [])) or "sin condiciones"
        acts = ", ".join(action_txt(a) for a in d.get("actions", [])) or "-"
        md.append(f'### `{d["id"]}` (prioridad {d.get("priority", 0)})')
        md.append(f'- Condiciones: {conds}')
        md.append(f'- Acciones: {acts}\n')
        md.append("| ES | EN |")
        md.append("|---|---|")
        for line in d["lines"]:
            es = line["text"]["es"].replace("|", "\\|")
            en = line["text"]["en"].replace("|", "\\|")
            md.append(f"| {es} | {en} |")
        md.append("")

if warnings:
    md.append("## Avisos\n")
    for w in warnings:
        md.append(f"- {w}")
    md.append("")
if errors:
    md.append("## Errores\n")
    for e in errors:
        md.append(f"- {e}")
    md.append("")

with open(os.path.join(base, "DIALOGOS.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(md))

print("dialogos.h y DIALOGOS.md generados")
print("NPCs:", len(data["npcs"]), "| dialogos:", len(dialogues_cpp), "| lineas:", len(lines_cpp), "| acciones:", len(actions_cpp))
print("errores:", len(errors), "| avisos:", len(warnings))
for e in errors:
    print("ERROR", e)
for w in warnings:
    print("AVISO", w)
