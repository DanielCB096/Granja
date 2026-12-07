#ifndef FARM_EVOLUTION_H
#define FARM_EVOLUTION_H

#include "bn_blending.h"
#include "bn_camera_ptr.h"
#include "bn_core.h"
#include "bn_fixed.h"
#include "bn_vector.h"

#include "creature.h"
#include "species_originales.h"

namespace farm
{

struct evolution_event
{
    int creature_index;
    int from;
    int to;
};

// The species index must match the frame order of the creatures sprite sheet
// and farm::species_table.
inline bool can_evolve(int species_index, int days_alive)
{
    if(species_index < 0 || species_index >= original::species_count)
    {
        return false;
    }

    const original::original_species& entry = original::species[species_index];
    return entry.evolves_to >= 0 && days_alive >= entry.evolve_days;
}

// Blocking evolution effect: white fade + camera shake + tile swap.
// Call it when no other UI transition is running.
inline void play_evolution(creature& target, int to_species, bn::camera_ptr camera)
{
    bn::fixed base_x = camera.x();
    bn::fixed base_y = camera.y();

    bn::blending::set_white_fade_color();

    // Fade to white.
    for(int i = 0; i <= 16; ++i)
    {
        bn::blending::set_fade_alpha(bn::fixed(i) / bn::fixed(16));
        bn::fixed shake = (i & 1) ? bn::fixed(1) : bn::fixed(-1);
        camera.set_position(base_x + shake, base_y);
        bn::core::update();
    }

    // Hold at full white.
    for(int i = 0; i < 10; ++i)
    {
        bn::core::update();
    }

    // Swap the sprite while the screen is white.
    target.set_species(to_species);

    // Fade back.
    for(int i = 16; i >= 0; --i)
    {
        bn::blending::set_fade_alpha(bn::fixed(i) / bn::fixed(16));
        bn::fixed shake = (i & 1) ? bn::fixed(1) : bn::fixed(-1);
        camera.set_position(base_x + shake, base_y);
        bn::core::update();
    }

    camera.set_position(base_x, base_y);
    bn::blending::set_fade_alpha(bn::fixed(0));
}

// Evolves at most one creature per call. It resets that creature's day counter.
inline evolution_event try_evolve(bn::vector<creature, 8>& creatures,
                                  unsigned char* days_alive,
                                  bn::camera_ptr camera)
{
    for(int index = 0; index < creatures.size(); ++index)
    {
        int from = creatures[index].species_index();

        if(can_evolve(from, days_alive[index]))
        {
            int to = original::species[from].evolves_to;
            play_evolution(creatures[index], to, camera);
            days_alive[index] = 0;
            return { index, from, to };
        }
    }

    return { -1, -1, -1 };
}

} // namespace farm

#endif
