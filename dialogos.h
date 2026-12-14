// Generado automaticamente desde dialogos.json. No editar a mano.
// Textos en ASCII para la fuente GBA; los acentos estan en dialogos.json.
#pragma once

#include <cstdint>

namespace dialogos {

enum class Lang : std::uint8_t { ES = 0, EN = 1 };

enum class CondType : std::uint8_t { FLAG_FALSE, FLAG_TRUE, QUEST_NONE, QUEST_ACTIVE, QUEST_DONE, HAS_ITEM, DAY_MIN, FRIENDSHIP };
struct Condition { CondType type; const char* key; std::int16_t value; };

enum class ActionType : std::uint8_t { SET_FLAG, GIVE_ITEM, REMOVE_ITEM, GIVE_COINS, GAIN_FRIENDSHIP, OPEN_SHOP, START_QUEST, COMPLETE_QUEST, HEAL, SLEEP };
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
    {{"Granjero", "Farmer"}, {"Toma estas tres semillas de lechuga. Planta una en la parcela y riegala cada dia.", "Take these three lettuce seeds. Plant one in the plot and water it every day."}},
    {{"Granjero", "Farmer"}, {"!Una carta de Villa Semilla! Gracias por traerla hasta la granja.", "A letter from Seedling Village! Thanks for bringing it all the way to the farm."}},
    {{"Granjero", "Farmer"}, {"Toma estas monedas por ayudar con el reparto.", "Take these coins for helping with the deliveries."}},
    {{"Granjero", "Farmer"}, {"Ya no eres solo alguien de paso: confio en ti como en un buen vecino.", "You're more than a passerby now; I trust you like a good neighbor."}},
    {{"Granjero", "Farmer"}, {"La tierra agradece el esfuerzo.", "The soil rewards hard work."}},
    {{"Granjera", "Farmer"}, {"Veo que llevas semillas de fresa.", "I see you have strawberry seeds."}},
    {{"Granjera", "Farmer"}, {"Vuelven a dar fruto tras la cosecha.", "They regrow after harvest."}},
    {{"Granjera", "Farmer"}, {"Me alegra compartir contigo mis secretos del huerto.", "I'm glad to share my garden secrets with you."}},
    {{"Granjera", "Farmer"}, {"Las fresas son mis favoritas.", "Strawberries are my favorite."}},
    {{"Tendero", "Shopkeeper"}, {"!Bienvenido a la tienda!", "Welcome to the shop!"}},
    {{"Tendero", "Shopkeeper"}, {"Toma estas semillas de lechuga de regalo.", "Take these lettuce seeds as a gift."}},
    {{"Tendero", "Shopkeeper"}, {"Con amigos como tu, el mercado siempre esta animado.", "With a friend like you, the market is always lively."}},
    {{"Tendero", "Shopkeeper"}, {"?Que semillas te llevas hoy?", "Which seeds are you taking today?"}},
    {{"Herrera", "Blacksmith"}, {"Ya tengo la pieza que necesita el molino.", "I have the part the mill needs."}},
    {{"Herrera", "Blacksmith"}, {"Volvera a funcionar en cuanto la coloque.", "It will work again as soon as I install it."}},
    {{"Herrera", "Blacksmith"}, {"Me alegra poder contar contigo cuando el pueblo necesita ayuda.", "I'm glad I can count on you when the village needs help."}},
    {{"Herrera", "Blacksmith"}, {"Puedo mejorar tus herramientas.", "I can upgrade your tools."}},
    {{"Alcalde", "Mayor"}, {"El molino esta parado.", "The mill is stopped."}},
    {{"Alcalde", "Mayor"}, {"Pide ayuda a la herrera para repararlo.", "Ask the blacksmith to repair it."}},
    {{"Alcalde", "Mayor"}, {"La herrera puede arreglar el molino.", "The blacksmith can repair the mill."}},
    {{"Alcalde", "Mayor"}, {"!El molino vuelve a girar!", "The mill turns again!"}},
    {{"Alcalde", "Mayor"}, {"Toma 50 monedas.", "Take 50 coins."}},
    {{"Alcalde", "Mayor"}, {"El pueblo se siente mas unido desde que estas aqui.", "The village feels closer-knit since you arrived."}},
    {{"Alcalde", "Mayor"}, {"El pueblo prospera gracias a ti.", "The town thrives thanks to you."}},
    {{"Anciana", "Elder"}, {"El pueblo cambia con los dias.", "The town changes with the days."}},
    {{"Anciana", "Elder"}, {"Te has ganado un lugar en mis historias y en mi corazon.", "You've earned a place in my stories and my heart."}},
    {{"Anciana", "Elder"}, {"En mis tiempos las berenjenas eran enormes.", "In my day eggplants were huge."}},
    {{"Nina", "Girl"}, {"!Ahora eres parte de mis amigos de aventuras!", "You're one of my adventure friends now!"}},
    {{"Nina", "Girl"}, {"!Tengo una fresa favorita!", "I have a favorite strawberry!"}},
    {{"Nina", "Girl"}, {"Es roja y brillante.", "It's red and shiny."}},
    {{"Nino", "Boy"}, {"!Ya eres de mi equipo para las aventuras!", "You're on my adventure team now!"}},
    {{"Nino", "Boy"}, {"!El chile es super picante!", "Chili is super spicy!"}},
    {{"Nino", "Boy"}, {"!No me creas!", "Don't believe me!"}},
    {{"Medica", "Doctor"}, {"Me alegra saber que puedo contar con alguien tan atento.", "I'm glad to know I can count on someone so considerate."}},
    {{"Medica", "Doctor"}, {"Recuerda descansar despues de una jornada larga.", "Remember to rest after a long day."}},
    {{"Medica", "Doctor"}, {"Dormir bien tambien es cuidar de tu salud.", "A good night's sleep is part of staying healthy."}},
    {{"Pescador", "Fisher"}, {"!Justo a tiempo! Esta carta me recuerda que tengo visita junto al rio.", "Right on time! This letter reminds me I have a visitor by the river."}},
    {{"Pescador", "Fisher"}, {"Gracias por encontrarme. Aqui tienes una propina por el viaje.", "Thanks for finding me. Here's a tip for the trip."}},
    {{"Pescador", "Fisher"}, {"Pronto te ensenare mis mejores trucos junto al rio.", "Soon I'll teach you my best tricks by the river."}},
    {{"Pescador", "Fisher"}, {"El agua esta tranquila hoy.", "The water is calm today."}},
    {{"Pescador", "Fisher"}, {"Dicen que hay peces junto al molino.", "They say there are fish near the mill."}},
    {{"Panadero", "Baker"}, {"La proxima hogaza del horno llevara tu nombre.", "The next loaf from the oven will have your name on it."}},
    {{"Panadero", "Baker"}, {"El pan recien hecho da energia.", "Fresh bread gives you energy."}},
    {{"Panadero", "Baker"}, {"Vuelve por la manana.", "Come back in the morning."}},
    {{"Maestro", "Teacher"}, {"Recuerda: plantar, regar y esperar.", "Remember: plant, water, wait."}},
    {{"Maestro", "Teacher"}, {"Cada cultivo tiene su tiempo.", "Every crop has its time."}},
    {{"Maestro", "Teacher"}, {"Tu constancia demuestra que tambien cultivas buenos vinculos.", "Your consistency shows you're growing strong friendships too."}},
    {{"Maestro", "Teacher"}, {"El conocimiento tambien se cultiva.", "Knowledge also grows."}},
    {{"Guardia", "Guard"}, {"Es una nota de la posadera. Gracias por traerla; el camino esta vigilado.", "A note from the innkeeper. Thanks for bringing it; the road is safe."}},
    {{"Guardia", "Guard"}, {"Acepta estas monedas por tu ayuda.", "Please accept these coins for your help."}},
    {{"Guardia", "Guard"}, {"Vi a Bulbasaur al sur del campo.", "I saw Bulbasaur south of the field."}},
    {{"Guardia", "Guard"}, {"Puedes contar conmigo si necesitas orientacion por el valle.", "You can count on me if you need directions around the valley."}},
    {{"Guardia", "Guard"}, {"El camino al molino esta al norte.", "The path to the mill is north."}},
    {{"Posadera", "Innkeeper"}, {"?Podrias llevar esta carta al granjero de la granja? Te dare una recompensa cuando la entregue.", "Could you take this letter to the farmer at the farm? I'll reward you when it's delivered."}},
    {{"Posadera", "Innkeeper"}, {"La guardia necesita esta nota en Villa Semilla. Aqui la tienes; gracias por ayudarme.", "The guard needs this note in Seedling Village. Here it is; thank you for helping me."}},
    {{"Posadera", "Innkeeper"}, {"El pescador espera noticias junto al rio o en Villa Semilla. ?Le llevarias esta ultima carta?", "The fisher is waiting for news by the river or in Seedling Village. Would you deliver this last letter?"}},
    {{"Posadera", "Innkeeper"}, {"Siempre tendras un lugar calido en esta posada.", "You'll always have a warm place at this inn."}},
    {{"Posadera", "Innkeeper"}, {"?Quieres descansar?", "Do you want to rest?"}},
    {{"Posadera", "Innkeeper"}, {"Te despertaras con energia.", "You'll wake up full of energy."}},
};

inline constexpr Action ACTIONS[] = {
    {ActionType::GIVE_ITEM, "semilla_lechuga", 3},
    {ActionType::SET_FLAG, "primera_charla", 1},
    {ActionType::COMPLETE_QUEST, "correo_granjero", 0},
    {ActionType::REMOVE_ITEM, "carta_granjero", 1},
    {ActionType::GIVE_COINS, nullptr, 15},
    {ActionType::GAIN_FRIENDSHIP, "granjero", 1},
    {ActionType::SET_FLAG, "amistad_granjero", 1},
    {ActionType::SET_FLAG, "amistad_granjera", 1},
    {ActionType::GIVE_ITEM, "semilla_lechuga", 3},
    {ActionType::SET_FLAG, "tienda_abierta", 1},
    {ActionType::SET_FLAG, "amistad_tendero", 1},
    {ActionType::OPEN_SHOP, "semillas", 0},
    {ActionType::COMPLETE_QUEST, "molino", 0},
    {ActionType::GAIN_FRIENDSHIP, "herrera", 1},
    {ActionType::SET_FLAG, "amistad_herrera", 1},
    {ActionType::START_QUEST, "molino", 0},
    {ActionType::GIVE_COINS, nullptr, 50},
    {ActionType::SET_FLAG, "recompensa_molino", 1},
    {ActionType::SET_FLAG, "amistad_alcalde", 1},
    {ActionType::SET_FLAG, "amistad_anciana", 1},
    {ActionType::SET_FLAG, "amistad_nina", 1},
    {ActionType::SET_FLAG, "amistad_nino", 1},
    {ActionType::SET_FLAG, "amistad_medica", 1},
    {ActionType::COMPLETE_QUEST, "correo_pescador", 0},
    {ActionType::REMOVE_ITEM, "carta_pescador", 1},
    {ActionType::GIVE_COINS, nullptr, 15},
    {ActionType::GAIN_FRIENDSHIP, "pescador", 1},
    {ActionType::SET_FLAG, "amistad_pescador", 1},
    {ActionType::SET_FLAG, "amistad_panadero", 1},
    {ActionType::SET_FLAG, "tutorial_visto", 1},
    {ActionType::SET_FLAG, "amistad_maestro", 1},
    {ActionType::COMPLETE_QUEST, "correo_guardia", 0},
    {ActionType::REMOVE_ITEM, "carta_guardia", 1},
    {ActionType::GIVE_COINS, nullptr, 15},
    {ActionType::GAIN_FRIENDSHIP, "guardia", 1},
    {ActionType::SET_FLAG, "amistad_guardia", 1},
    {ActionType::START_QUEST, "correo_granjero", 0},
    {ActionType::GIVE_ITEM, "carta_granjero", 1},
    {ActionType::START_QUEST, "correo_guardia", 0},
    {ActionType::GIVE_ITEM, "carta_guardia", 1},
    {ActionType::START_QUEST, "correo_pescador", 0},
    {ActionType::GIVE_ITEM, "carta_pescador", 1},
    {ActionType::SET_FLAG, "amistad_posadera", 1},
    {ActionType::SLEEP, nullptr, 0},
};

inline constexpr Dialogue DIALOGUES[] = {
    {"primer_dia", 10, {{CondType::FLAG_FALSE, "primera_charla", 0}, {}}, 1, 0, 2, 0, 2},
    {"entrega_granjero", 12, {{CondType::QUEST_ACTIVE, "correo_granjero", 0}, {CondType::HAS_ITEM, "carta_granjero", 1}}, 2, 2, 2, 2, 4},
    {"amistad", 4, {{CondType::FRIENDSHIP, "granjero", 3}, {CondType::FLAG_FALSE, "amistad_granjero", 0}}, 2, 4, 1, 6, 1},
    {"saludo", 0, {{}, {}}, 0, 5, 1, 7, 0},
    {"fresas", 5, {{CondType::HAS_ITEM, "semilla_fresa", 1}, {}}, 1, 6, 2, 7, 0},
    {"amistad", 4, {{CondType::FRIENDSHIP, "granjera", 3}, {CondType::FLAG_FALSE, "amistad_granjera", 0}}, 2, 8, 1, 7, 1},
    {"saludo", 0, {{}, {}}, 0, 9, 1, 8, 0},
    {"primera_visita", 10, {{CondType::FLAG_FALSE, "tienda_abierta", 0}, {}}, 1, 10, 2, 8, 2},
    {"amistad", 4, {{CondType::FRIENDSHIP, "tendero", 3}, {CondType::FLAG_FALSE, "amistad_tendero", 0}}, 2, 12, 1, 10, 1},
    {"tienda", 0, {{}, {}}, 0, 13, 1, 11, 1},
    {"molino", 5, {{CondType::QUEST_ACTIVE, "molino", 0}, {}}, 1, 14, 2, 12, 2},
    {"amistad", 4, {{CondType::FRIENDSHIP, "herrera", 3}, {CondType::FLAG_FALSE, "amistad_herrera", 0}}, 2, 16, 1, 14, 1},
    {"saludo", 0, {{}, {}}, 0, 17, 1, 15, 0},
    {"mision_nueva", 10, {{CondType::QUEST_NONE, "molino", 0}, {}}, 1, 18, 2, 15, 1},
    {"mision_activa", 5, {{CondType::QUEST_ACTIVE, "molino", 0}, {}}, 1, 20, 1, 16, 0},
    {"mision_hecha", 20, {{CondType::QUEST_DONE, "molino", 0}, {CondType::FLAG_FALSE, "recompensa_molino", 0}}, 2, 21, 2, 16, 2},
    {"amistad", 4, {{CondType::FRIENDSHIP, "alcalde", 3}, {CondType::FLAG_FALSE, "amistad_alcalde", 0}}, 2, 23, 1, 18, 1},
    {"despues", 0, {{}, {}}, 0, 24, 1, 19, 0},
    {"dias", 5, {{CondType::DAY_MIN, nullptr, 3}, {}}, 1, 25, 1, 19, 0},
    {"amistad", 4, {{CondType::FRIENDSHIP, "anciana", 3}, {CondType::FLAG_FALSE, "amistad_anciana", 0}}, 2, 26, 1, 19, 1},
    {"saludo", 0, {{}, {}}, 0, 27, 1, 20, 0},
    {"amistad", 4, {{CondType::FRIENDSHIP, "nina", 3}, {CondType::FLAG_FALSE, "amistad_nina", 0}}, 2, 28, 1, 20, 1},
    {"saludo", 0, {{}, {}}, 0, 29, 2, 21, 0},
    {"amistad", 4, {{CondType::FRIENDSHIP, "nino", 3}, {CondType::FLAG_FALSE, "amistad_nino", 0}}, 2, 31, 1, 21, 1},
    {"saludo", 0, {{}, {}}, 0, 32, 2, 22, 0},
    {"amistad", 4, {{CondType::FRIENDSHIP, "medica", 3}, {CondType::FLAG_FALSE, "amistad_medica", 0}}, 2, 34, 1, 22, 1},
    {"curar", 0, {{}, {}}, 0, 35, 2, 23, 0},
    {"entrega_pescador", 12, {{CondType::QUEST_ACTIVE, "correo_pescador", 0}, {CondType::HAS_ITEM, "carta_pescador", 1}}, 2, 37, 2, 23, 4},
    {"amistad", 4, {{CondType::FRIENDSHIP, "pescador", 3}, {CondType::FLAG_FALSE, "amistad_pescador", 0}}, 2, 39, 1, 27, 1},
    {"saludo", 0, {{}, {}}, 0, 40, 2, 28, 0},
    {"amistad", 4, {{CondType::FRIENDSHIP, "panadero", 3}, {CondType::FLAG_FALSE, "amistad_panadero", 0}}, 2, 42, 1, 28, 1},
    {"saludo", 0, {{}, {}}, 0, 43, 2, 29, 0},
    {"tutorial", 10, {{CondType::FLAG_FALSE, "tutorial_visto", 0}, {}}, 1, 45, 2, 29, 1},
    {"amistad", 4, {{CondType::FRIENDSHIP, "maestro", 3}, {CondType::FLAG_FALSE, "amistad_maestro", 0}}, 2, 47, 1, 30, 1},
    {"saludo", 0, {{}, {}}, 0, 48, 1, 31, 0},
    {"entrega_guardia", 12, {{CondType::QUEST_ACTIVE, "correo_guardia", 0}, {CondType::HAS_ITEM, "carta_guardia", 1}}, 2, 49, 2, 31, 4},
    {"pista_molino", 5, {{CondType::QUEST_ACTIVE, "molino", 0}, {}}, 1, 51, 1, 35, 0},
    {"amistad", 4, {{CondType::FRIENDSHIP, "guardia", 3}, {CondType::FLAG_FALSE, "amistad_guardia", 0}}, 2, 52, 1, 35, 1},
    {"saludo", 0, {{}, {}}, 0, 53, 1, 36, 0},
    {"correo_granjero", 12, {{CondType::QUEST_NONE, "correo_granjero", 0}, {}}, 1, 54, 1, 36, 2},
    {"correo_guardia", 12, {{CondType::QUEST_DONE, "correo_granjero", 0}, {CondType::QUEST_NONE, "correo_guardia", 0}}, 2, 55, 1, 38, 2},
    {"correo_pescador", 12, {{CondType::QUEST_DONE, "correo_guardia", 0}, {CondType::QUEST_NONE, "correo_pescador", 0}}, 2, 56, 1, 40, 2},
    {"amistad", 4, {{CondType::FRIENDSHIP, "posadera", 3}, {CondType::FLAG_FALSE, "amistad_posadera", 0}}, 2, 57, 1, 42, 1},
    {"descansar", 0, {{}, {}}, 0, 58, 2, 43, 1},
};

inline constexpr Npc NPCS[] = {
    {"granjero", {"Granjero", "Farmer"}, "personajes/retratos/granjero.bmp", "personajes/granjero.bmp", 0, 4},
    {"granjera", {"Granjera", "Farmer"}, "personajes/retratos/granjera.bmp", "personajes/granjera.bmp", 4, 3},
    {"tendero", {"Tendero", "Shopkeeper"}, "personajes/retratos/tendero.bmp", "personajes/tendero.bmp", 7, 3},
    {"herrera", {"Herrera", "Blacksmith"}, "personajes/retratos/herrera.bmp", "personajes/herrera.bmp", 10, 3},
    {"alcalde", {"Alcalde", "Mayor"}, "personajes/retratos/alcalde.bmp", "personajes/alcalde.bmp", 13, 5},
    {"anciana", {"Anciana", "Elder"}, "personajes/retratos/anciana.bmp", "personajes/anciana.bmp", 18, 3},
    {"nina", {"Nina", "Girl"}, "personajes/retratos/nina.bmp", "personajes/nina.bmp", 21, 2},
    {"nino", {"Nino", "Boy"}, "personajes/retratos/nino.bmp", "personajes/nino.bmp", 23, 2},
    {"medica", {"Medica", "Doctor"}, "personajes/retratos/medica.bmp", "personajes/medica.bmp", 25, 2},
    {"pescador", {"Pescador", "Fisher"}, "personajes/retratos/pescador.bmp", "personajes/pescador.bmp", 27, 3},
    {"panadero", {"Panadero", "Baker"}, "personajes/retratos/panadero.bmp", "personajes/panadero.bmp", 30, 2},
    {"maestro", {"Maestro", "Teacher"}, "personajes/retratos/maestro.bmp", "personajes/maestro.bmp", 32, 3},
    {"guardia", {"Guardia", "Guard"}, "personajes/retratos/guardia.bmp", "personajes/guardia.bmp", 35, 4},
    {"posadera", {"Posadera", "Innkeeper"}, "personajes/retratos/posadera.bmp", "personajes/posadera.bmp", 39, 5},
};

inline constexpr int NPC_COUNT = 14;
inline constexpr int DIALOGUE_COUNT = 44;
inline constexpr int LINE_COUNT = 60;
inline constexpr int ACTION_COUNT = 44;

inline constexpr const char* tr(Lang lang, const char* es, const char* en) {
    return lang == Lang::EN ? en : es;
}

} // namespace dialogos
