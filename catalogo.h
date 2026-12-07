// Generado automaticamente desde catalogo.json. No editar a mano.
// farm-gba / Butano - datos de cultivos, tienda e inventario.
#pragma once

#include <cstdint>

namespace catalogo {

enum class CropId : std::uint8_t {
    LECHUGA = 0,
    ZANAHORIA = 1,
    PATATA = 2,
    CEBOLLA = 3,
    TOMATE = 4,
    MAIZ = 5,
    FRESA = 6,
    CALABACIN = 7,
    PIMIENTO = 8,
    CHILE = 9,
    BERENJENA = 10,
    CALABAZA = 11,
    SANDIA = 12,
    UVA = 13,
    COUNT
};

enum class Category : std::uint8_t { VERDURA = 0, FRUTA = 1 };

struct CropDef {
    CropId id;
    const char* name;
    Category category;
    std::uint8_t tier;
    std::uint16_t seed_buy;
    std::uint16_t seed_sell;
    std::uint16_t product_sell;
    std::uint16_t growth_hours;
    std::uint8_t stage_hours[4];
    std::uint8_t yield;
    std::int16_t regrow_hours; // -1 = no rebrota
};

inline constexpr CropDef CROPS[] = {
    {CropId::LECHUGA, "Lechuga", Category::VERDURA, 1, 4, 2, 10, 12, {0, 4, 8, 12}, 2, -1},
    {CropId::ZANAHORIA, "Zanahoria", Category::VERDURA, 1, 5, 2, 12, 16, {0, 5, 11, 16}, 2, -1},
    {CropId::PATATA, "Patata", Category::VERDURA, 1, 7, 3, 14, 20, {0, 7, 13, 20}, 3, -1},
    {CropId::CEBOLLA, "Cebolla", Category::VERDURA, 1, 8, 4, 18, 24, {0, 8, 16, 24}, 2, -1},
    {CropId::TOMATE, "Tomate", Category::VERDURA, 2, 10, 5, 22, 28, {0, 9, 19, 28}, 3, 18},
    {CropId::MAIZ, "Maiz", Category::VERDURA, 2, 11, 5, 24, 36, {0, 12, 24, 36}, 3, -1},
    {CropId::FRESA, "Fresa", Category::FRUTA, 2, 12, 6, 26, 32, {0, 11, 21, 32}, 3, 20},
    {CropId::CALABACIN, "Calabacin", Category::VERDURA, 2, 13, 6, 28, 30, {0, 10, 20, 30}, 3, 20},
    {CropId::PIMIENTO, "Pimiento", Category::VERDURA, 3, 14, 7, 30, 36, {0, 12, 24, 36}, 3, 24},
    {CropId::CHILE, "Chile", Category::VERDURA, 3, 15, 7, 32, 38, {0, 13, 25, 38}, 3, 24},
    {CropId::BERENJENA, "Berenjena", Category::VERDURA, 3, 16, 8, 36, 40, {0, 13, 27, 40}, 2, 28},
    {CropId::CALABAZA, "Calabaza", Category::VERDURA, 4, 20, 10, 45, 48, {0, 16, 32, 48}, 2, -1},
    {CropId::SANDIA, "Sandia", Category::FRUTA, 4, 25, 12, 55, 56, {0, 19, 37, 56}, 2, -1},
    {CropId::UVA, "Uva", Category::FRUTA, 4, 24, 12, 45, 60, {0, 20, 40, 60}, 3, 30},
};

inline constexpr int CROP_COUNT = static_cast<int>(CropId::COUNT);
inline constexpr int STAGE_COUNT = 4;
inline constexpr const char* STAGE_NAMES[STAGE_COUNT] = {"brote", "joven", "maduro", "cosecha"};

inline constexpr const CropDef& crop(CropId id) {
    return CROPS[static_cast<int>(id)];
}

inline constexpr std::uint16_t profit_per_cycle(const CropDef& c) {
    return static_cast<std::uint16_t>(c.yield * c.product_sell - c.seed_buy);
}

// Devuelve el frame 0..3 segun las horas acumuladas de crecimiento.
inline constexpr std::uint8_t stage_for_hours(const CropDef& c, std::uint16_t hours) {
    return hours >= c.stage_hours[3] ? 3 : hours >= c.stage_hours[2] ? 2 : hours >= c.stage_hours[1] ? 1 : 0;
}

static_assert(CROP_COUNT == 14, "actualiza CROP_COUNT");

// Assets (rutas en catalogo.json):
//   cultivos/<id>.bmp            -> hoja de 4 frames de 32x32
//   iconos/producto/<id>.bmp     -> icono 16x16
//   iconos/semilla/<id>.bmp      -> icono 16x16

} // namespace catalogo
