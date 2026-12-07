// Assets separados por forma (22 sprite_items).
// Copia creatures_items/*.bmp y *.json a farm-gba/graphics/.
#pragma once

#include "bn_sprite_ptr.h"
#include "bn_sprite_items_rumi.h"
#include "bn_sprite_items_rumion.h"
#include "bn_sprite_items_brasa.h"
#include "bn_sprite_items_brason.h"
#include "bn_sprite_items_brasario.h"
#include "bn_sprite_items_marea.h"
#include "bn_sprite_items_mareon.h"
#include "bn_sprite_items_mareasol.h"
#include "bn_sprite_items_brota.h"
#include "bn_sprite_items_broton.h"
#include "bn_sprite_items_arboreo.h"
#include "bn_sprite_items_terra.h"
#include "bn_sprite_items_terraton.h"
#include "bn_sprite_items_brisa.h"
#include "bn_sprite_items_vendaval.h"
#include "bn_sprite_items_tempestad.h"
#include "bn_sprite_items_zumbi.h"
#include "bn_sprite_items_enjambre.h"
#include "bn_sprite_items_aguijon.h"
#include "bn_sprite_items_voltin.h"
#include "bn_sprite_items_voltazo.h"
#include "bn_sprite_items_voltan.h"

namespace farm
{

inline bn::sprite_ptr create_creature_sprite(int species, int x, int y)
{
    switch(species)
    {
        case 0: return bn::sprite_items::rumi.create_sprite(x, y);
        case 1: return bn::sprite_items::rumion.create_sprite(x, y);
        case 2: return bn::sprite_items::brasa.create_sprite(x, y);
        case 3: return bn::sprite_items::brason.create_sprite(x, y);
        case 4: return bn::sprite_items::brasario.create_sprite(x, y);
        case 5: return bn::sprite_items::marea.create_sprite(x, y);
        case 6: return bn::sprite_items::mareon.create_sprite(x, y);
        case 7: return bn::sprite_items::mareasol.create_sprite(x, y);
        case 8: return bn::sprite_items::brota.create_sprite(x, y);
        case 9: return bn::sprite_items::broton.create_sprite(x, y);
        case 10: return bn::sprite_items::arboreo.create_sprite(x, y);
        case 11: return bn::sprite_items::terra.create_sprite(x, y);
        case 12: return bn::sprite_items::terraton.create_sprite(x, y);
        case 13: return bn::sprite_items::brisa.create_sprite(x, y);
        case 14: return bn::sprite_items::vendaval.create_sprite(x, y);
        case 15: return bn::sprite_items::tempestad.create_sprite(x, y);
        case 16: return bn::sprite_items::zumbi.create_sprite(x, y);
        case 17: return bn::sprite_items::enjambre.create_sprite(x, y);
        case 18: return bn::sprite_items::aguijon.create_sprite(x, y);
        case 19: return bn::sprite_items::voltin.create_sprite(x, y);
        case 20: return bn::sprite_items::voltazo.create_sprite(x, y);
        case 21: return bn::sprite_items::voltan.create_sprite(x, y);
        default: return bn::sprite_items::rumi.create_sprite(x, y);
    }
}

inline void set_creature_tiles(bn::sprite_ptr& sprite, int species)
{
    switch(species)
    {
        case 0: sprite.set_tiles(bn::sprite_items::rumi.tiles_item()); break;
        case 1: sprite.set_tiles(bn::sprite_items::rumion.tiles_item()); break;
        case 2: sprite.set_tiles(bn::sprite_items::brasa.tiles_item()); break;
        case 3: sprite.set_tiles(bn::sprite_items::brason.tiles_item()); break;
        case 4: sprite.set_tiles(bn::sprite_items::brasario.tiles_item()); break;
        case 5: sprite.set_tiles(bn::sprite_items::marea.tiles_item()); break;
        case 6: sprite.set_tiles(bn::sprite_items::mareon.tiles_item()); break;
        case 7: sprite.set_tiles(bn::sprite_items::mareasol.tiles_item()); break;
        case 8: sprite.set_tiles(bn::sprite_items::brota.tiles_item()); break;
        case 9: sprite.set_tiles(bn::sprite_items::broton.tiles_item()); break;
        case 10: sprite.set_tiles(bn::sprite_items::arboreo.tiles_item()); break;
        case 11: sprite.set_tiles(bn::sprite_items::terra.tiles_item()); break;
        case 12: sprite.set_tiles(bn::sprite_items::terraton.tiles_item()); break;
        case 13: sprite.set_tiles(bn::sprite_items::brisa.tiles_item()); break;
        case 14: sprite.set_tiles(bn::sprite_items::vendaval.tiles_item()); break;
        case 15: sprite.set_tiles(bn::sprite_items::tempestad.tiles_item()); break;
        case 16: sprite.set_tiles(bn::sprite_items::zumbi.tiles_item()); break;
        case 17: sprite.set_tiles(bn::sprite_items::enjambre.tiles_item()); break;
        case 18: sprite.set_tiles(bn::sprite_items::aguijon.tiles_item()); break;
        case 19: sprite.set_tiles(bn::sprite_items::voltin.tiles_item()); break;
        case 20: sprite.set_tiles(bn::sprite_items::voltazo.tiles_item()); break;
        case 21: sprite.set_tiles(bn::sprite_items::voltan.tiles_item()); break;
        default: break;
    }
}

} // namespace farm
