(function (global) {
    'use strict';

    const SAVE_KEY = 'poke-farm-2d-save-v1';
    const SAVE_SLOTS_KEY = 'poke-farm-2d-slots-v1';
    const ACTIVE_SAVE_SLOT_KEY = 'poke-farm-2d-active-slot-v1';
    const CONTROL_SETTINGS_KEY = 'poke-farm-2d-controls-v1';
    const AUDIO_SETTINGS_KEY = 'poke-farm-2d-audio-v1';
    const CONTROL_SPEED_MIN = 70;
    const CONTROL_SPEED_MAX = 180;
    const CONTROL_ACTIONS = ['up', 'down', 'left', 'right', 'interact'];
    const DEFAULT_AUDIO_SETTINGS = Object.freeze({ music: 100, effects: 100, ambience: 55, enabled: true });
    const DEFAULT_CONTROL_SETTINGS = Object.freeze({
        keys: Object.freeze({ up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', interact: 'KeyE' }),
        movementSpeed: 112
    });
    const RESERVED_CONTROL_CODES = new Set([
        'Escape', 'KeyG', 'KeyK', 'KeyL', 'KeyM', 'KeyN', 'KeyO', 'KeyP', 'KeyQ', 'Digit1', 'Digit2', 'Digit3', 'Digit4'
    ]);
    const ARROW_CONTROL_ACTIONS = Object.freeze({
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right'
    });
    const SAVE_SLOT_IDS = ['slot-1', 'slot-2', 'slot-3'];
    const WORLD = { width: 768, height: 448, tile: 32 };
    const MAX_PLOT_NAME_LENGTH = 12;
    const MAX_SNAIL_NICKNAME_LENGTH = 12;
    const MAX_DECORATION_NAME_LENGTH = 24;
    const DECORATION_NAME_INTERACTION_RANGE = 56;
    const MAX_MAP_MARKERS = 3;
    const MAX_MAP_MARKER_NAME_LENGTH = 40;
    const DEFAULT_FARM_NAME = 'Granja Brisa';
    const MAX_FARM_NAME_LENGTH = 24;
    const LOCATION_NAMES = {
        farm: 'Granja Brisa',
        house: 'Casa',
        village: 'Villa Semilla',
        meadow: 'Prado del Río',
        'meadow-riverbank': 'Remanso del Prado',
        forest: 'Bosque de los Susurros',
        lookout: 'Mirador de las constelaciones',
        greenhouse: 'Invernadero comunitario',
        'grandma-house': 'Casa de la anciana'
    };
    const EXPLORATION_NOTES = Object.freeze({
        farm: 'Los bancales de Granja Brisa guardan el comienzo de todas las aventuras.',
        house: 'En casa, el aroma del fogón se mezcla con la calma del jardín.',
        village: 'En Villa Semilla, cada saludo parece conocer una historia del valle.',
        meadow: 'El río cruza el prado entre hierbas silvestres y caminos al bosque.',
        'meadow-riverbank': 'Al otro lado del puente, el remanso guarda una piedra marcada por el agua.',
        forest: 'En el Bosque de los Susurros, las hojas cuentan secretos al viento.',
        lookout: 'Desde el mirador, las constelaciones dibujan rutas sobre el valle.',
        greenhouse: 'El invernadero comunitario conserva cultivos incluso cuando cambia la estación.',
        'grandma-house': 'La casa de la anciana huele a recuerdos y a té recién hecho.'
    });
    const POSTCARD_DEFINITIONS = Object.freeze([
        { id: 'postal-granja', location: 'farm', name: 'La primera luz', scene: 'Los bancales de Granja Brisa al comenzar el día.', clue: 'Los cultivos que iniciaron tu aventura.' },
        { id: 'postal-casa', location: 'house', name: 'Fogón con lluvia', scene: 'El fogón encendido mientras llueve sobre el tejado.', clue: 'Busca un techo de madera junto a los bancales.' },
        { id: 'postal-villa', location: 'village', name: 'Plaza entre saludos', scene: 'La plaza de Villa Semilla llena de conversaciones.', clue: 'La plaza donde se reúnen los vecinos.' },
        { id: 'postal-prado', location: 'meadow', name: 'Curva del río', scene: 'El río serpentea entre flores silvestres.', clue: 'Flores y agua al este de Villa Semilla.' },
        { id: 'postal-bosque', location: 'forest', name: 'Sendero susurrante', scene: 'Un rayo de sol atraviesa los árboles del bosque.', clue: 'Sigue el camino del prado hacia el Bosque de los Susurros.' },
        { id: 'postal-mirador', location: 'lookout', name: 'Cielo del valle', scene: 'Las constelaciones sobre el valle desde las alturas.', clue: 'En lo alto, al final del camino oriental del prado.' },
        { id: 'postal-invernadero', location: 'greenhouse', name: 'Verde bajo cristal', scene: 'Las hileras del invernadero comunitario.', clue: 'Una construcción comunitaria junto a la granja.' },
        { id: 'postal-casa-anciana', location: 'grandma-house', name: 'Té de la montaña', scene: 'Una taza de té junto a la ventana de la montaña.', clue: 'Una casa tranquila al otro lado de Villa Semilla.' }
    ]);
    const HOUSE_ENTRANCE = { x: 97, y: 150 };
    const HOUSE_EXIT = { x: 384, y: 394 };
    const HOUSE_BED = { x: 600, y: 136 };
    const HOUSE_STOVE = { x: 148, y: 226 };
    const HOUSE_BLOCKERS = [
        { x: 28, y: 0, w: 712, h: 44 },
        { x: 0, y: 0, w: 28, h: WORLD.height },
        { x: 740, y: 0, w: 28, h: WORLD.height },
        { x: 0, y: 408, w: 344, h: 40 },
        { x: 424, y: 408, w: 344, h: 40 },
        { x: 66, y: 74, w: 138, h: 58 },
        { x: 292, y: 130, w: 152, h: 80 },
        { x: 516, y: 84, w: 168, h: 88 },
        { x: 556, y: 244, w: 148, h: 38 },
        { x: 100, y: 202, w: 96, h: 48 },
        { x: 274, y: 236, w: 52, h: 44 }
    ];
    const HOUSE_PRESERVING_STATION = { x: 300, y: 260 };
    const FARM_MONUMENT_POSITION = { x: 370, y: 110 };
    const FARM_MONUMENT_BLOCKER = { x: 370, y: 110, w: 48, h: 56 };
    const SNAIL_RACE_STALL = Object.freeze({ x: 392, y: 352, width: 88, height: 38, centerX: 436, centerY: 371, interactionRadius: 54 });
    const SNAIL_RACE_SNAILS = Object.freeze([
        Object.freeze({ id: 'lima', name: 'Lima', style: 'Paso constante', speed: 0.9 }),
        Object.freeze({ id: 'canela', name: 'Canela', style: 'Salida veloz', speed: 1.05 }),
        Object.freeze({ id: 'musgo', name: 'Musgo', style: 'Ritmo paciente', speed: 0.95 })
    ]);
    const SNAIL_RACE_EVENTS = Object.freeze([
        Object.freeze({ id: 'sendero-hojas', name: 'Sendero de hojas', distance: 8, rivalSpeed: 0.9, reward: 24 }),
        Object.freeze({ id: 'vuelta-calabazas', name: 'Vuelta de calabazas', distance: 10, rivalSpeed: 1.05, reward: 36 }),
        Object.freeze({ id: 'gran-premio-huerto', name: 'Gran premio del huerto', distance: 12, rivalSpeed: 1.2, reward: 52 })
    ]);
    const SNAIL_RACE_SHELLS = Object.freeze([
        Object.freeze({ id: 'natural', name: 'Caparazón natural', color: '#98704f', milestonePoints: 0 }),
        Object.freeze({ id: 'bronce', name: 'Bronce del huerto', color: '#b87333', milestonePoints: 3 }),
        Object.freeze({ id: 'plata', name: 'Plata de la liga', color: '#aeb8c1', milestonePoints: 6 }),
        Object.freeze({ id: 'oro', name: 'Oro de la liga', color: '#d7ad35', milestonePoints: 9 })
    ]);
    const SNAIL_RACE_PLACE_POINTS = Object.freeze([3, 2, 1]);
    const SNAIL_RACE_WEEKLY_PRIZE = 60;
    const SNAIL_RACE_MAX_TRAINING = 3;
    const SNAIL_RACE_TRAINING_BONUS = 0.15;
    const SNAIL_RACE_SPONSOR_BONUS = 0.15;
    const RAINWATER_TANK_POSITION = { x: 392, y: 278 };
    const STREAM_BRIDGES = Object.freeze([
        Object.freeze({
            id: 'pasarela_norte',
            name: 'Pasarela del remanso',
            x: 580,
            y: 260,
            width: 122,
            height: 26,
            approachX: 560,
            approachY: 273,
            interactionRadius: 30,
            materials: Object.freeze({ barro: 2, mineral_cobre: 1 })
        }),
        Object.freeze({
            id: 'pasarela_sur',
            name: 'Pasarela de la curva',
            x: 580,
            y: 332,
            width: 122,
            height: 26,
            approachX: 560,
            approachY: 345,
            interactionRadius: 32,
            materials: Object.freeze({ barro: 2, mineral_cobre: 1 })
        })
    ]);
    const STREAM_BANK_BLOCKERS = Object.freeze([
        Object.freeze({ x: 580, y: 250, w: 122, h: 10 }),
        Object.freeze({ x: 580, y: 286, w: 122, h: 46 }),
        Object.freeze({ x: 580, y: 358, w: 122, h: 1 })
    ]);
    const WEATHER_STATION_POSITION = { x: 442, y: 276 };
    const GREENHOUSE_BUILD_SITE = { x: 480, y: 165 };
    const GREENHOUSE_DOOR = { x: 590, y: 160 };
    const GREENHOUSE_EXIT = { x: 384, y: 420 };
    const FARM_STORAGE_CHEST = { x: 154, y: 145, w: 32, h: 32 };
    const FARM_MAILBOX_POSITION = { x: 214, y: 154, centerX: 226, centerY: 168, interactionRadius: 46 };
    const FARM_MAILBOX_BLOCKER = { x: 214, y: 154, w: 24, h: 28 };
    const SEED_ORDER_PACKAGE_SIZE = 5;
    const SEED_ORDER_DELIVERY_DAYS = 2;
    const FISH_POND_SITE = { x: 610, y: 266 };
    const FISH_POND_INTERACTION_RADIUS = 58;
    const FISH_POND_COST = 80;
    const FISH_POND_CAPACITY = 3;
    const FISH_POND_PRODUCTION_DAYS = 3;
    const CREATURE_REFUGE_BUILD_COST = 90;
    const CREATURE_REFUGE_UPGRADE_COST = 160;
    const CREATURE_REFUGE_MAX_LEVEL = 2;
    const CREATURE_REFUGE_ZONES = Object.freeze({
        meadow: 'Prado del Río',
        forest: 'Bosque de los Susurros'
    });
    const CREATURE_REFUGE_SPECIES = Object.freeze([
        { id: 'brisa', name: 'Brisa', zone: 'meadow', minimumLevel: 1, preferenceItemId: 'fresa', rewardCoins: 12 },
        { id: 'marea', name: 'Marea', zone: 'meadow', minimumLevel: 1, preferenceItemId: 'zanahoria', rewardCoins: 14 },
        { id: 'rumi', name: 'Rumi', zone: 'forest', minimumLevel: 1, preferenceItemId: 'lechuga', rewardCoins: 15 },
        { id: 'zumbi', name: 'Zumbi', zone: 'forest', minimumLevel: 1, preferenceItemId: 'fresa', rewardCoins: 16 },
        { id: 'brasa', name: 'Brasa', zone: 'meadow', minimumLevel: 2, preferenceItemId: 'lechuga', rewardCoins: 20 },
        { id: 'terra', name: 'Terra', zone: 'forest', minimumLevel: 2, preferenceItemId: 'zanahoria', rewardCoins: 22 }
    ].map((species) => Object.freeze(species)));
    const CREATURE_REFUGE_FOOD_IDS = Object.freeze([
        ...new Set(CREATURE_REFUGE_SPECIES.map((species) => species.preferenceItemId))
    ]);
    const FARM_SEED_PRESS_SITE = Object.freeze({
        x: 260,
        y: 380,
        centerX: 276,
        centerY: 370,
        interactionRadius: 52
    });
    const FARM_SEED_PRESS_BLOCKER = Object.freeze({ x: 260, y: 380, w: 32, h: 28 });
    const SEED_PRESS_DURATION_DAYS = 1;
    const SEED_PRESS_INPUT_CROPS = 3;
    const SEED_PRESS_OUTPUT_SEEDS = 2;
    const SEED_PRESS_BUILD_COST = 60;
    const CHICKEN_COOP_SITE = Object.freeze({ x: 570, y: 350 });
    const CHICKEN_COOP_BLOCKER = Object.freeze({ x: 544, y: 314, w: 52, h: 32 });
    const CHICKEN_COOP_INTERACTION_RADIUS = 58;
    const CHICKEN_COOP_COST = 90;
    const CHICKEN_COOP_CAPACITY = 3;
    const CHICKEN_COOP_MAX_CHICKENS = 6;
    const CHICKEN_EGG_INCUBATION_DAYS = 3;
    const CHICKEN_EGG_INCUBATION_MAIZE = 1;
    const GOAT_STABLE_SITE = Object.freeze({ x: 95, y: 260 });
    const GOAT_STABLE_BLOCKER = Object.freeze({ x: 66, y: 227, w: 58, h: 35 });
    const GOAT_STABLE_INTERACTION_RADIUS = 58;
    const GOAT_STABLE_DEFINITION = Object.freeze({
        cost: 70,
        materials: Object.freeze({ barro: 2, hierba_aromatica: 1 })
    });
    const GOAT_STABLE_CAPACITY = 3;
    const GOAT_STABLE_STARTING_GOATS = 2;
    const GOAT_STABLE_UPGRADES = Object.freeze([
        Object.freeze({
            level: 1,
            cost: 120,
            materials: Object.freeze({ barro: 3, hierba_aromatica: 2 }),
            additionalGoats: 2
        }),
        Object.freeze({
            level: 2,
            cost: 220,
            materials: Object.freeze({ barro: 5, hierba_aromatica: 3 }),
            additionalGoats: 2
        })
    ]);
    const GOAT_STABLE_FEED_ITEM_ID = 'zanahoria';
    const GOAT_STABLE_MILK_PRODUCT = Object.freeze({ id: 'leche_cabra', name: 'Leche de cabra', sell: 22 });
    const ANIMAL_AFFINITY_MAX = 6;
    const ANIMAL_AFFINITY_REWARD_THRESHOLDS = Object.freeze([3, 6]);
    const PRODUCT_MUSEUM_DOOR = { x: 468, y: 112 };
    const REST_DURATION_HOURS = 2;
    const REST_SPOTS = Object.freeze([
        { id: 'banca-plaza', type: 'bench', location: 'village', x: 476, y: 292, interactionRadius: 48, drawX: 460, drawY: 280, blocker: { x: 460, y: 278, w: 32, h: 18 } },
        { id: 'banca-paseo', type: 'bench', location: 'village', x: 548, y: 292, interactionRadius: 48, drawX: 532, drawY: 280, blocker: { x: 532, y: 278, w: 32, h: 18 } },
        { id: 'fogata-prado', type: 'campfire', location: 'meadow', x: 476, y: 324, interactionRadius: 52, drawX: 460, drawY: 308, blocker: { x: 464, y: 307, w: 24, h: 20 } }
    ]);
    const SEASONAL_FAIR_STALL = { x: 148, y: 154, width: 72, centerX: 184, centerY: 184, interactionRadius: 42 };
    const VILLAGE_TRAVELING_THEATER = Object.freeze({
        x: 344,
        y: 306,
        width: 80,
        height: 42,
        centerX: 384,
        centerY: 340,
        interactionRadius: 38
    });
    const THEATER_FIRST_VISIT_DAY = 5;
    const THEATER_VISIT_INTERVAL = 7;
    const THEATER_ATTENDANCE_REWARD = 8;
    const SMITHY_POSITION = { x: 104, y: 136 };
    const SMITHY_INTERACTION_RADIUS = 44;
    const SEASONAL_FAIR_STALL_BLOCKER = { x: 144, y: 166, w: 80, h: 28 };
    const GRANDMA_HOUSE_ENTRANCE = { x: 230, y: 160 };
    const GRANDMA_HOUSE_EXIT = { x: 384, y: 394 };
    const PLOT_POSITIONS = Array.from({ length: 12 }, (_, index) => ({
        x: 210 + (index % 4) * 46,
        y: 207 + Math.floor(index / 4) * 48
    }));
    const FIELD_PLOT_POSITIONS = Array.from({ length: 8 }, (_, index) => ({
        x: 190 + (index % 4) * 42,
        y: 194 + Math.floor(index / 4) * 48
    }));
    const FARM_EXPANSION_DEFINITIONS = [
        {
            id: 'huerto_oriental',
            name: 'Bancal oriental',
            cost: 90,
            materials: { bayas_silvestres: 2, hierba_aromatica: 1 },
            level: 1
        },
        {
            id: 'huerto_sur',
            name: 'Bancal del sur',
            cost: 160,
            materials: { hierba_aromatica: 2, seta_del_prado: 2 },
            level: 2
        }
    ];
    const FARM_SPECIALIZATION_DEFINITIONS = [
        {
            id: 'horticultura',
            name: 'Horticultura',
            cost: 90,
            materials: { bayas_silvestres: 2, hierba_aromatica: 1 },
            bonusDescription: 'Cada cosecha produce una unidad extra.'
        },
        {
            id: 'ganaderia_fantastica',
            name: 'Ganadería fantástica',
            cost: 110,
            materials: { bayas_silvestres: 2, seta_del_prado: 2 },
            bonusDescription: 'Brotón recoge una segunda parcela madura cada mañana.'
        },
        {
            id: 'agricultura_artesanal',
            name: 'Agricultura artesanal',
            cost: 100,
            materials: { hierba_aromatica: 2, seta_del_prado: 1 },
            bonusDescription: 'Cada receta preparada produce una ración extra.'
        }
    ];
    const FRUIT_TREE_DEFINITIONS = [
        {
            id: 'manzano',
            name: 'Manzano',
            tier: 2,
            category: 'fruta',
            description: 'Un árbol resistente que da manzanas cada temporada.',
            seed: { id: 'semilla_manzano', name: 'Plantón de manzano', buy: 18, sell: 0 },
            product: { id: 'manzana', name: 'Manzana', sell: 18 },
            growth: { hours: 72, stage_hours: [0, 24, 48, 72], stages: 4, yield: 3, regrow_hours: null },
            fruitTree: { maturationDays: 3, regrowDays: 2, leafColor: '#5f9953', fruitColor: '#d9534f' }
        },
        {
            id: 'peral',
            name: 'Peral',
            tier: 2,
            category: 'fruta',
            description: 'Un árbol de copa clara que produce peras dulces.',
            seed: { id: 'semilla_peral', name: 'Plantón de peral', buy: 22, sell: 0 },
            product: { id: 'pera', name: 'Pera', sell: 22 },
            growth: { hours: 96, stage_hours: [0, 32, 64, 96], stages: 4, yield: 2, regrow_hours: null },
            fruitTree: { maturationDays: 4, regrowDays: 3, leafColor: '#7c9f55', fruitColor: '#e7ca62' }
        },
        {
            id: 'cerezo',
            name: 'Cerezo',
            tier: 2,
            category: 'fruta',
            description: 'Un árbol de flores rosadas que vuelve a dar cerezas.',
            seed: { id: 'semilla_cerezo', name: 'Plantón de cerezo', buy: 25, sell: 0 },
            product: { id: 'cereza', name: 'Cereza', sell: 25 },
            growth: { hours: 120, stage_hours: [0, 40, 80, 120], stages: 4, yield: 4, regrow_hours: null },
            fruitTree: { maturationDays: 5, regrowDays: 3, leafColor: '#668d61', fruitColor: '#e9799b' }
        }
    ];
    const FRUIT_BASKET_RECIPE = Object.freeze({
        product: Object.freeze({ id: 'cesta_frutal', name: 'Cesta de fruta', sellable: false }),
        ingredients: Object.freeze({ manzana: 1, pera: 1, cereza: 1 })
    });
    const FRUIT_BASKET_FRUIT_NAMES = Object.freeze({
        manzana: 'manzana',
        pera: 'pera',
        cereza: 'cereza'
    });
    const FARM_EXPANSION_PLOT_POSITIONS = [
        { x: 486, y: 207 },
        { x: 532, y: 207 },
        { x: 486, y: 255 },
        { x: 532, y: 255 },
        { x: 486, y: 303 },
        { x: 532, y: 303 },
        { x: 486, y: 351 },
        { x: 532, y: 351 }
    ].map((position, index) => ({
        ...position,
        location: 'farm',
        expansionLevel: index < 4 ? 1 : 2
    }));
    const GREENHOUSE_PLOT_POSITIONS = [
        { x: 272, y: 152 },
        { x: 448, y: 152 },
        { x: 272, y: 264 },
        { x: 448, y: 264 }
    ].map((position) => ({ ...position, location: 'greenhouse' }));
    const GREENHOUSE_CONTRIBUTORS = ['granjera', 'alcalde', 'herrera'];
    const GREENHOUSE_CROP_IDS = ['fresa_invernal', 'uva_cristalina'];
    const MAX_FARM_EXPANSION_LEVEL = FARM_EXPANSION_DEFINITIONS.length;
    const BEEHIVE_SITES = [
        { id: 'colmena_sur', x: 170, y: 288 },
        { id: 'colmena_centro', x: 414, y: 230 },
        { id: 'colmena_bancal', x: 414, y: 330 }
    ];
    const BEEHIVE_DEFINITION = {
        cost: 70,
        materials: { bayas_silvestres: 1, hierba_aromatica: 2 }
    };
    const BEEHIVE_CYCLE_DAYS = 3;
    const BEEHIVE_POLLINATION_RADIUS = 100;
    const BEEHIVE_INTERACTION_RADIUS = 36;
    const MELIFEROUS_FLOWER_MAX_BONUS = 3;
    const MELIFEROUS_FLOWER_DEFINITIONS = [
        {
            id: 'manzanilla_valle',
            name: 'Manzanilla del valle',
            tier: 4,
            category: 'flor',
            description: 'Flor autóctona que alimenta a las abejas.',
            seed: { id: 'semilla_manzanilla_valle', name: 'Semillas de manzanilla', buy: 6 },
            product: { id: 'flor_manzanilla_valle', name: 'Manzanilla del valle', sell: 5 },
            growth: {
                hours: 18,
                stage_hours: [0, 6, 12, 18],
                stages: 4,
                stage_names: ['brote', 'tallo', 'botón', 'floración'],
                yield: 1,
                regrow_hours: null
            },
            meliferaFlower: true,
            honeyBonus: 1,
            flowerColor: '#f1d45e'
        },
        {
            id: 'lavanda_prado',
            name: 'Lavanda del prado',
            tier: 4,
            category: 'flor',
            description: 'Flor autóctona aromática que atrae a las abejas.',
            seed: { id: 'semilla_lavanda_prado', name: 'Semillas de lavanda', buy: 8 },
            product: { id: 'flor_lavanda_prado', name: 'Lavanda del prado', sell: 7 },
            growth: {
                hours: 24,
                stage_hours: [0, 8, 16, 24],
                stages: 4,
                stage_names: ['brote', 'tallo', 'botón', 'floración'],
                yield: 1,
                regrow_hours: null
            },
            meliferaFlower: true,
            honeyBonus: 2,
            flowerColor: '#a77ac7'
        },
        {
            id: 'calendula_serrana',
            name: 'Caléndula serrana',
            tier: 4,
            category: 'flor',
            description: 'Flor autóctona de larga floración, muy apreciada por las abejas.',
            seed: { id: 'semilla_calendula_serrana', name: 'Semillas de caléndula', buy: 10 },
            product: { id: 'flor_calendula_serrana', name: 'Caléndula serrana', sell: 9 },
            growth: {
                hours: 30,
                stage_hours: [0, 10, 20, 30],
                stages: 4,
                stage_names: ['brote', 'tallo', 'botón', 'floración'],
                yield: 1,
                regrow_hours: null
            },
            meliferaFlower: true,
            honeyBonus: 3,
            flowerColor: '#e98746'
        }
    ];
    const ALL_PLOT_POSITIONS = [
        ...PLOT_POSITIONS.map((position) => ({ ...position, location: 'farm' })),
        ...FIELD_PLOT_POSITIONS.map((position) => ({ ...position, location: 'meadow' })),
        ...FARM_EXPANSION_PLOT_POSITIONS,
        ...GREENHOUSE_PLOT_POSITIONS
    ];
    const UPGRADE_DEFINITIONS = {
        wateringCan: { cost: 90, name: 'Regadera mejorada' }
    };
    const TOOL_UPGRADE_DEFINITIONS = {
        pickaxe: {
            name: 'Pico reforzado',
            materials: { mineral_cobre: 2 },
            effect: '5 usos de pico al día.'
        },
        hoe: {
            name: 'Azada ligera',
            materials: { mineral_cobre: 1 },
            effect: 'Alcance de plantado de 60 px.'
        },
        wateringCan: {
            name: 'Regadera de cobre',
            materials: { mineral_cobre: 1, mineral_hierro: 1 },
            effect: 'Riega una cuadrícula de 3 × 3.'
        }
    };
    const TOOL_DURABILITY_MAX = 10;
    const TOOL_REPAIR_DEFINITIONS = {
        pickaxe: { materials: { mineral_cobre: 1 } },
        hoe: { materials: { mineral_cobre: 1 } },
        wateringCan: { materials: { mineral_hierro: 1 } }
    };
    const HOE_BASE_INTERACTION_RANGE = 43;
    const HOE_UPGRADED_INTERACTION_RANGE = 60;
    const PICKAXE_UPGRADE_DAILY_USES = 2;
    const COMPOST_GROWTH_HOURS = 4;
    const WEED_SPAWN_CHANCE = 0.22;
    const WEED_SEED_DROP_CHANCE = 0.3;
    const WEED_GROWTH_DELAY_HOURS = 18;
    const RAINWATER_TANK_COST = 50;
    const RAINWATER_TANK_CAPACITY = 6;
    const RAINWATER_PER_RAINY_DAY = 3;
    const WEATHER_STATION_MATERIALS = Object.freeze({ mineral_cobre: 1, mineral_hierro: 1 });
    const FARM_MONUMENT_STAGES = [
        { stage: 1, cost: 50, materials: { hierba_aromatica: 2 }, bonusPercent: 5 },
        { stage: 2, cost: 100, materials: { seta_del_prado: 3, mineral_cobre: 1 }, bonusPercent: 10 },
        { stage: 3, cost: 150, materials: { bayas_silvestres: 4, mineral_hierro: 2 }, bonusPercent: 15 }
    ];
    const COMPANION_TASK_REQUIRED_STAGE = { water: 1, harvest: 2 };
    const MAX_COMPANION_BOND = 3;
    const COMMERCIAL_REPUTATION_TIERS = [
        { sales: 5, bonusPercent: 5 },
        { sales: 15, bonusPercent: 10 },
        { sales: 30, bonusPercent: 15 }
    ];
    const BIRD_FEEDER_DEFINITION = {
        id: 'comedero_aves',
        inventoryId: 'decoracion_comedero_aves',
        name: 'Comedero para aves silvestres',
        cost: 18,
        tintable: false
    };
    const BIRD_FEEDER_INTERACTION_RANGE = 52;
    const DECORATION_DEFINITIONS = [
        { id: 'arbusto', inventoryId: 'decoracion_arbusto', name: 'Arbusto ornamental', cost: 12, tintable: true },
        { id: 'roca', inventoryId: 'decoracion_roca', name: 'Roca decorativa', cost: 10, tintable: true },
        { id: 'caja', inventoryId: 'decoracion_caja', name: 'Caja de madera', cost: 8, tintable: true },
        { id: 'barril', inventoryId: 'decoracion_barril', name: 'Barril decorativo', cost: 14, tintable: true },
        { id: 'farol', inventoryId: 'decoracion_farol', name: 'Farol de luciérnagas', cost: 20, tintable: false },
        BIRD_FEEDER_DEFINITION,
        {
            id: 'caja_nido',
            inventoryId: 'decoracion_caja_nido',
            name: 'Caja-nido para aves',
            materials: { hierba_aromatica: 1, barro: 1, flor_silvestre: 1 },
            tintable: false
        },
        {
            id: 'espantapajaros',
            inventoryId: 'decoracion_espantapajaros',
            name: 'Espantapájaros',
            materials: { hierba_aromatica: 2, barro: 1 }
        }
    ];
    const GEM_DECORATION_DEFINITIONS = [
        { id: 'gema_amatista', inventoryId: 'gema_amatista', name: 'Amatista decorativa', color: '#a978d1', highlight: '#ead7ff' },
        { id: 'gema_ambar', inventoryId: 'gema_ambar', name: 'Ámbar decorativo', color: '#e49a42', highlight: '#ffe0a2' },
        { id: 'gema_jade', inventoryId: 'gema_jade', name: 'Jade decorativo', color: '#55aa7a', highlight: '#b7f0c3' }
    ];
    const PLACEABLE_DECORATION_DEFINITIONS = DECORATION_DEFINITIONS.concat(GEM_DECORATION_DEFINITIONS);
    const DYE_RECIPE_DEFINITIONS = [
        { id: 'tinte_bayas', inventoryId: 'tinte_bayas', name: 'Tinte de bayas', color: '#c84e5a', ingredients: { bayas_silvestres: 2, flor_silvestre: 1 } },
        { id: 'tinte_hierbas', inventoryId: 'tinte_hierbas', name: 'Tinte de hierbas', color: '#d3b64c', ingredients: { hierba_aromatica: 2, flor_silvestre: 1 } },
        { id: 'tinte_setas', inventoryId: 'tinte_setas', name: 'Tinte de setas', color: '#9a6b4b', ingredients: { seta_del_prado: 2, flor_silvestre: 1 } }
    ];
    const HOUSE_FURNITURE_DEFINITIONS = [
        { id: 'sillon', inventoryId: 'mueble_sillon', name: 'Sillón de lino', cost: 28, style: 'seat' },
        { id: 'estanteria', inventoryId: 'mueble_estanteria', name: 'Estantería', cost: 34, style: 'shelf' },
        { id: 'mesa_auxiliar', inventoryId: 'mueble_mesa_auxiliar', name: 'Mesa auxiliar', cost: 22, style: 'table' },
        { id: 'maceta', inventoryId: 'mueble_maceta', name: 'Maceta de geranios', cost: 12, style: 'plant' }
    ];
    const FARM_STATIC_DECORATIONS = [
        { id: 'arbol', x: 189, y: 35 },
        { id: 'arbol', x: 684, y: 314 },
        { id: 'arbol', x: 34, y: 325 },
        { id: 'arbusto', x: 254, y: 36 },
        { id: 'arbusto', x: 650, y: 331 },
        { id: 'roca', x: 687, y: 213 },
        { id: 'pozo', x: 444, y: 292 },
        { id: 'espantapajaros', x: 404, y: 193 },
        { id: 'caja', x: 632, y: 211 },
        { id: 'barril', x: 650, y: 198 },
        { id: 'colmena', x: 300, y: 54 },
        { id: 'letrero', x: 168, y: 208 }
    ];
    const FARM_STATIC_BLOCKERS = [
        { x: 45, y: 59, w: 103, h: 76 },
        { x: 523, y: 73, w: 125, h: 65 },
        { x: 198, y: 49, w: 18, h: 24 },
        { x: 693, y: 327, w: 17, h: 24 },
        { x: 42, y: 339, w: 18, h: 22 },
        { x: 449, y: 306, w: 26, h: 22 },
        { x: 691, y: 224, w: 24, h: 20 },
        FARM_MAILBOX_BLOCKER,
        FARM_STORAGE_CHEST,
        FARM_MONUMENT_BLOCKER,
        FARM_SEED_PRESS_BLOCKER
    ];
    const FOREST_BLOCKERS = [
        { x: 48, y: 40, w: 32, h: 32 },
        { x: 144, y: 40, w: 32, h: 32 },
        { x: 272, y: 40, w: 32, h: 32 },
        { x: 480, y: 40, w: 32, h: 32 },
        { x: 640, y: 40, w: 32, h: 32 },
        { x: 64, y: 344, w: 32, h: 32 },
        { x: 192, y: 344, w: 32, h: 32 },
        { x: 496, y: 344, w: 32, h: 32 },
        { x: 624, y: 344, w: 32, h: 32 },
        { x: 208, y: 208, w: 32, h: 32 },
        { x: 528, y: 208, w: 32, h: 32 },
        { x: 568, y: 272, w: 32, h: 32 }
    ];
    const LOOKOUT_BLOCKERS = [
        { x: 240, y: 264, w: 36, h: 32 },
        { x: 492, y: 264, w: 36, h: 32 },
        { x: 176, y: 176, w: 32, h: 32 },
        { x: 560, y: 176, w: 32, h: 32 }
    ];
    const CONSTELLATION_VIEWPOINT = { x: 384, y: 224 };
    const CONSTELLATION_DEFINITIONS = [
        {
            id: 'semilla-del-norte',
            name: 'La Semilla del Norte',
            fromHour: 19,
            untilHour: 20,
            story: 'Lira cuenta que sus tres luces señalan el primer camino que recorrieron los viajeros del valle.'
        },
        {
            id: 'rio-de-plata',
            name: 'El Río de Plata',
            fromHour: 20,
            untilHour: 21,
            story: 'Sus estrellas parecen el río visto desde el cielo: cada destello guarda el recuerdo de una cosecha.'
        },
        {
            id: 'zorro-celeste',
            name: 'El Zorro Celeste',
            fromHour: 21,
            untilHour: 24,
            story: 'La figura del zorro recuerda a quien comparte su luz con los demás, incluso en la noche más oscura.'
        }
    ];
    const FISHING_SPOT = { x: 582, y: 302 };
    const MEADOW_BRIDGE_REPAIR_POSITION = Object.freeze({ x: 566, y: 250 });
    const MEADOW_BRIDGE_BLOCKER = Object.freeze({ x: 580, y: 260, w: 122, h: 34 });
    const MEADOW_BRIDGE_MATERIALS = Object.freeze({ mineral_cobre: 2, barro: 3 });
    const MEADOW_RIVERBANK_LANDMARK = Object.freeze({
        x: 580,
        y: 264,
        name: 'Piedra del Remanso',
        story: 'Las marcas del agua cuentan cómo el río cambió de curso antes de que el puente quedara abandonado.'
    });
    const RAINBOW_FISH = {
        id: 'pescado_arcoiris',
        name: 'Pez arcoíris',
        sell: 55,
        hours: '06:00–10:00',
        location: 'Prado del Río',
        minimumLengthCm: 35,
        maximumLengthCm: 90,
        condition: 'Durante el arcoíris del día siguiente a la lluvia'
    };
    const RAINBOW_CREATURE_ID = 'marea';
    const RAINBOW_CREATURE_POSITION = { x: 514, y: 246 };
    const RAINBOW_CHANCE = 0.3;
    const RAINBOW_FISH_CHANCE = 0.12;
    const RAINBOW_START_HOUR = 6;
    const RAINBOW_END_HOUR = 10;
    const FIREFLY_START_HOUR = 20;
    const FIREFLY_END_HOUR = 23;
    const FIREFLY_CAPTURE_RANGE = 48;
    const FIREFLY_ITEM = { id: 'luciernaga', name: 'Luciérnaga', sellable: false };
    const FIREFLY_NET_ITEM = { id: 'red_captura', name: 'Red de captura reutilizable', sellable: false };
    const FIREFLY_LOCATIONS = Object.freeze([
        { id: 'luciernaga-prado-1', x: 220, y: 145 },
        { id: 'luciernaga-prado-2', x: 338, y: 184 },
        { id: 'luciernaga-prado-3', x: 454, y: 132 },
        { id: 'luciernaga-prado-4', x: 527, y: 216 }
    ]);
    const FIREFLY_LANTERN_CAPACITY = 3;
    const BIRD_SPECIES = [
        { id: 'gorrion', name: 'Gorrión', habitat: 'Granja Brisa', location: 'farm', fromHour: 6, untilHour: 12, weather: 'sunny', x: 620, y: 286, color: '#b88e56' },
        { id: 'jilguero', name: 'Jilguero', habitat: 'Comedero del jardín', location: 'farm', fromHour: 6, untilHour: 12, weather: 'sunny', feederOnly: true, x: 0, y: 0, color: '#d5b746' },
        { id: 'carbonero', name: 'Carbonero común', habitat: 'Comedero del jardín', location: 'farm', fromHour: 12, untilHour: 18, weather: 'rainy', feederOnly: true, x: 0, y: 0, color: '#62775f' },
        { id: 'martin_pescador', name: 'Martín pescador', habitat: 'Ribera del Prado del Río', location: 'meadow', fromHour: 6, untilHour: 12, weather: 'rainy', x: 630, y: 358, color: '#4d91a4' },
        { id: 'buho', name: 'Búho del bosque', habitat: 'Bosque de los Susurros', location: 'forest', fromHour: 18, untilHour: 24, weather: null, x: 630, y: 304, color: '#8b7158' },
        { id: 'carbonero', name: 'Carbonero común', habitat: 'Caja-nido de Granja Brisa', location: 'farm', fromHour: 6, untilHour: 12, weather: 'sunny', season: 'primavera', nestOnly: true, color: '#d8bc48' },
        { id: 'lavandera', name: 'Lavandera', habitat: 'Caja-nido de Granja Brisa', location: 'farm', fromHour: 6, untilHour: 12, weather: 'rainy', season: 'primavera', nestOnly: true, color: '#aeb8bf' },
        { id: 'golondrina', name: 'Golondrina', habitat: 'Caja-nido de Granja Brisa', location: 'farm', fromHour: 6, untilHour: 12, weather: 'sunny', season: 'verano', nestOnly: true, color: '#446d86' },
        { id: 'vencejo', name: 'Vencejo', habitat: 'Caja-nido de Granja Brisa', location: 'farm', fromHour: 6, untilHour: 12, weather: 'rainy', season: 'verano', nestOnly: true, color: '#574d49' },
        { id: 'petirrojo', name: 'Petirrojo', habitat: 'Caja-nido de Granja Brisa', location: 'farm', fromHour: 6, untilHour: 12, weather: 'sunny', season: 'otono', nestOnly: true, color: '#bd7045' },
        { id: 'mirlo', name: 'Mirlo', habitat: 'Caja-nido de Granja Brisa', location: 'farm', fromHour: 6, untilHour: 12, weather: 'rainy', season: 'otono', nestOnly: true, color: '#454445' },
        { id: 'herrerillo', name: 'Herrerillo', habitat: 'Caja-nido de Granja Brisa', location: 'farm', fromHour: 6, untilHour: 12, weather: 'sunny', season: 'invierno', nestOnly: true, color: '#548ba0' },
        { id: 'trepador', name: 'Trepador azul', habitat: 'Caja-nido de Granja Brisa', location: 'farm', fromHour: 6, untilHour: 12, weather: 'rainy', season: 'invierno', nestOnly: true, color: '#547b91' }
    ];
    const BUTTERFLY_FLOWER_RANGE = 76;
    const BUTTERFLY_INTERACTION_RANGE = 44;
    const BUTTERFLY_SPECIES = Object.freeze([
        { id: 'mariposa_limonera', name: 'Limonera', season: 'primavera', location: 'meadow', habitat: 'Flores del Prado del Río', fromHour: 6, untilHour: 12, flowerCropId: 'manzanilla_valle', hint: 'En primavera, busca alas amarillas sobre la manzanilla al amanecer.', condition: 'Primavera · 06:00–12:00 · manzanilla madura cercana', x: 207, y: 211, color: '#f0d54e' },
        { id: 'mariposa_azul', name: 'Azul del prado', season: 'verano', location: 'meadow', habitat: 'Flores del Prado del Río', fromHour: 10, untilHour: 16, flowerCropId: 'lavanda_prado', hint: 'En las horas cálidas del verano, la lavanda atrae destellos azules.', condition: 'Verano · 10:00–16:00 · lavanda madura cercana', x: 249, y: 211, color: '#709be2' },
        { id: 'mariposa_calendula', name: 'Vanesa de otoño', season: 'otono', location: 'meadow', habitat: 'Flores del Prado del Río', fromHour: 8, untilHour: 14, flowerCropId: 'calendula_serrana', hint: 'La caléndula en flor atrae alas anaranjadas en las mañanas de otoño.', condition: 'Otoño · 08:00–14:00 · caléndula madura cercana', x: 291, y: 211, color: '#e9894c' },
        { id: 'mariposa_nival', name: 'Nacarada nival', season: 'invierno', location: 'meadow', habitat: 'Flores del Prado del Río', fromHour: 12, untilHour: 18, flowerCropId: 'manzanilla_valle', hint: 'En invierno, una manzanilla florecida protege una visita blanca después del mediodía.', condition: 'Invierno · 12:00–18:00 · manzanilla madura cercana', x: 333, y: 211, color: '#e9e9dc' }
    ].map((butterfly) => Object.freeze(butterfly)));
    const OBSERVATORY_FIREFLIES = [
        { id: 'luciernaga_dorada', name: 'Luciérnaga dorada', habitat: 'Prado del Río', location: 'meadow', fromHour: 20, untilHour: 23, weather: 'sunny', condition: 'Noches despejadas · 20:00–23:00', x: 688, y: 149, color: 'rgba(255, 220, 92, ' },
        { id: 'luciernaga_azul', name: 'Luciérnaga azul', habitat: 'Bosque de los Susurros', location: 'forest', fromHour: 21, untilHour: 24, weather: 'sunny', condition: 'Bosque despejado · 21:00–medianoche', x: 612, y: 222, color: 'rgba(121, 204, 255, ' },
        { id: 'luciernaga_verde', name: 'Luciérnaga verde', habitat: 'Ribera del Prado del Río', location: 'meadow', fromHour: 20, untilHour: 24, weather: 'rainy', condition: 'Ribera lluviosa · 20:00–medianoche', x: 548, y: 151, color: 'rgba(151, 246, 139, ' }
    ];
    const FISH_DEFINITIONS = [
        { id: 'pescado_carpa', name: 'Carpa', sell: 8, hours: '06:00–12:00', location: 'Prado del Río', minimumLengthCm: 18, maximumLengthCm: 60 },
        { id: 'pescado_trucha', name: 'Trucha', sell: 12, hours: '12:00–18:00', location: 'Prado del Río', minimumLengthCm: 20, maximumLengthCm: 70 },
        { id: 'pescado_luna', name: 'Pez luna', sell: 18, hours: '18:00–06:00', location: 'Prado del Río', minimumLengthCm: 25, maximumLengthCm: 85 },
        RAINBOW_FISH
    ];
    const MAIL_ITEMS = [
        { id: 'carta_granjero', name: 'Carta para el granjero' },
        { id: 'carta_guardia', name: 'Carta para la guardia' },
        { id: 'carta_pescador', name: 'Carta para el pescador' }
    ];
    const MAIL_ROUTE = [
        { questId: 'correo_granjero', itemId: 'carta_granjero', recipientId: 'granjero', recipientName: 'granjero' },
        { questId: 'correo_guardia', itemId: 'carta_guardia', recipientId: 'guardia', recipientName: 'guardia' },
        { questId: 'correo_pescador', itemId: 'carta_pescador', recipientId: 'pescador', recipientName: 'pescador' }
    ];
    const RIVER_DEBRIS = [
        { id: 'botella_ribera', name: 'botella', x: 576, y: 230 },
        { id: 'envoltorio_ribera', name: 'envoltorio', x: 718, y: 235 },
        { id: 'lata_ribera', name: 'lata', x: 718, y: 352 }
    ];
    const RIVER_RESTORATION_REWARD = 30;
    const WILD_RESOURCE_DEFINITIONS = [
        { id: 'bayas_silvestres', name: 'Bayas silvestres', sell: 6, respawnDays: 3, location: 'meadow', seasons: ['primavera', 'verano'], hint: 'Los matojos rojos florecen cuando el tiempo se templa.', art: 'berries', color: '#c84e5a', x: 470, y: 160 },
        { id: 'hierba_aromatica', name: 'Hierba aromática', sell: 8, respawnDays: 2, location: 'meadow', seasons: ['primavera', 'otono'], hint: 'Busca pequeñas flores amarillas entre la hierba del prado.', art: 'herb', color: '#e6cc69', x: 500, y: 382 },
        { id: 'seta_del_prado', name: 'Seta del prado', sell: 10, respawnDays: 4, location: 'meadow', seasons: ['otono', 'invierno'], hint: 'Las setas aparecen bajo la hierba húmeda cuando llega el frío.', art: 'mushroom', color: '#a87a55', x: 434, y: 252 },
        { id: 'flor_silvestre', name: 'Flor silvestre', sell: 0, sellable: false, museumable: false, respawnDays: 2, location: 'meadow', seasons: ['primavera', 'verano'], hint: 'Pétalos rosados asoman junto a los senderos del río.', art: 'flower', color: '#d577a4', x: 374, y: 330 },
        { id: 'barro', name: 'Barro', sell: 0, sellable: false, museumable: false, respawnDays: 2, location: 'meadow', seasons: ['primavera', 'verano', 'otono', 'invierno'], hint: 'Busca suelo blando junto a la ribera.', art: 'mud', color: '#9a6b4b', x: 550, y: 358 },
        { id: 'mora_azul', name: 'Mora azul', sell: 11, respawnDays: 3, location: 'meadow', seasons: ['verano', 'otono'], hint: 'Las bayas azuladas maduran cuando el calor empieza a ceder.', art: 'berries', color: '#526db2', x: 292, y: 126 },
        { id: 'castana_bosque', name: 'Castaña del bosque', sell: 14, respawnDays: 5, location: 'forest', seasons: ['otono', 'invierno'], hint: 'Bajo los robles del bosque caen frutos de cáscara dura.', art: 'nut', color: '#a96b3d', x: 416, y: 292 },
        { id: 'raiz_dorada', name: 'Raíz dorada', sell: 12, respawnDays: 4, location: 'forest', seasons: ['primavera'], hint: 'Las raíces doradas se ocultan entre los árboles del bosque.', art: 'root', color: '#d7b755', x: 690, y: 232 },
        { id: 'hongo_luminoso', name: 'Hongo luminoso', sell: 18, respawnDays: 6, location: 'forest', seasons: ['invierno'], hint: 'Un brillo tenue anuncia setas cuando el bosque se enfría.', art: 'mushroom', color: '#9cc9bb', x: 336, y: 300 }
    ];
    const WILD_PLANT_RESOURCE_IDS = Object.freeze([
        'bayas_silvestres', 'hierba_aromatica', 'seta_del_prado', 'flor_silvestre'
    ]);
    const SPRINKLER_DEFINITION = {
        id: 'aspersor_barro',
        name: 'Aspersor de barro',
        sellable: false,
        materials: { barro: 2, mineral_cobre: 1 }
    };
    const STONE_PATH_DEFINITION = {
        id: 'loseta_piedra',
        inventoryId: 'loseta_piedra',
        name: 'Loseta de piedra',
        sellable: false,
        materials: { mineral_cobre: 1, mineral_hierro: 1 }
    };
    const STONE_PATH_SPEED_MULTIPLIER = 1.35;
    const MEADOW_RIVER_POLYGON = [
        { x: 590, y: 242 }, { x: 608, y: 238 }, { x: 624, y: 242 }, { x: 646, y: 237 },
        { x: 670, y: 241 }, { x: 698, y: 238 }, { x: 727, y: 245 }, { x: 731, y: 332 },
        { x: 715, y: 346 }, { x: 693, y: 342 }, { x: 674, y: 349 }, { x: 651, y: 344 },
        { x: 630, y: 350 }, { x: 608, y: 343 }, { x: 590, y: 348 }
    ];
    const CROW_ATTACK_CHANCE = 0.25;
    const MINING_TOOL_USES_PER_DAY = 3;
    const GEODE_DROP_CHANCE = 0.25;
    const MINERAL_DEFINITIONS = [
        { id: 'mineral_cobre', name: 'Mineral de cobre', sell: 0, sellable: false },
        { id: 'mineral_hierro', name: 'Mineral de hierro', sell: 0, sellable: false }
    ];
    const MOUNTAIN_EXPEDITION_ROUTES = Object.freeze([
        {
            id: 'sendero-pinar',
            name: 'Sendero del pinar',
            durationDays: 2,
            supplies: [{ itemId: 'bayas_silvestres', quantity: 1 }, { itemId: 'hierba_aromatica', quantity: 1 }],
            finding: { id: 'pluma-del-viento', name: 'Pluma del viento' },
            events: [
                {
                    id: 'arroyo-de-piedra',
                    title: 'El arroyo de piedra',
                    description: 'El sendero se divide junto a un arroyo estrecho.',
                    choices: [
                        { id: 'bordear-agua', label: 'Bordear el agua', rewardItemId: 'hierba_aromatica' },
                        { id: 'subir-rocas', label: 'Subir por las rocas', rewardItemId: 'mineral_cobre' }
                    ]
                },
                {
                    id: 'viento-del-pinar',
                    title: 'Viento entre los pinos',
                    description: 'Una ráfaga deja al descubierto un pequeño escondite.',
                    choices: [
                        { id: 'buscar-agujas', label: 'Buscar entre las agujas', rewardItemId: 'seta_del_prado' },
                        { id: 'seguir-cresta', label: 'Seguir la cresta', rewardItemId: 'bayas_silvestres' }
                    ]
                }
            ]
        },
        {
            id: 'paso-de-nubes',
            name: 'Paso de las nubes',
            durationDays: 3,
            supplies: [
                { itemId: 'bayas_silvestres', quantity: 2 },
                { itemId: 'hierba_aromatica', quantity: 1 },
                { itemId: 'mineral_cobre', quantity: 1 }
            ],
            finding: { id: 'cristal-de-neblina', name: 'Cristal de neblina' },
            events: [
                {
                    id: 'collado-brumoso',
                    title: 'El collado brumoso',
                    description: 'La niebla oculta dos pasos posibles entre las piedras.',
                    choices: [
                        { id: 'paso-bajo', label: 'Tomar el paso bajo', rewardItemId: 'mineral_cobre' },
                        { id: 'paso-alto', label: 'Tomar el paso alto', rewardItemId: 'hierba_aromatica' }
                    ]
                },
                {
                    id: 'refugio-antiguo',
                    title: 'Un refugio abandonado',
                    description: 'Un refugio de piedra conserva rastros de otras caminantes.',
                    choices: [
                        { id: 'revisar-refugio', label: 'Revisar el refugio', rewardItemId: 'seta_del_prado' },
                        { id: 'avanzar-pronto', label: 'Avanzar antes de la lluvia', rewardItemId: 'bayas_silvestres' }
                    ]
                },
                {
                    id: 'mirador-de-nubes',
                    title: 'El mirador de nubes',
                    description: 'Desde aquí se distinguen dos rutas para el descenso.',
                    choices: [
                        { id: 'descenso-este', label: 'Descender por el este', rewardItemId: 'mineral_hierro' },
                        { id: 'descenso-oeste', label: 'Descender por el oeste', rewardItemId: 'hierba_aromatica' }
                    ]
                }
            ]
        },
        {
            id: 'cumbre-serena',
            name: 'Cumbre Serena',
            durationDays: 4,
            supplies: [
                { itemId: 'bayas_silvestres', quantity: 2 },
                { itemId: 'hierba_aromatica', quantity: 2 },
                { itemId: 'mineral_cobre', quantity: 1 },
                { itemId: 'mineral_hierro', quantity: 1 }
            ],
            finding: { id: 'flor-de-altura', name: 'Flor de altura' },
            events: [
                {
                    id: 'bosque-de-altura',
                    title: 'El bosque de altura',
                    description: 'Los árboles se aclaran y el sendero ofrece dos desvíos.',
                    choices: [
                        { id: 'raices-antiguas', label: 'Seguir las raíces antiguas', rewardItemId: 'mineral_hierro' },
                        { id: 'paso-soleado', label: 'Buscar un paso soleado', rewardItemId: 'hierba_aromatica' }
                    ]
                },
                {
                    id: 'pared-de-hielo',
                    title: 'La pared de hielo',
                    description: 'Un muro helado obliga a escoger entre rodearlo o trepar.',
                    choices: [
                        { id: 'rodear-hielo', label: 'Rodear por el valle', rewardItemId: 'bayas_silvestres' },
                        { id: 'trepar-hielo', label: 'Trepar por la pared', rewardItemId: 'mineral_cobre' }
                    ]
                },
                {
                    id: 'laguna-suspendida',
                    title: 'La laguna suspendida',
                    description: 'Una laguna clara refleja dos posibles caminos hacia la cumbre.',
                    choices: [
                        { id: 'seguir-rio', label: 'Seguir el curso del agua', rewardItemId: 'seta_del_prado' },
                        { id: 'cruzar-cantera', label: 'Cruzar la cantera', rewardItemId: 'mineral_hierro' }
                    ]
                },
                {
                    id: 'cumbre-al-amanecer',
                    title: 'La última subida',
                    description: 'El amanecer ilumina la cima y dos senderos de regreso.',
                    choices: [
                        { id: 'regreso-pinar', label: 'Volver por el pinar', rewardItemId: 'bayas_silvestres' },
                        { id: 'regreso-collado', label: 'Volver por el collado', rewardItemId: 'mineral_cobre' }
                    ]
                }
            ]
        }
    ]);

    const GEODE_DEFINITION = { id: 'geoda', name: 'Geoda', sell: 0, sellable: false };
    const GEODE_REWARD_DEFINITIONS = MINERAL_DEFINITIONS.concat(GEM_DECORATION_DEFINITIONS.map((gem) => ({
        id: gem.inventoryId,
        name: gem.name,
        decorationId: gem.id
    })));
    const HONEY_PRODUCT = { id: 'miel', name: 'Miel de flores', sell: 24 };
    const CHICKEN_EGG_PRODUCT = { id: 'huevo', name: 'Huevo', sell: 12 };
    const GOLDEN_FEATHER_PRODUCT = Object.freeze({ id: 'pluma_dorada', name: 'Pluma dorada', sell: 30 });
    const GOLDEN_EGG_PRODUCT = Object.freeze({ id: 'huevo_dorado', name: 'Huevo dorado', sell: 42 });
    const GOAT_CHEESE_PRODUCT = Object.freeze({ id: 'queso_cabra', name: 'Queso de cabra', sell: 34 });
    const CREAMY_MILK_PRODUCT = Object.freeze({ id: 'leche_cremosa', name: 'Leche cremosa', sell: 38 });
    const ANIMAL_AFFINITY_REWARDS = Object.freeze({
        chicken: Object.freeze([
            Object.freeze({ level: 3, item: GOLDEN_FEATHER_PRODUCT }),
            Object.freeze({ level: 6, item: GOLDEN_EGG_PRODUCT })
        ]),
        goat: Object.freeze([
            Object.freeze({ level: 3, item: GOAT_CHEESE_PRODUCT }),
            Object.freeze({ level: 6, item: CREAMY_MILK_PRODUCT })
        ])
    });
    const ANIMAL_AFFINITY_REWARD_PRODUCTS = Object.freeze([
        GOLDEN_FEATHER_PRODUCT,
        GOLDEN_EGG_PRODUCT,
        GOAT_CHEESE_PRODUCT,
        CREAMY_MILK_PRODUCT
    ]);
    const MINERAL_VEIN_DEFINITIONS = [
        { id: 'veta_cobre_norte', mineralId: 'mineral_cobre', name: 'Veta de cobre', respawnDays: 2, x: 500, y: 105 },
        { id: 'veta_hierro_orilla', mineralId: 'mineral_hierro', name: 'Veta de hierro', respawnDays: 3, x: 665, y: 175 },
        { id: 'veta_cobre_sur', mineralId: 'mineral_cobre', name: 'Veta de cobre', respawnDays: 3, x: 520, y: 300 }
    ];
    const CREATURE_WEATHER_AFFINITY_BY_TYPE = {
        water: 'rainy',
        grass: 'rainy',
        fire: 'sunny',
        ground: 'sunny',
        electric: 'sunny',
        normal: 'night',
        flying: 'night',
        bug: 'night'
    };
    const CREATURE_WEATHER_REWARDS = {
        rainy: 'bayas_silvestres',
        sunny: 'hierba_aromatica',
        night: 'seta_del_prado'
    };
    const QUALITY_HERB_PATCHES = [
        { location: 'farm', x: 390, y: 223 },
        { location: 'meadow', x: 360, y: 258 }
    ];
    const HARVEST_QUALITIES = [
        { id: 'normal', name: 'Normal', minScore: 0, priceMultiplier: 1 },
        { id: 'buena', name: 'Buena', minScore: 1, priceMultiplier: 1.5 },
        { id: 'excepcional', name: 'Excepcional', minScore: 3, priceMultiplier: 2 },
        { id: 'dorada', name: 'Dorada', minScore: Number.POSITIVE_INFINITY, priceMultiplier: 3 }
    ];
    const HARVEST_GOLDEN_CHANCE = 0.1;
    const INITIAL_HARVEST_SEED = 0x5eedc0de;
    const MARKET_PRICE_MIN_PERCENT = 70;
    const MARKET_PRICE_MAX_PERCENT = 140;
    const MARKET_DEMAND_THRESHOLD = 10;
    const MARKET_RECOVERY_PERCENT = 5;
    const MARKET_HISTORY_DAYS = 3;
    const WEATHER_JOURNAL_FORECAST_DAYS = 6;
    const WEATHER_STATION_FORECAST_DAYS = 3;
    const DIALOGUE_HISTORY_LIMIT = 10;
    const PRESERVING_CAPACITY = 4;
    const PRESERVING_DURATION_DAYS = 2;
    const PRESERVING_METHODS = Object.freeze([
        { id: 'pickling', name: 'Encurtido en frasco', productPrefix: 'conserva', priceMultiplier: 1.7 },
        { id: 'drying', name: 'Secado en rejilla', productPrefix: 'secado', priceMultiplier: 1.6 }
    ]);
    const INVENTORY_CATEGORIES = Object.freeze([
        { id: 'all', name: 'Todo' },
        { id: 'seeds', name: 'Semillas' },
        { id: 'crops', name: 'Cosechas' },
        { id: 'fish', name: 'Peces' },
        { id: 'resources', name: 'Recursos' },
        { id: 'dishes', name: 'Platos' }
    ]);
    const COOKING_RECIPES = [
        {
            id: 'ensalada_campesina',
            name: 'Ensalada campesina',
            ingredients: { lechuga: 1, tomate: 1 },
            product: { id: 'ensalada_campesina', name: 'Ensalada campesina', sell: 38 },
            sharedReaction: '¡La lechuga está crujiente! Esta ensalada sabe a huerto recién regado.'
        },
        {
            id: 'sopa_del_huerto',
            name: 'Sopa del huerto',
            ingredients: { zanahoria: 1, patata: 1 },
            product: { id: 'sopa_del_huerto', name: 'Sopa del huerto', sell: 32 },
            sharedReaction: 'La zanahoria le da un dulzor delicioso a esta sopa.'
        },
        {
            id: 'tortilla_gallinera',
            name: 'Tortilla gallinera',
            ingredients: { huevo: 1, patata: 1 },
            product: { id: 'tortilla_gallinera', name: 'Tortilla gallinera', sell: 34 },
            sharedReaction: 'La tortilla está dorada y sabe a desayuno en la granja.'
        },
        {
            id: 'compost_basico',
            name: 'Compost casero',
            ingredients: { lechuga: 1, zanahoria: 1 },
            product: { id: 'compost', name: 'Compost', sell: 0, sellable: false }
        }
    ];
    const INITIAL_COOKING_RECIPE_IDS = Object.freeze(['ensalada_campesina']);
    const COOKING_RECIPE_DISCOVERIES = Object.freeze([
        { recipeId: 'sopa_del_huerto', npcId: 'anciana', npcName: 'la Anciana' },
        { recipeId: 'tortilla_gallinera', npcId: 'panadero', npcName: 'el Panadero' },
        { recipeId: 'compost_basico', npcId: 'granjera', npcName: 'la Granjera' }
    ]);
    const VILLAGE_MEAL_TABLE = Object.freeze({
        x: 352,
        y: 234,
        width: 64,
        height: 20,
        centerX: 384,
        centerY: 244,
        approachX: 368,
        approachY: 198,
        neighborRadius: 180,
        interactionRadius: 58
    });
    const SHARED_MEAL_WALK_SECONDS = 2;
    const SHARED_MEAL_EAT_SECONDS = 1.5;
    const VILLAGE_BARTER_STALL = Object.freeze({
        x: 252,
        y: 166,
        width: 76,
        height: 38,
        centerX: 290,
        centerY: 226,
        vendorX: 274,
        vendorY: 140,
        interactionRadius: 58
    });
    const VILLAGE_TRAVELING_MERCHANT_STALL = Object.freeze({
        x: 148,
        y: 154,
        width: 72,
        centerX: 184,
        centerY: 184,
        vendorX: 168,
        vendorY: 122,
        interactionRadius: 58
    });
    const TRAVELING_MERCHANT_VISIT_DAYS = Object.freeze([4, 11, 18, 25]);
    const TRAVELING_MERCHANT_ROTATIONS = [
        {
            cropId: 'patata',
            items: [
                { itemId: 'bayas_silvestres', name: 'Bayas silvestres', price: 14 },
                { itemId: 'mineral_cobre', name: 'Mineral de cobre', price: 22 }
            ]
        },
        {
            cropId: 'zanahoria',
            items: [
                { itemId: 'hierba_aromatica', name: 'Hierba aromática', price: 16 },
                { itemId: 'mineral_hierro', name: 'Mineral de hierro', price: 26 }
            ]
        },
        {
            cropId: 'tomate',
            items: [
                { itemId: 'seta_del_prado', name: 'Seta del prado', price: 20 },
                { itemId: 'barro', name: 'Barro', price: 12 }
            ]
        },
        {
            cropId: 'maiz',
            items: [
                { itemId: 'bayas_silvestres', name: 'Bayas silvestres', price: 14 },
                { itemId: 'mineral_cobre', name: 'Mineral de cobre', price: 22 }
            ]
        }
    ];
    const VILLAGE_HARVEST_SHOWCASE = Object.freeze({
        x: 550,
        y: 142,
        width: 40,
        height: 30,
        centerX: 570,
        centerY: 157,
        interactionRadius: 58,
        passerRadius: 120
    });
    const VILLAGE_RUMOR_BOARD = Object.freeze({
        x: 610,
        y: 142,
        width: 32,
        height: 38,
        centerX: 626,
        centerY: 161,
        interactionRadius: 58
    });
    const MAX_INVENTORY_SLOTS = 40;
    const VILLAGE_BARTER_HISTORY_LIMIT = 100;
    const DAILY_BARTER_OFFERS = [
        {
            sellerId: 'nina', family: 'verdura', requestedItemId: 'tomate', requestedQuantity: 1,
            rewardItemId: 'semilla_calabacin', rewardQuantity: 1
        },
        {
            sellerId: 'nino', family: 'fruta', requestedItemId: 'fresa', requestedQuantity: 1,
            rewardItemId: 'semilla_sandia', rewardQuantity: 1
        },
        {
            sellerId: 'medica', family: 'verdura', requestedItemId: 'zanahoria', requestedQuantity: 1,
            rewardItemId: 'semilla_pimiento', rewardQuantity: 1
        },
        {
            sellerId: 'pescador', family: 'fruta', requestedItemId: 'uva', requestedQuantity: 1,
            rewardItemId: 'semilla_fresa_invernal', rewardQuantity: 1
        },
        {
            sellerId: 'panadero', family: 'verdura', requestedItemId: 'calabacin', requestedQuantity: 1,
            rewardItemId: 'semilla_maiz', rewardQuantity: 1
        },
        {
            sellerId: 'posadera', family: 'fruta', requestedItemId: 'sandia', requestedQuantity: 1,
            rewardItemId: 'semilla_uva', rewardQuantity: 1
        }
    ];
    const HARVEST_SHOWCASE_TASTES = Object.freeze({
        tendero: 'crop',
        granjera: 'crop',
        alcalde: 'dish',
        herrera: 'crop',
        anciana: 'dish',
        nina: 'dish',
        nino: 'crop',
        medica: 'dish',
        pescador: 'dish',
        panadero: 'dish',
        maestro: 'crop',
        guardia: 'dish',
        posadera: 'dish'
    });
    const HARVEST_SHOWCASE_FAVORITE_TIP = 8;
    const HARVEST_SHOWCASE_OTHER_TIP = 3;
    const ACHIEVEMENT_DEFINITIONS = [
        { id: 'first-harvest', name: 'Primera cosecha', description: 'Cosecha tu primer cultivo.', progressKey: 'harvests', goal: 1 },
        { id: 'three-orders', name: 'Manos al pueblo', description: 'Completa tres encargos del tablón.', progressKey: 'ordersCompleted', goal: 3 },
        { id: 'three-varieties', name: 'Huerto diverso', description: 'Cultiva tres variedades distintas.', progressKey: 'varieties', goal: 3 }
    ];
    const OUTFIT_DEFINITIONS = [
        { id: 'tradicional', name: 'Ropa de granja', color: null, unlockAchievement: null, unlockHint: 'Disponible desde el inicio.' },
        { id: 'cosecha', name: 'Aventurero', color: '#4b90ad', unlockAchievement: 'first-harvest', unlockHint: 'Cosecha tu primer cultivo.' },
        { id: 'celebracion', name: 'Fiesta del valle', color: '#d97447', unlockAchievement: 'three-orders', unlockHint: 'Completa tres encargos.' },
        { id: 'botanico', name: 'Botánico', color: '#8663a8', unlockAchievement: 'three-varieties', unlockHint: 'Cultiva tres variedades.' }
    ];
    const MAP_CONNECTIONS = {
        farm: {
            village: { x: 20, y: 380 },
            meadow: { x: 680, y: 205 },
            greenhouse: { x: 384, y: 350 }
        },
        village: {
            farm: { x: 432, y: 380 },
            meadow: { x: 352, y: 48 },
            'grandma-house': { x: 352, y: 320 }
        },
        meadow: {
            farm: { x: 48, y: 270 },
            village: { x: 352, y: 48 },
            forest: { x: 48, y: 150 },
            lookout: { x: 48, y: 352 },
            'meadow-riverbank': { x: 48, y: 320 }
        },
        'meadow-riverbank': {
            meadow: { x: 700, y: 276 }
        },
        forest: {
            meadow: { x: 680, y: 150 }
        },
        lookout: {
            meadow: { x: 720, y: 380 }
        },
        greenhouse: {
            farm: { x: 574, y: 138 }
        },
        'grandma-house': {
            village: { x: 214, y: 136 }
        }
    };
    const MAP_EXITS = {
        farm: [
            { x: 448, y: 420, destination: 'village', label: 'Pueblo' },
            { x: 16, y: 284, destination: 'meadow', label: 'Prado' }
        ],
        village: [
            { x: 32, y: 420, destination: 'farm', label: 'Granja' },
            { x: 384, y: 24, destination: 'meadow', label: 'Prado' }
        ],
        meadow: [
            { x: 748, y: 284, destination: 'farm', label: 'Granja' },
            { x: 384, y: 420, destination: 'village', label: 'Pueblo' },
            { x: 748, y: 164, destination: 'forest', label: 'Bosque' },
            { x: 748, y: 384, destination: 'lookout', label: 'Mirador' },
            { x: 704, y: 276, destination: 'meadow-riverbank', label: 'Remanso' }
        ],
        'meadow-riverbank': [
            { x: 20, y: 320, destination: 'meadow', label: 'Puente' }
        ],
        forest: [
            { x: 20, y: 164, destination: 'meadow', label: 'Prado' }
        ],
        lookout: [
            { x: 20, y: 352, destination: 'meadow', label: 'Prado' }
        ]
    };
    function normalizeMapMarkers(rawMarkers) {
        if (!Array.isArray(rawMarkers)) {
            return [];
        }
        const ids = new Set();
        const markers = [];
        for (const marker of rawMarkers) {
            const name = marker && typeof marker.name === 'string' ? marker.name.trim() : '';
            if (!marker || typeof marker !== 'object' || Array.isArray(marker) ||
                typeof marker.id !== 'string' || !/^marker-[1-9]\d*$/.test(marker.id) || ids.has(marker.id) ||
                !name || name.length > MAX_MAP_MARKER_NAME_LENGTH || !Object.hasOwn(MAP_EXITS, marker.location)) {
                continue;
            }
            ids.add(marker.id);
            markers.push({ id: marker.id, name, location: marker.location });
            if (markers.length >= MAX_MAP_MARKERS) {
                break;
            }
        }
        return markers;
    }

    function addMapMarker(state, markerData) {
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (!Array.isArray(state.mapMarkers)) {
            state.mapMarkers = [];
        }
        if (state.mapMarkers.length >= MAX_MAP_MARKERS) {
            return { ok: false, code: 'limit-reached' };
        }
        const name = markerData && typeof markerData.name === 'string' ? markerData.name.trim() : '';
        if (!name || name.length > MAX_MAP_MARKER_NAME_LENGTH) {
            return { ok: false, code: 'invalid-name' };
        }
        if (!markerData || !Object.hasOwn(MAP_EXITS, markerData.location)) {
            return { ok: false, code: 'invalid-location' };
        }
        const usedIds = new Set(state.mapMarkers.map((marker) => marker && marker.id));
        let nextId = 1;
        while (usedIds.has(`marker-${nextId}`)) {
            nextId += 1;
        }
        const marker = { id: `marker-${nextId}`, name, location: markerData.location };
        state.mapMarkers.push(marker);
        return { ok: true, code: 'added', marker };
    }

    function updateMapMarker(state, markerId, updates) {
        const marker = state && Array.isArray(state.mapMarkers)
            ? state.mapMarkers.find((item) => item.id === markerId)
            : null;
        if (!marker) {
            return { ok: false, code: 'invalid-marker' };
        }
        const name = updates && Object.hasOwn(updates, 'name')
            ? typeof updates.name === 'string' ? updates.name.trim() : ''
            : marker.name;
        const location = updates && Object.hasOwn(updates, 'location') ? updates.location : marker.location;
        if (!name || name.length > MAX_MAP_MARKER_NAME_LENGTH) {
            return { ok: false, code: 'invalid-name' };
        }
        if (!Object.hasOwn(MAP_EXITS, location)) {
            return { ok: false, code: 'invalid-location' };
        }
        marker.name = name;
        marker.location = location;
        return { ok: true, code: 'updated', marker };
    }

    function removeMapMarker(state, markerId) {
        const markers = state && Array.isArray(state.mapMarkers) ? state.mapMarkers : null;
        const index = markers ? markers.findIndex((marker) => marker.id === markerId) : -1;
        if (index < 0) {
            return { ok: false, code: 'invalid-marker' };
        }
        markers.splice(index, 1);
        return { ok: true, code: 'removed' };
    }

    function getPocketMap(currentLocation, markers = []) {
        const location = Object.hasOwn(LOCATION_NAMES, currentLocation) ? currentLocation : 'farm';
        return {
            currentLocation: location,
            currentName: LOCATION_NAMES[location],
            areas: Object.entries(MAP_EXITS).map(([id, exits]) => ({
                id,
                name: LOCATION_NAMES[id],
                current: id === location,
                markers: Array.isArray(markers) ? markers.filter((marker) => marker.location === id) : [],
                exits: exits.map((exit) => ({
                    destination: exit.destination,
                    label: exit.label,
                    name: LOCATION_NAMES[exit.destination]
                }))
            }))
        };
    }

    const NPC_LAYOUT = [
        { id: 'guia_bosque', location: 'forest', x: 352, y: 212 },
        { id: 'granjero', location: 'farm', x: 172, y: 143 },
        { id: 'tendero', location: 'village', x: 590, y: 166 },
        { id: 'granjera', location: 'meadow', x: 536, y: 175 },
        { id: 'alcalde', location: 'village', x: 432, y: 164 },
        { id: 'herrera', location: 'village', x: 501, y: 270 },
        { id: 'anciana', location: 'grandma-house', x: 550, y: 302 },
        { id: 'nina', location: 'village', x: 80, y: 245 },
        { id: 'nino', location: 'village', x: 220, y: 318 },
        { id: 'medica', location: 'village', x: 311, y: 267 },
        { id: 'pescador', location: 'village', x: 448, y: 350 },
        { id: 'panadero', location: 'village', x: 561, y: 350 },
        { id: 'maestro', location: 'village', x: 680, y: 250 },
        { id: 'guardia', location: 'village', x: 78, y: 365 },
        { id: 'posadera', location: 'village', x: 277, y: 365 }
    ];
    const NPC_BIRTHDAYS = Object.freeze({
        granjero: 1,
        granjera: 3,
        tendero: 5,
        alcalde: 7,
        herrera: 9,
        anciana: 11,
        nina: 13,
        nino: 15,
        medica: 17,
        pescador: 19,
        panadero: 21,
        maestro: 23,
        guardia: 25,
        posadera: 27
    });
    const FRUIT_BASKET_PREFERENCES = Object.freeze({
        granjero: 'manzana',
        granjera: 'cereza',
        tendero: 'pera',
        alcalde: 'manzana',
        herrera: 'cereza',
        anciana: 'pera',
        nina: 'cereza',
        nino: 'manzana',
        medica: 'pera',
        pescador: 'cereza',
        panadero: 'manzana',
        maestro: 'pera',
        guardia: 'cereza',
        posadera: 'pera'
    });
    const FRUIT_BASKET_REACTIONS = Object.freeze({
        manzana: '¡Las manzanas crujientes son mis favoritas!',
        pera: '¡Qué dulces están las peras!',
        cereza: '¡Las cerezas son mi debilidad!'
    });
    const CALENDAR_DAYS = 28;
    const DAYLIGHT_GROWTH_HOURS = 18;
    const SEASONS = Object.freeze([
        Object.freeze({ id: 'primavera', name: 'Primavera' }),
        Object.freeze({ id: 'verano', name: 'Verano' }),
        Object.freeze({ id: 'otono', name: 'Otoño' }),
        Object.freeze({ id: 'invierno', name: 'Invierno' })
    ]);
    const ALL_SEASON_IDS = Object.freeze(SEASONS.map((season) => season.id));
    const CROP_SEASONS = Object.freeze({
        lechuga: Object.freeze(['primavera', 'otono', 'invierno']),
        zanahoria: Object.freeze(['primavera', 'otono', 'invierno']),
        patata: Object.freeze(['primavera', 'otono', 'invierno']),
        cebolla: Object.freeze(['primavera', 'otono', 'invierno']),
        tomate: Object.freeze(['verano', 'otono']),
        maiz: Object.freeze(['verano']),
        fresa: Object.freeze(['primavera', 'verano']),
        calabacin: Object.freeze(['primavera', 'verano']),
        pimiento: Object.freeze(['verano']),
        chile: Object.freeze(['verano', 'otono']),
        berenjena: Object.freeze(['verano', 'otono']),
        calabaza: Object.freeze(['otono']),
        sandia: Object.freeze(['verano']),
        uva: Object.freeze(['verano', 'otono']),
        fresa_invernal: ALL_SEASON_IDS,
        uva_cristalina: ALL_SEASON_IDS
    });
    const SEASON_GROUND_PALETTES = Object.freeze({
        primavera: Object.freeze({
            tiles: Object.freeze(['#91c977', '#99cf7d', '#8fc273', '#a5d686']),
            highlight: '#add98a',
            shadow: '#77a95f',
            accent: '#f1b3c4'
        }),
        verano: Object.freeze({
            tiles: Object.freeze(['#8ebc6d', '#91bf70', '#89b568', '#95c174']),
            highlight: '#a4cc79',
            shadow: '#7da85e',
            accent: '#f1d275'
        }),
        otono: Object.freeze({
            tiles: Object.freeze(['#a5b86d', '#afbd72', '#9eae64', '#b9c17b']),
            highlight: '#c4c77c',
            shadow: '#82965a',
            accent: '#d88747'
        }),
        invierno: Object.freeze({
            tiles: Object.freeze(['#a4c2a3', '#aecbab', '#9dbb9c', '#b4cfb3']),
            highlight: '#c8dbc0',
            shadow: '#7f9e89',
            accent: '#f2f4e8'
        })
    });
    const SEASONAL_FAIR_DAYS = [7, 14, 21, 28];
    const VISITOR_PRICE_BONUS_PERCENT = 50;
    const WEEKLY_VISITOR_INTERVAL = 7;
    const WEEKLY_MARKET_INTERVAL = 7;
    const WEEKLY_MARKET_BONUS_PERCENT = 25;
    const WEEKLY_VISITOR_DEFINITIONS = [
        { id: 'cocinera_viajera', name: 'Cocinera viajera', productIds: ['lechuga', 'zanahoria'] },
        { id: 'comerciante_del_rio', name: 'Comerciante del río', productIds: ['patata', 'tomate'] },
        { id: 'botanica_del_valle', name: 'Botánica del valle', productIds: ['maiz', 'fresa'] },
        { id: 'repostera_ambulante', name: 'Repostera ambulante', productIds: ['uva', 'patata'] }
    ];
    const SEASONAL_FAIR_ACTIVITIES = [
        { id: 'harvest', name: 'Concurso de cosecha', description: 'Presenta un cultivo; el premio depende de su valor.' },
        { id: 'tasting', name: 'Merienda de la plaza', description: 'Comparte un plato preparado para recibir un premio.' }
    ];
    const MAX_FRIENDSHIP = 3;
    const NPC_DAILY_ROUTINES = {
        granjero: [
            { location: 'farm', x: 172, y: 143 },
            { location: 'farm', x: 194, y: 160 },
            { location: 'farm', x: 156, y: 178 }
        ],
        tendero: [
            { location: 'village', x: 590, y: 166 },
            { location: 'village', x: 614, y: 203 },
            { location: 'village', x: 582, y: 224 }
        ],
        granjera: [
            { location: 'meadow', x: 536, y: 175 },
            { location: 'village', x: 508, y: 222 },
            { location: 'meadow', x: 556, y: 218 }
        ],
        alcalde: [
            { location: 'village', x: 432, y: 164 },
            { location: 'village', x: 466, y: 201 },
            { location: 'village', x: 432, y: 222 }
        ],
        herrera: [
            { location: 'village', x: 501, y: 270 },
            { location: 'village', x: 528, y: 304 },
            { location: 'village', x: 494, y: 324 }
        ],
        anciana: [
            { location: 'grandma-house', x: 550, y: 302 },
            { location: 'village', x: 178, y: 169 },
            { location: 'grandma-house', x: 550, y: 302 }
        ],
        nina: [
            { location: 'village', x: 80, y: 245 },
            { location: 'village', x: 106, y: 277 },
            { location: 'village', x: 112, y: 243 }
        ],
        nino: [
            { location: 'village', x: 220, y: 318 },
            { location: 'village', x: 254, y: 342 },
            { location: 'village', x: 224, y: 362 }
        ],
        medica: [
            { location: 'village', x: 311, y: 267 },
            { location: 'village', x: 338, y: 289 },
            { location: 'village', x: 302, y: 310 }
        ],
        pescador: [
            { location: 'village', x: 448, y: 350 },
            { location: 'meadow', x: 536, y: 212 },
            { location: 'village', x: 484, y: 350 }
        ],
        panadero: [
            { location: 'village', x: 561, y: 350 },
            { location: 'village', x: 600, y: 350 },
            { location: 'village', x: 565, y: 324 }
        ],
        maestro: [
            { location: 'village', x: 680, y: 250 },
            { location: 'village', x: 700, y: 288 },
            { location: 'village', x: 652, y: 278 }
        ],
        guardia: [
            { location: 'village', x: 78, y: 365 },
            { location: 'village', x: 85, y: 386 },
            { location: 'village', x: 110, y: 383 }
        ],
        posadera: [
            { location: 'village', x: 277, y: 365 },
            { location: 'village', x: 314, y: 382 },
            { location: 'village', x: 260, y: 389 }
        ],
        guia_bosque: [
            { location: 'forest', x: 352, y: 212 },
            { location: 'forest', x: 376, y: 212 },
            { location: 'forest', x: 352, y: 212 }
        ]
    };
    const FOREST_GUIDE = {
        id: 'guia_bosque',
        name: { es: 'Lira', en: 'Lira' },
        dialogues: [{
            id: 'sendero-del-bosque',
            priority: 0,
            conditions: [],
            lines: [{
                speaker: { es: 'Lira', en: 'Lira' },
                text: {
                    es: 'Soy Lira, la guía del bosque. Sigue el sendero hasta el manantial y vuelve al Prado por el camino del este.',
                    en: 'I am Lira, the forest guide. Follow the trail to the spring, then return to the Meadow along the eastern path.'
                }
            }],
            actions: []
        }]
    };
    const NPC_SPONTANEOUS_CONVERSATIONS = [
        {
            id: 'plaza-tarde',
            startHour: 12,
            endHour: 18,
            location: 'village',
            participantIds: ['granjera', 'alcalde'],
            lines: ['La plaza está tranquila después del mercado.', 'Así podemos escuchar a todo el pueblo.']
        },
        {
            id: 'historias-del-rio',
            startHour: 18,
            endHour: 24,
            location: 'village',
            participantIds: ['herrera', 'pescador'],
            lines: ['¿Trajiste alguna historia del río?', 'Una carpa saltó más alto que mi sombrero.']
        }
    ];

    function getNpcLayout(hour) {
        const currentHour = Number.isFinite(hour) ? hour : 7;
        const period = currentHour >= 18 ? 2 : currentHour >= 12 ? 1 : 0;
        return NPC_LAYOUT.map((npc) => ({ ...npc, ...NPC_DAILY_ROUTINES[npc.id][period] }));
    }

    function findNearbyRestSpot(state) {
        if (!state || !state.player || !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y)) {
            return null;
        }
        return REST_SPOTS.find((spot) => spot.location === state.location &&
            Math.hypot(state.player.x + 16 - spot.x, state.player.y + 24 - spot.y) < spot.interactionRadius) || null;
    }

    function getCalendarDay(day) {
        return Number.isInteger(day) && day > 0 ? ((day - 1) % CALENDAR_DAYS) + 1 : null;
    }

    const TRAVELING_THEATER_SCENES = Object.freeze([
        {
            id: 'ribera',
            title: 'La ribera que volvió a cantar',
            condition: (state) => state.riverRestorationRewarded === true,
            lines: [
                { speaker: 'Narradora', text: 'El río guardó silencio hasta que el valle retiró de sus orillas todo lo que no pertenecía allí.' },
                { speaker: 'La granjera', text: 'Ahora las plantas vuelven a crecer junto al agua, y el prado recuerda cómo cantar.' }
            ]
        },
        {
            id: 'invernadero',
            title: 'Un techo para las semillas',
            condition: (state) => state.greenhouseBuilt === true,
            lines: [
                { speaker: 'Alcalde', text: 'Tres manos distintas levantaron un techo para que ninguna semilla temiera al invierno.' },
                { speaker: 'Herrera', text: 'Lo que construimos en comunidad seguirá dando fruto cuando cambie la estación.' }
            ]
        },
        {
            id: 'constelaciones',
            title: 'El cielo del mirador',
            condition: (state) => Array.isArray(state.observedConstellations) && state.observedConstellations.length > 0,
            lines: [
                { speaker: 'Guía', text: 'Desde el mirador, cada estrella parece señalar un camino distinto.' },
                { speaker: 'Pescador', text: 'Y hasta el río brilla cuando alguien se detiene a mirar el cielo.' }
            ]
        },
        {
            id: 'amistad',
            title: 'Una plaza para escuchar',
            condition: (state) => state.friendship && state.friendship.alcalde >= 3,
            lines: [
                { speaker: 'Alcalde', text: 'Un pueblo no se cuenta por sus edificios, sino por las historias que comparte.' },
                { speaker: 'Narradora', text: 'La plaza se llena de voces cuando sus vecinos se conocen de verdad.' }
            ]
        },
        {
            id: 'inicio',
            title: 'La granja en escena',
            condition: () => true,
            lines: [
                { speaker: 'Narradora', text: `En ${DEFAULT_FARM_NAME}, una semilla pequeña guarda el principio de una gran aventura.` },
                { speaker: 'Compañía ambulante', text: 'Volveremos pronto con nuevas historias del valle.' }
            ]
        }
    ]);

    function isTravelingTheaterVisitDay(day) {
        return Number.isInteger(day) && day >= THEATER_FIRST_VISIT_DAY &&
            (day - THEATER_FIRST_VISIT_DAY) % THEATER_VISIT_INTERVAL === 0;
    }

    function normalizeWatchedTheaterShows(rawShows, day) {
        if (!Array.isArray(rawShows)) {
            return [];
        }
        return [...new Set(rawShows.filter((showDay) => Number.isInteger(showDay) &&
            showDay <= day && isTravelingTheaterVisitDay(showDay)))].sort((first, second) => first - second);
    }

    function getTravelingTheaterScene(state) {
        const progressState = state && typeof state === 'object' ? state : {};
        const scene = TRAVELING_THEATER_SCENES.find((entry) => entry.condition(progressState)) ||
            TRAVELING_THEATER_SCENES[TRAVELING_THEATER_SCENES.length - 1];
        const farmName = typeof progressState.farmName === 'string' && progressState.farmName.trim()
            ? progressState.farmName.trim()
            : DEFAULT_FARM_NAME;
        return {
            id: scene.id,
            title: scene.title,
            lines: scene.lines.map((line) => ({
                speaker: line.speaker,
                text: line.text.replaceAll(DEFAULT_FARM_NAME, farmName)
            }))
        };
    }

    function getTravelingTheaterVisit(state) {
        if (!state || typeof state !== 'object' || Array.isArray(state) || !isTravelingTheaterVisitDay(state.day)) {
            return null;
        }
        const scene = getTravelingTheaterScene(state);
        return {
            id: `teatro-${state.day}`,
            day: state.day,
            calendarDay: getCalendarDay(state.day),
            sceneId: scene.id,
            title: scene.title,
            lines: scene.lines,
            watched: Array.isArray(state.watchedTheaterShows) && state.watchedTheaterShows.includes(state.day)
        };
    }

    function attendTravelingTheater(state) {
        if (!state || typeof state !== 'object' || Array.isArray(state)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location' };
        }
        state.watchedTheaterShows = normalizeWatchedTheaterShows(state.watchedTheaterShows, state.day);
        const visit = getTravelingTheaterVisit(state);
        if (!visit) {
            return { ok: false, code: 'no-performance' };
        }
        if (visit.watched) {
            return { ok: true, code: 'already-watched', visit, reward: 0 };
        }
        state.watchedTheaterShows.push(state.day);
        const reward = THEATER_ATTENDANCE_REWARD;
        state.coins = (Number.isFinite(state.coins) ? Math.max(0, Math.floor(state.coins)) : 0) + reward;
        return { ok: true, code: 'watched', visit, reward };
    }

    function getWeeklyVisitor(day, crops) {
        if (!Number.isInteger(day) || day < 1) {
            return null;
        }
        const weekIndex = Math.floor((day - 1) / WEEKLY_VISITOR_INTERVAL);
        const definition = WEEKLY_VISITOR_DEFINITIONS[weekIndex % WEEKLY_VISITOR_DEFINITIONS.length];
        const arrivalDay = (weekIndex + 1) * WEEKLY_VISITOR_INTERVAL;
        const productsById = new Map((Array.isArray(crops) ? crops : [])
            .filter((crop) => crop && crop.product && typeof crop.product.id === 'string')
            .map((crop) => [crop.product.id, crop.product]));
        return {
            id: definition.id,
            name: definition.name,
            arrivalDay,
            calendarDay: getCalendarDay(arrivalDay),
            isToday: day === arrivalDay,
            productIds: [...definition.productIds],
            products: definition.productIds.map((productId) => productsById.get(productId)).filter(Boolean)
        };
    }

    function getVisitorBonusPercent(state, productId) {
        const visitor = state && getWeeklyVisitor(state.day);
        return visitor && visitor.isToday && visitor.productIds.includes(productId)
            ? VISITOR_PRICE_BONUS_PERCENT
            : 0;
    }

    function getVisitorSalePrice(state, product, qualityId = 'normal') {
        if (!product || typeof product.id !== 'string') {
            return 0;
        }
        const marketPricePercent = getMarketPricePercent(state, product.id);
        const regularPrice = getHarvestQualityPrice(product, qualityId, marketPricePercent);
        const visitorBonusPercent = getVisitorBonusPercent(state, product.id);
        return Math.ceil(regularPrice * (100 + visitorBonusPercent) / 100);
    }

    function getWeeklyMarket(day, crops) {
        if (!Number.isInteger(day) || day < 1) {
            return null;
        }
        const products = getSellableProducts(crops);
        if (products.length < 2) {
            return null;
        }
        const week = Math.floor((day - 1) / WEEKLY_MARKET_INTERVAL) + 1;
        const firstOfferIndex = ((week - 1) * 2) % products.length;
        const offers = [products[firstOfferIndex], products[(firstOfferIndex + 1) % products.length]];
        return {
            week,
            startDay: (week - 1) * WEEKLY_MARKET_INTERVAL + 1,
            endDay: week * WEEKLY_MARKET_INTERVAL,
            productIds: offers.map((product) => product.id),
            products: offers
        };
    }

    function normalizeWeeklyMarket(raw, day, crops) {
        const market = getWeeklyMarket(day, crops);
        if (!market) {
            return null;
        }
        if (raw && typeof raw === 'object' && raw.week === market.week && Array.isArray(raw.productIds) &&
            raw.productIds.length === market.productIds.length &&
            market.productIds.every((productId, index) => raw.productIds[index] === productId)) {
            return { week: raw.week, productIds: [...raw.productIds] };
        }
        return { week: market.week, productIds: [...market.productIds] };
    }

    function getWeeklyMarketBonusPercent(state, productId, crops) {
        if (!state || !Number.isInteger(state.day) || state.day < 1 || typeof productId !== 'string') {
            return 0;
        }
        const market = Array.isArray(crops) ? getWeeklyMarket(state.day, crops) : state.weeklyMarket;
        const currentWeek = Math.floor((state.day - 1) / WEEKLY_MARKET_INTERVAL) + 1;
        return market && market.week === currentWeek && Array.isArray(market.productIds) &&
            market.productIds.includes(productId)
            ? WEEKLY_MARKET_BONUS_PERCENT
            : 0;
    }

    function getWeeklyMarketSalePrice(state, product, basePrice, crops) {
        if (!product || typeof product.id !== 'string' || !Number.isFinite(basePrice) || basePrice < 0) {
            return 0;
        }
        const bonusPercent = getWeeklyMarketBonusPercent(state, product.id, crops);
        return Math.ceil(basePrice * (100 + bonusPercent) / 100);
    }

    function getSeasonForDay(day) {
        const calendarDay = getCalendarDay(day);
        if (calendarDay === null) {
            return null;
        }
        return SEASONS[Math.floor((calendarDay - 1) / (CALENDAR_DAYS / SEASONS.length))];
    }

    function isWildResourceInSeason(resource, day) {
        const season = getSeasonForDay(day);
        return Boolean(resource && season && Array.isArray(resource.seasons) && resource.seasons.includes(season.id));
    }

    function getWildResourceAlmanac(state) {
        const discovered = new Set(Array.isArray(state && state.discoveredWildResources)
            ? state.discoveredWildResources
            : []);
        const readyDays = state && state.wildResourceReadyDays && typeof state.wildResourceReadyDays === 'object'
            ? state.wildResourceReadyDays
            : {};
        return WILD_RESOURCE_DEFINITIONS.map((resource) => {
            const readyDay = Number.isInteger(readyDays[resource.id]) && readyDays[resource.id] > 0
                ? readyDays[resource.id]
                : 1;
            return {
                id: resource.id,
                name: discovered.has(resource.id) ? resource.name : '???',
                discovered: discovered.has(resource.id),
                location: resource.location,
                locationName: LOCATION_NAMES[resource.location] || resource.location,
                seasonIds: [...resource.seasons],
                seasonNames: resource.seasons.map((seasonId) => SEASONS.find((season) => season.id === seasonId))
                    .filter(Boolean)
                    .map((season) => season.name),
                hint: resource.hint,
                respawnDays: resource.respawnDays,
                nextAvailableDay: readyDay,
                available: Boolean(state && Number.isInteger(state.day) && state.location === resource.location &&
                    isWildResourceInSeason(resource, state.day) && readyDay <= state.day)
            };
        });
    }

    function getCropSeasons(crop) {
        const cropId = typeof crop === 'string' ? crop : crop && crop.id;
        return CROP_SEASONS[cropId] || ALL_SEASON_IDS;
    }

    function isCropInSeason(crop, day) {
        const season = getSeasonForDay(day);
        return Boolean(season && getCropSeasons(crop).includes(season.id));
    }

    function getNextCropSeason(crop, day) {
        const cropSeasons = new Set(getCropSeasons(crop));
        for (let daysUntil = 1; daysUntil <= CALENDAR_DAYS; daysUntil += 1) {
            const season = getSeasonForDay(day + daysUntil);
            if (season && cropSeasons.has(season.id)) {
                return { ...season, daysUntil };
            }
        }
        return null;
    }

    function getSowingPlan(state, crops) {
        const calendarDay = getCalendarDay(state && state.day);
        const currentSeason = getSeasonForDay(state && state.day);
        if (!state || typeof state !== 'object' || !Array.isArray(crops) || !calendarDay || !currentSeason) {
            return [];
        }

        const hour = Number.isFinite(state.hour) ? Math.max(6, Math.min(24, state.hour)) : 6;
        const seasonEndDay = (Math.floor((calendarDay - 1) / (CALENDAR_DAYS / SEASONS.length)) + 1) *
            (CALENDAR_DAYS / SEASONS.length);
        const seasonDaysRemaining = seasonEndDay - calendarDay + 1;
        const seasonHoursRemaining = Math.max(0, 24 - hour + (seasonDaysRemaining - 1) * DAYLIGHT_GROWTH_HOURS);

        return crops.filter((crop) => crop && crop.seed && crop.growth && Number.isFinite(crop.growth.hours))
            .map((crop) => {
                const growthHours = Math.max(0, crop.growth.hours);
                const greenhouseOnly = Boolean(crop.greenhouseOnly);
                const inSeason = isCropInSeason(crop, state.day);
                const marginHours = !greenhouseOnly && inSeason ? seasonHoursRemaining - growthHours : null;
                const nextSeason = !greenhouseOnly && !inSeason ? getNextCropSeason(crop, state.day) : null;
                const greenhouseBuilt = Boolean(state.greenhouseBuilt);
                const growthDays = crop.fruitTree && Number.isFinite(crop.fruitTree.maturationDays)
                    ? Math.max(0, Math.ceil(crop.fruitTree.maturationDays))
                    : Math.ceil(growthHours / DAYLIGHT_GROWTH_HOURS);

                return {
                    cropId: crop.id,
                    seedId: crop.seed.id,
                    growthHours,
                    growthDays,
                    fruitTree: Boolean(crop.fruitTree),
                    greenhouseOnly,
                    greenhouseBuilt,
                    currentSeasonId: currentSeason.id,
                    currentSeasonName: currentSeason.name,
                    inSeason,
                    seasonDaysRemaining: greenhouseOnly || !inSeason ? null : seasonDaysRemaining,
                    seasonHoursRemaining: greenhouseOnly || !inSeason ? null : seasonHoursRemaining,
                    marginHours,
                    canMatureThisSeason: greenhouseOnly ? greenhouseBuilt : inSeason && marginHours >= 0,
                    nextSeasonId: nextSeason ? nextSeason.id : null,
                    nextSeasonName: nextSeason ? nextSeason.name : null,
                    daysUntilNextSeason: nextSeason ? nextSeason.daysUntil : null
                };
            });
    }

    function getTravelingMerchantVisit(day, crops) {
        const calendarDay = getCalendarDay(day);
        if (!calendarDay || !TRAVELING_MERCHANT_VISIT_DAYS.includes(calendarDay)) {
            return null;
        }
        const rotation = TRAVELING_MERCHANT_ROTATIONS[Math.floor((calendarDay - 1) / 7)];
        const crop = (Array.isArray(crops) ? crops : []).find((item) => item.id === rotation.cropId);
        if (!crop || !crop.seed) {
            return null;
        }

        return {
            day,
            calendarDay,
            merchant: {
                id: 'mercader',
                name: 'Mercader ambulante',
                spriteId: 'tendero',
                location: 'village',
                x: VILLAGE_TRAVELING_MERCHANT_STALL.vendorX,
                y: VILLAGE_TRAVELING_MERCHANT_STALL.vendorY
            },
            stall: VILLAGE_TRAVELING_MERCHANT_STALL,
            products: [
                {
                    itemId: crop.seed.id,
                    name: crop.seed.name,
                    type: 'seed',
                    price: Math.ceil(crop.seed.buy * 1.5),
                    stock: 1
                },
                ...rotation.items.map((item) => ({ ...item, type: 'item', stock: 1 }))
            ]
        };
    }

    function isSeasonalFairDay(day) {
        return SEASONAL_FAIR_DAYS.includes(getCalendarDay(day));
    }

    function getNpcBirthdayDay(npcId) {
        return Object.hasOwn(NPC_BIRTHDAYS, npcId) ? NPC_BIRTHDAYS[npcId] : null;
    }

    function isNpcBirthday(npcId, day) {
        const birthday = getNpcBirthdayDay(npcId);
        return birthday !== null && getCalendarDay(day) === birthday;
    }

    function getSpontaneousConversations(npcs, hour, location, playerCenterX, playerCenterY) {
        if (!Array.isArray(npcs) || !Number.isFinite(hour) || hour < 0 || hour >= 24 ||
            !Number.isFinite(playerCenterX) || !Number.isFinite(playerCenterY)) {
            return [];
        }

        return NPC_SPONTANEOUS_CONVERSATIONS
            .filter((conversation) => conversation.location === location &&
                hour >= conversation.startHour && hour < conversation.endHour)
            .map((conversation) => {
                const participants = conversation.participantIds.map((id) =>
                    npcs.find((npc) => npc.id === id && npc.location === location)
                );
                if (participants.some((npc) => !npc || !Number.isFinite(npc.x) || !Number.isFinite(npc.y))) {
                    return null;
                }

                const [first, second] = participants;
                const firstX = first.x + 16;
                const firstY = first.y + 24;
                const secondX = second.x + 16;
                const secondY = second.y + 24;
                if (Math.hypot(firstX - secondX, firstY - secondY) > 64) {
                    return null;
                }

                const meetingX = (firstX + secondX) / 2;
                const meetingY = (firstY + secondY) / 2;
                if (Math.hypot(playerCenterX - meetingX, playerCenterY - meetingY) > 150) {
                    return null;
                }

                return { ...conversation, participants };
            })
            .filter(Boolean);
    }

    function findNearbyNpc(npcs, location, playerCenterX, playerCenterY) {
        let nearestNpc = null;
        let nearestDistance = 48;
        for (const npc of npcs) {
            if (npc.location !== location) {
                continue;
            }
            const distance = Math.hypot(playerCenterX - (npc.x + 16), playerCenterY - (npc.y + 24));
            if (distance < nearestDistance) {
                nearestNpc = npc;
                nearestDistance = distance;
            }
        }
        return nearestNpc;
    }

    function normalizePlotName(name) {
        const normalized = typeof name === 'string' ? name.trim() : '';
        return normalized.length > 0 && normalized.length <= MAX_PLOT_NAME_LENGTH &&
            /^[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:[ '-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*$/u.test(normalized)
            ? normalized
            : '';
    }

    function normalizeSnailNickname(name) {
        const normalized = typeof name === 'string' ? name.trim() : '';
        return normalized.length > 0 && normalized.length <= MAX_SNAIL_NICKNAME_LENGTH &&
            /^[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:[ '-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*$/u.test(normalized)
            ? normalized
            : '';
    }

    function normalizeDecorationName(name) {
        return typeof name === 'string' ? name.trim() : '';
    }

    function getNearbyActionHint(promptText) {
        const prefix = 'E · ';
        if (typeof promptText !== 'string' || !promptText.startsWith(prefix)) {
            return '';
        }
        return promptText.slice(prefix.length).split(' · ')[0].trim();
    }

    function emptyPlot(rotationHistory = [], rotationYieldRemainder = 0, name = '') {
        return {
            cropId: null,
            name: normalizePlotName(name),
            weed: false,
            growthHours: 0,
            wateredDay: -1,
            wateringStreak: 0,
            lastWateredDay: -1,
            rotationHistory: [...rotationHistory],
            rotationYieldRemainder
        };
    }

    function getCropDefinitions(crops) {
        const definitions = Array.isArray(crops) ? crops : [];
        const knownCropIds = new Set(definitions.map((crop) => crop.id));
        const extraCrops = FRUIT_TREE_DEFINITIONS.concat(MELIFEROUS_FLOWER_DEFINITIONS)
            .filter((crop) => !knownCropIds.has(crop.id));
        return definitions.concat(extraCrops);
    }

    function normalizeRotationHistory(rawHistory, cropIds) {
        if (!Array.isArray(rawHistory) || rawHistory.some((cropId) => !cropIds.has(cropId))) {
            return [];
        }
        return rawHistory.slice(-3);
    }

    function normalizeRotationYieldRemainder(rawRemainder) {
        return Number.isFinite(rawRemainder) && rawRemainder >= 0 && rawRemainder < 1
            ? rawRemainder
            : 0;
    }

    function normalizeDialogueHistory(rawHistory) {
        if (!Array.isArray(rawHistory)) {
            return [];
        }
        return rawHistory.map((entry) => {
            if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
                return null;
            }
            const speaker = typeof entry.speaker === 'string' ? entry.speaker.trim().slice(0, 60) : '';
            const text = typeof entry.text === 'string' ? entry.text.trim().slice(0, 320) : '';
            return speaker && text ? { speaker, text } : null;
        }).filter(Boolean).slice(-DIALOGUE_HISTORY_LIMIT);
    }

    function addDialogueHistory(state, lines) {
        if (!state || typeof state !== 'object') {
            return [];
        }
        const additions = Array.isArray(lines) ? lines : [];
        state.dialogueHistory = normalizeDialogueHistory([
            ...normalizeDialogueHistory(state.dialogueHistory),
            ...additions
        ]);
        return state.dialogueHistory;
    }

    function emptyCropQualityCounts() {
        return Object.fromEntries(HARVEST_QUALITIES.map((quality) => [quality.id, 0]));
    }

    function normalizeCropQualityCounts(rawCounts, inventoryCount) {
        const total = Number.isFinite(inventoryCount) ? Math.max(0, Math.floor(inventoryCount)) : 0;
        const counts = Object.fromEntries(HARVEST_QUALITIES.map((quality) => {
            const count = rawCounts && rawCounts[quality.id];
            return [quality.id, Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0];
        }));
        let counted = HARVEST_QUALITIES.reduce((sum, quality) => sum + counts[quality.id], 0);
        if (counted > total) {
            let excess = counted - total;
            for (const quality of HARVEST_QUALITIES) {
                const removed = Math.min(counts[quality.id], excess);
                counts[quality.id] -= removed;
                excess -= removed;
            }
            counted = total;
        }
        counts.normal += total - counted;
        return counts;
    }

    function ensureCropQualityInventory(state, productId) {
        if (!state.cropQualityInventory || typeof state.cropQualityInventory !== 'object' || Array.isArray(state.cropQualityInventory)) {
            state.cropQualityInventory = {};
        }
        const inventoryCount = state.inventory && state.inventory[productId];
        const counts = normalizeCropQualityCounts(state.cropQualityInventory[productId], inventoryCount);
        state.cropQualityInventory[productId] = counts;
        return counts;
    }

    function getCropQualityInventory(state, productId) {
        if (!state || !state.cropQualityInventory || !Object.hasOwn(state.cropQualityInventory, productId)) {
            return null;
        }
        return ensureCropQualityInventory(state, productId);
    }

    function consumeCropQualityInventory(state, productId, quantity) {
        if (!state.cropQualityInventory || !Object.hasOwn(state.cropQualityInventory, productId)) {
            return;
        }
        const counts = ensureCropQualityInventory(state, productId);
        let remaining = Number.isFinite(quantity) ? Math.max(0, Math.floor(quantity)) : 0;
        for (const quality of HARVEST_QUALITIES) {
            const consumed = Math.min(counts[quality.id], remaining);
            counts[quality.id] -= consumed;
            remaining -= consumed;
        }
    }

    function isNearStorageChest(state) {
        if (!state || state.location !== 'farm' || !state.player ||
            !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y)) {
            return false;
        }
        return Math.hypot(state.player.x + 16 - (FARM_STORAGE_CHEST.x + 16),
            state.player.y + 24 - (FARM_STORAGE_CHEST.y + 24)) < 58;
    }

    function getStorageItemDefinitions(crops) {
        const cropItems = (Array.isArray(crops) ? crops : []).flatMap((crop) => [crop.seed, crop.product]);
        const cookedItems = COOKING_RECIPES.map((recipe) => recipe.product);
        const preservedItems = getPreservedProductDefinitions(crops);
        const decorationItems = PLACEABLE_DECORATION_DEFINITIONS.map((item) => ({ id: item.inventoryId, name: item.name }));
        const dyeItems = DYE_RECIPE_DEFINITIONS.map((item) => ({ id: item.inventoryId, name: item.name }));
        const seen = new Set();
        return cropItems.concat(FISH_DEFINITIONS, MAIL_ITEMS, WILD_RESOURCE_DEFINITIONS, MINERAL_DEFINITIONS,
            cookedItems, preservedItems, decorationItems, dyeItems,
            [GEODE_DEFINITION, SPRINKLER_DEFINITION, STONE_PATH_DEFINITION, HONEY_PRODUCT, CHICKEN_EGG_PRODUCT,
                GOAT_STABLE_MILK_PRODUCT], ANIMAL_AFFINITY_REWARD_PRODUCTS)
            .filter((item) => item && item.id && !seen.has(item.id) && seen.add(item.id));
    }

    function getPreservedProduct(crop, method) {
        const basePrice = crop && crop.product && Number.isFinite(crop.product.sell)
            ? Math.max(0, crop.product.sell)
            : 0;
        return {
            id: `${method.productPrefix}_${crop.product.id}`,
            name: method.id === 'pickling'
                ? `Conserva de ${crop.product.name}`
                : `Secado de ${crop.product.name}`,
            sell: Math.max(basePrice + 1, Math.ceil(basePrice * method.priceMultiplier)),
            cropId: crop.id,
            methodId: method.id
        };
    }

    function getPreservedProductDefinitions(crops) {
        return (Array.isArray(crops) ? crops : []).flatMap((crop) =>
            PRESERVING_METHODS.map((method) => getPreservedProduct(crop, method))
        );
    }

    function getStorageItems(state, crops) {
        if (!state || typeof state !== 'object') {
            return [];
        }
        const inventory = state.inventory && typeof state.inventory === 'object' ? state.inventory : {};
        const chest = state.storageChest && typeof state.storageChest === 'object' ? state.storageChest : {};
        const definitions = getStorageItemDefinitions(crops);
        const knownIds = new Set(definitions.map((item) => item.id));
        const itemsById = new Map(definitions.map((item) => [item.id, item]));
        for (const itemId of Object.keys(inventory).concat(Object.keys(chest))) {
            if (!knownIds.has(itemId)) {
                itemsById.set(itemId, { id: itemId, name: itemId.replace(/[_-]+/g, ' ') });
            }
        }
        return [...itemsById.values()]
            .filter((item) => (Number.isFinite(inventory[item.id]) && inventory[item.id] > 0) ||
                (Number.isFinite(chest[item.id]) && chest[item.id] > 0))
            .map((item) => ({
                ...item,
                inventoryCount: Number.isFinite(inventory[item.id]) ? Math.max(0, Math.floor(inventory[item.id])) : 0,
                chestCount: Number.isFinite(chest[item.id]) ? Math.max(0, Math.floor(chest[item.id])) : 0
            }));
    }

    function transferStorageItem(state, itemId, quantity, crops, deposit) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (!getStorageItemDefinitions(crops).some((item) => item.id === itemId) &&
            !Object.hasOwn(state.inventory, itemId) &&
            !(state.storageChest && Object.hasOwn(state.storageChest, itemId))) {
            return { ok: false, code: 'invalid-item' };
        }
        if (!Number.isInteger(quantity) || quantity <= 0) {
            return { ok: false, code: 'invalid-quantity' };
        }
        if (!isNearStorageChest(state)) {
            return { ok: false, code: state && state.location === 'farm' ? 'too-far' : 'wrong-location' };
        }

        if (!state.storageChest || typeof state.storageChest !== 'object' || Array.isArray(state.storageChest)) {
            state.storageChest = {};
        }
        const inventoryCount = Number.isFinite(state.inventory[itemId]) ? Math.max(0, Math.floor(state.inventory[itemId])) : 0;
        const chestCount = Number.isFinite(state.storageChest[itemId]) ? Math.max(0, Math.floor(state.storageChest[itemId])) : 0;
        const sourceCount = deposit ? inventoryCount : chestCount;
        if (quantity > sourceCount) {
            return { ok: false, code: 'not-enough-items' };
        }

        const nextInventoryCount = inventoryCount + (deposit ? -quantity : quantity);
        const nextChestCount = chestCount + (deposit ? quantity : -quantity);
        const playerQualities = state.cropQualityInventory && Object.hasOwn(state.cropQualityInventory, itemId)
            ? normalizeCropQualityCounts(state.cropQualityInventory[itemId], inventoryCount)
            : null;
        const chestQualities = playerQualities
            ? normalizeCropQualityCounts(state.storageChestCropQualityInventory && state.storageChestCropQualityInventory[itemId], chestCount)
            : null;
        if (playerQualities && chestQualities) {
            const sourceQualities = deposit ? playerQualities : chestQualities;
            const targetQualities = deposit ? chestQualities : playerQualities;
            let remaining = quantity;
            for (const quality of HARVEST_QUALITIES) {
                const moved = Math.min(sourceQualities[quality.id], remaining);
                sourceQualities[quality.id] -= moved;
                targetQualities[quality.id] += moved;
                remaining -= moved;
            }
            state.cropQualityInventory[itemId] = normalizeCropQualityCounts(playerQualities, nextInventoryCount);
            if (!state.storageChestCropQualityInventory || typeof state.storageChestCropQualityInventory !== 'object' ||
                Array.isArray(state.storageChestCropQualityInventory)) {
                state.storageChestCropQualityInventory = {};
            }
            state.storageChestCropQualityInventory[itemId] = normalizeCropQualityCounts(chestQualities, nextChestCount);
        }
        state.inventory[itemId] = nextInventoryCount;
        state.storageChest[itemId] = nextChestCount;
        return { ok: true, code: deposit ? 'deposited' : 'withdrawn', quantity, itemId };
    }

    function depositToStorageChest(state, itemId, quantity, crops) {
        return transferStorageItem(state, itemId, quantity, crops, true);
    }

    function withdrawFromStorageChest(state, itemId, quantity, crops) {
        return transferStorageItem(state, itemId, quantity, crops, false);
    }

    function notePlotWatered(plot, day) {
        const previousStreak = Number.isInteger(plot.wateringStreak) ? Math.max(0, plot.wateringStreak) : 0;
        plot.wateringStreak = plot.lastWateredDay === day - 1 ? previousStreak + 1 : 1;
        plot.lastWateredDay = day;
    }

    function normalizeHarvestSeed(rawSeed) {
        return Number.isSafeInteger(rawSeed) && rawSeed >= 0 && rawSeed <= 0xffffffff
            ? rawSeed >>> 0
            : INITIAL_HARVEST_SEED;
    }

    function rollGoldenHarvest(state) {
        const seed = normalizeHarvestSeed(state.harvestSeed);
        state.harvestSeed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 0x100000000 < HARVEST_GOLDEN_CHANCE;
    }

    function getHarvestQuality(state, plotIndex, plot) {
        const position = ALL_PLOT_POSITIONS[plotIndex];
        const wateringStreak = plot && Number.isInteger(plot.wateringStreak) ? plot.wateringStreak : 0;
        const nearHerb = position && QUALITY_HERB_PATCHES.some((patch) =>
            patch.location === position.location && Math.hypot(position.x + 16 - patch.x, position.y + 16 - patch.y) <= 56
        );
        let score = wateringStreak > 0 ? 1 : 0;
        if (wateringStreak >= 3) {
            score += 1;
        }
        if (state.weather === 'rainy') {
            score += 1;
        }
        if (nearHerb) {
            score += 1;
        }
        return [...HARVEST_QUALITIES].reverse().find((quality) => score >= quality.minScore) || HARVEST_QUALITIES[0];
    }

    function getHarvestQualityPrice(product, qualityId, marketPricePercent = 100) {
        const quality = HARVEST_QUALITIES.find((item) => item.id === qualityId) || HARVEST_QUALITIES[0];
        const basePrice = product && Number.isFinite(product.sell) ? Math.max(0, product.sell) : 0;
        const pricePercent = Number.isFinite(marketPricePercent)
            ? Math.max(MARKET_PRICE_MIN_PERCENT, Math.min(MARKET_PRICE_MAX_PERCENT, Math.floor(marketPricePercent)))
            : 100;
        return Math.ceil(basePrice * quality.priceMultiplier * pricePercent / 100);
    }

    function getMarketPricePercent(state, productId) {
        const percent = state && state.marketPricePercents && state.marketPricePercents[productId];
        return Number.isInteger(percent)
            ? Math.max(MARKET_PRICE_MIN_PERCENT, Math.min(MARKET_PRICE_MAX_PERCENT, percent))
            : 100;
    }

    function getRecentMarketSales(state, productId, endDay) {
        const startDay = endDay - MARKET_HISTORY_DAYS + 1;
        return (Array.isArray(state && state.marketSalesHistory) ? state.marketSalesHistory : [])
            .filter((entry) => entry.day >= startDay && entry.day <= endDay)
            .reduce((total, entry) => total + (entry.quantities[productId] || 0), 0);
    }

    function getCropMarketQuote(state, crop) {
        const product = crop && crop.product ? crop.product : { id: '', sell: 0 };
        const pricePercent = getMarketPricePercent(state, product.id);
        const trends = state && state.marketPriceTrends;
        const trend = trends && ['up', 'down', 'steady'].includes(trends[product.id])
            ? trends[product.id]
            : 'steady';
        return {
            price: getHarvestQualityPrice(product, 'normal', pricePercent),
            pricePercent,
            trend,
            recentSales: getRecentMarketSales(state, product.id, (state && state.day || 1) - 1)
        };
    }

    function normalizeMarketSalesHistory(rawHistory, productIds, currentDay) {
        const salesByDay = new Map();
        for (const entry of Array.isArray(rawHistory) ? rawHistory : []) {
            if (!entry || !Number.isInteger(entry.day) || entry.day < 1 || entry.day > currentDay ||
                !entry.quantities || typeof entry.quantities !== 'object' || Array.isArray(entry.quantities)) {
                continue;
            }
            let quantities = salesByDay.get(entry.day);
            if (!quantities) {
                quantities = {};
                salesByDay.set(entry.day, quantities);
            }
            for (const productId of productIds) {
                const count = entry.quantities[productId];
                if (Number.isFinite(count) && count > 0) {
                    quantities[productId] = Math.min(999999, (quantities[productId] || 0) + Math.floor(count));
                }
            }
        }
        return [...salesByDay.entries()]
            .sort(([firstDay], [secondDay]) => firstDay - secondDay)
            .slice(-MARKET_HISTORY_DAYS)
            .map(([day, quantities]) => ({ day, quantities }));
    }

    function recordCropMarketSale(state, productId, quantity) {
        if (!Array.isArray(state.marketSalesHistory)) {
            state.marketSalesHistory = [];
        }
        let entry = state.marketSalesHistory.find((item) => item.day === state.day);
        if (!entry) {
            entry = { day: state.day, quantities: {} };
            state.marketSalesHistory.push(entry);
        }
        entry.quantities[productId] = (entry.quantities[productId] || 0) + quantity;
    }

    function updateCropMarketPrices(state, cropsById, completedDay) {
        const crops = Object.values(cropsById || {});
        if (!state.marketPricePercents || typeof state.marketPricePercents !== 'object') {
            state.marketPricePercents = {};
        }
        if (!state.marketPriceTrends || typeof state.marketPriceTrends !== 'object') {
            state.marketPriceTrends = {};
        }
        for (const crop of crops) {
            const productId = crop.product.id;
            const previousPercent = getMarketPricePercent(state, productId);
            const recentSales = getRecentMarketSales(state, productId, completedDay);
            const nextPercent = Math.max(MARKET_PRICE_MIN_PERCENT, Math.min(MARKET_PRICE_MAX_PERCENT,
                recentSales >= MARKET_DEMAND_THRESHOLD
                    ? previousPercent - 10
                    : recentSales === 0 ? previousPercent + MARKET_RECOVERY_PERCENT : previousPercent
            ));
            state.marketPricePercents[productId] = nextPercent;
            state.marketPriceTrends[productId] = nextPercent < previousPercent
                ? 'down'
                : nextPercent > previousPercent ? 'up' : 'steady';
        }
        state.marketSalesHistory = (Array.isArray(state.marketSalesHistory) ? state.marketSalesHistory : [])
            .filter((entry) => entry.day >= completedDay - MARKET_HISTORY_DAYS + 1 && entry.day <= completedDay)
            .sort((first, second) => first.day - second.day);
    }

    function discoverCrop(state, cropId) {
        if (!Array.isArray(state.discoveredCrops)) {
            state.discoveredCrops = [];
        }
        if (!state.discoveredCrops.includes(cropId)) {
            state.discoveredCrops.push(cropId);
        }
    }

    function discoverFish(state, fishId) {
        if (!Array.isArray(state.discoveredFish)) {
            state.discoveredFish = [];
        }
        if (!state.discoveredFish.includes(fishId)) {
            state.discoveredFish.push(fishId);
        }
    }

    function discoverWildPlant(state, resourceId) {
        if (!WILD_PLANT_RESOURCE_IDS.includes(resourceId)) {
            return;
        }
        if (!Array.isArray(state.discoveredWildPlants)) {
            state.discoveredWildPlants = [];
        }
        if (!state.discoveredWildPlants.includes(resourceId)) {
            state.discoveredWildPlants.push(resourceId);
        }
    }

    function discoverCreature(state, speciesId) {
        if (!Array.isArray(state.discoveredCreatures)) {
            state.discoveredCreatures = [];
        }
        if (!state.discoveredCreatures.includes(speciesId)) {
            state.discoveredCreatures.push(speciesId);
        }
    }

    function getVisibleBirds(location, hour, weather, dayOrState = 1, decorations = []) {
        if (!Object.hasOwn(LOCATION_NAMES, location) || !Number.isFinite(hour) || hour < 0 || hour >= 24) {
            return [];
        }
        const state = dayOrState && typeof dayOrState === 'object' ? dayOrState : null;
        const day = state
            ? (Number.isInteger(state.day) && state.day > 0 ? state.day : 1)
            : (Number.isInteger(dayOrState) && dayOrState > 0 ? dayOrState : 1);
        const decos = state
            ? (Array.isArray(state.decorations) ? state.decorations : [])
            : (Array.isArray(decorations) ? decorations : []);
        const inTime = (bird) => hour >= bird.fromHour && hour < bird.untilHour &&
            (!bird.weather || bird.weather === weather);
        const birds = BIRD_SPECIES.filter((bird) => !bird.nestOnly && !bird.feederOnly &&
            bird.location === location && inTime(bird));
        const feeder = location === 'farm'
            ? decos.find((item) => item && item.id === BIRD_FEEDER_DEFINITION.id && item.feedDay === day)
            : null;
        const feederBirds = feeder
            ? BIRD_SPECIES.filter((bird) => bird.feederOnly && bird.location === location && inTime(bird))
                .map((bird) => ({
                    ...bird,
                    x: Math.max(0, Math.min(WORLD.width - 28, feeder.x + 4)),
                    y: Math.max(0, Math.min(WORLD.height - 16, feeder.y - 16))
                }))
            : [];
        const season = getSeasonForDay(day);
        if (location !== 'farm' || !season) {
            return birds.concat(feederBirds);
        }
        const visitors = BIRD_SPECIES.filter((bird) => bird.nestOnly && bird.season === season.id &&
            bird.weather === weather && inTime(bird));
        const nestBoxes = decos.filter((item) => item && item.id === 'caja_nido' &&
            Number.isFinite(item.x) && Number.isFinite(item.y));
        const nestBirds = nestBoxes.flatMap((nest, index) => {
            if (visitors.length === 0) {
                return [];
            }
            const bird = visitors[(day + index - 1) % visitors.length];
            return [{ ...bird, x: nest.x + 4, y: nest.y - 8, nestIndex: index }];
        });
        return birds.concat(feederBirds, nestBirds);
    }

    function getFishGuide(state) {
        const discovered = new Set(Array.isArray(state && state.discoveredFish) ? state.discoveredFish : []);
        const records = state && state.fishRecords && typeof state.fishRecords === 'object' && !Array.isArray(state.fishRecords)
            ? state.fishRecords
            : {};
        return FISH_DEFINITIONS.map((fish) => ({
            ...fish,
            discovered: discovered.has(fish.id),
            recordLengthCm: Number.isInteger(records[fish.id]) && records[fish.id] > 0 ? records[fish.id] : null
        }));
    }

    function getWildPlantHerbarium(state) {
        const discovered = new Set(Array.isArray(state && state.discoveredWildPlants) ? state.discoveredWildPlants : []);
        return WILD_PLANT_RESOURCE_IDS.map((resourceId) => {
            const resource = WILD_RESOURCE_DEFINITIONS.find((item) => item.id === resourceId);
            const isDiscovered = discovered.has(resourceId);
            return {
                id: resourceId,
                name: isDiscovered ? resource.name : 'Desconocida',
                zone: isDiscovered ? LOCATION_NAMES.meadow : 'Por descubrir',
                respawnDays: isDiscovered ? resource.respawnDays : null,
                discovered: isDiscovered
            };
        });
    }

    function observeBird(state, birdId) {
        const bird = BIRD_SPECIES.find((item) => item.id === birdId);
        if (!bird) {
            return { ok: false, code: 'invalid-bird' };
        }
        const visibleBird = getVisibleBirds(state.location, state.hour, state.weather, state)
            .find((item) => item.id === birdId);
        if (!visibleBird) {
            return { ok: false, code: 'not-available' };
        }
        if (!Array.isArray(state.discoveredBirds)) {
            state.discoveredBirds = [];
        }
        if (state.discoveredBirds.includes(birdId)) {
            return { ok: false, code: 'already-observed', bird: visibleBird };
        }
        state.discoveredBirds.push(birdId);
        return { ok: true, code: 'observed', bird: visibleBird };
    }

    function getVisibleButterflies(state) {
        if (!state || typeof state !== 'object' || state.location !== 'meadow' ||
            !Number.isInteger(state.day) || state.day < 1 || !Number.isFinite(state.hour) ||
            state.hour < 0 || state.hour >= 24 || !Array.isArray(state.plots)) {
            return [];
        }
        const season = getSeasonForDay(state.day);
        if (!season) {
            return [];
        }
        return BUTTERFLY_SPECIES.filter((butterfly) => {
            if (butterfly.season !== season.id || state.hour < butterfly.fromHour || state.hour >= butterfly.untilHour) {
                return false;
            }
            const flower = MELIFEROUS_FLOWER_DEFINITIONS.find((item) => item.id === butterfly.flowerCropId);
            if (!flower) {
                return false;
            }
            return ALL_PLOT_POSITIONS.some((position, index) => {
                const plot = state.plots[index];
                return position.location === butterfly.location && plot && plot.cropId === flower.id &&
                    isReadyToHarvest(plot, flower, getEffectiveGrowthHours(state, index, plot)) &&
                    Math.hypot(position.x + 17 - butterfly.x, position.y + 17 - butterfly.y) <= BUTTERFLY_FLOWER_RANGE;
            });
        });
    }

    function observeButterfly(state, butterflyId) {
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const butterfly = BUTTERFLY_SPECIES.find((item) => item.id === butterflyId);
        if (!butterfly) {
            return { ok: false, code: 'invalid-butterfly' };
        }
        if (!getVisibleButterflies(state).some((item) => item.id === butterflyId)) {
            return { ok: false, code: 'not-available' };
        }
        if (!Array.isArray(state.discoveredButterflies)) {
            state.discoveredButterflies = [];
        }
        if (state.discoveredButterflies.includes(butterflyId)) {
            return { ok: false, code: 'already-observed', butterfly };
        }
        state.discoveredButterflies.push(butterflyId);
        return { ok: true, code: 'observed', butterfly };
    }

    function getButterflyGuide(state) {
        const discovered = new Set(Array.isArray(state && state.discoveredButterflies)
            ? state.discoveredButterflies
            : []);
        return BUTTERFLY_SPECIES.map((butterfly) => {
            const isDiscovered = discovered.has(butterfly.id);
            return {
                id: butterfly.id,
                name: isDiscovered ? butterfly.name : '???',
                habitat: isDiscovered ? butterfly.habitat : 'Por descubrir',
                condition: isDiscovered ? butterfly.condition : null,
                hint: butterfly.hint,
                discovered: isDiscovered
            };
        });
    }

    function getVisibleObservatoryFireflies(state) {
        if (!state || !Object.hasOwn(LOCATION_NAMES, state.location) || !Number.isFinite(state.hour) ||
            state.hour < 0 || state.hour >= 24) {
            return [];
        }
        return OBSERVATORY_FIREFLIES.filter((firefly) => firefly.location === state.location &&
            state.hour >= firefly.fromHour && state.hour < firefly.untilHour && firefly.weather === state.weather);
    }

    function observeFirefly(state, fireflyId) {
        const firefly = OBSERVATORY_FIREFLIES.find((item) => item.id === fireflyId);
        if (!firefly) {
            return { ok: false, code: 'invalid-firefly' };
        }
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (!getVisibleObservatoryFireflies(state).some((item) => item.id === fireflyId)) {
            return { ok: false, code: 'not-available' };
        }
        if (!Array.isArray(state.discoveredObservatoryFireflies)) {
            state.discoveredObservatoryFireflies = [];
        }
        if (state.discoveredObservatoryFireflies.includes(fireflyId)) {
            return { ok: false, code: 'already-observed', firefly };
        }
        state.discoveredObservatoryFireflies.push(fireflyId);
        return { ok: true, code: 'observed', firefly };
    }

    function getFireflyGuide(state) {
        const discovered = new Set(Array.isArray(state && state.discoveredObservatoryFireflies)
            ? state.discoveredObservatoryFireflies
            : []);
        return OBSERVATORY_FIREFLIES.map((firefly) => ({ ...firefly, discovered: discovered.has(firefly.id) }));
    }

    function refillBirdFeeder(state, feederIndex, crops) {
        if (!state || typeof state !== 'object' || !state.inventory || !Array.isArray(state.decorations) ||
            !Number.isInteger(state.day) || state.day < 1) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        const feeder = Number.isInteger(feederIndex) ? state.decorations[feederIndex] : null;
        if (!feeder || feeder.id !== BIRD_FEEDER_DEFINITION.id) {
            return { ok: false, code: 'invalid-feeder' };
        }
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - (feeder.x + 16), player.y + 24 - (feeder.y + 16)) >= BIRD_FEEDER_INTERACTION_RANGE) {
            return { ok: false, code: 'too-far' };
        }
        if (feeder.feedDay === state.day) {
            return { ok: false, code: 'already-filled', feeder };
        }
        const crop = getCropDefinitions(crops).find((item) => item.id === state.selectedSeed);
        if (!crop || !crop.seed || (state.inventory[crop.seed.id] || 0) < 1) {
            return { ok: false, code: 'no-seeds', crop };
        }

        state.inventory[crop.seed.id] -= 1;
        feeder.feedDay = state.day;
        return { ok: true, code: 'filled', feeder, seed: crop.seed };
    }

    function getVisibleFireflies(state) {
        if (!state || state.location !== 'meadow' || state.weather !== 'sunny' ||
            !Number.isFinite(state.hour) || state.hour < FIREFLY_START_HOUR || state.hour >= FIREFLY_END_HOUR) {
            return [];
        }
        const capturedIds = state.capturedFireflies && state.capturedFireflies.day === state.day &&
            Array.isArray(state.capturedFireflies.ids)
            ? new Set(state.capturedFireflies.ids)
            : new Set();
        return FIREFLY_LOCATIONS.filter((firefly) => !capturedIds.has(firefly.id));
    }

    function captureFirefly(state, fireflyId) {
        const firefly = FIREFLY_LOCATIONS.find((item) => item.id === fireflyId);
        if (!firefly) {
            return { ok: false, code: 'invalid-firefly' };
        }
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'meadow') {
            return { ok: false, code: 'wrong-location' };
        }
        if (state.weather !== 'sunny' || !Number.isFinite(state.hour) ||
            state.hour < FIREFLY_START_HOUR || state.hour >= FIREFLY_END_HOUR) {
            return { ok: false, code: 'not-visible' };
        }
        if (!state.capturedFireflies || state.capturedFireflies.day !== state.day ||
            !Array.isArray(state.capturedFireflies.ids)) {
            state.capturedFireflies = { day: state.day, ids: [] };
        }
        if (state.capturedFireflies.ids.includes(fireflyId)) {
            return { ok: false, code: 'already-captured' };
        }
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - firefly.x, player.y + 24 - firefly.y) >= FIREFLY_CAPTURE_RANGE) {
            return { ok: false, code: 'too-far' };
        }
        if ((state.inventory[FIREFLY_NET_ITEM.id] || 0) < 1) {
            return { ok: false, code: 'no-net' };
        }

        state.capturedFireflies.ids.push(fireflyId);
        state.inventory[FIREFLY_ITEM.id] = (state.inventory[FIREFLY_ITEM.id] || 0) + 1;
        return { ok: true, code: 'captured', firefly, quantity: 1 };
    }

    function weatherForDay(day) {
        return day % 3 === 0 ? 'rainy' : 'sunny';
    }

    function getWeatherStationProgress(state) {
        const built = Boolean(state && state.weatherStationBuilt === true);
        const inventory = state && state.inventory && typeof state.inventory === 'object'
            ? state.inventory
            : {};
        const materials = Object.entries(WEATHER_STATION_MATERIALS).map(([itemId, quantity]) => ({
            itemId,
            quantity,
            available: Number.isFinite(inventory[itemId]) ? Math.max(0, Math.floor(inventory[itemId])) : 0
        }));
        const missingMaterials = materials.filter((material) => material.available < material.quantity);
        const currentDay = Number.isInteger(state && state.day) && state.day > 0 ? state.day : 1;

        return {
            built,
            materials,
            missingMaterials,
            canBuild: Boolean(state && state.location === 'farm' && !built && missingMaterials.length === 0),
            forecast: built
                ? Array.from({ length: WEATHER_STATION_FORECAST_DAYS }, (_, index) => {
                    const day = currentDay + index + 1;
                    return { day, weather: weatherForDay(day) };
                })
                : []
        };
    }

    function buildWeatherStation(state) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (state.weatherStationBuilt === true) {
            return { ok: false, code: 'already-built' };
        }

        const missingMaterials = getWeatherStationProgress(state).missingMaterials;
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', missingMaterials };
        }

        for (const [itemId, quantity] of Object.entries(WEATHER_STATION_MATERIALS)) {
            state.inventory[itemId] = Math.max(0, Math.floor(state.inventory[itemId])) - quantity;
        }
        state.weatherStationBuilt = true;
        return { ok: true, code: 'built' };
    }

    function normalizeWeatherJournal(rawJournal, currentDay) {
        const entriesByDay = new Map();
        if (Array.isArray(rawJournal)) {
            for (const entry of rawJournal) {
                if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
                    !Number.isInteger(entry.day) || entry.day < 1 || entry.day >= currentDay ||
                    !['rainy', 'sunny'].includes(entry.weather) || !Number.isFinite(entry.yield) || entry.yield < 0) {
                    continue;
                }
                if (!entriesByDay.has(entry.day)) {
                    entriesByDay.set(entry.day, {
                        day: entry.day,
                        weather: entry.weather,
                        yield: Math.floor(entry.yield)
                    });
                }
            }
        }
        return [...entriesByDay.values()].sort((first, second) => first.day - second.day);
    }

    function recordWeatherJournalDay(state, day, weather) {
        if (!Array.isArray(state.weatherJournal)) {
            state.weatherJournal = [];
        }
        if (state.weatherJournal.some((entry) => entry.day === day)) {
            return;
        }
        state.weatherJournal.push({
            day,
            weather,
            yield: Number.isFinite(state.dailyHarvestYield) ? Math.max(0, Math.floor(state.dailyHarvestYield)) : 0
        });
    }

    function getWeatherJournal(state) {
        const entries = Array.isArray(state && state.weatherJournal)
            ? state.weatherJournal.map((entry) => ({ ...entry }))
            : [];
        const currentDay = Number.isInteger(state && state.day) && state.day > 0 ? state.day : 1;
        const forecastDay = currentDay + 1;
        return {
            entries,
            currentYield: Number.isFinite(state && state.dailyHarvestYield)
                ? Math.max(0, Math.floor(state.dailyHarvestYield))
                : 0,
            forecast: entries.length >= WEATHER_JOURNAL_FORECAST_DAYS
                ? { day: forecastDay, weather: weatherForDay(forecastDay) }
                : null
        };
    }

    function getCropRotationJournal(state, cropsById) {
        const definitions = cropsById && typeof cropsById === 'object' && !Array.isArray(cropsById)
            ? cropsById
            : {};
        const knownCropIds = new Set(Object.keys(definitions));
        const plots = Array.isArray(state && state.plots) ? state.plots : [];
        const effectDescriptions = {
            tired: 'El mismo cultivo se ha sembrado tres veces seguidas: −25% de rendimiento.',
            alternating: 'La familia cambia respecto a la siembra anterior: +10% de rendimiento.',
            steady: 'Sin modificador de rotación: rendimiento normal.'
        };

        return {
            entries: plots.map((plot, plotIndex) => {
                const history = normalizeRotationHistory(plot && plot.rotationHistory, knownCropIds);
                const recentCrops = history.map((cropId) => definitions[cropId]).filter(Boolean).map((crop) => ({
                    id: crop.id,
                    name: crop.name,
                    family: crop.category || 'sin familia'
                }));
                const crop = plot && definitions[plot.cropId];
                const forecast = crop
                    ? getRotationYieldForecast(plot, crop, definitions, state && state.farmSpecializationId)
                    : null;
                const lastCrop = recentCrops[recentCrops.length - 1];

                return {
                    plotIndex,
                    name: normalizePlotName(plot && plot.name) || `Parcela ${plotIndex + 1}`,
                    location: ALL_PLOT_POSITIONS[plotIndex] ? ALL_PLOT_POSITIONS[plotIndex].location : null,
                    unlocked: isFarmPlotUnlocked(state, plotIndex),
                    crop: crop ? { id: crop.id, name: crop.name, family: crop.category || 'sin familia' } : null,
                    recentCrops,
                    effect: forecast ? forecast.effect : 'pending',
                    effectDescription: forecast
                        ? effectDescriptions[forecast.effect]
                        : lastCrop
                            ? `Última siembra: ${lastCrop.name} (${lastCrop.family}). La próxima cosecha se estimará al plantar.`
                            : 'Aún no hay siembras registradas.',
                    yieldMultiplier: forecast ? forecast.yieldMultiplier : null,
                    expectedYield: forecast ? forecast.quantity : null
                };
            })
        };
    }

    function rainbowDayAfterRain(previousWeather, currentDay, roll) {
        return previousWeather === 'rainy' && Number.isInteger(currentDay) && currentDay > 1 &&
            Number.isFinite(roll) && roll >= 0 && roll < RAINBOW_CHANCE
            ? currentDay
            : null;
    }

    function normalizeRainbowDay(rawRainbowDay, day) {
        return Number.isInteger(day) && day > 1 && rawRainbowDay === day && weatherForDay(day - 1) === 'rainy'
            ? day
            : null;
    }

    function isRainbowActive(state) {
        return Boolean(state && Number.isInteger(state.day) && state.rainbowDay === state.day &&
            weatherForDay(state.day - 1) === 'rainy' && state.hour >= RAINBOW_START_HOUR &&
            state.hour < RAINBOW_END_HOUR);
    }

    function isNighttime(hour) {
        return Number.isFinite(hour) && (hour >= 20 || hour < 6);
    }

    function getRareSpeciesRumor(state) {
        const day = state && Number.isInteger(state.day) && state.day > 0 ? state.day : 1;
        const weather = state && ['sunny', 'rainy'].includes(state.weather) ? state.weather : weatherForDay(day);
        const hour = state && Number.isFinite(state.hour) ? state.hour : RAINBOW_START_HOUR;
        if (state && state.rainbowDay === day) {
            return hour < RAINBOW_END_HOUR
                ? 'El arcoíris está activo: Marea y el Pez arcoíris pueden aparecer hoy en el Prado, entre las 6:00 y las 10:00.'
                : 'El arcoíris de hoy ya pasó. Marea y el Pez arcoíris solo aparecen en el Prado entre las 6:00 y las 10:00.';
        }
        if (weather === 'rainy') {
            return 'La lluvia de hoy prepara el valle: Marea y el Pez arcoíris podrían aparecer mañana si sale el arcoíris.';
        }
        if (day > 1 && weatherForDay(day - 1) === 'rainy') {
            return 'Tras la lluvia de ayer, Marea y el Pez arcoíris podrían aparecer hoy en el Prado si sale el arcoíris.';
        }
        return 'Marea y el Pez arcoíris solo aparecen en el Prado entre las 6:00 y las 10:00, cuando sale el arcoíris tras la lluvia.';
    }

    function createDailyRumors(day, crops) {
        const currentDay = Number.isInteger(day) && day > 0 ? day : 1;
        const availableItems = (Array.isArray(crops) ? crops : [])
            .filter((crop) => crop && !crop.greenhouseOnly && crop.product && crop.product.id)
            .map((crop) => ({ id: crop.product.id, name: crop.product.name }))
            .concat(FISH_DEFINITIONS.filter((fish) => fish.id !== RAINBOW_FISH.id)
                .map((fish) => ({ id: fish.id, name: fish.name })));
        const npcIds = Object.keys(NPC_BIRTHDAYS);
        const item = availableItems.length
            ? availableItems[(currentDay - 1) % availableItems.length]
            : null;
        const npcId = npcIds.length ? npcIds[(currentDay - 1) % npcIds.length] : null;
        return {
            day: currentDay,
            weather: weatherForDay(currentDay),
            request: item && npcId ? { npcId, itemId: item.id } : null,
            completed: false
        };
    }

    function normalizeDailyRumors(rawRumors, day, crops) {
        const rumors = createDailyRumors(day, crops);
        if (!rawRumors || rawRumors.day !== rumors.day || rawRumors.weather !== rumors.weather ||
            !rawRumors.request || !rumors.request || rawRumors.request.npcId !== rumors.request.npcId ||
            rawRumors.request.itemId !== rumors.request.itemId) {
            return rumors;
        }
        return { ...rumors, completed: rawRumors.completed === true };
    }

    function createDailyVillageNews(day, crops, dialogues) {
        const currentDay = Number.isInteger(day) && day > 0 ? day : 1;
        const birthdays = Object.keys(NPC_BIRTHDAYS)
            .filter((npcId) => isNpcBirthday(npcId, currentDay))
            .map((npcId) => {
                const npc = dialogues && Array.isArray(dialogues.npcs)
                    ? dialogues.npcs.find((candidate) => candidate.id === npcId)
                    : null;
                return npc && npc.name && npc.name.es ? npc.name.es : npcId;
            });
        const birthdayNotice = birthdays.length > 0
            ? ` También ${birthdays.join(' y ')} ${birthdays.length === 1 ? 'cumple' : 'cumplen'} años.`
            : '';

        if (isSeasonalFairDay(currentDay)) {
            return {
                day: currentDay,
                category: 'acontecimiento',
                text: `Hoy se celebra la feria de temporada en Villa Semilla.${birthdayNotice}`
            };
        }
        if (birthdays.length > 0) {
            return {
                day: currentDay,
                category: 'cumpleanos',
                text: `Hoy es el cumpleaños de ${birthdays.join(' y ')}. ¡Pásate a felicitar${birthdays.length === 1 ? 'le' : 'les'}!`
            };
        }
        if (weatherForDay(currentDay) === 'rainy') {
            return {
                day: currentDay,
                category: 'clima',
                text: 'Aviso del tiempo: hoy se espera lluvia en el valle; prepara tus cultivos.'
            };
        }

        const rumor = createDailyRumors(currentDay, crops);
        const request = rumor.request;
        const npc = request && dialogues && Array.isArray(dialogues.npcs)
            ? dialogues.npcs.find((candidate) => candidate.id === request.npcId)
            : null;
        const item = request && getGiftItems(crops).find((candidate) => candidate.id === request.itemId);
        const npcName = npc && npc.name && npc.name.es ? npc.name.es : 'Un vecino';
        const itemName = item ? item.name.toLowerCase() : 'un producto';
        return {
            day: currentDay,
            category: 'rumor',
            text: request
                ? `Se comenta que ${npcName} busca ${itemName}.`
                : 'La plaza está tranquila; hoy no circulan rumores nuevos.'
        };
    }

    function normalizeLastVillageNewsRead(rawNews, day, crops, dialogues) {
        if (!rawNews || typeof rawNews !== 'object' || Array.isArray(rawNews) ||
            !Number.isInteger(rawNews.day) || rawNews.day < 1 || rawNews.day > day) {
            return null;
        }
        const news = createDailyVillageNews(rawNews.day, crops, dialogues);
        return rawNews.category === news.category && rawNews.text === news.text ? news : null;
    }

    function readVillageNews(state, crops, dialogues) {
        if (!state || typeof state !== 'object' || !Number.isInteger(state.day) || state.day < 1) {
            return { ok: false, code: 'invalid-state', news: null };
        }
        const news = createDailyVillageNews(state.day, crops, dialogues);
        if (state.lastVillageNewsRead && state.lastVillageNewsRead.day === state.day) {
            return { ok: false, code: 'already-read', news };
        }
        state.lastVillageNewsRead = news;
        return { ok: true, code: 'read', news };
    }

    function createDailyOrders(day, crops) {
        const availableCrops = Array.isArray(crops) ? crops.filter((crop) => !crop.greenhouseOnly) : [];
        const orderCount = Math.min(3, availableCrops.length);
        const start = availableCrops.length ? (day - 1) % availableCrops.length : 0;
        const orders = [];

        for (let index = 0; index < orderCount; index += 1) {
            const crop = availableCrops[(start + index) % availableCrops.length];
            const quantity = 1 + ((day + index) % 2);
            const value = crop.product.sell * quantity;
            orders.push({
                id: `${day}-${crop.id}`,
                cropId: crop.id,
                quantity,
                reward: value + Math.max(5, Math.ceil(value * 0.25)),
                status: 'active'
            });
        }

        return { day, orders };
    }

    function normalizeDailyOrders(rawOrders, day, crops) {
        const dailyOrders = createDailyOrders(day, crops);
        if (!rawOrders || rawOrders.day !== day || !Array.isArray(rawOrders.orders)) {
            return dailyOrders;
        }

        const completedIds = new Set(rawOrders.orders
            .filter((order) => order && order.status === 'completed')
            .map((order) => order.id));
        for (const order of dailyOrders.orders) {
            if (completedIds.has(order.id)) {
                order.status = 'completed';
            }
        }
        return dailyOrders;
    }

    function dialogueConditionIsMet(state, condition) {
        if (condition.type === 'flag') {
            return Boolean(state.flags[condition.key]) === Boolean(condition.value);
        }
        if (condition.type === 'has_item') {
            return (state.inventory[condition.key] || 0) >= condition.value;
        }
        if (condition.type === 'day_min') {
            return state.day >= condition.value;
        }
        if (condition.type === 'quest') {
            return (state.quests[condition.key] || 'none') === condition.value;
        }
        if (condition.type === 'friendship') {
            return (state.friendship[condition.key] || 0) >= condition.value;
        }
        return false;
    }

    function selectDialogue(npc, state) {
        const dialogues = npc && Array.isArray(npc.dialogues) ? npc.dialogues : [];
        const candidates = dialogues
            .filter((entry) => entry.conditions.every((condition) => dialogueConditionIsMet(state, condition)))
            .sort((left, right) => right.priority - left.priority);
        return candidates[0] || dialogues.find((entry) => entry.conditions.length === 0);
    }

    function addFriendship(state, npcId, amount) {
        if (!state.friendship || !Object.hasOwn(state.friendship, npcId)) {
            return { ok: false, code: 'invalid-npc', friendship: 0 };
        }
        const points = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
        const current = state.friendship[npcId];
        state.friendship[npcId] = Math.min(MAX_FRIENDSHIP, current + points);
        return { ok: true, code: state.friendship[npcId] > current ? 'increased' : 'maxed', friendship: state.friendship[npcId] };
    }

    function earnFriendshipByTalking(state, npcId) {
        if (!state.friendship || !Object.hasOwn(state.friendship, npcId)) {
            return { ok: false, code: 'invalid-npc', friendship: 0 };
        }
        if (!state.friendshipTalkedDay) {
            state.friendshipTalkedDay = {};
        }
        if (state.friendshipTalkedDay[npcId] === state.day) {
            return { ok: true, code: 'already-earned', friendship: state.friendship[npcId] };
        }

        state.friendshipTalkedDay[npcId] = state.day;
        return addFriendship(state, npcId, 1);
    }

    function getGiftItems(crops) {
        const cropProducts = (Array.isArray(crops) ? crops : []).map((crop) => crop.product);
        const cookedProducts = COOKING_RECIPES
            .filter((recipe) => recipe.product.sellable !== false)
            .map((recipe) => recipe.product);
        const seen = new Set();
        return cropProducts.concat(FISH_DEFINITIONS, WILD_RESOURCE_DEFINITIONS, cookedProducts, [FRUIT_BASKET_RECIPE.product])
            .filter((item) => item && item.id && !seen.has(item.id) && seen.add(item.id))
            .map((item) => ({ id: item.id, name: item.name }));
    }

    function craftFruitBasket(state) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            Array.isArray(state.inventory)) {
            return { ok: false, code: 'invalid-state' };
        }

        const missing = Object.entries(FRUIT_BASKET_RECIPE.ingredients)
            .filter(([itemId, quantity]) => !Number.isInteger(state.inventory[itemId]) || state.inventory[itemId] < quantity)
            .map(([itemId]) => itemId);
        if (missing.length > 0) {
            return { ok: false, code: 'insufficient-fruit', missing };
        }

        for (const [itemId, quantity] of Object.entries(FRUIT_BASKET_RECIPE.ingredients)) {
            consumeCropQualityInventory(state, itemId, quantity);
            state.inventory[itemId] -= quantity;
        }
        const basketId = FRUIT_BASKET_RECIPE.product.id;
        state.inventory[basketId] = (Number.isInteger(state.inventory[basketId]) ? state.inventory[basketId] : 0) + 1;
        return { ok: true, code: 'crafted', item: { ...FRUIT_BASKET_RECIPE.product }, count: state.inventory[basketId] };
    }

    function getSellableProducts(crops) {
        const cropProducts = getCropDefinitions(crops).map((crop) => crop.product);
        const products = cropProducts.concat(FISH_DEFINITIONS, WILD_RESOURCE_DEFINITIONS, MINERAL_DEFINITIONS,
            COOKING_RECIPES.map((recipe) => recipe.product), getPreservedProductDefinitions(crops),
            HONEY_PRODUCT, CHICKEN_EGG_PRODUCT, GOAT_STABLE_MILK_PRODUCT, ANIMAL_AFFINITY_REWARD_PRODUCTS);
        const seen = new Set();
        return products.filter((product) => {
            if (!product || !product.id || product.sellable === false || seen.has(product.id)) {
                return false;
            }
            seen.add(product.id);
            return true;
        });
    }

    function isSellableProduct(productId, crops) {
        return getSellableProducts(crops).some((product) => product.id === productId);
    }

    function isProductProtected(state, productId, qualityId = null) {
        const protectedProducts = state && state.protectedProducts;
        if (!protectedProducts || typeof protectedProducts !== 'object' || Array.isArray(protectedProducts) ||
            !Object.hasOwn(protectedProducts, productId)) {
            return false;
        }
        const protection = protectedProducts[productId];
        return protection === true || Boolean(qualityId && protection && typeof protection === 'object' &&
            !Array.isArray(protection) && protection[qualityId] === true);
    }

    function setProductProtection(state, productId, shouldProtect, crops, qualityId = null) {
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state', protected: false };
        }
        if (!isSellableProduct(productId, crops)) {
            return { ok: false, code: 'invalid-product', protected: false };
        }

        const crop = getCropDefinitions(crops).find((item) => item.product.id === productId);
        const isCropQuality = qualityId !== null && qualityId !== undefined;
        if (isCropQuality && (!crop || !HARVEST_QUALITIES.some((quality) => quality.id === qualityId))) {
            return { ok: false, code: 'invalid-quality', protected: false };
        }

        if (!state.protectedProducts || typeof state.protectedProducts !== 'object' || Array.isArray(state.protectedProducts)) {
            state.protectedProducts = {};
        }
        if (!crop || !isCropQuality) {
            if (shouldProtect === true) {
                state.protectedProducts[productId] = true;
            } else {
                delete state.protectedProducts[productId];
            }
        } else {
            const existing = state.protectedProducts[productId];
            const protectedQualities = existing === true
                ? Object.fromEntries(HARVEST_QUALITIES.map((quality) => [quality.id, true]))
                : existing && typeof existing === 'object' && !Array.isArray(existing)
                    ? { ...existing }
                    : {};
            if (shouldProtect === true) {
                protectedQualities[qualityId] = true;
            } else {
                delete protectedQualities[qualityId];
            }
            if (Object.keys(protectedQualities).length > 0) {
                state.protectedProducts[productId] = protectedQualities;
            } else {
                delete state.protectedProducts[productId];
            }
        }
        return {
            ok: true,
            code: shouldProtect === true ? 'protected' : 'unprotected',
            protected: isProductProtected(state, productId, qualityId)
        };
    }

    function getInventoryItemsByCategory(state, crops, category = 'all') {
        if (!state || !state.inventory || typeof state.inventory !== 'object' || Array.isArray(state.inventory) ||
            !INVENTORY_CATEGORIES.some((item) => item.id === category)) {
            return [];
        }

        const items = [];
        const seen = new Set();
        const addItems = (definitions, itemCategory) => {
            for (const item of definitions) {
                if (!item || !item.id || !item.name || seen.has(item.id)) {
                    continue;
                }
                seen.add(item.id);
                const count = state.inventory[item.id];
                if (Object.hasOwn(state.inventory, item.id) && Number.isInteger(count) && count > 0) {
                    items.push({ id: item.id, name: item.name, count, category: itemCategory });
                }
            }
        };

        const cropDefinitions = getCropDefinitions(crops);
        addItems(cropDefinitions.map((crop) => crop.seed), 'seeds');
        addItems(cropDefinitions.map((crop) => crop.product), 'crops');
        addItems(FISH_DEFINITIONS, 'fish');
        addItems(MAIL_ITEMS.concat(WILD_RESOURCE_DEFINITIONS, MINERAL_DEFINITIONS,
            [GEODE_DEFINITION, HONEY_PRODUCT, GOAT_STABLE_MILK_PRODUCT, SPRINKLER_DEFINITION, FIREFLY_ITEM],
            ANIMAL_AFFINITY_REWARD_PRODUCTS), 'resources');
        addItems(COOKING_RECIPES.filter((recipe) => recipe.product.sellable !== false).map((recipe) => recipe.product), 'dishes');
        addItems(COOKING_RECIPES.filter((recipe) => recipe.product.sellable === false).map((recipe) => recipe.product), 'resources');
        addItems(DYE_RECIPE_DEFINITIONS.map((recipe) => ({ id: recipe.inventoryId, name: recipe.name })), 'resources');
        addItems(getPreservedProductDefinitions(crops), 'resources');
        addItems(PLACEABLE_DECORATION_DEFINITIONS.map((item) => ({ id: item.inventoryId, name: item.name })), 'resources');
        addItems(HOUSE_FURNITURE_DEFINITIONS.map((item) => ({ id: item.inventoryId, name: item.name })), 'resources');

        return category === 'all' ? items : items.filter((item) => item.category === category);
    }

    function sortInventoryItems(items, order = 'category') {
        if (!Array.isArray(items) || !['category', 'name'].includes(order)) {
            return [];
        }

        const categoryOrder = new Map(INVENTORY_CATEGORIES.slice(1).map((category, index) => [category.id, index]));
        const compareNames = (left, right) => left.name.localeCompare(right.name, 'es', { sensitivity: 'base' }) ||
            left.id.localeCompare(right.id, 'es');

        return items.slice().sort((left, right) => {
            if (order === 'category') {
                const categoryDifference = (categoryOrder.get(left.category) ?? Number.MAX_SAFE_INTEGER) -
                    (categoryOrder.get(right.category) ?? Number.MAX_SAFE_INTEGER);
                if (categoryDifference !== 0) {
                    return categoryDifference;
                }
            }
            return compareNames(left, right);
        });
    }

    function giveGift(state, npcId, itemId, crops) {
        if (!Object.hasOwn(NPC_BIRTHDAYS, npcId) || !state.friendship || !Object.hasOwn(state.friendship, npcId)) {
            return { ok: false, code: 'invalid-npc', friendship: 0, gained: 0, birthday: false, rumorBonus: 0 };
        }
        if (!getGiftItems(crops).some((item) => item.id === itemId)) {
            return { ok: false, code: 'invalid-item', friendship: state.friendship[npcId], gained: 0, birthday: false, rumorBonus: 0 };
        }
        const count = state.inventory && state.inventory[itemId];
        if (!Number.isInteger(count) || count < 1) {
            return { ok: false, code: 'no-item', friendship: state.friendship[npcId], gained: 0, birthday: false, rumorBonus: 0 };
        }
        const isFruitBasket = itemId === FRUIT_BASKET_RECIPE.product.id;
        if (isFruitBasket) {
            if (!state.fruitBasketDeliveries || typeof state.fruitBasketDeliveries !== 'object' ||
                Array.isArray(state.fruitBasketDeliveries)) {
                state.fruitBasketDeliveries = {};
            }
            if (Object.hasOwn(state.fruitBasketDeliveries, npcId)) {
                return { ok: false, code: 'already-delivered', friendship: state.friendship[npcId], gained: 0, birthday: false, rumorBonus: 0 };
            }
        }
        if (!state.friendshipGiftedDay || typeof state.friendshipGiftedDay !== 'object' || Array.isArray(state.friendshipGiftedDay)) {
            state.friendshipGiftedDay = {};
        }
        if (state.friendshipGiftedDay[npcId] === state.day) {
            return { ok: false, code: 'already-gifted', friendship: state.friendship[npcId], gained: 0, birthday: false, rumorBonus: 0 };
        }

        state.dailyRumors = normalizeDailyRumors(state.dailyRumors, state.day, crops);
        const rumorRequest = state.dailyRumors.request;
        const fulfillsRumor = !state.dailyRumors.completed && rumorRequest &&
            rumorRequest.npcId === npcId && rumorRequest.itemId === itemId;
        const birthday = isNpcBirthday(npcId, state.day);
        const current = state.friendship[npcId];
        const baseGain = birthday ? 2 : 1;
        const next = Math.min(MAX_FRIENDSHIP, current + baseGain + (fulfillsRumor ? 1 : 0));
        if (next === current) {
            return { ok: false, code: 'maxed', friendship: current, gained: 0, birthday, rumorBonus: 0 };
        }

        state.inventory[itemId] = count - 1;
        consumeCropQualityInventory(state, itemId, 1);
        state.friendshipGiftedDay[npcId] = state.day;
        state.friendship[npcId] = next;
        if (isFruitBasket) {
            state.fruitBasketDeliveries[npcId] = { day: state.day, favoriteFruit: FRUIT_BASKET_PREFERENCES[npcId] };
        }
        if (fulfillsRumor) {
            state.dailyRumors.completed = true;
        }
        const rumorBonus = fulfillsRumor ? Math.max(0, next - Math.min(MAX_FRIENDSHIP, current + baseGain)) : 0;
        const result = {
            ok: true,
            code: isFruitBasket
                ? fulfillsRumor ? 'rumor-basket-gifted' : 'fruit-basket-gifted'
                : fulfillsRumor ? 'rumor-gifted' : birthday ? 'birthday-gift' : 'gifted',
            friendship: next,
            gained: next - current,
            birthday,
            rumorBonus
        };
        if (isFruitBasket) {
            result.favoriteFruit = FRUIT_BASKET_PREFERENCES[npcId];
            result.reaction = FRUIT_BASKET_REACTIONS[result.favoriteFruit];
        }
        return result;
    }

    function applyDialogueActionsToState(state, actions) {
        const effects = [];
        for (const action of actions) {
            if (action.type === 'set_flag') {
                state.flags[action.key] = action.value;
            } else if (action.type === 'give_item') {
                state.inventory[action.key] = (state.inventory[action.key] || 0) + action.value;
            } else if (action.type === 'remove_item') {
                const quantity = Number.isFinite(action.value) ? Math.max(0, Math.floor(action.value)) : 1;
                consumeCropQualityInventory(state, action.key, quantity);
                state.inventory[action.key] = Math.max(0, (state.inventory[action.key] || 0) - quantity);
            } else if (action.type === 'give_coins') {
                recordCoinChange(state, action.value, 'Recompensa de conversación');
                recordDayActivity(state, 'coinsEarned', action.value);
            } else if (action.type === 'gain_friendship') {
                addFriendship(state, action.key, action.value);
            } else if (action.type === 'start_quest') {
                state.quests[action.key] = 'active';
            } else if (action.type === 'complete_quest' && state.quests[action.key] === 'active') {
                state.quests[action.key] = 'done';
            } else if (action.type === 'open_shop' || action.type === 'sleep') {
                effects.push(action);
            }
        }
        return effects;
    }

    function getAchievementProgress(state) {
        const stats = state.achievementStats || {};
        const discoveredCrops = Array.isArray(state.discoveredCrops) ? state.discoveredCrops : [];
        const unlocked = new Set(Array.isArray(state.achievements) ? state.achievements : []);
        return ACHIEVEMENT_DEFINITIONS.map((achievement) => {
            const value = achievement.progressKey === 'varieties'
                ? new Set(discoveredCrops).size
                : stats[achievement.progressKey];
            const current = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
            return { ...achievement, current: Math.min(achievement.goal, current), unlocked: unlocked.has(achievement.id) };
        });
    }

    function updateAchievements(state) {
        const achievementIds = new Set(ACHIEVEMENT_DEFINITIONS.map((achievement) => achievement.id));
        const unlocked = new Set(
            Array.isArray(state.achievements)
                ? state.achievements.filter((achievementId) => achievementIds.has(achievementId))
                : []
        );
        const newlyUnlocked = [];
        for (const achievement of getAchievementProgress(state)) {
            if (achievement.current >= achievement.goal && !unlocked.has(achievement.id)) {
                unlocked.add(achievement.id);
                newlyUnlocked.push(achievement.id);
            }
        }
        state.achievements = [...unlocked];
        return newlyUnlocked;
    }

    function isOutfitUnlocked(state, outfit) {
        return !outfit.unlockAchievement || (Array.isArray(state.achievements) && state.achievements.includes(outfit.unlockAchievement));
    }

    function getOutfitProgress(state) {
        return OUTFIT_DEFINITIONS.map((outfit) => ({
            ...outfit,
            unlocked: isOutfitUnlocked(state, outfit),
            selected: outfit.id === state.selectedOutfitId
        }));
    }

    function selectOutfit(state, outfitId) {
        const outfit = OUTFIT_DEFINITIONS.find((item) => item.id === outfitId);
        if (!outfit) {
            return { ok: false, code: 'invalid-outfit' };
        }
        if (!isOutfitUnlocked(state, outfit)) {
            return { ok: false, code: 'locked', outfit };
        }

        state.selectedOutfitId = outfit.id;
        return { ok: true, code: 'selected', outfit };
    }

    function incrementAchievementStat(state, stat) {
        if (!state.achievementStats || typeof state.achievementStats !== 'object') {
            state.achievementStats = { harvests: 0, ordersCompleted: 0 };
        }
        const current = Number.isFinite(state.achievementStats[stat])
            ? Math.max(0, Math.floor(state.achievementStats[stat]))
            : 0;
        state.achievementStats[stat] = current + 1;
    }

    const FARM_STATISTIC_DEFINITIONS = [
        { id: 'harvests', label: 'Cosechas recogidas' },
        { id: 'fishCaught', label: 'Peces capturados' },
        { id: 'mineralsMined', label: 'Minerales extraídos' },
        { id: 'dishesCooked', label: 'Platos cocinados' },
        { id: 'coinsEarned', label: 'Monedas ganadas' }
    ];

    function emptyFarmStatistics() {
        return Object.fromEntries(FARM_STATISTIC_DEFINITIONS.map(({ id }) => [id, { total: 0, record: 0 }]));
    }

    function normalizeFarmStatistics(rawStatistics) {
        const source = rawStatistics && typeof rawStatistics === 'object' && !Array.isArray(rawStatistics)
            ? rawStatistics
            : {};
        return Object.fromEntries(FARM_STATISTIC_DEFINITIONS.map(({ id }) => {
            const rawEntry = source[id] && typeof source[id] === 'object' && !Array.isArray(source[id])
                ? source[id]
                : {};
            const total = Number.isFinite(rawEntry.total) ? Math.max(0, Math.floor(rawEntry.total)) : 0;
            const record = Number.isFinite(rawEntry.record)
                ? Math.max(0, Math.min(total, Math.floor(rawEntry.record)))
                : 0;
            return [id, { total, record }];
        }));
    }

    function recordFarmStatistic(state, id, amount) {
        if (!state || typeof state !== 'object' || !FARM_STATISTIC_DEFINITIONS.some((item) => item.id === id) ||
            !Number.isFinite(amount) || amount < 1) {
            return;
        }
        const quantity = Math.floor(amount);
        if (quantity < 1) {
            return;
        }
        const statistics = normalizeFarmStatistics(state.farmStatistics);
        const current = statistics[id];
        statistics[id] = { total: current.total + quantity, record: Math.max(current.record, quantity) };
        state.farmStatistics = statistics;
    }

    function getFarmStatistics(state) {
        const statistics = normalizeFarmStatistics(state && state.farmStatistics);
        return FARM_STATISTIC_DEFINITIONS.map(({ id, label }) => ({ id, label, ...statistics[id] }));
    }

    function emptyDayActivity() {
        return { harvestedProducts: 0, ordersCompleted: 0, coinsEarned: 0 };
    }

    function normalizeDayActivity(rawActivity) {
        const activity = rawActivity && typeof rawActivity === 'object' && !Array.isArray(rawActivity)
            ? rawActivity
            : {};
        const normalizeCount = (value) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
        return {
            harvestedProducts: normalizeCount(activity.harvestedProducts),
            ordersCompleted: normalizeCount(activity.ordersCompleted),
            coinsEarned: normalizeCount(activity.coinsEarned)
        };
    }

    function recordDayActivity(state, key, amount) {
        if (!state || !['harvestedProducts', 'ordersCompleted', 'coinsEarned'].includes(key) ||
            !Number.isFinite(amount) || amount <= 0) {
            return;
        }
        const activity = normalizeDayActivity(state.dayActivity);
        activity[key] += Math.floor(amount);
        state.dayActivity = activity;
        if (key === 'coinsEarned') {
            recordFarmStatistic(state, 'coinsEarned', amount);
        }
    }

    function getCommercialReputation(sales) {
        const totalSales = Number.isFinite(sales) ? Math.max(0, Math.floor(sales)) : 0;
        const level = COMMERCIAL_REPUTATION_TIERS.filter((tier) => totalSales >= tier.sales).length;
        const currentTier = COMMERCIAL_REPUTATION_TIERS[level - 1];
        const nextTier = COMMERCIAL_REPUTATION_TIERS[level];
        return {
            sales: totalSales,
            level,
            bonusPercent: currentTier ? currentTier.bonusPercent : 0,
            nextAt: nextTier ? nextTier.sales : null
        };
    }

    function recordCommercialSale(state, quantity, total) {
        const reputationBeforeSale = getCommercialReputation(state.commercialSales);
        const soldQuantity = Number.isFinite(quantity) ? Math.max(0, Math.floor(quantity)) : 0;
        if (soldQuantity < 1) {
            return { ok: false, code: 'no-sale', level: reputationBeforeSale.level, bonus: 0, levelUp: false };
        }

        state.commercialSales = reputationBeforeSale.sales + soldQuantity;
        const reputation = getCommercialReputation(state.commercialSales);
        const saleTotal = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
        const bonus = Math.floor(saleTotal * reputation.bonusPercent / 100);
        recordCoinChange(state, bonus, 'Bonificación de reputación comercial');
        recordDayActivity(state, 'coinsEarned', bonus);
        return {
            ok: true,
            code: 'sale-recorded',
            sales: reputation.sales,
            previousLevel: reputationBeforeSale.level,
            level: reputation.level,
            bonus,
            levelUp: reputation.level > reputationBeforeSale.level
        };
    }

    function normalizeFarmName(name) {
        if (typeof name !== 'string') {
            return DEFAULT_FARM_NAME;
        }
        const normalizedName = name.trim();
        return normalizedName && Array.from(normalizedName).length <= MAX_FARM_NAME_LENGTH
            ? normalizedName
            : DEFAULT_FARM_NAME;
    }

    function setFarmName(state, name) {
        if (!state || typeof state !== 'object' || Array.isArray(state)) {
            return { ok: false, code: 'invalid-state' };
        }
        const normalizedName = typeof name === 'string' ? name.trim() : '';
        if (!normalizedName) {
            return { ok: false, code: 'empty-name' };
        }
        if (Array.from(normalizedName).length > MAX_FARM_NAME_LENGTH) {
            return { ok: false, code: 'name-too-long' };
        }
        state.farmName = normalizedName;
        return { ok: true, code: 'updated', name: normalizedName };
    }

    function getSnailRaceWeek(day) {
        const validDay = Number.isInteger(day) && day > 0 ? day : 1;
        return Math.floor((validDay - 1) / 7) + 1;
    }

    function createSnailRacePoints() {
        return Object.fromEntries(SNAIL_RACE_SNAILS.map((snail) => [snail.id, 0]));
    }

    function getSnailNickname(race, snail) {
        return normalizeSnailNickname(race && race.nicknames && race.nicknames[snail.id]) || snail.name;
    }

    function getSnailRaceStandings(race) {
        return SNAIL_RACE_SNAILS
            .map((snail, order) => ({
                ...snail,
                name: getSnailNickname(race, snail),
                points: race.leaguePoints[snail.id] || 0,
                order
            }))
            .sort((left, right) => right.points - left.points || left.order - right.order)
            .map(({ order, ...snail }, index) => ({ ...snail, position: index + 1 }));
    }

    function createEmptySnailRace(day = 1) {
        return {
            selectedSnailId: SNAIL_RACE_SNAILS[0].id,
            selectedEventId: SNAIL_RACE_EVENTS[0].id,
            training: Object.fromEntries(SNAIL_RACE_SNAILS.map((snail) => [snail.id, 0])),
            trainedDay: Object.fromEntries(SNAIL_RACE_SNAILS.map((snail) => [snail.id, 0])),
            nicknames: Object.fromEntries(SNAIL_RACE_SNAILS.map((snail) => [snail.id, snail.name])),
            unlockedShellIds: ['natural'],
            selectedShellBySnail: Object.fromEntries(SNAIL_RACE_SNAILS.map((snail) => [snail.id, 'natural'])),
            leagueWeek: getSnailRaceWeek(day),
            leaguePoints: createSnailRacePoints(),
            sponsorship: null,
            prizeHistory: [],
            completedEventIds: [],
            activeRace: null,
            lastResult: null
        };
    }

    function getSnailRaceSponsorItems(crops) {
        const cropItems = getCropDefinitions(crops)
            .filter((crop) => crop.product && crop.product.id && crop.product.name)
            .map((crop) => ({ id: crop.product.id, name: crop.product.name, type: 'cultivo' }));
        const dishItems = COOKING_RECIPES
            .filter((recipe) => recipe.product.sellable !== false && Number.isFinite(recipe.product.sell) && recipe.product.sell > 0)
            .map((recipe) => ({ id: recipe.product.id, name: recipe.product.name, type: 'plato' }));
        const uniqueItems = new Map();
        for (const item of cropItems.concat(dishItems)) {
            if (!uniqueItems.has(item.id)) {
                uniqueItems.set(item.id, item);
            }
        }
        return [...uniqueItems.values()];
    }

    function getSnailRaceSponsorItem(itemId, crops) {
        return getSnailRaceSponsorItems(crops).find((item) => item.id === itemId) || null;
    }

    function getSnailRaceSponsorChoices(state, crops) {
        const inventory = state && state.inventory && typeof state.inventory === 'object' && !Array.isArray(state.inventory)
            ? state.inventory
            : {};
        return getSnailRaceSponsorItems(crops).map((item) => ({
            ...item,
            quantity: Number.isInteger(inventory[item.id]) ? Math.max(0, inventory[item.id]) : 0
        }));
    }

    function normalizeSnailRace(rawRace, day, crops) {
        const leagueWeek = getSnailRaceWeek(day);
        const race = createEmptySnailRace(day);
        if (!rawRace || typeof rawRace !== 'object' || Array.isArray(rawRace)) {
            return race;
        }
        const hasCurrentLeague = rawRace.leagueWeek === leagueWeek;
        const snailIds = new Set(SNAIL_RACE_SNAILS.map((snail) => snail.id));
        const eventIds = new Set(SNAIL_RACE_EVENTS.map((event) => event.id));
        const rawNicknames = rawRace.nicknames && typeof rawRace.nicknames === 'object' && !Array.isArray(rawRace.nicknames)
            ? rawRace.nicknames
            : {};
        for (const snail of SNAIL_RACE_SNAILS) {
            race.nicknames[snail.id] = normalizeSnailNickname(rawNicknames[snail.id]) || snail.name;
        }
        if (snailIds.has(rawRace.selectedSnailId)) {
            race.selectedSnailId = rawRace.selectedSnailId;
        }
        if (eventIds.has(rawRace.selectedEventId)) {
            race.selectedEventId = rawRace.selectedEventId;
        }
        const rawTraining = rawRace.training && typeof rawRace.training === 'object' && !Array.isArray(rawRace.training)
            ? rawRace.training
            : {};
        const rawTrainedDay = rawRace.trainedDay && typeof rawRace.trainedDay === 'object' && !Array.isArray(rawRace.trainedDay)
            ? rawRace.trainedDay
            : {};
        for (const snail of SNAIL_RACE_SNAILS) {
            race.training[snail.id] = Number.isInteger(rawTraining[snail.id])
                ? Math.max(0, Math.min(SNAIL_RACE_MAX_TRAINING, rawTraining[snail.id]))
                : 0;
            race.trainedDay[snail.id] = Number.isInteger(rawTrainedDay[snail.id]) &&
                rawTrainedDay[snail.id] > 0 && rawTrainedDay[snail.id] <= day
                ? rawTrainedDay[snail.id]
                : 0;
        }
        const shellIds = new Set(SNAIL_RACE_SHELLS.map((shell) => shell.id));
        const unlockedShellIds = new Set(['natural']);
        for (const shellId of Array.isArray(rawRace.unlockedShellIds) ? rawRace.unlockedShellIds : []) {
            if (shellIds.has(shellId)) {
                unlockedShellIds.add(shellId);
            }
        }
        race.unlockedShellIds = SNAIL_RACE_SHELLS
            .filter((shell) => unlockedShellIds.has(shell.id))
            .map((shell) => shell.id);
        const rawSelectedShellBySnail = rawRace.selectedShellBySnail && typeof rawRace.selectedShellBySnail === 'object' &&
            !Array.isArray(rawRace.selectedShellBySnail) ? rawRace.selectedShellBySnail : {};
        for (const snail of SNAIL_RACE_SNAILS) {
            race.selectedShellBySnail[snail.id] = unlockedShellIds.has(rawSelectedShellBySnail[snail.id])
                ? rawSelectedShellBySnail[snail.id]
                : 'natural';
        }
        const rawLeaguePoints = rawRace.leaguePoints && typeof rawRace.leaguePoints === 'object' &&
            !Array.isArray(rawRace.leaguePoints) ? rawRace.leaguePoints : {};
        const maximumLeaguePoints = SNAIL_RACE_EVENTS.length * SNAIL_RACE_PLACE_POINTS[0];
        for (const snail of SNAIL_RACE_SNAILS) {
            race.leaguePoints[snail.id] = hasCurrentLeague && Number.isInteger(rawLeaguePoints[snail.id])
                ? Math.max(0, Math.min(maximumLeaguePoints, rawLeaguePoints[snail.id]))
                : 0;
        }
        const rawSponsorship = rawRace.sponsorship && typeof rawRace.sponsorship === 'object' &&
            !Array.isArray(rawRace.sponsorship) ? rawRace.sponsorship : null;
        const pendingSponsorItem = rawSponsorship && getSnailRaceSponsorItem(rawSponsorship.itemId, crops);
        if (rawSponsorship && snailIds.has(rawSponsorship.snailId) && rawSponsorship.snailId === race.selectedSnailId &&
            pendingSponsorItem) {
            race.sponsorship = { snailId: rawSponsorship.snailId, itemId: pendingSponsorItem.id };
        }
        const recordedPrizeWeeks = new Set();
        for (const award of Array.isArray(rawRace.prizeHistory) ? rawRace.prizeHistory : []) {
            if (award && typeof award === 'object' && Number.isInteger(award.week) && award.week > 0 &&
                award.week < leagueWeek && snailIds.has(award.winnerSnailId) &&
                Number.isInteger(award.points) && award.points > 0 && award.points <= maximumLeaguePoints &&
                Number.isInteger(award.reward) && award.reward > 0 && award.reward <= 100000 &&
                !recordedPrizeWeeks.has(award.week)) {
                race.prizeHistory.push({
                    week: award.week,
                    winnerSnailId: award.winnerSnailId,
                    points: award.points,
                    reward: award.reward
                });
                recordedPrizeWeeks.add(award.week);
            }
        }
        race.prizeHistory.sort((left, right) => left.week - right.week);
        race.completedEventIds = hasCurrentLeague && Array.isArray(rawRace.completedEventIds)
            ? [...new Set(rawRace.completedEventIds.filter((eventId) => eventIds.has(eventId)))]
            : [];
        const rawActiveRace = rawRace.activeRace && typeof rawRace.activeRace === 'object' &&
            !Array.isArray(rawRace.activeRace) ? rawRace.activeRace : null;
        const activeEvent = rawActiveRace && SNAIL_RACE_EVENTS.find((event) => event.id === rawActiveRace.eventId);
        if (hasCurrentLeague && activeEvent && snailIds.has(rawActiveRace.snailId) &&
            !race.completedEventIds.includes(activeEvent.id) &&
            Number.isFinite(rawActiveRace.playerDistance) && Number.isFinite(rawActiveRace.rivalDistance) &&
            Number.isInteger(rawActiveRace.turn) && rawActiveRace.turn >= 0) {
            race.activeRace = {
                eventId: activeEvent.id,
                snailId: rawActiveRace.snailId,
                playerDistance: Math.max(0, Math.min(activeEvent.distance,
                    Math.round(rawActiveRace.playerDistance * 100) / 100)),
                rivalDistance: Math.max(0, Math.min(activeEvent.distance,
                    Math.round(rawActiveRace.rivalDistance * 100) / 100)),
                turn: Math.min(1000, rawActiveRace.turn),
                sponsorItemId: getSnailRaceSponsorItem(rawActiveRace.sponsorItemId, crops)?.id || null,
                sponsorBonus: getSnailRaceSponsorItem(rawActiveRace.sponsorItemId, crops)
                    ? SNAIL_RACE_SPONSOR_BONUS
                    : 0
            };
            race.sponsorship = null;
        }
        const rawResult = rawRace.lastResult && typeof rawRace.lastResult === 'object' &&
            !Array.isArray(rawRace.lastResult) ? rawRace.lastResult : null;
        const resultEvent = rawResult && SNAIL_RACE_EVENTS.find((event) => event.id === rawResult.eventId);
        if (hasCurrentLeague && resultEvent && snailIds.has(rawResult.snailId) &&
            race.completedEventIds.includes(resultEvent.id) &&
            Number.isInteger(rawResult.place) && rawResult.place >= 1 && rawResult.place <= 3 &&
            Number.isFinite(rawResult.reward) && Number.isInteger(rawResult.turn) && rawResult.turn > 0) {
            race.lastResult = {
                eventId: resultEvent.id,
                snailId: rawResult.snailId,
                place: rawResult.place,
                points: SNAIL_RACE_PLACE_POINTS[rawResult.place - 1],
                reward: Math.max(0, Math.min(resultEvent.reward, Math.floor(rawResult.reward))),
                turn: Math.min(1000, rawResult.turn)
            };
        }
        return race;
    }

    function getSnailRaceProgress(state, crops) {
        const day = Number.isInteger(state && state.day) && state.day > 0 ? state.day : 1;
        const race = normalizeSnailRace(state && state.snailRace, day, crops);
        const sponsorChoices = getSnailRaceSponsorChoices(state, crops);
        const pendingItem = race.sponsorship && sponsorChoices.find((item) => item.id === race.sponsorship.itemId);
        return {
            week: race.leagueWeek,
            weekStartDay: (race.leagueWeek - 1) * 7 + 1,
            weekEndDay: race.leagueWeek * 7,
            weeklyPrize: SNAIL_RACE_WEEKLY_PRIZE,
            standings: getSnailRaceStandings(race),
            prizeHistory: race.prizeHistory,
            shells: SNAIL_RACE_SHELLS.map((shell) => ({
                ...shell,
                unlocked: race.unlockedShellIds.includes(shell.id)
            })),
            selectedSnailId: race.selectedSnailId,
            selectedEventId: race.selectedEventId,
            sponsorship: race.sponsorship && {
                ...race.sponsorship,
                itemName: pendingItem ? pendingItem.name : race.sponsorship.itemId
            },
            snails: SNAIL_RACE_SNAILS.map((snail) => ({
                ...snail,
                name: getSnailNickname(race, snail),
                training: race.training[snail.id],
                trainedToday: race.trainedDay[snail.id] === day,
                shellId: race.selectedShellBySnail[snail.id],
                shell: SNAIL_RACE_SHELLS.find((shell) => shell.id === race.selectedShellBySnail[snail.id])
            })),
            events: SNAIL_RACE_EVENTS.map((event) => ({
                ...event,
                completed: race.completedEventIds.includes(event.id)
            })),
            completedEventIds: race.completedEventIds,
            activeRace: race.activeRace,
            lastResult: race.lastResult
        };
    }

    function advanceSnailRaceLeague(state, day) {
        const race = state && state.snailRace;
        const nextWeek = getSnailRaceWeek(day);
        if (!race || nextWeek <= race.leagueWeek) {
            return null;
        }
        const winner = getSnailRaceStandings(race)[0];
        let award = null;
        if (winner.points > 0 && !race.prizeHistory.some((entry) => entry.week === race.leagueWeek)) {
            award = {
                week: race.leagueWeek,
                winnerSnailId: winner.id,
                points: winner.points,
                reward: SNAIL_RACE_WEEKLY_PRIZE
            };
            race.prizeHistory.push(award);
            recordCoinChange(state, award.reward, 'Premio semanal de carreras de caracoles');
            recordDayActivity(state, 'coinsEarned', award.reward);
        }
        race.leagueWeek = nextWeek;
        race.leaguePoints = createSnailRacePoints();
        race.completedEventIds = [];
        race.activeRace = null;
        race.lastResult = null;
        return award;
    }

    function selectSnailForRace(state, snailId) {
        const snail = SNAIL_RACE_SNAILS.find((item) => item.id === snailId);
        if (!state || !state.snailRace) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!snail) {
            return { ok: false, code: 'invalid-snail' };
        }
        if (state.snailRace.activeRace) {
            return { ok: false, code: 'race-in-progress' };
        }
        if (state.snailRace.sponsorship && state.snailRace.sponsorship.snailId !== snail.id) {
            return { ok: false, code: 'sponsorship-pending' };
        }
        state.snailRace.selectedSnailId = snail.id;
        return { ok: true, code: 'snail-selected', snail: { ...snail, name: getSnailNickname(state.snailRace, snail) } };
    }

    function setSnailNickname(state, snailId, name) {
        if (!state || !state.snailRace) {
            return { ok: false, code: 'invalid-state' };
        }
        const snail = SNAIL_RACE_SNAILS.find((item) => item.id === snailId);
        if (!snail) {
            return { ok: false, code: 'invalid-snail' };
        }
        const candidate = typeof name === 'string' ? name.trim() : '';
        if (candidate.length > MAX_SNAIL_NICKNAME_LENGTH) {
            return { ok: false, code: 'name-too-long' };
        }
        const nickname = normalizeSnailNickname(candidate);
        if (!nickname) {
            return { ok: false, code: 'invalid-name' };
        }
        if (!state.snailRace.nicknames || typeof state.snailRace.nicknames !== 'object' ||
            Array.isArray(state.snailRace.nicknames)) {
            state.snailRace.nicknames = Object.fromEntries(SNAIL_RACE_SNAILS.map((item) => [item.id, item.name]));
        }
        state.snailRace.nicknames[snail.id] = nickname;
        return { ok: true, code: 'renamed', name: nickname };
    }

    function sponsorSnailRace(state, itemId, crops) {
        if (!state || !state.snailRace || !state.inventory || typeof state.inventory !== 'object' ||
            Array.isArray(state.inventory)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.snailRace.activeRace) {
            return { ok: false, code: 'race-in-progress' };
        }
        if (state.snailRace.sponsorship) {
            return { ok: false, code: 'sponsorship-pending' };
        }
        const snail = SNAIL_RACE_SNAILS.find((item) => item.id === state.snailRace.selectedSnailId);
        if (!snail) {
            return { ok: false, code: 'invalid-snail' };
        }
        const item = getSnailRaceSponsorItem(itemId, crops);
        if (!item) {
            return { ok: false, code: 'invalid-item' };
        }
        const quantity = Number.isInteger(state.inventory[item.id]) ? Math.max(0, state.inventory[item.id]) : 0;
        if (quantity < 1) {
            return { ok: false, code: 'not-enough-items', item };
        }
        if (item.type === 'cultivo') {
            consumeCropQualityInventory(state, item.id, 1);
        }
        state.inventory[item.id] = quantity - 1;
        state.snailRace.sponsorship = { snailId: snail.id, itemId: item.id };
        return { ok: true, code: 'sponsored', snail, item, bonus: SNAIL_RACE_SPONSOR_BONUS };
    }

    function selectSnailShell(state, snailId, shellId) {
        if (!state || !state.snailRace) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!Array.isArray(state.snailRace.unlockedShellIds) || !state.snailRace.selectedShellBySnail ||
            typeof state.snailRace.selectedShellBySnail !== 'object' || Array.isArray(state.snailRace.selectedShellBySnail)) {
            return { ok: false, code: 'invalid-state' };
        }
        const snail = SNAIL_RACE_SNAILS.find((item) => item.id === snailId);
        if (!snail) {
            return { ok: false, code: 'invalid-snail' };
        }
        const shell = SNAIL_RACE_SHELLS.find((item) => item.id === shellId);
        if (!shell) {
            return { ok: false, code: 'invalid-shell' };
        }
        if (state.snailRace.activeRace) {
            return { ok: false, code: 'race-in-progress' };
        }
        if (!state.snailRace.unlockedShellIds.includes(shell.id)) {
            return { ok: false, code: 'locked-shell', shell };
        }
        state.snailRace.selectedShellBySnail[snail.id] = shell.id;
        return { ok: true, code: 'shell-selected', snail: { ...snail, name: getSnailNickname(state.snailRace, snail) }, shell };
    }

    function unlockSnailRaceShells(race) {
        const highestWeeklyScore = Math.max(0, ...SNAIL_RACE_SNAILS.map((snail) => race.leaguePoints[snail.id] || 0));
        const unlockedShellIds = new Set(race.unlockedShellIds);
        const newlyUnlocked = [];
        for (const shell of SNAIL_RACE_SHELLS) {
            if (shell.milestonePoints > 0 && highestWeeklyScore >= shell.milestonePoints && !unlockedShellIds.has(shell.id)) {
                unlockedShellIds.add(shell.id);
                newlyUnlocked.push(shell);
            }
        }
        race.unlockedShellIds = SNAIL_RACE_SHELLS
            .filter((shell) => unlockedShellIds.has(shell.id))
            .map((shell) => shell.id);
        return newlyUnlocked;
    }

    function selectSnailRaceEvent(state, eventId) {
        const event = SNAIL_RACE_EVENTS.find((item) => item.id === eventId);
        if (!state || !state.snailRace) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!event) {
            return { ok: false, code: 'invalid-event' };
        }
        if (state.snailRace.activeRace) {
            return { ok: false, code: 'race-in-progress' };
        }
        state.snailRace.selectedEventId = event.id;
        return { ok: true, code: 'event-selected', event };
    }

    function trainSnail(state, snailId) {
        const snail = SNAIL_RACE_SNAILS.find((item) => item.id === snailId);
        if (!state || !state.snailRace) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!snail) {
            return { ok: false, code: 'invalid-snail' };
        }
        if (state.snailRace.activeRace) {
            return { ok: false, code: 'race-in-progress' };
        }
        const training = state.snailRace.training[snail.id] || 0;
        if (training >= SNAIL_RACE_MAX_TRAINING) {
            return { ok: false, code: 'fully-trained', training };
        }
        const day = Number.isInteger(state.day) && state.day > 0 ? state.day : 1;
        if (state.snailRace.trainedDay[snail.id] === day) {
            return { ok: false, code: 'already-trained-today', training };
        }
        state.snailRace.training[snail.id] = training + 1;
        state.snailRace.trainedDay[snail.id] = day;
        return { ok: true, code: 'trained', snail: { ...snail, name: getSnailNickname(state.snailRace, snail) }, training: training + 1 };
    }

    function prepareSnailRace(state, eventId) {
        if (!state || !state.snailRace) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.snailRace.activeRace) {
            return { ok: false, code: 'race-in-progress' };
        }
        const event = SNAIL_RACE_EVENTS.find((item) => item.id === eventId);
        if (!event) {
            return { ok: false, code: 'invalid-event' };
        }
        if (state.snailRace.completedEventIds.includes(event.id)) {
            return { ok: false, code: 'already-completed', event };
        }
        const snail = SNAIL_RACE_SNAILS.find((item) => item.id === state.snailRace.selectedSnailId);
        if (!snail) {
            return { ok: false, code: 'invalid-snail' };
        }
        if (state.snailRace.sponsorship && state.snailRace.sponsorship.snailId !== snail.id) {
            return { ok: false, code: 'sponsorship-snail-mismatch' };
        }
        state.snailRace.selectedEventId = event.id;
        state.snailRace.activeRace = {
            eventId: event.id,
            snailId: snail.id,
            playerDistance: 0,
            rivalDistance: 0,
            turn: 0,
            sponsorItemId: state.snailRace.sponsorship ? state.snailRace.sponsorship.itemId : null,
            sponsorBonus: state.snailRace.sponsorship ? SNAIL_RACE_SPONSOR_BONUS : 0
        };
        state.snailRace.sponsorship = null;
        return { ok: true, code: 'race-prepared', event, snail: { ...snail, name: getSnailNickname(state.snailRace, snail) } };
    }

    function advanceSnailRace(state) {
        const race = state && state.snailRace && state.snailRace.activeRace;
        if (!race) {
            return { ok: false, code: 'no-race' };
        }
        const event = SNAIL_RACE_EVENTS.find((item) => item.id === race.eventId);
        const snail = SNAIL_RACE_SNAILS.find((item) => item.id === race.snailId);
        if (!event || !snail) {
            return { ok: false, code: 'invalid-race' };
        }
        const training = state.snailRace.training[snail.id] || 0;
        const pace = snail.speed + training * SNAIL_RACE_TRAINING_BONUS + (race.sponsorBonus || 0);
        const roundDistance = (distance) => Math.round(distance * 100) / 100;
        race.playerDistance = Math.min(event.distance, roundDistance(race.playerDistance + pace));
        race.rivalDistance = Math.min(event.distance, roundDistance(race.rivalDistance + event.rivalSpeed));
        race.turn += 1;
        if (race.playerDistance < event.distance) {
            return { ok: true, code: 'racing', race: { ...race } };
        }
        const playerTurns = Math.ceil(event.distance / pace - 1e-10);
        const rivalTurns = Math.ceil(event.distance / event.rivalSpeed - 1e-10);
        const place = playerTurns < rivalTurns ? 1 : playerTurns === rivalTurns ? 2 : 3;
        const reward = [event.reward, Math.floor(event.reward / 2), Math.floor(event.reward / 4)][place - 1];
        const points = SNAIL_RACE_PLACE_POINTS[place - 1];
        const result = { eventId: event.id, snailId: snail.id, place, points, reward, turn: race.turn };
        state.snailRace.completedEventIds.push(event.id);
        state.snailRace.leaguePoints[snail.id] += points;
        const unlockedShells = unlockSnailRaceShells(state.snailRace);
        state.snailRace.activeRace = null;
        state.snailRace.lastResult = result;
        recordCoinChange(state, reward, 'Premio de carrera de caracoles');
        recordDayActivity(state, 'coinsEarned', reward);
        return { ok: true, code: 'race-finished', result, unlockedShells };
    }

    function recordCoinChange(state, change, reason) {
        if (!state || typeof state !== 'object' || !Number.isSafeInteger(change) || change === 0) {
            return false;
        }
        const coins = Number.isFinite(state.coins) ? Math.max(0, Math.floor(state.coins)) : 0;
        if (!Number.isSafeInteger(coins + change) || coins + change < 0) {
            return false;
        }
        const description = typeof reason === 'string' ? reason.trim().slice(0, 100) : '';
        if (!description) {
            return false;
        }
        state.coins = coins + change;
        if (!Array.isArray(state.farmLedger)) {
            state.farmLedger = [];
        }
        state.farmLedger.push({
            day: Number.isInteger(state.day) && state.day > 0 ? state.day : 1,
            type: change > 0 ? 'ingreso' : 'gasto',
            amount: Math.abs(change),
            reason: description
        });
        return true;
    }

    function normalizeFarmLedger(rawLedger, day) {
        if (!Array.isArray(rawLedger)) {
            return [];
        }
        return rawLedger.filter((entry) => entry && typeof entry === 'object' && !Array.isArray(entry) &&
            Number.isInteger(entry.day) && entry.day > 0 && entry.day <= day &&
            ['ingreso', 'gasto'].includes(entry.type) && Number.isSafeInteger(entry.amount) && entry.amount > 0 &&
            typeof entry.reason === 'string' && entry.reason.trim().length > 0)
            .map((entry) => ({
                day: entry.day,
                type: entry.type,
                amount: entry.amount,
                reason: entry.reason.trim().slice(0, 100)
            }));
    }

    function getFarmLedger(state) {
        const entries = Array.isArray(state && state.farmLedger) ? state.farmLedger : [];
        const days = new Map();
        for (const entry of entries) {
            if (!entry || !Number.isInteger(entry.day) || entry.day < 1 ||
                !['ingreso', 'gasto'].includes(entry.type) || !Number.isSafeInteger(entry.amount) || entry.amount <= 0 ||
                typeof entry.reason !== 'string') {
                continue;
            }
            let day = days.get(entry.day);
            if (!day) {
                day = { day: entry.day, income: 0, expenses: 0, net: 0, entries: [] };
                days.set(entry.day, day);
            }
            if (entry.type === 'ingreso') {
                day.income += entry.amount;
            } else {
                day.expenses += entry.amount;
            }
            day.entries.push({ ...entry });
        }
        return [...days.values()].sort((left, right) => right.day - left.day).map((day) => ({
            ...day,
            net: day.income - day.expenses
        }));
    }

    function createInitialState(crops) {
        const cropDefinitions = getCropDefinitions(crops);
        return {
            version: 1,
            farmName: DEFAULT_FARM_NAME,
            day: 1,
            hour: 7,
            weather: weatherForDay(1),
            weatherJournal: [],
            weatherStationBuilt: false,
            dialogueHistory: [],
            dailyHarvestYield: 0,
            harvestSeed: INITIAL_HARVEST_SEED,
            rainbowDay: null,
            favoriteCookingRecipes: [],
            favoriteSeeds: [],
            discoveredFish: [],
            fishRecords: {},
            discoveredWildPlants: [],
            discoveredCookingRecipes: [...INITIAL_COOKING_RECIPE_IDS],
            recipeBookVersion: 1,
            coins: 24,
            farmLedger: [],
            commercialSales: 0,
            dayActivity: emptyDayActivity(),
            farmStatistics: emptyFarmStatistics(),
            marketPricePercents: Object.fromEntries(cropDefinitions.map((crop) => [crop.product.id, 100])),
            marketPriceTrends: Object.fromEntries(cropDefinitions.map((crop) => [crop.product.id, 'steady'])),
            marketSalesHistory: [],
            weeklyMarket: normalizeWeeklyMarket(null, 1, cropDefinitions),
            inventory: {
                semilla_lechuga: 0,
                [FIREFLY_ITEM.id]: 0,
                [FIREFLY_NET_ITEM.id]: 1,
                [CHICKEN_EGG_PRODUCT.id]: 0,
                [GOAT_STABLE_MILK_PRODUCT.id]: 0,
                ...Object.fromEntries(ANIMAL_AFFINITY_REWARD_PRODUCTS.map((item) => [item.id, 0])),
                ...Object.fromEntries(FISH_DEFINITIONS.map((fish) => [fish.id, 0])),
                ...Object.fromEntries(MAIL_ITEMS.map((item) => [item.id, 0])),
                ...Object.fromEntries(WILD_RESOURCE_DEFINITIONS.map((resource) => [resource.id, 0])),
                ...Object.fromEntries(MINERAL_DEFINITIONS.map((mineral) => [mineral.id, 0])),
                ...Object.fromEntries(COOKING_RECIPES.map((recipe) => [recipe.product.id, 0])),
                [FRUIT_BASKET_RECIPE.product.id]: 0,
                [GEODE_DEFINITION.id]: 0,
                ...Object.fromEntries(getPreservedProductDefinitions(crops).map((product) => [product.id, 0])),
                ...Object.fromEntries(PLACEABLE_DECORATION_DEFINITIONS.map((item) => [item.inventoryId, 0])),
                ...Object.fromEntries(DYE_RECIPE_DEFINITIONS.map((item) => [item.inventoryId, 0])),
                ...Object.fromEntries(HOUSE_FURNITURE_DEFINITIONS.map((item) => [item.inventoryId, 0])),
                [HONEY_PRODUCT.id]: 0,
                [SPRINKLER_DEFINITION.id]: 0,
                [STONE_PATH_DEFINITION.inventoryId]: 0
            },
            cropQualityInventory: Object.fromEntries(cropDefinitions.map((crop) => [
                crop.product.id,
                emptyCropQualityCounts()
            ])),
            protectedProducts: {},
            storageChest: {},
            storageChestCropQualityInventory: Object.fromEntries(cropDefinitions.map((crop) => [
                crop.product.id,
                emptyCropQualityCounts()
            ])),
            wildResourceReadyDays: Object.fromEntries(WILD_RESOURCE_DEFINITIONS.map((resource) => [resource.id, 1])),
            discoveredWildResources: [],
            discoveredGeodeContents: [],
            mineralVeinReadyDays: Object.fromEntries(MINERAL_VEIN_DEFINITIONS.map((vein) => [vein.id, 1])),
            miningToolUsesRemaining: MINING_TOOL_USES_PER_DAY,
            miningToolUsesDay: 1,
            toolUpgrades: { pickaxe: 0, hoe: 0, wateringCan: 0 },
            toolDurability: { pickaxe: 0, hoe: 0, wateringCan: 0 },
            riverDebrisCollected: [],
            streamBridges: [],
            riverRestorationRewarded: false,
            seasonalFairAwards: [],
            watchedTheaterShows: [],
            discoveredBirds: [],
            discoveredButterflies: [],
            discoveredObservatoryFireflies: [],
            capturedFireflies: { day: 1, ids: [] },
            flags: {},
            quests: {},
            achievementStats: { harvests: 0, ordersCompleted: 0 },
            achievements: [],
            friendship: Object.fromEntries(NPC_LAYOUT.map((npc) => [npc.id, 0])),
            friendshipTalkedDay: {},
            friendshipGiftedDay: {},
            fruitBasketDeliveries: {},
            upgrades: { wateringCan: false },
            farmExpansionLevel: 0,
            beehives: [],
            chickenCoop: emptyChickenCoop(),
            goatStable: emptyGoatStable(),
            creatureRefuge: emptyCreatureRefuge(),
            farmMonumentStage: 0,
            farmSpecializationId: null,
            greenhouseBuilt: false,
            meadowBridgeRepaired: false,
            meadowRiverbankLandmarkObserved: false,
            rainwaterTank: { built: false, water: 0, lastCollectedDay: null },
            fishPond: emptyFishPond(),
            seedPressBuilt: false,
            seedPressBatch: null,
            greenhouseContributors: [],
            discoveredCrops: [],
            museumDonations: [],
            dailyOrders: createDailyOrders(1, cropDefinitions),
            seedOrders: [],
            mapMarkers: [],
            snailRace: createEmptySnailRace(),
            dailyRumors: createDailyRumors(1, cropDefinitions),
            lastVillageNewsRead: null,
            observedConstellations: [],
            discoveredPostcards: ['postal-granja'],
            plots: ALL_PLOT_POSITIONS.map(() => emptyPlot()),
            sprinklers: [],
            location: 'farm',
            exploredLocations: ['farm'],
            exploredLocationDays: { farm: 1 },
            mountainExpedition: { completedRouteIds: [], discoveredFindings: [], active: null, history: [] },
            barterCompletedDay: 0,
            barterHistory: [],
            travelingMerchantPurchases: [],
            harvestShowcase: null,
            sharedMeal: null,
            preservingBatches: [],
            player: { x: 157, y: 170 },
            selectedSeed: 'lechuga',
            selectedDecorationId: null,
            selectedFurnitureId: null,
            selectedOutfitId: 'tradicional',
            decorations: [],
            stonePaths: [],
            houseFurniture: [],
            discoveredCreatures: ['brota'],
            companion: {
                species: 'brota',
                days: 0,
                task: 'none',
                weatherAffinityLastDay: null,
                bond: 0,
                careLastDay: null
            }
        };
    }

    function isFarmPlotUnlocked(state, plotIndex) {
        const position = ALL_PLOT_POSITIONS[plotIndex];
        return Boolean(position && (position.location !== 'greenhouse' || Boolean(state && state.greenhouseBuilt)) &&
            (!position.expansionLevel ||
            (Number.isInteger(state && state.farmExpansionLevel) && state.farmExpansionLevel >= position.expansionLevel)));
    }

    function setPlotName(state, plotIndex, name) {
        if (!state || typeof state !== 'object' || !Array.isArray(state.plots)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!Number.isInteger(plotIndex) || plotIndex < 0 || plotIndex >= ALL_PLOT_POSITIONS.length) {
            return { ok: false, code: 'invalid-target' };
        }
        if (!isFarmPlotUnlocked(state, plotIndex)) {
            return { ok: false, code: 'locked' };
        }
        const normalizedName = normalizePlotName(name);
        if (!normalizedName) {
            return { ok: false, code: 'invalid-name' };
        }
        const plot = state.plots[plotIndex];
        if (!plot || typeof plot !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        plot.name = normalizedName;
        return { ok: true, code: 'renamed', name: normalizedName };
    }

    function setDecorationName(state, decorationIndex, name) {
        if (!state || typeof state !== 'object' || !Array.isArray(state.decorations)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!Number.isInteger(decorationIndex) || decorationIndex < 0 || !state.decorations[decorationIndex]) {
            return { ok: false, code: 'invalid-target' };
        }
        const decoration = state.decorations[decorationIndex];
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - (decoration.x + 16), player.y + 24 - (decoration.y + 16)) >=
            DECORATION_NAME_INTERACTION_RANGE) {
            return { ok: false, code: 'too-far' };
        }
        if (name === null) {
            delete decoration.name;
            return { ok: true, code: 'removed' };
        }
        const normalizedName = normalizeDecorationName(name);
        if (!normalizedName) {
            return { ok: false, code: 'empty-name' };
        }
        if (normalizedName.length > MAX_DECORATION_NAME_LENGTH) {
            return { ok: false, code: 'name-too-long' };
        }
        decoration.name = normalizedName;
        return { ok: true, code: 'renamed', name: normalizedName };
    }

    function getPollinatedPlotIndices(state) {
        const beehiveSites = new Map(BEEHIVE_SITES.map((site) => [site.id, site]));
        const beehiveCenters = (Array.isArray(state && state.beehives) ? state.beehives : [])
            .map((beehive) => beehiveSites.get(beehive && beehive.siteId))
            .filter(Boolean)
            .map((site) => ({ x: site.x + 16, y: site.y + 16 }));
        if (beehiveCenters.length === 0) {
            return [];
        }

        return ALL_PLOT_POSITIONS.reduce((indices, position, index) => {
            if (position.location === 'farm' && isFarmPlotUnlocked(state, index) &&
                beehiveCenters.some((center) => Math.hypot(position.x + 17 - center.x, position.y + 17 - center.y) <=
                    BEEHIVE_POLLINATION_RADIUS)) {
                indices.push(index);
            }
            return indices;
        }, []);
    }

    function getGreenhouseProgress(state) {
        const contributions = state && Array.isArray(state.greenhouseContributors)
            ? [...new Set(state.greenhouseContributors.filter((npcId) => GREENHOUSE_CONTRIBUTORS.includes(npcId)))]
            : [];
        const built = Boolean(state && (state.greenhouseBuilt || contributions.length === GREENHOUSE_CONTRIBUTORS.length));
        return {
            contributions: built ? GREENHOUSE_CONTRIBUTORS.length : contributions.length,
            total: GREENHOUSE_CONTRIBUTORS.length,
            contributors: built ? [...GREENHOUSE_CONTRIBUTORS] : contributions,
            remaining: built ? [] : GREENHOUSE_CONTRIBUTORS.filter((npcId) => !contributions.includes(npcId)),
            built
        };
    }

    function contributeToGreenhouse(state, npcId) {
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (!GREENHOUSE_CONTRIBUTORS.includes(npcId)) {
            return { ok: false, code: 'invalid-contributor' };
        }
        if (state.greenhouseBuilt) {
            return { ok: false, code: 'already-built', ...getGreenhouseProgress(state) };
        }
        if (!Array.isArray(state.greenhouseContributors)) {
            state.greenhouseContributors = [];
        }
        if (state.greenhouseContributors.includes(npcId)) {
            return { ok: false, code: 'already-contributed', ...getGreenhouseProgress(state) };
        }

        state.greenhouseContributors.push(npcId);
        const progress = getGreenhouseProgress(state);
        if (progress.contributions === progress.total) {
            state.greenhouseBuilt = true;
            return { ok: true, code: 'built', ...getGreenhouseProgress(state) };
        }
        return { ok: true, code: 'contributed', ...progress };
    }

    function getGrowthStage(plot, crop, growthHours = plot && plot.growthHours) {
        if (!plot || !crop || !crop.growth) {
            return -1;
        }

        if (crop.fruitTree) {
            if (plot.fruitTreeHarvested) {
                return crop.growth.stages - 1;
            }
            const days = Number.isInteger(plot.fruitTreeDays) ? Math.max(0, plot.fruitTreeDays) : 0;
            return Math.min(crop.growth.stages - 1,
                Math.floor(days * (crop.growth.stages - 1) / crop.fruitTree.maturationDays));
        }

        const stages = crop.growth.stage_hours || [];
        let stage = 0;
        for (let index = 0; index < stages.length; index += 1) {
            if (growthHours >= stages[index]) {
                stage = index;
            }
        }
        return Math.min(stage, (crop.growth.stages || stages.length) - 1);
    }

    function isReadyToHarvest(plot, crop, growthHours = plot && plot.growthHours) {
        if (plot && crop && crop.fruitTree) {
            const requiredDays = plot.fruitTreeHarvested
                ? crop.fruitTree.regrowDays
                : crop.fruitTree.maturationDays;
            return Number.isInteger(plot.fruitTreeDays) && plot.fruitTreeDays >= requiredDays;
        }
        return Boolean(plot && crop && getGrowthStage(plot, crop, growthHours) >= crop.growth.stages - 1);
    }

    function getAdjacentPlotIndices(plotIndex) {
        const position = ALL_PLOT_POSITIONS[plotIndex];
        if (!position || position.location === 'greenhouse') {
            return [];
        }
        return ALL_PLOT_POSITIONS.map((candidate, index) => ({ candidate, index }))
            .filter(({ candidate, index }) => index !== plotIndex && candidate.location === position.location &&
                ((candidate.y === position.y && Math.abs(candidate.x - position.x) <= 50) ||
                    (candidate.x === position.x && Math.abs(candidate.y - position.y) <= 50)))
            .map(({ index }) => index);
    }

    function hasAdjacentWeed(state, plotIndex) {
        return Boolean(state && Array.isArray(state.plots) && getAdjacentPlotIndices(plotIndex)
            .some((index) => state.plots[index] && state.plots[index].weed && !state.plots[index].cropId));
    }

    function getEffectiveGrowthHours(state, plotIndex, plot = state && state.plots[plotIndex]) {
        const growthHours = Number.isFinite(plot && plot.growthHours) ? Math.max(0, plot.growthHours) : 0;
        return Math.max(0, growthHours - (hasAdjacentWeed(state, plotIndex) ? WEED_GROWTH_DELAY_HOURS : 0));
    }

    function isPlotReadyToHarvest(state, plotIndex, cropsById) {
        const plot = state && state.plots[plotIndex];
        const crop = plot && cropsById[plot.cropId];
        if (crop && crop.fruitTree) {
            const requiredDays = plot.fruitTreeHarvested
                ? crop.fruitTree.regrowDays
                : crop.fruitTree.maturationDays;
            const weedDelayDays = hasAdjacentWeed(state, plotIndex) ? 1 : 0;
            return Number.isInteger(plot.fruitTreeDays) && plot.fruitTreeDays >= requiredDays + weedDelayDays;
        }
        return isReadyToHarvest(plot, crop, getEffectiveGrowthHours(state, plotIndex, plot));
    }

    function getReadyFarmHarvestCount(state, cropsById) {
        if (!state || !Array.isArray(state.plots) || !cropsById || typeof cropsById !== 'object') {
            return 0;
        }
        return ALL_PLOT_POSITIONS.reduce((count, position, index) => {
            const plot = state.plots[index];
            if (position.location !== 'farm' || !isFarmPlotUnlocked(state, index) || !plot || !plot.cropId ||
                !isPlotReadyToHarvest(state, index, cropsById)) {
                return count;
            }
            return count + 1;
        }, 0);
    }

    function getDryFarmCropCount(state, cropsById) {
        if (!state || !Array.isArray(state.plots) || !cropsById || typeof cropsById !== 'object') {
            return 0;
        }
        return ALL_PLOT_POSITIONS.reduce((count, position, index) => {
            const plot = state.plots[index];
            const crop = plot && cropsById[plot.cropId];
            if (position.location !== 'farm' || !isFarmPlotUnlocked(state, index) || !crop || !crop.growth ||
                crop.fruitTree || !isCropInSeason(crop, state.day) || plot.wateredDay === state.day ||
                isPlotReadyToHarvest(state, index, cropsById)) {
                return count;
            }
            return count + 1;
        }, 0);
    }

    function getCropCalendar(state, cropsById) {
        const calendarDay = getCalendarDay(state && state.day);
        if (!state || !Array.isArray(state.plots) || !cropsById || typeof cropsById !== 'object' || !calendarDay) {
            return { day: state && state.day, calendarDay, weekNumber: null, weekStartDay: null, weekEndDay: null, crops: [] };
        }

        const weekNumber = Math.floor((calendarDay - 1) / 7) + 1;
        const weekStartDay = (weekNumber - 1) * 7 + 1;
        const crops = ALL_PLOT_POSITIONS.reduce((entries, position, index) => {
            const plot = state.plots[index];
            const crop = plot && plot.cropId && cropsById[plot.cropId];
            if (!plot || !crop || !crop.product || !crop.growth || !isFarmPlotUnlocked(state, index)) {
                return entries;
            }

            const isReady = isPlotReadyToHarvest(state, index, cropsById);
            const isPaused = !crop.fruitTree && !isCropInSeason(crop, state.day);
            const remainingHours = crop.fruitTree
                ? null
                : Math.max(0, crop.growth.hours - getEffectiveGrowthHours(state, index, plot));
            const requiredTreeDays = crop.fruitTree
                ? plot.fruitTreeHarvested ? crop.fruitTree.regrowDays : crop.fruitTree.maturationDays
                : null;
            const weedDelayDays = crop.fruitTree && hasAdjacentWeed(state, index) ? 1 : 0;
            const fruitTreeDays = Number.isInteger(plot.fruitTreeDays) ? Math.max(0, plot.fruitTreeDays) : 0;

            entries.push({
                plotIndex: index,
                plotName: plot.name || `Parcela ${index + 1}`,
                location: position.location,
                cropId: crop.id,
                cropName: crop.name,
                productId: crop.product.id,
                productName: crop.product.name,
                status: isReady ? 'ready' : isPaused ? 'paused' : 'growing',
                remainingHours,
                remainingDays: crop.fruitTree
                    ? Math.max(0, requiredTreeDays + weedDelayDays - fruitTreeDays)
                    : null
            });
            return entries;
        }, []);

        return { day: state.day, calendarDay, weekNumber, weekStartDay, weekEndDay: weekStartDay + 6, crops };
    }

    function getDailyWeedSpawnRoll(day, plotIndex) {
        const value = Math.sin(day * 12.9898 + (plotIndex + 1) * 78.233) * 43758.5453;
        return value - Math.floor(value);
    }

    function spawnWeeds(state, rollForPlot) {
        if (!state || !Array.isArray(state.plots)) {
            return [];
        }
        const getRoll = typeof rollForPlot === 'function'
            ? rollForPlot
            : (plotIndex) => getDailyWeedSpawnRoll(state.day, plotIndex);
        const occupiedPlots = new Set((Array.isArray(state.sprinklers) ? state.sprinklers : [])
            .map((sprinkler) => sprinkler.plotIndex));
        const candidates = state.plots.map((plot, index) => ({ plot, index }))
            .filter(({ plot, index }) => {
                const position = ALL_PLOT_POSITIONS[index];
                return position && ['farm', 'meadow'].includes(position.location) &&
                    isFarmPlotUnlocked(state, index) && plot && !plot.cropId && !plot.weed &&
                    !occupiedPlots.has(index) && getAdjacentPlotIndices(index).some((neighborIndex) => {
                        const neighbor = state.plots[neighborIndex];
                        return neighbor && neighbor.cropId;
                    });
            });
        const spawned = [];
        for (const { plot, index } of candidates) {
            const roll = getRoll(index);
            if (Number.isFinite(roll) && roll >= 0 && roll < WEED_SPAWN_CHANCE) {
                plot.weed = true;
                spawned.push(index);
                break;
            }
        }
        return spawned;
    }

    function getCompanionEvolutionStage(state, evolutions) {
        if (!state || !state.companion || !state.companion.species) {
            return 0;
        }
        if (state.companion.species === 'brota') {
            return 1;
        }

        const evolutionData = Array.isArray(evolutions) ? evolutions : [];
        const visited = new Set([state.companion.species]);
        let species = state.companion.species;
        let stage = 1;
        while (species !== 'brota') {
            const previousEvolution = evolutionData.find((evolution) => evolution.to === species);
            if (!previousEvolution || visited.has(previousEvolution.from)) {
                return 0;
            }
            species = previousEvolution.from;
            visited.add(species);
            stage += 1;
        }
        return stage;
    }

    function isCompanionTaskUnlocked(state, task, evolutions) {
        if (task === 'none') {
            return true;
        }
        const requiredStage = COMPANION_TASK_REQUIRED_STAGE[task];
        return Number.isInteger(requiredStage) && getCompanionEvolutionStage(state, evolutions) >= requiredStage;
    }

    function setCompanionTask(state, task, evolutions) {
        if (!state || !state.companion || !isCompanionTaskUnlocked(state, task, evolutions)) {
            return { ok: false, code: task === 'water' || task === 'harvest' ? 'locked' : 'invalid-task' };
        }
        state.companion.task = task;
        return { ok: true, code: 'task-set', task };
    }

    function shareMealWithCompanion(state, mealId) {
        if (!state || !state.companion || !state.inventory) {
            return { ok: false, code: 'invalid-state', bond: 0 };
        }
        const recipe = COOKING_RECIPES.find((item) => item.product.id === mealId && item.product.sellable !== false);
        if (!recipe) {
            return { ok: false, code: 'invalid-meal', bond: state.companion.bond || 0 };
        }
        if (state.companion.careLastDay === state.day) {
            return { ok: false, code: 'already-cared', bond: state.companion.bond || 0 };
        }
        if ((state.inventory[mealId] || 0) < 1) {
            return { ok: false, code: 'no-meal', bond: state.companion.bond || 0 };
        }
        const bond = Number.isInteger(state.companion.bond)
            ? Math.max(0, Math.min(MAX_COMPANION_BOND, state.companion.bond))
            : 0;
        if (bond >= MAX_COMPANION_BOND) {
            return { ok: false, code: 'maxed', bond };
        }

        state.inventory[mealId] -= 1;
        state.companion.bond = bond + 1;
        state.companion.careLastDay = state.day;
        return { ok: true, code: 'cared', meal: recipe.product, bond: state.companion.bond };
    }

    function getCompanionReaction(state, cropsById) {
        if (!state || !state.player || !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y)) {
            return null;
        }

        const affection = state.companion && state.companion.bond > 0 ? 'affection' : null;
        const playerCenterX = state.player.x + 16;
        const playerCenterY = state.player.y + 24;
        const distanceTo = (x, y) => Math.hypot(playerCenterX - x, playerCenterY - y);
        if (state.location === 'house') {
            return null;
        }
        if (state.location === 'grandma-house' && distanceTo(GRANDMA_HOUSE_EXIT.x, GRANDMA_HOUSE_EXIT.y) < 44) {
            return null;
        }

        const nearbyNpc = findNearbyNpc(getNpcLayout(state.hour), state.location, playerCenterX, playerCenterY);
        if (nearbyNpc) {
            return state.friendship && state.friendship[nearbyNpc.id] > 0 ? 'friend' : affection;
        }
        if (state.location === 'farm' && distanceTo(184, 224) < 34) {
            return affection;
        }
        if (state.location === 'meadow' && distanceTo(FISHING_SPOT.x, FISHING_SPOT.y) < 52) {
            return 'fishing';
        }

        let nearestPlot = -1;
        let nearestPlotDistance = Infinity;
        for (let index = 0; index < ALL_PLOT_POSITIONS.length; index += 1) {
            const position = ALL_PLOT_POSITIONS[index];
            if (position.location !== state.location || !isFarmPlotUnlocked(state, index)) {
                continue;
            }
            const distance = distanceTo(position.x + 16, position.y + 16);
            if (distance < 43 && distance < nearestPlotDistance) {
                nearestPlot = index;
                nearestPlotDistance = distance;
            }
        }
        if (nearestPlot < 0) {
            return affection;
        }

        const plot = state.plots[nearestPlot];
        const crop = plot && cropsById && cropsById[plot.cropId];
        if (!crop) {
            return affection;
        }
        if (isPlotReadyToHarvest(state, nearestPlot, cropsById)) {
            return 'harvest';
        }
        if (crop.fruitTree || !isCropInSeason(crop, state.day)) {
            return affection;
        }
        return plot.wateredDay === state.day ? affection : 'water';
    }

    function plantSeed(state, plotIndex, cropId, cropsById) {
        const plot = state.plots[plotIndex];
        const crop = cropsById[cropId];
        if (!plot || !crop || !ALL_PLOT_POSITIONS[plotIndex]) {
            return { ok: false, code: 'invalid-target' };
        }
        if (Array.isArray(state.sprinklers) && state.sprinklers.some((sprinkler) => sprinkler.plotIndex === plotIndex)) {
            return { ok: false, code: 'occupied' };
        }
        if (!isFarmPlotUnlocked(state, plotIndex)) {
            return { ok: false, code: 'locked' };
        }
        const position = ALL_PLOT_POSITIONS[plotIndex];
        if (crop.greenhouseOnly && (position.location !== 'greenhouse' || state.location !== 'greenhouse')) {
            return { ok: false, code: 'greenhouse-only' };
        }
        if (!isCropInSeason(crop, state.day)) {
            return { ok: false, code: 'out-of-season', crop, season: getSeasonForDay(state.day) };
        }
        if (plot.cropId) {
            return { ok: false, code: 'occupied' };
        }
        if (plot.weed) {
            return { ok: false, code: 'weeds' };
        }

        const seedId = crop.seed.id;
        if ((state.inventory[seedId] || 0) < 1) {
            return { ok: false, code: 'no-seeds' };
        }
        if (!hasToolDurability(state, 'hoe')) {
            return { ok: false, code: 'tool-broken', toolId: 'hoe' };
        }

        consumeToolDurability(state, 'hoe');
        state.inventory[seedId] -= 1;
        plot.cropId = cropId;
        plot.growthHours = 0;
        if (crop.fruitTree) {
            plot.fruitTreeDays = 0;
            plot.fruitTreeHarvested = false;
        } else {
            delete plot.fruitTreeDays;
            delete plot.fruitTreeHarvested;
        }
        plot.wateredDay = plot.wateredDay === state.day ? state.day : -1;
        plot.wateringStreak = 0;
        plot.lastWateredDay = -1;
        const rotationHistory = normalizeRotationHistory(plot.rotationHistory, new Set(Object.keys(cropsById)));
        plot.rotationHistory = [...rotationHistory, cropId].slice(-3);
        plot.rotationYieldRemainder = normalizeRotationYieldRemainder(plot.rotationYieldRemainder);
        discoverCrop(state, cropId);
        return { ok: true, code: 'planted', crop, newlyUnlockedAchievements: updateAchievements(state) };
    }

    function removeWeed(state, plotIndex, cropsById, random = Math.random) {
        if (!state || typeof state !== 'object' || !Array.isArray(state.plots)) {
            return { ok: false, code: 'invalid-state' };
        }
        const plot = state.plots[plotIndex];
        if (!plot || !ALL_PLOT_POSITIONS[plotIndex]) {
            return { ok: false, code: 'invalid-target' };
        }
        if (!isFarmPlotUnlocked(state, plotIndex)) {
            return { ok: false, code: 'locked' };
        }
        if (plot.cropId) {
            return { ok: false, code: 'occupied' };
        }
        if (!plot.weed) {
            return { ok: false, code: 'no-weeds' };
        }
        if (!hasToolDurability(state, 'hoe')) {
            return { ok: false, code: 'tool-broken', toolId: 'hoe' };
        }

        consumeToolDurability(state, 'hoe');
        plot.weed = false;
        let seedId = null;
        const seedCrops = Object.values(cropsById || {}).filter((crop) => crop && crop.seed && !crop.greenhouseOnly);
        const dropRoll = typeof random === 'function' ? random() : 1;
        if (Number.isFinite(dropRoll) && dropRoll >= 0 && dropRoll < WEED_SEED_DROP_CHANCE && seedCrops.length > 0) {
            const seedRoll = typeof random === 'function' ? random() : 0;
            const seedIndex = Number.isFinite(seedRoll)
                ? Math.max(0, Math.min(seedCrops.length - 1, Math.floor(seedRoll * seedCrops.length)))
                : 0;
            seedId = seedCrops[seedIndex].seed.id;
            state.inventory[seedId] = (state.inventory[seedId] || 0) + 1;
        }
        return { ok: true, code: 'removed', seedId };
    }

    function selectSeed(state, cropId, cropsById) {
        const crop = cropsById[cropId];
        if (!crop) {
            return { ok: false, code: 'invalid-target' };
        }
        if (crop.greenhouseOnly && (!state.greenhouseBuilt || state.location !== 'greenhouse')) {
            return { ok: false, code: 'greenhouse-only', crop };
        }
        if ((state.inventory[crop.seed.id] || 0) < 1) {
            return { ok: false, code: 'no-seeds', crop };
        }

        state.selectedSeed = cropId;
        return { ok: true, code: 'selected', crop };
    }

    function waterPlot(state, plotIndex, cropsById) {
        const plot = state.plots[plotIndex];
        const crop = plot && cropsById[plot.cropId];
        if (plot && !isFarmPlotUnlocked(state, plotIndex)) {
            return { ok: false, code: 'locked' };
        }
        if (!plot || !crop) {
            return { ok: false, code: 'empty' };
        }
        if (isPlotReadyToHarvest(state, plotIndex, cropsById)) {
            return { ok: false, code: 'ready' };
        }
        if (crop.fruitTree) {
            return { ok: false, code: 'not-waterable' };
        }
        if (!isCropInSeason(crop, state.day)) {
            return { ok: false, code: 'out-of-season', crop, season: getSeasonForDay(state.day) };
        }
        if (plot.wateredDay === state.day) {
            return { ok: false, code: 'already-watered' };
        }

        const position = ALL_PLOT_POSITIONS[plotIndex];
        const candidateIndices = state.toolUpgrades && state.toolUpgrades.wateringCan > 0
            ? state.plots.map((_, index) => index).filter((index) => {
                const candidate = ALL_PLOT_POSITIONS[index];
                return candidate && candidate.location === position.location && isFarmPlotUnlocked(state, index) &&
                    Math.abs(candidate.x - position.x) <= 50 && Math.abs(candidate.y - position.y) <= 50;
            })
            : state.upgrades && state.upgrades.wateringCan
                ? state.plots.map((_, index) => index).filter((index) => {
                const candidate = ALL_PLOT_POSITIONS[index];
                if (!candidate || candidate.location !== position.location || !isFarmPlotUnlocked(state, index)) {
                    return false;
                }
                const candidatePlot = state.plots[index];
                const candidateCrop = candidatePlot && cropsById[candidatePlot.cropId];
                if (!candidateCrop || !isCropInSeason(candidateCrop, state.day)) {
                    return false;
                }
                const sameRow = candidate.y === position.y && Math.abs(candidate.x - position.x) <= 50;
                const sameColumn = candidate.x === position.x && Math.abs(candidate.y - position.y) <= 50;
                return sameRow || sameColumn;
            })
            : [plotIndex];
        const plotsToWater = candidateIndices.filter((index) => {
            const candidatePlot = state.plots[index];
            const candidateCrop = candidatePlot && cropsById[candidatePlot.cropId];
            return candidateCrop && !candidateCrop.fruitTree && candidatePlot.wateredDay !== state.day &&
                !isPlotReadyToHarvest(state, index, cropsById);
        });
        const tank = state.rainwaterTank;
        const usesTankWater = Boolean(tank && tank.built && state.weather !== 'rainy');
        if (usesTankWater && tank.water < plotsToWater.length) {
            return { ok: false, code: 'no-water', crop };
        }
        if (!hasToolDurability(state, 'wateringCan')) {
            return { ok: false, code: 'tool-broken', toolId: 'wateringCan' };
        }
        if (usesTankWater) {
            tank.water -= plotsToWater.length;
        }
        for (const index of plotsToWater) {
            const candidatePlot = state.plots[index];
            candidatePlot.wateredDay = state.day;
            notePlotWatered(candidatePlot, state.day);
        }
        consumeToolDurability(state, 'wateringCan');
        return { ok: true, code: 'watered', crop, wateredCount: plotsToWater.length };
    }

    function getRainwaterTankProgress(state) {
        const tank = state && state.rainwaterTank;
        const built = Boolean(tank && tank.built === true);
        const water = built && Number.isFinite(tank.water)
            ? Math.max(0, Math.min(RAINWATER_TANK_CAPACITY, Math.floor(tank.water)))
            : 0;
        return {
            built,
            water,
            capacity: RAINWATER_TANK_CAPACITY,
            cost: RAINWATER_TANK_COST,
            canBuild: Boolean(state && state.location === 'farm' && !built && state.coins >= RAINWATER_TANK_COST)
        };
    }

    function collectRainwater(state) {
        const tank = state && state.rainwaterTank;
        if (!tank || !tank.built || state.weather !== 'rainy' || tank.lastCollectedDay === state.day) {
            return { amount: 0, water: getRainwaterTankProgress(state).water };
        }
        const currentWater = Number.isFinite(tank.water)
            ? Math.max(0, Math.min(RAINWATER_TANK_CAPACITY, Math.floor(tank.water)))
            : 0;
        const amount = Math.min(RAINWATER_PER_RAINY_DAY, RAINWATER_TANK_CAPACITY - currentWater);
        tank.water = currentWater + amount;
        tank.lastCollectedDay = state.day;
        return { amount, water: tank.water };
    }

    function buildRainwaterTank(state) {
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (state.rainwaterTank && state.rainwaterTank.built) {
            return { ok: false, code: 'already-built' };
        }
        if (state.coins < RAINWATER_TANK_COST) {
            return { ok: false, code: 'not-enough-coins', cost: RAINWATER_TANK_COST };
        }

        recordCoinChange(state, -RAINWATER_TANK_COST, 'Construcción del depósito de lluvia');
        state.rainwaterTank = { built: true, water: 0, lastCollectedDay: null };
        const collection = collectRainwater(state);
        return { ok: true, code: 'built', cost: RAINWATER_TANK_COST, ...collection };
    }

    function getStreamBridgeBlockers(state) {
        if (!state || state.location !== 'meadow') {
            return [];
        }
        const builtBridges = new Set(Array.isArray(state.streamBridges) ? state.streamBridges : []);
        return STREAM_BANK_BLOCKERS.concat(STREAM_BRIDGES
            .filter((bridge) => !builtBridges.has(bridge.id))
            .map((bridge) => ({ x: bridge.x, y: bridge.y, w: bridge.width, h: bridge.height })));
    }

    function buildStreamBridge(state, bridgeId) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            !state.player || !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y)) {
            return { ok: false, code: 'invalid-state' };
        }
        const bridge = STREAM_BRIDGES.find((item) => item.id === bridgeId);
        if (!bridge) {
            return { ok: false, code: 'invalid-bridge' };
        }
        if (state.location !== 'meadow') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!Array.isArray(state.streamBridges)) {
            state.streamBridges = [];
        }
        if (state.streamBridges.includes(bridge.id)) {
            return { ok: false, code: 'already-built', bridge };
        }
        if (Math.hypot(state.player.x + 16 - bridge.approachX, state.player.y + 24 - bridge.approachY) >=
            bridge.interactionRadius) {
            return { ok: false, code: 'too-far', bridge };
        }
        const missingMaterials = Object.entries(bridge.materials)
            .map(([itemId, quantity]) => ({
                itemId,
                quantity,
                available: Number.isFinite(state.inventory[itemId]) ? Math.max(0, Math.floor(state.inventory[itemId])) : 0
            }))
            .filter((material) => material.available < material.quantity);
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', bridge, missingMaterials };
        }

        for (const [itemId, quantity] of Object.entries(bridge.materials)) {
            state.inventory[itemId] = Math.max(0, Math.floor(state.inventory[itemId])) - quantity;
        }
        state.streamBridges.push(bridge.id);
        return { ok: true, code: 'built', bridge };
    }

    function craftSprinkler(state) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const missingMaterials = Object.entries(SPRINKLER_DEFINITION.materials)
            .map(([itemId, quantity]) => ({
                itemId,
                quantity,
                available: Number.isFinite(state.inventory[itemId]) ? Math.max(0, Math.floor(state.inventory[itemId])) : 0
            }))
            .filter((material) => material.available < material.quantity);
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', missingMaterials };
        }

        for (const [itemId, quantity] of Object.entries(SPRINKLER_DEFINITION.materials)) {
            state.inventory[itemId] = Math.max(0, Math.floor(state.inventory[itemId])) - quantity;
        }
        state.inventory[SPRINKLER_DEFINITION.id] = (state.inventory[SPRINKLER_DEFINITION.id] || 0) + 1;
        return { ok: true, code: 'crafted', item: SPRINKLER_DEFINITION, quantity: 1 };
    }

    function craftStonePathTile(state) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const missingMaterials = Object.entries(STONE_PATH_DEFINITION.materials)
            .map(([itemId, quantity]) => ({
                itemId,
                quantity,
                available: Number.isFinite(state.inventory[itemId]) ? Math.max(0, Math.floor(state.inventory[itemId])) : 0
            }))
            .filter((material) => material.available < material.quantity);
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', missingMaterials };
        }

        for (const [itemId, quantity] of Object.entries(STONE_PATH_DEFINITION.materials)) {
            state.inventory[itemId] = Math.max(0, Math.floor(state.inventory[itemId])) - quantity;
        }
        state.inventory[STONE_PATH_DEFINITION.inventoryId] =
            (state.inventory[STONE_PATH_DEFINITION.inventoryId] || 0) + 1;
        return { ok: true, code: 'crafted', item: STONE_PATH_DEFINITION, quantity: 1 };
    }

    function craftDecoration(state, decorationId) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const decoration = DECORATION_DEFINITIONS.find((item) => item.id === decorationId);
        if (!decoration || !decoration.materials) {
            return { ok: false, code: 'invalid-decoration' };
        }
        const missingMaterials = Object.entries(decoration.materials)
            .map(([itemId, quantity]) => ({
                itemId,
                quantity,
                available: Number.isFinite(state.inventory[itemId]) ? Math.max(0, Math.floor(state.inventory[itemId])) : 0
            }))
            .filter((material) => material.available < material.quantity);
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', missingMaterials };
        }

        for (const [itemId, quantity] of Object.entries(decoration.materials)) {
            state.inventory[itemId] = Math.max(0, Math.floor(state.inventory[itemId])) - quantity;
        }
        state.inventory[decoration.inventoryId] = (state.inventory[decoration.inventoryId] || 0) + 1;
        return { ok: true, code: 'crafted', item: decoration, decoration, quantity: 1 };
    }

    function craftScarecrow(state) {
        return craftDecoration(state, 'espantapajaros');
    }

    function placeSprinkler(state, plotIndex) {
        if (!state || typeof state !== 'object' || !state.inventory || !Array.isArray(state.plots)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!Number.isInteger(plotIndex) || plotIndex < 0 || plotIndex >= ALL_PLOT_POSITIONS.length) {
            return { ok: false, code: 'invalid-target' };
        }
        const position = ALL_PLOT_POSITIONS[plotIndex];
        const plot = state.plots[plotIndex];
        if (!position || position.location !== 'farm' || !plot) {
            return { ok: false, code: 'invalid-target' };
        }
        if (!isFarmPlotUnlocked(state, plotIndex)) {
            return { ok: false, code: 'locked' };
        }
        if (!Array.isArray(state.sprinklers)) {
            state.sprinklers = [];
        }
        if (state.sprinklers.some((sprinkler) => sprinkler.plotIndex === plotIndex)) {
            return { ok: false, code: 'already-placed' };
        }
        if (plot.cropId) {
            return { ok: false, code: 'occupied' };
        }
        if (plot.weed) {
            return { ok: false, code: 'weeds' };
        }
        const sprinklerCount = Number.isFinite(state.inventory[SPRINKLER_DEFINITION.id])
            ? Math.max(0, Math.floor(state.inventory[SPRINKLER_DEFINITION.id]))
            : 0;
        if (sprinklerCount < 1) {
            return { ok: false, code: 'no-sprinkler' };
        }
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - (position.x + 16), player.y + 24 - (position.y + 16)) >= 43) {
            return { ok: false, code: 'too-far' };
        }

        state.inventory[SPRINKLER_DEFINITION.id] = sprinklerCount - 1;
        state.sprinklers.push({ plotIndex });
        return { ok: true, code: 'placed', plotIndex };
    }

    function getSprinklerCoveredPlotIndices(state, sprinklerPlotIndex) {
        const sprinklerPosition = ALL_PLOT_POSITIONS[sprinklerPlotIndex];
        if (!sprinklerPosition || sprinklerPosition.location !== 'farm') {
            return [];
        }
        return state.plots.map((_, index) => index).filter((index) => {
            if (index === sprinklerPlotIndex || !isFarmPlotUnlocked(state, index)) {
                return false;
            }
            const position = ALL_PLOT_POSITIONS[index];
            if (!position || position.location !== 'farm') {
                return false;
            }
            const sameRow = position.y === sprinklerPosition.y && Math.abs(position.x - sprinklerPosition.x) <= 50;
            const sameColumn = position.x === sprinklerPosition.x && Math.abs(position.y - sprinklerPosition.y) <= 50;
            return sameRow || sameColumn;
        });
    }

    function getSprinklerPlacementPreviewPlotIndices(state, sprinklerPlotIndex) {
        if (!state || typeof state !== 'object' || state.location !== 'farm' ||
            !state.inventory || typeof state.inventory !== 'object' || !Array.isArray(state.plots) ||
            !Number.isInteger(sprinklerPlotIndex) || sprinklerPlotIndex < 0 ||
            sprinklerPlotIndex >= ALL_PLOT_POSITIONS.length) {
            return [];
        }
        const position = ALL_PLOT_POSITIONS[sprinklerPlotIndex];
        const plot = state.plots[sprinklerPlotIndex];
        const player = state.player;
        const sprinklerCount = Number.isFinite(state.inventory[SPRINKLER_DEFINITION.id])
            ? Math.max(0, Math.floor(state.inventory[SPRINKLER_DEFINITION.id]))
            : 0;
        if (!position || position.location !== 'farm' || !plot || !isFarmPlotUnlocked(state, sprinklerPlotIndex) ||
            plot.cropId || plot.weed || (Array.isArray(state.sprinklers) &&
                state.sprinklers.some((sprinkler) => sprinkler.plotIndex === sprinklerPlotIndex)) ||
            sprinklerCount < 1 || !player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - (position.x + 16), player.y + 24 - (position.y + 16)) >= 43) {
            return [];
        }
        return getSprinklerCoveredPlotIndices(state, sprinklerPlotIndex);
    }

    function applySprinklers(state, cropsById) {
        let wateredCount = 0;
        const tank = state.rainwaterTank;
        const usesTankWater = Boolean(tank && tank.built && state.weather !== 'rainy');
        for (const sprinkler of Array.isArray(state.sprinklers) ? state.sprinklers : []) {
            for (const index of getSprinklerCoveredPlotIndices(state, sprinkler.plotIndex)) {
                const plot = state.plots[index];
                const crop = plot && cropsById[plot.cropId];
                if (!plot || plot.wateredDay === state.day ||
                    (crop && (crop.fruitTree || !isCropInSeason(crop, state.day)))) {
                    continue;
                }
                if (usesTankWater && tank.water < 1) {
                    return wateredCount;
                }
                if (usesTankWater) {
                    tank.water -= 1;
                }
                plot.wateredDay = state.day;
                if (crop && !isPlotReadyToHarvest(state, index, cropsById)) {
                    notePlotWatered(plot, state.day);
                }
                wateredCount += 1;
            }
        }
        return wateredCount;
    }

    function applyCompost(state, plotIndex, cropsById) {
        if (!Number.isInteger(plotIndex) || plotIndex < 0 || plotIndex >= state.plots.length) {
            return { ok: false, code: 'invalid-target' };
        }
        const plot = state.plots[plotIndex];
        if (plot && !isFarmPlotUnlocked(state, plotIndex)) {
            return { ok: false, code: 'locked' };
        }
        const crop = plot && cropsById[plot.cropId];
        if (!plot || !crop) {
            return { ok: false, code: 'empty' };
        }
        if (crop.fruitTree) {
            return { ok: false, code: 'not-applicable' };
        }
        if (isPlotReadyToHarvest(state, plotIndex, cropsById)) {
            return { ok: false, code: 'ready', crop };
        }
        if (!isCropInSeason(crop, state.day)) {
            return { ok: false, code: 'out-of-season', crop, season: getSeasonForDay(state.day) };
        }
        if ((state.inventory.compost || 0) < 1) {
            return { ok: false, code: 'no-compost' };
        }

        const maxGrowthHours = crop.growth.hours +
            (hasAdjacentWeed(state, plotIndex) ? WEED_GROWTH_DELAY_HOURS : 0);
        const growthHours = Number.isFinite(plot.growthHours)
            ? Math.max(0, Math.min(maxGrowthHours, plot.growthHours))
            : 0;
        const hoursApplied = Math.min(COMPOST_GROWTH_HOURS, maxGrowthHours - growthHours);
        plot.growthHours = growthHours + hoursApplied;
        state.inventory.compost -= 1;
        return { ok: true, code: 'composted', crop, hoursApplied };
    }

    function getRotationYieldForecast(plot, crop, cropsById, farmSpecializationId) {
        const rotationHistory = normalizeRotationHistory(plot.rotationHistory, new Set(Object.keys(cropsById)));
        const recentPlantings = rotationHistory.slice(-3);
        const soilTired = recentPlantings.length === 3 && recentPlantings.every((cropId) => cropId === crop.id);
        const previousCrop = cropsById[rotationHistory[rotationHistory.length - 2]];
        const familyAlternated = previousCrop && previousCrop.category !== crop.category;
        const effect = soilTired ? 'tired' : familyAlternated ? 'alternating' : 'steady';
        const yieldMultiplier = soilTired ? 0.75 : familyAlternated ? 1.1 : 1;
        const baseYield = crop.growth.yield + (farmSpecializationId === 'horticultura' ? 1 : 0);
        const exactYield = baseYield * yieldMultiplier + normalizeRotationYieldRemainder(plot.rotationYieldRemainder);
        const quantity = Math.floor(exactYield + 1e-9);

        return {
            rotationHistory,
            effect,
            yieldMultiplier,
            quantity,
            remainder: Math.round((exactYield - quantity) * 1000000) / 1000000
        };
    }

    function harvestPlot(state, plotIndex, cropsById) {
        const plot = state.plots[plotIndex];
        if (plot && !isFarmPlotUnlocked(state, plotIndex)) {
            return { ok: false, code: 'locked' };
        }
        const crop = plot && cropsById[plot.cropId];
        if (!plot || !crop) {
            return { ok: false, code: 'empty' };
        }
        if (!isPlotReadyToHarvest(state, plotIndex, cropsById)) {
            return { ok: false, code: 'not-ready', crop };
        }

        const rotationForecast = getRotationYieldForecast(plot, crop, cropsById, state.farmSpecializationId);
        const { rotationHistory, quantity, remainder: rotationYieldRemainder } = rotationForecast;
        const quality = getHarvestQuality(state, plotIndex, plot);
        const goldenQuantity = quantity > 0 && rollGoldenHarvest(state) ? 1 : 0;
        const qualityCounts = ensureCropQualityInventory(state, crop.product.id);
        state.dailyHarvestYield = (Number.isFinite(state.dailyHarvestYield)
            ? Math.max(0, Math.floor(state.dailyHarvestYield))
            : 0) + quantity;
        state.inventory[crop.product.id] = (state.inventory[crop.product.id] || 0) + quantity;
        qualityCounts[quality.id] += quantity - goldenQuantity;
        qualityCounts.dorada += goldenQuantity;
        discoverCrop(state, crop.id);
        incrementAchievementStat(state, 'harvests');
        recordDayActivity(state, 'harvestedProducts', quantity);
        recordFarmStatistic(state, 'harvests', quantity);
        plot.rotationHistory = rotationHistory;
        plot.rotationYieldRemainder = rotationYieldRemainder;
        if (crop.fruitTree) {
            plot.growthHours = 0;
            plot.fruitTreeDays = 0;
            plot.fruitTreeHarvested = true;
            plot.wateredDay = -1;
            plot.wateringStreak = 0;
            plot.lastWateredDay = -1;
        } else if (crop.growth.regrow_hours === null || crop.growth.regrow_hours === undefined) {
            state.plots[plotIndex] = emptyPlot(rotationHistory, rotationYieldRemainder, plot.name);
        } else {
            plot.growthHours = Math.max(0, crop.growth.hours - crop.growth.regrow_hours);
            plot.wateredDay = -1;
        }
        return { ok: true, code: 'harvested', crop, quantity, quality, goldenQuantity, newlyUnlockedAchievements: updateAchievements(state) };
    }

    function buySeed(state, crop, quantity) {
        if (crop && crop.greenhouseOnly && !state.greenhouseBuilt) {
            return { ok: false, code: 'greenhouse-locked', crop };
        }
        const amount = Math.max(1, Math.floor(quantity || 1));
        const cost = getSeedPrice(state, crop, amount);
        if (state.coins < cost) {
            return { ok: false, code: 'not-enough-coins', cost };
        }

        recordCoinChange(state, -cost, 'Compra de semillas en la tienda');
        state.inventory[crop.seed.id] = (state.inventory[crop.seed.id] || 0) + amount;
        return { ok: true, code: 'bought', cost, quantity: amount };
    }

    function isNearSeedMailbox(state) {
        const player = state && state.player;
        return state && state.location === 'farm' && player && Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - FARM_MAILBOX_POSITION.centerX,
                player.y + 24 - FARM_MAILBOX_POSITION.centerY) < FARM_MAILBOX_POSITION.interactionRadius;
    }

    function orderSeedsByMail(state, cropId, crops) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            !Number.isInteger(state.day) || state.day < 1) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearSeedMailbox(state)) {
            return { ok: false, code: 'too-far' };
        }
        const crop = getCropDefinitions(crops).find((item) => item.id === cropId);
        if (!crop || !crop.seed || !Number.isFinite(crop.seed.buy) || crop.seed.buy < 1) {
            return { ok: false, code: 'invalid-crop' };
        }
        if (crop.greenhouseOnly && !state.greenhouseBuilt) {
            return { ok: false, code: 'greenhouse-locked', crop };
        }
        const cost = getSeedPrice(state, crop, SEED_ORDER_PACKAGE_SIZE);
        if (!Number.isFinite(state.coins) || state.coins < cost) {
            return { ok: false, code: 'not-enough-coins', cost, crop };
        }

        if (!Array.isArray(state.seedOrders)) {
            state.seedOrders = [];
        }
        const order = {
            cropId: crop.id,
            quantity: SEED_ORDER_PACKAGE_SIZE,
            placedDay: state.day,
            deliveryDay: state.day + SEED_ORDER_DELIVERY_DAYS
        };
        recordCoinChange(state, -cost, 'Pedido de semillas por correo');
        state.seedOrders.push(order);
        return { ok: true, code: 'ordered', crop, cost, order };
    }

    function normalizeSeedOrders(rawOrders, day, crops) {
        if (!Array.isArray(rawOrders)) {
            return [];
        }
        const cropIds = new Set(crops.map((crop) => crop.id));
        return rawOrders.filter((order) => order && typeof order === 'object' && !Array.isArray(order) &&
            cropIds.has(order.cropId) && Number.isInteger(order.placedDay) && order.placedDay > 0 &&
            order.placedDay <= day && order.quantity === SEED_ORDER_PACKAGE_SIZE &&
            Number.isInteger(order.deliveryDay) && order.deliveryDay === order.placedDay + SEED_ORDER_DELIVERY_DAYS &&
            order.deliveryDay > day)
            .map((order) => ({
                cropId: order.cropId,
                quantity: SEED_ORDER_PACKAGE_SIZE,
                placedDay: order.placedDay,
                deliveryDay: order.deliveryDay
            }));
    }

    function deliverSeedOrders(state, day, cropsById) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            !Array.isArray(state.seedOrders) || !Number.isInteger(day)) {
            return [];
        }
        const pending = [];
        const events = [];
        for (const order of state.seedOrders) {
            const crop = cropsById && cropsById[order && order.cropId];
            if (!crop || !crop.seed || order.quantity !== SEED_ORDER_PACKAGE_SIZE ||
                !Number.isInteger(order.deliveryDay)) {
                continue;
            }
            if (order.deliveryDay > day) {
                pending.push(order);
                continue;
            }
            state.inventory[crop.seed.id] = (Number.isFinite(state.inventory[crop.seed.id])
                ? Math.max(0, Math.floor(state.inventory[crop.seed.id]))
                : 0) + order.quantity;
            events.push({
                type: 'seed-order-delivered',
                cropId: crop.id,
                cropName: crop.name,
                quantity: order.quantity
            });
        }
        state.seedOrders = pending;
        return events;
    }

    function buyTravelingMerchantProduct(state, itemId, crops) {
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const visit = getTravelingMerchantVisit(state.day, crops);
        if (!visit) {
            return { ok: false, code: 'not-visiting' };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location' };
        }
        const player = state.player;
        const stall = VILLAGE_TRAVELING_MERCHANT_STALL;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - stall.centerX, player.y + 24 - stall.centerY) >= stall.interactionRadius) {
            return { ok: false, code: 'too-far' };
        }
        const product = visit.products.find((item) => item.itemId === itemId);
        if (!product) {
            return { ok: false, code: 'invalid-product' };
        }
        if (!Array.isArray(state.travelingMerchantPurchases)) {
            state.travelingMerchantPurchases = [];
        }
        if (state.travelingMerchantPurchases.includes(product.itemId)) {
            return { ok: false, code: 'already-purchased', product };
        }
        if (state.coins < product.price) {
            return { ok: false, code: 'not-enough-coins', product, cost: product.price };
        }

        recordCoinChange(state, -product.price, `Compra al mercader: ${product.name}`);
        state.inventory[product.itemId] = (state.inventory[product.itemId] || 0) + 1;
        state.travelingMerchantPurchases.push(product.itemId);
        return { ok: true, code: 'bought', product, cost: product.price, remainingStock: 0 };
    }

    function getFarmMonumentProgress(state) {
        const stage = Number.isInteger(state && state.farmMonumentStage)
            ? Math.max(0, Math.min(FARM_MONUMENT_STAGES.length, state.farmMonumentStage))
            : 0;
        const nextStage = FARM_MONUMENT_STAGES[stage] || null;
        const inventory = state && state.inventory || {};
        const missingMaterials = nextStage
            ? Object.entries(nextStage.materials)
                .filter(([itemId, quantity]) => (inventory[itemId] || 0) < quantity)
                .map(([itemId, quantity]) => ({ itemId, quantity, available: inventory[itemId] || 0 }))
            : [];
        const bonusPercent = stage > 0 ? FARM_MONUMENT_STAGES[stage - 1].bonusPercent : 0;
        return {
            stage,
            maxStage: FARM_MONUMENT_STAGES.length,
            bonusPercent,
            nextStage,
            missingMaterials,
            canBuild: Boolean(nextStage && state && state.location === 'farm' &&
                state.coins >= nextStage.cost && missingMaterials.length === 0)
        };
    }

    function getSeedPrice(state, crop, quantity) {
        const amount = Math.max(1, Math.floor(quantity || 1));
        const discountPercent = getFarmMonumentProgress(state).bonusPercent;
        return Math.max(1, Math.floor(crop.seed.buy * amount * (100 - discountPercent) / 100));
    }

    function upgradeFarmMonument(state) {
        if (!state || state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        const progress = getFarmMonumentProgress(state);
        const nextStage = progress.nextStage;
        if (!nextStage) {
            return { ok: false, code: 'max-stage' };
        }
        if (state.coins < nextStage.cost) {
            return { ok: false, code: 'not-enough-coins', cost: nextStage.cost };
        }
        if (progress.missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', missingMaterials: progress.missingMaterials };
        }

        recordCoinChange(state, -nextStage.cost, `Etapa ${nextStage.stage} del monumento de la granja`);
        for (const [itemId, quantity] of Object.entries(nextStage.materials)) {
            state.inventory[itemId] -= quantity;
        }
        state.farmMonumentStage = nextStage.stage;
        return {
            ok: true,
            code: 'built',
            stage: nextStage.stage,
            bonusPercent: nextStage.bonusPercent,
            cost: nextStage.cost,
            materials: nextStage.materials
        };
    }

    function buyUpgrade(state, upgradeId) {
        const upgrade = UPGRADE_DEFINITIONS[upgradeId];
        if (!upgrade) {
            return { ok: false, code: 'invalid-upgrade' };
        }
        if (state.upgrades && state.upgrades[upgradeId]) {
            return { ok: false, code: 'already-owned', upgrade };
        }
        if (state.coins < upgrade.cost) {
            return { ok: false, code: 'not-enough-coins', cost: upgrade.cost, upgrade };
        }

        recordCoinChange(state, -upgrade.cost, `Mejora: ${upgrade.name}`);
        state.upgrades = { ...state.upgrades, [upgradeId]: true };
        return { ok: true, code: 'bought', cost: upgrade.cost, upgrade };
    }

    function getToolUpgradeLevel(state, toolId) {
        const level = state && state.toolUpgrades && state.toolUpgrades[toolId];
        return Number.isInteger(level) ? Math.max(0, Math.min(1, level)) : 0;
    }

    function getToolDurability(state, toolId) {
        if (getToolUpgradeLevel(state, toolId) < 1) {
            return null;
        }
        const durability = state && state.toolDurability && state.toolDurability[toolId];
        return Number.isInteger(durability)
            ? Math.max(0, Math.min(TOOL_DURABILITY_MAX, durability))
            : TOOL_DURABILITY_MAX;
    }

    function hasToolDurability(state, toolId) {
        const durability = getToolDurability(state, toolId);
        return durability === null || durability > 0;
    }

    function consumeToolDurability(state, toolId) {
        if (getToolUpgradeLevel(state, toolId) < 1) {
            return;
        }
        if (!state.toolDurability || typeof state.toolDurability !== 'object' || Array.isArray(state.toolDurability)) {
            state.toolDurability = {};
        }
        state.toolDurability[toolId] = Math.max(0, getToolDurability(state, toolId) - 1);
    }

    function getToolUpgradeProgress(state) {
        const inventory = state && state.inventory && typeof state.inventory === 'object' ? state.inventory : {};
        return Object.entries(TOOL_UPGRADE_DEFINITIONS).map(([id, upgrade]) => {
            const missingMaterials = Object.entries(upgrade.materials)
                .filter(([itemId, quantity]) => (Number.isFinite(inventory[itemId]) ? inventory[itemId] : 0) < quantity)
                .map(([itemId, quantity]) => ({
                    itemId,
                    quantity,
                    available: Number.isFinite(inventory[itemId]) ? Math.max(0, Math.floor(inventory[itemId])) : 0
                }));
            const level = getToolUpgradeLevel(state, id);
            const owned = level >= 1;
            const repairMaterials = TOOL_REPAIR_DEFINITIONS[id].materials;
            const missingRepairMaterials = Object.entries(repairMaterials)
                .filter(([itemId, quantity]) => (Number.isFinite(inventory[itemId]) ? inventory[itemId] : 0) < quantity)
                .map(([itemId, quantity]) => ({
                    itemId,
                    quantity,
                    available: Number.isFinite(inventory[itemId]) ? Math.max(0, Math.floor(inventory[itemId])) : 0
                }));
            const durability = getToolDurability(state, id);
            return {
                id,
                ...upgrade,
                level,
                owned,
                missingMaterials,
                canUpgrade: !owned && missingMaterials.length === 0,
                repairMaterials,
                missingRepairMaterials,
                durability,
                maxDurability: TOOL_DURABILITY_MAX,
                canRepair: owned && durability < TOOL_DURABILITY_MAX && missingRepairMaterials.length === 0
            };
        });
    }

    function isAtSmithy(state) {
        const player = state && state.player;
        return state && state.location === 'village' && player && Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - SMITHY_POSITION.x, player.y + 24 - SMITHY_POSITION.y) < SMITHY_INTERACTION_RADIUS;
    }

    function upgradeTool(state, toolId) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const upgrade = TOOL_UPGRADE_DEFINITIONS[toolId];
        if (!upgrade) {
            return { ok: false, code: 'invalid-tool' };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location', upgrade };
        }
        if (!isAtSmithy(state)) {
            return { ok: false, code: 'too-far', upgrade };
        }
        if (getToolUpgradeLevel(state, toolId) >= 1) {
            return { ok: false, code: 'already-owned', upgrade };
        }
        const missingMaterials = Object.entries(upgrade.materials)
            .filter(([itemId, quantity]) => (Number.isFinite(state.inventory[itemId]) ? state.inventory[itemId] : 0) < quantity)
            .map(([itemId, quantity]) => ({
                itemId,
                quantity,
                available: Number.isFinite(state.inventory[itemId]) ? Math.max(0, Math.floor(state.inventory[itemId])) : 0
            }));
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', upgrade, missingMaterials };
        }

        const previousMiningUses = toolId === 'pickaxe' ? getMiningToolUsesRemaining(state) : 0;
        for (const [itemId, quantity] of Object.entries(upgrade.materials)) {
            state.inventory[itemId] = Math.max(0, Math.floor(state.inventory[itemId])) - quantity;
        }
        if (!state.toolUpgrades || typeof state.toolUpgrades !== 'object' || Array.isArray(state.toolUpgrades)) {
            state.toolUpgrades = { pickaxe: 0, hoe: 0, wateringCan: 0 };
        }
        state.toolUpgrades[toolId] = 1;
        if (!state.toolDurability || typeof state.toolDurability !== 'object' || Array.isArray(state.toolDurability)) {
            state.toolDurability = { pickaxe: 0, hoe: 0, wateringCan: 0 };
        }
        state.toolDurability[toolId] = TOOL_DURABILITY_MAX;
        if (toolId === 'pickaxe' && state.miningToolUsesDay === state.day) {
            state.miningToolUsesRemaining = Math.min(getMiningToolLimit(state), previousMiningUses + PICKAXE_UPGRADE_DAILY_USES);
        }
        return { ok: true, code: 'upgraded', upgrade, effect: upgrade.effect };
    }

    function repairTool(state, toolId) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const upgrade = TOOL_UPGRADE_DEFINITIONS[toolId];
        const repair = TOOL_REPAIR_DEFINITIONS[toolId];
        if (!upgrade || !repair) {
            return { ok: false, code: 'invalid-tool' };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location', upgrade };
        }
        if (!isAtSmithy(state)) {
            return { ok: false, code: 'too-far', upgrade };
        }
        if (getToolUpgradeLevel(state, toolId) < 1) {
            return { ok: false, code: 'not-upgraded', upgrade };
        }
        if (getToolDurability(state, toolId) >= TOOL_DURABILITY_MAX) {
            return { ok: false, code: 'full-durability', upgrade };
        }
        const missingMaterials = Object.entries(repair.materials)
            .filter(([itemId, quantity]) => (Number.isFinite(state.inventory[itemId]) ? state.inventory[itemId] : 0) < quantity)
            .map(([itemId, quantity]) => ({
                itemId,
                quantity,
                available: Number.isFinite(state.inventory[itemId]) ? Math.max(0, Math.floor(state.inventory[itemId])) : 0
            }));
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', upgrade, missingMaterials };
        }

        for (const [itemId, quantity] of Object.entries(repair.materials)) {
            state.inventory[itemId] = Math.max(0, Math.floor(state.inventory[itemId])) - quantity;
        }
        state.toolDurability[toolId] = TOOL_DURABILITY_MAX;
        return { ok: true, code: 'repaired', upgrade, materials: repair.materials, durability: TOOL_DURABILITY_MAX };
    }

    function getFarmExpansionProgress(state) {
        const level = Number.isInteger(state && state.farmExpansionLevel)
            ? Math.max(0, Math.min(MAX_FARM_EXPANSION_LEVEL, state.farmExpansionLevel))
            : 0;
        return FARM_EXPANSION_DEFINITIONS.map((expansion) => {
            const missingMaterials = Object.entries(expansion.materials)
                .filter(([itemId, quantity]) => (state.inventory[itemId] || 0) < quantity)
                .map(([itemId, quantity]) => ({
                    itemId,
                    quantity,
                    available: state.inventory[itemId] || 0
                }));
            const owned = level >= expansion.level;
            const available = level === expansion.level - 1;
            return {
                ...expansion,
                owned,
                available,
                missingMaterials,
                canBuy: available && state.coins >= expansion.cost && missingMaterials.length === 0
            };
        });
    }

    function buyFarmExpansion(state, expansionId) {
        const expansion = FARM_EXPANSION_DEFINITIONS.find((item) => item.id === expansionId);
        if (!expansion) {
            return { ok: false, code: 'invalid-expansion' };
        }
        const progress = getFarmExpansionProgress(state).find((item) => item.id === expansionId);
        if (progress.owned) {
            return { ok: false, code: 'already-owned', expansion };
        }
        if (!progress.available) {
            return { ok: false, code: 'locked', expansion };
        }
        if (state.coins < expansion.cost) {
            return { ok: false, code: 'not-enough-coins', cost: expansion.cost, expansion };
        }
        if (progress.missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', expansion, missingMaterials: progress.missingMaterials };
        }

        const relocatedDecorations = getExpansionDecorationLayout(state, expansion);
        if (!relocatedDecorations) {
            return { ok: false, code: 'no-free-space', expansion };
        }
        const relocatedDecorationCount = (state.decorations || []).filter((decoration, index) => {
            const relocated = relocatedDecorations[index];
            return relocated && (decoration.x !== relocated.x || decoration.y !== relocated.y);
        }).length;
        recordCoinChange(state, -expansion.cost, `Ampliación del terreno: ${expansion.name}`);
        for (const [itemId, quantity] of Object.entries(expansion.materials)) {
            state.inventory[itemId] -= quantity;
        }
        state.farmExpansionLevel = expansion.level;
        state.decorations = relocatedDecorations;
        return { ok: true, code: 'bought', cost: expansion.cost, expansion, relocatedDecorationCount };
    }

    function getBeehiveReadyQuantity(beehive, day) {
        if (!beehive || !Number.isInteger(beehive.nextReadyDay) || !Number.isInteger(day) ||
            day < beehive.nextReadyDay) {
            return 0;
        }
        return Math.floor((day - beehive.nextReadyDay) / BEEHIVE_CYCLE_DAYS) + 1;
    }

    function getMeliferaGardenProgress(state, siteId) {
        const site = BEEHIVE_SITES.find((item) => item.id === siteId);
        const cropById = new Map(MELIFEROUS_FLOWER_DEFINITIONS.map((flower) => [flower.id, flower]));
        if (!site || !state || !Array.isArray(state.plots)) {
            return { flowerCount: 0, flowerBonus: 0, flowerNames: [] };
        }

        const flowers = ALL_PLOT_POSITIONS.reduce((found, position, index) => {
            const plot = state.plots[index];
            const flower = plot && cropById.get(plot.cropId);
            if (position.location !== 'farm' || !isFarmPlotUnlocked(state, index) || !flower ||
                !isReadyToHarvest(plot, flower, getEffectiveGrowthHours(state, index, plot)) ||
                Math.hypot(position.x + 17 - (site.x + 16), position.y + 17 - (site.y + 16)) >
                BEEHIVE_POLLINATION_RADIUS) {
                return found;
            }
            found.push(flower);
            return found;
        }, []);
        return {
            flowerCount: flowers.length,
            flowerBonus: Math.min(MELIFEROUS_FLOWER_MAX_BONUS,
                flowers.reduce((total, flower) => total + flower.honeyBonus, 0)),
            flowerNames: [...new Set(flowers.map((flower) => flower.name))]
        };
    }

    function getBeehiveProgress(state) {
        const inventory = state && state.inventory && typeof state.inventory === 'object' ? state.inventory : {};
        const beehives = Array.isArray(state && state.beehives) ? state.beehives : [];
        const knownSites = new Set(BEEHIVE_SITES.map((site) => site.id));
        const beehivesBySite = new Map(beehives
            .filter((beehive) => beehive && knownSites.has(beehive.siteId))
            .map((beehive) => [beehive.siteId, beehive]));
        const nextSite = BEEHIVE_SITES.find((site) => !beehivesBySite.has(site.id));
        const missingMaterials = Object.entries(BEEHIVE_DEFINITION.materials)
            .filter(([itemId, quantity]) => (Number.isFinite(inventory[itemId]) ? inventory[itemId] : 0) < quantity)
            .map(([itemId, quantity]) => ({
                itemId,
                quantity,
                available: Number.isFinite(inventory[itemId]) ? Math.max(0, Math.floor(inventory[itemId])) : 0
            }));
        const coins = Number.isFinite(state && state.coins) ? Math.max(0, Math.floor(state.coins)) : 0;
        const canAfford = coins >= BEEHIVE_DEFINITION.cost && missingMaterials.length === 0;

        return BEEHIVE_SITES.map((site) => {
            const beehive = beehivesBySite.get(site.id) || null;
            const available = Boolean(nextSite && nextSite.id === site.id);
            const garden = beehive
                ? getMeliferaGardenProgress(state, site.id)
                : { flowerCount: 0, flowerBonus: 0, flowerNames: [] };
            const readyCycles = getBeehiveReadyQuantity(beehive, state && state.day);
            return {
                ...site,
                owned: Boolean(beehive),
                available,
                nextReadyDay: beehive ? beehive.nextReadyDay : null,
                readyCycles,
                readyQuantity: readyCycles * (1 + garden.flowerBonus),
                ...garden,
                missingMaterials,
                canBuild: available && canAfford
            };
        });
    }

    function buildBeehive(state) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            !Number.isInteger(state.day) || state.day < 1) {
            return { ok: false, code: 'invalid-state' };
        }
        const site = getBeehiveProgress(state).find((item) => item.available);
        if (!site) {
            return { ok: false, code: 'no-free-sites' };
        }
        if (!Number.isFinite(state.coins) || state.coins < BEEHIVE_DEFINITION.cost) {
            return { ok: false, code: 'not-enough-coins' };
        }
        if (site.missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', missingMaterials: site.missingMaterials };
        }

        recordCoinChange(state, -BEEHIVE_DEFINITION.cost, 'Construcción de colmena');
        for (const [itemId, quantity] of Object.entries(BEEHIVE_DEFINITION.materials)) {
            state.inventory[itemId] -= quantity;
        }
        const beehive = { siteId: site.id, nextReadyDay: state.day + BEEHIVE_CYCLE_DAYS };
        if (!Array.isArray(state.beehives)) {
            state.beehives = [];
        }
        state.beehives.push(beehive);
        return { ok: true, code: 'built', site, beehive };
    }

    function collectHoney(state, siteId) {
        if (!state || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const site = BEEHIVE_SITES.find((item) => item.id === siteId);
        if (!site) {
            return { ok: false, code: 'invalid-site' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        const beehive = (Array.isArray(state.beehives) ? state.beehives : [])
            .find((item) => item && item.siteId === siteId);
        if (!beehive) {
            return { ok: false, code: 'not-built' };
        }
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - (site.x + 16), player.y + 24 - (site.y + 16)) >= BEEHIVE_INTERACTION_RADIUS) {
            return { ok: false, code: 'too-far' };
        }
        const readyCycles = getBeehiveReadyQuantity(beehive, state.day);
        if (readyCycles < 1) {
            return { ok: false, code: 'not-ready', nextReadyDay: beehive.nextReadyDay };
        }

        const garden = getMeliferaGardenProgress(state, siteId);
        const quantity = readyCycles * (1 + garden.flowerBonus);
        state.inventory[HONEY_PRODUCT.id] = (Number.isFinite(state.inventory[HONEY_PRODUCT.id])
            ? Math.max(0, Math.floor(state.inventory[HONEY_PRODUCT.id]))
            : 0) + quantity;
        beehive.nextReadyDay += readyCycles * BEEHIVE_CYCLE_DAYS;
        return {
            ok: true,
            code: 'collected',
            quantity,
            readyCycles,
            flowerBonus: garden.flowerBonus,
            flowerNames: garden.flowerNames,
            product: HONEY_PRODUCT,
            nextReadyDay: beehive.nextReadyDay
        };
    }

    function getFarmSpecializationProgress(state) {
        const selectedId = state && FARM_SPECIALIZATION_DEFINITIONS.some((item) => item.id === state.farmSpecializationId)
            ? state.farmSpecializationId
            : null;
        const inventory = state && state.inventory || {};
        return FARM_SPECIALIZATION_DEFINITIONS.map((specialization) => {
            const missingMaterials = Object.entries(specialization.materials)
                .filter(([itemId, quantity]) => (inventory[itemId] || 0) < quantity)
                .map(([itemId, quantity]) => ({ itemId, quantity, available: inventory[itemId] || 0 }));
            const selected = selectedId === specialization.id;
            return {
                ...specialization,
                selected,
                locked: Boolean(selectedId && !selected),
                missingMaterials,
                canChoose: Boolean(state && !selectedId && state.coins >= specialization.cost && missingMaterials.length === 0)
            };
        });
    }

    function chooseFarmSpecialization(state, specializationId) {
        const specialization = FARM_SPECIALIZATION_DEFINITIONS.find((item) => item.id === specializationId);
        if (!specialization) {
            return { ok: false, code: 'invalid-specialization' };
        }
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.farmSpecializationId) {
            return { ok: false, code: 'already-specialized' };
        }
        const progress = getFarmSpecializationProgress(state).find((item) => item.id === specializationId);
        if (state.coins < specialization.cost) {
            return { ok: false, code: 'not-enough-coins', cost: specialization.cost, specialization };
        }
        if (progress.missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', specialization, missingMaterials: progress.missingMaterials };
        }

        recordCoinChange(state, -specialization.cost, `Especialización agrícola: ${specialization.name}`);
        for (const [itemId, quantity] of Object.entries(specialization.materials)) {
            state.inventory[itemId] -= quantity;
        }
        state.farmSpecializationId = specialization.id;
        return { ok: true, code: 'chosen', specialization };
    }

    function buyDecoration(state, decorationId) {
        const decoration = DECORATION_DEFINITIONS.find((item) => item.id === decorationId);
        if (!decoration) {
            return { ok: false, code: 'invalid-decoration' };
        }
        if (decoration.materials) {
            return { ok: false, code: 'craft-required', decoration };
        }
        if (decoration.id === BIRD_FEEDER_DEFINITION.id &&
            ((state.inventory[decoration.inventoryId] || 0) > 0 ||
                (state.decorations || []).some((item) => item.id === decoration.id))) {
            return { ok: false, code: 'already-owned', decoration };
        }
        if (state.coins < decoration.cost) {
            return { ok: false, code: 'not-enough-coins', cost: decoration.cost, decoration };
        }

        recordCoinChange(state, -decoration.cost, `Compra de decoración: ${decoration.name}`);
        state.inventory[decoration.inventoryId] = (state.inventory[decoration.inventoryId] || 0) + 1;
        return { ok: true, code: 'bought', cost: decoration.cost, decoration };
    }

    function selectDecoration(state, decorationId) {
        const decoration = PLACEABLE_DECORATION_DEFINITIONS.find((item) => item.id === decorationId);
        if (!decoration) {
            return { ok: false, code: 'invalid-decoration' };
        }
        if ((state.inventory[decoration.inventoryId] || 0) < 1) {
            return { ok: false, code: 'no-decoration', decoration };
        }

        state.selectedDecorationId = decoration.id;
        return { ok: true, code: 'selected', decoration };
    }

    function craftNaturalDye(state, dyeId) {
        if (!state || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const recipe = DYE_RECIPE_DEFINITIONS.find((item) => item.id === dyeId);
        if (!recipe) {
            return { ok: false, code: 'invalid-dye' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location', recipe };
        }
        const missingMaterials = Object.entries(recipe.ingredients)
            .map(([itemId, quantity]) => ({ itemId, quantity, available: state.inventory[itemId] || 0 }))
            .filter((material) => material.available < material.quantity);
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', recipe, missingMaterials };
        }

        for (const [itemId, quantity] of Object.entries(recipe.ingredients)) {
            state.inventory[itemId] -= quantity;
        }
        state.inventory[recipe.inventoryId] = (state.inventory[recipe.inventoryId] || 0) + 1;
        return { ok: true, code: 'crafted', recipe, quantity: 1 };
    }

    function applyNaturalDye(state, dyeId, decorationIndex) {
        if (!state || !state.inventory || typeof state.inventory !== 'object' || !Array.isArray(state.decorations)) {
            return { ok: false, code: 'invalid-state' };
        }
        const recipe = DYE_RECIPE_DEFINITIONS.find((item) => item.id === dyeId);
        if (!recipe) {
            return { ok: false, code: 'invalid-dye' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location', recipe };
        }
        if (!Number.isInteger(decorationIndex) || !state.decorations[decorationIndex]) {
            return { ok: false, code: 'invalid-decoration-target' };
        }
        const decoration = state.decorations[decorationIndex];
        const definition = PLACEABLE_DECORATION_DEFINITIONS.find((item) => item.id === decoration.id);
        if (!definition || !definition.tintable) {
            return { ok: false, code: 'incompatible-decoration' };
        }
        if ((state.inventory[recipe.inventoryId] || 0) < 1) {
            return { ok: false, code: 'no-dye', recipe };
        }
        if (decoration.tintId === recipe.id) {
            return { ok: false, code: 'already-dyed', recipe, decoration };
        }

        state.inventory[recipe.inventoryId] -= 1;
        decoration.tintId = recipe.id;
        return { ok: true, code: 'dyed', recipe, decoration };
    }

    function buyHouseFurniture(state, furnitureId) {
        const furniture = HOUSE_FURNITURE_DEFINITIONS.find((item) => item.id === furnitureId);
        if (!furniture) {
            return { ok: false, code: 'invalid-furniture' };
        }
        if (state.coins < furniture.cost) {
            return { ok: false, code: 'not-enough-coins', cost: furniture.cost, furniture };
        }

        recordCoinChange(state, -furniture.cost, `Compra de mueble: ${furniture.name}`);
        state.inventory[furniture.inventoryId] = (state.inventory[furniture.inventoryId] || 0) + 1;
        return { ok: true, code: 'bought', cost: furniture.cost, furniture };
    }

    function selectHouseFurniture(state, furnitureId) {
        const furniture = HOUSE_FURNITURE_DEFINITIONS.find((item) => item.id === furnitureId);
        if (!furniture) {
            return { ok: false, code: 'invalid-furniture' };
        }
        if ((state.inventory[furniture.inventoryId] || 0) < 1) {
            return { ok: false, code: 'no-furniture', furniture };
        }

        state.selectedFurnitureId = furniture.id;
        return { ok: true, code: 'selected', furniture };
    }

    function houseFurniturePositionError(state, position) {
        if (!position || !Number.isInteger(position.x) || !Number.isInteger(position.y) ||
            position.x % WORLD.tile !== 0 || position.y % WORLD.tile !== 0 ||
            position.x < 28 || position.y < 44 || position.x + WORLD.tile > WORLD.width - 28 ||
            position.y + WORLD.tile > WORLD.height - 40) {
            return 'invalid-position';
        }

        const candidate = { x: position.x, y: position.y, w: WORLD.tile, h: WORLD.tile };
        const exitAccess = { x: HOUSE_EXIT.x - 40, y: 288, w: 80, h: 120 };
        const playerBlockers = state.location === 'house' && state.player
            ? [{ x: state.player.x + 8, y: state.player.y + 22, w: 16, h: 9 }]
            : [];
        const obstacles = HOUSE_BLOCKERS.concat(exitAccess, playerBlockers,
            (state.houseFurniture || []).map((item) => ({ ...item, w: WORLD.tile, h: WORLD.tile })));
        return obstacles.some((obstacle) => rectanglesOverlap(candidate, obstacle)) ? 'occupied' : null;
    }

    function isHouseFurniturePositionAvailable(state, position) {
        return houseFurniturePositionError(state, position) === null;
    }

    function placeHouseFurniture(state, furnitureId, position) {
        const furniture = HOUSE_FURNITURE_DEFINITIONS.find((item) => item.id === furnitureId);
        if (!furniture) {
            return { ok: false, code: 'invalid-furniture' };
        }
        if (state.location !== 'house') {
            return { ok: false, code: 'wrong-location' };
        }
        if ((state.inventory[furniture.inventoryId] || 0) < 1) {
            return { ok: false, code: 'no-furniture' };
        }

        const positionError = houseFurniturePositionError(state, position);
        if (positionError) {
            return { ok: false, code: positionError };
        }

        const placed = { id: furniture.id, x: position.x, y: position.y };
        state.inventory[furniture.inventoryId] -= 1;
        state.houseFurniture.push(placed);
        return { ok: true, code: 'placed', furniture, position: placed };
    }

    function rectanglesOverlap(left, right) {
        return left.x < right.x + right.w && left.x + left.w > right.x &&
            left.y < right.y + right.h && left.y + left.h > right.y;
    }

    function isPlayerBlockedBy(x, y, blockers) {
        const feet = { x: x + 8, y: y + 22, w: 16, h: 9 };
        return blockers.some((blocker) => rectanglesOverlap(feet, blocker));
    }

    function decorationPositionError(state, position) {
        if (!position || !Number.isInteger(position.x) || !Number.isInteger(position.y) ||
            position.x % WORLD.tile !== 0 || position.y % WORLD.tile !== 0 ||
            position.x < 0 || position.y < 0 ||
            position.x > WORLD.width - WORLD.tile || position.y > WORLD.height - WORLD.tile) {
            return 'invalid-position';
        }

        const candidate = { x: position.x, y: position.y, w: WORLD.tile, h: WORLD.tile };
        const playerBlockers = state.location === 'farm' && state.player
            ? [{ x: state.player.x + 8, y: state.player.y + 22, w: 16, h: 9 }]
            : [];
        const obstacles = FARM_STATIC_BLOCKERS
            .concat(FARM_STATIC_DECORATIONS.map((item) => ({ ...item, w: WORLD.tile, h: WORLD.tile })))
            .concat(ALL_PLOT_POSITIONS
                .filter((item) => item.location === 'farm' &&
                    (!item.expansionLevel || item.expansionLevel <= (state.farmExpansionLevel || 0)))
                .map((item) => ({ ...item, w: 34, h: 34 })))
            .concat([6, 12, 18].flatMap((hour) => getNpcLayout(hour)
                .filter((npc) => npc.location === 'farm')
                .map((npc) => ({ x: npc.x, y: npc.y, w: WORLD.tile, h: WORLD.tile }))))
            .concat(MAP_EXITS.farm.map((exit) => ({ x: exit.x - 16, y: exit.y - 20, w: 32, h: 20 })))
            .concat(playerBlockers)
            .concat((state.decorations || []).map((item) => ({ ...item, w: WORLD.tile, h: WORLD.tile })));
        return obstacles.some((obstacle) => rectanglesOverlap(candidate, obstacle)) ? 'occupied' : null;
    }

    function findAvailableDecorationPosition(state, preferredPosition) {
        const candidates = [];
        for (let x = 0; x <= WORLD.width - WORLD.tile; x += WORLD.tile) {
            for (let y = 0; y <= WORLD.height - WORLD.tile; y += WORLD.tile) {
                candidates.push({ x, y });
            }
        }
        candidates.sort((left, right) =>
            Math.hypot(left.x - preferredPosition.x, left.y - preferredPosition.y) -
            Math.hypot(right.x - preferredPosition.x, right.y - preferredPosition.y)
        );
        return candidates.find((position) => decorationPositionError(state, position) === null) || null;
    }

    function getExpansionDecorationLayout(state, expansion) {
        const decorations = (state.decorations || []).map((decoration) => ({ ...decoration }));
        const nextState = { ...state, decorations, farmExpansionLevel: expansion.level };
        const newPlots = FARM_EXPANSION_PLOT_POSITIONS
            .filter((position) => position.expansionLevel === expansion.level)
            .map((position) => ({ ...position, w: 34, h: 34 }));

        for (const decoration of decorations) {
            const footprint = { x: decoration.x, y: decoration.y, w: WORLD.tile, h: WORLD.tile };
            if (!newPlots.some((plot) => rectanglesOverlap(footprint, plot))) {
                continue;
            }
            nextState.decorations = decorations.filter((item) => item !== decoration);
            const position = findAvailableDecorationPosition(nextState, decoration);
            if (!position) {
                return null;
            }
            decoration.x = position.x;
            decoration.y = position.y;
            nextState.decorations.push(decoration);
        }
        return decorations;
    }

    function isDecorationPositionAvailable(state, position) {
        return decorationPositionError(state, position) === null;
    }

    function stonePathPositionError(state, position, includePlayer = true) {
        const positionState = includePlayer ? state : { ...state, player: null };
        const positionError = decorationPositionError(positionState, position);
        if (positionError) {
            return positionError;
        }
        const candidate = { x: position.x, y: position.y, w: WORLD.tile, h: WORLD.tile };
        const overlapsFarmPlot = ALL_PLOT_POSITIONS.some((plot) => plot.location === 'farm' &&
            rectanglesOverlap(candidate, { x: plot.x, y: plot.y, w: 34, h: 34 }));
        return overlapsFarmPlot ? 'occupied' : null;
    }

    function placeStonePath(state, position) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!Array.isArray(state.stonePaths)) {
            state.stonePaths = [];
        }
        const positionError = stonePathPositionError(state, position);
        if (positionError) {
            return { ok: false, code: positionError };
        }
        if (state.stonePaths.some((path) => path.x === position.x && path.y === position.y)) {
            return { ok: false, code: 'already-placed' };
        }
        if ((state.inventory[STONE_PATH_DEFINITION.inventoryId] || 0) < 1) {
            return { ok: false, code: 'no-stone-path' };
        }

        const placed = { x: position.x, y: position.y };
        state.inventory[STONE_PATH_DEFINITION.inventoryId] -= 1;
        state.stonePaths.push(placed);
        return { ok: true, code: 'placed', position: placed };
    }

    function getStonePathSpeedMultiplier(state) {
        const player = state && state.player;
        if (!state || state.location !== 'farm' || !player || !Number.isFinite(player.x) ||
            !Number.isFinite(player.y) || !Array.isArray(state.stonePaths)) {
            return 1;
        }
        const tileX = Math.floor((player.x + 16) / WORLD.tile) * WORLD.tile;
        const tileY = Math.floor((player.y + 24) / WORLD.tile) * WORLD.tile;
        return state.stonePaths.some((path) => path && path.x === tileX && path.y === tileY)
            ? STONE_PATH_SPEED_MULTIPLIER
            : 1;
    }

    function isPointInsidePolygon(x, y, polygon) {
        let inside = false;
        for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index, index += 1) {
            const currentPoint = polygon[index];
            const previousPoint = polygon[previous];
            if ((currentPoint.y > y) !== (previousPoint.y > y) &&
                x < (previousPoint.x - currentPoint.x) * (y - currentPoint.y) /
                    (previousPoint.y - currentPoint.y) + currentPoint.x) {
                inside = !inside;
            }
        }
        return inside;
    }

    function getFootstepSurface(state, player = state && state.player) {
        if (!state || !player || !Number.isFinite(player.x) || !Number.isFinite(player.y)) {
            return null;
        }

        const x = player.x + 16;
        const y = player.y + 24;
        if (state.location === 'house' || state.location === 'grandma-house') {
            return 'wood';
        }
        if (state.location === 'farm' && Array.isArray(state.stonePaths)) {
            const tileX = Math.floor(x / WORLD.tile) * WORLD.tile;
            const tileY = Math.floor(y / WORLD.tile) * WORLD.tile;
            if (state.stonePaths.some((path) => path && path.x === tileX && path.y === tileY)) {
                return 'stone';
            }
        }
        if (state.location === 'village' && x >= 298 && x < 466 && y >= 165 && y < 253) {
            return 'stone';
        }
        if (state.location === 'meadow' && isPointInsidePolygon(x, y, MEADOW_RIVER_POLYGON)) {
            return 'water';
        }
        return 'dirt';
    }

    function placeDecoration(state, decorationId, position) {
        const decoration = PLACEABLE_DECORATION_DEFINITIONS.find((item) => item.id === decorationId);
        if (!decoration) {
            return { ok: false, code: 'invalid-decoration' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if ((state.inventory[decoration.inventoryId] || 0) < 1) {
            return { ok: false, code: 'no-decoration' };
        }
        if (decoration.id === BIRD_FEEDER_DEFINITION.id &&
            (state.decorations || []).some((item) => item.id === decoration.id)) {
            return { ok: false, code: 'already-placed' };
        }

        const positionError = decorationPositionError(state, position);
        if (positionError) {
            return { ok: false, code: positionError };
        }

        const placed = {
            id: decoration.id,
            x: position.x,
            y: position.y,
            ...(decoration.id === BIRD_FEEDER_DEFINITION.id ? { feedDay: null } : {}),
            ...(decoration.id === 'farol' ? { fireflies: 0 } : {})
        };
        state.inventory[decoration.inventoryId] -= 1;
        state.decorations.push(placed);
        return { ok: true, code: 'placed', decoration, position: placed };
    }

    function placeFireflyInLantern(state, decorationIndex) {
        if (!state || typeof state !== 'object' || !state.inventory || !Array.isArray(state.decorations)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!Number.isInteger(decorationIndex) || !state.decorations[decorationIndex] ||
            state.decorations[decorationIndex].id !== 'farol') {
            return { ok: false, code: 'invalid-lantern' };
        }
        const lantern = state.decorations[decorationIndex];
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - (lantern.x + 16), player.y + 24 - (lantern.y + 16)) >= 48) {
            return { ok: false, code: 'too-far' };
        }
        const fireflyCount = Number.isFinite(lantern.fireflies)
            ? Math.max(0, Math.min(FIREFLY_LANTERN_CAPACITY, Math.floor(lantern.fireflies)))
            : 0;
        if (fireflyCount >= FIREFLY_LANTERN_CAPACITY) {
            return { ok: false, code: 'lantern-full' };
        }
        if ((state.inventory[FIREFLY_ITEM.id] || 0) < 1) {
            return { ok: false, code: 'no-fireflies' };
        }

        state.inventory[FIREFLY_ITEM.id] -= 1;
        lantern.fireflies = fireflyCount + 1;
        return { ok: true, code: 'placed', lantern, quantity: lantern.fireflies };
    }

    function getScarecrowProtectedPlotIndices(state) {
        if (!state || !Array.isArray(state.decorations)) {
            return [];
        }
        const farmPlots = ALL_PLOT_POSITIONS.map((position, index) => ({ position, index }))
            .filter(({ position, index }) => position.location === 'farm' && isFarmPlotUnlocked(state, index));
        const protectedIndices = new Set();
        for (const scarecrow of state.decorations.filter((item) => item && item.id === 'espantapajaros')) {
            const nearestPlot = farmPlots.map(({ position, index }) => ({
                position,
                index,
                distance: Math.hypot(position.x + 17 - (scarecrow.x + 16), position.y + 17 - (scarecrow.y + 16))
            })).sort((left, right) => left.distance - right.distance)[0];
            if (!nearestPlot || nearestPlot.distance > 80) {
                continue;
            }
            for (const { position, index } of farmPlots) {
                if (Math.abs(position.x - nearestPlot.position.x) <= 50 &&
                    Math.abs(position.y - nearestPlot.position.y) <= 50) {
                    protectedIndices.add(index);
                }
            }
        }
        return [...protectedIndices].sort((left, right) => left - right);
    }

    function resolveCrowAttack(state, cropsById, random = Math.random) {
        if (!state || typeof state !== 'object' || !Array.isArray(state.plots) || !state.inventory) {
            return { ok: false, code: 'invalid-state', events: [] };
        }
        const maturePlotIndices = state.plots.map((plot, index) => {
            const position = ALL_PLOT_POSITIONS[index];
            const crop = plot && cropsById && cropsById[plot.cropId];
            return position && position.location === 'farm' && isFarmPlotUnlocked(state, index) &&
                crop && isReadyToHarvest(plot, crop) ? index : -1;
        }).filter((index) => index >= 0);
        if (maturePlotIndices.length === 0) {
            return { ok: true, code: 'no-mature-crops', events: [] };
        }
        if (random() >= CROW_ATTACK_CHANCE) {
            return { ok: true, code: 'no-attack', events: [] };
        }

        const protectedIndices = new Set(getScarecrowProtectedPlotIndices(state));
        const vulnerablePlotIndices = maturePlotIndices.filter((index) => !protectedIndices.has(index));
        if (vulnerablePlotIndices.length === 0) {
            return {
                ok: true,
                code: 'scared-off',
                events: [{ type: 'crows-scared-off', count: maturePlotIndices.length }]
            };
        }

        const randomIndex = Math.floor(random() * vulnerablePlotIndices.length);
        const plotIndex = vulnerablePlotIndices[Math.max(0, Math.min(vulnerablePlotIndices.length - 1, randomIndex))];
        const plot = state.plots[plotIndex];
        const cropId = plot.cropId;
        state.plots[plotIndex] = emptyPlot(plot.rotationHistory, plot.rotationYieldRemainder, plot.name);
        return {
            ok: true,
            code: 'stolen',
            plotIndex,
            cropId,
            events: [{ type: 'crow-stole-crop', plotIndex, cropId }]
        };
    }

    function catchFish(state, random = Math.random) {
        const player = state.player;
        const nearWater = player && Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - FISHING_SPOT.x, player.y + 24 - FISHING_SPOT.y) < 52;
        if (state.location !== 'meadow' || !nearWater) {
            return { ok: false, code: 'not-at-water' };
        }

        const rareFish = isRainbowActive(state) && random() < RAINBOW_FISH_CHANCE;
        const fish = rareFish
            ? RAINBOW_FISH
            : state.hour >= 6 && state.hour < 12
            ? FISH_DEFINITIONS[0]
            : state.hour >= 12 && state.hour < 18
                ? FISH_DEFINITIONS[1]
                : FISH_DEFINITIONS[2];
        const sizeRoll = Math.max(0, Math.min(0.999999999, Number(random()) || 0));
        const lengthCm = fish.minimumLengthCm + Math.floor(sizeRoll * (fish.maximumLengthCm - fish.minimumLengthCm + 1));
        if (!state.fishRecords || typeof state.fishRecords !== 'object' || Array.isArray(state.fishRecords)) {
            state.fishRecords = {};
        }
        const previousRecord = state.fishRecords[fish.id];
        const isRecord = !Number.isInteger(previousRecord) || lengthCm > previousRecord;
        if (isRecord) {
            state.fishRecords[fish.id] = lengthCm;
        }
        state.inventory[fish.id] = (state.inventory[fish.id] || 0) + 1;
        discoverFish(state, fish.id);
        recordFarmStatistic(state, 'fishCaught', 1);
        return { ok: true, code: 'caught', fish, lengthCm, isRecord, quantity: 1 };
    }

    function emptyCreatureRefuge() {
        return {
            built: false,
            level: 0,
            zone: 'meadow',
            visits: [],
            discoveredSpecies: [],
            discoveredPreferences: []
        };
    }

    function buildCreatureRefuge(state) {
        if (!state || typeof state !== 'object' || !Number.isFinite(state.coins)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.creatureRefuge && state.creatureRefuge.built) {
            return { ok: false, code: 'already-built' };
        }
        if (state.coins < CREATURE_REFUGE_BUILD_COST) {
            return { ok: false, code: 'not-enough-coins', cost: CREATURE_REFUGE_BUILD_COST };
        }
        recordCoinChange(state, -CREATURE_REFUGE_BUILD_COST, 'Construcción del refugio de criaturas');
        state.creatureRefuge = { ...emptyCreatureRefuge(), built: true, level: 1 };
        return { ok: true, code: 'built', cost: CREATURE_REFUGE_BUILD_COST, level: 1 };
    }

    function upgradeCreatureRefuge(state) {
        if (!state || typeof state !== 'object' || !Number.isFinite(state.coins)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!state.creatureRefuge || !state.creatureRefuge.built) {
            return { ok: false, code: 'refuge-not-built' };
        }
        if (state.creatureRefuge.level >= CREATURE_REFUGE_MAX_LEVEL) {
            return { ok: false, code: 'max-level' };
        }
        if (state.coins < CREATURE_REFUGE_UPGRADE_COST) {
            return { ok: false, code: 'not-enough-coins', cost: CREATURE_REFUGE_UPGRADE_COST };
        }
        recordCoinChange(state, -CREATURE_REFUGE_UPGRADE_COST, 'Mejora del refugio de criaturas');
        state.creatureRefuge.level += 1;
        return { ok: true, code: 'upgraded', cost: CREATURE_REFUGE_UPGRADE_COST, level: state.creatureRefuge.level };
    }

    function setCreatureRefugeZone(state, zone) {
        if (!state || typeof state !== 'object' || !state.creatureRefuge) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!Object.hasOwn(CREATURE_REFUGE_ZONES, zone)) {
            return { ok: false, code: 'invalid-zone' };
        }
        if (!Array.isArray(state.exploredLocations) || !state.exploredLocations.includes(zone)) {
            return { ok: false, code: 'zone-not-explored' };
        }
        state.creatureRefuge.zone = zone;
        return { ok: true, code: 'zone-selected', zone };
    }

    function getCreatureRefugeVisit(state, zone = state && state.creatureRefuge && state.creatureRefuge.zone) {
        const refuge = state && state.creatureRefuge;
        if (!refuge || !refuge.built || !Number.isInteger(state.day) || state.day < 1 ||
            !Object.hasOwn(CREATURE_REFUGE_ZONES, zone) ||
            !Array.isArray(state.exploredLocations) || !state.exploredLocations.includes(zone)) {
            return null;
        }
        const previousVisit = (Array.isArray(refuge.visits) ? refuge.visits : [])
            .find((visit) => visit.day === state.day && visit.zone === zone);
        if (previousVisit) {
            const previousSpecies = CREATURE_REFUGE_SPECIES.find((species) => species.id === previousVisit.speciesId);
            return previousSpecies
                ? {
                    ...previousSpecies,
                    speciesId: previousSpecies.id,
                    day: state.day,
                    zone,
                    attended: true,
                    foodId: previousVisit.foodId,
                    rewarded: previousVisit.rewarded
                }
                : null;
        }
        const candidates = CREATURE_REFUGE_SPECIES.filter((species) =>
            species.zone === zone && species.minimumLevel <= refuge.level
        );
        if (candidates.length === 0) {
            return null;
        }
        const zoneIndex = Object.keys(CREATURE_REFUGE_ZONES).indexOf(zone);
        const visitor = candidates[(state.day - 1 + zoneIndex) % candidates.length];
        return { ...visitor, speciesId: visitor.id, day: state.day, zone, attended: false, foodId: null, rewarded: false };
    }

    function careForCreatureRefugeVisitor(state, foodId) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            !Number.isFinite(state.coins) || !Number.isInteger(state.day) || state.day < 1 || !state.creatureRefuge) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!state.creatureRefuge.built) {
            return { ok: false, code: 'refuge-not-built' };
        }
        if (!CREATURE_REFUGE_FOOD_IDS.includes(foodId)) {
            return { ok: false, code: 'invalid-food' };
        }
        const visit = getCreatureRefugeVisit(state);
        if (!visit) {
            return { ok: false, code: 'zone-not-explored' };
        }
        if (visit.attended) {
            return { ok: false, code: 'already-attended' };
        }
        const available = Number.isFinite(state.inventory[foodId])
            ? Math.max(0, Math.floor(state.inventory[foodId]))
            : 0;
        if (available < 1) {
            return { ok: false, code: 'no-food', foodId };
        }
        consumeCropQualityInventory(state, foodId, 1);
        state.inventory[foodId] = available - 1;
        const rewarded = foodId === visit.preferenceItemId;
        const refuge = state.creatureRefuge;
        refuge.visits.push({ day: state.day, zone: visit.zone, speciesId: visit.id, foodId, rewarded });
        if (!refuge.discoveredSpecies.includes(visit.id)) {
            refuge.discoveredSpecies.push(visit.id);
        }
        if (rewarded) {
            if (!refuge.discoveredPreferences.includes(visit.id)) {
                refuge.discoveredPreferences.push(visit.id);
            }
            recordCoinChange(state, visit.rewardCoins, 'Recompensa por cuidar una criatura favorita');
            recordDayActivity(state, 'coinsEarned', visit.rewardCoins);
        }
        return {
            ok: true,
            code: rewarded ? 'rewarded' : 'not-favorite',
            visitor: visit,
            rewarded,
            rewardCoins: rewarded ? visit.rewardCoins : 0,
            preferenceFound: rewarded
        };
    }

    function normalizeCreatureRefuge(rawRefuge, day) {
        const refuge = emptyCreatureRefuge();
        if (!rawRefuge || typeof rawRefuge !== 'object' || Array.isArray(rawRefuge) || rawRefuge.built !== true) {
            return refuge;
        }
        refuge.built = true;
        refuge.level = Number.isInteger(rawRefuge.level)
            ? Math.max(1, Math.min(CREATURE_REFUGE_MAX_LEVEL, rawRefuge.level))
            : 1;
        refuge.zone = Object.hasOwn(CREATURE_REFUGE_ZONES, rawRefuge.zone) ? rawRefuge.zone : 'meadow';
        const speciesById = new Map(CREATURE_REFUGE_SPECIES.map((species) => [species.id, species]));
        refuge.discoveredSpecies = Array.isArray(rawRefuge.discoveredSpecies)
            ? [...new Set(rawRefuge.discoveredSpecies.filter((speciesId) => speciesById.has(speciesId)))]
            : [];
        refuge.discoveredPreferences = Array.isArray(rawRefuge.discoveredPreferences)
            ? [...new Set(rawRefuge.discoveredPreferences.filter((speciesId) => speciesById.has(speciesId)))]
            : [];
        const visitKeys = new Set();
        refuge.visits = (Array.isArray(rawRefuge.visits) ? rawRefuge.visits : []).filter((visit) => {
            if (!visit || typeof visit !== 'object' || !Number.isInteger(visit.day) || visit.day < 1 || visit.day > day ||
                !Object.hasOwn(CREATURE_REFUGE_ZONES, visit.zone) || !CREATURE_REFUGE_FOOD_IDS.includes(visit.foodId)) {
                return false;
            }
            const species = speciesById.get(visit.speciesId);
            const key = `${visit.day}:${visit.zone}`;
            if (!species || species.zone !== visit.zone || visitKeys.has(key)) {
                return false;
            }
            visitKeys.add(key);
            if (!refuge.discoveredSpecies.includes(species.id)) {
                refuge.discoveredSpecies.push(species.id);
            }
            if (visit.rewarded === true && visit.foodId === species.preferenceItemId &&
                !refuge.discoveredPreferences.includes(species.id)) {
                refuge.discoveredPreferences.push(species.id);
            }
            return true;
        }).map((visit) => ({
            day: visit.day,
            zone: visit.zone,
            speciesId: visit.speciesId,
            foodId: visit.foodId,
            rewarded: visit.rewarded === true && visit.foodId === speciesById.get(visit.speciesId).preferenceItemId
        }));
        return refuge;
    }

    function emptyFishPond() {
        return {
            built: false,
            population: {},
            readyDays: {},
            harvest: Object.fromEntries(FISH_DEFINITIONS.map((fish) => [fish.id, 0]))
        };
    }

    function createFarmAnimal(species, index) {
        return {
            id: `${species}-${index + 1}`,
            affinity: 0,
            lastPetDay: null,
            lastFeedDay: null,
            rewardsClaimed: []
        };
    }

    function createFarmAnimalRoster(species, count) {
        return Array.from({ length: count }, (_, index) => createFarmAnimal(species, index));
    }

    function normalizeFarmAnimalRoster(rawAnimals, species, count, day, legacyFedCount = 0) {
        const animals = Array.isArray(rawAnimals) ? rawAnimals : [];
        return Array.from({ length: count }, (_, index) => {
            const rawAnimal = animals[index] && typeof animals[index] === 'object' && !Array.isArray(animals[index])
                ? animals[index]
                : {};
            const affinity = Number.isFinite(rawAnimal.affinity)
                ? Math.max(0, Math.min(ANIMAL_AFFINITY_MAX, Math.floor(rawAnimal.affinity)))
                : 0;
            const animal = createFarmAnimal(species, index);
            animal.affinity = affinity;
            animal.lastPetDay = Number.isInteger(rawAnimal.lastPetDay) && rawAnimal.lastPetDay > 0 &&
                rawAnimal.lastPetDay <= day ? rawAnimal.lastPetDay : null;
            animal.lastFeedDay = Number.isInteger(rawAnimal.lastFeedDay) && rawAnimal.lastFeedDay > 0 &&
                rawAnimal.lastFeedDay <= day ? rawAnimal.lastFeedDay : null;
            animal.rewardsClaimed = ANIMAL_AFFINITY_REWARD_THRESHOLDS.filter((level) => affinity >= level);
            if (!Array.isArray(rawAnimals) && index < legacyFedCount) {
                animal.lastFeedDay = day;
            }
            return animal;
        });
    }

    function getFarmAnimalAffinityLevel(affinity) {
        return Math.min(3, Math.floor(Math.max(0, affinity) / 3) + 1);
    }

    function increaseFarmAnimalAffinity(state, species, animal) {
        const previousAffinity = animal.affinity;
        animal.affinity = Math.min(ANIMAL_AFFINITY_MAX, animal.affinity + 1);
        const reward = ANIMAL_AFFINITY_REWARDS[species]
            .find((entry) => entry.level === animal.affinity && !animal.rewardsClaimed.includes(entry.level));
        if (reward) {
            const itemId = reward.item.id;
            state.inventory[itemId] = (Number.isFinite(state.inventory[itemId])
                ? Math.max(0, Math.floor(state.inventory[itemId]))
                : 0) + 1;
            animal.rewardsClaimed.push(reward.level);
        }
        return {
            affinity: animal.affinity,
            level: getFarmAnimalAffinityLevel(animal.affinity),
            gained: animal.affinity - previousAffinity,
            reward: reward ? { ...reward.item } : null
        };
    }

    function emptyChickenCoop() {
        return {
            built: false,
            capacity: CHICKEN_COOP_CAPACITY,
            chickens: 0,
            animals: [],
            fedToday: 0,
            feedDay: null,
            eggsReady: 0,
            lastEggDay: null,
            incubationReadyDay: null
        };
    }

    function emptyGoatStable() {
        return {
            built: false,
            capacity: GOAT_STABLE_CAPACITY,
            upgradeLevel: 0,
            goats: 0,
            animals: [],
            fedToday: 0,
            feedDay: null,
            milkReady: 0,
            lastMilkDay: null
        };
    }

    function getGoatStableCapacity(upgradeLevel) {
        const level = Number.isInteger(upgradeLevel)
            ? Math.max(0, Math.min(GOAT_STABLE_UPGRADES.length, upgradeLevel))
            : 0;
        return GOAT_STABLE_CAPACITY + GOAT_STABLE_UPGRADES.slice(0, level)
            .reduce((capacity, upgrade) => capacity + upgrade.additionalGoats, 0);
    }

    function isNearFishPond(state) {
        const player = state && state.player;
        return Boolean(player && Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - FISH_POND_SITE.x, player.y + 24 - FISH_POND_SITE.y) < FISH_POND_INTERACTION_RADIUS);
    }

    function buildFishPond(state) {
        if (!state || typeof state !== 'object' || !Number.isFinite(state.coins)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearFishPond(state)) {
            return { ok: false, code: 'too-far' };
        }
        if (state.fishPond && state.fishPond.built) {
            return { ok: false, code: 'already-built' };
        }
        if (state.coins < FISH_POND_COST) {
            return { ok: false, code: 'not-enough-coins', cost: FISH_POND_COST };
        }
        recordCoinChange(state, -FISH_POND_COST, 'Construcción del estanque de peces');
        state.fishPond = { ...emptyFishPond(), built: true };
        return { ok: true, code: 'built', cost: FISH_POND_COST };
    }

    function stockFishInPond(state, fishId) {
        const fish = FISH_DEFINITIONS.find((item) => item.id === fishId);
        if (!fish) {
            return { ok: false, code: 'invalid-fish' };
        }
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearFishPond(state)) {
            return { ok: false, code: 'too-far' };
        }
        if (!state.fishPond || !state.fishPond.built) {
            return { ok: false, code: 'pond-not-built' };
        }
        const available = Number.isFinite(state.inventory[fish.id]) ? Math.max(0, Math.floor(state.inventory[fish.id])) : 0;
        if (available < 1) {
            return { ok: false, code: 'no-fish', fish };
        }
        const population = state.fishPond.population;
        const currentPopulation = Object.values(population).reduce((total, count) => total + count, 0);
        if (currentPopulation >= FISH_POND_CAPACITY) {
            return { ok: false, code: 'pond-full', capacity: FISH_POND_CAPACITY };
        }
        const previousCount = population[fish.id] || 0;
        population[fish.id] = previousCount + 1;
        if (previousCount === 0) {
            state.fishPond.readyDays[fish.id] = state.day + FISH_POND_PRODUCTION_DAYS;
        }
        state.inventory[fish.id] = available - 1;
        return {
            ok: true,
            code: 'stocked',
            fish,
            population: previousCount + 1,
            totalPopulation: currentPopulation + 1,
            nextProductionDay: state.fishPond.readyDays[fish.id]
        };
    }

    function collectFishPondOutput(state, fishId) {
        const fish = FISH_DEFINITIONS.find((item) => item.id === fishId);
        if (!fish) {
            return { ok: false, code: 'invalid-fish' };
        }
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearFishPond(state)) {
            return { ok: false, code: 'too-far' };
        }
        if (!state.fishPond || !state.fishPond.built) {
            return { ok: false, code: 'pond-not-built' };
        }
        const quantity = state.fishPond.harvest[fish.id] || 0;
        if (quantity < 1) {
            return { ok: false, code: 'not-ready', fish };
        }
        state.inventory[fish.id] = (state.inventory[fish.id] || 0) + quantity;
        state.fishPond.harvest[fish.id] = 0;
        return { ok: true, code: 'collected', fish, quantity };
    }

    function advanceFishPondDay(state, day) {
        const pond = state && state.fishPond;
        if (!pond || !pond.built) {
            return;
        }
        for (const fish of FISH_DEFINITIONS) {
            if ((pond.population[fish.id] || 0) < 1 || pond.readyDays[fish.id] > day) {
                continue;
            }
            pond.harvest[fish.id] = Math.min(999, (pond.harvest[fish.id] || 0) + 1);
            pond.readyDays[fish.id] = day + FISH_POND_PRODUCTION_DAYS;
        }
    }

    function normalizeFishPond(rawPond, day) {
        const pond = emptyFishPond();
        if (!rawPond || typeof rawPond !== 'object' || Array.isArray(rawPond) || rawPond.built !== true) {
            return pond;
        }
        pond.built = true;
        const rawPopulation = rawPond.population && typeof rawPond.population === 'object' && !Array.isArray(rawPond.population)
            ? rawPond.population
            : {};
        const rawReadyDays = rawPond.readyDays && typeof rawPond.readyDays === 'object' && !Array.isArray(rawPond.readyDays)
            ? rawPond.readyDays
            : {};
        const rawHarvest = rawPond.harvest && typeof rawPond.harvest === 'object' && !Array.isArray(rawPond.harvest)
            ? rawPond.harvest
            : {};
        let remainingCapacity = FISH_POND_CAPACITY;
        for (const fish of FISH_DEFINITIONS) {
            const rawCount = rawPopulation[fish.id];
            const count = Number.isFinite(rawCount)
                ? Math.min(remainingCapacity, Math.max(0, Math.floor(rawCount)))
                : 0;
            if (count > 0) {
                pond.population[fish.id] = count;
                remainingCapacity -= count;
                const readyDay = rawReadyDays[fish.id];
                pond.readyDays[fish.id] = Number.isInteger(readyDay) && readyDay > 0
                    ? readyDay
                    : day + FISH_POND_PRODUCTION_DAYS;
            }
            const produced = rawHarvest[fish.id];
            pond.harvest[fish.id] = Number.isFinite(produced)
                ? Math.min(999, Math.max(0, Math.floor(produced)))
                : 0;
        }
        return pond;
    }

    function isNearChickenCoop(state) {
        const player = state && state.player;
        return Boolean(state && state.location === 'farm' && player &&
            Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - CHICKEN_COOP_SITE.x, player.y + 24 - CHICKEN_COOP_SITE.y) <
                CHICKEN_COOP_INTERACTION_RADIUS);
    }

    function buildChickenCoop(state) {
        if (!state || typeof state !== 'object' || !Number.isFinite(state.coins) ||
            !Number.isInteger(state.day) || state.day < 1) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearChickenCoop(state)) {
            return { ok: false, code: 'too-far' };
        }
        if (state.chickenCoop && state.chickenCoop.built) {
            return { ok: false, code: 'already-built' };
        }
        if (state.coins < CHICKEN_COOP_COST) {
            return { ok: false, code: 'not-enough-coins', cost: CHICKEN_COOP_COST };
        }
        recordCoinChange(state, -CHICKEN_COOP_COST, 'Construcción del gallinero');
        state.chickenCoop = {
            ...emptyChickenCoop(),
            built: true,
            chickens: CHICKEN_COOP_CAPACITY,
            animals: createFarmAnimalRoster('chicken', CHICKEN_COOP_CAPACITY),
            feedDay: state.day
        };
        return { ok: true, code: 'built', cost: CHICKEN_COOP_COST, capacity: CHICKEN_COOP_CAPACITY };
    }

    function feedChickenCoop(state, quantity = 1, animalId) {
        return feedFarmAnimalGroup(state, 'chicken', quantity, animalId);
    }

    function collectChickenCoopEggs(state) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearChickenCoop(state)) {
            return { ok: false, code: 'too-far' };
        }
        const coop = state.chickenCoop;
        if (!coop || !coop.built) {
            return { ok: false, code: 'coop-not-built' };
        }
        const quantity = coop.eggsReady;
        if (!Number.isInteger(quantity) || quantity < 1) {
            return { ok: false, code: 'not-ready' };
        }
        state.inventory[CHICKEN_EGG_PRODUCT.id] = (state.inventory[CHICKEN_EGG_PRODUCT.id] || 0) + quantity;
        coop.eggsReady = 0;
        return { ok: true, code: 'collected', quantity };
    }

    function incubateChickenEgg(state) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            !Number.isInteger(state.day) || state.day < 1) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearChickenCoop(state)) {
            return { ok: false, code: 'too-far' };
        }
        const coop = state.chickenCoop;
        if (!coop || !coop.built) {
            return { ok: false, code: 'coop-not-built' };
        }
        if (coop.chickens >= CHICKEN_COOP_MAX_CHICKENS) {
            return { ok: false, code: 'coop-full', capacity: CHICKEN_COOP_MAX_CHICKENS };
        }
        if (coop.incubationReadyDay !== null) {
            return { ok: false, code: 'incubation-in-progress', readyDay: coop.incubationReadyDay };
        }
        const eggs = Number.isFinite(state.inventory[CHICKEN_EGG_PRODUCT.id])
            ? Math.max(0, Math.floor(state.inventory[CHICKEN_EGG_PRODUCT.id]))
            : 0;
        if (eggs < 1) {
            return { ok: false, code: 'no-egg' };
        }
        const maize = Number.isFinite(state.inventory.maiz) ? Math.max(0, Math.floor(state.inventory.maiz)) : 0;
        if (maize < CHICKEN_EGG_INCUBATION_MAIZE) {
            return { ok: false, code: 'not-enough-material', itemId: 'maiz', required: CHICKEN_EGG_INCUBATION_MAIZE };
        }
        state.inventory[CHICKEN_EGG_PRODUCT.id] = eggs - 1;
        state.inventory.maiz = maize - CHICKEN_EGG_INCUBATION_MAIZE;
        coop.incubationReadyDay = state.day + CHICKEN_EGG_INCUBATION_DAYS;
        return {
            ok: true,
            code: 'incubating',
            readyDay: coop.incubationReadyDay,
            days: CHICKEN_EGG_INCUBATION_DAYS
        };
    }

    function advanceChickenCoopDay(state, day, events) {
        const coop = state && state.chickenCoop;
        if (!coop || !coop.built) {
            return;
        }
        const fedYesterday = coop.feedDay === day - 1 ? Math.max(0, Math.min(coop.chickens, coop.fedToday)) : 0;
        const produced = Math.min(fedYesterday, Math.max(0, coop.capacity - coop.eggsReady));
        if (produced > 0) {
            coop.eggsReady += produced;
            coop.lastEggDay = day;
            events.push({ type: 'chicken-coop-eggs', quantity: produced });
        }
        coop.feedDay = day;
        coop.fedToday = 0;
        if (Number.isInteger(coop.incubationReadyDay) && coop.incubationReadyDay <= day) {
            coop.incubationReadyDay = null;
            if (coop.chickens < CHICKEN_COOP_MAX_CHICKENS) {
                coop.chickens += 1;
                coop.animals.push(createFarmAnimal('chicken', coop.animals.length));
                events.push({ type: 'chicken-coop-chick-hatched', quantity: 1 });
            }
        }
    }

    function normalizeChickenCoop(rawCoop, day) {
        const coop = emptyChickenCoop();
        if (!rawCoop || typeof rawCoop !== 'object' || Array.isArray(rawCoop) || rawCoop.built !== true) {
            return coop;
        }
        coop.built = true;
        coop.chickens = Number.isFinite(rawCoop.chickens)
            ? Math.max(1, Math.min(CHICKEN_COOP_MAX_CHICKENS, Math.floor(rawCoop.chickens)))
            : CHICKEN_COOP_CAPACITY;
        coop.eggsReady = Number.isFinite(rawCoop.eggsReady)
            ? Math.max(0, Math.min(coop.capacity, Math.floor(rawCoop.eggsReady)))
            : 0;
        coop.lastEggDay = Number.isInteger(rawCoop.lastEggDay) && rawCoop.lastEggDay > 0 && rawCoop.lastEggDay <= day
            ? rawCoop.lastEggDay
            : null;
        coop.feedDay = day;
        coop.fedToday = rawCoop.feedDay === day && Number.isFinite(rawCoop.fedToday)
            ? Math.max(0, Math.min(coop.chickens, Math.floor(rawCoop.fedToday)))
            : 0;
        coop.animals = normalizeFarmAnimalRoster(rawCoop.animals, 'chicken', coop.chickens, day, coop.fedToday);
        coop.incubationReadyDay = coop.chickens < CHICKEN_COOP_MAX_CHICKENS &&
            Number.isInteger(rawCoop.incubationReadyDay) && rawCoop.incubationReadyDay > day &&
            rawCoop.incubationReadyDay <= day + CHICKEN_EGG_INCUBATION_DAYS
            ? rawCoop.incubationReadyDay
            : null;
        return coop;
    }

    function isNearGoatStable(state) {
        const player = state && state.player;
        return Boolean(state && state.location === 'farm' && player &&
            Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - GOAT_STABLE_SITE.x, player.y + 24 - GOAT_STABLE_SITE.y) <
                GOAT_STABLE_INTERACTION_RADIUS);
    }

    function getFarmAnimalGroupForCare(state, species) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            Array.isArray(state.inventory) || !Number.isInteger(state.day) || state.day < 1) {
            return { ok: false, code: 'invalid-state' };
        }
        const group = species === 'chicken'
            ? state.chickenCoop
            : species === 'goat'
                ? state.goatStable
                : null;
        if (!group) {
            return { ok: false, code: 'invalid-animal-type' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!(species === 'chicken' ? isNearChickenCoop(state) : isNearGoatStable(state))) {
            return { ok: false, code: 'too-far' };
        }
        if (!group.built) {
            return { ok: false, code: species === 'chicken' ? 'coop-not-built' : 'stable-not-built' };
        }
        return { ok: true, group };
    }

    function getFarmAnimalForCare(state, species, animalId) {
        const groupResult = getFarmAnimalGroupForCare(state, species);
        if (!groupResult.ok) {
            return groupResult;
        }
        const { group } = groupResult;
        const animal = Array.isArray(group.animals) ? group.animals.find((item) => item.id === animalId) : null;
        if (!animal) {
            return { ok: false, code: 'invalid-animal' };
        }
        return { ok: true, group, animal };
    }

    function petFarmAnimal(state, species, animalId) {
        const target = getFarmAnimalForCare(state, species, animalId);
        if (!target.ok) {
            return target;
        }
        if (target.animal.lastPetDay === state.day) {
            return { ok: false, code: 'already-petted', animal: target.animal };
        }
        target.animal.lastPetDay = state.day;
        return {
            ok: true,
            code: 'petted',
            species,
            animal: target.animal,
            ...increaseFarmAnimalAffinity(state, species, target.animal)
        };
    }

    function feedFarmAnimalGroup(state, species, quantity, animalId) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            Array.isArray(state.inventory) || !Number.isInteger(state.day) || state.day < 1) {
            return { ok: false, code: 'invalid-state' };
        }
        const target = getFarmAnimalGroupForCare(state, species);
        if (!target.ok) {
            return target;
        }
        if (!Number.isInteger(quantity) || quantity <= 0 || (animalId !== undefined && quantity !== 1)) {
            return { ok: false, code: 'invalid-quantity' };
        }
        const group = target.group;
        const animalCount = species === 'chicken' ? group.chickens : group.goats;
        const fedToday = group.feedDay === state.day
            ? Math.max(0, Math.min(animalCount, Number.isFinite(group.fedToday) ? Math.floor(group.fedToday) : 0))
            : 0;
        let animalsToFeed;
        if (animalId !== undefined) {
            const animal = Array.isArray(group.animals)
                ? group.animals.find((item) => item.id === animalId)
                : null;
            if (!animal) {
                return { ok: false, code: 'invalid-animal' };
            }
            if (animal.lastFeedDay === state.day) {
                return { ok: false, code: 'already-fed', animal };
            }
            if (fedToday >= animalCount) {
                return { ok: false, code: 'all-fed' };
            }
            animalsToFeed = [animal];
        } else {
            if (quantity > animalCount - fedToday) {
                return { ok: false, code: 'all-fed' };
            }
            animalsToFeed = Array.isArray(group.animals)
                ? group.animals.filter((animal) => animal.lastFeedDay !== state.day).slice(0, quantity)
                : [];
            if (animalsToFeed.length < quantity) {
                return { ok: false, code: 'all-fed' };
            }
        }

        const feedItemId = species === 'chicken' ? 'maiz' : GOAT_STABLE_FEED_ITEM_ID;
        const availableFeed = Number.isFinite(state.inventory[feedItemId])
            ? Math.max(0, Math.floor(state.inventory[feedItemId]))
            : 0;
        if (availableFeed < quantity) {
            return { ok: false, code: 'not-enough-feed', available: availableFeed };
        }
        state.inventory[feedItemId] = availableFeed - quantity;
        group.fedToday = fedToday + quantity;
        group.feedDay = state.day;
        const animalResults = animalsToFeed.map((animal) => {
            animal.lastFeedDay = state.day;
            return { animal, ...increaseFarmAnimalAffinity(state, species, animal) };
        });
        return {
            ok: true,
            code: 'fed',
            fed: quantity,
            fedToday: group.fedToday,
            remaining: animalCount - group.fedToday,
            animal: animalResults[0].animal,
            animals: animalResults.map((result) => result.animal),
            affinity: animalResults[0].affinity,
            level: animalResults[0].level,
            gained: animalResults[0].gained,
            reward: animalResults[0].reward,
            rewards: animalResults.map((result) => result.reward).filter(Boolean)
        };
    }

    function buildGoatStable(state) {
        if (!state || typeof state !== 'object' || !Number.isFinite(state.coins) ||
            !Number.isInteger(state.day) || state.day < 1 || !state.inventory || typeof state.inventory !== 'object' ||
            Array.isArray(state.inventory)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearGoatStable(state)) {
            return { ok: false, code: 'too-far' };
        }
        if (state.goatStable && state.goatStable.built) {
            return { ok: false, code: 'already-built' };
        }
        if (state.coins < GOAT_STABLE_DEFINITION.cost) {
            return { ok: false, code: 'not-enough-coins', cost: GOAT_STABLE_DEFINITION.cost };
        }
        const missingMaterials = Object.entries(GOAT_STABLE_DEFINITION.materials)
            .filter(([itemId, quantity]) => !Number.isFinite(state.inventory[itemId]) || state.inventory[itemId] < quantity)
            .map(([itemId, quantity]) => ({ itemId, quantity }));
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', missing: missingMaterials };
        }

        for (const [itemId, quantity] of Object.entries(GOAT_STABLE_DEFINITION.materials)) {
            state.inventory[itemId] = Math.floor(state.inventory[itemId]) - quantity;
        }
        state.coins -= GOAT_STABLE_DEFINITION.cost;
        state.goatStable = {
            ...emptyGoatStable(),
            built: true,
            goats: GOAT_STABLE_STARTING_GOATS,
            animals: createFarmAnimalRoster('goat', GOAT_STABLE_STARTING_GOATS),
            feedDay: state.day
        };
        return {
            ok: true,
            code: 'built',
            cost: GOAT_STABLE_DEFINITION.cost,
            goats: GOAT_STABLE_STARTING_GOATS,
            capacity: GOAT_STABLE_CAPACITY
        };
    }

    function feedGoatStable(state, quantity = 1, animalId) {
        return feedFarmAnimalGroup(state, 'goat', quantity, animalId);
    }

    function upgradeGoatStable(state) {
        if (!state || typeof state !== 'object' || !Number.isFinite(state.coins) ||
            !Number.isInteger(state.day) || state.day < 1 || !state.inventory || typeof state.inventory !== 'object' ||
            Array.isArray(state.inventory)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearGoatStable(state)) {
            return { ok: false, code: 'too-far' };
        }
        const stable = state.goatStable;
        if (!stable || !stable.built) {
            return { ok: false, code: 'stable-not-built' };
        }
        const currentLevel = Number.isInteger(stable.upgradeLevel) && stable.upgradeLevel >= 0
            ? Math.min(GOAT_STABLE_UPGRADES.length, stable.upgradeLevel)
            : 0;
        const upgrade = GOAT_STABLE_UPGRADES[currentLevel];
        if (!upgrade) {
            return { ok: false, code: 'max-level' };
        }
        if (state.coins < upgrade.cost) {
            return { ok: false, code: 'not-enough-coins', cost: upgrade.cost };
        }
        const missingMaterials = Object.entries(upgrade.materials)
            .filter(([itemId, quantity]) => !Number.isFinite(state.inventory[itemId]) ||
                Math.floor(state.inventory[itemId]) < quantity)
            .map(([itemId, quantity]) => ({ itemId, quantity }));
        if (missingMaterials.length > 0) {
            return { ok: false, code: 'not-enough-materials', missing: missingMaterials };
        }

        for (const [itemId, quantity] of Object.entries(upgrade.materials)) {
            state.inventory[itemId] = Math.floor(state.inventory[itemId]) - quantity;
        }
        state.coins -= upgrade.cost;
        stable.upgradeLevel = upgrade.level;
        stable.capacity = getGoatStableCapacity(stable.upgradeLevel);
        stable.goats = Math.min(stable.capacity,
            Math.max(0, Number.isFinite(stable.goats) ? Math.floor(stable.goats) : 0) + upgrade.additionalGoats);
        if (!Array.isArray(stable.animals)) {
            stable.animals = [];
        }
        while (stable.animals.length < stable.goats) {
            stable.animals.push(createFarmAnimal('goat', stable.animals.length));
        }
        return {
            ok: true,
            code: 'upgraded',
            level: stable.upgradeLevel,
            addedGoats: upgrade.additionalGoats,
            goats: stable.goats,
            capacity: stable.capacity,
            cost: upgrade.cost
        };
    }

    function collectGoatMilk(state) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object' ||
            Array.isArray(state.inventory)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isNearGoatStable(state)) {
            return { ok: false, code: 'too-far' };
        }
        const stable = state.goatStable;
        if (!stable || !stable.built) {
            return { ok: false, code: 'stable-not-built' };
        }
        const quantity = Number.isFinite(stable.milkReady) ? Math.max(0, Math.floor(stable.milkReady)) : 0;
        if (quantity < 1) {
            return { ok: false, code: 'not-ready' };
        }
        const availableMilk = Number.isFinite(state.inventory[GOAT_STABLE_MILK_PRODUCT.id])
            ? Math.max(0, Math.floor(state.inventory[GOAT_STABLE_MILK_PRODUCT.id]))
            : 0;
        state.inventory[GOAT_STABLE_MILK_PRODUCT.id] = availableMilk + quantity;
        stable.milkReady = 0;
        return { ok: true, code: 'collected', quantity };
    }

    function advanceGoatStableDay(state, day, events) {
        const stable = state && state.goatStable;
        if (!stable || !stable.built || !Array.isArray(events)) {
            return;
        }
        const fedYesterday = stable.feedDay === day - 1
            ? Math.max(0, Math.min(stable.goats, stable.fedToday))
            : 0;
        if (fedYesterday > 0) {
            stable.milkReady = Math.min(999, Math.max(0, stable.milkReady) + fedYesterday);
            stable.lastMilkDay = day;
            events.push({ type: 'goat-stable-milk-ready', quantity: fedYesterday });
        }
        stable.feedDay = day;
        stable.fedToday = 0;
    }

    function normalizeGoatStable(rawStable, day) {
        const stable = emptyGoatStable();
        if (!rawStable || typeof rawStable !== 'object' || Array.isArray(rawStable) || rawStable.built !== true) {
            return stable;
        }
        stable.built = true;
        stable.upgradeLevel = Number.isFinite(rawStable.upgradeLevel)
            ? Math.max(0, Math.min(GOAT_STABLE_UPGRADES.length, Math.floor(rawStable.upgradeLevel)))
            : 0;
        stable.capacity = getGoatStableCapacity(stable.upgradeLevel);
        stable.goats = Number.isFinite(rawStable.goats)
            ? Math.max(1, Math.min(stable.capacity, Math.floor(rawStable.goats)))
            : GOAT_STABLE_STARTING_GOATS;
        stable.milkReady = Number.isFinite(rawStable.milkReady)
            ? Math.min(999, Math.max(0, Math.floor(rawStable.milkReady)))
            : 0;
        stable.lastMilkDay = Number.isInteger(rawStable.lastMilkDay) && rawStable.lastMilkDay > 0 &&
            rawStable.lastMilkDay <= day ? rawStable.lastMilkDay : null;
        stable.feedDay = day;
        stable.fedToday = rawStable.feedDay === day && Number.isFinite(rawStable.fedToday)
            ? Math.max(0, Math.min(stable.goats, Math.floor(rawStable.fedToday)))
            : 0;
        stable.animals = normalizeFarmAnimalRoster(rawStable.animals, 'goat', stable.goats, day, stable.fedToday);
        return stable;
    }

    function meetRainbowCreature(state) {
        if (!isRainbowActive(state)) {
            return { ok: false, code: 'not-visible' };
        }
        if (state.location !== 'meadow') {
            return { ok: false, code: 'wrong-location' };
        }
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - (RAINBOW_CREATURE_POSITION.x + 16),
                player.y + 24 - (RAINBOW_CREATURE_POSITION.y + 24)) >= 52) {
            return { ok: false, code: 'too-far' };
        }
        if (Array.isArray(state.discoveredCreatures) && state.discoveredCreatures.includes(RAINBOW_CREATURE_ID)) {
            return { ok: false, code: 'already-discovered' };
        }
        discoverCreature(state, RAINBOW_CREATURE_ID);
        return { ok: true, code: 'discovered', creature: { id: RAINBOW_CREATURE_ID, name: 'Marea' } };
    }

    function gatherWildResource(state, resourceId) {
        const resource = WILD_RESOURCE_DEFINITIONS.find((item) => item.id === resourceId);
        if (!resource) {
            return { ok: false, code: 'invalid-resource' };
        }
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const player = state.player;
        const nearResource = player && Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - resource.x, player.y + 24 - resource.y) < 44;
        if (state.location !== resource.location || !nearResource) {
            return { ok: false, code: 'not-at-resource', resource };
        }
        if (!isWildResourceInSeason(resource, state.day)) {
            return { ok: false, code: 'out-of-season', resource, season: getSeasonForDay(state.day) };
        }
        if (!state.wildResourceReadyDays || typeof state.wildResourceReadyDays !== 'object') {
            state.wildResourceReadyDays = {};
        }
        const readyDay = Number.isInteger(state.wildResourceReadyDays[resource.id])
            ? state.wildResourceReadyDays[resource.id]
            : 1;
        if (readyDay > state.day) {
            return { ok: false, code: 'not-ready', resource, nextAvailableDay: readyDay };
        }

        state.inventory[resource.id] = (state.inventory[resource.id] || 0) + 1;
        discoverWildPlant(state, resource.id);
        if (!Array.isArray(state.discoveredWildResources)) {
            state.discoveredWildResources = [];
        }
        if (!state.discoveredWildResources.includes(resource.id)) {
            state.discoveredWildResources.push(resource.id);
        }
        const nextAvailableDay = state.day + resource.respawnDays;
        state.wildResourceReadyDays[resource.id] = nextAvailableDay;
        return { ok: true, code: 'gathered', resource, quantity: 1, nextAvailableDay };
    }

    function getMiningToolLimit(state) {
        return MINING_TOOL_USES_PER_DAY + (getToolUpgradeLevel(state, 'pickaxe') > 0 ? PICKAXE_UPGRADE_DAILY_USES : 0);
    }

    function getHoeInteractionRange(state) {
        return getToolUpgradeLevel(state, 'hoe') > 0
            ? HOE_UPGRADED_INTERACTION_RANGE
            : HOE_BASE_INTERACTION_RANGE;
    }

    function getMiningToolUsesRemaining(state) {
        if (!state || !Number.isInteger(state.day) || state.day < 1) {
            return 0;
        }
        if (state.miningToolUsesDay !== state.day) {
            return getMiningToolLimit(state);
        }
        return Number.isInteger(state.miningToolUsesRemaining)
            ? Math.max(0, Math.min(getMiningToolLimit(state), state.miningToolUsesRemaining))
            : getMiningToolLimit(state);
    }

    function mineMineral(state, veinId, random = Math.random) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const vein = MINERAL_VEIN_DEFINITIONS.find((item) => item.id === veinId);
        if (!vein) {
            return { ok: false, code: 'invalid-vein' };
        }
        if (state.location !== 'meadow') {
            return { ok: false, code: 'wrong-location', vein };
        }
        const player = state.player;
        const nearVein = player && Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - vein.x, player.y + 24 - vein.y) < 44;
        if (!nearVein) {
            return { ok: false, code: 'not-at-vein', vein };
        }

        if (!state.mineralVeinReadyDays || typeof state.mineralVeinReadyDays !== 'object' ||
            Array.isArray(state.mineralVeinReadyDays)) {
            state.mineralVeinReadyDays = {};
        }
        const readyDay = Number.isInteger(state.mineralVeinReadyDays[vein.id])
            ? state.mineralVeinReadyDays[vein.id]
            : 1;
        if (readyDay > state.day) {
            return { ok: false, code: 'not-ready', vein, nextAvailableDay: readyDay };
        }

        if (state.miningToolUsesDay !== state.day) {
            state.miningToolUsesDay = state.day;
            state.miningToolUsesRemaining = getMiningToolLimit(state);
        }
        const remainingUses = getMiningToolUsesRemaining(state);
        if (remainingUses < 1) {
            return { ok: false, code: 'no-tool-uses', vein, remainingUses };
        }
        if (!hasToolDurability(state, 'pickaxe')) {
            return { ok: false, code: 'tool-broken', toolId: 'pickaxe' };
        }

        const mineral = MINERAL_DEFINITIONS.find((item) => item.id === vein.mineralId);
        if (!mineral) {
            return { ok: false, code: 'invalid-mineral', vein };
        }
        const inventoryCount = Number.isFinite(state.inventory[mineral.id])
            ? Math.max(0, Math.floor(state.inventory[mineral.id]))
            : 0;
        state.inventory[mineral.id] = inventoryCount + 1;
        const geodeFound = random() < GEODE_DROP_CHANCE;
        if (geodeFound) {
            const geodeCount = Number.isFinite(state.inventory[GEODE_DEFINITION.id])
                ? Math.max(0, Math.floor(state.inventory[GEODE_DEFINITION.id]))
                : 0;
            state.inventory[GEODE_DEFINITION.id] = geodeCount + 1;
        }
        const nextAvailableDay = state.day + vein.respawnDays;
        state.mineralVeinReadyDays[vein.id] = nextAvailableDay;
        state.miningToolUsesRemaining = remainingUses - 1;
        consumeToolDurability(state, 'pickaxe');
        recordFarmStatistic(state, 'mineralsMined', 1);
        return { ok: true, code: 'mined', vein, mineral, quantity: 1, geodeFound, nextAvailableDay, remainingUses: remainingUses - 1 };
    }

    function getGeodeCollection(state) {
        const discovered = new Set(Array.isArray(state && state.discoveredGeodeContents)
            ? state.discoveredGeodeContents
            : []);
        return GEODE_REWARD_DEFINITIONS.map((item) => ({
            id: item.id,
            name: item.name,
            decorationId: item.decorationId || null,
            discovered: discovered.has(item.id)
        }));
    }

    function openGeode(state, random = Math.random) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!isAtSmithy(state)) {
            return { ok: false, code: 'too-far' };
        }
        const geodeCount = Number.isFinite(state.inventory[GEODE_DEFINITION.id])
            ? Math.max(0, Math.floor(state.inventory[GEODE_DEFINITION.id]))
            : 0;
        if (geodeCount < 1) {
            return { ok: false, code: 'no-geodes' };
        }

        const roll = random();
        const safeRoll = Number.isFinite(roll) ? Math.max(0, Math.min(1 - Number.EPSILON, roll)) : 0;
        const content = GEODE_REWARD_DEFINITIONS[Math.floor(safeRoll * GEODE_REWARD_DEFINITIONS.length)];
        state.inventory[GEODE_DEFINITION.id] = geodeCount - 1;
        const contentCount = Number.isFinite(state.inventory[content.id])
            ? Math.max(0, Math.floor(state.inventory[content.id]))
            : 0;
        state.inventory[content.id] = contentCount + 1;
        if (!Array.isArray(state.discoveredGeodeContents)) {
            state.discoveredGeodeContents = [];
        }
        if (!state.discoveredGeodeContents.includes(content.id)) {
            state.discoveredGeodeContents.push(content.id);
        }
        return { ok: true, code: 'opened', content, geodesRemaining: geodeCount - 1 };
    }

    function collectRiverDebris(state, debrisId) {
        const debris = RIVER_DEBRIS.find((item) => item.id === debrisId);
        if (!debris) {
            return { ok: false, code: 'invalid-debris' };
        }
        const collected = Array.isArray(state.riverDebrisCollected) ? state.riverDebrisCollected : [];
        if (collected.includes(debris.id)) {
            return { ok: false, code: 'already-collected', debris };
        }
        const player = state.player;
        const nearDebris = player && Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - debris.x, player.y + 24 - debris.y) < 44;
        if (state.location !== 'meadow' || !nearDebris) {
            return { ok: false, code: 'not-at-river', debris };
        }

        state.riverDebrisCollected = [...collected, debris.id];
        const completed = RIVER_DEBRIS.every((item) => state.riverDebrisCollected.includes(item.id));
        let reward = 0;
        if (completed && state.riverRestorationRewarded !== true) {
            reward = RIVER_RESTORATION_REWARD;
            recordCoinChange(state, reward, 'Recompensa por restaurar la ribera');
            recordDayActivity(state, 'coinsEarned', reward);
            state.riverRestorationRewarded = true;
        }
        return { ok: true, code: 'collected', debris, completed, reward };
    }

    function discoverCookingRecipesFromConversation(state, npcId) {
        if (!state || typeof state !== 'object') {
            return [];
        }
        if (!Array.isArray(state.discoveredCookingRecipes)) {
            state.discoveredCookingRecipes = [...INITIAL_COOKING_RECIPE_IDS];
        }
        const discovered = new Set(state.discoveredCookingRecipes);
        const newlyDiscovered = [];
        for (const discovery of COOKING_RECIPE_DISCOVERIES.filter((item) => item.npcId === npcId)) {
            const recipe = COOKING_RECIPES.find((item) => item.id === discovery.recipeId);
            if (recipe && !discovered.has(recipe.id)) {
                discovered.add(recipe.id);
                newlyDiscovered.push(recipe);
            }
        }
        state.discoveredCookingRecipes = [...discovered];
        return newlyDiscovered;
    }

    const MAX_FAVORITE_SEEDS = 3;

    function normalizeFavoriteSeedIds(rawIds, crops) {
        if (!Array.isArray(rawIds)) {
            return [];
        }
        const cropIds = new Set(getCropDefinitions(crops).map((crop) => crop.id));
        return [...new Set(rawIds.filter((cropId) => cropIds.has(cropId)))].slice(0, MAX_FAVORITE_SEEDS);
    }

    function getSeedShopCrops(state, crops) {
        const definitions = getCropDefinitions(crops);
        const favoriteIds = new Set(normalizeFavoriteSeedIds(state && state.favoriteSeeds, definitions));
        return definitions.map((crop, index) => ({ crop, index }))
            .sort((left, right) => Number(favoriteIds.has(right.crop.id)) - Number(favoriteIds.has(left.crop.id)) ||
                left.index - right.index)
            .map(({ crop }) => crop);
    }

    function toggleSeedFavorite(state, cropId, crops) {
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const definitions = getCropDefinitions(crops);
        const crop = definitions.find((item) => item.id === cropId);
        if (!crop) {
            return { ok: false, code: 'invalid-crop' };
        }

        const favoriteIds = normalizeFavoriteSeedIds(state.favoriteSeeds, definitions);
        const favorite = !favoriteIds.includes(crop.id);
        if (favorite && favoriteIds.length >= MAX_FAVORITE_SEEDS) {
            return { ok: false, code: 'favorite-limit', crop, maximum: MAX_FAVORITE_SEEDS };
        }
        state.favoriteSeeds = favorite
            ? [...favoriteIds, crop.id]
            : favoriteIds.filter((id) => id !== crop.id);
        return { ok: true, code: favorite ? 'favorited' : 'unfavorited', crop, favorite };
    }

    function getCookingRecipeBook(state, options = {}) {
        const inventory = state && state.inventory && typeof state.inventory === 'object' ? state.inventory : {};
        const favoriteIds = new Set(Array.isArray(state && state.favoriteCookingRecipes)
            ? state.favoriteCookingRecipes
            : []);
        const favoritesOnly = options && options.favoritesOnly === true;
        const discovered = new Set(Array.isArray(state && state.discoveredCookingRecipes)
            ? state.discoveredCookingRecipes
            : []);
        return COOKING_RECIPES.filter((recipe) => !favoritesOnly || favoriteIds.has(recipe.id)).map((recipe) => {
            if (!discovered.has(recipe.id)) {
                const hint = COOKING_RECIPE_DISCOVERIES.find((item) => item.recipeId === recipe.id);
                return {
                    id: recipe.id,
                    name: 'Receta por descubrir',
                    known: false,
                    discoveryHint: hint ? `Habla con ${hint.npcName}.` : 'Pregunta a los vecinos.',
                    ingredients: [],
                    product: null,
                    favorite: false,
                    canCook: false
                };
            }
            const ingredients = Object.entries(recipe.ingredients).map(([itemId, required]) => ({
                itemId,
                required,
                available: Number.isInteger(inventory[itemId]) ? Math.max(0, inventory[itemId]) : 0
            }));
            const maxServings = Math.min(...ingredients.map((ingredient) =>
                Math.floor(ingredient.available / ingredient.required)));
            return {
                ...recipe,
                known: true,
                ingredients,
                favorite: favoriteIds.has(recipe.id),
                maxServings,
                outputPerServing: state && state.farmSpecializationId === 'agricultura_artesanal' ? 2 : 1,
                canCook: maxServings > 0
            };
        });
    }

    function toggleCookingFavorite(state, recipeId) {
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        const recipe = COOKING_RECIPES.find((item) => item.id === recipeId);
        if (!recipe) {
            return { ok: false, code: 'invalid-recipe' };
        }

        const recipeIds = new Set(COOKING_RECIPES.map((item) => item.id));
        const favoriteIds = new Set(Array.isArray(state.favoriteCookingRecipes)
            ? state.favoriteCookingRecipes.filter((id) => recipeIds.has(id))
            : []);
        const favorite = !favoriteIds.has(recipe.id);
        if (favorite) {
            favoriteIds.add(recipe.id);
        } else {
            favoriteIds.delete(recipe.id);
        }
        state.favoriteCookingRecipes = [...favoriteIds];
        return { ok: true, code: favorite ? 'favorited' : 'unfavorited', recipe, favorite };
    }

    function cookRecipe(state, recipeId, servings = 1) {
        if (!state || typeof state !== 'object' || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'house') {
            return { ok: false, code: 'not-in-kitchen' };
        }
        const recipe = COOKING_RECIPES.find((item) => item.id === recipeId);
        if (!recipe) {
            return { ok: false, code: 'invalid-recipe' };
        }
        if (!Array.isArray(state.discoveredCookingRecipes) || !state.discoveredCookingRecipes.includes(recipe.id)) {
            return { ok: false, code: 'unknown-recipe', recipe };
        }
        if (!Number.isInteger(servings) || servings < 1) {
            return { ok: false, code: 'invalid-quantity', recipe };
        }

        const ingredientEntries = Object.entries(recipe.ingredients);
        const availableFor = (itemId) => Number.isInteger(state.inventory[itemId])
            ? Math.max(0, state.inventory[itemId])
            : 0;
        const maxServings = ingredientEntries.length > 0
            ? Math.min(...ingredientEntries.map(([itemId, quantity]) => Math.floor(availableFor(itemId) / quantity)))
            : 0;
        const missingIngredients = ingredientEntries
            .filter(([itemId, quantity]) => availableFor(itemId) < quantity * servings)
            .map(([itemId, quantity]) => ({
                itemId,
                required: quantity * servings,
                available: availableFor(itemId)
            }));
        if (missingIngredients.length > 0) {
            return { ok: false, code: 'not-enough-ingredients', recipe, missingIngredients, maxServings };
        }

        for (const [itemId, quantityPerServing] of ingredientEntries) {
            const quantity = quantityPerServing * servings;
            consumeCropQualityInventory(state, itemId, quantity);
            state.inventory[itemId] -= quantity;
        }
        const outputPerServing = state.farmSpecializationId === 'agricultura_artesanal' ? 2 : 1;
        const quantity = servings * outputPerServing;
        state.inventory[recipe.product.id] = (state.inventory[recipe.product.id] || 0) + quantity;
        recordFarmStatistic(state, 'dishesCooked', quantity);
        return { ok: true, code: 'cooked', recipe, product: recipe.product, servings, outputPerServing, quantity };
    }

    function getPreservingProgress(state, cropsById) {
        const cropDefinitions = cropsById && typeof cropsById === 'object' ? cropsById : {};
        const batches = (Array.isArray(state && state.preservingBatches) ? state.preservingBatches : [])
            .map((batch) => {
                const crop = cropDefinitions[batch.cropId];
                const method = PRESERVING_METHODS.find((item) => item.id === batch.methodId);
                if (!crop || !method) {
                    return null;
                }
                return {
                    ...batch,
                    crop,
                    method,
                    product: getPreservedProduct(crop, method),
                    daysRemaining: Math.max(0, batch.readyDay - (state.day || 1))
                };
            })
            .filter(Boolean);
        return {
            capacity: PRESERVING_CAPACITY,
            occupied: batches.length,
            available: Math.max(0, PRESERVING_CAPACITY - batches.length),
            batches
        };
    }

    function startPreserving(state, cropId, methodId, cropsById) {
        if (!state || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'house') {
            return { ok: false, code: 'wrong-location' };
        }
        const method = PRESERVING_METHODS.find((item) => item.id === methodId);
        if (!method) {
            return { ok: false, code: 'invalid-method' };
        }
        const crop = cropsById && cropsById[cropId];
        if (!crop || !crop.product || !crop.product.id) {
            return { ok: false, code: 'invalid-crop' };
        }
        if ((state.inventory[crop.product.id] || 0) < 1) {
            return { ok: false, code: 'not-enough-items' };
        }
        const progress = getPreservingProgress(state, cropsById);
        if (progress.occupied >= PRESERVING_CAPACITY) {
            return { ok: false, code: 'rack-full', ...progress };
        }

        consumeCropQualityInventory(state, crop.product.id, 1);
        state.inventory[crop.product.id] -= 1;
        const batch = {
            cropId: crop.id,
            methodId: method.id,
            startedDay: state.day,
            readyDay: state.day + PRESERVING_DURATION_DAYS
        };
        state.preservingBatches = [...(Array.isArray(state.preservingBatches) ? state.preservingBatches : []), batch];
        return { ok: true, code: 'started', batch, crop, method, product: getPreservedProduct(crop, method) };
    }

    function completePreservingBatches(state, cropsById, events) {
        const pending = [];
        for (const batch of Array.isArray(state.preservingBatches) ? state.preservingBatches : []) {
            if (batch.readyDay > state.day) {
                pending.push(batch);
                continue;
            }
            const crop = cropsById[batch.cropId];
            const method = PRESERVING_METHODS.find((item) => item.id === batch.methodId);
            if (!crop || !method) {
                continue;
            }
            const product = getPreservedProduct(crop, method);
            state.inventory[product.id] = (state.inventory[product.id] || 0) + 1;
            events.push({ type: 'preserving-completed', productId: product.id, productName: product.name });
        }
        state.preservingBatches = pending;
    }

    function normalizePreservingBatches(rawBatches, state, cropsById) {
        const batches = [];
        for (const rawBatch of (Array.isArray(rawBatches) ? rawBatches : []).slice(0, PRESERVING_CAPACITY)) {
            if (!rawBatch || typeof rawBatch !== 'object' || Array.isArray(rawBatch)) {
                continue;
            }
            const crop = cropsById[rawBatch.cropId];
            const method = PRESERVING_METHODS.find((item) => item.id === rawBatch.methodId);
            const startedDay = rawBatch.startedDay;
            if (!crop || !method || !Number.isInteger(startedDay) || startedDay < 1 || startedDay > state.day ||
                rawBatch.readyDay !== startedDay + PRESERVING_DURATION_DAYS) {
                continue;
            }
            const batch = {
                cropId: crop.id,
                methodId: method.id,
                startedDay,
                readyDay: startedDay + PRESERVING_DURATION_DAYS
            };
            if (batch.readyDay <= state.day) {
                const product = getPreservedProduct(crop, method);
                state.inventory[product.id] = (state.inventory[product.id] || 0) + 1;
            } else {
                batches.push(batch);
            }
        }
        return batches;
    }

    function getSeedPressProgress(state, cropsById) {
        const crop = state && state.seedPressBatch && cropsById && cropsById[state.seedPressBatch.cropId];
        const batch = crop && crop.seed && crop.seed.id && state.seedPressBatch.readyDay >= state.day
            ? {
                ...state.seedPressBatch,
                crop,
                daysRemaining: Math.max(0, state.seedPressBatch.readyDay - state.day)
            }
            : null;
        return {
            built: state && state.seedPressBuilt === true,
            batch
        };
    }

    function buildSeedPress(state) {
        if (!state || typeof state !== 'object' || !state.player) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        const player = state.player;
        if (!Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - FARM_SEED_PRESS_SITE.centerX,
                player.y + 24 - FARM_SEED_PRESS_SITE.centerY) >= FARM_SEED_PRESS_SITE.interactionRadius) {
            return { ok: false, code: 'too-far' };
        }
        if (state.seedPressBuilt === true) {
            return { ok: false, code: 'already-built' };
        }
        if (state.coins < SEED_PRESS_BUILD_COST) {
            return { ok: false, code: 'not-enough-coins', cost: SEED_PRESS_BUILD_COST };
        }
        recordCoinChange(state, -SEED_PRESS_BUILD_COST, 'Construcción de la prensa de semillas');
        state.seedPressBuilt = true;
        state.seedPressBatch = null;
        return { ok: true, code: 'built', site: FARM_SEED_PRESS_SITE, cost: SEED_PRESS_BUILD_COST };
    }

    function startSeedPress(state, cropId, cropsById) {
        if (!state || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'farm') {
            return { ok: false, code: 'wrong-location' };
        }
        if (state.seedPressBuilt !== true) {
            return { ok: false, code: 'not-built' };
        }
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - FARM_SEED_PRESS_SITE.centerX,
                player.y + 24 - FARM_SEED_PRESS_SITE.centerY) >= FARM_SEED_PRESS_SITE.interactionRadius) {
            return { ok: false, code: 'too-far' };
        }
        if (state.seedPressBatch) {
            return { ok: false, code: 'busy' };
        }
        const crop = cropsById && cropsById[cropId];
        if (!crop || !crop.seed || !crop.seed.id || !crop.product || !crop.product.id) {
            return { ok: false, code: 'invalid-crop' };
        }
        const available = Number.isFinite(state.inventory[crop.product.id])
            ? Math.max(0, Math.floor(state.inventory[crop.product.id]))
            : 0;
        if (available < SEED_PRESS_INPUT_CROPS) {
            return { ok: false, code: 'not-enough-items', available, required: SEED_PRESS_INPUT_CROPS };
        }

        consumeCropQualityInventory(state, crop.product.id, SEED_PRESS_INPUT_CROPS);
        state.inventory[crop.product.id] = available - SEED_PRESS_INPUT_CROPS;
        const batch = {
            cropId: crop.id,
            startedDay: state.day,
            readyDay: state.day + SEED_PRESS_DURATION_DAYS
        };
        state.seedPressBatch = batch;
        return { ok: true, code: 'started', crop, batch, inputQuantity: SEED_PRESS_INPUT_CROPS,
            outputQuantity: SEED_PRESS_OUTPUT_SEEDS };
    }

    function completeSeedPressBatch(state, cropsById, events = []) {
        const batch = state && state.seedPressBatch;
        if (!state || !batch || batch.readyDay > state.day) {
            return false;
        }
        const crop = cropsById && cropsById[batch.cropId];
        if (state.seedPressBuilt !== true || !crop || !crop.seed || !crop.seed.id ||
            !state.inventory || typeof state.inventory !== 'object') {
            state.seedPressBatch = null;
            return false;
        }
        const currentSeeds = Number.isFinite(state.inventory[crop.seed.id])
            ? Math.max(0, Math.floor(state.inventory[crop.seed.id]))
            : 0;
        state.inventory[crop.seed.id] = currentSeeds + SEED_PRESS_OUTPUT_SEEDS;
        state.seedPressBatch = null;
        events.push({
            type: 'seed-press-completed',
            cropId: crop.id,
            seedId: crop.seed.id,
            seedName: crop.seed.name,
            quantity: SEED_PRESS_OUTPUT_SEEDS
        });
        return true;
    }

    function normalizeSeedPressBatch(rawBatch, state, cropsById) {
        if (!state.seedPressBuilt || !rawBatch || typeof rawBatch !== 'object' || Array.isArray(rawBatch)) {
            return null;
        }
        const crop = cropsById[rawBatch.cropId];
        if (!crop || !crop.seed || !crop.seed.id || !Number.isInteger(rawBatch.startedDay) ||
            rawBatch.startedDay < 1 || rawBatch.startedDay > state.day ||
            rawBatch.readyDay !== rawBatch.startedDay + SEED_PRESS_DURATION_DAYS || rawBatch.readyDay <= state.day) {
            return null;
        }
        return {
            cropId: crop.id,
            startedDay: rawBatch.startedDay,
            readyDay: rawBatch.readyDay
        };
    }

    function getSharedMealPosition(meal) {
        if (!meal || !Number.isFinite(meal.startX) || !Number.isFinite(meal.startY)) {
            return null;
        }
        const progress = meal.phase === 'approaching'
            ? Math.min(1, meal.elapsed / SHARED_MEAL_WALK_SECONDS)
            : 1;
        const deltaX = VILLAGE_MEAL_TABLE.approachX - meal.startX;
        const deltaY = VILLAGE_MEAL_TABLE.approachY - meal.startY;
        const direction = Math.abs(deltaX) > Math.abs(deltaY)
            ? deltaX < 0 ? 1 : 3
            : deltaY < 0 ? 2 : 0;
        return {
            x: meal.startX + deltaX * progress,
            y: meal.startY + deltaY * progress,
            direction,
            walking: meal.phase === 'approaching' && progress < 1
        };
    }

    function placeSharedMeal(state, recipeId, npcs) {
        if (!state || state.location !== 'village') {
            return { ok: false, code: 'not-in-village' };
        }
        const recipe = COOKING_RECIPES.find((item) => item.id === recipeId && item.product.sellable !== false);
        if (!recipe) {
            return { ok: false, code: 'invalid-recipe' };
        }
        if (state.sharedMeal) {
            return { ok: false, code: 'meal-pending' };
        }
        const available = state.inventory && state.inventory[recipe.product.id];
        if (!Number.isInteger(available) || available < 1) {
            return { ok: false, code: 'not-enough-meals', recipe };
        }

        const nearbyNpcs = (Array.isArray(npcs) ? npcs : [])
            .filter((npc) => npc && npc.location === 'village' &&
                Number.isFinite(npc.x) && Number.isFinite(npc.y) &&
                NPC_LAYOUT.some((knownNpc) => knownNpc.id === npc.id && knownNpc.location === 'village'))
            .map((npc) => ({
                ...npc,
                distance: Math.hypot(npc.x + 16 - VILLAGE_MEAL_TABLE.centerX, npc.y + 24 - VILLAGE_MEAL_TABLE.centerY)
            }))
            .filter((npc) => npc.distance <= VILLAGE_MEAL_TABLE.neighborRadius)
            .sort((left, right) => left.distance - right.distance);
        const npc = nearbyNpcs[0];
        if (!npc) {
            return { ok: false, code: 'no-neighbor', recipe };
        }

        state.inventory[recipe.product.id] = available - 1;
        state.sharedMeal = {
            recipeId: recipe.id,
            npcId: npc.id,
            startX: npc.x,
            startY: npc.y,
            elapsed: 0,
            phase: 'approaching'
        };
        return { ok: true, code: 'placed', recipe, npc };
    }

    function advanceSharedMeal(state, elapsedSeconds) {
        const meal = state && state.sharedMeal;
        if (!meal) {
            return { ok: false, code: 'no-meal' };
        }
        const recipe = COOKING_RECIPES.find((item) => item.id === meal.recipeId);
        if (!recipe) {
            state.sharedMeal = null;
            return { ok: false, code: 'invalid-meal' };
        }

        let remaining = Number.isFinite(elapsedSeconds) ? Math.max(0, elapsedSeconds) : 0;
        let arrived = false;
        let finished = false;
        while (remaining > 0) {
            const duration = meal.phase === 'approaching' ? SHARED_MEAL_WALK_SECONDS : SHARED_MEAL_EAT_SECONDS;
            const step = Math.min(remaining, duration - meal.elapsed);
            meal.elapsed += step;
            remaining -= step;
            if (meal.elapsed + 0.000001 < duration) {
                break;
            }
            if (meal.phase === 'approaching') {
                meal.phase = 'eating';
                meal.elapsed = 0;
                arrived = true;
            } else {
                state.sharedMeal = null;
                finished = true;
                break;
            }
        }

        const position = state.sharedMeal ? getSharedMealPosition(meal) : {
            ...getSharedMealPosition(meal),
            walking: false
        };
        return {
            ok: true,
            code: finished ? 'finished' : arrived ? 'arrived' : 'moving',
            npcId: meal.npcId,
            recipe,
            dialogue: recipe.sharedReaction || `¡Qué rico está ${recipe.name.toLowerCase()}!`,
            phase: state.sharedMeal ? meal.phase : 'finished',
            arrived,
            finished,
            position
        };
    }

    function getDailyBarterOffer(day) {
        const currentDay = Number.isInteger(day) && day > 0 ? day : 1;
        return { ...DAILY_BARTER_OFFERS[(currentDay - 1) % DAILY_BARTER_OFFERS.length], day: currentDay };
    }

    function normalizeBarterHistory(rawHistory, currentDay) {
        if (!Array.isArray(rawHistory)) {
            return [];
        }
        const seenDays = new Set();
        return rawHistory.filter((entry) => {
            if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
                !Number.isInteger(entry.day) || entry.day < 1 || entry.day > currentDay || seenDays.has(entry.day)) {
                return false;
            }
            const offer = getDailyBarterOffer(entry.day);
            const valid = entry.sellerId === offer.sellerId &&
                entry.requestedItemId === offer.requestedItemId &&
                entry.requestedQuantity === offer.requestedQuantity &&
                entry.rewardItemId === offer.rewardItemId &&
                entry.rewardQuantity === offer.rewardQuantity;
            if (valid) {
                seenDays.add(entry.day);
            }
            return valid;
        }).map((entry) => ({
            day: entry.day,
            sellerId: entry.sellerId,
            requestedItemId: entry.requestedItemId,
            requestedQuantity: entry.requestedQuantity,
            rewardItemId: entry.rewardItemId,
            rewardQuantity: entry.rewardQuantity
        })).sort((left, right) => left.day - right.day).slice(-VILLAGE_BARTER_HISTORY_LIMIT);
    }

    function getInventorySlotCount(state) {
        if (!state || !state.inventory || typeof state.inventory !== 'object' || Array.isArray(state.inventory)) {
            return 0;
        }
        return Object.values(state.inventory).filter((count) => Number.isFinite(count) && count > 0).length;
    }

    function hasInventorySpace(state, itemId) {
        if (!state || !state.inventory || typeof state.inventory !== 'object' || Array.isArray(state.inventory) ||
            typeof itemId !== 'string' || !itemId) {
            return false;
        }
        if (Number.isFinite(state.inventory[itemId]) && state.inventory[itemId] > 0) {
            return true;
        }
        return getInventorySlotCount(state) < MAX_INVENTORY_SLOTS;
    }

    function completeVillageBarter(state, offeredItemId) {
        if (!state || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!Number.isFinite(state.hour) || state.hour < 12 || state.hour >= 18) {
            return { ok: false, code: 'closed' };
        }

        const offer = getDailyBarterOffer(state.day);
        if (state.barterCompletedDay === offer.day) {
            return { ok: false, code: 'already-traded', offer };
        }
        if (offeredItemId !== offer.requestedItemId) {
            return { ok: false, code: 'wrong-item', offer };
        }
        if (!Number.isInteger(state.inventory[offer.requestedItemId]) ||
            state.inventory[offer.requestedItemId] < offer.requestedQuantity) {
            return { ok: false, code: 'not-enough-items', offer };
        }
        if (!hasInventorySpace(state, offer.rewardItemId)) {
            return { ok: false, code: 'inventory-full', offer };
        }

        consumeCropQualityInventory(state, offer.requestedItemId, offer.requestedQuantity);
        state.inventory[offer.requestedItemId] -= offer.requestedQuantity;
        state.inventory[offer.rewardItemId] = (state.inventory[offer.rewardItemId] || 0) + offer.rewardQuantity;
        state.barterCompletedDay = offer.day;
        state.barterHistory = normalizeBarterHistory(state.barterHistory, offer.day);
        state.barterHistory.push({
            day: offer.day,
            sellerId: offer.sellerId,
            requestedItemId: offer.requestedItemId,
            requestedQuantity: offer.requestedQuantity,
            rewardItemId: offer.rewardItemId,
            rewardQuantity: offer.rewardQuantity
        });
        state.barterHistory = state.barterHistory.slice(-VILLAGE_BARTER_HISTORY_LIMIT);
        return { ok: true, code: 'traded', offer };
    }

    function getHarvestShowcaseItems(crops) {
        const cropProducts = (Array.isArray(crops) ? crops : [])
            .filter((crop) => crop && crop.product && crop.product.id && crop.product.sellable !== false)
            .map((crop) => ({ ...crop.product, category: 'crop' }));
        const dishes = COOKING_RECIPES
            .filter((recipe) => recipe.product.sellable !== false)
            .map((recipe) => ({ ...recipe.product, category: 'dish' }));
        const seen = new Set();
        return cropProducts.concat(dishes).filter((item) => !seen.has(item.id) && seen.add(item.id));
    }

    function getHarvestShowcaseProgress(state, crops) {
        const showcase = state && state.harvestShowcase;
        const item = showcase && getHarvestShowcaseItems(crops).find((candidate) => candidate.id === showcase.itemId);
        if (!showcase || !item) {
            return { item: null, placedDay: null, visitors: [], estimatedTip: 0, tipAmount: 0, ready: false };
        }
        const visitorIds = Array.isArray(showcase.visitorIds) ? [...new Set(showcase.visitorIds.filter((npcId) =>
            Object.hasOwn(HARVEST_SHOWCASE_TASTES, npcId)
        ))] : [];
        const visitors = visitorIds.map((npcId) => {
            const likes = HARVEST_SHOWCASE_TASTES[npcId] === item.category;
            return {
                npcId,
                likes,
                tip: likes ? HARVEST_SHOWCASE_FAVORITE_TIP : HARVEST_SHOWCASE_OTHER_TIP
            };
        });
        const estimatedTip = visitors.reduce((total, visitor) => total + visitor.tip, 0);
        const ready = Number.isInteger(showcase.readyDay) && showcase.readyDay <= state.day;
        const player = state.player;
        const nearShowcase = state.location === 'village' && player && Number.isFinite(player.x) &&
            Number.isFinite(player.y) && Math.hypot(player.x + 16 - VILLAGE_HARVEST_SHOWCASE.centerX,
                player.y + 24 - VILLAGE_HARVEST_SHOWCASE.centerY) < VILLAGE_HARVEST_SHOWCASE.interactionRadius;
        return {
            item,
            placedDay: showcase.placedDay,
            visitors,
            estimatedTip,
            tipAmount: ready ? Math.max(0, Math.floor(showcase.tipAmount || 0)) : estimatedTip,
            ready,
            canCollect: ready && nearShowcase
        };
    }

    function placeHarvestShowcase(state, itemId, crops) {
        if (!state || !state.inventory || typeof state.inventory !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location' };
        }
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - VILLAGE_HARVEST_SHOWCASE.centerX,
                player.y + 24 - VILLAGE_HARVEST_SHOWCASE.centerY) >= VILLAGE_HARVEST_SHOWCASE.interactionRadius) {
            return { ok: false, code: 'too-far' };
        }
        const item = getHarvestShowcaseItems(crops).find((candidate) => candidate.id === itemId);
        if (!item) {
            return { ok: false, code: 'invalid-item' };
        }
        if (state.harvestShowcase) {
            return { ok: false, code: 'display-occupied' };
        }
        const available = state.inventory[item.id];
        if (!Number.isInteger(available) || available < 1) {
            return { ok: false, code: 'not-enough-items', item };
        }

        if (item.category === 'crop') {
            consumeCropQualityInventory(state, item.id, 1);
        }
        state.inventory[item.id] = available - 1;
        state.harvestShowcase = {
            itemId: item.id,
            category: item.category,
            placedDay: state.day,
            visitorIds: [],
            tipAmount: 0,
            readyDay: null
        };
        return { ok: true, code: 'placed', item };
    }

    function recordHarvestShowcaseVisitors(state) {
        const showcase = state && state.harvestShowcase;
        if (!showcase || showcase.placedDay !== state.day || showcase.readyDay !== null) {
            return [];
        }
        if (!Array.isArray(showcase.visitorIds)) {
            showcase.visitorIds = [];
        }
        const seen = new Set(showcase.visitorIds);
        const visitors = getNpcLayout(state.hour).filter((npc) => npc.location === 'village' &&
            Object.hasOwn(HARVEST_SHOWCASE_TASTES, npc.id) &&
            Math.hypot(npc.x + 16 - VILLAGE_HARVEST_SHOWCASE.centerX,
                npc.y + 24 - VILLAGE_HARVEST_SHOWCASE.centerY) <= VILLAGE_HARVEST_SHOWCASE.passerRadius);
        const added = [];
        for (const npc of visitors) {
            if (!seen.has(npc.id)) {
                seen.add(npc.id);
                showcase.visitorIds.push(npc.id);
                added.push(npc.id);
            }
        }
        return added;
    }

    function settleHarvestShowcase(state) {
        const showcase = state && state.harvestShowcase;
        if (!showcase || showcase.placedDay !== state.day || showcase.readyDay !== null) {
            return null;
        }
        const visitors = Array.isArray(showcase.visitorIds) ? showcase.visitorIds : [];
        showcase.tipAmount = visitors.reduce((total, npcId) => total +
            (HARVEST_SHOWCASE_TASTES[npcId] === showcase.category
                ? HARVEST_SHOWCASE_FAVORITE_TIP
                : HARVEST_SHOWCASE_OTHER_TIP), 0);
        showcase.readyDay = state.day + 1;
        return { tipAmount: showcase.tipAmount, readyDay: showcase.readyDay };
    }

    function collectHarvestShowcaseTip(state) {
        if (!state || !state.inventory) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location' };
        }
        const player = state.player;
        if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
            Math.hypot(player.x + 16 - VILLAGE_HARVEST_SHOWCASE.centerX,
                player.y + 24 - VILLAGE_HARVEST_SHOWCASE.centerY) >= VILLAGE_HARVEST_SHOWCASE.interactionRadius) {
            return { ok: false, code: 'too-far' };
        }
        const showcase = state.harvestShowcase;
        if (!showcase) {
            return { ok: false, code: 'no-showcase' };
        }
        if (!Number.isInteger(showcase.readyDay) || state.day < showcase.readyDay) {
            return { ok: false, code: 'not-ready', readyDay: showcase.readyDay };
        }

        const reward = Number.isFinite(showcase.tipAmount) ? Math.max(0, Math.floor(showcase.tipAmount)) : 0;
        recordCoinChange(state, reward, 'Propinas de la exhibición de cosecha');
        recordDayActivity(state, 'coinsEarned', reward);
        state.harvestShowcase = null;
        return { ok: true, code: 'collected', reward, coins: state.coins };
    }

    function sellProduce(state, crops) {
        let total = 0;
        let quantity = 0;
        let visitorBonus = 0;
        let weeklyMarketBonus = 0;
        state.weeklyMarket = normalizeWeeklyMarket(state.weeklyMarket, state.day, crops);
        const cropProductIds = new Set(crops.map((crop) => crop.product.id));
        const products = getSellableProducts(crops);
        for (const product of products) {
            const count = state.inventory[product.id] || 0;
            if (count > 0) {
                if (cropProductIds.has(product.id)) {
                    const qualityCounts = ensureCropQualityInventory(state, product.id);
                    const marketPricePercent = getMarketPricePercent(state, product.id);
                    let soldCount = 0;
                    let protectedCount = 0;
                    for (const quality of HARVEST_QUALITIES) {
                        if (isProductProtected(state, product.id, quality.id)) {
                            protectedCount += qualityCounts[quality.id];
                            continue;
                        }
                        const regularPrice = getHarvestQualityPrice(product, quality.id, marketPricePercent);
                        const visitorPrice = getVisitorSalePrice(state, product, quality.id);
                        const salePrice = getWeeklyMarketSalePrice(state, product, visitorPrice, crops);
                        soldCount += qualityCounts[quality.id];
                        total += qualityCounts[quality.id] * salePrice;
                        visitorBonus += qualityCounts[quality.id] * (visitorPrice - regularPrice);
                        weeklyMarketBonus += qualityCounts[quality.id] * (salePrice - visitorPrice);
                        qualityCounts[quality.id] = 0;
                    }
                    if (soldCount > 0) {
                        quantity += soldCount;
                        recordCropMarketSale(state, product.id, soldCount);
                        state.inventory[product.id] = protectedCount;
                    }
                } else {
                    if (isProductProtected(state, product.id)) {
                        continue;
                    }
                    quantity += count;
                    const salePrice = getWeeklyMarketSalePrice(state, product, product.sell, crops);
                    total += count * salePrice;
                    weeklyMarketBonus += count * (salePrice - product.sell);
                    state.inventory[product.id] = 0;
                }
            }
        }
        recordCoinChange(state, total, 'Venta de productos de la mochila');
        recordDayActivity(state, 'coinsEarned', total);
        return { total, quantity, visitorBonus, weeklyMarketBonus };
    }

    function deliverOrder(state, orderId, cropsById) {
        const dailyOrders = state.dailyOrders;
        if (!dailyOrders || dailyOrders.day !== state.day || !Array.isArray(dailyOrders.orders)) {
            return { ok: false, code: 'expired' };
        }

        const order = dailyOrders.orders.find((item) => item.id === orderId);
        if (!order) {
            return { ok: false, code: 'invalid-order' };
        }
        if (order.status === 'completed') {
            return { ok: false, code: 'already-completed', order };
        }

        const crop = cropsById[order.cropId];
        if (!crop) {
            return { ok: false, code: 'invalid-order' };
        }
        const available = state.inventory[crop.product.id] || 0;
        if (available < order.quantity) {
            return { ok: false, code: 'not-enough-items', order, crop, available };
        }

        consumeCropQualityInventory(state, crop.product.id, order.quantity);
        state.inventory[crop.product.id] = available - order.quantity;
        recordCoinChange(state, order.reward, 'Recompensa por entregar un encargo');
        recordDayActivity(state, 'coinsEarned', order.reward);
        recordDayActivity(state, 'ordersCompleted', 1);
        order.status = 'completed';
        incrementAchievementStat(state, 'ordersCompleted');
        return {
            ok: true,
            code: 'delivered',
            order,
            crop,
            quantity: order.quantity,
            reward: order.reward,
            newlyUnlockedAchievements: updateAchievements(state)
        };
    }

    function canSleep(state) {
        return state.hour >= 20;
    }

    function getCreatureWeatherAffinity(species, evolutions) {
        const evolutionData = Array.isArray(evolutions) ? evolutions : [];
        const evolution = evolutionData.find((candidate) => candidate.from === species || candidate.to === species);
        return evolution ? CREATURE_WEATHER_AFFINITY_BY_TYPE[evolution.type] || null : null;
    }

    function applyCreatureWeatherAffinity(state, evolutions, events) {
        if (!state || !state.companion || !state.inventory) {
            return;
        }

        const affinity = getCreatureWeatherAffinity(state.companion.species, evolutions);
        const isNight = state.hour >= 20 && state.hour < 24;
        const matches = affinity === 'night'
            ? isNight
            : state.hour === 6 && affinity === state.weather;
        if (!matches || state.companion.weatherAffinityLastDay === state.day) {
            return;
        }

        const itemId = CREATURE_WEATHER_REWARDS[affinity];
        state.inventory[itemId] = (state.inventory[itemId] || 0) + 1;
        state.companion.weatherAffinityLastDay = state.day;
        events.push({ type: 'creature-affinity', species: state.companion.species, affinity, itemId });
    }

    function applyEvolution(state, evolutions, events) {
        const companion = state.companion;
        const evolution = evolutions.find((candidate) =>
            candidate.from === companion.species &&
            candidate.condition &&
            candidate.condition.kind === 'days' &&
            companion.days >= candidate.condition.value
        );
        if (!evolution) {
            return;
        }

        companion.species = evolution.to;
        companion.days = 0;
        discoverCreature(state, evolution.to);
        events.push({ type: 'evolution', species: evolution.to, name: evolution.name_es });
    }

    function applyCompanionTask(state, cropsById, evolutions, events) {
        const task = state.companion && state.companion.task;
        if (!isCompanionTaskUnlocked(state, task, evolutions)) {
            return;
        }

        if (task === 'water') {
            if (state.weather === 'rainy') {
                return;
            }
            const plotIndex = state.plots.findIndex((plot, index) => {
                const crop = plot && cropsById[plot.cropId];
                return crop && !crop.fruitTree && isCropInSeason(crop, state.day) &&
                    plot.wateredDay !== state.day &&
                    !isPlotReadyToHarvest(state, index, cropsById);
            });
            if (plotIndex < 0) {
                return;
            }
            const tank = state.rainwaterTank;
            if (tank && tank.built && tank.water < 1) {
                return;
            }
            if (tank && tank.built) {
                tank.water -= 1;
            }
            state.plots[plotIndex].wateredDay = state.day;
            events.push({ type: 'companion-task', task, action: 'watered', plotIndex });
            return;
        }

        if (task === 'harvest') {
            const harvestLimit = state.farmSpecializationId === 'ganaderia_fantastica' ? 2 : 1;
            const harvestedPlots = new Set();
            for (let count = 0; count < harvestLimit; count += 1) {
                const plotIndex = state.plots.findIndex((plot, index) => {
                    const crop = plot && cropsById[plot.cropId];
                    return !harvestedPlots.has(index) && crop && isPlotReadyToHarvest(state, index, cropsById);
                });
                if (plotIndex < 0) {
                    break;
                }
                const result = harvestPlot(state, plotIndex, cropsById);
                if (!result.ok) {
                    break;
                }
                harvestedPlots.add(plotIndex);
                events.push({
                    type: 'companion-task',
                    task,
                    action: 'harvested',
                    cropId: result.crop.id,
                    quantity: result.quantity
                });
            }
        }
    }

    function advanceHours(state, hours, cropsById, evolutions, random = Math.random) {
        let remaining = Math.max(0, Number(hours) || 0);
        const events = [];
        const evolutionData = evolutions || [];
        const pollinatedPlots = new Set(getPollinatedPlotIndices(state));

        while (remaining > 0.000001) {
            recordHarvestShowcaseVisitors(state);
            applyCreatureWeatherAffinity(state, evolutionData, events);
            const hoursUntilMidnight = 24 - state.hour;
            const hoursUntilNightfall = state.hour < 20 ? 20 - state.hour : hoursUntilMidnight;
            const hoursUntilRoutineChange = state.hour < 12 ? 12 - state.hour :
                state.hour < 18 ? 18 - state.hour : hoursUntilMidnight;
            const elapsed = Math.min(remaining, hoursUntilMidnight, hoursUntilNightfall, hoursUntilRoutineChange);
            for (const [index, plot] of state.plots.entries()) {
                const crop = plot.cropId && cropsById[plot.cropId];
                if (crop && !crop.fruitTree && isCropInSeason(crop, state.day) &&
                    plot.wateredDay === state.day) {
                    const growthMultiplier = pollinatedPlots.has(index) ? 1.5 : 1;
                    const maxGrowthHours = crop.growth.hours +
                        (hasAdjacentWeed(state, index) ? WEED_GROWTH_DELAY_HOURS : 0);
                    plot.growthHours = Math.min(maxGrowthHours, plot.growthHours + elapsed * growthMultiplier);
                }
            }

            state.hour += elapsed;
            remaining -= elapsed;
            applyCreatureWeatherAffinity(state, evolutionData, events);
            if (state.hour >= 23.999999) {
                const previousDay = state.day;
                const previousWeather = state.weather;
                settleHarvestShowcase(state);
                updateCropMarketPrices(state, cropsById, previousDay);
                recordWeatherJournalDay(state, previousDay, previousWeather);
                state.dailyHarvestYield = 0;
                state.day += 1;
                state.weeklyMarket = normalizeWeeklyMarket(
                    state.weeklyMarket,
                    state.day,
                    Object.values(cropsById || {})
                );
                state.hour = 6;
                const expeditionDay = advanceMountainExpeditionDay(state);
                state.capturedFireflies = { day: state.day, ids: [] };
                state.dayActivity = emptyDayActivity();
                advanceSnailRaceLeague(state, state.day);
                state.travelingMerchantPurchases = [];
                state.weather = weatherForDay(state.day);
                completePreservingBatches(state, cropsById, events);
                completeSeedPressBatch(state, cropsById, events);
                advanceFishPondDay(state, state.day);
                advanceChickenCoopDay(state, state.day, events);
                advanceGoatStableDay(state, state.day, events);
                state.rainbowDay = rainbowDayAfterRain(
                    previousWeather,
                    state.day,
                    previousWeather === 'rainy' ? random() : null
                );
                state.companion.days += 1;
                for (const [index, plot] of state.plots.entries()) {
                    const wateredPreviousDay = plot.wateredDay === previousDay;
                    if (wateredPreviousDay && plot.lastWateredDay !== previousDay) {
                        notePlotWatered(plot, previousDay);
                    } else if (!wateredPreviousDay) {
                        plot.wateringStreak = 0;
                    }
                    plot.wateredDay = -1;
                    const crop = plot.cropId && cropsById[plot.cropId];
                    if (crop && crop.fruitTree) {
                        const fruitTreeDays = Number.isInteger(plot.fruitTreeDays)
                            ? Math.max(0, plot.fruitTreeDays)
                            : 0;
                        const requiredDays = plot.fruitTreeHarvested
                            ? crop.fruitTree.regrowDays
                            : crop.fruitTree.maturationDays;
                        const weedDelayDays = hasAdjacentWeed(state, index) ? 1 : 0;
                        plot.fruitTreeDays = Math.min(requiredDays + weedDelayDays, fruitTreeDays + 1);
                    }
                    if (state.weather === 'rainy' && crop && !crop.fruitTree &&
                        isCropInSeason(crop, state.day) &&
                        !isPlotReadyToHarvest(state, index, cropsById)) {
                        notePlotWatered(plot, state.day);
                        plot.wateredDay = state.day;
                    }
                }
                events.push({ type: 'new-day', day: state.day });
                if (expeditionDay.ok) {
                    events.push({ type: 'mountain-expedition-event', routeId: expeditionDay.route.id, eventId: expeditionDay.event.id });
                }
                events.push(...deliverSeedOrders(state, state.day, cropsById));
                const rainwaterCollection = collectRainwater(state);
                if (rainwaterCollection.amount > 0) {
                    events.push({
                        type: 'rainwater-collected',
                        amount: rainwaterCollection.amount,
                        water: rainwaterCollection.water,
                        capacity: RAINWATER_TANK_CAPACITY
                    });
                }
                if (state.weather !== 'rainy') {
                    const sprinklerWateredCount = applySprinklers(state, cropsById);
                    if (sprinklerWateredCount > 0) {
                        events.push({ type: 'sprinklers-watered', count: sprinklerWateredCount });
                    }
                }
                state.dailyOrders = createDailyOrders(state.day, Object.values(cropsById));
                state.dailyRumors = createDailyRumors(state.day, Object.values(cropsById));
                applyCreatureWeatherAffinity(state, evolutionData, events);
                applyCompanionTask(state, cropsById, evolutionData, events);
                const crowAttack = resolveCrowAttack(state, cropsById, random);
                events.push(...crowAttack.events);
                applyEvolution(state, evolutionData, events);
                spawnWeeds(state);
            }
        }

        return events;
    }

    function sleep(state, cropsById, evolutions, random = Math.random) {
        if (state && state.mountainExpedition && state.mountainExpedition.active &&
            state.mountainExpedition.active.pendingEventId) {
            return { ok: false, code: 'expedition-choice-pending', events: [] };
        }
        if (!canSleep(state)) {
            return { ok: false, code: 'too-early', events: [] };
        }
        const summary = { day: state.day, ...normalizeDayActivity(state.dayActivity) };
        state.dayActivity = emptyDayActivity();
        const events = advanceHours(state, 24 - state.hour, cropsById, evolutions, random);
        return { ok: true, code: 'slept', events, summary };
    }

    function restAtSpot(state, spotId, cropsById, evolutions) {
        const spot = REST_SPOTS.find((item) => item.id === spotId);
        if (!spot) {
            return { ok: false, code: 'invalid-spot', events: [] };
        }
        if (!state || typeof state !== 'object' || !state.player) {
            return { ok: false, code: 'invalid-state', events: [] };
        }
        if (state.location !== spot.location) {
            return { ok: false, code: 'wrong-location', events: [] };
        }
        if (findNearbyRestSpot(state)?.id !== spot.id) {
            return { ok: false, code: 'too-far', events: [] };
        }
        if (!Number.isFinite(state.hour) || state.hour < 0 || state.hour + REST_DURATION_HOURS >= 24) {
            return { ok: false, code: 'too-late', events: [] };
        }

        const events = advanceHours(state, REST_DURATION_HOURS, cropsById, evolutions);
        return { ok: true, code: 'rested', spot, hours: REST_DURATION_HOURS, events };
    }

    function observeConstellation(state, constellationId) {
        const constellation = CONSTELLATION_DEFINITIONS.find((item) => item.id === constellationId);
        if (!constellation) {
            return { ok: false, code: 'invalid-constellation' };
        }
        if (state.location !== 'lookout') {
            return { ok: false, code: 'wrong-location' };
        }
        const player = state.player;
        if (!player || Math.hypot(player.x + 16 - CONSTELLATION_VIEWPOINT.x,
            player.y + 24 - CONSTELLATION_VIEWPOINT.y) >= 58) {
            return { ok: false, code: 'too-far' };
        }
        if (state.hour < constellation.fromHour || state.hour >= constellation.untilHour) {
            return { ok: false, code: 'not-visible', constellation };
        }
        if (!Array.isArray(state.observedConstellations)) {
            state.observedConstellations = [];
        }
        if (state.observedConstellations.includes(constellation.id)) {
            return { ok: false, code: 'already-observed', constellation };
        }
        state.observedConstellations.push(constellation.id);
        return { ok: true, code: 'observed', constellation };
    }

    function repairMeadowBridge(state) {
        if (!state || typeof state !== 'object' || Array.isArray(state)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.meadowBridgeRepaired === true) {
            return { ok: false, code: 'already-repaired' };
        }
        if (state.location !== 'meadow') {
            return { ok: false, code: 'wrong-location' };
        }
        if (!state.player || !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y) ||
            Math.hypot(state.player.x + 16 - MEADOW_BRIDGE_REPAIR_POSITION.x,
                state.player.y + 24 - MEADOW_BRIDGE_REPAIR_POSITION.y) > 48) {
            return { ok: false, code: 'too-far' };
        }
        const inventory = state.inventory && typeof state.inventory === 'object' && !Array.isArray(state.inventory)
            ? state.inventory
            : {};
        const missingMaterials = Object.fromEntries(Object.entries(MEADOW_BRIDGE_MATERIALS)
            .filter(([itemId, quantity]) => (Number.isFinite(inventory[itemId]) ? inventory[itemId] : 0) < quantity)
            .map(([itemId, quantity]) => [itemId, quantity - (Number.isFinite(inventory[itemId]) ? inventory[itemId] : 0)]));
        if (Object.keys(missingMaterials).length > 0) {
            return { ok: false, code: 'not-enough-materials', missingMaterials };
        }
        for (const [itemId, quantity] of Object.entries(MEADOW_BRIDGE_MATERIALS)) {
            inventory[itemId] -= quantity;
        }
        state.inventory = inventory;
        state.meadowBridgeRepaired = true;
        return { ok: true, code: 'repaired', materials: { ...MEADOW_BRIDGE_MATERIALS } };
    }

    function getMeadowBridgeBlockers(meadowBridgeRepaired = false) {
        return meadowBridgeRepaired === true ? [] : [MEADOW_BRIDGE_BLOCKER];
    }

    function travelToLocation(state, destination) {
        if ((destination === 'greenhouse' && !state.greenhouseBuilt) ||
            (destination === 'meadow-riverbank' && state.meadowBridgeRepaired !== true)) {
            return { ok: false, code: 'locked' };
        }
        const entry = MAP_CONNECTIONS[state.location] && MAP_CONNECTIONS[state.location][destination];
        if (!entry) {
            return { ok: false, code: 'unavailable' };
        }
        state.location = destination;
        state.player = { ...state.player, ...entry, direction: 0, walking: false };
        const visit = recordLocationVisit(state, destination);
        return { ok: true, code: 'travelled', destination, postcards: visit.postcards };
    }

    function recordLocationVisit(state, location = state && state.location) {
        if (!state || typeof state !== 'object' || Array.isArray(state)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!Object.hasOwn(EXPLORATION_NOTES, location) ||
            (location === 'greenhouse' && state.greenhouseBuilt !== true) ||
            (location === 'meadow-riverbank' && state.meadowBridgeRepaired !== true)) {
            return { ok: false, code: 'invalid-location' };
        }
        if (!Array.isArray(state.exploredLocations)) {
            state.exploredLocations = [];
        }
        if (!state.exploredLocationDays || typeof state.exploredLocationDays !== 'object' ||
            Array.isArray(state.exploredLocationDays)) {
            state.exploredLocationDays = {};
        }
        const day = Number.isInteger(state.day) && state.day > 0 ? state.day : 1;
        const firstVisit = !state.exploredLocations.includes(location);
        if (firstVisit) {
            state.exploredLocations.push(location);
            state.exploredLocationDays[location] = day;
        } else if (!Number.isInteger(state.exploredLocationDays[location]) ||
            state.exploredLocationDays[location] < 1 || state.exploredLocationDays[location] > day) {
            state.exploredLocationDays[location] = location === 'farm' ? 1 : day;
        }
        if (!Array.isArray(state.discoveredPostcards)) {
            state.discoveredPostcards = [];
        }
        const postcardIds = new Set(state.discoveredPostcards);
        const postcards = POSTCARD_DEFINITIONS.filter((postcard) => postcard.location === location &&
            !postcardIds.has(postcard.id));
        state.discoveredPostcards.push(...postcards.map((postcard) => postcard.id));
        return {
            ok: true,
            code: firstVisit ? 'visit-recorded' : 'already-recorded',
            location,
            firstVisit,
            postcards: postcards.map((postcard) => postcard.id)
        };
    }

    function observeMeadowRiverbankLandmark(state) {
        if (!state || typeof state !== 'object' || Array.isArray(state)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (state.location !== 'meadow-riverbank' || state.meadowBridgeRepaired !== true) {
            return { ok: false, code: 'locked' };
        }
        if (!state.player || !Number.isFinite(state.player.x) || !Number.isFinite(state.player.y) ||
            Math.hypot(state.player.x + 16 - MEADOW_RIVERBANK_LANDMARK.x,
                state.player.y + 24 - MEADOW_RIVERBANK_LANDMARK.y) > 56) {
            return { ok: false, code: 'too-far' };
        }
        if (state.meadowRiverbankLandmarkObserved === true) {
            return { ok: false, code: 'already-observed', landmark: MEADOW_RIVERBANK_LANDMARK };
        }
        state.meadowRiverbankLandmarkObserved = true;
        return { ok: true, code: 'observed', landmark: MEADOW_RIVERBANK_LANDMARK };
    }

    function getExplorationJournal(state) {
        const exploredLocations = new Set(state && Array.isArray(state.exploredLocations)
            ? state.exploredLocations.filter((location) => Object.hasOwn(EXPLORATION_NOTES, location))
            : []);
        const entries = Object.entries(EXPLORATION_NOTES).map(([id, note]) => {
            const visited = exploredLocations.has(id);
            const recordedDay = state && state.exploredLocationDays && state.exploredLocationDays[id];
            const discoveredDay = visited && Number.isInteger(recordedDay) && recordedDay > 0 &&
                recordedDay <= state.day ? recordedDay : null;
            return { id, name: LOCATION_NAMES[id], visited, discoveredDay, note: visited ? note : null };
        });
        return {
            entries,
            visitedCount: entries.filter((entry) => entry.visited).length,
            totalCount: entries.length
        };
    }

    function getPostcardAlbum(state) {
        const discovered = new Set(state && Array.isArray(state.discoveredPostcards)
            ? state.discoveredPostcards
            : []);
        const entries = POSTCARD_DEFINITIONS.map((postcard) => ({
            ...postcard,
            locationName: LOCATION_NAMES[postcard.location],
            discovered: discovered.has(postcard.id)
        }));
        return {
            entries,
            discoveredCount: entries.filter((entry) => entry.discovered).length,
            totalCount: entries.length
        };
    }

    function normalizeMountainExpedition(raw, day) {
        const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
        const routeIds = new Set(MOUNTAIN_EXPEDITION_ROUTES.map((route) => route.id));
        const rawCompletedIds = new Set(Array.isArray(source.completedRouteIds)
            ? source.completedRouteIds.filter((routeId) => routeIds.has(routeId))
            : []);
        const completedRouteIds = [];
        for (const route of MOUNTAIN_EXPEDITION_ROUTES) {
            if (!rawCompletedIds.has(route.id)) {
                break;
            }
            completedRouteIds.push(route.id);
        }
        const completed = new Set(completedRouteIds);
        const findingIds = new Set(MOUNTAIN_EXPEDITION_ROUTES
            .filter((route) => completed.has(route.id))
            .map((route) => route.finding.id));
        const discoveredFindings = new Set(Array.isArray(source.discoveredFindings)
            ? source.discoveredFindings.filter((findingId) => findingIds.has(findingId))
            : []);
        for (const route of MOUNTAIN_EXPEDITION_ROUTES) {
            if (completed.has(route.id)) {
                discoveredFindings.add(route.finding.id);
            }
        }
        const history = [];
        for (const entry of Array.isArray(source.history) ? source.history : []) {
            const route = MOUNTAIN_EXPEDITION_ROUTES.find((item) => item.id === entry?.routeId);
            const event = route && route.events.find((item) => item.id === entry.eventId);
            const choice = event && event.choices.find((item) => item.id === entry.choiceId);
            if (!choice || choice.rewardItemId !== entry.itemId || !Number.isInteger(entry.day) ||
                entry.day < 1 || entry.day > day) {
                continue;
            }
            history.push({
                routeId: route.id,
                eventId: event.id,
                choiceId: choice.id,
                itemId: choice.rewardItemId,
                day: entry.day
            });
        }
        let active = null;
        const rawActive = source.active && typeof source.active === 'object' && !Array.isArray(source.active)
            ? source.active
            : null;
        const activeRoute = rawActive && MOUNTAIN_EXPEDITION_ROUTES.find((route) => route.id === rawActive.routeId);
        const activeRouteIndex = activeRoute ? MOUNTAIN_EXPEDITION_ROUTES.indexOf(activeRoute) : -1;
        const daysTravelled = rawActive && rawActive.daysTravelled;
        const startedDay = rawActive && rawActive.startedDay;
        const pendingEventId = rawActive && typeof rawActive.pendingEventId === 'string'
            ? rawActive.pendingEventId
            : null;
        const expectedPendingEvent = activeRoute && Number.isInteger(daysTravelled) && daysTravelled > 0
            ? activeRoute.events[daysTravelled - 1]
            : null;
        if (activeRoute && activeRouteIndex === completedRouteIds.length && !completed.has(activeRoute.id) &&
            Number.isInteger(startedDay) && startedDay > 0 && startedDay <= day &&
            Number.isInteger(daysTravelled) && daysTravelled >= 0 && daysTravelled <= activeRoute.durationDays &&
            (pendingEventId === null || expectedPendingEvent?.id === pendingEventId) &&
            (daysTravelled < activeRoute.durationDays || pendingEventId !== null)) {
            active = { routeId: activeRoute.id, startedDay, daysTravelled, pendingEventId };
        }
        return {
            completedRouteIds,
            discoveredFindings: [...discoveredFindings],
            active,
            history: history.slice(-30)
        };
    }

    function getMountainExpeditionProgress(state) {
        const expedition = normalizeMountainExpedition(state && state.mountainExpedition, state?.day || 1);
        const completed = new Set(expedition.completedRouteIds);
        const activeRoute = expedition.active && MOUNTAIN_EXPEDITION_ROUTES.find((route) =>
            route.id === expedition.active.routeId);
        const routes = MOUNTAIN_EXPEDITION_ROUTES.map((route, index) => ({
            ...route,
            completed: completed.has(route.id),
            unlocked: !activeRoute && !completed.has(route.id) && index === expedition.completedRouteIds.length,
            supplies: route.supplies.map((supply) => ({
                ...supply,
                count: state && state.inventory && Number.isFinite(state.inventory[supply.itemId])
                    ? Math.max(0, Math.floor(state.inventory[supply.itemId]))
                    : 0
            }))
        }));
        const route = activeRoute || null;
        const event = route && expedition.active.pendingEventId
            ? route.events.find((item) => item.id === expedition.active.pendingEventId) || null
            : null;
        return {
            routes,
            completedRouteIds: expedition.completedRouteIds,
            discoveredFindings: expedition.discoveredFindings.map((findingId) =>
                MOUNTAIN_EXPEDITION_ROUTES.flatMap((item) => [item.finding]).find((finding) => finding.id === findingId)
            ).filter(Boolean),
            active: route ? { ...expedition.active, route, event } : null,
            history: expedition.history,
            completedCount: expedition.completedRouteIds.length,
            totalRoutes: MOUNTAIN_EXPEDITION_ROUTES.length
        };
    }

    function startMountainExpedition(state, routeId) {
        if (!state || !state.inventory || typeof state.inventory !== 'object' || Array.isArray(state.inventory)) {
            return { ok: false, code: 'invalid-state' };
        }
        if (!state.mountainExpedition || typeof state.mountainExpedition !== 'object') {
            state.mountainExpedition = { completedRouteIds: [], discoveredFindings: [], active: null, history: [] };
        }
        if (state.mountainExpedition.active) {
            return { ok: false, code: 'expedition-active' };
        }
        const route = MOUNTAIN_EXPEDITION_ROUTES.find((item) => item.id === routeId);
        if (!route) {
            return { ok: false, code: 'invalid-route' };
        }
        if (state.mountainExpedition.completedRouteIds.includes(route.id)) {
            return { ok: false, code: 'route-completed', route };
        }
        const routeIndex = MOUNTAIN_EXPEDITION_ROUTES.indexOf(route);
        if (routeIndex !== state.mountainExpedition.completedRouteIds.length) {
            return { ok: false, code: 'route-locked', route };
        }
        if (route.supplies.some((supply) => !Number.isInteger(state.inventory[supply.itemId]) ||
            state.inventory[supply.itemId] < supply.quantity)) {
            return { ok: false, code: 'not-enough-supplies', route };
        }
        for (const supply of route.supplies) {
            state.inventory[supply.itemId] -= supply.quantity;
        }
        state.mountainExpedition.active = {
            routeId: route.id,
            startedDay: Number.isInteger(state.day) && state.day > 0 ? state.day : 1,
            daysTravelled: 0,
            pendingEventId: null
        };
        return { ok: true, code: 'expedition-started', route };
    }

    function advanceMountainExpeditionDay(state) {
        const active = state && state.mountainExpedition && state.mountainExpedition.active;
        const route = active && MOUNTAIN_EXPEDITION_ROUTES.find((item) => item.id === active.routeId);
        if (!route) {
            return { ok: false, code: 'no-expedition' };
        }
        if (active.pendingEventId) {
            return { ok: false, code: 'choice-pending', route };
        }
        const event = route.events[active.daysTravelled];
        if (!event) {
            return { ok: false, code: 'route-finished', route };
        }
        active.daysTravelled += 1;
        active.pendingEventId = event.id;
        return { ok: true, code: 'event-ready', route, event, daysTravelled: active.daysTravelled };
    }

    function resolveMountainExpeditionChoice(state, choiceId) {
        const active = state && state.mountainExpedition && state.mountainExpedition.active;
        const route = active && MOUNTAIN_EXPEDITION_ROUTES.find((item) => item.id === active.routeId);
        const event = route && route.events.find((item) => item.id === active.pendingEventId);
        if (!event) {
            return { ok: false, code: 'no-pending-choice' };
        }
        const choice = event.choices.find((item) => item.id === choiceId);
        if (!choice) {
            return { ok: false, code: 'invalid-choice', event };
        }
        if (!hasInventorySpace(state, choice.rewardItemId)) {
            return { ok: false, code: 'inventory-full', event, choice };
        }
        state.inventory[choice.rewardItemId] = (state.inventory[choice.rewardItemId] || 0) + 1;
        active.pendingEventId = null;
        state.mountainExpedition.history.push({
            routeId: route.id,
            eventId: event.id,
            choiceId: choice.id,
            itemId: choice.rewardItemId,
            day: Number.isInteger(state.day) && state.day > 0 ? state.day : 1
        });
        state.mountainExpedition.history = state.mountainExpedition.history.slice(-30);
        if (active.daysTravelled < route.durationDays) {
            return { ok: true, code: 'choice-resolved', route, event, choice, rewardItemId: choice.rewardItemId };
        }
        state.mountainExpedition.completedRouteIds.push(route.id);
        const discovered = !state.mountainExpedition.discoveredFindings.includes(route.finding.id);
        if (discovered) {
            state.mountainExpedition.discoveredFindings.push(route.finding.id);
        }
        state.mountainExpedition.active = null;
        return {
            ok: true,
            code: 'expedition-completed',
            route,
            event,
            choice,
            rewardItemId: choice.rewardItemId,
            finding: discovered ? route.finding : null
        };
    }

    function enterHouse(state) {
        if (state.location !== 'farm') {
            return false;
        }
        state.location = 'house';
        state.player.x = 352;
        state.player.y = 320;
        state.player.direction = 0;
        state.player.walking = false;
        recordLocationVisit(state, 'house');
        return true;
    }

    function leaveHouse(state) {
        if (state.location !== 'house') {
            return false;
        }
        state.location = 'farm';
        state.player.x = 97;
        state.player.y = 137;
        state.player.direction = 0;
        state.player.walking = false;
        recordLocationVisit(state, 'farm');
        return true;
    }

    function normalizeState(raw, crops, evolutions, dialogues) {
        crops = getCropDefinitions(crops);
        if (!raw || typeof raw !== 'object' || raw.version !== 1) {
            return createInitialState(crops);
        }

        const state = createInitialState(crops);
        const cropIds = new Set(crops.map((crop) => crop.id));
        const cookingRecipeIds = new Set(COOKING_RECIPES.map((recipe) => recipe.id));
        state.favoriteCookingRecipes = Array.isArray(raw.favoriteCookingRecipes)
            ? [...new Set(raw.favoriteCookingRecipes.filter((id) => cookingRecipeIds.has(id)))]
            : [];
        state.favoriteSeeds = normalizeFavoriteSeedIds(raw.favoriteSeeds, crops);
        const inventoryIds = new Set();
        for (const crop of crops) {
            inventoryIds.add(crop.seed.id);
            inventoryIds.add(crop.product.id);
        }
        for (const product of getPreservedProductDefinitions(crops)) {
            inventoryIds.add(product.id);
        }
        for (const fish of FISH_DEFINITIONS) {
            inventoryIds.add(fish.id);
        }
        for (const item of MAIL_ITEMS) {
            inventoryIds.add(item.id);
        }
        for (const resource of WILD_RESOURCE_DEFINITIONS) {
            inventoryIds.add(resource.id);
        }
        inventoryIds.add(SPRINKLER_DEFINITION.id);
        inventoryIds.add(STONE_PATH_DEFINITION.inventoryId);
        inventoryIds.add(HONEY_PRODUCT.id);
        inventoryIds.add(CHICKEN_EGG_PRODUCT.id);
        inventoryIds.add(GOAT_STABLE_MILK_PRODUCT.id);
        for (const item of ANIMAL_AFFINITY_REWARD_PRODUCTS) {
            inventoryIds.add(item.id);
        }
        inventoryIds.add(FRUIT_BASKET_RECIPE.product.id);
        inventoryIds.add(GEODE_DEFINITION.id);
        inventoryIds.add(FIREFLY_ITEM.id);
        inventoryIds.add(FIREFLY_NET_ITEM.id);
        for (const mineral of MINERAL_DEFINITIONS) {
            inventoryIds.add(mineral.id);
        }
        for (const recipe of COOKING_RECIPES) {
            inventoryIds.add(recipe.product.id);
        }
        for (const decoration of PLACEABLE_DECORATION_DEFINITIONS) {
            inventoryIds.add(decoration.inventoryId);
        }
        for (const recipe of DYE_RECIPE_DEFINITIONS) {
            inventoryIds.add(recipe.inventoryId);
        }
        for (const furniture of HOUSE_FURNITURE_DEFINITIONS) {
            inventoryIds.add(furniture.inventoryId);
        }
        for (const npc of dialogues ? dialogues.npcs : []) {
            for (const entry of npc.dialogues) {
                for (const condition of entry.conditions) {
                    if (condition.type === 'has_item') {
                        inventoryIds.add(condition.key);
                    }
                }
                for (const action of entry.actions) {
                    if (action.type === 'give_item' || action.type === 'remove_item') {
                        inventoryIds.add(action.key);
                    }
                }
            }
        }

        state.farmName = normalizeFarmName(raw.farmName);
        state.day = Number.isInteger(raw.day) && raw.day > 0 ? raw.day : state.day;
        state.weeklyMarket = normalizeWeeklyMarket(raw.weeklyMarket, state.day, crops);
        state.harvestSeed = normalizeHarvestSeed(raw.harvestSeed);
        state.watchedTheaterShows = normalizeWatchedTheaterShows(raw.watchedTheaterShows, state.day);
        state.mountainExpedition = normalizeMountainExpedition(raw.mountainExpedition, state.day);
        state.snailRace = normalizeSnailRace(raw.snailRace, state.day, crops);
        const fireflyIds = new Set(FIREFLY_LOCATIONS.map((item) => item.id));
        const rawCapturedFireflies = raw.capturedFireflies && typeof raw.capturedFireflies === 'object' &&
            !Array.isArray(raw.capturedFireflies) ? raw.capturedFireflies : {};
        state.capturedFireflies = {
            day: state.day,
            ids: rawCapturedFireflies.day === state.day && Array.isArray(rawCapturedFireflies.ids)
                ? [...new Set(rawCapturedFireflies.ids.filter((id) => fireflyIds.has(id)))]
                : []
        };
        state.fishPond = normalizeFishPond(raw.fishPond, state.day);
        state.chickenCoop = normalizeChickenCoop(raw.chickenCoop, state.day);
        state.goatStable = normalizeGoatStable(raw.goatStable, state.day);
        state.hour = Number.isFinite(raw.hour) && raw.hour >= 6 && raw.hour < 24 ? raw.hour : state.hour;
        state.weather = weatherForDay(state.day);
        state.weatherJournal = normalizeWeatherJournal(raw.weatherJournal, state.day);
        state.weatherStationBuilt = raw.weatherStationBuilt === true;
        state.dialogueHistory = normalizeDialogueHistory(raw.dialogueHistory);
        state.dailyHarvestYield = Number.isFinite(raw.dailyHarvestYield)
            ? Math.max(0, Math.floor(raw.dailyHarvestYield))
            : 0;
        const rawRainwaterTank = raw.rainwaterTank && typeof raw.rainwaterTank === 'object' &&
            !Array.isArray(raw.rainwaterTank) ? raw.rainwaterTank : {};
        const rainwaterTankBuilt = rawRainwaterTank.built === true;
        const rainwaterTankWater = rainwaterTankBuilt && Number.isFinite(rawRainwaterTank.water)
            ? Math.max(0, Math.min(RAINWATER_TANK_CAPACITY, Math.floor(rawRainwaterTank.water)))
            : 0;
        const lastCollectedDay = rainwaterTankBuilt && Number.isInteger(rawRainwaterTank.lastCollectedDay) &&
            rawRainwaterTank.lastCollectedDay > 0 && rawRainwaterTank.lastCollectedDay <= state.day
            ? rawRainwaterTank.lastCollectedDay
            : null;
        state.rainwaterTank = {
            built: rainwaterTankBuilt,
            water: rainwaterTankWater,
            lastCollectedDay
        };
        state.rainbowDay = normalizeRainbowDay(raw.rainbowDay, state.day);
        const rawToolUpgrades = raw.toolUpgrades && typeof raw.toolUpgrades === 'object' && !Array.isArray(raw.toolUpgrades)
            ? raw.toolUpgrades
            : {};
        state.toolUpgrades = Object.fromEntries(Object.keys(TOOL_UPGRADE_DEFINITIONS).map((toolId) => [
            toolId,
            Number.isInteger(rawToolUpgrades[toolId]) ? Math.max(0, Math.min(1, rawToolUpgrades[toolId])) : 0
        ]));
        const rawToolDurability = raw.toolDurability && typeof raw.toolDurability === 'object' && !Array.isArray(raw.toolDurability)
            ? raw.toolDurability
            : {};
        state.toolDurability = Object.fromEntries(Object.keys(TOOL_UPGRADE_DEFINITIONS).map((toolId) => {
            const durability = rawToolDurability[toolId];
            return [toolId, state.toolUpgrades[toolId] > 0
                ? Number.isFinite(durability)
                    ? Math.max(0, Math.min(TOOL_DURABILITY_MAX, Math.floor(durability)))
                    : TOOL_DURABILITY_MAX
                : 0];
        }));
        state.miningToolUsesDay = state.day;
        state.miningToolUsesRemaining = raw.miningToolUsesDay === state.day && Number.isFinite(raw.miningToolUsesRemaining)
            ? Math.max(0, Math.min(getMiningToolLimit(state), Math.floor(raw.miningToolUsesRemaining)))
            : getMiningToolLimit(state);
        state.coins = Number.isFinite(raw.coins) ? Math.max(0, Math.floor(raw.coins)) : state.coins;
        state.farmLedger = normalizeFarmLedger(raw.farmLedger, state.day);
        state.dayActivity = normalizeDayActivity(raw.dayActivity);
        state.farmStatistics = normalizeFarmStatistics(raw.farmStatistics);
        const cropProductIds = crops.map((crop) => crop.product.id);
        const rawMarketPricePercents = raw.marketPricePercents && typeof raw.marketPricePercents === 'object' &&
            !Array.isArray(raw.marketPricePercents) ? raw.marketPricePercents : {};
        state.marketPricePercents = Object.fromEntries(cropProductIds.map((productId) => {
            const percent = rawMarketPricePercents[productId];
            return [productId, Number.isFinite(percent)
                ? Math.max(MARKET_PRICE_MIN_PERCENT, Math.min(MARKET_PRICE_MAX_PERCENT, Math.floor(percent)))
                : 100];
        }));
        const rawMarketPriceTrends = raw.marketPriceTrends && typeof raw.marketPriceTrends === 'object' &&
            !Array.isArray(raw.marketPriceTrends) ? raw.marketPriceTrends : {};
        state.marketPriceTrends = Object.fromEntries(cropProductIds.map((productId) => [
            productId,
            ['up', 'down', 'steady'].includes(rawMarketPriceTrends[productId]) ? rawMarketPriceTrends[productId] : 'steady'
        ]));
        state.marketSalesHistory = normalizeMarketSalesHistory(raw.marketSalesHistory, cropProductIds, state.day);
        state.farmExpansionLevel = Number.isInteger(raw.farmExpansionLevel)
            ? Math.max(0, Math.min(MAX_FARM_EXPANSION_LEVEL, raw.farmExpansionLevel))
            : 0;
        const beehiveSiteIds = new Set(BEEHIVE_SITES.map((site) => site.id));
        const seenBeehiveSiteIds = new Set();
        state.beehives = (Array.isArray(raw.beehives) ? raw.beehives : []).filter((beehive) => {
            if (!beehive || !beehiveSiteIds.has(beehive.siteId) || seenBeehiveSiteIds.has(beehive.siteId) ||
                !Number.isInteger(beehive.nextReadyDay) || beehive.nextReadyDay < 1) {
                return false;
            }
            seenBeehiveSiteIds.add(beehive.siteId);
            return true;
        }).map((beehive) => ({ siteId: beehive.siteId, nextReadyDay: beehive.nextReadyDay }));
        state.farmMonumentStage = Number.isInteger(raw.farmMonumentStage)
            ? Math.max(0, Math.min(FARM_MONUMENT_STAGES.length, raw.farmMonumentStage))
            : 0;
        state.farmSpecializationId = FARM_SPECIALIZATION_DEFINITIONS.some((item) => item.id === raw.farmSpecializationId)
            ? raw.farmSpecializationId
            : null;
        const greenhouseContributors = Array.isArray(raw.greenhouseContributors)
            ? [...new Set(raw.greenhouseContributors.filter((npcId) => GREENHOUSE_CONTRIBUTORS.includes(npcId)))]
            : [];
        state.greenhouseBuilt = raw.greenhouseBuilt === true || greenhouseContributors.length === GREENHOUSE_CONTRIBUTORS.length;
        state.meadowBridgeRepaired = raw.meadowBridgeRepaired === true;
        state.meadowRiverbankLandmarkObserved = state.meadowBridgeRepaired &&
            raw.meadowRiverbankLandmarkObserved === true;
        state.greenhouseContributors = state.greenhouseBuilt ? [...GREENHOUSE_CONTRIBUTORS] : greenhouseContributors;
        state.commercialSales = Number.isFinite(raw.commercialSales)
            ? Math.max(0, Math.floor(raw.commercialSales))
            : 0;
        state.inventory = {};
        for (const itemId of inventoryIds) {
            const count = raw.inventory && raw.inventory[itemId];
            const missingLegacyNet = itemId === FIREFLY_NET_ITEM.id &&
                (!raw.inventory || !Object.hasOwn(raw.inventory, itemId));
            state.inventory[itemId] = missingLegacyNet
                ? 1
                : Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
        }
        const rawProtectedProducts = raw.protectedProducts && typeof raw.protectedProducts === 'object' &&
            !Array.isArray(raw.protectedProducts) ? raw.protectedProducts : {};
        const cropProductIdsForProtection = new Set(crops.map((crop) => crop.product.id));
        state.protectedProducts = {};
        for (const product of getSellableProducts(crops)) {
            const protection = rawProtectedProducts[product.id];
            if (cropProductIdsForProtection.has(product.id)) {
                if (protection === true) {
                    state.protectedProducts[product.id] = true;
                } else if (protection && typeof protection === 'object' && !Array.isArray(protection)) {
                    const qualities = Object.fromEntries(HARVEST_QUALITIES
                        .filter((quality) => protection[quality.id] === true)
                        .map((quality) => [quality.id, true]));
                    if (Object.keys(qualities).length > 0) {
                        state.protectedProducts[product.id] = qualities;
                    }
                }
            } else if (protection === true) {
                state.protectedProducts[product.id] = true;
            }
        }
        const cropsById = Object.fromEntries(crops.map((crop) => [crop.id, crop]));
        state.preservingBatches = normalizePreservingBatches(raw.preservingBatches, state, cropsById);
        state.seedPressBuilt = raw.seedPressBuilt === true;
        state.seedPressBatch = normalizeSeedPressBatch(raw.seedPressBatch, state, cropsById);
        const rawCropQualityInventory = raw.cropQualityInventory && typeof raw.cropQualityInventory === 'object' &&
            !Array.isArray(raw.cropQualityInventory)
            ? raw.cropQualityInventory
            : {};
        state.cropQualityInventory = Object.fromEntries(crops.map((crop) => [
            crop.product.id,
            normalizeCropQualityCounts(rawCropQualityInventory[crop.product.id], state.inventory[crop.product.id])
        ]));
        const rawStorageChest = raw.storageChest && typeof raw.storageChest === 'object' && !Array.isArray(raw.storageChest)
            ? raw.storageChest
            : {};
        state.storageChest = Object.fromEntries([...inventoryIds].map((itemId) => {
            const count = rawStorageChest[itemId];
            return [itemId, Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0];
        }));
        const rawStorageChestQualities = raw.storageChestCropQualityInventory &&
            typeof raw.storageChestCropQualityInventory === 'object' && !Array.isArray(raw.storageChestCropQualityInventory)
            ? raw.storageChestCropQualityInventory
            : {};
        state.storageChestCropQualityInventory = Object.fromEntries(crops.map((crop) => [
            crop.product.id,
            normalizeCropQualityCounts(rawStorageChestQualities[crop.product.id], state.storageChest[crop.product.id])
        ]));
        const rawWildResourceReadyDays = raw.wildResourceReadyDays && typeof raw.wildResourceReadyDays === 'object' &&
            !Array.isArray(raw.wildResourceReadyDays)
            ? raw.wildResourceReadyDays
            : {};
        state.wildResourceReadyDays = Object.fromEntries(WILD_RESOURCE_DEFINITIONS.map((resource) => {
            const readyDay = rawWildResourceReadyDays[resource.id];
            return [resource.id, Number.isInteger(readyDay) && readyDay > 0 ? readyDay : 1];
        }));
        const wildResourceIds = new Set(WILD_RESOURCE_DEFINITIONS.map((resource) => resource.id));
        const discoveredWildResources = new Set(Array.isArray(raw.discoveredWildResources)
            ? raw.discoveredWildResources.filter((resourceId) => wildResourceIds.has(resourceId))
            : []);
        for (const resource of WILD_RESOURCE_DEFINITIONS) {
            if (state.inventory[resource.id] > 0) {
                discoveredWildResources.add(resource.id);
            }
        }
        state.discoveredWildResources = [...discoveredWildResources];
        const rawMineralVeinReadyDays = raw.mineralVeinReadyDays && typeof raw.mineralVeinReadyDays === 'object' &&
            !Array.isArray(raw.mineralVeinReadyDays)
            ? raw.mineralVeinReadyDays
            : {};
        state.mineralVeinReadyDays = Object.fromEntries(MINERAL_VEIN_DEFINITIONS.map((vein) => {
            const readyDay = rawMineralVeinReadyDays[vein.id];
            return [vein.id, Number.isInteger(readyDay) && readyDay > 0 ? readyDay : 1];
        }));
        const geodeRewardIds = new Set(GEODE_REWARD_DEFINITIONS.map((item) => item.id));
        state.discoveredGeodeContents = Array.isArray(raw.discoveredGeodeContents)
            ? [...new Set(raw.discoveredGeodeContents.filter((itemId) => geodeRewardIds.has(itemId)))]
            : [];
        const riverDebrisIds = new Set(RIVER_DEBRIS.map((debris) => debris.id));
        state.riverDebrisCollected = Array.isArray(raw.riverDebrisCollected)
            ? [...new Set(raw.riverDebrisCollected.filter((debrisId) => riverDebrisIds.has(debrisId)))]
            : [];
        const streamBridgeIds = new Set(STREAM_BRIDGES.map((bridge) => bridge.id));
        state.streamBridges = Array.isArray(raw.streamBridges)
            ? [...new Set(raw.streamBridges.filter((bridgeId) => streamBridgeIds.has(bridgeId)))]
            : [];
        state.riverRestorationRewarded = RIVER_DEBRIS.every((debris) => state.riverDebrisCollected.includes(debris.id));

        if (Array.isArray(raw.plots)) {
            state.plots = ALL_PLOT_POSITIONS.map((position, index) => {
                const source = raw.plots[index];
                const crop = source && crops.find((item) => item.id === source.cropId);
                if (!source) {
                    return emptyPlot();
                }
                const rotationHistory = normalizeRotationHistory(source.rotationHistory, cropIds);
                const rotationYieldRemainder = normalizeRotationYieldRemainder(source.rotationYieldRemainder);
                const name = normalizePlotName(source.name);
                if (!crop) {
                    return {
                        ...emptyPlot(rotationHistory, rotationYieldRemainder, name),
                        weed: source.weed === true && ['farm', 'meadow'].includes(position.location) &&
                            isFarmPlotUnlocked(state, index)
                    };
                }
                if (!isFarmPlotUnlocked(state, index) ||
                    (crop.greenhouseOnly && (position.location !== 'greenhouse' || !state.greenhouseBuilt))) {
                    return emptyPlot([], 0, name);
                }
                const hasAdjacentWeedPlot = getAdjacentPlotIndices(index).some((neighborIndex) => {
                    const neighborPosition = ALL_PLOT_POSITIONS[neighborIndex];
                    const neighborPlot = raw.plots[neighborIndex];
                    return neighborPosition && ['farm', 'meadow'].includes(neighborPosition.location) &&
                        isFarmPlotUnlocked(state, neighborIndex) && neighborPlot && neighborPlot.weed === true &&
                        !neighborPlot.cropId;
                });
                const weedDelayHours = hasAdjacentWeedPlot ? WEED_GROWTH_DELAY_HOURS : 0;
                const weedDelayDays = hasAdjacentWeedPlot ? 1 : 0;
                return {
                    cropId: source.cropId,
                    name,
                    growthHours: Number.isFinite(source.growthHours)
                        ? Math.max(0, Math.min(crop.growth.hours + weedDelayHours, source.growthHours))
                        : 0,
                    ...(crop.fruitTree ? {
                        fruitTreeDays: Number.isInteger(source.fruitTreeDays)
                            ? Math.max(0, Math.min(crop.fruitTree.maturationDays + weedDelayDays, source.fruitTreeDays))
                            : 0,
                        fruitTreeHarvested: source.fruitTreeHarvested === true
                    } : {}),
                    wateredDay: source.wateredDay === state.day ? state.day : -1,
                    wateringStreak: Number.isInteger(source.wateringStreak) && Number.isInteger(source.lastWateredDay) &&
                        source.lastWateredDay > 0 && source.lastWateredDay <= state.day
                        ? Math.max(0, Math.min(365, source.wateringStreak))
                        : 0,
                    lastWateredDay: Number.isInteger(source.lastWateredDay) && source.lastWateredDay > 0 && source.lastWateredDay <= state.day
                        ? source.lastWateredDay
                        : source.wateredDay === state.day ? state.day : -1,
                    weed: false,
                    rotationHistory,
                    rotationYieldRemainder
                };
            });
        }
        const seenSprinklerPlots = new Set();
        state.sprinklers = Array.isArray(raw.sprinklers)
            ? raw.sprinklers.filter((sprinkler) => {
                const index = sprinkler && sprinkler.plotIndex;
                const position = Number.isInteger(index) ? ALL_PLOT_POSITIONS[index] : null;
                if (!position || position.location !== 'farm' || !isFarmPlotUnlocked(state, index) ||
                    state.plots[index].cropId || seenSprinklerPlots.has(index)) {
                    return false;
                }
                seenSprinklerPlots.add(index);
                return true;
            }).map((sprinkler) => ({ plotIndex: sprinkler.plotIndex }))
            : [];
        const discoveredCrops = new Set(
            Array.isArray(raw.discoveredCrops)
                ? raw.discoveredCrops.filter((cropId) => cropIds.has(cropId))
                : []
        );
        for (const plot of state.plots) {
            if (plot.cropId) {
                discoveredCrops.add(plot.cropId);
            }
        }
        for (const crop of crops) {
            if (state.inventory[crop.product.id] > 0) {
                discoveredCrops.add(crop.id);
            }
        }
        state.discoveredCrops = [...discoveredCrops];

        if (raw.player && Number.isFinite(raw.player.x) && Number.isFinite(raw.player.y)) {
            state.player = {
                x: Math.max(0, Math.min(WORLD.width - 32, raw.player.x)),
                y: Math.max(0, Math.min(WORLD.height - 32, raw.player.y))
            };
        }
        state.location = Object.hasOwn(LOCATION_NAMES, raw.location) &&
            (raw.location !== 'greenhouse' || state.greenhouseBuilt) &&
            (raw.location !== 'meadow-riverbank' || state.meadowBridgeRepaired) ? raw.location : 'farm';
        const rawExploredLocations = Array.isArray(raw.exploredLocations) ? raw.exploredLocations : ['farm'];
        state.exploredLocations = [...new Set(rawExploredLocations.filter((location) =>
            Object.hasOwn(EXPLORATION_NOTES, location) && (location !== 'greenhouse' || state.greenhouseBuilt) &&
            (location !== 'meadow-riverbank' || state.meadowBridgeRepaired)
        ))];
        if (!state.exploredLocations.includes(state.location)) {
            state.exploredLocations.push(state.location);
        }
        const rawExploredLocationDays = raw.exploredLocationDays && typeof raw.exploredLocationDays === 'object' &&
            !Array.isArray(raw.exploredLocationDays) ? raw.exploredLocationDays : {};
        state.exploredLocationDays = Object.fromEntries(state.exploredLocations.map((location) => {
            const recordedDay = rawExploredLocationDays[location];
            const day = Number.isInteger(recordedDay) && recordedDay > 0 && recordedDay <= state.day
                ? recordedDay
                : location === 'farm' ? 1 : state.day;
            return [location, day];
        }));
        state.creatureRefuge = normalizeCreatureRefuge(raw.creatureRefuge, state.day);
        const postcardIds = new Set(POSTCARD_DEFINITIONS.map((postcard) => postcard.id));
        state.discoveredPostcards = Array.isArray(raw.discoveredPostcards)
            ? [...new Set(raw.discoveredPostcards.filter((postcardId) => postcardIds.has(postcardId)))]
            : [];
        for (const postcard of POSTCARD_DEFINITIONS) {
            if (state.exploredLocations.includes(postcard.location) && !state.discoveredPostcards.includes(postcard.id)) {
                state.discoveredPostcards.push(postcard.id);
            }
        }
        state.mapMarkers = normalizeMapMarkers(raw.mapMarkers);
        state.barterCompletedDay = Number.isInteger(raw.barterCompletedDay) &&
            raw.barterCompletedDay > 0 && raw.barterCompletedDay <= state.day ? raw.barterCompletedDay : 0;
        state.barterHistory = normalizeBarterHistory(raw.barterHistory, state.day);
        if (state.barterHistory.some((entry) => entry.day === state.day)) {
            state.barterCompletedDay = state.day;
        }
        const merchantVisit = getTravelingMerchantVisit(state.day, crops);
        const merchantProductIds = new Set(merchantVisit ? merchantVisit.products.map((item) => item.itemId) : []);
        state.travelingMerchantPurchases = Array.isArray(raw.travelingMerchantPurchases)
            ? [...new Set(raw.travelingMerchantPurchases.filter((itemId) => merchantProductIds.has(itemId)))]
            : [];
        const rawHarvestShowcase = raw.harvestShowcase && typeof raw.harvestShowcase === 'object' &&
            !Array.isArray(raw.harvestShowcase) ? raw.harvestShowcase : null;
        const showcaseItem = rawHarvestShowcase && getHarvestShowcaseItems(crops)
            .find((item) => item.id === rawHarvestShowcase.itemId);
        const showcasePlacedDay = rawHarvestShowcase && rawHarvestShowcase.placedDay;
        if (showcaseItem && Number.isInteger(showcasePlacedDay) && showcasePlacedDay > 0 &&
            showcasePlacedDay <= state.day) {
            const visitorIds = Array.isArray(rawHarvestShowcase.visitorIds)
                ? [...new Set(rawHarvestShowcase.visitorIds.filter((npcId) =>
                    Object.hasOwn(HARVEST_SHOWCASE_TASTES, npcId)
                ))]
                : [];
            const readyDay = showcasePlacedDay < state.day &&
                rawHarvestShowcase.readyDay === showcasePlacedDay + 1 &&
                rawHarvestShowcase.readyDay <= state.day
                ? rawHarvestShowcase.readyDay
                : showcasePlacedDay < state.day ? showcasePlacedDay + 1 : null;
            const estimatedTip = visitorIds.reduce((total, npcId) => total +
                (HARVEST_SHOWCASE_TASTES[npcId] === showcaseItem.category
                    ? HARVEST_SHOWCASE_FAVORITE_TIP
                    : HARVEST_SHOWCASE_OTHER_TIP), 0);
            const tipAmount = readyDay
                ? rawHarvestShowcase.readyDay === readyDay && Number.isFinite(rawHarvestShowcase.tipAmount)
                    ? Math.max(0, Math.min(999, Math.floor(rawHarvestShowcase.tipAmount)))
                    : estimatedTip
                : 0;
            state.harvestShowcase = {
                itemId: showcaseItem.id,
                category: showcaseItem.category,
                placedDay: showcasePlacedDay,
                visitorIds,
                tipAmount,
                readyDay
            };
        }
        const seasonalFairAwardKeys = new Set();
        state.seasonalFairAwards = Array.isArray(raw.seasonalFairAwards)
            ? raw.seasonalFairAwards.filter((award) => {
                if (!award || typeof award !== 'object' || !Number.isInteger(award.day) || award.day < 1 ||
                    award.day > state.day || !isSeasonalFairDay(award.day) ||
                    !SEASONAL_FAIR_ACTIVITIES.some((activity) => activity.id === award.activityId)) {
                    return false;
                }
                const key = `${award.day}:${award.activityId}`;
                if (seasonalFairAwardKeys.has(key)) {
                    return false;
                }
                seasonalFairAwardKeys.add(key);
                return true;
            }).map((award) => ({ day: award.day, activityId: award.activityId }))
            : [];
        const rawSharedMeal = raw.sharedMeal && typeof raw.sharedMeal === 'object' && !Array.isArray(raw.sharedMeal)
            ? raw.sharedMeal
            : null;
        const sharedMealRecipe = rawSharedMeal && COOKING_RECIPES.find((recipe) =>
            recipe.id === rawSharedMeal.recipeId && recipe.product.sellable !== false
        );
        const villageNpcIds = new Set(NPC_LAYOUT.filter((npc) => npc.location === 'village').map((npc) => npc.id));
        if (sharedMealRecipe && villageNpcIds.has(rawSharedMeal.npcId) &&
            Number.isFinite(rawSharedMeal.startX) && Number.isFinite(rawSharedMeal.startY) &&
            Number.isFinite(rawSharedMeal.elapsed) && ['approaching', 'eating'].includes(rawSharedMeal.phase)) {
            const duration = rawSharedMeal.phase === 'approaching' ? SHARED_MEAL_WALK_SECONDS : SHARED_MEAL_EAT_SECONDS;
            state.sharedMeal = {
                recipeId: sharedMealRecipe.id,
                npcId: rawSharedMeal.npcId,
                startX: Math.max(0, Math.min(WORLD.width - 32, rawSharedMeal.startX)),
                startY: Math.max(0, Math.min(WORLD.height - 32, rawSharedMeal.startY)),
                elapsed: Math.max(0, Math.min(duration, rawSharedMeal.elapsed)),
                phase: rawSharedMeal.phase
            };
        }
        const constellationIds = new Set(CONSTELLATION_DEFINITIONS.map((item) => item.id));
        state.observedConstellations = Array.isArray(raw.observedConstellations)
            ? [...new Set(raw.observedConstellations.filter((id) => constellationIds.has(id)))]
            : [];
        const museumProductIds = new Set(getMuseumProducts(crops).map((item) => item.id));
        state.museumDonations = Array.isArray(raw.museumDonations)
            ? [...new Set(raw.museumDonations.filter((itemId) => museumProductIds.has(itemId)))]
            : [];
        state.selectedSeed = cropIds.has(raw.selectedSeed) ? raw.selectedSeed : state.selectedSeed;
        const selectedCrop = crops.find((crop) => crop.id === state.selectedSeed);
        if (selectedCrop && selectedCrop.greenhouseOnly &&
            (!state.greenhouseBuilt || state.location !== 'greenhouse')) {
            state.selectedSeed = crops.find((crop) => !crop.greenhouseOnly)?.id || 'lechuga';
        }
        state.decorations = [];
        if (Array.isArray(raw.decorations)) {
            for (const decoration of raw.decorations) {
                if (!decoration || typeof decoration !== 'object' ||
                    !PLACEABLE_DECORATION_DEFINITIONS.some((item) => item.id === decoration.id) ||
                    decorationPositionError(state, decoration)) {
                    continue;
                }
                const normalizedDecoration = { id: decoration.id, x: decoration.x, y: decoration.y };
                const decorationName = normalizeDecorationName(decoration.name);
                if (decorationName.length > 0 && decorationName.length <= MAX_DECORATION_NAME_LENGTH) {
                    normalizedDecoration.name = decorationName;
                }
                if (decoration.id === BIRD_FEEDER_DEFINITION.id) {
                    if (state.decorations.some((item) => item.id === decoration.id)) {
                        continue;
                    }
                    normalizedDecoration.feedDay = Number.isInteger(decoration.feedDay) && decoration.feedDay > 0 &&
                        decoration.feedDay <= state.day
                        ? decoration.feedDay
                        : null;
                }
                if (decoration.id === 'farol') {
                    normalizedDecoration.fireflies = Number.isFinite(decoration.fireflies)
                        ? Math.max(0, Math.min(FIREFLY_LANTERN_CAPACITY, Math.floor(decoration.fireflies)))
                        : 0;
                }
                const dye = DYE_RECIPE_DEFINITIONS.find((item) => item.id === decoration.tintId);
                const definition = PLACEABLE_DECORATION_DEFINITIONS.find((item) => item.id === decoration.id);
                if (dye && definition && definition.tintable) {
                    normalizedDecoration.tintId = dye.id;
                }
                state.decorations.push(normalizedDecoration);
            }
        }
        state.stonePaths = [];
        if (Array.isArray(raw.stonePaths)) {
            for (const path of raw.stonePaths) {
                if (!path || typeof path !== 'object' || stonePathPositionError(state, path, false) ||
                    state.stonePaths.some((placed) => placed.x === path.x && placed.y === path.y)) {
                    continue;
                }
                state.stonePaths.push({ x: path.x, y: path.y });
            }
        }
        state.houseFurniture = [];
        if (Array.isArray(raw.houseFurniture)) {
            for (const furniture of raw.houseFurniture) {
                if (!furniture || typeof furniture !== 'object' ||
                    !HOUSE_FURNITURE_DEFINITIONS.some((item) => item.id === furniture.id) ||
                    houseFurniturePositionError(state, furniture)) {
                    continue;
                }
                state.houseFurniture.push({ id: furniture.id, x: furniture.x, y: furniture.y });
            }
        }
        const selectedDecoration = PLACEABLE_DECORATION_DEFINITIONS.find((item) => item.id === raw.selectedDecorationId);
        state.selectedDecorationId = selectedDecoration && state.inventory[selectedDecoration.inventoryId] > 0
            ? selectedDecoration.id
            : null;
        const selectedFurniture = HOUSE_FURNITURE_DEFINITIONS.find((item) => item.id === raw.selectedFurnitureId);
        state.selectedFurnitureId = selectedFurniture && state.inventory[selectedFurniture.inventoryId] > 0
            ? selectedFurniture.id
            : null;
        if (raw.flags && typeof raw.flags === 'object' && !Array.isArray(raw.flags)) {
            state.flags = raw.flags;
        }
        if (raw.quests && typeof raw.quests === 'object' && !Array.isArray(raw.quests)) {
            state.quests = raw.quests;
        }
        const rawFriendship = raw.friendship && typeof raw.friendship === 'object' && !Array.isArray(raw.friendship)
            ? raw.friendship
            : {};
        const rawFriendshipTalkedDay = raw.friendshipTalkedDay && typeof raw.friendshipTalkedDay === 'object' && !Array.isArray(raw.friendshipTalkedDay)
            ? raw.friendshipTalkedDay
            : {};
        const rawFriendshipGiftedDay = raw.friendshipGiftedDay && typeof raw.friendshipGiftedDay === 'object' && !Array.isArray(raw.friendshipGiftedDay)
            ? raw.friendshipGiftedDay
            : {};
        const rawFruitBasketDeliveries = raw.fruitBasketDeliveries && typeof raw.fruitBasketDeliveries === 'object' &&
            !Array.isArray(raw.fruitBasketDeliveries)
            ? raw.fruitBasketDeliveries
            : {};
        for (const npc of NPC_LAYOUT) {
            const friendship = rawFriendship[npc.id];
            state.friendship[npc.id] = Number.isFinite(friendship)
                ? Math.max(0, Math.min(MAX_FRIENDSHIP, Math.floor(friendship)))
                : 0;
            const talkedDay = rawFriendshipTalkedDay[npc.id];
            if (Number.isInteger(talkedDay) && talkedDay > 0 && talkedDay <= state.day) {
                state.friendshipTalkedDay[npc.id] = talkedDay;
            }
        }
        for (const npcId of Object.keys(NPC_BIRTHDAYS)) {
            const giftedDay = rawFriendshipGiftedDay[npcId];
            if (Number.isInteger(giftedDay) && giftedDay > 0 && giftedDay <= state.day) {
                state.friendshipGiftedDay[npcId] = giftedDay;
            }
            const delivery = rawFruitBasketDeliveries[npcId];
            if (delivery && typeof delivery === 'object' && !Array.isArray(delivery) &&
                Number.isInteger(delivery.day) && delivery.day > 0 && delivery.day <= state.day) {
                state.fruitBasketDeliveries[npcId] = {
                    day: delivery.day,
                    favoriteFruit: FRUIT_BASKET_PREFERENCES[npcId]
                };
            }
        }
        state.upgrades = {
            wateringCan: Boolean(raw.upgrades && raw.upgrades.wateringCan === true)
        };
        state.seedOrders = normalizeSeedOrders(raw.seedOrders, state.day, crops);
        state.dailyOrders = normalizeDailyOrders(raw.dailyOrders, state.day, crops);
        state.dailyRumors = normalizeDailyRumors(raw.dailyRumors, state.day, crops);
        state.lastVillageNewsRead = normalizeLastVillageNewsRead(raw.lastVillageNewsRead, state.day, crops, dialogues);

        const evolutionData = Array.isArray(evolutions) ? evolutions : [];
        const speciesIds = new Set(['brota']);
        for (const evolution of evolutionData) {
            speciesIds.add(evolution.from);
            speciesIds.add(evolution.to);
        }
        const discoveredSpeciesIds = new Set([...speciesIds, RAINBOW_CREATURE_ID]);
        if (raw.companion && speciesIds.has(raw.companion.species)) {
            state.companion = {
                species: raw.companion.species,
                days: Number.isInteger(raw.companion.days) ? Math.max(0, raw.companion.days) : 0,
                task: 'none',
                weatherAffinityLastDay: Number.isInteger(raw.companion.weatherAffinityLastDay) &&
                    raw.companion.weatherAffinityLastDay > 0 && raw.companion.weatherAffinityLastDay <= state.day
                    ? raw.companion.weatherAffinityLastDay
                    : null,
                bond: Number.isInteger(raw.companion.bond)
                    ? Math.max(0, Math.min(MAX_COMPANION_BOND, raw.companion.bond))
                    : 0,
                careLastDay: Number.isInteger(raw.companion.careLastDay) &&
                    raw.companion.careLastDay > 0 && raw.companion.careLastDay <= state.day
                    ? raw.companion.careLastDay
                    : null
            };
        }
        const savedCompanionTask = raw.companion && raw.companion.task;
        state.companion.task = isCompanionTaskUnlocked(state, savedCompanionTask, evolutionData)
            ? savedCompanionTask
            : 'none';
        state.discoveredCreatures = Array.isArray(raw.discoveredCreatures)
            ? [...new Set(raw.discoveredCreatures.filter((speciesId) => discoveredSpeciesIds.has(speciesId)))]
            : [];
        const wildPlantIds = new Set(WILD_PLANT_RESOURCE_IDS);
        const discoveredWildPlants = new Set(Array.isArray(raw.discoveredWildPlants)
            ? raw.discoveredWildPlants.filter((resourceId) => wildPlantIds.has(resourceId))
            : []);
        for (const resourceId of WILD_PLANT_RESOURCE_IDS) {
            if (state.inventory[resourceId] > 0) {
                discoveredWildPlants.add(resourceId);
            }
        }
        state.discoveredWildPlants = [...discoveredWildPlants];
        const fishIds = new Set(FISH_DEFINITIONS.map((fish) => fish.id));
        const discoveredFish = new Set(Array.isArray(raw.discoveredFish)
            ? raw.discoveredFish.filter((fishId) => fishIds.has(fishId))
            : []);
        const rawFishRecords = raw.fishRecords && typeof raw.fishRecords === 'object' && !Array.isArray(raw.fishRecords)
            ? raw.fishRecords
            : {};
        state.fishRecords = Object.fromEntries(FISH_DEFINITIONS.flatMap((fish) => {
            const lengthCm = rawFishRecords[fish.id];
            if (!Number.isInteger(lengthCm) || lengthCm < fish.minimumLengthCm || lengthCm > fish.maximumLengthCm) {
                return [];
            }
            discoveredFish.add(fish.id);
            return [[fish.id, lengthCm]];
        }));
        for (const fish of FISH_DEFINITIONS) {
            if (state.inventory[fish.id] > 0) {
                discoveredFish.add(fish.id);
            }
        }
        state.discoveredFish = [...discoveredFish];
        const recipeIds = new Set(COOKING_RECIPES.map((recipe) => recipe.id));
        if (Array.isArray(raw.discoveredCookingRecipes)) {
            state.discoveredCookingRecipes = [...new Set(raw.discoveredCookingRecipes.filter((recipeId) => recipeIds.has(recipeId)))];
        } else {
            const discoveredRecipes = new Set(INITIAL_COOKING_RECIPE_IDS);
            for (const recipe of COOKING_RECIPES) {
                if ((state.inventory[recipe.product.id] || 0) > 0) {
                    discoveredRecipes.add(recipe.id);
                }
            }
            state.discoveredCookingRecipes = [...discoveredRecipes];
        }
        state.recipeBookVersion = 1;
        const birdIds = new Set(BIRD_SPECIES.map((bird) => bird.id));
        state.discoveredBirds = Array.isArray(raw.discoveredBirds)
            ? [...new Set(raw.discoveredBirds.filter((birdId) => birdIds.has(birdId)))]
            : [];
        const butterflyIds = new Set(BUTTERFLY_SPECIES.map((butterfly) => butterfly.id));
        state.discoveredButterflies = Array.isArray(raw.discoveredButterflies)
            ? [...new Set(raw.discoveredButterflies.filter((butterflyId) => butterflyIds.has(butterflyId)))]
            : [];
        const observatoryFireflyIds = new Set(OBSERVATORY_FIREFLIES.map((firefly) => firefly.id));
        state.discoveredObservatoryFireflies = Array.isArray(raw.discoveredObservatoryFireflies)
            ? [...new Set(raw.discoveredObservatoryFireflies.filter((fireflyId) => observatoryFireflyIds.has(fireflyId)))]
            : [];
        const speciesLineage = [];
        let speciesId = state.companion.species;
        while (speciesId && !speciesLineage.includes(speciesId)) {
            speciesLineage.unshift(speciesId);
            const previousEvolution = evolutionData.find((evolution) => evolution.to === speciesId);
            if (!previousEvolution) {
                break;
            }
            speciesId = previousEvolution.from;
        }
        for (const discoveredSpeciesId of speciesLineage) {
            discoverCreature(state, discoveredSpeciesId);
        }
        const rawAchievementStats = raw.achievementStats && typeof raw.achievementStats === 'object' && !Array.isArray(raw.achievementStats)
            ? raw.achievementStats
            : {};
        state.achievementStats = {
            harvests: Number.isFinite(rawAchievementStats.harvests) ? Math.max(0, Math.floor(rawAchievementStats.harvests)) : 0,
            ordersCompleted: Number.isFinite(rawAchievementStats.ordersCompleted)
                ? Math.max(0, Math.floor(rawAchievementStats.ordersCompleted))
                : 0
        };
        const achievementIds = new Set(ACHIEVEMENT_DEFINITIONS.map((achievement) => achievement.id));
        state.achievements = Array.isArray(raw.achievements)
            ? [...new Set(raw.achievements.filter((achievementId) => achievementIds.has(achievementId)))]
            : [];
        updateAchievements(state);
        const savedOutfit = OUTFIT_DEFINITIONS.find((outfit) => outfit.id === raw.selectedOutfitId);
        state.selectedOutfitId = savedOutfit && isOutfitUnlocked(state, savedOutfit) ? savedOutfit.id : 'tradicional';
        return state;
    }

    function normalizeSaveSlots(rawSlots) {
        if (!Array.isArray(rawSlots)) {
            return [];
        }
        const seen = new Set();
        return rawSlots.filter((slot) => {
            if (!slot || typeof slot !== 'object' || Array.isArray(slot)
                || !SAVE_SLOT_IDS.includes(slot.id) || seen.has(slot.id)
                || !slot.state || typeof slot.state !== 'object' || Array.isArray(slot.state)) {
                return false;
            }
            seen.add(slot.id);
            return true;
        }).slice(0, SAVE_SLOT_IDS.length).map((slot) => ({
            id: slot.id,
            name: `Partida ${SAVE_SLOT_IDS.indexOf(slot.id) + 1}`,
            state: slot.state
        }));
    }

    function createSaveSlot(rawSlots, state) {
        if (!state || typeof state !== 'object' || Array.isArray(state)) {
            return null;
        }
        const slots = normalizeSaveSlots(rawSlots);
        const id = SAVE_SLOT_IDS.find((slotId) => !slots.some((slot) => slot.id === slotId));
        if (!id) {
            return null;
        }
        const slot = {
            id,
            name: `Partida ${SAVE_SLOT_IDS.indexOf(id) + 1}`,
            state
        };
        return { slots: [...slots, slot], slot };
    }

    function migrateLegacySave(state) {
        const migrated = createSaveSlot([], state);
        return migrated ? migrated.slots : [];
    }

    function updateSaveSlot(rawSlots, slotId, state) {
        if (!state || typeof state !== 'object' || Array.isArray(state)) {
            return normalizeSaveSlots(rawSlots);
        }
        return normalizeSaveSlots(rawSlots).map((slot) => slot.id === slotId
            ? { ...slot, state }
            : slot);
    }

    function deleteSaveSlot(rawSlots, slotId) {
        return normalizeSaveSlots(rawSlots).filter((slot) => slot.id !== slotId);
    }

    function confirmSaveSlotDeletion(rawSlots, slotId, confirmDeletion) {
        const slot = normalizeSaveSlots(rawSlots).find((item) => item.id === slotId);
        if (!slot || typeof confirmDeletion !== 'function') {
            return false;
        }
        return confirmDeletion(`¿Borrar ${slot.name}? Las demás partidas no cambiarán.`) === true;
    }

    function isAllowedControlCode(code, action) {
        if (typeof code !== 'string' || !/^(?:Key[A-Z]|Digit[0-9]|Arrow(?:Up|Down|Left|Right)|Space)$/.test(code)) {
            return false;
        }
        if (RESERVED_CONTROL_CODES.has(code)) {
            return false;
        }
        const arrowAction = ARROW_CONTROL_ACTIONS[code];
        return !arrowAction || arrowAction === action;
    }

    function normalizeControlSettings(raw) {
        const settings = {
            keys: { ...DEFAULT_CONTROL_SETTINGS.keys },
            movementSpeed: DEFAULT_CONTROL_SETTINGS.movementSpeed
        };
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
            return settings;
        }

        const rawKeys = raw.keys;
        if (rawKeys && typeof rawKeys === 'object' && !Array.isArray(rawKeys) &&
            CONTROL_ACTIONS.every((action) => Object.hasOwn(rawKeys, action))) {
            const candidateKeys = Object.fromEntries(CONTROL_ACTIONS.map((action) => [action, rawKeys[action]]));
            const assignedCodes = Object.values(candidateKeys);
            const validKeys = CONTROL_ACTIONS.every((action) => isAllowedControlCode(candidateKeys[action], action)) &&
                new Set(assignedCodes).size === assignedCodes.length;
            if (validKeys) {
                settings.keys = candidateKeys;
            }
        }

        if (Number.isFinite(raw.movementSpeed)) {
            settings.movementSpeed = Math.max(CONTROL_SPEED_MIN, Math.min(CONTROL_SPEED_MAX, Math.round(raw.movementSpeed)));
        }
        return settings;
    }

    function rebindControlKey(rawSettings, action, code) {
        if (!CONTROL_ACTIONS.includes(action)) {
            return { ok: false, code: 'invalid-action' };
        }
        if (typeof code !== 'string' || !/^(?:Key[A-Z]|Digit[0-9]|Arrow(?:Up|Down|Left|Right)|Space)$/.test(code)) {
            return { ok: false, code: 'invalid-key' };
        }
        if (!isAllowedControlCode(code, action)) {
            return { ok: false, code: 'reserved-key' };
        }

        const settings = normalizeControlSettings(rawSettings);
        if (CONTROL_ACTIONS.some((otherAction) => otherAction !== action && settings.keys[otherAction] === code)) {
            return { ok: false, code: 'duplicate-key' };
        }
        return {
            ok: true,
            settings: {
                ...settings,
                keys: { ...settings.keys, [action]: code }
            }
        };
    }

    function getControlActionForCode(rawSettings, code) {
        const settings = normalizeControlSettings(rawSettings);
        const action = CONTROL_ACTIONS.find((controlAction) => settings.keys[controlAction] === code);
        return action || (code === 'Space' ? 'interact' : ARROW_CONTROL_ACTIONS[code]);
    }

    function readControlSettings(storage) {
        try {
            const saved = storage.getItem(CONTROL_SETTINGS_KEY);
            return normalizeControlSettings(saved ? JSON.parse(saved) : null);
        } catch (error) {
            return normalizeControlSettings();
        }
    }

    function writeControlSettings(storage, rawSettings) {
        try {
            storage.setItem(CONTROL_SETTINGS_KEY, JSON.stringify(normalizeControlSettings(rawSettings)));
            return true;
        } catch (error) {
            return false;
        }
    }

    function normalizeAudioSettings(raw) {
        const settings = { ...DEFAULT_AUDIO_SETTINGS };
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
            return settings;
        }

        for (const channel of ['music', 'effects', 'ambience']) {
            if (Number.isFinite(raw[channel])) {
                settings[channel] = Math.max(0, Math.min(100, Math.round(raw[channel])));
            }
        }
        if (typeof raw.enabled === 'boolean') {
            settings.enabled = raw.enabled;
        }
        return settings;
    }

    function readAudioSettings(storage) {
        try {
            const saved = storage.getItem(AUDIO_SETTINGS_KEY);
            return normalizeAudioSettings(saved ? JSON.parse(saved) : null);
        } catch (error) {
            return normalizeAudioSettings();
        }
    }

    function writeAudioSettings(storage, rawSettings) {
        try {
            storage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(normalizeAudioSettings(rawSettings)));
            return true;
        } catch (error) {
            return false;
        }
    }

    function getMuseumProducts(crops) {
        const cropProducts = (Array.isArray(crops) ? crops : [])
            .filter((crop) => crop && crop.product && crop.product.id)
            .map((crop) => ({ ...crop.product, category: 'crop' }));
        const fish = FISH_DEFINITIONS.map((item) => ({ id: item.id, name: item.name, category: 'fish' }));
        const dishes = COOKING_RECIPES
            .filter((recipe) => recipe.product.sellable !== false)
            .map((recipe) => ({ id: recipe.product.id, name: recipe.product.name, category: 'dish' }));
        const special = WILD_RESOURCE_DEFINITIONS
            .filter((item) => item.museumable !== false)
            .map((item) => ({ id: item.id, name: item.name, category: 'special' }))
            .concat(COOKING_RECIPES
                .filter((recipe) => recipe.product.sellable === false)
                .map((recipe) => ({ id: recipe.product.id, name: recipe.product.name, category: 'special' })));
        const seen = new Set();
        return cropProducts.concat(fish, dishes, special)
            .filter((item) => !seen.has(item.id) && seen.add(item.id));
    }

    function getSeasonalFairProducts(activityId, crops) {
        if (activityId === 'harvest') {
            return (Array.isArray(crops) ? crops : [])
                .filter((crop) => crop && crop.product && crop.product.id)
                .map((crop) => crop.product);
        }
        if (activityId === 'tasting') {
            return COOKING_RECIPES
                .filter((recipe) => recipe.product.sellable !== false)
                .map((recipe) => recipe.product);
        }
        return [];
    }

    function getSeasonalFairReward(product, activityId) {
        const sellPrice = Number.isFinite(product && product.sell) ? Math.max(0, product.sell) : 0;
        const multiplier = activityId === 'harvest' ? 1.5 : 0.5;
        const minimumReward = activityId === 'harvest' ? 5 : 10;
        return Math.max(minimumReward, Math.ceil(sellPrice * multiplier));
    }

    function getSeasonalFairProgress(state, crops) {
        const day = state && state.day;
        const open = isSeasonalFairDay(day);
        const awards = state && Array.isArray(state.seasonalFairAwards) ? state.seasonalFairAwards : [];
        return {
            open,
            calendarDay: getCalendarDay(day),
            activities: SEASONAL_FAIR_ACTIVITIES.map((activity) => ({
                ...activity,
                claimed: open && awards.some((award) => award.day === day && award.activityId === activity.id),
                products: getSeasonalFairProducts(activity.id, crops).map((product) => ({
                    ...product,
                    inventoryCount: state && state.inventory && Number.isFinite(state.inventory[product.id])
                        ? Math.max(0, Math.floor(state.inventory[product.id]))
                        : 0,
                    reward: getSeasonalFairReward(product, activity.id)
                }))
            }))
        };
    }

    function submitSeasonalFairEntry(state, activityId, itemId, crops) {
        if (!state || typeof state !== 'object') {
            return { ok: false, code: 'invalid-state' };
        }
        if (!isSeasonalFairDay(state.day)) {
            return { ok: false, code: 'not-fair-day' };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location' };
        }
        const player = state.player;
        const nearStall = player && Number.isFinite(player.x) && Number.isFinite(player.y) &&
            Math.hypot(player.x + 16 - SEASONAL_FAIR_STALL.centerX,
                player.y + 24 - SEASONAL_FAIR_STALL.centerY) < SEASONAL_FAIR_STALL.interactionRadius;
        if (!nearStall) {
            return { ok: false, code: 'too-far' };
        }
        const activity = SEASONAL_FAIR_ACTIVITIES.find((item) => item.id === activityId);
        if (!activity) {
            return { ok: false, code: 'invalid-activity' };
        }
        const product = getSeasonalFairProducts(activity.id, crops).find((item) => item.id === itemId);
        if (!product) {
            return { ok: false, code: 'invalid-item' };
        }
        if (!Array.isArray(state.seasonalFairAwards)) {
            state.seasonalFairAwards = [];
        }
        if (state.seasonalFairAwards.some((award) => award.day === state.day && award.activityId === activity.id)) {
            return { ok: false, code: 'already-participated' };
        }
        const count = state.inventory && state.inventory[itemId];
        if (!Number.isInteger(count) || count < 1) {
            return { ok: false, code: 'not-enough-items' };
        }

        if (activity.id === 'harvest') {
            consumeCropQualityInventory(state, itemId, 1);
        }
        state.inventory[itemId] = count - 1;
        const reward = getSeasonalFairReward(product, activity.id);
        recordCoinChange(state, reward, 'Premio de la feria de temporada');
        recordDayActivity(state, 'coinsEarned', reward);
        state.seasonalFairAwards.push({ day: state.day, activityId: activity.id });
        return { ok: true, code: 'participated', activity, item: product, reward, coins: state.coins };
    }

    function getMuseumProgress(state, crops) {
        const donations = Array.isArray(state.museumDonations) ? state.museumDonations : [];
        const products = getMuseumProducts(crops).map((item) => ({
            ...item,
            donated: donations.includes(item.id),
            inventoryCount: state.inventory && Number.isFinite(state.inventory[item.id]) ? state.inventory[item.id] : 0
        }));
        return { donated: products.filter((item) => item.donated).length, total: products.length, products };
    }

    function donateMuseumProduct(state, itemId, crops) {
        const progress = getMuseumProgress(state, crops);
        const item = progress.products.find((product) => product.id === itemId);
        if (!item) {
            return { ok: false, code: 'invalid-item', donated: progress.donated, total: progress.total };
        }
        if (state.location !== 'village') {
            return { ok: false, code: 'wrong-location', donated: progress.donated, total: progress.total };
        }
        const nearDoor = state.player && Number.isFinite(state.player.x) && Number.isFinite(state.player.y) &&
            Math.hypot(state.player.x + 16 - (PRODUCT_MUSEUM_DOOR.x + 16), state.player.y + 24 - (PRODUCT_MUSEUM_DOOR.y + 24)) < 58;
        if (!nearDoor) {
            return { ok: false, code: 'too-far', donated: progress.donated, total: progress.total };
        }
        if (item.donated) {
            return { ok: false, code: 'already-donated', donated: progress.donated, total: progress.total };
        }
        if (!Number.isInteger(item.inventoryCount) || item.inventoryCount < 1) {
            return { ok: false, code: 'not-enough-items', donated: progress.donated, total: progress.total };
        }
        consumeCropQualityInventory(state, itemId, 1);
        state.inventory[itemId] = item.inventoryCount - 1;
        state.museumDonations.push(itemId);
        return { ok: true, code: 'donated', item, donated: progress.donated + 1, total: progress.total };
    }

    const rules = {
        ALL_PLOT_POSITIONS,
        MAX_PLOT_NAME_LENGTH,
        MAX_SNAIL_NICKNAME_LENGTH,
        MAX_DECORATION_NAME_LENGTH,
        DECORATION_NAME_INTERACTION_RANGE,
        ACHIEVEMENT_DEFINITIONS,
        DEFAULT_FARM_NAME,
        MAX_FARM_NAME_LENGTH,
        BIRD_FEEDER_DEFINITION,
        BIRD_SPECIES,
        FIREFLY_ITEM,
        FIREFLY_NET_ITEM,
        FIREFLY_LOCATIONS,
        FIREFLY_LANTERN_CAPACITY,
        FIREFLY_START_HOUR,
        FIREFLY_END_HOUR,
        BEEHIVE_CYCLE_DAYS,
        BEEHIVE_DEFINITION,
        BEEHIVE_SITES,
        MELIFEROUS_FLOWER_DEFINITIONS,
        CHICKEN_EGG_PRODUCT,
        ANIMAL_AFFINITY_MAX,
        ANIMAL_AFFINITY_REWARD_THRESHOLDS,
        ANIMAL_AFFINITY_REWARD_PRODUCTS,
        CHICKEN_COOP_CAPACITY,
        CHICKEN_COOP_COST,
        CHICKEN_COOP_MAX_CHICKENS,
        CHICKEN_COOP_SITE,
        CHICKEN_EGG_INCUBATION_DAYS,
        GOAT_STABLE_SITE,
        GOAT_STABLE_DEFINITION,
        GOAT_STABLE_CAPACITY,
        GOAT_STABLE_STARTING_GOATS,
        GOAT_STABLE_UPGRADES,
        GOAT_STABLE_FEED_ITEM_ID,
        GOAT_STABLE_MILK_PRODUCT,
        COOKING_RECIPES,
        FRUIT_BASKET_PREFERENCES,
        FRUIT_BASKET_RECIPE,
        INVENTORY_CATEGORIES,
        FRUIT_TREE_DEFINITIONS,
        SPRINKLER_DEFINITION,
        CONSTELLATION_DEFINITIONS,
        CONSTELLATION_VIEWPOINT,
        DECORATION_DEFINITIONS,
        DYE_RECIPE_DEFINITIONS,
        HOUSE_FURNITURE_DEFINITIONS,
        FISH_DEFINITIONS,
        FISH_POND_SITE,
        FISH_POND_COST,
        FISH_POND_CAPACITY,
        FISH_POND_PRODUCTION_DAYS,
        CREATURE_REFUGE_BUILD_COST,
        CREATURE_REFUGE_UPGRADE_COST,
        CREATURE_REFUGE_MAX_LEVEL,
        CREATURE_REFUGE_ZONES,
        CREATURE_REFUGE_SPECIES,
        CREATURE_REFUGE_FOOD_IDS,
        FARM_SEED_PRESS_SITE,
        SEED_PRESS_DURATION_DAYS,
        SEED_PRESS_BUILD_COST,
        SEED_PRESS_INPUT_CROPS,
        SEED_PRESS_OUTPUT_SEEDS,
        FISHING_SPOT,
        RAINBOW_CREATURE_POSITION,
        RAINWATER_PER_RAINY_DAY,
        RAINWATER_TANK_CAPACITY,
        RAINWATER_TANK_COST,
        RAINWATER_TANK_POSITION,
        SNAIL_RACE_EVENTS,
        SNAIL_RACE_MAX_TRAINING,
        SNAIL_RACE_PLACE_POINTS,
        SNAIL_RACE_SPONSOR_BONUS,
        SNAIL_RACE_SHELLS,
        SNAIL_RACE_SNAILS,
        SNAIL_RACE_WEEKLY_PRIZE,
        SNAIL_RACE_STALL,
        FARM_EXPANSION_DEFINITIONS,
        FARM_EXPANSION_PLOT_POSITIONS,
        FARM_MONUMENT_BLOCKER,
        FARM_MONUMENT_POSITION,
        FARM_MONUMENT_STAGES,
        FARM_MAILBOX_POSITION,
        FARM_STORAGE_CHEST,
        FARM_SPECIALIZATION_DEFINITIONS,
        FARM_STATIC_BLOCKERS,
        FARM_STATIC_DECORATIONS,
        STONE_PATH_DEFINITION,
        STONE_PATH_SPEED_MULTIPLIER,
        GREENHOUSE_CONTRIBUTORS,
        GREENHOUSE_CROP_IDS,
        GREENHOUSE_PLOT_POSITIONS,
        FOREST_BLOCKERS,
        LOOKOUT_BLOCKERS,
        FOREST_GUIDE,
        MAIL_ITEMS,
        MAIL_ROUTE,
        LOCATION_NAMES,
        MAP_CONNECTIONS,
        MAP_EXITS,
        MAX_FRIENDSHIP,
        MAX_MAP_MARKERS,
        NPC_BIRTHDAYS,
        NPC_LAYOUT,
        NPC_SPONTANEOUS_CONVERSATIONS,
        REST_DURATION_HOURS,
        REST_SPOTS,
        MAX_INVENTORY_SLOTS,
        MEADOW_BRIDGE_BLOCKER,
        MEADOW_BRIDGE_MATERIALS,
        MEADOW_BRIDGE_REPAIR_POSITION,
        MEADOW_RIVERBANK_LANDMARK,
        VILLAGE_BARTER_HISTORY_LIMIT,
        TRAVELING_MERCHANT_VISIT_DAYS,
        VILLAGE_TRAVELING_MERCHANT_STALL,
        VILLAGE_BARTER_STALL,
        VILLAGE_HARVEST_SHOWCASE,
        VILLAGE_RUMOR_BOARD,
        VILLAGE_MEAL_TABLE,
        PRODUCT_MUSEUM_DOOR,
        SEASONAL_FAIR_STALL,
        VILLAGE_TRAVELING_THEATER,
        THEATER_FIRST_VISIT_DAY,
        THEATER_VISIT_INTERVAL,
        THEATER_ATTENDANCE_REWARD,
        SMITHY_POSITION,
        OUTFIT_DEFINITIONS,
        PLOT_POSITIONS,
        RIVER_DEBRIS,
        RIVER_RESTORATION_REWARD,
        STREAM_BRIDGES,
        HONEY_PRODUCT,
        SPRINKLER_DEFINITION,
        HARVEST_QUALITIES,
        HARVEST_GOLDEN_CHANCE,
        CROP_SEASONS,
        PRESERVING_CAPACITY,
        PRESERVING_METHODS,
        GEODE_DEFINITION,
        GEODE_DROP_CHANCE,
        GEODE_REWARD_DEFINITIONS,
        GEM_DECORATION_DEFINITIONS,
        MINERAL_DEFINITIONS,
        MOUNTAIN_EXPEDITION_ROUTES,
        MINERAL_VEIN_DEFINITIONS,
        MINING_TOOL_USES_PER_DAY,
        TOOL_UPGRADE_DEFINITIONS,
        TOOL_DURABILITY_MAX,
        TOOL_REPAIR_DEFINITIONS,
        UPGRADE_DEFINITIONS,
        WILD_RESOURCE_DEFINITIONS,
        SEASONS,
        SEED_ORDER_PACKAGE_SIZE,
        SEED_ORDER_DELIVERY_DAYS,
        WORLD,
        CONTROL_ACTIONS,
        DEFAULT_AUDIO_SETTINGS,
        DEFAULT_CONTROL_SETTINGS,
        CONTROL_SPEED_MAX,
        CONTROL_SPEED_MIN,
        DIALOGUE_HISTORY_LIMIT,
        applyDialogueActions: applyDialogueActionsToState,
        addDialogueHistory,
        addMapMarker,
        applyCompost,
        advanceHours,
        deliverSeedOrders,
        CROW_ATTACK_CHANCE,
        buildRainwaterTank,
        buildWeatherStation,
        craftDecoration,
        craftScarecrow,
        craftSprinkler,
        craftStonePathTile,
        craftNaturalDye,
        buyDecoration,
        captureFirefly,
        buyHouseFurniture,
        buildBeehive,
        buyFarmExpansion,
        buySeed,
        buyTravelingMerchantProduct,
        buyUpgrade,
        upgradeTool,
        repairTool,
        chooseFarmSpecialization,
        craftFruitBasket,
        contributeToGreenhouse,
        buildFishPond,
        buildChickenCoop,
        buildGoatStable,
        petFarmAnimal,
        upgradeGoatStable,
        catchFish,
        collectChickenCoopEggs,
        incubateChickenEgg,
        feedGoatStable,
        collectGoatMilk,
        collectFishPondOutput,
        isRainbowActive,
        isNighttime,
        getRareSpeciesRumor,
        meetRainbowCreature,
        feedChickenCoop,
        canSleep,
        createInitialState,
        recordCoinChange,
        getFarmLedger,
        buildStreamBridge,
        getStreamBridgeBlockers,
        getMeadowBridgeBlockers,
        observeMeadowRiverbankLandmark,
        repairMeadowBridge,
        buildCreatureRefuge,
        upgradeCreatureRefuge,
        setCreatureRefugeZone,
        getCreatureRefugeVisit,
        careForCreatureRefugeVisitor,
        createSaveSlot,
        collectRiverDebris,
        collectHarvestShowcaseTip,
        collectHoney,
        cookRecipe,
        discoverCookingRecipesFromConversation,
        getCookingRecipeBook,
        toggleCookingFavorite,
        MAX_FAVORITE_SEEDS,
        getSeedShopCrops,
        toggleSeedFavorite,
        getPreservedProductDefinitions,
        getPreservingProgress,
        startPreserving,
        buildSeedPress,
        getSeedPressProgress,
        startSeedPress,
        completeVillageBarter,
        getInventorySlotCount,
        hasInventorySpace,
        donateMuseumProduct,
        depositToStorageChest,
        deliverOrder,
        enterHouse,
        earnFriendshipByTalking,
        getCreatureWeatherAffinity,
        getVisibleBirds,
        BUTTERFLY_SPECIES,
        getVisibleButterflies,
        getButterflyGuide,
        getFishGuide,
        getFarmStatistics,
        getWildPlantHerbarium,
        getFireflyGuide,
        getVisibleObservatoryFireflies,
        getVisibleFireflies,
        giveGift,
        findNearbyNpc,
        findNearbyRestSpot,
        getCalendarDay,
        getTravelingTheaterScene,
        getTravelingTheaterVisit,
        isTravelingTheaterVisitDay,
        attendTravelingTheater,
        getSowingPlan,
        getWeeklyVisitor,
        getVisitorBonusPercent,
        getVisitorSalePrice,
        WEEKLY_MARKET_BONUS_PERCENT,
        getWeeklyMarket,
        getWeeklyMarketBonusPercent,
        getWeeklyMarketSalePrice,
        getCropSeasons,
        getSeasonForDay,
        getWildResourceAlmanac,
        isWildResourceInSeason,
        getScarecrowProtectedPlotIndices,
        createDailyRumors,
        getDailyRumors: (state, crops) => normalizeDailyRumors(state && state.dailyRumors, state && state.day, crops),
        createDailyVillageNews,
        readVillageNews,
        getDailyBarterOffer,
        getTravelingMerchantVisit,
        getHarvestShowcaseItems,
        getHarvestShowcaseProgress,
        getGiftItems,
        getSellableProducts,
        getInventoryItemsByCategory,
        sortInventoryItems,
        getNearbyActionHint,
        isProductProtected,
        isSellableProduct,
        getNpcBirthdayDay,
        getSharedMealPosition,
        getNpcLayout,
        getSpontaneousConversations,
        getAchievementProgress,
        getCommercialReputation,
        getToolUpgradeLevel,
        getToolUpgradeProgress,
        getToolDurability,
        getMiningToolLimit,
        getHoeInteractionRange,
        getSeasonalFairProgress,
        getWeatherStationProgress,
        getWeatherJournal,
        getCropRotationJournal,
        getExplorationJournal,
        getPostcardAlbum,
        getMountainExpeditionProgress,
        advanceMountainExpeditionDay,
        POSTCARD_DEFINITIONS,
        recordLocationVisit,
        getCropMarketQuote,
        getCropQualityInventory,
        getMuseumProducts,
        getMuseumProgress,
        getGreenhouseProgress,
        getRainwaterTankProgress,
        getBeehiveProgress,
        getMeliferaGardenProgress,
        getPollinatedPlotIndices,
        getStorageItems,
        getFarmExpansionProgress,
        getFarmMonumentProgress,
        getFarmSpecializationProgress,
        getSeedPrice,
        isNearSeedMailbox,
        orderSeedsByMail,
        getHarvestQualityPrice,
        getOutfitProgress,
        getPocketMap,
        isNpcBirthday,
        isSeasonalFairDay,
        isNearStorageChest,
        getGeodeCollection,
        getMiningToolUsesRemaining,
        gatherWildResource,
        mineMineral,
        openGeode,
        getCompanionReaction,
        isCompanionTaskUnlocked,
        getGrowthStage,
        getCropCalendar,
        getReadyFarmHarvestCount,
        getDryFarmCropCount,
        isPlayerBlockedBy,
        isFarmPlotUnlocked,
        setPlotName,
        setDecorationName,
        isCropInSeason,
        isDecorationPositionAvailable,
        isHouseFurniturePositionAvailable,
        harvestPlot,
        isReadyToHarvest,
        leaveHouse,
        normalizeState,
        normalizeAudioSettings,
        normalizeControlSettings,
        observeConstellation,
        observeBird,
        observeButterfly,
        observeFirefly,
        refillBirdFeeder,
        placeHarvestShowcase,
        placeSharedMeal,
        advanceSharedMeal,
        normalizeSaveSlots,
        getControlActionForCode,
        readAudioSettings,
        readControlSettings,
        writeAudioSettings,
        rebindControlKey,
        writeControlSettings,
        migrateLegacySave,
        removeMapMarker,
        deleteSaveSlot,
        confirmSaveSlotDeletion,
        plantSeed,
        removeWeed,
        spawnWeeds,
        placeSprinkler,
        getSprinklerPlacementPreviewPlotIndices,
        getSprinklerCoveredPlotIndices,
        recordCommercialSale,
        restAtSpot,
        resolveCrowAttack,
        placeDecoration,
        placeFireflyInLantern,
        placeStonePath,
        getStonePathSpeedMultiplier,
        getFootstepSurface,
        placeHouseFurniture,
        selectDecoration,
        applyNaturalDye,
        selectHouseFurniture,
        selectOutfit,
        selectDialogue,
        setCompanionTask,
        setFarmName,
        shareMealWithCompanion,
        selectSeed,
        stockFishInPond,
        updateSaveSlot,
        setProductProtection,
        sellProduce,
        submitSeasonalFairEntry,
        sleep,
        resolveMountainExpeditionChoice,
        startMountainExpedition,
        travelToLocation,
        updateMapMarker,
        withdrawFromStorageChest,
        advanceSnailRace,
        getSnailRaceProgress,
        getSnailRaceSponsorChoices,
        prepareSnailRace,
        sponsorSnailRace,
        selectSnailForRace,
        setSnailNickname,
        selectSnailShell,
        selectSnailRaceEvent,
        trainSnail,
        upgradeFarmMonument,
        waterPlot
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = rules;
    }
    global.FarmRules = rules;

    if (typeof document === 'undefined') {
        return;
    }

    const canvas = document.getElementById('game-canvas');
    if (!canvas) {
        return;
    }

    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const audio = global.FarmAudio && typeof global.FarmAudio.createAudioManager === 'function'
        ? global.FarmAudio.createAudioManager()
        : null;
    const footsteps = audio && typeof global.FarmAudio.createFootstepPlayer === 'function'
        ? global.FarmAudio.createFootstepPlayer(audio)
        : null;
    const ui = {
        audioToggle: document.getElementById('audio-toggle'),
        audioMusicVolume: document.getElementById('audio-music-volume'),
        audioMusicVolumeValue: document.getElementById('audio-music-volume-value'),
        audioEffectsVolume: document.getElementById('audio-effects-volume'),
        audioEffectsVolumeValue: document.getElementById('audio-effects-volume-value'),
        audioAmbienceVolume: document.getElementById('audio-ambience-volume'),
        audioAmbienceVolumeValue: document.getElementById('audio-ambience-volume-value'),
        controlsOpenButton: document.getElementById('controls-open'),
        controlsPanel: document.getElementById('controls-panel'),
        controlsCloseButton: document.getElementById('controls-close'),
        controlBindingButtons: [...document.querySelectorAll('[data-control-action]')],
        controlSpeed: document.getElementById('control-speed'),
        controlSpeedValue: document.getElementById('control-speed-value'),
        controlsResetButton: document.getElementById('controls-reset'),
        controlsMessage: document.getElementById('controls-message'),
        pocketMapOpenButton: document.getElementById('pocket-map-open'),
        pocketMapPanel: document.getElementById('pocket-map-panel'),
        pocketMapCurrent: document.getElementById('pocket-map-current'),
        pocketMapAreas: document.getElementById('pocket-map-areas'),
        pocketMapMarkerForm: document.getElementById('pocket-map-marker-form'),
        pocketMapMarkerName: document.getElementById('pocket-map-marker-name'),
        pocketMapMarkerLocation: document.getElementById('pocket-map-marker-location'),
        pocketMapMarkerSaveButton: document.getElementById('pocket-map-marker-save'),
        pocketMapMarkerCancelButton: document.getElementById('pocket-map-marker-cancel'),
        pocketMapMarkerMessage: document.getElementById('pocket-map-marker-message'),
        pocketMapCloseButton: document.getElementById('pocket-map-close'),
        weatherJournalOpenButton: document.getElementById('weather-journal-open'),
        weatherJournalPanel: document.getElementById('weather-journal-panel'),
        weatherJournalSummary: document.getElementById('weather-journal-summary'),
        weatherStationSummary: document.getElementById('weather-station-summary'),
        weatherStationForecast: document.getElementById('weather-station-forecast'),
        weatherJournalList: document.getElementById('weather-journal-list'),
        weatherJournalCloseButton: document.getElementById('weather-journal-close'),
        cropRotationJournalOpenButton: document.getElementById('crop-rotation-journal-open'),
        cropRotationJournalPanel: document.getElementById('crop-rotation-journal-panel'),
        cropRotationJournalSummary: document.getElementById('crop-rotation-journal-summary'),
        cropRotationJournalList: document.getElementById('crop-rotation-journal-list'),
        cropRotationJournalCloseButton: document.getElementById('crop-rotation-journal-close'),
        explorationJournalOpenButton: document.getElementById('exploration-journal-open'),
        explorationJournalPanel: document.getElementById('exploration-journal-panel'),
        explorationJournalSummary: document.getElementById('exploration-journal-summary'),
        explorationJournalList: document.getElementById('exploration-journal-list'),
        explorationJournalCloseButton: document.getElementById('exploration-journal-close'),
        mountainExpeditionOpenButton: document.getElementById('mountain-expedition-open'),
        mountainExpeditionPanel: document.getElementById('mountain-expedition-panel'),
        mountainExpeditionSummary: document.getElementById('mountain-expedition-summary'),
        mountainExpeditionList: document.getElementById('mountain-expedition-list'),
        mountainExpeditionMessage: document.getElementById('mountain-expedition-message'),
        mountainExpeditionFindings: document.getElementById('mountain-expedition-findings'),
        mountainExpeditionCloseButton: document.getElementById('mountain-expedition-close'),
        dialogueHistoryOpenButton: document.getElementById('dialogue-history-open'),
        dialogueHistoryPanel: document.getElementById('dialogue-history-panel'),
        dialogueHistoryList: document.getElementById('dialogue-history-list'),
        dialogueHistoryCloseButton: document.getElementById('dialogue-history-close'),
        farmLedgerOpenButton: document.getElementById('farm-ledger-open'),
        farmLedgerPanel: document.getElementById('farm-ledger-panel'),
        farmLedgerSummary: document.getElementById('farm-ledger-summary'),
        farmLedgerList: document.getElementById('farm-ledger-list'),
        farmLedgerCloseButton: document.getElementById('farm-ledger-close'),
        farmStatisticsOpenButton: document.getElementById('farm-statistics-open'),
        farmStatisticsPanel: document.getElementById('farm-statistics-panel'),
        farmStatisticsList: document.getElementById('farm-statistics-list'),
        farmStatisticsCloseButton: document.getElementById('farm-statistics-close'),
        dayTime: document.getElementById('day-time'),
        season: document.getElementById('season'),
        weather: document.getElementById('weather'),
        coins: document.getElementById('coins'),
        readyHarvestCount: document.getElementById('ready-harvest-count'),
        dryFarmCropCount: document.getElementById('dry-farm-crop-count'),
        companionName: document.getElementById('companion-name'),
        companionTask: document.getElementById('companion-task'),
        companionTaskHint: document.getElementById('companion-task-hint'),
        companionBond: document.getElementById('companion-bond'),
        companionMeal: document.getElementById('companion-meal'),
        companionCareButton: document.getElementById('companion-care-button'),
        companionCareHint: document.getElementById('companion-care-hint'),
        creatureRefugeSummary: document.getElementById('creature-refuge-summary'),
        creatureRefugeZone: document.getElementById('creature-refuge-zone'),
        creatureRefugeVisitor: document.getElementById('creature-refuge-visitor'),
        creatureRefugeFood: document.getElementById('creature-refuge-food'),
        creatureRefugeBuildButton: document.getElementById('creature-refuge-build'),
        creatureRefugeUpgradeButton: document.getElementById('creature-refuge-upgrade'),
        creatureRefugeCareButton: document.getElementById('creature-refuge-care'),
        creatureRefugeDiscoveries: document.getElementById('creature-refuge-discoveries'),
        locationName: document.getElementById('location-name'),
        prompt: document.getElementById('interaction-prompt'),
        objective: document.getElementById('objective'),
        objectiveDetail: document.getElementById('objective-detail'),
        seedActive: document.getElementById('seed-active'),
        seedCount: document.getElementById('seed-count'),
        compostUseButton: document.getElementById('compost-use-button'),
        sprinklerMaterialCount: document.getElementById('sprinkler-material-count'),
        sprinklerCraftButton: document.getElementById('sprinkler-craft-button'),
        sprinklerPlaceButton: document.getElementById('sprinkler-place-button'),
        stonePathMaterialCount: document.getElementById('stone-path-material-count'),
        stonePathCraftButton: document.getElementById('stone-path-craft-button'),
        stonePathPlaceButton: document.getElementById('stone-path-place-button'),
        seedMenu: document.getElementById('seed-panel'),
        seedMenuList: document.getElementById('seed-menu-list'),
        seedMenuOpenButton: document.getElementById('seed-menu-open'),
        seedMenuCloseButton: document.getElementById('seed-menu-close'),
        decorationMenu: document.getElementById('decoration-panel'),
        decorationMenuTitle: document.getElementById('decoration-menu-title'),
        decorationMenuHelp: document.getElementById('decoration-menu-help'),
        decorationMenuList: document.getElementById('decoration-list'),
        dyeTarget: document.getElementById('dye-target'),
        dyeRecipeList: document.getElementById('dye-recipe-list'),
        decorationMenuOpenButton: document.getElementById('decoration-menu-open'),
        decorationMenuCloseButton: document.getElementById('decoration-menu-close'),
        outfitMenu: document.getElementById('outfit-panel'),
        outfitMenuList: document.getElementById('outfit-list'),
        outfitMenuOpenButton: document.getElementById('outfit-menu-open'),
        outfitMenuCloseButton: document.getElementById('outfit-menu-close'),
        ordersPanel: document.getElementById('orders-panel'),
        ordersSummary: document.getElementById('orders-summary'),
        ordersList: document.getElementById('orders-list'),
        ordersMessage: document.getElementById('orders-message'),
        farmNameForm: document.getElementById('farm-name-form'),
        farmNameInput: document.getElementById('farm-name-input'),
        farmNameMessage: document.getElementById('farm-name-message'),
        ordersCloseButton: document.getElementById('orders-close'),
        rumorPanel: document.getElementById('rumor-panel'),
        rumorSummary: document.getElementById('rumor-summary'),
        villageNewsText: document.getElementById('village-news-text'),
        villageNewsStatus: document.getElementById('village-news-status'),
        rumorRequest: document.getElementById('rumor-request'),
        rumorSpecies: document.getElementById('rumor-species'),
        rumorProgress: document.getElementById('rumor-progress'),
        rumorCloseButton: document.getElementById('rumor-close'),
        almanacPanel: document.getElementById('almanac-panel'),
        almanacSummary: document.getElementById('almanac-summary'),
        almanacList: document.getElementById('almanac-list'),
        cropCalendarSummary: document.getElementById('crop-calendar-summary'),
        cropCalendarList: document.getElementById('crop-calendar-list'),
        wildResourceSummary: document.getElementById('wild-resource-summary'),
        wildResourceList: document.getElementById('wild-resource-list'),
        birthdaySummary: document.getElementById('birthday-summary'),
        birthdayList: document.getElementById('birthday-list'),
        visitorSummary: document.getElementById('visitor-summary'),
        visitorList: document.getElementById('visitor-list'),
        almanacOpenButton: document.getElementById('almanac-open'),
        almanacCloseButton: document.getElementById('almanac-close'),
        achievementPanel: document.getElementById('achievement-panel'),
        achievementSummary: document.getElementById('achievement-summary'),
        achievementList: document.getElementById('achievement-list'),
        achievementOpenButton: document.getElementById('achievement-open'),
        achievementCloseButton: document.getElementById('achievement-close'),
        creatureAlbumPanel: document.getElementById('creature-album-panel'),
        creatureAlbumSummary: document.getElementById('creature-album-summary'),
        creatureAlbumList: document.getElementById('creature-album-list'),
        creatureAlbumOpenButton: document.getElementById('creature-album-open'),
        creatureAlbumCloseButton: document.getElementById('creature-album-close'),
        postcardAlbumPanel: document.getElementById('postcard-album-panel'),
        postcardAlbumSummary: document.getElementById('postcard-album-summary'),
        postcardAlbumList: document.getElementById('postcard-album-list'),
        postcardAlbumOpenButton: document.getElementById('postcard-album-open'),
        postcardAlbumCloseButton: document.getElementById('postcard-album-close'),
        fishGuidePanel: document.getElementById('fish-guide-panel'),
        fishGuideSummary: document.getElementById('fish-guide-summary'),
        fishGuideList: document.getElementById('fish-guide-list'),
        fishGuideOpenButton: document.getElementById('fish-guide-open'),
        fishGuideCloseButton: document.getElementById('fish-guide-close'),
        birdGuidePanel: document.getElementById('bird-guide-panel'),
        birdGuideSummary: document.getElementById('bird-guide-summary'),
        birdGuideList: document.getElementById('bird-guide-list'),
        birdGuideOpenButton: document.getElementById('bird-guide-open'),
        birdGuideCloseButton: document.getElementById('bird-guide-close'),
        butterflyGuidePanel: document.getElementById('butterfly-guide-panel'),
        butterflyGuideSummary: document.getElementById('butterfly-guide-summary'),
        butterflyGuideList: document.getElementById('butterfly-guide-list'),
        butterflyGuideOpenButton: document.getElementById('butterfly-guide-open'),
        butterflyGuideCloseButton: document.getElementById('butterfly-guide-close'),
        cookingOpenButton: document.getElementById('cooking-open'),
        fireflyGuidePanel: document.getElementById('firefly-guide-panel'),
        fireflyGuideSummary: document.getElementById('firefly-guide-summary'),
        fireflyGuideList: document.getElementById('firefly-guide-list'),
        fireflyGuideOpenButton: document.getElementById('firefly-guide-open'),
        fireflyGuideCloseButton: document.getElementById('firefly-guide-close'),
        cookingPanel: document.getElementById('cooking-panel'),
        cookingSummary: document.getElementById('cooking-summary'),
        cookingFavoritesToggle: document.getElementById('cooking-favorites-toggle'),
        cookingList: document.getElementById('cooking-list'),
        cookingMessage: document.getElementById('cooking-message'),
        cookingCloseButton: document.getElementById('cooking-close'),
        preservingPanel: document.getElementById('preserving-panel'),
        preservingSummary: document.getElementById('preserving-summary'),
        preservingCrop: document.getElementById('preserving-crop'),
        preservingMethod: document.getElementById('preserving-method'),
        preservingStartButton: document.getElementById('preserving-start'),
        preservingList: document.getElementById('preserving-list'),
        preservingMessage: document.getElementById('preserving-message'),
        preservingCloseButton: document.getElementById('preserving-close'),
        sharedMealPanel: document.getElementById('shared-meal-panel'),
        sharedMealSummary: document.getElementById('shared-meal-summary'),
        sharedMealList: document.getElementById('shared-meal-list'),
        sharedMealMessage: document.getElementById('shared-meal-message'),
        sharedMealCloseButton: document.getElementById('shared-meal-close'),
        museumPanel: document.getElementById('museum-panel'),
        museumSummary: document.getElementById('museum-summary'),
        museumList: document.getElementById('museum-list'),
        museumMessage: document.getElementById('museum-message'),
        museumCloseButton: document.getElementById('museum-close'),
        seasonalFairPanel: document.getElementById('seasonal-fair-panel'),
        seasonalFairSummary: document.getElementById('seasonal-fair-summary'),
        seasonalFairActivities: document.getElementById('seasonal-fair-activities'),
        seasonalFairMessage: document.getElementById('seasonal-fair-message'),
        seasonalFairCloseButton: document.getElementById('seasonal-fair-close'),
        barterPanel: document.getElementById('barter-panel'),
        barterSummary: document.getElementById('barter-summary'),
        barterList: document.getElementById('barter-list'),
        barterHistory: document.getElementById('barter-history'),
        barterMessage: document.getElementById('barter-message'),
        barterCloseButton: document.getElementById('barter-close'),
        harvestShowcasePanel: document.getElementById('harvest-showcase-panel'),
        harvestShowcaseSummary: document.getElementById('harvest-showcase-summary'),
        harvestShowcaseList: document.getElementById('harvest-showcase-list'),
        harvestShowcaseMessage: document.getElementById('harvest-showcase-message'),
        harvestShowcaseCloseButton: document.getElementById('harvest-showcase-close'),
        storageChestPanel: document.getElementById('storage-chest-panel'),
        storageChestSummary: document.getElementById('storage-chest-summary'),
        storageChestList: document.getElementById('storage-chest-list'),
        storageChestMessage: document.getElementById('storage-chest-message'),
        storageChestCloseButton: document.getElementById('storage-chest-close'),
        fishPondPanel: document.getElementById('fish-pond-panel'),
        fishPondSummary: document.getElementById('fish-pond-summary'),
        fishPondList: document.getElementById('fish-pond-list'),
        fishPondMessage: document.getElementById('fish-pond-message'),
        fishPondCloseButton: document.getElementById('fish-pond-close'),
        seedPressPanel: document.getElementById('seed-press-panel'),
        seedPressSummary: document.getElementById('seed-press-summary'),
        seedPressCrop: document.getElementById('seed-press-crop'),
        seedPressStartButton: document.getElementById('seed-press-start'),
        seedPressProgress: document.getElementById('seed-press-progress'),
        seedPressMessage: document.getElementById('seed-press-message'),
        seedPressCloseButton: document.getElementById('seed-press-close'),
        inventoryCategoryButtons: [...document.querySelectorAll('[data-inventory-category]')],
        inventorySortButtons: [...document.querySelectorAll('[data-inventory-sort]')],
        wildPlantHerbariumSummary: document.getElementById('wild-plant-herbarium-summary'),
        wildPlantHerbariumList: document.getElementById('wild-plant-herbarium-list'),
        chickenCoopPanel: document.getElementById('chicken-coop-panel'),
        chickenCoopSummary: document.getElementById('chicken-coop-summary'),
        chickenCoopActions: document.getElementById('chicken-coop-actions'),
        chickenCoopMessage: document.getElementById('chicken-coop-message'),
        chickenCoopCloseButton: document.getElementById('chicken-coop-close'),
        goatStablePanel: document.getElementById('goat-stable-panel'),
        goatStableSummary: document.getElementById('goat-stable-summary'),
        goatStableActions: document.getElementById('goat-stable-actions'),
        goatStableMessage: document.getElementById('goat-stable-message'),
        goatStableCloseButton: document.getElementById('goat-stable-close'),
        snailRacePanel: document.getElementById('snail-race-panel'),
        snailRaceSummary: document.getElementById('snail-race-summary'),
        snailRaceLeagueSummary: document.getElementById('snail-race-league-summary'),
        snailRaceStandings: document.getElementById('snail-race-standings'),
        snailRacePrizeHistory: document.getElementById('snail-race-prize-history'),
        snailRaceSnail: document.getElementById('snail-race-snail'),
        snailRaceNicknameForm: document.getElementById('snail-race-nickname-form'),
        snailRaceNickname: document.getElementById('snail-race-nickname'),
        snailRaceEvent: document.getElementById('snail-race-event'),
        snailRaceSponsorItem: document.getElementById('snail-race-sponsor-item'),
        snailRaceTrack: document.getElementById('snail-race-track'),
        snailRaceShellCollection: document.getElementById('snail-race-shell-collection'),
        snailRaceTrainButton: document.getElementById('snail-race-train'),
        snailRaceSponsorButton: document.getElementById('snail-race-sponsor'),
        snailRaceStartButton: document.getElementById('snail-race-start'),
        snailRaceAdvanceButton: document.getElementById('snail-race-advance'),
        snailRaceMessage: document.getElementById('snail-race-message'),
        snailRaceCloseButton: document.getElementById('snail-race-close'),
        productList: document.getElementById('product-list'),
        saveStatus: document.getElementById('save-status'),
        saveManageButton: document.getElementById('new-game'),
        savePanel: document.getElementById('save-panel'),
        savePanelSummary: document.getElementById('save-panel-summary'),
        saveSlotList: document.getElementById('save-slot-list'),
        saveMessage: document.getElementById('save-message'),
        saveCreateButton: document.getElementById('save-create'),
        saveCloseButton: document.getElementById('save-close'),
        toast: document.getElementById('toast'),
        daySummaryPanel: document.getElementById('day-summary-panel'),
        daySummaryTitle: document.getElementById('day-summary-title'),
        daySummaryDay: document.getElementById('day-summary-day'),
        daySummaryHarvested: document.getElementById('day-summary-harvested'),
        daySummaryOrders: document.getElementById('day-summary-orders'),
        daySummaryCoins: document.getElementById('day-summary-coins'),
        daySummaryCloseButton: document.getElementById('day-summary-close'),
        dialoguePanel: document.getElementById('dialogue-panel'),
        dialogueSpeaker: document.getElementById('dialogue-speaker'),
        dialogueText: document.getElementById('dialogue-text'),
        dialogueFriendship: document.getElementById('dialogue-friendship'),
        giftOpenButton: document.getElementById('gift-open-button'),
        giftPanel: document.getElementById('gift-panel'),
        giftTitle: document.getElementById('gift-title'),
        giftSummary: document.getElementById('gift-summary'),
        giftBasketRecipe: document.getElementById('gift-basket-recipe'),
        giftCraftBasketButton: document.getElementById('gift-craft-basket'),
        giftList: document.getElementById('gift-list'),
        giftCloseButton: document.getElementById('gift-close'),
        shopPanel: document.getElementById('shop-panel'),
        seedOrderPanel: document.getElementById('seed-order-panel'),
        seedOrderSummary: document.getElementById('seed-order-summary'),
        seedOrderList: document.getElementById('seed-order-list'),
        seedOrderPending: document.getElementById('seed-order-pending'),
        seedOrderMessage: document.getElementById('seed-order-message'),
        seedOrderCloseButton: document.getElementById('seed-order-close'),
        forgePanel: document.getElementById('forge-panel'),
        forgeList: document.getElementById('forge-list'),
        forgeMessage: document.getElementById('forge-message'),
        forgeCloseButton: document.getElementById('forge-close'),
        geodeCount: document.getElementById('geode-count'),
        geodeOpenButton: document.getElementById('geode-open'),
        geodeCollectionSummary: document.getElementById('geode-collection-summary'),
        geodeCollection: document.getElementById('geode-collection'),
        weeklyMarketSummary: document.getElementById('weekly-market-summary'),
        weeklyMarketList: document.getElementById('weekly-market-list'),
        shopList: document.getElementById('shop-list'),
        travelingMerchantPanel: document.getElementById('traveling-merchant-panel'),
        travelingMerchantSummary: document.getElementById('traveling-merchant-summary'),
        travelingMerchantList: document.getElementById('traveling-merchant-list'),
        travelingMerchantMessage: document.getElementById('traveling-merchant-message'),
        travelingMerchantCloseButton: document.getElementById('traveling-merchant-close'),
        commercialReputation: document.getElementById('commercial-reputation'),
        farmMonumentSummary: document.getElementById('farm-monument-summary'),
        decorationShopList: document.getElementById('decoration-shop-list'),
        houseFurnitureShopList: document.getElementById('house-furniture-shop-list'),
        upgradeList: document.getElementById('upgrade-list'),
        farmExpansionList: document.getElementById('farm-expansion-list'),
        beehiveList: document.getElementById('beehive-list'),
        farmSpecializationSummary: document.getElementById('farm-specialization-summary'),
        farmSpecializationList: document.getElementById('farm-specialization-list'),
        shopMessage: document.getElementById('shop-message')
    };

    function playAudio(effect) {
        if (audio) {
            audio.play(effect);
        }
    }

    function updateAudioAmbience() {
        if (audio && audio.isEnabled() && state) {
            audio.setAmbience({ location: state.location, hour: state.hour, weather: state.weather });
        }
    }

    function updateAudioToggle() {
        if (!audio || !ui.audioToggle) {
            return;
        }
        const enabled = audio.isEnabled();
        ui.audioToggle.textContent = enabled ? '♪ Audio activado' : '♪ Audio silenciado';
        ui.audioToggle.setAttribute('aria-pressed', String(enabled));
    }

    function renderAudioSettings() {
        ui.audioMusicVolume.value = String(audioSettings.music);
        ui.audioMusicVolumeValue.textContent = `${audioSettings.music}%`;
        ui.audioEffectsVolume.value = String(audioSettings.effects);
        ui.audioEffectsVolumeValue.textContent = `${audioSettings.effects}%`;
        ui.audioAmbienceVolume.value = String(audioSettings.ambience);
        ui.audioAmbienceVolumeValue.textContent = `${audioSettings.ambience}%`;
    }

    function persistAudioSettings() {
        let saved = false;
        try {
            saved = rules.writeAudioSettings(global.localStorage, audioSettings);
        } catch (error) {
            saved = false;
        }
        ui.controlsMessage.textContent = saved
            ? 'Preferencias guardadas en este navegador.'
            : 'No se pudieron guardar las preferencias en este navegador.';
    }

    function loadAudioSettings() {
        try {
            audioSettings = rules.readAudioSettings(global.localStorage);
        } catch (error) {
            audioSettings = rules.normalizeAudioSettings();
        }
        if (audio) {
            audio.setMusicVolume(audioSettings.music);
            audio.setEffectsVolume(audioSettings.effects);
            audio.setAmbienceVolume(audioSettings.ambience);
            if (!audioSettings.enabled) {
                audio.setEnabled(false);
            }
        }
        renderAudioSettings();
    }

    function changeAudioVolume(channel, input, output, setVolume) {
        audioSettings = rules.normalizeAudioSettings({ ...audioSettings, [channel]: Number(input.value) });
        if (audio) {
            setVolume(audioSettings[channel]);
        }
        output.textContent = `${audioSettings[channel]}%`;
        persistAudioSettings();
    }

    function toggleAudio() {
        if (audio) {
            audio.setEnabled(!audio.isEnabled());
            audioSettings = rules.normalizeAudioSettings({ ...audioSettings, enabled: audio.isEnabled() });
            persistAudioSettings();
            updateAudioToggle();
        }
    }

    const DECORATIONS = FARM_STATIC_DECORATIONS;
    const LOCATION_DECORATIONS = {
        village: [
            { id: 'arbusto', x: 460, y: 385 },
            { id: 'caja', x: 663, y: 180 },
            { id: 'barril', x: 530, y: 183 }
        ],
        meadow: [
            { id: 'arbol', x: 44, y: 166 },
            { id: 'arbol', x: 694, y: 54 },
            { id: 'arbusto', x: 146, y: 91 },
            { id: 'roca', x: 650, y: 360 },
            { id: 'pozo', x: 442, y: 304 },
            { id: 'espantapajaros', x: 347, y: 187 }
        ],
        forest: [
            { id: 'arbol', x: 48, y: 40 },
            { id: 'arbol', x: 144, y: 40 },
            { id: 'arbol', x: 272, y: 40 },
            { id: 'arbol', x: 480, y: 40 },
            { id: 'arbol', x: 640, y: 40 },
            { id: 'arbol', x: 64, y: 344 },
            { id: 'arbol', x: 192, y: 344 },
            { id: 'arbol', x: 496, y: 344 },
            { id: 'arbol', x: 624, y: 344 },
            { id: 'arbusto', x: 208, y: 208 },
            { id: 'arbusto', x: 528, y: 208 },
            { id: 'roca', x: 568, y: 272 }
        ]
    };
    const BLOCKERS = FARM_STATIC_BLOCKERS;
    const GREENHOUSE_BLOCKERS = [
        { x: 28, y: 0, w: 712, h: 44 },
        { x: 0, y: 0, w: 28, h: WORLD.height },
        { x: 740, y: 0, w: 28, h: WORLD.height },
        { x: 0, y: 408, w: 344, h: 40 },
        { x: 424, y: 408, w: 344, h: 40 }
    ];
    const LOCATION_BLOCKERS = {
        village: [
            { x: 55, y: 63, w: 100, h: 57 },
            { x: 190, y: 63, w: 80, h: 62 },
            { x: 305, y: 63, w: 104, h: 57 },
            { x: 441, y: 58, w: 86, h: 68 },
            { x: 566, y: 63, w: 112, h: 57 },
            { x: 55, y: 310, w: 98, h: 54 },
            { x: VILLAGE_BARTER_STALL.x, y: VILLAGE_BARTER_STALL.y + 10, w: VILLAGE_BARTER_STALL.width, h: 28 },
            { x: VILLAGE_HARVEST_SHOWCASE.x, y: VILLAGE_HARVEST_SHOWCASE.y, w: VILLAGE_HARVEST_SHOWCASE.width, h: VILLAGE_HARVEST_SHOWCASE.height },
            { x: VILLAGE_RUMOR_BOARD.x, y: VILLAGE_RUMOR_BOARD.y, w: VILLAGE_RUMOR_BOARD.width, h: VILLAGE_RUMOR_BOARD.height },
            { x: VILLAGE_MEAL_TABLE.x, y: VILLAGE_MEAL_TABLE.y, w: VILLAGE_MEAL_TABLE.width, h: VILLAGE_MEAL_TABLE.height },
            ...REST_SPOTS.filter((spot) => spot.location === 'village').map((spot) => spot.blocker)
        ],
        meadow: [
            { x: 37, y: 75, w: 116, h: 64 },
            { x: 580, y: 250, w: 122, h: 10 },
            MEADOW_BRIDGE_BLOCKER,
            { x: 580, y: 294, w: 122, h: 47 },
            { x: 41, y: 165, w: 24, h: 25 },
            { x: 691, y: 53, w: 24, h: 25 },
            ...MINERAL_VEIN_DEFINITIONS.map((vein) => ({ x: vein.x - 10, y: vein.y - 8, w: 20, h: 16 })),
            ...REST_SPOTS.filter((spot) => spot.location === 'meadow').map((spot) => spot.blocker)
        ],
        'meadow-riverbank': [],
        forest: FOREST_BLOCKERS,
        lookout: LOOKOUT_BLOCKERS,
        greenhouse: GREENHOUSE_BLOCKERS
    };

    const GRANDMA_HOUSE_BLOCKERS = [
        { x: 28, y: 0, w: 712, h: 44 },
        { x: 0, y: 0, w: 28, h: WORLD.height },
        { x: 740, y: 0, w: 28, h: WORLD.height },
        { x: 0, y: 408, w: 344, h: 40 },
        { x: 424, y: 408, w: 344, h: 40 },
        { x: 64, y: 74, w: 142, h: 62 },
        { x: 280, y: 148, w: 172, h: 76 },
        { x: 522, y: 74, w: 174, h: 60 }
    ];

    const keys = new Set();
    const CONTROL_ACTION_LABELS = {
        up: 'Arriba',
        down: 'Abajo',
        left: 'Izquierda',
        right: 'Derecha',
        interact: 'Interactuar'
    };
    let controlSettings = rules.normalizeControlSettings();
    let audioSettings = rules.normalizeAudioSettings();
    let controlCaptureAction = null;
    let data;
    let cropsById;
    let state;
    let inventoryCategory = 'all';
    let inventorySortOrder = 'category';
    let saveSlots = [];
    let activeSaveSlotId = null;
    let assets;
    const tintedDecorationCanvases = new Map();
    let dialogue = null;
    let snailRaceUiMessage = '';
    let giftMenuOpen = false;
    let giftMenuNpcId = null;
    let shopOpen = false;
    let seedOrderOpen = false;
    let forgeOpen = false;
    let travelingMerchantOpen = false;
    let seedMenuOpen = false;
    let decorationMenuOpen = false;
    let outfitMenuOpen = false;
    let decorationPlacementMode = false;
    let stonePathPlacementMode = false;
    let sprinklerPlacementMode = false;
    let compostMode = false;
    let ordersOpen = false;
    let rumorBoardOpen = false;
    let almanacOpen = false;
    let achievementOpen = false;
    let creatureAlbumOpen = false;
    let postcardAlbumOpen = false;
    let fishGuideOpen = false;
    let birdGuideOpen = false;
    let butterflyGuideOpen = false;
    let fireflyGuideOpen = false;
    let cookingOpen = false;
    let cookingFavoritesOnly = false;
    let preservingOpen = false;
    let seedPressOpen = false;
    let controlsPanelOpen = false;
    let pocketMapOpen = false;
    let weatherJournalOpen = false;
    let cropRotationJournalOpen = false;
    let explorationJournalOpen = false;
    let mountainExpeditionOpen = false;
    let dialogueHistoryOpen = false;
    let farmLedgerOpen = false;
    let farmStatisticsOpen = false;
    let visibleSpontaneousConversationIds = new Set();
    let editingMapMarkerId = null;
    let sharedMealOpen = false;
    let sharedMealDialogue = null;
    let museumOpen = false;
    let seasonalFairOpen = false;
    let barterOpen = false;
    let harvestShowcaseOpen = false;
    let storageChestOpen = false;
    let daySummaryOpen = false;
    let fishPondOpen = false;
    let chickenCoopOpen = false;
    let goatStableOpen = false;
    let lastTimestamp = 0;
    let saveElapsed = 0;
    let toastTimer = 0;
    let animationTime = 0;
    let nearbyActionHint = '';
    let follower = { x: 130, y: 200 };
    let companionReactionDismissed = false;
    let initialized = false;

    function loadJson(path) {
        return fetch(path).then((response) => {
            if (!response.ok) {
                throw new Error(`No se pudo cargar ${path} (${response.status})`);
            }
            return response.json();
        });
    }

    function loadImage(path, colorKey) {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => {
                if (!colorKey) {
                    resolve(image);
                    return;
                }

                const bitmap = document.createElement('canvas');
                bitmap.width = image.naturalWidth;
                bitmap.height = image.naturalHeight;
                const bitmapContext = bitmap.getContext('2d', { willReadFrequently: true });
                bitmapContext.drawImage(image, 0, 0);
                try {
                    const pixels = bitmapContext.getImageData(0, 0, bitmap.width, bitmap.height);
                    for (let index = 0; index < pixels.data.length; index += 4) {
                        if (pixels.data[index] > 248 && pixels.data[index + 1] < 8 && pixels.data[index + 2] > 248) {
                            pixels.data[index + 3] = 0;
                        }
                    }
                    bitmapContext.putImageData(pixels, 0, 0);
                    resolve(bitmap);
                } catch (error) {
                    console.warn(`No se pudo aplicar la transparencia a ${path}`, error);
                    resolve(image);
                }
            };
            image.onerror = () => reject(new Error(`No se pudo cargar la imagen ${path}`));
            image.src = path;
        });
    }

    function optionalBitmap(path) {
        return loadImage(path, true).catch((error) => {
            console.warn(error.message);
            return null;
        });
    }

    async function loadAssets() {
        const cropEntries = await Promise.all(data.crops.map(async (crop) => [
            crop.id,
            crop.fruitTree || !crop.sprite ? null : await optionalBitmap(`../${crop.sprite}`)
        ]));
        const npcEntries = await Promise.all(NPC_LAYOUT.map(async (npc) => [
            npc.id,
            await optionalBitmap(`../personajes/walk/${npc.id}.bmp`)
        ]));
        const propIds = [...new Set(DECORATIONS.map((prop) => prop.id))];
        const propEntries = await Promise.all(propIds.map(async (id) => [
            id,
            await optionalBitmap(`../props/${id}.bmp`)
        ]));
        const speciesIds = new Set(['brota']);
        speciesIds.add(RAINBOW_CREATURE_ID);
        for (const evolution of data.evolutions.evolutions) {
            speciesIds.add(evolution.to);
        }
        const creatureEntries = await Promise.all([...speciesIds].map(async (species) => {
            const path = species === 'brota' || species === RAINBOW_CREATURE_ID
                ? `../criaturas_originales/${species}_idle.bmp`
                : `../criaturas_originales/evoluciones/${species}_idle.bmp`;
            return [species, await optionalBitmap(path)];
        }));

        return {
            crops: Object.fromEntries(cropEntries),
            npcs: Object.fromEntries(npcEntries),
            props: Object.fromEntries(propEntries),
            creatures: Object.fromEntries(creatureEntries),
            player: await optionalBitmap('../personajes/walk/nino.bmp')
        };
    }

    function showToast(message) {
        ui.toast.textContent = message;
        ui.toast.classList.add('visible');
        toastTimer = 2.8;
    }

    function openDaySummary(summary) {
        ui.daySummaryTitle.textContent = `Resumen de la jornada · día ${summary.day}`;
        ui.daySummaryDay.textContent = 'Así terminó tu día anterior.';
        ui.daySummaryHarvested.textContent = `${summary.harvestedProducts} ${summary.harvestedProducts === 1 ? 'producto' : 'productos'}`;
        ui.daySummaryOrders.textContent = `${summary.ordersCompleted} ${summary.ordersCompleted === 1 ? 'encargo' : 'encargos'}`;
        ui.daySummaryCoins.textContent = `${summary.coinsEarned} ${summary.coinsEarned === 1 ? 'moneda' : 'monedas'}`;
        keys.clear();
        daySummaryOpen = true;
        ui.daySummaryPanel.showModal();
        ui.daySummaryCloseButton.focus();
    }

    function closeDaySummary() {
        if (!daySummaryOpen) {
            return;
        }
        daySummaryOpen = false;
        keys.clear();
        if (ui.daySummaryPanel.open) {
            ui.daySummaryPanel.close();
        }
    }

    function saveGame() {
        if (!activeSaveSlotId) {
            ui.saveStatus.textContent = 'Sin ranura activa';
            return;
        }
        saveSlots = rules.updateSaveSlot(saveSlots, activeSaveSlotId, state);
        const activeSlot = saveSlots.find((slot) => slot.id === activeSaveSlotId);
        try {
            localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(saveSlots));
            localStorage.setItem(ACTIVE_SAVE_SLOT_KEY, activeSaveSlotId);
            localStorage.setItem(SAVE_KEY, JSON.stringify(state));
            ui.saveStatus.textContent = `Guardada en ${activeSlot.name}`;
        } catch (error) {
            ui.saveStatus.textContent = 'Guardado no disponible';
            console.warn('No se pudo guardar la partida', error);
        }
    }

    function persistSaveSlots() {
        localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(saveSlots));
        if (activeSaveSlotId) {
            localStorage.setItem(ACTIVE_SAVE_SLOT_KEY, activeSaveSlotId);
        } else {
            localStorage.removeItem(ACTIVE_SAVE_SLOT_KEY);
        }
    }

    function loadGame() {
        try {
            const rawSlots = localStorage.getItem(SAVE_SLOTS_KEY);
            if (rawSlots === null) {
                const legacyRaw = localStorage.getItem(SAVE_KEY);
                const legacySave = legacyRaw ? JSON.parse(legacyRaw) : null;
                saveSlots = rules.migrateLegacySave(legacySave);
                if (saveSlots.length === 0) {
                    saveSlots = rules.createSaveSlot([], rules.createInitialState(data.crops)).slots;
                }
                activeSaveSlotId = saveSlots[0].id;
                try {
                    persistSaveSlots();
                } catch (error) {
                    console.warn('No se pudieron inicializar las ranuras de guardado.', error);
                }
            } else {
                saveSlots = rules.normalizeSaveSlots(JSON.parse(rawSlots));
            }
            const storedActiveSlotId = localStorage.getItem(ACTIVE_SAVE_SLOT_KEY);
            const activeSlot = saveSlots.find((slot) => slot.id === storedActiveSlotId) || saveSlots[0] || null;
            activeSaveSlotId = activeSlot ? activeSlot.id : null;
            if (!activeSlot) {
                ui.saveStatus.textContent = 'Sin ranura activa';
                return rules.createInitialState(data.crops);
            }
            if (storedActiveSlotId !== activeSlot.id) {
                try {
                    localStorage.setItem(ACTIVE_SAVE_SLOT_KEY, activeSlot.id);
                } catch (error) {
                    console.warn('No se pudo seleccionar la ranura activa.', error);
                }
            }
            ui.saveStatus.textContent = `Partida cargada · ${activeSlot.name}`;
            return rules.normalizeState(activeSlot.state, data.crops, data.evolutions.evolutions, data.dialogues);
        } catch (error) {
            console.warn('La partida guardada no se pudo leer; se iniciará una nueva.', error);
            saveSlots = [];
            activeSaveSlotId = null;
            ui.saveStatus.textContent = 'Guardado no disponible';
            return rules.createInitialState(data.crops);
        }
    }

    function resetWorldForState(nextState) {
        if (dialogueHistoryOpen) {
            closeDialogueHistory();
        }
        state = nextState;
        visibleSpontaneousConversationIds = new Set();
        follower = { x: state.player.x - 28, y: state.player.y + 5 };
        dialogue = null;
        decorationPlacementMode = false;
        stonePathPlacementMode = false;
        sprinklerPlacementMode = false;
        compostMode = false;
        companionReactionDismissed = false;
        keys.clear();
        if (giftMenuOpen) {
            closeGiftMenu();
        }
        closeShop();
        if (decorationMenuOpen) {
            closeDecorationMenu();
        }
        if (outfitMenuOpen) {
            closeOutfitMenu();
        }
        if (seedMenuOpen) {
            closeSeedMenu();
        }
        if (ordersOpen) {
            closeOrders();
        }
        if (almanacOpen) {
            closeAlmanac();
        }
        if (achievementOpen) {
            closeAchievements();
        }
        if (creatureAlbumOpen) {
            closeCreatureAlbum();
        }
        if (postcardAlbumOpen) {
            closePostcardAlbum();
        }
        if (fishGuideOpen) {
            closeFishGuide();
        }
        if (birdGuideOpen) {
            closeBirdGuide();
        }
        if (butterflyGuideOpen) {
            closeButterflyGuide();
        }
        if (fireflyGuideOpen) {
            closeFireflyGuide();
        }
        if (cookingOpen) {
            closeCooking();
        }
        if (preservingOpen) {
            closePreserving();
        }
        if (seedPressOpen) {
            closeSeedPress();
        }
        if (sharedMealOpen) {
            closeSharedMealMenu();
        }
        if (harvestShowcaseOpen) {
            closeHarvestShowcasePanel();
        }
        sharedMealDialogue = null;
        ui.dialoguePanel.hidden = true;
        updateHud();
    }

    function renderSaveSlots() {
        ui.saveSlotList.replaceChildren();
        const activeSlot = saveSlots.find((slot) => slot.id === activeSaveSlotId);
        ui.savePanelSummary.textContent = activeSlot
            ? `Partida activa: ${activeSlot.name}. Puedes tener hasta ${SAVE_SLOT_IDS.length} partidas separadas.`
            : 'No hay una ranura activa. Crea una partida para guardar tu progreso.';
        if (saveSlots.length === 0) {
            const emptyMessage = document.createElement('p');
            emptyMessage.className = 'save-panel-summary';
            emptyMessage.textContent = 'Todavía no hay partidas guardadas.';
            ui.saveSlotList.append(emptyMessage);
        }
        for (const slot of saveSlots) {
            const card = document.createElement('article');
            card.className = 'save-slot';
            const details = document.createElement('div');
            details.className = 'save-slot-details';
            const name = document.createElement('h3');
            name.textContent = slot.name;
            const summary = document.createElement('p');
            summary.textContent = `Día ${slot.state.day || 1} · ${LOCATION_NAMES[slot.state.location] || LOCATION_NAMES.farm}`;
            details.append(name, summary);
            const actions = document.createElement('div');
            actions.className = 'save-slot-actions';
            const loadButton = document.createElement('button');
            loadButton.type = 'button';
            loadButton.textContent = slot.id === activeSaveSlotId ? 'En uso' : 'Cargar';
            loadButton.disabled = slot.id === activeSaveSlotId;
            loadButton.addEventListener('click', () => loadSaveSlot(slot.id));
            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.textContent = 'Borrar';
            deleteButton.addEventListener('click', () => removeSaveSlot(slot.id));
            actions.append(loadButton, deleteButton);
            card.append(details, actions);
            ui.saveSlotList.append(card);
        }
        ui.saveCreateButton.disabled = saveSlots.length >= SAVE_SLOT_IDS.length;
    }

    function renderPocketMap() {
        const pocketMap = rules.getPocketMap(state.location, state.mapMarkers);
        ui.pocketMapCurrent.textContent = `Ubicación actual: ${pocketMap.currentName}.`;
        ui.pocketMapAreas.replaceChildren();
        renderPocketMapMarkerForm();

        for (const area of pocketMap.areas) {
            const card = document.createElement('article');
            card.className = `pocket-map-area${area.current ? ' current' : ''}`;
            if (area.current) {
                card.setAttribute('aria-current', 'location');
            }

            const name = document.createElement('h3');
            name.textContent = area.name;
            const status = document.createElement('p');
            status.className = 'pocket-map-area-status';
            status.textContent = area.current ? 'Estás aquí' : 'Salidas';
            const exits = document.createElement('ul');
            for (const exit of area.exits) {
                const item = document.createElement('li');
                item.textContent = `${exit.label} · ${exit.name}`;
                exits.append(item);
            }
            if (area.exits.length === 0) {
                const item = document.createElement('li');
                item.textContent = 'Sin salidas exteriores señaladas';
                exits.append(item);
            }

            const markerHeading = document.createElement('p');
            markerHeading.className = 'pocket-map-markers-title';
            markerHeading.textContent = 'Señales personales';
            const markerList = document.createElement('ul');
            markerList.className = 'pocket-map-marker-list';
            if (area.markers.length === 0) {
                const emptyMarker = document.createElement('li');
                emptyMarker.className = 'pocket-map-marker-empty';
                emptyMarker.textContent = 'Sin señales';
                markerList.append(emptyMarker);
            }
            for (const marker of area.markers) {
                const markerItem = document.createElement('li');
                markerItem.className = 'pocket-map-marker';
                const markerName = document.createElement('span');
                markerName.textContent = `● ${marker.name}`;
                const markerActions = document.createElement('div');
                markerActions.className = 'pocket-map-marker-actions';
                const editButton = document.createElement('button');
                editButton.type = 'button';
                editButton.textContent = 'Editar';
                editButton.setAttribute('aria-label', `Editar señal ${marker.name}`);
                editButton.addEventListener('click', () => editPocketMapMarker(marker));
                const removeButton = document.createElement('button');
                removeButton.type = 'button';
                removeButton.textContent = 'Quitar';
                removeButton.setAttribute('aria-label', `Quitar señal ${marker.name}`);
                removeButton.addEventListener('click', () => removePocketMapMarker(marker.id));
                markerActions.append(editButton, removeButton);
                markerItem.append(markerName, markerActions);
                markerList.append(markerItem);
            }

            card.append(name, status, exits, markerHeading, markerList);
            ui.pocketMapAreas.append(card);
        }
    }

    function renderPocketMapMarkerForm() {
        const editing = editingMapMarkerId !== null;
        ui.pocketMapMarkerSaveButton.textContent = editing ? 'Guardar señal' : 'Añadir señal';
        ui.pocketMapMarkerSaveButton.disabled = !editing && state.mapMarkers.length >= MAX_MAP_MARKERS;
        ui.pocketMapMarkerCancelButton.hidden = !editing;
    }

    function editPocketMapMarker(marker) {
        editingMapMarkerId = marker.id;
        ui.pocketMapMarkerName.value = marker.name;
        ui.pocketMapMarkerLocation.value = marker.location;
        ui.pocketMapMarkerMessage.textContent = `Editando «${marker.name}»: cambia el nombre o la zona y guarda.`;
        renderPocketMapMarkerForm();
        ui.pocketMapMarkerName.focus();
    }

    function resetPocketMapMarkerForm(message = '') {
        editingMapMarkerId = null;
        ui.pocketMapMarkerForm.reset();
        ui.pocketMapMarkerMessage.textContent = message;
        renderPocketMapMarkerForm();
    }

    function savePocketMapMarker(event) {
        event.preventDefault();
        const markerData = {
            name: ui.pocketMapMarkerName.value,
            location: ui.pocketMapMarkerLocation.value
        };
        const result = editingMapMarkerId
            ? rules.updateMapMarker(state, editingMapMarkerId, markerData)
            : rules.addMapMarker(state, markerData);
        if (!result.ok) {
            const messages = {
                'invalid-name': 'Escribe un nombre de hasta 40 caracteres.',
                'invalid-location': 'Elige una zona válida del mapa.',
                'limit-reached': 'Ya tienes las tres señales disponibles.',
                'invalid-marker': 'Esa señal ya no está disponible.'
            };
            ui.pocketMapMarkerMessage.textContent = messages[result.code] || 'No se pudo guardar la señal.';
            return;
        }
        const message = result.code === 'added' ? `Señal «${result.marker.name}» añadida.` :
            `Señal «${result.marker.name}» actualizada.`;
        saveGame();
        resetPocketMapMarkerForm(message);
        renderPocketMap();
    }

    function removePocketMapMarker(markerId) {
        const result = rules.removeMapMarker(state, markerId);
        if (!result.ok) {
            ui.pocketMapMarkerMessage.textContent = 'Esa señal ya no está disponible.';
            return;
        }
        if (editingMapMarkerId === markerId) {
            resetPocketMapMarkerForm();
        }
        saveGame();
        ui.pocketMapMarkerMessage.textContent = 'Señal quitada.';
        renderPocketMap();
    }

    function openPocketMap() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (pocketMapOpen || weatherJournalOpen || storageChestOpen || preservingOpen || seedPressOpen || fishPondOpen || fishGuideOpen || postcardAlbumOpen) {
            return;
        }
        pocketMapOpen = true;
        keys.clear();
        renderPocketMap();
        ui.pocketMapPanel.hidden = false;
        ui.pocketMapOpenButton.setAttribute('aria-expanded', 'true');
        ui.pocketMapCloseButton.focus();
    }

    function closePocketMap() {
        if (!pocketMapOpen) {
            return;
        }
        pocketMapOpen = false;
        keys.clear();
        ui.pocketMapPanel.hidden = true;
        ui.pocketMapOpenButton.setAttribute('aria-expanded', 'false');
        ui.pocketMapOpenButton.focus();
    }

    function renderWeatherJournal() {
        const journal = rules.getWeatherJournal(state);
        const station = rules.getWeatherStationProgress(state);
        const weatherName = (weather) => weather === 'rainy' ? 'Lluvia' : 'Soleado';
        const currentYieldLabel = journal.currentYield === 1 ? 'unidad cosechada' : 'unidades cosechadas';
        ui.weatherJournalSummary.textContent = journal.forecast
            ? `Cosecha de hoy: ${journal.currentYield} ${currentYieldLabel}. Pronóstico del cuaderno para el día ${journal.forecast.day}: ${weatherName(journal.forecast.weather)}.`
            : `Cosecha de hoy: ${journal.currentYield} ${currentYieldLabel}. El pronóstico del cuaderno estará disponible tras registrar seis días completos (${journal.entries.length}/6).`;
        ui.weatherStationSummary.textContent = station.built
            ? 'Pronóstico confirmado por la estación para los próximos tres días:'
            : 'Estación sin construir. Acércate a la obra de la granja y pulsa E; requiere 1 mineral de cobre y 1 mineral de hierro.';
        ui.weatherStationForecast.replaceChildren();
        for (const forecast of station.forecast) {
            const item = document.createElement('li');
            item.textContent = `Día ${forecast.day}: ${weatherName(forecast.weather)}`;
            ui.weatherStationForecast.append(item);
        }
        ui.weatherJournalList.replaceChildren();
        if (journal.entries.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = 'Todavía no hay días completos registrados.';
            ui.weatherJournalList.append(emptyMessage);
            return;
        }
        for (const entry of [...journal.entries].reverse()) {
            const item = document.createElement('li');
            const yieldLabel = entry.yield === 1 ? 'unidad cosechada' : 'unidades cosechadas';
            item.textContent = `Día ${entry.day}: ${weatherName(entry.weather)} · ${entry.yield} ${yieldLabel}`;
            ui.weatherJournalList.append(item);
        }
    }

    function renderCropRotationJournal() {
        const journal = rules.getCropRotationJournal(state, cropsById);
        ui.cropRotationJournalSummary.textContent =
            'El historial se registra al sembrar. Repetir el mismo cultivo tres veces seguidas reduce el rendimiento un 25%; cambiar de familia respecto a la siembra anterior lo aumenta un 10%. La estimación incluye la especialización y las fracciones acumuladas.';
        ui.cropRotationJournalList.replaceChildren();
        const entries = journal.entries.filter((entry) => entry.unlocked);
        if (entries.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = 'Todavía no hay parcelas disponibles.';
            ui.cropRotationJournalList.append(emptyMessage);
            return;
        }

        for (const entry of entries) {
            const item = document.createElement('li');
            item.className = `crop-rotation-entry ${entry.effect}`;
            const heading = document.createElement('h3');
            const locationName = { farm: 'Granja', meadow: 'Prado', greenhouse: 'Invernadero' }[entry.location];
            heading.textContent = `${entry.name} · parcela ${entry.plotIndex + 1}${locationName ? ` · ${locationName}` : ''}`;
            const currentCrop = document.createElement('p');
            currentCrop.textContent = entry.crop
                ? `Cultivo actual: ${entry.crop.name} · familia ${entry.crop.family}.`
                : 'Sin cultivo activo.';
            const history = document.createElement('p');
            history.textContent = entry.recentCrops.length > 0
                ? `Últimas siembras: ${entry.recentCrops.map((crop) => `${crop.name} (${crop.family})`).join(' → ')}.`
                : 'Sin siembras registradas.';
            const effect = document.createElement('p');
            effect.textContent = entry.effectDescription;
            item.append(heading, currentCrop, history, effect);
            if (entry.expectedYield !== null) {
                const estimate = document.createElement('p');
                const quantityLabel = entry.expectedYield === 1 ? 'unidad' : 'unidades';
                estimate.textContent = `Cosecha estimada: ${entry.expectedYield} ${quantityLabel}.`;
                item.append(estimate);
            }
            ui.cropRotationJournalList.append(item);
        }
    }

    function renderExplorationJournal() {
        const journal = rules.getExplorationJournal(state);
        ui.explorationJournalSummary.textContent =
            `Lugares descubiertos: ${journal.visitedCount} de ${journal.totalCount}.`;
        ui.explorationJournalList.replaceChildren();
        for (const entry of journal.entries) {
            const item = document.createElement('li');
            item.className = `exploration-journal-entry${entry.visited ? ' visited' : ' pending'}`;
            const heading = document.createElement('h3');
            heading.textContent = entry.name;
            const day = document.createElement('p');
            day.textContent = entry.discoveredDay ? `Primer paseo: día ${entry.discoveredDay}.` : 'Lugar pendiente';
            const note = document.createElement('p');
            note.textContent = entry.note || 'Aún no has visitado este lugar.';
            item.append(heading, day, note);
            ui.explorationJournalList.append(item);
        }
    }

    function renderMountainExpedition() {
        const progress = rules.getMountainExpeditionProgress(state);
        const active = progress.active;
        const itemNames = new Map(WILD_RESOURCE_DEFINITIONS.concat(MINERAL_DEFINITIONS)
            .map((item) => [item.id, item.name]));
        ui.mountainExpeditionSummary.textContent = active
            ? `${active.route.name}: jornada ${active.daysTravelled} de ${active.route.durationDays}. Las decisiones esperan antes de dormir.`
            : `Rutas completadas: ${progress.completedCount} de ${progress.totalRoutes}. Prepara provisiones antes de partir.`;
        ui.mountainExpeditionList.replaceChildren();
        for (const route of progress.routes) {
            const card = document.createElement('section');
            card.className = `mountain-expedition-route${route.completed ? ' completed' : ''}`;
            const heading = document.createElement('h3');
            heading.textContent = route.name;
            const duration = document.createElement('p');
            duration.textContent = `Duración: ${route.durationDays} días. Hallazgo esperado: ${route.finding.name}.`;
            const supplies = document.createElement('p');
            supplies.textContent = `Provisiones: ${route.supplies.map((supply) =>
                `${itemNames.get(supply.itemId) || supply.itemId} ${supply.count}/${supply.quantity}`
            ).join(' · ')}.`;
            card.append(heading, duration, supplies);
            const isActive = active && active.route.id === route.id;
            if (route.completed) {
                const status = document.createElement('p');
                status.textContent = 'Expedición completada; su hallazgo ya está en el cuaderno.';
                card.append(status);
            } else if (isActive) {
                const status = document.createElement('p');
                status.textContent = active.event
                    ? `Jornada ${active.daysTravelled}: elige cómo continuar.`
                    : `Jornada ${active.daysTravelled} de ${route.durationDays}. El siguiente suceso llegará al amanecer.`;
                card.append(status);
                if (active.event) {
                    const eventPanel = document.createElement('div');
                    eventPanel.className = 'mountain-expedition-event';
                    const eventHeading = document.createElement('h4');
                    eventHeading.textContent = active.event.title;
                    const description = document.createElement('p');
                    description.textContent = active.event.description;
                    const choices = document.createElement('div');
                    choices.className = 'mountain-expedition-choices';
                    for (const choice of active.event.choices) {
                        const button = document.createElement('button');
                        button.type = 'button';
                        button.textContent = `${choice.label} · +1 ${itemNames.get(choice.rewardItemId) || choice.rewardItemId}`;
                        button.addEventListener('click', () => {
                            const result = rules.resolveMountainExpeditionChoice(state, choice.id);
                            if (!result.ok) {
                                ui.mountainExpeditionMessage.textContent = result.code === 'inventory-full'
                                    ? 'No tienes espacio en la mochila para ese hallazgo.'
                                    : 'No se pudo registrar esa decisión.';
                                return;
                            }
                            ui.mountainExpeditionMessage.textContent = result.finding
                                ? `${result.route.name} completada. Hallazgo registrado: ${result.finding.name}.`
                                : `Recibiste ${itemNames.get(result.rewardItemId) || result.rewardItemId}.`;
                            updateHud();
                            saveGame();
                            renderMountainExpedition();
                        });
                        choices.append(button);
                    }
                    eventPanel.append(eventHeading, description, choices);
                    card.append(eventPanel);
                }
            } else if (route.unlocked) {
                const button = document.createElement('button');
                const hasSupplies = route.supplies.every((supply) => supply.count >= supply.quantity);
                button.type = 'button';
                button.disabled = !hasSupplies;
                button.textContent = hasSupplies ? 'Preparar y partir' : 'Reúne las provisiones';
                button.addEventListener('click', () => {
                    const result = rules.startMountainExpedition(state, route.id);
                    ui.mountainExpeditionMessage.textContent = result.ok
                        ? `Has partido por ${result.route.name}. El primer suceso llegará al amanecer.`
                        : 'No se pudo iniciar la expedición.';
                    updateHud();
                    saveGame();
                    renderMountainExpedition();
                });
                card.append(button);
            } else {
                const status = document.createElement('p');
                status.textContent = 'Ruta bloqueada: completa la expedición anterior para descubrirla.';
                card.append(status);
            }
            ui.mountainExpeditionList.append(card);
        }
        ui.mountainExpeditionFindings.replaceChildren();
        if (progress.discoveredFindings.length === 0) {
            const empty = document.createElement('li');
            empty.textContent = 'Aún no hay hallazgos; completa una ruta para añadir el primero.';
            ui.mountainExpeditionFindings.append(empty);
        } else {
            for (const finding of progress.discoveredFindings) {
                const item = document.createElement('li');
                item.textContent = finding.name;
                ui.mountainExpeditionFindings.append(item);
            }
        }
    }

    function openExplorationJournal() {
        if (explorationJournalOpen || cropRotationJournalOpen || dialogueHistoryOpen || daySummaryOpen || pocketMapOpen || weatherJournalOpen ||
            controlsPanelOpen || storageChestOpen || fishPondOpen || harvestShowcaseOpen || dialogue || giftMenuOpen ||
            shopOpen || forgeOpen || travelingMerchantOpen || seedMenuOpen || decorationMenuOpen || ordersOpen ||
            rumorBoardOpen || almanacOpen || achievementOpen || creatureAlbumOpen || postcardAlbumOpen || birdGuideOpen || cookingOpen ||
            preservingOpen || seedPressOpen || sharedMealOpen || seasonalFairOpen || museumOpen || barterOpen || outfitMenuOpen ||
            !ui.savePanel.hidden) {
            return;
        }
        explorationJournalOpen = true;
        keys.clear();
        renderExplorationJournal();
        ui.explorationJournalPanel.showModal();
        ui.explorationJournalOpenButton.setAttribute('aria-expanded', 'true');
        ui.explorationJournalCloseButton.focus();
    }

    function openCropRotationJournal() {
        if (cropRotationJournalOpen || explorationJournalOpen || dialogueHistoryOpen || daySummaryOpen || pocketMapOpen || weatherJournalOpen ||
            controlsPanelOpen || storageChestOpen || fishPondOpen || harvestShowcaseOpen || dialogue || giftMenuOpen ||
            shopOpen || forgeOpen || travelingMerchantOpen || seedMenuOpen || decorationMenuOpen || ordersOpen ||
            rumorBoardOpen || almanacOpen || achievementOpen || creatureAlbumOpen || birdGuideOpen || cookingOpen ||
            preservingOpen || sharedMealOpen || seasonalFairOpen || museumOpen || barterOpen || outfitMenuOpen ||
            !ui.savePanel.hidden) {
            return;
        }
        cropRotationJournalOpen = true;
        keys.clear();
        renderCropRotationJournal();
        ui.cropRotationJournalPanel.showModal();
        ui.cropRotationJournalOpenButton.setAttribute('aria-expanded', 'true');
        ui.cropRotationJournalCloseButton.focus();
    }

    function closeCropRotationJournal() {
        if (!cropRotationJournalOpen) {
            return;
        }
        cropRotationJournalOpen = false;
        keys.clear();
        if (ui.cropRotationJournalPanel.open) {
            ui.cropRotationJournalPanel.close();
        }
        ui.cropRotationJournalOpenButton.setAttribute('aria-expanded', 'false');
        ui.cropRotationJournalOpenButton.focus();
    }

    function closeExplorationJournal() {
        if (!explorationJournalOpen) {
            return;
        }
        explorationJournalOpen = false;
        keys.clear();
        if (ui.explorationJournalPanel.open) {
            ui.explorationJournalPanel.close();
        }
        ui.explorationJournalOpenButton.setAttribute('aria-expanded', 'false');
        ui.explorationJournalOpenButton.focus();
    }

    function renderFarmStatistics() {
        ui.farmStatisticsList.replaceChildren();
        for (const statistic of rules.getFarmStatistics(state)) {
            const item = document.createElement('li');
            item.className = 'farm-statistics-entry';
            const heading = document.createElement('h3');
            heading.textContent = statistic.label;
            const details = document.createElement('p');
            const unit = statistic.id === 'coinsEarned' ? 'monedas' : 'unidades';
            const total = statistic.total.toLocaleString('es-ES');
            const record = statistic.record.toLocaleString('es-ES');
            details.textContent = `Total: ${total} ${unit} · Récord por acción: ${record} ${unit}`;
            item.append(heading, details);
            ui.farmStatisticsList.append(item);
        }
    }

    function openFarmStatisticsPanel() {
        if (farmStatisticsOpen || cropRotationJournalOpen || explorationJournalOpen || dialogueHistoryOpen || daySummaryOpen ||
            pocketMapOpen || weatherJournalOpen || controlsPanelOpen || storageChestOpen || fishPondOpen || chickenCoopOpen ||
            harvestShowcaseOpen || dialogue || giftMenuOpen || shopOpen || forgeOpen || travelingMerchantOpen || seedMenuOpen ||
            decorationMenuOpen || ordersOpen || rumorBoardOpen || almanacOpen || achievementOpen || creatureAlbumOpen ||
            postcardAlbumOpen || birdGuideOpen || fireflyGuideOpen || fishGuideOpen || cookingOpen || preservingOpen ||
            seedPressOpen || sharedMealOpen || seasonalFairOpen || museumOpen || barterOpen || outfitMenuOpen ||
            !ui.snailRacePanel.hidden || !ui.savePanel.hidden) {
            return;
        }
        farmStatisticsOpen = true;
        keys.clear();
        renderFarmStatistics();
        ui.farmStatisticsPanel.showModal();
        ui.farmStatisticsOpenButton.setAttribute('aria-expanded', 'true');
        ui.farmStatisticsCloseButton.focus();
    }

    function closeFarmStatisticsPanel() {
        if (!farmStatisticsOpen) {
            return;
        }
        farmStatisticsOpen = false;
        keys.clear();
        if (ui.farmStatisticsPanel.open) {
            ui.farmStatisticsPanel.close();
        }
        ui.farmStatisticsOpenButton.setAttribute('aria-expanded', 'false');
        ui.farmStatisticsOpenButton.focus();
    }

    function openMountainExpedition() {
        if (mountainExpeditionOpen || document.querySelector('dialog[open]') || dialogue || giftMenuOpen ||
            shopOpen || seedMenuOpen || decorationMenuOpen || ordersOpen || controlsPanelOpen || !ui.savePanel.hidden) {
            return;
        }
        mountainExpeditionOpen = true;
        keys.clear();
        ui.mountainExpeditionMessage.textContent = '';
        renderMountainExpedition();
        ui.mountainExpeditionPanel.showModal();
        ui.mountainExpeditionOpenButton.setAttribute('aria-expanded', 'true');
        ui.mountainExpeditionCloseButton.focus();
    }

    function closeMountainExpedition() {
        if (!mountainExpeditionOpen) {
            return;
        }
        mountainExpeditionOpen = false;
        keys.clear();
        if (ui.mountainExpeditionPanel.open) {
            ui.mountainExpeditionPanel.close();
        }
        ui.mountainExpeditionOpenButton.setAttribute('aria-expanded', 'false');
        ui.mountainExpeditionOpenButton.focus();
    }

    function renderDialogueHistory() {
        ui.dialogueHistoryList.replaceChildren();
        if (state.dialogueHistory.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = 'Todavía no has escuchado ninguna conversación.';
            ui.dialogueHistoryList.append(emptyMessage);
            return;
        }
        for (const line of state.dialogueHistory) {
            const item = document.createElement('li');
            const speaker = document.createElement('strong');
            speaker.textContent = `${line.speaker}: `;
            item.append(speaker, document.createTextNode(line.text));
            ui.dialogueHistoryList.append(item);
        }
    }

    function openDialogueHistory() {
        if (dialogueHistoryOpen || cropRotationJournalOpen || daySummaryOpen || pocketMapOpen || weatherJournalOpen || controlsPanelOpen || fishGuideOpen ||
            storageChestOpen || preservingOpen || seedPressOpen || fishPondOpen || harvestShowcaseOpen || dialogue || giftMenuOpen ||
            shopOpen || forgeOpen || travelingMerchantOpen || seedMenuOpen || decorationMenuOpen || ordersOpen ||
            rumorBoardOpen || almanacOpen || achievementOpen || creatureAlbumOpen || postcardAlbumOpen || birdGuideOpen || cookingOpen ||
            sharedMealOpen || seasonalFairOpen || museumOpen || barterOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        dialogueHistoryOpen = true;
        keys.clear();
        renderDialogueHistory();
        ui.dialogueHistoryPanel.showModal();
        ui.dialogueHistoryOpenButton.setAttribute('aria-expanded', 'true');
        ui.dialogueHistoryCloseButton.focus();
    }

    function closeDialogueHistory() {
        if (!dialogueHistoryOpen) {
            return;
        }
        dialogueHistoryOpen = false;
        keys.clear();
        if (ui.dialogueHistoryPanel.open) {
            ui.dialogueHistoryPanel.close();
        }
        ui.dialogueHistoryOpenButton.setAttribute('aria-expanded', 'false');
        ui.dialogueHistoryOpenButton.focus();
    }

    function renderFarmLedger() {
        const days = rules.getFarmLedger(state);
        const totals = days.reduce((result, day) => ({
            income: result.income + day.income,
            expenses: result.expenses + day.expenses
        }), { income: 0, expenses: 0 });
        ui.farmLedgerSummary.textContent = `Saldo actual: ${state.coins} monedas · Ingresos registrados: ${totals.income} · Gastos: ${totals.expenses}. Consultar no cambia el saldo.`;
        ui.farmLedgerList.replaceChildren();
        if (days.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = 'Todavía no hay movimientos registrados en esta partida.';
            ui.farmLedgerList.append(emptyMessage);
            return;
        }
        for (const day of days) {
            const item = document.createElement('li');
            item.className = 'farm-ledger-day';
            const heading = document.createElement('h3');
            heading.textContent = `Día ${day.day}`;
            const summary = document.createElement('p');
            summary.textContent = `Ingresos: ${day.income} · Gastos: ${day.expenses} · Balance neto: ${day.net} monedas`;
            const entries = document.createElement('ul');
            entries.className = 'farm-ledger-entries';
            for (const entry of day.entries) {
                const transaction = document.createElement('li');
                transaction.className = entry.type === 'ingreso' ? 'farm-ledger-income' : 'farm-ledger-expense';
                transaction.textContent = `${entry.type === 'ingreso' ? '+' : '−'}${entry.amount} monedas · ${entry.reason}`;
                entries.append(transaction);
            }
            item.append(heading, summary, entries);
            ui.farmLedgerList.append(item);
        }
    }

    function openFarmLedger() {
        if (farmLedgerOpen || cropRotationJournalOpen || explorationJournalOpen || dialogueHistoryOpen || daySummaryOpen ||
            pocketMapOpen || weatherJournalOpen || controlsPanelOpen || fireflyGuideOpen || fishGuideOpen || birdGuideOpen ||
            storageChestOpen || preservingOpen || seedPressOpen || fishPondOpen || chickenCoopOpen || harvestShowcaseOpen ||
            dialogue || giftMenuOpen || shopOpen || forgeOpen || travelingMerchantOpen || seedOrderOpen || seedMenuOpen ||
            decorationMenuOpen || ordersOpen || rumorBoardOpen || almanacOpen || achievementOpen || creatureAlbumOpen ||
            postcardAlbumOpen || cookingOpen || sharedMealOpen || seasonalFairOpen || museumOpen || barterOpen || outfitMenuOpen ||
            !ui.savePanel.hidden) {
            return;
        }
        farmLedgerOpen = true;
        keys.clear();
        renderFarmLedger();
        ui.farmLedgerPanel.showModal();
        ui.farmLedgerOpenButton.setAttribute('aria-expanded', 'true');
        ui.farmLedgerCloseButton.focus();
    }

    function closeFarmLedger() {
        if (!farmLedgerOpen) {
            return;
        }
        farmLedgerOpen = false;
        keys.clear();
        if (ui.farmLedgerPanel.open) {
            ui.farmLedgerPanel.close();
        }
        ui.farmLedgerOpenButton.setAttribute('aria-expanded', 'false');
        ui.farmLedgerOpenButton.focus();
    }

    function openWeatherJournal() {
        if (weatherJournalOpen || cropRotationJournalOpen || pocketMapOpen || controlsPanelOpen || storageChestOpen || fishPondOpen || fishGuideOpen || harvestShowcaseOpen ||
            dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || ordersOpen || almanacOpen ||
            achievementOpen || creatureAlbumOpen || postcardAlbumOpen || cookingOpen || sharedMealOpen || seasonalFairOpen || outfitMenuOpen ||
            !ui.savePanel.hidden) {
            return;
        }
        weatherJournalOpen = true;
        keys.clear();
        renderWeatherJournal();
        ui.weatherJournalPanel.hidden = false;
        ui.weatherJournalOpenButton.setAttribute('aria-expanded', 'true');
        ui.weatherJournalCloseButton.focus();
    }

    function closeWeatherJournal() {
        if (!weatherJournalOpen) {
            return;
        }
        weatherJournalOpen = false;
        keys.clear();
        ui.weatherJournalPanel.hidden = true;
        ui.weatherJournalOpenButton.setAttribute('aria-expanded', 'false');
        ui.weatherJournalOpenButton.focus();
    }

    function controlKeyLabel(code) {
        const labels = {
            ArrowUp: '↑',
            ArrowDown: '↓',
            ArrowLeft: '←',
            ArrowRight: '→',
            Space: 'Espacio'
        };
        return labels[code] || code.replace(/^Key/, '').replace(/^Digit/, '');
    }

    function renderControlSettings() {
        for (const button of ui.controlBindingButtons) {
            const action = button.dataset.controlAction;
            const key = document.createElement('kbd');
            key.textContent = controlKeyLabel(controlSettings.keys[action]);
            button.replaceChildren(document.createTextNode(`${CONTROL_ACTION_LABELS[action]}: `), key);
        }
        ui.controlSpeed.value = String(controlSettings.movementSpeed);
        ui.controlSpeedValue.textContent = `${controlSettings.movementSpeed} px/s`;
        renderAudioSettings();
        for (const keyHint of document.querySelectorAll('kbd')) {
            if (keyHint.textContent.trim() === 'E') {
                keyHint.dataset.actionKey = 'interact';
            }
            if (keyHint.dataset.actionKey === 'interact') {
                keyHint.textContent = controlKeyLabel(controlSettings.keys.interact);
            }
        }
    }

    function persistControlPreferences() {
        let saved = false;
        try {
            saved = rules.writeControlSettings(global.localStorage, controlSettings);
        } catch (error) {
            saved = false;
        }
        ui.controlsMessage.textContent = saved
            ? 'Preferencias guardadas en este navegador.'
            : 'No se pudieron guardar las preferencias en este navegador.';
    }

    function openControlsPanel() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (controlsPanelOpen || weatherJournalOpen || storageChestOpen || preservingOpen || seedPressOpen || fishPondOpen || fishGuideOpen || postcardAlbumOpen) {
            return;
        }
        controlsPanelOpen = true;
        controlCaptureAction = null;
        keys.clear();
        renderControlSettings();
        ui.controlsMessage.textContent = 'Pulsa una acción y luego la tecla que quieres asignar.';
        ui.controlsPanel.hidden = false;
        ui.controlsOpenButton.setAttribute('aria-expanded', 'true');
        ui.controlsCloseButton.focus();
    }

    function closeControlsPanel() {
        if (!controlsPanelOpen) {
            return;
        }
        controlsPanelOpen = false;
        controlCaptureAction = null;
        keys.clear();
        ui.controlsPanel.hidden = true;
        ui.controlsOpenButton.setAttribute('aria-expanded', 'false');
        ui.controlsOpenButton.focus();
    }

    function captureControlKey(event) {
        if (!controlCaptureAction) {
            return false;
        }
        event.preventDefault();
        if (event.code === 'Escape') {
            controlCaptureAction = null;
            ui.controlsMessage.textContent = 'Asignación cancelada.';
            renderControlSettings();
            return true;
        }

        const result = rules.rebindControlKey(controlSettings, controlCaptureAction, event.code);
        if (!result.ok) {
            const messages = {
                'duplicate-key': 'Esa tecla ya está asignada a otra acción.',
                'invalid-key': 'Elige una letra, un número, una flecha o Espacio.',
                'reserved-key': 'Esa tecla está reservada para una función esencial.'
            };
            ui.controlsMessage.textContent = messages[result.code] || 'No se pudo asignar esa tecla.';
            return true;
        }

        controlSettings = result.settings;
        controlCaptureAction = null;
        keys.clear();
        renderControlSettings();
        persistControlPreferences();
        return true;
    }

    function openSavePanel() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (giftMenuOpen || sharedMealOpen || storageChestOpen || preservingOpen || seedPressOpen || fishPondOpen || fishGuideOpen || postcardAlbumOpen) {
            return;
        }
        saveGame();
        ui.saveMessage.textContent = '';
        renderSaveSlots();
        ui.savePanel.hidden = false;
    }

    function closeSavePanel() {
        ui.savePanel.hidden = true;
        canvas.focus();
    }

    function loadSaveSlot(slotId) {
        const slot = saveSlots.find((item) => item.id === slotId);
        if (!slot) {
            return;
        }
        saveGame();
        activeSaveSlotId = slot.id;
        resetWorldForState(rules.normalizeState(slot.state, data.crops, data.evolutions.evolutions, data.dialogues));
        saveGame();
        closeSavePanel();
        showToast(`Partida cargada: ${slot.name}.`);
    }

    function createNewSaveSlot() {
        saveGame();
        const result = rules.createSaveSlot(saveSlots, rules.createInitialState(data.crops));
        if (!result) {
            ui.saveMessage.textContent = 'Ya están ocupadas las tres ranuras. Borra una para crear otra partida.';
            return;
        }
        saveSlots = result.slots;
        activeSaveSlotId = result.slot.id;
        resetWorldForState(result.slot.state);
        saveGame();
        closeSavePanel();
        showToast(`¡Nueva partida en ${result.slot.name}!`);
    }

    function removeSaveSlot(slotId) {
        const slot = saveSlots.find((item) => item.id === slotId);
        if (!slot || !rules.confirmSaveSlotDeletion(saveSlots, slot.id, (message) => window.confirm(message))) {
            return;
        }
        saveGame();
        const wasActive = slot.id === activeSaveSlotId;
        saveSlots = rules.deleteSaveSlot(saveSlots, slot.id);
        if (wasActive) {
            const nextSlot = saveSlots[0];
            if (nextSlot) {
                activeSaveSlotId = nextSlot.id;
                resetWorldForState(rules.normalizeState(nextSlot.state, data.crops, data.evolutions.evolutions, data.dialogues));
            } else {
                activeSaveSlotId = null;
                resetWorldForState(rules.createInitialState(data.crops));
            }
        }
        try {
            persistSaveSlots();
            if (activeSaveSlotId) {
                localStorage.setItem(SAVE_KEY, JSON.stringify(state));
            } else {
                localStorage.removeItem(SAVE_KEY);
            }
            ui.saveStatus.textContent = activeSaveSlotId
                ? `Partida activa: ${saveSlots.find((item) => item.id === activeSaveSlotId).name}`
                : 'Sin ranura activa';
        } catch (error) {
            ui.saveStatus.textContent = 'Guardado no disponible';
            console.warn('No se pudieron actualizar las ranuras de guardado.', error);
        }
        ui.saveMessage.textContent = `${slot.name} se ha borrado.`;
        renderSaveSlots();
    }

    function cropById(id) {
        return cropsById[id];
    }

    function getCropSeasonLabel(crop) {
        if (crop.greenhouseOnly) {
            return 'Invernadero · todo el año';
        }
        const seasonNames = rules.getCropSeasons(crop).map((seasonId) =>
            SEASONS.find((season) => season.id === seasonId).name
        );
        return `Temporadas: ${seasonNames.join(', ')}`;
    }

    function updateCompanionCareControls() {
        const bond = Number.isInteger(state.companion.bond)
            ? Math.max(0, Math.min(MAX_COMPANION_BOND, state.companion.bond))
            : 0;
        const availableMeals = COOKING_RECIPES.filter((recipe) =>
            recipe.product.sellable !== false && (state.inventory[recipe.product.id] || 0) > 0
        );
        const selectedMealId = ui.companionMeal.value;
        ui.companionMeal.replaceChildren();
        if (availableMeals.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Sin platos cocinados';
            ui.companionMeal.append(option);
        } else {
            for (const recipe of availableMeals) {
                const option = document.createElement('option');
                option.value = recipe.product.id;
                option.textContent = `${recipe.name} × ${state.inventory[recipe.product.id]}`;
                ui.companionMeal.append(option);
            }
            if (availableMeals.some((recipe) => recipe.product.id === selectedMealId)) {
                ui.companionMeal.value = selectedMealId;
            }
        }

        const caredToday = state.companion.careLastDay === state.day;
        const bondMaxed = bond >= MAX_COMPANION_BOND;
        ui.companionBond.textContent = `Vínculo con Brota: ${bond}/${MAX_COMPANION_BOND}`;
        ui.companionMeal.disabled = availableMeals.length === 0 || caredToday || bondMaxed;
        ui.companionCareButton.disabled = availableMeals.length === 0 || caredToday || bondMaxed;
        ui.companionCareHint.textContent = bondMaxed
            ? 'Brota ya alcanzó el vínculo máximo.'
            : caredToday
                ? 'Ya compartiste una comida con Brota hoy.'
                : availableMeals.length === 0
                    ? 'Cocina una ensalada o una sopa para compartirla.'
                    : bond > 0
                        ? 'Brota ya responde con cariño; una comida al día fortalece aún más el vínculo.'
                        : 'Una comida al día fortalece el vínculo y desbloquea reacciones afectuosas.';
    }

    function updateReadyHarvestCounter() {
        const count = rules.getReadyFarmHarvestCount(state, cropsById);
        const label = `${count} ${count === 1 ? 'parcela lista' : 'parcelas listas'}`;
        if (ui.readyHarvestCount.textContent !== label) {
            ui.readyHarvestCount.textContent = label;
            ui.readyHarvestCount.dataset.readyHarvests = String(count > 0);
        }
        const dryCount = rules.getDryFarmCropCount(state, cropsById);
        const dryLabel = `${dryCount} ${dryCount === 1 ? 'parcela' : 'parcelas'}`;
        if (ui.dryFarmCropCount.textContent !== dryLabel) {
            ui.dryFarmCropCount.textContent = dryLabel;
            ui.dryFarmCropCount.dataset.dryCrops = String(dryCount > 0);
        }
    }

    function renderWildPlantHerbarium() {
        const plants = rules.getWildPlantHerbarium(state);
        const discoveredCount = plants.filter((plant) => plant.discovered).length;
        ui.wildPlantHerbariumSummary.textContent = `Descubrimientos: ${discoveredCount} de ${plants.length}.`;
        ui.wildPlantHerbariumList.replaceChildren();
        for (const plant of plants) {
            const entry = document.createElement('li');
            entry.className = 'wild-plant-herbarium-entry';
            const name = document.createElement('strong');
            const details = document.createElement('span');
            name.textContent = plant.name;
            details.textContent = plant.discovered
                ? `${plant.zone} · Vuelve a crecer en ${plant.respawnDays} días.`
                : 'Zona y tiempo de regeneración por descubrir.';
            entry.append(name, details);
            ui.wildPlantHerbariumList.append(entry);
        }
    }

    function updateCreatureRefugeCard() {
        const refuge = state.creatureRefuge;
        const availableZones = Object.entries(CREATURE_REFUGE_ZONES)
            .filter(([zone]) => state.exploredLocations.includes(zone));
        const selectedFoodId = ui.creatureRefugeFood.value;
        ui.creatureRefugeZone.replaceChildren();
        const zonePlaceholder = document.createElement('option');
        zonePlaceholder.value = '';
        zonePlaceholder.textContent = availableZones.length > 0
            ? 'Elige una zona explorada'
            : 'Explora el prado o el bosque';
        ui.creatureRefugeZone.append(zonePlaceholder);
        for (const [zone, name] of availableZones) {
            const option = document.createElement('option');
            option.value = zone;
            option.textContent = name;
            ui.creatureRefugeZone.append(option);
        }
        ui.creatureRefugeZone.value = availableZones.some(([zone]) => zone === refuge.zone) ? refuge.zone : '';
        ui.creatureRefugeZone.disabled = !refuge.built || availableZones.length === 0;
        ui.creatureRefugeSummary.textContent = refuge.built
            ? `Refugio de nivel ${refuge.level} · Construir: ${CREATURE_REFUGE_BUILD_COST} monedas · Mejorar: ${CREATURE_REFUGE_UPGRADE_COST} monedas.`
            : `Un refugio sencillo cuesta ${CREATURE_REFUGE_BUILD_COST} monedas. La mejora cuesta ${CREATURE_REFUGE_UPGRADE_COST}.`;
        ui.creatureRefugeBuildButton.hidden = refuge.built;
        ui.creatureRefugeBuildButton.disabled = state.coins < CREATURE_REFUGE_BUILD_COST;
        ui.creatureRefugeUpgradeButton.hidden = !refuge.built || refuge.level >= CREATURE_REFUGE_MAX_LEVEL;
        ui.creatureRefugeUpgradeButton.disabled = state.coins < CREATURE_REFUGE_UPGRADE_COST;

        const visit = rules.getCreatureRefugeVisit(state);
        if (!refuge.built) {
            ui.creatureRefugeVisitor.textContent = 'Construye el refugio para empezar a atraer criaturas.';
        } else if (availableZones.length === 0) {
            ui.creatureRefugeVisitor.textContent = 'Explora el Prado del Río o el Bosque de los Susurros para elegir un hábitat.';
        } else if (!visit) {
            ui.creatureRefugeVisitor.textContent = 'Hoy no ha llegado ninguna criatura a esta zona.';
        } else if (visit.attended) {
            const preference = refuge.discoveredPreferences.includes(visit.id)
                ? ` Ya conoces su preferencia: ${cropById(visit.preferenceItemId).product.name.toLowerCase()}.`
                : '';
            ui.creatureRefugeVisitor.textContent = `${visit.name} ya recibió atención hoy.${preference}`;
        } else {
            const preference = refuge.discoveredPreferences.includes(visit.id)
                ? ` Le gusta ${cropById(visit.preferenceItemId).product.name.toLowerCase()}.`
                : ' Su alimento favorito aún es un misterio.';
            ui.creatureRefugeVisitor.textContent = `Visita de hoy: ${visit.name}.${preference}`;
        }

        ui.creatureRefugeFood.replaceChildren();
        for (const foodId of CREATURE_REFUGE_FOOD_IDS) {
            const crop = cropById(foodId);
            const count = state.inventory[foodId] || 0;
            const option = document.createElement('option');
            option.value = foodId;
            option.textContent = `${crop.product.name} × ${count}`;
            ui.creatureRefugeFood.append(option);
        }
        ui.creatureRefugeFood.value = CREATURE_REFUGE_FOOD_IDS.includes(selectedFoodId)
            ? selectedFoodId
            : CREATURE_REFUGE_FOOD_IDS[0];
        ui.creatureRefugeFood.disabled = !refuge.built || !visit || visit.attended;
        ui.creatureRefugeCareButton.disabled = !refuge.built || !visit || visit.attended ||
            (state.inventory[ui.creatureRefugeFood.value] || 0) < 1;

        const discoveredSpecies = CREATURE_REFUGE_SPECIES
            .filter((species) => refuge.discoveredSpecies.includes(species.id))
            .map((species) => species.name);
        ui.creatureRefugeDiscoveries.textContent = discoveredSpecies.length > 0
            ? `Especies conocidas: ${discoveredSpecies.join(', ')}.`
            : 'Aún no has descubierto especies en el refugio.';
    }

    function updateHud() {
        if (!initialized) {
            return;
        }
        const crop = cropById(state.selectedSeed) || data.crops[0];
        updateReadyHarvestCounter();
        ui.dayTime.textContent = `Día ${state.day} · ${String(Math.floor(state.hour)).padStart(2, '0')}:00`;
        const season = rules.getSeasonForDay(state.day);
        ui.season.textContent = season.name;
        ui.season.dataset.season = season.id;
        const rainbowActive = rules.isRainbowActive(state);
        ui.weather.textContent = rainbowActive ? 'Arcoíris' : state.weather === 'rainy' ? 'Lluvia' : 'Soleado';
        ui.weather.dataset.weather = rainbowActive ? 'rainbow' : state.weather;
        ui.coins.textContent = `${state.coins} monedas`;
        ui.locationName.textContent = LOCATION_NAMES[state.location] || LOCATION_NAMES.farm;
        const companionEvolution = data.evolutions.evolutions.find((item) => item.to === state.companion.species);
        ui.companionName.textContent = state.companion.species === 'brota'
            ? 'Brota'
            : companionEvolution ? companionEvolution.name_es : state.companion.species;
        ui.companionTask.value = state.companion.task || 'none';
        const harvestTaskOption = ui.companionTask.querySelector('option[value="harvest"]');
        harvestTaskOption.disabled = !rules.isCompanionTaskUnlocked(state, 'harvest', data.evolutions.evolutions);
        ui.companionTaskHint.textContent = state.companion.task === 'water'
            ? 'Brota regará una casilla plantada cada mañana sin lluvia.'
            : state.companion.task === 'harvest'
                ? 'Brotón recogerá un cultivo maduro cada mañana.'
                : harvestTaskOption.disabled
                    ? 'El riego está disponible; cosechar se desbloquea al evolucionar a Brotón.'
                    : 'Elige una tarea para que tu compañero ayude cada mañana.';
        updateCompanionCareControls();
        updateCreatureRefugeCard();
        ui.seedActive.textContent = crop.name;
        ui.seedCount.textContent = `${state.inventory[crop.seed.id] || 0} disponibles`;
        const compostCount = state.inventory.compost || 0;
        ui.compostUseButton.disabled = compostCount < 1;
        ui.compostUseButton.textContent = compostMode
            ? `Cancelar compost · ${compostCount}`
            : `Aplicar compost · ${compostCount}`;
        ui.compostUseButton.setAttribute('aria-pressed', String(compostMode));
        const clayCount = state.inventory.barro || 0;
        const copperCount = state.inventory.mineral_cobre || 0;
        const sprinklerCount = state.inventory[SPRINKLER_DEFINITION.id] || 0;
        ui.sprinklerMaterialCount.textContent = `Materiales: barro ${clayCount}/2 · cobre ${copperCount}/1`;
        ui.sprinklerCraftButton.disabled = clayCount < 2 || copperCount < 1;
        ui.sprinklerPlaceButton.disabled = sprinklerCount < 1;
        ui.sprinklerPlaceButton.textContent = sprinklerPlacementMode
            ? `Cancelar colocación · ${sprinklerCount}`
            : `Colocar aspersor ×${sprinklerCount}`;
        ui.sprinklerPlaceButton.setAttribute('aria-pressed', String(sprinklerPlacementMode));
        const stonePathCount = state.inventory[STONE_PATH_DEFINITION.inventoryId] || 0;
        const copperCountForPath = state.inventory.mineral_cobre || 0;
        const ironCountForPath = state.inventory.mineral_hierro || 0;
        ui.stonePathMaterialCount.textContent = `Materiales: cobre ${copperCountForPath}/1 · hierro ${ironCountForPath}/1 · Losetas ${stonePathCount}`;
        ui.stonePathCraftButton.disabled = copperCountForPath < 1 || ironCountForPath < 1;
        ui.stonePathPlaceButton.disabled = stonePathCount < 1;
        ui.stonePathPlaceButton.textContent = stonePathPlacementMode
            ? `Cancelar colocación · ${stonePathCount}`
            : `Colocar sendero ×${stonePathCount}`;
        ui.stonePathPlaceButton.setAttribute('aria-pressed', String(stonePathPlacementMode));

        const products = rules.sortInventoryItems(
            rules.getInventoryItemsByCategory(state, data.crops, inventoryCategory), inventorySortOrder);
        const hasProducts = data.crops.map((item) => item.product)
            .concat(FISH_DEFINITIONS, MAIL_ITEMS, WILD_RESOURCE_DEFINITIONS, MINERAL_DEFINITIONS,
                COOKING_RECIPES.map((recipe) => recipe.product),
                DYE_RECIPE_DEFINITIONS.map((recipe) => ({ id: recipe.inventoryId, name: recipe.name })),
                getPreservedProductDefinitions(data.crops), STONE_PATH_DEFINITION, CHICKEN_EGG_PRODUCT,
                FIREFLY_ITEM)
            .some((item) => Number.isInteger(state.inventory[item.id]) && state.inventory[item.id] > 0);
        for (const button of ui.inventoryCategoryButtons) {
            button.setAttribute('aria-pressed', String(button.dataset.inventoryCategory === inventoryCategory));
        }
        for (const button of ui.inventorySortButtons) {
            button.setAttribute('aria-pressed', String(button.dataset.inventorySort === inventorySortOrder));
        }
        ui.productList.replaceChildren();
        if (products.length === 0) {
            const empty = document.createElement('li');
            empty.textContent = inventoryCategory === 'all'
                ? 'La mochila está vacía.'
                : `No tienes ${INVENTORY_CATEGORIES.find((item) => item.id === inventoryCategory).name.toLowerCase()} en la mochila.`;
            ui.productList.append(empty);
        } else {
            for (const item of products) {
                const qualityCounts = item.category === 'crops'
                    ? rules.getCropQualityInventory(state, item.id)
                    : null;
                const qualities = qualityCounts
                    ? HARVEST_QUALITIES.filter((quality) => qualityCounts[quality.id] > 0)
                    : [null];
                for (const quality of qualities) {
                    const row = document.createElement('li');
                    const name = document.createElement('span');
                    const count = document.createElement('strong');
                    const qualityId = quality ? quality.id : null;
                    const protectedProduct = rules.isProductProtected(state, item.id, qualityId);
                    name.textContent = quality ? `${item.name} · ${quality.name.toLowerCase()}` : item.name;
                    count.textContent = String(quality ? qualityCounts[quality.id] : item.count);
                    row.append(name, count);
                    if (rules.isSellableProduct(item.id, data.crops)) {
                        const protectionButton = document.createElement('button');
                        const itemLabel = quality
                            ? `${item.name.toLowerCase()} de calidad ${quality.name.toLowerCase()}`
                            : item.name.toLowerCase();
                        protectionButton.type = 'button';
                        protectionButton.className = 'quiet-button product-protection-button';
                        protectionButton.textContent = protectedProduct ? 'Protegido' : 'Proteger';
                        protectionButton.setAttribute('aria-pressed', String(protectedProduct));
                        protectionButton.setAttribute('aria-label', protectedProduct
                            ? `Quitar protección de venta: ${itemLabel}`
                            : `Proteger de la venta: ${itemLabel}`);
                        protectionButton.addEventListener('click', () => {
                            const result = rules.setProductProtection(state, item.id, !protectedProduct, data.crops, qualityId);
                            if (result.ok) {
                                saveGame();
                                updateHud();
                            }
                        });
                        row.append(protectionButton);
                    }
                    ui.productList.append(row);
                }
            }
        }
        renderWildPlantHerbarium();

        const activeMail = MAIL_ROUTE.find((mail) => state.quests[mail.questId] === 'active');
        const activeMailRecipient = activeMail && rules.getNpcLayout(state.hour)
            .find((npc) => npc.id === activeMail.recipientId);
        const hasStartedMail = MAIL_ROUTE.some((mail) => state.quests[mail.questId] === 'done');
        const nextMail = MAIL_ROUTE.find((mail) => state.quests[mail.questId] !== 'done');
        if (!state.flags.primera_charla) {
            ui.objective.textContent = 'Conoce al granjero';
            ui.objectiveDetail.textContent = 'Acércate y pulsa E para recibir tus primeros consejos.';
        } else if (!state.flags.tienda_abierta) {
            ui.objective.textContent = 'Pasa por la tienda';
            ui.objectiveDetail.textContent = 'El tendero tiene semillas de regalo para empezar.';
        } else if (state.quests.molino === 'active') {
            ui.objective.textContent = 'Habla con la herrera';
            ui.objectiveDetail.textContent = 'La herrera puede reparar el molino del pueblo.';
        } else if (state.quests.molino === 'done' && !state.flags.recompensa_molino) {
            ui.objective.textContent = 'Vuelve con el alcalde';
            ui.objectiveDetail.textContent = 'El molino ya funciona; el alcalde quiere darte las gracias.';
        } else if (activeMail) {
            ui.objective.textContent = 'Entrega la carta';
            const locationName = activeMailRecipient ? LOCATION_NAMES[activeMailRecipient.location] : 'el valle';
            ui.objectiveDetail.textContent = `Llévala al ${activeMail.recipientName} en ${locationName}.`;
        } else if (hasStartedMail && nextMail) {
            ui.objective.textContent = 'Vuelve a la posada';
            ui.objectiveDetail.textContent = 'La posadera tiene otra carta para entregar.';
        } else if (!hasProducts) {
            ui.objective.textContent = 'Cuida tus cultivos';
            ui.objectiveDetail.textContent = 'Planta una semilla, riégala cada día y espera a que madure.';
        } else {
            ui.objective.textContent = 'Vende la cosecha';
            ui.objectiveDetail.textContent = 'Visita la tienda para vender productos y comprar más semillas.';
        }
    }

    function setPrompt() {
        ui.giftOpenButton.hidden = true;
        nearbyActionHint = '';
        if (seedPressOpen) {
            ui.prompt.textContent = 'Prensa abierta · elige un cultivo o pulsa Escape para cerrar.';
            return;
        }
        if (!ui.snailRacePanel.hidden) {
            ui.prompt.textContent = state.snailRace.activeRace
                ? 'Carrera en curso · pulsa Espacio o «Acelerar» para avanzar; Escape cierra el panel.'
                : 'Puesto de carreras · elige y entrena un caracol o prepara un circuito.';
            return;
        }
        if (daySummaryOpen || dialogueHistoryOpen || !ui.savePanel.hidden) {
            return;
        }
        if (fireflyGuideOpen) {
            ui.prompt.textContent = 'Cuaderno de luciérnagas abierto · pulsa Escape para cerrar.';
            return;
        }
        if (forgeOpen) {
            ui.prompt.textContent = 'Herrería abierta · pulsa Escape para cerrar.';
            return;
        }
        if (fishPondOpen) {
            ui.prompt.textContent = 'Estanque abierto · suelta peces o recoge la producción, o pulsa Escape para cerrar.';
            return;
        }
        if (chickenCoopOpen) {
            ui.prompt.textContent = 'Gallinero abierto · alimenta las gallinas o recoge los huevos, o pulsa Escape para cerrar.';
            return;
        }
        if (goatStableOpen) {
            ui.prompt.textContent = 'Establo abierto · alimenta, recoge la leche o amplía el establo, o pulsa Escape para cerrar.';
            return;
        }
        if (storageChestOpen) {
            ui.prompt.textContent = 'Cofre abierto · guarda o retira objetos, o pulsa Escape para cerrar.';
            return;
        }
        if (preservingOpen) {
            ui.prompt.textContent = 'Conservas abiertas · inicia una tanda y revisa sus cuatro espacios.';
            return;
        }
        if (giftMenuOpen) {
            ui.prompt.textContent = 'Elige un producto para regalar o pulsa Escape para cerrar.';
            return;
        }
        if (dialogue) {
            ui.prompt.textContent = 'Pulsa E para continuar la conversación.';
            return;
        }
        if (shopOpen) {
            ui.prompt.textContent = travelingMerchantOpen
                ? 'Mercader ambulante · elige un producto o pulsa Escape para cerrar.'
                : 'La tienda está abierta.';
            return;
        }
        if (seedOrderOpen) {
            ui.prompt.textContent = 'Buzón abierto · elige un paquete o pulsa Escape para cerrar.';
            return;
        }
        if (seedMenuOpen) {
            ui.prompt.textContent = 'Elige qué semilla quieres plantar.';
            return;
        }
        if (decorationMenuOpen) {
            ui.prompt.textContent = state.location === 'house'
                ? 'Elige un mueble para tu casa.'
                : 'Elige una decoración para tu granja.';
            return;
        }
        if (sprinklerPlacementMode) {
            ui.prompt.textContent = state.location === 'farm'
                ? 'Acércate a una parcela vacía; las marcas azules muestran el alcance. Pulsa E para colocar; Escape cancela.'
                : 'Los aspersores solo se colocan en la granja; Escape cancela.';
            return;
        }
        if (stonePathPlacementMode) {
            ui.prompt.textContent = state.location === 'farm'
                ? 'Sendero activo · muévete hasta una casilla libre y pulsa E para colocar una loseta; Escape cancela.'
                : 'Los senderos de piedra solo se colocan en la granja; Escape cancela.';
            return;
        }
        if (decorationPlacementMode) {
            const inHouse = state.location === 'house';
            const choices = inHouse ? HOUSE_FURNITURE_DEFINITIONS : PLACEABLE_DECORATION_DEFINITIONS;
            const selectedId = inHouse ? state.selectedFurnitureId : state.selectedDecorationId;
            const decoration = choices.find((item) => item.id === selectedId);
            ui.prompt.textContent = decoration
                ? `E · Colocar ${decoration.name.toLowerCase()} delante de ti`
                : inHouse ? 'Elige un mueble de casa en la mochila.' : 'Elige una decoración en la mochila.';
            return;
        }
        if (rumorBoardOpen) {
            ui.prompt.textContent = 'Pizarra abierta · revisa la petición y pulsa Escape para cerrar.';
            return;
        }
        if (ordersOpen) {
            ui.prompt.textContent = 'Revisa los encargos y entrega lo necesario.';
            return;
        }
        if (almanacOpen) {
            ui.prompt.textContent = 'Consulta las etapas y valores de los cultivos descubiertos.';
            return;
        }
        if (achievementOpen) {
            ui.prompt.textContent = 'Revisa los hitos y el progreso de tu granja.';
            return;
        }
        if (creatureAlbumOpen) {
            ui.prompt.textContent = 'Consulta las formas de Brota que has descubierto.';
            return;
        }
        if (birdGuideOpen) {
            ui.prompt.textContent = 'Consulta las especies de aves que has observado.';
            return;
        }
        if (butterflyGuideOpen) {
            ui.prompt.textContent = 'Consulta las mariposas observadas y las pistas de las especies pendientes.';
            return;
        }
        if (postcardAlbumOpen) {
            ui.prompt.textContent = 'Consulta las postales que has encontrado y las pistas de las escenas pendientes.';
            return;
        }
        if (fishGuideOpen) {
            ui.prompt.textContent = 'Consulta las especies de peces que has pescado.';
            return;
        }
        if (cookingOpen) {
            ui.prompt.textContent = 'Elige una receta para prepararla con tus cultivos.';
            return;
        }
        if (sharedMealOpen) {
            ui.prompt.textContent = 'Elige un plato para compartir o pulsa Escape para cerrar.';
            return;
        }
        if (barterOpen) {
            ui.prompt.textContent = 'Revisa la oferta del día o pulsa Escape para cerrar.';
            return;
        }
        if (harvestShowcaseOpen) {
            ui.prompt.textContent = 'Elige un producto para exhibir o pulsa Escape para cerrar.';
            return;
        }
        if (seasonalFairOpen) {
            ui.prompt.textContent = 'Feria abierta · elige una actividad o pulsa Escape para cerrar.';
            return;
        }
        if (compostMode) {
            const target = findNearbyPlotTarget();
            const plot = target && state.plots[target.index];
            const crop = plot && !plot.weed && cropById(plot.cropId);
            if (crop && !crop.fruitTree && !isPlotReadyToHarvest(state, target.index, cropsById) &&
                isCropInSeason(crop, state.day) && state.inventory.compost > 0) {
                nearbyActionHint = rules.getNearbyActionHint('E · Aplicar compost');
            }
            ui.prompt.textContent = `Compost activo · acércate a un cultivo y pulsa E (${state.inventory.compost || 0} disponibles).`;
            return;
        }

        const target = findInteractionTarget();
        if (!target) {
            const decorationTarget = findNearbyDecorationTarget();
            ui.prompt.textContent = decorationTarget
                ? 'N · Poner o cambiar la placa de la decoración cercana'
                : state.location === 'house'
                    ? 'Explora la casa y acércate a la puerta o la cama.'
                    : state.location === 'grandma-house'
                        ? 'Explora la casa de la anciana y acércate a la puerta o a ella.'
                        : `Explora ${LOCATION_NAMES[state.location] || 'la zona'} y acércate a una parcela, salida, vecino u orilla.`;
            return;
        }
        if (target.type === 'rest-spot') {
            ui.prompt.textContent = state.hour + REST_DURATION_HOURS >= 24
                ? 'Ya es tarde para descansar sin pasar al día siguiente.'
                : `E · Descansar en ${target.spot.type === 'bench' ? 'la banca' : 'la fogata'} · ${REST_DURATION_HOURS} horas`;
        } else if (target.type === 'forge') {
            ui.prompt.textContent = 'E · Mejorar o reparar herramientas en la herrería';
        } else if (target.type === 'greenhouse-project') {
            const progress = rules.getGreenhouseProgress(state);
            ui.prompt.textContent = progress.built
                ? 'Invernadero comunitario terminado · E · consultar'
                : `E · Proyecto de invernadero · ${progress.contributions}/${progress.total} vecinos`;
        } else if (target.type === 'weather-station') {
            const progress = rules.getWeatherStationProgress(state);
            ui.prompt.textContent = progress.built
                ? 'E · Consultar el pronóstico meteorológico'
                : 'E · Construir observatorio · 1 cobre + 1 hierro';
        } else if (target.type === 'rainwater-tank') {
            const progress = rules.getRainwaterTankProgress(state);
            ui.prompt.textContent = progress.built
                ? `Depósito de lluvia · ${progress.water}/${progress.capacity} unidades · E · consultar`
                : `E · Construir depósito de lluvia · ${progress.cost} monedas`;
        } else if (target.type === 'fish-pond') {
            ui.prompt.textContent = state.fishPond.built
                ? 'E · Gestionar el estanque de cría de peces'
                : `E · Construir el estanque de cría · ${FISH_POND_COST} monedas`;
        } else if (target.type === 'seed-press') {
            ui.prompt.textContent = state.seedPressBuilt
                ? 'E · Usar la prensa de semillas'
                : `E · Construir la prensa de semillas · ${SEED_PRESS_BUILD_COST} monedas`;
        } else if (target.type === 'snail-race-stall') {
            ui.prompt.textContent = 'E · Competir en la carrera de caracoles';
        } else if (target.type === 'chicken-coop') {
            ui.prompt.textContent = state.chickenCoop.built
                ? 'E · Gestionar el gallinero'
                : `E · Construir el gallinero · ${CHICKEN_COOP_COST} monedas`;
        } else if (target.type === 'goat-stable') {
            ui.prompt.textContent = state.goatStable.built
                ? 'E · Gestionar el establo de cabras'
                : `E · Construir el establo de cabras · ${GOAT_STABLE_DEFINITION.cost} monedas y materiales`;
        } else if (target.type === 'greenhouse-door') {
            ui.prompt.textContent = 'E · Entrar en el invernadero';
        } else if (target.type === 'greenhouse-exit') {
            ui.prompt.textContent = 'E · Salir a la granja';
        } else if (target.type === 'rumor-board') {
            ui.prompt.textContent = 'E · Leer noticias del pueblo';
        } else if (target.type === 'storage-chest') {
            ui.prompt.textContent = 'E · Abrir el cofre de la granja';
        } else if (target.type === 'seed-mailbox') {
            ui.prompt.textContent = `E · Pedir semillas por correo · paquete de ${SEED_ORDER_PACKAGE_SIZE}`;
        } else if (target.type === 'beehive') {
            const beehive = rules.getBeehiveProgress(state).find((item) => item.id === target.id);
            const gardenHint = beehive && beehive.flowerBonus > 0
                ? ` · jardín +${beehive.flowerBonus} por ciclo (${beehive.flowerNames.join(', ')})`
                : ' · planta flores maduras cerca para mejorar la producción';
            ui.prompt.textContent = beehive && beehive.readyQuantity > 0
                ? `E · Recoger miel · ×${beehive.readyQuantity}${gardenHint}`
                : `Colmena · próxima miel el día ${beehive ? beehive.nextReadyDay : '—'}${gardenHint}`;
        } else if (target.type === 'traveling-merchant') {
            const visit = rules.getTravelingMerchantVisit(state.day, data.crops);
            ui.prompt.textContent = `E · Mercader ambulante · ${visit.products.length} productos hasta agotar existencias`;
        } else if (target.type === 'traveling-theater') {
            const visit = rules.getTravelingTheaterVisit(state);
            ui.prompt.textContent = visit.watched
                ? `E · Volver a ver «${visit.title}» · ya recibiste la recompensa`
                : `E · Teatro ambulante · ver «${visit.title}»`;
        } else if (target.type === 'barter-stall') {
            const offer = rules.getDailyBarterOffer(state.day);
            const seller = findNpcData(offer.sellerId);
            ui.prompt.textContent = state.hour >= 12 && state.hour < 18
                ? `E · Trueque de la tarde con ${seller ? seller.name.es.toLowerCase() : 'un vecino'}`
                : 'Rincón de trueque · vuelve de 12:00 a 18:00';
        } else if (target.type === 'harvest-showcase') {
            const progress = rules.getHarvestShowcaseProgress(state, data.crops);
            ui.prompt.textContent = progress.item
                ? `E · Revisar la exhibición de ${progress.item.name.toLowerCase()}`
                : 'E · Exhibir una cosecha o un plato';
        } else if (target.type === 'seasonal-fair-stall') {
            ui.prompt.textContent = 'E · Feria de temporada · presenta una cosecha o un plato';
        } else if (target.type === 'shared-meal-table') {
            const nearbyNpc = findNearbyNpc(
                getCurrentNpcLayout(), state.location, state.player.x + 16, state.player.y + 24
            );
            const canGift = nearbyNpc && Object.hasOwn(NPC_BIRTHDAYS, nearbyNpc.id);
            ui.giftOpenButton.hidden = !canGift;
            ui.prompt.textContent = `${state.sharedMeal
                ? 'La mesa ya tiene un plato compartido.'
                : 'E · Compartir un plato cocinado con la plaza'}${canGift ? ` · G · Regalar a ${findNpcData(nearbyNpc.id).name.es.toLowerCase()}` : ''}`;
        } else if (target.type === 'npc') {
            const npc = findNpcData(target.id);
            const canGift = Object.hasOwn(NPC_BIRTHDAYS, target.id);
            ui.giftOpenButton.hidden = !canGift;
            ui.prompt.textContent = `E · Hablar con ${npc ? npc.name.es.toLowerCase() : 'tu vecino'}${canGift ? ' · G · Regalar' : ''}`;
        } else if (target.type === 'constellation-view') {
            const visible = CONSTELLATION_DEFINITIONS.find((item) =>
                state.hour >= item.fromHour && state.hour < item.untilHour
            );
            ui.prompt.textContent = visible
                ? `E · Observar ${visible.name}`
                : 'Mirador · vuelve entre las 19:00 y la medianoche para descubrir relatos.';
        } else if (target.type === 'farm-monument') {
            const progress = rules.getFarmMonumentProgress(state);
            if (progress.nextStage) {
                const materials = Object.entries(progress.nextStage.materials)
                    .map(([itemId, quantity]) => {
                        const resource = WILD_RESOURCE_DEFINITIONS.concat(MINERAL_DEFINITIONS)
                            .find((item) => item.id === itemId);
                        return `${quantity} ${resource ? resource.name.toLowerCase() : itemId}`;
                    })
                    .join(' + ');
                ui.prompt.textContent = `E · Mejorar monumento · ${progress.nextStage.cost} monedas + ${materials}`;
            } else {
                ui.prompt.textContent = `Monumento completo · ${progress.bonusPercent}% de descuento en semillas`;
            }
        } else if (target.type === 'orders-board') {
            ui.prompt.textContent = 'E · Consultar encargos o cambiar el nombre de la granja';
        } else if (target.type === 'river-debris') {
            const debris = RIVER_DEBRIS.find((item) => item.id === target.id);
            ui.prompt.textContent = `E · Recoger ${debris.name}`;
        } else if (target.type === 'stream-bridge') {
            const bridge = STREAM_BRIDGES.find((item) => item.id === target.id);
            if (state.streamBridges.includes(bridge.id)) {
                ui.prompt.textContent = `${bridge.name} · cruzar el arroyo`;
            } else {
                const materials = Object.entries(bridge.materials)
                    .map(([itemId, quantity]) => {
                        const material = WILD_RESOURCE_DEFINITIONS.concat(MINERAL_DEFINITIONS)
                            .find((item) => item.id === itemId);
                        return `${quantity} ${material ? material.name.toLowerCase() : itemId}`;
                    })
                    .join(' + ');
                ui.prompt.textContent = `E · Construir ${bridge.name.toLowerCase()} · ${materials}`;
            }
        } else if (target.type === 'bird-feeder') {
            const feeder = state.decorations[target.index];
            const selectedCrop = cropById(state.selectedSeed);
            ui.prompt.textContent = feeder.feedDay === state.day
                ? 'Comedero con semillas · espera visitas según la hora y el clima'
                : `E · Rellenar comedero · ${selectedCrop.seed.name.toLowerCase()} (${state.inventory[selectedCrop.seed.id] || 0})`;
        } else if (target.type === 'bird') {
            const bird = BIRD_SPECIES.find((item) => item.id === target.id);
            ui.prompt.textContent = state.discoveredBirds.includes(target.id)
                ? `E · Volver a observar ${bird.name.toLowerCase()}`
                : 'E · Observar ave';
        } else if (target.type === 'butterfly') {
            const butterfly = BUTTERFLY_SPECIES.find((item) => item.id === target.id);
            ui.prompt.textContent = state.discoveredButterflies.includes(target.id)
                ? `E · Volver a observar ${butterfly.name.toLowerCase()}`
                : 'E · Observar mariposa';
        } else if (target.type === 'observatory-firefly') {
            const firefly = OBSERVATORY_FIREFLIES.find((item) => item.id === target.id);
            ui.prompt.textContent = state.discoveredObservatoryFireflies.includes(target.id)
                ? `E · Volver a observar ${firefly.name.toLowerCase()}`
                : 'E · Observar luciérnaga';
        } else if (target.type === 'firefly') {
            ui.prompt.textContent = `E · Atrapar luciérnaga con la red · ${state.inventory[FIREFLY_ITEM.id] || 0} en la mochila`;
        } else if (target.type === 'firefly-lantern') {
            const lantern = state.decorations[target.index];
            ui.prompt.textContent = `E · Poner luciérnaga en el farol · ${lantern.fireflies}/${FIREFLY_LANTERN_CAPACITY}`;
        } else if (target.type === 'rainbow-creature') {
            ui.prompt.textContent = state.discoveredCreatures.includes(RAINBOW_CREATURE_ID)
                ? 'E · Saludar a Marea'
                : 'E · Conocer a Marea';
        } else if (target.type === 'fishing-spot') {
            ui.prompt.textContent = 'E · Pescar junto al río';
        } else if (target.type === 'wild-resource') {
            const resource = WILD_RESOURCE_DEFINITIONS.find((item) => item.id === target.id);
            const readyDay = state.wildResourceReadyDays[target.id];
            const discovered = state.discoveredWildResources.includes(target.id);
            const resourceName = discovered ? resource.name.toLowerCase() : 'recurso silvestre';
            const clue = discovered ? '' : ` · ${resource.hint}`;
            ui.prompt.textContent = readyDay <= state.day
                ? `E · Recoger ${resourceName}${clue}`
                : `${resourceName} · disponible el día ${readyDay}${clue}`;
        } else if (target.type === 'mineral-vein') {
            const vein = MINERAL_VEIN_DEFINITIONS.find((item) => item.id === target.id);
            const mineral = MINERAL_DEFINITIONS.find((item) => item.id === vein.mineralId);
            const readyDay = state.mineralVeinReadyDays[target.id];
            const remainingUses = rules.getMiningToolUsesRemaining(state);
            const durability = rules.getToolDurability(state, 'pickaxe');
            ui.prompt.textContent = readyDay > state.day
                ? `${vein.name} · disponible el día ${readyDay}`
                : durability === 0
                    ? 'Pico agotado · repáralo en la herrería'
                : remainingUses < 1
                    ? 'Pico agotado por hoy · se recarga mañana'
                    : `E · Picar ${mineral.name.toLowerCase()} · pico ${remainingUses}/${rules.getMiningToolLimit(state)}` +
                        (durability === null ? '' : ` · durabilidad ${durability}/${rules.TOOL_DURABILITY_MAX}`);
        } else if (target.type === 'cooking-station') {
            ui.prompt.textContent = 'E · Cocinar en casa';
        } else if (target.type === 'preserving-station') {
            ui.prompt.textContent = 'E · Conservar cosechas en frascos o secarlas en la rejilla';
        } else if (target.type === 'house-door') {
            ui.prompt.textContent = 'E · Entrar en casa';
        } else if (target.type === 'neighbor-house-door') {
            ui.prompt.textContent = 'E · Entrar en casa de la anciana';
        } else if (target.type === 'house-exit') {
            ui.prompt.textContent = 'E · Salir al jardín';
        } else if (target.type === 'neighbor-house-exit') {
            ui.prompt.textContent = 'E · Salir a Villa Semilla';
        } else if (target.type === 'meadow-bridge') {
            ui.prompt.textContent = `E · Reparar puente · ${MEADOW_BRIDGE_MATERIALS.mineral_cobre} mineral de cobre + ${MEADOW_BRIDGE_MATERIALS.barro} barro`;
        } else if (target.type === 'riverbank-landmark') {
            ui.prompt.textContent = state.meadowRiverbankLandmarkObserved
                ? `E · Volver a observar ${MEADOW_RIVERBANK_LANDMARK.name.toLowerCase()}`
                : `E · Observar ${MEADOW_RIVERBANK_LANDMARK.name.toLowerCase()}`;
        } else if (target.type === 'map-exit') {
            ui.prompt.textContent = target.destination === 'meadow-riverbank' && !state.meadowBridgeRepaired
                ? 'El puente está cerrado · repáralo desde la orilla'
                : `E · Viajar a ${target.label}`;
        } else if (target.type === 'plot') {
            const plot = state.plots[target.index];
            const crop = plot.cropId && cropById(plot.cropId);
            const hoeDurability = rules.getToolDurability(state, 'hoe');
            const hoeHint = hoeDurability === null ? '' : ` · azada ${hoeDurability}/${rules.TOOL_DURABILITY_MAX}`;
            if (plot.weed) {
                ui.prompt.textContent = hoeDurability === 0
                    ? 'Azada agotada · repárala en la herrería'
                    : `E · Quitar hierbas con la azada${hoeHint}`;
            } else if (!crop) {
                ui.prompt.textContent = hoeDurability === 0
                    ? 'Azada agotada · repárala en la herrería'
                    : `E · Plantar ${cropById(state.selectedSeed).name.toLowerCase()}${hoeHint}`;
            } else if (isPlotReadyToHarvest(state, target.index, cropsById)) {
                ui.prompt.textContent = `E · Cosechar ${crop.name.toLowerCase()}`;
            } else if (crop.fruitTree) {
                const requiredDays = plot.fruitTreeHarvested
                    ? crop.fruitTree.regrowDays
                    : crop.fruitTree.maturationDays;
                const weedDelayDays = hasAdjacentWeed(state, target.index) ? 1 : 0;
                const fruitTreeDays = Number.isInteger(plot.fruitTreeDays) ? plot.fruitTreeDays : 0;
                const remainingDays = Math.max(0, requiredDays + weedDelayDays - fruitTreeDays);
                ui.prompt.textContent = `${crop.name} · fruta en ${remainingDays} ${remainingDays === 1 ? 'día' : 'días'}`;
            } else if (plot.wateredDay === state.day) {
                ui.prompt.textContent = `${crop.name} · regada hoy`;
            } else if (rules.getToolDurability(state, 'wateringCan') === 0) {
                ui.prompt.textContent = 'Regadera agotada · repárala en la herrería';
            } else if (state.rainwaterTank && state.rainwaterTank.built && state.weather !== 'rainy' &&
                state.rainwaterTank.water < 1) {
                ui.prompt.textContent = 'Depósito vacío · espera a la lluvia para regar';
            } else {
                const wateringCanDurability = rules.getToolDurability(state, 'wateringCan');
                const wateringCanHint = wateringCanDurability === null
                    ? ''
                    : ` · regadera ${wateringCanDurability}/${rules.TOOL_DURABILITY_MAX}`;
                ui.prompt.textContent = `E · Regar ${crop.name.toLowerCase()}${wateringCanHint}`;
            }
        } else if (target.type === 'bed') {
            ui.prompt.textContent = state.hour >= 20 ? 'E · Dormir y comenzar un nuevo día' : 'La casa · vuelve cuando anochezca para dormir.';
        }
        const decorationTarget = findNearbyDecorationTarget();
        if (decorationTarget) {
            ui.prompt.textContent += ' · N · Nombrar decoración';
        } else if (target.type === 'plot' && rules.isFarmPlotUnlocked(state, target.index)) {
            ui.prompt.textContent += ' · N · Nombrar';
        }
        nearbyActionHint = rules.getNearbyActionHint(ui.prompt.textContent);
    }

    function findNpcData(id) {
        return data.dialogues.npcs.find((npc) => npc.id === id) || (id === FOREST_GUIDE.id ? FOREST_GUIDE : null);
    }

    function distanceTo(x, y) {
        const playerCenterX = state.player.x + 16;
        const playerCenterY = state.player.y + 24;
        return Math.hypot(playerCenterX - x, playerCenterY - y);
    }

    function getCurrentNpcLayout() {
        let npcs = rules.getNpcLayout(state.hour);
        if (state.location === 'village' && state.hour >= 12 && state.hour < 18) {
            const sellerId = rules.getDailyBarterOffer(state.day).sellerId;
            npcs = npcs.map((npc) => npc.id === sellerId
                ? { ...npc, location: 'village', x: VILLAGE_BARTER_STALL.vendorX, y: VILLAGE_BARTER_STALL.vendorY }
                : npc);
        }
        const meal = state.sharedMeal;
        const position = meal && rules.getSharedMealPosition(meal);
        if (!meal || !position) {
            return npcs;
        }
        return npcs.map((npc) => npc.id === meal.npcId
            ? { ...npc, ...position, location: 'village' }
            : npc);
    }

    function findNearbyPlotTarget(includeLocked = false) {
        if (sprinklerPlacementMode && state.location !== 'farm') {
            return null;
        }
        let nearestPlot = -1;
        let nearestPlotDistance = Infinity;
        for (let index = 0; index < ALL_PLOT_POSITIONS.length; index += 1) {
            const position = ALL_PLOT_POSITIONS[index];
            if (position.location !== state.location || (!includeLocked && !rules.isFarmPlotUnlocked(state, index))) {
                continue;
            }
            const distance = distanceTo(position.x + 16, position.y + 16);
            if (distance < rules.getHoeInteractionRange(state) && distance < nearestPlotDistance) {
                nearestPlot = index;
                nearestPlotDistance = distance;
            }
        }
        return nearestPlot >= 0 ? { type: 'plot', index: nearestPlot } : null;
    }

    function findNearbyDecorationTarget() {
        if (state.location !== 'farm' || !Array.isArray(state.decorations)) {
            return null;
        }
        let nearestIndex = -1;
        let nearestDistance = rules.DECORATION_NAME_INTERACTION_RANGE;
        state.decorations.forEach((decoration, index) => {
            const distance = distanceTo(decoration.x + 16, decoration.y + 16);
            if (distance < nearestDistance) {
                nearestIndex = index;
                nearestDistance = distance;
            }
        });
        return nearestIndex >= 0 ? { type: 'decoration-name', index: nearestIndex } : null;
    }

    function findInteractionTarget() {
        if (sprinklerPlacementMode) {
            return findNearbyPlotTarget(true);
        }
        if (state.location === 'meadow' && !state.meadowBridgeRepaired &&
            distanceTo(MEADOW_BRIDGE_REPAIR_POSITION.x, MEADOW_BRIDGE_REPAIR_POSITION.y) < 48) {
            return { type: 'meadow-bridge' };
        }
        if (state.location === 'meadow-riverbank' &&
            distanceTo(MEADOW_RIVERBANK_LANDMARK.x, MEADOW_RIVERBANK_LANDMARK.y) < 56) {
            return { type: 'riverbank-landmark' };
        }
        if (state.location === 'house') {
            if (distanceTo(HOUSE_EXIT.x, HOUSE_EXIT.y) < 44) {
                return { type: 'house-exit' };
            }
            if (distanceTo(HOUSE_STOVE.x, HOUSE_STOVE.y) < 52) {
                return { type: 'cooking-station' };
            }
            if (distanceTo(HOUSE_PRESERVING_STATION.x, HOUSE_PRESERVING_STATION.y) < 52) {
                return { type: 'preserving-station' };
            }
            if (distanceTo(HOUSE_BED.x, HOUSE_BED.y) < 52) {
                return { type: 'bed' };
            }
            return null;
        }
        if (state.location === 'grandma-house' && distanceTo(GRANDMA_HOUSE_EXIT.x, GRANDMA_HOUSE_EXIT.y) < 44) {
            return { type: 'neighbor-house-exit' };
        }
        if (state.location === 'greenhouse' && distanceTo(GREENHOUSE_EXIT.x, GREENHOUSE_EXIT.y) < 44) {
            return { type: 'greenhouse-exit' };
        }
        if (state.location === 'farm' && state.greenhouseBuilt &&
            distanceTo(GREENHOUSE_DOOR.x, GREENHOUSE_DOOR.y) < 44) {
            return { type: 'greenhouse-door' };
        }
        if (state.location === 'farm' &&
            distanceTo(SNAIL_RACE_STALL.centerX, SNAIL_RACE_STALL.centerY) < SNAIL_RACE_STALL.interactionRadius) {
            return { type: 'snail-race-stall' };
        }
        if (state.location === 'farm' && distanceTo(GREENHOUSE_BUILD_SITE.x, GREENHOUSE_BUILD_SITE.y) < 52) {
            return { type: 'greenhouse-project' };
        }
        if (state.location === 'farm' &&
            distanceTo(FARM_MAILBOX_POSITION.centerX, FARM_MAILBOX_POSITION.centerY) < FARM_MAILBOX_POSITION.interactionRadius) {
            return { type: 'seed-mailbox' };
        }
        if (state.location === 'farm' &&
            distanceTo(RAINWATER_TANK_POSITION.x + 16, RAINWATER_TANK_POSITION.y + 24) < 46) {
            return { type: 'rainwater-tank' };
        }
        if (state.location === 'farm' &&
            distanceTo(WEATHER_STATION_POSITION.x + 16, WEATHER_STATION_POSITION.y + 24) < 46) {
            return { type: 'weather-station' };
        }
        if (state.location === 'farm' &&
            distanceTo(FARM_SEED_PRESS_SITE.centerX, FARM_SEED_PRESS_SITE.centerY) < FARM_SEED_PRESS_SITE.interactionRadius) {
            return { type: 'seed-press' };
        }
        if (state.location === 'village' &&
            distanceTo(VILLAGE_RUMOR_BOARD.centerX, VILLAGE_RUMOR_BOARD.centerY) < VILLAGE_RUMOR_BOARD.interactionRadius) {
            return { type: 'rumor-board' };
        }
        if (state.location === 'village' && rules.getTravelingMerchantVisit(state.day, data.crops) &&
            distanceTo(VILLAGE_TRAVELING_MERCHANT_STALL.centerX, VILLAGE_TRAVELING_MERCHANT_STALL.centerY) <
            VILLAGE_TRAVELING_MERCHANT_STALL.interactionRadius) {
            return { type: 'traveling-merchant' };
        }
        if (state.location === 'village' && rules.getTravelingTheaterVisit(state) &&
            distanceTo(VILLAGE_TRAVELING_THEATER.centerX, VILLAGE_TRAVELING_THEATER.centerY) <
            VILLAGE_TRAVELING_THEATER.interactionRadius) {
            return { type: 'traveling-theater' };
        }
        if (state.location === 'farm' && distanceTo(FISH_POND_SITE.x, FISH_POND_SITE.y) < FISH_POND_INTERACTION_RADIUS) {
            return { type: 'fish-pond' };
        }
        if (state.location === 'farm' && distanceTo(CHICKEN_COOP_SITE.x, CHICKEN_COOP_SITE.y) < CHICKEN_COOP_INTERACTION_RADIUS) {
            return { type: 'chicken-coop' };
        }
        if (state.location === 'farm' && distanceTo(GOAT_STABLE_SITE.x, GOAT_STABLE_SITE.y) < GOAT_STABLE_INTERACTION_RADIUS) {
            return { type: 'goat-stable' };
        }
        if (state.location === 'village' &&
            distanceTo(VILLAGE_BARTER_STALL.centerX, VILLAGE_BARTER_STALL.centerY) < VILLAGE_BARTER_STALL.interactionRadius) {
            return { type: 'barter-stall' };
        }
        if (state.location === 'village' && rules.isSeasonalFairDay(state.day) &&
            distanceTo(SEASONAL_FAIR_STALL.centerX, SEASONAL_FAIR_STALL.centerY) < SEASONAL_FAIR_STALL.interactionRadius) {
            return { type: 'seasonal-fair-stall' };
        }
        if (state.location === 'village' && distanceTo(PRODUCT_MUSEUM_DOOR.x, PRODUCT_MUSEUM_DOOR.y) < 58) {
            return { type: 'product-museum' };
        }
        if (state.location === 'village' &&
            distanceTo(VILLAGE_HARVEST_SHOWCASE.centerX, VILLAGE_HARVEST_SHOWCASE.centerY) < VILLAGE_HARVEST_SHOWCASE.interactionRadius) {
            return { type: 'harvest-showcase' };
        }
        if (state.location === 'village' &&
            distanceTo(VILLAGE_MEAL_TABLE.centerX, VILLAGE_MEAL_TABLE.centerY) < VILLAGE_MEAL_TABLE.interactionRadius) {
            return { type: 'shared-meal-table' };
        }
        if (state.location === 'farm' && distanceTo(FARM_STORAGE_CHEST.x + 16, FARM_STORAGE_CHEST.y + 24) < 58) {
            return { type: 'storage-chest' };
        }
        if (state.location === 'farm') {
            const lanternIndex = state.decorations.findIndex((decoration) =>
                decoration.id === 'farol' && distanceTo(decoration.x + 16, decoration.y + 16) < 48
            );
            if (lanternIndex >= 0) {
                return { type: 'firefly-lantern', index: lanternIndex };
            }
        }
        if (state.location === 'village' && distanceTo(SMITHY_POSITION.x, SMITHY_POSITION.y) < SMITHY_INTERACTION_RADIUS) {
            return { type: 'forge' };
        }
        if (state.location === 'farm') {
            const nearbyBeehive = (state.beehives || []).find((beehive) => {
                const site = BEEHIVE_SITES.find((item) => item.id === beehive.siteId);
                return site && distanceTo(site.x + 16, site.y + 16) < BEEHIVE_INTERACTION_RADIUS;
            });
            if (nearbyBeehive) {
                return { type: 'beehive', id: nearbyBeehive.siteId };
            }
        }

        const nearestNpc = findNearbyNpc(
            getCurrentNpcLayout(),
            state.location,
            state.player.x + 16,
            state.player.y + 24
        );
        const nearbyObservatoryFirefly = rules.getVisibleObservatoryFireflies(state).find((firefly) =>
            distanceTo(firefly.x, firefly.y) < FIREFLY_CAPTURE_RANGE
        );
        if (nearbyObservatoryFirefly) {
            return { type: 'observatory-firefly', id: nearbyObservatoryFirefly.id };
        }
        const nearbyFirefly = rules.getVisibleFireflies(state).find((firefly) =>
            distanceTo(firefly.x, firefly.y) < FIREFLY_CAPTURE_RANGE
        );
        if (nearbyFirefly) {
            return { type: 'firefly', id: nearbyFirefly.id };
        }
        const nearbyButterfly = rules.getVisibleButterflies(state).find((butterfly) =>
            distanceTo(butterfly.x, butterfly.y) < BUTTERFLY_INTERACTION_RANGE
        );
        if (nearbyButterfly) {
            return { type: 'butterfly', id: nearbyButterfly.id };
        }
        const nearbyBird = rules.getVisibleBirds(state.location, state.hour, state.weather, state).find((bird) =>
            distanceTo(bird.x + 12, bird.y + 9) < 48
        );
        if (nearbyBird) {
            return { type: 'bird', id: nearbyBird.id };
        }
        if (state.location === 'farm') {
            const feederIndex = state.decorations.findIndex((decoration) =>
                decoration.id === BIRD_FEEDER_DEFINITION.id &&
                distanceTo(decoration.x + 16, decoration.y + 16) < BIRD_FEEDER_INTERACTION_RANGE
            );
            if (feederIndex >= 0) {
                return { type: 'bird-feeder', index: feederIndex };
            }
        }
        if (nearestNpc) {
            return { type: 'npc', id: nearestNpc.id };
        }
        const nearbyRestSpot = rules.findNearbyRestSpot(state);
        if (nearbyRestSpot) {
            return { type: 'rest-spot', spot: nearbyRestSpot };
        }
        if (state.location === 'lookout' && distanceTo(CONSTELLATION_VIEWPOINT.x, CONSTELLATION_VIEWPOINT.y) < 58) {
            return { type: 'constellation-view' };
        }

        if (state.location === 'farm' && distanceTo(FARM_MONUMENT_POSITION.x + 24, FARM_MONUMENT_POSITION.y + 32) < 58) {
            return { type: 'farm-monument' };
        }

        if (state.location === 'farm' && distanceTo(184, 224) < 34) {
            return { type: 'orders-board' };
        }

        if (state.location === 'meadow' && rules.isRainbowActive(state) &&
            distanceTo(RAINBOW_CREATURE_POSITION.x + 16, RAINBOW_CREATURE_POSITION.y + 24) < 52) {
            return { type: 'rainbow-creature' };
        }

        const collectedRiverDebris = new Set(state.riverDebrisCollected || []);
        const nearbyRiverDebris = RIVER_DEBRIS.find((debris) =>
            !collectedRiverDebris.has(debris.id) && distanceTo(debris.x, debris.y) < 44
        );
        if (state.location === 'meadow' && nearbyRiverDebris) {
            return { type: 'river-debris', id: nearbyRiverDebris.id };
        }
        if (state.location === 'meadow') {
            const nearbyBridge = STREAM_BRIDGES.find((bridge) =>
                distanceTo(bridge.approachX, bridge.approachY) < bridge.interactionRadius
            );
            if (nearbyBridge) {
                return { type: 'stream-bridge', id: nearbyBridge.id };
            }
        }
        if (state.location === 'meadow' && distanceTo(FISHING_SPOT.x, FISHING_SPOT.y) < 52) {
            return { type: 'fishing-spot' };
        }
        const nearbyWildResource = WILD_RESOURCE_DEFINITIONS.find((resource) =>
            resource.location === state.location && isWildResourceInSeason(resource, state.day) &&
            distanceTo(resource.x, resource.y) < 44
        );
        if (nearbyWildResource) {
            return { type: 'wild-resource', id: nearbyWildResource.id };
        }
        const nearbyMineralVein = MINERAL_VEIN_DEFINITIONS.find((vein) => distanceTo(vein.x, vein.y) < 44);
        if (state.location === 'meadow' && nearbyMineralVein) {
            return { type: 'mineral-vein', id: nearbyMineralVein.id };
        }

        const nearbyPlot = findNearbyPlotTarget();
        if (nearbyPlot) {
            return nearbyPlot;
        }

        const nearbyExit = (MAP_EXITS[state.location] || []).find((exit) =>
            distanceTo(exit.x, exit.y) < 40
        );
        if (nearbyExit) {
            return { type: 'map-exit', destination: nearbyExit.destination, label: nearbyExit.label };
        }

        if (state.location === 'village' && distanceTo(GRANDMA_HOUSE_ENTRANCE.x, GRANDMA_HOUSE_ENTRANCE.y) < 44) {
            return { type: 'neighbor-house-door' };
        }

        if (state.location === 'farm' && distanceTo(HOUSE_ENTRANCE.x, HOUSE_ENTRANCE.y) < 44) {
            return { type: 'house-door' };
        }
        return null;
    }

    function startDialogue(npcId) {
        const npc = findNpcData(npcId);
        if (!npc) {
            showToast('No hay diálogo para este vecino todavía.');
            return;
        }
        rules.earnFriendshipByTalking(state, npcId);
        const greenhouseContribution = rules.contributeToGreenhouse(state, npcId);
        if (greenhouseContribution.ok) {
            showToast(greenhouseContribution.code === 'built'
                ? '¡La comunidad terminó el invernadero! Ya puedes entrar desde la granja.'
                : `${npc.name.es} aportó a la obra (${greenhouseContribution.contributions}/${greenhouseContribution.total}).`);
            saveGame();
        }
        const selected = rules.selectDialogue(npc, state);
        if (!selected) {
            showToast('Este vecino no tiene nada que decir ahora.');
            return;
        }
        dialogue = { npc, selected, index: 0 };
        playAudio('dialogue');
        keys.clear();
        ui.dialoguePanel.hidden = false;
        renderDialogueLine();
    }

    function startTravelingTheaterDialogue() {
        const result = rules.attendTravelingTheater(state);
        if (!result.ok) {
            return;
        }
        dialogue = {
            npc: { id: 'compania-teatro', name: { es: 'Compañía ambulante' } },
            selected: {
                lines: result.visit.lines.map((line) => ({
                    speaker: { es: line.speaker },
                    text: { es: line.text }
                })),
                actions: []
            },
            index: 0,
            theater: true,
            theaterNotice: result.reward > 0
                ? `Función del día ${state.day} · recibiste ${result.reward} monedas.`
                : `Función del día ${state.day} · ya vista, sin recompensa adicional.`
        };
        playAudio(result.reward > 0 ? 'reward' : 'dialogue');
        keys.clear();
        ui.dialoguePanel.hidden = false;
        updateHud();
        renderDialogueLine();
    }

    function renderDialogueLine() {
        if (!dialogue) {
            return;
        }
        const line = dialogue.selected.lines[dialogue.index];
        const language = 'es';
        const speaker = line.speaker[language] || dialogue.npc.name[language];
        const text = line.text[language] || line.text.en || '';
        ui.dialogueSpeaker.textContent = speaker;
        ui.dialogueText.textContent = text;
        ui.dialogueFriendship.textContent = dialogue.theater
            ? dialogue.theaterNotice
            : `Amistad: ${state.friendship[dialogue.npc.id] || 0}/${rules.MAX_FRIENDSHIP}`;
        rules.addDialogueHistory(state, [{ speaker, text }]);
        saveGame();
    }

    function recordSpontaneousConversationHistory(conversations) {
        const currentIds = new Set();
        let addedLines = false;
        for (const conversation of conversations) {
            if (!conversation || typeof conversation.id !== 'string') {
                continue;
            }
            currentIds.add(conversation.id);
            if (visibleSpontaneousConversationIds.has(conversation.id) || !Array.isArray(conversation.lines)) {
                continue;
            }
            const lines = conversation.lines.map((text, index) => {
                const participant = conversation.participants[index];
                const npc = participant && findNpcData(participant.id);
                return {
                    speaker: npc && npc.name && npc.name.es ? npc.name.es : participant && participant.id || 'Vecino',
                    text
                };
            });
            rules.addDialogueHistory(state, lines);
            addedLines = addedLines || lines.length > 0;
        }
        visibleSpontaneousConversationIds = currentIds;
        if (addedLines) {
            saveGame();
        }
    }

    function applyDialogueEffects(actions) {
        const effects = rules.applyDialogueActions(state, actions);
        let shouldOpenShop = false;
        for (const effect of effects) {
            if (effect.type === 'open_shop') {
                shouldOpenShop = true;
            } else if (effect.type === 'sleep') {
                const result = rules.sleep(state, cropsById, data.evolutions.evolutions);
                if (result.ok) {
                    processEvents(result.events);
                } else {
                    showToast(result.code === 'expedition-choice-pending'
                        ? 'Primero resuelve la decisión de tu expedición en el panel «Expediciones».'
                        : 'Solo puedes dormir cuando anochezca.');
                }
            }
        }
        return shouldOpenShop;
    }

    function advanceDialogue() {
        if (!dialogue) {
            return;
        }
        playAudio('confirm');
        dialogue.index += 1;
        if (dialogue.index < dialogue.selected.lines.length) {
            renderDialogueLine();
            return;
        }

        const isTheater = dialogue.theater === true;
        const shouldOpenShop = applyDialogueEffects(dialogue.selected.actions);
        const learnedRecipes = isTheater ? [] : rules.discoverCookingRecipesFromConversation(state, dialogue.npc.id);
        dialogue = null;
        ui.dialoguePanel.hidden = true;
        updateHud();
        saveGame();
        if (learnedRecipes.length > 0) {
            showToast(`Receta aprendida: ${learnedRecipes.map((recipe) => recipe.name).join(', ')}.`);
        }
        if (shouldOpenShop) {
            openShop();
        }
    }

    function openShop() {
        if (storageChestOpen || fishPondOpen || fishGuideOpen) {
            return;
        }
        shopOpen = true;
        travelingMerchantOpen = false;
        playAudio('menu');
        keys.clear();
        ui.travelingMerchantPanel.hidden = true;
        ui.shopPanel.hidden = false;
        ui.shopMessage.textContent = 'Compra semillas o vende lo que has cosechado.';
        renderShop();
    }

    function closeShop() {
        shopOpen = false;
        travelingMerchantOpen = false;
        ui.shopPanel.hidden = true;
        ui.travelingMerchantPanel.hidden = true;
    }

    function renderSeedOrderPanel() {
        ui.seedOrderSummary.textContent = `Día ${state.day} · ${state.coins} monedas disponibles.`;
        ui.seedOrderList.replaceChildren();
        for (const crop of data.crops) {
            if (crop.greenhouseOnly && !state.greenhouseBuilt) {
                continue;
            }
            const cost = rules.getSeedPrice(state, crop, SEED_ORDER_PACKAGE_SIZE);
            const row = document.createElement('div');
            row.className = 'shop-item';
            const details = document.createElement('span');
            details.textContent = crop.seed.name;
            const note = document.createElement('small');
            note.textContent = `Paquete de ${SEED_ORDER_PACKAGE_SIZE} · entrega el día ${state.day + SEED_ORDER_DELIVERY_DAYS} · ${cost} monedas`;
            details.append(note);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = `Pedir · ${cost}`;
            button.disabled = state.coins < cost;
            button.addEventListener('click', () => {
                const result = rules.orderSeedsByMail(state, crop.id, data.crops);
                if (!result.ok) {
                    ui.seedOrderMessage.textContent = result.code === 'not-enough-coins'
                        ? `Necesitas ${result.cost} monedas para pedir el paquete.`
                        : result.code === 'greenhouse-locked'
                            ? 'Primero tienes que construir el invernadero.'
                            : 'Acércate al buzón de la granja para hacer el pedido.';
                    renderSeedOrderPanel();
                    return;
                }
                playAudio('buy');
                ui.seedOrderMessage.textContent = `Pedido pagado: ${SEED_ORDER_PACKAGE_SIZE} semillas de ${crop.name.toLowerCase()}. Llegarán el día ${result.order.deliveryDay}.`;
                updateHud();
                saveGame();
                renderSeedOrderPanel();
            });
            row.append(details, button);
            ui.seedOrderList.append(row);
        }

        ui.seedOrderPending.replaceChildren();
        const orders = Array.isArray(state.seedOrders) ? state.seedOrders : [];
        if (orders.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'merchant-summary';
            empty.textContent = 'No hay paquetes en camino.';
            ui.seedOrderPending.append(empty);
            return;
        }
        for (const order of orders) {
            const crop = data.crops.find((item) => item.id === order.cropId);
            if (!crop) {
                continue;
            }
            const row = document.createElement('div');
            row.className = 'shop-item';
            const details = document.createElement('span');
            details.textContent = `${crop.seed.name} ×${order.quantity}`;
            const delivery = document.createElement('small');
            delivery.textContent = `Entrega el día ${order.deliveryDay}`;
            details.append(delivery);
            row.append(details);
            ui.seedOrderPending.append(row);
        }
    }

    function openSeedOrderPanel() {
        if (!rules.isNearSeedMailbox(state) || seedOrderOpen || !ui.savePanel.hidden) {
            return;
        }
        seedOrderOpen = true;
        keys.clear();
        ui.seedOrderMessage.textContent = '';
        renderSeedOrderPanel();
        ui.seedOrderPanel.hidden = false;
        ui.seedOrderCloseButton.focus();
    }

    function closeSeedOrderPanel() {
        seedOrderOpen = false;
        keys.clear();
        ui.seedOrderPanel.hidden = true;
        canvas.focus();
        setPrompt();
    }

    function renderTravelingMerchantShop() {
        const visit = rules.getTravelingMerchantVisit(state.day, data.crops);
        ui.travelingMerchantList.replaceChildren();
        if (!visit) {
            ui.travelingMerchantSummary.textContent = 'El mercader ya se ha marchado.';
            return;
        }
        ui.travelingMerchantSummary.textContent = `Día ${state.day} · visita ${visit.calendarDay} del calendario · una unidad de cada producto.`;
        for (const product of visit.products) {
            const purchased = state.travelingMerchantPurchases.includes(product.itemId);
            const row = document.createElement('div');
            row.className = 'shop-item';
            const details = document.createElement('span');
            details.textContent = product.name;
            const note = document.createElement('small');
            note.textContent = purchased ? 'Existencias agotadas' : `Existencias: 1 · ${product.price} monedas`;
            details.append(note);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = purchased ? 'Agotado' : `Comprar · ${product.price}`;
            button.disabled = purchased || state.coins < product.price;
            button.addEventListener('click', () => {
                const result = rules.buyTravelingMerchantProduct(state, product.itemId, data.crops);
                if (result.ok) {
                    playAudio('buy');
                    ui.travelingMerchantMessage.textContent = `Compraste ${product.name.toLowerCase()}.`;
                    updateHud();
                    saveGame();
                    renderTravelingMerchantShop();
                    return;
                }
                ui.travelingMerchantMessage.textContent = result.code === 'not-enough-coins'
                    ? `Necesitas ${product.price} monedas.`
                    : result.code === 'already-purchased' ? 'Ese producto ya se agotó hoy.' : 'No se pudo completar la compra.';
            });
            row.append(details, button);
            ui.travelingMerchantList.append(row);
        }
    }

    function openTravelingMerchantShop() {
        if (storageChestOpen || !rules.getTravelingMerchantVisit(state.day, data.crops)) {
            return;
        }
        shopOpen = true;
        travelingMerchantOpen = true;
        playAudio('menu');
        keys.clear();
        ui.shopPanel.hidden = true;
        ui.travelingMerchantMessage.textContent = '';
        renderTravelingMerchantShop();
        ui.travelingMerchantPanel.hidden = false;
        ui.travelingMerchantCloseButton.focus();
    }

    function renderForge() {
        ui.forgeList.replaceChildren();
        for (const upgrade of rules.getToolUpgradeProgress(state)) {
            const card = document.createElement('article');
            card.className = 'order-card';
            const details = document.createElement('div');
            details.className = 'order-details';
            const title = document.createElement('h3');
            title.textContent = upgrade.name;
            const note = document.createElement('p');
            const requiredMaterials = upgrade.owned ? upgrade.repairMaterials : upgrade.materials;
            const materials = Object.entries(requiredMaterials).map(([itemId, quantity]) => {
                const mineral = MINERAL_DEFINITIONS.find((item) => item.id === itemId);
                const available = state.inventory[itemId] || 0;
                return `${mineral ? mineral.name.toLowerCase() : itemId} ${available}/${quantity}`;
            });
            note.textContent = upgrade.owned
                ? `${upgrade.effect} Durabilidad: ${upgrade.durability}/${upgrade.maxDurability}. Reparación: ${materials.join(' · ')}.`
                : `${upgrade.effect} Coste: ${materials.join(' · ')}.`;
            details.append(title, note);

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'order-deliver-button';
            button.textContent = upgrade.owned
                ? upgrade.durability >= upgrade.maxDurability ? 'En buen estado' : 'Reparar'
                : 'Mejorar';
            button.disabled = upgrade.owned ? !upgrade.canRepair : !upgrade.canUpgrade;
            button.addEventListener('click', () => {
                const result = upgrade.owned
                    ? rules.repairTool(state, upgrade.id)
                    : rules.upgradeTool(state, upgrade.id);
                if (result.ok) {
                    playAudio('reward');
                    updateHud();
                    saveGame();
                    renderForge();
                    ui.forgeMessage.textContent = result.code === 'repaired'
                        ? `${result.upgrade.name} reparada: durabilidad ${result.durability}/${TOOL_DURABILITY_MAX}.`
                        : `${result.upgrade.name}: ${result.effect}`;
                } else if (result.code === 'not-enough-materials') {
                    ui.forgeMessage.textContent = upgrade.owned
                        ? 'Te faltan minerales para reparar esa herramienta.'
                        : 'Te faltan minerales para esa mejora.';
                } else if (result.code === 'already-owned') {
                    ui.forgeMessage.textContent = 'Esa herramienta ya está mejorada.';
                } else {
                    ui.forgeMessage.textContent = 'Acércate a la puerta de la herrería para mantener tus herramientas.';
                }
            });
            card.append(details, button);
            ui.forgeList.append(card);
        }
        renderGeodeCollection();
    }

    function renderGeodeCollection() {
        const collection = rules.getGeodeCollection(state);
        const discoveredCount = collection.filter((item) => item.discovered).length;
        ui.geodeCount.textContent = `Geodas en mochila: ${state.inventory[GEODE_DEFINITION.id] || 0}`;
        ui.geodeOpenButton.disabled = (state.inventory[GEODE_DEFINITION.id] || 0) < 1;
        ui.geodeCollectionSummary.textContent = `Descubrimientos: ${discoveredCount}/${collection.length}`;
        ui.geodeCollection.replaceChildren();
        for (const item of collection) {
            const entry = document.createElement('li');
            entry.textContent = item.discovered ? item.name : 'Contenido sin descubrir';
            ui.geodeCollection.append(entry);
        }
    }

    function openForge() {
        forgeOpen = true;
        playAudio('menu');
        keys.clear();
        ui.forgeMessage.textContent = 'Mejora herramientas con minerales y repara su durabilidad; también puedes abrir geodas encontradas en la mina.';
        renderForge();
        ui.forgePanel.hidden = false;
        ui.forgeCloseButton.focus();
    }

    function closeForge() {
        forgeOpen = false;
        keys.clear();
        ui.forgePanel.hidden = true;
        canvas.focus();
    }

    function renderDailyOrders() {
        const dailyOrders = state.dailyOrders;
        ui.ordersSummary.textContent = `Día ${state.day} · Los encargos se renuevan al amanecer.`;
        ui.ordersMessage.textContent = '';
        ui.ordersList.replaceChildren();

        for (const order of dailyOrders.orders) {
            const crop = cropById(order.cropId);
            const available = state.inventory[crop.product.id] || 0;
            const card = document.createElement('article');
            card.className = 'order-card';
            const details = document.createElement('div');
            details.className = 'order-details';
            const title = document.createElement('h3');
            title.textContent = `Entrega ${order.quantity} · ${crop.product.name}`;
            const note = document.createElement('p');
            note.textContent = `En mochila: ${available} · Recompensa: ${order.reward} monedas`;
            details.append(title, note);

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'order-deliver-button';
            button.textContent = order.status === 'completed' ? 'Entregado' : 'Entregar';
            button.disabled = order.status === 'completed' || available < order.quantity;
            button.addEventListener('click', () => {
                const result = rules.deliverOrder(state, order.id, cropsById);
                if (result.ok) {
                    playAudio('reward');
                    announceAchievementUnlocks(result.newlyUnlockedAchievements);
                    updateHud();
                    saveGame();
                    renderDailyOrders();
                    ui.ordersMessage.textContent = `¡Pedido entregado! Recibiste ${result.reward} monedas.`;
                } else if (result.code === 'not-enough-items') {
                    ui.ordersMessage.textContent = `Necesitas ${order.quantity} ${crop.product.name.toLowerCase()}.`;
                }
            });
            card.append(details, button);
            ui.ordersList.append(card);
        }
    }

    function openOrders() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || postcardAlbumOpen || fishGuideOpen || birdGuideOpen || cookingOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        ordersOpen = true;
        playAudio('menu');
        keys.clear();
        ui.farmNameInput.value = state.farmName;
        ui.farmNameMessage.textContent = '';
        renderDailyOrders();
        ui.ordersPanel.hidden = false;
        ui.farmNameInput.focus();
    }

    function closeOrders() {
        ordersOpen = false;
        keys.clear();
        ui.ordersPanel.hidden = true;
        canvas.focus();
    }

    function renderRumorBoard() {
        const rumors = rules.getDailyRumors(state, data.crops);
        const request = rumors.request;
        const npc = request && findNpcData(request.npcId);
        const item = request && rules.getGiftItems(data.crops).find((candidate) => candidate.id === request.itemId);
        const weatherName = state.weather === 'rainy' ? 'lluvia' : 'sol';
        const newsRead = rules.readVillageNews(state, data.crops, data.dialogues);
        ui.villageNewsText.textContent = newsRead.news.text;
        ui.villageNewsStatus.textContent = newsRead.ok
            ? `Día ${newsRead.news.day} · Mensaje leído.`
            : `Día ${newsRead.news.day} · Ya leíste esta noticia.`;
        if (newsRead.ok) {
            saveGame();
        }
        ui.rumorSummary.textContent = `Día ${state.day} · El rumor se renueva cada mañana; hoy hace ${weatherName}.`;
        ui.rumorRequest.textContent = request && npc && item
            ? rumors.completed
                ? `${npc.name.es} ya recibió ${item.name.toLowerCase()} por la petición de hoy.`
                : `${npc.name.es} busca ${item.name.toLowerCase()}. Llévaselo para ganar una amistad adicional.`
            : 'Hoy no hay peticiones disponibles.';
        ui.rumorSpecies.textContent = rules.getRareSpeciesRumor(state);
        ui.rumorProgress.textContent = rumors.completed
            ? 'Petición de hoy completada.'
            : `Para entregarla, acércate a ${npc ? npc.name.es : 'tu vecino'} y pulsa G para regalar el producto pedido.`;
    }

    function openRumorBoard() {
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || postcardAlbumOpen || cookingOpen || sharedMealOpen ||
            harvestShowcaseOpen || seasonalFairOpen || storageChestOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        rumorBoardOpen = true;
        playAudio('menu');
        keys.clear();
        renderRumorBoard();
        ui.rumorPanel.hidden = false;
        ui.rumorCloseButton.focus();
    }

    function closeRumorBoard() {
        rumorBoardOpen = false;
        keys.clear();
        ui.rumorPanel.hidden = true;
        canvas.focus();
    }

    function renderAlmanac() {
        const discovered = new Set(state.discoveredCrops);
        ui.almanacSummary.textContent = `${discovered.size} de ${data.crops.length} cultivos descubiertos. Planta una variedad para añadirla al libro.`;
        ui.almanacList.replaceChildren();
        renderCropCalendar();
        const calendarDay = rules.getCalendarDay(state.day);
        ui.birthdaySummary.textContent = `Hoy es el día ${calendarDay} de ${CALENDAR_DAYS}; en los cumpleaños, los regalos dan el doble de amistad.`;
        ui.birthdayList.replaceChildren();

        for (const crop of data.crops) {
            const isDiscovered = discovered.has(crop.id);
            const card = document.createElement('article');
            card.className = isDiscovered ? 'crop-card' : 'crop-card undiscovered';
            const title = document.createElement('h3');
            title.textContent = isDiscovered ? crop.name : '???';
            card.append(title);

            if (isDiscovered) {
                const stages = document.createElement('p');
                stages.textContent = `Etapas: ${crop.growth.stage_names.join(' → ')}`;
                const growth = document.createElement('p');
                growth.textContent = `Crecimiento: ${crop.growth.hours} h · Rendimiento: ${crop.growth.yield}`;
                const value = document.createElement('p');
                value.textContent = `Venta: ${crop.product.sell} monedas`;
                card.append(stages, growth, value);
            } else {
                const hint = document.createElement('p');
                hint.textContent = 'Variedad por descubrir';
                card.append(hint);
            }
            ui.almanacList.append(card);
        }

        const wildResources = rules.getWildResourceAlmanac(state);
        const discoveredWildResources = wildResources.filter((resource) => resource.discovered).length;
        ui.wildResourceSummary.textContent = `${discoveredWildResources} de ${wildResources.length} recursos silvestres descubiertos. Explora cada zona en distintas estaciones.`;
        ui.wildResourceList.replaceChildren();
        const currentSeason = rules.getSeasonForDay(state.day);
        for (const resource of wildResources) {
            const card = document.createElement('article');
            card.className = resource.discovered ? 'crop-card' : 'crop-card undiscovered';
            const title = document.createElement('h3');
            title.textContent = resource.name;
            const location = document.createElement('p');
            location.textContent = `${resource.locationName} · ${resource.seasonNames.join(', ')}`;
            const hint = document.createElement('p');
            hint.textContent = resource.hint;
            const status = document.createElement('p');
            if (!resource.discovered) {
                status.textContent = 'Encuentra el punto de recolección para descubrirlo.';
            } else if (resource.nextAvailableDay > state.day) {
                status.textContent = `Reaparece el día ${resource.nextAvailableDay}.`;
            } else if (!currentSeason || !resource.seasonIds.includes(currentSeason.id)) {
                status.textContent = `Vuelve en ${resource.seasonNames.join(' o ')}.`;
            } else if (state.location !== resource.location) {
                status.textContent = `Visita ${resource.locationName} para recolectarlo.`;
            } else {
                status.textContent = 'Punto disponible para recolectar.';
            }
            card.append(title, location, hint, status);
            ui.wildResourceList.append(card);
        }

        for (const [npcId, birthdayDay] of Object.entries(NPC_BIRTHDAYS)) {
            const npc = data.dialogues.npcs.find((item) => item.id === npcId);
            if (!npc) {
                continue;
            }
            const card = document.createElement('article');
            const isToday = birthdayDay === calendarDay;
            card.className = `crop-card birthday-card${isToday ? ' today' : ''}`;
            const title = document.createElement('h3');
            title.textContent = npc.name.es;
            const date = document.createElement('p');
            date.textContent = isToday ? `Día ${birthdayDay} · ¡Cumpleaños hoy!` : `Día ${birthdayDay}`;
            card.append(title, date);
            ui.birthdayList.append(card);
        }

        renderVisitorCalendar();
    }

    function renderCropCalendar() {
        const calendar = rules.getCropCalendar(state, cropsById);
        ui.cropCalendarSummary.textContent = calendar.weekNumber
            ? `Semana ${calendar.weekNumber} del ciclo · días ${calendar.weekStartDay}–${calendar.weekEndDay} · día actual ${calendar.calendarDay}. Las horas restantes requieren crecimiento activo.`
            : 'No se pudo consultar la semana actual.';
        ui.cropCalendarList.replaceChildren();

        if (calendar.crops.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'crop-calendar-empty';
            empty.textContent = 'No hay cultivos plantados en las parcelas disponibles.';
            ui.cropCalendarList.append(empty);
            return;
        }

        for (const crop of calendar.crops) {
            const card = document.createElement('article');
            card.className = `crop-card crop-calendar-card ${crop.status}`;
            const title = document.createElement('h3');
            title.textContent = crop.cropName;
            const location = document.createElement('p');
            const locationName = crop.location === 'farm' && state.farmName
                ? state.farmName
                : LOCATION_NAMES[crop.location] || crop.location;
            location.textContent = `${locationName} · ${crop.plotName}`;
            const progress = document.createElement('p');
            if (crop.status === 'ready') {
                progress.textContent = `${crop.productName} · listo para cosechar.`;
            } else if (crop.remainingDays !== null) {
                progress.textContent = crop.status === 'paused'
                    ? `Pausado fuera de temporada · faltan ${crop.remainingDays} ${crop.remainingDays === 1 ? 'día' : 'días'} para la cosecha.`
                    : `Faltan ${crop.remainingDays} ${crop.remainingDays === 1 ? 'día' : 'días'} para la próxima cosecha.`;
            } else {
                const hours = Number.isInteger(crop.remainingHours)
                    ? crop.remainingHours
                    : Number(crop.remainingHours.toFixed(1));
                progress.textContent = crop.status === 'paused'
                    ? `Pausado fuera de temporada · faltan ${hours} h de crecimiento.`
                    : `Faltan ${hours} h de crecimiento con riego.`;
            }
            card.append(title, location, progress);
            ui.cropCalendarList.append(card);
        }
    }

    function renderVisitorCalendar() {
        const visitor = rules.getWeeklyVisitor(state.day, data.crops);
        const daysUntilVisit = visitor.arrivalDay - state.day;
        ui.visitorSummary.textContent = visitor.isToday
            ? `Hoy llega a Villa Semilla · día ${visitor.calendarDay} del ciclo.`
            : `Próxima visita en ${daysUntilVisit} ${daysUntilVisit === 1 ? 'día' : 'días'} · día ${visitor.calendarDay} del ciclo.`;
        ui.visitorList.replaceChildren();

        const card = document.createElement('article');
        card.className = `crop-card visitor-card${visitor.isToday ? ' today' : ''}`;
        const title = document.createElement('h3');
        title.textContent = visitor.name;
        const details = document.createElement('p');
        details.textContent = `Compra estos productos con un ${VISITOR_PRICE_BONUS_PERCENT}% extra sobre el precio de mercado${visitor.isToday ? ' hoy' : ' en la visita'}.`;
        const products = document.createElement('ul');
        products.className = 'visitor-products';
        for (const product of visitor.products) {
            const item = document.createElement('li');
            item.textContent = visitor.isToday
                ? `${product.name}: ${rules.getVisitorSalePrice(state, product)} monedas por unidad (calidad normal)`
                : product.name;
            products.append(item);
        }
        card.append(title, details, products);
        ui.visitorList.append(card);
    }

    function openAlmanac() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || postcardAlbumOpen || fishGuideOpen || birdGuideOpen || cookingOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        almanacOpen = true;
        playAudio('menu');
        keys.clear();
        renderAlmanac();
        ui.almanacPanel.hidden = false;
        ui.almanacCloseButton.focus();
    }

    function closeAlmanac() {
        almanacOpen = false;
        keys.clear();
        ui.almanacPanel.hidden = true;
        ui.almanacOpenButton.focus();
    }

    function renderAchievements() {
        const achievements = rules.getAchievementProgress(state);
        const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length;
        ui.achievementSummary.textContent = `${unlockedCount} de ${achievements.length} logros desbloqueados.`;
        ui.achievementList.replaceChildren();

        for (const achievement of achievements) {
            const card = document.createElement('article');
            card.className = achievement.unlocked ? 'achievement-card unlocked' : 'achievement-card';
            const title = document.createElement('h3');
            title.textContent = achievement.name;
            const description = document.createElement('p');
            description.textContent = achievement.description;
            const progress = document.createElement('p');
            progress.textContent = achievement.unlocked
                ? `Desbloqueado · ${achievement.current}/${achievement.goal}`
                : `Progreso: ${achievement.current}/${achievement.goal}`;
            card.append(title, description, progress);
            ui.achievementList.append(card);
        }
    }

    function openAchievements() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || postcardAlbumOpen || fishGuideOpen || birdGuideOpen || cookingOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        achievementOpen = true;
        playAudio('menu');
        keys.clear();
        renderAchievements();
        ui.achievementPanel.hidden = false;
        ui.achievementCloseButton.focus();
    }

    function closeAchievements() {
        achievementOpen = false;
        keys.clear();
        ui.achievementPanel.hidden = true;
        canvas.focus();
    }

    function renderCreatureAlbum() {
        const evolutions = data.evolutions.evolutions;
        const species = ['brota'];
        for (let index = 0; index < species.length; index += 1) {
            const nextEvolution = evolutions.find((evolution) => evolution.from === species[index]);
            if (nextEvolution && !species.includes(nextEvolution.to)) {
                species.push(nextEvolution.to);
            }
        }
        if (!species.includes(RAINBOW_CREATURE_ID)) {
            species.push(RAINBOW_CREATURE_ID);
        }
        const discovered = new Set(state.discoveredCreatures);
        const discoveredCount = species.filter((speciesId) => discovered.has(speciesId)).length;
        ui.creatureAlbumSummary.textContent = `${discoveredCount} de ${species.length} formas descubiertas. Explora el Prado tras la lluvia para encontrar a Marea.`;
        ui.creatureAlbumList.replaceChildren();

        for (const [index, speciesId] of species.entries()) {
            const isDiscovered = discovered.has(speciesId);
            const incomingEvolution = evolutions.find((evolution) => evolution.to === speciesId);
            const nextEvolution = evolutions.find((evolution) => evolution.from === speciesId);
            const name = speciesId === 'brota'
                ? 'Brota'
                : speciesId === RAINBOW_CREATURE_ID ? 'Marea' : incomingEvolution ? incomingEvolution.name_es : speciesId;
            const card = document.createElement('article');
            card.className = isDiscovered ? 'creature-card' : 'creature-card undiscovered';
            const title = document.createElement('h3');
            title.textContent = isDiscovered ? name : '???';
            if (isDiscovered && assets.creatures[speciesId]) {
                const portrait = document.createElement('canvas');
                portrait.className = 'creature-portrait';
                portrait.width = 48;
                portrait.height = 48;
                portrait.setAttribute('aria-hidden', 'true');
                portrait.getContext('2d').drawImage(assets.creatures[speciesId], 0, 0, 48, 48);
                card.append(portrait);
            }
            card.append(title);

            const detail = document.createElement('p');
            detail.textContent = isDiscovered
                ? speciesId === RAINBOW_CREATURE_ID
                    ? 'Visitante raro del Prado del Río.'
                    : speciesId === state.companion.species ? 'Tu compañero actual.' : `Forma ${index + 1} descubierta.`
                : 'Forma por descubrir.';
            card.append(detail);

            const hint = document.createElement('p');
            if (!isDiscovered) {
                hint.textContent = speciesId === RAINBOW_CREATURE_ID
                    ? 'Pista: aparece en el Prado durante unas horas tras la lluvia.'
                    : 'Pista: acompaña a Brota mientras exploras el valle.';
            } else if (speciesId === RAINBOW_CREATURE_ID) {
                hint.textContent = 'Solo se deja ver durante el arcoíris de la mañana.';
            } else if (nextEvolution) {
                const requiredDays = nextEvolution.condition && nextEvolution.condition.kind === 'days'
                    ? nextEvolution.condition.value
                    : null;
                const daysRemaining = speciesId === state.companion.species && requiredDays !== null
                    ? Math.max(0, requiredDays - state.companion.days)
                    : requiredDays;
                hint.textContent = requiredDays === null
                    ? 'Acompaña a tu compañero para descubrir su siguiente forma.'
                    : `La siguiente forma llega tras ${daysRemaining} ${daysRemaining === 1 ? 'día' : 'días'}.`;
            } else {
                hint.textContent = 'Última forma conocida de esta línea.';
            }
            card.append(hint);
            ui.creatureAlbumList.append(card);
        }
    }

    function openCreatureAlbum() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || postcardAlbumOpen || fishGuideOpen || birdGuideOpen || cookingOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        creatureAlbumOpen = true;
        playAudio('menu');
        keys.clear();
        renderCreatureAlbum();
        ui.creatureAlbumPanel.hidden = false;
        ui.creatureAlbumCloseButton.focus();
    }

    function closeCreatureAlbum() {
        creatureAlbumOpen = false;
        keys.clear();
        ui.creatureAlbumPanel.hidden = true;
        ui.creatureAlbumOpenButton.focus();
    }

    function renderFishGuide() {
        const fish = rules.getFishGuide(state);
        const discoveredCount = fish.filter((item) => item.discovered).length;
        ui.fishGuideSummary.textContent = `${discoveredCount} de ${fish.length} especies registradas. Pesca en el Prado del Río en distintos horarios para descubrirlas.`;
        ui.fishGuideList.replaceChildren();

        for (const item of fish) {
            const card = document.createElement('article');
            card.className = item.discovered ? 'fish-guide-card' : 'fish-guide-card undiscovered';
            const title = document.createElement('h3');
            title.textContent = item.discovered ? item.name : '???';
            const details = document.createElement('p');
            details.textContent = item.discovered
                ? `Horario: ${item.hours} · Zona: ${item.location} · Venta: ${item.sell} monedas. Récord: ${item.recordLengthCm
                    ? `${item.recordLengthCm} cm`
                    : 'sin registrar'}.`
                : 'Horario, zona, precio y récord por descubrir.';
            card.append(title, details);

            const hint = document.createElement('p');
            hint.textContent = item.discovered
                ? item.condition || 'Pesca disponible en este horario.'
                : 'Captura esta especie para revelar su horario, zona, precio y récord.';
            card.append(hint);
            ui.fishGuideList.append(card);
        }
    }

    function openFishGuide() {
        if (dialogueHistoryOpen || daySummaryOpen || dialogue || giftMenuOpen || shopOpen || seedMenuOpen ||
            decorationMenuOpen || decorationPlacementMode || ordersOpen || rumorBoardOpen || almanacOpen ||
            achievementOpen || creatureAlbumOpen || postcardAlbumOpen || fishGuideOpen || birdGuideOpen || cookingOpen || preservingOpen ||
            sharedMealOpen || harvestShowcaseOpen || seasonalFairOpen || museumOpen || barterOpen || storageChestOpen || seedPressOpen ||
            fishPondOpen || chickenCoopOpen || goatStableOpen || weatherJournalOpen || outfitMenuOpen || pocketMapOpen || controlsPanelOpen ||
            !ui.savePanel.hidden) {
            return;
        }
        fishGuideOpen = true;
        playAudio('menu');
        keys.clear();
        renderFishGuide();
        ui.fishGuidePanel.hidden = false;
        ui.fishGuideCloseButton.focus();
    }

    function closeFishGuide() {
        fishGuideOpen = false;
        keys.clear();
        ui.fishGuidePanel.hidden = true;
        ui.fishGuideOpenButton.focus();
    }

    function renderBirdGuide() {
        const discovered = new Set(state.discoveredBirds);
        const discoveredCount = BIRD_SPECIES.filter((bird) => discovered.has(bird.id)).length;
        ui.birdGuideSummary.textContent = `${discoveredCount} de ${BIRD_SPECIES.length} aves observadas. Acércate a un ave y pulsa E para registrarla.`;
        ui.birdGuideList.replaceChildren();

        for (const bird of BIRD_SPECIES) {
            const isDiscovered = discovered.has(bird.id);
            const card = document.createElement('article');
            card.className = isDiscovered ? 'bird-card' : 'bird-card undiscovered';
            const title = document.createElement('h3');
            title.textContent = isDiscovered ? bird.name : '???';
            const habitat = document.createElement('p');
            habitat.textContent = isDiscovered ? `Hábitat: ${bird.habitat}.` : 'Hábitat por descubrir.';
            const hint = document.createElement('p');
            hint.textContent = isDiscovered
                ? `Avistamiento registrado en ${bird.habitat}.`
                : bird.feederOnly
                    ? 'Rellena el comedero y vuelve en su horario y con el clima adecuado.'
                    : 'Explora distintas zonas a diferentes horas y con otros climas.';
            card.append(title, habitat, hint);
            ui.birdGuideList.append(card);
        }
    }

    function openBirdGuide() {
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || postcardAlbumOpen || fishGuideOpen || birdGuideOpen || cookingOpen || sharedMealOpen ||
            harvestShowcaseOpen || seasonalFairOpen || museumOpen || barterOpen || storageChestOpen || outfitMenuOpen ||
            pocketMapOpen || controlsPanelOpen || !ui.savePanel.hidden) {
            return;
        }
        birdGuideOpen = true;
        playAudio('menu');
        keys.clear();
        renderBirdGuide();
        ui.birdGuidePanel.hidden = false;
        ui.birdGuideCloseButton.focus();
    }

    function closeBirdGuide() {
        birdGuideOpen = false;
        keys.clear();
        ui.birdGuidePanel.hidden = true;
        ui.birdGuideOpenButton.focus();
    }

    function renderButterflyGuide() {
        const butterflies = rules.getButterflyGuide(state);
        const discoveredCount = butterflies.filter((butterfly) => butterfly.discovered).length;
        ui.butterflyGuideSummary.textContent = `${discoveredCount} de ${butterflies.length} mariposas observadas. Busca flores maduras en el Prado durante la estación y el horario de cada pista.`;
        ui.butterflyGuideList.replaceChildren();

        for (const butterfly of butterflies) {
            const card = document.createElement('article');
            card.className = `butterfly-guide-card${butterfly.discovered ? '' : ' undiscovered'}`;
            const title = document.createElement('h3');
            title.textContent = butterfly.name;
            const habitat = document.createElement('p');
            habitat.textContent = `Hábitat: ${butterfly.habitat}.`;
            const clue = document.createElement('p');
            clue.textContent = butterfly.discovered
                ? `Avistamiento: ${butterfly.condition}.`
                : `Pista: ${butterfly.hint}`;
            card.append(title, habitat, clue);
            ui.butterflyGuideList.append(card);
        }
    }

    function openButterflyGuide() {
        if (butterflyGuideOpen || fireflyGuideOpen || dialogue || giftMenuOpen || shopOpen || seedMenuOpen ||
            decorationMenuOpen || decorationPlacementMode || ordersOpen || almanacOpen || achievementOpen ||
            creatureAlbumOpen || postcardAlbumOpen || fishGuideOpen || birdGuideOpen || cookingOpen || sharedMealOpen ||
            harvestShowcaseOpen || seasonalFairOpen || museumOpen || barterOpen || storageChestOpen || outfitMenuOpen ||
            pocketMapOpen || controlsPanelOpen || !ui.savePanel.hidden) {
            return;
        }
        butterflyGuideOpen = true;
        playAudio('menu');
        keys.clear();
        renderButterflyGuide();
        ui.butterflyGuidePanel.showModal();
        ui.butterflyGuideCloseButton.focus();
    }

    function closeButterflyGuide() {
        if (!butterflyGuideOpen) {
            return;
        }
        butterflyGuideOpen = false;
        keys.clear();
        if (ui.butterflyGuidePanel.open) {
            ui.butterflyGuidePanel.close();
        }
        ui.butterflyGuideOpenButton.focus();
    }

    function renderFireflyGuide() {
        const fireflies = rules.getFireflyGuide(state);
        const discoveredCount = fireflies.filter((firefly) => firefly.discovered).length;
        ui.fireflyGuideSummary.textContent = `${discoveredCount} de ${fireflies.length} variedades anotadas. Acércate a cada brillo y pulsa E para observarlo.`;
        ui.fireflyGuideList.replaceChildren();

        for (const firefly of fireflies) {
            const card = document.createElement('article');
            card.className = firefly.discovered ? 'firefly-guide-card' : 'firefly-guide-card undiscovered';
            const title = document.createElement('h3');
            title.textContent = firefly.discovered ? firefly.name : '???';
            const habitat = document.createElement('p');
            habitat.textContent = firefly.discovered ? `Hábitat: ${firefly.habitat}.` : 'Hábitat por descubrir.';
            const condition = document.createElement('p');
            condition.textContent = firefly.discovered
                ? `Avistamiento: ${firefly.condition}.`
                : `Pista: ${firefly.condition}.`;
            card.append(title, habitat, condition);
            ui.fireflyGuideList.append(card);
        }
    }

    function openFireflyGuide() {
        if (fireflyGuideOpen) {
            return;
        }
        fireflyGuideOpen = true;
        playAudio('menu');
        keys.clear();
        renderFireflyGuide();
        ui.fireflyGuidePanel.showModal();
        ui.fireflyGuideCloseButton.focus();
    }

    function closeFireflyGuide() {
        if (!fireflyGuideOpen) {
            return;
        }
        fireflyGuideOpen = false;
        keys.clear();
        if (ui.fireflyGuidePanel.open) {
            ui.fireflyGuidePanel.close();
        }
        ui.fireflyGuideOpenButton.focus();
    }

    function renderPostcardAlbum() {
        const album = rules.getPostcardAlbum(state);
        ui.postcardAlbumSummary.textContent = `${album.discoveredCount} de ${album.totalCount} postales descubiertas. Visita los rincones del valle para completar las escenas.`;
        ui.postcardAlbumList.replaceChildren();

        for (const postcard of album.entries) {
            const card = document.createElement('article');
            card.className = `postcard-card${postcard.discovered ? ' discovered' : ''}`;
            const title = document.createElement('h3');
            title.textContent = postcard.discovered ? postcard.name : '???';
            const scene = document.createElement('p');
            scene.textContent = postcard.discovered
                ? `${postcard.scene} Lugar: ${postcard.locationName}.`
                : 'Escena por descubrir.';
            const clue = document.createElement('p');
            clue.textContent = postcard.discovered ? 'Recuerdo guardado en tu álbum.' : `Pista: ${postcard.clue}`;
            card.append(title, scene, clue);
            ui.postcardAlbumList.append(card);
        }
    }

    function openPostcardAlbum() {
        if (dialogue || dialogueHistoryOpen || daySummaryOpen || giftMenuOpen || shopOpen || forgeOpen ||
            travelingMerchantOpen || seedOrderOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || rumorBoardOpen || almanacOpen || achievementOpen || creatureAlbumOpen || postcardAlbumOpen ||
            fishGuideOpen || birdGuideOpen || cookingOpen || preservingOpen || sharedMealOpen || harvestShowcaseOpen ||
            seasonalFairOpen || museumOpen || barterOpen || storageChestOpen || fishPondOpen || chickenCoopOpen || goatStableOpen ||
            outfitMenuOpen || pocketMapOpen || weatherJournalOpen || controlsPanelOpen || !ui.savePanel.hidden) {
            return;
        }
        postcardAlbumOpen = true;
        playAudio('menu');
        keys.clear();
        renderPostcardAlbum();
        ui.postcardAlbumPanel.hidden = false;
        ui.postcardAlbumCloseButton.focus();
    }

    function closePostcardAlbum() {
        postcardAlbumOpen = false;
        keys.clear();
        ui.postcardAlbumPanel.hidden = true;
        ui.postcardAlbumOpenButton.focus();
    }

    function announceAchievementUnlocks(achievementIds) {
        const achievement = rules.ACHIEVEMENT_DEFINITIONS.find((item) => achievementIds && achievementIds.includes(item.id));
        if (achievement) {
            showToast(`¡Logro desbloqueado: ${achievement.name}!`);
        }
    }

    function renderCooking() {
        const recipes = rules.getCookingRecipeBook(state);
        const knownCount = recipes.filter((recipe) => recipe.known).length;
        ui.cookingSummary.textContent = state.location === 'house'
            ? `${knownCount} de ${recipes.length} recetas conocidas. Cocina en casa o conversa con los vecinos para descubrir más.`
            : `${knownCount} de ${recipes.length} recetas conocidas. Puedes consultarlas aquí; para cocinar, vuelve a casa.`;
        ui.cookingMessage.textContent = '';
        ui.cookingFavoritesToggle.textContent = cookingFavoritesOnly ? 'Mostrar todas las recetas' : 'Mostrar solo favoritas';
        ui.cookingFavoritesToggle.setAttribute('aria-pressed', String(cookingFavoritesOnly));
        ui.cookingList.replaceChildren();

        const displayRecipes = rules.getCookingRecipeBook(state, { favoritesOnly: cookingFavoritesOnly });
        if (displayRecipes.length === 0) {
            const emptyMessage = document.createElement('p');
            emptyMessage.className = 'recipe-empty';
            emptyMessage.textContent = 'Todavía no has marcado recetas favoritas.';
            ui.cookingList.append(emptyMessage);
            return;
        }

        for (const recipe of displayRecipes) {
            const card = document.createElement('article');
            card.className = recipe.known ? 'recipe-card' : 'recipe-card undiscovered';
            const details = document.createElement('div');
            details.className = 'recipe-details';
            const title = document.createElement('h3');
            title.textContent = recipe.name;
            const note = document.createElement('p');
            if (!recipe.known) {
                note.textContent = recipe.discoveryHint;
                details.append(title, note);
                card.append(details);
                ui.cookingList.append(card);
                continue;
            }
            const ingredients = recipe.ingredients.map(({ itemId, required, available }) => {
                const crop = data.crops.find((item) => item.product.id === itemId);
                return `${required} ${crop ? crop.product.name.toLowerCase() : itemId} (${available}/${required})`;
            });
            const use = recipe.product.sellable === false
                ? 'Acelera un cultivo hasta 4 horas'
                : `Venta: ${recipe.product.sell} monedas`;
            const maxServings = recipe.maxServings === 1 ? 'Máximo: 1 porción' : `Máximo: ${recipe.maxServings} porciones`;
            const outputPerServing = recipe.outputPerServing === 1
                ? '1 unidad por porción'
                : `${recipe.outputPerServing} unidades por porción con Agricultura artesanal`;
            note.textContent = `${recipe.product.name} · Ingredientes: ${ingredients.join(' · ')} · ${use} · ${maxServings} · ${outputPerServing}`;
            details.append(title, note);

            const actions = document.createElement('div');
            actions.className = 'recipe-actions';
            const favoriteButton = document.createElement('button');
            favoriteButton.type = 'button';
            favoriteButton.className = 'recipe-favorite-button';
            favoriteButton.textContent = recipe.favorite ? '★' : '☆';
            favoriteButton.setAttribute('aria-pressed', String(recipe.favorite));
            favoriteButton.setAttribute('aria-label', recipe.favorite
                ? `Quitar ${recipe.name} de favoritas`
                : `Marcar ${recipe.name} como favorita`);
            favoriteButton.addEventListener('click', () => {
                const result = rules.toggleCookingFavorite(state, recipe.id);
                if (!result.ok) {
                    return;
                }
                saveGame();
                renderCooking();
                ui.cookingMessage.textContent = result.favorite
                    ? `Añadiste ${recipe.name.toLowerCase()} a favoritas.`
                    : `Quitaste ${recipe.name.toLowerCase()} de favoritas.`;
            });

            const quantityControl = document.createElement('label');
            quantityControl.className = 'recipe-quantity-control';
            quantityControl.append(document.createTextNode('Porciones '));
            const quantityInput = document.createElement('input');
            quantityInput.type = 'number';
            quantityInput.min = '1';
            quantityInput.max = String(Math.max(recipe.maxServings, 1));
            quantityInput.step = '1';
            quantityInput.value = '1';
            quantityInput.disabled = state.location !== 'house' || !recipe.canCook;
            quantityInput.setAttribute('aria-label', `Porciones de ${recipe.name}`);
            quantityControl.append(quantityInput);

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'recipe-cook-button';
            button.textContent = state.location !== 'house'
                ? 'Ve a casa para cocinar'
                : !recipe.canCook
                ? 'Faltan ingredientes'
                : recipe.product.sellable === false ? 'Preparar tanda' : 'Cocinar tanda';
            button.disabled = state.location !== 'house' || !recipe.canCook;
            button.addEventListener('click', () => {
                const result = rules.cookRecipe(state, recipe.id, Number(quantityInput.value));
                if (result.ok) {
                    playAudio('cook');
                    updateHud();
                    saveGame();
                }
                renderCooking();
                if (result.ok) {
                    const servingLabel = result.servings === 1 ? 'porción' : 'porciones';
                    const outputLabel = recipe.product.sellable === false
                        ? result.quantity === 1 ? 'unidad de compost' : 'unidades de compost'
                        : result.quantity === 1 ? `ración de ${recipe.name.toLowerCase()}` : `raciones de ${recipe.name.toLowerCase()}`;
                    ui.cookingMessage.textContent = `Preparaste ${result.servings} ${servingLabel} de ${recipe.name.toLowerCase()} y obtuviste ${result.quantity} ${outputLabel}.`;
                } else if (result.code === 'invalid-quantity') {
                    ui.cookingMessage.textContent = 'Indica un número entero de porciones mayor que cero.';
                } else if (result.code === 'not-enough-ingredients') {
                    const portionLabel = result.maxServings === 1 ? 'porción' : 'porciones';
                    ui.cookingMessage.textContent = `Solo puedes preparar ${result.maxServings} ${portionLabel} con los ingredientes disponibles.`;
                } else {
                    ui.cookingMessage.textContent = 'No se pudo preparar esa receta.';
                }
            });
            actions.append(favoriteButton, quantityControl, button);
            card.append(details, actions);
            ui.cookingList.append(card);
        }
    }

    function renderPreserving() {
        const selectedCropId = ui.preservingCrop.value;
        const selectedMethodId = ui.preservingMethod.value;
        const progress = rules.getPreservingProgress(state, cropsById);
        ui.preservingSummary.textContent = `Cada tanda consume una cosecha y tarda ${PRESERVING_DURATION_DAYS} días. Hay ${progress.available} de ${progress.capacity} espacios libres; los productos no caducan.`;
        ui.preservingCrop.replaceChildren();
        for (const crop of data.crops) {
            const option = document.createElement('option');
            option.value = crop.id;
            option.textContent = `${crop.product.name} · ${state.inventory[crop.product.id] || 0} disponibles`;
            ui.preservingCrop.append(option);
        }
        if (data.crops.some((crop) => crop.id === selectedCropId)) {
            ui.preservingCrop.value = selectedCropId;
        }
        if (PRESERVING_METHODS.some((method) => method.id === selectedMethodId)) {
            ui.preservingMethod.value = selectedMethodId;
        }
        const selectedCrop = cropsById[ui.preservingCrop.value];
        ui.preservingStartButton.disabled = !selectedCrop || progress.available < 1 ||
            (state.inventory[selectedCrop.product.id] || 0) < 1;

        ui.preservingList.replaceChildren();
        for (let index = 0; index < progress.capacity; index += 1) {
            const batch = progress.batches[index];
            const card = document.createElement('article');
            card.className = `preserving-slot${batch ? ' occupied' : ''}`;
            const title = document.createElement('h3');
            const detail = document.createElement('p');
            if (batch) {
                title.textContent = batch.product.name;
                const remaining = batch.daysRemaining === 0
                    ? 'lista hoy'
                    : `faltan ${batch.daysRemaining} ${batch.daysRemaining === 1 ? 'día' : 'días'}`;
                detail.textContent = `${batch.method.name} · lista el día ${batch.readyDay} (${remaining})`;
            } else {
                title.textContent = `Espacio libre ${index + 1}`;
                detail.textContent = 'Elige una cosecha para comenzar una tanda.';
            }
            card.append(title, detail);
            ui.preservingList.append(card);
        }
    }

    function renderSeedPress() {
        const selectedCropId = ui.seedPressCrop.value;
        const progress = rules.getSeedPressProgress(state, cropsById);
        ui.seedPressSummary.textContent = `Cada tanda consume ${SEED_PRESS_INPUT_CROPS} cosechas y produce ${SEED_PRESS_OUTPUT_SEEDS} semillas tras ${SEED_PRESS_DURATION_DAYS} día.`;
        ui.seedPressCrop.replaceChildren();
        for (const crop of data.crops) {
            if (!crop.seed || !crop.seed.id || !crop.product || !crop.product.id) {
                continue;
            }
            const option = document.createElement('option');
            const available = state.inventory[crop.product.id] || 0;
            option.value = crop.id;
            option.textContent = `${crop.product.name} · ${available}/${SEED_PRESS_INPUT_CROPS} cosechas`;
            ui.seedPressCrop.append(option);
        }
        if (data.crops.some((crop) => crop.id === selectedCropId)) {
            ui.seedPressCrop.value = selectedCropId;
        }
        const selectedCrop = cropsById[ui.seedPressCrop.value];
        const available = selectedCrop ? state.inventory[selectedCrop.product.id] || 0 : 0;
        ui.seedPressStartButton.disabled = !progress.built || Boolean(progress.batch) ||
            !selectedCrop || available < SEED_PRESS_INPUT_CROPS;
        ui.seedPressProgress.textContent = progress.batch
            ? `${progress.batch.crop.name}: lista el día ${progress.batch.readyDay} (${progress.batch.daysRemaining} ${progress.batch.daysRemaining === 1 ? 'día' : 'días'} restantes).`
            : 'La prensa está libre y lista para una nueva tanda.';
    }

    function startSeedPressBatch() {
        const crop = cropsById[ui.seedPressCrop.value];
        const result = rules.startSeedPress(state, ui.seedPressCrop.value, cropsById);
        if (!result.ok) {
            const messages = {
                'wrong-location': 'La prensa solo funciona en la granja.',
                'not-built': 'Primero debes construir la prensa.',
                'too-far': 'Acércate a la prensa para usarla.',
                busy: 'La prensa ya tiene una tanda en curso.',
                'invalid-crop': 'Elige un cultivo válido.',
                'not-enough-items': `Necesitas ${SEED_PRESS_INPUT_CROPS} cosechas frescas de ese cultivo.`,
                'invalid-state': 'No se pudo iniciar la tanda.'
            };
            playAudio('error');
            ui.seedPressMessage.textContent = messages[result.code] || 'No se pudo iniciar la tanda.';
            return;
        }
        playAudio('plant');
        updateHud();
        saveGame();
        renderSeedPress();
        ui.seedPressMessage.textContent = `${result.inputQuantity} cosechas de ${crop.product.name.toLowerCase()} prensadas; recibirás ${result.outputQuantity} semillas el día ${result.batch.readyDay}.`;
    }

    function startPreservingBatch() {
        const result = rules.startPreserving(
            state, ui.preservingCrop.value, ui.preservingMethod.value, cropsById
        );
        if (!result.ok) {
            const messages = {
                'wrong-location': 'Solo puedes preparar conservas dentro de casa.',
                'invalid-method': 'Elige un método de conservación válido.',
                'invalid-crop': 'Elige una cosecha válida.',
                'not-enough-items': 'No tienes esa cosecha fresca en la mochila.',
                'rack-full': 'Los cuatro espacios están ocupados.',
                'invalid-state': 'No se pudo iniciar la tanda.'
            };
            playAudio('error');
            ui.preservingMessage.textContent = messages[result.code] || 'No se pudo iniciar la tanda.';
            return;
        }
        playAudio('cook');
        updateHud();
        saveGame();
        renderPreserving();
        ui.preservingMessage.textContent = `${result.crop.product.name} listo para ${result.method.name.toLowerCase()}; estará preparado el día ${result.batch.readyDay}.`;
    }

    function openPreserving() {
        if (state.location !== 'house' || dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen ||
            decorationPlacementMode || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen ||
            preservingOpen || seedPressOpen || storageChestOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        preservingOpen = true;
        playAudio('menu');
        keys.clear();
        ui.preservingMessage.textContent = '';
        renderPreserving();
        ui.preservingPanel.hidden = false;
        ui.preservingCloseButton.focus();
    }

    function closePreserving() {
        preservingOpen = false;
        keys.clear();
        ui.preservingPanel.hidden = true;
        canvas.focus();
    }

    function openSeedPress() {
        if (state.location !== 'farm' || !state.seedPressBuilt ||
            distanceTo(FARM_SEED_PRESS_SITE.centerX, FARM_SEED_PRESS_SITE.centerY) >= FARM_SEED_PRESS_SITE.interactionRadius ||
            dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen || preservingOpen ||
            seedPressOpen || storageChestOpen || fishPondOpen || chickenCoopOpen || goatStableOpen || !ui.savePanel.hidden) {
            return;
        }
        seedPressOpen = true;
        playAudio('menu');
        keys.clear();
        ui.seedPressMessage.textContent = '';
        renderSeedPress();
        ui.seedPressPanel.hidden = false;
        ui.seedPressCloseButton.focus();
    }

    function closeSeedPress() {
        seedPressOpen = false;
        keys.clear();
        ui.seedPressPanel.hidden = true;
        canvas.focus();
    }

    function openCooking() {
        if (harvestShowcaseOpen || dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || fishGuideOpen || birdGuideOpen || cookingOpen || preservingOpen || seedPressOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        cookingOpen = true;
        playAudio('menu');
        keys.clear();
        renderCooking();
        ui.cookingPanel.hidden = false;
        ui.cookingOpenButton.setAttribute('aria-expanded', 'true');
        ui.cookingCloseButton.focus();
    }

    function closeCooking() {
        cookingOpen = false;
        keys.clear();
        ui.cookingPanel.hidden = true;
        ui.cookingOpenButton.setAttribute('aria-expanded', 'false');
        canvas.focus();
    }

    function renderStorageChest() {
        const items = rules.getStorageItems(state, data.crops);
        const total = items.reduce((sum, item) => sum + item.chestCount, 0);
        ui.storageChestSummary.textContent = `${items.length} tipos de objeto · ${total} unidades guardadas. Elige una cantidad para mover entre la mochila y el cofre.`;
        ui.storageChestList.replaceChildren();
        if (items.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'storage-chest-empty';
            empty.textContent = 'La mochila y el cofre están vacíos.';
            ui.storageChestList.append(empty);
            return;
        }

        for (const item of items) {
            const row = document.createElement('article');
            row.className = 'storage-chest-item';
            const details = document.createElement('div');
            details.className = 'storage-chest-details';
            const name = document.createElement('h3');
            name.textContent = item.name;
            const counts = document.createElement('p');
            counts.textContent = `Mochila: ${item.inventoryCount} · Cofre: ${item.chestCount}`;
            details.append(name, counts);

            const actions = document.createElement('div');
            actions.className = 'storage-chest-actions';
            const quantity = document.createElement('input');
            quantity.type = 'number';
            quantity.min = '1';
            quantity.max = String(Math.max(item.inventoryCount, item.chestCount, 1));
            quantity.step = '1';
            quantity.value = '1';
            quantity.setAttribute('aria-label', `Cantidad de ${item.name}`);
            const depositButton = document.createElement('button');
            depositButton.type = 'button';
            depositButton.textContent = 'Guardar';
            depositButton.disabled = item.inventoryCount < 1;
            depositButton.addEventListener('click', () => transferStorageChestItem(item.id, quantity.value, true));
            const withdrawButton = document.createElement('button');
            withdrawButton.type = 'button';
            withdrawButton.textContent = 'Retirar';
            withdrawButton.disabled = item.chestCount < 1;
            withdrawButton.addEventListener('click', () => transferStorageChestItem(item.id, quantity.value, false));
            actions.append(quantity, depositButton, withdrawButton);
            row.append(details, actions);
            ui.storageChestList.append(row);
        }
    }

    function transferStorageChestItem(itemId, rawQuantity, deposit) {
        const quantity = Number(rawQuantity);
        const result = deposit
            ? rules.depositToStorageChest(state, itemId, quantity, data.crops)
            : rules.withdrawFromStorageChest(state, itemId, quantity, data.crops);
        if (!result.ok) {
            ui.storageChestMessage.textContent = result.code === 'invalid-quantity'
                ? 'Indica una cantidad entera mayor que cero.'
                : result.code === 'not-enough-items'
                    ? `No hay suficientes unidades para ${deposit ? 'guardar' : 'retirar'}.`
                    : 'Acércate al cofre de la granja para organizar tus objetos.';
            return;
        }
        ui.storageChestMessage.textContent = `${deposit ? 'Guardaste' : 'Retiraste'} ${quantity} ${result.itemId.replace(/[_-]+/g, ' ')}.`;
        playAudio('reward');
        updateHud();
        saveGame();
        renderStorageChest();
    }

    function openStorageChest() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (!rules.isNearStorageChest(state) || dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen ||
            decorationPlacementMode || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || fishGuideOpen || birdGuideOpen || cookingOpen ||
            outfitMenuOpen || pocketMapOpen || sharedMealOpen || fishPondOpen || !ui.savePanel.hidden) {
            return;
        }
        storageChestOpen = true;
        playAudio('menu');
        keys.clear();
        ui.storageChestMessage.textContent = '';
        renderStorageChest();
        ui.storageChestPanel.hidden = false;
        ui.storageChestCloseButton.focus();
    }

    function closeStorageChest() {
        storageChestOpen = false;
        keys.clear();
        ui.storageChestPanel.hidden = true;
        canvas.focus();
        setPrompt();
    }

    function renderFishPondPanel() {
        const pond = state.fishPond;
        const population = Object.values(pond.population).reduce((total, count) => total + count, 0);
        ui.fishPondSummary.textContent = `Población: ${population}/${FISH_POND_CAPACITY}. Cada grupo produce un pez cada ${FISH_POND_PRODUCTION_DAYS} días.`;
        ui.fishPondList.replaceChildren();
        for (const fish of FISH_DEFINITIONS) {
            const count = pond.population[fish.id] || 0;
            const available = state.inventory[fish.id] || 0;
            const produced = pond.harvest[fish.id] || 0;
            const nextDay = pond.readyDays[fish.id];
            const detail = count > 0
                ? `En estanque: ${count} · En mochila: ${available} · ${produced > 0 ? `Listos: ${produced}` : `Próximo pez en ${Math.max(0, nextDay - state.day)} días`}`
                : `En mochila: ${available} · ${produced > 0 ? `Listos: ${produced}` : 'Sin peces en el estanque'}`;

            const row = document.createElement('article');
            row.className = 'fish-pond-item';
            const details = document.createElement('div');
            details.className = 'fish-pond-item-details';
            const name = document.createElement('h3');
            name.textContent = fish.name;
            const status = document.createElement('p');
            status.textContent = detail;
            details.append(name, status);

            const actions = document.createElement('div');
            actions.className = 'fish-pond-actions';
            const stockButton = document.createElement('button');
            stockButton.type = 'button';
            stockButton.textContent = 'Soltar uno';
            stockButton.disabled = available < 1 || population >= FISH_POND_CAPACITY;
            stockButton.setAttribute('aria-label', `Soltar ${fish.name.toLowerCase()} en el estanque`);
            stockButton.addEventListener('click', () => handleFishPondAction('stock', fish.id));
            const collectButton = document.createElement('button');
            collectButton.type = 'button';
            collectButton.textContent = produced > 0 ? `Recoger ×${produced}` : 'Sin producción';
            collectButton.disabled = produced < 1;
            collectButton.setAttribute('aria-label', `Recoger ${produced} ${fish.name.toLowerCase()}`);
            collectButton.addEventListener('click', () => handleFishPondAction('collect', fish.id));
            actions.append(stockButton, collectButton);
            row.append(details, actions);
            ui.fishPondList.append(row);
        }
    }

    function handleFishPondAction(action, fishId) {
        const result = action === 'stock'
            ? rules.stockFishInPond(state, fishId)
            : rules.collectFishPondOutput(state, fishId);
        if (!result.ok) {
            const messages = {
                'invalid-fish': 'Esa especie no está disponible para el estanque.',
                'no-fish': 'Necesitas llevar un pez de esa especie en la mochila.',
                'pond-full': `El estanque ya está lleno (${FISH_POND_CAPACITY} peces).`,
                'not-ready': 'Todavía no hay peces de esa especie para recoger.',
                'pond-not-built': 'Primero tienes que construir el estanque.'
            };
            ui.fishPondMessage.textContent = messages[result.code] || 'Acércate al estanque de la granja.';
            renderFishPondPanel();
            return;
        }
        ui.fishPondMessage.textContent = action === 'stock'
            ? `Soltaste ${result.fish.name.toLowerCase()} en el estanque. Producirá otra unidad en ${FISH_POND_PRODUCTION_DAYS} días.`
            : `Recogiste ${result.quantity} ${result.quantity === 1 ? 'unidad' : 'unidades'} de ${result.fish.name.toLowerCase()}.`;
        playAudio('reward');
        updateHud();
        saveGame();
        renderFishPondPanel();
    }

    function openFishPond() {
        if (state.location !== 'farm' || distanceTo(FISH_POND_SITE.x, FISH_POND_SITE.y) >= FISH_POND_INTERACTION_RADIUS ||
            !state.fishPond.built || dialogue || giftMenuOpen || shopOpen || storageChestOpen || chickenCoopOpen || goatStableOpen || !ui.savePanel.hidden) {
            return;
        }
        fishPondOpen = true;
        keys.clear();
        ui.fishPondMessage.textContent = '';
        renderFishPondPanel();
        ui.fishPondPanel.hidden = false;
        ui.fishPondCloseButton.focus();
    }

    function closeFishPond() {
        fishPondOpen = false;
        keys.clear();
        ui.fishPondPanel.hidden = true;
        canvas.focus();
        setPrompt();
    }

    function appendFarmAnimalCareRows(container, species, animals, feedCount, handleAction) {
        const animalLabel = species === 'chicken' ? 'Gallina' : 'Cabra';
        const feedLabel = species === 'chicken' ? 'Dar 1 maíz' : 'Dar 1 zanahoria';
        for (const [index, animal] of animals.entries()) {
            const row = document.createElement('div');
            row.className = 'farm-animal-care-row';
            const details = document.createElement('p');
            details.textContent = `${animalLabel} ${index + 1} · Confianza ${animal.affinity}/${ANIMAL_AFFINITY_MAX} · ` +
                `Nivel ${getFarmAnimalAffinityLevel(animal.affinity)}/3`;
            const actions = document.createElement('div');
            actions.className = 'farm-animal-care-actions';
            const petButton = document.createElement('button');
            petButton.type = 'button';
            petButton.textContent = 'Acariciar';
            petButton.setAttribute('aria-label', `Acariciar a ${animalLabel.toLowerCase()} ${index + 1}`);
            petButton.disabled = animal.lastPetDay === state.day || animal.affinity >= ANIMAL_AFFINITY_MAX;
            petButton.addEventListener('click', () => handleAction('pet', animal.id));
            const feedButton = document.createElement('button');
            feedButton.type = 'button';
            feedButton.textContent = feedLabel;
            feedButton.setAttribute('aria-label', `${feedLabel} a ${animalLabel.toLowerCase()} ${index + 1}`);
            feedButton.disabled = animal.lastFeedDay === state.day || feedCount < 1;
            feedButton.addEventListener('click', () => handleAction('feed', animal.id));
            actions.append(petButton, feedButton);
            row.append(details, actions);
            container.append(row);
        }
    }

    function renderChickenCoopPanel() {
        const coop = state.chickenCoop;
        const fedToday = coop.feedDay === state.day ? coop.fedToday : 0;
        const maize = state.inventory.maiz || 0;
        const eggCount = state.inventory[CHICKEN_EGG_PRODUCT.id] || 0;
        const incubationStatus = coop.incubationReadyDay
            ? `Eclosiona el día ${coop.incubationReadyDay}`
            : 'Incubadora vacía';
        ui.chickenCoopSummary.textContent =
            `Gallinas: ${coop.chickens}/${CHICKEN_COOP_MAX_CHICKENS} · Alimentadas hoy: ${fedToday}/${coop.chickens} · ` +
            `Maíz: ${maize} · Huevos en mochila: ${eggCount} · Huevos listos: ${coop.eggsReady}/${coop.capacity} · ` +
            `${incubationStatus}.`;
        ui.chickenCoopActions.replaceChildren();
        appendFarmAnimalCareRows(ui.chickenCoopActions, 'chicken', coop.animals, maize, handleChickenCoopAction);

        const collectButton = document.createElement('button');
        collectButton.type = 'button';
        collectButton.textContent = `Recoger huevos · ${coop.eggsReady} listos`;
        collectButton.disabled = coop.eggsReady < 1;
        collectButton.addEventListener('click', () => handleChickenCoopAction('collect'));

        const incubateButton = document.createElement('button');
        incubateButton.type = 'button';
        incubateButton.textContent = `Incubar huevo y maíz · ${CHICKEN_EGG_INCUBATION_DAYS} días`;
        incubateButton.disabled = coop.chickens >= CHICKEN_COOP_MAX_CHICKENS ||
            coop.incubationReadyDay !== null || eggCount < 1 || maize < CHICKEN_EGG_INCUBATION_MAIZE;
        incubateButton.addEventListener('click', () => handleChickenCoopAction('incubate'));
        ui.chickenCoopActions.append(collectButton, incubateButton);
    }

    function handleChickenCoopAction(action, animalId) {
        const result = action === 'pet'
            ? rules.petFarmAnimal(state, 'chicken', animalId)
            : action === 'feed'
                ? rules.feedChickenCoop(state, 1, animalId)
                : action === 'collect'
                    ? rules.collectChickenCoopEggs(state)
                    : rules.incubateChickenEgg(state);
        if (!result.ok) {
            const messages = {
                'already-petted': 'Ya acariciaste a esa gallina hoy.',
                'already-fed': 'Ya alimentaste a esa gallina hoy.',
                'all-fed': 'Ya alimentaste a todas las gallinas por hoy.',
                'not-enough-feed': 'Necesitas maíz en la mochila para alimentar a una gallina.',
                'not-ready': 'Todavía no hay huevos listos para recoger.',
                'no-egg': 'Necesitas un huevo en la mochila para incubar.',
                'not-enough-material': 'Necesitas un maíz en la mochila para incubar el huevo.',
                'incubation-in-progress': `Ya hay un huevo incubándose; eclosionará el día ${result.readyDay}.`,
                'coop-full': 'El gallinero ya tiene el máximo de gallinas.'
            };
            ui.chickenCoopMessage.textContent = messages[result.code] || 'Acércate al gallinero de la granja.';
            renderChickenCoopPanel();
            return;
        }
        const chickenIndex = state.chickenCoop.animals.findIndex((animal) => animal.id === animalId);
        const chickenName = `Gallina ${chickenIndex + 1}`;
        const affinityMessage = result.gained > 0
            ? ` La confianza subió a ${result.affinity}/${ANIMAL_AFFINITY_MAX} (nivel ${result.level}/3).`
            : ` Su confianza ya está al máximo (${ANIMAL_AFFINITY_MAX}/${ANIMAL_AFFINITY_MAX}).`;
        ui.chickenCoopMessage.textContent = action === 'pet'
            ? `Acariciaste a ${chickenName}.${affinityMessage}`
            : action === 'feed'
                ? `Alimentaste a ${chickenName}. Pondrá un huevo mañana.${affinityMessage}`
                : action === 'collect'
                    ? `Recogiste ${result.quantity} ${result.quantity === 1 ? 'huevo' : 'huevos'}.`
                    : `Incubaste un huevo con un maíz. Eclosionará el día ${result.readyDay}.`;
        if (result.reward) {
            ui.chickenCoopMessage.textContent += ` Objeto especial: ${result.reward.name}.`;
        }
        playAudio(action === 'collect' || result.reward ? 'reward' : 'plant');
        updateHud();
        saveGame();
        renderChickenCoopPanel();
    }

    function openChickenCoopPanel() {
        if (state.location !== 'farm' || !state.chickenCoop.built ||
            distanceTo(CHICKEN_COOP_SITE.x, CHICKEN_COOP_SITE.y) >= CHICKEN_COOP_INTERACTION_RADIUS ||
            dialogue || giftMenuOpen || shopOpen || storageChestOpen || fishPondOpen || chickenCoopOpen || goatStableOpen ||
            !ui.savePanel.hidden) {
            return;
        }
        chickenCoopOpen = true;
        keys.clear();
        ui.chickenCoopMessage.textContent = '';
        renderChickenCoopPanel();
        ui.chickenCoopPanel.hidden = false;
        ui.chickenCoopCloseButton.focus();
    }

    function closeChickenCoopPanel() {
        chickenCoopOpen = false;
        keys.clear();
        ui.chickenCoopPanel.hidden = true;
        canvas.focus();
        setPrompt();
    }

    function renderGoatStablePanel() {
        const stable = state.goatStable;
        const fedToday = stable.feedDay === state.day ? stable.fedToday : 0;
        const carrots = state.inventory[GOAT_STABLE_FEED_ITEM_ID] || 0;
        const milkInBag = state.inventory[GOAT_STABLE_MILK_PRODUCT.id] || 0;
        const nextUpgrade = GOAT_STABLE_UPGRADES[stable.upgradeLevel];
        ui.goatStableSummary.textContent =
            `Cabras: ${stable.goats}/${stable.capacity} · Mejora: ${stable.upgradeLevel}/${GOAT_STABLE_UPGRADES.length} · ` +
            `Alimentadas hoy: ${fedToday}/${stable.goats} · ` +
            `Zanahorias: ${carrots} · Leche lista: ${stable.milkReady} · En mochila: ${milkInBag}.`;
        ui.goatStableActions.replaceChildren();
        appendFarmAnimalCareRows(ui.goatStableActions, 'goat', stable.animals, carrots, handleGoatStableAction);

        const collectButton = document.createElement('button');
        collectButton.type = 'button';
        collectButton.textContent = `Recoger leche · ${stable.milkReady} lista`;
        collectButton.disabled = stable.milkReady < 1;
        collectButton.addEventListener('click', () => handleGoatStableAction('collect'));
        ui.goatStableActions.append(collectButton);

        if (nextUpgrade) {
            const upgradeButton = document.createElement('button');
            const materials = Object.entries(nextUpgrade.materials);
            const hasMaterials = materials.every(([itemId, quantity]) =>
                Number.isFinite(state.inventory[itemId]) && Math.floor(state.inventory[itemId]) >= quantity);
            upgradeButton.type = 'button';
            upgradeButton.textContent = `Ampliar a ${stable.capacity + nextUpgrade.additionalGoats} plazas · ` +
                `${nextUpgrade.cost} monedas · ${materials.map(([itemId, quantity]) =>
                    `${quantity} ${itemId === 'hierba_aromatica' ? 'hierba aromática' : itemId}`).join(' y ')}`;
            upgradeButton.disabled = state.coins < nextUpgrade.cost || !hasMaterials;
            upgradeButton.addEventListener('click', () => handleGoatStableAction('upgrade'));
            ui.goatStableActions.append(upgradeButton);
        }
    }

    function handleGoatStableAction(action, animalId) {
        const result = action === 'pet'
            ? rules.petFarmAnimal(state, 'goat', animalId)
            : action === 'feed'
                ? rules.feedGoatStable(state, 1, animalId)
                : action === 'upgrade'
                    ? rules.upgradeGoatStable(state)
                    : rules.collectGoatMilk(state);
        if (!result.ok) {
            const messages = {
                'already-petted': 'Ya acariciaste a esa cabra hoy.',
                'already-fed': 'Ya alimentaste a esa cabra hoy.',
                'all-fed': 'Ya alimentaste a todas las cabras por hoy.',
                'not-enough-feed': 'Necesitas una zanahoria en la mochila para alimentar a una cabra.',
                'not-ready': 'Todavía no hay leche lista para recoger.',
                'not-enough-coins': `Necesitas ${result.cost} monedas para mejorar el establo.`,
                'not-enough-materials': 'Te faltan materiales para mejorar el establo.',
                'max-level': 'El establo ya alcanzó su capacidad máxima.'
            };
            ui.goatStableMessage.textContent = messages[result.code] || 'Acércate al establo de cabras.';
            renderGoatStablePanel();
            return;
        }
        if (action === 'upgrade') {
            ui.goatStableMessage.textContent = `Mejoraste el establo: ahora tiene capacidad para ${result.capacity} cabras.`;
            playAudio('reward');
        } else {
            const goatIndex = state.goatStable.animals.findIndex((animal) => animal.id === animalId);
            const goatName = `Cabra ${goatIndex + 1}`;
            const affinityMessage = result.gained > 0
                ? ` La confianza subió a ${result.affinity}/${ANIMAL_AFFINITY_MAX} (nivel ${result.level}/3).`
                : ` Su confianza ya está al máximo (${ANIMAL_AFFINITY_MAX}/${ANIMAL_AFFINITY_MAX}).`;
            ui.goatStableMessage.textContent = action === 'pet'
                ? `Acariciaste a ${goatName}.${affinityMessage}`
                : action === 'feed'
                    ? `Alimentaste a ${goatName}. Producirá leche mañana.${affinityMessage}`
                    : `Recogiste ${result.quantity} ${result.quantity === 1 ? 'jarra de leche' : 'jarras de leche'}.`;
            if (result.reward) {
                ui.goatStableMessage.textContent += ` Objeto especial: ${result.reward.name}.`;
            }
            playAudio(action === 'collect' || result.reward ? 'reward' : 'plant');
        }
        updateHud();
        saveGame();
        renderGoatStablePanel();
    }

    function openGoatStablePanel() {
        if (state.location !== 'farm' || !state.goatStable.built ||
            distanceTo(GOAT_STABLE_SITE.x, GOAT_STABLE_SITE.y) >= GOAT_STABLE_INTERACTION_RADIUS ||
            dialogue || giftMenuOpen || shopOpen || storageChestOpen || fishPondOpen || chickenCoopOpen || goatStableOpen ||
            !ui.savePanel.hidden) {
            return;
        }
        goatStableOpen = true;
        keys.clear();
        ui.goatStableMessage.textContent = '';
        renderGoatStablePanel();
        ui.goatStablePanel.hidden = false;
        ui.goatStableCloseButton.focus();
    }

    function closeGoatStablePanel() {
        goatStableOpen = false;
        keys.clear();
        ui.goatStablePanel.hidden = true;
        canvas.focus();
        setPrompt();
    }

    function renderSnailRacePanel() {
        const progress = rules.getSnailRaceProgress(state, data.crops);
        const race = progress.activeRace;
        const sponsorChoices = rules.getSnailRaceSponsorChoices(state, data.crops);
        const sponsorship = race && race.sponsorItemId
            ? { itemId: race.sponsorItemId, itemName: sponsorChoices.find((item) => item.id === race.sponsorItemId)?.name }
            : progress.sponsorship;
        const event = progress.events.find((item) => item.id === (race ? race.eventId : progress.selectedEventId));
        const snail = progress.snails.find((item) => item.id === (race ? race.snailId : progress.selectedSnailId));
        const completedCount = progress.completedEventIds.length;
        ui.snailRaceSummary.textContent = race
            ? `${snail.name} · ${event.name} · ${completedCount}/${progress.events.length} circuitos con premio cobrado.`
            : `${snail.name} · ${snail.style} · Entrenamiento ${snail.training}/${SNAIL_RACE_MAX_TRAINING} · ` +
                `${completedCount}/${progress.events.length} circuitos completados.`;
        if (sponsorship) {
            ui.snailRaceSummary.textContent += ` Patrocinio${race ? ' aplicado' : ' pendiente'}: ` +
                `${sponsorship.itemName || sponsorship.itemId} · +${SNAIL_RACE_SPONSOR_BONUS.toString().replace('.', ',')} pasos ` +
                `${race ? 'en esta carrera' : 'para la próxima carrera'}.`;
        }
        ui.snailRaceLeagueSummary.textContent =
            `Semana ${progress.week} · días ${progress.weekStartDay}–${progress.weekEndDay} · ` +
            `Puestos: 3, 2 o 1 puntos · premio final: ${progress.weeklyPrize} monedas.`;
        ui.snailRaceStandings.replaceChildren();
        for (const standing of progress.standings) {
            const item = document.createElement('li');
            item.textContent = `${standing.name} · ${standing.points} puntos`;
            ui.snailRaceStandings.append(item);
        }
        ui.snailRacePrizeHistory.replaceChildren();
        if (progress.prizeHistory.length === 0) {
            const emptyHistory = document.createElement('li');
            emptyHistory.textContent = 'Aún no se han entregado premios semanales.';
            ui.snailRacePrizeHistory.append(emptyHistory);
        }
        for (const award of [...progress.prizeHistory].reverse()) {
            const winner = progress.snails.find((candidate) => candidate.id === award.winnerSnailId);
            const item = document.createElement('li');
            item.textContent = `Semana ${award.week}: ${winner.name}, ${award.points} puntos · ${award.reward} monedas`;
            ui.snailRacePrizeHistory.append(item);
        }

        ui.snailRaceSnail.replaceChildren();
        for (const candidate of progress.snails) {
            const option = document.createElement('option');
            option.value = candidate.id;
            option.textContent = `${candidate.name} · ${candidate.style} · Entrenamiento ${candidate.training}/${SNAIL_RACE_MAX_TRAINING}`;
            ui.snailRaceSnail.append(option);
        }
        ui.snailRaceSnail.value = progress.selectedSnailId;
        ui.snailRaceSnail.disabled = Boolean(race);
        ui.snailRaceNickname.value = snail.name;

        ui.snailRaceEvent.replaceChildren();
        for (const candidate of progress.events) {
            const option = document.createElement('option');
            option.value = candidate.id;
            option.textContent = `${candidate.name} · ${candidate.distance} pasos${candidate.completed ? ' · premio cobrado' : ''}`;
            ui.snailRaceEvent.append(option);
        }
        ui.snailRaceEvent.value = race ? race.eventId : progress.selectedEventId;
        ui.snailRaceEvent.disabled = Boolean(race);

        ui.snailRaceSponsorItem.replaceChildren();
        const availableSponsorChoices = sponsorChoices.filter((item) => item.quantity > 0);
        if (availableSponsorChoices.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Sin cultivos ni platos disponibles';
            ui.snailRaceSponsorItem.append(option);
        }
        for (const candidate of availableSponsorChoices) {
            const option = document.createElement('option');
            option.value = candidate.id;
            option.textContent = `${candidate.name} · ${candidate.type} (${candidate.quantity})`;
            ui.snailRaceSponsorItem.append(option);
        }
        ui.snailRaceSponsorItem.value = progress.sponsorship
            ? progress.sponsorship.itemId
            : availableSponsorChoices.length > 0 ? availableSponsorChoices[0].id : '';
        ui.snailRaceSponsorItem.disabled = Boolean(race) || Boolean(progress.sponsorship) || availableSponsorChoices.length === 0;

        const distance = event ? event.distance : 1;
        const playerDistance = race ? race.playerDistance : 0;
        const rivalDistance = race ? race.rivalDistance : 0;
        ui.snailRaceTrack.replaceChildren();
        for (const laneData of [
            { name: snail.name, distance: playerDistance, shell: snail.shell },
            { name: 'Rival', distance: rivalDistance, shell: SNAIL_RACE_SHELLS[0] }
        ]) {
            const lane = document.createElement('div');
            lane.className = 'snail-race-lane';
            const label = document.createElement('span');
            label.textContent = laneData.name;
            const shellPreview = document.createElement('span');
            shellPreview.className = 'snail-shell-swatch';
            shellPreview.style.backgroundColor = laneData.shell.color;
            shellPreview.setAttribute('role', 'img');
            shellPreview.setAttribute('aria-label', laneData.shell.name);
            shellPreview.title = laneData.shell.name;
            const bar = document.createElement('progress');
            bar.max = distance;
            bar.value = laneData.distance;
            bar.setAttribute('aria-label', `${laneData.name}: ${laneData.distance} de ${distance} pasos`);
            const value = document.createElement('strong');
            value.textContent = `${Math.floor(laneData.distance)}/${distance}`;
            lane.append(label, shellPreview, bar, value);
            ui.snailRaceTrack.append(lane);
        }
        const selectedEvent = progress.events.find((item) => item.id === progress.selectedEventId);
        const selectedSnail = progress.snails.find((item) => item.id === progress.selectedSnailId);
        ui.snailRaceShellCollection.replaceChildren();
        for (const shell of progress.shells) {
            const isSelected = selectedSnail.shellId === shell.id;
            const card = document.createElement('article');
            card.className = `snail-race-shell-card${shell.unlocked ? '' : ' locked'}${isSelected ? ' selected' : ''}`;
            const preview = document.createElement('span');
            preview.className = 'snail-shell-swatch';
            preview.style.backgroundColor = shell.color;
            preview.setAttribute('role', 'img');
            preview.setAttribute('aria-label', shell.name);
            const details = document.createElement('div');
            details.className = 'snail-race-shell-details';
            const name = document.createElement('strong');
            name.textContent = shell.name;
            const status = document.createElement('p');
            status.textContent = shell.unlocked
                ? isSelected ? `Equipado en ${selectedSnail.name}` : 'Diseño desbloqueado'
                : `Se desbloquea con ${shell.milestonePoints} puntos semanales`;
            details.append(name, status);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = !shell.unlocked ? 'Bloqueado' : isSelected ? 'Equipado' : 'Equipar';
            button.disabled = !shell.unlocked || Boolean(race) || isSelected;
            button.addEventListener('click', () => {
                const result = rules.selectSnailShell(state, progress.selectedSnailId, shell.id);
                if (result.ok) {
                    snailRaceUiMessage = `${shell.name} equipado en ${result.snail.name}.`;
                    saveGame();
                }
                renderSnailRacePanel();
            });
            card.append(preview, details, button);
            ui.snailRaceShellCollection.append(card);
        }
        ui.snailRaceTrainButton.disabled = Boolean(race) || selectedSnail.training >= SNAIL_RACE_MAX_TRAINING || selectedSnail.trainedToday;
        ui.snailRaceTrainButton.textContent = selectedSnail.training >= SNAIL_RACE_MAX_TRAINING
            ? 'Entrenamiento completo'
            : selectedSnail.trainedToday ? 'Ya entrenó hoy' : `Entrenar · ${selectedSnail.training}/${SNAIL_RACE_MAX_TRAINING}`;
        ui.snailRaceSponsorButton.disabled = Boolean(race) || Boolean(progress.sponsorship) || availableSponsorChoices.length === 0;
        ui.snailRaceSponsorButton.textContent = race && race.sponsorItemId
            ? 'Patrocinio aplicado'
            : progress.sponsorship ? 'Patrocinio reservado' : `Patrocinar · +${SNAIL_RACE_SPONSOR_BONUS.toString().replace('.', ',')} pasos`;
        ui.snailRaceStartButton.hidden = Boolean(race);
        ui.snailRaceStartButton.disabled = Boolean(selectedEvent && selectedEvent.completed);
        ui.snailRaceAdvanceButton.hidden = !race;
        ui.snailRaceMessage.textContent = snailRaceUiMessage;
    }

    function openSnailRacePanel() {
        if (state.location !== 'farm' || distanceTo(SNAIL_RACE_STALL.centerX, SNAIL_RACE_STALL.centerY) >= SNAIL_RACE_STALL.interactionRadius ||
            dialogue || !ui.savePanel.hidden) {
            return;
        }
        const race = state.snailRace.activeRace;
        const progress = rules.getSnailRaceProgress(state);
        const lastAward = progress.prizeHistory[progress.prizeHistory.length - 1];
        const lastWinner = lastAward && progress.snails.find((snail) => snail.id === lastAward.winnerSnailId);
        snailRaceUiMessage = race
            ? 'Carrera en curso: pulsa Espacio o «Acelerar» para avanzar.'
            : lastAward && lastAward.week === progress.week - 1
                ? `${lastWinner.name} ganó la semana ${lastAward.week} y recibió ${lastAward.reward} monedas.`
                : 'Elige un caracol y un circuito. Entrena una vez al día para aumentar su paso.';
        keys.clear();
        renderSnailRacePanel();
        ui.snailRacePanel.hidden = false;
        ui.snailRaceCloseButton.focus();
    }

    function closeSnailRacePanel() {
        keys.clear();
        ui.snailRacePanel.hidden = true;
        canvas.focus();
        setPrompt();
    }

    function handleSnailRaceTraining() {
        const selection = rules.selectSnailForRace(state, ui.snailRaceSnail.value);
        const result = selection.ok ? rules.trainSnail(state, ui.snailRaceSnail.value) : selection;
        if (!result.ok) {
            snailRaceUiMessage = result.code === 'already-trained-today'
                ? 'Este caracol ya entrenó hoy.'
                : result.code === 'fully-trained' ? 'Este caracol completó su entrenamiento.' : 'No se pudo entrenar al caracol.';
        } else {
            snailRaceUiMessage = `${result.snail.name} entrenó. Su paso mejora en las carreras.`;
            playAudio('reward');
            saveGame();
        }
        renderSnailRacePanel();
    }

    function handleSnailRaceNickname(event) {
        event.preventDefault();
        const snailId = state.snailRace.activeRace
            ? state.snailRace.activeRace.snailId
            : ui.snailRaceSnail.value;
        const result = rules.setSnailNickname(state, snailId, ui.snailRaceNickname.value);
        if (!result.ok) {
            snailRaceUiMessage = result.code === 'name-too-long'
                ? `El mote admite hasta ${rules.MAX_SNAIL_NICKNAME_LENGTH} caracteres.`
                : 'Usa un mote con letras, números, espacios, guiones o apóstrofos.';
            playAudio('error');
        } else {
            snailRaceUiMessage = `El caracol ahora se llama «${result.name}».`;
            saveGame();
        }
        renderSnailRacePanel();
    }

    function handleSnailRaceSponsorship() {
        const result = rules.sponsorSnailRace(state, ui.snailRaceSponsorItem.value, data.crops);
        if (!result.ok) {
            snailRaceUiMessage = result.code === 'not-enough-items'
                ? 'Ya no queda ese producto para patrocinar.'
                : result.code === 'sponsorship-pending'
                    ? 'Ya hay un patrocinio reservado para la próxima carrera.'
                    : 'No se pudo patrocinar al caracol.';
        } else {
            snailRaceUiMessage = `${result.snail.name} recibió ${result.item.name}: ` +
                `+${result.bonus.toString().replace('.', ',')} pasos en su próxima carrera.`;
            updateHud();
            saveGame();
        }
        renderSnailRacePanel();
    }

    function handlePrepareSnailRace() {
        const snailSelection = rules.selectSnailForRace(state, ui.snailRaceSnail.value);
        const eventSelection = rules.selectSnailRaceEvent(state, ui.snailRaceEvent.value);
        const result = !snailSelection.ok ? snailSelection : !eventSelection.ok ? eventSelection :
            rules.prepareSnailRace(state, ui.snailRaceEvent.value);
        if (!result.ok) {
            snailRaceUiMessage = result.code === 'already-completed'
                ? 'Este circuito ya entregó su premio. Elige otro para competir.'
                : 'No se pudo preparar la carrera.';
        } else {
            snailRaceUiMessage = `¡${result.snail.name} está en la línea de salida de ${result.event.name}! Pulsa Espacio o «Acelerar».`;
            saveGame();
        }
        renderSnailRacePanel();
    }

    function handleSnailRaceAdvance() {
        const result = rules.advanceSnailRace(state);
        if (!result.ok) {
            snailRaceUiMessage = 'Prepara un circuito antes de acelerar.';
            renderSnailRacePanel();
            return;
        }
        if (result.code === 'racing') {
            snailRaceUiMessage = `Turno ${result.race.turn}: tu caracol lleva ${result.race.playerDistance} de ` +
                `${SNAIL_RACE_EVENTS.find((event) => event.id === result.race.eventId).distance} pasos.`;
        } else {
            const place = ['1.º', '2.º', '3.º'][result.result.place - 1];
            const event = SNAIL_RACE_EVENTS.find((item) => item.id === result.result.eventId);
            const snail = rules.getSnailRaceProgress(state).snails.find((item) => item.id === result.result.snailId);
            snailRaceUiMessage = `${snail.name} terminó ${place} en ${event.name}: ${result.result.points} puntos de liga · ` +
                `${result.result.reward} monedas de premio.` +
                (result.unlockedShells.length > 0
                    ? ` Nuevo diseño desbloqueado: ${result.unlockedShells.map((shell) => shell.name).join(', ')}.`
                    : '');
            playAudio('reward');
            updateHud();
        }
        saveGame();
        renderSnailRacePanel();
    }

    function renderMuseumPanel() {
        const progress = rules.getMuseumProgress(state, data.crops);
        ui.museumSummary.textContent = `Vitrinas completadas: ${progress.donated}/${progress.total}. Dona un producto de cada clase para completar la colección.`;
        ui.museumList.replaceChildren();
        const categories = [
            ['crop', 'Cultivos'],
            ['fish', 'Peces'],
            ['dish', 'Platos'],
            ['special', 'Productos especiales']
        ];
        for (const [categoryId, categoryName] of categories) {
            const products = progress.products.filter((item) => item.category === categoryId);
            const displayCase = document.createElement('section');
            displayCase.className = 'museum-case';
            const heading = document.createElement('h3');
            heading.textContent = categoryName;
            const items = document.createElement('div');
            items.className = 'museum-items';
            for (const item of products) {
                const row = document.createElement('div');
                row.className = `museum-item${item.donated ? ' donated' : ''}`;
                const details = document.createElement('span');
                details.textContent = `${item.name} · En mochila: ${item.inventoryCount}`;
                row.append(details);
                if (item.donated) {
                    const status = document.createElement('strong');
                    status.textContent = 'Donado';
                    row.append(status);
                } else {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.textContent = 'Donar';
                    button.disabled = item.inventoryCount < 1;
                    button.addEventListener('click', () => handleMuseumDonation(item.id));
                    row.append(button);
                }
                items.append(row);
            }
            displayCase.append(heading, items);
            ui.museumList.append(displayCase);
        }
    }

    function handleMuseumDonation(itemId) {
        const result = rules.donateMuseumProduct(state, itemId, data.crops);
        if (!result.ok) {
            ui.museumMessage.textContent = result.code === 'not-enough-items'
                ? 'Necesitas llevar ese producto en la mochila para donarlo.'
                : result.code === 'already-donated'
                    ? 'Ese producto ya tiene un lugar en la colección.'
                    : 'Acércate a la entrada del museo para donar.';
            renderMuseumPanel();
            return;
        }
        ui.museumMessage.textContent = `Donaste ${result.item.name}. La colección lleva ${result.donated}/${result.total} productos.`;
        playAudio('reward');
        updateHud();
        saveGame();
        renderMuseumPanel();
    }

    function openMuseumPanel() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (state.location !== 'village' || distanceTo(PRODUCT_MUSEUM_DOOR.x, PRODUCT_MUSEUM_DOOR.y) >= 58 ||
            dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen || sharedMealOpen ||
            barterOpen || seasonalFairOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || pocketMapOpen || controlsPanelOpen || !ui.savePanel.hidden) {
            return;
        }
        museumOpen = true;
        keys.clear();
        ui.museumMessage.textContent = '';
        renderMuseumPanel();
        ui.museumPanel.hidden = false;
        ui.museumCloseButton.focus();
    }

    function closeMuseumPanel() {
        museumOpen = false;
        keys.clear();
        ui.museumPanel.hidden = true;
        canvas.focus();
        setPrompt();
    }

    function renderSeasonalFairPanel() {
        const progress = rules.getSeasonalFairProgress(state, data.crops);
        ui.seasonalFairSummary.textContent = `Día ${progress.calendarDay} de 28 · La feria vuelve los días 7, 14, 21 y 28. Puedes participar una vez en cada actividad.`;
        ui.seasonalFairActivities.replaceChildren();

        for (const activity of progress.activities) {
            const section = document.createElement('section');
            section.className = 'seasonal-fair-activity';
            const heading = document.createElement('h3');
            heading.textContent = activity.name;
            const description = document.createElement('p');
            description.textContent = activity.description;
            const items = document.createElement('div');
            items.className = 'seasonal-fair-items';
            section.append(heading, description, items);

            if (activity.claimed) {
                const completed = document.createElement('p');
                completed.className = 'seasonal-fair-item-empty';
                completed.textContent = 'Actividad completada. Vuelve a la próxima feria.';
                items.append(completed);
            } else {
                const products = activity.products.filter((item) => item.inventoryCount > 0);
                if (products.length === 0) {
                    const empty = document.createElement('p');
                    empty.className = 'seasonal-fair-item-empty';
                    empty.textContent = activity.id === 'harvest'
                        ? 'No tienes cultivos para presentar.'
                        : 'No tienes platos preparados para compartir.';
                    items.append(empty);
                }

                for (const product of products) {
                    const row = document.createElement('article');
                    row.className = 'recipe-card';
                    const details = document.createElement('div');
                    details.className = 'recipe-details';
                    const name = document.createElement('h3');
                    name.textContent = product.name;
                    const quantity = document.createElement('p');
                    quantity.textContent = `En mochila: ${product.inventoryCount} · Premio: ${product.reward} monedas`;
                    details.append(name, quantity);
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'recipe-cook-button';
                    button.textContent = activity.id === 'harvest' ? 'Presentar cosecha' : 'Presentar plato';
                    button.setAttribute('aria-label', `${button.textContent}: ${product.name}`);
                    button.addEventListener('click', () => handleSeasonalFairEntry(activity.id, product.id));
                    row.append(details, button);
                    items.append(row);
                }
            }
            ui.seasonalFairActivities.append(section);
        }
    }

    function handleSeasonalFairEntry(activityId, itemId) {
        const result = rules.submitSeasonalFairEntry(state, activityId, itemId, data.crops);
        if (!result.ok) {
            const messages = {
                'not-fair-day': 'La feria ya terminó; vuelve en la próxima fecha.',
                'wrong-location': 'La feria solo se celebra en Villa Semilla.',
                'too-far': 'Acércate al puesto de la feria para participar.',
                'invalid-activity': 'Esa actividad no está disponible.',
                'invalid-item': 'Ese producto no se puede presentar en esta actividad.',
                'already-participated': 'Ya participaste en esta actividad durante la feria de hoy.',
                'not-enough-items': 'Necesitas llevar ese producto en la mochila.'
            };
            ui.seasonalFairMessage.textContent = messages[result.code] || 'No se pudo completar la actividad.';
            renderSeasonalFairPanel();
            return;
        }
        ui.seasonalFairMessage.textContent = `${result.activity.name}: presentaste ${result.item.name} y ganaste ${result.reward} monedas.`;
        playAudio('reward');
        updateHud();
        saveGame();
        renderSeasonalFairPanel();
    }

    function openSeasonalFairPanel() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (state.location !== 'village' || !rules.isSeasonalFairDay(state.day) ||
            distanceTo(SEASONAL_FAIR_STALL.centerX, SEASONAL_FAIR_STALL.centerY) >= SEASONAL_FAIR_STALL.interactionRadius ||
            dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen || sharedMealOpen ||
            museumOpen || barterOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || pocketMapOpen || controlsPanelOpen ||
            !ui.savePanel.hidden) {
            return;
        }
        seasonalFairOpen = true;
        playAudio('menu');
        keys.clear();
        ui.seasonalFairMessage.textContent = '';
        renderSeasonalFairPanel();
        ui.seasonalFairPanel.hidden = false;
        ui.seasonalFairCloseButton.focus();
    }

    function closeSeasonalFairPanel() {
        seasonalFairOpen = false;
        keys.clear();
        ui.seasonalFairPanel.hidden = true;
        canvas.focus();
        setPrompt();
    }

    function renderSharedMealMenu() {
        const pending = state.sharedMeal;
        const npc = pending ? findNpcData(pending.npcId) : null;
        const recipe = pending && COOKING_RECIPES.find((item) => item.id === pending.recipeId);
        ui.sharedMealSummary.textContent = pending
            ? `${recipe ? recipe.name : 'El plato'} está en la mesa; ${npc ? npc.name.es : 'un vecino'} ${pending.phase === 'approaching' ? 'se acerca' : 'lo está probando'}.`
            : 'Elige un plato cocinado; el vecino más cercano de la plaza vendrá a probarlo.';
        ui.sharedMealList.replaceChildren();

        for (const mealRecipe of COOKING_RECIPES.filter((item) => item.product.sellable !== false)) {
            const count = state.inventory[mealRecipe.product.id] || 0;
            const card = document.createElement('article');
            card.className = 'recipe-card';
            const details = document.createElement('div');
            details.className = 'recipe-details';
            const title = document.createElement('h3');
            title.textContent = mealRecipe.name;
            const reaction = document.createElement('p');
            reaction.textContent = `Reacción: ${mealRecipe.sharedReaction}`;
            const quantity = document.createElement('p');
            quantity.textContent = `En la mochila: ${count}`;
            details.append(title, reaction, quantity);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'recipe-cook-button';
            button.textContent = 'Compartir';
            button.disabled = count < 1 || Boolean(pending);
            button.addEventListener('click', () => {
                const result = rules.placeSharedMeal(state, mealRecipe.id, rules.getNpcLayout(state.hour));
                if (result.ok) {
                    playAudio('reward');
                    const npc = findNpcData(result.npc.id);
                    closeSharedMealMenu();
                    showToast(`${npc ? npc.name.es : 'Tu vecino'} se acerca a la mesa para probar ${mealRecipe.name.toLowerCase()}.`);
                    updateHud();
                    saveGame();
                    return;
                }
                ui.sharedMealMessage.textContent = result.code === 'no-neighbor'
                    ? 'Ahora no hay ningún vecino cerca de la mesa.'
                    : result.code === 'not-enough-meals'
                        ? 'No tienes ese plato en la mochila.'
                        : 'No se pudo dejar el plato en la mesa.';
                renderSharedMealMenu();
            });
            card.append(details, button);
            ui.sharedMealList.append(card);
        }
    }

    function openSharedMealMenu() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (state.location !== 'village' || dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen ||
            decorationPlacementMode || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen || storageChestOpen || fishPondOpen ||
            seasonalFairOpen || sharedMealOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        sharedMealOpen = true;
        playAudio('menu');
        keys.clear();
        ui.sharedMealMessage.textContent = '';
        renderSharedMealMenu();
        ui.sharedMealPanel.hidden = false;
        ui.sharedMealCloseButton.focus();
    }

    function closeSharedMealMenu() {
        sharedMealOpen = false;
        keys.clear();
        ui.sharedMealPanel.hidden = true;
        canvas.focus();
    }

    function getBarterItemName(itemId) {
        const crop = data.crops.find((item) => item.seed.id === itemId || item.product.id === itemId);
        if (crop) {
            return crop.seed.id === itemId ? crop.seed.name : crop.product.name;
        }
        const fish = FISH_DEFINITIONS.find((item) => item.id === itemId);
        if (fish) {
            return fish.name;
        }
        const recipe = COOKING_RECIPES.find((item) => item.product.id === itemId);
        return recipe ? recipe.product.name : itemId.replace(/[_-]+/g, ' ');
    }

    function renderBarterMenu() {
        const offer = rules.getDailyBarterOffer(state.day);
        const seller = findNpcData(offer.sellerId);
        const requiredName = getBarterItemName(offer.requestedItemId);
        const rewardName = getBarterItemName(offer.rewardItemId);
        const available = state.inventory[offer.requestedItemId] || 0;
        const alreadyTraded = state.barterCompletedDay === state.day;
        const open = state.hour >= 12 && state.hour < 18;
        const hasSpace = rules.hasInventorySpace(state, offer.rewardItemId);
        const occupiedSlots = rules.getInventorySlotCount(state);
        ui.barterSummary.textContent = alreadyTraded
            ? `Día ${state.day}: ya completaste el trueque de hoy.`
            : `${seller ? seller.name.es : 'Un vecino'} ofrece ${offer.family} hoy. El puesto abre de 12:00 a 18:00. ` +
                `Mochila: ${occupiedSlots}/${rules.MAX_INVENTORY_SLOTS} espacios.`;
        ui.barterList.replaceChildren();
        ui.barterHistory.replaceChildren();

        const card = document.createElement('div');
        card.className = 'recipe-card';
        const details = document.createElement('div');
        details.className = 'recipe-details';
        const title = document.createElement('h3');
        title.textContent = `${requiredName} ×${offer.requestedQuantity}`;
        const note = document.createElement('p');
        note.textContent = `Entregas ${requiredName} y recibes ${rewardName} ×${offer.rewardQuantity}. ` +
            `En la mochila tienes ${available}; ${hasSpace ? 'hay espacio para la semilla.' : 'libera un espacio para la semilla.'}`;
        details.append(title, note);

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'recipe-cook-button';
        button.textContent = 'Intercambiar';
        button.disabled = !open || alreadyTraded || available < offer.requestedQuantity || !hasSpace;
        button.addEventListener('click', () => {
            const result = rules.completeVillageBarter(state, offer.requestedItemId);
            if (!result.ok) {
                ui.barterMessage.textContent = result.code === 'already-traded'
                    ? 'Ya completaste el trueque de hoy.'
                    : result.code === 'closed'
                        ? 'El puesto abre por la tarde, de 12:00 a 18:00.'
                        : result.code === 'inventory-full'
                            ? 'Libera un espacio de la mochila para recibir la semilla.'
                            : 'No tienes la cosecha que pide el vecino.';
                renderBarterMenu();
                return;
            }
            closeBarterMenu();
            playAudio('reward');
            updateHud();
            saveGame();
            showToast(`Intercambiaste ${requiredName.toLowerCase()} por ${rewardName.toLowerCase()}.`);
        });
        card.append(details, button);
        ui.barterList.append(card);

        const history = (Array.isArray(state.barterHistory) ? state.barterHistory : []).slice(-5).reverse();
        if (history.length === 0) {
            const emptyHistory = document.createElement('p');
            emptyHistory.textContent = 'Todavía no has hecho intercambios.';
            ui.barterHistory.append(emptyHistory);
            return;
        }
        for (const entry of history) {
            const historyEntry = document.createElement('p');
            const historySeller = findNpcData(entry.sellerId);
            historyEntry.textContent = `Día ${entry.day}: ${historySeller ? historySeller.name.es : 'Vecino'} ` +
                `recibió ${getBarterItemName(entry.requestedItemId)} ×${entry.requestedQuantity} y entregó ` +
                `${getBarterItemName(entry.rewardItemId)} ×${entry.rewardQuantity}.`;
            ui.barterHistory.append(historyEntry);
        }
    }

    function openBarterMenu() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (state.location !== 'village' || dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen ||
            decorationPlacementMode || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen ||
            sharedMealOpen || storageChestOpen || fishPondOpen || barterOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        barterOpen = true;
        playAudio('menu');
        keys.clear();
        ui.barterMessage.textContent = '';
        renderBarterMenu();
        ui.barterPanel.hidden = false;
        ui.barterCloseButton.focus();
    }

    function closeBarterMenu() {
        barterOpen = false;
        keys.clear();
        ui.barterPanel.hidden = true;
        canvas.focus();
    }

    function renderHarvestShowcasePanel() {
        const progress = rules.getHarvestShowcaseProgress(state, data.crops);
        ui.harvestShowcaseList.replaceChildren();
        if (progress.item) {
            ui.harvestShowcaseSummary.textContent = progress.ready
                ? `${progress.item.name} recibió ${progress.tipAmount} monedas de propina. Recógelas para preparar una nueva exhibición.`
                : `${progress.item.name} está en la vitrina. ${progress.visitors.length} vecinos han pasado; propina estimada: ${progress.estimatedTip} monedas.`;
            const card = document.createElement('article');
            card.className = 'recipe-card';
            const details = document.createElement('div');
            details.className = 'recipe-details';
            const title = document.createElement('h3');
            title.textContent = progress.item.name;
            details.append(title);
            for (const visitor of progress.visitors) {
                const npc = findNpcData(visitor.npcId);
                const comment = document.createElement('p');
                comment.className = 'harvest-showcase-visitor';
                const likedComment = progress.item.category === 'crop' ? '«¡Qué buena cosecha!»' : '«¡Qué rico plato!»';
                const otherComment = progress.item.category === 'crop' ? '«¡Qué cultivo tan curioso!»' : '«¡Qué plato tan curioso!»';
                comment.textContent = `${npc ? npc.name.es : visitor.npcId}: ${visitor.likes ? likedComment : otherComment}`;
                details.append(comment);
            }
            const reward = document.createElement('p');
            reward.className = 'harvest-showcase-reward';
            reward.textContent = progress.ready
                ? `Lista para recoger · ${progress.tipAmount} monedas`
                : 'Las propinas se podrán recoger mañana.';
            details.append(reward);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'recipe-cook-button';
            button.textContent = progress.ready ? 'Recoger propinas' : 'En exhibición';
            button.disabled = !progress.canCollect;
            button.addEventListener('click', () => {
                const result = rules.collectHarvestShowcaseTip(state);
                if (!result.ok) {
                    ui.harvestShowcaseMessage.textContent = result.code === 'not-ready'
                        ? 'Las propinas estarán listas mañana.'
                        : 'Acércate a la vitrina para recoger las propinas.';
                    return;
                }
                playAudio('reward');
                ui.harvestShowcaseMessage.textContent = `Recogiste ${result.reward} monedas.`;
                updateHud();
                saveGame();
                renderHarvestShowcasePanel();
            });
            card.append(details, button);
            ui.harvestShowcaseList.append(card);
            return;
        }

        ui.harvestShowcaseSummary.textContent = 'Elige un cultivo o un plato cocinado de la mochila. Los vecinos dejarán propinas según sus gustos.';
        for (const item of rules.getHarvestShowcaseItems(data.crops)) {
            const count = state.inventory[item.id] || 0;
            const card = document.createElement('article');
            card.className = 'recipe-card';
            const details = document.createElement('div');
            details.className = 'recipe-details';
            const title = document.createElement('h3');
            title.textContent = item.name;
            const quantity = document.createElement('p');
            quantity.textContent = `${item.category === 'crop' ? 'Cultivo' : 'Plato'} · En la mochila: ${count}`;
            details.append(title, quantity);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'recipe-cook-button';
            button.textContent = 'Exhibir';
            button.disabled = count < 1;
            button.addEventListener('click', () => {
                const result = rules.placeHarvestShowcase(state, item.id, data.crops);
                if (!result.ok) {
                    const messages = {
                        'not-enough-items': 'Necesitas llevar ese producto en la mochila.',
                        'display-occupied': 'La vitrina ya está ocupada.',
                        'invalid-item': 'Solo se pueden exhibir cultivos y platos cocinados.'
                    };
                    ui.harvestShowcaseMessage.textContent = messages[result.code] || 'No se pudo exhibir el producto.';
                    renderHarvestShowcasePanel();
                    return;
                }
                playAudio('reward');
                ui.harvestShowcaseMessage.textContent = `Exhibiste ${result.item.name}.`;
                updateHud();
                saveGame();
                renderHarvestShowcasePanel();
            });
            card.append(details, button);
            ui.harvestShowcaseList.append(card);
        }
    }

    function openHarvestShowcasePanel() {
        if (state.location !== 'village' ||
            distanceTo(VILLAGE_HARVEST_SHOWCASE.centerX, VILLAGE_HARVEST_SHOWCASE.centerY) >= VILLAGE_HARVEST_SHOWCASE.interactionRadius ||
            dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen || sharedMealOpen ||
            museumOpen || seasonalFairOpen || barterOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || pocketMapOpen ||
            controlsPanelOpen || !ui.savePanel.hidden) {
            return;
        }
        harvestShowcaseOpen = true;
        playAudio('menu');
        keys.clear();
        ui.harvestShowcaseMessage.textContent = '';
        renderHarvestShowcasePanel();
        ui.harvestShowcasePanel.hidden = false;
        ui.harvestShowcaseCloseButton.focus();
    }

    function closeHarvestShowcasePanel() {
        harvestShowcaseOpen = false;
        keys.clear();
        ui.harvestShowcasePanel.hidden = true;
        canvas.focus();
        setPrompt();
    }

    function renderGiftMenu() {
        const npc = findNpcData(giftMenuNpcId);
        if (!npc) {
            return;
        }

        const birthday = rules.isNpcBirthday(npc.id, state.day);
        const alreadyGifted = state.friendshipGiftedDay[npc.id] === state.day;
        const friendship = state.friendship[npc.id] || 0;
        const rumor = rules.getDailyRumors(state, data.crops);
        const request = rumor.request;
        const requestedItem = request && rules.getGiftItems(data.crops).find((item) => item.id === request.itemId);
        const fulfillsRumor = !rumor.completed && request && request.npcId === npc.id;
        ui.giftTitle.textContent = `Regalo para ${npc.name.es}`;
        ui.giftSummary.textContent = alreadyGifted
            ? 'Ya recibió un regalo hoy.'
            : friendship >= rules.MAX_FRIENDSHIP
                ? 'Tu amistad ya llegó al máximo; guarda tus productos.'
                : birthday
                    ? '¡Hoy es su cumpleaños! El regalo dará el doble de amistad.'
                    : `Amistad actual: ${friendship}/${rules.MAX_FRIENDSHIP}. Puedes regalarle un producto una vez al día.`;
        const basketDelivery = state.fruitBasketDeliveries[npc.id];
        if (basketDelivery) {
            const favoriteFruit = FRUIT_BASKET_FRUIT_NAMES[basketDelivery.favoriteFruit];
            ui.giftSummary.textContent += ` Ya descubriste que prefiere la ${favoriteFruit}.`;
        }
        if (fulfillsRumor && requestedItem && !alreadyGifted && friendship < rules.MAX_FRIENDSHIP) {
            ui.giftSummary.textContent += ` Petición de la pizarra: ${requestedItem.name.toLowerCase()} da +1 amistad adicional.`;
        }
        const basketIngredients = Object.entries(FRUIT_BASKET_RECIPE.ingredients);
        const basketIngredientCounts = basketIngredients.map(([itemId, quantity]) => {
            const count = Number.isInteger(state.inventory[itemId]) ? state.inventory[itemId] : 0;
            return `${quantity} ${FRUIT_BASKET_FRUIT_NAMES[itemId]} (tienes ${count})`;
        });
        ui.giftBasketRecipe.textContent = `Receta de la cesta: ${basketIngredientCounts.join(', ')}.`;
        ui.giftCraftBasketButton.disabled = !basketIngredients.every(([itemId, quantity]) =>
            Number.isInteger(state.inventory[itemId]) && state.inventory[itemId] >= quantity);
        ui.giftList.replaceChildren();

        for (const item of rules.getGiftItems(data.crops)) {
            const count = state.inventory[item.id] || 0;
            const basketAlreadyDelivered = item.id === FRUIT_BASKET_RECIPE.product.id && Boolean(basketDelivery);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'gift-choice';
            button.disabled = count < 1 || alreadyGifted || friendship >= rules.MAX_FRIENDSHIP || basketAlreadyDelivered;
            const fulfillsThisRumor = fulfillsRumor && item.id === request.itemId;
            button.textContent = `${item.name} · ×${count}${fulfillsThisRumor ? ' · Pedido' : ''}`;
            button.setAttribute('aria-label', `Regalar ${item.name}, tienes ${count}`);
            button.addEventListener('click', () => {
                const result = rules.giveGift(state, npc.id, item.id, data.crops);
                if (result.ok) {
                    playAudio('reward');
                    let message;
                    if (item.id === FRUIT_BASKET_RECIPE.product.id) {
                        message = `${npc.name.es}: «${result.reaction}» Ganó ${result.gained} de amistad.`;
                    } else if (result.rumorBonus) {
                        message = `¡Petición cumplida! ${npc.name.es} ganó ${result.gained} de amistad, incluida la bonificación.`;
                    } else if (result.birthday) {
                        message = `¡Regalo de cumpleaños! ${npc.name.es} ganó ${result.gained} de amistad.`;
                    } else {
                        message = `${npc.name.es} recibió ${item.name.toLowerCase()} y ganó ${result.gained} de amistad.`;
                    }
                    showToast(message);
                    updateHud();
                    saveGame();
                } else if (result.code === 'already-gifted') {
                    showToast('Este vecino ya recibió un regalo hoy.');
                } else if (result.code === 'already-delivered') {
                    showToast(`${npc.name.es} ya recibió una cesta y su recompensa.`);
                } else if (result.code === 'maxed') {
                    showToast('La amistad ya está al máximo; conservas el producto.');
                } else {
                    showToast('No tienes ese producto para regalar.');
                }
                renderGiftMenu();
            });
            ui.giftList.append(button);
        }
    }

    function craftFruitBasketFromMenu() {
        const result = rules.craftFruitBasket(state);
        if (!result.ok) {
            const missing = (result.missing || []).map((itemId) => FRUIT_BASKET_FRUIT_NAMES[itemId] || itemId);
            showToast(missing.length ? `Te falta: ${missing.join(', ')}.` : 'No se pudo preparar la cesta.');
            return;
        }

        playAudio('reward');
        showToast('Preparaste una cesta con una manzana, una pera y una cereza.');
        updateHud();
        saveGame();
        renderGiftMenu();
    }

    function openGiftMenu() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            ordersOpen || rumorBoardOpen || almanacOpen || achievementOpen || creatureAlbumOpen || fishGuideOpen || cookingOpen || sharedMealOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        let target = findInteractionTarget();
        if (target && target.type === 'shared-meal-table') {
            const nearbyNpc = findNearbyNpc(
                getCurrentNpcLayout(), state.location, state.player.x + 16, state.player.y + 24
            );
            if (nearbyNpc) {
                target = { type: 'npc', id: nearbyNpc.id };
            }
        }
        if (!target || target.type !== 'npc' || !Object.hasOwn(NPC_BIRTHDAYS, target.id)) {
            showToast('Acércate a uno de los 14 vecinos para ofrecerle un regalo.');
            return;
        }

        giftMenuNpcId = target.id;
        giftMenuOpen = true;
        playAudio('menu');
        keys.clear();
        renderGiftMenu();
        ui.giftPanel.hidden = false;
        ui.giftCloseButton.focus();
    }

    function closeGiftMenu() {
        giftMenuOpen = false;
        giftMenuNpcId = null;
        keys.clear();
        ui.giftPanel.hidden = true;
        canvas.focus();
    }

    function renderSeedMenu() {
        ui.seedMenuList.replaceChildren();
        const plansById = new Map(rules.getSowingPlan(state, data.crops).map((plan) => [plan.cropId, plan]));
        for (const crop of data.crops) {
            const plan = plansById.get(crop.id);
            if (!plan) {
                continue;
            }
            const count = state.inventory[crop.seed.id] || 0;
            const usableHere = !plan.greenhouseOnly || (plan.greenhouseBuilt && state.location === 'greenhouse');
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'seed-choice';
            button.disabled = count < 1 || !usableHere;
            button.setAttribute('aria-pressed', String(crop.id === state.selectedSeed));

            const name = document.createElement('span');
            name.className = 'seed-choice-name';
            const title = document.createElement('strong');
            title.textContent = crop.name;
            const growth = document.createElement('small');
            growth.textContent = getSowingGrowthLabel(plan);
            const seasons = document.createElement('small');
            seasons.textContent = getCropSeasonLabel(crop);
            const seasonStatus = document.createElement('small');
            seasonStatus.textContent = getSowingSeasonLabel(plan);
            name.append(title, growth, seasons, seasonStatus);
            if (plan.greenhouseOnly) {
                const greenhouseAccess = document.createElement('small');
                greenhouseAccess.textContent = plan.greenhouseBuilt
                    ? 'Entra en el invernadero para plantarla.'
                    : 'Construye el invernadero para desbloquearla.';
                name.append(greenhouseAccess);
            }

            const amount = document.createElement('span');
            amount.className = 'seed-choice-count';
            amount.textContent = `× ${count}`;
            button.append(name, amount);
            button.setAttribute('aria-label', `${crop.name}, ${count} semillas. ${growth.textContent} ${seasonStatus.textContent}${crop.id === state.selectedSeed ? ' Semilla seleccionada.' : ''}`);
            button.addEventListener('click', () => {
                const result = rules.selectSeed(state, crop.id, cropsById);
                if (!result.ok) {
                    showToast(`No tienes semillas de ${crop.name.toLowerCase()}.`);
                    return;
                }
                updateHud();
                saveGame();
                closeSeedMenu();
                showToast(`Semilla seleccionada: ${crop.name.toLowerCase()}.`);
            });
            ui.seedMenuList.append(button);
        }
    }

    function openSeedMenu() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || fishGuideOpen || cookingOpen || storageChestOpen || fishPondOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        seedMenuOpen = true;
        playAudio('menu');
        keys.clear();
        renderSeedMenu();
        ui.seedMenu.hidden = false;
        ui.seedMenuCloseButton.focus();
    }

    function closeSeedMenu() {
        seedMenuOpen = false;
        keys.clear();
        ui.seedMenu.hidden = true;
        ui.seedMenuOpenButton.focus();
    }

    function formatSowingMargin(hours) {
        const absoluteHours = Math.ceil(Math.abs(hours));
        const days = Math.floor(absoluteHours / DAYLIGHT_GROWTH_HOURS);
        const remainingHours = absoluteHours % DAYLIGHT_GROWTH_HOURS;
        const parts = [];
        if (days > 0) {
            parts.push(`${days} d`);
        }
        if (remainingHours > 0 || parts.length === 0) {
            parts.push(`${remainingHours} h`);
        }
        return `${hours < 0 ? '−' : '+'}${parts.join(' ')}`;
    }

    function getSowingGrowthLabel(plan) {
        if (plan.fruitTree) {
            return `Maduración: ${plan.growthDays} ${plan.growthDays === 1 ? 'día' : 'días'} (${plan.growthHours} h).`;
        }
        return `Crecimiento: ${plan.growthHours} h · ${plan.growthDays} ${plan.growthDays === 1 ? 'día' : 'días'} completos aprox.`;
    }

    function getSowingSeasonLabel(plan) {
        if (plan.greenhouseOnly) {
            return plan.greenhouseBuilt
                ? 'Todo el año en el invernadero.'
                : 'Todo el año en el invernadero · pendiente de construir.';
        }
        if (!plan.inSeason) {
            const dayWord = plan.daysUntilNextSeason === 1 ? 'día' : 'días';
            return `Fuera de temporada · ${plan.nextSeasonName} en ${plan.daysUntilNextSeason} ${dayWord}.`;
        }
        const dayWord = plan.seasonDaysRemaining === 1 ? 'día' : 'días';
        const harvestStatus = plan.canMatureThisSeason ? 'llega a madurar' : 'no llega a madurar';
        return `${plan.currentSeasonName} · quedan ${plan.seasonDaysRemaining} ${dayWord} · margen ${formatSowingMargin(plan.marginHours)} (${harvestStatus}).`;
    }

    function renderDecorationMenu() {
        ui.decorationMenuList.replaceChildren();
        const inHouse = state.location === 'house';
        const choices = inHouse ? HOUSE_FURNITURE_DEFINITIONS : PLACEABLE_DECORATION_DEFINITIONS;
        const selectedId = inHouse ? state.selectedFurnitureId : state.selectedDecorationId;
        for (const decoration of choices) {
            const count = state.inventory[decoration.inventoryId] || 0;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'decoration-choice';
            button.disabled = count < 1;
            button.setAttribute('aria-pressed', String(decoration.id === selectedId));
            button.setAttribute('aria-label', `${decoration.name}, ${count} disponibles`);

            const name = document.createElement('span');
            name.className = 'seed-choice-name';
            const title = document.createElement('strong');
            title.textContent = decoration.name;
            const detail = document.createElement('small');
            detail.textContent = decoration.id === selectedId ? 'Seleccionada para colocar' : 'Lista para colocar';
            name.append(title, detail);

            const amount = document.createElement('span');
            amount.className = 'seed-choice-count';
            amount.textContent = `× ${count}`;
            button.append(name, amount);
            button.addEventListener('click', () => {
                const result = inHouse
                    ? rules.selectHouseFurniture(state, decoration.id)
                    : rules.selectDecoration(state, decoration.id);
                if (!result.ok) {
                    showToast(`No tienes ${decoration.name.toLowerCase()}.`);
                    return;
                }
                decorationPlacementMode = true;
                playAudio('confirm');
                updateHud();
                saveGame();
                closeDecorationMenu();
                showToast(`Seleccionaste ${decoration.name.toLowerCase()}. Pulsa E para colocar${inHouse ? 'lo' : 'la'}.`);
            });
            ui.decorationMenuList.append(button);
        }
        renderDyeWorkshop();
    }

    function renderDyeWorkshop() {
        const selectedIndex = Number(ui.dyeTarget.value);
        ui.dyeTarget.replaceChildren();
        if (state.decorations.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Coloca primero una decoración';
            ui.dyeTarget.append(option);
        } else {
            state.decorations.forEach((decoration, index) => {
                const definition = PLACEABLE_DECORATION_DEFINITIONS.find((item) => item.id === decoration.id);
                const dye = DYE_RECIPE_DEFINITIONS.find((item) => item.id === decoration.tintId);
                const option = document.createElement('option');
                option.value = String(index);
                option.textContent = `${definition ? definition.name : decoration.id} · (${decoration.x}, ${decoration.y})${dye ? ` · ${dye.name}` : ''}`;
                ui.dyeTarget.append(option);
            });
            ui.dyeTarget.value = String(Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < state.decorations.length
                ? selectedIndex
                : 0);
        }

        const targetIndex = ui.dyeTarget.value === '' ? -1 : Number(ui.dyeTarget.value);
        const target = state.decorations[targetIndex];
        ui.dyeRecipeList.replaceChildren();
        for (const recipe of DYE_RECIPE_DEFINITIONS) {
            const row = document.createElement('div');
            row.className = 'recipe-card dye-recipe-card';
            const details = document.createElement('div');
            details.className = 'recipe-details';
            const title = document.createElement('h3');
            title.textContent = recipe.name;
            const materials = Object.entries(recipe.ingredients).map(([itemId, quantity]) => {
                const item = WILD_RESOURCE_DEFINITIONS.find((resource) => resource.id === itemId);
                return `${item ? item.name : itemId} ${state.inventory[itemId] || 0}/${quantity}`;
            }).join(' · ');
            const note = document.createElement('p');
            note.textContent = `${materials} · Disponibles: ${state.inventory[recipe.inventoryId] || 0}`;
            details.append(title, note);
            const swatch = document.createElement('span');
            swatch.className = 'dye-swatch';
            swatch.style.backgroundColor = recipe.color;
            swatch.setAttribute('aria-label', recipe.name);
            const actions = document.createElement('div');
            actions.className = 'dye-actions';
            const craftButton = document.createElement('button');
            craftButton.type = 'button';
            craftButton.className = 'recipe-cook-button';
            craftButton.textContent = 'Fabricar';
            craftButton.disabled = Object.entries(recipe.ingredients).some(([itemId, quantity]) =>
                (state.inventory[itemId] || 0) < quantity);
            craftButton.addEventListener('click', () => {
                const result = rules.craftNaturalDye(state, recipe.id);
                if (!result.ok) {
                    playAudio('error');
                    showToast('No tienes los recursos necesarios para fabricar este tinte.');
                    return;
                }
                playAudio('plant');
                updateHud();
                saveGame();
                renderDecorationMenu();
                showToast(`Fabricaste ${recipe.name.toLowerCase()}.`);
            });
            const applyButton = document.createElement('button');
            applyButton.type = 'button';
            applyButton.className = 'recipe-cook-button';
            applyButton.textContent = 'Aplicar';
            applyButton.disabled = !target || (state.inventory[recipe.inventoryId] || 0) < 1 || target.tintId === recipe.id;
            applyButton.addEventListener('click', () => {
                const result = rules.applyNaturalDye(state, recipe.id, targetIndex);
                if (!result.ok) {
                    playAudio('error');
                    showToast(result.code === 'already-dyed'
                        ? 'La decoración ya tiene ese color.'
                        : 'Fabrica este tinte y coloca una decoración compatible antes de aplicarlo.');
                    return;
                }
                playAudio('reward');
                updateHud();
                saveGame();
                renderDecorationMenu();
                const definition = PLACEABLE_DECORATION_DEFINITIONS.find((item) => item.id === result.decoration.id);
                showToast(`Teñiste ${definition ? definition.name.toLowerCase() : 'la decoración'} con ${recipe.name.toLowerCase()}.`);
            });
            actions.append(craftButton, applyButton);
            row.append(details, swatch, actions);
            ui.dyeRecipeList.append(row);
        }
    }

    function openDecorationMenu() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (storageChestOpen || fishPondOpen) {
            return;
        }
        if (state.location !== 'farm' && state.location !== 'house') {
            showToast('Solo puedes decorar la granja o amueblar tu casa.');
            return;
        }
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || fishGuideOpen || cookingOpen || fishPondOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        decorationPlacementMode = false;
        decorationMenuOpen = true;
        const inHouse = state.location === 'house';
        ui.decorationMenuTitle.textContent = inHouse ? 'Amuebla tu casa' : 'Decora tu granja';
        ui.decorationMenuHelp.textContent = inHouse
            ? 'Selecciona un mueble y pulsa E para colocarlo delante de ti. Escape cancela.'
            : 'Selecciona una pieza y pulsa E para colocarla delante de ti. Escape cancela.';
        playAudio('menu');
        keys.clear();
        renderDecorationMenu();
        ui.decorationMenu.hidden = false;
        ui.decorationMenuCloseButton.focus();
    }

    function closeDecorationMenu() {
        decorationMenuOpen = false;
        keys.clear();
        ui.decorationMenu.hidden = true;
        canvas.focus();
    }

    function renderOutfitMenu() {
        ui.outfitMenuList.replaceChildren();
        for (const outfit of rules.getOutfitProgress(state)) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'outfit-choice';
            button.disabled = !outfit.unlocked;
            button.setAttribute('aria-pressed', String(outfit.selected));
            button.setAttribute('aria-label', `${outfit.name}, ${outfit.unlocked ? outfit.selected ? 'seleccionado' : 'disponible' : `bloqueado: ${outfit.unlockHint}`}`);

            const name = document.createElement('span');
            name.className = 'seed-choice-name';
            const title = document.createElement('strong');
            title.textContent = outfit.name;
            const detail = document.createElement('small');
            detail.textContent = outfit.unlocked
                ? outfit.selected ? 'Atuendo activo' : 'Disponible'
                : `Se desbloquea: ${outfit.unlockHint}`;
            name.append(title, detail);

            const swatch = document.createElement('span');
            swatch.className = 'outfit-swatch';
            swatch.style.backgroundColor = outfit.color || '#d6ad70';
            swatch.setAttribute('aria-hidden', 'true');
            button.append(name, swatch);
            button.addEventListener('click', () => {
                const result = rules.selectOutfit(state, outfit.id);
                if (!result.ok) {
                    showToast(result.code === 'locked' ? `Completa este hito: ${outfit.unlockHint}` : 'Ese atuendo no existe.');
                    return;
                }
                playAudio('confirm');
                saveGame();
                closeOutfitMenu();
                showToast(`Atuendo seleccionado: ${outfit.name.toLowerCase()}.`);
            });
            ui.outfitMenuList.append(button);
        }
    }

    function openOutfitMenu() {
        if (harvestShowcaseOpen) {
            return;
        }
        if (dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || decorationPlacementMode ||
            outfitMenuOpen || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || fishGuideOpen || cookingOpen || storageChestOpen || fishPondOpen || !ui.savePanel.hidden) {
            return;
        }
        outfitMenuOpen = true;
        playAudio('menu');
        keys.clear();
        renderOutfitMenu();
        ui.outfitMenu.hidden = false;
        ui.outfitMenuCloseButton.focus();
    }

    function closeOutfitMenu() {
        outfitMenuOpen = false;
        keys.clear();
        ui.outfitMenu.hidden = true;
        ui.outfitMenuOpenButton.focus();
    }

    function getDecorationPlacementPosition() {
        const x = Math.floor((state.player.x + WORLD.tile / 2) / WORLD.tile) * WORLD.tile;
        const y = Math.floor((state.player.y + WORLD.tile / 2) / WORLD.tile) * WORLD.tile;
        const direction = state.player.direction || 0;
        const stepX = direction === 1 ? -WORLD.tile : direction === 3 ? WORLD.tile : 0;
        const stepY = direction === 2 ? -WORLD.tile : direction === 0 ? WORLD.tile : 0;
        let nearestPosition;
        for (let distance = 2; distance <= 4; distance += 1) {
            const position = { x: x + stepX * distance, y: y + stepY * distance };
            if (distance === 2) {
                nearestPosition = position;
            }
            const available = state.location === 'house'
                ? rules.isHouseFurniturePositionAvailable(state, position)
                : rules.isDecorationPositionAvailable(state, position);
            if (available) {
                return position;
            }
        }
        return nearestPosition;
    }

    function getStonePathPlacementPosition() {
        const x = Math.floor((state.player.x + 16) / WORLD.tile) * WORLD.tile;
        const y = Math.floor((state.player.y + 24) / WORLD.tile) * WORLD.tile;
        const direction = state.player.direction || 0;
        const stepX = direction === 1 ? -WORLD.tile : direction === 3 ? WORLD.tile : 0;
        const stepY = direction === 2 ? -WORLD.tile : direction === 0 ? WORLD.tile : 0;
        return { x: x + stepX, y: y + stepY };
    }

    function renderWeeklyMarketOffers() {
        const market = rules.getWeeklyMarket(state.day, data.crops);
        ui.weeklyMarketList.replaceChildren();
        if (!market) {
            ui.weeklyMarketSummary.textContent = 'No hay ofertas disponibles esta semana.';
            return;
        }
        state.weeklyMarket = { week: market.week, productIds: [...market.productIds] };
        ui.weeklyMarketSummary.textContent = `Semana ${market.week} · días ${market.startDay}–${market.endDay} · +${rules.WEEKLY_MARKET_BONUS_PERCENT}% por unidad.`;
        for (const product of market.products) {
            const row = document.createElement('div');
            row.className = 'shop-item';
            const details = document.createElement('span');
            details.textContent = product.name;
            const note = document.createElement('small');
            const crop = data.crops.find((item) => item.product.id === product.id);
            if (crop) {
                const prices = HARVEST_QUALITIES.map((quality) => {
                    const visitorPrice = rules.getVisitorSalePrice(state, product, quality.id);
                    const salePrice = rules.getWeeklyMarketSalePrice(state, product, visitorPrice, data.crops);
                    return `${quality.name.toLowerCase()} ${salePrice}`;
                }).join(' · ');
                note.textContent = `+${rules.WEEKLY_MARKET_BONUS_PERCENT}% · ${prices} monedas/unidad`;
            } else {
                const salePrice = rules.getWeeklyMarketSalePrice(state, product, product.sell, data.crops);
                note.textContent = `+${rules.WEEKLY_MARKET_BONUS_PERCENT}% · ${salePrice} monedas/unidad`;
            }
            details.append(note);
            row.append(details);
            ui.weeklyMarketList.append(row);
        }
    }

    function renderShop() {
        renderWeeklyMarketOffers();
        ui.shopList.replaceChildren();
        const reputation = rules.getCommercialReputation(state.commercialSales);
        const nextTier = reputation.nextAt
            ? ` · ${reputation.nextAt - reputation.sales} para nivel ${reputation.level + 1}`
            : ' · Nivel máximo';
        ui.commercialReputation.textContent = `Reputación ${reputation.level}/3 · +${reputation.bonusPercent}% por venta · ${reputation.sales} productos vendidos${nextTier}`;
        const monument = rules.getFarmMonumentProgress(state);
        ui.farmMonumentSummary.textContent = `Monumento ${monument.stage}/${monument.maxStage} · ${monument.bonusPercent}% de descuento en semillas`;
        for (const crop of rules.getSeedShopCrops(state, data.crops)) {
            if (crop.greenhouseOnly && !state.greenhouseBuilt) {
                continue;
            }
            const row = document.createElement('div');
            row.className = 'shop-item';
            const details = document.createElement('span');
            details.textContent = crop.name;
            const note = document.createElement('small');
            const marketQuote = rules.getCropMarketQuote(state, crop);
            const trendArrow = marketQuote.trend === 'down' ? '↓' : marketQuote.trend === 'up' ? '↑' : '→';
            const qualityPrices = HARVEST_QUALITIES.map((quality) =>
                `${quality.name.toLowerCase()} ${rules.getHarvestQualityPrice(crop.product, quality.id, marketQuote.pricePercent)}`
            ).join(' · ');
            const visitorBonusPercent = rules.getVisitorBonusPercent(state, crop.product.id);
            const visitorNote = visitorBonusPercent > 0 ? ` · visitante especial +${visitorBonusPercent}% hoy` : '';
            note.textContent = crop.meliferaFlower
                ? `${getCropSeasonLabel(crop)} · semilla base ${crop.seed.buy} · al florecer: +${crop.honeyBonus} miel por ciclo cercano`
                : `${getCropSeasonLabel(crop)} · semilla base ${crop.seed.buy} · mercado ${trendArrow} ${marketQuote.pricePercent}% · venta ${qualityPrices} monedas${visitorNote}`;
            details.append(note);
            const favorite = state.favoriteSeeds.includes(crop.id);
            if (favorite) {
                const favoriteLabel = document.createElement('small');
                favoriteLabel.className = 'seed-favorite-label';
                favoriteLabel.textContent = '★ Favorita';
                details.append(favoriteLabel);
            }
            const actions = document.createElement('div');
            actions.className = 'seed-shop-actions';
            const favoriteButton = document.createElement('button');
            favoriteButton.type = 'button';
            favoriteButton.className = 'seed-favorite-button';
            favoriteButton.textContent = favorite ? '★' : '☆';
            favoriteButton.setAttribute('aria-pressed', String(favorite));
            favoriteButton.setAttribute('aria-label', `${favorite ? 'Quitar' : 'Marcar'} ${crop.name.toLowerCase()} ${favorite ? 'de' : 'como'} favorita`);
            favoriteButton.dataset.cropId = crop.id;
            favoriteButton.addEventListener('click', () => {
                const result = rules.toggleSeedFavorite(state, crop.id, data.crops);
                if (!result.ok) {
                    ui.shopMessage.textContent = result.code === 'favorite-limit'
                        ? `Solo puedes marcar hasta ${rules.MAX_FAVORITE_SEEDS} variedades como favoritas.`
                        : 'No se pudo actualizar la semilla favorita.';
                    return;
                }
                ui.shopMessage.textContent = result.favorite
                    ? `Añadiste ${crop.name.toLowerCase()} a tus favoritas.`
                    : `Quitaste ${crop.name.toLowerCase()} de tus favoritas.`;
                saveGame();
                renderShop();
                const updatedButton = Array.from(ui.shopList.querySelectorAll('.seed-favorite-button'))
                    .find((button) => button.dataset.cropId === crop.id);
                if (updatedButton) {
                    updatedButton.focus();
                }
            });
            const button = document.createElement('button');
            button.type = 'button';
            const seedPrice = rules.getSeedPrice(state, crop, 1);
            button.textContent = `Comprar · ${seedPrice}`;
            button.disabled = state.coins < seedPrice;
            button.addEventListener('click', () => {
                const result = rules.buySeed(state, crop, 1);
                if (result.ok) {
                    playAudio('buy');
                }
                ui.shopMessage.textContent = result.ok
                    ? `Compraste una semilla de ${crop.name.toLowerCase()}.`
                    : 'No tienes monedas suficientes.';
                if (result.ok) {
                    if (!crop.greenhouseOnly || state.location === 'greenhouse') {
                        state.selectedSeed = crop.id;
                    }
                    updateHud();
                    saveGame();
                    renderShop();
                }
            });
            actions.append(favoriteButton, button);
            row.append(details, actions);
            ui.shopList.append(row);
        }
        ui.decorationShopList.replaceChildren();
        const decorationMaterialNames = Object.fromEntries(
            WILD_RESOURCE_DEFINITIONS.concat(MINERAL_DEFINITIONS).map((item) => [item.id, item.name.toLowerCase()])
        );
        for (const decoration of DECORATION_DEFINITIONS) {
            const row = document.createElement('div');
            row.className = 'shop-item';
            const details = document.createElement('span');
            details.textContent = decoration.name;
            const note = document.createElement('small');
            const materials = Object.entries(decoration.materials || {});
            const materialSummary = materials.map(([itemId, quantity]) =>
                `${decorationMaterialNames[itemId] || itemId} ${state.inventory[itemId] || 0}/${quantity}`
            ).join(' · ');
            note.textContent = materials.length > 0
                ? `Materiales: ${materialSummary} · En mochila: ${state.inventory[decoration.inventoryId] || 0}`
                : `En mochila: ${state.inventory[decoration.inventoryId] || 0}`;
            details.append(note);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = materials.length > 0 ? 'Fabricar' : `Comprar · ${decoration.cost}`;
            const feederAlreadyOwned = decoration.id === BIRD_FEEDER_DEFINITION.id &&
                ((state.inventory[decoration.inventoryId] || 0) > 0 ||
                    state.decorations.some((item) => item.id === decoration.id));
            button.disabled = materials.length > 0
                ? materials.some(([itemId, quantity]) => (state.inventory[itemId] || 0) < quantity)
                : state.coins < decoration.cost || feederAlreadyOwned;
            button.addEventListener('click', () => {
                const result = materials.length > 0
                    ? rules.craftDecoration(state, decoration.id)
                    : rules.buyDecoration(state, decoration.id);
                if (result.ok) {
                    playAudio('buy');
                }
                ui.shopMessage.textContent = result.ok
                    ? materials.length > 0
                        ? `Fabricaste ${decoration.name.toLowerCase()}.`
                        : `Compraste ${decoration.name.toLowerCase()}.`
                    : result.code === 'not-enough-materials'
                        ? 'No tienes los materiales necesarios.'
                        : 'No tienes monedas suficientes.';
                if (result.ok) {
                    updateHud();
                    saveGame();
                    renderShop();
                }
            });
            row.append(details, button);
            ui.decorationShopList.append(row);
        }
        ui.houseFurnitureShopList.replaceChildren();
        for (const furniture of HOUSE_FURNITURE_DEFINITIONS) {
            const row = document.createElement('div');
            row.className = 'shop-item';
            const details = document.createElement('span');
            details.textContent = furniture.name;
            const note = document.createElement('small');
            note.textContent = `En mochila: ${state.inventory[furniture.inventoryId] || 0}`;
            details.append(note);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = `Comprar · ${furniture.cost}`;
            button.disabled = state.coins < furniture.cost;
            button.addEventListener('click', () => {
                const result = rules.buyHouseFurniture(state, furniture.id);
                if (result.ok) {
                    playAudio('buy');
                }
                ui.shopMessage.textContent = result.ok
                    ? `Compraste ${furniture.name.toLowerCase()}.`
                    : 'No tienes monedas suficientes.';
                if (result.ok) {
                    updateHud();
                    saveGame();
                    renderShop();
                }
            });
            row.append(details, button);
            ui.houseFurnitureShopList.append(row);
        }
        ui.upgradeList.replaceChildren();
        for (const [upgradeId, upgrade] of Object.entries(UPGRADE_DEFINITIONS)) {
            const owned = state.upgrades[upgradeId];
            const row = document.createElement('div');
            row.className = 'shop-item upgrade-item';
            const details = document.createElement('span');
            details.textContent = upgrade.name;
            const note = document.createElement('small');
            note.textContent = owned ? 'Riega las parcelas contiguas.' : 'Riega también las parcelas contiguas.';
            details.append(note);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = owned ? 'Comprada' : `Comprar · ${upgrade.cost}`;
            button.disabled = owned || state.coins < upgrade.cost;
            button.addEventListener('click', () => {
                const result = rules.buyUpgrade(state, upgradeId);
                if (result.ok) {
                    playAudio('buy');
                }
                ui.shopMessage.textContent = result.ok
                    ? `Compraste ${upgrade.name.toLowerCase()}.`
                    : result.code === 'already-owned' ? 'Ya tienes esta mejora.' : 'No tienes monedas suficientes.';
                if (result.ok) {
                    updateHud();
                    saveGame();
                    renderShop();
                }
            });
            row.append(details, button);
            ui.upgradeList.append(row);
        }
        ui.farmExpansionList.replaceChildren();
        const materialNames = Object.fromEntries(WILD_RESOURCE_DEFINITIONS.map((resource) => [resource.id, resource.name]));
        for (const expansion of rules.getFarmExpansionProgress(state)) {
            const row = document.createElement('div');
            row.className = 'shop-item upgrade-item';
            const details = document.createElement('span');
            details.textContent = expansion.name;
            const note = document.createElement('small');
            if (expansion.owned) {
                note.textContent = 'Cuatro parcelas permanentes disponibles.';
            } else if (!expansion.available) {
                note.textContent = 'Completa el bancal anterior para desbloquearlo.';
            } else {
                const materials = Object.entries(expansion.materials).map(([itemId, quantity]) =>
                    `${quantity} ${materialNames[itemId] || itemId} (${state.inventory[itemId] || 0}/${quantity})`
                );
                note.textContent = `${expansion.cost} monedas · ${materials.join(' · ')}`;
            }
            details.append(note);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = expansion.owned
                ? 'Comprado'
                : expansion.available ? `Ampliar · ${expansion.cost}` : 'Bloqueado';
            button.disabled = !expansion.canBuy;
            button.addEventListener('click', () => {
                const result = rules.buyFarmExpansion(state, expansion.id);
                if (result.ok) {
                    playAudio('buy');
                    const movedDecorationNote = result.relocatedDecorationCount > 0
                        ? ` Se reubicaron ${result.relocatedDecorationCount} adornos del terreno.`
                        : '';
                    ui.shopMessage.textContent = `Desbloqueaste cuatro parcelas en ${expansion.name.toLowerCase()}.${movedDecorationNote}`;
                    updateHud();
                    saveGame();
                    renderShop();
                } else {
                    ui.shopMessage.textContent = result.code === 'not-enough-materials'
                        ? 'Te faltan materiales silvestres para esta ampliación.'
                        : result.code === 'no-free-space'
                            ? 'No hay espacio libre para reubicar los adornos del terreno.'
                            : 'No tienes monedas suficientes para esta ampliación.';
                }
            });
            row.append(details, button);
            ui.farmExpansionList.append(row);
        }
        ui.beehiveList.replaceChildren();
        for (const [index, beehive] of rules.getBeehiveProgress(state).entries()) {
            const row = document.createElement('div');
            row.className = 'shop-item upgrade-item';
            const details = document.createElement('span');
            details.textContent = `Colmena ${index + 1}`;
            const note = document.createElement('small');
            if (beehive.owned) {
                note.textContent = beehive.readyQuantity > 0
                    ? `Miel lista para recoger: ×${beehive.readyQuantity}. Acelera cultivos cercanos.`
                    : `Próxima miel: día ${beehive.nextReadyDay}. Acelera un 50% el crecimiento cercano.`;
            } else if (!beehive.available) {
                note.textContent = 'Construye las colmenas anteriores para desbloquear este sitio.';
            } else {
                const materials = Object.entries(BEEHIVE_DEFINITION.materials).map(([itemId, quantity]) =>
                    `${quantity} ${materialNames[itemId] || itemId} (${state.inventory[itemId] || 0}/${quantity})`
                );
                note.textContent = `${BEEHIVE_DEFINITION.cost} monedas · ${materials.join(' · ')}`;
            }
            details.append(note);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = beehive.owned
                ? 'Construida'
                : beehive.available ? `Construir · ${BEEHIVE_DEFINITION.cost}` : 'Bloqueada';
            button.disabled = !beehive.canBuild;
            button.addEventListener('click', () => {
                const result = rules.buildBeehive(state);
                if (result.ok) {
                    playAudio('buy');
                    ui.shopMessage.textContent = `Construiste la colmena ${index + 1}. La primera miel estará lista el día ${result.beehive.nextReadyDay}.`;
                    updateHud();
                    saveGame();
                    renderShop();
                } else {
                    ui.shopMessage.textContent = result.code === 'not-enough-materials'
                        ? 'Te faltan materiales silvestres para construir la colmena.'
                        : result.code === 'no-free-sites'
                            ? 'Ya construiste todas las colmenas disponibles.'
                            : 'No tienes monedas suficientes para construir la colmena.';
                }
            });
            row.append(details, button);
            ui.beehiveList.append(row);
        }
        ui.farmSpecializationList.replaceChildren();
        const specializations = rules.getFarmSpecializationProgress(state);
        const activeSpecialization = specializations.find((item) => item.selected);
        ui.farmSpecializationSummary.textContent = activeSpecialization
            ? `Elegiste ${activeSpecialization.name}. La elección es permanente.`
            : 'Elige una rama; solo podrás especializar la granja una vez.';
        for (const specialization of specializations) {
            const row = document.createElement('div');
            row.className = 'shop-item upgrade-item';
            const details = document.createElement('span');
            details.textContent = specialization.name;
            const note = document.createElement('small');
            if (specialization.selected) {
                note.textContent = `${specialization.bonusDescription} Especialización permanente.`;
            } else if (specialization.locked) {
                note.textContent = 'La elección de la granja ya está cerrada.';
            } else {
                const materials = Object.entries(specialization.materials).map(([itemId, quantity]) =>
                    `${quantity} ${materialNames[itemId] || itemId} (${state.inventory[itemId] || 0}/${quantity})`
                );
                note.textContent = `${specialization.bonusDescription} ${specialization.cost} monedas · ${materials.join(' · ')}`;
            }
            details.append(note);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = specialization.selected
                ? 'Elegida'
                : specialization.locked ? 'Bloqueada' : `Elegir · ${specialization.cost}`;
            button.disabled = !specialization.canChoose;
            button.addEventListener('click', () => {
                const result = rules.chooseFarmSpecialization(state, specialization.id);
                if (result.ok) {
                    playAudio('buy');
                    ui.shopMessage.textContent = `La granja se especializó en ${specialization.name.toLowerCase()}.`;
                    updateHud();
                    saveGame();
                    renderShop();
                } else {
                    ui.shopMessage.textContent = result.code === 'not-enough-materials'
                        ? 'Te faltan materiales silvestres para esta especialización.'
                        : result.code === 'already-specialized'
                            ? 'La especialización de la granja ya está decidida.'
                            : 'No tienes monedas suficientes para esta especialización.';
                }
            });
            row.append(details, button);
            ui.farmSpecializationList.append(row);
        }
    }

    function transitionLocation(destination, message) {
        const result = rules.travelToLocation(state, destination);
        if (!result.ok) {
            if (destination === 'meadow-riverbank' && result.code === 'locked') {
                showToast('El puente viejo sigue cerrado; repáralo desde la orilla del Prado.');
            }
            return false;
        }
        follower = { x: state.player.x - 28, y: state.player.y + 5 };
        playAudio('travel');
        const arrivalMessage = message || `Llegaste a ${LOCATION_NAMES[destination]}.`;
        const postcard = POSTCARD_DEFINITIONS.find((item) => item.id === result.postcards[0]);
        showToast(postcard ? `${arrivalMessage} Nueva postal: «${postcard.name}».` : arrivalMessage);
        updateHud();
        saveGame();
        return true;
    }

    function transitionHouse(entering) {
        const postcard = POSTCARD_DEFINITIONS.find((item) => item.location === (entering ? 'house' : 'farm'));
        const alreadyDiscovered = postcard && state.discoveredPostcards.includes(postcard.id);
        const changed = entering ? rules.enterHouse(state) : rules.leaveHouse(state);
        if (!changed) {
            return;
        }
        follower = { x: state.player.x - 26, y: state.player.y + 4 };
        playAudio('door');
        const arrivalMessage = entering ? 'Entraste en casa.' : 'Saliste al jardín.';
        showToast(postcard && !alreadyDiscovered ? `${arrivalMessage} Nueva postal: «${postcard.name}».` : arrivalMessage);
        saveGame();
    }

    function performAction() {
        if (daySummaryOpen) {
            return;
        }
        if (cropRotationJournalOpen) {
            return;
        }
        if (!ui.snailRacePanel.hidden) {
            return;
        }
        if (storageChestOpen || weatherJournalOpen || fishPondOpen || chickenCoopOpen || goatStableOpen || fishGuideOpen || postcardAlbumOpen || seedOrderOpen) {
            return;
        }
        if (preservingOpen) {
            return;
        }
        if (seedPressOpen) {
            return;
        }
        if (giftMenuOpen) {
            return;
        }
        if (dialogue) {
            advanceDialogue();
            return;
        }
        if (decorationPlacementMode) {
            const inHouse = state.location === 'house';
            const choices = inHouse ? HOUSE_FURNITURE_DEFINITIONS : PLACEABLE_DECORATION_DEFINITIONS;
            const selectedId = inHouse ? state.selectedFurnitureId : state.selectedDecorationId;
            const decoration = choices.find((item) => item.id === selectedId);
            if (!decoration) {
                decorationPlacementMode = false;
                showToast(inHouse ? 'Elige un mueble de casa en la mochila.' : 'Elige una decoración en la mochila.');
                return;
            }
            const result = inHouse
                ? rules.placeHouseFurniture(state, decoration.id, getDecorationPlacementPosition())
                : rules.placeDecoration(state, decoration.id, getDecorationPlacementPosition());
            if (!result.ok) {
                playAudio('error');
                showToast(result.code === 'occupied'
                    ? 'Ese espacio está ocupado. Busca un lugar libre.'
                    : result.code === 'no-decoration' || result.code === 'no-furniture'
                        ? `Ya no te quedan ${inHouse ? 'muebles' : 'unidades de esa decoración'}.`
                        : inHouse ? 'Los muebles solo se colocan en casa.' : 'Las decoraciones solo se colocan en la granja.');
                return;
            }
            playAudio('decorate');
            showToast(`Colocaste ${decoration.name.toLowerCase()}.`);
            if (state.inventory[decoration.inventoryId] < 1) {
                decorationPlacementMode = false;
                if (inHouse) {
                    state.selectedFurnitureId = null;
                } else {
                    state.selectedDecorationId = null;
                }
            }
            updateHud();
            saveGame();
            return;
        }
        if (seasonalFairOpen || barterOpen || harvestShowcaseOpen || shopOpen || forgeOpen || seedMenuOpen || decorationMenuOpen || ordersOpen || rumorBoardOpen || almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen || preservingOpen || sharedMealOpen || seedOrderOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }

        if (stonePathPlacementMode) {
            const result = rules.placeStonePath(state, getStonePathPlacementPosition());
            if (!result.ok) {
                playAudio('error');
                showToast(result.code === 'occupied'
                    ? 'Esa casilla no está libre; busca un espacio despejado.'
                    : result.code === 'no-stone-path'
                        ? 'No tienes losetas de piedra en la mochila.'
                        : result.code === 'wrong-location'
                            ? 'Los senderos de piedra solo se colocan en la granja.'
                            : 'No se pudo colocar la loseta de piedra.');
                return;
            }
            playAudio('plant');
            showToast('Loseta de piedra colocada.');
            if (state.inventory[STONE_PATH_DEFINITION.inventoryId] < 1) {
                stonePathPlacementMode = false;
            }
            updateHud();
            setPrompt();
            saveGame();
            return;
        }

        if (sprinklerPlacementMode) {
            const target = findNearbyPlotTarget(true);
            if (!target) {
                showToast(state.location === 'farm'
                    ? 'Acércate a una parcela de la granja para colocar el aspersor.'
                    : 'Los aspersores solo se colocan en la granja.');
                return;
            }
            const result = rules.placeSprinkler(state, target.index);
            if (!result.ok) {
                playAudio('error');
                showToast(result.code === 'occupied'
                    ? 'Elige una parcela vacía para colocar el aspersor.'
                    : result.code === 'locked'
                        ? 'Ese bancal todavía está cerrado.'
                        : result.code === 'too-far'
                            ? 'Acércate más a la parcela elegida.'
                            : result.code === 'no-sprinkler'
                                ? 'No tienes aspersores en la mochila.'
                                : 'No se pudo colocar el aspersor.');
                return;
            }
            sprinklerPlacementMode = false;
            playAudio('plant');
            showToast('Aspersor colocado. Regará las parcelas contiguas al amanecer.');
            updateHud();
            saveGame();
            return;
        }

        const reaction = rules.getCompanionReaction(state, cropsById);
        if (reaction) {
            companionReactionDismissed = true;
        }
        const target = findInteractionTarget();
        if (!target) {
            showToast(state.location === 'house'
                ? 'Acércate a la puerta o a la cama.'
                : 'Acércate a una parcela, a un vecino, a la casa o a la orilla del río.');
            return;
        }
        if (target.type === 'meadow-bridge') {
            const result = rules.repairMeadowBridge(state);
            if (result.ok) {
                playAudio('reward');
                showToast('¡Puente reparado! Ya puedes cruzar al Remanso del Prado.');
                updateHud();
                saveGame();
            } else if (result.code === 'not-enough-materials') {
                const missing = Object.entries(result.missingMaterials).map(([itemId, quantity]) => {
                    const material = WILD_RESOURCE_DEFINITIONS.concat(MINERAL_DEFINITIONS)
                        .find((item) => item.id === itemId);
                    return `${quantity} ${material ? material.name.toLowerCase() : itemId}`;
                });
                playAudio('error');
                showToast(`Te faltan ${missing.join(' y ')} para reparar el puente.`);
            }
            return;
        }
        if (target.type === 'riverbank-landmark') {
            const result = rules.observeMeadowRiverbankLandmark(state);
            if (result.ok) {
                playAudio('reward');
                showToast(result.landmark.story);
                updateHud();
                saveGame();
            } else if (result.code === 'already-observed') {
                showToast('Ya conoces la historia de la Piedra del Remanso.');
            }
            return;
        }
        if (target.type === 'snail-race-stall') {
            openSnailRacePanel();
            return;
        }
        if (target.type === 'seed-mailbox') {
            openSeedOrderPanel();
            return;
        }
        if (target.type === 'weather-station') {
            const progress = rules.getWeatherStationProgress(state);
            if (!progress.built) {
                const result = rules.buildWeatherStation(state);
                if (!result.ok) {
                    playAudio('error');
                    showToast(result.code === 'not-enough-materials'
                        ? 'Necesitas 1 mineral de cobre y 1 mineral de hierro para construir el observatorio.'
                        : 'No se pudo construir el observatorio meteorológico.');
                    return;
                }
                playAudio('reward');
                showToast('Construiste el observatorio meteorológico.');
                updateHud();
                setPrompt();
                saveGame();
            }
            openWeatherJournal();
            return;
        }
        if (target.type === 'rainwater-tank') {
            const progress = rules.getRainwaterTankProgress(state);
            if (progress.built) {
                showToast(`Depósito de lluvia: ${progress.water}/${progress.capacity} unidades.`);
                return;
            }
            const result = rules.buildRainwaterTank(state);
            if (!result.ok) {
                playAudio('error');
                showToast(result.code === 'not-enough-coins'
                    ? `Necesitas ${result.cost} monedas para construir el depósito.`
                    : 'No se pudo construir el depósito.');
                return;
            }
            playAudio('plant');
            showToast(result.amount > 0
                ? `Construiste el depósito. La lluvia recogió ${result.amount} unidades.`
                : 'Construiste el depósito de agua de lluvia.');
            updateHud();
            saveGame();
            return;
        }
        if (target.type === 'seed-press') {
            if (!state.seedPressBuilt) {
                const result = rules.buildSeedPress(state);
                if (!result.ok) {
                    playAudio('error');
                    showToast(result.code === 'too-far'
                        ? 'Acércate a la prensa para construirla.'
                        : result.code === 'not-enough-coins'
                            ? `Necesitas ${SEED_PRESS_BUILD_COST} monedas para construir la prensa.`
                            : 'No se pudo construir la prensa de semillas.');
                    return;
                }
                playAudio('plant');
                showToast('Construiste la prensa de semillas.');
                updateHud();
                setPrompt();
                saveGame();
                return;
            }
            openSeedPress();
            return;
        }
        if (target.type === 'fish-pond') {
            if (state.fishPond.built) {
                openFishPond();
                return;
            }
            const result = rules.buildFishPond(state);
            if (!result.ok) {
                playAudio('error');
                showToast(result.code === 'not-enough-coins'
                    ? `Necesitas ${result.cost} monedas para construir el estanque.`
                    : 'Acércate al estanque de la granja para construirlo.');
                return;
            }
            playAudio('reward');
            showToast('Construiste el estanque. Pulsa E junto a él para soltar peces.');
            updateHud();
            saveGame();
            return;
        }
        if (target.type === 'chicken-coop') {
            if (state.chickenCoop.built) {
                openChickenCoopPanel();
                return;
            }
            const result = rules.buildChickenCoop(state);
            if (!result.ok) {
                playAudio('error');
                showToast(result.code === 'not-enough-coins'
                    ? `Necesitas ${result.cost} monedas para construir el gallinero.`
                    : 'Acércate al gallinero de la granja para construirlo.');
                return;
            }
            playAudio('reward');
            showToast('Construiste el gallinero con tres gallinas.');
            updateHud();
            saveGame();
            openChickenCoopPanel();
            return;
        }
        if (target.type === 'goat-stable') {
            if (state.goatStable.built) {
                openGoatStablePanel();
                return;
            }
            const result = rules.buildGoatStable(state);
            if (!result.ok) {
                playAudio('error');
                showToast(result.code === 'not-enough-coins'
                    ? `Necesitas ${result.cost} monedas para construir el establo de cabras.`
                    : result.code === 'not-enough-materials'
                        ? 'Necesitas 2 de barro y 1 hierba aromática para construir el establo.'
                        : 'Acércate al sitio del establo en la granja para construirlo.');
                return;
            }
            playAudio('reward');
            showToast('Construiste el establo con dos cabras.');
            updateHud();
            saveGame();
            openGoatStablePanel();
            return;
        }
        if (target.type === 'forge') {
            openForge();
            return;
        }
        if (target.type === 'greenhouse-project') {
            const progress = rules.getGreenhouseProgress(state);
            showToast(progress.built
                ? 'La comunidad ya terminó el invernadero. Entra por la puerta acristalada.'
                : `Pide ayuda a la granjera del Prado, al alcalde y a la herrera (${progress.contributions}/${progress.total}).`);
            return;
        }
        if (target.type === 'greenhouse-door') {
            transitionLocation('greenhouse', 'Entraste en el invernadero comunitario.');
            return;
        }
        if (target.type === 'greenhouse-exit') {
            transitionLocation('farm', 'Saliste a la granja.');
            return;
        }
        if (target.type === 'storage-chest') {
            openStorageChest();
            return;
        }
        if (target.type === 'firefly-lantern') {
            const result = rules.placeFireflyInLantern(state, target.index);
            if (result.ok) {
                playAudio('reward');
                showToast(`El farol ahora guarda ${result.quantity}/${FIREFLY_LANTERN_CAPACITY} luciérnagas y brilla con su luz.`);
                updateHud();
                saveGame();
            } else {
                playAudio('error');
                showToast(result.code === 'no-fireflies'
                    ? 'No tienes luciérnagas en la mochila.'
                    : result.code === 'lantern-full'
                        ? 'Este farol ya está lleno.'
                        : 'No se pudo colocar la luciérnaga en el farol.');
            }
            return;
        }
        if (target.type === 'rumor-board') {
            openRumorBoard();
            return;
        }
        if (target.type === 'beehive') {
            const result = rules.collectHoney(state, target.id);
            if (result.ok) {
                playAudio('reward');
                const flowerNote = result.flowerBonus > 0
                    ? ` El jardín añadió ${result.flowerBonus} tarros por ciclo.`
                    : '';
                showToast(`Recogiste ${result.quantity} ${result.quantity === 1 ? 'tarro de miel' : 'tarros de miel'}.${flowerNote}`);
                updateHud();
                saveGame();
            } else if (result.code === 'not-ready') {
                showToast(`La colmena estará lista el día ${result.nextReadyDay}.`);
            }
        }
        if (target.type === 'traveling-merchant') {
            openTravelingMerchantShop();
            return;
        }
        if (target.type === 'seasonal-fair-stall') {
            openSeasonalFairPanel();
            return;
        }
        if (target.type === 'traveling-theater') {
            startTravelingTheaterDialogue();
            return;
        }
        if (target.type === 'product-museum') {
            openMuseumPanel();
            return;
        }
        if (target.type === 'shared-meal-table') {
            openSharedMealMenu();
            return;
        }
        if (target.type === 'barter-stall') {
            openBarterMenu();
            return;
        }
        if (target.type === 'harvest-showcase') {
            openHarvestShowcasePanel();
            return;
        }
        if (target.type === 'rest-spot') {
            const result = rules.restAtSpot(state, target.spot.id, cropsById, data.evolutions.evolutions);
            if (!result.ok) {
                playAudio('error');
                showToast(result.code === 'too-late'
                    ? 'Ya es tarde para descansar sin pasar al día siguiente.'
                    : 'Acércate un poco más para descansar.');
                return;
            }
            processEvents(result.events);
            playAudio('sleep');
            showToast(`Descansaste ${result.hours} horas junto a ${target.spot.type === 'bench' ? 'la banca' : 'la fogata'}.`);
            updateHud();
            saveGame();
            return;
        }
        if (target.type === 'npc') {
            startDialogue(target.id);
            return;
        }
        if (target.type === 'constellation-view') {
            const visible = CONSTELLATION_DEFINITIONS.find((item) =>
                state.hour >= item.fromHour && state.hour < item.untilHour
            );
            if (!visible) {
                showToast('El cielo aún no muestra una constelación nueva. Vuelve entre las 19:00 y la medianoche.');
                return;
            }
            const result = rules.observeConstellation(state, visible.id);
            if (result.ok) {
                playAudio('reward');
                showToast(`${result.constellation.name}: ${result.constellation.story}`);
                updateHud();
                saveGame();
            } else if (result.code === 'already-observed') {
                showToast(`Ya conoces el relato de ${result.constellation.name}.`);
            }
            return;
        }
        if (target.type === 'farm-monument') {
            const result = rules.upgradeFarmMonument(state);
            if (result.ok) {
                playAudio('reward');
                showToast(`Monumento en etapa ${result.stage}/3: semillas con ${result.bonusPercent}% de descuento.`);
                updateHud();
                saveGame();
            } else if (result.code === 'not-enough-coins') {
                showToast(`Necesitas ${result.cost} monedas para mejorar el monumento.`);
            } else if (result.code === 'not-enough-materials') {
                showToast('Te faltan materiales; revisa el aporte indicado en pantalla.');
            } else if (result.code === 'max-stage') {
                showToast('El monumento ya está completo.');
            }
            return;
        }
        if (target.type === 'orders-board') {
            openOrders();
            return;
        }
        if (target.type === 'stream-bridge') {
            if (state.streamBridges.includes(target.id)) {
                showToast('La pasarela está lista para cruzar el arroyo.');
                return;
            }
            const result = rules.buildStreamBridge(state, target.id);
            if (!result.ok) {
                playAudio('error');
                showToast(result.code === 'not-enough-materials'
                    ? 'Te faltan materiales para construir la pasarela.'
                    : result.code === 'too-far'
                        ? 'Acércate a la orilla para construir la pasarela.'
                        : 'No se pudo construir la pasarela.');
                return;
            }
            playAudio('plant');
            showToast(`Construiste ${result.bridge.name.toLowerCase()}. Ya puedes cruzar el arroyo.`);
            updateHud();
            setPrompt();
            saveGame();
            return;
        }
        if (target.type === 'cooking-station') {
            openCooking();
            return;
        }
        if (target.type === 'preserving-station') {
            openPreserving();
            return;
        }
        if (target.type === 'river-debris') {
            const result = rules.collectRiverDebris(state, target.id);
            if (result.ok) {
                playAudio('reward');
                showToast(result.completed
                    ? `Ribera restaurada. Recibiste ${result.reward} monedas.`
                    : `Recogiste un residuo: ${result.debris.name}.`);
                updateHud();
                saveGame();
            }
            return;
        }
        if (target.type === 'bird-feeder') {
            const result = rules.refillBirdFeeder(state, target.index, data.crops);
            if (result.ok) {
                playAudio('plant');
                showToast(`Rellenaste el comedero con ${result.seed.name.toLowerCase()}.`);
                updateHud();
                saveGame();
            } else if (result.code === 'already-filled') {
                showToast('El comedero ya tiene semillas para hoy.');
            } else if (result.code === 'no-seeds') {
                showToast(`No tienes semillas de ${result.crop ? result.crop.name.toLowerCase() : 'la variedad seleccionada'}.`);
            } else if (result.code === 'too-far') {
                showToast('Acércate al comedero para rellenarlo.');
            }
            return;
        }
        if (target.type === 'bird') {
            const result = rules.observeBird(state, target.id);
            if (result.ok) {
                playAudio('reward');
                showToast(`Anotaste ${result.bird.name} en su hábitat: ${result.bird.habitat}.`);
                updateHud();
                saveGame();
            } else if (result.code === 'already-observed') {
                showToast(`Ya anotaste a ${result.bird.name} en la guía.`);
            }
            return;
        }
        if (target.type === 'butterfly') {
            const result = rules.observeButterfly(state, target.id);
            if (result.ok) {
                playAudio('reward');
                showToast(`Anotaste ${result.butterfly.name} en ${result.butterfly.habitat.toLowerCase()}.`);
                renderButterflyGuide();
                updateHud();
                saveGame();
            } else if (result.code === 'already-observed') {
                showToast(`Ya anotaste ${result.butterfly.name} en la guía.`);
            }
            return;
        }
        if (target.type === 'observatory-firefly') {
            const result = rules.observeFirefly(state, target.id);
            if (result.ok) {
                playAudio('reward');
                showToast(`Anotaste ${result.firefly.name} en el cuaderno de campo.`);
                renderFireflyGuide();
                updateHud();
                saveGame();
            } else if (result.code === 'already-observed') {
                showToast(`Ya anotaste ${result.firefly.name} en el cuaderno de campo.`);
            }
            return;
        }
        if (target.type === 'firefly') {
            const result = rules.captureFirefly(state, target.id);
            if (result.ok) {
                playAudio('reward');
                showToast('Atrapaste una luciérnaga con la red. Puedes guardarla en un farol de tu granja.');
                updateHud();
                saveGame();
            } else if (result.code === 'no-net') {
                showToast('Necesitas la red de captura para atrapar luciérnagas.');
            } else if (result.code === 'already-captured') {
                showToast('Ya atrapaste esta luciérnaga esta noche.');
            }
            return;
        }
        if (target.type === 'rainbow-creature') {
            const result = rules.meetRainbowCreature(state);
            if (result.ok) {
                playAudio('reward');
                showToast('¡Marea se une a las criaturas descubiertas del valle!');
                updateHud();
                saveGame();
            } else if (result.code === 'already-discovered') {
                showToast('Marea te saluda desde la orilla.');
            }
            return;
        }
        if (target.type === 'fishing-spot') {
            const result = rules.catchFish(state);
            if (result.ok) {
                playAudio('reward');
                showToast(`Pescaste: ${result.fish.name.toLowerCase()} de ${result.lengthCm} cm${result.isRecord ? ' · ¡nuevo récord!' : ''}.`);
                updateHud();
                saveGame();
            }
            return;
        }
        if (target.type === 'wild-resource') {
            const result = rules.gatherWildResource(state, target.id);
            if (result.ok) {
                playAudio('reward');
                showToast(`Recogiste ${result.resource.name.toLowerCase()}.`);
                updateHud();
                saveGame();
            } else if (result.code === 'not-ready') {
                showToast(`Volverá a crecer el día ${result.nextAvailableDay}.`);
            }
            return;
        }
        if (target.type === 'mineral-vein') {
            const result = rules.mineMineral(state, target.id);
            if (result.ok) {
                playAudio('reward');
                const geodeMessage = result.geodeFound ? ' También encontraste una geoda.' : '';
                showToast(`Picaste ${result.mineral.name.toLowerCase()}.${geodeMessage} Usos hoy: ${result.remainingUses}.` +
                    (rules.getToolDurability(state, 'pickaxe') === null
                        ? ''
                        : ` Durabilidad: ${rules.getToolDurability(state, 'pickaxe')}/${rules.TOOL_DURABILITY_MAX}.`));
                updateHud();
                saveGame();
            } else if (result.code === 'not-ready') {
                showToast(`La veta volverá a estar lista el día ${result.nextAvailableDay}.`);
            } else if (result.code === 'no-tool-uses') {
                showToast('El pico se ha agotado hoy; se recargará mañana.');
            } else if (result.code === 'tool-broken') {
                showToast('El pico está roto; repáralo en la herrería.');
            }
            return;
        }
        if (target.type === 'house-door') {
            transitionHouse(true);
            return;
        }
        if (target.type === 'neighbor-house-door') {
            transitionLocation('grandma-house', 'Entraste en casa de la anciana.');
            return;
        }
        if (target.type === 'house-exit') {
            transitionHouse(false);
            return;
        }
        if (target.type === 'neighbor-house-exit') {
            transitionLocation('village', 'Saliste a Villa Semilla.');
            return;
        }
        if (target.type === 'map-exit') {
            transitionLocation(target.destination);
            return;
        }
        if (target.type === 'plot') {
            const plot = state.plots[target.index];
            if (plot.weed) {
                const result = rules.removeWeed(state, target.index, cropsById);
                playAudio(result.ok ? 'plant' : 'error');
                const seedCrop = result.seedId && data.crops.find((crop) => crop.seed.id === result.seedId);
                showToast(result.ok
                    ? seedCrop ? `Quitaste la hierba con la azada y encontraste una semilla de ${seedCrop.name.toLowerCase()}.`
                        : 'Quitaste la hierba con la azada.'
                    : result.code === 'tool-broken' ? 'La azada está rota; repárala en la herrería.'
                        : 'No hay hierbas que quitar aquí.');
                updateHud();
                saveGame();
                return;
            }
            if (compostMode) {
                const result = rules.applyCompost(state, target.index, cropsById);
                if (result.ok) {
                    playAudio('plant');
                    showToast(`El compost aceleró ${result.crop.name.toLowerCase()} ${result.hoursApplied} ${result.hoursApplied === 1 ? 'hora' : 'horas'}.`);
                    if (state.inventory.compost < 1) {
                        compostMode = false;
                    }
                    saveGame();
                } else {
                    playAudio('error');
                    showToast(result.code === 'ready'
                        ? 'Ese cultivo ya está listo para cosechar.'
                        : result.code === 'out-of-season'
                            ? `${result.crop.name} no crece fuera de temporada; el compost puede esperar.`
                            : result.code === 'empty'
                                ? 'Elige una parcela con un cultivo en crecimiento.'
                                : result.code === 'not-applicable'
                                    ? 'El compost no acelera el crecimiento por días de un árbol frutal.'
                                    : 'No tienes compost en la mochila.');
                }
                updateHud();
                return;
            }
            if (!plot.cropId) {
                const crop = cropById(state.selectedSeed);
                const result = rules.plantSeed(state, target.index, crop.id, cropsById);
                playAudio(result.ok ? 'plant' : 'error');
                showToast(result.ok
                    ? crop.fruitTree
                        ? `Plantaste ${crop.name.toLowerCase()}. Dará frutos en ${crop.fruitTree.maturationDays} días.`
                        : `Plantaste ${crop.name.toLowerCase()}. Ahora riégala.`
                    : result.code === 'no-seeds' ? 'No tienes esa semilla. Cómprala en la tienda.'
                        : result.code === 'greenhouse-only' ? 'Esta variedad solo puede plantarse dentro del invernadero.'
                            : result.code === 'out-of-season'
                                ? `${crop.name} solo se planta en ${getCropSeasonLabel(crop).replace('Temporadas: ', '').toLowerCase()}.`
                                : result.code === 'tool-broken' ? 'La azada está rota; repárala en la herrería.'
                                    : result.code === 'locked' ? 'Este bancal aún está cerrado.' : 'La parcela ya está ocupada.');
                if (result.ok) {
                    announceAchievementUnlocks(result.newlyUnlockedAchievements);
                }
            } else {
                const crop = cropById(plot.cropId);
                if (crop.fruitTree && !isPlotReadyToHarvest(state, target.index, cropsById)) {
                    const requiredDays = plot.fruitTreeHarvested
                        ? crop.fruitTree.regrowDays
                        : crop.fruitTree.maturationDays;
                    const weedDelayDays = hasAdjacentWeed(state, target.index) ? 1 : 0;
                    const fruitTreeDays = Number.isInteger(plot.fruitTreeDays) ? plot.fruitTreeDays : 0;
                    const remainingDays = Math.max(0, requiredDays + weedDelayDays - fruitTreeDays);
                    showToast(`${crop.name} dará frutos en ${remainingDays} ${remainingDays === 1 ? 'día' : 'días'}.`);
                    updateHud();
                    saveGame();
                    return;
                }
                const result = isPlotReadyToHarvest(state, target.index, cropsById)
                    ? rules.harvestPlot(state, target.index, cropsById)
                    : rules.waterPlot(state, target.index, cropsById);
                if (result.code === 'harvested') {
                    playAudio('harvest');
                    const goldenNotice = result.goldenQuantity > 0
                        ? ` Además, obtuviste ${result.goldenQuantity} unidad${result.goldenQuantity === 1 ? '' : 'es'} dorada${result.goldenQuantity === 1 ? '' : 's'}, de mayor valor.`
                        : '';
                    showToast(`Cosechaste ${result.quantity} ${crop.product.name.toLowerCase()} de calidad ${result.quality.name.toLowerCase()}.${goldenNotice}`);
                    announceAchievementUnlocks(result.newlyUnlockedAchievements);
                } else if (result.code === 'watered') {
                    playAudio('water');
                    showToast(result.wateredCount > 1
                        ? `Regaste ${result.wateredCount} parcelas.`
                        : `Regaste ${crop.name.toLowerCase()}.`);
                } else if (result.code === 'already-watered') {
                    showToast('Esta parcela ya recibió agua hoy.');
                } else if (result.code === 'ready') {
                    showToast('¡La cosecha está lista!');
                } else if (result.code === 'out-of-season') {
                    showToast(`${crop.name} descansa fuera de temporada: ${getCropSeasonLabel(crop).replace('Temporadas: ', '').toLowerCase()}.`);
                } else if (result.code === 'no-water') {
                    showToast('No queda agua en el depósito. Espera al próximo día lluvioso.');
                } else if (result.code === 'tool-broken') {
                    showToast('La regadera está rota; repárala en la herrería.');
                } else {
                    showToast('Todavía no está lista. Riégala cada día.');
                }
            }
            updateHud();
            saveGame();
            return;
        }

        const result = rules.sleep(state, cropsById, data.evolutions.evolutions);
        if (!result.ok) {
            playAudio('error');
            showToast(result.code === 'expedition-choice-pending'
                ? 'Resuelve la decisión de tu expedición antes de dormir.'
                : 'Todavía hay luz. Vuelve cuando sean las 20:00.');
            return;
        }
        playAudio('sleep');
        processEvents(result.events);
        openDaySummary(result.summary);
        const sprinklerEvent = result.events.find((event) => event.type === 'sprinklers-watered');
        showToast(sprinklerEvent
            ? `Comienza el día ${state.day}. Los aspersores regaron ${sprinklerEvent.count} ${sprinklerEvent.count === 1 ? 'parcela' : 'parcelas'}.`
            : `Comienza el día ${state.day}.`);
        updateHud();
        saveGame();
    }

    function processEvents(events) {
        for (const event of events) {
            if (event.type === 'new-day') {
                const season = rules.getSeasonForDay(event.day);
                const previousSeason = rules.getSeasonForDay(event.day - 1);
                const seasonChanged = season.id !== previousSeason.id;
                showToast(seasonChanged
                    ? `¡Comienza ${season.name.toLowerCase()}! Día ${event.day}.`
                    : state.weather === 'rainy'
                        ? `¡Día ${event.day}! La lluvia ha regado los cultivos.`
                        : `¡Día ${event.day}! Las parcelas vuelven a necesitar agua.`);
            } else if (event.type === 'mountain-expedition-event') {
                showToast('Una decisión de la montaña te espera en el panel «Expediciones».');
            } else if (event.type === 'seed-order-delivered') {
                playAudio('reward');
                showToast(`Llegó el paquete de ${event.cropName.toLowerCase()}: ${event.quantity} semillas.`);
                if (seedOrderOpen) {
                    renderSeedOrderPanel();
                }
            } else if (event.type === 'crow-stole-crop') {
                const crop = cropById(event.cropId);
                showToast(`¡Los cuervos se llevaron ${crop ? crop.name.toLowerCase() : 'un cultivo'}!`);
            } else if (event.type === 'crows-scared-off') {
                showToast('¡El espantapájaros ahuyentó a los cuervos!');
            } else if (event.type === 'rainwater-collected') {
                showToast(`El depósito recogió ${event.amount} unidades (${event.water}/${event.capacity}).`);
            } else if (event.type === 'creature-affinity') {
                const reward = WILD_RESOURCE_DEFINITIONS.find((item) => item.id === event.itemId);
                showToast(`¡Tu criatura encontró ${reward ? reward.name.toLowerCase() : 'un recurso'} por su afinidad al clima!`);
            } else if (event.type === 'evolution') {
                playAudio('evolve');
                showToast(`¡Brota ha evolucionado a ${event.name}!`);
            } else if (event.type === 'companion-task') {
                if (event.action === 'watered') {
                    showToast('¡Brota regó una casilla plantada!');
                } else {
                    const crop = cropById(event.cropId);
                    showToast(`¡Brotón recogió ${event.quantity} ${crop ? crop.product.name.toLowerCase() : 'productos'}!`);
                }
            } else if (event.type === 'preserving-completed') {
                playAudio('reward');
                showToast(`${event.productName} está listo y quedó en la mochila.`);
            } else if (event.type === 'seed-press-completed') {
                playAudio('reward');
                showToast(`La prensa produjo ${event.quantity} ${event.seedName.toLowerCase()}.`);
                if (seedPressOpen) {
                    renderSeedPress();
                    ui.seedPressMessage.textContent = `Ya tienes ${event.quantity} ${event.seedName.toLowerCase()} en la mochila.`;
                }
            } else if (event.type === 'chicken-coop-eggs') {
                playAudio('reward');
                showToast(`Las gallinas pusieron ${event.quantity} ${event.quantity === 1 ? 'huevo' : 'huevos'}.`);
                if (chickenCoopOpen) {
                    renderChickenCoopPanel();
                }
            } else if (event.type === 'chicken-coop-chick-hatched') {
                playAudio('reward');
                showToast('¡Ha nacido un pollito! El gallinero tiene una gallina más.');
                if (chickenCoopOpen) {
                    renderChickenCoopPanel();
                }
            } else if (event.type === 'goat-stable-milk-ready') {
                playAudio('reward');
                showToast(`Las cabras produjeron ${event.quantity} ${event.quantity === 1 ? 'jarra de leche' : 'jarras de leche'}.`);
                if (goatStableOpen) {
                    renderGoatStablePanel();
                }
            }
        }
    }

    function moveInput() {
        const horizontal = Number(keys.has('right')) - Number(keys.has('left'));
        const vertical = Number(keys.has('down')) - Number(keys.has('up'));
        const length = Math.hypot(horizontal, vertical) || 1;
        return { x: horizontal / length, y: vertical / length };
    }

    function collidesAt(x, y) {
        const feet = { x: x + 8, y: y + 22, w: 16, h: 9 };
        const npcBlockers = getCurrentNpcLayout()
            .filter((npc) => npc.location === state.location)
            .map((npc) => ({ x: npc.x + 8, y: npc.y + 18, w: 16, h: 10 }));
        const decorationBlockers = state.location === 'farm'
            ? state.decorations.map((decoration) => ({ ...decoration, w: WORLD.tile, h: WORLD.tile }))
            : [];
        const chickenCoopBlockers = state.location === 'farm' && state.chickenCoop.built
            ? [CHICKEN_COOP_BLOCKER].filter((blocker) =>
                !state.player || !isPlayerBlockedBy(state.player.x, state.player.y, [blocker]))
            : [];
        const goatStableBlockers = state.location === 'farm' && state.goatStable.built
            ? [GOAT_STABLE_BLOCKER].filter((blocker) =>
                !state.player || !isPlayerBlockedBy(state.player.x, state.player.y, [blocker]))
            : [];
        const fairBlockers = state.location === 'village' && rules.isSeasonalFairDay(state.day)
            ? [SEASONAL_FAIR_STALL_BLOCKER].filter((blocker) =>
                !state.player || !isPlayerBlockedBy(state.player.x, state.player.y, [blocker]))
            : [];
        const theaterBlockers = state.location === 'village' && rules.getTravelingTheaterVisit(state)
            ? [{
                x: VILLAGE_TRAVELING_THEATER.x + 5,
                y: VILLAGE_TRAVELING_THEATER.y + 22,
                w: VILLAGE_TRAVELING_THEATER.width - 10,
                h: VILLAGE_TRAVELING_THEATER.height - 22
            }].filter((blocker) => !state.player || !isPlayerBlockedBy(state.player.x, state.player.y, [blocker]))
            : [];
        const houseFurnitureBlockers = state.location === 'house'
            ? (state.houseFurniture || []).map((item) => ({ ...item, w: WORLD.tile, h: WORLD.tile }))
            : [];
        const merchantBlockers = state.location === 'village' && rules.getTravelingMerchantVisit(state.day, data.crops)
            ? [
                {
                    x: VILLAGE_TRAVELING_MERCHANT_STALL.x - 4,
                    y: VILLAGE_TRAVELING_MERCHANT_STALL.y + 12,
                    w: VILLAGE_TRAVELING_MERCHANT_STALL.width + 8,
                    h: 24
                },
                {
                    x: VILLAGE_TRAVELING_MERCHANT_STALL.vendorX + 8,
                    y: VILLAGE_TRAVELING_MERCHANT_STALL.vendorY + 18,
                    w: 16,
                    h: 10
                }
            ].filter((blocker) => !state.player || !isPlayerBlockedBy(state.player.x, state.player.y, [blocker]))
            : [];
        const locationBlockers = LOCATION_BLOCKERS[state.location] || BLOCKERS;
        const meadowBridgeBlockers = rules.getMeadowBridgeBlockers(state.meadowBridgeRepaired);
        const activeLocationBlockers = state.location === 'meadow'
            ? locationBlockers.filter((blocker) => blocker !== MEADOW_BRIDGE_BLOCKER ||
                meadowBridgeBlockers.includes(blocker))
            : locationBlockers;
        const sceneBlockers = state.location === 'house'
            ? HOUSE_BLOCKERS.concat(houseFurnitureBlockers)
            : state.location === 'grandma-house'
                ? GRANDMA_HOUSE_BLOCKERS.concat(npcBlockers)
                : activeLocationBlockers.concat(fairBlockers, theaterBlockers, merchantBlockers, npcBlockers, decorationBlockers, chickenCoopBlockers,
                    getStreamBridgeBlockers(state), goatStableBlockers);
        return isPlayerBlockedBy(x, y, sceneBlockers);
    }

    function updatePlayer(delta) {
        if (seedPressOpen) {
            return;
        }
        if (daySummaryOpen || dialogue || giftMenuOpen || shopOpen || seedOrderOpen || forgeOpen || seedMenuOpen || decorationMenuOpen || ordersOpen || almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen || preservingOpen || controlsPanelOpen || weatherJournalOpen || sharedMealOpen || harvestShowcaseOpen || seasonalFairOpen || storageChestOpen || fishPondOpen || chickenCoopOpen || goatStableOpen || outfitMenuOpen || !ui.savePanel.hidden) {
            return;
        }
        const movement = moveInput();
        const player = state.player;
        if (movement.x < 0) {
            player.direction = 1;
        } else if (movement.x > 0) {
            player.direction = 3;
        }
        if (movement.y < 0) {
            player.direction = 2;
        } else if (movement.y > 0) {
            player.direction = 0;
        }

        const speed = controlSettings.movementSpeed * rules.getStonePathSpeedMultiplier(state);
        const previousX = player.x;
        const previousY = player.y;
        const nextX = Math.max(0, Math.min(WORLD.width - 32, player.x + movement.x * speed * delta));
        const nextY = Math.max(0, Math.min(WORLD.height - 32, player.y + movement.y * speed * delta));
        if (!collidesAt(nextX, player.y)) {
            player.x = nextX;
        }
        if (!collidesAt(player.x, nextY)) {
            player.y = nextY;
        }

        const moved = Math.hypot(player.x - previousX, player.y - previousY) > 0.01;
        player.walking = moved;
        if (footsteps) {
            footsteps.update(delta, moved ? rules.getFootstepSurface(state) : null, moved);
        }
    }

    function updateFollower(delta) {
        const player = state.player;
        let targetX = player.x - 26;
        let targetY = player.y + 4;
        if (player.direction === 1) {
            targetX = player.x + 25;
        } else if (player.direction === 2) {
            targetY = player.y + 30;
        } else if (player.direction === 3) {
            targetX = player.x - 25;
        }
        const blend = Math.min(1, delta * 4.5);
        follower.x += (targetX - follower.x) * blend;
        follower.y += (targetY - follower.y) * blend;
    }

    function updateSharedMeal(delta) {
        if (sharedMealDialogue) {
            sharedMealDialogue.remaining -= delta;
            if (sharedMealDialogue.remaining <= 0) {
                sharedMealDialogue = null;
            }
        }
        if (!state.sharedMeal) {
            return;
        }
        const result = rules.advanceSharedMeal(state, delta);
        if (!result.ok) {
            return;
        }
        if (result.arrived) {
            const npc = findNpcData(result.npcId);
            rules.addDialogueHistory(state, [{
                speaker: npc && npc.name && npc.name.es ? npc.name.es : 'Tu vecino',
                text: result.dialogue
            }]);
            sharedMealDialogue = {
                npcId: result.npcId,
                text: result.dialogue,
                remaining: SHARED_MEAL_EAT_SECONDS
            };
            showToast(`${npc ? npc.name.es : 'Tu vecino'}: ${result.dialogue}`);
            playAudio('dialogue');
        }
        if (result.finished) {
            sharedMealDialogue = null;
        }
        if (sharedMealOpen && (result.arrived || result.finished)) {
            renderSharedMealMenu();
        }
        if (result.arrived || result.finished) {
            updateHud();
            saveGame();
        }
    }

    function update(delta) {
        animationTime += delta;
        if (seedPressOpen) {
            setPrompt();
            return;
        }
        if (daySummaryOpen || dialogueHistoryOpen || farmLedgerOpen || cropRotationJournalOpen || fireflyGuideOpen || butterflyGuideOpen) {
            setPrompt();
            return;
        }
        if (!dialogue && !giftMenuOpen && !shopOpen && !forgeOpen && !seedMenuOpen && !decorationMenuOpen && !ordersOpen && !almanacOpen && !achievementOpen && !creatureAlbumOpen && !birdGuideOpen && !butterflyGuideOpen && !fishGuideOpen && !rumorBoardOpen && !cookingOpen && !preservingOpen && !controlsPanelOpen && !weatherJournalOpen && !cropRotationJournalOpen && !sharedMealOpen && !harvestShowcaseOpen && !seasonalFairOpen && !storageChestOpen && !fishPondOpen && !outfitMenuOpen && ui.savePanel.hidden && ui.snailRacePanel.hidden) {
            updatePlayer(delta);
            const events = rules.advanceHours(state, delta * 0.25, cropsById, data.evolutions.evolutions);
            updateReadyHarvestCounter();
            if (events.length > 0) {
                processEvents(events);
                updateHud();
                saveGame();
            }
        }
        updateSharedMeal(delta);
        updateFollower(delta);
        if (toastTimer > 0) {
            toastTimer -= delta;
            if (toastTimer <= 0) {
                ui.toast.classList.remove('visible');
            }
        }
        saveElapsed += delta;
        if (saveElapsed >= 5) {
            saveElapsed = 0;
            saveGame();
        }
        setPrompt();
    }

    function drawGround() {
        const season = rules.getSeasonForDay(state.day);
        const palette = SEASON_GROUND_PALETTES[season.id];
        if (state.location === 'greenhouse') {
            ctx.fillStyle = '#d7cba4';
            ctx.fillRect(0, 0, WORLD.width, WORLD.height);
            ctx.strokeStyle = '#c1b68f';
            ctx.lineWidth = 1;
            for (let x = 32; x < WORLD.width; x += WORLD.tile) {
                ctx.beginPath();
                ctx.moveTo(x, 44);
                ctx.lineTo(x, 408);
                ctx.stroke();
            }
            for (let y = 52; y < 408; y += WORLD.tile) {
                ctx.beginPath();
                ctx.moveTo(28, y);
                ctx.lineTo(740, y);
                ctx.stroke();
            }
            return;
        }
        for (let y = 0; y < WORLD.height; y += WORLD.tile) {
            for (let x = 0; x < WORLD.width; x += WORLD.tile) {
                const variation = ((x / WORLD.tile) * 7 + (y / WORLD.tile) * 11) % 4;
                ctx.fillStyle = palette.tiles[variation];
                ctx.fillRect(x, y, WORLD.tile, WORLD.tile);
                if (((x + y) / WORLD.tile) % 3 === 0) {
                    ctx.fillStyle = palette.highlight;
                    ctx.fillRect(x + 5, y + 8, 3, 2);
                    ctx.fillRect(x + 23, y + 24, 2, 3);
                    ctx.fillStyle = palette.shadow;
                    ctx.fillRect(x + 14, y + 18, 2, 2);
                    ctx.fillStyle = palette.accent;
                    ctx.fillRect(x + 19, y + 5, 2, 2);
                }
            }
        }

        if (state.location === 'farm') {
            ctx.fillStyle = '#d7bd80';
            ctx.fillRect(90, 133, 28, 93);
            ctx.fillRect(105, 190, 342, 25);
            ctx.fillRect(432, 189, 27, 259);
            ctx.fillRect(0, 272, 105, 28);
            drawPathDetails(90, 133, 28, 93, false);
            drawPathDetails(105, 190, 342, 25, true);
            drawPathDetails(432, 189, 27, 259, false);
            drawPathDetails(0, 272, 105, 28, true);
        } else if (state.location === 'village') {
            ctx.fillStyle = '#d7bd80';
            ctx.fillRect(0, 196, WORLD.width, 48);
            ctx.fillRect(360, 0, 48, WORLD.height);
            ctx.fillRect(16, 236, 36, WORLD.height - 236);
            drawPathDetails(0, 196, WORLD.width, 48, true);
            drawPathDetails(360, 0, 48, WORLD.height, false);
            drawPathDetails(16, 236, 36, WORLD.height - 236, false);
            ctx.fillStyle = '#b7a982';
            ctx.fillRect(290, 157, 184, 104);
            ctx.fillStyle = '#c8b994';
            ctx.fillRect(298, 165, 168, 88);
            ctx.fillStyle = '#d8c99e';
            ctx.fillRect(306, 173, 152, 72);
            ctx.strokeStyle = '#b2a57f';
            ctx.lineWidth = 1;
            for (let x = 322; x < 458; x += 24) {
                ctx.beginPath();
                ctx.moveTo(x, 174);
                ctx.lineTo(x, 244);
                ctx.stroke();
            }
            for (let y = 189; y < 245; y += 18) {
                ctx.beginPath();
                ctx.moveTo(307, y);
                ctx.lineTo(457, y);
                ctx.stroke();
            }
            ctx.fillStyle = '#8bb5a0';
            ctx.fillRect(356, 185, 56, 48);
            ctx.fillStyle = '#719b89';
            ctx.fillRect(360, 189, 48, 40);
            ctx.fillStyle = '#9dc6ae';
            ctx.fillRect(366, 195, 36, 4);
            ctx.fillRect(372, 213, 24, 3);
        } else if (state.location === 'meadow') {
            ctx.fillStyle = '#d4c38d';
            ctx.fillRect(574, 231, 164, 128);
            ctx.fillStyle = '#c6b47e';
            ctx.fillRect(580, 237, 152, 116);
            ctx.fillStyle = '#75b9bc';
            ctx.beginPath();
            ctx.moveTo(590, 242);
            ctx.lineTo(608, 238);
            ctx.lineTo(624, 242);
            ctx.lineTo(646, 237);
            ctx.lineTo(670, 241);
            ctx.lineTo(698, 238);
            ctx.lineTo(727, 245);
            ctx.lineTo(731, 332);
            ctx.lineTo(715, 346);
            ctx.lineTo(693, 342);
            ctx.lineTo(674, 349);
            ctx.lineTo(651, 344);
            ctx.lineTo(630, 350);
            ctx.lineTo(608, 343);
            ctx.lineTo(590, 348);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#a4d6c6';
            ctx.fillRect(593, 251, 8, 68);
            ctx.fillRect(608, 244, 30, 3);
            ctx.fillStyle = '#d6eee0';
            ctx.fillRect(623, 258, 22, 3);
            ctx.fillRect(665, 276, 19, 3);
            ctx.fillRect(630, 317, 28, 3);
            ctx.fillStyle = '#a6a17b';
            ctx.fillRect(578, 244, 5, 9);
            ctx.fillRect(713, 253, 7, 5);
            ctx.fillRect(600, 337, 6, 4);
            ctx.fillRect(719, 331, 6, 8);
            ctx.fillStyle = '#638c57';
            ctx.fillRect(606, 224, 2, 12);
            ctx.fillRect(611, 220, 2, 16);
            ctx.fillRect(614, 226, 2, 10);
            ctx.fillRect(705, 230, 2, 11);
            ctx.fillRect(710, 224, 2, 17);
            ctx.fillStyle = '#d7bd80';
            ctx.fillRect(0, 260, 120, 32);
            ctx.fillRect(350, 280, 36, 168);
            ctx.fillRect(350, 0, 36, 178);
            ctx.fillRect(350, 152, 418, 30);
            drawPathDetails(0, 260, 120, 32, true);
            drawPathDetails(350, 280, 36, 168, false);
            drawPathDetails(350, 0, 36, 178, false);
            drawPathDetails(350, 152, 418, 30, true);
            drawRiverbankDetails();
            drawStreamBridges();
            ctx.fillStyle = '#d7bd80';
            ctx.fillRect(350, 384, WORLD.width - 350, 40);
            drawPathDetails(350, 384, WORLD.width - 350, 40, true);
        } else if (state.location === 'meadow-riverbank') {
            ctx.fillStyle = '#6eafb1';
            ctx.fillRect(0, 112, 256, 184);
            ctx.fillStyle = '#91ced0';
            ctx.fillRect(18, 132, 218, 142);
            ctx.fillStyle = '#d7bd80';
            ctx.fillRect(0, 300, WORLD.width, 48);
            ctx.fillRect(560, 256, 40, 64);
            drawPathDetails(0, 300, WORLD.width, 48, true);
            drawPathDetails(560, 256, 40, 64, false);
            ctx.fillStyle = '#f0d98a';
            ctx.fillRect(58, 158, 4, 4);
            ctx.fillRect(198, 246, 3, 3);
        } else if (state.location === 'forest') {
            ctx.fillStyle = 'rgba(45, 78, 47, 0.18)';
            ctx.fillRect(0, 0, WORLD.width, WORLD.height);
            ctx.fillStyle = '#b99561';
            ctx.fillRect(0, 146, WORLD.width, 32);
            ctx.fillRect(352, 146, 32, 128);
            ctx.fillRect(224, 248, 368, 28);
            ctx.fillRect(544, 160, 32, 104);
            drawPathDetails(0, 146, WORLD.width, 32, true);
            drawPathDetails(352, 146, 32, 128, false);
            drawPathDetails(224, 248, 368, 28, true);
            drawPathDetails(544, 160, 32, 104, false);
        } else if (state.location === 'lookout') {
            ctx.fillStyle = '#34485f';
            ctx.fillRect(0, 0, WORLD.width, 212);
            ctx.fillStyle = '#465a68';
            ctx.beginPath();
            ctx.moveTo(0, 192);
            ctx.lineTo(112, 132);
            ctx.lineTo(216, 186);
            ctx.lineTo(338, 118);
            ctx.lineTo(474, 190);
            ctx.lineTo(624, 126);
            ctx.lineTo(WORLD.width, 185);
            ctx.lineTo(WORLD.width, 248);
            ctx.lineTo(0, 248);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#62794f';
            ctx.fillRect(0, 222, WORLD.width, WORLD.height - 222);
            ctx.fillStyle = '#d7bd80';
            ctx.fillRect(0, 340, 384, 40);
            ctx.fillRect(352, 200, 64, 180);
            drawPathDetails(0, 340, 384, 40, true);
            drawPathDetails(352, 200, 64, 180, false);
        }
    }

    function drawMeadowBridge() {
        const { x, y, w, h } = MEADOW_BRIDGE_BLOCKER;
        ctx.fillStyle = '#58432f';
        ctx.fillRect(x - 4, y - 5, w + 8, 5);
        ctx.fillRect(x - 4, y + h, w + 8, 5);
        ctx.fillStyle = '#a77b4e';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#75543a';
        for (let plankX = x + 3; plankX < x + w; plankX += 12) {
            ctx.fillRect(plankX, y + 2, 2, h - 4);
        }
        if (!state.meadowBridgeRepaired) {
            ctx.fillStyle = '#75b9bc';
            ctx.fillRect(606, y + 3, 14, h - 6);
            ctx.fillRect(655, y + 3, 11, h - 6);
            ctx.fillStyle = '#68482f';
            ctx.fillRect(599, y - 2, 8, 5);
            ctx.fillRect(666, y + h - 4, 9, 5);
        }
        ctx.fillStyle = '#f3e7c1';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PUENTE VIEJO', x + w / 2, y - 9);
    }

    function drawMeadowRiverbankLandmark() {
        const { x, y, name } = MEADOW_RIVERBANK_LANDMARK;
        ctx.fillStyle = '#6f604b';
        ctx.fillRect(x - 24, y + 13, 48, 5);
        ctx.fillStyle = '#847e70';
        ctx.fillRect(x - 15, y - 10, 30, 24);
        ctx.fillStyle = '#a59b85';
        ctx.fillRect(x - 11, y - 14, 22, 7);
        ctx.fillStyle = '#5c5548';
        ctx.fillRect(x - 2, y - 8, 2, 16);
        ctx.fillRect(x + 1, y - 2, 5, 2);
        ctx.fillStyle = '#f3e7c1';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(name.toUpperCase(), x, y - 20);
    }

    function drawRiverbankDetails() {
        const collected = new Set(state.riverDebrisCollected || []);
        if (RIVER_DEBRIS.every((debris) => collected.has(debris.id))) {
            for (const debris of RIVER_DEBRIS) {
                ctx.fillStyle = '#638c57';
                ctx.fillRect(debris.x - 1, debris.y - 7, 2, 10);
                ctx.fillRect(debris.x - 5, debris.y - 3, 5, 2);
                ctx.fillRect(debris.x + 1, debris.y - 5, 5, 2);
                ctx.fillStyle = '#f0d98a';
                ctx.fillRect(debris.x - 5, debris.y - 6, 2, 2);
                ctx.fillRect(debris.x + 4, debris.y - 1, 2, 2);
            }
            return;
        }

        for (const debris of RIVER_DEBRIS) {
            if (collected.has(debris.id)) {
                continue;
            }
            ctx.fillStyle = '#5c5649';
            ctx.fillRect(debris.x - 5, debris.y + 4, 11, 2);
            if (debris.id === 'botella_ribera') {
                ctx.fillStyle = '#4f8990';
                ctx.fillRect(debris.x - 3, debris.y - 4, 7, 9);
                ctx.fillRect(debris.x - 1, debris.y - 7, 3, 3);
                ctx.fillStyle = '#9fd1c5';
                ctx.fillRect(debris.x - 1, debris.y - 2, 2, 5);
            } else if (debris.id === 'envoltorio_ribera') {
                ctx.fillStyle = '#d5a74e';
                ctx.fillRect(debris.x - 5, debris.y - 3, 10, 7);
                ctx.fillStyle = '#f0d47a';
                ctx.fillRect(debris.x - 3, debris.y - 2, 5, 2);
                ctx.fillRect(debris.x + 3, debris.y + 1, 2, 2);
            } else {
                ctx.fillStyle = '#9b6650';
                ctx.fillRect(debris.x - 4, debris.y - 4, 8, 9);
                ctx.fillStyle = '#d9a276';
                ctx.fillRect(debris.x - 2, debris.y - 2, 4, 2);
                ctx.fillRect(debris.x - 3, debris.y + 3, 6, 1);
            }
        }
    }

    function drawStreamBridges() {
        if (state.location !== 'meadow') {
            return;
        }
        for (const bridge of STREAM_BRIDGES) {
            const built = state.streamBridges.includes(bridge.id);
            if (built) {
                ctx.fillStyle = '#79543b';
                ctx.fillRect(bridge.x, bridge.y, bridge.width, bridge.height);
                ctx.fillStyle = '#b48355';
                for (let x = bridge.x + 5; x < bridge.x + bridge.width - 3; x += 12) {
                    ctx.fillRect(x, bridge.y + 4, 8, bridge.height - 8);
                }
                ctx.fillStyle = '#60422f';
                ctx.fillRect(bridge.x, bridge.y, bridge.width, 3);
                ctx.fillRect(bridge.x, bridge.y + bridge.height - 3, bridge.width, 3);
            } else {
                ctx.fillStyle = '#79543b';
                ctx.fillRect(bridge.x, bridge.y + 3, 25, bridge.height - 6);
                ctx.fillRect(bridge.x + bridge.width - 25, bridge.y + 3, 25, bridge.height - 6);
                ctx.fillStyle = '#b48355';
                ctx.fillRect(bridge.x + 3, bridge.y + 7, 18, 3);
                ctx.fillRect(bridge.x + bridge.width - 21, bridge.y + 7, 18, 3);
                ctx.fillRect(bridge.x + 3, bridge.y + bridge.height - 10, 18, 3);
                ctx.fillRect(bridge.x + bridge.width - 21, bridge.y + bridge.height - 10, 18, 3);
            }
        }
    }

    function drawPathDetails(x, y, width, height, horizontal) {
        ctx.strokeStyle = '#c2a66f';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
        ctx.fillStyle = '#c9aa6e';
        if (horizontal) {
            for (let tileX = x + 12; tileX < x + width - 4; tileX += 24) {
                ctx.fillRect(tileX, y + 3, 1, height - 6);
            }
            for (let tileX = x + 5; tileX < x + width - 5; tileX += 31) {
                ctx.fillRect(tileX, y + Math.floor(height / 2), 5, 2);
            }
        } else {
            for (let tileY = y + 12; tileY < y + height - 4; tileY += 24) {
                ctx.fillRect(x + 3, tileY, width - 6, 1);
            }
            for (let tileY = y + 5; tileY < y + height - 5; tileY += 31) {
                ctx.fillRect(x + Math.floor(width / 2), tileY, 2, 5);
            }
        }
    }

    function drawHouseInterior() {
        ctx.fillStyle = '#d8b27a';
        ctx.fillRect(0, 0, WORLD.width, WORLD.height);
        ctx.fillStyle = '#c99a61';
        for (let y = 48; y < 408; y += 32) {
            const offset = (y / 32) % 2 ? 0 : 16;
            for (let x = 28 + offset; x < 740; x += 32) {
                ctx.fillRect(x, y, 2, 32);
            }
            ctx.fillRect(28, y, 712, 2);
        }

        ctx.fillStyle = '#8b5e43';
        ctx.fillRect(0, 0, WORLD.width, 40);
        ctx.fillRect(0, 40, 28, WORLD.height - 40);
        ctx.fillRect(740, 40, 28, WORLD.height - 40);
        ctx.fillRect(0, 408, 344, 40);
        ctx.fillRect(424, 408, WORLD.width - 424, 40);
        ctx.fillStyle = '#d8bd8b';
        ctx.fillRect(312, 0, 144, 30);
        ctx.fillStyle = '#6f9ca0';
        ctx.fillRect(348, 8, 72, 22);
        ctx.fillStyle = '#f1daa2';
        ctx.fillRect(382, 8, 4, 22);
        ctx.fillRect(348, 18, 72, 3);

        ctx.fillStyle = '#79523b';
        ctx.fillRect(226, 52, 30, 22);
        ctx.fillRect(486, 52, 30, 22);
        ctx.fillStyle = '#e6d3a6';
        ctx.fillRect(229, 55, 24, 16);
        ctx.fillRect(489, 55, 24, 16);
        ctx.fillStyle = '#6f9c68';
        ctx.fillRect(232, 60, 8, 8);
        ctx.fillStyle = '#d1883d';
        ctx.fillRect(242, 58, 8, 10);
        ctx.fillStyle = '#7fa9a2';
        ctx.fillRect(492, 58, 18, 10);
        ctx.fillStyle = '#e9d39e';
        ctx.fillRect(494, 60, 14, 2);

        ctx.fillStyle = '#8b5e43';
        ctx.fillRect(220, 280, 286, 72);
        ctx.fillStyle = '#c86e4e';
        ctx.fillRect(226, 286, 274, 60);
        ctx.fillStyle = '#e3b16b';
        ctx.fillRect(236, 296, 254, 40);
        ctx.fillStyle = '#f0d7a4';
        ctx.fillRect(248, 304, 230, 2);
        ctx.fillRect(248, 326, 230, 2);
        ctx.fillStyle = '#a94f3c';
        ctx.fillRect(358, 296, 10, 40);

        ctx.fillStyle = '#b67b50';
        ctx.fillRect(70, 78, 130, 52);
        ctx.fillStyle = '#ddbd88';
        ctx.fillRect(78, 86, 114, 38);
        ctx.fillStyle = '#996b48';
        ctx.fillRect(80, 90, 110, 8);
        ctx.fillStyle = '#f0d7a4';
        ctx.fillRect(84, 100, 102, 20);

        ctx.fillStyle = '#8f6246';
        ctx.fillRect(516, 80, 172, 96);
        ctx.fillStyle = '#f0e2c2';
        ctx.fillRect(520, 84, 164, 88);
        ctx.fillStyle = '#71936a';
        ctx.fillRect(524, 116, 156, 52);
        ctx.fillStyle = '#c9bb9a';
        ctx.fillRect(526, 88, 46, 28);
        ctx.fillStyle = '#fff4d8';
        ctx.fillRect(531, 92, 36, 20);
        ctx.fillStyle = '#d7c59f';
        ctx.fillRect(520, 168, 164, 8);

        ctx.fillStyle = '#9b6a48';
        ctx.fillRect(294, 134, 148, 72);
        ctx.fillStyle = '#d5a56e';
        ctx.fillRect(300, 128, 136, 62);
        ctx.fillStyle = '#704d37';
        ctx.fillRect(312, 192, 8, 22);
        ctx.fillRect(416, 192, 8, 22);
        ctx.fillStyle = '#a87550';
        ctx.fillRect(560, 246, 140, 34);
        ctx.fillStyle = '#d9bc8d';
        ctx.fillRect(566, 252, 128, 22);

        ctx.fillStyle = '#74513b';
        ctx.fillRect(98, 198, 100, 58);
        ctx.fillStyle = '#b88957';
        ctx.fillRect(104, 202, 88, 44);
        ctx.fillStyle = '#e3d3a6';
        ctx.fillRect(110, 206, 76, 15);
        ctx.fillStyle = '#51473d';
        ctx.fillRect(118, 222, 22, 20);
        ctx.fillStyle = '#975c3f';
        ctx.fillRect(121, 225, 16, 14);
        ctx.fillStyle = '#55544c';
        ctx.fillRect(154, 212, 29, 25);
        ctx.fillStyle = '#cbb68a';
        ctx.fillRect(159, 216, 19, 15);
        ctx.fillStyle = '#624331';
        ctx.fillRect(163, 219, 11, 10);

        ctx.fillStyle = '#74513b';
        ctx.fillRect(222, 198, 52, 48);
        ctx.fillStyle = '#b88957';
        ctx.fillRect(226, 202, 44, 40);
        ctx.fillStyle = '#e3d3a6';
        ctx.fillRect(229, 218, 38, 3);
        ctx.fillStyle = '#628b78';
        for (const jarX of [230, 239, 248, 257]) {
            ctx.fillRect(jarX, 207, 7, 10);
            ctx.fillStyle = '#d8bd80';
            ctx.fillRect(jarX, 205, 7, 2);
            ctx.fillStyle = '#628b78';
        }
        ctx.fillStyle = '#9b6a48';
        ctx.fillRect(227, 231, 42, 4);

        ctx.fillStyle = '#9d704b';
        ctx.fillRect(332, 396, 104, 12);
        ctx.fillStyle = '#d7af72';
        ctx.fillRect(346, 386, 76, 20);
        ctx.fillStyle = '#6e4a35';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FOGÓN', HOUSE_STOVE.x, 194);
        ctx.fillText('FRASCOS', HOUSE_PRESERVING_STATION.x, 194);
        ctx.fillText('JARDÍN', HOUSE_EXIT.x, 383);
        drawHouseFurniture();
        drawDecorationPreview();
    }

    function drawGrandmaHouseInterior() {
        ctx.fillStyle = '#d7c79d';
        ctx.fillRect(0, 0, WORLD.width, WORLD.height);
        ctx.fillStyle = '#bda879';
        for (let y = 48; y < 408; y += 32) {
            const offset = (y / 32) % 2 ? 0 : 16;
            for (let x = 28 + offset; x < 740; x += 32) {
                ctx.fillRect(x, y, 2, 32);
            }
            ctx.fillRect(28, y, 712, 2);
        }

        ctx.fillStyle = '#69714e';
        ctx.fillRect(0, 0, WORLD.width, 40);
        ctx.fillRect(0, 40, 28, WORLD.height - 40);
        ctx.fillRect(740, 40, 28, WORLD.height - 40);
        ctx.fillRect(0, 408, 344, 40);
        ctx.fillRect(424, 408, WORLD.width - 424, 40);
        ctx.fillStyle = '#c9bd91';
        ctx.fillRect(322, 0, 124, 30);
        ctx.fillStyle = '#829b9a';
        ctx.fillRect(348, 8, 72, 22);
        ctx.fillStyle = '#e6d9ac';
        ctx.fillRect(382, 8, 4, 22);
        ctx.fillRect(348, 18, 72, 3);

        ctx.fillStyle = '#5c6846';
        ctx.fillRect(226, 52, 34, 24);
        ctx.fillStyle = '#ded0a6';
        ctx.fillRect(230, 56, 26, 16);
        ctx.fillStyle = '#9b624c';
        ctx.fillRect(233, 59, 8, 10);
        ctx.fillStyle = '#73865a';
        ctx.fillRect(244, 59, 9, 10);
        ctx.fillStyle = '#5c6846';
        ctx.fillRect(482, 52, 34, 24);
        ctx.fillStyle = '#ded0a6';
        ctx.fillRect(486, 56, 26, 16);
        ctx.fillStyle = '#d5a74e';
        ctx.fillRect(489, 59, 20, 10);

        ctx.fillStyle = '#8b7352';
        ctx.fillRect(220, 252, 300, 88);
        ctx.fillStyle = '#a84f4a';
        ctx.fillRect(226, 258, 288, 76);
        ctx.fillStyle = '#ddc991';
        ctx.fillRect(236, 268, 268, 56);
        ctx.fillStyle = '#79916a';
        ctx.fillRect(244, 276, 252, 2);
        ctx.fillRect(244, 314, 252, 2);
        ctx.fillStyle = '#d6a64f';
        ctx.fillRect(358, 268, 4, 56);

        ctx.fillStyle = '#73533c';
        ctx.fillRect(70, 76, 130, 58);
        ctx.fillStyle = '#a7784e';
        ctx.fillRect(76, 82, 118, 46);
        ctx.fillStyle = '#e1c98d';
        ctx.fillRect(78, 96, 114, 4);
        ctx.fillRect(78, 113, 114, 4);
        ctx.fillStyle = '#a94f3c';
        ctx.fillRect(86, 85, 10, 10);
        ctx.fillRect(108, 85, 8, 10);
        ctx.fillStyle = '#628259';
        ctx.fillRect(132, 85, 11, 10);
        ctx.fillStyle = '#d7b85f';
        ctx.fillRect(158, 85, 9, 10);
        ctx.fillStyle = '#7b5b43';
        ctx.fillRect(178, 85, 8, 10);

        ctx.fillStyle = '#8b6246';
        ctx.fillRect(526, 76, 166, 58);
        ctx.fillStyle = '#d1b988';
        ctx.fillRect(532, 82, 154, 46);
        ctx.fillStyle = '#8a6847';
        ctx.fillRect(538, 88, 42, 34);
        ctx.fillRect(586, 88, 42, 34);
        ctx.fillRect(634, 88, 42, 34);
        ctx.fillStyle = '#d7c69a';
        ctx.fillRect(543, 93, 32, 24);
        ctx.fillRect(591, 93, 32, 24);
        ctx.fillRect(639, 93, 32, 24);

        ctx.fillStyle = '#a67b50';
        ctx.fillRect(286, 154, 156, 62);
        ctx.fillStyle = '#e1cb9c';
        ctx.fillRect(294, 160, 140, 50);
        ctx.fillStyle = '#b85f50';
        ctx.fillRect(300, 176, 128, 28);
        ctx.fillStyle = '#d8a56e';
        ctx.fillRect(304, 180, 34, 20);
        ctx.fillRect(344, 180, 38, 20);
        ctx.fillRect(388, 180, 36, 20);
        ctx.fillStyle = '#f0dfb8';
        ctx.fillRect(304, 164, 34, 10);
        ctx.fillStyle = '#8b6246';
        ctx.fillRect(300, 210, 8, 18);
        ctx.fillRect(420, 210, 8, 18);

        ctx.fillStyle = '#a08c64';
        ctx.fillRect(252, 256, 258, 104);
        ctx.fillStyle = '#d4c38f';
        ctx.fillRect(260, 264, 242, 88);
        ctx.fillStyle = '#8c7954';
        ctx.fillRect(272, 276, 218, 4);
        ctx.fillRect(272, 336, 218, 4);
        ctx.fillRect(280, 284, 4, 44);
        ctx.fillRect(478, 284, 4, 44);

        ctx.fillStyle = '#9d704b';
        ctx.fillRect(332, 396, 104, 12);
        ctx.fillStyle = '#d7c08a';
        ctx.fillRect(346, 386, 76, 20);
        ctx.fillStyle = '#6e4a35';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('VILLA', GRANDMA_HOUSE_EXIT.x, 383);
        ctx.fillStyle = '#f2e5bf';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('CASA DE LA ABUELA', 384, 58);
    }

    function drawBuilding(x, y, width, bodyHeight, roofColor, wallColor, label) {
        ctx.fillStyle = '#684c37';
        ctx.fillRect(x + 9, y + 18, width - 18, bodyHeight);
        ctx.fillStyle = wallColor;
        ctx.fillRect(x + 12, y + 22, width - 24, bodyHeight - 4);
        ctx.fillStyle = '#f0d7a4';
        ctx.fillRect(x + 15, y + bodyHeight + 13, width - 30, 3);
        ctx.fillStyle = roofColor;
        ctx.beginPath();
        ctx.moveTo(x, y + 28);
        ctx.lineTo(x + width / 2, y);
        ctx.lineTo(x + width, y + 28);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(58, 45, 44, 0.18)';
        for (let offset = 8; offset < 25; offset += 8) {
            ctx.fillRect(x + offset, y + offset, width - offset * 2, 2);
        }

        const windowY = y + 38;
        const windowWidth = width >= 110 ? 18 : 12;
        const windowXs = width >= 110
            ? [x + 22, x + width - 40]
            : [x + 16, x + width - 28];
        for (const windowX of windowXs) {
            ctx.fillStyle = '#715443';
            ctx.fillRect(windowX - 2, windowY - 2, windowWidth + 4, 20);
            ctx.fillStyle = '#91b5ae';
            ctx.fillRect(windowX, windowY, windowWidth, 14);
            ctx.fillStyle = '#d7e4c5';
            ctx.fillRect(windowX + 2, windowY + 2, Math.max(4, windowWidth / 3), 4);
            ctx.fillStyle = '#6e7865';
            ctx.fillRect(windowX + Math.floor(windowWidth / 2), windowY, 2, 14);
            ctx.fillRect(windowX, windowY + 6, windowWidth, 2);
            ctx.fillStyle = '#8b6345';
            ctx.fillRect(windowX - 2, windowY + 15, windowWidth + 4, 3);
        }

        ctx.fillStyle = '#624333';
        ctx.fillRect(x + width / 2 - 11, y + bodyHeight - 5, 22, 38);
        ctx.fillStyle = '#9b6b47';
        ctx.fillRect(x + width / 2 - 7, y + bodyHeight - 1, 14, 29);
        ctx.fillStyle = '#d9c996';
        ctx.fillRect(x + width / 2 - 5, y + bodyHeight + 10, 3, 3);
        ctx.fillStyle = '#5d5547';
        ctx.fillRect(x + width / 2 + 15, y + bodyHeight + 3, 4, 12);
        ctx.fillStyle = '#e5c777';
        ctx.fillRect(x + width / 2 + 14, y + bodyHeight + 2, 6, 4);
        ctx.fillStyle = '#37583d';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + width / 2, y - 5);
    }

    function drawFarmMonument() {
        const stage = rules.getFarmMonumentProgress(state).stage;
        const { x, y } = FARM_MONUMENT_POSITION;
        ctx.fillStyle = '#6e604a';
        ctx.fillRect(x + 2, y + 46, 44, 8);
        ctx.fillStyle = stage >= 1 ? '#c1ae81' : '#928573';
        ctx.fillRect(x + 6, y + 37, 36, 9);
        if (stage === 0) {
            ctx.fillStyle = '#89816e';
            ctx.fillRect(x + 10, y + 28, 12, 9);
            ctx.fillRect(x + 24, y + 32, 13, 5);
        } else {
            ctx.fillStyle = stage >= 2 ? '#829987' : '#a89a7d';
            ctx.fillRect(x + 12, y + 24, 32, 13);
            ctx.fillStyle = '#d7c99f';
            ctx.fillRect(x + 17, y + 27, 22, 3);
            if (stage >= 2) {
                ctx.fillStyle = '#657d73';
                ctx.fillRect(x + 17, y + 11, 22, 13);
                ctx.fillStyle = '#c9d6ad';
                ctx.fillRect(x + 22, y + 15, 12, 3);
            }
            if (stage >= 3) {
                ctx.fillStyle = '#e6c76d';
                ctx.fillRect(x + 24, y + 2, 8, 9);
                ctx.fillRect(x + 21, y + 5, 14, 3);
            }
        }
        ctx.fillStyle = '#f6e8c1';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MONUMENTO', x + 24, y - 2);
    }

    function drawFarmStorageChest() {
        const { x, y, w, h } = FARM_STORAGE_CHEST;
        ctx.fillStyle = '#63794d';
        ctx.fillRect(x - 2, y + h - 2, w + 4, 5);
        ctx.fillStyle = '#714a2e';
        ctx.fillRect(x + 2, y + 10, w - 4, h - 12);
        ctx.fillStyle = '#a8753f';
        ctx.fillRect(x, y + 4, w, 13);
        ctx.fillStyle = '#c49354';
        ctx.fillRect(x + 3, y + 6, w - 6, 4);
        ctx.fillStyle = '#68452d';
        ctx.fillRect(x + 14, y + 5, 4, h - 8);
        ctx.fillStyle = '#e6c777';
        ctx.fillRect(x + 14, y + 15, 4, 5);
        ctx.fillStyle = '#fff0c8';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('COFRE', x + w / 2, y - 3);
    }

    function drawFarmMailbox() {
        const { x, y } = FARM_MAILBOX_POSITION;
        ctx.fillStyle = '#63794d';
        ctx.fillRect(x + 5, y + 26, 18, 4);
        ctx.fillStyle = '#76523a';
        ctx.fillRect(x + 10, y + 16, 4, 14);
        ctx.fillStyle = '#4d7882';
        ctx.fillRect(x + 2, y + 5, 20, 14);
        ctx.fillStyle = '#d1b66d';
        ctx.fillRect(x + 4, y + 8, 16, 3);
        ctx.fillStyle = '#e6d7b5';
        ctx.fillRect(x + 4, y + 13, 16, 3);
        if (state.seedOrders.length > 0) {
            ctx.fillStyle = '#c95b45';
            ctx.fillRect(x + 21, y + 2, 3, 10);
            ctx.fillRect(x + 22, y + 2, 7, 4);
        }
        ctx.fillStyle = '#fff0c8';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BUZÓN', x + 12, y - 3);
        const target = findInteractionTarget();
        if (target && target.type === 'seed-mailbox') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 2, y - 5, 28, 38);
        }
    }

    function drawRainwaterTank() {
        const { x, y } = RAINWATER_TANK_POSITION;
        const progress = rules.getRainwaterTankProgress(state);
        ctx.fillStyle = '#63794d';
        ctx.fillRect(x - 2, y + 27, 36, 5);
        if (progress.built) {
            ctx.fillStyle = '#657a75';
            ctx.fillRect(x + 4, y + 5, 24, 22);
            ctx.fillStyle = '#a9b5a8';
            ctx.fillRect(x + 7, y + 7, 18, 18);
            const waterHeight = Math.round(progress.water / progress.capacity * 14);
            if (waterHeight > 0) {
                ctx.fillStyle = '#5da8bd';
                ctx.fillRect(x + 8, y + 23 - waterHeight, 16, waterHeight);
            }
            ctx.fillStyle = '#566c66';
            ctx.fillRect(x + 2, y + 3, 28, 4);
            ctx.fillRect(x + 13, y, 6, 4);
        } else {
            ctx.fillStyle = '#8e6e47';
            ctx.fillRect(x + 4, y + 18, 24, 4);
            ctx.fillRect(x + 7, y + 11, 4, 9);
            ctx.fillRect(x + 21, y + 11, 4, 9);
            ctx.fillStyle = '#f2e7c7';
            ctx.font = 'bold 6px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('OBRA', x + 16, y + 9);
        }
        ctx.fillStyle = '#f6e8c1';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DEPÓSITO', x + 16, y - 3);
        const target = findInteractionTarget();
        if (target && target.type === 'rainwater-tank') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 1, y - 4, 34, 37);
        }
    }

    function drawWeatherStation() {
        const { x, y } = WEATHER_STATION_POSITION;
        ctx.fillStyle = '#63794d';
        ctx.fillRect(x - 2, y + 27, 36, 5);
        if (state.weatherStationBuilt) {
            ctx.fillStyle = '#6f5438';
            ctx.fillRect(x + 14, y + 13, 4, 15);
            ctx.fillStyle = '#765a3b';
            ctx.fillRect(x + 5, y + 5, 23, 16);
            ctx.fillStyle = '#c9d6c3';
            ctx.fillRect(x + 7, y + 7, 19, 12);
            ctx.fillStyle = '#e8b94f';
            ctx.fillRect(x + 11, y + 10, 5, 5);
            ctx.fillStyle = '#6a97a0';
            ctx.fillRect(x + 18, y + 9, 2, 8);
            ctx.fillStyle = '#a34d3e';
            ctx.fillRect(x + 18, y + 9, 2, 4);
            ctx.fillStyle = '#8b6844';
            ctx.fillRect(x + 3, y + 3, 27, 3);
            ctx.fillRect(x + 13, y, 7, 4);
        } else {
            ctx.fillStyle = '#8e6e47';
            ctx.fillRect(x + 4, y + 18, 24, 4);
            ctx.fillRect(x + 7, y + 11, 4, 9);
            ctx.fillRect(x + 21, y + 11, 4, 9);
            ctx.fillStyle = '#f2e7c7';
            ctx.font = 'bold 6px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('OBRA', x + 16, y + 9);
        }
        ctx.fillStyle = '#f6e8c1';
        ctx.font = 'bold 6px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('OBSERVATORIO', x + 16, y - 3);
        const target = findInteractionTarget();
        if (target && target.type === 'weather-station') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 1, y - 4, 34, 37);
        }
    }

    function drawVillageMealTable() {
        const { x, y, width, height } = VILLAGE_MEAL_TABLE;
        ctx.fillStyle = '#63794d';
        ctx.fillRect(x - 4, y + height - 1, width + 8, 4);
        ctx.fillStyle = '#795235';
        ctx.fillRect(x + 5, y + height - 4, 5, 10);
        ctx.fillRect(x + width - 10, y + height - 4, 5, 10);
        ctx.fillStyle = '#8c5e39';
        ctx.fillRect(x - 2, y - 2, width + 4, height);
        ctx.fillStyle = '#b9824b';
        ctx.fillRect(x, y, width, height - 3);
        ctx.fillStyle = '#d9ac68';
        ctx.fillRect(x + 3, y + 3, width - 6, 3);
        ctx.fillStyle = '#fff0c8';
        ctx.fillRect(x + 12, y + 8, 10, 5);
        ctx.fillRect(x + 42, y + 8, 10, 5);
        ctx.fillStyle = '#9b6242';
        ctx.fillRect(x + 16, y + 9, 3, 3);
        ctx.fillRect(x + 46, y + 9, 3, 3);
        ctx.fillStyle = '#f6e8c1';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MESA COMÚN', x + width / 2, y - 7);
    }

    function drawVillageHarvestShowcase() {
        const { x, y, width, height, centerX } = VILLAGE_HARVEST_SHOWCASE;
        const progress = rules.getHarvestShowcaseProgress(state, data.crops);
        ctx.fillStyle = '#63794d';
        ctx.fillRect(x - 4, y + height - 1, width + 8, 4);
        ctx.fillStyle = '#795235';
        ctx.fillRect(x + 4, y + height - 4, 5, 10);
        ctx.fillRect(x + width - 9, y + height - 4, 5, 10);
        ctx.fillStyle = '#9b6b43';
        ctx.fillRect(x - 2, y - 2, width + 4, height);
        ctx.fillStyle = '#d9ac68';
        ctx.fillRect(x, y, width, height - 3);
        ctx.fillStyle = '#f6e8c1';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('EXHIBICIÓN', centerX, y - 7);

        if (progress.item) {
            ctx.fillStyle = progress.item.category === 'crop' ? '#4f8547' : '#f5ead1';
            ctx.beginPath();
            ctx.ellipse(centerX, y + 12, 12, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = progress.item.category === 'crop' ? '#9cce63' : '#d69a55';
            ctx.fillRect(centerX - 4, y + 8, 8, 7);
            ctx.fillStyle = '#f6e8c1';
            ctx.font = 'bold 5px sans-serif';
            ctx.fillText(progress.item.category === 'crop' ? 'COSECHA' : 'PLATO', centerX, y + height + 10);
        } else {
            ctx.fillStyle = '#4f8547';
            ctx.fillRect(centerX - 2, y + 7, 4, 12);
            ctx.fillStyle = '#9cce63';
            ctx.fillRect(centerX - 9, y + 7, 8, 4);
            ctx.fillRect(centerX + 1, y + 3, 8, 4);
        }

        const target = findInteractionTarget();
        if (target && target.type === 'harvest-showcase') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 7, y - 7, width + 14, height + 14);
        }
    }

    function drawVillageRumorBoard() {
        const { x, y, width, height, centerX } = VILLAGE_RUMOR_BOARD;
        ctx.fillStyle = '#63794d';
        ctx.fillRect(x - 3, y + height - 2, width + 6, 4);
        ctx.fillStyle = '#704a2e';
        ctx.fillRect(x + 4, y + height - 4, 5, 10);
        ctx.fillRect(x + width - 9, y + height - 4, 5, 10);
        ctx.fillStyle = '#8a5a36';
        ctx.fillRect(x - 2, y - 2, width + 4, height);
        ctx.fillStyle = '#344b3b';
        ctx.fillRect(x + 2, y + 2, width - 4, height - 7);
        ctx.fillStyle = '#e8d095';
        ctx.font = 'bold 6px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('AVISOS', centerX, y + 14);
        ctx.fillStyle = '#fff0c8';
        ctx.fillRect(x + 8, y + 20, 6, 2);
        ctx.fillRect(x + 18, y + 20, 7, 2);
        ctx.fillRect(x + 7, y + 26, 18, 2);
        if (findInteractionTarget()?.type === 'rumor-board') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 7, y - 7, width + 14, height + 14);
        }
    }

    function drawVillageBarterStall() {
        const { x, y, width } = VILLAGE_BARTER_STALL;
        ctx.fillStyle = '#704b35';
        ctx.fillRect(x - 7, y + 15, width + 14, 23);
        ctx.fillStyle = '#d4a450';
        ctx.fillRect(x - 8, y - 2, width + 16, 17);
        ctx.fillStyle = '#a64e3c';
        ctx.fillRect(x - 8, y - 2, width + 16, 6);
        ctx.fillStyle = '#82573b';
        ctx.fillRect(x - 4, y + 15, width + 8, 4);
        ctx.fillStyle = '#f6e8c1';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TRUEQUE', x + width / 2, y - 7);
    }

    function drawSeasonalFairStall() {
        if (!rules.isSeasonalFairDay(state.day)) {
            return;
        }
        const { x, y, width, centerX } = SEASONAL_FAIR_STALL;
        ctx.fillStyle = '#63794d';
        ctx.fillRect(x - 4, y + 34, width + 8, 4);
        ctx.fillStyle = '#704b35';
        ctx.fillRect(x + 4, y + 14, width - 8, 20);
        ctx.fillStyle = '#d4a450';
        ctx.fillRect(x - 4, y - 2, width + 8, 17);
        ctx.fillStyle = '#a64e3c';
        ctx.fillRect(x - 4, y - 2, width + 8, 6);
        ctx.fillStyle = '#f6e8c1';
        ctx.fillRect(x + 9, y + 2, 8, 10);
        ctx.fillRect(x + 27, y + 2, 8, 10);
        ctx.fillRect(x + 45, y + 2, 8, 10);
        ctx.fillStyle = '#f6e8c1';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FERIA', centerX, y - 7);
        const target = findInteractionTarget();
        if (target && target.type === 'seasonal-fair-stall') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 9, y - 7, width + 18, 49);
        }
    }

    function drawVillageTravelingTheater() {
        if (state.location !== 'village' || !rules.getTravelingTheaterVisit(state)) {
            return;
        }
        const { x, y, width, centerX } = VILLAGE_TRAVELING_THEATER;
        ctx.fillStyle = '#4d6243';
        ctx.fillRect(x - 4, y + 37, width + 8, 4);
        ctx.fillStyle = '#704b35';
        ctx.fillRect(x + 5, y + 18, width - 10, 20);
        ctx.fillStyle = '#d4a450';
        ctx.fillRect(x - 3, y + 1, width + 6, 18);
        ctx.fillStyle = '#6f4964';
        ctx.fillRect(x - 3, y + 1, width + 6, 6);
        ctx.fillStyle = '#f6e8c1';
        ctx.fillRect(x + 10, y + 5, 8, 11);
        ctx.fillRect(x + 27, y + 5, 8, 11);
        ctx.fillRect(x + 44, y + 5, 8, 11);
        ctx.fillRect(x + 61, y + 5, 8, 11);
        ctx.fillStyle = '#f6e8c1';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TEATRO', centerX, y - 6);
        const target = findInteractionTarget();
        if (target && target.type === 'traveling-theater') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 8, y - 8, width + 16, 54);
        }
    }

    function drawRestSpots() {
        const target = findInteractionTarget();
        for (const spot of REST_SPOTS.filter((item) => item.location === state.location)) {
            if (spot.type === 'bench') {
                ctx.fillStyle = '#624630';
                ctx.fillRect(spot.drawX - 2, spot.drawY + 13, 36, 3);
                ctx.fillStyle = '#8b5d3d';
                ctx.fillRect(spot.drawX + 2, spot.drawY + 3, 28, 5);
                ctx.fillStyle = '#bf8955';
                ctx.fillRect(spot.drawX, spot.drawY, 32, 5);
                ctx.fillStyle = '#704a32';
                ctx.fillRect(spot.drawX + 4, spot.drawY + 5, 4, 9);
                ctx.fillRect(spot.drawX + 24, spot.drawY + 5, 4, 9);
                ctx.fillStyle = '#f6e8c1';
                ctx.font = 'bold 6px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('BANCA', spot.x, spot.drawY - 4);
            } else {
                ctx.fillStyle = 'rgba(88, 63, 39, 0.55)';
                ctx.beginPath();
                ctx.ellipse(spot.x, spot.y + 5, 21, 12, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#8a7554';
                for (const stone of [[-16, 5], [-9, 12], [5, 12], [15, 5], [8, -4], [-7, -5]]) {
                    ctx.beginPath();
                    ctx.arc(spot.x + stone[0], spot.y + stone[1], 4, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.fillStyle = '#704a32';
                ctx.fillRect(spot.x - 12, spot.y + 2, 24, 4);
                ctx.fillStyle = '#d57736';
                ctx.beginPath();
                ctx.moveTo(spot.x - 9, spot.y + 4);
                ctx.lineTo(spot.x - 5, spot.y - 7 - Math.sin(animationTime * 5) * 2);
                ctx.lineTo(spot.x, spot.y - 1);
                ctx.lineTo(spot.x + 5, spot.y - 11 - Math.cos(animationTime * 4) * 2);
                ctx.lineTo(spot.x + 10, spot.y + 4);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#ffd36e';
                ctx.beginPath();
                ctx.moveTo(spot.x - 4, spot.y + 3);
                ctx.lineTo(spot.x, spot.y - 5 - Math.sin(animationTime * 5) * 2);
                ctx.lineTo(spot.x + 5, spot.y + 3);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#f6e8c1';
                ctx.font = 'bold 6px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('FOGATA', spot.x, spot.drawY - 3);
            }
            if (target && target.type === 'rest-spot' && target.spot.id === spot.id) {
                ctx.strokeStyle = '#ffed91';
                ctx.lineWidth = 2;
                ctx.strokeRect(spot.blocker.x - 5, spot.blocker.y - 5,
                    spot.blocker.w + 10, spot.blocker.h + 10);
            }
        }
    }

    function drawTravelingMerchantStall() {
        const visit = rules.getTravelingMerchantVisit(state.day, data.crops);
        if (state.location !== 'village' || !visit) {
            return;
        }
        const { x, y, width, centerX } = VILLAGE_TRAVELING_MERCHANT_STALL;
        ctx.fillStyle = '#63794d';
        ctx.fillRect(x - 4, y + 34, width + 8, 4);
        ctx.fillStyle = '#704b35';
        ctx.fillRect(x + 4, y + 14, width - 8, 20);
        ctx.fillStyle = '#d4a450';
        ctx.fillRect(x - 4, y - 2, width + 8, 17);
        ctx.fillStyle = '#5c6e8d';
        ctx.fillRect(x - 4, y - 2, width + 8, 6);
        ctx.fillStyle = '#f6e8c1';
        ctx.fillRect(x + 12, y + 2, 8, 10);
        ctx.fillRect(x + 32, y + 2, 8, 10);
        ctx.fillRect(x + 52, y + 2, 8, 10);
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MERCADER', centerX, y - 7);
        const target = findInteractionTarget();
        if (target && target.type === 'traveling-merchant') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 9, y - 7, width + 18, 49);
        }
    }

    function drawFarmSeedPress() {
        const { x, y } = FARM_SEED_PRESS_SITE;
        const progress = rules.getSeedPressProgress(state, cropsById);
        ctx.fillStyle = '#73533b';
        ctx.fillRect(x - 18, y - 16, 36, 5);
        ctx.fillStyle = progress.built ? '#9a7048' : '#826344';
        ctx.fillRect(x - 16, y - 26, 32, 24);
        ctx.fillStyle = progress.built ? '#d2ae6c' : '#a9905c';
        ctx.fillRect(x - 12, y - 22, 24, 4);
        ctx.fillRect(x - 10, y - 4, 20, 3);
        ctx.fillStyle = '#604531';
        ctx.fillRect(x - 4, y - 18, 8, 14);
        ctx.fillStyle = '#e7ca83';
        ctx.fillRect(x - 1, y - 15, 2, 8);
        ctx.fillRect(x - 7, y - 13, 14, 2);
        ctx.fillStyle = '#fff0c8';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PRENSA', x, y - 31);
        if (progress.batch) {
            ctx.fillStyle = '#f6e8c1';
            ctx.font = 'bold 6px sans-serif';
            ctx.fillText(`${progress.batch.daysRemaining} DÍA`, x, y + 13);
        }
        const target = findInteractionTarget();
        if (target && target.type === 'seed-press') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 21, y - 30, 42, 44);
        }
    }

    function drawFarmFishPond() {
        const { x, y } = FISH_POND_SITE;
        const pond = state.fishPond;
        const population = Object.values(pond.population).reduce((total, count) => total + count, 0);
        ctx.fillStyle = '#624b34';
        ctx.beginPath();
        ctx.ellipse(x, y + 3, 38, 23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pond.built ? '#4f8290' : '#a9905c';
        ctx.beginPath();
        ctx.ellipse(x, y, 32, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        if (pond.built) {
            ctx.fillStyle = '#8fc0b0';
            ctx.fillRect(x - 19, y - 5, 12, 2);
            ctx.fillRect(x + 7, y + 5, 14, 2);
            const fishOffsets = [[-13, 3], [2, -6], [14, 2]];
            for (let index = 0; index < Math.min(population, FISH_POND_CAPACITY); index += 1) {
                const [offsetX, offsetY] = fishOffsets[index];
                ctx.fillStyle = index % 2 === 0 ? '#e5c76d' : '#f1a76f';
                ctx.fillRect(x + offsetX - 3, y + offsetY, 6, 3);
                ctx.fillRect(x + offsetX + 2, y + offsetY - 1, 2, 5);
            }
        } else {
            ctx.fillStyle = '#795b3b';
            ctx.fillRect(x - 5, y - 5, 10, 4);
            ctx.fillStyle = '#f6e8c1';
            ctx.font = 'bold 6px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`${FISH_POND_COST} MONEDAS`, x, y + 2);
        }
        ctx.fillStyle = '#fff0c8';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(pond.built ? `ESTANQUE ${population}/${FISH_POND_CAPACITY}` : 'CRÍA DE PECES', x, y - 27);
        const target = findInteractionTarget();
        if (target && target.type === 'fish-pond') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(x, y + 3, 43, 28, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    function drawFarmChickenCoop() {
        const { x, y } = CHICKEN_COOP_SITE;
        const coop = state.chickenCoop;
        ctx.fillStyle = '#6e4c34';
        ctx.beginPath();
        ctx.ellipse(x, y + 3, 37, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = coop.built ? '#d9bc83' : '#b99b63';
        ctx.fillRect(x - 28, y - 31, 56, 32);
        ctx.fillStyle = coop.built ? '#9a4935' : '#795b3b';
        ctx.beginPath();
        ctx.moveTo(x - 34, y - 29);
        ctx.lineTo(x, y - 49);
        ctx.lineTo(x + 34, y - 29);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f2dfb6';
        ctx.fillRect(x - 19, y - 24, 10, 10);
        ctx.fillRect(x + 9, y - 24, 10, 10);
        ctx.fillStyle = '#674a35';
        ctx.fillRect(x - 7, y - 19, 14, 20);
        if (coop.built) {
            for (let index = 0; index < coop.chickens; index += 1) {
                const chickenX = x - 24 + index * 10;
                ctx.fillStyle = '#fff3d4';
                ctx.fillRect(chickenX, y - 12, 8, 6);
                ctx.fillStyle = '#e28d45';
                ctx.fillRect(chickenX + 6, y - 10, 3, 2);
            }
        } else {
            ctx.fillStyle = '#f6e8c1';
            ctx.font = 'bold 6px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`${CHICKEN_COOP_COST} MONEDAS`, x, y - 10);
        }
        ctx.fillStyle = '#fff0c8';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(coop.built
            ? `GALLINERO ${coop.chickens}/${CHICKEN_COOP_MAX_CHICKENS}`
            : 'GALLINERO', x, y - 54);
        const target = findInteractionTarget();
        if (target && target.type === 'chicken-coop') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 38, y - 51, 76, 57);
        }
    }

    function drawFarmGoatStable() {
        const { x, y } = GOAT_STABLE_SITE;
        const stable = state.goatStable;
        ctx.fillStyle = '#6e4c34';
        ctx.beginPath();
        ctx.ellipse(x, y + 3, 37, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = stable.built ? '#d9bc83' : '#b99b63';
        ctx.fillRect(x - 29, y - 32, 58, 33);
        ctx.fillStyle = stable.built ? '#765744' : '#795b3b';
        ctx.beginPath();
        ctx.moveTo(x - 35, y - 30);
        ctx.lineTo(x, y - 50);
        ctx.lineTo(x + 35, y - 30);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f2dfb6';
        ctx.fillRect(x - 20, y - 24, 11, 10);
        ctx.fillRect(x + 9, y - 24, 11, 10);
        ctx.fillStyle = '#674a35';
        ctx.fillRect(x - 7, y - 20, 14, 21);
        if (stable.built) {
            for (let index = 0; index < stable.goats; index += 1) {
                const goatX = x - 24 + index * 18;
                ctx.fillStyle = '#f8f2df';
                ctx.fillRect(goatX, y - 10, 12, 8);
                ctx.fillRect(goatX + 2, y - 15, 7, 6);
                ctx.fillStyle = '#725e49';
                ctx.fillRect(goatX + 3, y - 5, 2, 4);
                ctx.fillRect(goatX + 9, y - 5, 2, 4);
                ctx.fillStyle = '#d8a391';
                ctx.fillRect(goatX + 3, y - 14, 1, 1);
                ctx.fillRect(goatX + 8, y - 14, 1, 1);
            }
        } else {
            ctx.fillStyle = '#f6e8c1';
            ctx.font = 'bold 6px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`${GOAT_STABLE_DEFINITION.cost} MONEDAS`, x, y - 10);
        }
        ctx.fillStyle = '#fff0c8';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(stable.built
            ? `CABRAS ${stable.goats}/${stable.capacity}`
            : 'ESTABLO DE CABRAS', x, y - 55);
        const target = findInteractionTarget();
        if (target && target.type === 'goat-stable') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 39, y - 52, 78, 59);
        }
    }

    function drawSnailRaceStall() {
        const { centerX: x, centerY: y } = SNAIL_RACE_STALL;
        ctx.fillStyle = '#725238';
        ctx.beginPath();
        ctx.ellipse(x, y, 44, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#b98a53';
        ctx.beginPath();
        ctx.ellipse(x, y, 39, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#789456';
        ctx.beginPath();
        ctx.ellipse(x, y, 31, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e2c57f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x, y, 35, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (const snailX of [x - 17, x, x + 17]) {
            ctx.fillStyle = '#d7c49a';
            ctx.beginPath();
            ctx.ellipse(snailX, y - 1, 5, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#8b7352';
            ctx.beginPath();
            ctx.arc(snailX - 1, y - 3, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#fff0c8';
        ctx.font = 'bold 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CARRERA DE CARACOLES', x, y - 21);
        const target = findInteractionTarget();
        if (target && target.type === 'snail-race-stall') {
            ctx.strokeStyle = '#ffed91';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(x, y, 47, 21, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    function drawGreenhouseBuildSite() {
        const progress = rules.getGreenhouseProgress(state);
        const { x, y } = GREENHOUSE_BUILD_SITE;
        ctx.fillStyle = '#624b34';
        ctx.fillRect(x - 12, y - 16, 24, 21);
        ctx.fillStyle = progress.built ? '#cce4bd' : '#f1dda5';
        ctx.fillRect(x - 10, y - 14, 20, 15);
        ctx.fillStyle = '#42664b';
        ctx.font = 'bold 5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('INVERNADERO', x, y - 7);
        ctx.font = 'bold 7px sans-serif';
        ctx.fillText(`${progress.contributions}/${progress.total}`, x, y - 1);
        ctx.fillStyle = '#735638';
        ctx.fillRect(x - 8, y + 5, 3, 10);
        ctx.fillRect(x + 5, y + 5, 3, 10);
    }

    function drawGreenhouseInterior() {
        ctx.fillStyle = '#587760';
        ctx.fillRect(0, 0, WORLD.width, 44);
        ctx.fillRect(0, 44, 28, WORLD.height - 44);
        ctx.fillRect(740, 44, 28, WORLD.height - 44);
        ctx.fillRect(0, 408, 344, 40);
        ctx.fillRect(424, 408, WORLD.width - 424, 40);
        ctx.fillStyle = '#9fc8b5';
        ctx.fillRect(48, 8, 160, 22);
        ctx.fillRect(272, 8, 160, 22);
        ctx.fillRect(496, 8, 160, 22);
        ctx.fillStyle = '#d5e8c8';
        for (const x of [48, 272, 496]) {
            ctx.fillRect(x + 6, 12, 144, 3);
            ctx.fillRect(x + 6, 22, 144, 2);
        }
        ctx.fillStyle = '#587760';
        for (const x of [208, 432, 656]) {
            ctx.fillRect(x, 6, 5, 30);
        }
        ctx.fillRect(32, 38, 704, 5);
        ctx.fillRect(32, 402, 704, 5);
        ctx.fillStyle = '#f2e7c7';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CULTIVOS TODO EL AÑO', WORLD.width / 2, 70);
        ctx.fillStyle = '#79a688';
        ctx.fillRect(360, 409, 48, 8);
        ctx.fillStyle = '#d7cba4';
        ctx.fillRect(370, 408, 28, 12);
    }

    function drawBuildings() {
        if (state.location === 'farm') {
            drawBuilding(31, 31, 132, 82, '#a94f3c', '#e6c997', 'CASA');
            drawBuilding(521, 44, 136, 76,
                state.greenhouseBuilt ? '#78a99b' : '#c58a43',
                state.greenhouseBuilt ? '#b7d7be' : '#ead6a6',
                state.greenhouseBuilt ? 'INVERNADERO' : 'TIENDA');
            drawFarmMonument();
            drawFarmStorageChest();
            drawFarmMailbox();
            drawRainwaterTank();
            drawWeatherStation();
            drawFarmFishPond();
            drawFarmSeedPress();
            drawFarmChickenCoop();
            drawFarmGoatStable();
            drawSnailRaceStall();
            drawGreenhouseBuildSite();
            ctx.fillStyle = '#6f8e4d';
            ctx.fillRect(92, 113, 28, 12);
        } else if (state.location === 'village') {
            drawBuilding(29, 40, 150, 90, '#805b69', '#e3c9a8', 'HERRERÍA');
            drawBuilding(184, 40, 92, 86, '#b4774e', '#e4d1aa', 'CASA');
            drawBuilding(280, 40, 150, 90, '#a94f3c', '#e6c997', 'AYUNTAMIENTO');
            drawBuilding(540, 40, 165, 90, '#c58a43', '#ead6a6', 'TIENDA');
            drawBuilding(440, 40, 110, 86, '#8b6f4e', '#e8d9b8', 'MUSEO');
            drawBuilding(29, 286, 150, 80, '#657d85', '#e4d1ad', 'POSADA');
            ctx.fillStyle = '#d8c99e';
            ctx.fillRect(626, 277, 92, 54);
            ctx.fillStyle = '#9b6143';
            ctx.fillRect(634, 285, 76, 38);
            ctx.fillStyle = '#e6bb65';
            ctx.fillRect(634, 285, 76, 8);
            ctx.fillStyle = '#f6e1a3';
            ctx.fillRect(642, 285, 8, 8);
            ctx.fillRect(658, 285, 8, 8);
            ctx.fillRect(674, 285, 8, 8);
            ctx.fillRect(690, 285, 8, 8);
            ctx.fillStyle = '#f4d8a0';
            ctx.fillRect(642, 298, 20, 17);
            ctx.fillRect(682, 298, 20, 17);
            ctx.fillStyle = '#7b9b91';
            ctx.fillRect(645, 301, 14, 11);
            ctx.fillRect(685, 301, 14, 11);
            ctx.fillStyle = '#fff0c8';
            ctx.font = 'bold 8px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('PANADERÍA', 672, 307);
            drawVillageBarterStall();
            drawVillageHarvestShowcase();
            drawVillageRumorBoard();
            drawVillageMealTable();
            drawSeasonalFairStall();
            drawVillageTravelingTheater();
        } else if (state.location === 'meadow') {
            drawBuilding(32, 40, 128, 88, '#92724a', '#dbc694', 'COBERTIZO');
            ctx.fillStyle = '#d7bd80';
            ctx.fillRect(46, 135, 100, 8);
            ctx.fillStyle = '#a37b4c';
            ctx.fillRect(180, 174, 206, 3);
            ctx.fillRect(180, 174, 3, 130);
            ctx.fillRect(383, 174, 3, 130);
            ctx.fillRect(180, 301, 206, 3);
            drawMeadowBridge();
        } else if (state.location === 'meadow-riverbank') {
            drawMeadowRiverbankLandmark();
        } else if (state.location === 'forest') {
            ctx.fillStyle = '#65714c';
            ctx.fillRect(530, 218, 112, 6);
            ctx.fillRect(542, 230, 88, 6);
            ctx.fillRect(554, 242, 64, 6);
            ctx.fillStyle = '#8eb8a1';
            ctx.fillRect(560, 224, 56, 20);
            ctx.fillStyle = '#b7dbc1';
            ctx.fillRect(568, 228, 40, 3);
            ctx.fillRect(576, 236, 24, 2);
            ctx.fillStyle = '#f3e7c1';
            ctx.font = 'bold 8px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('MANANTIAL', 588, 210);
        } else if (state.location === 'lookout') {
            ctx.fillStyle = '#5e4937';
            ctx.fillRect(363, 218, 42, 8);
            ctx.fillRect(376, 205, 5, 16);
            ctx.fillRect(392, 205, 5, 16);
            ctx.fillStyle = '#b58a54';
            ctx.fillRect(370, 190, 25, 9);
            ctx.fillStyle = '#6f553d';
            ctx.fillRect(374, 198, 18, 8);
            ctx.fillStyle = '#a8d7dc';
            ctx.fillRect(389, 192, 5, 5);
            ctx.fillStyle = '#f3e7c1';
            ctx.font = 'bold 8px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('TELESCOPIO', CONSTELLATION_VIEWPOINT.x, 180);
        } else if (state.location === 'greenhouse') {
            drawGreenhouseInterior();
        }
        drawRestSpots();
    }

    function drawSprite(image, x, y, sourceX, sourceY, sourceWidth, sourceHeight, width, height) {
        if (!image) {
            return false;
        }
        ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
        return true;
    }

    function getTintedDecorationImage(image, decoration) {
        const dye = DYE_RECIPE_DEFINITIONS.find((item) => item.id === decoration.tintId);
        if (!dye) {
            return image;
        }
        const cacheKey = `${decoration.id}:${dye.id}`;
        if (tintedDecorationCanvases.has(cacheKey)) {
            return tintedDecorationCanvases.get(cacheKey);
        }
        const tintedImage = document.createElement('canvas');
        tintedImage.width = WORLD.tile;
        tintedImage.height = WORLD.tile;
        const tintContext = tintedImage.getContext('2d');
        if (!tintContext) {
            return image;
        }
        tintContext.drawImage(image, 0, 0, WORLD.tile, WORLD.tile);
        tintContext.globalCompositeOperation = 'source-atop';
        tintContext.globalAlpha = 0.48;
        tintContext.fillStyle = dye.color;
        tintContext.fillRect(0, 0, WORLD.tile, WORLD.tile);
        tintContext.globalAlpha = 1;
        tintContext.globalCompositeOperation = 'source-over';
        tintedDecorationCanvases.set(cacheKey, tintedImage);
        return tintedImage;
    }

    function drawFireflyLantern(lantern) {
        const fireflyCount = Number.isFinite(lantern.fireflies)
            ? Math.max(0, Math.min(FIREFLY_LANTERN_CAPACITY, Math.floor(lantern.fireflies)))
            : 0;
        const x = lantern.x;
        const y = lantern.y;
        ctx.fillStyle = '#533c2a';
        ctx.fillRect(x + 13, y + 3, 6, 3);
        ctx.fillRect(x + 14, y + 6, 4, 4);
        ctx.fillRect(x + 8, y + 9, 16, 17);
        ctx.fillStyle = fireflyCount > 0 ? '#e5c46a' : '#879078';
        ctx.fillRect(x + 11, y + 12, 10, 10);
        if (fireflyCount > 0) {
            ctx.fillStyle = '#fff2a1';
            ctx.fillRect(x + 13, y + 14, 6, 6);
            ctx.fillStyle = '#8b5b32';
            for (let index = 0; index < fireflyCount; index += 1) {
                ctx.fillRect(x + 13 + index * 2, y + 22, 1, 2);
            }
        }
        ctx.fillStyle = '#533c2a';
        ctx.fillRect(x + 5, y + 26, 22, 3);
        ctx.fillRect(x + 15, y + 29, 2, 3);
    }

    function drawNestBox(nest) {
        const x = nest.x;
        const y = nest.y;
        ctx.fillStyle = '#6f4a2d';
        ctx.fillRect(x + 5, y + 11, 22, 16);
        ctx.fillStyle = '#9b6b3e';
        ctx.fillRect(x + 3, y + 8, 26, 5);
        ctx.fillRect(x + 7, y + 5, 18, 4);
        ctx.fillStyle = '#51351f';
        ctx.fillRect(x + 13, y + 15, 7, 7);
        ctx.fillStyle = '#c28a4f';
        ctx.fillRect(x + 7, y + 24, 18, 2);
        ctx.fillStyle = '#e0b36e';
        ctx.fillRect(x + 9, y + 12, 2, 10);
    }

    function drawGlow(x, y, radius, color, strength) {
        const gradient = ctx.createRadialGradient(x, y, 1, x, y, radius);
        gradient.addColorStop(0, `${color}${strength})`);
        gradient.addColorStop(1, `${color}0)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    function drawBirdFeeder(feeder) {
        const { x, y } = feeder;
        ctx.fillStyle = '#704b31';
        ctx.fillRect(x + 5, y + 7, 22, 4);
        ctx.fillRect(x + 9, y + 11, 3, 16);
        ctx.fillRect(x + 20, y + 11, 3, 16);
        ctx.fillStyle = '#bb8c52';
        ctx.fillRect(x + 8, y + 13, 16, 8);
        ctx.fillStyle = feeder.feedDay === state.day ? '#e5c15d' : '#896b4c';
        ctx.fillRect(x + 11, y + 16, 10, 3);
        ctx.fillStyle = '#573e2d';
        ctx.fillRect(x + 5, y + 27, 22, 3);
    }

    function drawDecorationNamePlate(prop) {
        const name = normalizeDecorationName(prop.name);
        if (!name) {
            return;
        }
        ctx.save();
        ctx.font = 'bold 6px sans-serif';
        ctx.textAlign = 'center';
        const plateWidth = Math.min(78, Math.max(28, ctx.measureText(name).width + 8));
        const plateX = prop.x + 16 - plateWidth / 2;
        const plateY = Math.max(1, prop.y - 11);
        ctx.fillStyle = '#f6e8b8';
        ctx.fillRect(plateX, plateY, plateWidth, 10);
        ctx.strokeStyle = '#775337';
        ctx.lineWidth = 1;
        ctx.strokeRect(plateX, plateY, plateWidth, 10);
        ctx.fillStyle = '#573e2d';
        ctx.fillText(name, prop.x + 16, plateY + 7, plateWidth - 4);
        ctx.restore();
    }

    function drawGemDecoration(position, definition) {
        const { x, y } = position;
        ctx.fillStyle = '#49394f';
        ctx.fillRect(x + 9, y + 5, 14, 3);
        ctx.fillRect(x + 6, y + 8, 20, 4);
        ctx.fillRect(x + 5, y + 12, 22, 9);
        ctx.fillRect(x + 8, y + 21, 16, 4);
        ctx.fillRect(x + 12, y + 25, 8, 3);
        ctx.fillStyle = definition.color;
        ctx.fillRect(x + 10, y + 8, 12, 3);
        ctx.fillRect(x + 7, y + 11, 18, 9);
        ctx.fillRect(x + 10, y + 20, 12, 4);
        ctx.fillRect(x + 13, y + 24, 6, 2);
        ctx.fillStyle = definition.highlight;
        ctx.fillRect(x + 11, y + 9, 3, 5);
        ctx.fillRect(x + 8, y + 13, 3, 4);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(x + 15, y + 12, 2, 8);
    }

    function drawDecorations() {
        const beehiveProgress = state.location === 'farm' ? rules.getBeehiveProgress(state) : [];
        const beehiveDecorations = state.location === 'farm'
            ? (state.beehives || []).flatMap((beehive) => {
                const site = BEEHIVE_SITES.find((item) => item.id === beehive.siteId);
                return site ? [{ id: 'colmena', x: site.x, y: site.y, beehiveSiteId: site.id }] : [];
            })
            : [];
        const decorations = state.location === 'farm'
            ? DECORATIONS.concat(state.decorations || [], beehiveDecorations)
            : LOCATION_DECORATIONS[state.location] || [];
        const target = findInteractionTarget();
        for (const prop of decorations) {
            if (prop.id === 'caja_nido') {
                drawNestBox(prop);
                drawDecorationNamePlate(prop);
                continue;
            }
            if (prop.id === BIRD_FEEDER_DEFINITION.id) {
                drawBirdFeeder(prop);
                drawDecorationNamePlate(prop);
                if (target && target.type === 'bird-feeder' && target.index === state.decorations.indexOf(prop)) {
                    ctx.strokeStyle = '#ffed91';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(prop.x + 1, prop.y + 1, 30, 30);
                }
                continue;
            }
            if (prop.id === 'farol') {
                drawFireflyLantern(prop);
                drawDecorationNamePlate(prop);
                if (target && target.type === 'firefly-lantern' && target.index === state.decorations.indexOf(prop)) {
                    ctx.strokeStyle = '#ffed91';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(prop.x + 1, prop.y + 1, 30, 30);
                }
                continue;
            }
            const gem = GEM_DECORATION_DEFINITIONS.find((item) => item.id === prop.id);
            if (gem) {
                drawGemDecoration(prop, gem);
                continue;
            }
            const image = assets.props[prop.id];
            if (image) {
                ctx.drawImage(getTintedDecorationImage(image, prop), prop.x, prop.y, 32, 32);
                if (prop.beehiveSiteId) {
                    const progress = beehiveProgress.find((item) => item.id === prop.beehiveSiteId);
                    if (progress && progress.readyQuantity > 0) {
                        ctx.fillStyle = '#ffdf62';
                        ctx.fillRect(prop.x + 23, prop.y + 3, 6, 6);
                    }
                    if (target && target.type === 'beehive' && target.id === prop.beehiveSiteId) {
                        ctx.strokeStyle = '#ffed91';
                        ctx.lineWidth = 2;
                        ctx.strokeRect(prop.x + 1, prop.y + 1, 30, 30);
                    }
                }
                if (prop.id === 'letrero') {
                    ctx.fillStyle = '#f6e8b8';
                    ctx.fillRect(prop.x - 10, prop.y + 4, 52, 12);
                    ctx.strokeStyle = '#775337';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(prop.x - 10, prop.y + 4, 52, 12);
                    ctx.fillStyle = '#775337';
                    ctx.font = 'bold 6px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(state.farmName, prop.x + 16, prop.y + 12, 48);
                }
                drawDecorationNamePlate(prop);
            }
        }
    }

    function drawStonePaths() {
        if (state.location !== 'farm') {
            return;
        }
        for (const path of state.stonePaths || []) {
            ctx.fillStyle = '#77766f';
            ctx.fillRect(path.x, path.y, WORLD.tile, WORLD.tile);
            ctx.fillStyle = '#aaa79d';
            ctx.fillRect(path.x + 2, path.y + 2, WORLD.tile - 4, WORLD.tile - 4);
            ctx.fillStyle = '#88867d';
            ctx.fillRect(path.x + 5, path.y + 6, 9, 7);
            ctx.fillRect(path.x + 18, path.y + 17, 8, 8);
            ctx.strokeStyle = '#68675f';
            ctx.lineWidth = 1;
            ctx.strokeRect(path.x + 1, path.y + 1, WORLD.tile - 2, WORLD.tile - 2);
        }
    }

    function drawWildResources() {
        const target = findInteractionTarget();
        const currentResources = WILD_RESOURCE_DEFINITIONS.filter((resource) =>
            resource.location === state.location && isWildResourceInSeason(resource, state.day)
        );
        for (const resource of currentResources) {
            const ready = state.wildResourceReadyDays[resource.id] <= state.day;
            const x = resource.x;
            const y = resource.y;
            ctx.fillStyle = ready ? '#72864f' : '#8b897a';
            ctx.fillRect(x - 8, y + 5, 16, 3);
            if (ready && resource.art === 'mud') {
                ctx.fillStyle = resource.color;
                ctx.fillRect(x - 6, y + 2, 12, 6);
                ctx.fillRect(x - 4, y - 1, 8, 4);
                ctx.fillStyle = '#c28a5d';
                ctx.fillRect(x - 2, y, 4, 2);
            } else if (ready) {
                ctx.fillStyle = '#4f8148';
                ctx.fillRect(x - 1, y + 1, 2, 7);
                ctx.fillRect(x - 5, y + 2, 4, 2);
                ctx.fillRect(x + 1, y + 3, 4, 2);
                if (resource.art === 'berries') {
                    ctx.fillRect(x - 7, y - 2, 5, 4);
                    ctx.fillRect(x + 2, y - 3, 5, 4);
                    ctx.fillStyle = resource.color;
                    ctx.fillRect(x - 5, y - 1, 3, 3);
                    ctx.fillRect(x + 2, y, 3, 3);
                    ctx.fillRect(x - 1, y + 2, 3, 3);
                } else if (resource.art === 'mushroom') {
                    ctx.fillStyle = '#e8d9b7';
                    ctx.fillRect(x - 2, y - 1, 5, 7);
                    ctx.fillStyle = resource.color;
                    ctx.fillRect(x - 5, y - 4, 10, 4);
                    ctx.fillRect(x - 3, y - 6, 6, 2);
                    ctx.fillStyle = '#f0d9aa';
                    ctx.fillRect(x - 2, y - 3, 2, 1);
                    ctx.fillRect(x + 2, y - 1, 2, 1);
                } else if (resource.art === 'flower' || resource.art === 'herb') {
                    ctx.fillStyle = resource.color;
                    ctx.fillRect(x - 5, y - 3, 3, 3);
                    ctx.fillRect(x + 2, y - 3, 3, 3);
                    ctx.fillRect(x - 2, y - 6, 3, 3);
                    ctx.fillRect(x - 2, y, 3, 3);
                    ctx.fillStyle = '#f0d269';
                    ctx.fillRect(x - 2, y - 3, 3, 3);
                } else if (resource.art === 'nut') {
                    ctx.fillStyle = resource.color;
                    ctx.fillRect(x - 5, y - 3, 5, 6);
                    ctx.fillRect(x + 1, y - 1, 5, 6);
                    ctx.fillStyle = '#d3a66b';
                    ctx.fillRect(x - 4, y - 2, 2, 2);
                    ctx.fillRect(x + 2, y, 2, 2);
                } else if (resource.art === 'root') {
                    ctx.fillStyle = resource.color;
                    ctx.fillRect(x - 2, y - 1, 4, 8);
                    ctx.fillRect(x - 4, y + 3, 3, 3);
                    ctx.fillStyle = '#59864d';
                    ctx.fillRect(x - 5, y - 5, 4, 5);
                    ctx.fillRect(x + 1, y - 6, 4, 6);
                }
            }
            if (target && target.type === 'wild-resource' && target.id === resource.id) {
                ctx.strokeStyle = '#ffed91';
                ctx.lineWidth = 2;
                ctx.strokeRect(x - 12, y - 9, 24, 21);
            }
        }
    }

    function drawMineralVeins() {
        if (state.location !== 'meadow') {
            return;
        }
        const target = findInteractionTarget();
        for (const vein of MINERAL_VEIN_DEFINITIONS) {
            const ready = state.mineralVeinReadyDays[vein.id] <= state.day;
            const x = vein.x;
            const y = vein.y;
            const copper = vein.mineralId === 'mineral_cobre';
            ctx.fillStyle = '#514c49';
            ctx.fillRect(x - 13, y + 3, 26, 10);
            ctx.fillRect(x - 9, y - 3, 19, 10);
            ctx.fillRect(x - 5, y - 7, 11, 6);
            ctx.fillStyle = ready ? (copper ? '#c98955' : '#9ba6b7') : '#767671';
            ctx.fillRect(x - 7, y - 2, 5, 5);
            ctx.fillRect(x + 2, y + 2, 5, 4);
            ctx.fillStyle = ready ? (copper ? '#e5ba74' : '#d8e2ee') : '#aaa99f';
            ctx.fillRect(x - 6, y - 1, 2, 2);
            ctx.fillRect(x + 3, y + 3, 2, 2);
            if (target && target.type === 'mineral-vein' && target.id === vein.id) {
                ctx.strokeStyle = '#ffed91';
                ctx.lineWidth = 2;
                ctx.strokeRect(x - 16, y - 10, 32, 27);
            }
        }
    }

    function drawHouseFurnitureItem(furniture, position) {
        const { x, y } = position;
        if (furniture.style === 'seat') {
            ctx.fillStyle = '#65483c';
            ctx.fillRect(x + 4, y + 8, 24, 21);
            ctx.fillStyle = '#b75f53';
            ctx.fillRect(x + 7, y + 6, 18, 14);
            ctx.fillStyle = '#e2a577';
            ctx.fillRect(x + 10, y + 9, 12, 8);
            ctx.fillStyle = '#65483c';
            ctx.fillRect(x + 5, y + 24, 4, 5);
            ctx.fillRect(x + 23, y + 24, 4, 5);
        } else if (furniture.style === 'shelf') {
            ctx.fillStyle = '#714a35';
            ctx.fillRect(x + 4, y + 3, 24, 27);
            ctx.fillStyle = '#c28a55';
            ctx.fillRect(x + 7, y + 6, 18, 3);
            ctx.fillRect(x + 7, y + 15, 18, 3);
            ctx.fillRect(x + 7, y + 24, 18, 3);
            ctx.fillStyle = '#8f6e8c';
            ctx.fillRect(x + 9, y + 9, 5, 6);
            ctx.fillStyle = '#71936a';
            ctx.fillRect(x + 17, y + 9, 6, 6);
            ctx.fillStyle = '#d9bb76';
            ctx.fillRect(x + 10, y + 18, 4, 6);
            ctx.fillRect(x + 17, y + 18, 6, 6);
        } else if (furniture.style === 'table') {
            ctx.fillStyle = '#76513a';
            ctx.fillRect(x + 5, y + 10, 22, 6);
            ctx.fillStyle = '#bd8957';
            ctx.fillRect(x + 7, y + 8, 18, 6);
            ctx.fillStyle = '#684934';
            ctx.fillRect(x + 8, y + 14, 3, 14);
            ctx.fillRect(x + 21, y + 14, 3, 14);
            ctx.fillStyle = '#e7d09e';
            ctx.fillRect(x + 15, y + 5, 3, 3);
        } else {
            ctx.fillStyle = '#8c513d';
            ctx.fillRect(x + 8, y + 18, 16, 11);
            ctx.fillStyle = '#d58a55';
            ctx.fillRect(x + 7, y + 16, 18, 4);
            ctx.fillStyle = '#477d4c';
            ctx.fillRect(x + 12, y + 8, 3, 9);
            ctx.fillRect(x + 17, y + 5, 3, 12);
            ctx.fillStyle = '#83b35b';
            ctx.fillRect(x + 8, y + 8, 7, 5);
            ctx.fillRect(x + 17, y + 4, 8, 6);
        }
    }

    function drawHouseFurniture() {
        for (const furniture of state.houseFurniture || []) {
            const definition = HOUSE_FURNITURE_DEFINITIONS.find((item) => item.id === furniture.id);
            if (definition) {
                drawHouseFurnitureItem(definition, furniture);
            }
        }
    }

    function drawDecorationPreview() {
        if (!decorationPlacementMode || (state.location !== 'farm' && state.location !== 'house')) {
            return;
        }
        const inHouse = state.location === 'house';
        const choices = inHouse ? HOUSE_FURNITURE_DEFINITIONS : PLACEABLE_DECORATION_DEFINITIONS;
        const selectedId = inHouse ? state.selectedFurnitureId : state.selectedDecorationId;
        const decoration = choices.find((item) => item.id === selectedId);
        if (!decoration) {
            return;
        }
        const position = getDecorationPlacementPosition();
        const available = inHouse
            ? rules.isHouseFurniturePositionAvailable(state, position)
            : rules.isDecorationPositionAvailable(state, position);
        if (inHouse) {
            ctx.save();
            ctx.globalAlpha = 0.55;
            drawHouseFurnitureItem(decoration, position);
            ctx.restore();
        } else {
            const image = assets.props[decoration.id];
            const gem = GEM_DECORATION_DEFINITIONS.find((item) => item.id === decoration.id);
            ctx.globalAlpha = 0.55;
            if (gem) {
                drawGemDecoration(position, gem);
            } else if (decoration.id === 'caja_nido') {
                drawNestBox(position);
            } else if (decoration.id === BIRD_FEEDER_DEFINITION.id) {
                drawBirdFeeder({ id: decoration.id, x: position.x, y: position.y, feedDay: null });
            } else if (decoration.id === 'farol') {
                drawFireflyLantern({ id: 'farol', x: position.x, y: position.y, fireflies: 0 });
            } else if (image) {
                ctx.drawImage(image, position.x, position.y, WORLD.tile, WORLD.tile);
            }
            ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = available ? '#b9eb88' : '#f07b68';
        ctx.lineWidth = 2;
        ctx.strokeRect(position.x + 1, position.y + 1, WORLD.tile - 2, WORLD.tile - 2);
    }

    function drawPlots() {
        const target = findInteractionTarget();
        const sprinklerPreviewPlotIndices = sprinklerPlacementMode && target && target.type === 'plot'
            ? new Set(rules.getSprinklerPlacementPreviewPlotIndices(state, target.index))
            : null;
        for (let index = 0; index < ALL_PLOT_POSITIONS.length; index += 1) {
            const position = ALL_PLOT_POSITIONS[index];
            if (position.location !== state.location || !rules.isFarmPlotUnlocked(state, index)) {
                continue;
            }
            const plot = state.plots[index];
            ctx.fillStyle = '#5c432e';
            ctx.fillRect(position.x, position.y, 34, 34);
            ctx.fillStyle = plot.wateredDay === state.day ? '#654b38' : '#75543a';
            ctx.fillRect(position.x + 2, position.y + 2, 30, 30);
            ctx.fillStyle = plot.wateredDay === state.day ? '#80644b' : '#966c46';
            ctx.fillRect(position.x + 4, position.y + 5, 25, 2);
            ctx.fillRect(position.x + 4, position.y + 27, 25, 2);
            ctx.fillStyle = '#503c2f';
            ctx.fillRect(position.x + 5, position.y + 12, 2, 11);
            ctx.fillRect(position.x + 27, position.y + 12, 2, 11);
            const sprinklerPlaced = Array.isArray(state.sprinklers) &&
                state.sprinklers.some((sprinkler) => sprinkler.plotIndex === index);
            if (sprinklerPlaced) {
                ctx.fillStyle = '#744a34';
                ctx.fillRect(position.x + 10, position.y + 18, 14, 8);
                ctx.fillStyle = '#b37650';
                ctx.fillRect(position.x + 12, position.y + 13, 10, 8);
                ctx.fillStyle = '#7faeb3';
                ctx.fillRect(position.x + 15, position.y + 7, 4, 7);
                ctx.fillRect(position.x + 7, position.y + 10, 4, 3);
                ctx.fillRect(position.x + 23, position.y + 10, 4, 3);
            }
            if (plot.wateredDay === state.day) {
                ctx.fillStyle = 'rgba(177, 225, 222, 0.65)';
                ctx.fillRect(position.x + 5, position.y + 29, 5, 1);
                ctx.fillRect(position.x + 24, position.y + 6, 4, 1);
            }

            if (plot.weed) {
                ctx.fillStyle = '#4d8142';
                ctx.fillRect(position.x + 12, position.y + 19, 3, 10);
                ctx.fillRect(position.x + 18, position.y + 16, 3, 13);
                ctx.fillRect(position.x + 23, position.y + 20, 3, 9);
                ctx.fillStyle = '#a8cf63';
                ctx.fillRect(position.x + 8, position.y + 19, 5, 3);
                ctx.fillRect(position.x + 20, position.y + 15, 5, 3);
                ctx.fillRect(position.x + 24, position.y + 20, 5, 3);
            }

            if (plot.cropId) {
                const crop = cropById(plot.cropId);
                const image = assets.crops[plot.cropId];
                const stage = rules.getGrowthStage(plot, crop, getEffectiveGrowthHours(state, index, plot));
                if (crop.fruitTree) {
                    drawFruitTree(position.x, position.y, crop, stage,
                        isPlotReadyToHarvest(state, index, cropsById));
                } else if (crop.meliferaFlower) {
                    drawMeliferaFlower(position.x, position.y, crop, stage);
                } else if (!drawSprite(image, position.x + 1, position.y - 1, stage * 32, 0, 32, 32, 32, 32)) {
                    drawFallbackCrop(position.x, position.y, stage);
                }
                if (plot.wateredDay === state.day && !isPlotReadyToHarvest(state, index, cropsById)) {
                    ctx.fillStyle = '#9bdef0';
                    ctx.fillRect(position.x + 26, position.y + 3, 4, 6);
                    ctx.fillRect(position.x + 27, position.y + 8, 3, 3);
                }
            }

            if (plot.name) {
                ctx.save();
                ctx.font = 'bold 8px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const labelWidth = Math.min(40, ctx.measureText(plot.name).width + 4);
                ctx.fillStyle = 'rgba(53, 42, 33, 0.9)';
                ctx.fillRect(position.x + 17 - labelWidth / 2, position.y - 13, labelWidth, 10);
                ctx.fillStyle = '#f8f2d8';
                ctx.fillText(plot.name, position.x + 17, position.y - 8, 36);
                ctx.restore();
            }

            if (sprinklerPreviewPlotIndices && sprinklerPreviewPlotIndices.has(index)) {
                ctx.fillStyle = 'rgba(118, 205, 211, 0.28)';
                ctx.fillRect(position.x + 1, position.y + 1, 32, 32);
                ctx.strokeStyle = '#a9eff0';
                ctx.lineWidth = 2;
                ctx.strokeRect(position.x + 1, position.y + 1, 32, 32);
            }

            if (target && target.type === 'plot' && target.index === index) {
                ctx.strokeStyle = '#ffed91';
                ctx.lineWidth = 2;
                ctx.strokeRect(position.x - 2, position.y - 2, 38, 38);
            }
        }
    }

    function drawQualityHerbPatches() {
        for (const patch of QUALITY_HERB_PATCHES.filter((item) => item.location === state.location)) {
            ctx.fillStyle = '#4d8142';
            ctx.fillRect(patch.x - 7, patch.y, 3, 7);
            ctx.fillRect(patch.x - 2, patch.y - 3, 3, 9);
            ctx.fillRect(patch.x + 3, patch.y - 1, 3, 7);
            ctx.fillStyle = '#a8cf63';
            ctx.fillRect(patch.x - 8, patch.y - 2, 4, 3);
            ctx.fillRect(patch.x + 2, patch.y - 5, 4, 3);
            ctx.fillStyle = '#ead16e';
            ctx.fillRect(patch.x - 1, patch.y - 6, 3, 3);
        }
    }

    function drawMapExits() {
        for (const exit of MAP_EXITS[state.location] || []) {
            ctx.fillStyle = '#765338';
            ctx.fillRect(exit.x - 15, exit.y - 20, 30, 18);
            ctx.fillStyle = '#f5e5b7';
            ctx.fillRect(exit.x - 13, exit.y - 18, 26, 14);
            ctx.fillStyle = '#61472f';
            ctx.font = 'bold 6px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(exit.label.toUpperCase(), exit.x, exit.y - 9);
        }
    }

    function drawFallbackCrop(x, y, stage) {
        const size = 5 + stage * 3;
        ctx.fillStyle = '#43804b';
        ctx.fillRect(x + 16 - size / 2, y + 26 - size, size, size);
        ctx.fillStyle = stage >= 3 ? '#f0d552' : '#9dd269';
        ctx.fillRect(x + 10, y + 20 - stage, 5, 4);
        ctx.fillRect(x + 19, y + 19 - stage, 5, 4);
    }

    function drawFruitTree(x, y, crop, stage, ready) {
        const canopyWidth = 10 + stage * 5;
        const canopyHeight = 8 + stage * 4;
        const canopyX = x + 16 - Math.floor(canopyWidth / 2);
        const canopyY = y + 12 - stage * 2;
        ctx.fillStyle = '#795034';
        ctx.fillRect(x + 14, y + 17, 4, 13);
        ctx.fillStyle = crop.fruitTree.leafColor;
        ctx.fillRect(canopyX, canopyY, canopyWidth, canopyHeight);
        ctx.fillRect(canopyX + 3, canopyY - 3, canopyWidth - 6, 4);
        if (ready) {
            ctx.fillStyle = crop.fruitTree.fruitColor;
            ctx.fillRect(x + 8, y + 11, 3, 3);
            ctx.fillRect(x + 22, y + 8, 3, 3);
            ctx.fillRect(x + 18, y + 19, 3, 3);
        }
    }

    function drawMeliferaFlower(x, y, crop, stage) {
        ctx.fillStyle = '#527849';
        ctx.fillRect(x + 15, y + 17, 3, 12);
        ctx.fillRect(x + 11, y + 22, 5, 3);
        ctx.fillRect(x + 18, y + 19, 5, 3);
        if (stage < 2) {
            ctx.fillStyle = '#83aa55';
            ctx.fillRect(x + 12, y + 16, 5, 4);
            return;
        }

        const flowerCenters = stage >= 3
            ? [{ x: x + 12, y: y + 13 }, { x: x + 20, y: y + 11 }, { x: x + 16, y: y + 18 }]
            : [{ x: x + 14, y: y + 14 }, { x: x + 20, y: y + 17 }];
        for (const center of flowerCenters) {
            ctx.fillStyle = crop.flowerColor;
            ctx.fillRect(center.x - 3, center.y, 3, 2);
            ctx.fillRect(center.x + 2, center.y, 3, 2);
            ctx.fillRect(center.x, center.y - 3, 2, 3);
            ctx.fillRect(center.x, center.y + 2, 2, 3);
            ctx.fillStyle = '#f6edb0';
            ctx.fillRect(center.x, center.y, 2, 2);
        }
    }

    function drawCharacter(image, x, y, direction, walking) {
        const frame = (direction || 0) + (walking ? 4 : 0);
        if (!drawSprite(image, x, y, frame * 16, 0, 16, 16, 32, 32)) {
            ctx.fillStyle = '#bd7650';
            ctx.fillRect(x + 8, y + 7, 16, 22);
            ctx.fillStyle = '#f2d2aa';
            ctx.fillRect(x + 9, y + 2, 14, 14);
        }
    }

    function drawPlayerOutfit() {
        const outfit = OUTFIT_DEFINITIONS.find((item) => item.id === state.selectedOutfitId);
        if (!outfit || !outfit.color) {
            return;
        }
        ctx.fillStyle = outfit.color;
        ctx.fillRect(state.player.x + 11, state.player.y + 18, 10, 4);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(state.player.x + 13, state.player.y + 18, 3, 1);
    }

    function drawNpc(npc) {
        const dataForNpc = findNpcData(npc.id);
        const image = assets.npcs[npc.spriteId || npc.id];
        drawCharacter(image, npc.x, npc.y, npc.direction || 0, Boolean(npc.walking));
        if (rules.isNpcBirthday(npc.id, state.day)) {
            ctx.fillStyle = '#d95d54';
            ctx.fillRect(npc.x + 12, npc.y + 4, 8, 5);
            ctx.fillRect(npc.x + 9, npc.y + 8, 14, 3);
            ctx.fillStyle = '#f2cc66';
            ctx.fillRect(npc.x + 15, npc.y + 2, 3, 3);
            ctx.fillStyle = '#fff0bd';
            ctx.fillRect(npc.x + 11, npc.y + 9, 3, 1);
            ctx.fillRect(npc.x + 19, npc.y + 9, 3, 1);
        }
        ctx.fillStyle = '#f8f2d8';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(npc.name || (dataForNpc ? dataForNpc.name.es : npc.id), npc.x + 16, npc.y - 2);
    }

    function drawSpeechBubble(text, anchorX, top) {
        ctx.font = 'bold 8px sans-serif';
        const maxTextWidth = 136;
        const lines = [];
        let line = '';
        for (const word of text.split(' ')) {
            const candidate = line ? `${line} ${word}` : word;
            if (line && ctx.measureText(candidate).width > maxTextWidth) {
                lines.push(line);
                line = word;
            } else {
                line = candidate;
            }
        }
        if (line) {
            lines.push(line);
        }

        const textWidth = Math.ceil(Math.max(...lines.map((item) => ctx.measureText(item).width)));
        const width = Math.min(maxTextWidth + 12, Math.max(42, textWidth + 12));
        const height = lines.length * 10 + 8;
        const x = Math.max(4, Math.min(WORLD.width - width - 4, anchorX - width / 2));
        const y = Math.max(4, top);
        const tailX = Math.max(x + 6, Math.min(x + width - 6, anchorX));

        ctx.fillStyle = '#fff8df';
        ctx.strokeStyle = '#536247';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.rect(x, y, width, height);
        ctx.moveTo(tailX - 4, y + height - 1);
        ctx.lineTo(anchorX, y + height + 5);
        ctx.lineTo(tailX + 4, y + height - 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#3e5944';
        ctx.textAlign = 'center';
        lines.forEach((item, index) => ctx.fillText(item, x + width / 2, y + 11 + index * 10));
    }

    function drawNpcConversation(conversation) {
        const top = Math.min(...conversation.participants.map((npc) => npc.y)) - 40;
        conversation.participants.forEach((npc, index) => {
            drawSpeechBubble(conversation.lines[index], npc.x + 16, top - index * 36);
        });
    }

    function drawCompanion() {
        const image = assets.creatures[state.companion.species];
        if (image) {
            const frame = Math.floor(animationTime * 2) % 2;
            drawSprite(image, follower.x, follower.y, frame * 32, 0, 32, 32, 32, 32);
        } else {
            ctx.fillStyle = '#76bd5a';
            ctx.beginPath();
            ctx.arc(follower.x + 16, follower.y + 17, 11, 0, Math.PI * 2);
            ctx.fill();
        }
        const reaction = rules.getCompanionReaction(state, cropsById);
        if (!reaction) {
            companionReactionDismissed = false;
        }
        drawCompanionReaction(companionReactionDismissed ? null : reaction);
    }

    function drawCompanionReaction(reaction) {
        const pixels = {
            water: { color: '#58a8d1', rows: ['...#...', '..###..', '.#####.', '.#####.', '..###..', '...#...'] },
            friend: { color: '#e56575', rows: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'] },
            affection: { color: '#e56575', rows: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'] },
            harvest: { color: '#e29b36', rows: ['...##..', '...##..', '...##..', '...##..', '.......', '...##..'] },
            fishing: { color: '#7f70bf', rows: ['....##.', '....##.', '....##.', '..####.', '.##..##', '.####..'] }
        }[reaction];
        if (!pixels) {
            return;
        }

        const x = Math.round(follower.x + 8);
        const y = Math.round(follower.y - 12);
        ctx.fillStyle = '#fff8dc';
        ctx.fillRect(x, y, 16, 16);
        ctx.strokeStyle = '#496447';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, 15, 15);
        ctx.fillStyle = pixels.color;
        pixels.rows.forEach((row, rowIndex) => {
            for (let column = 0; column < row.length; column += 1) {
                if (row[column] === '#') {
                    ctx.fillRect(x + 1 + column * 2, y + 2 + rowIndex * 2, 2, 2);
                }
            }
        });
    }

    function drawTimeOverlay() {
        let tint = null;
        if (state.hour >= 20) {
            tint = `rgba(27, 42, 75, ${Math.min(0.32, 0.12 + (state.hour - 20) * 0.06)})`;
        } else if (state.hour < 6) {
            tint = 'rgba(27, 42, 75, 0.2)';
        } else if (state.hour < 10) {
            tint = 'rgba(188, 220, 222, 0.08)';
        } else if (state.hour >= 16) {
            tint = 'rgba(229, 164, 94, 0.07)';
        }
        if (tint) {
            ctx.fillStyle = tint;
            ctx.fillRect(0, 0, WORLD.width, WORLD.height);
        }
    }

    function drawWeatherOverlay() {
        if (state.weather !== 'rainy' || state.location === 'house' || state.location === 'grandma-house') {
            return;
        }

        ctx.fillStyle = 'rgba(63, 107, 145, 0.1)';
        ctx.fillRect(0, 0, WORLD.width, WORLD.height);
        const puddles = state.location === 'farm'
            ? [[176, 326], [475, 255]]
            : state.location === 'village'
                ? [[244, 276], [510, 146]]
                : [[147, 226], [425, 218]];
        for (const [x, y] of puddles) {
            ctx.fillStyle = 'rgba(74, 133, 158, 0.24)';
            ctx.fillRect(x, y, 18, 6);
            ctx.fillRect(x + 4, y - 2, 10, 2);
            ctx.fillStyle = 'rgba(205, 235, 231, 0.45)';
            ctx.fillRect(x + 4, y + 1, 7, 1);
        }

        ctx.strokeStyle = 'rgba(224, 240, 248, 0.72)';
        ctx.lineWidth = 1;
        for (let index = 0; index < 48; index += 1) {
            const x = (index * 59 + animationTime * 28) % WORLD.width;
            const y = (index * 97 + animationTime * 190) % (WORLD.height + 16) - 8;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 3, y + 8);
            ctx.stroke();
        }
    }

    function drawNightLights() {
        if (!isNighttime(state.hour) || state.location === 'house' ||
            state.location === 'grandma-house' || state.location === 'lookout') {
            return;
        }

        const windows = state.location === 'farm'
            ? [[53, 69], [123, 69], [543, 82], [617, 82]]
            : state.location === 'village'
                ? [[51, 78], [139, 78], [200, 78], [248, 78], [302, 78], [390, 78], [562, 78], [665, 78], [51, 324], [139, 324], [642, 298], [682, 298]]
                : [[54, 78], [120, 78]];
        for (const [x, y] of windows) {
            ctx.fillStyle = 'rgba(255, 195, 97, 0.18)';
            ctx.fillRect(x - 4, y - 4, 26, 22);
            ctx.fillStyle = '#e9b957';
            ctx.fillRect(x, y, 18, 14);
            ctx.fillStyle = '#ffe4a0';
            ctx.fillRect(x + 2, y + 2, 6, 4);
            ctx.fillStyle = '#a77743';
            ctx.fillRect(x + 8, y, 2, 14);
            ctx.fillRect(x, y + 6, 18, 2);
        }

        if (state.location === 'farm') {
            drawFarmHouseLantern();
        }
        const lanterns = state.location === 'farm'
            ? [[604, 123]]
            : state.location === 'village'
                ? [[119, 133], [245, 129], [370, 133], [637, 133], [119, 369]]
                : [[111, 131]];
        for (const [x, y] of lanterns) {
            ctx.fillStyle = 'rgba(255, 205, 112, 0.22)';
            ctx.fillRect(x - 4, y - 5, 12, 20);
            ctx.fillStyle = '#f3d37e';
            ctx.fillRect(x, y, 4, 8);
            ctx.fillStyle = '#fff0bd';
            ctx.fillRect(x + 1, y + 2, 2, 3);
        }
    }

    function drawFarmHouseLantern() {
        const x = 112;
        const y = 116;
        ctx.fillStyle = 'rgba(255, 195, 97, 0.1)';
        ctx.fillRect(x - 11, y - 8, 26, 28);
        ctx.fillStyle = 'rgba(255, 205, 112, 0.18)';
        ctx.fillRect(x - 6, y - 4, 16, 20);
        ctx.fillStyle = '#f3d37e';
        ctx.fillRect(x, y, 4, 8);
        ctx.fillStyle = '#fff0bd';
        ctx.fillRect(x + 1, y + 2, 2, 3);
    }

    function drawFireflyLanternGlows() {
        if (state.location !== 'farm') {
            return;
        }
        for (const lantern of state.decorations.filter((item) => item.id === 'farol' && item.fireflies > 0)) {
            const count = Math.min(FIREFLY_LANTERN_CAPACITY, lantern.fireflies);
            drawGlow(lantern.x + 16, lantern.y + 16, 24 + count * 8, 'rgba(255, 218, 112, ', 0.1 + count * 0.07);
        }
    }

    function drawAmbientDetails() {
        if (state.location === 'meadow') {
            const shimmer = Math.floor(animationTime * 3) % 4;
            ctx.fillStyle = 'rgba(218, 247, 232, 0.72)';
            ctx.fillRect(600 + shimmer, 268, 14, 1);
            ctx.fillRect(652 - shimmer, 306, 10, 1);
            ctx.fillRect(618 + shimmer, 329, 12, 1);
            ctx.fillStyle = 'rgba(244, 249, 218, 0.8)';
            ctx.fillRect(586, 298, 4, 2);
            if (state.weather === 'rainy') {
                ctx.fillStyle = 'rgba(222, 244, 235, 0.72)';
                ctx.fillRect(592, 288, 10, 1);
                ctx.fillRect(597, 291, 7, 1);
            }
            if (rules.isRainbowActive(state)) {
                const colors = ['#e76f51', '#e9c46a', '#76b38a', '#5b8fd1', '#9c78c5'];
                ctx.save();
                ctx.globalAlpha = 0.72;
                colors.forEach((color, index) => {
                    ctx.strokeStyle = color;
                    ctx.lineWidth = 5;
                    ctx.beginPath();
                    ctx.arc(624, 355, 88 - index * 6, Math.PI, Math.PI * 2);
                    ctx.stroke();
                });
                ctx.restore();
            }
        }

        if (state.location === 'lookout' && state.hour >= 19 && state.hour < 24) {
            const constellation = CONSTELLATION_DEFINITIONS.find((item) =>
                state.hour >= item.fromHour && state.hour < item.untilHour
            );
            const starPatterns = {
                'semilla-del-norte': [[188, 74], [212, 94], [236, 68]],
                'rio-de-plata': [[360, 77], [382, 98], [408, 76], [431, 102]],
                'zorro-celeste': [[548, 70], [570, 91], [595, 72], [616, 96]]
            };
            const stars = constellation && starPatterns[constellation.id];
            if (stars) {
                ctx.strokeStyle = 'rgba(217, 226, 242, 0.62)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                stars.forEach(([x, y], index) => {
                    if (index === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                });
                ctx.stroke();
                ctx.fillStyle = '#fff3bd';
                for (const [x, y] of stars) {
                    ctx.fillRect(x - 2, y - 2, 4, 4);
                }
                ctx.fillStyle = '#f5edcf';
                ctx.font = 'bold 9px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(constellation.name.toUpperCase(), 384, 132);
            }
        }

        if (state.location === 'house' || state.location === 'grandma-house' || state.hour < 6 || state.hour >= 10) {
            return;
        }

        const dew = state.location === 'farm'
            ? [[164, 159], [478, 145], [168, 337]]
            : state.location === 'village'
                ? [[248, 278], [520, 286], [692, 194]]
                : [[160, 350], [520, 365], [405, 235]];
        ctx.fillStyle = 'rgba(215, 245, 226, 0.82)';
        for (const [x, y] of dew) {
            ctx.fillRect(x, y, 2, 2);
            ctx.fillRect(x + 5, y + 3, 2, 1);
        }
    }

    function drawBirds() {
        const discovered = new Set(state.discoveredBirds);
        for (const bird of rules.getVisibleBirds(state.location, state.hour, state.weather, state)) {
            const { x, y } = bird;
            ctx.fillStyle = bird.color;
            ctx.beginPath();
            ctx.ellipse(x + 12, y + 9, 8, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e7d8b8';
            ctx.beginPath();
            ctx.ellipse(x + 11, y + 7, 4, 3, -0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#d8a34d';
            ctx.beginPath();
            ctx.moveTo(x + 19, y + 8);
            ctx.lineTo(x + 24, y + 10);
            ctx.lineTo(x + 19, y + 12);
            ctx.fill();
            ctx.fillStyle = '#f8f2d8';
            ctx.font = 'bold 9px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(discovered.has(bird.id) ? bird.name : 'Ave', x + 12, y - 2);
        }
    }

    function drawButterflies() {
        const discovered = new Set(state.discoveredButterflies);
        const target = findInteractionTarget();
        for (const [index, butterfly] of rules.getVisibleButterflies(state).entries()) {
            const flap = 0.65 + (Math.sin(animationTime * 8 + index) + 1) * 0.2;
            ctx.save();
            ctx.translate(butterfly.x, butterfly.y);
            ctx.fillStyle = butterfly.color;
            ctx.beginPath();
            ctx.ellipse(-4, -2, 5, 4 * flap, -0.5, 0, Math.PI * 2);
            ctx.ellipse(4, -2, 5, 4 * flap, 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#584b43';
            ctx.fillRect(-1, -3, 2, 7);
            ctx.restore();
            ctx.fillStyle = '#f8f2d8';
            ctx.font = 'bold 8px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(discovered.has(butterfly.id) ? butterfly.name : 'Mariposa', butterfly.x, butterfly.y - 10);
            if (target && target.type === 'butterfly' && target.id === butterfly.id) {
                ctx.strokeStyle = '#fff4b0';
                ctx.lineWidth = 1;
                ctx.strokeRect(butterfly.x - 9, butterfly.y - 9, 18, 18);
            }
        }
    }

    function drawFireflies() {
        const target = findInteractionTarget();
        for (const [index, firefly] of rules.getVisibleFireflies(state).entries()) {
            const x = firefly.x + Math.sin(animationTime * 1.8 + index) * 5;
            const y = firefly.y + Math.cos(animationTime * 1.5 + index) * 4;
            const pulse = (Math.sin(animationTime * 4 + index) + 1) / 2;
            drawGlow(x, y, 12 + pulse * 5, 'rgba(255, 239, 120, ', 0.2 + pulse * 0.12);
            ctx.fillStyle = '#fff5a8';
            ctx.fillRect(x - 2, y - 2, 4, 4);
            ctx.fillStyle = '#d7bd57';
            ctx.fillRect(x - 4, y - 1, 2, 2);
            ctx.fillRect(x + 2, y - 1, 2, 2);
            if (target && target.type === 'firefly' && target.id === firefly.id) {
                ctx.strokeStyle = '#fff4b0';
                ctx.lineWidth = 1;
                ctx.strokeRect(x - 8, y - 8, 16, 16);
            }
        }
    }

    function drawObservatoryFireflies() {
        const discovered = new Set(state.discoveredObservatoryFireflies);
        const target = findInteractionTarget();
        for (const [index, firefly] of rules.getVisibleObservatoryFireflies(state).entries()) {
            const x = firefly.x + Math.sin(animationTime * 1.5 + index) * 3;
            const y = firefly.y + Math.cos(animationTime * 1.2 + index) * 3;
            const pulse = (Math.sin(animationTime * 3.2 + index) + 1) / 2;
            drawGlow(x, y, 14 + pulse * 7, firefly.color, 0.22 + pulse * 0.16);
            ctx.fillStyle = `${firefly.color}1)`;
            ctx.fillRect(x - 2, y - 2, 4, 4);
            ctx.fillStyle = '#fffdf2';
            ctx.fillRect(x - 1, y - 1, 2, 2);
            ctx.fillStyle = '#f8f2d8';
            ctx.font = 'bold 8px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(discovered.has(firefly.id) ? firefly.name : 'Luz', x, y - 8);
            if (target && target.type === 'observatory-firefly' && target.id === firefly.id) {
                ctx.strokeStyle = '#fff4b0';
                ctx.lineWidth = 1;
                ctx.strokeRect(x - 8, y - 8, 16, 16);
            }
        }
    }

    function drawRainbowCreature() {
        const { x, y } = RAINBOW_CREATURE_POSITION;
        const image = assets.creatures[RAINBOW_CREATURE_ID];
        if (image) {
            drawSprite(image, x, y, 0, 0, 32, 32, 32, 32);
        } else {
            ctx.fillStyle = '#6890f0';
            ctx.beginPath();
            ctx.ellipse(x + 16, y + 18, 12, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(x + 23, y + 15, 7, 6);
        }
        ctx.fillStyle = '#f8f2d8';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Marea', x + 16, y - 2);
    }

    function drawNearbyActionHint() {
        if (!nearbyActionHint) {
            return;
        }

        ctx.save();
        ctx.font = 'bold 10px sans-serif';
        const keyLabel = controlKeyLabel(controlSettings.keys.interact);
        const keyWidth = Math.max(24, ctx.measureText(keyLabel).width + 8);
        const maxActionWidth = 144;
        let actionLabel = nearbyActionHint;
        while (actionLabel.length > 1 && ctx.measureText(actionLabel).width > maxActionWidth) {
            actionLabel = `${actionLabel.slice(0, -2)}…`;
        }
        const width = keyWidth + ctx.measureText(actionLabel).width + 18;
        const height = 22;
        const x = Math.max(4, Math.min(WORLD.width - width - 4, state.player.x + 16 - width / 2));
        const y = state.player.y < 30
            ? state.player.y + 52
            : state.player.y - height - 6;

        ctx.fillStyle = '#fffdf2';
        ctx.strokeStyle = '#315640';
        ctx.lineWidth = 2;
        ctx.fillRect(x, y, width, height);
        ctx.strokeRect(x, y, width, height);
        ctx.fillStyle = '#315640';
        ctx.fillRect(x + 4, y + 4, keyWidth, height - 8);
        ctx.fillStyle = '#fffdf2';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(keyLabel, x + 4 + keyWidth / 2, y + height / 2);
        ctx.fillStyle = '#315640';
        ctx.textAlign = 'left';
        ctx.fillText(actionLabel, x + keyWidth + 10, y + height / 2);
        ctx.restore();
    }

    function render() {
        ctx.clearRect(0, 0, WORLD.width, WORLD.height);
        if (state.location === 'house') {
            drawHouseInterior();
        } else if (state.location === 'grandma-house') {
            drawGrandmaHouseInterior();
        } else {
            drawGround();
            drawStonePaths();
            drawQualityHerbPatches();
            drawBuildings();
            drawPlots();
            drawDecorations();
            drawWildResources();
            drawMineralVeins();
            drawDecorationPreview();
            drawMapExits();
        }
        drawTimeOverlay();
        drawWeatherOverlay();
        drawNightLights();
        drawFireflyLanternGlows();
        drawAmbientDetails();
        drawBirds();
        drawButterflies();
        drawFireflies();
        drawObservatoryFireflies();
        drawTravelingMerchantStall();
        if (state.location === 'meadow' && rules.isRainbowActive(state)) {
            drawRainbowCreature();
        }
        const npcLayout = getCurrentNpcLayout();
        for (const npc of npcLayout.filter((item) => item.location === state.location)) {
            drawNpc(npc);
        }
        const travelingMerchant = rules.getTravelingMerchantVisit(state.day, data.crops);
        if (state.location === 'village' && travelingMerchant) {
            drawNpc(travelingMerchant.merchant);
        }
        if (state.location === 'village' && state.harvestShowcase && state.harvestShowcase.placedDay === state.day) {
            const progress = rules.getHarvestShowcaseProgress(state, data.crops);
            const reactions = new Map(progress.visitors.map((visitor) => [visitor.npcId, visitor]));
            for (const npc of npcLayout.filter((item) => item.location === 'village' &&
                reactions.has(item.id) && Math.hypot(item.x + 16 - VILLAGE_HARVEST_SHOWCASE.centerX,
                    item.y + 16 - VILLAGE_HARVEST_SHOWCASE.centerY) < 52)) {
                const visitor = reactions.get(npc.id);
                const comment = visitor.likes
                    ? progress.item.category === 'crop' ? '¡Qué buena cosecha!' : '¡Qué rico plato!'
                    : progress.item.category === 'crop' ? '¡Qué cosecha tan curiosa!' : '¡Qué plato tan curioso!';
                drawSpeechBubble(comment, npc.x + 16, npc.y - 30);
            }
        }
        const conversations = rules.getSpontaneousConversations(
            npcLayout, state.hour, state.location, state.player.x + 16, state.player.y + 24
        );
        recordSpontaneousConversationHistory(conversations);
        for (const conversation of conversations) {
            drawNpcConversation(conversation);
        }
        if (sharedMealDialogue) {
            const npc = npcLayout.find((item) => item.id === sharedMealDialogue.npcId && item.location === state.location);
            if (npc) {
                drawSpeechBubble(sharedMealDialogue.text, npc.x + 16, npc.y - 38);
            }
        }
        drawCompanion();
        drawCharacter(assets.player, state.player.x, state.player.y, state.player.direction || 0, state.player.walking);
        drawPlayerOutfit();
        drawNearbyActionHint();
    }

    function gameLoop(timestamp) {
        if (!lastTimestamp) {
            lastTimestamp = timestamp;
        }
        const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
        lastTimestamp = timestamp;
        update(delta);
        updateAudioAmbience();
        render();
        requestAnimationFrame(gameLoop);
    }

    function directionForCode(code) {
        const action = rules.getControlActionForCode(controlSettings, code);
        return ['up', 'down', 'left', 'right'].includes(action) ? action : undefined;
    }

    function renameNearbyDecoration() {
        const target = findNearbyDecorationTarget();
        if (!target) {
            return false;
        }
        const decoration = state.decorations[target.index];
        const name = global.prompt(
            `Nombre de la placa (máximo ${rules.MAX_DECORATION_NAME_LENGTH} caracteres):`,
            decoration.name || ''
        );
        if (name === null) {
            return true;
        }
        let result;
        if (name.trim() === '' && decoration.name) {
            if (!global.confirm(`¿Quitar la placa «${decoration.name}»?`)) {
                return true;
            }
            result = rules.setDecorationName(state, target.index, null);
        } else {
            result = rules.setDecorationName(state, target.index, name);
        }
        if (!result.ok) {
            playAudio('error');
            showToast(result.code === 'empty-name'
                ? 'La placa necesita un nombre; deja el campo vacío para quitarla.'
                : result.code === 'name-too-long'
                    ? `El nombre de la placa no puede superar ${rules.MAX_DECORATION_NAME_LENGTH} caracteres.`
                    : 'No se pudo cambiar la placa de la decoración.');
            return true;
        }
        saveGame();
        setPrompt();
        playAudio('reward');
        showToast(result.code === 'removed'
            ? 'Quitaste la placa de la decoración.'
            : `La decoración ahora luce la placa «${result.name}».`);
        return true;
    }

    function renameNearbyPlot() {
        const target = findNearbyPlotTarget();
        if (!target) {
            showToast('Acércate a un bancal para ponerle nombre.');
            return;
        }
        const plot = state.plots[target.index];
        const name = global.prompt(`Nombre del bancal (máximo ${rules.MAX_PLOT_NAME_LENGTH} caracteres):`, plot.name || '');
        if (name === null) {
            return;
        }
        const result = rules.setPlotName(state, target.index, name);
        if (!result.ok) {
            playAudio('error');
            showToast('Usa de 1 a 12 letras o números; puedes separar palabras con espacios, guiones o apóstrofos.');
            return;
        }
        saveGame();
        setPrompt();
        showToast(`El bancal ahora se llama «${result.name}».`);
    }

    function onKeyDown(event) {
        if (farmStatisticsOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeFarmStatisticsPanel();
            }
            return;
        }
        if (!ui.snailRacePanel.hidden) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeSnailRacePanel();
            } else if (event.code === 'Space') {
                event.preventDefault();
                if (!event.repeat) {
                    handleSnailRaceAdvance();
                }
            }
            return;
        }
        if (mountainExpeditionOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeMountainExpedition();
            }
            return;
        }
        if (cropRotationJournalOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeCropRotationJournal();
            }
            return;
        }
        if (seedPressOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeSeedPress();
            }
            return;
        }
        if (explorationJournalOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeExplorationJournal();
            }
            return;
        }
        if (fireflyGuideOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeFireflyGuide();
            }
            return;
        }
        if (butterflyGuideOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeButterflyGuide();
            }
            return;
        }
        if (dialogueHistoryOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeDialogueHistory();
            }
            return;
        }
        if (farmLedgerOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeFarmLedger();
            }
            return;
        }
        if (daySummaryOpen) {
            if (event.code === 'Escape') {
                event.preventDefault();
                closeDaySummary();
            }
            return;
        }
        if (captureControlKey(event)) {
            return;
        }
        const targetTag = event.target && event.target.tagName;
        const controlAction = rules.getControlActionForCode(controlSettings, event.code);
        if (['INPUT', 'SELECT', 'TEXTAREA'].includes(targetTag) && event.code !== 'Escape') {
            return;
        }
        if (targetTag === 'BUTTON' && event.code !== 'Escape' && event.code !== 'KeyK' && event.code !== 'KeyL' && event.code !== 'KeyM' &&
            event.code !== 'KeyN' && event.code !== 'KeyQ' && event.code !== 'KeyP' && event.code !== 'KeyO' && event.code !== 'KeyG' &&
            !/^Digit[1-4]$/.test(event.code) && !controlAction) {
            return;
        }
        if ((rumorBoardOpen || controlsPanelOpen || birdGuideOpen || fishGuideOpen || postcardAlbumOpen) && event.code !== 'Escape') {
            return;
        }
        if ((weatherJournalOpen || fishPondOpen || chickenCoopOpen || goatStableOpen) && event.code !== 'Escape') {
            return;
        }
        if (storageChestOpen && event.code !== 'Escape') {
            return;
        }
        if (seedOrderOpen && event.code !== 'Escape') {
            return;
        }
        if ((forgeOpen || preservingOpen) && event.code !== 'Escape') {
            return;
        }
        if (seasonalFairOpen && event.code !== 'Escape') {
            return;
        }
        if (harvestShowcaseOpen && event.code !== 'Escape') {
            return;
        }
        if (audio) {
            audio.start();
        }
        const direction = directionForCode(event.code);
        if (direction) {
            event.preventDefault();
            keys.add(direction);
            return;
        }

        if (event.repeat) {
            return;
        }
        if ((sharedMealOpen || harvestShowcaseOpen || seasonalFairOpen) && event.code !== 'Escape') {
            return;
        }
        if (pocketMapOpen && event.code !== 'Escape' && event.code !== 'KeyM') {
            return;
        }
        if (controlAction === 'interact') {
            event.preventDefault();
            performAction();
        } else if (event.code === 'KeyN') {
            event.preventDefault();
            if (!renameNearbyDecoration()) {
                renameNearbyPlot();
            }
        } else if (event.code === 'Escape') {
            if (postcardAlbumOpen) {
                closePostcardAlbum();
            } else if (fishGuideOpen) {
                closeFishGuide();
            } else if (controlsPanelOpen) {
                closeControlsPanel();
            } else if (weatherJournalOpen) {
                closeWeatherJournal();
            } else if (fishPondOpen) {
                closeFishPond();
            } else if (chickenCoopOpen) {
                closeChickenCoopPanel();
            } else if (goatStableOpen) {
                closeGoatStablePanel();
            } else if (storageChestOpen) {
                closeStorageChest();
            } else if (seedOrderOpen) {
                closeSeedOrderPanel();
            } else if (pocketMapOpen) {
                closePocketMap();
            } else if (giftMenuOpen) {
                closeGiftMenu();
            } else if (decorationMenuOpen) {
                closeDecorationMenu();
            } else if (outfitMenuOpen) {
                closeOutfitMenu();
            } else if (stonePathPlacementMode) {
                stonePathPlacementMode = false;
                updateHud();
                setPrompt();
                showToast('Colocación del sendero cancelada.');
            } else if (sprinklerPlacementMode) {
                sprinklerPlacementMode = false;
                updateHud();
                setPrompt();
                showToast('Colocación del aspersor cancelada.');
            } else if (decorationPlacementMode) {
                decorationPlacementMode = false;
                showToast('Colocación cancelada.');
            } else if (shopOpen) {
                closeShop();
            } else if (forgeOpen) {
                closeForge();
            } else if (dialogue) {
                dialogue = null;
                ui.dialoguePanel.hidden = true;
            } else if (seedMenuOpen) {
                closeSeedMenu();
            } else if (ordersOpen) {
                closeOrders();
            } else if (rumorBoardOpen) {
                closeRumorBoard();
            } else if (almanacOpen) {
                closeAlmanac();
            } else if (achievementOpen) {
                closeAchievements();
            } else if (creatureAlbumOpen) {
                closeCreatureAlbum();
            } else if (birdGuideOpen) {
                closeBirdGuide();
            } else if (cookingOpen) {
                closeCooking();
            } else if (preservingOpen) {
                closePreserving();
            } else if (sharedMealOpen) {
                closeSharedMealMenu();
            } else if (harvestShowcaseOpen) {
                closeHarvestShowcasePanel();
            } else if (seasonalFairOpen) {
                closeSeasonalFairPanel();
            } else if (compostMode) {
                compostMode = false;
                updateHud();
                showToast('Uso de compost cancelado.');
            }
        } else if (event.code === 'KeyQ') {
            if (seedMenuOpen) {
                closeSeedMenu();
            } else {
                openSeedMenu();
            }
        } else if (event.code === 'KeyP') {
            if (decorationMenuOpen) {
                closeDecorationMenu();
            } else {
                openDecorationMenu();
            }
        } else if (event.code === 'KeyO') {
            if (outfitMenuOpen) {
                closeOutfitMenu();
            } else {
                openOutfitMenu();
            }
        } else if (event.code === 'KeyG') {
            if (giftMenuOpen) {
                closeGiftMenu();
            } else {
                openGiftMenu();
            }
        } else if (event.code === 'KeyM') {
            if (pocketMapOpen) {
                closePocketMap();
            } else {
                openPocketMap();
            }
        } else if (event.code === 'KeyK') {
            if (controlsPanelOpen) {
                closeControlsPanel();
            } else {
                openControlsPanel();
            }
        } else if (event.code === 'KeyL') {
            if (farmLedgerOpen) {
                closeFarmLedger();
            } else {
                openFarmLedger();
            }
        } else if (/^Digit[1-4]$/.test(event.code)) {
            const crop = data.crops.filter((item) => item.tier === 1)[Number(event.code.slice(-1)) - 1];
            if (crop) {
                const result = rules.selectSeed(state, crop.id, cropsById);
                if (result.ok) {
                    updateHud();
                    saveGame();
                    if (seedMenuOpen) {
                        renderSeedMenu();
                    }
                    showToast(`Semilla seleccionada: ${crop.name.toLowerCase()}.`);
                } else {
                    showToast(`No tienes semillas de ${crop.name.toLowerCase()}.`);
                }
            }
        }
    }

    function bindControls() {
        try {
            controlSettings = rules.readControlSettings(global.localStorage);
        } catch (error) {
            controlSettings = rules.normalizeControlSettings();
        }
        loadAudioSettings();
        renderControlSettings();
        window.addEventListener('keydown', onKeyDown);
        document.addEventListener('pointerdown', () => {
            if (audio) {
                audio.start();
            }
        }, { once: true });
        window.addEventListener('keyup', (event) => {
            const direction = directionForCode(event.code);
            if (direction) {
                keys.delete(direction);
            }
        });
        ui.daySummaryCloseButton.addEventListener('click', closeDaySummary);
        ui.daySummaryPanel.addEventListener('cancel', () => {
            daySummaryOpen = false;
            keys.clear();
        });
        window.addEventListener('blur', () => {
            keys.clear();
            if (audio) {
                audio.pause();
            }
        });
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                keys.clear();
                saveGame();
                if (audio) {
                    audio.pause();
                }
            } else if (audio && audio.isEnabled()) {
                audio.start();
            }
        });
        window.addEventListener('beforeunload', saveGame);

        if (ui.audioToggle) {
            ui.audioToggle.addEventListener('click', toggleAudio);
            updateAudioToggle();
        }
        ui.controlsOpenButton.addEventListener('click', openControlsPanel);
        ui.controlsCloseButton.addEventListener('click', closeControlsPanel);
        for (const button of ui.controlBindingButtons) {
            button.addEventListener('click', () => {
                controlCaptureAction = button.dataset.controlAction;
                ui.controlsMessage.textContent = `Pulsa una tecla para ${CONTROL_ACTION_LABELS[controlCaptureAction].toLowerCase()}; Escape cancela.`;
            });
        }
        ui.controlSpeed.addEventListener('input', () => {
            controlSettings = rules.normalizeControlSettings({
                ...controlSettings,
                movementSpeed: Number(ui.controlSpeed.value)
            });
            ui.controlSpeedValue.textContent = `${controlSettings.movementSpeed} px/s`;
            persistControlPreferences();
        });
        ui.audioMusicVolume.addEventListener('input', () => {
            changeAudioVolume('music', ui.audioMusicVolume, ui.audioMusicVolumeValue,
                (value) => audio.setMusicVolume(value));
        });
        ui.audioEffectsVolume.addEventListener('input', () => {
            changeAudioVolume('effects', ui.audioEffectsVolume, ui.audioEffectsVolumeValue,
                (value) => audio.setEffectsVolume(value));
        });
        ui.audioAmbienceVolume.addEventListener('input', () => {
            changeAudioVolume('ambience', ui.audioAmbienceVolume, ui.audioAmbienceVolumeValue,
                (value) => audio.setAmbienceVolume(value));
        });
        ui.controlsResetButton.addEventListener('click', () => {
            controlSettings = rules.normalizeControlSettings();
            controlCaptureAction = null;
            renderControlSettings();
            persistControlPreferences();
        });
        ui.pocketMapOpenButton.addEventListener('click', openPocketMap);
        ui.pocketMapCloseButton.addEventListener('click', closePocketMap);
        ui.weatherJournalOpenButton.addEventListener('click', openWeatherJournal);
        ui.weatherJournalCloseButton.addEventListener('click', closeWeatherJournal);
        ui.cropRotationJournalOpenButton.addEventListener('click', openCropRotationJournal);
        ui.cropRotationJournalCloseButton.addEventListener('click', closeCropRotationJournal);
        ui.cropRotationJournalPanel.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeCropRotationJournal();
        });
        ui.explorationJournalOpenButton.addEventListener('click', openExplorationJournal);
        ui.explorationJournalCloseButton.addEventListener('click', closeExplorationJournal);
        ui.explorationJournalPanel.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeExplorationJournal();
        });
        ui.mountainExpeditionOpenButton.addEventListener('click', openMountainExpedition);
        ui.mountainExpeditionCloseButton.addEventListener('click', closeMountainExpedition);
        ui.mountainExpeditionPanel.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeMountainExpedition();
        });
        ui.dialogueHistoryOpenButton.addEventListener('click', openDialogueHistory);
        ui.dialogueHistoryCloseButton.addEventListener('click', closeDialogueHistory);
        ui.farmLedgerOpenButton.addEventListener('click', openFarmLedger);
        ui.farmLedgerCloseButton.addEventListener('click', closeFarmLedger);
        ui.farmLedgerPanel.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeFarmLedger();
        });
        ui.farmStatisticsOpenButton.addEventListener('click', openFarmStatisticsPanel);
        ui.farmStatisticsCloseButton.addEventListener('click', closeFarmStatisticsPanel);
        ui.farmStatisticsPanel.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeFarmStatisticsPanel();
        });
        ui.pocketMapMarkerForm.addEventListener('submit', savePocketMapMarker);
        ui.pocketMapMarkerCancelButton.addEventListener('click', () => resetPocketMapMarkerForm('Edición cancelada.'));
        ui.stonePathCraftButton.addEventListener('click', () => {
            const result = rules.craftStonePathTile(state);
            if (!result.ok) {
                playAudio('error');
                showToast('Necesitas 1 mineral de cobre y 1 mineral de hierro para fabricar una loseta.');
                return;
            }
            playAudio('plant');
            updateHud();
            saveGame();
            showToast('Loseta de piedra fabricada. Activa su colocación y pulsa E frente a una casilla libre.');
        });
        ui.stonePathPlaceButton.addEventListener('click', () => {
            if ((state.inventory[STONE_PATH_DEFINITION.inventoryId] || 0) < 1 || controlsPanelOpen || pocketMapOpen ||
                dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || ordersOpen ||
                almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen || sharedMealOpen ||
                seasonalFairOpen || storageChestOpen || outfitMenuOpen || !ui.savePanel.hidden) {
                return;
            }
            stonePathPlacementMode = !stonePathPlacementMode;
            sprinklerPlacementMode = false;
            decorationPlacementMode = false;
            compostMode = false;
            keys.clear();
            updateHud();
            setPrompt();
            showToast(stonePathPlacementMode
                ? 'Sendero activo: muévete hasta una casilla libre y pulsa E; Escape cancela.'
                : 'Colocación del sendero cancelada.');
            canvas.focus();
        });
        ui.sprinklerCraftButton.addEventListener('click', () => {
            const result = rules.craftSprinkler(state);
            if (!result.ok) {
                playAudio('error');
                showToast('Necesitas 2 de barro y 1 mineral de cobre para fabricar un aspersor.');
                return;
            }
            playAudio('plant');
            updateHud();
            saveGame();
            showToast('Aspersor fabricado. Pulsa «Colocar aspersor» para elegir una parcela vacía.');
        });
        ui.sprinklerPlaceButton.addEventListener('click', () => {
            if ((state.inventory[SPRINKLER_DEFINITION.id] || 0) < 1 || controlsPanelOpen || pocketMapOpen ||
                dialogue || giftMenuOpen || shopOpen || seedMenuOpen || decorationMenuOpen || ordersOpen ||
                almanacOpen || achievementOpen || creatureAlbumOpen || cookingOpen || sharedMealOpen ||
                seasonalFairOpen || storageChestOpen || outfitMenuOpen || !ui.savePanel.hidden) {
                return;
            }
            sprinklerPlacementMode = !sprinklerPlacementMode;
            decorationPlacementMode = false;
            compostMode = false;
            keys.clear();
            updateHud();
            setPrompt();
            showToast(sprinklerPlacementMode
                ? 'Acércate a una parcela vacía de la granja; las marcas azules muestran el alcance. Pulsa E; Escape cancela.'
                : 'Colocación del aspersor cancelada.');
            canvas.focus();
        });
        ui.companionTask.addEventListener('change', () => {
            const result = rules.setCompanionTask(state, ui.companionTask.value, data.evolutions.evolutions);
            if (!result.ok) {
                ui.companionTask.value = state.companion.task;
                showToast(result.code === 'locked'
                    ? 'Esa tarea se desbloquea al evolucionar a Brotón.'
                    : 'Esa tarea no está disponible.');
                return;
            }
            updateHud();
            saveGame();
            showToast(result.task === 'none'
                ? 'Brota descansará de sus tareas.'
                : `Tarea diaria asignada: ${result.task === 'water' ? 'regar' : 'recoger'}.`);
        });
        ui.companionCareButton.addEventListener('click', () => {
            const result = rules.shareMealWithCompanion(state, ui.companionMeal.value);
            if (!result.ok) {
                const messages = {
                    'already-cared': 'Ya compartiste una comida con Brota hoy.',
                    'invalid-meal': 'Ese plato no se puede compartir con Brota.',
                    'maxed': 'El vínculo con Brota ya está al máximo.',
                    'no-meal': 'No tienes ese plato cocinado.'
                };
                showToast(messages[result.code] || 'No se pudo compartir la comida.');
                updateHud();
                return;
            }
            updateHud();
            saveGame();
            playAudio('reward');
            showToast(`Compartiste ${result.meal.name.toLowerCase()} con Brota. Vínculo ${result.bond}/${MAX_COMPANION_BOND}; Brota te responde con un corazón.`);
        });
        ui.creatureRefugeZone.addEventListener('change', () => {
            const result = rules.setCreatureRefugeZone(state, ui.creatureRefugeZone.value);
            if (!result.ok) {
                showToast('Solo puedes elegir zonas del valle que ya hayas explorado.');
                updateHud();
                return;
            }
            updateHud();
            saveGame();
            showToast(`El refugio atraerá criaturas del ${CREATURE_REFUGE_ZONES[result.zone]}.`);
        });
        ui.creatureRefugeFood.addEventListener('change', updateCreatureRefugeCard);
        ui.creatureRefugeBuildButton.addEventListener('click', () => {
            const result = rules.buildCreatureRefuge(state);
            if (!result.ok) {
                showToast(result.code === 'not-enough-coins'
                    ? `Necesitas ${CREATURE_REFUGE_BUILD_COST} monedas para construir el refugio.`
                    : 'No se pudo construir el refugio.');
                return;
            }
            updateHud();
            saveGame();
            playAudio('reward');
            showToast('Refugio construido. Explora el prado o el bosque y elige su hábitat.');
        });
        ui.creatureRefugeUpgradeButton.addEventListener('click', () => {
            const result = rules.upgradeCreatureRefuge(state);
            if (!result.ok) {
                showToast(result.code === 'not-enough-coins'
                    ? `Necesitas ${CREATURE_REFUGE_UPGRADE_COST} monedas para mejorar el refugio.`
                    : 'El refugio ya está al máximo nivel.');
                return;
            }
            updateHud();
            saveGame();
            playAudio('reward');
            showToast('Refugio mejorado: ahora puede atraer nuevas especies.');
        });
        ui.creatureRefugeCareButton.addEventListener('click', () => {
            const result = rules.careForCreatureRefugeVisitor(state, ui.creatureRefugeFood.value);
            if (!result.ok) {
                const messages = {
                    'already-attended': 'Ya atendiste a la visita de esta zona hoy.',
                    'invalid-food': 'Ese alimento no se puede ofrecer en el refugio.',
                    'no-food': 'No tienes ese alimento en la mochila.',
                    'refuge-not-built': 'Construye primero el refugio de criaturas.',
                    'zone-not-explored': 'Elige una zona explorada para el refugio.'
                };
                showToast(messages[result.code] || 'No se pudo atender la visita.');
                return;
            }
            updateHud();
            saveGame();
            playAudio(result.rewarded ? 'reward' : 'error');
            showToast(result.rewarded
                ? `${result.visitor.name} disfrutó su alimento favorito y te dejó ${result.rewardCoins} monedas.`
                : `${result.visitor.name} no prefirió ese alimento; ya no recibirá otra ofrenda hoy.`);
        });
        document.getElementById('action-button').addEventListener('click', performAction);
        document.getElementById('touch-action').addEventListener('click', performAction);
        document.getElementById('dialogue-next').addEventListener('click', advanceDialogue);
        ui.giftOpenButton.addEventListener('click', openGiftMenu);
        ui.giftCloseButton.addEventListener('click', closeGiftMenu);
        ui.giftCraftBasketButton.addEventListener('click', craftFruitBasketFromMenu);
        ui.farmNameForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const result = rules.setFarmName(state, ui.farmNameInput.value);
            if (!result.ok) {
                ui.farmNameMessage.textContent = result.code === 'empty-name'
                    ? 'Escribe un nombre antes de guardar.'
                    : result.code === 'name-too-long'
                        ? `El nombre no puede superar ${MAX_FARM_NAME_LENGTH} caracteres.`
                        : 'No se pudo guardar ese nombre.';
                ui.farmNameInput.focus();
                return;
            }
            saveGame();
            ui.farmNameMessage.textContent = `El letrero ahora dice «${result.name}».`;
            playAudio('reward');
        });
        document.getElementById('shop-close').addEventListener('click', closeShop);
        ui.forgeCloseButton.addEventListener('click', closeForge);
        ui.geodeOpenButton.addEventListener('click', () => {
            const result = rules.openGeode(state);
            if (!result.ok) {
                ui.forgeMessage.textContent = result.code === 'no-geodes'
                    ? 'No tienes geodas para abrir.'
                    : result.code === 'too-far'
                        ? 'Acércate a la herrería para abrir una geoda.'
                        : 'Las geodas solo se abren en la herrería.';
                return;
            }
            playAudio('reward');
            updateHud();
            saveGame();
            renderForge();
            ui.forgeMessage.textContent = `La geoda contenía ${result.content.name.toLowerCase()}.`;
            showToast(`Descubriste ${result.content.name.toLowerCase()}.`);
        });
        ui.travelingMerchantCloseButton.addEventListener('click', closeShop);
        ui.seedOrderCloseButton.addEventListener('click', closeSeedOrderPanel);
        ui.ordersCloseButton.addEventListener('click', closeOrders);
        ui.rumorCloseButton.addEventListener('click', closeRumorBoard);
        ui.almanacOpenButton.addEventListener('click', openAlmanac);
        ui.almanacCloseButton.addEventListener('click', closeAlmanac);
        ui.achievementOpenButton.addEventListener('click', openAchievements);
        ui.achievementCloseButton.addEventListener('click', closeAchievements);
        ui.creatureAlbumOpenButton.addEventListener('click', openCreatureAlbum);
        ui.creatureAlbumCloseButton.addEventListener('click', closeCreatureAlbum);
        ui.fishGuideOpenButton.addEventListener('click', openFishGuide);
        ui.fishGuideCloseButton.addEventListener('click', closeFishGuide);
        ui.birdGuideOpenButton.addEventListener('click', openBirdGuide);
        ui.birdGuideCloseButton.addEventListener('click', closeBirdGuide);
        ui.butterflyGuideOpenButton.addEventListener('click', openButterflyGuide);
        ui.butterflyGuideCloseButton.addEventListener('click', closeButterflyGuide);
        ui.butterflyGuidePanel.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeButterflyGuide();
        });
        ui.cookingOpenButton.addEventListener('click', openCooking);
        ui.fireflyGuideOpenButton.addEventListener('click', openFireflyGuide);
        ui.fireflyGuideCloseButton.addEventListener('click', closeFireflyGuide);
        ui.fireflyGuidePanel.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeFireflyGuide();
        });
        ui.postcardAlbumOpenButton.addEventListener('click', openPostcardAlbum);
        ui.postcardAlbumCloseButton.addEventListener('click', closePostcardAlbum);
        ui.compostUseButton.addEventListener('click', () => {
            if (state.inventory.compost < 1) {
                return;
            }
            compostMode = !compostMode;
            keys.clear();
            updateHud();
            setPrompt();
            showToast(compostMode
                ? 'Compost listo: acércate a un cultivo y pulsa E.'
                : 'Uso de compost cancelado.');
            canvas.focus();
        });
        ui.cookingCloseButton.addEventListener('click', closeCooking);
        ui.cookingFavoritesToggle.addEventListener('click', () => {
            cookingFavoritesOnly = !cookingFavoritesOnly;
            renderCooking();
        });
        ui.seedPressCrop.addEventListener('change', renderSeedPress);
        ui.seedPressStartButton.addEventListener('click', startSeedPressBatch);
        ui.seedPressCloseButton.addEventListener('click', closeSeedPress);
        ui.preservingStartButton.addEventListener('click', startPreservingBatch);
        ui.preservingCloseButton.addEventListener('click', closePreserving);
        ui.sharedMealCloseButton.addEventListener('click', closeSharedMealMenu);
        ui.harvestShowcaseCloseButton.addEventListener('click', closeHarvestShowcasePanel);
        ui.seasonalFairCloseButton.addEventListener('click', closeSeasonalFairPanel);
        ui.storageChestCloseButton.addEventListener('click', closeStorageChest);
        ui.fishPondCloseButton.addEventListener('click', closeFishPond);
        ui.chickenCoopCloseButton.addEventListener('click', closeChickenCoopPanel);
        ui.goatStableCloseButton.addEventListener('click', closeGoatStablePanel);
        ui.snailRaceCloseButton.addEventListener('click', closeSnailRacePanel);
        ui.snailRaceNicknameForm.addEventListener('submit', handleSnailRaceNickname);
        ui.snailRaceSnail.addEventListener('change', () => {
            const result = rules.selectSnailForRace(state, ui.snailRaceSnail.value);
            if (result.ok) {
                snailRaceUiMessage = `${result.snail.name} seleccionado para competir.`;
                saveGame();
            }
            renderSnailRacePanel();
        });
        ui.snailRaceEvent.addEventListener('change', () => {
            const result = rules.selectSnailRaceEvent(state, ui.snailRaceEvent.value);
            if (result.ok) {
                snailRaceUiMessage = `${result.event.name} seleccionado.`;
                saveGame();
            }
            renderSnailRacePanel();
        });
        ui.snailRaceTrainButton.addEventListener('click', handleSnailRaceTraining);
        ui.snailRaceSponsorButton.addEventListener('click', handleSnailRaceSponsorship);
        ui.snailRaceStartButton.addEventListener('click', handlePrepareSnailRace);
        ui.snailRaceAdvanceButton.addEventListener('click', handleSnailRaceAdvance);
        ui.seedMenuOpenButton.addEventListener('click', openSeedMenu);
        ui.seedMenuCloseButton.addEventListener('click', closeSeedMenu);
        for (const button of ui.inventoryCategoryButtons) {
            button.addEventListener('click', () => {
                inventoryCategory = button.dataset.inventoryCategory;
                updateHud();
            });
        }
        for (const button of ui.inventorySortButtons) {
            button.addEventListener('click', () => {
                inventorySortOrder = button.dataset.inventorySort;
                updateHud();
            });
        }
        ui.decorationMenuOpenButton.addEventListener('click', openDecorationMenu);
        ui.decorationMenuCloseButton.addEventListener('click', closeDecorationMenu);
        ui.dyeTarget.addEventListener('change', renderDyeWorkshop);
        ui.outfitMenuOpenButton.addEventListener('click', openOutfitMenu);
        ui.outfitMenuCloseButton.addEventListener('click', closeOutfitMenu);
        document.getElementById('sell-button').addEventListener('click', () => {
            const result = rules.sellProduce(state, data.crops);
            let reputationResult = null;
            if (result.quantity > 0) {
                playAudio('reward');
                reputationResult = rules.recordCommercialSale(state, result.quantity, result.total);
            }
            if (result.quantity > 0) {
                const totalReceived = result.total + reputationResult.bonus;
                const bonusMessage = reputationResult.bonus > 0
                    ? ` Incluye ${reputationResult.bonus} monedas de reputación.`
                    : '';
                const visitorMessage = result.visitorBonus > 0
                    ? ` Incluye ${result.visitorBonus} monedas extra de ${rules.getWeeklyVisitor(state.day, data.crops).name}.`
                    : '';
                const weeklyMarketMessage = result.weeklyMarketBonus > 0
                    ? ` Incluye ${result.weeklyMarketBonus} monedas extra del mercado semanal.`
                    : '';
                const levelMessage = reputationResult.levelUp
                    ? ` ¡Reputación nivel ${reputationResult.level}/3!`
                    : '';
                ui.shopMessage.textContent = `Vendiste ${result.quantity} productos por ${totalReceived} monedas.${visitorMessage}${weeklyMarketMessage}${bonusMessage}${levelMessage}`;
            } else {
                ui.shopMessage.textContent = 'Aún no tienes cosecha para vender.';
            }
            updateHud();
            saveGame();
            renderShop();
        });
        ui.saveManageButton.addEventListener('click', openSavePanel);
        ui.saveCloseButton.addEventListener('click', closeSavePanel);
        ui.saveCreateButton.addEventListener('click', createNewSaveSlot);

        for (const button of document.querySelectorAll('[data-move]')) {
            const direction = button.dataset.move;
            button.addEventListener('pointerdown', (event) => {
                event.preventDefault();
                keys.add(direction);
                button.setPointerCapture(event.pointerId);
            });
            const release = () => keys.delete(direction);
            button.addEventListener('pointerup', release);
            button.addEventListener('pointercancel', release);
            button.addEventListener('lostpointercapture', release);
        }
    }

    async function boot() {
        try {
            const [catalog, dialogues, evolutions] = await Promise.all([
                loadJson('../catalogo.json'),
                loadJson('../dialogos.json'),
                loadJson('../criaturas_originales/evoluciones.json')
            ]);
            data = { ...catalog, crops: getCropDefinitions(catalog.crops), dialogues, evolutions };
            cropsById = Object.fromEntries(data.crops.map((crop) => [crop.id, crop]));
            state = loadGame();
            assets = await loadAssets();
            follower = { x: state.player.x - 28, y: state.player.y + 5 };
            initialized = true;
            updateHud();
            bindControls();
            ui.prompt.textContent = 'Explora la granja y habla con el granjero.';
            requestAnimationFrame(gameLoop);
        } catch (error) {
            console.error(error);
            ui.prompt.textContent = `No se pudo iniciar el juego: ${error.message}`;
            ui.objective.textContent = 'No se pudieron cargar los datos';
            ui.objectiveDetail.textContent = 'Ejecuta un servidor web desde la carpeta poke-farm-original.';
        }
    }

    boot();
})(typeof globalThis !== 'undefined' ? globalThis : this);