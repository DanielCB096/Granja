'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const rules = require('./game.js');

test('entrar y salir de casa actualiza la ubicación y el punto de aparición', () => {
    const state = rules.createInitialState();

    assert.equal(state.location, 'farm');
    assert.equal(rules.enterHouse(state), true);
    assert.equal(state.location, 'house');
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 352, y: 320 });
    assert.equal(rules.enterHouse(state), false);

    assert.equal(rules.leaveHouse(state), true);
    assert.equal(state.location, 'farm');
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 97, y: 137 });
    assert.equal(rules.leaveHouse(state), false);
});

test('el guardado conserva la casa y descarta ubicaciones desconocidas', () => {
    const raw = rules.createInitialState();
    raw.location = 'house';

    assert.equal(rules.normalizeState(raw, []).location, 'house');

    raw.location = 'unknown';
    assert.equal(rules.normalizeState(raw, []).location, 'farm');

    delete raw.location;
    assert.equal(rules.normalizeState(raw, []).location, 'farm');
});

test('la casa de la anciana solo conecta con el pueblo y conserva la visita', () => {
    const state = rules.createInitialState();

    assert.equal(rules.travelToLocation(state, 'grandma-house').code, 'unavailable');
    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.equal(rules.travelToLocation(state, 'grandma-house').ok, true);
    assert.equal(state.location, 'grandma-house');
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 352, y: 320 });
    assert.equal(rules.NPC_LAYOUT.find((npc) => npc.id === 'anciana').location, 'grandma-house');
    assert.equal(rules.travelToLocation(state, 'farm').code, 'unavailable');

    const restored = rules.normalizeState(state, []);
    assert.equal(restored.location, 'grandma-house');
    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 214, y: 136 });
});

test('los muebles de casa se compran con monedas y rechazan muebles o fondos inválidos', () => {
    const state = rules.createInitialState();
    const furniture = rules.HOUSE_FURNITURE_DEFINITIONS[0];
    state.coins = furniture.cost - 1;

    assert.equal(rules.buyHouseFurniture(state, 'desconocido').code, 'invalid-furniture');
    assert.equal(rules.selectHouseFurniture(state, furniture.id).code, 'no-furniture');
    assert.equal(rules.buyHouseFurniture(state, furniture.id).code, 'not-enough-coins');
    assert.equal(state.inventory[furniture.inventoryId], 0);

    state.coins = furniture.cost;
    const result = rules.buyHouseFurniture(state, furniture.id);
    assert.equal(result.ok, true);
    assert.equal(state.coins, 0);
    assert.equal(state.inventory[furniture.inventoryId], 1);
    assert.equal(rules.selectHouseFurniture(state, furniture.id).ok, true);
    assert.equal(state.selectedFurnitureId, furniture.id);
});

test('los muebles solo se colocan en posiciones libres de la casa y no bloquean sus interacciones', () => {
    const state = rules.createInitialState();
    const furniture = rules.HOUSE_FURNITURE_DEFINITIONS[0];
    state.location = 'house';
    state.inventory[furniture.inventoryId] = 2;

    assert.equal(rules.placeHouseFurniture(state, furniture.id, { x: 224, y: 224 }).ok, true);
    assert.deepEqual(state.houseFurniture, [{ id: furniture.id, x: 224, y: 224 }]);
    assert.equal(state.inventory[furniture.inventoryId], 1);
    assert.equal(rules.placeHouseFurniture(state, furniture.id, { x: 224, y: 224 }).code, 'occupied');
    state.player.x = 242;
    state.player.y = 200;
    assert.equal(rules.isHouseFurniturePositionAvailable(state, { x: 256, y: 224 }), false);
    state.player.x = 352;
    state.player.y = 320;
    assert.equal(rules.placeHouseFurniture(state, furniture.id, { x: 96, y: 64 }).code, 'occupied');
    assert.equal(rules.placeHouseFurniture(state, furniture.id, { x: 128, y: 224 }).code, 'occupied');
    assert.equal(rules.placeHouseFurniture(state, furniture.id, { x: 544, y: 128 }).code, 'occupied');
    assert.equal(rules.placeHouseFurniture(state, furniture.id, { x: 352, y: 352 }).code, 'occupied');
    assert.equal(rules.placeHouseFurniture(state, furniture.id, { x: 225, y: 256 }).code, 'invalid-position');
    assert.equal(rules.placeHouseFurniture(state, 'desconocido', { x: 256, y: 256 }).code, 'invalid-furniture');
    assert.equal(state.inventory[furniture.inventoryId], 1);

    state.location = 'farm';
    assert.equal(rules.placeHouseFurniture(state, furniture.id, { x: 256, y: 256 }).code, 'wrong-location');
});

test('los muebles de casa se conservan al cargar y se descartan ubicaciones inválidas o duplicadas', () => {
    const state = rules.createInitialState();
    const furniture = rules.HOUSE_FURNITURE_DEFINITIONS[0];
    const raw = {
        ...state,
        location: 'house',
        inventory: { ...state.inventory, [furniture.inventoryId]: 1 },
        selectedFurnitureId: furniture.id,
        houseFurniture: [
            { id: furniture.id, x: 224, y: 224 },
            { id: furniture.id, x: 224, y: 224 },
            { id: furniture.id, x: 96, y: 64 },
            { id: 'desconocido', x: 256, y: 256 },
            { id: furniture.id, x: 225, y: 256 }
        ]
    };

    const restored = rules.normalizeState(raw, []);
    assert.deepEqual(restored.houseFurniture, [{ id: furniture.id, x: 224, y: 224 }]);
    assert.equal(restored.selectedFurnitureId, furniture.id);
    assert.equal(rules.isHouseFurniturePositionAvailable(restored, { x: 224, y: 224 }), false);

    delete raw.houseFurniture;
    assert.deepEqual(rules.normalizeState(raw, []).houseFurniture, []);
});

const indoorFlower = {
    id: 'flor_de_casa',
    name: 'Flor de casa',
    category: 'flor',
    seed: { id: 'semilla_flor_de_casa' },
    product: { id: 'flor_de_casa', name: 'Flor de casa', sell: 5 },
    growth: { hours: 2, stage_hours: [0, 1, 2], stages: 3, yield: 2, regrow_hours: null }
};

function createHousePotState(crop = indoorFlower) {
    const state = rules.createInitialState([crop]);
    state.location = 'house';
    state.houseFurniture = [{
        id: 'maceta', x: 224, y: 224, cropId: null, growthHours: 0, wateredDay: -1, plantedDay: null, label: null
    }];
    state.selectedSeed = crop.id;
    state.inventory[crop.seed.id] = 1;
    return state;
}

test('las etiquetas botánicas se fabrican y solo nombran macetas plantadas', () => {
    const state = createHousePotState();
    const label = rules.HOUSE_POT_LABEL_DEFINITION;
    const cropsById = { [indoorFlower.id]: indoorFlower };

    assert.equal(rules.craftHousePotLabel(state).code, 'not-enough-materials');
    state.inventory.barro = 1;
    assert.equal(rules.craftHousePotLabel(state).ok, true);
    assert.equal(state.inventory.barro, 0);
    assert.equal(state.inventory[label.inventoryId], 1);
    assert.equal(rules.setHousePotLabel(state, 0, 'Menta', cropsById).code, 'empty');

    state.day = 4;
    assert.equal(rules.interactHousePot(state, 0, cropsById).code, 'planted');
    const pot = state.houseFurniture[0];
    pot.growthHours = 1.5;
    pot.wateredDay = state.day;
    const tagged = rules.setHousePotLabel(state, 0, '  Menta del valle  ', cropsById);
    assert.equal(tagged.code, 'labeled');
    assert.equal(pot.label, 'Menta del valle');
    assert.equal(pot.plantedDay, 4);
    assert.equal(state.inventory[label.inventoryId], 0);
    assert.equal(pot.growthHours, 1.5);
    assert.equal(pot.wateredDay, 4);

    assert.equal(rules.setHousePotLabel(state, 0, 'Una etiqueta demasiado larga', cropsById).code, 'name-too-long');
    assert.equal(rules.setHousePotLabel(state, 0, '<Menta>', cropsById).code, 'invalid-name');
    assert.equal(rules.setHousePotLabel(state, 0, 'Menta azul', cropsById).code, 'renamed');
    assert.equal(state.inventory[label.inventoryId], 0);

    state.location = 'farm';
    assert.equal(rules.setHousePotLabel(state, 0, 'Menta', cropsById).code, 'wrong-location');
});

test('la etiqueta y el día de siembra se conservan y sanea sin tocar el crecimiento', () => {
    const state = createHousePotState();
    state.day = 6;
    const cropsById = { [indoorFlower.id]: indoorFlower };
    rules.interactHousePot(state, 0, cropsById);
    state.houseFurniture[0].growthHours = 1.5;
    state.inventory[rules.HOUSE_POT_LABEL_DEFINITION.inventoryId] = 1;
    assert.equal(rules.setHousePotLabel(state, 0, 'Flor de casa', cropsById).ok, true);

    const restored = rules.normalizeState(state, [indoorFlower]);
    assert.equal(restored.inventory[rules.HOUSE_POT_LABEL_DEFINITION.inventoryId], 0);
    assert.equal(restored.houseFurniture[0].label, 'Flor de casa');
    assert.equal(restored.houseFurniture[0].plantedDay, 6);
    assert.equal(restored.houseFurniture[0].growthHours, 1.5);

    const corrupted = rules.normalizeState({
        ...state,
        inventory: { ...state.inventory, [rules.HOUSE_POT_LABEL_DEFINITION.inventoryId]: -3 },
        houseFurniture: [{ ...state.houseFurniture[0], label: '<dato>', plantedDay: 99 }]
    }, [indoorFlower]);
    assert.equal(corrupted.inventory[rules.HOUSE_POT_LABEL_DEFINITION.inventoryId], 0);
    assert.equal(corrupted.houseFurniture[0].label, null);
    assert.equal(corrupted.houseFurniture[0].plantedDay, null);
    assert.equal(corrupted.houseFurniture[0].growthHours, 1.5);

    const legacy = rules.normalizeState({
        ...state,
        houseFurniture: [{ id: 'maceta', x: 224, y: 224, cropId: indoorFlower.id, growthHours: 0.5 }]
    }, [indoorFlower]);
    assert.equal(legacy.houseFurniture[0].label, null);
    assert.equal(legacy.houseFurniture[0].plantedDay, null);
    assert.equal(legacy.houseFurniture[0].growthHours, 0.5);
});

test('la maceta de interior se fabrica con barro y conserva la compra de otros muebles', () => {
    const state = rules.createInitialState();
    const pot = rules.HOUSE_FURNITURE_DEFINITIONS.find((item) => item.id === 'maceta');

    state.inventory.barro = pot.materials.barro - 1;
    assert.equal(rules.craftHouseFurniture(state, 'maceta').code, 'not-enough-materials');
    assert.equal(state.inventory[pot.inventoryId], 0);

    state.inventory.barro += 1;
    assert.equal(rules.craftHouseFurniture(state, 'maceta').ok, true);
    assert.equal(state.inventory.barro, 0);
    assert.equal(state.inventory[pot.inventoryId], 1);
    state.coins = rules.HOUSE_FURNITURE_DEFINITIONS.find((item) => item.id === 'sillon').cost;
    assert.equal(rules.buyHouseFurniture(state, 'sillon').ok, true);
    state.location = 'house';
    assert.equal(rules.placeHouseFurniture(state, 'maceta', { x: 224, y: 224 }).ok, true);
});

test('la maceta planta, riega y cosecha cultivos de interior sin usar parcelas exteriores', () => {
    const state = createHousePotState();
    const cropsById = { [indoorFlower.id]: indoorFlower };

    const planted = rules.interactHousePot(state, 0, cropsById);
    assert.equal(planted.code, 'planted');
    assert.equal(state.houseFurniture[0].cropId, indoorFlower.id);
    assert.equal(state.plots.every((plot) => plot.cropId === null), true);
    assert.equal(state.inventory[indoorFlower.seed.id], 0);

    rules.advanceHours(state, 1, cropsById, [], () => 0.99);
    assert.equal(state.houseFurniture[0].growthHours, 0);
    assert.equal(rules.interactHousePot(state, 0, cropsById).code, 'watered');
    assert.equal(rules.interactHousePot(state, 0, cropsById).code, 'already-watered');
    rules.advanceHours(state, indoorFlower.growth.hours, cropsById, [], () => 0.99);
    assert.equal(rules.isHousePotReadyToHarvest(state.houseFurniture[0], cropsById), true);

    const harvested = rules.interactHousePot(state, 0, cropsById);
    assert.equal(harvested.code, 'harvested');
    assert.equal(harvested.quantity, indoorFlower.growth.yield);
    assert.equal(state.inventory[indoorFlower.product.id], indoorFlower.growth.yield);
    assert.equal(state.houseFurniture[0].cropId, null);
});

test('la tienda ofrece una hierba aromática compatible con las macetas', () => {
    const herb = rules.getSeedShopCrops(rules.createInitialState(), [])
        .find((crop) => crop.id === 'menta_aromatica');
    assert.ok(herb);
    assert.equal(herb.category, 'hierba');

    const state = createHousePotState(herb);
    assert.equal(rules.interactHousePot(state, 0, { [herb.id]: herb }).code, 'planted');
});

test('la maceta rechaza semillas incompatibles o agotadas y solo se atiende dentro de casa', () => {
    const state = createHousePotState();
    const vegetable = { ...indoorFlower, id: 'hortaliza_incompatible', category: 'hortaliza' };
    const tree = { ...indoorFlower, id: 'arbol_incompatible', fruitTree: { maturationDays: 2, regrowDays: 1 } };
    const cropsById = { [indoorFlower.id]: indoorFlower, [vegetable.id]: vegetable, [tree.id]: tree };

    state.inventory[indoorFlower.seed.id] = 0;
    assert.equal(rules.interactHousePot(state, 0, cropsById).code, 'no-seeds');
    state.selectedSeed = tree.id;
    state.inventory[tree.seed.id] = 1;
    assert.equal(rules.interactHousePot(state, 0, cropsById).code, 'incompatible-crop');
    state.selectedSeed = vegetable.id;
    state.inventory[vegetable.seed.id] = 1;
    assert.equal(rules.interactHousePot(state, 0, cropsById).code, 'incompatible-crop');

    state.location = 'farm';
    assert.equal(rules.interactHousePot(state, 0, cropsById).code, 'wrong-location');
});

test('el cultivo y el riego de las macetas sobreviven al guardado y se sanea el progreso inválido', () => {
    const state = createHousePotState();
    state.houseFurniture[0] = {
        id: 'maceta', x: 224, y: 224, cropId: indoorFlower.id,
        growthHours: 1.5, wateredDay: state.day, plantedDay: null, label: null
    };

    const restored = rules.normalizeState(state, [indoorFlower]);
    assert.deepEqual(restored.houseFurniture[0], state.houseFurniture[0]);

    state.houseFurniture[0].growthHours = Infinity;
    const repaired = rules.normalizeState(state, [indoorFlower]);
    assert.equal(repaired.houseFurniture[0].cropId, indoorFlower.id);
    assert.equal(repaired.houseFurniture[0].growthHours, 0);
    assert.equal(repaired.houseFurniture[0].wateredDay, state.day);
});

test('la galería solo permite exhibir postales descubiertas en marcos libres de casa', () => {
    const state = rules.createInitialState();
    const [firstFrame, secondFrame] = state.housePostcardFrames;

    assert.equal(rules.setHousePostcardFrame(state, firstFrame.id, 'postal-granja').code, 'wrong-location');

    state.location = 'house';
    assert.equal(rules.setHousePostcardFrame(state, 'marco-inexistente', 'postal-granja').code, 'invalid-frame');
    assert.equal(rules.setHousePostcardFrame(state, firstFrame.id, 'postal-inexistente').code, 'invalid-postcard');
    assert.equal(rules.setHousePostcardFrame(state, firstFrame.id, 'postal-casa').code, 'undiscovered-postcard');
    assert.equal(rules.setHousePostcardFrame(state, firstFrame.id, 'postal-granja', secondFrame.positionId).code, 'occupied');

    const result = rules.setHousePostcardFrame(state, firstFrame.id, 'postal-granja', 'pared-4');
    assert.equal(result.ok, true);
    assert.deepEqual(state.housePostcardFrames[0], {
        id: firstFrame.id,
        positionId: 'pared-4',
        postcardId: 'postal-granja'
    });
    assert.equal(rules.setHousePostcardFrame(state, firstFrame.id, null).code, 'cleared');
    assert.equal(state.housePostcardFrames[0].postcardId, null);
});

test('la posición y la postal de cada marco se conservan al normalizar y se sanea el progreso antiguo', () => {
    const state = rules.createInitialState();
    state.location = 'house';
    rules.setHousePostcardFrame(state, 'marco-1', 'postal-granja', 'pared-4');

    const restored = rules.normalizeState(state, []);
    assert.deepEqual(restored.housePostcardFrames[0], {
        id: 'marco-1',
        positionId: 'pared-4',
        postcardId: 'postal-granja'
    });

    const corrupted = rules.normalizeState({
        ...state,
        housePostcardFrames: [
            { id: 'marco-1', positionId: 'pared-4', postcardId: 'postal-casa-anciana' },
            { id: 'marco-2', positionId: 'pared-4', postcardId: 'postal-inexistente' },
            { id: 'marco-3', positionId: 'pared-inexistente', postcardId: 'postal-granja' }
        ]
    }, []);
    assert.equal(corrupted.housePostcardFrames[0].postcardId, null);
    assert.notEqual(corrupted.housePostcardFrames[0].positionId, corrupted.housePostcardFrames[1].positionId);
    assert.equal(corrupted.housePostcardFrames[1].postcardId, null);
    assert.equal(corrupted.housePostcardFrames[2].postcardId, 'postal-granja');

    const legacy = rules.normalizeState({ version: 1 }, []);
    assert.equal(legacy.housePostcardFrames.length, 3);
    assert.equal(legacy.housePostcardFrames.every((frame) => frame.postcardId === null), true);
});