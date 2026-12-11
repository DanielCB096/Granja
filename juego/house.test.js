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