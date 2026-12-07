// Especies originales para farm-gba.
// 22 formas: 8 base + 8 evoluciones + 6 terceras etapas.
// Integrar en include/ junto a game_types.h.
#pragma once

#include <cstdint>

#include "game_types.h"

namespace farm
{
namespace original
{

enum class original_id : std::uint8_t
{
    RUMI = 0, RUMION,
    BRASA, BRASON, BRASARIO,
    MAREA, MAREON, MAREASOL,
    BROTA, BROTON, ARBOREO,
    TERRA, TERRATON,
    BRISA, VENDAVAL, TEMPESTAD,
    ZUMBI, ENJAMBRE, AGUIJON,
    VOLTIN, VOLTAZO, VOLTAN,
    COUNT
};

struct original_species
{
    const char* id;
    const char* name;
    element type;
    job default_job;
    std::uint8_t sprite_index;
    std::int8_t evolves_to;    // -1 = forma final
    std::uint8_t evolve_days;  // dias para llegar a evolves_to
    std::uint8_t stage;        // 1, 2 o 3
};

// sprite_index -> asset (relativo a sprites-nuevos/):
//  0 rumi.bmp                       11 terra.bmp
//  1 evoluciones/rumion.bmp         12 evoluciones/terraton.bmp
//  2 brasa.bmp                      13 brisa.bmp
//  3 evoluciones/brason.bmp         14 evoluciones/vendaval.bmp
//  4 evoluciones/brasario.bmp       15 evoluciones/tempestad.bmp
//  5 marea.bmp                      16 zumbi.bmp
//  6 evoluciones/mareon.bmp         17 evoluciones/enjambre.bmp
//  7 evoluciones/mareasol.bmp       18 evoluciones/aguijon.bmp
//  8 brota.bmp                      19 ../criatura_original/voltin.bmp
//  9 evoluciones/broton.bmp         20 evoluciones/voltazo.bmp
// 10 evoluciones/arboreo.bmp        21 evoluciones/voltan.bmp
inline constexpr original_species species[] = {
    { "rumi",      "Rumi",      element::normal,   job::none,        0,  1,  4, 1 },
    { "rumion",    "Rumion",    element::normal,   job::none,        1, -1,  0, 2 },
    { "brasa",     "Brasa",     element::fire,     job::cook,        2,  3,  5, 1 },
    { "brason",    "Brason",    element::fire,     job::cook,        3,  4, 11, 2 },
    { "brasario",  "Brasario",  element::fire,     job::cook,        4, -1,  0, 3 },
    { "marea",     "Marea",     element::water,    job::waterer,     5,  6,  5, 1 },
    { "mareon",    "Mareon",    element::water,    job::waterer,     6,  7, 11, 2 },
    { "mareasol",  "Mareasol",  element::water,    job::waterer,     7, -1,  0, 3 },
    { "brota",     "Brota",     element::grass,    job::farmer,      8,  9,  6, 1 },
    { "broton",    "Broton",    element::grass,    job::farmer,      9, 10, 12, 2 },
    { "arboreo",   "Arboreo",   element::grass,    job::farmer,     10, -1,  0, 3 },
    { "terra",     "Terra",     element::ground,   job::builder,    11, 12,  7, 1 },
    { "terraton",  "Terraton",  element::ground,   job::builder,    12, -1,  0, 2 },
    { "brisa",     "Brisa",     element::flying,   job::none,       13, 14,  6, 1 },
    { "vendaval",  "Vendaval",  element::flying,   job::none,       14, 15, 11, 2 },
    { "tempestad", "Tempestad", element::flying,   job::none,       15, -1,  0, 3 },
    { "zumbi",     "Zumbi",     element::bug,      job::farmer,     16, 17,  7, 1 },
    { "enjambre",  "Enjambre",  element::bug,      job::farmer,     17, 18, 12, 2 },
    { "aguijon",   "Aguijon",   element::bug,      job::farmer,     18, -1,  0, 3 },
    { "voltin",    "Voltin",    element::electric, job::electrician,19, 20,  8, 1 },
    { "voltazo",   "Voltazo",   element::electric, job::electrician,20, 21, 12, 2 },
    { "voltan",    "Voltan",    element::electric, job::electrician,21, -1,  0, 3 },
};

inline constexpr int species_count = static_cast<int>(original_id::COUNT);

static_assert(species_count == 22, "actualiza species_count");

inline constexpr const original_species& get(original_id id)
{
    return species[static_cast<int>(id)];
}

inline constexpr bool can_evolve(const original_species& entry)
{
    return entry.evolves_to >= 0;
}

} // namespace original
} // namespace farm
