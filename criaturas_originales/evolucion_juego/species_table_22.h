// Tabla de 22 formas compatible con farm::species_info.
// Copia estas filas en game_types.h (reemplazando species_table y species_count)
// o incluye este header y cambia las referencias a farm::species_table.
#pragma once

#include "game_types.h"

namespace farm
{

inline constexpr species_info original_species_table[] = {
    { "Rumi",      element::normal,   job::none,        0  },
    { "Rumion",    element::normal,   job::none,        1  },
    { "Brasa",     element::fire,     job::cook,        2  },
    { "Brason",    element::fire,     job::cook,        3  },
    { "Brasario",  element::fire,     job::cook,        4  },
    { "Marea",     element::water,    job::waterer,     5  },
    { "Mareon",    element::water,    job::waterer,     6  },
    { "Mareasol",  element::water,    job::waterer,     7  },
    { "Brota",     element::grass,    job::farmer,      8  },
    { "Broton",    element::grass,    job::farmer,      9  },
    { "Arboreo",   element::grass,    job::farmer,      10 },
    { "Terra",     element::ground,   job::builder,     11 },
    { "Terraton",  element::ground,   job::builder,     12 },
    { "Brisa",     element::flying,   job::none,        13 },
    { "Vendaval",  element::flying,   job::none,        14 },
    { "Tempestad", element::flying,   job::none,        15 },
    { "Zumbi",     element::bug,      job::farmer,      16 },
    { "Enjambre",  element::bug,      job::farmer,      17 },
    { "Aguijon",   element::bug,      job::farmer,      18 },
    { "Voltin",    element::electric, job::electrician, 19 },
    { "Voltazo",   element::electric, job::electrician, 20 },
    { "Voltan",    element::electric, job::electrician, 21 },
};

inline constexpr int original_species_table_count = 22;

} // namespace farm
