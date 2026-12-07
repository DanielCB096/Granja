// Generado automaticamente desde dialogos.json. No editar a mano.
// Textos en ASCII para la fuente GBA; los acentos estan en dialogos.json.
#pragma once

#include <cstdint>

namespace dialogos {

enum class Lang : std::uint8_t { ES = 0, EN = 1 };

enum class CondType : std::uint8_t { FLAG_FALSE, FLAG_TRUE, QUEST_NONE, QUEST_ACTIVE, QUEST_DONE, HAS_ITEM, DAY_MIN };
struct Condition { CondType type; const char* key; std::int16_t value; };

enum class ActionType : std::uint8_t { SET_FLAG, GIVE_ITEM, GIVE_COINS, OPEN_SHOP, START_QUEST, HEAL, SLEEP };
struct Action { ActionType type; const char* key; std::int16_t value; };

struct Line { const char* speaker[2]; const char* text[2]; };
struct Dialogue {
    const char* id;
    std::uint8_t priority;
    Condition conditions[2];
    std::uint8_t condition_count;
    std::uint16_t first_line;
    std::uint16_t line_count;
    std::uint16_t first_action;
    std::uint16_t action_count;
};
struct Npc {
    const char* id;
    const char* name[2];
    const char* portrait;
    const char* sprite;
    std::uint16_t first_dialogue;
    std::uint8_t dialogue_count;
};

inline constexpr Line LINES[] = {
    {{"Granjero", "Farmer"}, {"!Hola! Soy el granjero.", "Hi! I'm the farmer."}},
    {{"Granjero", "Farmer"}, {"Planta una semilla en la parcela y riegala cada dia.", "Plant a seed in the plot and water it every day."}},
    {{"Granjero", "Farmer"}, {"La tierra agradece el esfuerzo.", "The soil rewards hard work."}},
    {{"Granjera", "Farmer"}, {"Veo que llevas semillas de fresa.", "I see you have strawberry seeds."}},
    {{"Granjera", "Farmer"}, {"Vuelven a dar fruto tras la cosecha.", "They regrow after harvest."}},
    {{"Granjera", "Farmer"}, {"Las fresas son mis favoritas.", "Strawberries are my favorite."}},
    {{"Tendero", "Shopkeeper"}, {"!Bienvenido a la tienda!", "Welcome to the shop!"}},
    {{"Tendero", "Shopkeeper"}, {"Toma estas semillas de lechuga de regalo.", "Take these lettuce seeds as a gift."}},
    {{"Tendero", "Shopkeeper"}, {"?Que semillas te llevas hoy?", "Which seeds are you taking today?"}},
    {{"Herrera", "Blacksmith"}, {"El molino necesita una pieza nueva.", "The mill needs a new part."}},
    {{"Herrera", "Blacksmith"}, {"Habla con el alcalde.", "Talk to the mayor."}},
    {{"Herrera", "Blacksmith"}, {"Puedo mejorar tus herramientas.", "I can upgrade your tools."}},
    {{"Alcalde", "Mayor"}, {"El molino esta parado.", "The mill is stopped."}},
    {{"Alcalde", "Mayor"}, {"Busca a Bulbasaur al sur del campo.", "Find Bulbasaur south of the field."}},
    {{"Alcalde", "Mayor"}, {"?Ya encontraste a Bulbasaur?", "Did you find Bulbasaur?"}},
    {{"Alcalde", "Mayor"}, {"!El molino vuelve a girar!", "The mill turns again!"}},
    {{"Alcalde", "Mayor"}, {"Toma 50 monedas.", "Take 50 coins."}},
    {{"Alcalde", "Mayor"}, {"El pueblo prospera gracias a ti.", "The town thrives thanks to you."}},
    {{"Anciana", "Elder"}, {"El pueblo cambia con los dias.", "The town changes with the days."}},
    {{"Anciana", "Elder"}, {"En mis tiempos las berenjenas eran enormes.", "In my day eggplants were huge."}},
    {{"Nina", "Girl"}, {"!Tengo una fresa favorita!", "I have a favorite strawberry!"}},
    {{"Nina", "Girl"}, {"Es roja y brillante.", "It's red and shiny."}},
    {{"Nino", "Boy"}, {"!El chile es super picante!", "Chili is super spicy!"}},
    {{"Nino", "Boy"}, {"!No me creas!", "Don't believe me!"}},
    {{"Medica", "Doctor"}, {"?Necesitas curarte?", "Do you need healing?"}},
    {{"Medica", "Doctor"}, {"Un momento, ya esta.", "One moment, all done."}},
    {{"Pescador", "Fisher"}, {"El agua esta tranquila hoy.", "The water is calm today."}},
    {{"Pescador", "Fisher"}, {"Dicen que hay peces junto al molino.", "They say there are fish near the mill."}},
    {{"Panadero", "Baker"}, {"El pan recien hecho da energia.", "Fresh bread gives you energy."}},
    {{"Panadero", "Baker"}, {"Vuelve por la manana.", "Come back in the morning."}},
    {{"Maestro", "Teacher"}, {"Recuerda: plantar, regar y esperar.", "Remember: plant, water, wait."}},
    {{"Maestro", "Teacher"}, {"Cada cultivo tiene su tiempo.", "Every crop has its time."}},
    {{"Maestro", "Teacher"}, {"El conocimiento tambien se cultiva.", "Knowledge also grows."}},
    {{"Guardia", "Guard"}, {"Vi a Bulbasaur al sur del campo.", "I saw Bulbasaur south of the field."}},
    {{"Guardia", "Guard"}, {"El camino al molino esta al norte.", "The path to the mill is north."}},
    {{"Posadera", "Innkeeper"}, {"?Quieres descansar?", "Do you want to rest?"}},
    {{"Posadera", "Innkeeper"}, {"Te despertaras con energia.", "You'll wake up full of energy."}},
};

inline constexpr Action ACTIONS[] = {
    {ActionType::SET_FLAG, "primera_charla", 1},
    {ActionType::GIVE_ITEM, "semilla_lechuga", 3},
    {ActionType::SET_FLAG, "tienda_abierta", 1},
    {ActionType::OPEN_SHOP, "semillas", 0},
    {ActionType::START_QUEST, "molino", 0},
    {ActionType::GIVE_COINS, nullptr, 50},
    {ActionType::SET_FLAG, "recompensa_molino", 1},
    {ActionType::HEAL, nullptr, 0},
    {ActionType::SET_FLAG, "tutorial_visto", 1},
    {ActionType::SLEEP, nullptr, 0},
};

inline constexpr Dialogue DIALOGUES[] = {
    {"primer_dia", 10, {{CondType::FLAG_FALSE, "primera_charla", 0}, {}}, 1, 0, 2, 0, 1},
    {"saludo", 0, {{}, {}}, 0, 2, 1, 1, 0},
    {"fresas", 5, {{CondType::HAS_ITEM, "semilla_fresa", 1}, {}}, 1, 3, 2, 1, 0},
    {"saludo", 0, {{}, {}}, 0, 5, 1, 1, 0},
    {"primera_visita", 10, {{CondType::FLAG_FALSE, "tienda_abierta", 0}, {}}, 1, 6, 2, 1, 2},
    {"tienda", 0, {{}, {}}, 0, 8, 1, 3, 1},
    {"molino", 5, {{CondType::QUEST_ACTIVE, "molino", 0}, {}}, 1, 9, 2, 4, 0},
    {"saludo", 0, {{}, {}}, 0, 11, 1, 4, 0},
    {"mision_nueva", 10, {{CondType::QUEST_NONE, "molino", 0}, {}}, 1, 12, 2, 4, 1},
    {"mision_activa", 5, {{CondType::QUEST_ACTIVE, "molino", 0}, {}}, 1, 14, 1, 5, 0},
    {"mision_hecha", 20, {{CondType::QUEST_DONE, "molino", 0}, {CondType::FLAG_FALSE, "recompensa_molino", 0}}, 2, 15, 2, 5, 2},
    {"despues", 0, {{}, {}}, 0, 17, 1, 7, 0},
    {"dias", 5, {{CondType::DAY_MIN, nullptr, 3}, {}}, 1, 18, 1, 7, 0},
    {"saludo", 0, {{}, {}}, 0, 19, 1, 7, 0},
    {"saludo", 0, {{}, {}}, 0, 20, 2, 7, 0},
    {"saludo", 0, {{}, {}}, 0, 22, 2, 7, 0},
    {"curar", 0, {{}, {}}, 0, 24, 2, 7, 1},
    {"saludo", 0, {{}, {}}, 0, 26, 2, 8, 0},
    {"saludo", 0, {{}, {}}, 0, 28, 2, 8, 0},
    {"tutorial", 10, {{CondType::FLAG_FALSE, "tutorial_visto", 0}, {}}, 1, 30, 2, 8, 1},
    {"saludo", 0, {{}, {}}, 0, 32, 1, 9, 0},
    {"pista_molino", 5, {{CondType::QUEST_ACTIVE, "molino", 0}, {}}, 1, 33, 1, 9, 0},
    {"saludo", 0, {{}, {}}, 0, 34, 1, 9, 0},
    {"descansar", 0, {{}, {}}, 0, 35, 2, 9, 1},
};

inline constexpr Npc NPCS[] = {
    {"granjero", {"Granjero", "Farmer"}, "personajes/retratos/granjero.bmp", "personajes/granjero.bmp", 0, 2},
    {"granjera", {"Granjera", "Farmer"}, "personajes/retratos/granjera.bmp", "personajes/granjera.bmp", 2, 2},
    {"tendero", {"Tendero", "Shopkeeper"}, "personajes/retratos/tendero.bmp", "personajes/tendero.bmp", 4, 2},
    {"herrera", {"Herrera", "Blacksmith"}, "personajes/retratos/herrera.bmp", "personajes/herrera.bmp", 6, 2},
    {"alcalde", {"Alcalde", "Mayor"}, "personajes/retratos/alcalde.bmp", "personajes/alcalde.bmp", 8, 4},
    {"anciana", {"Anciana", "Elder"}, "personajes/retratos/anciana.bmp", "personajes/anciana.bmp", 12, 2},
    {"nina", {"Nina", "Girl"}, "personajes/retratos/nina.bmp", "personajes/nina.bmp", 14, 1},
    {"nino", {"Nino", "Boy"}, "personajes/retratos/nino.bmp", "personajes/nino.bmp", 15, 1},
    {"medica", {"Medica", "Doctor"}, "personajes/retratos/medica.bmp", "personajes/medica.bmp", 16, 1},
    {"pescador", {"Pescador", "Fisher"}, "personajes/retratos/pescador.bmp", "personajes/pescador.bmp", 17, 1},
    {"panadero", {"Panadero", "Baker"}, "personajes/retratos/panadero.bmp", "personajes/panadero.bmp", 18, 1},
    {"maestro", {"Maestro", "Teacher"}, "personajes/retratos/maestro.bmp", "personajes/maestro.bmp", 19, 2},
    {"guardia", {"Guardia", "Guard"}, "personajes/retratos/guardia.bmp", "personajes/guardia.bmp", 21, 2},
    {"posadera", {"Posadera", "Innkeeper"}, "personajes/retratos/posadera.bmp", "personajes/posadera.bmp", 23, 1},
};

inline constexpr int NPC_COUNT = 14;
inline constexpr int DIALOGUE_COUNT = 24;
inline constexpr int LINE_COUNT = 37;
inline constexpr int ACTION_COUNT = 10;

inline constexpr const char* tr(Lang lang, const char* es, const char* en) {
    return lang == Lang::EN ? en : es;
}

} // namespace dialogos
