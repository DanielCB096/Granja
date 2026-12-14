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