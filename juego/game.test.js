'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const rules = require('./game.js');

const gameSource = fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8');
const htmlSource = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const styleSource = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'catalogo.json'), 'utf8'));
const dialogues = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dialogos.json'), 'utf8'));
const evolutions = JSON.parse(fs.readFileSync(
    path.join(__dirname, '..', 'criaturas_originales', 'evoluciones.json'),
    'utf8'
)).evolutions;
const cropsById = Object.fromEntries(catalog.crops.map((crop) => [crop.id, crop]));

function newState() {
    const state = rules.createInitialState();
    state.inventory.semilla_lechuga = 1;
    return state;
}

function advanceDayWithoutWeeds(state, cropsById) {
    rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    for (const [index, plot] of state.plots.entries()) {
        if (plot.weed) {
            rules.removeWeed(state, index, cropsById, () => 1);
        }
    }
}

function placeAtGoatStable(state) {
    state.location = 'farm';
    state.player = {
        x: rules.GOAT_STABLE_SITE.x - 16,
        y: rules.GOAT_STABLE_SITE.y - 24
    };
}

function provideGoatStableMaterials(state, multiplier = 1) {
    for (const [itemId, quantity] of Object.entries(rules.GOAT_STABLE_DEFINITION.materials)) {
        state.inventory[itemId] = quantity * multiplier;
    }
}

function placeAtRabbitHutch(state) {
    state.location = 'farm';
    state.player = {
        x: rules.RABBIT_HUTCH_SITE.x - 16,
        y: rules.RABBIT_HUTCH_SITE.y - 24
    };
}

function provideRabbitHutchMaterials(state) {
    for (const [itemId, quantity] of Object.entries(rules.RABBIT_HUTCH_DEFINITION.materials)) {
        state.inventory[itemId] = quantity;
    }
}

function placeAtSheepPen(state) {
    state.location = 'farm';
    state.player = {
        x: rules.SHEEP_PEN_SITE.x - 16,
        y: rules.SHEEP_PEN_SITE.y - 24
    };
}

function provideSheepPenMaterials(state) {
    for (const [itemId, quantity] of Object.entries(rules.SHEEP_PEN_DEFINITION.materials)) {
        state.inventory[itemId] = quantity;
    }
}

function placeAtRabbitRescueSite(state, rabbitId) {
    const site = rules.RABBIT_RESCUE_SITES.find((candidate) => candidate.id === rabbitId);
    state.location = 'meadow';
    state.player = { x: site.x - 16, y: site.y - 24 };
}

test('el modo fotografía pausa la simulación y el renderizado', () => {
    assert.deepEqual(rules.getPhotoModeFramePolicy(false), { update: true, render: true });
    assert.deepEqual(rules.getPhotoModeFramePolicy(true), { update: false, render: false });
});

test('el modo fotografía solo permite salir con Escape', () => {
    assert.equal(rules.isPhotoModeInputAllowed(false, 'KeyW'), true);
    assert.equal(rules.isPhotoModeInputAllowed(true, 'Escape'), true);
    assert.equal(rules.isPhotoModeInputAllowed(true, 'Enter', true), true);
    assert.equal(rules.isPhotoModeInputAllowed(true, 'Space', true), true);
    assert.equal(rules.isPhotoModeInputAllowed(true, 'KeyW'), false);
    assert.equal(rules.isPhotoModeInputAllowed(true, 'Space'), false);
});

test('el nombre de la captura identifica una zona y limpia valores no válidos', () => {
    assert.equal(rules.getPhotoFilename('forest'), 'granja-forest.png');
    assert.equal(rules.getPhotoFilename('mirador de las constelaciones'), 'granja-mirador-de-las-constelaciones.png');
    assert.equal(rules.getPhotoFilename('prado del Río'), 'granja-prado-del-rio.png');
    assert.equal(rules.getPhotoFilename(null), 'granja-foto.png');
});

test('el modo fotografía ofrece controles propios y descarga el canvas como PNG', () => {
    assert.match(htmlSource, /id="photo-mode-open"/);
    assert.match(htmlSource, /id="photo-mode-controls"[^>]*hidden/);
    assert.match(htmlSource, /id="photo-mode-capture"/);
    assert.match(htmlSource, /id="photo-mode-exit"/);
    assert.match(styleSource, /body\.photo-mode \.toast/);
    assert.match(styleSource, /body\.photo-mode \.sidebar/);
    assert.match(gameSource, /canvas\.toDataURL\('image\/png'\)/);
    assert.match(gameSource, /document\.body\.classList\.toggle\('photo-mode', photoModeActive\)/);
    assert.match(gameSource, /render\(false\)/);
    assert.match(gameSource, /rules\.getPhotoModeFramePolicy\(photoModeActive\)/);
});

test('las etiquetas botánicas se pueden fabricar, aplicar y mostrar junto a la maceta', () => {
    assert.match(gameSource, /function craftHousePotLabel\(state\)/);
    assert.match(gameSource, /function renameNearbyHousePot\(\)/);
    assert.match(gameSource, /rules\.setHousePotLabel\(state, target\.index, name, cropsById\)/);
    assert.match(gameSource, /function drawHousePotLabel\(pot\)/);
    assert.match(gameSource, /drawHousePotLabel\(furniture\)/);
});

test('la escala de texto tiene un selector accesible y permite desplazar paneles ampliados', () => {
    assert.match(htmlSource, /<label[^>]*for="text-scale"/);
    assert.match(htmlSource, /<select id="text-scale"[^>]*>[\s\S]*?<option value="normal">Normal<\/option>[\s\S]*?<option value="ampliada">Ampliada \(120 %\)<\/option>[\s\S]*?<\/select>/);
    assert.doesNotMatch(htmlSource, /<select id="text-scale"[^>]*(?:disabled|tabindex="-1")/);
    assert.match(styleSource, /font-size:\s*calc\(100% \* var\(--text-scale, 1\)\)/);
    assert.match(styleSource, /\.overlay-panel\s*\{[^}]*overflow-x:\s*hidden[^}]*overflow-y:\s*auto/s);
    assert.match(gameSource, /ui\.textScale\.addEventListener\('change', changeTextScaleSetting\)/);
});

function prepareGoatStableUpgradeResources(state) {
    state.coins = rules.GOAT_STABLE_DEFINITION.cost + rules.GOAT_STABLE_UPGRADES
        .reduce((total, upgrade) => total + upgrade.cost, 0);
    provideGoatStableMaterials(state);
    for (const upgrade of rules.GOAT_STABLE_UPGRADES) {
        for (const [itemId, quantity] of Object.entries(upgrade.materials)) {
            state.inventory[itemId] = (state.inventory[itemId] || 0) + quantity;
        }
    }
}

function placeAtSmithy(state) {
    state.location = 'village';
    state.player = { x: rules.SMITHY_POSITION.x - 16, y: rules.SMITHY_POSITION.y - 24 };
}

function plantAndHarvest(state, plotIndex, cropId) {
    const crop = cropsById[cropId];
    state.inventory[crop.seed.id] = (state.inventory[crop.seed.id] || 0) + 1;
    assert.equal(rules.plantSeed(state, plotIndex, cropId, cropsById).ok, true);
    state.plots[plotIndex].growthHours = crop.growth.hours;
    return rules.harvestPlot(state, plotIndex, cropsById);
}

test('las ranuras migran el guardado antiguo y limitan las partidas a tres', () => {
    const legacyState = { day: 8, coins: 120 };
    const migrated = rules.migrateLegacySave(legacyState);

    assert.equal(migrated.length, 1);
    assert.equal(migrated[0].id, 'slot-1');
    assert.deepEqual(migrated[0].state, legacyState);

    const second = rules.createSaveSlot(migrated, { day: 1 });
    const third = rules.createSaveSlot(second.slots, { day: 4 });
    assert.equal(second.slot.id, 'slot-2');
    assert.equal(third.slot.id, 'slot-3');
    assert.equal(rules.createSaveSlot(third.slots, { day: 9 }), null);
    assert.equal(migrated[0].state.day, 8);
});

test('actualizar o borrar una ranura conserva intactas las demás', () => {
    const first = rules.createSaveSlot([], { day: 1, coins: 20 });
    const second = rules.createSaveSlot(first.slots, { day: 3, coins: 80 });
    const third = rules.createSaveSlot(second.slots, { day: 7, coins: 150 });
    const updated = rules.updateSaveSlot(third.slots, 'slot-2', { day: 4, coins: 90 });

    assert.deepEqual(updated.map((slot) => slot.state), [
        { day: 1, coins: 20 },
        { day: 4, coins: 90 },
        { day: 7, coins: 150 }
    ]);

    const remaining = rules.deleteSaveSlot(updated, 'slot-2');
    assert.deepEqual(remaining.map((slot) => slot.id), ['slot-1', 'slot-3']);
    assert.deepEqual(remaining.map((slot) => slot.state), [
        { day: 1, coins: 20 },
        { day: 7, coins: 150 }
    ]);
});

test('cancelar el borrado conserva las ranuras y confirmar identifica la seleccionada', () => {
    const first = rules.createSaveSlot([], { day: 1, coins: 20 });
    const second = rules.createSaveSlot(first.slots, { day: 3, coins: 80 });
    const slots = rules.createSaveSlot(second.slots, { day: 7, coins: 150 }).slots;
    const originalSlots = structuredClone(slots);
    let confirmationMessage = '';

    const cancelled = rules.confirmSaveSlotDeletion(slots, 'slot-2', (message) => {
        confirmationMessage = message;
        return false;
    });

    assert.equal(cancelled, false);
    assert.equal(confirmationMessage, '¿Borrar Partida 2? Las demás partidas no cambiarán.');
    assert.deepEqual(slots, originalSlots);
    assert.equal(rules.confirmSaveSlotDeletion(slots, 'slot-2', () => true), true);
    assert.equal(rules.confirmSaveSlotDeletion(slots, 'slot-invalida', () => true), false);

});

test('las alarmas se crean, editan y quitan sin avanzar la jornada', () => {
    const state = newState();
    const original = { day: state.day, hour: state.hour, coins: state.coins, inventory: structuredClone(state.inventory) };

    const first = rules.addDayAlarm(state, '08:30', 'Revisar cultivos');
    const second = rules.addDayAlarm(state, '12:00', 'Recoger encargos');
    const third = rules.addDayAlarm(state, '18:15', 'Regar el huerto');

    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
    assert.equal(third.ok, true);
    assert.deepEqual(state.dayAlarms.map((alarm) => alarm.time), ['08:30', '12:00', '18:15']);
    assert.equal(rules.addDayAlarm(state, '20:00', 'Cuarta alarma').code, 'limit-reached');
    assert.equal(rules.addDayAlarm(state, '05:30', 'Hora fuera de jornada').code, 'invalid-time');
    assert.equal(rules.addDayAlarm(state, '09:00', '   ').code, 'invalid-text');

    const updated = rules.updateDayAlarm(state, first.alarm.id, '09:15', 'Comprobar el riego');
    assert.equal(updated.ok, true);
    assert.equal(updated.alarm.text, 'Comprobar el riego');
    assert.equal(rules.removeDayAlarm(state, second.alarm.id).ok, true);
    assert.deepEqual(state.dayAlarms.map((alarm) => alarm.time), ['09:15', '18:15']);
    assert.equal(rules.removeDayAlarm(state, second.alarm.id).code, 'alarm-not-found');
    assert.deepEqual({ day: state.day, hour: state.hour, coins: state.coins, inventory: state.inventory }, original);
});

test('las alarmas se notifican al cruzar su hora una sola vez y vuelven a sonar al amanecer', () => {
    const state = newState();
    state.day = 4;
    state.hour = 7;
    const morningAlarm = rules.addDayAlarm(state, '07:30', 'Revisar cultivos');
    const dawnAlarm = rules.addDayAlarm(state, '06:00', 'Recoger encargos');

    const crossingEvents = rules.advanceHours(state, 0.5, cropsById, evolutions, () => 0.99);
    const notifications = crossingEvents.filter((event) => event.type === 'day-alarm');
    assert.deepEqual(notifications, [{
        type: 'day-alarm',
        day: 4,
        alarmId: morningAlarm.alarm.id,
        time: '07:30',
        text: 'Revisar cultivos'
    }]);

    const afterCrossing = rules.advanceHours(state, 0.25, cropsById, evolutions, () => 0.99);
    assert.equal(afterCrossing.some((event) => event.type === 'day-alarm'), false);
    const alarmConfiguration = structuredClone(state.dayAlarms);

    state.hour = 23.5;
    const nextMorningEvents = rules.advanceHours(state, 0.5, cropsById, evolutions, () => 0.99);
    assert.deepEqual(nextMorningEvents.filter((event) => event.type === 'day-alarm'), [{
        type: 'day-alarm',
        day: 5,
        alarmId: dawnAlarm.alarm.id,
        time: '06:00',
        text: 'Recoger encargos'
    }]);
    assert.equal(state.day, 5);
    assert.equal(state.hour, 6);
    assert.deepEqual(state.dayAlarms, alarmConfiguration);
});

test('las alarmas se normalizan y permanecen aisladas en cada partida guardada', () => {
    const firstState = newState();
    rules.addDayAlarm(firstState, '08:15', 'Revisar cultivos');
    const firstSlot = rules.createSaveSlot([], firstState);
    const secondSlot = rules.createSaveSlot(firstSlot.slots, newState());

    const restoredFirst = rules.normalizeState(firstSlot.slot.state, catalog.crops, evolutions, dialogues);
    const restoredSecond = rules.normalizeState(secondSlot.slot.state, catalog.crops, evolutions, dialogues);
    const restoredOldSave = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    const restoredInvalid = rules.normalizeState({
        version: 1,
        dayAlarms: [{ id: 1, time: '99:99', text: 'Inválida' }, { id: 2, time: '08:00', text: '   ' }]
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restoredFirst.dayAlarms, [{ id: 1, time: '08:15', text: 'Revisar cultivos' }]);
    assert.deepEqual(restoredSecond.dayAlarms, []);
    assert.deepEqual(restoredOldSave.dayAlarms, []);
    assert.deepEqual(restoredInvalid.dayAlarms, []);
});

test('la lista personal permite crear, editar, completar y eliminar hasta diez tareas', () => {
    const state = newState();
    assert.deepEqual(state.personalTasks, []);

    const tasks = Array.from({ length: 10 }, (_, index) =>
        rules.addPersonalTask(state, `  Tarea ${index + 1}  `));

    assert.ok(tasks.every((result) => result.ok));
    assert.equal(state.personalTasks.length, 10);
    assert.equal(state.personalTasks[0].text, 'Tarea 1');
    assert.equal(rules.addPersonalTask(state, 'Una tarea más').code, 'limit-reached');
    assert.equal(rules.addPersonalTask(state, '   ').code, 'invalid-text');
    assert.equal(rules.addPersonalTask(state, 'x'.repeat(rules.MAX_PERSONAL_TASK_TEXT_LENGTH + 1)).code, 'invalid-text');

    const updated = rules.updatePersonalTask(state, tasks[0].task.id, 'Atar los tomates');
    assert.deepEqual(updated, {
        ok: true,
        code: 'updated',
        task: { id: tasks[0].task.id, text: 'Atar los tomates', completed: false }
    });
    assert.equal(rules.setPersonalTaskCompleted(state, tasks[0].task.id, true).task.completed, true);
    assert.equal(rules.removePersonalTask(state, tasks[1].task.id).ok, true);
    assert.equal(state.personalTasks.length, 9);
    assert.equal(rules.removePersonalTask(state, tasks[1].task.id).code, 'task-not-found');
});

test('las tareas personales se aíslan por partida y se sanea el guardado antiguo o corrupto', () => {
    const firstState = newState();
    const created = rules.addPersonalTask(firstState, '  Regar el huerto  ');
    const firstSlot = rules.createSaveSlot([], firstState);
    const secondSlot = rules.createSaveSlot(firstSlot.slots, newState());

    const restoredFirst = rules.normalizeState(firstSlot.slot.state, catalog.crops, evolutions, dialogues);
    const restoredSecond = rules.normalizeState(secondSlot.slot.state, catalog.crops, evolutions, dialogues);
    const restoredOldSave = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    const restoredCorruptSave = rules.normalizeState({
        version: 1,
        personalTasks: [
            null,
            { id: 1, text: '   ', completed: false },
            { id: 'incorrecto', text: ' Cosechar fresas ', completed: 'sí' },
            { id: 1, text: 'x'.repeat(rules.MAX_PERSONAL_TASK_TEXT_LENGTH + 5), completed: true },
            ...Array.from({ length: 12 }, (_, index) => ({
                id: index + 10,
                text: `Tarea ${index}`,
                completed: false
            }))
        ]
    }, catalog.crops, evolutions, dialogues);

    assert.equal(created.ok, true);
    assert.deepEqual(restoredFirst.personalTasks, [{ id: 1, text: 'Regar el huerto', completed: false }]);
    assert.deepEqual(restoredSecond.personalTasks, []);
    assert.deepEqual(restoredOldSave.personalTasks, []);
    assert.equal(restoredCorruptSave.personalTasks.length, rules.MAX_PERSONAL_TASKS);
    assert.deepEqual(restoredCorruptSave.personalTasks.slice(0, 2), [
        { id: 1, text: 'Cosechar fresas', completed: false },
        { id: 2, text: 'x'.repeat(rules.MAX_PERSONAL_TASK_TEXT_LENGTH), completed: true }
    ]);
    assert.equal(new Set(restoredCorruptSave.personalTasks.map((task) => task.id)).size,
        restoredCorruptSave.personalTasks.length);
});

test('la lista personal de tareas tiene controles accesibles para el ciclo completo', () => {
    assert.match(htmlSource, /id="personal-tasks-open"[^>]*aria-controls="personal-tasks-panel"/);
    assert.match(htmlSource, /id="personal-task-form"/);
    assert.match(htmlSource, /id="personal-task-list"[^>]*aria-label=/);
    assert.match(gameSource, /function renderPersonalTasks\(\)/);
    assert.match(gameSource, /rules\.setPersonalTaskCompleted\(/);
    assert.match(gameSource, /rules\.updatePersonalTask\(/);
    assert.match(gameSource, /rules\.removePersonalTask\(/);
});

test('el nombre de la granja se guarda, se recorta y se restaura al cargar', () => {
    const state = rules.createInitialState(catalog.crops);
    assert.equal(state.farmName, rules.DEFAULT_FARM_NAME);

    const result = rules.setFarmName(state, '  Valle Verde  ');
    assert.deepEqual(result, { ok: true, code: 'updated', name: 'Valle Verde' });
    assert.equal(rules.normalizeState({ ...state }, catalog.crops, evolutions, dialogues).farmName, 'Valle Verde');
    assert.equal(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).farmName,
        rules.DEFAULT_FARM_NAME);
    assert.equal(rules.normalizeState({ version: 1, farmName: 'A'.repeat(rules.MAX_FARM_NAME_LENGTH + 1) },
        catalog.crops, evolutions, dialogues).farmName, rules.DEFAULT_FARM_NAME);
});

test('el refugio se construye y mejora con monedas hasta su nivel máximo', () => {
    const state = rules.createInitialState(catalog.crops);
    state.coins = rules.CREATURE_REFUGE_BUILD_COST - 1;

    assert.equal(rules.buildCreatureRefuge(state).code, 'not-enough-coins');
    state.coins = 500;
    assert.equal(rules.buildCreatureRefuge(state).code, 'built');
    assert.equal(rules.buildCreatureRefuge(state).code, 'already-built');
    state.coins = rules.CREATURE_REFUGE_UPGRADE_COST - 1;
    assert.equal(rules.upgradeCreatureRefuge(state).code, 'not-enough-coins');
    state.coins = 500;
    assert.equal(rules.upgradeCreatureRefuge(state).code, 'upgraded');
    assert.equal(state.creatureRefuge.level, rules.CREATURE_REFUGE_MAX_LEVEL);
    assert.equal(rules.upgradeCreatureRefuge(state).code, 'max-level');
});

test('el refugio solo atrae criaturas de zonas ya exploradas', () => {
    const state = rules.createInitialState(catalog.crops);
    state.coins = 500;
    rules.buildCreatureRefuge(state);

    assert.equal(rules.setCreatureRefugeZone(state, 'caverna').code, 'invalid-zone');
    assert.equal(rules.setCreatureRefugeZone(state, 'forest').code, 'zone-not-explored');
    state.exploredLocations.push('forest');
    assert.deepEqual(rules.setCreatureRefugeZone(state, 'forest'), { ok: true, code: 'zone-selected', zone: 'forest' });
    assert.equal(state.creatureRefuge.zone, 'forest');
});

test('las visitas del refugio son reproducibles y cambian con la zona y el día', () => {
    const state = rules.createInitialState(catalog.crops);
    state.coins = 500;
    state.exploredLocations.push('meadow', 'forest');
    rules.buildCreatureRefuge(state);

    const firstVisit = rules.getCreatureRefugeVisit(state);
    assert.deepEqual(rules.getCreatureRefugeVisit(state), firstVisit);
    state.day += 1;
    const nextDayVisit = rules.getCreatureRefugeVisit(state);
    assert.notEqual(nextDayVisit.speciesId, firstVisit.speciesId);
    rules.setCreatureRefugeZone(state, 'forest');
    assert.equal(rules.getCreatureRefugeVisit(state).zone, 'forest');
    assert.notEqual(rules.getCreatureRefugeVisit(state).speciesId, nextDayVisit.speciesId);
});

test('atender una visita consume un alimento favorito y entrega un premio irrepetible', () => {
    const state = rules.createInitialState(catalog.crops);
    state.coins = 500;
    state.inventory.fresa = 1;
    state.exploredLocations.push('meadow');
    rules.buildCreatureRefuge(state);
    const visit = rules.getCreatureRefugeVisit(state);
    const visitor = rules.CREATURE_REFUGE_SPECIES.find((species) => species.id === visit.speciesId);
    state.inventory[visitor.preferenceItemId] = 1;
    const coinsBeforeCare = state.coins;

    const result = rules.careForCreatureRefugeVisitor(state, visitor.preferenceItemId);
    assert.equal(result.ok, true);
    assert.equal(result.rewarded, true);
    assert.equal(result.preferenceFound, true);
    assert.equal(state.inventory[visitor.preferenceItemId], 0);
    assert.equal(state.coins, coinsBeforeCare + visitor.rewardCoins);
    assert.deepEqual(rules.getFarmStatistics(state).find((item) => item.id === 'coinsEarned'), {
        id: 'coinsEarned', label: 'Monedas ganadas', total: visitor.rewardCoins, record: visitor.rewardCoins
    });
    assert.ok(state.creatureRefuge.discoveredSpecies.includes(visitor.id));
    assert.ok(state.creatureRefuge.discoveredPreferences.includes(visitor.id));
    assert.equal(rules.careForCreatureRefugeVisitor(state, visitor.preferenceItemId).code, 'already-attended');
    assert.equal(state.coins, coinsBeforeCare + visitor.rewardCoins);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.creatureRefuge, state.creatureRefuge);
    const oldSave = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.creatureRefuge, {
        built: false,
        level: 0,
        zone: 'meadow',
        visits: [],
        discoveredSpecies: [],
        discoveredPreferences: []
    });
});

test('una visita sin alimento no se consume y una ofrenda equivocada no da premio', () => {
    const state = rules.createInitialState(catalog.crops);
    state.coins = 500;
    state.exploredLocations.push('meadow');
    rules.buildCreatureRefuge(state);
    const visit = rules.getCreatureRefugeVisit(state);
    const visitor = rules.CREATURE_REFUGE_SPECIES.find((species) => species.id === visit.speciesId);
    const otherFood = rules.CREATURE_REFUGE_FOOD_IDS.find((itemId) => itemId !== visitor.preferenceItemId);

    assert.equal(rules.careForCreatureRefugeVisitor(state, visitor.preferenceItemId).code, 'no-food');
    state.inventory[otherFood] = 1;
    const coinsBeforeCare = state.coins;
    const result = rules.careForCreatureRefugeVisitor(state, otherFood);
    assert.equal(result.ok, true);
    assert.equal(result.rewarded, false);
    assert.equal(state.inventory[otherFood], 0);
    assert.equal(state.coins, coinsBeforeCare);
    assert.equal(rules.careForCreatureRefugeVisitor(state, visitor.preferenceItemId).code, 'already-attended');
});

test('el nombre de la granja rechaza espacios vacíos y nombres demasiado largos', () => {
    const state = rules.createInitialState(catalog.crops);
    state.farmName = 'Valle Verde';

    assert.deepEqual(rules.setFarmName(state, ' \t '), { ok: false, code: 'empty-name' });
    assert.deepEqual(rules.setFarmName(state, 'A'.repeat(rules.MAX_FARM_NAME_LENGTH + 1)),
        { ok: false, code: 'name-too-long' });
    assert.equal(state.farmName, 'Valle Verde');
    assert.equal(rules.setFarmName(state, 'A'.repeat(rules.MAX_FARM_NAME_LENGTH)).ok, true);
    assert.equal(state.farmName, 'A'.repeat(rules.MAX_FARM_NAME_LENGTH));
});

test('los controles permiten reasignar teclas y conservan flechas como alternativa de movimiento', () => {
    const defaults = rules.normalizeControlSettings();
    assert.deepEqual(defaults.keys, {
        up: 'KeyW',
        down: 'KeyS',
        left: 'KeyA',
        right: 'KeyD',
        interact: 'KeyE'
    });
    assert.equal(rules.getControlActionForCode(defaults, 'ArrowUp'), 'up');

    const rebound = rules.rebindControlKey(defaults, 'up', 'KeyI');
    assert.equal(rebound.ok, true);
    assert.equal(rules.getControlActionForCode(rebound.settings, 'KeyI'), 'up');
    assert.equal(rules.getControlActionForCode(rebound.settings, 'KeyW'), undefined);
    assert.equal(rules.getControlActionForCode(rebound.settings, 'ArrowUp'), 'up');

    const arrowBinding = rules.rebindControlKey(rebound.settings, 'up', 'ArrowUp');
    assert.equal(arrowBinding.ok, true);
    assert.equal(arrowBinding.settings.keys.up, 'ArrowUp');
});

test('los controles rechazan teclas duplicadas o reservadas y limitan la velocidad', () => {
    const defaults = rules.normalizeControlSettings();
    assert.equal(rules.rebindControlKey(defaults, 'up', 'KeyS').code, 'duplicate-key');
    assert.equal(rules.rebindControlKey(defaults, 'up', 'KeyM').code, 'reserved-key');
    assert.equal(rules.rebindControlKey(defaults, 'interact', 'ArrowLeft').code, 'reserved-key');
    assert.equal(rules.rebindControlKey(defaults, 'up', 'F13').code, 'invalid-key');

    const limited = rules.normalizeControlSettings({
        keys: defaults.keys,
        movementSpeed: 999
    });
    assert.equal(limited.movementSpeed, 180);
    const invalid = rules.normalizeControlSettings({
        keys: { ...defaults.keys, down: defaults.keys.up },
        movementSpeed: 112
    });
    assert.deepEqual(invalid.keys, defaults.keys);
});

test('el aviso cercano muestra la acción disponible y oculta instrucciones sin acción', () => {
    assert.equal(rules.getNearbyActionHint('E · Hablar con Lira · G · Regalar'), 'Hablar con Lira');
    assert.equal(rules.getNearbyActionHint('E · Pescar junto al río'), 'Pescar junto al río');
    assert.equal(rules.getNearbyActionHint('E · Cosechar lechuga · excepcional'), 'Cosechar lechuga');
    assert.equal(rules.getNearbyActionHint('Pico agotado por hoy · se recarga mañana'), '');
    assert.equal(rules.getNearbyActionHint(null), '');
});

test('las preferencias de controles persisten fuera del guardado de las partidas', () => {
    const values = new Map();
    const storage = {
        getItem: (key) => values.get(key) || null,
        setItem: (key, value) => values.set(key, value)
    };
    const rebound = rules.rebindControlKey(rules.normalizeControlSettings(), 'interact', 'KeyF');

    assert.equal(rules.writeControlSettings(storage, rebound.settings), true);
    assert.deepEqual(rules.readControlSettings(storage), rebound.settings);
    assert.equal(rules.readControlSettings({ getItem: () => '{' }).keys.interact, 'KeyE');
});

test('la escala de texto se normaliza y persiste fuera del guardado de las partidas', () => {
    const defaults = { scale: 'normal' };
    const values = new Map();
    const storage = {
        getItem: (key) => values.get(key) || null,
        setItem: (key, value) => values.set(key, value)
    };

    assert.deepEqual(rules.normalizeTextScaleSettings(), defaults);
    assert.deepEqual(rules.normalizeTextScaleSettings({ scale: 'ampliada' }), { scale: 'ampliada' });
    assert.deepEqual(rules.normalizeTextScaleSettings({ scale: 'gigante' }), defaults);
    assert.deepEqual(rules.normalizeTextScaleSettings({ scale: 1.2 }), defaults);
    assert.equal(rules.getTextScaleFactor({ scale: 'normal' }), 1);
    assert.equal(rules.getTextScaleFactor({ scale: 'ampliada' }), 1.2);

    assert.equal(rules.writeTextScaleSettings(storage, { scale: 'ampliada' }), true);
    assert.deepEqual(rules.readTextScaleSettings(storage), { scale: 'ampliada' });
    assert.deepEqual(rules.readTextScaleSettings({ getItem: () => '{' }), defaults);
    assert.equal(rules.writeTextScaleSettings({ setItem() { throw new Error('almacenamiento no disponible'); } }, defaults), false);
});

test('los volúmenes de música, efectos y ambiente se normalizan y persisten por separado', () => {
    const defaults = { music: 100, effects: 100, ambience: 55, enabled: true };
    const values = new Map();
    const storage = {
        getItem: (key) => values.get(key) || null,
        setItem: (key, value) => values.set(key, value)
    };

    assert.deepEqual(rules.normalizeAudioSettings(), defaults);
    assert.deepEqual(rules.normalizeAudioSettings({ music: 35, effects: 0, ambience: 28, enabled: false }), {
        music: 35,
        effects: 0,
        ambience: 28,
        enabled: false
    });
    assert.deepEqual(rules.normalizeAudioSettings({ music: -20, effects: 140, ambience: 180 }), {
        music: 0,
        effects: 100,
        ambience: 100,
        enabled: true
    });
    assert.deepEqual(rules.normalizeAudioSettings({ music: '35', effects: NaN }), defaults);

    assert.equal(rules.writeAudioSettings(storage, { music: 35, effects: 0, ambience: 28, enabled: false }), true);
    assert.deepEqual(rules.readAudioSettings(storage), { music: 35, effects: 0, ambience: 28, enabled: false });
    assert.deepEqual(rules.readAudioSettings({ getItem: () => '{' }), defaults);
    assert.equal(rules.writeAudioSettings({ setItem() { throw new Error('almacenamiento no disponible'); } }, defaults), false);
});

test('la intensidad ambiental se normaliza y persiste fuera de las partidas', () => {
    const defaults = { intensity: 'alta' };
    const values = new Map();
    const storage = {
        getItem: (key) => values.get(key) || null,
        setItem: (key, value) => values.set(key, value)
    };

    assert.deepEqual(rules.normalizeEnvironmentalEffectsSettings(), defaults);
    assert.deepEqual(rules.normalizeEnvironmentalEffectsSettings({ intensity: 'baja' }), { intensity: 'baja' });
    assert.deepEqual(rules.normalizeEnvironmentalEffectsSettings({ intensity: 'desactivada' }), { intensity: 'desactivada' });
    assert.deepEqual(rules.normalizeEnvironmentalEffectsSettings({ intensity: 'media' }), defaults);
    assert.deepEqual(rules.normalizeEnvironmentalEffectsSettings({ intensity: 0 }), defaults);

    assert.equal(rules.writeAudioSettings(storage, { music: 42 }), true);
    assert.equal(rules.writeEnvironmentalEffectsSettings(storage, { intensity: 'baja' }), true);
    assert.deepEqual(rules.readEnvironmentalEffectsSettings(storage), { intensity: 'baja' });
    assert.deepEqual(rules.readAudioSettings(storage), { music: 42, effects: 100, ambience: 55, enabled: true });
    assert.deepEqual(rules.readEnvironmentalEffectsSettings({ getItem: () => '{' }), defaults);
    assert.equal(rules.writeEnvironmentalEffectsSettings({ setItem() { throw new Error('almacenamiento no disponible'); } }, defaults), false);
});

test('la intensidad ambiental mantiene el nivel actual y escala las partículas hasta desactivarlas', () => {
    assert.equal(rules.getEnvironmentalEffectsMultiplier({ intensity: 'alta' }), 1);
    assert.equal(rules.getEnvironmentalEffectsMultiplier({ intensity: 'baja' }), 0.45);
    assert.equal(rules.getEnvironmentalEffectsMultiplier({ intensity: 'desactivada' }), 0);
    assert.equal(rules.getEnvironmentalEffectsMultiplier({ intensity: 'desconocida' }), 1);
});

test('el modo de alto contraste se normaliza y persiste fuera de las partidas', () => {
    const values = new Map();
    const storage = {
        getItem: (key) => values.get(key) || null,
        setItem: (key, value) => values.set(key, value)
    };

    assert.deepEqual(rules.normalizeHighContrastSettings(), { enabled: false });
    assert.deepEqual(rules.normalizeHighContrastSettings({ enabled: true }), { enabled: true });
    assert.deepEqual(rules.normalizeHighContrastSettings({ enabled: 'true' }), { enabled: false });
    assert.equal(rules.writeHighContrastSettings(storage, { enabled: true }), true);
    assert.deepEqual(rules.readHighContrastSettings(storage), { enabled: true });
    assert.deepEqual(rules.readHighContrastSettings({ getItem: () => '{' }), { enabled: false });
    assert.equal(rules.writeHighContrastSettings({ setItem() { throw new Error('almacenamiento no disponible'); } }, { enabled: true }), false);
});

test('el modo de movimiento reducido se normaliza y persiste fuera de las partidas', () => {
    const values = new Map();
    const storage = {
        getItem: (key) => values.get(key) || null,
        setItem: (key, value) => values.set(key, value)
    };

    assert.deepEqual(rules.normalizeReducedMotionSettings(), { enabled: false });
    assert.deepEqual(rules.normalizeReducedMotionSettings({ enabled: true }), { enabled: true });
    assert.deepEqual(rules.normalizeReducedMotionSettings({ enabled: 'true' }), { enabled: false });
    assert.deepEqual(rules.normalizeReducedMotionSettings([]), { enabled: false });
    assert.equal(rules.writeReducedMotionSettings(storage, { enabled: true }), true);
    assert.deepEqual(rules.readReducedMotionSettings(storage), { enabled: true });
    assert.deepEqual(rules.readReducedMotionSettings({ getItem: () => '{' }), { enabled: false });
    assert.equal(rules.writeReducedMotionSettings({ setItem() { throw new Error('almacenamiento no disponible'); } }, { enabled: true }), false);
});

test('el modo de movimiento reduce transiciones y mantiene visibles los avisos informativos', () => {
    const reducedMotionStyles = styleSource.match(/body\.movimiento-reducido \*,[\s\S]*?\n\}/)?.[0] || '';

    assert.match(htmlSource, /id="reduced-motion-toggle" type="checkbox"/);
    assert.match(gameSource, /document\.body\.classList\.toggle\('movimiento-reducido', reducedMotionSettings\.enabled\)/);
    assert.match(reducedMotionStyles, /transition-duration: 0\.01ms !important/);
    assert.doesNotMatch(reducedMotionStyles, /\b(?:display|visibility|opacity)\s*:/);
    assert.match(styleSource, /\.toast\.visible \{ opacity: 1; \}/);
});

test('el cofre valida cantidades, conserva calidades y permite transferencias de ida y vuelta', () => {
    const state = rules.createInitialState(catalog.crops);
    const crop = catalog.crops[0];
    const seedId = crop.seed.id;
    const productId = crop.product.id;
    state.inventory[seedId] = 3;
    state.inventory[productId] = 3;
    state.cropQualityInventory[productId] = { normal: 1, buena: 1, excepcional: 1 };

    assert.equal(rules.isNearStorageChest(state), true);
    assert.equal(rules.depositToStorageChest(state, seedId, 0, catalog.crops).code, 'invalid-quantity');
    assert.equal(rules.depositToStorageChest(state, seedId, 1.5, catalog.crops).code, 'invalid-quantity');
    assert.equal(rules.depositToStorageChest(state, seedId, 4, catalog.crops).code, 'not-enough-items');
    assert.equal(rules.depositToStorageChest(state, 'objeto-inexistente', 1, catalog.crops).code, 'invalid-item');

    assert.equal(rules.depositToStorageChest(state, seedId, 2, catalog.crops).ok, true);
    assert.equal(rules.depositToStorageChest(state, productId, 2, catalog.crops).ok, true);
    assert.equal(state.inventory[seedId], 1);
    assert.equal(state.storageChest[seedId], 2);
    assert.deepEqual(state.cropQualityInventory[productId], { normal: 0, buena: 0, excepcional: 1, dorada: 0 });
    assert.deepEqual(state.storageChestCropQualityInventory[productId], { normal: 1, buena: 1, excepcional: 0, dorada: 0 });

    assert.equal(rules.withdrawFromStorageChest(state, productId, 1, catalog.crops).ok, true);
    assert.equal(state.inventory[productId], 2);
    assert.equal(state.storageChest[productId], 1);
    assert.deepEqual(state.cropQualityInventory[productId], { normal: 1, buena: 0, excepcional: 1, dorada: 0 });
    assert.deepEqual(state.storageChestCropQualityInventory[productId], { normal: 0, buena: 1, excepcional: 0, dorada: 0 });
    assert.equal(rules.withdrawFromStorageChest(state, seedId, 3, catalog.crops).code, 'not-enough-items');
    assert.equal(state.inventory[seedId], 1);
    assert.ok(Object.values(state.inventory).every((count) => count >= 0));
});

test('el cofre solo se usa en la granja y normaliza su contenido al cargar', () => {
    const state = rules.createInitialState(catalog.crops);
    const seedId = catalog.crops[0].seed.id;
    state.inventory[seedId] = 2;
    state.player = { x: 600, y: 360 };
    assert.equal(rules.isNearStorageChest(state), false);
    assert.equal(rules.depositToStorageChest(state, seedId, 1, catalog.crops).code, 'too-far');

    state.player = { x: 157, y: 170 };
    assert.equal(rules.depositToStorageChest(state, seedId, 1, catalog.crops).ok, true);
    state.location = 'village';
    assert.equal(rules.isNearStorageChest(state), false);
    assert.equal(rules.withdrawFromStorageChest(state, seedId, 1, catalog.crops).code, 'wrong-location');

    const loaded = rules.normalizeState({
        ...state,
        location: 'farm',
        storageChest: { [seedId]: 2, 'objeto-inexistente': 50, otro: -4 }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(loaded.storageChest[seedId], 2);
    assert.equal(loaded.storageChest['objeto-inexistente'], undefined);
    assert.equal(loaded.storageChest.otro, undefined);
});

test('Brota reacciona al cultivo, la amistad y el río y se calla al alejarse', () => {
    const state = rules.createInitialState(catalog.crops);
    state.player = { x: 210, y: 199 };
    state.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };

    assert.equal(rules.getCompanionReaction(state, cropsById), 'water');

    assert.equal(rules.waterPlot(state, 0, cropsById).ok, true);
    assert.equal(rules.getCompanionReaction(state, cropsById), null);
    state.plots[0].growthHours = cropsById.lechuga.growth.hours;
    assert.equal(rules.getCompanionReaction(state, cropsById), 'harvest');
    assert.equal(rules.harvestPlot(state, 0, cropsById).ok, true);
    assert.equal(rules.getCompanionReaction(state, cropsById), null);
    state.player = { x: 100, y: 100 };
    assert.equal(rules.getCompanionReaction(state, cropsById), null);

    state.location = 'farm';
    state.hour = 7;
    state.player = { x: 172, y: 143 };
    state.friendship.granjero = 1;
    assert.equal(rules.getCompanionReaction(state, cropsById), 'friend');
    state.player = { x: 100, y: 100 };
    assert.equal(rules.getCompanionReaction(state, cropsById), null);

    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 16, y: rules.FISHING_SPOT.y - 24 };
    assert.equal(rules.getCompanionReaction(state, cropsById), 'fishing');
    state.player.x -= 100;
    assert.equal(rules.getCompanionReaction(state, cropsById), null);
});

test('cada día genera tres encargos reproducibles de cultivos distintos', () => {
    const first = rules.createInitialState(catalog.crops);
    const second = rules.createInitialState(catalog.crops);

    assert.equal(first.dailyOrders.day, 1);
    assert.equal(first.dailyOrders.orders.length, 3);
    assert.equal(new Set(first.dailyOrders.orders.map((order) => order.cropId)).size, 3);
    assert.deepEqual(first.dailyOrders, second.dailyOrders);
    assert.ok(first.dailyOrders.orders.every((order) => order.status === 'active' && order.reward > 0));
});

test('la restauración de la ribera paga una sola vez al recoger todos los residuos', () => {
    const state = rules.createInitialState(catalog.crops);
    const startingCoins = state.coins;

    const wrongLocation = rules.collectRiverDebris(state, rules.RIVER_DEBRIS[0].id);
    assert.equal(wrongLocation.ok, false);
    assert.equal(wrongLocation.code, 'not-at-river');
    state.location = 'meadow';

    for (const [index, debris] of rules.RIVER_DEBRIS.entries()) {
        state.player = { x: debris.x - 16, y: debris.y - 24 };
        const result = rules.collectRiverDebris(state, debris.id);
        assert.equal(result.ok, true);
        assert.equal(result.completed, index === rules.RIVER_DEBRIS.length - 1);
        assert.equal(result.reward, result.completed ? rules.RIVER_RESTORATION_REWARD : 0);
    }

    assert.equal(state.coins, startingCoins + rules.RIVER_RESTORATION_REWARD);
    assert.equal(rules.collectRiverDebris(state, rules.RIVER_DEBRIS[0].id).code, 'already-collected');
    assert.equal(state.coins, startingCoins + rules.RIVER_RESTORATION_REWARD);
});

test('el progreso de limpieza se normaliza y una ribera ya restaurada no vuelve a pagar', () => {
    const state = rules.createInitialState(catalog.crops);
    const firstDebris = rules.RIVER_DEBRIS[0].id;
    state.riverDebrisCollected = [firstDebris, firstDebris, 'residuo-inexistente'];

    const partialSave = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(partialSave.riverDebrisCollected, [firstDebris]);
    assert.equal(partialSave.riverRestorationRewarded, false);

    state.riverDebrisCollected = rules.RIVER_DEBRIS.map((debris) => debris.id);
    state.riverRestorationRewarded = false;
    const restoredSave = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    const coins = restoredSave.coins;

    assert.equal(restoredSave.riverRestorationRewarded, true);
    assert.equal(rules.collectRiverDebris(restoredSave, firstDebris).code, 'already-collected');
    assert.equal(restoredSave.coins, coins);
});

test('los logros registran cosechas y se desbloquean una sola vez', () => {
    const state = rules.createInitialState(catalog.crops);
    state.plots[0] = { cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours, wateredDay: -1 };

    const firstHarvest = rules.harvestPlot(state, 0, cropsById);

    assert.equal(firstHarvest.ok, true);
    assert.equal(state.achievementStats.harvests, 1);
    assert.deepEqual(firstHarvest.newlyUnlockedAchievements, ['first-harvest']);
    assert.deepEqual(rules.harvestPlot(state, 0, cropsById), { ok: false, code: 'empty' });
    assert.equal(state.achievementStats.harvests, 1);
});

test('la rotación cansa la parcela tras tres siembras iguales y conserva el historial', () => {
    const state = rules.createInitialState(catalog.crops);
    const harvests = [
        plantAndHarvest(state, 0, 'lechuga'),
        plantAndHarvest(state, 0, 'lechuga'),
        plantAndHarvest(state, 0, 'lechuga')
    ];

    assert.deepEqual(harvests.map((harvest) => harvest.quantity), [2, 2, 1]);
    assert.deepEqual(state.plots[0].rotationHistory, ['lechuga', 'lechuga', 'lechuga']);
    assert.equal(state.plots[0].rotationYieldRemainder, 0.5);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.plots[0].rotationHistory, state.plots[0].rotationHistory);
    assert.equal(restored.plots[0].rotationYieldRemainder, 0.5);
    assert.equal(plantAndHarvest(restored, 0, 'lechuga').quantity, 2);
    assert.equal(restored.plots[0].rotationYieldRemainder, 0);

    const oldState = rules.createInitialState(catalog.crops);
    oldState.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    const oldSave = rules.normalizeState(oldState, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.plots[0].rotationHistory, []);
    assert.equal(oldSave.plots[0].rotationYieldRemainder, 0);
});

test('alternar familias de cultivos añade un bonus acumulativo de rendimiento', () => {
    const state = rules.createInitialState(catalog.crops);
    const sequence = ['lechuga', 'sandia', 'lechuga', 'sandia', 'lechuga', 'sandia'];
    const harvests = sequence.map((cropId) => {
        state.day = cropId === 'lechuga' ? 1 : 8;
        return plantAndHarvest(state, 0, cropId);
    });

    assert.equal(harvests.reduce((total, harvest) => total + harvest.quantity, 0), 13);
    assert.deepEqual(state.plots[0].rotationHistory, ['sandia', 'lechuga', 'sandia']);
});

test('el cuaderno de rotación refleja las siembras recientes y estima la parcela cansada', () => {
    const state = rules.createInitialState(catalog.crops);
    plantAndHarvest(state, 0, 'lechuga');
    plantAndHarvest(state, 0, 'lechuga');
    state.inventory.semilla_lechuga += 1;
    assert.equal(rules.plantSeed(state, 0, 'lechuga', cropsById).ok, true);
    const beforeReading = JSON.stringify(state);

    const journal = rules.getCropRotationJournal(state, cropsById);
    const entry = journal.entries.find((item) => item.plotIndex === 0);

    assert.deepEqual(entry.recentCrops.map((crop) => crop.id), ['lechuga', 'lechuga', 'lechuga']);
    assert.equal(entry.effect, 'tired');
    assert.equal(entry.yieldMultiplier, 0.75);
    assert.equal(entry.expectedYield, 1);
    assert.equal(JSON.stringify(state), beforeReading);
    state.plots[0].growthHours = cropsById.lechuga.growth.hours;
    assert.equal(rules.harvestPlot(state, 0, cropsById).quantity, entry.expectedYield);
});

test('el cuaderno explica la alternancia y conserva la estimación al restaurar la partida', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 1;
    plantAndHarvest(state, 0, 'lechuga');
    state.day = 8;
    plantAndHarvest(state, 0, 'sandia');
    state.day = 1;
    state.inventory.semilla_lechuga += 1;
    assert.equal(rules.plantSeed(state, 0, 'lechuga', cropsById).ok, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    restored.farmSpecializationId = 'horticultura';
    const entry = rules.getCropRotationJournal(restored, cropsById).entries.find((item) => item.plotIndex === 0);

    assert.deepEqual(entry.recentCrops.map((crop) => crop.id), ['lechuga', 'sandia', 'lechuga']);
    assert.equal(entry.effect, 'alternating');
    assert.equal(entry.yieldMultiplier, 1.1);
    restored.plots[0].growthHours = cropsById.lechuga.growth.hours;
    const harvest = rules.harvestPlot(restored, 0, cropsById);
    assert.equal(entry.expectedYield, 3);
    assert.equal(entry.expectedYield, harvest.quantity);
    assert.equal(restored.plots[0].rotationYieldRemainder, 0.5);
});

test('la calidad de la cosecha mejora con riego continuo, hierba cercana y lluvia', () => {
    const harvest = (plotIndex, wateringStreak, weather) => {
        const state = rules.createInitialState(catalog.crops);
        state.weather = weather;
        state.plots[plotIndex] = {
            cropId: 'lechuga',
            growthHours: cropsById.lechuga.growth.hours,
            wateredDay: -1,
            wateringStreak,
            lastWateredDay: wateringStreak > 0 ? state.day - 1 : -1
        };
        return rules.harvestPlot(state, plotIndex, cropsById);
    };

    assert.equal(harvest(0, 0, 'sunny').quality.id, 'normal');
    assert.equal(harvest(0, 1, 'sunny').quality.id, 'buena');
    assert.equal(harvest(19, 0, 'sunny').quality.id, 'buena');
    assert.equal(harvest(19, 1, 'rainy').quality.id, 'excepcional');
});

test('las cosechas doradas son raras, se venden mejor y su secuencia persiste al cargar', () => {
    const crop = { ...cropsById.lechuga, growth: { ...cropsById.lechuga.growth, yield: 1 } };
    const definitions = { ...cropsById, lechuga: crop };
    const state = rules.createInitialState(catalog.crops);
    state.harvestSeed = 1;
    state.plots[0] = { cropId: crop.id, growthHours: crop.growth.hours };

    const harvest = rules.harvestPlot(state, 0, definitions);

    assert.equal(harvest.goldenQuantity, 1);
    assert.equal(harvest.quantity, 1);
    assert.equal(state.cropQualityInventory[crop.product.id].dorada, 1);
    assert.equal(state.inventory[crop.product.id], 1);
    assert.equal(rules.HARVEST_GOLDEN_CHANCE, 0.1);
    const defaultSeed = rules.createInitialState(catalog.crops).harvestSeed;
    assert.equal(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).harvestSeed, defaultSeed);
    assert.equal(rules.normalizeState({ version: 1, harvestSeed: -1 }, catalog.crops, evolutions, dialogues).harvestSeed, defaultSeed);

    const ordinaryState = rules.createInitialState(catalog.crops);
    ordinaryState.harvestSeed = 0x80000000;
    ordinaryState.plots[0] = { cropId: crop.id, growthHours: crop.growth.hours };
    const ordinaryHarvest = rules.harvestPlot(ordinaryState, 0, definitions);
    assert.equal(ordinaryHarvest.goldenQuantity, 0);
    assert.equal(ordinaryState.cropQualityInventory[crop.product.id][ordinaryHarvest.quality.id], 1);
    assert.equal(ordinaryState.cropQualityInventory[crop.product.id].dorada, 0);

    const restored = rules.normalizeState(structuredClone(state), catalog.crops, evolutions, dialogues);
    assert.equal(restored.harvestSeed, state.harvestSeed);
    assert.equal(restored.cropQualityInventory[crop.product.id].dorada, 1);
    state.plots[1] = { cropId: crop.id, growthHours: crop.growth.hours };
    restored.plots[1] = { cropId: crop.id, growthHours: crop.growth.hours };
    const nextHarvest = rules.harvestPlot(state, 1, definitions);
    const loadedNextHarvest = rules.harvestPlot(restored, 1, definitions);
    assert.equal(loadedNextHarvest.goldenQuantity, nextHarvest.goldenQuantity);
    assert.equal(restored.harvestSeed, state.harvestSeed);

    const goldenOnly = rules.createInitialState(catalog.crops);
    goldenOnly.inventory[crop.product.id] = 1;
    goldenOnly.cropQualityInventory[crop.product.id].dorada = 1;
    const sale = rules.sellProduce(goldenOnly, catalog.crops);
    assert.equal(sale.quantity, 1);
    const expectedGolden = rules.getWeeklyMarketSalePrice(goldenOnly, crop.product,
        rules.getVisitorSalePrice(goldenOnly, crop.product, 'dorada'), catalog.crops);
    assert.equal(sale.total, expectedGolden);
    assert.ok(sale.total > rules.getHarvestQualityPrice(crop.product, 'normal'));
});

test('el riego consecutivo y la lluvia mantienen la racha, pero un día seco la reinicia', () => {
    const state = rules.createInitialState(catalog.crops);
    state.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };

    assert.equal(rules.waterPlot(state, 0, cropsById).ok, true);
    assert.equal(state.plots[0].wateringStreak, 1);
    state.day = 2;
    state.plots[0].wateredDay = -1;
    assert.equal(rules.waterPlot(state, 0, cropsById).ok, true);
    assert.equal(state.plots[0].wateringStreak, 2);

    state.hour = 23;
    rules.advanceHours(state, 1, cropsById, evolutions);
    assert.equal(state.weather, 'rainy');
    assert.equal(state.plots[0].wateringStreak, 3);
    assert.equal(state.plots[0].wateredDay, state.day);

    state.day += 2;
    state.plots[0].wateredDay = -1;
    assert.equal(rules.waterPlot(state, 0, cropsById).ok, true);
    assert.equal(state.plots[0].wateringStreak, 1);
});

test('el depósito de lluvia se construye una vez y requiere estar en la granja y tener monedas', () => {
    const state = newState();
    state.location = 'meadow';
    assert.equal(rules.buildRainwaterTank(state).code, 'wrong-location');

    state.location = 'farm';
    assert.equal(rules.buildRainwaterTank(state).code, 'not-enough-coins');
    state.coins = rules.RAINWATER_TANK_COST;
    const built = rules.buildRainwaterTank(state);

    assert.equal(built.ok, true);
    assert.equal(built.code, 'built');
    assert.equal(state.coins, 0);
    assert.equal(state.rainwaterTank.built, true);
    assert.equal(rules.buildRainwaterTank(state).code, 'already-built');
});

test('la lluvia llena el depósito hasta su capacidad y el nivel persiste al cargar', () => {
    const state = newState();
    state.coins = rules.RAINWATER_TANK_COST;
    assert.equal(rules.buildRainwaterTank(state).ok, true);

    state.day = 2;
    state.hour = 23;
    rules.advanceHours(state, 1, cropsById, evolutions);
    assert.equal(state.weather, 'rainy');
    assert.equal(state.rainwaterTank.water, rules.RAINWATER_PER_RAINY_DAY);

    state.day = 5;
    state.hour = 23;
    rules.advanceHours(state, 1, cropsById, evolutions);
    assert.equal(state.rainwaterTank.water, rules.RAINWATER_TANK_CAPACITY);

    state.day = 8;
    state.hour = 23;
    rules.advanceHours(state, 1, cropsById, evolutions);
    assert.equal(state.rainwaterTank.water, rules.RAINWATER_TANK_CAPACITY);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.rainwaterTank.built, true);
    assert.equal(restored.rainwaterTank.water, rules.RAINWATER_TANK_CAPACITY);
    assert.equal(restored.rainwaterTank.lastCollectedDay, state.day);
});

test('regar desde el depósito consume una unidad por parcela y no permite gastar agua inexistente', () => {
    const state = newState();
    state.rainwaterTank = { built: true, water: 1, lastCollectedDay: null };
    state.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    state.plots[1] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };

    assert.equal(rules.waterPlot(state, 0, cropsById).code, 'watered');
    assert.equal(state.rainwaterTank.water, 0);
    assert.equal(rules.waterPlot(state, 1, cropsById).code, 'no-water');
    assert.equal(state.rainwaterTank.water, 0);
    assert.equal(state.plots[1].wateredDay, -1);
});

test('la regadera mejorada solo riega las parcelas que el depósito puede pagar', () => {
    const state = newState();
    state.upgrades.wateringCan = true;
    state.rainwaterTank = { built: true, water: 1, lastCollectedDay: null };
    state.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    state.plots[1] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };

    assert.equal(rules.waterPlot(state, 0, cropsById).code, 'no-water');
    assert.equal(state.rainwaterTank.water, 1);
    assert.equal(state.plots[0].wateredDay, -1);

    state.rainwaterTank.water = 2;
    const result = rules.waterPlot(state, 0, cropsById);
    assert.equal(result.code, 'watered');
    assert.equal(result.wateredCount, 2);
    assert.equal(state.rainwaterTank.water, 0);
});

test('los guardados antiguos y los niveles inválidos normalizan el depósito', () => {
    const oldState = rules.normalizeState({ version: 1, day: 4 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldState.rainwaterTank, { built: false, water: 0, lastCollectedDay: null });

    const corrupted = rules.normalizeState({
        version: 1,
        day: 4,
        rainwaterTank: { built: true, water: 999, lastCollectedDay: 50 }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupted.rainwaterTank, {
        built: true,
        water: rules.RAINWATER_TANK_CAPACITY,
        lastCollectedDay: null
    });
});

test('las calidades persisten, dan precios distintos y los guardados antiguos quedan normales', () => {
    const state = rules.createInitialState(catalog.crops);
    const crop = cropsById.lechuga;
    state.inventory[crop.product.id] = 3;
    state.cropQualityInventory[crop.product.id] = { normal: 1, buena: 1, excepcional: 1 };

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.cropQualityInventory[crop.product.id], { normal: 1, buena: 1, excepcional: 1, dorada: 0 });
    const qualityCounts = { ...restored.cropQualityInventory[crop.product.id] };
    const sale = rules.sellProduce(restored, catalog.crops);
    const expectedTotal = rules.HARVEST_QUALITIES.reduce((total, quality) =>
        total + qualityCounts[quality.id] * rules.getWeeklyMarketSalePrice(restored, crop.product,
            rules.getVisitorSalePrice(restored, crop.product, quality.id), catalog.crops), 0);
    assert.equal(sale.quantity, 3);
    assert.equal(sale.total, expectedTotal);
    assert.equal(restored.inventory[crop.product.id], 0);
    assert.deepEqual(restored.cropQualityInventory[crop.product.id], { normal: 0, buena: 0, excepcional: 0, dorada: 0 });

    const oldSave = rules.normalizeState({
        ...state,
        cropQualityInventory: undefined,
        inventory: { ...state.inventory, [crop.product.id]: 3 }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.cropQualityInventory[crop.product.id], { normal: 3, buena: 0, excepcional: 0, dorada: 0 });
});

test('proteger productos y calidades evita su venta y conserva la protección al cargar', () => {
    const state = rules.createInitialState(catalog.crops);
    const lettuce = cropsById.lechuga.product;
    const carrot = cropsById.zanahoria.product;
    const fish = rules.FISH_DEFINITIONS.find((item) => item.id === 'pescado_carpa');
    state.inventory[lettuce.id] = 3;
    state.cropQualityInventory[lettuce.id] = { normal: 1, buena: 1, excepcional: 1 };
    state.inventory[carrot.id] = 2;
    state.inventory[fish.id] = 2;

    const protection = rules.setProductProtection(state, lettuce.id, true, catalog.crops, 'excepcional');
    assert.equal(protection.ok, true);
    assert.equal(rules.setProductProtection(state, fish.id, true, catalog.crops).ok, true);
    assert.equal(rules.isProductProtected(state, lettuce.id, 'excepcional'), true);
    assert.equal(rules.isProductProtected(state, lettuce.id, 'normal'), false);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.protectedProducts[lettuce.id], { excepcional: true });
    assert.equal(restored.protectedProducts[fish.id], true);
    const sale = rules.sellProduce(restored, catalog.crops);
    assert.equal(sale.quantity, 4);
    const lettuceNormalPrice = rules.getWeeklyMarketSalePrice(restored, lettuce,
        rules.getHarvestQualityPrice(lettuce, 'normal'), catalog.crops);
    const lettuceGoodPrice = rules.getWeeklyMarketSalePrice(restored, lettuce,
        rules.getHarvestQualityPrice(lettuce, 'buena'), catalog.crops);
    const carrotPrice = rules.getWeeklyMarketSalePrice(restored, carrot, carrot.sell, catalog.crops);
    assert.equal(sale.total, lettuceNormalPrice + lettuceGoodPrice + 2 * carrotPrice);
    assert.equal(restored.inventory[lettuce.id], 1);
    assert.equal(restored.inventory[fish.id], 2);
    assert.deepEqual(restored.cropQualityInventory[lettuce.id], { normal: 0, buena: 0, excepcional: 1, dorada: 0 });

    assert.equal(rules.setProductProtection(restored, lettuce.id, false, catalog.crops, 'excepcional').ok, true);
    const finalSale = rules.sellProduce(restored, catalog.crops);
    assert.equal(finalSale.quantity, 1);
    assert.equal(finalSale.total, rules.getWeeklyMarketSalePrice(restored, lettuce,
        rules.getHarvestQualityPrice(lettuce, 'excepcional'), catalog.crops));
    assert.equal(restored.inventory[lettuce.id], 0);
    assert.equal(rules.setProductProtection(restored, fish.id, false, catalog.crops).ok, true);
    const fishSale = rules.sellProduce(restored, catalog.crops);
    assert.equal(fishSale.quantity, 2);
    assert.equal(fishSale.total, 2 * rules.getWeeklyMarketSalePrice(restored, fish, fish.sell, catalog.crops));
});

test('la protección solo admite productos vendibles y normaliza guardados viejos o corruptos', () => {
    const state = rules.createInitialState(catalog.crops);
    const lettuce = cropsById.lechuga.product;

    assert.equal(rules.setProductProtection(state, 'semilla_lechuga', true, catalog.crops).code, 'invalid-product');
    assert.equal(rules.setProductProtection(state, lettuce.id, true, catalog.crops, 'rara').code, 'invalid-quality');
    assert.deepEqual(state.protectedProducts, {});

    const oldSave = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.protectedProducts, {});
    const corrupted = rules.normalizeState({
        ...state,
        protectedProducts: {
            [lettuce.id]: { normal: true, excepcional: 1, inexistente: true },
            semilla_lechuga: true,
            pescado_carpa: false
        }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupted.protectedProducts[lettuce.id], { normal: true });
    assert.equal(Object.hasOwn(corrupted.protectedProducts, 'semilla_lechuga'), false);
    assert.equal(Object.hasOwn(corrupted.protectedProducts, 'pescado_carpa'), false);
});

test('entregar un encargo consume existencias sin dejar calidades desincronizadas', () => {
    const state = rules.createInitialState(catalog.crops);
    const order = state.dailyOrders.orders[0];
    const crop = cropsById[order.cropId];
    state.inventory[crop.product.id] = order.quantity;
    state.cropQualityInventory[crop.product.id] = { normal: 0, buena: order.quantity, excepcional: 0 };

    assert.equal(rules.deliverOrder(state, order.id, cropsById).ok, true);
    assert.equal(state.inventory[crop.product.id], 0);
    assert.deepEqual(state.cropQualityInventory[crop.product.id], { normal: 0, buena: 0, excepcional: 0, dorada: 0 });
});

test('los logros muestran progreso de variedades y encargos completados', () => {
    const state = rules.createInitialState(catalog.crops);
    for (const [index, cropId] of ['lechuga', 'zanahoria', 'patata'].entries()) {
        const crop = cropsById[cropId];
        state.inventory[crop.seed.id] = 1;
        const result = rules.plantSeed(state, index, cropId, cropsById);
        if (index === 2) {
            assert.deepEqual(result.newlyUnlockedAchievements, ['three-varieties']);
        }
    }

    for (const [index, order] of state.dailyOrders.orders.entries()) {
        const crop = cropsById[order.cropId];
        state.inventory[crop.product.id] = order.quantity;
        const result = rules.deliverOrder(state, order.id, cropsById);
        if (index === 2) {
            assert.deepEqual(result.newlyUnlockedAchievements, ['three-orders']);
        }
    }

    assert.equal(state.achievementStats.ordersCompleted, 3);
    assert.deepEqual(rules.getAchievementProgress(state).map(({ id, current, goal, unlocked }) => ({
        id, current, goal, unlocked
    })), [
        { id: 'first-harvest', current: 0, goal: 1, unlocked: false },
        { id: 'three-orders', current: 3, goal: 3, unlocked: true },
        { id: 'three-varieties', current: 3, goal: 3, unlocked: true }
    ]);
});

test('el progreso de logros se normaliza y persiste al cargar partidas antiguas', () => {
    const state = rules.createInitialState(catalog.crops);
    state.achievementStats = { harvests: 4, ordersCompleted: 2 };
    state.discoveredCrops = ['lechuga', 'zanahoria', 'patata'];
    state.achievements = ['first-harvest', 'logro-inexistente'];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.achievementStats, { harvests: 4, ordersCompleted: 2 });
    assert.deepEqual(restored.achievements, ['first-harvest', 'three-varieties']);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).achievementStats, {
        harvests: 0,
        ordersCompleted: 0
    });
});

test('las nuevas zonas se conectan y guardan su ubicación y parcelas', () => {
    const state = newState();
    assert.equal(state.location, 'farm');
    assert.equal(state.plots.length, rules.ALL_PLOT_POSITIONS.length);
    assert.equal(rules.ALL_PLOT_POSITIONS.filter((plot) => plot.location === 'meadow').length, 8);

    const fieldPlot = rules.ALL_PLOT_POSITIONS.findIndex((plot) => plot.location === 'meadow');
    state.inventory.semilla_lechuga = 1;
    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.equal(rules.travelToLocation(state, 'meadow').ok, true);
    assert.equal(rules.plantSeed(state, fieldPlot, 'lechuga', cropsById).ok, true);
    const meadowSave = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(meadowSave.location, 'meadow');
    assert.equal(meadowSave.plots[fieldPlot].cropId, 'lechuga');
    assert.equal(rules.travelToLocation(state, 'house').code, 'unavailable');
    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.equal(rules.travelToLocation(state, 'farm').ok, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.location, 'farm');
    assert.equal(restored.plots[fieldPlot].cropId, 'lechuga');
});

test('las pasarelas del arroyo abren cruces independientes al construirlas', () => {
    const state = newState();
    state.location = 'meadow';
    state.inventory.barro = 4;
    state.inventory.mineral_cobre = 2;
    assert.equal(rules.STREAM_BRIDGES.length, 2);

    const [northBridge, southBridge] = rules.STREAM_BRIDGES;
    const blockedBeforeBuilding = rules.getStreamBridgeBlockers(state);
    assert.equal(blockedBeforeBuilding.some((blocker) => blocker.y === northBridge.y), true);
    assert.equal(blockedBeforeBuilding.some((blocker) => blocker.y === southBridge.y), true);

    state.player = { x: northBridge.approachX - 16, y: northBridge.approachY - 24 };
    assert.equal(rules.buildStreamBridge(state, northBridge.id).ok, true);
    assert.equal(state.inventory.barro, 2);
    assert.equal(state.inventory.mineral_cobre, 1);
    const blockedAfterBuilding = rules.getStreamBridgeBlockers(state);
    assert.equal(blockedAfterBuilding.some((blocker) => blocker.y === northBridge.y), false);
    assert.equal(blockedAfterBuilding.some((blocker) => blocker.y === southBridge.y), true);

    state.player = { x: southBridge.approachX - 16, y: southBridge.approachY - 24 };
    assert.equal(rules.buildStreamBridge(state, southBridge.id).ok, true);
    assert.deepEqual(state.streamBridges, [northBridge.id, southBridge.id]);
    assert.equal(rules.getStreamBridgeBlockers(state).some((blocker) => blocker.y === southBridge.y), false);
    assert.equal(state.inventory.barro, 0);
    assert.equal(state.inventory.mineral_cobre, 0);
});

test('construir pasarelas rechaza materiales insuficientes, distancia, zona y duplicados', () => {
    const state = newState();
    const [bridge] = rules.STREAM_BRIDGES;
    state.location = 'meadow';
    state.inventory.barro = 1;
    state.inventory.mineral_cobre = 1;
    state.player = { x: bridge.approachX - 16, y: bridge.approachY - 24 };
    assert.equal(rules.buildStreamBridge(state, bridge.id).code, 'not-enough-materials');
    assert.equal(state.inventory.barro, 1);
    assert.deepEqual(state.streamBridges, []);

    state.inventory.barro = 2;
    state.player = { x: 0, y: 0 };
    assert.equal(rules.buildStreamBridge(state, bridge.id).code, 'too-far');
    assert.equal(state.inventory.barro, 2);

    state.location = 'farm';
    state.player = { x: bridge.approachX - 16, y: bridge.approachY - 24 };
    assert.equal(rules.buildStreamBridge(state, bridge.id).code, 'wrong-location');
    assert.equal(state.inventory.barro, 2);

    state.location = 'meadow';
    assert.equal(rules.buildStreamBridge(state, bridge.id).ok, true);
    const inventoryAfterBuilding = { ...state.inventory };
    assert.equal(rules.buildStreamBridge(state, bridge.id).code, 'already-built');
    assert.deepEqual(state.inventory, inventoryAfterBuilding);
});

test('las pasarelas construidas y solo sus identificadores válidos sobreviven al guardado', () => {
    const state = newState();
    const [bridge] = rules.STREAM_BRIDGES;
    state.streamBridges = [bridge.id, bridge.id, 'pasarela-inexistente'];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.streamBridges, [bridge.id]);
    assert.equal(rules.getStreamBridgeBlockers(restored).some((blocker) => blocker.y === bridge.y), false);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).streamBridges, []);
});

test('el Bosque de los Susurros conecta con el prado y conserva su ubicación', () => {
    const state = newState();
    assert.deepEqual(rules.MAP_EXITS.meadow.find((exit) => exit.destination === 'forest'), {
        x: 748, y: 164, destination: 'forest', label: 'Bosque'
    });
    assert.deepEqual(rules.MAP_EXITS.forest.find((exit) => exit.destination === 'meadow'), {
        x: 20, y: 164, destination: 'meadow', label: 'Prado'
    });
    assert.equal(rules.travelToLocation(state, 'forest').code, 'unavailable');
    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.equal(rules.travelToLocation(state, 'meadow').ok, true);

    const forestEntry = rules.travelToLocation(state, 'forest');
    assert.equal(forestEntry.ok, true);
    assert.equal(state.location, 'forest');
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 48, y: 150 });

    const savedForest = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(savedForest.location, 'forest');
    assert.equal(rules.travelToLocation(savedForest, 'village').code, 'unavailable');
    assert.equal(rules.travelToLocation(savedForest, 'meadow').ok, true);
    assert.equal(savedForest.location, 'meadow');
});

test('el Mirador de las constelaciones conecta con el prado y conserva su ubicación', () => {
    const state = newState();
    assert.deepEqual(rules.MAP_EXITS.meadow.find((exit) => exit.destination === 'lookout'), {
        x: 748, y: 384, destination: 'lookout', label: 'Mirador'
    });
    assert.deepEqual(rules.MAP_EXITS.lookout.find((exit) => exit.destination === 'meadow'), {
        x: 20, y: 352, destination: 'meadow', label: 'Prado'
    });

    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.equal(rules.travelToLocation(state, 'meadow').ok, true);
    assert.equal(rules.travelToLocation(state, 'lookout').ok, true);
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 48, y: 352 });
    assert.equal(rules.normalizeState(state, catalog.crops, evolutions, dialogues).location, 'lookout');
    assert.equal(rules.travelToLocation(state, 'meadow').ok, true);
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 720, y: 380 });
});

test('el puente viejo del Prado exige los materiales exactos antes de abrir el remanso', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = {
        x: rules.MEADOW_BRIDGE_REPAIR_POSITION.x - 16,
        y: rules.MEADOW_BRIDGE_REPAIR_POSITION.y - 24
    };
    state.inventory.mineral_cobre = 1;
    state.inventory.barro = 3;

    assert.equal(rules.travelToLocation(state, 'meadow-riverbank').code, 'locked');
    assert.equal(rules.getMeadowBridgeBlockers(false).includes(rules.MEADOW_BRIDGE_BLOCKER), true);
    const failedRepair = rules.repairMeadowBridge(state);
    assert.equal(failedRepair.code, 'not-enough-materials');
    assert.equal(state.inventory.mineral_cobre, 1);
    assert.equal(state.inventory.barro, 3);

    state.inventory.mineral_cobre = 3;
    state.inventory.barro = 5;
    assert.equal(rules.repairMeadowBridge(state).code, 'repaired');
    assert.equal(state.meadowBridgeRepaired, true);
    assert.equal(state.inventory.mineral_cobre, 1);
    assert.equal(state.inventory.barro, 2);
    assert.equal(rules.repairMeadowBridge(state).code, 'already-repaired');
    assert.equal(state.inventory.mineral_cobre, 1);
    assert.equal(state.inventory.barro, 2);
    assert.equal(rules.getMeadowBridgeBlockers(true).includes(rules.MEADOW_BRIDGE_BLOCKER), false);

    assert.equal(rules.travelToLocation(state, 'meadow-riverbank').ok, true);
    assert.equal(state.location, 'meadow-riverbank');
    assert.equal(state.exploredLocations.includes('meadow-riverbank'), true);
    assert.equal(rules.travelToLocation(state, 'meadow').ok, true);
});

test('el hito del remanso y el puente reparado persisten solo en su ranura', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = {
        x: rules.MEADOW_BRIDGE_REPAIR_POSITION.x - 16,
        y: rules.MEADOW_BRIDGE_REPAIR_POSITION.y - 24
    };
    state.inventory.mineral_cobre = rules.MEADOW_BRIDGE_MATERIALS.mineral_cobre;
    state.inventory.barro = rules.MEADOW_BRIDGE_MATERIALS.barro;
    assert.equal(rules.repairMeadowBridge(state).ok, true);
    assert.equal(rules.travelToLocation(state, 'meadow-riverbank').ok, true);
    state.player = {
        x: rules.MEADOW_RIVERBANK_LANDMARK.x - 16,
        y: rules.MEADOW_RIVERBANK_LANDMARK.y - 24
    };
    const firstObservation = rules.observeMeadowRiverbankLandmark(state);
    assert.equal(firstObservation.code, 'observed');
    assert.equal(firstObservation.melody.code, 'discovered');
    assert.ok(state.discoveredMelodies.includes('orilla'));
    assert.equal(rules.observeMeadowRiverbankLandmark(state).code, 'already-observed');

    const firstSlot = rules.createSaveSlot([], state);
    const secondSlot = rules.createSaveSlot(firstSlot.slots, newState());
    const savedFirst = rules.normalizeState(secondSlot.slots[0].state, catalog.crops, evolutions, dialogues);
    const savedSecond = rules.normalizeState(secondSlot.slots[1].state, catalog.crops, evolutions, dialogues);

    assert.equal(savedFirst.meadowBridgeRepaired, true);
    assert.equal(savedFirst.meadowRiverbankLandmarkObserved, true);
    assert.equal(savedFirst.location, 'meadow-riverbank');
    assert.equal(savedSecond.meadowBridgeRepaired, false);
    assert.equal(savedSecond.meadowRiverbankLandmarkObserved, false);
    assert.equal(savedSecond.location, 'farm');
});

test('los guardados antiguos no desbloquean el remanso y los hitos inválidos se descartan', () => {
    const oldSave = rules.normalizeState({
        day: 5,
        coins: 20,
        location: 'meadow-riverbank',
        exploredLocations: ['farm', 'meadow-riverbank'],
        meadowRiverbankLandmarkObserved: true
    }, catalog.crops, evolutions, dialogues);

    assert.equal(oldSave.meadowBridgeRepaired, false);
    assert.equal(oldSave.meadowRiverbankLandmarkObserved, false);
    assert.equal(oldSave.location, 'farm');
    assert.deepEqual(oldSave.exploredLocations, ['farm']);

    const invalidObservation = rules.normalizeState({
        ...oldSave,
        location: 'meadow-riverbank',
        exploredLocations: ['farm', 'meadow-riverbank'],
        meadowBridgeRepaired: true,
        meadowRiverbankLandmarkObserved: 'true'
    }, catalog.crops, evolutions, dialogues);
    assert.equal(invalidObservation.meadowBridgeRepaired, true);
    assert.equal(invalidObservation.meadowRiverbankLandmarkObserved, false);
    assert.equal(invalidObservation.location, 'meadow-riverbank');
});

test('el diario registra cada zona al visitarla una sola vez y revela sus notas', () => {
    const state = rules.createInitialState();

    assert.deepEqual(state.exploredLocations, ['farm']);
    assert.equal(rules.travelToLocation(state, 'forest').code, 'unavailable');
    assert.equal(rules.travelToLocation(state, 'greenhouse').code, 'locked');
    assert.equal(rules.recordLocationVisit(state, 'no-existe').code, 'invalid-location');
    assert.deepEqual(state.exploredLocations, ['farm']);
    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.equal(rules.travelToLocation(state, 'farm').ok, true);
    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.equal(rules.travelToLocation(state, 'farm').ok, true);
    assert.equal(rules.enterHouse(state), true);
    assert.equal(rules.leaveHouse(state), true);
    assert.equal(rules.enterHouse(state), true);

    assert.deepEqual(state.exploredLocations, ['farm', 'village', 'house']);
    const journal = rules.getExplorationJournal(state);
    assert.equal(journal.visitedCount, 3);
    assert.equal(journal.entries.find((entry) => entry.id === 'village').visited, true);
    assert.match(journal.entries.find((entry) => entry.id === 'village').note, /Villa Semilla/);
    assert.equal(journal.entries.find((entry) => entry.id === 'forest').visited, false);
    assert.equal(journal.entries.find((entry) => entry.id === 'forest').note, null);
});

test('el diario normaliza visitas antiguas, duplicadas y de zonas inválidas', () => {
    const state = rules.createInitialState();
    state.day = 5;
    state.location = 'village';
    state.exploredLocations = ['forest', 'forest', 'no-existe', 'greenhouse'];
    state.exploredLocationDays = { forest: 8, village: 0, 'no-existe': 3 };

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.exploredLocations, ['forest', 'village']);
    assert.deepEqual(restored.exploredLocationDays, { forest: 5, village: 5 });
    delete state.exploredLocations;
    assert.deepEqual(
        rules.normalizeState(state, catalog.crops, evolutions, dialogues).exploredLocations,
        ['farm', 'village']
    );
});

test('el álbum conserva el día del primer paseo y separa los lugares pendientes', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 4;

    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    state.day = 9;
    assert.equal(rules.recordLocationVisit(state, 'village').code, 'already-recorded');

    const journal = rules.getExplorationJournal(state);
    assert.equal(journal.entries.find((entry) => entry.id === 'farm').discoveredDay, 1);
    assert.equal(journal.entries.find((entry) => entry.id === 'village').discoveredDay, 4);
    assert.equal(journal.entries.find((entry) => entry.id === 'forest').discoveredDay, null);
    assert.equal(journal.entries.find((entry) => entry.id === 'forest').visited, false);
    assert.equal(journal.visitedCount, 2);
});

test('los recuerdos del álbum se normalizan y persisten en ranuras independientes', () => {
    const firstState = rules.createInitialState(catalog.crops);
    firstState.day = 3;
    rules.recordLocationVisit(firstState, 'village');
    const secondState = rules.createInitialState(catalog.crops);
    secondState.day = 8;
    rules.recordLocationVisit(secondState, 'meadow');
    const firstSlot = rules.createSaveSlot([], firstState);
    const secondSlot = rules.createSaveSlot(firstSlot.slots, secondState);

    const restoredFirst = rules.normalizeState(secondSlot.slots[0].state, catalog.crops, evolutions, dialogues);
    const restoredSecond = rules.normalizeState(secondSlot.slots[1].state, catalog.crops, evolutions, dialogues);

    assert.equal(rules.getExplorationJournal(restoredFirst).entries.find((entry) => entry.id === 'village').discoveredDay, 3);
    assert.equal(rules.getExplorationJournal(restoredFirst).entries.find((entry) => entry.id === 'meadow').discoveredDay, null);
    assert.equal(rules.getExplorationJournal(restoredSecond).entries.find((entry) => entry.id === 'meadow').discoveredDay, 8);
    assert.equal(rules.getExplorationJournal(restoredSecond).entries.find((entry) => entry.id === 'village').discoveredDay, null);

    const oldState = { ...firstState, day: 12, exploredLocationDays: undefined };
    const migrated = rules.normalizeState(oldState, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getExplorationJournal(migrated).entries.find((entry) => entry.id === 'village').discoveredDay, 12);
});

test('el álbum desbloquea postales al visitar zonas y no las duplica', () => {
    const state = rules.createInitialState();

    assert.deepEqual(rules.getPostcardAlbum(state).entries.map((entry) => entry.discovered), [
        true, false, false, false, false, false, false, false
    ]);
    assert.equal(rules.travelToLocation(state, 'forest').code, 'unavailable');
    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.equal(rules.travelToLocation(state, 'meadow').ok, true);
    assert.equal(rules.travelToLocation(state, 'village').ok, true);

    const album = rules.getPostcardAlbum(state);
    assert.equal(album.discoveredCount, 3);
    assert.equal(album.totalCount, 8);
    assert.deepEqual(state.discoveredPostcards, ['postal-granja', 'postal-villa', 'postal-prado']);
    assert.equal(album.entries.find((entry) => entry.id === 'postal-bosque').discovered, false);
    assert.match(album.entries.find((entry) => entry.id === 'postal-bosque').clue, /bosque/i);
});

test('el álbum restaura postales descubiertas y sanea IDs desconocidos en guardados antiguos', () => {
    const state = rules.createInitialState();
    state.location = 'village';
    state.exploredLocations = ['farm', 'village', 'meadow', 'no-existe'];
    state.discoveredPostcards = ['postal-bosque', 'postal-villa', 'postal-villa', 'postal-falsa'];

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.discoveredPostcards, [
        'postal-bosque', 'postal-villa', 'postal-granja', 'postal-prado'
    ]);
    assert.equal(rules.getPostcardAlbum(restored).discoveredCount, 4);
});

test('la postal del invernadero requiere haber construido esa zona', () => {
    const state = rules.createInitialState();

    assert.equal(rules.recordLocationVisit(state, 'greenhouse').code, 'invalid-location');
    assert.equal(state.discoveredPostcards.includes('postal-invernadero'), false);

    state.greenhouseBuilt = true;
    assert.equal(rules.recordLocationVisit(state, 'greenhouse').ok, true);
    assert.equal(state.discoveredPostcards.includes('postal-invernadero'), true);
});

test('las Colinas del Rebaño nacen cerradas y conservan la versión principal del guardado', () => {
    const state = newState();

    assert.equal(state.version, 1);
    assert.equal(state.saveVersion, 2);
    assert.deepEqual(state.zoneUnlocks, {
        sheepHills: false,
        wetland: false,
        marketQuarter: false,
        deepForest: false
    });
});

test('la carta del alcalde abre las Colinas del Rebaño y su permiso persiste', () => {
    const state = newState();

    assert.equal(rules.acceptSheepHillsLetter(state, 'alcalde').code, 'wrong-location');
    state.location = 'village';
    assert.equal(rules.acceptSheepHillsLetter(state, 'posadera').code, 'invalid-sender');
    assert.equal(rules.acceptSheepHillsLetter(state, 'alcalde').code, 'unlocked');
    assert.equal(state.zoneUnlocks.sheepHills, true);
    assert.equal(rules.acceptSheepHillsLetter(state, 'alcalde').code, 'already-unlocked');

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(restored.zoneUnlocks.sheepHills, true);
});

test('el viaje y el registro de visita a las Colinas quedan bloqueados hasta recibir la carta', () => {
    const state = newState();
    const player = { ...state.player };

    assert.equal(rules.travelToLocation(state, 'sheep-hills').code, 'locked');
    assert.equal(state.location, 'farm');
    assert.deepEqual(state.player, player);
    assert.equal(rules.recordLocationVisit(state, 'sheep-hills').code, 'locked');
    assert.equal(state.exploredLocations.includes('sheep-hills'), false);

    state.zoneUnlocks.sheepHills = true;
    assert.equal(rules.travelToLocation(state, 'sheep-hills').ok, true);
    assert.equal(state.location, 'sheep-hills');
});

test('las conexiones de las Colinas del Rebaño llevan a las dos llegadas previstas', () => {
    const state = newState();
    state.zoneUnlocks.sheepHills = true;

    assert.deepEqual(rules.MAP_CONNECTIONS.farm['sheep-hills'], { x: 700, y: 158 });
    assert.deepEqual(rules.MAP_CONNECTIONS['sheep-hills'].farm, { x: 48, y: 158 });
    assert.equal(rules.travelToLocation(state, 'sheep-hills').ok, true);
    assert.deepEqual({ x: state.player.x, y: state.player.y }, rules.MAP_CONNECTIONS.farm['sheep-hills']);
    assert.equal(rules.travelToLocation(state, 'farm').ok, true);
    assert.deepEqual({ x: state.player.x, y: state.player.y }, rules.MAP_CONNECTIONS['sheep-hills'].farm);
    assert.deepEqual(rules.MAP_EXITS.farm.find((exit) => exit.destination === 'sheep-hills'), {
        x: 16, y: 180, destination: 'sheep-hills', label: 'Colinas'
    });
    assert.deepEqual(rules.MAP_EXITS['sheep-hills'].find((exit) => exit.destination === 'farm'), {
        x: 748, y: 180, destination: 'farm', label: 'Granja'
    });
});

test('las llegadas a granja y Colinas quedan libres de sus bloqueadores', () => {
    const farmArrival = rules.MAP_CONNECTIONS['sheep-hills'].farm;
    const hillsArrival = rules.MAP_CONNECTIONS.farm['sheep-hills'];

    assert.deepEqual(rules.SHEEP_HILLS_BLOCKERS, [
        { x: 576, y: 48, w: 120, h: 64 },
        { x: 64, y: 296, w: 104, h: 56 },
        { x: 240, y: 88, w: 160, h: 10 },
        { x: 240, y: 240, w: 160, h: 10 },
        { x: 48, y: 48, w: 32, h: 32 },
        { x: 176, y: 48, w: 32, h: 32 },
        { x: 400, y: 48, w: 32, h: 32 },
        { x: 640, y: 320, w: 32, h: 32 },
        { x: 448, y: 344, w: 32, h: 32 },
        { x: 112, y: 344, w: 32, h: 32 }
    ]);
    assert.equal(rules.isPlayerBlockedBy(farmArrival.x, farmArrival.y, rules.FARM_STATIC_BLOCKERS), false);
    assert.equal(rules.isPlayerBlockedBy(hillsArrival.x, hillsArrival.y, rules.SHEEP_HILLS_BLOCKERS), false);
});

test('un guardado de versión uno migra los campos de zona sin abrirlas', () => {
    const oldState = newState();
    oldState.location = 'village';
    oldState.exploredLocations = ['farm', 'village'];
    delete oldState.saveVersion;
    delete oldState.zoneUnlocks;

    const restored = rules.normalizeState(oldState, catalog.crops, evolutions, dialogues);

    assert.equal(restored.version, 1);
    assert.equal(restored.saveVersion, 2);
    assert.deepEqual(restored.zoneUnlocks, {
        sheepHills: false,
        wetland: false,
        marketQuarter: false,
        deepForest: false
    });
    assert.equal(restored.location, 'village');
    assert.deepEqual(restored.exploredLocations, ['farm', 'village']);
});

test('una ubicación guardada en Colinas sin permiso vuelve a la granja y se filtra de lo explorado', () => {
    const oldState = newState();
    oldState.location = 'sheep-hills';
    oldState.exploredLocations = ['farm', 'sheep-hills'];

    const restored = rules.normalizeState(oldState, catalog.crops, evolutions, dialogues);

    assert.equal(restored.location, 'farm');
    assert.equal(restored.exploredLocations.includes('sheep-hills'), false);
});

test('el acompañante solo admite rutas a Colinas cuando la carta está desbloqueada', () => {
    const state = newState();
    state.exploredLocations.push('sheep-hills');

    assert.equal(rules.setCompanionGuidedWalkRoute(state, 'sheep-hills').code, 'unreachable');
    state.zoneUnlocks.sheepHills = true;
    assert.deepEqual(rules.setCompanionGuidedWalkRoute(state, 'sheep-hills').route, ['farm', 'sheep-hills']);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.companion.guidedRoute, ['farm', 'sheep-hills']);
    restored.zoneUnlocks.sheepHills = false;
    assert.deepEqual(rules.normalizeState(restored, catalog.crops, evolutions, dialogues).companion.guidedRoute, []);
});

test('el acompañante no guía al Mercado hasta desbloquearlo y normaliza la ruta guardada', () => {
    const state = newState();
    state.exploredLocations.push('village', 'market-quarter');

    assert.equal(rules.setCompanionGuidedWalkRoute(state, 'market-quarter').code, 'unreachable');
    state.zoneUnlocks.marketQuarter = true;
    assert.deepEqual(rules.setCompanionGuidedWalkRoute(state, 'market-quarter').route,
        ['farm', 'village', 'market-quarter']);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.companion.guidedRoute, ['farm', 'village', 'market-quarter']);
    restored.zoneUnlocks.marketQuarter = false;
    assert.deepEqual(rules.normalizeState(restored, catalog.crops, evolutions, dialogues).companion.guidedRoute, []);
});

test('el mapa de bolsillo incluye Colinas y ambas salidas', () => {
    const pocketMap = rules.getPocketMap('sheep-hills');
    const hills = pocketMap.areas.find((area) => area.id === 'sheep-hills');
    const state = newState();
    const marker = rules.addMapMarker(state, { name: 'Pastos', location: 'sheep-hills' });

    assert.ok(hills);
    assert.deepEqual(hills.exits.map((exit) => exit.destination), ['farm']);
    assert.deepEqual(pocketMap.areas.find((area) => area.id === 'farm').exits
        .filter((exit) => exit.destination === 'sheep-hills').map((exit) => exit.destination), ['sheep-hills']);
    assert.equal(marker.ok, true);
    assert.deepEqual(rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues)
        .mapMarkers, [{ id: 'marker-1', name: 'Pastos', location: 'sheep-hills' }]);
});

test('el Barrio del Mercado se abre con una carta del alcalde y permite el viaje de ida y vuelta', () => {
    const state = newState();

    assert.equal(state.zoneUnlocks.marketQuarter, false);
    assert.equal(rules.travelToLocation(state, 'market-quarter').code, 'locked');
    assert.equal(rules.recordLocationVisit(state, 'market-quarter').code, 'locked');
    assert.equal(rules.acceptMarketQuarterLetter(state, 'alcalde').code, 'wrong-location');

    state.location = 'village';
    assert.equal(rules.acceptMarketQuarterLetter(state, 'posadera').code, 'invalid-sender');
    assert.equal(rules.acceptMarketQuarterLetter(state, 'alcalde').code, 'unlocked');
    assert.equal(rules.acceptMarketQuarterLetter(state, 'alcalde').code, 'already-unlocked');
    assert.equal(rules.travelToLocation(state, 'market-quarter').ok, true);
    assert.equal(state.location, 'market-quarter');
    assert.equal(rules.travelToLocation(state, 'village').ok, true);
    assert.equal(state.location, 'village');
});

test('las conexiones del Mercado usan las llegadas previstas y sus pies no pisan bloqueadores ni vecinos', () => {
    const villageArrival = rules.MAP_CONNECTIONS['market-quarter'].village;
    const marketArrival = rules.MAP_CONNECTIONS.village['market-quarter'];
    const overlaps = (left, right) => left.x < right.x + right.w && left.x + left.w > right.x &&
        left.y < right.y + right.h && left.y + left.h > right.y;
    const feet = (position) => ({ x: position.x + 8, y: position.y + 22, w: 16, h: 9 });

    assert.deepEqual(marketArrival, { x: 48, y: 198 });
    assert.deepEqual(villageArrival, { x: 700, y: 198 });
    assert.deepEqual(rules.MAP_EXITS.village.find((exit) => exit.destination === 'market-quarter'), {
        x: 748, y: 220, destination: 'market-quarter', label: 'Mercado'
    });
    assert.deepEqual(rules.MAP_EXITS['market-quarter'].find((exit) => exit.destination === 'village'), {
        x: 20, y: 220, destination: 'village', label: 'Villa'
    });
    assert.equal(rules.HOMEWARD_LIGHT_DESTINATIONS['market-quarter'].x, 20);
    assert.equal(rules.HOMEWARD_LIGHT_DESTINATIONS['market-quarter'].y, 220);
    assert.deepEqual(rules.MARKET_QUARTER_BLOCKERS, [
        { x: 80, y: 64, w: 96, h: 48 },
        { x: 224, y: 64, w: 96, h: 48 },
        { x: 368, y: 64, w: 96, h: 48 },
        { x: 512, y: 64, w: 96, h: 48 },
        { x: 112, y: 320, w: 96, h: 48 },
        { x: 400, y: 320, w: 96, h: 48 },
        { x: 592, y: 320, w: 96, h: 48 }
    ]);
    assert.deepEqual(rules.LOCATION_BLOCKERS['market-quarter'], rules.MARKET_QUARTER_BLOCKERS);
    assert.equal(rules.MARKET_QUARTER_BLOCKERS.some((blocker) =>
        overlaps({ x: 0, y: 196, w: 768, h: 48 }, blocker)), false);

    for (const [location, position, blockers] of [
        ['village', villageArrival, rules.LOCATION_BLOCKERS.village],
        ['market-quarter', marketArrival, rules.MARKET_QUARTER_BLOCKERS]
    ]) {
        const playerFeet = feet(position);
        assert.equal(blockers.some((blocker) => overlaps(playerFeet, blocker)), false, `${location}: bloqueadores`);
        const npcFeet = rules.getNpcLayout(12).filter((npc) => npc.location === location)
            .map((npc) => ({ x: npc.x + 8, y: npc.y + 18, w: 16, h: 10 }));
        assert.equal(npcFeet.some((npc) => overlaps(playerFeet, npc)), false, `${location}: vecinos`);
    }
});

test('un guardado de versión uno conserva el progreso y mantiene cerrado el Mercado', () => {
    const oldState = newState();
    oldState.location = 'village';
    oldState.exploredLocations = ['farm', 'village'];
    oldState.coins = 321;
    oldState.day = 9;
    delete oldState.saveVersion;
    delete oldState.zoneUnlocks;

    const restored = rules.normalizeState(oldState, catalog.crops, evolutions, dialogues);

    assert.equal(restored.version, 1);
    assert.equal(restored.saveVersion, 2);
    assert.equal(restored.coins, 321);
    assert.equal(restored.day, 9);
    assert.equal(restored.location, 'village');
    assert.deepEqual(restored.exploredLocations, ['farm', 'village']);
    assert.equal(restored.zoneUnlocks.marketQuarter, false);
});

test('una ubicación guardada en el Mercado sin desbloquear vuelve a la granja', () => {
    const raw = newState();
    raw.location = 'market-quarter';
    raw.exploredLocations = ['farm', 'market-quarter'];

    const restored = rules.normalizeState(raw, catalog.crops, evolutions, dialogues);

    assert.equal(restored.location, 'farm');
    assert.equal(restored.exploredLocations.includes('market-quarter'), false);
});

test('el mapa de bolsillo muestra el Mercado y sus dos salidas', () => {
    const pocketMap = rules.getPocketMap('market-quarter');
    const market = pocketMap.areas.find((area) => area.id === 'market-quarter');
    const village = pocketMap.areas.find((area) => area.id === 'village');

    assert.ok(market);
    assert.deepEqual(market.exits.map((exit) => exit.destination), ['village']);
    assert.deepEqual(village.exits.filter((exit) => exit.destination === 'market-quarter')
        .map((exit) => exit.destination), ['market-quarter']);
});

test('las ofertas semanales y los siete puestos de actividad pertenecen solo al Barrio del Mercado', () => {
    const state = newState();
    state.location = 'market-quarter';
    state.zoneUnlocks.marketQuarter = true;
    const stalls = rules.MARKET_QUARTER_STALLS;

    assert.deepEqual(stalls.map((stall) => stall.id), [
        'weekly-offers', 'traveling-merchant', 'seasonal-fair', 'harvest-showcase', 'barter', 'theater', 'community-meal'
    ]);
    assert.ok(stalls.every((stall) => stall.location === 'market-quarter'));
    assert.deepEqual(rules.getMarketQuarterWeeklyOffers(state, catalog.crops),
        rules.getWeeklyMarket(state.day, catalog.crops));
    assert.equal(htmlSource.includes('weekly-market-list'), false);

    state.location = 'village';
    assert.equal(rules.getMarketQuarterWeeklyOffers(state, catalog.crops), null);
});

test('el mapa de bolsillo refleja la ubicación actual y las salidas de cada zona', () => {
    const pocketMap = rules.getPocketMap('meadow');

    assert.equal(pocketMap.currentLocation, 'meadow');
    assert.equal(pocketMap.currentName, rules.LOCATION_NAMES.meadow);
    assert.deepEqual(pocketMap.areas.map((area) => area.id), Object.keys(rules.MAP_EXITS));
    assert.deepEqual(pocketMap.areas.filter((area) => area.current).map((area) => area.id), ['meadow']);
    for (const [location, exits] of Object.entries(rules.MAP_EXITS)) {
        const area = pocketMap.areas.find((item) => item.id === location);
        assert.deepEqual(area.exits, exits.map((exit) => ({
            destination: exit.destination,
            label: exit.label,
            name: rules.LOCATION_NAMES[exit.destination]
        })));
    }
});

test('el mapa de bolsillo identifica también una ubicación interior', () => {
    const pocketMap = rules.getPocketMap('house');

    assert.equal(pocketMap.currentName, rules.LOCATION_NAMES.house);
    assert.equal(pocketMap.areas.some((area) => area.current), false);
});

test('los marcadores del mapa se añaden con nombre y aparecen en su zona', () => {
    const state = newState();

    const result = rules.addMapMarker(state, { name: 'Cascada', location: 'meadow' });

    assert.equal(result.ok, true);
    assert.deepEqual(result.marker, { id: 'marker-1', name: 'Cascada', location: 'meadow' });
    assert.deepEqual(
        rules.getPocketMap('meadow', state.mapMarkers).areas.find((area) => area.id === 'meadow').markers,
        [result.marker]
    );
    assert.deepEqual(
        rules.getPocketMap('meadow', state.mapMarkers).areas.find((area) => area.id === 'forest').markers,
        []
    );
});

test('los marcadores del mapa rechazan nombres o zonas inválidas y el cuarto marcador', () => {
    const state = newState();

    assert.equal(rules.addMapMarker(state, { name: '   ', location: 'farm' }).code, 'invalid-name');
    assert.equal(rules.addMapMarker(state, { name: 'Casa', location: 'house' }).code, 'invalid-location');
    for (let index = 0; index < rules.MAX_MAP_MARKERS; index += 1) {
        assert.equal(rules.addMapMarker(state, { name: `Lugar ${index + 1}`, location: 'farm' }).ok, true);
    }

    assert.equal(rules.addMapMarker(state, { name: 'Otro lugar', location: 'forest' }).code, 'limit-reached');
    assert.equal(state.mapMarkers.length, rules.MAX_MAP_MARKERS);
});

test('los marcadores del mapa se pueden renombrar, mover y quitar', () => {
    const state = newState();
    const { marker } = rules.addMapMarker(state, { name: 'Viejo puente', location: 'meadow' });

    const updated = rules.updateMapMarker(state, marker.id, { name: 'Puente', location: 'forest' });

    assert.equal(updated.ok, true);
    assert.deepEqual(updated.marker, { id: marker.id, name: 'Puente', location: 'forest' });
    assert.deepEqual(
        rules.getPocketMap('farm', state.mapMarkers).areas.find((area) => area.id === 'forest').markers,
        [updated.marker]
    );
    assert.equal(rules.updateMapMarker(state, marker.id, { location: 'house' }).code, 'invalid-location');
    assert.equal(rules.removeMapMarker(state, marker.id).code, 'removed');
    assert.equal(rules.removeMapMarker(state, marker.id).code, 'invalid-marker');
    assert.deepEqual(state.mapMarkers, []);
});

test('los marcadores del mapa se normalizan y sobreviven al guardar y cargar', () => {
    const state = newState();
    state.mapMarkers = [
        { id: 'marker-1', name: ' Cascada ', location: 'meadow' },
        { id: 'marker-1', name: 'Duplicado', location: 'farm' },
        { id: 'marker-2', name: '   ', location: 'forest' },
        { id: 'marker-3', name: 'Interior', location: 'house' },
        { id: 'marker-4', name: 'Pueblo', location: 'village' },
        { id: 'marker-5', name: 'Bosque', location: 'forest' },
        { id: 'marker-6', name: 'Mirador', location: 'lookout' }
    ];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.mapMarkers, [
        { id: 'marker-1', name: 'Cascada', location: 'meadow' },
        { id: 'marker-4', name: 'Pueblo', location: 'village' },
        { id: 'marker-5', name: 'Bosque', location: 'forest' }
    ]);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).mapMarkers, []);
});

test('la carta celeste solo muestra hallazgos y consultar no cambia el reloj', () => {
    const state = newState();
    const constellation = rules.CONSTELLATION_DEFINITIONS[1];
    state.day = 8;
    state.hour = 19.5;
    state.observedConstellations = [constellation.id, 'constelacion-inexistente', constellation.id];

    const chart = rules.getCelestialChart(state);

    assert.deepEqual(chart, [{
        id: constellation.id,
        name: constellation.name,
        seasonIds: ['verano', 'otono'],
        seasonNames: ['Verano', 'Otoño'],
        fromHour: 20,
        untilHour: 21,
        pattern: [[360, 77], [382, 98], [408, 76], [431, 102]]
    }]);
    assert.equal(state.day, 8);
    assert.equal(state.hour, 19.5);
    assert.deepEqual(state.observedConstellations,
        [constellation.id, 'constelacion-inexistente', constellation.id]);
});

test('la carta celeste solo está disponible junto al telescopio y pausa el reloj', () => {
    assert.match(htmlSource, /id="celestial-chart-open"[^>]*hidden/);
    assert.match(htmlSource, /id="celestial-chart-panel"/);
    assert.match(gameSource, /function openCelestialChart\(\)/);
    assert.match(gameSource, /celestialChartOpen \|\| daySummaryOpen/);
});

test('el tablón del Mirador permite abrir el cuaderno de luciérnagas desde la zona', () => {
    const state = newState();
    state.location = 'lookout';
    state.player = { x: 568, y: 288 };

    assert.deepEqual(rules.getLookoutInteractionTarget(state), { type: 'lookout-notebook' });
    assert.match(gameSource, /target\.type === 'lookout-notebook'\) \{\s*openFireflyGuide\(\);/);
    assert.match(htmlSource, /id="firefly-guide-panel"/);
    assert.match(gameSource, /celestialChartOpenButton\.hidden = state\.location !== 'lookout'/);
});

test('el observatorio del Mirador solo responde en la zona y a distancia razonable', () => {
    const state = newState();
    state.location = 'lookout';
    state.player = { x: 144, y: 80 };

    assert.deepEqual(rules.getLookoutInteractionTarget(state), { type: 'lookout-observatory' });
    assert.match(gameSource, /target\.type === 'lookout-observatory'\) \{\s*openWeatherJournal\(\);/);
    assert.match(gameSource, /if \(state\.location !== 'lookout' \|\| celestialChartOpen/);
    state.player = { x: 400, y: 320 };
    assert.equal(rules.getLookoutInteractionTarget(state), null);
    state.location = 'farm';
    state.player = { x: 144, y: 80 };
    assert.equal(rules.getLookoutInteractionTarget(state), null);
});

test('los bloqueadores del Mirador respetan las estructuras protegidas y dejan libre la llegada', () => {
    const blockers = rules.LOOKOUT_BLOCKERS;
    const rectanglesOverlap = (first, second) => first.x < second.x + second.w &&
        first.x + first.w > second.x && first.y < second.y + second.h && first.y + first.h > second.y;

    for (const rect of [
        { x: 96, y: 64, w: 128, h: 80 },
        { x: 560, y: 256, w: 48, h: 32 },
        { x: 600, y: 320, w: 56, h: 32 }
    ]) {
        assert.ok(blockers.some((blocker) => JSON.stringify(blocker) === JSON.stringify(rect)));
    }
    assert.equal(blockers.some((blocker) => rectanglesOverlap(blocker, { x: 363, y: 190, w: 42, h: 40 })), false);
    assert.equal(blockers.some((blocker) => rectanglesOverlap(blocker, { x: 368, y: 208, w: 32, h: 32 })), false);
    assert.equal(rules.isPlayerBlockedBy(720, 380, blockers), false);
});

test('los faroles del Mirador ofrecen el descanso existente desde fuera del bloqueador', () => {
    const state = newState();
    const spot = rules.REST_SPOTS.find((candidate) => candidate.id === 'faroles-mirador');
    state.location = 'lookout';
    state.player = { x: 612, y: 344 };

    assert.equal(rules.findNearbyRestSpot(state), spot);
    assert.equal(rules.restAtSpot(state, spot.id, cropsById, evolutions).ok, true);
});

test('las constelaciones solo se observan en su horario y una vez cada una', () => {
    const state = newState();
    state.location = 'lookout';
    state.player = { x: rules.CONSTELLATION_VIEWPOINT.x - 16, y: rules.CONSTELLATION_VIEWPOINT.y - 24 };
    const [seed, river, fox] = rules.CONSTELLATION_DEFINITIONS;

    state.hour = 18.99;
    assert.equal(rules.observeConstellation(state, seed.id).code, 'not-visible');
    state.hour = seed.fromHour;
    assert.equal(rules.observeConstellation(state, river.id).code, 'not-visible');
    assert.equal(rules.observeConstellation(state, seed.id).code, 'observed');
    assert.equal(rules.observeConstellation(state, seed.id).code, 'already-observed');

    state.day = 8;
    state.hour = river.fromHour;
    assert.equal(rules.observeConstellation(state, river.id).code, 'observed');
    state.day = 15;
    state.hour = fox.fromHour;
    assert.equal(rules.observeConstellation(state, fox.id).code, 'observed');
    assert.deepEqual(state.observedConstellations, [seed.id, river.id, fox.id]);
    assert.equal(rules.getVisibleConstellation({ ...state, day: 22, hour: seed.fromHour }), null);
    assert.equal(rules.observeConstellation({ ...state, day: 22, hour: seed.fromHour }, seed.id).code, 'not-visible');
});

test('observar constelaciones requiere estar en el mirador y cerca del telescopio', () => {
    const state = newState();
    const constellation = rules.CONSTELLATION_DEFINITIONS[0];
    state.hour = constellation.fromHour;
    state.player = { x: rules.CONSTELLATION_VIEWPOINT.x - 16, y: rules.CONSTELLATION_VIEWPOINT.y - 24 };

    assert.equal(rules.observeConstellation(state, constellation.id).code, 'wrong-location');
    state.location = 'lookout';
    state.player.x = 100;
    assert.equal(rules.observeConstellation(state, constellation.id).code, 'too-far');
    assert.equal(rules.observeConstellation(state, 'constelacion-inexistente').code, 'invalid-constellation');
});

test('el progreso de observación se normaliza, elimina duplicados y persiste', () => {
    const state = newState();
    const [first, second] = rules.CONSTELLATION_DEFINITIONS;
    state.observedConstellations = [first.id, second.id, first.id, 'constelacion-inexistente'];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.observedConstellations, [first.id, second.id]);
    assert.deepEqual(rules.getCelestialChart(restored).map((item) => item.id), [first.id, second.id]);
    assert.deepEqual(
        rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).observedConstellations,
        []
    );
});

test('la guía del bosque tiene diálogo y el sendero de entrada no está bloqueado', () => {
    const state = newState();
    const guide = rules.NPC_LAYOUT.find((npc) => npc.id === 'guia_bosque');
    assert.ok(guide);
    assert.deepEqual([7, 13, 20].map((hour) => {
        const npc = rules.getNpcLayout(hour).find((item) => item.id === guide.id);
        return npc && npc.location;
    }), ['forest', 'forest', 'forest']);
    assert.match(rules.selectDialogue(rules.FOREST_GUIDE, state).lines[0].text.es, /guía del bosque/i);

    for (const [x, y] of [[48, 150], [352, 150], [352, 232], [400, 260], [544, 250], [680, 150]]) {
        assert.equal(rules.isPlayerBlockedBy(x, y, rules.FOREST_BLOCKERS), false, `sendero en ${x},${y}`);
    }
    const tree = rules.FOREST_BLOCKERS[0];
    assert.equal(rules.isPlayerBlockedBy(tree.x - 8, tree.y - 22, rules.FOREST_BLOCKERS), true);
});

test('las partidas antiguas mantienen sus parcelas y añaden las del prado vacías', () => {
    const state = newState();
    const oldSave = { ...state, plots: state.plots.slice(0, rules.PLOT_POSITIONS.length) };

    const restored = rules.normalizeState(oldSave, catalog.crops, evolutions, dialogues);

    assert.equal(restored.plots.length, rules.ALL_PLOT_POSITIONS.length);
    assert.ok(restored.plots.slice(rules.PLOT_POSITIONS.length).every((plot) => plot.cropId === null));
});

test('entregar un encargo consume solo lo pedido, paga la recompensa y lo completa', () => {
    const state = rules.createInitialState(catalog.crops);
    const order = state.dailyOrders.orders[0];
    const crop = cropsById[order.cropId];
    const startingCoins = state.coins;
    state.inventory[crop.product.id] = order.quantity + 1;

    const result = rules.deliverOrder(state, order.id, cropsById);

    assert.equal(result.ok, true);
    assert.equal(result.code, 'delivered');
    assert.equal(state.inventory[crop.product.id], 1);
    assert.equal(state.coins, startingCoins + order.reward);
    assert.equal(order.status, 'completed');
});

test('un encargo insuficiente, desconocido o ya completado no entrega productos dos veces', () => {
    const state = rules.createInitialState(catalog.crops);
    const order = state.dailyOrders.orders[0];
    const crop = cropsById[order.cropId];
    const startingCoins = state.coins;

    assert.equal(rules.deliverOrder(state, order.id, cropsById).code, 'not-enough-items');
    assert.equal(rules.deliverOrder(state, 'pedido-inexistente', cropsById).code, 'invalid-order');
    assert.equal(state.coins, startingCoins);

    state.inventory[crop.product.id] = order.quantity;
    assert.equal(rules.deliverOrder(state, order.id, cropsById).ok, true);
    assert.equal(rules.deliverOrder(state, order.id, cropsById).code, 'already-completed');
    assert.equal(state.inventory[crop.product.id], 0);
    assert.equal(state.coins, startingCoins + order.reward);
});

test('los guardados validan encargos y no permiten entregar pedidos de días anteriores', () => {
    const state = rules.createInitialState(catalog.crops);
    const original = { ...state.dailyOrders.orders[0] };
    state.dailyOrders.orders[0].status = 'completed';
    state.dailyOrders.orders[0].cropId = 'desconocido';
    state.dailyOrders.orders[0].quantity = 0;
    state.dailyOrders.orders[0].reward = 99999;

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.dailyOrders.orders[0], { ...original, status: 'completed' });
    restored.day += 1;
    restored.inventory[cropsById[original.cropId].product.id] = original.quantity;
    const previousDay = restored.dailyOrders.orders[0];
    const startingCoins = restored.coins;

    assert.equal(rules.deliverOrder(restored, previousDay.id, cropsById).code, 'expired');
    assert.equal(restored.coins, startingCoins);
});

test('los encargos se renuevan al amanecer y reinician su estado', () => {
    const state = rules.createInitialState(catalog.crops);
    const completedOrder = state.dailyOrders.orders[0];
    state.inventory[cropsById[completedOrder.cropId].product.id] = completedOrder.quantity;
    rules.deliverOrder(state, completedOrder.id, cropsById);
    state.hour = 23;

    rules.advanceHours(state, 1, cropsById, evolutions);

    assert.equal(state.day, 2);
    assert.equal(state.dailyOrders.day, 2);
    assert.ok(state.dailyOrders.orders.every((order) => order.status === 'active'));
    assert.notDeepEqual(state.dailyOrders, { day: 1, orders: [completedOrder] });
});

test('las ampliaciones cuestan monedas y materiales y habilitan sus parcelas por etapas', () => {
    const state = newState();
    const [first, second] = rules.FARM_EXPANSION_DEFINITIONS;

    assert.equal(rules.buyFarmExpansion(state, second.id).code, 'locked');
    assert.equal(rules.buyFarmExpansion(state, first.id).code, 'not-enough-coins');
    state.coins = first.cost;
    assert.equal(rules.buyFarmExpansion(state, first.id).code, 'not-enough-materials');
    assert.equal(state.coins, first.cost);
    state.inventory.bayas_silvestres = first.materials.bayas_silvestres;
    state.inventory.hierba_aromatica = first.materials.hierba_aromatica;
    assert.equal(rules.buyFarmExpansion(state, first.id).ok, true);
    assert.equal(state.coins, 0);
    assert.equal(state.inventory.bayas_silvestres, 0);
    assert.equal(state.farmExpansionLevel, 1);
    assert.equal(rules.isFarmPlotUnlocked(state, 20), true);
    assert.equal(rules.isFarmPlotUnlocked(state, 24), false);
    assert.equal(rules.plantSeed(state, 20, 'lechuga', cropsById).ok, true);
    assert.equal(rules.plantSeed(state, 24, 'lechuga', cropsById).code, 'locked');
    assert.equal(rules.buyFarmExpansion(state, first.id).code, 'already-owned');
    assert.equal(rules.buyFarmExpansion(state, second.id).code, 'not-enough-coins');

    state.coins = second.cost;
    for (const [itemId, quantity] of Object.entries(second.materials)) {
        state.inventory[itemId] = quantity;
    }
    assert.equal(rules.buyFarmExpansion(state, second.id).ok, true);
    assert.equal(state.farmExpansionLevel, 2);
    assert.equal(rules.isFarmPlotUnlocked(state, 27), true);
});

test('la expansión y sus cultivos se conservan al cargar, y las parcelas cerradas se normalizan', () => {
    const state = rules.createInitialState(catalog.crops);
    state.farmExpansionLevel = 1;
    state.plots[20] = {
        cropId: 'lechuga',
        name: '',
        labelColor: '',
        weed: false,
        growthHours: 3,
        wateredDay: state.day,
        wateringStreak: 0,
        lastWateredDay: state.day,
        rotationHistory: [],
        rotationYieldRemainder: 0
    };
    state.plots[24] = { cropId: 'lechuga', growthHours: 3, wateredDay: state.day };

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.equal(restored.farmExpansionLevel, 1);
    assert.deepEqual(restored.plots[20], state.plots[20]);
    assert.deepEqual(restored.plots[24], {
        cropId: null,
        name: '',
        labelColor: '',
        weed: false,
        growthHours: 0,
        wateredDay: -1,
        wateringStreak: 0,
        lastWateredDay: -1,
        rotationHistory: [],
        rotationYieldRemainder: 0
    });
    assert.equal(rules.normalizeState({ ...state, farmExpansionLevel: -1 }, catalog.crops, evolutions, dialogues).farmExpansionLevel, 0);
    assert.equal(rules.normalizeState({ ...state, farmExpansionLevel: 99 }, catalog.crops, evolutions, dialogues).farmExpansionLevel, 2);
});

test('comprar una ampliación conserva y reubica adornos antiguos fuera de sus parcelas', () => {
    const state = newState();
    const expansion = rules.FARM_EXPANSION_DEFINITIONS[0];
    state.coins = expansion.cost;
    state.inventory.bayas_silvestres = expansion.materials.bayas_silvestres;
    state.inventory.hierba_aromatica = expansion.materials.hierba_aromatica;
    assert.equal(rules.isDecorationPositionAvailable(state, { x: 480, y: 192 }), true);
    state.decorations = [{ id: 'arbusto', x: 480, y: 192 }];

    const result = rules.buyFarmExpansion(state, expansion.id);

    assert.equal(result.ok, true);
    assert.equal(result.relocatedDecorationCount, 1);
    assert.equal(state.decorations.length, 1);
    const decoration = state.decorations[0];
    assert.notDeepEqual({ x: decoration.x, y: decoration.y }, { x: 480, y: 192 });
    const decorationBounds = { ...decoration, w: 32, h: 32 };
    const plots = rules.FARM_EXPANSION_PLOT_POSITIONS
        .filter((position) => position.expansionLevel === expansion.level)
        .map((position) => ({ ...position, w: 34, h: 34 }));
    assert.ok(plots.every((plot) => !(
        decorationBounds.x < plot.x + plot.w && decorationBounds.x + decorationBounds.w > plot.x &&
        decorationBounds.y < plot.y + plot.h && decorationBounds.y + decorationBounds.h > plot.y
    )));
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.decorations, state.decorations);
});

test('las parcelas ampliadas quedan dentro del mapa y libres de obstáculos y vecinos', () => {
    const overlaps = (left, right) => left.x < right.x + right.w && left.x + left.w > right.x &&
        left.y < right.y + right.h && left.y + left.h > right.y;
    const obstacles = rules.FARM_STATIC_BLOCKERS.concat(
        rules.FARM_STATIC_DECORATIONS.map((decoration) => ({ ...decoration, w: 32, h: 32 }))
    );

    assert.equal(rules.FARM_EXPANSION_PLOT_POSITIONS.length, 8);
    for (const position of rules.FARM_EXPANSION_PLOT_POSITIONS) {
        const plot = { ...position, w: 34, h: 34 };
        assert.ok(plot.x >= 0 && plot.y >= 0 && plot.x + plot.w <= rules.WORLD.width && plot.y + plot.h <= rules.WORLD.height);
        assert.ok(obstacles.every((obstacle) => !overlaps(plot, obstacle)), `parcela en ${plot.x},${plot.y} solapa un obstáculo`);
        for (const hour of [6, 12, 18]) {
            const farmNpcs = rules.getNpcLayout(hour).filter((npc) => npc.location === 'farm');
            assert.ok(farmNpcs.every((npc) => !overlaps(plot, { x: npc.x, y: npc.y, w: 32, h: 32 })),
                `parcela en ${plot.x},${plot.y} solapa un vecino a las ${hour}h`);
        }
    }
    const state = newState();
    assert.equal(rules.isDecorationPositionAvailable(state, { x: 480, y: 192 }), true);
    state.farmExpansionLevel = 1;
    assert.equal(rules.isDecorationPositionAvailable(state, { x: 480, y: 192 }), false);
});

test('la colaboración vecinal construye el invernadero una sola vez y se guarda', () => {
    const state = rules.createInitialState(catalog.crops);

    assert.equal(rules.GREENHOUSE_PLOT_POSITIONS.length, 4);
    assert.ok(rules.GREENHOUSE_CONTRIBUTORS.every((id) => rules.NPC_LAYOUT.some((npc) => npc.id === id)));
    assert.ok(!state.dailyOrders.orders.some((order) => rules.GREENHOUSE_CROP_IDS.includes(order.cropId)));
    assert.equal(rules.getGreenhouseProgress(state).built, false);
    assert.equal(rules.travelToLocation(state, 'greenhouse').code, 'locked');
    assert.equal(rules.contributeToGreenhouse(state, 'granjero').code, 'invalid-contributor');
    assert.equal(rules.contributeToGreenhouse(state, 'granjera').code, 'contributed');
    assert.equal(rules.contributeToGreenhouse(state, 'granjera').code, 'already-contributed');
    assert.equal(rules.getGreenhouseProgress(state).contributions, 1);
    assert.equal(rules.contributeToGreenhouse(state, 'alcalde').code, 'contributed');
    assert.equal(state.greenhouseBuilt, false);
    assert.equal(rules.contributeToGreenhouse(state, 'herrera').code, 'built');
    assert.equal(state.greenhouseBuilt, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.greenhouseBuilt, true);
    assert.deepEqual(restored.greenhouseContributors, ['granjera', 'alcalde', 'herrera']);
});

test('el invernadero desbloquea parcelas persistentes y mantiene el ciclo normal de cultivo', () => {
    const state = rules.createInitialState(catalog.crops);
    const greenhousePlotIndex = rules.ALL_PLOT_POSITIONS.findIndex((position) => position.location === 'greenhouse');
    const crop = cropsById.fresa_invernal;

    assert.ok(greenhousePlotIndex >= 0);
    assert.equal(rules.isFarmPlotUnlocked(state, greenhousePlotIndex), false);
    assert.equal(rules.plantSeed(state, greenhousePlotIndex, crop.id, cropsById).code, 'locked');
    assert.equal(rules.buySeed(state, crop, 1).code, 'greenhouse-locked');

    for (const npcId of rules.GREENHOUSE_CONTRIBUTORS) {
        rules.contributeToGreenhouse(state, npcId);
    }
    assert.equal(rules.isFarmPlotUnlocked(state, greenhousePlotIndex), true);
    assert.equal(rules.travelToLocation(state, 'greenhouse').ok, true);
    assert.equal(rules.buySeed(state, crop, 1).ok, true);
    assert.equal(rules.selectSeed(state, crop.id, cropsById).ok, true);
    assert.equal(rules.plantSeed(state, greenhousePlotIndex, crop.id, cropsById).ok, true);
    assert.equal(rules.waterPlot(state, greenhousePlotIndex, cropsById).ok, true);
    rules.advanceHours(state, 8, cropsById, evolutions);
    assert.equal(state.plots[greenhousePlotIndex].growthHours, 8);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.location, 'greenhouse');
    assert.deepEqual(restored.plots[greenhousePlotIndex], state.plots[greenhousePlotIndex]);
    assert.equal(rules.travelToLocation(restored, 'farm').ok, true);
});

test('las variedades del invernadero no se compran ni plantan fuera del recinto', () => {
    const state = rules.createInitialState(catalog.crops);
    const greenhousePlotIndex = rules.ALL_PLOT_POSITIONS.findIndex((position) => position.location === 'greenhouse');
    const crop = cropsById.uva_cristalina;
    state.inventory[crop.seed.id] = 1;

    assert.equal(rules.selectSeed(state, crop.id, cropsById).code, 'greenhouse-only');
    for (const npcId of rules.GREENHOUSE_CONTRIBUTORS) {
        rules.contributeToGreenhouse(state, npcId);
    }
    assert.equal(rules.plantSeed(state, 0, crop.id, cropsById).code, 'greenhouse-only');
    assert.equal(state.inventory[crop.seed.id], 1);

    const invalidLegacySave = {
        ...state,
        greenhouseBuilt: false,
        greenhouseContributors: [],
        location: 'greenhouse',
        selectedSeed: crop.id,
        plots: state.plots.map((plot, index) => index === greenhousePlotIndex || index === 0
            ? { cropId: crop.id, growthHours: 4, wateredDay: 1 }
            : plot)
    };
    const restored = rules.normalizeState(invalidLegacySave, catalog.crops, evolutions, dialogues);
    assert.equal(restored.greenhouseBuilt, false);
    assert.equal(restored.location, 'farm');
    assert.equal(restored.plots[greenhousePlotIndex].cropId, null);
    assert.equal(restored.plots[0].cropId, null);
    assert.equal(restored.selectedSeed, 'lechuga');
});

test('la mejora de regadera cuesta monedas, se compra una sola vez y se conserva al cargar', () => {
    const state = rules.createInitialState(catalog.crops);
    const cost = rules.UPGRADE_DEFINITIONS.wateringCan.cost;

    assert.equal(rules.buyUpgrade(state, 'wateringCan').code, 'not-enough-coins');
    state.coins = cost;
    assert.equal(rules.buyUpgrade(state, 'wateringCan').ok, true);
    assert.equal(state.coins, 0);
    assert.equal(state.upgrades.wateringCan, true);
    assert.equal(rules.buyUpgrade(state, 'wateringCan').code, 'already-owned');

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.upgrades.wateringCan, true);
    const invalidUpgrade = rules.normalizeState({ ...state, upgrades: { wateringCan: 'true' } }, catalog.crops, evolutions, dialogues);
    assert.equal(invalidUpgrade.upgrades.wateringCan, false);
});

test('la regadera mejorada moja cultivos contiguos sin alterar los ya regados ni los listos', () => {
    const state = rules.createInitialState(catalog.crops);
    state.upgrades.wateringCan = true;
    state.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    state.plots[1] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    state.plots[4] = { cropId: 'lechuga', growthHours: 0, wateredDay: state.day };
    state.plots[2] = { cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours, wateredDay: -1 };
    state.plots[5] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };

    const result = rules.waterPlot(state, 0, cropsById);

    assert.equal(result.ok, true);
    assert.equal(result.wateredCount, 2);
    assert.equal(state.plots[0].wateredDay, state.day);
    assert.equal(state.plots[1].wateredDay, state.day);
    assert.equal(state.plots[4].wateredDay, state.day);
    assert.equal(state.plots[2].wateredDay, -1);
    assert.equal(state.plots[5].wateredDay, -1);
});

test('la herrería valida y consume minerales al mejorar cada herramienta una sola vez', () => {
    const state = newState();
    placeAtSmithy(state);

    assert.equal(rules.upgradeTool(state, 'pickaxe').code, 'not-enough-materials');
    assert.equal(state.inventory.mineral_cobre, 0);
    state.inventory.mineral_cobre = 2;
    state.inventory.mineral_hierro = 1;
    state.miningToolUsesDay = state.day;
    state.miningToolUsesRemaining = 1;

    const pickaxe = rules.upgradeTool(state, 'pickaxe');
    assert.equal(pickaxe.ok, true);
    assert.equal(pickaxe.effect, '5 usos de pico al día.');
    assert.equal(state.inventory.mineral_cobre, 0);
    assert.equal(rules.getMiningToolLimit(state), 5);
    assert.equal(rules.getMiningToolUsesRemaining(state), 3);
    assert.equal(rules.upgradeTool(state, 'pickaxe').code, 'already-owned');

    state.inventory.mineral_cobre = 1;
    assert.equal(rules.upgradeTool(state, 'hoe').ok, true);
    assert.equal(rules.getHoeInteractionRange(state), 60);
    assert.equal(state.inventory.mineral_cobre, 0);
    assert.equal(rules.upgradeTool(state, 'wateringCan').code, 'not-enough-materials');
    assert.equal(state.inventory.mineral_hierro, 1);
    state.inventory.mineral_cobre = 1;
    assert.equal(rules.upgradeTool(state, 'wateringCan').ok, true);
    assert.equal(state.inventory.mineral_cobre, 0);
    assert.equal(state.inventory.mineral_hierro, 0);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.toolUpgrades, { pickaxe: 1, hoe: 1, wateringCan: 1 });
    assert.equal(rules.getMiningToolLimit(restored), 5);
    assert.equal(rules.getHoeInteractionRange(restored), 60);
    assert.equal(rules.upgradeTool(restored, 'wateringCan').code, 'already-owned');

    const sanitized = rules.normalizeState({
        ...restored,
        toolUpgrades: { pickaxe: 7, hoe: -1, wateringCan: '1' },
        miningToolUsesRemaining: 99
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(sanitized.toolUpgrades, { pickaxe: 1, hoe: 0, wateringCan: 0 });
    assert.equal(rules.getMiningToolUsesRemaining(sanitized), 5);
});

test('el uso de herramientas mejoradas reduce la durabilidad y bloquea la acción al agotarse', () => {
    const state = newState();
    placeAtSmithy(state);
    state.inventory.mineral_cobre = 5;
    state.inventory.mineral_hierro = 1;
    for (const toolId of ['pickaxe', 'hoe', 'wateringCan']) {
        assert.equal(rules.upgradeTool(state, toolId).ok, true);
        assert.equal(rules.getToolDurability(state, toolId), rules.TOOL_DURABILITY_MAX);
    }

    state.location = 'farm';
    state.inventory.semilla_lechuga = 2;
    state.toolDurability.hoe = 1;
    assert.equal(rules.plantSeed(state, 0, 'lechuga', cropsById).ok, true);
    assert.equal(rules.getToolDurability(state, 'hoe'), 0);
    const seedsBeforeFailedPlant = state.inventory.semilla_lechuga;
    assert.equal(rules.plantSeed(state, 1, 'lechuga', cropsById).code, 'tool-broken');
    assert.equal(state.inventory.semilla_lechuga, seedsBeforeFailedPlant);

    state.plots[2].weed = true;
    assert.equal(rules.removeWeed(state, 2, cropsById).code, 'tool-broken');
    assert.equal(state.plots[2].weed, true);

    state.plots[3] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    state.toolDurability.wateringCan = 1;
    assert.equal(rules.waterPlot(state, 3, cropsById).ok, true);
    assert.equal(rules.getToolDurability(state, 'wateringCan'), 0);
    state.plots[4] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    assert.equal(rules.waterPlot(state, 4, cropsById).code, 'tool-broken');
    assert.equal(state.plots[4].wateredDay, -1);

    state.location = 'meadow';
    const vein = rules.MINERAL_VEIN_DEFINITIONS[0];
    state.player = { x: vein.x - 16, y: vein.y - 24 };
    state.toolDurability.pickaxe = 1;
    assert.equal(rules.mineMineral(state, vein.id).ok, true);
    assert.equal(rules.getToolDurability(state, 'pickaxe'), 0);
    state.mineralVeinReadyDays[vein.id] = state.day;
    const mineralCount = state.inventory[vein.mineralId];
    const remainingUses = rules.getMiningToolUsesRemaining(state);
    assert.equal(rules.mineMineral(state, vein.id).code, 'tool-broken');
    assert.equal(state.inventory[vein.mineralId], mineralCount);
    assert.equal(rules.getMiningToolUsesRemaining(state), remainingUses);
});

test('la herrería repara herramientas mejoradas con materiales y guarda su durabilidad', () => {
    const state = newState();
    placeAtSmithy(state);
    state.inventory.mineral_cobre = 2;
    assert.equal(rules.upgradeTool(state, 'pickaxe').ok, true);
    state.toolDurability.pickaxe = 0;

    assert.equal(rules.repairTool(state, 'pickaxe').code, 'not-enough-materials');
    assert.equal(rules.getToolDurability(state, 'pickaxe'), 0);
    state.inventory.mineral_cobre = 1;
    state.player.x += 200;
    assert.equal(rules.repairTool(state, 'pickaxe').code, 'too-far');
    assert.equal(state.inventory.mineral_cobre, 1);
    placeAtSmithy(state);

    const repaired = rules.repairTool(state, 'pickaxe');
    assert.equal(repaired.ok, true);
    assert.equal(state.inventory.mineral_cobre, 0);
    assert.equal(rules.getToolDurability(state, 'pickaxe'), rules.TOOL_DURABILITY_MAX);
    assert.equal(rules.repairTool(state, 'pickaxe').code, 'full-durability');

    state.toolDurability.pickaxe = 4;
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getToolDurability(restored, 'pickaxe'), 4);
    const legacy = rules.normalizeState({ ...state, toolDurability: undefined }, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getToolDurability(legacy, 'pickaxe'), rules.TOOL_DURABILITY_MAX);
    const invalid = rules.normalizeState({ ...state, toolDurability: { pickaxe: 99 } }, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getToolDurability(invalid, 'pickaxe'), rules.TOOL_DURABILITY_MAX);
});

test('la herrería exige estar en Villa Semilla y en la puerta del taller', () => {
    const state = newState();
    state.inventory.mineral_cobre = 2;
    assert.equal(rules.upgradeTool(state, 'pickaxe').code, 'wrong-location');

    state.location = 'village';
    state.player = { x: 300, y: 200 };
    assert.equal(rules.upgradeTool(state, 'pickaxe').code, 'too-far');
    assert.equal(state.inventory.mineral_cobre, 2);
    placeAtSmithy(state);
    assert.equal(rules.upgradeTool(state, 'unknown').code, 'invalid-tool');
    assert.equal(state.inventory.mineral_cobre, 2);
});

test('la regadera de la herrería riega el cuadro 3 por 3 y el pico conserva su límite nuevo', () => {
    const state = newState();
    placeAtSmithy(state);
    state.inventory.mineral_cobre = 4;
    state.inventory.mineral_hierro = 1;
    assert.equal(rules.upgradeTool(state, 'wateringCan').ok, true);
    assert.equal(rules.upgradeTool(state, 'pickaxe').ok, true);
    assert.equal(rules.upgradeTool(state, 'hoe').ok, true);
    state.location = 'farm';
    for (const index of [0, 1, 2, 4, 5, 6, 8, 9, 10]) {
        state.plots[index] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    }

    const watering = rules.waterPlot(state, 5, cropsById);
    assert.equal(watering.wateredCount, 9);
    assert.equal(rules.getMiningToolLimit(state), 5);
    state.miningToolUsesDay = state.day;
    state.miningToolUsesRemaining = 0;
    state.location = 'meadow';
    const vein = rules.MINERAL_VEIN_DEFINITIONS[0];
    state.player = { x: vein.x - 16, y: vein.y - 24 };
    assert.equal(rules.mineMineral(state, vein.id).code, 'no-tool-uses');

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getMiningToolLimit(restored), 5);
    assert.equal(rules.getHoeInteractionRange(restored), 60);
    const nextDay = rules.normalizeState({ ...restored, day: restored.day + 1 }, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getMiningToolUsesRemaining(nextDay), 5);
});

test('fabricar un aspersor consume barro y cobre de la mochila', () => {
    const state = rules.createInitialState(catalog.crops);
    const barro = rules.WILD_RESOURCE_DEFINITIONS.find((resource) => resource.id === 'barro');
    state.location = 'meadow';
    state.player = { x: barro.x - 16, y: barro.y - 24 };
    assert.equal(rules.gatherWildResource(state, 'barro').ok, true);
    assert.equal(state.inventory.barro, 1);
    state.inventory.mineral_cobre = 1;

    const insufficient = rules.craftSprinkler(state);
    assert.equal(insufficient.code, 'not-enough-materials');
    assert.equal(state.inventory.barro, 1);
    assert.equal(state.inventory.mineral_cobre, 1);

    state.inventory.barro = 2;
    const crafted = rules.craftSprinkler(state);
    assert.equal(crafted.ok, true);
    assert.equal(state.inventory.barro, 0);
    assert.equal(state.inventory.mineral_cobre, 0);
    assert.equal(state.inventory.aspersor_barro, 1);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.inventory.aspersor_barro, 1);
    assert.equal(restored.inventory.barro, 0);
});

test('la vista previa del aspersor marca solo parcelas cardinales válidas y desbloqueadas', () => {
    const state = rules.createInitialState(catalog.crops);
    state.inventory.aspersor_barro = 1;
    const plotIndex = 5;
    const position = rules.ALL_PLOT_POSITIONS[plotIndex];
    state.player = { x: position.x, y: position.y - 8 };
    const unchanged = JSON.stringify({ inventory: state.inventory, plots: state.plots, sprinklers: state.sprinklers });

    assert.deepEqual(rules.getSprinklerPlacementPreviewPlotIndices(state, plotIndex), [1, 4, 6, 9]);
    assert.equal(JSON.stringify({ inventory: state.inventory, plots: state.plots, sprinklers: state.sprinklers }), unchanged);

    const expansionPlotIndex = 20;
    const expansionPosition = rules.ALL_PLOT_POSITIONS[expansionPlotIndex];
    state.player = { x: expansionPosition.x, y: expansionPosition.y - 8 };
    assert.deepEqual(rules.getSprinklerPlacementPreviewPlotIndices(state, expansionPlotIndex), []);
    state.farmExpansionLevel = 1;
    assert.deepEqual(rules.getSprinklerPlacementPreviewPlotIndices(state, expansionPlotIndex), [21, 22]);

    state.plots[expansionPlotIndex].weed = true;
    assert.deepEqual(rules.getSprinklerPlacementPreviewPlotIndices(state, expansionPlotIndex), []);
    state.plots[expansionPlotIndex].weed = false;
    state.sprinklers = [{ plotIndex: expansionPlotIndex }];
    assert.deepEqual(rules.getSprinklerPlacementPreviewPlotIndices(state, expansionPlotIndex), []);
    state.sprinklers = [];
    state.player.x += 60;
    assert.deepEqual(rules.getSprinklerPlacementPreviewPlotIndices(state, expansionPlotIndex), []);
    state.player.x -= 60;
    state.inventory.aspersor_barro = 0;
    assert.deepEqual(rules.getSprinklerPlacementPreviewPlotIndices(state, expansionPlotIndex), []);
});

test('colocar aspersores exige una parcela vacía de la granja y se conserva al cargar', () => {
    const state = rules.createInitialState(catalog.crops);
    const plotIndex = 5;
    const position = rules.ALL_PLOT_POSITIONS[plotIndex];
    state.inventory.aspersor_barro = 1;
    state.player = { x: position.x, y: position.y - 8 };

    state.location = 'meadow';
    assert.equal(rules.placeSprinkler(state, plotIndex).code, 'wrong-location');
    assert.equal(state.inventory.aspersor_barro, 1);

    state.location = 'farm';
    state.plots[plotIndex].cropId = 'lechuga';
    assert.equal(rules.placeSprinkler(state, plotIndex).code, 'occupied');
    assert.equal(state.inventory.aspersor_barro, 1);
    state.plots[plotIndex].cropId = null;
    state.plots[plotIndex].weed = true;
    assert.equal(rules.placeSprinkler(state, plotIndex).code, 'weeds');
    assert.equal(state.inventory.aspersor_barro, 1);
    state.plots[plotIndex].weed = false;

    const lockedIndex = rules.ALL_PLOT_POSITIONS.findIndex((plot) => plot.expansionLevel === 1);
    const lockedPosition = rules.ALL_PLOT_POSITIONS[lockedIndex];
    state.player = { x: lockedPosition.x, y: lockedPosition.y - 8 };
    assert.equal(rules.placeSprinkler(state, lockedIndex).code, 'locked');
    assert.equal(state.inventory.aspersor_barro, 1);

    state.player = { x: position.x, y: position.y - 8 };
    assert.equal(rules.placeSprinkler(state, plotIndex).ok, true);
    assert.equal(state.inventory.aspersor_barro, 0);
    assert.deepEqual(state.sprinklers, [{ plotIndex }]);
    assert.equal(rules.plantSeed(state, plotIndex, 'lechuga', cropsById).code, 'occupied');
    assert.equal(rules.placeSprinkler(state, plotIndex).code, 'already-placed');

    const restored = rules.normalizeState({
        ...state,
        sprinklers: [{ plotIndex }, { plotIndex }, { plotIndex: -1 }, { plotIndex: 999 }]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.sprinklers, [{ plotIndex }]);
});

test('el aspersor riega solo las cuatro parcelas cardinales al amanecer', () => {
    const state = rules.createInitialState(catalog.crops);
    const sprinklerPlotIndex = 5;
    const position = rules.ALL_PLOT_POSITIONS[sprinklerPlotIndex];
    state.inventory.aspersor_barro = 1;
    state.player = { x: position.x, y: position.y - 8 };
    assert.equal(rules.placeSprinkler(state, sprinklerPlotIndex).ok, true);

    for (const index of [1, 4, 6, 7]) {
        state.plots[index] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    }
    state.hour = 23.5;
    const events = rules.advanceHours(state, 0.5, cropsById, evolutions);

    assert.deepEqual(events[0], { type: 'new-day', day: 2 });
    for (const index of [1, 4, 6, 9]) {
        assert.equal(state.plots[index].wateredDay, 2, `parcela ${index} debe recibir agua`);
    }
    state.inventory.semilla_lechuga = 1;
    assert.equal(rules.plantSeed(state, 9, 'lechuga', cropsById).ok, true);
    assert.equal(state.plots[9].wateredDay, 2);
    assert.equal(state.plots[7].wateredDay, -1);
});

test('el depósito abastece los aspersores y detiene el riego cuando se queda vacío', () => {
    const state = newState();
    state.sprinklers = [{ plotIndex: 5 }];
    state.rainwaterTank = { built: true, water: 1, lastCollectedDay: null };
    for (const index of [1, 4, 6, 7]) {
        state.plots[index] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    }
    state.hour = 23.5;

    rules.advanceHours(state, 0.5, cropsById, evolutions);

    assert.equal(state.weather, 'sunny');
    assert.equal(state.rainwaterTank.water, 0);
    assert.equal(state.plots[1].wateredDay, state.day);
    assert.equal(state.plots[4].wateredDay, -1);
    assert.equal(state.plots[6].wateredDay, -1);
});

test('la etapa del cultivo sigue los umbrales del catálogo', () => {
    const crop = cropsById.lechuga;
    const plot = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };

    assert.equal(rules.getGrowthStage(plot, crop), 0);
    plot.growthHours = crop.growth.stage_hours[1];
    assert.equal(rules.getGrowthStage(plot, crop), 1);
    plot.growthHours = crop.growth.hours;
    assert.equal(rules.isReadyToHarvest(plot, crop), true);
});

test('el contador de cosechas listas incluye solo cultivos maduros en parcelas desbloqueadas de la granja', () => {
    const state = rules.createInitialState(catalog.crops);
    const farmIndices = rules.ALL_PLOT_POSITIONS
        .map((position, index) => ({ position, index }))
        .filter(({ position }) => position.location === 'farm')
        .map(({ index }) => index);
    const meadowIndex = rules.ALL_PLOT_POSITIONS.findIndex((position) => position.location === 'meadow');
    const lockedIndex = rules.ALL_PLOT_POSITIONS.findIndex((position) =>
        position.location === 'farm' && position.expansionLevel);

    state.plots[farmIndices[0]] = { cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours };
    state.plots[farmIndices[1]] = { cropId: 'zanahoria', growthHours: 0 };
    state.plots[meadowIndex] = { cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours };
    state.plots[lockedIndex] = { cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours };

    assert.equal(rules.getReadyFarmHarvestCount(state, cropsById), 1);

    state.plots[farmIndices[1]].growthHours = cropsById.zanahoria.growth.hours;
    assert.equal(rules.getReadyFarmHarvestCount(state, cropsById), 2);
});

test('el contador de parcelas por regar solo incluye cultivos activos y regables de la granja', () => {
    const state = rules.createInitialState(catalog.crops);
    const farmIndices = rules.ALL_PLOT_POSITIONS
        .map((position, index) => ({ position, index }))
        .filter(({ position }) => position.location === 'farm')
        .map(({ index }) => index);
    const meadowIndex = rules.ALL_PLOT_POSITIONS.findIndex((position) => position.location === 'meadow');
    const lockedIndex = rules.ALL_PLOT_POSITIONS.findIndex((position) =>
        position.location === 'farm' && position.expansionLevel);
    const outOfSeasonCrop = Object.values(cropsById).find((crop) =>
        !crop.fruitTree && !crop.greenhouseOnly && !rules.isCropInSeason(crop, state.day));
    const fruitTree = rules.FRUIT_TREE_DEFINITIONS[0];
    const allCropsById = { ...cropsById, [fruitTree.id]: fruitTree };

    assert.ok(outOfSeasonCrop);
    assert.ok(fruitTree);
    state.plots[farmIndices[0]] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    state.plots[farmIndices[1]] = { cropId: 'zanahoria', growthHours: 0, wateredDay: state.day };
    state.plots[farmIndices[2]] = {
        cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours, wateredDay: -1
    };
    state.plots[farmIndices[3]] = { cropId: outOfSeasonCrop.id, growthHours: 0, wateredDay: -1 };
    state.plots[farmIndices[4]] = { cropId: fruitTree.id, fruitTreeDays: 1, wateredDay: -1 };
    state.plots[meadowIndex] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    state.plots[lockedIndex] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    const beforeQuery = structuredClone(state);

    assert.equal(rules.getDryFarmCropCount(state, allCropsById), 1);
    assert.deepEqual(state, beforeQuery);
});

test('el contador por regar se actualiza al regar, al cambiar de día y con la lluvia', () => {
    const state = rules.createInitialState(catalog.crops);
    state.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    state.hour = 23.5;

    assert.equal(rules.getDryFarmCropCount(state, cropsById), 1);
    assert.equal(rules.waterPlot(state, 0, cropsById).code, 'watered');
    assert.equal(rules.getDryFarmCropCount(state, cropsById), 0);

    rules.advanceHours(state, 0.5, cropsById, evolutions);
    assert.equal(state.day, 2);
    assert.equal(rules.getDryFarmCropCount(state, cropsById), 1);

    state.hour = 23.5;
    rules.advanceHours(state, 0.5, cropsById, evolutions);
    assert.equal(state.weather, 'rainy');
    assert.equal(rules.getDryFarmCropCount(state, cropsById), 0);
});

test('el contador por regar descuenta las parcelas que reciben agua de los aspersores', () => {
    const state = rules.createInitialState(catalog.crops);
    state.sprinklers = [{ plotIndex: 5 }];
    for (const index of [1, 4, 6, 7]) {
        state.plots[index] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    }
    state.hour = 23.5;

    assert.equal(rules.getDryFarmCropCount(state, cropsById), 4);
    rules.advanceHours(state, 0.5, cropsById, evolutions);

    assert.equal(rules.getDryFarmCropCount(state, cropsById), 1);
    assert.equal(state.plots[7].wateredDay, -1);
});

test('el contador de cosechas listas baja al recoger un cultivo maduro', () => {
    const state = rules.createInitialState(catalog.crops);
    state.plots[0] = { cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours };

    assert.equal(rules.getReadyFarmHarvestCount(state, cropsById), 1);
    assert.equal(rules.harvestPlot(state, 0, cropsById).ok, true);
    assert.equal(rules.getReadyFarmHarvestCount(state, cropsById), 0);
});

test('las malas hierbas aparecen al amanecer y añaden un día de crecimiento al cultivo vecino', () => {
    const state = newState();
    const crop = cropsById.lechuga;
    assert.equal(rules.plantSeed(state, 0, crop.id, cropsById).ok, true);
    const position = rules.ALL_PLOT_POSITIONS[0];
    const neighborIndices = rules.ALL_PLOT_POSITIONS.map((candidate, index) => ({ candidate, index }))
        .filter(({ candidate, index }) => index !== 0 &&
        candidate.location === position.location &&
        ((candidate.y === position.y && Math.abs(candidate.x - position.x) <= 50) ||
            (candidate.x === position.x && Math.abs(candidate.y - position.y) <= 50)))
        .map(({ index }) => index);

    state.hour = 23;
    rules.advanceHours(state, 1, cropsById, evolutions, () => 0.1);
    const weedIndex = neighborIndices.find((index) => state.plots[index].weed);
    assert.ok(Number.isInteger(weedIndex));
    state.plots[0].growthHours = crop.growth.hours;
    assert.equal(rules.harvestPlot(state, 0, cropsById).code, 'not-ready');
    state.hour = 6;
    state.plots[0].wateredDay = state.day;
    rules.advanceHours(state, 18, cropsById, evolutions, () => 0.99);
    assert.equal(state.plots[0].growthHours, crop.growth.hours + 18);
    assert.equal(rules.harvestPlot(state, 0, cropsById).ok, true);
});

test('las malas hierbas bloquean la siembra, dan una semilla silvestre y se conservan al cargar', () => {
    const state = newState();
    state.inventory.semilla_lechuga = 2;
    state.plots[1].weed = true;
    assert.equal(rules.plantSeed(state, 0, 'lechuga', cropsById).ok, true);
    state.plots[0].growthHours = cropsById.lechuga.growth.hours;
    assert.equal(rules.harvestPlot(state, 0, cropsById).code, 'not-ready');

    assert.equal(rules.plantSeed(state, 1, 'lechuga', cropsById).code, 'weeds');
    const inventoryBeforeRemoval = { ...state.inventory };
    const removed = rules.removeWeed(state, 1, cropsById, () => 0);
    assert.equal(removed.code, 'removed');
    assert.ok(removed.seedId);
    assert.equal(state.inventory[removed.seedId], (inventoryBeforeRemoval[removed.seedId] || 0) + 1);
    assert.equal(rules.harvestPlot(state, 0, cropsById).ok, true);
    assert.equal(rules.removeWeed(state, 1, cropsById).code, 'no-weeds');
    assert.equal(rules.plantSeed(state, 1, 'lechuga', cropsById).ok, true);

    state.plots[2].weed = true;
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.plots[2].weed, true);
    assert.equal(restored.plots[1].weed, false);

    const legacyPlots = state.plots.map(({ weed, ...plot }) => plot);
    const legacy = rules.normalizeState({ ...state, plots: legacyPlots }, catalog.crops, evolutions, dialogues);
    assert.equal(legacy.plots[2].weed, false);
});

test('la carga descarta hierbas corruptas en parcelas ocupadas o cerradas', () => {
    const crop = cropsById.lechuga;
    const occupiedState = newState();
    occupiedState.plots[0] = { cropId: crop.id, weed: true, growthHours: 0, wateredDay: -1 };
    occupiedState.plots[1] = { cropId: crop.id, growthHours: crop.growth.hours + 18, wateredDay: -1 };
    const occupiedRestore = rules.normalizeState(occupiedState, catalog.crops, evolutions, dialogues);
    assert.equal(occupiedRestore.plots[0].weed, false);
    assert.equal(occupiedRestore.plots[1].growthHours, crop.growth.hours);

    const lockedState = newState();
    lockedState.farmExpansionLevel = 1;
    lockedState.plots[22] = { cropId: crop.id, growthHours: crop.growth.hours + 18, wateredDay: -1 };
    lockedState.plots[24] = { weed: true };
    const lockedRestore = rules.normalizeState(lockedState, catalog.crops, evolutions, dialogues);
    assert.equal(lockedRestore.plots[24].weed, false);
    assert.equal(lockedRestore.plots[22].growthHours, crop.growth.hours);
});

test('plantar consume una semilla y rechaza una parcela ocupada o sin semillas', () => {
    const state = newState();

    assert.equal(rules.plantSeed(state, 0, 'lechuga', cropsById).ok, true);
    assert.equal(state.inventory.semilla_lechuga, 0);
    assert.equal(rules.plantSeed(state, 0, 'lechuga', cropsById).code, 'occupied');
    assert.equal(rules.plantSeed(state, 1, 'lechuga', cropsById).code, 'no-seeds');
});

test('el almanaque conserva los cultivos descubiertos al plantar y cargar la partida', () => {
    const state = newState();
    state.inventory.semilla_zanahoria = 1;

    assert.deepEqual(state.discoveredCrops, []);
    assert.equal(rules.plantSeed(state, 0, 'zanahoria', cropsById).ok, true);
    assert.deepEqual(state.discoveredCrops, ['zanahoria']);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredCrops, ['zanahoria']);
});

test('el almanaque recupera cultivos plantados en partidas antiguas y descarta IDs inválidos', () => {
    const oldSave = newState();
    oldSave.plots[0] = { cropId: 'patata', growthHours: 0, wateredDay: -1 };
    oldSave.discoveredCrops = ['cultivo-inexistente'];

    const restored = rules.normalizeState(oldSave, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.discoveredCrops, ['patata']);
});

test('el calendario semanal muestra el crecimiento y las cosechas listas sin alterar la partida', () => {
    const state = newState();
    const lettuce = cropsById.lechuga;
    state.plots[0] = { cropId: lettuce.id, growthHours: lettuce.growth.hours - 4, wateredDay: -1 };
    state.plots[1] = { cropId: 'zanahoria', growthHours: cropsById.zanahoria.growth.hours, wateredDay: -1 };
    const originalState = structuredClone(state);

    const calendar = rules.getCropCalendar(state, cropsById);

    assert.equal(calendar.weekNumber, 1);
    assert.equal(calendar.weekStartDay, 1);
    assert.equal(calendar.weekEndDay, 7);
    assert.deepEqual(calendar.crops.map((crop) => crop.status), ['ready', 'growing']);
    assert.equal(calendar.crops[0].remainingHours, 0);
    assert.equal(calendar.crops[1].remainingHours, 4);
    assert.equal(calendar.crops[0].productName, cropsById.zanahoria.product.name);
    assert.deepEqual(state, originalState);
});

test('la agenda ordena las cosechas próximas, señala el riego y distingue parcelas vacías', () => {
    const state = newState();
    const lettuce = cropsById.lechuga;
    state.plots[0] = { cropId: lettuce.id, growthHours: lettuce.growth.hours - 8, wateredDay: -1 };
    state.plots[1] = { cropId: lettuce.id, growthHours: lettuce.growth.hours - 3, wateredDay: state.day };
    state.plots[2] = { cropId: lettuce.id, growthHours: lettuce.growth.hours, wateredDay: -1 };
    const originalState = structuredClone(state);

    const calendar = rules.getCropCalendar(state, cropsById);

    assert.deepEqual(calendar.crops.map((crop) => crop.plotIndex), [2, 1, 0]);
    assert.equal(calendar.crops[0].status, 'ready');
    assert.equal(calendar.crops[0].needsWater, false);
    assert.equal(calendar.crops[1].needsWater, false);
    assert.equal(calendar.crops[2].needsWater, true);
    assert.equal(calendar.entries.find((plot) => plot.plotIndex === 3).status, 'empty');
    assert.equal(calendar.entries.find((plot) => plot.plotIndex === 3).location, 'farm');
    assert.deepEqual(state, originalState);
});

test('el calendario semanal se actualiza al sembrar, cosechar y avanzar de semana', () => {
    const state = newState();
    state.day = 7;

    assert.equal(rules.getCropCalendar(state, cropsById).crops.length, 0);
    assert.equal(rules.plantSeed(state, 0, 'lechuga', cropsById).ok, true);
    assert.equal(rules.getCropCalendar(state, cropsById).crops[0].status, 'growing');

    state.plots[0].growthHours = cropsById.lechuga.growth.hours;
    assert.equal(rules.getCropCalendar(state, cropsById).crops[0].status, 'ready');
    assert.equal(rules.harvestPlot(state, 0, cropsById).ok, true);
    assert.equal(rules.getCropCalendar(state, cropsById).crops.length, 0);

    state.hour = 23;
    rules.advanceHours(state, 1, cropsById, evolutions, () => 0.99);

    const nextWeek = rules.getCropCalendar(state, cropsById);
    assert.equal(state.day, 8);
    assert.equal(nextWeek.weekNumber, 2);
    assert.equal(nextWeek.weekStartDay, 8);
    assert.equal(nextWeek.weekEndDay, 14);
});

test('el calendario semanal expresa los árboles en días y pausa cultivos fuera de temporada', () => {
    const state = newState();
    const fruitTree = rules.FRUIT_TREE_DEFINITIONS[0];
    const allCropsById = {
        ...cropsById,
        ...Object.fromEntries(rules.FRUIT_TREE_DEFINITIONS.map((crop) => [crop.id, crop]))
    };
    assert.ok(fruitTree);
    state.plots[0] = { cropId: fruitTree.id, fruitTreeDays: 1, fruitTreeHarvested: false, wateredDay: -1 };
    state.plots[1] = { cropId: 'lechuga', growthHours: 3, wateredDay: -1 };
    state.day = 8;

    const calendar = rules.getCropCalendar(state, allCropsById);

    assert.equal(calendar.crops[0].remainingDays, fruitTree.fruitTree.maturationDays - 1);
    assert.equal(calendar.crops[0].status, 'growing');
    assert.equal(calendar.crops[1].status, 'paused');
    assert.equal(calendar.crops[1].remainingHours, cropsById.lechuga.growth.hours - 3);
});

test('la selección de semilla exige tener unidades en la mochila', () => {
    const state = newState();
    state.inventory.semilla_zanahoria = 1;

    assert.equal(rules.selectSeed(state, 'zanahoria', cropsById).ok, true);
    assert.equal(state.selectedSeed, 'zanahoria');
    assert.equal(rules.plantSeed(state, 0, state.selectedSeed, cropsById).code, 'planted');
    assert.equal(state.inventory.semilla_zanahoria, 0);
    state.inventory.semilla_lechuga = 0;

    assert.equal(rules.selectSeed(state, 'lechuga', cropsById).code, 'no-seeds');
    assert.equal(rules.selectSeed(state, 'desconocida', cropsById).code, 'invalid-target');
    assert.equal(state.selectedSeed, 'zanahoria');
});

test('regar avanza el crecimiento y no permite regar dos veces el mismo día', () => {
    const state = newState();
    rules.plantSeed(state, 0, 'lechuga', cropsById);

    assert.equal(rules.waterPlot(state, 0, cropsById).code, 'watered');
    rules.advanceHours(state, 4, cropsById, evolutions);
    assert.equal(state.plots[0].growthHours, 4);
    assert.equal(rules.getGrowthStage(state.plots[0], cropsById.lechuga), 1);
    assert.equal(rules.waterPlot(state, 0, cropsById).code, 'already-watered');

    const dryState = newState();
    rules.plantSeed(dryState, 0, 'lechuga', cropsById);
    dryState.plots[1] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    rules.advanceHours(dryState, 4, cropsById, evolutions);
    assert.equal(dryState.plots[0].growthHours, 0);
    assert.equal(rules.waterPlot(dryState, 0, cropsById).code, 'watered');
    assert.equal(dryState.plots[1].wateredDay, -1);
});

test('la medianoche inicia otro día y retira el riego anterior', () => {
    const state = newState();
    state.hour = 23.5;
    rules.plantSeed(state, 0, 'lechuga', cropsById);
    rules.waterPlot(state, 0, cropsById);

    const events = rules.advanceHours(state, 1, cropsById, evolutions);

    assert.equal(state.day, 2);
    assert.equal(state.hour, 6.5);
    assert.equal(state.plots[0].growthHours, 0.5);
    assert.equal(state.plots[0].wateredDay, -1);
    assert.deepEqual(events[0], { type: 'new-day', day: 2 });
});

test('las luces nocturnas se encienden desde las 19:00 hasta antes de las 06:00', () => {
    assert.equal(rules.isNighttime(18.99), false);
    assert.equal(rules.isNighttime(19), true);
    assert.equal(rules.isNighttime(19.99), true);
    assert.equal(rules.isNighttime(23.99), true);
    assert.equal(rules.isNighttime(0), true);
    assert.equal(rules.isNighttime(5.99), true);
    assert.equal(rules.isNighttime(6), false);
    assert.equal(rules.isNighttime(Number.NaN), false);
});

test('el sendero nocturno hasta casa evita los obstáculos del exterior', () => {
    const state = newState();
    state.location = 'farm';
    state.hour = 20;
    state.player = { x: 448, y: 384 };
    const blockers = [{ x: 208, y: 160, w: 64, h: 160 }];
    const isWalkable = (x, y) => !rules.isPlayerBlockedBy(x, y, blockers);
    const before = JSON.parse(JSON.stringify(state));

    const trail = rules.getHomewardLightTrail(state, isWalkable);

    assert.ok(trail.length > 1);
    assert.ok(trail.every((point) => isWalkable(point.x, point.y)));
    assert.ok(Math.hypot(trail[0].x - state.player.x, trail[0].y - state.player.y) <= 16);
    for (let index = 1; index < trail.length; index += 1) {
        const previous = trail[index - 1];
        const current = trail[index];
        assert.equal(Math.abs(current.x - previous.x) + Math.abs(current.y - previous.y), 16);
        for (let sample = 1; sample <= 4; sample += 1) {
            const progress = sample / 4;
            assert.equal(isWalkable(
                previous.x + (current.x - previous.x) * progress,
                previous.y + (current.y - previous.y) * progress
            ), true);
        }
    }
    const destination = trail.at(-1);
    assert.ok(Math.hypot(destination.x + 16 - 97, destination.y + 24 - 150) < 44);
    assert.deepEqual(state, before);
});

test('el sendero nocturno guía desde exteriores y se oculta de día o en interiores', () => {
    const state = newState();
    state.hour = 19;
    state.player = { x: 384, y: 256 };
    const destinations = [
        ['farm', { x: 97, y: 150 }, 44],
        ['village', { x: 32, y: 420 }, 40],
        ['meadow', { x: 748, y: 284 }, 40],
        ['meadow-riverbank', { x: 20, y: 320 }, 40],
        ['forest', { x: 20, y: 164 }, 40],
        ['lookout', { x: 20, y: 352 }, 40]
    ];
    for (const [location, destination, range] of destinations) {
        state.location = location;
        const trail = rules.getHomewardLightTrail(state, () => true);
        assert.ok(trail.length > 0, location);
        const endpoint = trail.at(-1);
        assert.ok(Math.hypot(endpoint.x + 16 - destination.x, endpoint.y + 24 - destination.y) < range, location);
    }

    for (const [location, hour] of [
        ['farm', 18.99],
        ['farm', 6],
        ['house', 22],
        ['grandma-house', 22],
        ['greenhouse', 22]
    ]) {
        state.location = location;
        state.hour = hour;
        assert.deepEqual(rules.getHomewardLightTrail(state, () => true), []);
    }

    state.location = 'farm';
    state.hour = 5.99;
    assert.ok(rules.getHomewardLightTrail(state, () => true).length > 0);
    assert.deepEqual(rules.getHomewardLightTrail(state, () => false), []);
});

test('los detalles animados avanzan en pasos deterministas de 600 ms', () => {
    assert.equal(rules.getAmbientAnimationFrame(0), 0);
    assert.equal(rules.getAmbientAnimationFrame(0.599), 0);
    assert.equal(rules.getAmbientAnimationFrame(0.6), 1);
    assert.equal(rules.getAmbientAnimationFrame(1.2), 2);
    assert.equal(rules.getAmbientAnimationFrame(Number.NaN), 0);
});

test('las ondas del agua cambian de posición cada 600 ms', () => {
    const inicio = rules.getAnimatedWaterHighlights('village', 0);
    const antesDelCambio = rules.getAnimatedWaterHighlights('village', 0.599);
    const siguienteCuadro = rules.getAnimatedWaterHighlights('village', 0.6);

    assert.deepEqual(inicio, [[364, 195, 8, 2]]);
    assert.deepEqual(antesDelCambio, inicio);
    assert.deepEqual(siguienteCuadro, [[369, 202, 8, 2]]);
    assert.notDeepEqual(siguienteCuadro, inicio);
    assert.deepEqual(rules.getAnimatedWaterHighlights('farm', 0.6), []);
});

test('las partículas cambian por estación y mantienen posiciones deterministas', () => {
    const springParticles = rules.getSeasonalParticles('primavera', 1.2);
    const autumnParticles = rules.getSeasonalParticles('otono', 1.2);

    assert.deepEqual(rules.getSeasonalParticles('primavera', 1.2), springParticles);
    assert.notDeepEqual(springParticles, autumnParticles);
    assert.ok(springParticles.length > 0);
    assert.deepEqual(rules.getSeasonalParticles('desconocida', 1.2), []);
});

test('la lluvia aparece cada tercer día y riega los cultivos que aún crecen', () => {
    const state = newState();
    rules.plantSeed(state, 0, 'lechuga', cropsById);

    assert.equal(state.weather, 'sunny');
    state.hour = 23.5;
    rules.advanceHours(state, 0.5, cropsById, evolutions);
    assert.equal(state.day, 2);
    assert.equal(state.weather, 'sunny');
    assert.equal(state.plots[0].wateredDay, -1);

    state.hour = 23.5;
    rules.advanceHours(state, 0.5, cropsById, evolutions);
    assert.equal(state.day, 3);
    assert.equal(state.weather, 'rainy');
    assert.equal(state.plots[0].wateredDay, state.day);

    rules.advanceHours(state, 4, cropsById, evolutions);
    assert.equal(state.plots[0].growthHours, 4);
});

test('el clima se reconstruye desde el día y conserva el riego lluvioso al cargar', () => {
    const state = newState();
    state.day = 3;
    state.weather = 'sunny';
    state.plots[0] = { cropId: 'lechuga', growthHours: 2, wateredDay: 3 };

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.equal(restored.weather, 'rainy');
    assert.equal(restored.plots[0].wateredDay, 3);

    const drySave = rules.normalizeState({ ...state, day: 2, weather: 'rainy' }, catalog.crops, evolutions, dialogues);
    assert.equal(drySave.weather, 'sunny');
    assert.equal(drySave.plots[0].wateredDay, -1);
});

test('los microclimas varían por zona y día sin cambiar la lluvia global', () => {
    const state = newState();
    state.day = 2;

    assert.deepEqual(['farm', 'meadow', 'forest'].map((location) =>
        rules.getLocalWeather(1, location)), ['sunny', 'sunny', 'rainy']);
    assert.deepEqual(['farm', 'meadow', 'forest'].map((location) =>
        rules.getLocalWeather(2, location)), ['sunny', 'rainy', 'sunny']);
    assert.equal(rules.getLocalWeather(2, 'meadow-riverbank'), 'rainy');
    assert.equal(rules.getLocalClimate(2, 'village'), null);
    assert.deepEqual(rules.getLocalClimate(2, 'meadow'), {
        day: 2,
        location: 'meadow',
        locationName: 'Prado del Río',
        weather: 'rainy',
        description: 'Una llovizna humedece la ribera.'
    });
    assert.equal(state.weather, 'sunny');
    assert.equal(rules.normalizeState(state, catalog.crops, evolutions, dialogues).weather, 'sunny');
});

test('la fauna consulta el microclima local aunque la lluvia global siga seca', () => {
    const state = newState();
    state.location = 'meadow';
    state.day = 2;
    state.hour = 7;

    assert.deepEqual(rules.getVisibleBirds(state.location, state.hour, state.weather, state)
        .map((bird) => bird.id), ['martin_pescador']);
    const observation = rules.observeBird(state, 'martin_pescador');

    assert.equal(observation.ok, true);
    assert.equal(state.birdObservations.martin_pescador.weather, 'rainy');
    assert.equal(state.weather, 'sunny');
});

test('el cuaderno registra clima y cosecha al terminar el día', () => {
    const state = newState();
    const harvest = plantAndHarvest(state, 0, 'lechuga');

    assert.equal(state.dailyHarvestYield, harvest.quantity);
    state.hour = 23.5;
    rules.advanceHours(state, 0.5, cropsById, evolutions);

    assert.deepEqual(state.weatherJournal, [{ day: 1, weather: 'sunny', yield: harvest.quantity }]);
    assert.equal(state.dailyHarvestYield, 0);
    assert.equal(state.day, 2);
});

test('el cuaderno predice el día siguiente tras seis registros y acierta', () => {
    const state = newState();
    for (let day = 0; day < 6; day += 1) {
        rules.advanceHours(state, 24 - state.hour, cropsById, evolutions);
    }

    const journal = rules.getWeatherJournal(state);
    assert.equal(journal.entries.length, 6);
    assert.deepEqual(journal.forecast, { day: 8, weather: 'sunny' });

    rules.advanceHours(state, 24 - state.hour, cropsById, evolutions);
    assert.equal(state.day, journal.forecast.day);
    assert.equal(state.weather, journal.forecast.weather);
});

test('el observatorio consume cobre y hierro una sola vez y solo se construye en la granja', () => {
    const state = newState();
    const missingMaterials = rules.buildWeatherStation(state);
    assert.equal(missingMaterials.code, 'not-enough-materials');
    assert.equal(state.weatherStationBuilt, false);
    state.inventory.mineral_cobre = 1;
    assert.equal(rules.buildWeatherStation(state).code, 'not-enough-materials');
    assert.equal(state.inventory.mineral_cobre, 1);

    state.inventory.mineral_hierro = 1;
    state.location = 'village';

    assert.deepEqual(rules.buildWeatherStation(state), { ok: false, code: 'wrong-location' });
    assert.equal(state.inventory.mineral_cobre, 1);
    assert.equal(state.inventory.mineral_hierro, 1);

    state.location = 'farm';
    assert.deepEqual(rules.buildWeatherStation(state), { ok: true, code: 'built' });
    assert.equal(state.weatherStationBuilt, true);
    assert.equal(state.inventory.mineral_cobre, 0);
    assert.equal(state.inventory.mineral_hierro, 0);
    assert.deepEqual(rules.buildWeatherStation(state), { ok: false, code: 'already-built' });
});

test('E consulta el observatorio construido cuando se solapa con el depósito de lluvia', () => {
    const state = newState();
    state.location = 'farm';
    state.weatherStationBuilt = true;
    state.player = { x: 417, y: 277 };
    const stateBeforeReading = structuredClone(state);

    assert.deepEqual(rules.getWeatherStationInteractionTarget(state), { type: 'weather-station' });
    assert.deepEqual(rules.getWeatherStationProgress(state).forecast, [
        { day: 2, weather: 'sunny' },
        { day: 3, weather: 'rainy' },
        { day: 4, weather: 'sunny' }
    ]);
    assert.deepEqual(state, stateBeforeReading);

    state.weatherStationBuilt = false;
    assert.equal(rules.getWeatherStationInteractionTarget(state), null);
    state.weatherStationBuilt = true;
    state.location = 'village';
    assert.equal(rules.getWeatherStationInteractionTarget(state), null);
});

test('el observatorio pronostica tres días reales sin alterar el estado al consultarlo', () => {
    const state = newState();
    assert.deepEqual(rules.getWeatherStationProgress(state).forecast, []);
    state.weatherStationBuilt = true;
    const stateBeforeReading = structuredClone(state);

    const forecast = rules.getWeatherStationProgress(state).forecast;

    assert.deepEqual(forecast, [
        { day: 2, weather: 'sunny' },
        { day: 3, weather: 'rainy' },
        { day: 4, weather: 'sunny' }
    ]);
    assert.deepEqual(state, stateBeforeReading);
    for (const entry of forecast) {
        rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
        assert.equal(state.day, entry.day);
        assert.equal(state.weather, entry.weather);
    }
});

test('el estado del observatorio se conserva y los guardados antiguos lo migran apagado', () => {
    const state = newState();
    state.weatherStationBuilt = true;

    assert.equal(rules.normalizeState(state, catalog.crops, evolutions, dialogues).weatherStationBuilt, true);
    assert.equal(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).weatherStationBuilt, false);
    assert.equal(rules.normalizeState({ ...state, weatherStationBuilt: 'sí' }, catalog.crops, evolutions, dialogues)
        .weatherStationBuilt, false);
});

test('el cuaderno persiste registros válidos y consultarlo no duplica el crecimiento', () => {
    const state = newState();
    state.day = 4;
    state.weatherJournal = [
        { day: 1, weather: 'sunny', yield: 2 },
        { day: 1, weather: 'rainy', yield: 8 },
        { day: 2, weather: 'cloudy', yield: 3 },
        { day: 3, weather: 'rainy', yield: 1 },
        { day: 4, weather: 'sunny', yield: 5 }
    ];
    state.dailyHarvestYield = 5;
    state.inventory.semilla_lechuga = 1;
    rules.plantSeed(state, 0, 'lechuga', cropsById);
    rules.waterPlot(state, 0, cropsById);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.weatherJournal, [
        { day: 1, weather: 'sunny', yield: 2 },
        { day: 3, weather: 'rainy', yield: 1 }
    ]);
    assert.equal(restored.dailyHarvestYield, 5);

    const growthBeforeReading = restored.plots[0].growthHours;
    rules.getWeatherJournal(restored);
    assert.equal(restored.plots[0].growthHours, growthBeforeReading);
    rules.advanceHours(restored, 1, cropsById, evolutions);
    assert.equal(restored.plots[0].growthHours, growthBeforeReading + 1);
});

test('solo se puede pescar junto al río y las especies dependen de la hora', () => {
    const state = newState();
    assert.equal(rules.catchFish(state).code, 'not-at-water');

    state.location = 'meadow';
    assert.equal(rules.catchFish(state).code, 'not-at-water');
    state.player = { x: rules.FISHING_SPOT.x - 30, y: rules.FISHING_SPOT.y - 24 };
    state.hour = 8;
    const morningCatch = rules.catchFish(state);
    state.hour = 14;
    const afternoonCatch = rules.catchFish(state);
    state.hour = 20;
    const nightCatch = rules.catchFish(state);

    assert.equal(morningCatch.fish.id, 'pescado_carpa');
    assert.equal(afternoonCatch.fish.id, 'pescado_trucha');
    assert.equal(nightCatch.fish.id, 'pescado_luna');
    assert.equal(state.inventory.pescado_carpa, 1);
    assert.equal(state.inventory.pescado_trucha, 1);
    assert.equal(state.inventory.pescado_luna, 1);
});

test('los peces nocturnos del río respetan el horario y el clima', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 16, y: rules.FISHING_SPOT.y - 24 };
    state.weather = 'sunny';
    state.hour = 18;
    assert.equal(rules.catchFish(state, () => 0.5).fish.id, 'pescado_luna');
    state.hour = 5;
    assert.equal(rules.catchFish(state, () => 0.5).fish.id, 'pescado_luna');

    state.day = 2;
    state.hour = 20;
    assert.equal(rules.catchFish(state, () => 0.5).code, 'no-fish-available');
    state.hour = 21;
    assert.equal(rules.catchFish(state, () => 0.5).fish.id, 'pescado_siluro');
    state.hour = 5;
    assert.equal(rules.catchFish(state, () => 0.5).code, 'no-fish-available');
});

test('el estanque construido permite pescar especies nocturnas según hora y clima', () => {
    const state = newState();
    state.location = 'farm';
    state.player = { x: rules.FISH_POND_SITE.x - 16, y: rules.FISH_POND_SITE.y - 24 };
    state.fishPond.built = true;
    state.weather = 'sunny';
    state.hour = 19;
    assert.equal(rules.catchFish(state, () => 0.5).code, 'no-fish-available');
    state.hour = 20;
    assert.equal(rules.catchFish(state, () => 0.5).fish.id, 'pescado_luciernaga');

    state.day = 3;
    state.weather = 'rainy';
    state.hour = 21;
    assert.equal(rules.catchFish(state, () => 0.5).code, 'no-fish-available');
    state.hour = 22;
    assert.equal(rules.catchFish(state, () => 0.5).fish.id, 'pescado_anguila');
    state.fishPond.built = false;
    assert.equal(rules.catchFish(state).code, 'not-at-water');
});

test('el desafío de pesca nocturna captura, registra una sola vez y conserva el progreso', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 16, y: rules.FISHING_SPOT.y - 24 };
    state.day = 2;
    state.hour = 22;

    const started = rules.startFishingChallenge(state, () => 0.99);
    assert.equal(started.ok, true);
    assert.equal(started.challenge.fish.id, 'pescado_siluro');
    for (const action of started.challenge.pattern) {
        assert.equal(rules.advanceFishingChallenge(started.challenge, action).ok, true);
    }
    assert.equal(rules.claimFishingChallenge(state, started.challenge).ok, true);
    assert.equal(rules.catchFish(state, () => 0.5).fish.id, 'pescado_siluro');
    assert.deepEqual(state.discoveredFish, ['pescado_siluro']);
    assert.match(rules.getFishGuide(state).find((fish) => fish.id === 'pescado_siluro').condition, /lluvia/i);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredFish, ['pescado_siluro']);
    assert.equal(rules.getFishGuide(restored).find((fish) => fish.id === 'pescado_siluro').discovered, true);
    assert.equal(rules.getFishGuide(restored).find((fish) => fish.id === 'pescado_siluro').recordLengthCm,
        state.fishRecords.pescado_siluro);
});

test('el desafío nocturno del estanque también permite pescar con lluvia', () => {
    const state = newState();
    state.location = 'farm';
    state.player = { x: rules.FISH_POND_SITE.x - 16, y: rules.FISH_POND_SITE.y - 24 };
    state.fishPond.built = true;
    state.day = 3;
    state.weather = 'rainy';
    state.hour = 22;

    const started = rules.startFishingChallenge(state, () => 0.99);
    assert.equal(started.ok, true);
    assert.equal(started.challenge.fish.id, 'pescado_anguila');
    for (const action of started.challenge.pattern) {
        assert.equal(rules.advanceFishingChallenge(started.challenge, action).ok, true);
    }
    const result = rules.claimFishingChallenge(state, started.challenge);

    assert.equal(result.ok, true);
    assert.equal(state.inventory.pescado_anguila, 1);
    assert.deepEqual(state.discoveredFish, ['pescado_anguila']);
});

test('el desafío de pesca repite el patrón para la misma especie y condiciones', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 30, y: rules.FISHING_SPOT.y - 24 };
    state.hour = 8;
    const challenge = rules.startFishingChallenge(state, () => 0.99);
    const repeated = rules.startFishingChallenge(structuredClone(state), () => 0.99);

    assert.equal(challenge.ok, true);
    assert.deepEqual(repeated.challenge.pattern, challenge.challenge.pattern);

    const later = structuredClone(state);
    later.hour = 10;
    const laterChallenge = rules.startFishingChallenge(later, () => 0.99);
    assert.notDeepEqual(laterChallenge.challenge.pattern, challenge.challenge.pattern);

    const rainy = structuredClone(state);
    rainy.day = 2;
    const rainyChallenge = rules.startFishingChallenge(rainy, () => 0.99);
    assert.notDeepEqual(rainyChallenge.challenge.pattern, challenge.challenge.pattern);

    const laterDay = structuredClone(state);
    laterDay.day += 1;
    const laterDayChallenge = rules.startFishingChallenge(laterDay, () => 0.99);
    assert.notDeepEqual(laterDayChallenge.challenge.pattern, challenge.challenge.pattern);

    const trout = structuredClone(state);
    trout.hour = 14;
    const troutChallenge = rules.startFishingChallenge(trout, () => 0.99);
    assert.equal(troutChallenge.challenge.fish.id, 'pescado_trucha');
    assert.notDeepEqual(troutChallenge.challenge.pattern, challenge.challenge.pattern);
});

test('solo completar el patrón de pesca añade una captura y no se puede cobrar dos veces', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 30, y: rules.FISHING_SPOT.y - 24 };
    state.hour = 8;
    const started = rules.startFishingChallenge(state, () => 0.99);
    const challenge = started.challenge;

    assert.equal(started.ok, true);
    assert.equal(state.inventory.pescado_carpa || 0, 0);
    for (const action of challenge.pattern) {
        assert.equal(rules.advanceFishingChallenge(challenge, action).ok, true);
        if (challenge.status !== 'completed') {
            assert.equal(state.inventory.pescado_carpa || 0, 0);
        }
    }

    const capture = rules.claimFishingChallenge(state, challenge);
    assert.equal(capture.ok, true);
    assert.equal(capture.fish.id, 'pescado_carpa');
    assert.equal(state.inventory.pescado_carpa, 1);
    assert.deepEqual(rules.getFarmStatistics(state).find((item) => item.id === 'fishCaught'), {
        id: 'fishCaught', label: 'Peces capturados', total: 1, record: 1
    });
    assert.equal(rules.claimFishingChallenge(state, challenge).code, 'already-claimed');
    assert.equal(state.inventory.pescado_carpa, 1);
});

test('el pez arcoíris también requiere completar su patrón antes de capturarlo', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 30, y: rules.FISHING_SPOT.y - 24 };
    state.hour = 8;
    state.day = Array.from({ length: 28 }, (_, index) => index + 1)
        .find((day) => rules.isRainbowActive({ ...state, day, rainbowDay: day, hour: state.hour }));
    state.rainbowDay = state.day;
    const started = rules.startFishingChallenge(state, () => 0);

    assert.equal(started.challenge.fish.id, 'pescado_arcoiris');
    assert.ok(started.challenge.pattern.length > 0);
    for (const action of started.challenge.pattern) {
        rules.advanceFishingChallenge(started.challenge, action);
    }
    assert.equal(rules.claimFishingChallenge(state, started.challenge).ok, true);
    assert.equal(state.inventory.pescado_arcoiris, 1);
});

test('fallar o cancelar el desafío no entrega peces ni avanza el reloj', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 30, y: rules.FISHING_SPOT.y - 24 };
    state.hour = 8;
    const failed = rules.startFishingChallenge(state, () => 0.99).challenge;
    const wrongAction = failed.pattern[0] === 'tensar' ? 'aflojar' : 'tensar';

    assert.equal(rules.advanceFishingChallenge(failed, wrongAction).code, 'wrong-action');
    assert.equal(state.inventory.pescado_carpa || 0, 0);
    assert.equal(rules.getFarmStatistics(state).find((item) => item.id === 'fishCaught').total, 0);
    assert.equal(rules.claimFishingChallenge(state, failed).ok, false);
    assert.equal(rules.advanceFishingChallenge(failed, failed.pattern[0]).ok, false);

    const cancelled = rules.startFishingChallenge(state, () => 0.99).challenge;
    const clockBefore = { day: state.day, hour: state.hour };
    assert.equal(rules.cancelFishingChallenge(cancelled).ok, true);
    assert.deepEqual({ day: state.day, hour: state.hour }, clockBefore);
    assert.equal(state.inventory.pescado_carpa || 0, 0);
    assert.equal(rules.claimFishingChallenge(state, cancelled).ok, false);
});

test('la guía registra las capturas y muestra sus horarios, zona y precio', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 30, y: rules.FISHING_SPOT.y - 24 };
    state.hour = 8;

    assert.deepEqual(state.discoveredFish, []);
    assert.equal(rules.catchFish(state).fish.id, 'pescado_carpa');

    const guide = rules.getFishGuide(state);
    assert.equal(guide.find((fish) => fish.id === 'pescado_carpa').discovered, true);
    assert.equal(guide.find((fish) => fish.id === 'pescado_carpa').hours, '06:00–12:00');
    assert.equal(guide.find((fish) => fish.id === 'pescado_carpa').location, 'Prado del Río');
    assert.equal(guide.find((fish) => fish.id === 'pescado_carpa').sell, 8);
    assert.equal(guide.find((fish) => fish.id === 'pescado_trucha').discovered, false);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredFish, ['pescado_carpa']);
    assert.equal(rules.getFishGuide(restored).find((fish) => fish.id === 'pescado_carpa').discovered, true);
});

test('la guía sanea descubrimientos de peces y recupera capturas de partidas antiguas', () => {
    const oldSave = newState();
    oldSave.discoveredFish = ['pescado_trucha', 'pescado-trucho', 'pescado_trucha'];
    oldSave.inventory.pescado_carpa = 1;

    const restored = rules.normalizeState(oldSave, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.discoveredFish, ['pescado_trucha', 'pescado_carpa']);
});

test('el récord de pesca conserva la mayor talla por especie y la guía la muestra', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 30, y: rules.FISHING_SPOT.y - 24 };
    state.hour = 8;
    const carp = rules.FISH_DEFINITIONS.find((fish) => fish.id === 'pescado_carpa');

    const firstCatch = rules.catchFish(state, () => 0);
    const recordCatch = rules.catchFish(state, () => 0.999999);
    const smallerCatch = rules.catchFish(state, () => 0.5);
    state.hour = 14;
    const troutCatch = rules.catchFish(state, () => 0.5);
    const trout = rules.FISH_DEFINITIONS.find((fish) => fish.id === 'pescado_trucha');

    assert.equal(firstCatch.lengthCm, carp.minimumLengthCm);
    assert.equal(recordCatch.lengthCm, carp.maximumLengthCm);
    assert.equal(firstCatch.isRecord, true);
    assert.equal(recordCatch.isRecord, true);
    assert.ok(smallerCatch.lengthCm < recordCatch.lengthCm);
    assert.equal(smallerCatch.isRecord, false);
    assert.equal(troutCatch.fish.id, trout.id);
    assert.deepEqual(state.fishRecords, {
        pescado_carpa: carp.maximumLengthCm,
        pescado_trucha: troutCatch.lengthCm
    });
    assert.equal(
        rules.getFishGuide(state).find((fish) => fish.id === 'pescado_carpa').recordLengthCm,
        carp.maximumLengthCm
    );
    assert.equal(rules.getFishGuide(state).find((fish) => fish.id === 'pescado_trucha').recordLengthCm, troutCatch.lengthCm);
});

test('los récords de pesca nuevos persisten y los guardados antiguos o inválidos se sanean', () => {
    const state = newState();
    state.discoveredFish = ['pescado_carpa'];
    state.fishRecords = { pescado_carpa: 48, pescado_trucha: 24 };

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.fishRecords, state.fishRecords);
    assert.equal(rules.getFishGuide(restored).find((fish) => fish.id === 'pescado_carpa').recordLengthCm, 48);

    const oldSave = { ...state, discoveredFish: ['pescado_carpa'] };
    delete oldSave.fishRecords;
    const migrated = rules.normalizeState(oldSave, catalog.crops, evolutions, dialogues);
    assert.deepEqual(migrated.fishRecords, {});
    assert.equal(rules.getFishGuide(migrated).find((fish) => fish.id === 'pescado_carpa').recordLengthCm, null);

    const invalid = rules.normalizeState({
        ...state,
        fishRecords: {
            pescado_carpa: 48.5,
            pescado_trucha: -2,
            pescado_luna: 999,
            pescado_desconocido: 42
        }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(invalid.fishRecords, {});
});

test('el torneo de pesca vuelve en la misma fecha anual', () => {
    assert.equal(rules.FISHING_TOURNAMENT_DAY, 42);
    assert.equal(rules.FISHING_TOURNAMENT_CYCLE_DAYS, 112);
    assert.equal(rules.isFishingTournamentDay(42), true);
    assert.equal(rules.isFishingTournamentDay(154), true);
    assert.equal(rules.isFishingTournamentDay(41), false);
    assert.equal(rules.isFishingTournamentDay(43), false);
    assert.equal(rules.isFishingTournamentDay(0), false);
    assert.equal(rules.isFishingTournamentDay(null), false);
});

test('el torneo premia una sola captura por jornada según especie y talla', () => {
    const state = newState();
    state.day = 42;
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 16, y: rules.FISHING_SPOT.y - 24 };
    state.inventory.pescado_trucha = 2;
    state.fishRecords.pescado_trucha = 70;
    const coinsBefore = state.coins;

    const progress = rules.getFishingTournamentProgress(state);
    assert.equal(progress.open, true);
    assert.equal(progress.claimed, false);
    assert.equal(progress.entries.find((fish) => fish.id === 'pescado_trucha').inventoryCount, 2);

    const result = rules.submitFishingTournamentCatch(state, 'pescado_trucha');
    assert.equal(result.ok, true);
    assert.equal(result.code, 'presented');
    assert.deepEqual(result.entry, {
        day: 42,
        fishId: 'pescado_trucha',
        lengthCm: 70,
        score: 152,
        prizeId: 'copa',
        reward: 100
    });
    assert.equal(state.inventory.pescado_trucha, 1);
    assert.equal(state.coins, coinsBefore + result.entry.reward);
    assert.equal(rules.getFishingTournamentProgress(state).claimed, true);

    const duplicate = rules.submitFishingTournamentCatch(state, 'pescado_trucha');
    assert.deepEqual(duplicate, { ok: false, code: 'already-presented' });
    assert.equal(state.inventory.pescado_trucha, 1);
    assert.equal(state.fishingTournamentHistory.length, 1);

    state.day = 154;
    const nextYear = rules.submitFishingTournamentCatch(state, 'pescado_trucha');
    assert.equal(nextYear.ok, true);
    assert.equal(nextYear.entry.day, 154);
    assert.equal(state.fishingTournamentHistory.length, 2);
});

test('el torneo rechaza fechas, lugares y capturas no disponibles', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 16, y: rules.FISHING_SPOT.y - 24 };
    assert.equal(rules.submitFishingTournamentCatch(state, 'pescado_carpa').code, 'not-tournament-day');

    state.day = 42;
    state.location = 'farm';
    assert.equal(rules.submitFishingTournamentCatch(state, 'pescado_carpa').code, 'not-at-river');
    state.location = 'meadow';
    state.player = { x: 0, y: 0 };
    assert.equal(rules.submitFishingTournamentCatch(state, 'pescado_carpa').code, 'not-at-river');
    state.player = { x: rules.FISHING_SPOT.x - 16, y: rules.FISHING_SPOT.y - 24 };
    assert.equal(rules.submitFishingTournamentCatch(state, 'pescado-inexistente').code, 'invalid-fish');
    assert.equal(rules.submitFishingTournamentCatch(state, 'pescado_carpa').code, 'no-fish');
});

test('el historial del torneo persiste y descarta entradas duplicadas o inválidas', () => {
    const state = newState();
    state.day = 42;
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 16, y: rules.FISHING_SPOT.y - 24 };
    state.inventory.pescado_carpa = 1;
    state.fishRecords.pescado_carpa = 60;
    const presented = rules.submitFishingTournamentCatch(state, 'pescado_carpa');
    assert.equal(presented.ok, true);

    const saved = JSON.parse(JSON.stringify(state));
    saved.day = 154;
    saved.fishingTournamentHistory.push(
        { ...presented.entry, day: 43 },
        { ...presented.entry, day: 154, reward: 999 },
        { ...presented.entry, day: 154 },
        { ...presented.entry, day: 154 }
    );
    const restored = rules.normalizeState(saved, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.fishingTournamentHistory, [
        presented.entry,
        { ...presented.entry, day: 154 }
    ]);

    const oldSave = { ...saved };
    delete oldSave.fishingTournamentHistory;
    assert.deepEqual(
        rules.normalizeState(oldSave, catalog.crops, evolutions, dialogues).fishingTournamentHistory,
        []
    );
});

test('la guía de peces ofrece la inscripción al torneo y su historial', () => {
    assert.match(htmlSource, /id="fish-tournament-summary"/);
    assert.match(htmlSource, /id="fish-tournament-entry"/);
    assert.match(htmlSource, /id="fish-tournament-submit"/);
    assert.match(htmlSource, /id="fish-tournament-history"/);
    assert.match(styleSource, /fish-tournament/);
    assert.match(gameSource, /rules\.submitFishingTournamentCatch\(state, ui\.fishTournamentEntry\.value\)/);
    assert.match(gameSource, /fishTournamentSubmitButton\.addEventListener\('click', submitFishTournamentEntry\)/);
});

test('el arcoíris solo sale tras la lluvia con una probabilidad del treinta por ciento y dura cuatro horas', () => {
    const rainyDay = {
        day: 3,
        hour: 23.5,
        weather: 'rainy',
        plots: [],
        inventory: {},
        companion: { species: 'brota', days: 0, task: 'none' }
    };

    rules.advanceHours(rainyDay, 0.5, {}, [], () => 0.29);
    assert.equal(rainyDay.day, 4);
    assert.equal(rules.isRainbowActive(rainyDay), true);

    rules.advanceHours(rainyDay, 4, {}, [], () => 0);
    assert.equal(rainyDay.hour, 10);
    assert.equal(rules.isRainbowActive(rainyDay), false);

    const missedRainbow = {
        day: 3,
        hour: 23.5,
        weather: 'rainy',
        plots: [],
        inventory: {},
        companion: { species: 'brota', days: 0, task: 'none' }
    };
    rules.advanceHours(missedRainbow, 0.5, {}, [], () => 0.3);
    assert.equal(missedRainbow.rainbowDay, null);

    const dryDay = {
        day: 2,
        hour: 23.5,
        weather: 'sunny',
        plots: [],
        inventory: {},
        companion: { species: 'brota', days: 0, task: 'none' }
    };
    let randomCalls = 0;
    rules.advanceHours(dryDay, 0.5, {}, [], () => {
        randomCalls += 1;
        return 0;
    });
    assert.equal(dryDay.weather, 'rainy');
    assert.equal(dryDay.rainbowDay, null);
    assert.equal(randomCalls, 0);
});

test('descansar en una banca o junto a la fogata adelanta dos horas y actualiza la rutina del pueblo', () => {
    const state = newState();
    const bench = rules.REST_SPOTS.find((spot) => spot.type === 'bench');
    state.location = bench.location;
    state.hour = 11;
    state.player = { x: bench.x - 44, y: bench.y - 24 };
    const morningNpcs = rules.getNpcLayout(state.hour);
    assert.equal(rules.isPlayerBlockedBy(state.player.x, state.player.y, [bench.blocker]), false);
    assert.equal(rules.findNearbyNpc(morningNpcs, state.location, state.player.x + 16, state.player.y + 24), null);

    const rested = rules.restAtSpot(state, bench.id, cropsById, evolutions);

    assert.equal(rested.ok, true);
    assert.equal(rested.hours, 2);
    assert.equal(state.hour, 13);
    assert.equal(state.day, 1);
    assert.notDeepEqual(rules.getNpcLayout(state.hour), morningNpcs);

    const secondBench = rules.REST_SPOTS.find((spot) => spot.id === 'banca-paseo');
    state.player = { x: secondBench.x + 24, y: secondBench.y - 20 };
    assert.equal(rules.isPlayerBlockedBy(state.player.x, state.player.y, [secondBench.blocker]), false);
    assert.equal(rules.findNearbyNpc(rules.getNpcLayout(state.hour), state.location,
        state.player.x + 16, state.player.y + 24), null);
    assert.equal(rules.restAtSpot(state, secondBench.id, cropsById, evolutions).ok, true);
    assert.equal(state.hour, 15);

    const campfire = rules.REST_SPOTS.find((spot) => spot.type === 'campfire');
    state.location = campfire.location;
    state.hour = 17;
    state.player = { x: campfire.x - 16, y: campfire.y };
    assert.equal(rules.isPlayerBlockedBy(state.player.x, state.player.y, [campfire.blocker]), false);
    assert.equal(rules.restAtSpot(state, campfire.id, cropsById, evolutions).ok, true);
    assert.equal(state.hour, 19);
    assert.equal(state.day, 1);
});

test('descansar rechaza otra zona, la distancia excesiva y el bloque que cruzaría medianoche', () => {
    const state = newState();
    const bench = rules.REST_SPOTS.find((spot) => spot.type === 'bench');
    const benchApproach = { x: bench.x - 44, y: bench.y - 24 };
    state.location = 'meadow';
    state.player = benchApproach;
    assert.equal(rules.restAtSpot(state, bench.id, cropsById, evolutions).code, 'wrong-location');

    state.location = bench.location;
    state.player = { x: 0, y: 0 };
    assert.equal(rules.restAtSpot(state, bench.id, cropsById, evolutions).code, 'too-far');

    state.player = benchApproach;
    state.hour = 22;
    const result = rules.restAtSpot(state, bench.id, cropsById, evolutions);
    assert.equal(result.code, 'too-late');
    assert.equal(state.hour, 22);
    assert.equal(state.day, 1);
});

test('solo el arcoíris puede dar el pez raro y nunca aparece al pescar sin él', () => {
    const state = {
        day: 4,
        hour: 7,
        location: 'meadow',
        player: { x: rules.FISHING_SPOT.x - 32, y: rules.FISHING_SPOT.y - 24 },
        inventory: {},
        rainbowDay: null
    };

    for (let attempt = 0; attempt < 50; attempt += 1) {
        rules.catchFish(state, () => 0);
    }
    assert.equal(state.inventory.pescado_arcoiris || 0, 0);

    state.rainbowDay = state.day;
    const rareCatch = rules.catchFish(state, () => 0);
    assert.equal(rareCatch.fish.id, 'pescado_arcoiris');
    assert.equal(state.inventory.pescado_arcoiris, 1);

    state.hour = 10;
    assert.notEqual(rules.catchFish(state, () => 0).fish.id, 'pescado_arcoiris');
});

test('Marea solo aparece durante el arcoíris y se registra una sola vez en el álbum', () => {
    const position = rules.RAINBOW_CREATURE_POSITION;
    const state = {
        day: 4,
        hour: 7,
        location: 'meadow',
        player: { x: position.x, y: position.y },
        discoveredCreatures: ['brota'],
        rainbowDay: null
    };

    assert.equal(rules.meetRainbowCreature(state).code, 'not-visible');
    state.rainbowDay = state.day;
    const savedState = JSON.parse(JSON.stringify(state));
    const encounter = rules.meetRainbowCreature(savedState);

    assert.equal(encounter.code, 'discovered');
    assert.ok(savedState.discoveredCreatures.includes('marea'));
    assert.equal(rules.meetRainbowCreature(savedState).code, 'already-discovered');
});

test('los peces se conservan al cargar y se pueden vender en la tienda', () => {
    const state = newState();
    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 30, y: rules.FISHING_SPOT.y - 24 };
    state.hour = 8;
    rules.catchFish(state);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    const coinsBeforeSale = restored.coins;
    const result = rules.sellProduce(restored, catalog.crops);

    assert.equal(restored.inventory.pescado_carpa, 0);
    assert.equal(result.quantity, 1);
    assert.equal(result.total, rules.FISH_DEFINITIONS.find((fish) => fish.id === 'pescado_carpa').sell);
    assert.equal(restored.coins, coinsBeforeSale + result.total);
});

test('el estanque se construye en la granja y normaliza su progreso al cargar', () => {
    const state = newState();
    const site = rules.FISH_POND_SITE;
    state.player = { x: site.x - 16, y: site.y - 24 };

    state.location = 'meadow';
    assert.equal(rules.buildFishPond(state).code, 'wrong-location');
    state.location = 'farm';
    state.player.x -= 100;
    assert.equal(rules.buildFishPond(state).code, 'too-far');
    state.player.x = site.x - 16;
    assert.equal(rules.buildFishPond(state).code, 'not-enough-coins');

    state.coins = rules.FISH_POND_COST;
    assert.equal(rules.buildFishPond(state).code, 'built');
    assert.equal(state.coins, 0);
    assert.equal(rules.buildFishPond(state).code, 'already-built');

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.fishPond, state.fishPond);

    const invalid = rules.normalizeState({
        ...state,
        fishPond: {
            built: true,
            population: { pescado_carpa: 99, pescado_inventado: 2 },
            readyDays: { pescado_carpa: -3 },
            harvest: { pescado_carpa: -4, pescado_inventado: 8 }
        }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(Object.values(invalid.fishPond.population).reduce((sum, count) => sum + count, 0), rules.FISH_POND_CAPACITY);
    assert.equal(invalid.fishPond.population.pescado_inventado, undefined);
    assert.ok(invalid.fishPond.readyDays.pescado_carpa >= state.day);
    assert.equal(invalid.fishPond.harvest.pescado_carpa, 0);
});

test('el estanque limita su población, produce tras varios días y recoge cada resultado una vez', () => {
    const state = newState();
    const site = rules.FISH_POND_SITE;
    state.location = 'farm';
    state.player = { x: site.x - 16, y: site.y - 24 };
    state.coins = rules.FISH_POND_COST;

    assert.equal(rules.stockFishInPond(state, 'pescado_carpa').code, 'pond-not-built');
    rules.buildFishPond(state);
    assert.equal(rules.stockFishInPond(state, 'pescado_carpa').code, 'no-fish');

    state.inventory.pescado_carpa = 2;
    state.inventory.pescado_trucha = 2;
    assert.equal(rules.stockFishInPond(state, 'pescado_inventado').code, 'invalid-fish');
    assert.equal(rules.stockFishInPond(state, 'pescado_carpa').code, 'stocked');
    assert.equal(rules.stockFishInPond(state, 'pescado_carpa').code, 'stocked');
    assert.equal(rules.stockFishInPond(state, 'pescado_trucha').code, 'stocked');
    assert.equal(rules.stockFishInPond(state, 'pescado_trucha').code, 'pond-full');
    assert.equal(state.inventory.pescado_carpa, 0);
    assert.equal(state.inventory.pescado_trucha, 1);

    assert.equal(rules.collectFishPondOutput(state, 'pescado_carpa').code, 'not-ready');
    rules.advanceHours(state, 47, cropsById, evolutions);
    assert.equal(state.fishPond.harvest.pescado_carpa, 0);
    rules.advanceHours(state, 24, cropsById, evolutions);
    assert.equal(state.fishPond.harvest.pescado_carpa, 1);
    assert.equal(state.fishPond.harvest.pescado_trucha, 1);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.fishPond, state.fishPond);
    const collected = rules.collectFishPondOutput(restored, 'pescado_carpa');
    assert.equal(collected.quantity, 1);
    assert.equal(restored.inventory.pescado_carpa, 1);
    assert.equal(rules.collectFishPondOutput(restored, 'pescado_carpa').code, 'not-ready');
});

test('la charca se construye con materiales una vez y conserva sus avistamientos', () => {
    const state = newState();
    const site = rules.AMPHIBIAN_POND_SITE;
    state.player = { x: site.x - 16, y: site.y - 24 };

    state.location = 'meadow';
    assert.equal(rules.buildAmphibianPond(state).code, 'wrong-location');
    state.location = 'farm';
    state.player.x -= 100;
    assert.equal(rules.buildAmphibianPond(state).code, 'too-far');

    state.player.x = site.x - 16;
    state.inventory.barro = rules.AMPHIBIAN_POND_MATERIALS.barro - 1;
    state.inventory.flor_silvestre = rules.AMPHIBIAN_POND_MATERIALS.flor_silvestre;
    const missing = rules.buildAmphibianPond(state);
    assert.equal(missing.code, 'not-enough-materials');
    assert.equal(state.inventory.barro, rules.AMPHIBIAN_POND_MATERIALS.barro - 1);
    assert.equal(state.inventory.flor_silvestre, rules.AMPHIBIAN_POND_MATERIALS.flor_silvestre);

    state.inventory.barro = rules.AMPHIBIAN_POND_MATERIALS.barro;
    assert.equal(rules.buildAmphibianPond(state).code, 'built');
    assert.equal(state.amphibianPondBuilt, true);
    assert.equal(state.inventory.barro, 0);
    assert.equal(state.inventory.flor_silvestre, 0);
    assert.equal(rules.buildAmphibianPond(state).code, 'already-built');

    state.discoveredAmphibians = [rules.AMPHIBIAN_SPECIES[0].id];
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(restored.amphibianPondBuilt, true);
    assert.deepEqual(restored.discoveredAmphibians, state.discoveredAmphibians);

    const corrupted = rules.normalizeState({
        ...state,
        discoveredAmphibians: [rules.AMPHIBIAN_SPECIES[0].id, 'anfibio-inventado', rules.AMPHIBIAN_SPECIES[0].id]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupted.discoveredAmphibians, [rules.AMPHIBIAN_SPECIES[0].id]);
});

test('los anfibios aparecen de forma reproducible según estación, clima y horario', () => {
    const state = newState();
    const site = rules.AMPHIBIAN_POND_SITE;
    state.player = { x: site.x - 16, y: site.y - 24 };
    state.inventory.barro = rules.AMPHIBIAN_POND_MATERIALS.barro;
    state.inventory.flor_silvestre = rules.AMPHIBIAN_POND_MATERIALS.flor_silvestre;
    rules.buildAmphibianPond(state);

    const seasonDays = { primavera: 1, verano: 8, otono: 15, invierno: 22 };
    for (const amphibian of rules.AMPHIBIAN_SPECIES) {
        state.day = seasonDays[amphibian.season];
        state.weather = amphibian.weather;
        state.hour = amphibian.fromHour;
        assert.deepEqual(rules.getVisibleAmphibians(state).map((item) => item.id), [amphibian.id]);

        state.hour = amphibian.untilHour;
        assert.deepEqual(rules.getVisibleAmphibians(state), []);
    }

    const amphibian = rules.AMPHIBIAN_SPECIES[0];
    state.day = seasonDays[amphibian.season];
    state.weather = amphibian.weather === 'sunny' ? 'rainy' : 'sunny';
    state.hour = amphibian.fromHour;
    assert.deepEqual(rules.getVisibleAmphibians(state), []);
});

test('observar anfibios exige estar junto a la charca y registra cada especie una sola vez', () => {
    const state = newState();
    const amphibian = rules.AMPHIBIAN_SPECIES[0];
    const site = rules.AMPHIBIAN_POND_SITE;
    state.player = { x: site.x - 16, y: site.y - 24 };
    state.day = { primavera: 1, verano: 8, otono: 15, invierno: 22 }[amphibian.season];
    state.weather = amphibian.weather;
    state.hour = amphibian.fromHour;

    assert.equal(rules.observeAmphibian(state, amphibian.id).code, 'pond-not-built');
    state.location = 'meadow';
    assert.equal(rules.observeAmphibian(state, amphibian.id).code, 'wrong-location');
    state.location = 'farm';
    state.inventory.barro = rules.AMPHIBIAN_POND_MATERIALS.barro;
    state.inventory.flor_silvestre = rules.AMPHIBIAN_POND_MATERIALS.flor_silvestre;
    rules.buildAmphibianPond(state);
    state.player.x -= 100;
    assert.equal(rules.observeAmphibian(state, amphibian.id).code, 'too-far');
    state.player.x = site.x - 16;
    assert.equal(rules.observeAmphibian(state, 'anfibio-inventado').code, 'invalid-amphibian');
    state.weather = amphibian.weather === 'sunny' ? 'rainy' : 'sunny';
    assert.equal(rules.observeAmphibian(state, amphibian.id).code, 'not-available');

    state.weather = amphibian.weather;
    const observed = rules.observeAmphibian(state, amphibian.id);
    assert.equal(observed.code, 'observed');
    assert.equal(rules.observeAmphibian(state, amphibian.id).code, 'already-observed');
    assert.deepEqual(state.discoveredAmphibians, [amphibian.id]);
});

test('la recolección silvestre exige el prado y estar junto al recurso', () => {
    const state = newState();
    const resource = rules.WILD_RESOURCE_DEFINITIONS[0];

    assert.equal(rules.gatherWildResource(state, resource.id).code, 'not-at-resource');
    state.location = 'meadow';
    assert.equal(rules.gatherWildResource(state, resource.id).code, 'not-at-resource');

    state.player = { x: resource.x - 16, y: resource.y - 24 };
    const result = rules.gatherWildResource(state, resource.id);

    assert.equal(result.code, 'gathered');
    assert.equal(state.inventory[resource.id], 1);
    assert.equal(state.wildResourceReadyDays[resource.id], state.day + resource.respawnDays);
    assert.equal(rules.gatherWildResource(state, resource.id).code, 'not-ready');
    assert.equal(rules.gatherWildResource(state, 'recurso-inexistente').code, 'invalid-resource');
});

test('los recursos silvestres respetan el microclima local al recolectarse', () => {
    const state = newState();
    const mushroom = rules.WILD_RESOURCE_DEFINITIONS.find((item) => item.id === 'seta_del_prado');
    state.location = 'meadow';
    state.day = 16;
    state.player = { x: mushroom.x - 16, y: mushroom.y - 24 };

    assert.equal(rules.getLocalWeather(state.day, state.location), 'sunny');
    assert.equal(rules.gatherWildResource(state, mushroom.id).code, 'wrong-weather');
    assert.equal(state.inventory[mushroom.id] || 0, 0);
    assert.equal(rules.getWildResourceAlmanac(state).find((item) => item.id === mushroom.id).available, false);

    state.day = 17;
    assert.equal(rules.getLocalWeather(state.day, state.location), 'rainy');
    assert.equal(rules.getWildResourceAlmanac(state).find((item) => item.id === mushroom.id).available, true);
    assert.equal(rules.gatherWildResource(state, mushroom.id).ok, true);
    assert.equal(state.weather, 'sunny');
});

test('la flor silvestre se recoge, reaparece y conserva su disponibilidad al cargar', () => {
    const state = newState();
    const flower = rules.WILD_RESOURCE_DEFINITIONS.find((item) => item.id === 'flor_silvestre');
    state.location = 'meadow';
    state.player = { x: flower.x - 16, y: flower.y - 24 };

    const result = rules.gatherWildResource(state, flower.id);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.equal(result.ok, true);
    assert.equal(restored.inventory[flower.id], 1);
    assert.equal(restored.wildResourceReadyDays[flower.id], result.nextAvailableDay);
    restored.day = result.nextAvailableDay - 1;
    assert.equal(rules.gatherWildResource(restored, flower.id).code, 'not-ready');
    restored.day = result.nextAvailableDay;
    assert.equal(rules.gatherWildResource(restored, flower.id).code, 'gathered');
});

test('los recursos silvestres reaparecen según el día y se guardan y venden', () => {
    const state = newState();
    const resource = rules.WILD_RESOURCE_DEFINITIONS[0];
    state.location = 'meadow';
    state.player = { x: resource.x - 16, y: resource.y - 24 };
    const result = rules.gatherWildResource(state, resource.id);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.equal(restored.inventory[resource.id], 1);
    assert.equal(restored.wildResourceReadyDays[resource.id], result.nextAvailableDay);
    restored.day = result.nextAvailableDay - 1;
    assert.equal(rules.gatherWildResource(restored, resource.id).code, 'not-ready');
    restored.day = result.nextAvailableDay;
    assert.equal(rules.gatherWildResource(restored, resource.id).code, 'gathered');

    const sale = rules.sellProduce(restored, catalog.crops);
    assert.equal(restored.inventory[resource.id], 0);
    assert.equal(sale.quantity, 2);
    assert.equal(sale.total, resource.sell * 2);
});

test('el herbario oculta los datos hasta recoger cada planta y conserva los descubrimientos', () => {
    const state = newState();
    const unknownEntries = rules.getWildPlantHerbarium(state);

    assert.deepEqual(unknownEntries.map(({ id, name, zone, respawnDays, discovered }) => ({
        id, name, zone, respawnDays, discovered
    })), [
        { id: 'bayas_silvestres', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'hierba_aromatica', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'seta_del_prado', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'seta_lunar', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'flor_silvestre', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'hoja_de_aliso', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'hoja_de_ginkgo', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'hoja_de_arce', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'hoja_de_abeto', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'junco_humedo', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false },
        { id: 'flor_de_loto', name: 'Desconocida', zone: 'Por descubrir', respawnDays: null, discovered: false }
    ]);

    const seasonDays = { primavera: 1, verano: 8, otono: 15, invierno: 22 };
    const seasonNames = { primavera: 'Primavera', verano: 'Verano', otono: 'Otoño', invierno: 'Invierno' };
    const lunarMushroomDay = Array.from({ length: 365 }, (_, index) => index + 1).find((day) =>
        rules.getSeasonForDay(day).id === 'invierno' && rules.getLocalWeather(day, 'deep-forest') === 'rainy'
    );
    state.zoneUnlocks.deepForest = true;
    state.exploredLocations.push('deep-forest');
    for (const resourceId of ['bayas_silvestres', 'hierba_aromatica', 'seta_del_prado', 'seta_lunar', 'flor_silvestre']) {
        const resource = rules.WILD_RESOURCE_DEFINITIONS.find((item) => item.id === resourceId);
        state.location = resource.location;
        state.day = resource.id === 'seta_del_prado' ? 17
            : resource.id === 'seta_lunar' ? lunarMushroomDay : seasonDays[resource.seasons[0]];
        state.player = { x: resource.x - 16, y: resource.y - 24 };
        assert.equal(rules.gatherWildResource(state, resource.id).ok, true);
        assert.deepEqual(rules.getWildPlantHerbarium(state).find((item) => item.id === resource.id), {
            id: resource.id,
            name: resource.name,
            zone: rules.LOCATION_NAMES[resource.location],
            seasonNames: resource.seasons.map((season) => seasonNames[season]),
            respawnDays: resource.respawnDays,
            discovered: true
        });
    }

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getWildPlantHerbarium(restored), rules.getWildPlantHerbarium(state));
});

test('el herbario normaliza descubrimientos inválidos y recupera plantas de guardados antiguos', () => {
    const state = newState();
    state.discoveredWildPlants = ['bayas_silvestres', 'bayas_silvestres', 'no-es-una-planta'];
    state.inventory.hierba_aromatica = 1;

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredWildPlants, ['bayas_silvestres', 'hierba_aromatica']);
    assert.equal(rules.getWildPlantHerbarium(restored).find((item) => item.id === 'hierba_aromatica').discovered, true);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).discoveredWildPlants, []);
});

test('las hojas del valle revelan su forma, zona y estación al recogerlas y conservan el descubrimiento', () => {
    const state = newState();
    const leaves = rules.WILD_RESOURCE_DEFINITIONS.filter((resource) => resource.art === 'leaf');
    const expectedLeaves = [
        { id: 'hoja_de_aliso', location: 'meadow', seasons: ['primavera'], leafShape: 'lanceolate', color: '#88b75b' },
        { id: 'hoja_de_ginkgo', location: 'meadow', seasons: ['verano'], leafShape: 'fan', color: '#e5c852' },
        { id: 'hoja_de_arce', location: 'forest', seasons: ['otono'], leafShape: 'lobed', color: '#c95b4b' },
        { id: 'hoja_de_abeto', location: 'forest', seasons: ['invierno'], leafShape: 'needle', color: '#51775a' }
    ];
    const seasonDays = { primavera: 1, verano: 8, otono: 15, invierno: 22 };
    const seasonNames = { primavera: 'Primavera', verano: 'Verano', otono: 'Otoño', invierno: 'Invierno' };

    assert.deepEqual(leaves.map(({ id, location, seasons, leafShape, color }) => ({
        id, location, seasons, leafShape, color
    })), expectedLeaves);

    for (const leaf of leaves) {
        const hiddenEntry = rules.getWildPlantHerbarium(state).find((entry) => entry.id === leaf.id);
        assert.deepEqual(hiddenEntry, {
            id: leaf.id,
            name: 'Desconocida',
            zone: 'Por descubrir',
            seasonNames: [],
            respawnDays: null,
            discovered: false
        });

        state.player = { x: leaf.x - 16, y: leaf.y - 24 };
        state.day = seasonDays[leaf.seasons[0]];
        state.location = leaf.location === 'meadow' ? 'forest' : 'meadow';
        assert.equal(rules.gatherWildResource(state, leaf.id).code, 'not-at-resource');

        state.location = leaf.location;
        state.day = leaf.seasons[0] === 'primavera' ? 8 : 1;
        assert.equal(rules.gatherWildResource(state, leaf.id).code, 'out-of-season');
        assert.equal(state.inventory[leaf.id], 0);

        state.day = seasonDays[leaf.seasons[0]];
        const result = rules.gatherWildResource(state, leaf.id);
        assert.equal(result.code, 'gathered');
        assert.deepEqual(rules.getWildPlantHerbarium(state).find((entry) => entry.id === leaf.id), {
            id: leaf.id,
            name: leaf.name,
            zone: rules.LOCATION_NAMES[leaf.location],
            seasonNames: [seasonNames[leaf.seasons[0]]],
            respawnDays: leaf.respawnDays,
            discovered: true
        });
        assert.equal(rules.gatherWildResource(state, leaf.id).code, 'not-ready');
        state.day = result.nextAvailableDay;
        assert.equal(rules.gatherWildResource(state, leaf.id).code, 'gathered');
        assert.equal(state.discoveredWildPlants.filter((resourceId) => resourceId === leaf.id).length, 1);
    }

    assert.equal(state.discoveredWildPlants.length, leaves.length);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getWildPlantHerbarium(restored), rules.getWildPlantHerbarium(state));
});

test('la recolección silvestre respeta la estación y conserva los descubrimientos', () => {
    const state = newState();
    const berry = rules.WILD_RESOURCE_DEFINITIONS.find((item) => item.id === 'bayas_silvestres');
    assert.equal(berry.location, 'meadow');
    assert.deepEqual(berry.seasons, ['primavera', 'verano']);
    state.location = 'meadow';
    state.player = { x: berry.x - 16, y: berry.y - 24 };
    state.day = 15;

    assert.equal(rules.gatherWildResource(state, berry.id).code, 'out-of-season');
    assert.equal(state.inventory[berry.id], 0);

    state.day = 8;
    const result = rules.gatherWildResource(state, berry.id);
    assert.equal(result.code, 'gathered');
    assert.ok(state.discoveredWildResources.includes(berry.id));
    assert.equal(rules.getWildResourceAlmanac(state).find((item) => item.id === berry.id).discovered, true);
    assert.equal(rules.getWildResourceAlmanac(state).find((item) => item.id === berry.id).available, false);

    state.day = result.nextAvailableDay;
    assert.equal(rules.getWildResourceAlmanac(state).find((item) => item.id === berry.id).available, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.ok(restored.discoveredWildResources.includes(berry.id));
    assert.equal(restored.wildResourceReadyDays[berry.id], result.nextAvailableDay);
});

test('la recolección silvestre distingue los recursos del bosque y del prado', () => {
    const state = newState();
    const chestnut = rules.WILD_RESOURCE_DEFINITIONS.find((item) => item.id === 'castana_bosque');
    assert.equal(chestnut.location, 'forest');
    state.day = 16;
    state.player = { x: chestnut.x - 16, y: chestnut.y - 24 };

    assert.equal(rules.gatherWildResource(state, chestnut.id).code, 'not-at-resource');
    state.location = 'forest';
    assert.equal(rules.gatherWildResource(state, chestnut.id).code, 'gathered');
    assert.equal(state.inventory[chestnut.id], 1);
});

test('el almanaque oculta nombres silvestres y migra los descubrimientos antiguos', () => {
    const state = newState();
    const berry = rules.WILD_RESOURCE_DEFINITIONS.find((item) => item.id === 'bayas_silvestres');
    const hiddenEntry = rules.getWildResourceAlmanac(state).find((item) => item.id === berry.id);
    assert.equal(hiddenEntry.name, '???');
    assert.equal(hiddenEntry.discovered, false);

    const oldSave = {
        ...state,
        inventory: { ...state.inventory, [berry.id]: 1 },
        wildResourceReadyDays: { [berry.id]: 12 }
    };
    const restored = rules.normalizeState(oldSave, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredWildResources, [berry.id]);
    assert.equal(restored.wildResourceReadyDays[berry.id], 12);
    assert.equal(rules.getWildResourceAlmanac(restored).find((item) => item.id === berry.id).name, berry.name);
});

test('cada recurso silvestre declara una pista y una estación válida en su zona', () => {
    const seasonIds = [1, 8, 15, 22].map((day) => rules.getSeasonForDay(day).id);
    const resources = rules.WILD_RESOURCE_DEFINITIONS;

    assert.ok(resources.some((resource) => resource.location === 'meadow'));
    assert.ok(resources.some((resource) => resource.location === 'forest'));
    assert.ok(resources.some((resource) => resource.location === 'meadow-wetland'));
    assert.ok(resources.some((resource) => resource.location === 'deep-forest'));
    for (const resource of resources) {
        assert.ok(['meadow', 'forest', 'meadow-wetland', 'deep-forest'].includes(resource.location));
        assert.ok(resource.seasons.length > 0);
        assert.ok(resource.seasons.every((seasonId) => seasonIds.includes(seasonId)));
        assert.ok(resource.hint.length > 0);
    }
});

test('minar exige una veta cercana en el Prado, consume usos diarios y entrega su mineral', () => {
    const state = newState();
    const veins = rules.MINERAL_VEIN_DEFINITIONS;
    const vein = veins[0];

    assert.equal(rules.mineMineral(state, vein.id).code, 'wrong-location');
    state.location = 'meadow';
    assert.equal(rules.mineMineral(state, vein.id).code, 'not-at-vein');

    const expectedMinerals = {};
    for (const currentVein of veins) {
        state.player = { x: currentVein.x - 16, y: currentVein.y - 24 };
        const result = rules.mineMineral(state, currentVein.id);
        assert.equal(result.code, 'mined');
        assert.equal(result.mineral.id, currentVein.mineralId);
        expectedMinerals[currentVein.mineralId] = (expectedMinerals[currentVein.mineralId] || 0) + 1;
        assert.equal(state.inventory[currentVein.mineralId], expectedMinerals[currentVein.mineralId]);
    }

    assert.equal(rules.getMiningToolUsesRemaining(state), 0);
    state.mineralVeinReadyDays[vein.id] = state.day;
    state.player = { x: vein.x - 16, y: vein.y - 24 };
    assert.equal(rules.mineMineral(state, vein.id).code, 'no-tool-uses');
    assert.equal(state.inventory[vein.mineralId], veins.filter((item) => item.mineralId === vein.mineralId).length);

    state.day += 1;
    state.mineralVeinReadyDays[vein.id] = state.day;
    assert.equal(rules.mineMineral(state, vein.id).code, 'mined');
    assert.equal(state.inventory[vein.mineralId], veins.filter((item) => item.mineralId === vein.mineralId).length + 1);
    assert.equal(rules.getMiningToolUsesRemaining(state), rules.MINING_TOOL_USES_PER_DAY - 1);
});

test('el pico y las vetas guardan su progreso y normalizan datos inválidos', () => {
    const state = newState();
    const vein = rules.MINERAL_VEIN_DEFINITIONS[0];
    state.location = 'meadow';
    state.player = { x: vein.x - 16, y: vein.y - 24 };
    const result = rules.mineMineral(state, vein.id);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.equal(result.code, 'mined');
    assert.equal(restored.inventory[vein.mineralId], 1);
    assert.equal(restored.mineralVeinReadyDays[vein.id], result.nextAvailableDay);
    assert.equal(rules.getMiningToolUsesRemaining(restored), rules.MINING_TOOL_USES_PER_DAY - 1);

    const invalid = rules.normalizeState({
        ...state,
        miningToolUsesRemaining: 99,
        mineralVeinReadyDays: { [vein.id]: -1, unknown_vein: 20 }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getMiningToolUsesRemaining(invalid), rules.MINING_TOOL_USES_PER_DAY);
    assert.equal(invalid.mineralVeinReadyDays[vein.id], 1);
    assert.equal(invalid.mineralVeinReadyDays.unknown_vein, undefined);
});

test('minar una veta puede encontrar una geoda además del mineral', () => {
    const state = newState();
    const vein = rules.MINERAL_VEIN_DEFINITIONS[0];
    state.location = 'meadow';
    state.player = { x: vein.x - 16, y: vein.y - 24 };

    const found = rules.mineMineral(state, vein.id, () => 0);

    assert.equal(found.ok, true);
    assert.equal(found.geodeFound, true);
    assert.equal(state.inventory[rules.GEODE_DEFINITION.id], 1);
    assert.equal(state.inventory[vein.mineralId], 1);

    const missedState = newState();
    missedState.location = 'meadow';
    missedState.player = { x: vein.x - 16, y: vein.y - 24 };
    const missed = rules.mineMineral(missedState, vein.id, () => 1);
    assert.equal(missed.geodeFound, false);
    assert.equal(missedState.inventory[rules.GEODE_DEFINITION.id], 0);
});

test('abrir una geoda consume una unidad en la herrería y registra su contenido', () => {
    const state = newState();
    state.inventory[rules.GEODE_DEFINITION.id] = 1;

    assert.equal(rules.openGeode(state, () => 0).code, 'wrong-location');
    placeAtSmithy(state);
    state.player = { x: 300, y: 200 };
    assert.equal(rules.openGeode(state, () => 0).code, 'too-far');
    assert.equal(state.inventory[rules.GEODE_DEFINITION.id], 1);

    placeAtSmithy(state);
    const opened = rules.openGeode(state, () => 0);

    assert.equal(opened.ok, true);
    assert.equal(opened.content.id, 'mineral_cobre');
    assert.equal(state.inventory[rules.GEODE_DEFINITION.id], 0);
    assert.equal(state.inventory.mineral_cobre, 1);
    assert.equal(rules.openGeode(state, () => 0).code, 'no-geodes');
    assert.equal(rules.getGeodeCollection(state).find((item) => item.id === opened.content.id).discovered, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.inventory.mineral_cobre, 1);
    assert.deepEqual(restored.discoveredGeodeContents, ['mineral_cobre']);
});

test('las gemas halladas en geodas se pueden colocar y el registro elimina ids inválidos', () => {
    const state = newState();
    placeAtSmithy(state);
    state.inventory[rules.GEODE_DEFINITION.id] = 1;
    const gem = rules.GEODE_REWARD_DEFINITIONS.find((item) => item.decorationId);
    const opened = rules.openGeode(state, () =>
        (rules.GEODE_REWARD_DEFINITIONS.indexOf(gem) + 0.1) / rules.GEODE_REWARD_DEFINITIONS.length
    );

    assert.equal(opened.content.id, gem.id);
    assert.equal(state.inventory[gem.id], 1);
    state.location = 'farm';
    assert.equal(rules.selectDecoration(state, gem.decorationId).ok, true);
    assert.equal(rules.placeDecoration(state, gem.decorationId, { x: 32, y: 160 }).ok, true);

    const restored = rules.normalizeState({
        ...state,
        discoveredGeodeContents: [gem.id, 'contenido_desconocido', gem.id]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.decorations, [{ id: gem.decorationId, x: 32, y: 160 }]);
    assert.deepEqual(restored.discoveredGeodeContents, [gem.id]);
});

test('las mejoras del monumento consumen minerales extraídos en la mina', () => {
    const state = newState();
    const stage = rules.FARM_MONUMENT_STAGES.find((item) =>
        Object.keys(item.materials).some((itemId) => itemId.startsWith('mineral_'))
    );
    assert.ok(stage);
    state.farmMonumentStage = stage.stage - 1;
    state.coins = stage.cost;
    for (const [itemId, quantity] of Object.entries(stage.materials)) {
        if (!itemId.startsWith('mineral_')) {
            state.inventory[itemId] = quantity;
        }
    }

    assert.equal(rules.upgradeFarmMonument(state).code, 'not-enough-materials');
    for (const [itemId, quantity] of Object.entries(stage.materials)) {
        if (itemId.startsWith('mineral_')) {
            state.inventory[itemId] = quantity;
        }
    }
    assert.equal(rules.upgradeFarmMonument(state).ok, true);
});

test('cosechar una planta de rebrote conserva el cultivo y le aplica su tiempo de rebrote', () => {
    const state = newState();
    const tomato = cropsById.tomate;
    state.plots[0] = { cropId: tomato.id, growthHours: tomato.growth.hours, wateredDay: -1 };

    const result = rules.harvestPlot(state, 0, cropsById);

    assert.equal(result.quantity, tomato.growth.yield);
    assert.equal(state.inventory.tomate, tomato.growth.yield);
    assert.equal(state.plots[0].cropId, 'tomate');
    assert.equal(state.plots[0].growthHours, tomato.growth.hours - tomato.growth.regrow_hours);
});

test('una cosecha sin rebrote limpia la parcela y añade el rendimiento al inventario', () => {
    const state = newState();
    const lettuce = cropsById.lechuga;
    state.plots[0] = { cropId: lettuce.id, growthHours: lettuce.growth.hours, wateredDay: -1 };

    const result = rules.harvestPlot(state, 0, cropsById);

    assert.equal(result.quantity, lettuce.growth.yield);
    assert.equal(state.inventory.lechuga, lettuce.growth.yield);
    assert.equal(state.plots[0].cropId, null);
});

test('las decoraciones se compran, seleccionan y conservan al cargar la partida', () => {
    const state = newState();
    const decoration = rules.DECORATION_DEFINITIONS[0];
    const startingCoins = state.coins;

    const purchase = rules.buyDecoration(state, decoration.id);
    assert.equal(purchase.ok, true);
    assert.equal(state.coins, startingCoins - decoration.cost);
    assert.equal(state.inventory[decoration.inventoryId], 1);
    assert.equal(rules.selectDecoration(state, decoration.id).code, 'selected');

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.inventory[decoration.inventoryId], 1);
    assert.equal(restored.selectedDecorationId, decoration.id);
});

test('las decoraciones solo se colocan en espacios libres de la granja', () => {
    const state = newState();
    const decoration = rules.DECORATION_DEFINITIONS[0];
    state.inventory[decoration.inventoryId] = 1;

    const result = rules.placeDecoration(state, decoration.id, { x: 32, y: 160 });
    assert.equal(result.ok, true);
    assert.deepEqual(state.decorations, [{ id: decoration.id, x: 32, y: 160 }]);
    assert.equal(state.inventory[decoration.inventoryId], 0);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.decorations, state.decorations);
    assert.equal(rules.isDecorationPositionAvailable(restored, { x: 32, y: 160 }), false);
});

test('las placas de las decoraciones cercanas se pueden poner, cambiar y quitar', () => {
    const state = newState();
    const decoration = rules.DECORATION_DEFINITIONS[0];
    state.decorations = [{ id: decoration.id, x: 32, y: 160 }];
    state.player = { x: 32, y: 152 };

    const named = rules.setDecorationName(state, 0, '  Rincón verde  ');
    assert.equal(named.ok, true);
    assert.equal(named.name, 'Rincón verde');
    assert.equal(state.decorations[0].name, 'Rincón verde');

    const changed = rules.setDecorationName(state, 0, 'Flores');
    assert.equal(changed.name, 'Flores');
    assert.equal(state.decorations[0].name, 'Flores');

    const removed = rules.setDecorationName(state, 0, null);
    assert.equal(removed.code, 'removed');
    assert.equal(Object.hasOwn(state.decorations[0], 'name'), false);
});

test('las placas rechazan nombres vacíos, demasiado largos y decoraciones lejanas', () => {
    const state = newState();
    const decoration = rules.DECORATION_DEFINITIONS[0];
    state.decorations = [{ id: decoration.id, x: 32, y: 160, name: 'Rincón' }];
    state.player = { x: 32, y: 152 };

    assert.equal(rules.setDecorationName(state, 0, '   ').code, 'empty-name');
    assert.equal(rules.setDecorationName(state, 0, 'A'.repeat(rules.MAX_DECORATION_NAME_LENGTH + 1)).code, 'name-too-long');
    state.player = { x: 400, y: 300 };
    assert.equal(rules.setDecorationName(state, 0, 'Otro').code, 'too-far');
    assert.equal(state.decorations[0].name, 'Rincón');
});

test('la carga conserva las placas válidas y descarta las que exceden el límite', () => {
    const state = newState();
    const decoration = rules.DECORATION_DEFINITIONS[0];
    const restored = rules.normalizeState({
        ...state,
        decorations: [
            { id: decoration.id, x: 32, y: 160, name: '  Rincón verde  ' },
            { id: decoration.id, x: 96, y: 160, name: 'A'.repeat(rules.MAX_DECORATION_NAME_LENGTH + 1) }
        ]
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.decorations, [
        { id: decoration.id, x: 32, y: 160, name: 'Rincón verde' },
        { id: decoration.id, x: 96, y: 160 }
    ]);
});

test('la colocación rechaza parcelas, obstáculos, posiciones fuera del mapa y otras zonas', () => {
    const state = newState();
    const decoration = rules.DECORATION_DEFINITIONS[0];
    state.inventory[decoration.inventoryId] = 4;

    assert.equal(rules.placeDecoration(state, decoration.id, { x: 192, y: 192 }).code, 'occupied');
    assert.equal(rules.placeDecoration(state, decoration.id, { x: 64, y: 64 }).code, 'occupied');
    assert.equal(rules.placeDecoration(state, decoration.id, { x: 737, y: 160 }).code, 'invalid-position');
    state.player = { x: 313, y: 160 };
    assert.equal(rules.placeDecoration(state, decoration.id, { x: 320, y: 160 }).code, 'occupied');
    state.location = 'meadow';
    assert.equal(rules.placeDecoration(state, decoration.id, { x: 32, y: 160 }).code, 'wrong-location');
    assert.equal(state.inventory[decoration.inventoryId], 4);
});

test('fabricar una caja-nido consume materiales y su colocación valida el espacio', () => {
    const state = newState();
    const nestBox = rules.DECORATION_DEFINITIONS.find((item) => item.id === 'caja_nido');

    assert.ok(nestBox);
    assert.equal(rules.craftDecoration(state, nestBox.id).code, 'not-enough-materials');
    assert.equal(state.inventory[nestBox.inventoryId], 0);

    for (const [itemId, quantity] of Object.entries(nestBox.materials)) {
        state.inventory[itemId] = quantity;
    }
    assert.equal(rules.craftDecoration(state, nestBox.id).ok, true);
    assert.equal(state.inventory[nestBox.inventoryId], 1);
    for (const itemId of Object.keys(nestBox.materials)) {
        assert.equal(state.inventory[itemId], 0);
    }

    assert.equal(rules.placeDecoration(state, nestBox.id, { x: 192, y: 192 }).code, 'occupied');
    assert.equal(state.inventory[nestBox.inventoryId], 1);
    state.location = 'meadow';
    assert.equal(rules.placeDecoration(state, nestBox.id, { x: 32, y: 160 }).code, 'wrong-location');
    assert.equal(state.inventory[nestBox.inventoryId], 1);
    state.location = 'farm';
    assert.equal(rules.placeDecoration(state, nestBox.id, { x: 32, y: 160 }).ok, true);
    assert.equal(state.inventory[nestBox.inventoryId], 0);
    assert.deepEqual(state.decorations, [{ id: nestBox.id, x: 32, y: 160 }]);
});

test('la tienda y la mochila rechazan decoraciones desconocidas o sin existencias', () => {
    const state = newState();
    const decoration = rules.DECORATION_DEFINITIONS[0];
    state.coins = 0;

    assert.equal(rules.buyDecoration(state, 'desconocida').code, 'invalid-decoration');
    assert.equal(rules.buyDecoration(state, decoration.id).code, 'not-enough-coins');
    assert.equal(rules.selectDecoration(state, decoration.id).code, 'no-decoration');
    assert.equal(rules.placeDecoration(state, decoration.id, { x: 32, y: 160 }).code, 'no-decoration');
    assert.equal(state.inventory[decoration.inventoryId], 0);
});

test('la carga descarta decoraciones inválidas o duplicadas sin bloquear la partida', () => {
    const state = newState();
    const decoration = rules.DECORATION_DEFINITIONS[0];
    const restored = rules.normalizeState({
        ...state,
        decorations: [null, { id: 'desconocida', x: 32, y: 160 },
            { id: decoration.id, x: 32, y: 160 }, { id: decoration.id, x: 32, y: 160 }]
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.decorations, [{ id: decoration.id, x: 32, y: 160 }]);
});

test('fabricar un tinte natural consume sus materiales y rechaza recetas sin ingredientes', () => {
    const state = newState();
    const recipe = rules.DYE_RECIPE_DEFINITIONS[0];
    const ingredients = Object.entries(recipe.ingredients);
    for (const [itemId, quantity] of ingredients) {
        state.inventory[itemId] = quantity;
    }

    const crafted = rules.craftNaturalDye(state, recipe.id);

    assert.equal(crafted.ok, true);
    assert.equal(state.inventory[recipe.inventoryId], 1);
    for (const [itemId] of ingredients) {
        assert.equal(state.inventory[itemId], 0);
    }
    assert.equal(rules.craftNaturalDye(state, recipe.id).code, 'not-enough-materials');
    assert.equal(rules.craftNaturalDye(state, 'tinte_inexistente').code, 'invalid-dye');
    assert.equal(state.inventory[recipe.inventoryId], 1);
    assert.ok(rules.DYE_RECIPE_DEFINITIONS.every((dye) => dye.ingredients.flor_silvestre === 1));
    const elsewhere = newState();
    elsewhere.location = 'meadow';
    assert.equal(rules.craftNaturalDye(elsewhere, recipe.id).code, 'wrong-location');
});

test('aplicar un tinte consume una unidad y conserva el color de la decoración', () => {
    const state = newState();
    const recipe = rules.DYE_RECIPE_DEFINITIONS[0];
    const decoration = rules.DECORATION_DEFINITIONS[0];
    const secondDecoration = rules.DECORATION_DEFINITIONS[1];
    state.inventory[decoration.inventoryId] = 1;
    state.inventory[secondDecoration.inventoryId] = 1;
    rules.placeDecoration(state, decoration.id, { x: 32, y: 160 });
    rules.placeDecoration(state, secondDecoration.id, { x: 64, y: 160 });
    for (const [itemId, quantity] of Object.entries(recipe.ingredients)) {
        state.inventory[itemId] = quantity;
    }
    rules.craftNaturalDye(state, recipe.id);

    const result = rules.applyNaturalDye(state, recipe.id, 1);

    assert.equal(result.ok, true);
    assert.equal(state.decorations[0].tintId, undefined);
    assert.equal(state.decorations[1].tintId, recipe.id);
    assert.equal(state.inventory[recipe.inventoryId], 0);
    assert.equal(rules.applyNaturalDye(state, recipe.id, 1).code, 'no-dye');
    assert.equal(rules.applyNaturalDye(state, recipe.id, -1).code, 'invalid-decoration-target');
    assert.equal(rules.applyNaturalDye({ ...state, location: 'meadow' }, recipe.id, 1).code, 'wrong-location');
});

test('la carga conserva tintes válidos y descarta colores desconocidos', () => {
    const state = newState();
    const recipe = rules.DYE_RECIPE_DEFINITIONS[0];
    const decoration = rules.DECORATION_DEFINITIONS[0];
    const raw = {
        ...state,
        decorations: [
            { id: decoration.id, x: 32, y: 160, tintId: recipe.id },
            { id: decoration.id, x: 64, y: 160, tintId: 'tinte_inexistente' }
        ],
        inventory: { ...state.inventory, [recipe.inventoryId]: 2 }
    };

    const restored = rules.normalizeState(raw, catalog.crops, evolutions, dialogues);

    assert.equal(restored.decorations[0].tintId, recipe.id);
    assert.deepEqual(restored.decorations[1], { id: decoration.id, x: 64, y: 160 });
    assert.equal(restored.inventory[recipe.inventoryId], 2);
});

test('fabricar un espantapájaros consume materiales y conserva la decoración en la mochila', () => {
    const state = newState();
    const scarecrow = rules.DECORATION_DEFINITIONS.find((item) => item.id === 'espantapajaros');
    state.inventory.hierba_aromatica = 1;
    state.inventory.barro = 1;

    assert.equal(rules.craftScarecrow(state).code, 'not-enough-materials');
    assert.equal(state.inventory.hierba_aromatica, 1);
    assert.equal(state.inventory.barro, 1);

    state.inventory.hierba_aromatica = 2;
    const result = rules.craftScarecrow(state);
    assert.equal(result.ok, true);
    assert.equal(state.inventory.hierba_aromatica, 0);
    assert.equal(state.inventory.barro, 0);
    assert.equal(state.inventory[scarecrow.inventoryId], 1);
});

test('un cuervo forzado roba una cosecha madura fuera del área 3×3 del espantapájaros', () => {
    const state = newState();
    const scarecrow = rules.DECORATION_DEFINITIONS.find((item) => item.id === 'espantapajaros');
    const lettuce = cropsById.lechuga;
    state.inventory[scarecrow.inventoryId] = 1;
    assert.equal(rules.placeDecoration(state, scarecrow.id, { x: 256, y: 160 }).ok, true);
    state.plots[0] = { cropId: lettuce.id, growthHours: lettuce.growth.hours, wateredDay: -1 };
    state.plots[8] = { cropId: lettuce.id, growthHours: lettuce.growth.hours, wateredDay: -1 };

    const events = rules.advanceHours(state, 17, cropsById, evolutions, () => 0);

    assert.equal(state.plots[0].cropId, lettuce.id);
    assert.equal(state.plots[8].cropId, null);
    assert.equal(events.some((event) => event.type === 'crow-stole-crop' && event.plotIndex === 8), true);
});

test('el área del espantapájaros se guarda y una tirada sin cuervos no altera los cultivos', () => {
    const state = newState();
    const scarecrow = rules.DECORATION_DEFINITIONS.find((item) => item.id === 'espantapajaros');
    const lettuce = cropsById.lechuga;
    state.inventory[scarecrow.inventoryId] = 1;
    assert.equal(rules.placeDecoration(state, scarecrow.id, { x: 256, y: 160 }).ok, true);
    state.plots[0] = { cropId: lettuce.id, growthHours: lettuce.growth.hours, wateredDay: -1 };
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.equal(rules.getScarecrowProtectedPlotIndices(restored).includes(0), true);
    const result = rules.resolveCrowAttack(restored, cropsById, () => 0.99);

    assert.equal(result.code, 'no-attack');
    assert.equal(restored.plots[0].cropId, lettuce.id);
});

test('la tienda cobra el precio del catálogo y la venta devuelve monedas', () => {
    const state = newState();
    const carrot = cropsById.zanahoria;

    assert.equal(rules.buySeed(state, carrot, 2).cost, carrot.seed.buy * 2);
    assert.equal(state.inventory.semilla_zanahoria, 2);
    state.inventory.lechuga = 3;
    const result = rules.sellProduce(state, catalog.crops);

    assert.equal(result.quantity, 3);
    const lettucePrice = rules.getWeeklyMarketSalePrice(state, cropsById.lechuga.product,
        cropsById.lechuga.product.sell, catalog.crops);
    assert.equal(result.total, 3 * lettucePrice);
    assert.equal(state.inventory.lechuga, 0);
    assert.equal(state.coins, 24 - carrot.seed.buy * 2 + result.total);
});

test('las semillas favoritas se ordenan primero y no alteran las compras', () => {
    const state = newState();
    const crops = catalog.crops.slice(0, 4);
    const startingCoins = state.coins;
    const startingInventory = { ...state.inventory };

    assert.deepEqual(state.favoriteSeeds, []);
    assert.equal(rules.toggleSeedFavorite(state, crops[2].id, catalog.crops).favorite, true);
    assert.equal(rules.toggleSeedFavorite(state, crops[0].id, catalog.crops).favorite, true);
    assert.equal(rules.toggleSeedFavorite(state, crops[3].id, catalog.crops).favorite, true);
    assert.equal(rules.toggleSeedFavorite(state, crops[1].id, catalog.crops).code, 'favorite-limit');
    assert.deepEqual(rules.getSeedShopCrops(state, catalog.crops).slice(0, 3).map((crop) => crop.id),
        [crops[0].id, crops[2].id, crops[3].id]);

    assert.equal(rules.toggleSeedFavorite(state, crops[2].id, catalog.crops).favorite, false);
    assert.equal(rules.toggleSeedFavorite(state, crops[1].id, catalog.crops).favorite, true);
    assert.equal(rules.toggleSeedFavorite(state, 'cultivo-inexistente', catalog.crops).code, 'invalid-crop');
    assert.equal(state.coins, startingCoins);
    assert.deepEqual(state.inventory, startingInventory);
    assert.equal(state.favoriteSeeds.length, 3);
});

test('las favoritas de semillas persisten y se sanea una lista antigua o corrupta', () => {
    const state = newState();
    const favoriteIds = [catalog.crops[1].id, catalog.crops[0].id, catalog.crops[2].id];
    state.favoriteSeeds = [catalog.crops[1].id, catalog.crops[1].id, 'cultivo-inexistente',
        catalog.crops[0].id, catalog.crops[2].id, catalog.crops[3].id];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.favoriteSeeds, favoriteIds);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).favoriteSeeds, []);
    assert.deepEqual(rules.normalizeState({ ...state, favoriteSeeds: 'incorrecto' },
        catalog.crops, evolutions, dialogues).favoriteSeeds, []);
});

test('la estantería fija semillas poseídas sin consumirlas y refleja existencias agotadas', () => {
    const state = newState();
    state.location = 'house';
    state.houseFurniture = [{ id: 'estanteria', x: 224, y: 224 }];
    const startingInventory = { ...state.inventory };

    const added = rules.toggleHouseSeedShelfCrop(state, 'lechuga', catalog.crops);
    assert.equal(added.ok, true);
    assert.equal(added.favorite, true);
    assert.deepEqual(state.inventory, startingInventory);
    assert.deepEqual(rules.getHouseSeedShelf(state, catalog.crops).map(({ crop, quantity }) => ({
        id: crop.id,
        quantity
    })), [{ id: 'lechuga', quantity: 1 }]);

    state.inventory.semilla_lechuga = 0;
    assert.deepEqual(rules.getHouseSeedShelf(state, catalog.crops).map(({ crop, quantity }) => ({
        id: crop.id,
        quantity
    })), [{ id: 'lechuga', quantity: 0 }]);
    assert.equal(rules.toggleHouseSeedShelfCrop(state, 'lechuga', catalog.crops).favorite, false);
    assert.equal(state.inventory.semilla_lechuga, 0);
    assert.deepEqual(state.houseSeedShelf, []);
});

test('la estantería rechaza semillas no poseídas y limita las variedades fijadas', () => {
    const state = newState();
    state.location = 'house';
    state.houseFurniture = [{ id: 'estanteria', x: 224, y: 224 }];
    const [first, second, third, fourth] = catalog.crops;

    assert.equal(rules.toggleHouseSeedShelfCrop(state, second.id, catalog.crops).code, 'no-seeds');
    for (const crop of [first, second, third]) {
        state.inventory[crop.seed.id] = 1;
        assert.equal(rules.toggleHouseSeedShelfCrop(state, crop.id, catalog.crops).ok, true);
    }
    state.inventory[fourth.seed.id] = 1;
    const startingInventory = { ...state.inventory };

    assert.equal(rules.toggleHouseSeedShelfCrop(state, fourth.id, catalog.crops).code, 'shelf-limit');
    assert.equal(rules.getHouseSeedShelf(state, catalog.crops).length, rules.MAX_HOUSE_SEED_SHELF_CROPS);
    assert.deepEqual(state.inventory, startingInventory);
});

test('la estantería requiere estar en casa y su selección se conserva al normalizar guardados', () => {
    const state = newState();
    state.houseFurniture = [{ id: 'estanteria', x: 224, y: 224 }];
    assert.equal(rules.toggleHouseSeedShelfCrop(state, 'lechuga', catalog.crops).code, 'wrong-location');
    state.location = 'house';
    state.houseFurniture = [];
    assert.equal(rules.toggleHouseSeedShelfCrop(state, 'lechuga', catalog.crops).code, 'no-shelf');

    state.houseFurniture = [{ id: 'estanteria', x: 224, y: 224 }];
    state.houseSeedShelf = [catalog.crops[1].id, catalog.crops[1].id, 'cultivo-inexistente',
        catalog.crops[0].id, catalog.crops[2].id, catalog.crops[3].id];
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.houseSeedShelf,
        [catalog.crops[1].id, catalog.crops[0].id, catalog.crops[2].id]);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).houseSeedShelf, []);
    assert.deepEqual(rules.normalizeState({ ...state, houseSeedShelf: 'incorrecto' },
        catalog.crops, evolutions, dialogues).houseSeedShelf, []);
});

test('cada semilla fijada funciona como acceso directo sin consumir existencias', () => {
    const crop = catalog.crops.find((item) => item.id !== 'lechuga' && !item.greenhouseOnly);
    const state = newState();
    state.location = 'house';
    state.houseFurniture = [{ id: 'estanteria', x: 224, y: 224 }];
    state.inventory[crop.seed.id] = 1;

    assert.equal(rules.selectHouseSeedShelfCrop(state, crop.id, catalog.crops).code, 'not-on-shelf');
    assert.equal(rules.toggleHouseSeedShelfCrop(state, crop.id, catalog.crops).ok, true);
    const startingInventory = { ...state.inventory };

    assert.equal(rules.selectHouseSeedShelfCrop(state, crop.id, catalog.crops).ok, true);
    assert.equal(state.selectedSeed, crop.id);
    assert.deepEqual(state.inventory, startingInventory);
    state.inventory[crop.seed.id] = 0;
    assert.equal(rules.selectHouseSeedShelfCrop(state, crop.id, catalog.crops).code, 'no-seeds');
});

test('la estantería conserva accesos de invernadero sin permitir plantarlos fuera', () => {
    const crop = catalog.crops.find((item) => item.greenhouseOnly);
    const state = newState();
    state.location = 'house';
    state.houseFurniture = [{ id: 'estanteria', x: 224, y: 224 }];
    state.inventory[crop.seed.id] = 1;

    assert.equal(rules.toggleHouseSeedShelfCrop(state, crop.id, catalog.crops).ok, true);
    assert.equal(rules.selectHouseSeedShelfCrop(state, crop.id, catalog.crops).code, 'greenhouse-only');
    state.greenhouseBuilt = true;
    assert.equal(rules.selectHouseSeedShelfCrop(state, crop.id, catalog.crops).ok, true);
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(restored.selectedSeed, crop.id);
    assert.equal(rules.plantSeed(state, 0, crop.id, cropsById).code, 'greenhouse-only');

    state.houseSeedShelf = [];
    assert.equal(rules.normalizeState(state, catalog.crops, evolutions, dialogues).selectedSeed,
        catalog.crops.find((item) => !item.greenhouseOnly).id);
});

test('el panel de la estantería enlaza la lista, los accesos y sus estilos', () => {
    assert.match(htmlSource, /id="house-seed-shelf-panel"/);
    assert.match(htmlSource, /id="house-seed-shelf-list"/);
    assert.match(gameSource, /type: 'house-seed-shelf'/);
    assert.match(gameSource, /rules\.selectHouseSeedShelfCrop/);
    assert.match(styleSource, /\.house-seed-shelf-entry/);
});

test('el mercader ambulante visita días fijos y rota su inventario de forma reproducible', () => {
    const firstVisit = rules.getTravelingMerchantVisit(4, catalog.crops);
    const nextVisit = rules.getTravelingMerchantVisit(11, catalog.crops);

    assert.equal(rules.getTravelingMerchantVisit(3, catalog.crops), null);
    assert.deepEqual(firstVisit, rules.getTravelingMerchantVisit(4, catalog.crops));
    assert.deepEqual(firstVisit.products, rules.getTravelingMerchantVisit(32, catalog.crops).products);
    assert.notDeepEqual(
        firstVisit.products.map((item) => item.itemId),
        nextVisit.products.map((item) => item.itemId)
    );
    assert.equal(firstVisit.products.length, 3);
});

test('el mercader cobra una compra una vez y agota las existencias del producto', () => {
    const state = newState();
    state.day = 4;
    state.location = 'market-quarter';
    state.player = {
        x: rules.MARKET_QUARTER_TRAVELING_MERCHANT_STALL.centerX - 16,
        y: rules.MARKET_QUARTER_TRAVELING_MERCHANT_STALL.centerY - 24
    };
    state.coins = 100;
    const offer = rules.getTravelingMerchantVisit(state.day, catalog.crops).products[0];
    const startingCoins = state.coins;

    const purchase = rules.buyTravelingMerchantProduct(state, offer.itemId, catalog.crops);
    assert.equal(purchase.ok, true);
    assert.equal(state.coins, startingCoins - offer.price);
    assert.equal(state.inventory[offer.itemId], 1);
    assert.deepEqual(state.travelingMerchantPurchases, [offer.itemId]);

    const repeatedPurchase = rules.buyTravelingMerchantProduct(state, offer.itemId, catalog.crops);
    assert.equal(repeatedPurchase.code, 'already-purchased');
    assert.equal(state.coins, startingCoins - offer.price);
    assert.equal(state.inventory[offer.itemId], 1);

    state.hour = 23;
    rules.advanceHours(state, 1, cropsById, evolutions, () => 0);
    assert.equal(state.day, 5);
    assert.deepEqual(state.travelingMerchantPurchases, []);
});

test('el mercader ambulante rechaza compras fuera de fecha, lejos o sin monedas', () => {
    const state = newState();
    const itemId = 'semilla_patata';
    state.day = 3;
    assert.equal(rules.buyTravelingMerchantProduct(state, itemId, catalog.crops).code, 'not-visiting');

    state.day = 4;
    assert.equal(rules.buyTravelingMerchantProduct(state, itemId, catalog.crops).code, 'wrong-location');
    state.location = 'market-quarter';
    state.player = { x: 0, y: 0 };
    assert.equal(rules.buyTravelingMerchantProduct(state, itemId, catalog.crops).code, 'too-far');

    state.player = {
        x: rules.MARKET_QUARTER_TRAVELING_MERCHANT_STALL.centerX - 16,
        y: rules.MARKET_QUARTER_TRAVELING_MERCHANT_STALL.centerY - 24
    };
    state.coins = 0;
    const purchase = rules.buyTravelingMerchantProduct(state, itemId, catalog.crops);
    assert.equal(purchase.code, 'not-enough-coins');
    assert.equal(state.inventory[itemId] || 0, 0);
    assert.deepEqual(state.travelingMerchantPurchases, []);
});

test('las compras del mercader persisten y se normalizan al cargar la partida', () => {
    const state = newState();
    state.day = 4;
    state.location = 'market-quarter';
    state.zoneUnlocks.marketQuarter = true;
    state.player = {
        x: rules.MARKET_QUARTER_TRAVELING_MERCHANT_STALL.centerX - 16,
        y: rules.MARKET_QUARTER_TRAVELING_MERCHANT_STALL.centerY - 24
    };
    const offer = rules.getTravelingMerchantVisit(state.day, catalog.crops).products[0];
    assert.equal(rules.buyTravelingMerchantProduct(state, offer.itemId, catalog.crops).ok, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.travelingMerchantPurchases, [offer.itemId]);
    assert.equal(rules.buyTravelingMerchantProduct(restored, offer.itemId, catalog.crops).code, 'already-purchased');

    const corruptSave = rules.normalizeState({
        ...state,
        travelingMerchantPurchases: [offer.itemId, offer.itemId, 'producto_desconocido']
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corruptSave.travelingMerchantPurchases, [offer.itemId]);

    const oldSave = rules.normalizeState({ version: 1, day: 4 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.travelingMerchantPurchases, []);
});

test('el mercado baja el precio del cultivo vendido en cantidad y conserva la tendencia', () => {
    const state = newState();
    const crop = cropsById.zanahoria;
    const basePrice = rules.getHarvestQualityPrice(crop.product, 'normal');
    state.inventory[crop.product.id] = 10;

    const sale = rules.sellProduce(state, catalog.crops);
    assert.equal(sale.total, rules.getWeeklyMarketSalePrice(state, crop.product, basePrice, catalog.crops) * 10);
    assert.equal(rules.getCropMarketQuote(state, crop).pricePercent, 100);

    state.hour = 20;
    rules.sleep(state, cropsById, evolutions);
    const quote = rules.getCropMarketQuote(state, crop);
    assert.equal(quote.pricePercent, 90);
    assert.equal(quote.price, Math.ceil(basePrice * 0.9));
    assert.equal(quote.trend, 'down');
    assert.equal(quote.recentSales, 10);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getCropMarketQuote(restored, crop), quote);
});

test('el mercado limita los precios y los recupera tras días sin ventas', () => {
    const crop = cropsById.zanahoria;
    const state = rules.normalizeState({
        ...newState(),
        marketPricePercents: { [crop.product.id]: 65, producto_desconocido: 120 },
        marketSalesHistory: [{ day: 1, quantities: { [crop.product.id]: -4, producto_desconocido: 20 } }],
        marketPriceTrends: { [crop.product.id]: 'invalid' }
    }, catalog.crops, evolutions, dialogues);

    assert.equal(rules.getCropMarketQuote(state, crop).pricePercent, 70);
    assert.equal(rules.getCropMarketQuote(state, crop).trend, 'steady');
    state.hour = 20;
    rules.sleep(state, cropsById, evolutions);
    assert.equal(rules.getCropMarketQuote(state, crop).pricePercent, 75);
    assert.equal(rules.getCropMarketQuote(state, crop).trend, 'up');

    const legacySave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getCropMarketQuote(legacySave, crop).pricePercent, 100);
    assert.equal(rules.getCropMarketQuote(legacySave, crop).trend, 'steady');
});

test('el calendario anuncia un visitante por semana y rota al comenzar la siguiente', () => {
    const firstWeek = rules.getWeeklyVisitor(6, catalog.crops);
    const visitDay = rules.getWeeklyVisitor(7, catalog.crops);
    const nextWeek = rules.getWeeklyVisitor(8, catalog.crops);
    const restored = rules.normalizeState({ ...newState(), day: 8 }, catalog.crops, evolutions, dialogues);

    assert.equal(firstWeek.id, visitDay.id);
    assert.equal(firstWeek.arrivalDay, 7);
    assert.equal(firstWeek.isToday, false);
    assert.equal(visitDay.isToday, true);
    assert.deepEqual(firstWeek.products.map((product) => product.id), ['lechuga', 'zanahoria']);
    assert.equal(nextWeek.arrivalDay, 14);
    assert.notEqual(nextWeek.id, firstWeek.id);
    assert.equal(rules.getWeeklyVisitor(restored.day, catalog.crops).id, nextWeek.id);
    assert.equal(rules.getWeeklyVisitor(29, catalog.crops).id, firstWeek.id);
    assert.equal(rules.getWeeklyVisitor(0, catalog.crops), null);
});

test('solo el visitante del día paga la prima anunciada además del precio de mercado', () => {
    const visitor = rules.getWeeklyVisitor(7, catalog.crops);
    const targetCrop = catalog.crops.find((crop) => crop.product.id === visitor.products[0].id);
    const targetBasePrice = rules.getHarvestQualityPrice(targetCrop.product, 'normal', 120);
    const state = rules.createInitialState(catalog.crops);
    state.marketPricePercents[targetCrop.product.id] = 120;
    state.marketPricePercents.tomate = 120;
    state.inventory[targetCrop.product.id] = 2;
    state.inventory.tomate = 1;

    state.day = 6;
    assert.equal(rules.getVisitorBonusPercent(state, targetCrop.product.id), 0);
    const targetWeeklyPrice = rules.getWeeklyMarketSalePrice(state, targetCrop.product, targetBasePrice, catalog.crops);
    const tomatoBasePrice = rules.getHarvestQualityPrice(cropsById.tomate.product, 'normal', 120);
    const tomatoWeeklyPrice = rules.getWeeklyMarketSalePrice(state, cropsById.tomate.product,
        tomatoBasePrice, catalog.crops);
    const beforeVisit = rules.sellProduce(state, catalog.crops);
    assert.equal(beforeVisit.total, targetWeeklyPrice * 2 + tomatoWeeklyPrice);

    state.day = 7;
    state.inventory[targetCrop.product.id] = 2;
    state.inventory.tomate = 1;
    const expectedVisitorPrice = Math.ceil(targetBasePrice * 1.5);
    assert.equal(rules.getVisitorSalePrice(state, targetCrop.product), expectedVisitorPrice);
    const expectedVisitorWeeklyPrice = rules.getWeeklyMarketSalePrice(state, targetCrop.product,
        expectedVisitorPrice, catalog.crops);
    const visitSale = rules.sellProduce(state, catalog.crops);
    assert.equal(rules.getVisitorBonusPercent(state, targetCrop.product.id), 50);
    assert.equal(rules.getVisitorBonusPercent(state, 'tomate'), 0);
    assert.equal(visitSale.total, expectedVisitorWeeklyPrice * 2 + tomatoWeeklyPrice);
    assert.equal(visitSale.visitorBonus, (expectedVisitorPrice - targetBasePrice) * 2);
    assert.equal(visitSale.weeklyMarketBonus,
        (expectedVisitorWeeklyPrice - expectedVisitorPrice) * 2 + tomatoWeeklyPrice - tomatoBasePrice);
    assert.equal(visitSale.quantity, 3);
    assert.equal(state.inventory[targetCrop.product.id], 0);
});

test('el mercado semanal ofrece dos productos reproducibles y normaliza la semana guardada', () => {
    const firstWeek = rules.getWeeklyMarket(1, catalog.crops);
    const lastDayOfFirstWeek = rules.getWeeklyMarket(7, catalog.crops);
    const secondWeek = rules.getWeeklyMarket(8, catalog.crops);

    assert.equal(firstWeek.productIds.length, 2);
    assert.deepEqual(firstWeek.productIds, lastDayOfFirstWeek.productIds);
    assert.equal(firstWeek.week, 1);
    assert.equal(secondWeek.week, 2);
    assert.notDeepEqual(firstWeek.productIds, secondWeek.productIds);
    assert.ok(firstWeek.productIds.every((id) => rules.getSellableProducts(catalog.crops)
        .some((product) => product.id === id)));

    const state = rules.createInitialState(catalog.crops);
    state.day = 8;
    state.weeklyMarket = { week: secondWeek.week, productIds: [...secondWeek.productIds] };
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.weeklyMarket, state.weeklyMarket);

    const corruptSave = rules.normalizeState({
        ...state,
        weeklyMarket: { week: 1, productIds: ['producto_desconocido', 'producto_desconocido'] }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corruptSave.weeklyMarket, restored.weeklyMarket);

    const advancingState = rules.createInitialState(catalog.crops);
    advancingState.day = 7;
    advancingState.hour = 20;
    rules.advanceHours(advancingState, 4, cropsById, evolutions, () => 0.99);
    assert.equal(advancingState.day, 8);
    assert.deepEqual(advancingState.weeklyMarket, restored.weeklyMarket);

    const oldSave = rules.normalizeState({ version: 1, day: 15 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.weeklyMarket, {
        week: 3,
        productIds: rules.getWeeklyMarket(15, catalog.crops).productIds
    });
});

test('la oferta semanal solo paga la prima a sus productos y una vez por unidad', () => {
    const market = rules.getWeeklyMarket(1, catalog.crops);
    const offeredProduct = market.products[0];
    const otherProduct = rules.getSellableProducts(catalog.crops)
        .find((product) => !market.productIds.includes(product.id));
    const state = rules.createInitialState(catalog.crops);
    const offeredCrop = catalog.crops.find((crop) => crop.product.id === offeredProduct.id);
    const otherCrop = catalog.crops.find((crop) => crop.product.id === otherProduct.id);
    state.inventory[offeredProduct.id] = 2;
    state.inventory[otherProduct.id] = 1;

    const offeredBasePrice = offeredCrop
        ? rules.getVisitorSalePrice(state, offeredProduct, 'normal')
        : offeredProduct.sell;
    const otherBasePrice = otherCrop
        ? rules.getVisitorSalePrice(state, otherProduct, 'normal')
        : otherProduct.sell;
    const offeredPrice = rules.getWeeklyMarketSalePrice(state, offeredProduct, offeredBasePrice, catalog.crops);
    assert.equal(rules.getWeeklyMarketBonusPercent(state, offeredProduct.id, catalog.crops), 25);
    assert.equal(rules.getWeeklyMarketBonusPercent(state, otherProduct.id, catalog.crops), 0);

    const sale = rules.sellProduce(state, catalog.crops);
    assert.equal(sale.total, offeredPrice * 2 + otherBasePrice);
    assert.equal(sale.weeklyMarketBonus, (offeredPrice - offeredBasePrice) * 2);
    assert.equal(sale.quantity, 3);
    assert.equal(state.inventory[offeredProduct.id], 0);

    const repeatedSale = rules.sellProduce(state, catalog.crops);
    assert.equal(repeatedSale.quantity, 0);
    assert.equal(repeatedSale.weeklyMarketBonus, 0);
});

test('la reputación comercial mejora el pago por ventas y persiste entre partidas', () => {
    const state = newState();
    const startingCoins = state.coins;

    assert.equal(rules.getCommercialReputation(state.commercialSales).level, 0);
    const earlySale = rules.recordCommercialSale(state, 4, 100);
    assert.equal(earlySale.level, 0);
    assert.equal(earlySale.bonus, 0);

    const firstLevel = rules.recordCommercialSale(state, 1, 100);
    assert.equal(firstLevel.level, 1);
    assert.equal(firstLevel.bonus, 5);
    assert.equal(state.coins, startingCoins + 5);

    const secondLevel = rules.recordCommercialSale(state, 10, 200);
    assert.equal(secondLevel.level, 2);
    assert.equal(secondLevel.bonus, 20);
    assert.equal(secondLevel.levelUp, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.commercialSales, 15);
    assert.equal(rules.getCommercialReputation(restored.commercialSales).bonusPercent, 10);

    const legacySave = rules.normalizeState({ version: 1, coins: 12 }, catalog.crops, evolutions, dialogues);
    assert.equal(legacySave.commercialSales, 0);
    const invalidSave = rules.normalizeState({ ...state, commercialSales: -3 }, catalog.crops, evolutions, dialogues);
    assert.equal(invalidSave.commercialSales, 0);

    const coinsBeforeInvalidSale = restored.coins;
    assert.equal(rules.recordCommercialSale(restored, 0, 500).code, 'no-sale');
    assert.equal(restored.commercialSales, 15);
    assert.equal(restored.coins, coinsBeforeInvalidSale);

    const thirdLevel = rules.recordCommercialSale(restored, 15, 200);
    assert.equal(thirdLevel.level, 3);
    assert.equal(thirdLevel.bonus, 30);
});

test('las conversaciones enseñan recetas una sola vez y el descubrimiento se conserva', () => {
    const state = newState();

    assert.deepEqual(state.discoveredCookingRecipes, ['ensalada_campesina']);
    assert.deepEqual(rules.discoverCookingRecipesFromConversation(state, 'anciana').map((recipe) => recipe.id),
        ['sopa_del_huerto', 'te_montana']);
    assert.deepEqual(rules.discoverCookingRecipesFromConversation(state, 'anciana'), []);
    assert.deepEqual(rules.discoverCookingRecipesFromConversation(state, 'tendero'), []);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredCookingRecipes, ['ensalada_campesina', 'sopa_del_huerto', 'te_montana']);
    const invalid = rules.normalizeState({ ...state, discoveredCookingRecipes: ['sopa_del_huerto', 'receta-falsa', 'sopa_del_huerto'] },
        catalog.crops, evolutions, dialogues);
    assert.deepEqual(invalid.discoveredCookingRecipes, ['sopa_del_huerto']);
    const legacy = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.discoveredCookingRecipes, ['ensalada_campesina']);
    assert.equal(legacy.recipeBookVersion, 1);

    const legacyCook = rules.normalizeState({ version: 1, inventory: { sopa_del_huerto: 1 } },
        catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacyCook.discoveredCookingRecipes, ['ensalada_campesina', 'sopa_del_huerto']);
});

test('el recetario muestra las recetas conocidas y sus cantidades sin modificar la mochila', () => {
    const state = newState();
    rules.discoverCookingRecipesFromConversation(state, 'anciana');
    rules.discoverCookingRecipesFromConversation(state, 'panadero');
    rules.discoverCookingRecipesFromConversation(state, 'granjera');
    state.inventory.lechuga = 2;
    state.inventory.zanahoria = 1;
    state.inventory.huevo = 2;
    state.inventory.patata = 1;
    const inventoryBefore = { ...state.inventory };

    const recipes = rules.getCookingRecipeBook(state);
    const salad = recipes.find((recipe) => recipe.id === 'ensalada_campesina');
    const soup = recipes.find((recipe) => recipe.id === 'sopa_del_huerto');
    const tortilla = recipes.find((recipe) => recipe.id === 'tortilla_gallinera');

    assert.equal(recipes.length, rules.COOKING_RECIPES.length);
    assert.deepEqual(salad.ingredients, [
        { itemId: 'lechuga', required: 1, available: 2 },
        { itemId: 'tomate', required: 1, available: 0 }
    ]);
    assert.equal(salad.canCook, false);
    assert.deepEqual(soup.ingredients, [
        { itemId: 'zanahoria', required: 1, available: 1 },
        { itemId: 'patata', required: 1, available: 1 }
    ]);
    assert.equal(soup.canCook, true);
    assert.deepEqual(tortilla.ingredients, [
        { itemId: 'huevo', required: 1, available: 2 },
        { itemId: 'patata', required: 1, available: 1 }
    ]);
    assert.equal(tortilla.canCook, true);
    assert.deepEqual(state.inventory, inventoryBefore);
});

test('las recetas conocidas se pueden marcar y quitar de favoritas para filtrar el recetario', () => {
    const state = newState();
    const recipeId = rules.COOKING_RECIPES[0].id;

    assert.equal(rules.toggleCookingFavorite(state, recipeId).code, 'favorited');
    assert.deepEqual(rules.getCookingRecipeBook(state, { favoritesOnly: true }).map((recipe) => recipe.id), [recipeId]);
    assert.equal(rules.getCookingRecipeBook(state).find((recipe) => recipe.id === recipeId).favorite, true);

    assert.equal(rules.toggleCookingFavorite(state, recipeId).code, 'unfavorited');
    assert.deepEqual(rules.getCookingRecipeBook(state, { favoritesOnly: true }), []);
    assert.equal(rules.toggleCookingFavorite(state, 'receta-inexistente').code, 'invalid-recipe');
    assert.deepEqual(state.favoriteCookingRecipes, []);
});

test('las favoritas válidas sobreviven al guardado y se sanea el recetario antiguo o corrupto', () => {
    const state = newState();
    const recipeIds = rules.COOKING_RECIPES.slice(0, 2).map((recipe) => recipe.id);
    state.favoriteCookingRecipes = [recipeIds[0], recipeIds[0], 'receta-inexistente', recipeIds[1]];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.favoriteCookingRecipes, recipeIds);
    assert.deepEqual(rules.getCookingRecipeBook(restored, { favoritesOnly: true }).map((recipe) => recipe.id), recipeIds);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues)
        .favoriteCookingRecipes, []);
    assert.deepEqual(rules.normalizeState({ ...state, favoriteCookingRecipes: 'incorrecto' },
        catalog.crops, evolutions, dialogues).favoriteCookingRecipes, []);
});

test('el recetario oculta recetas desconocidas y no permite cocinarlas', () => {
    const state = newState();
    state.location = 'house';
    state.inventory.zanahoria = 1;
    state.inventory.patata = 1;
    const inventoryBefore = { ...state.inventory };
    const book = rules.getCookingRecipeBook(state);
    const soup = book.find((recipe) => recipe.id === 'sopa_del_huerto');

    assert.equal(soup.known, false);
    assert.equal(soup.name, 'Receta por descubrir');
    assert.deepEqual(soup.ingredients, []);
    assert.equal(soup.product, null);
    assert.equal(soup.discoveryHint, 'Habla con la Anciana.');
    assert.equal(soup.canCook, false);
    assert.equal(rules.cookRecipe(state, 'sopa_del_huerto').code, 'unknown-recipe');
    assert.deepEqual(state.inventory, inventoryBefore);

    rules.discoverCookingRecipesFromConversation(state, 'anciana');
    assert.equal(rules.cookRecipe(state, 'sopa_del_huerto').ok, true);
    assert.equal(state.inventory.sopa_del_huerto, 1);
});

test('cocinar en casa consume los ingredientes y conserva y permite vender el plato', () => {
    const state = newState();
    const recipe = rules.COOKING_RECIPES.find((item) => item.id === 'ensalada_campesina');
    state.inventory.lechuga = 1;
    state.inventory.tomate = 1;

    assert.equal(rules.cookRecipe(state, recipe.id).code, 'not-in-kitchen');
    state.location = 'house';
    const result = rules.cookRecipe(state, recipe.id);

    assert.equal(result.ok, true);
    assert.equal(result.code, 'cooked');
    assert.equal(state.inventory.lechuga, 0);
    assert.equal(state.inventory.tomate, 0);
    assert.equal(state.inventory[recipe.product.id], 1);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.inventory[recipe.product.id], 1);
    const sale = rules.sellProduce(restored, catalog.crops);
    assert.equal(sale.quantity, 1);
    assert.equal(sale.total, recipe.product.sell);
    assert.equal(restored.inventory[recipe.product.id], 0);
});

test('el recetario calcula cuántas porciones permiten los ingredientes disponibles', () => {
    const state = newState();
    state.inventory.lechuga = 5;
    state.inventory.tomate = 2;

    let recipe = rules.getCookingRecipeBook(state).find((item) => item.id === 'ensalada_campesina');
    assert.equal(recipe.maxServings, 2);
    assert.equal(recipe.canCook, true);

    state.inventory.tomate = 0;
    recipe = rules.getCookingRecipeBook(state).find((item) => item.id === 'ensalada_campesina');
    assert.equal(recipe.maxServings, 0);
    assert.equal(recipe.canCook, false);
});

test('cocinar varias porciones consume ingredientes exactos y aplica el bonus artesanal por porción', () => {
    const state = newState();
    state.location = 'house';
    state.farmSpecializationId = 'agricultura_artesanal';
    state.inventory.lechuga = 3;
    state.inventory.tomate = 2;

    const result = rules.cookRecipe(state, 'ensalada_campesina', 2);

    assert.equal(result.ok, true);
    assert.equal(result.servings, 2);
    assert.equal(result.quantity, 4);
    assert.equal(state.inventory.lechuga, 1);
    assert.equal(state.inventory.tomate, 0);
    assert.equal(state.inventory.ensalada_campesina, 4);
});

test('cada tanda cocinada se registra con su producción y el resumen agrupa por receta', () => {
    const state = newState();
    state.location = 'house';
    state.day = 6;
    state.farmSpecializationId = 'agricultura_artesanal';
    state.inventory.lechuga = 3;
    state.inventory.tomate = 2;

    const first = rules.cookRecipe(state, 'ensalada_campesina', 2);
    state.day = 7;
    state.inventory.lechuga = 1;
    state.inventory.tomate = 1;
    const second = rules.cookRecipe(state, 'ensalada_campesina');

    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
    assert.deepEqual(state.cookingBatchHistory, [
        { recipeId: 'ensalada_campesina', day: 6, servings: 2, quantity: 4 },
        { recipeId: 'ensalada_campesina', day: 7, servings: 1, quantity: 2 }
    ]);
    assert.deepEqual(rules.getCookingBatchSummary(state), [{
        recipeId: 'ensalada_campesina',
        recipeName: 'Ensalada campesina',
        productId: 'ensalada_campesina',
        productName: 'Ensalada campesina',
        batches: 2,
        servings: 3,
        quantity: 6
    }]);
});

test('consultar el historial no altera la partida y los guardados antiguos o corruptos se sanean', () => {
    const state = newState();
    state.location = 'house';
    state.day = 4;
    state.inventory.lechuga = 1;
    state.inventory.tomate = 1;
    rules.cookRecipe(state, 'ensalada_campesina');
    const inventoryBefore = { ...state.inventory };
    const historyBefore = JSON.parse(JSON.stringify(state.cookingBatchHistory));

    assert.equal(rules.getCookingBatchHistory(state)[0].recipeName, 'Ensalada campesina');
    assert.equal(rules.getCookingBatchSummary(state)[0].quantity, 1);
    assert.deepEqual(state.inventory, inventoryBefore);
    assert.deepEqual(state.cookingBatchHistory, historyBefore);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.cookingBatchHistory, historyBefore);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).cookingBatchHistory, []);
    const firstSlot = rules.createSaveSlot([], state);
    const secondSlot = rules.createSaveSlot(firstSlot.slots, newState());
    assert.deepEqual(rules.normalizeState(firstSlot.slot.state, catalog.crops, evolutions, dialogues).cookingBatchHistory, historyBefore);
    assert.deepEqual(rules.normalizeState(secondSlot.slot.state, catalog.crops, evolutions, dialogues).cookingBatchHistory, []);
    const corrupt = rules.normalizeState({
        ...state,
        cookingBatchHistory: [
            ...historyBefore,
            { recipeId: 'receta-falsa', day: 4, servings: 1, quantity: 1 },
            { recipeId: 'ensalada_campesina', day: 5, servings: 1, quantity: 1 },
            { recipeId: 'ensalada_campesina', day: 4, servings: -1, quantity: 1 }
        ]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupt.cookingBatchHistory, historyBefore);
});

test('cocinar tandas rechaza cantidades inválidas o superiores a las existencias sin consumir nada', () => {
    const state = newState();
    state.location = 'house';
    state.inventory.lechuga = 2;
    state.inventory.tomate = 1;
    const inventoryBefore = { ...state.inventory };

    for (const servings of [0, -1, 1.5, NaN, '2']) {
        assert.equal(rules.cookRecipe(state, 'ensalada_campesina', servings).code, 'invalid-quantity');
        assert.deepEqual(state.inventory, inventoryBefore);
        assert.deepEqual(state.cookingBatchHistory, []);
    }

    const tooMany = rules.cookRecipe(state, 'ensalada_campesina', 2);
    assert.equal(tooMany.code, 'not-enough-ingredients');
    assert.equal(tooMany.maxServings, 1);
    assert.deepEqual(state.inventory, inventoryBefore);
    assert.deepEqual(state.cookingBatchHistory, []);
});

test('una receta desconocida o sin ingredientes no modifica la mochila', () => {
    const state = newState();
    state.location = 'house';
    state.inventory.lechuga = 1;
    const inventoryBefore = { ...state.inventory };

    assert.equal(rules.cookRecipe(state, 'receta-inexistente').code, 'invalid-recipe');
    assert.equal(rules.cookRecipe(state, 'ensalada_campesina').code, 'not-enough-ingredients');
    assert.deepEqual(state.inventory, inventoryBefore);
});

test('las conversaciones descubren recetas estacionales con temporada e ingredientes visibles', () => {
    const state = newState();
    const seasonalRecipes = [
        { npcId: 'pescador', id: 'tarta_frutos_primavera', day: 1, seasonId: 'primavera', seasonName: 'Primavera', ingredients: ['fresa', 'bayas_silvestres'] },
        { npcId: 'maestro', id: 'guiso_maiz_verano', day: 8, seasonId: 'verano', seasonName: 'Verano', ingredients: ['maiz', 'tomate'] },
        { npcId: 'medica', id: 'crema_calabaza_otono', day: 15, seasonId: 'otono', seasonName: 'Otoño', ingredients: ['calabaza', 'seta_del_prado'] },
        { npcId: 'posadera', id: 'sopa_hongo_invierno', day: 22, seasonId: 'invierno', seasonName: 'Invierno', ingredients: ['hongo_luminoso', 'zanahoria'] }
    ];

    for (const seasonalRecipe of seasonalRecipes) {
        const hidden = rules.getCookingRecipeBook(state).find((recipe) => recipe.id === seasonalRecipe.id);
        assert.equal(hidden.known, false);
        assert.equal(hidden.seasonId, seasonalRecipe.seasonId);
        assert.equal(hidden.seasonName, seasonalRecipe.seasonName);
        assert.deepEqual(hidden.ingredients.map((ingredient) => ingredient.itemId), seasonalRecipe.ingredients);
        assert.deepEqual(rules.discoverCookingRecipesFromConversation(state, seasonalRecipe.npcId)
            .map((recipe) => recipe.id), [seasonalRecipe.id]);
        assert.deepEqual(rules.discoverCookingRecipesFromConversation(state, seasonalRecipe.npcId), []);

        state.day = seasonalRecipe.day;
        const learned = rules.getCookingRecipeBook(state).find((recipe) => recipe.id === seasonalRecipe.id);
        assert.equal(learned.known, true);
        assert.equal(learned.seasonName, seasonalRecipe.seasonName);
        assert.deepEqual(learned.ingredients.map((ingredient) => ingredient.itemId), seasonalRecipe.ingredients);
    }
});

test('las recetas estacionales se cocinan solo en su estación y consumen una vez los ingredientes', () => {
    const state = newState();
    state.location = 'house';
    state.day = 8;
    rules.discoverCookingRecipesFromConversation(state, 'maestro');
    state.inventory.maiz = 1;
    state.inventory.tomate = 1;

    const recipe = rules.getCookingRecipeBook(state).find((item) => item.id === 'guiso_maiz_verano');
    assert.equal(recipe.seasonName, 'Verano');
    assert.equal(recipe.inSeason, true);
    assert.equal(recipe.canCook, true);
    const cooked = rules.cookRecipe(state, recipe.id);
    assert.equal(cooked.code, 'cooked');
    assert.equal(state.inventory.maiz, 0);
    assert.equal(state.inventory.tomate, 0);
    assert.equal(state.inventory[recipe.product.id], 1);

    state.day = 7;
    state.inventory.maiz = 1;
    state.inventory.tomate = 1;
    const inventoryBefore = { ...state.inventory };
    const unavailable = rules.getCookingRecipeBook(state).find((item) => item.id === recipe.id);
    assert.equal(unavailable.inSeason, false);
    assert.equal(unavailable.canCook, false);
    assert.equal(rules.cookRecipe(state, recipe.id).code, 'out-of-season');
    assert.deepEqual(state.inventory, inventoryBefore);
});

test('el recetario conserva recetas estacionales y migra guardados antiguos sin aprendizaje accidental', () => {
    const state = newState();
    const seasonalIds = [
        ...rules.discoverCookingRecipesFromConversation(state, 'pescador').map((recipe) => recipe.id),
        ...rules.discoverCookingRecipesFromConversation(state, 'maestro').map((recipe) => recipe.id),
        ...rules.discoverCookingRecipesFromConversation(state, 'medica').map((recipe) => recipe.id),
        ...rules.discoverCookingRecipesFromConversation(state, 'posadera').map((recipe) => recipe.id)
    ];
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredCookingRecipes.slice(-seasonalIds.length), seasonalIds);

    const oldSave = rules.normalizeState({ version: 1, discoveredCookingRecipes: ['ensalada_campesina', 'sopa_del_huerto'] },
        catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.discoveredCookingRecipes, ['ensalada_campesina', 'sopa_del_huerto']);
    const legacyWithDish = rules.normalizeState({ version: 1, inventory: { tarta_frutos_primavera: 1 } },
        catalog.crops, evolutions, dialogues);
    assert.ok(legacyWithDish.discoveredCookingRecipes.includes('tarta_frutos_primavera'));
});

test('el encurtido tarda dos días, persiste en la partida y se vende por encima del producto fresco', () => {
    const state = rules.createInitialState(catalog.crops);
    const crop = cropsById.tomate;
    state.location = 'house';
    state.inventory[crop.product.id] = 2;
    state.cropQualityInventory[crop.product.id].normal = 2;

    const started = rules.startPreserving(state, crop.id, 'pickling', cropsById);
    assert.equal(started.ok, true);
    assert.equal(state.inventory[crop.product.id], 1);
    assert.equal(state.cropQualityInventory[crop.product.id].normal, 1);
    assert.deepEqual(state.preservingBatches, [{ cropId: crop.id, methodId: 'pickling', startedDay: 1, readyDay: 3 }]);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.preservingBatches, state.preservingBatches);
    const firstDay = rules.advanceHours(restored, 17, cropsById, evolutions);
    const preservedProduct = rules.getPreservedProductDefinitions(catalog.crops)
        .find((product) => product.cropId === crop.id && product.methodId === 'pickling');
    assert.equal(restored.day, 2);
    assert.equal(restored.inventory[preservedProduct.id], 0);
    assert.equal(restored.preservingBatches.length, 1);

    const secondDay = rules.advanceHours(restored, 18, cropsById, evolutions);
    assert.equal(restored.day, 3);
    assert.equal(restored.inventory[preservedProduct.id], 1);
    assert.deepEqual(restored.preservingBatches, []);
    assert.equal([...firstDay, ...secondDay].filter((event) => event.type === 'preserving-completed').length, 1);
    assert.ok(preservedProduct.sell > crop.product.sell);

    const sale = rules.sellProduce(restored, catalog.crops);
    assert.ok(sale.quantity >= 2);
    assert.ok(sale.total >= crop.product.sell + preservedProduct.sell);
    assert.equal(restored.inventory[preservedProduct.id], 0);
});

test('el secado termina tras dos días y el producto no caduca aunque se vuelva a cargar', () => {
    const state = rules.createInitialState(catalog.crops);
    const crop = cropsById.zanahoria;
    state.location = 'house';
    state.inventory[crop.product.id] = 1;

    const started = rules.startPreserving(state, crop.id, 'drying', cropsById);
    assert.equal(started.ok, true);
    const events = rules.advanceHours(state, 41, cropsById, evolutions);
    const driedProduct = rules.getPreservedProductDefinitions(catalog.crops)
        .find((product) => product.cropId === crop.id && product.methodId === 'drying');
    assert.equal(state.day, 3);
    assert.equal(state.inventory[driedProduct.id], 1);
    assert.equal(events.filter((event) => event.type === 'preserving-completed').length, 1);

    rules.advanceHours(state, 37, cropsById, evolutions);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.day, 5);
    assert.equal(restored.inventory[driedProduct.id], 1);
    assert.deepEqual(restored.preservingBatches, []);
});

test('la rejilla admite hasta cuatro tandas y rechaza lugar, método o cosecha inválidos', () => {
    const state = rules.createInitialState(catalog.crops);
    state.inventory.tomate = 5;

    assert.equal(rules.startPreserving(state, 'tomate', 'drying', cropsById).code, 'wrong-location');
    state.location = 'house';
    assert.equal(rules.startPreserving(state, 'tomate', 'unknown', cropsById).code, 'invalid-method');
    assert.equal(rules.startPreserving(state, 'cultivo-inexistente', 'drying', cropsById).code, 'invalid-crop');
    for (let index = 0; index < rules.PRESERVING_CAPACITY; index += 1) {
        assert.equal(rules.startPreserving(state, 'tomate', 'drying', cropsById).ok, true);
    }
    assert.equal(rules.getPreservingProgress(state, cropsById).occupied, rules.PRESERVING_CAPACITY);
    assert.equal(rules.normalizeState(state, catalog.crops, evolutions, dialogues).preservingBatches.length,
        rules.PRESERVING_CAPACITY);
    assert.equal(rules.startPreserving(state, 'tomate', 'drying', cropsById).code, 'rack-full');
    assert.equal(state.inventory.tomate, 1);

    const empty = rules.createInitialState(catalog.crops);
    empty.location = 'house';
    assert.equal(rules.startPreserving(empty, 'tomate', 'drying', cropsById).code, 'not-enough-items');
});

test('la normalización migra tandas antiguas y filtra tandas inválidas', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 2;
    state.preservingBatches = [
        { cropId: 'zanahoria', methodId: 'drying', startedDay: 1, readyDay: 3 },
        { cropId: 'cultivo-inexistente', methodId: 'drying', startedDay: 1, readyDay: 3 },
        { cropId: 'tomate', methodId: 'unknown', startedDay: 1, readyDay: 3 }
    ];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.preservingBatches, [
        { cropId: 'zanahoria', methodId: 'drying', startedDay: 1, readyDay: 3 }
    ]);
    const legacy = rules.normalizeState({ version: 1, day: 4, inventory: { tomate: 1 } },
        catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.preservingBatches, []);
    const driedCarrot = rules.getPreservedProductDefinitions(catalog.crops)
        .find((product) => product.cropId === 'zanahoria' && product.methodId === 'drying');
    assert.equal(restored.inventory[driedCarrot.id], 0);
});

test('la prensa de semillas se construye una vez en la granja y exige proximidad', () => {
    const state = rules.createInitialState(catalog.crops);
    const site = rules.FARM_SEED_PRESS_SITE;
    state.location = 'house';
    state.player = { x: site.centerX - 16, y: site.centerY - 24 };

    assert.equal(rules.buildSeedPress(state).code, 'wrong-location');
    state.location = 'farm';
    state.player.x += 200;
    assert.equal(rules.buildSeedPress(state).code, 'too-far');
    state.player = { x: site.centerX - 16, y: site.centerY - 24 };
    state.coins = rules.SEED_PRESS_BUILD_COST - 1;
    assert.equal(rules.buildSeedPress(state).code, 'not-enough-coins');
    state.coins = 100;
    assert.equal(rules.buildSeedPress(state).ok, true);
    assert.equal(state.coins, 100 - rules.SEED_PRESS_BUILD_COST);
    assert.equal(rules.buildSeedPress(state).code, 'already-built');
});

test('la prensa consume tres cosechas y entrega dos semillas al día siguiente tras guardar', () => {
    const state = rules.createInitialState(catalog.crops);
    const crop = cropsById.tomate;
    const site = rules.FARM_SEED_PRESS_SITE;
    state.player = { x: site.centerX - 16, y: site.centerY - 24 };
    state.coins = 100;
    assert.equal(rules.buildSeedPress(state).ok, true);
    state.inventory[crop.product.id] = 2;
    state.cropQualityInventory[crop.product.id].normal = 3;
    state.inventory[crop.seed.id] = 1;

    assert.equal(rules.startSeedPress(state, 'cultivo-inexistente', cropsById).code, 'invalid-crop');
    assert.equal(rules.startSeedPress(state, crop.id, cropsById).code, 'not-enough-items');
    state.inventory[crop.product.id] = 3;
    const started = rules.startSeedPress(state, crop.id, cropsById);
    assert.equal(started.ok, true);
    assert.equal(state.inventory[crop.product.id], 0);
    assert.equal(state.cropQualityInventory[crop.product.id].normal, 0);
    assert.equal(state.inventory[crop.seed.id], 1);
    assert.equal(rules.startSeedPress(state, crop.id, cropsById).code, 'busy');

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.seedPressBuilt, true);
    assert.deepEqual(restored.seedPressBatch, state.seedPressBatch);
    assert.equal(restored.inventory[crop.seed.id], 1);
    const events = rules.advanceHours(restored, 17, cropsById, evolutions, () => 0.99);

    assert.equal(restored.day, 2);
    assert.equal(restored.inventory[crop.seed.id], 3);
    assert.equal(restored.seedPressBatch, null);
    assert.equal(events.filter((event) => event.type === 'seed-press-completed').length, 1);
    assert.equal(rules.normalizeState(restored, catalog.crops, evolutions, dialogues).inventory[crop.seed.id], 3);
});

test('compartir un plato reserva el más cercano, lo consume y provoca una reacción al llegar', () => {
    const state = newState();
    state.location = 'market-quarter';
    state.inventory.ensalada_campesina = 1;
    const npcs = [
        { id: 'posadera', location: 'market-quarter', x: 600, y: 320 },
        { id: 'medica', location: 'market-quarter', x: 620, y: 322 }
    ];

    const placed = rules.placeSharedMeal(state, 'ensalada_campesina', npcs);

    assert.equal(placed.ok, true);
    assert.equal(placed.npc.id, 'medica');
    assert.equal(state.inventory.ensalada_campesina, 0);
    assert.equal(state.sharedMeal.phase, 'approaching');
    assert.equal(state.sharedMeal.recipeId, 'ensalada_campesina');
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.sharedMeal, state.sharedMeal);

    const walking = rules.advanceSharedMeal(restored, 1);
    assert.equal(walking.phase, 'approaching');
    assert.ok(walking.position.x > restored.sharedMeal.startX);

    const arrived = rules.advanceSharedMeal(restored, 2);
    assert.equal(arrived.arrived, true);
    assert.equal(arrived.phase, 'eating');
    assert.match(arrived.dialogue, /lechuga/i);

    const finished = rules.advanceSharedMeal(restored, 2);
    assert.equal(finished.finished, true);
    assert.equal(restored.sharedMeal, null);
});

test('compartir platos rechaza recetas, lugares, vecinos o cantidades inválidas sin consumirlos', () => {
    const state = newState();
    const npcs = [{ id: 'medica', location: 'market-quarter', x: 620, y: 322 }];
    state.inventory.ensalada_campesina = 1;

    assert.equal(rules.placeSharedMeal(state, 'ensalada_campesina', npcs).code, 'not-in-market-quarter');
    state.location = 'market-quarter';
    assert.equal(rules.placeSharedMeal(state, 'compost_basico', npcs).code, 'invalid-recipe');
    assert.equal(rules.placeSharedMeal(state, 'sopa_del_huerto', npcs).code, 'not-enough-meals');
    assert.equal(rules.placeSharedMeal(state, 'ensalada_campesina', []).code, 'no-neighbor');
    assert.equal(state.inventory.ensalada_campesina, 1);

    assert.equal(rules.placeSharedMeal(state, 'ensalada_campesina', npcs).ok, true);
    assert.equal(rules.placeSharedMeal(state, 'ensalada_campesina', npcs).code, 'meal-pending');
    assert.equal(state.inventory.ensalada_campesina, 0);
});

test('las infusiones se descubren conversando y se preparan en casa con ingredientes exactos', () => {
    const state = newState();
    const mountainTea = rules.COOKING_RECIPES.find((recipe) => recipe.id === 'te_montana');
    const forestTea = rules.COOKING_RECIPES.find((recipe) => recipe.id === 'infusion_bosque');

    assert.ok(mountainTea);
    assert.ok(forestTea);
    assert.equal(state.discoveredCookingRecipes.includes(mountainTea.id), false);
    assert.deepEqual(rules.discoverCookingRecipesFromConversation(state, 'anciana').map((recipe) => recipe.id),
        ['sopa_del_huerto', 'te_montana']);
    assert.deepEqual(rules.discoverCookingRecipesFromConversation(state, 'guia_bosque').map((recipe) => recipe.id),
        ['infusion_bosque']);

    state.location = 'house';
    state.farmSpecializationId = 'agricultura_artesanal';
    state.inventory.hierba_aromatica = 2;
    state.inventory.flor_silvestre = 1;
    const prepared = rules.cookRecipe(state, mountainTea.id);

    assert.equal(prepared.ok, true);
    assert.equal(prepared.quantity, 1);
    assert.equal(state.inventory.hierba_aromatica, 1);
    assert.equal(state.inventory.flor_silvestre, 0);
    assert.equal(state.inventory[mountainTea.product.id], 1);
    assert.equal(rules.getInventoryItemsByCategory(state, catalog.crops, 'dishes')
        .some((item) => item.id === mountainTea.product.id), true);
    assert.equal(rules.cookRecipe(state, mountainTea.id, 2).code, 'not-enough-ingredients');
    assert.equal(state.inventory[mountainTea.product.id], 1);
});

test('compartir una infusión revela el gusto y da amistad una vez al día', () => {
    const state = newState();
    const teaId = 'te_montana';
    const npc = { id: 'medica', location: 'market-quarter', x: 620, y: 322 };
    state.location = 'market-quarter';
    state.zoneUnlocks.marketQuarter = true;
    state.inventory[teaId] = 2;

    assert.equal(rules.placeSharedMeal(state, teaId, []).code, 'no-neighbor');
    assert.equal(state.inventory[teaId], 2);

    const shared = rules.placeSharedMeal(state, teaId, [npc]);
    assert.equal(shared.ok, true);
    assert.equal(state.inventory[teaId], 1);
    assert.equal(state.teaSharedDay.medica, state.day);

    const arrived = rules.advanceSharedMeal(state, 2);
    assert.equal(arrived.arrived, true);
    assert.equal(arrived.teaEffect.liked, true);
    assert.equal(arrived.teaEffect.preferredRecipeId, teaId);
    assert.equal(arrived.teaEffect.gained, 2);
    assert.equal(state.friendship.medica, 2);
    assert.equal(state.teaPreferences.medica, teaId);
    assert.deepEqual(rules.getGiftReactionJournal(state, dialogues, catalog.crops)
        .find((neighbor) => neighbor.id === 'medica').reactions, [{
        itemId: teaId,
        itemName: 'Té de la montaña',
        reaction: 'liked',
        day: state.day,
        note: arrived.teaEffect.dialogue
    }]);
    rules.advanceSharedMeal(state, 1.5);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(restored.teaPreferences.medica, teaId);
    assert.equal(restored.teaSharedDay.medica, state.day);
    assert.deepEqual(restored.giftReactions, state.giftReactions);
    assert.equal(rules.placeSharedMeal(restored, teaId, [npc]).code, 'already-shared-today');
    assert.equal(restored.inventory[teaId], 1);

    restored.day += 1;
    assert.equal(rules.placeSharedMeal(restored, teaId, [npc]).ok, true);
    assert.equal(restored.inventory[teaId], 0);
});

test('compartir una infusión que no es la favorita también revela la preferencia sin alterar el efecto diario', () => {
    const state = newState();
    const npc = { id: 'nino', location: 'market-quarter', x: 620, y: 322 };
    state.location = 'market-quarter';
    state.inventory.infusion_bosque = 1;

    assert.equal(rules.placeSharedMeal(state, 'infusion_bosque', [npc]).ok, true);
    const arrived = rules.advanceSharedMeal(state, 2);

    assert.equal(arrived.teaEffect.liked, false);
    assert.equal(arrived.teaEffect.preferredRecipeId, rules.INFUSION_PREFERENCES.nino);
    assert.equal(arrived.teaEffect.gained, 1);
    assert.equal(state.friendship.nino, 1);
    assert.equal(state.teaPreferences.nino, rules.INFUSION_PREFERENCES.nino);
    assert.deepEqual(rules.getGiftReactionJournal(state, dialogues, catalog.crops)
        .find((neighbor) => neighbor.id === 'nino').reactions, [{
        itemId: 'infusion_bosque',
        itemName: 'Infusión del bosque',
        reaction: 'disliked',
        day: state.day,
        note: arrived.teaEffect.dialogue
    }]);
});

test('las preferencias y el límite diario de infusiones se normalizan al migrar guardados', () => {
    const legacy = rules.normalizeState({ version: 1, day: 4 }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(legacy.teaPreferences, {});
    assert.deepEqual(legacy.teaSharedDay, {});
    assert.deepEqual(legacy.discoveredCookingRecipes, ['ensalada_campesina']);

    const restored = rules.normalizeState({
        version: 1,
        day: 4,
        teaPreferences: { medica: 'te_montana', nino: 'receta-invalida', desconocido: 'te_montana' },
        teaSharedDay: { medica: 3, nino: 5, desconocido: 4 },
        discoveredCookingRecipes: ['te_montana', 'receta-invalida', 'te_montana']
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.teaPreferences, { medica: 'te_montana' });
    assert.deepEqual(restored.teaSharedDay, { medica: 3 });
    assert.deepEqual(restored.discoveredCookingRecipes, ['te_montana']);
});

test('el rincón de trueque rota vecinos y pide el objeto exacto una sola vez al día', () => {
    const state = newState();
    const offers = Array.from({ length: 6 }, (_, index) => rules.getDailyBarterOffer(index + 1));
    assert.equal(new Set(offers.map((offer) => offer.sellerId)).size, 6);
    assert.ok(offers.every((offer, index) => offer.day === index + 1 && offer.requestedItemId && offer.rewardItemId));

    const offer = offers[0];
    state.location = 'market-quarter';
    state.zoneUnlocks.marketQuarter = true;
    state.hour = 12;
    state.inventory[offer.requestedItemId] = 1;
    const wrongItemId = offer.requestedItemId === 'ensalada_campesina' ? 'pescado_carpa' : 'ensalada_campesina';

    assert.equal(rules.completeVillageBarter(state, wrongItemId).code, 'wrong-item');
    assert.equal(state.inventory[offer.requestedItemId], 1);
    assert.equal(rules.completeVillageBarter(state, offer.requestedItemId).ok, true);
    assert.equal(state.inventory[offer.requestedItemId], 0);
    assert.equal(state.inventory[offer.rewardItemId], 1);
    assert.equal(rules.completeVillageBarter(state, offer.requestedItemId).code, 'already-traded');

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.barterCompletedDay, state.day);
    assert.equal(restored.inventory[offer.rewardItemId], 1);
    restored.day += 1;
    assert.notEqual(rules.getDailyBarterOffer(restored.day).sellerId, offer.sellerId);
    assert.equal(rules.completeVillageBarter(restored, rules.getDailyBarterOffer(restored.day).requestedItemId).code, 'not-enough-items');
});

test('el trueque solo abre en el Barrio del Mercado durante la tarde', () => {
    const state = newState();
    const offer = rules.getDailyBarterOffer(state.day);
    state.inventory[offer.requestedItemId] = 1;

    state.location = 'farm';
    state.hour = 14;
    assert.equal(rules.completeVillageBarter(state, offer.requestedItemId).code, 'wrong-location');
    state.location = 'market-quarter';
    state.hour = 11;
    assert.equal(rules.completeVillageBarter(state, offer.requestedItemId).code, 'closed');
    assert.equal(state.inventory[offer.requestedItemId], 1);
});

test('el trueque ofrece cosechas y semillas de la familia de cada vecino', () => {
    const offers = Array.from({ length: 6 }, (_, index) => rules.getDailyBarterOffer(index + 1));

    assert.equal(new Set(offers.map((offer) => offer.sellerId)).size, 6);
    for (const offer of offers) {
        const requestedCrop = catalog.crops.find((crop) => crop.product.id === offer.requestedItemId);
        const rewardCrop = catalog.crops.find((crop) => crop.seed.id === offer.rewardItemId);

        assert.ok(requestedCrop);
        assert.ok(rewardCrop);
        assert.equal(offer.family, requestedCrop.category);
        assert.equal(rewardCrop.category, requestedCrop.category);
        assert.equal(offer.requestedQuantity, 1);
        assert.equal(offer.rewardQuantity, 1);
    }
});

test('el trueque exige existencias y espacio, y registra las cantidades intercambiadas', () => {
    const state = rules.createInitialState(catalog.crops);
    const offer = rules.getDailyBarterOffer(state.day);
    state.location = 'market-quarter';
    state.hour = 12;
    assert.equal(rules.completeVillageBarter(state, offer.requestedItemId).code, 'not-enough-items');

    state.inventory[offer.requestedItemId] = 2;
    const fillerIds = Object.keys(state.inventory).filter((itemId) =>
        itemId !== offer.requestedItemId && itemId !== offer.rewardItemId
    );
    for (const itemId of fillerIds) {
        if (Object.values(state.inventory).filter((count) => count > 0).length >= rules.MAX_INVENTORY_SLOTS) {
            break;
        }
        state.inventory[itemId] = 1;
    }

    assert.equal(rules.completeVillageBarter(state, offer.requestedItemId).code, 'inventory-full');
    assert.equal(state.inventory[offer.requestedItemId], 2);
    assert.equal(state.inventory[offer.rewardItemId] || 0, 0);

    const freedSlot = fillerIds.find((itemId) => state.inventory[itemId] > 0);
    assert.ok(freedSlot);
    state.inventory[freedSlot] = 0;
    assert.equal(rules.completeVillageBarter(state, offer.requestedItemId).ok, true);
    assert.equal(state.inventory[offer.requestedItemId], 1);
    assert.equal(state.inventory[offer.rewardItemId], 1);
    assert.deepEqual(state.barterHistory, [{
        day: state.day,
        sellerId: offer.sellerId,
        requestedItemId: offer.requestedItemId,
        requestedQuantity: offer.requestedQuantity,
        rewardItemId: offer.rewardItemId,
        rewardQuantity: offer.rewardQuantity
    }]);
});

test('el historial de trueques se conserva y sanea al cargar partidas antiguas o inválidas', () => {
    const state = rules.createInitialState(catalog.crops);
    const offer = rules.getDailyBarterOffer(state.day);
    state.location = 'market-quarter';
    state.hour = 12;
    state.inventory[offer.requestedItemId] = 1;
    assert.equal(rules.completeVillageBarter(state, offer.requestedItemId).ok, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.barterHistory, state.barterHistory);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).barterHistory, []);
    const invalid = rules.normalizeState({
        ...state,
        barterHistory: [{ ...state.barterHistory[0], sellerId: 'desconocido' }, state.barterHistory[0]]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(invalid.barterHistory, state.barterHistory);
});

test('el compost se prepara con cosechas, se guarda y no se vende', () => {
    const state = newState();
    const recipe = rules.COOKING_RECIPES.find((item) => item.id === 'compost_basico');
    assert.ok(recipe);
    rules.discoverCookingRecipesFromConversation(state, 'granjera');
    state.inventory.lechuga = 1;
    state.inventory.zanahoria = 1;

    assert.equal(rules.cookRecipe(state, recipe.id).code, 'not-in-kitchen');
    state.location = 'house';
    const result = rules.cookRecipe(state, recipe.id);

    assert.equal(result.ok, true);
    assert.equal(state.inventory.lechuga, 0);
    assert.equal(state.inventory.zanahoria, 0);
    assert.equal(state.inventory.compost, 1);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.inventory.compost, 1);
    const sale = rules.sellProduce(restored, catalog.crops);
    assert.equal(sale.quantity, 0);
    assert.equal(restored.inventory.compost, 1);
});

test('el compost acelera solo el cultivo elegido, se limita al crecimiento restante y persiste', () => {
    const state = newState();
    state.inventory.compost = 2;
    state.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: state.day };
    state.plots[1] = { cropId: 'zanahoria', growthHours: 0, wateredDay: -1 };

    const result = rules.applyCompost(state, 0, cropsById);

    assert.equal(result.ok, true);
    assert.equal(result.code, 'composted');
    assert.equal(result.hoursApplied, 4);
    assert.equal(state.plots[0].growthHours, 4);
    assert.equal(state.plots[1].growthHours, 0);
    assert.equal(state.plots[0].wateredDay, state.day);
    assert.equal(state.inventory.compost, 1);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.plots[0].growthHours, 4);
    assert.equal(restored.plots[1].growthHours, 0);
    assert.equal(restored.inventory.compost, 1);

    const lettuce = cropsById.lechuga;
    restored.plots[0].growthHours = lettuce.growth.hours - 2;
    const finalBoost = rules.applyCompost(restored, 0, cropsById);
    assert.equal(finalBoost.hoursApplied, 2);
    assert.equal(restored.plots[0].growthHours, lettuce.growth.hours);
    assert.equal(rules.isReadyToHarvest(restored.plots[0], lettuce), true);
    assert.equal(rules.applyCompost(restored, 0, cropsById).code, 'ready');
    assert.equal(restored.inventory.compost, 0);
});

test('el compost rechaza parcelas vacías, objetivos inválidos y falta de abono', () => {
    const state = newState();
    state.inventory.compost = 1;
    state.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };

    assert.equal(rules.applyCompost(state, -1, cropsById).code, 'invalid-target');
    assert.equal(rules.applyCompost(state, 1, cropsById).code, 'empty');
    state.inventory.compost = 0;
    assert.equal(rules.applyCompost(state, 0, cropsById).code, 'no-compost');
    assert.equal(state.plots[0].growthHours, 0);
});

test('dormir solo es posible de noche y avanza el cultivo hasta el siguiente día', () => {
    const state = newState();
    rules.plantSeed(state, 0, 'lechuga', cropsById);
    rules.waterPlot(state, 0, cropsById);

    assert.equal(rules.sleep(state, cropsById, evolutions).code, 'too-early');
    rules.advanceHours(state, 14, cropsById, evolutions);
    const result = rules.sleep(state, cropsById, evolutions, () => 0.99);

    assert.equal(result.ok, true);
    assert.equal(state.day, 2);
    assert.equal(state.hour, 6);
    assert.equal(state.plots[0].growthHours, cropsById.lechuga.growth.hours);
    assert.equal(rules.isReadyToHarvest(state.plots[0], cropsById.lechuga), true);
    assert.equal(state.plots[0].wateredDay, -1);
});

test('la jornada registra productos cosechados, encargos y todas las monedas recibidas', () => {
    const state = newState();
    const harvestResult = plantAndHarvest(state, 0, 'lechuga');

    assert.equal(state.dayActivity && state.dayActivity.harvestedProducts, harvestResult.quantity);
    assert.deepEqual(state.dayActivity.harvests, [{ name: cropsById.lechuga.product.name, quantity: harvestResult.quantity }]);

    state.commercialSales = 15;
    const sale = rules.sellProduce(state, catalog.crops);
    const reputation = rules.recordCommercialSale(state, sale.quantity, sale.total);
    rules.applyDialogueActions(state, [{ type: 'give_coins', value: 5 }]);
    state.inventory.lechuga = 1;
    state.dailyOrders = {
        day: state.day,
        orders: [{ id: 'pedido-prueba', cropId: 'lechuga', quantity: 1, reward: 7, status: 'open' }]
    };
    const delivery = rules.deliverOrder(state, 'pedido-prueba', cropsById);

    assert.equal(delivery.ok, true);
    assert.equal(state.dayActivity.ordersCompleted, 1);
    assert.deepEqual(state.dayActivity.highlights, [`Completaste el encargo de ${cropsById.lechuga.product.name}.`]);
    assert.equal(state.dayActivity.coinsEarned, sale.total + reputation.bonus + 5 + delivery.reward);
    assert.equal(rules.deliverOrder(state, 'pedido-prueba', cropsById).code, 'already-completed');
    assert.equal(state.dayActivity.ordersCompleted, 1);
});

test('dormir devuelve una sola vez el resumen de la jornada y reinicia sus contadores', () => {
    const state = newState();
    state.hour = 19;
    state.dayActivity = { harvestedProducts: 4, ordersCompleted: 2, coinsEarned: 53 };

    const earlyResult = rules.sleep(state, cropsById, evolutions);

    assert.equal(earlyResult.code, 'too-early');
    assert.equal(earlyResult.summary, undefined);
    assert.deepEqual(state.dayActivity, { harvestedProducts: 4, ordersCompleted: 2, coinsEarned: 53 });

    state.hour = 20;
    const result = rules.sleep(state, cropsById, evolutions);

    assert.deepEqual(result.summary, {
        day: 1,
        harvestedProducts: 4,
        ordersCompleted: 2,
        coinsEarned: 53
    });
    assert.deepEqual(state.dayActivity, {
        harvestedProducts: 0,
        harvests: [],
        ordersCompleted: 0,
        coinsEarned: 0,
        highlights: []
    });
    assert.equal(state.day, 2);

    state.hour = 20;
    const nextResult = rules.sleep(state, cropsById, evolutions);
    assert.deepEqual(nextResult.summary, {
        day: 2,
        harvestedProducts: 0,
        ordersCompleted: 0,
        coinsEarned: 0
    });
});

test('el contador diario también se reinicia al cruzar la medianoche sin dormir', () => {
    const state = newState();
    state.hour = 23.5;
    state.dayActivity = { harvestedProducts: 3, ordersCompleted: 1, coinsEarned: 28 };

    rules.advanceHours(state, 0.5, cropsById, evolutions);

    assert.equal(state.day, 2);
    assert.deepEqual(state.dayActivity, {
        harvestedProducts: 0,
        harvests: [],
        ordersCompleted: 0,
        coinsEarned: 0,
        highlights: []
    });
});

test('el resumen no incluye la cosecha automática que ocurre al amanecer siguiente', () => {
    const state = newState();
    state.hour = 20;
    state.plots[0] = { cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours, wateredDay: -1 };
    state.companion.species = 'broton';
    state.companion.task = 'harvest';

    const result = rules.sleep(state, cropsById, evolutions);

    assert.equal(result.summary.harvestedProducts, 0);
    assert.ok(state.dayActivity.harvestedProducts > 0);
});

test('el resumen diario sanea los contadores de guardados antiguos o inválidos', () => {
    const state = newState();
    const oldSave = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    const corruptSave = rules.normalizeState({
        ...state,
        dayActivity: { harvestedProducts: 2.8, ordersCompleted: -3, coinsEarned: 'muchas' }
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(oldSave.dayActivity, {
        harvestedProducts: 0,
        harvests: [],
        ordersCompleted: 0,
        coinsEarned: 0,
        highlights: []
    });
    assert.deepEqual(corruptSave.dayActivity, {
        harvestedProducts: 2,
        harvests: [],
        ordersCompleted: 0,
        coinsEarned: 0,
        highlights: []
    });
});

test('el diario persiste la jornada al dormir y consultarlo no modifica el estado', () => {
    const state = newState();
    state.hour = 20;
    state.weather = 'rainy';
    state.dayActivity = {
        harvestedProducts: 4,
        harvests: [{ name: 'Lechuga', quantity: 3 }, { name: 'Fresa', quantity: 1 }],
        ordersCompleted: 1,
        coinsEarned: 53,
        highlights: ['Completaste un encargo de prueba.']
    };
    const result = rules.sleep(state, cropsById, evolutions);
    const expected = [{
        day: 1,
        weather: 'rainy',
        harvestedProducts: 4,
        harvests: [{ name: 'Lechuga', quantity: 3 }, { name: 'Fresa', quantity: 1 }],
        ordersCompleted: 1,
        coinsEarned: 53,
        highlights: ['Completaste un encargo de prueba.']
    }];

    assert.deepEqual(result.summary, {
        day: 1,
        harvestedProducts: 4,
        ordersCompleted: 1,
        coinsEarned: 53
    });
    assert.deepEqual(rules.getFarmDiary(state), expected);
    assert.deepEqual(rules.getFarmDiary(rules.normalizeState(
        structuredClone(state), catalog.crops, evolutions, dialogues
    )), expected);

    const savedEntries = structuredClone(state.farmDiary);
    const viewedEntry = rules.getFarmDiary(state)[0];
    viewedEntry.harvests[0].quantity = 99;
    viewedEntry.highlights.push('Texto añadido desde la consulta.');
    assert.deepEqual(state.farmDiary, savedEntries);
    assert.deepEqual(rules.getFarmDiary(state), expected);
});

test('el diario migra guardados antiguos y descarta entradas duplicadas o inválidas', () => {
    const legacy = rules.normalizeState({ day: 3, coins: 12 }, catalog.crops, evolutions, dialogues);
    const normalized = rules.normalizeState({
        ...newState(),
        day: 4,
        farmDiary: [
            {
                day: 1,
                weather: 'rainy',
                harvestedProducts: 2.8,
                harvests: [{ name: ' Lechuga ', quantity: 1.9 }, { name: '', quantity: 1 }],
                ordersCompleted: -2,
                coinsEarned: 'muchas',
                highlights: [' Visita al valle. ', '', 42]
            },
            { day: 1, weather: 'sunny', harvestedProducts: 99 },
            { day: 4, weather: 'sunny', harvestedProducts: 2 },
            { day: 5, weather: 'sunny', harvestedProducts: 2 },
            { day: 0, weather: 'sunny', harvestedProducts: 2 },
            { day: 2, weather: 'nublado', harvestedProducts: 2 }
        ]
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(legacy.farmDiary, []);
    assert.deepEqual(normalized.farmDiary, [{
        day: 1,
        weather: 'rainy',
        harvestedProducts: 2,
        harvests: [{ name: 'Lechuga', quantity: 1 }],
        ordersCompleted: 0,
        coinsEarned: 0,
        highlights: ['Visita al valle.']
    }]);
});

test('el compañero evoluciona al cumplir los días definidos por el catálogo', () => {
    const state = newState();
    state.companion.days = 5;
    state.hour = 23;

    const events = rules.advanceHours(state, 1, cropsById, evolutions);

    assert.equal(state.companion.species, 'broton');
    assert.equal(state.companion.days, 0);
    assert.ok(events.some((event) => event.type === 'evolution' && event.species === 'broton'));
});

test('las 22 formas de criatura tienen afinidad con un clima admitido', () => {
    const species = new Set(evolutions.flatMap((evolution) => [evolution.from, evolution.to]));

    assert.equal(species.size, 22);
    for (const speciesId of species) {
        assert.ok(['rainy', 'sunny', 'night'].includes(rules.getCreatureWeatherAffinity(speciesId, evolutions)));
    }
});

test('la afinidad de lluvia regala bayas solo cuando llueve y se conserva al guardar', () => {
    const rainyState = newState();
    rainyState.companion.species = 'marea';
    rainyState.day = 2;
    rainyState.hour = 23;

    const rainyEvents = rules.advanceHours(rainyState, 1, cropsById, evolutions);

    assert.equal(rainyState.weather, 'rainy');
    assert.equal(rainyState.inventory.bayas_silvestres, 1);
    assert.ok(rainyEvents.some((event) => event.type === 'creature-affinity' && event.affinity === 'rainy'));
    const restored = rules.normalizeState(rainyState, catalog.crops, evolutions, dialogues);
    assert.equal(restored.companion.weatherAffinityLastDay, rainyState.day);
    assert.equal(restored.inventory.bayas_silvestres, 1);

    const sunnyState = newState();
    sunnyState.companion.species = 'marea';
    sunnyState.hour = 23;
    const sunnyEvents = rules.advanceHours(sunnyState, 1, cropsById, evolutions);

    assert.equal(sunnyState.weather, 'sunny');
    assert.equal(sunnyState.inventory.bayas_silvestres, 0);
    assert.ok(!sunnyEvents.some((event) => event.type === 'creature-affinity'));
});

test('la afinidad del compañero usa la lluvia local sin alterar el clima global', () => {
    const state = newState();
    state.location = 'meadow';
    state.companion.species = 'marea';
    state.hour = 23;

    const events = rules.advanceHours(state, 1, cropsById, evolutions);

    assert.equal(state.day, 2);
    assert.equal(state.weather, 'sunny');
    assert.equal(rules.getLocalWeather(state.day, state.location), 'rainy');
    assert.equal(state.inventory.bayas_silvestres, 1);
    assert.ok(events.some((event) => event.type === 'creature-affinity' && event.affinity === 'rainy'));
});

test('las afinidades de sol y noche entregan un recurso una sola vez por día', () => {
    const sunnyState = newState();
    sunnyState.companion.species = 'brasa';
    sunnyState.hour = 23;
    rules.advanceHours(sunnyState, 1, cropsById, evolutions);
    assert.equal(sunnyState.inventory.hierba_aromatica, 1);

    const nightState = newState();
    nightState.companion.species = 'rumi';
    nightState.hour = 19;
    const firstNightEvents = rules.advanceHours(nightState, 1, cropsById, evolutions);
    const repeatedNightEvents = rules.advanceHours(nightState, 1, cropsById, evolutions);

    assert.equal(nightState.inventory.seta_del_prado, 1);
    assert.equal(firstNightEvents.filter((event) => event.type === 'creature-affinity').length, 1);
    assert.equal(repeatedNightEvents.filter((event) => event.type === 'creature-affinity').length, 0);
});

test('Brota riega una parcela plantada al amanecer soleado cuando tiene esa tarea', () => {
    const state = newState();
    state.inventory.semilla_lechuga = 2;
    rules.plantSeed(state, 0, 'lechuga', cropsById);
    rules.plantSeed(state, 1, 'lechuga', cropsById);
    assert.equal(rules.setCompanionTask(state, 'water').ok, true);
    state.hour = 23;

    rules.advanceHours(state, 1, cropsById, evolutions);

    assert.equal(state.weather, 'sunny');
    assert.equal(state.plots[0].wateredDay, state.day);
    assert.equal(state.plots[1].wateredDay, -1);
});

test('Brota consume una unidad del depósito al regar al amanecer', () => {
    const state = newState();
    state.inventory.semilla_lechuga = 2;
    state.rainwaterTank = { built: true, water: 1, lastCollectedDay: null };
    rules.plantSeed(state, 0, 'lechuga', cropsById);
    rules.plantSeed(state, 1, 'lechuga', cropsById);
    assert.equal(rules.setCompanionTask(state, 'water').ok, true);
    state.hour = 23;

    rules.advanceHours(state, 1, cropsById, evolutions);

    assert.equal(state.rainwaterTank.water, 0);
    assert.equal(state.plots[0].wateredDay, state.day);
    assert.equal(state.plots[1].wateredDay, -1);
});

test('la lluvia riega las parcelas sin ejecutar además la tarea de riego de Brota', () => {
    const state = newState();
    state.inventory.semilla_lechuga = 2;
    rules.plantSeed(state, 0, 'lechuga', cropsById);
    rules.plantSeed(state, 1, 'lechuga', cropsById);
    rules.setCompanionTask(state, 'water');
    state.day = 2;
    state.hour = 23;

    const events = rules.advanceHours(state, 1, cropsById, evolutions);

    assert.equal(state.weather, 'rainy');
    assert.ok(state.plots.slice(0, 2).every((plot) => plot.wateredDay === state.day));
    assert.ok(!events.some((event) => event.type === 'companion-task'));
});

test('la tarea de cosecha se desbloquea con Brotón y recoge un solo cultivo maduro', () => {
    const state = newState();
    assert.equal(rules.setCompanionTask(state, 'harvest', evolutions).code, 'locked');

    state.companion.days = 5;
    state.hour = 23;
    rules.advanceHours(state, 1, cropsById, evolutions);
    assert.equal(state.companion.species, 'broton');
    assert.equal(rules.setCompanionTask(state, 'harvest', evolutions).ok, true);

    state.plots[0] = { cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours, wateredDay: -1 };
    state.plots[1] = { cropId: 'lechuga', growthHours: cropsById.lechuga.growth.hours, wateredDay: -1 };
    state.hour = 23;
    const events = rules.advanceHours(state, 1, cropsById, evolutions, () => 0.99);

    assert.equal(state.inventory.lechuga, cropsById.lechuga.growth.yield);
    assert.equal(state.plots[0].cropId, null);
    assert.equal(state.plots[1].cropId, 'lechuga');
    assert.ok(events.some((event) => event.type === 'companion-task' && event.action === 'harvested'));
});

test('la tarea de Brota se conserva y normaliza al guardar y cargar', () => {
    const state = newState();
    assert.equal(rules.setCompanionTask(state, 'water').ok, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.companion.task, 'water');

    const invalidTask = rules.normalizeState({
        ...state,
        companion: { species: 'brota', days: 0, task: 'harvest' }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(invalidTask.companion.task, 'none');
    assert.equal(rules.setCompanionTask(state, 'not-a-task').code, 'invalid-task');
});

test('Brota solo acepta paseos por zonas exploradas y conectadas', () => {
    const state = newState();
    state.exploredLocations = ['farm', 'forest', 'village', 'grandma-house'];

    assert.deepEqual(rules.getCompanionGuidedWalkOptions(state).map((option) => option.destination), [
        'village'
    ]);
    assert.equal(rules.setCompanionGuidedWalkRoute(state, 'lookout').code, 'not-explored');
    assert.equal(rules.setCompanionGuidedWalkRoute(state, 'forest').code, 'unreachable');

    state.exploredLocations.push('meadow');
    assert.deepEqual(rules.getCompanionGuidedWalkOptions(state).find((option) =>
        option.destination === 'forest').route, ['farm', 'meadow', 'forest']);
    assert.equal(rules.setCompanionGuidedWalkRoute(state, 'forest').code, 'route-set');
    assert.deepEqual(state.companion.guidedRoute, ['farm', 'meadow', 'forest']);
});

test('el paseo de Brota se guarda, se sanea y no altera su tarea diaria', () => {
    const state = newState();
    state.exploredLocations = ['farm', 'village', 'meadow'];
    state.companion.task = 'water';
    assert.equal(rules.setCompanionGuidedWalkRoute(state, 'meadow').ok, true);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.companion.guidedRoute, ['farm', 'meadow']);
    assert.equal(restored.companion.task, 'water');

    const invalid = rules.normalizeState({
        ...state,
        companion: { ...state.companion, guidedRoute: ['farm', 'forest'] }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(invalid.companion.guidedRoute, []);
    assert.deepEqual(rules.normalizeState({ ...state, companion: { species: 'brota' } },
        catalog.crops, evolutions, dialogues).companion.guidedRoute, []);
});

test('cancelar el paseo de Brota conserva la tarea diaria', () => {
    const state = newState();
    state.exploredLocations = ['farm', 'meadow'];
    state.companion.task = 'water';
    rules.setCompanionGuidedWalkRoute(state, 'meadow');

    assert.deepEqual(rules.cancelCompanionGuidedWalk(state), { ok: true, code: 'cancelled' });
    assert.deepEqual(state.companion.guidedRoute, []);
    assert.equal(state.companion.task, 'water');
});

test('Brota se detiene ante un obstáculo durante el seguimiento', () => {
    const wall = { left: 10, right: 20 };
    const isBlocked = (x) => x + 8 > wall.left && x < wall.right;
    const stopped = rules.moveCompanionToward({ x: 0, y: 0 }, { x: 40, y: 0 }, 0.5, isBlocked);
    const unobstructed = rules.moveCompanionToward({ x: 0, y: 0 }, { x: 40, y: 0 }, 0.1, () => false);

    assert.ok(stopped.x < wall.left);
    assert.ok(unobstructed.x > 0);
    assert.ok(unobstructed.x < 40);
});

test('compartir un plato fortalece a Brota y limita el cuidado a una vez al día', () => {
    const state = newState();
    state.inventory.ensalada_campesina = 2;

    const firstMeal = rules.shareMealWithCompanion(state, 'ensalada_campesina');
    assert.equal(firstMeal.ok, true);
    assert.equal(firstMeal.code, 'cared');
    assert.equal(firstMeal.bond, 1);
    assert.equal(state.companion.bond, 1);
    assert.equal(state.companion.careLastDay, state.day);
    assert.equal(state.inventory.ensalada_campesina, 1);

    const repeatedMeal = rules.shareMealWithCompanion(state, 'ensalada_campesina');
    assert.equal(repeatedMeal.code, 'already-cared');
    assert.equal(state.companion.bond, 1);
    assert.equal(state.inventory.ensalada_campesina, 1);

    state.day += 1;
    const nextDayMeal = rules.shareMealWithCompanion(state, 'ensalada_campesina');
    assert.equal(nextDayMeal.ok, true);
    assert.equal(nextDayMeal.bond, 2);
    assert.equal(state.inventory.ensalada_campesina, 0);
});

test('el cuidado rechaza comida inválida o ausente y respeta el máximo de vínculo', () => {
    const state = newState();
    state.inventory.compost = 1;

    assert.equal(rules.shareMealWithCompanion(state, 'compost').code, 'invalid-meal');
    assert.equal(rules.shareMealWithCompanion(state, 'sopa_del_huerto').code, 'no-meal');
    assert.equal(state.inventory.compost, 1);
    assert.equal(state.companion.bond, 0);

    state.companion.bond = 3;
    state.inventory.ensalada_campesina = 1;
    const maxed = rules.shareMealWithCompanion(state, 'ensalada_campesina');
    assert.equal(maxed.code, 'maxed');
    assert.equal(state.inventory.ensalada_campesina, 1);
    assert.equal(state.companion.careLastDay, null);
});

test('el vínculo y el límite diario de cuidado persisten y desbloquean una reacción afectuosa', () => {
    const state = newState();
    state.inventory.sopa_del_huerto = 1;
    state.player = { x: 100, y: 100 };
    assert.equal(rules.shareMealWithCompanion(state, 'sopa_del_huerto').ok, true);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.companion.bond, 1);
    assert.equal(restored.companion.careLastDay, state.day);
    assert.equal(restored.inventory.sopa_del_huerto, 0);
    assert.equal(rules.getCompanionReaction(restored, cropsById), 'affection');
    assert.equal(rules.shareMealWithCompanion(restored, 'sopa_del_huerto').code, 'already-cared');

    const legacy = rules.normalizeState({
        version: 1,
        companion: { species: 'brota', days: 0 }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(legacy.companion.bond, 0);
    assert.equal(legacy.companion.careLastDay, null);
});

test('el álbum registra las evoluciones del compañero y normaliza su progreso guardado', () => {
    const state = newState();
    assert.deepEqual(state.discoveredCreatures, ['brota']);
    state.companion.days = 5;
    state.hour = 23;

    rules.advanceHours(state, 1, cropsById, evolutions);

    assert.deepEqual(state.discoveredCreatures, ['brota', 'broton']);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredCreatures, ['brota', 'broton']);

    const legacy = rules.normalizeState({
        version: 1,
        companion: { species: 'broton', days: 2 }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.discoveredCreatures, ['brota', 'broton']);

    const corrupted = rules.normalizeState({
        version: 1,
        companion: { species: 'broton', days: 2 },
        discoveredCreatures: ['brota', 'criatura-inexistente', 'brota']
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupted.discoveredCreatures, ['brota', 'broton']);
});

test('los rastros de criaturas aparecen solo en su hábitat y franja horaria', () => {
    const state = newState();
    state.location = 'meadow';
    state.hour = 6;
    assert.deepEqual(rules.getVisibleCreatureTracks(state).map((track) => track.id), ['rastro_marea']);

    state.location = 'farm';
    state.hour = 8;
    assert.deepEqual(rules.getVisibleCreatureTracks(state).map((track) => track.id), ['rastro_rumi']);
    state.hour = 10;
    state.location = 'meadow';
    assert.deepEqual(rules.getVisibleCreatureTracks(state).map((track) => track.id), ['rastro_terra']);
    state.location = 'village';
    assert.deepEqual(rules.getVisibleCreatureTracks(state), []);
    state.location = 'forest';
    state.hour = 14;
    assert.deepEqual(rules.getVisibleCreatureTracks(state).map((track) => track.id), ['rastro_brasa', 'rastro_brisa']);
    state.hour = 16;
    assert.deepEqual(rules.getVisibleCreatureTracks(state), []);
});

test('examinar un rastro anota una pista sin capturar a la criatura ni duplicarla', () => {
    const state = newState();
    state.location = 'meadow';
    state.hour = 8;
    const inventory = { ...state.inventory };
    const discoveredCreatures = [...state.discoveredCreatures];

    const examined = rules.examineCreatureTrack(state, 'rastro_marea');

    assert.equal(examined.ok, true);
    assert.match(examined.track.hint, /Prado del Río entre las 06:00 y las 10:00/);
    assert.deepEqual(state.discoveredCreatureTracks, ['rastro_marea']);
    assert.deepEqual(state.inventory, inventory);
    assert.deepEqual(state.discoveredCreatures, discoveredCreatures);
    assert.equal(rules.examineCreatureTrack(state, 'rastro_marea').code, 'already-examined');
    assert.deepEqual(state.discoveredCreatureTracks, ['rastro_marea']);
});

test('las pistas de rastros se conservan al cargar y se sanea el progreso antiguo o corrupto', () => {
    const state = newState();
    state.discoveredCreatureTracks = ['rastro_marea', 'rastro_marea', 'rastro-inexistente'];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredCreatureTracks, ['rastro_marea']);
    const legacy = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.discoveredCreatureTracks, []);
    assert.equal(rules.examineCreatureTrack({ ...state, hour: 23 }, 'rastro_marea').code, 'not-available');
    assert.equal(rules.examineCreatureTrack(state, 'rastro-inexistente').code, 'invalid-track');
});

test('las aves aparecen solo en su zona, horario y clima', () => {
    assert.deepEqual(rules.getVisibleBirds('farm', 7, 'sunny').map((bird) => bird.id), ['gorrion']);
    assert.deepEqual(rules.getVisibleBirds('farm', 12, 'sunny'), []);
    assert.deepEqual(rules.getVisibleBirds('farm', 7, 'rainy'), []);
    assert.deepEqual(rules.getVisibleBirds('meadow', 7, 'rainy').map((bird) => bird.id), ['martin_pescador']);
    assert.deepEqual(rules.getVisibleBirds('forest', 20, 'sunny').map((bird) => bird.id), ['buho']);
    assert.deepEqual(rules.getVisibleBirds('forest', 17.99, 'sunny'), []);
});

test('las visitas de las cajas-nido cambian de forma reproducible con estación y clima', () => {
    const nestBoxes = [{ id: 'caja_nido', x: 288, y: 32 }];
    const visits = [
        [1, 'sunny', 'carbonero'],
        [3, 'rainy', 'lavandera'],
        [8, 'sunny', 'golondrina'],
        [9, 'rainy', 'vencejo'],
        [16, 'sunny', 'petirrojo'],
        [15, 'rainy', 'mirlo'],
        [22, 'sunny', 'herrerillo'],
        [24, 'rainy', 'trepador']
    ];

    for (const [day, weather, birdId] of visits) {
        const getNestVisitors = () => rules.getVisibleBirds('farm', 7, weather, day, nestBoxes)
            .filter((bird) => bird.nestOnly)
            .map((bird) => bird.id);
        assert.deepEqual(getNestVisitors(), [birdId]);
        assert.deepEqual(getNestVisitors(), [birdId]);
    }
    assert.deepEqual(rules.getVisibleBirds('farm', 7, 'sunny', 1).map((bird) => bird.id), ['gorrion']);
    assert.deepEqual(rules.getVisibleBirds('farm', 12, 'sunny', 1, nestBoxes).filter((bird) => bird.nestOnly), []);
});

test('observar un ave de nido registra una sola visita y conserva el nido al cargar', () => {
    const state = newState();
    state.decorations = [{ id: 'caja_nido', x: 32, y: 160 }];

    const observed = rules.observeBird(state, 'carbonero');
    assert.equal(observed.ok, true);
    assert.equal(observed.bird.habitat, 'Caja-nido de Granja Brisa');
    assert.deepEqual(state.discoveredBirds, ['carbonero']);
    assert.equal(rules.observeBird(state, 'carbonero').code, 'already-observed');

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.decorations, state.decorations);
    assert.deepEqual(restored.discoveredBirds, ['carbonero']);
    assert.equal(rules.getVisibleBirds(
        restored.location,
        restored.hour,
        restored.weather,
        restored.day,
        restored.decorations
    ).some((bird) => bird.id === 'carbonero'), true);
});

test('la guía muestra el hábitat del origen observado sin duplicar la especie', () => {
    const feederState = newState();
    feederState.day = 3;
    feederState.hour = 12;
    feederState.decorations = [{ id: 'comedero_aves', x: 480, y: 192, feedDay: feederState.day }];
    const feederObservation = rules.observeBird(feederState, 'carbonero');

    assert.equal(feederObservation.bird.habitat, 'Comedero del jardín');
    const feederGuide = rules.getBirdGuide(feederState).filter((bird) => bird.id === 'carbonero');
    assert.equal(feederGuide.length, 1);
    assert.equal(feederGuide[0].habitat, 'Comedero del jardín');

    const nestState = newState();
    nestState.decorations = [{ id: 'caja_nido', x: 32, y: 160 }];
    const nestObservation = rules.observeBird(nestState, 'carbonero');

    assert.equal(nestObservation.bird.habitat, 'Caja-nido de Granja Brisa');
    const nestGuide = rules.getBirdGuide(nestState).filter((bird) => bird.id === 'carbonero');
    assert.equal(nestGuide.length, 1);
    assert.equal(nestGuide[0].habitat, 'Caja-nido de Granja Brisa');

    const restored = rules.normalizeState(nestState, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getBirdGuide(restored).find((bird) => bird.id === 'carbonero').habitat,
        'Caja-nido de Granja Brisa');
    assert.deepEqual(restored.discoveredBirdHabitats, { carbonero: 'Caja-nido de Granja Brisa' });

    const legacy = rules.normalizeState({ version: 1, discoveredBirds: ['carbonero'] },
        catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.discoveredBirdHabitats, { carbonero: 'Comedero del jardín' });
    const corrupted = rules.normalizeState({
        version: 1,
        discoveredBirds: ['carbonero'],
        discoveredBirdHabitats: { carbonero: 'Hábitat inexistente', 'ave-falsa': 'Bosque' }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupted.discoveredBirdHabitats, { carbonero: 'Comedero del jardín' });
});

test('el primer avistamiento guarda fecha, hora, clima y origen sin duplicarse', () => {
    const state = newState();
    state.day = 11;
    state.hour = 7.5;
    state.weather = 'sunny';

    const observed = rules.observeBird(state, 'gorrion');
    const firstObservation = { day: 11, hour: 7.5, weather: 'sunny', origin: 'farm' };

    assert.equal(observed.ok, true);
    assert.deepEqual(state.birdObservations, { gorrion: firstObservation });

    state.day = 13;
    state.hour = 8.5;
    assert.equal(rules.observeBird(state, 'gorrion').code, 'already-observed');
    assert.deepEqual(state.birdObservations, { gorrion: firstObservation });

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    const guide = rules.getBirdGuide(restored);
    assert.deepEqual(guide.find((bird) => bird.id === 'gorrion').observation, firstObservation);
    assert.equal(guide.find((bird) => bird.id === 'gorrion').habitat, 'Granja Brisa');
    assert.equal(guide.find((bird) => bird.id === 'buho').observation, null);
});

test('el historial de aves antiguo y corrupto se sanea sin inventar avistamientos', () => {
    const legacy = rules.normalizeState({
        version: 1,
        day: 7,
        discoveredBirds: ['gorrion', 'gorrion', 'ave-falsa']
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(legacy.discoveredBirds, ['gorrion']);
    assert.deepEqual(legacy.birdObservations, {});
    assert.equal(rules.getBirdGuide(legacy).find((bird) => bird.id === 'gorrion').observation, null);

    const corrupted = rules.normalizeState({
        version: 1,
        day: 7,
        discoveredBirds: ['gorrion', 'buho', 'martin_pescador'],
        birdObservations: {
            gorrion: { day: 4, hour: 7.25, weather: 'sunny', origin: 'farm' },
            buho: { day: 8, hour: 21, weather: 'sunny', origin: 'forest' },
            martin_pescador: { day: 5, hour: 9, weather: 'tormenta', origin: 'meadow' },
            'ave-falsa': { day: 3, hour: 7, weather: 'sunny', origin: 'farm' }
        }
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(corrupted.birdObservations, {
        gorrion: { day: 4, hour: 7.25, weather: 'sunny', origin: 'farm' }
    });
});

test('observar aves de nido exige una caja y las condiciones correctas', () => {
    const state = newState();
    state.day = 3;
    state.hour = 7;
    state.weather = 'rainy';

    assert.equal(rules.observeBird(state, 'carbonero').code, 'not-available');
    state.decorations = [{ id: 'caja_nido', x: 32, y: 160 }];
    assert.equal(rules.observeBird(state, 'carbonero').code, 'not-available');
    state.day = 1;
    state.weather = 'sunny';
    state.hour = 12;
    assert.equal(rules.observeBird(state, 'carbonero').code, 'not-available');
    state.hour = 7;
    assert.equal(rules.observeBird(state, 'carbonero').ok, true);
});

test('observar aves exige sus condiciones y no registra dos veces la misma especie', () => {
    const state = newState();
    assert.equal(rules.observeBird(state, 'martin_pescador').code, 'not-available');

    state.location = 'meadow';
    state.day = 2;
    assert.equal(rules.observeBird(state, 'martin_pescador').ok, true);
    assert.deepEqual(state.discoveredBirds, ['martin_pescador']);
    assert.equal(rules.observeBird(state, 'martin_pescador').code, 'already-observed');
    assert.equal(rules.observeBird(state, 'ave-inexistente').code, 'invalid-bird');
});

test('la guía de aves conserva descubrimientos y sanea guardados antiguos o corruptos', () => {
    const state = newState();
    state.discoveredBirds = ['gorrion', 'buho'];
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredBirds, ['gorrion', 'buho']);

    const legacy = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.discoveredBirds, []);
    const corrupted = rules.normalizeState({
        version: 1,
        discoveredBirds: ['gorrion', 'ave-inexistente', 'gorrion']
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupted.discoveredBirds, ['gorrion']);
});

test('las luciérnagas del observatorio aparecen según la zona, la hora y el clima', () => {
    const state = newState();
    state.location = 'meadow';
    state.hour = 20;
    state.weather = 'sunny';
    assert.deepEqual(rules.getVisibleObservatoryFireflies(state).map((firefly) => firefly.id), ['luciernaga_dorada']);

    state.location = 'forest';
    state.day = 2;
    state.hour = 21;
    assert.deepEqual(rules.getVisibleObservatoryFireflies(state).map((firefly) => firefly.id), ['luciernaga_azul']);
    state.location = 'meadow';
    assert.deepEqual(rules.getVisibleObservatoryFireflies(state).map((firefly) => firefly.id), ['luciernaga_verde']);

    state.hour = 19.99;
    assert.deepEqual(rules.getVisibleObservatoryFireflies(state), []);
    state.hour = 20;
    state.location = 'village';
    assert.deepEqual(rules.getVisibleObservatoryFireflies(state), []);
});

test('observar luciérnagas valida su aparición y registra cada variedad una sola vez', () => {
    const state = newState();
    assert.equal(rules.observeFirefly(state, 'luciernaga_dorada').code, 'not-available');

    state.location = 'meadow';
    state.hour = 20;
    state.weather = 'sunny';
    const inventoryBefore = { ...state.inventory };
    assert.equal(rules.observeFirefly(state, 'luciernaga_dorada').ok, true);
    assert.deepEqual(state.discoveredObservatoryFireflies, ['luciernaga_dorada']);
    assert.deepEqual(state.inventory, inventoryBefore);
    assert.equal(rules.observeFirefly(state, 'luciernaga_dorada').code, 'already-observed');
    assert.equal(rules.observeFirefly(state, 'luciernaga_inexistente').code, 'invalid-firefly');
});

test('el cuaderno de luciérnagas refleja y sanea los descubrimientos guardados', () => {
    const state = newState();
    state.discoveredObservatoryFireflies = ['luciernaga_azul'];
    assert.deepEqual(rules.getFireflyGuide(state).map((firefly) => [firefly.id, firefly.discovered]), [
        ['luciernaga_dorada', false],
        ['luciernaga_azul', true],
        ['luciernaga_verde', false]
    ]);

    const restored = rules.normalizeState({
        ...state,
        discoveredObservatoryFireflies: ['luciernaga_azul', 'luciernaga_azul', 'inexistente']
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredObservatoryFireflies, ['luciernaga_azul']);
    const legacy = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.discoveredObservatoryFireflies, []);
});

test('el comedero solo se coloca en un espacio libre una vez y conserva su estado', () => {
    const state = newState();
    const feeder = rules.BIRD_FEEDER_DEFINITION;
    const startingCoins = state.coins;

    assert.equal(rules.buyDecoration(state, feeder.id).ok, true);
    assert.equal(state.coins, startingCoins - feeder.cost);
    assert.equal(rules.buyDecoration(state, feeder.id).code, 'already-owned');

    assert.equal(rules.selectDecoration(state, feeder.id).code, 'selected');
    assert.equal(rules.placeDecoration(state, feeder.id, { x: 737, y: 160 }).code, 'invalid-position');
    assert.equal(rules.placeDecoration(state, feeder.id, { x: 480, y: 192 }).ok, true);
    assert.deepEqual(state.decorations, [{ id: feeder.id, x: 480, y: 192, feedDay: null }]);
    assert.equal(state.inventory[feeder.inventoryId], 0);

    state.inventory[feeder.inventoryId] = 1;
    assert.equal(rules.placeDecoration(state, feeder.id, { x: 512, y: 192 }).code, 'already-placed');
    state.decorations[0].feedDay = state.day;
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.decorations, state.decorations);

    const corrupted = rules.normalizeState({
        ...state,
        decorations: [
            { id: feeder.id, x: 480, y: 192, feedDay: 99 },
            { id: feeder.id, x: 512, y: 192, feedDay: 1 }
        ]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupted.decorations, [{ id: feeder.id, x: 480, y: 192, feedDay: null }]);
});

test('rellenar el comedero consume una semilla y atrae aves según la hora y el clima', () => {
    const state = newState();
    const feeder = rules.BIRD_FEEDER_DEFINITION;
    state.decorations = [{ id: feeder.id, x: 480, y: 192, feedDay: null }];
    state.player = { x: 520, y: 184 };

    assert.deepEqual(rules.getVisibleBirds('farm', 7, 'sunny', state)
        .filter((bird) => bird.feederOnly).map((bird) => bird.id), []);
    const filled = rules.refillBirdFeeder(state, 0, catalog.crops);
    assert.equal(filled.ok, true);
    assert.equal(filled.seed.id, 'semilla_lechuga');
    assert.equal(state.inventory.semilla_lechuga, 0);
    assert.equal(state.decorations[0].feedDay, state.day);
    assert.equal(rules.refillBirdFeeder(state, 0, catalog.crops).code, 'already-filled');
    assert.equal(state.inventory.semilla_lechuga, 0);

    assert.deepEqual(rules.getVisibleBirds('farm', 7, 'sunny', state)
        .filter((bird) => bird.feederOnly).map((bird) => bird.id), ['jilguero']);
    assert.equal(rules.observeBird(state, 'jilguero').ok, true);
    state.day = 3;
    state.inventory.semilla_lechuga = 1;
    assert.equal(rules.refillBirdFeeder(state, 0, catalog.crops).ok, true);
    state.hour = 12;
    assert.deepEqual(rules.getVisibleBirds('farm', 12, 'rainy', state)
        .filter((bird) => bird.feederOnly).map((bird) => bird.id), ['carbonero']);
    assert.equal(rules.observeBird(state, 'carbonero').ok, true);
    assert.deepEqual(state.discoveredBirds, ['jilguero', 'carbonero']);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredBirds, ['jilguero', 'carbonero']);
    assert.deepEqual(restored.decorations, state.decorations);
    restored.day += 1;
    assert.deepEqual(rules.getVisibleBirds('farm', 12, 'rainy', restored)
        .filter((bird) => bird.feederOnly), []);
});

test('el comedero rechaza el rellenado sin proximidad, en otra zona o sin semillas', () => {
    const state = newState();
    const feeder = rules.BIRD_FEEDER_DEFINITION;
    state.decorations = [{ id: feeder.id, x: 480, y: 192, feedDay: null }];

    assert.equal(rules.refillBirdFeeder(state, 0, catalog.crops).code, 'too-far');
    state.player = { x: 520, y: 184 };
    state.location = 'meadow';
    assert.equal(rules.refillBirdFeeder(state, 0, catalog.crops).code, 'wrong-location');
    state.location = 'farm';
    state.inventory.semilla_lechuga = 0;
    assert.equal(rules.refillBirdFeeder(state, 0, catalog.crops).code, 'no-seeds');
    assert.equal(state.decorations[0].feedDay, null);
    assert.equal(rules.refillBirdFeeder(state, 1, catalog.crops).code, 'invalid-feeder');
});

test('todos los NPC del catálogo están colocados en el mapa y dentro de sus límites', () => {
    const npcIds = new Set([...dialogues.npcs.map((npc) => npc.id), rules.FOREST_GUIDE.id]);
    const layoutIds = new Set(rules.NPC_LAYOUT.map((npc) => npc.id));

    assert.deepEqual(layoutIds, npcIds);
    assert.equal(rules.NPC_LAYOUT.length, dialogues.npcs.length + 1);
    assert.ok(rules.NPC_LAYOUT.every((npc) =>
        npc.x >= 0 && npc.y >= 0 && npc.x <= rules.WORLD.width - 32 && npc.y <= rules.WORLD.height - 32
    ));
});

test('las rutinas cubren mañana, tarde y noche y permiten hablar con cada vecino', () => {
    const expectedIds = new Set([...dialogues.npcs.map((npc) => npc.id), rules.FOREST_GUIDE.id]);
    const hours = [6, 12, 18];
    const layouts = hours.map((hour) => rules.getNpcLayout(hour));

    for (const layout of layouts) {
        assert.deepEqual(new Set(layout.map((npc) => npc.id)), expectedIds);
        assert.ok(layout.every((npc) =>
            npc.x >= 0 && npc.y >= 0 && npc.x <= rules.WORLD.width - 32 && npc.y <= rules.WORLD.height - 32
        ));
        for (const npc of layout) {
            assert.ok(Object.hasOwn(rules.LOCATION_NAMES, npc.location));
            assert.equal(rules.findNearbyNpc(layout, npc.location, npc.x + 16, npc.y + 24).id, npc.id);
        }
    }

    for (const baseNpc of rules.NPC_LAYOUT) {
        const positions = new Set(layouts.map((layout) => {
            const npc = layout.find((entry) => entry.id === baseNpc.id);
            return `${npc.location}:${npc.x}:${npc.y}`;
        }));
        assert.ok(positions.size > 1, baseNpc.id);
    }

    assert.notDeepEqual(layouts[0], layouts[1]);
    assert.notDeepEqual(layouts[1], layouts[2]);
    assert.equal(layouts[0].find((npc) => npc.id === 'granjera').location, 'meadow');
    assert.equal(layouts[1].find((npc) => npc.id === 'granjera').location, 'village');
    assert.equal(layouts[0].find((npc) => npc.id === 'pescador').location, 'village');
    assert.equal(layouts[1].find((npc) => npc.id === 'pescador').location, 'meadow');
    assert.deepEqual(rules.getNpcLayout(6), rules.getNpcLayout(11.99));
    assert.deepEqual(rules.getNpcLayout(12), rules.getNpcLayout(17.99));
    assert.deepEqual(rules.getNpcLayout(18), rules.getNpcLayout(23.99));
});

test('las charlas espontáneas muestran dos turnos solo a su hora y al acercarse', () => {
    const afternoon = rules.getSpontaneousConversations(
        rules.getNpcLayout(12), 12, 'village', 503, 236
    );
    assert.equal(afternoon.length, 1);
    assert.deepEqual(afternoon[0].participants.map((npc) => npc.id), ['granjera', 'alcalde']);
    assert.equal(afternoon[0].lines.length, 2);

    assert.deepEqual(rules.getSpontaneousConversations(
        rules.getNpcLayout(11.99), 11.99, 'village', 503, 236
    ), []);
    assert.deepEqual(rules.getSpontaneousConversations(
        rules.getNpcLayout(12), 12, 'village', 0, 0
    ), []);
    assert.deepEqual(rules.getSpontaneousConversations(
        rules.getNpcLayout(12), 12, 'farm', 503, 236
    ), []);

    const evening = rules.getSpontaneousConversations(
        rules.getNpcLayout(18), 18, 'village', 505, 361
    );
    assert.equal(evening.length, 1);
    assert.deepEqual(evening[0].participants.map((npc) => npc.id), ['herrera', 'pescador']);
    assert.equal(evening[0].lines.length, 2);
});

test('hablar con un vecino aumenta su amistad una vez al día y desbloquea su diálogo especial', () => {
    const state = rules.createInitialState(catalog.crops);
    const farmer = dialogues.npcs.find((npc) => npc.id === 'granjero');

    for (let friendship = 1; friendship <= rules.MAX_FRIENDSHIP; friendship += 1) {
        const result = rules.earnFriendshipByTalking(state, farmer.id);
        assert.equal(result.friendship, friendship);
        assert.equal(rules.earnFriendshipByTalking(state, farmer.id).code, 'already-earned');

        const selected = rules.selectDialogue(farmer, state);
        if (friendship < rules.MAX_FRIENDSHIP) {
            assert.notEqual(selected.id, 'amistad');
            if (friendship === 1) {
                rules.applyDialogueActions(state, selected.actions);
            }
        } else {
            assert.equal(selected.id, 'amistad');
            rules.applyDialogueActions(state, selected.actions);
            assert.equal(rules.selectDialogue(farmer, state).id, 'saludo');
        }

        state.day += 1;
    }

    for (const npc of dialogues.npcs) {
        assert.ok(npc.dialogues.some((entry) => entry.id === 'amistad'), npc.id);
    }
});

test('la amistad no supera el máximo y los diálogos de ayuda pueden aumentarla', () => {
    const state = rules.createInitialState(catalog.crops);

    state.friendship.granjero = rules.MAX_FRIENDSHIP - 1;
    assert.equal(rules.earnFriendshipByTalking(state, 'granjero').friendship, rules.MAX_FRIENDSHIP);
    state.day += 1;
    assert.equal(rules.earnFriendshipByTalking(state, 'granjero').friendship, rules.MAX_FRIENDSHIP);

    rules.applyDialogueActions(state, [
        { type: 'gain_friendship', key: 'herrera', value: 1 }
    ]);
    assert.equal(state.friendship.herrera, 1);
});

test('los hitos de amistad entregan notas únicas que se conservan y leerlas no altera el estado', () => {
    const state = rules.createInitialState(catalog.crops);

    for (let friendship = 1; friendship <= rules.MAX_FRIENDSHIP; friendship += 1) {
        if (friendship > 1) {
            state.day += 1;
        }
        assert.equal(rules.earnFriendshipByTalking(state, 'granjero').friendship, friendship);
    }
    state.day += 1;
    assert.equal(rules.earnFriendshipByTalking(state, 'granjero').friendship, rules.MAX_FRIENDSHIP);

    const expectedIds = [1, 2, 3].map((milestone) => `amistad:granjero:${milestone}`);
    assert.deepEqual(rules.getValleyLetters(state).map((letter) => letter.id), expectedIds);
    const friendshipBeforeReading = { ...state.friendship };
    const dayBeforeReading = state.day;
    const viewedLetters = rules.getValleyLetters(state);
    viewedLetters[0].text = 'texto alterado';
    assert.notEqual(state.valleyLetters[0].text, 'texto alterado');
    assert.deepEqual(state.friendship, friendshipBeforeReading);
    assert.equal(state.day, dayBeforeReading);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getValleyLetters(restored), state.valleyLetters);
    const legacy = rules.normalizeState({ version: 1, day: 4, friendship: { granjero: 2 } },
        catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getValleyLetters(legacy).map((letter) => letter.id), expectedIds.slice(0, 2));
    const corrupted = rules.normalizeState({
        ...state,
        valleyLetters: [
            { ...state.valleyLetters[0], text: 'texto alterado' },
            { ...state.valleyLetters[0] },
            { id: 'amistad:npc-inexistente:1', receivedDay: 1 },
            { id: 'amistad:alcalde:2', receivedDay: 1 },
            { id: 'amistad:granjero:1', receivedDay: state.day + 1 }
        ]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getValleyLetters(corrupted).map((letter) => letter.id), expectedIds);
    assert.notEqual(rules.getValleyLetters(corrupted)[0].text, 'texto alterado');
    assert.match(htmlSource, /id="valley-letter-inbox"/);
});

test('terminar el monumento del valle entrega una nota especial una sola vez', () => {
    const state = rules.createInitialState(catalog.crops);
    const finalStage = rules.FARM_MONUMENT_STAGES[rules.FARM_MONUMENT_STAGES.length - 1];
    state.farmMonumentStage = finalStage.stage - 1;
    state.coins = finalStage.cost;
    for (const [itemId, quantity] of Object.entries(finalStage.materials)) {
        state.inventory[itemId] = quantity;
    }

    assert.equal(rules.upgradeFarmMonument(state).ok, true);
    assert.deepEqual(rules.getValleyLetters(state).map((letter) => letter.id), ['momento:monumento-completo']);
    assert.equal(rules.upgradeFarmMonument(state).code, 'max-stage');
    assert.equal(rules.getValleyLetters(state).length, 1);
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getValleyLetters(restored), state.valleyLetters);
});

test('un regalo que alcanza un hito de amistad entrega su carta', () => {
    const state = rules.createInitialState(catalog.crops);
    const productId = catalog.crops[0].product.id;
    state.friendship.granjera = rules.MAX_FRIENDSHIP - 1;
    state.inventory[productId] = 1;

    assert.equal(rules.giveGift(state, 'granjera', productId, catalog.crops).friendship, rules.MAX_FRIENDSHIP);
    assert.deepEqual(rules.getValleyLetters(state).map((letter) => letter.id), ['amistad:granjera:3']);
});

test('los 14 cumpleaños tienen fechas fijas en un calendario recurrente de 28 días', () => {
    assert.deepEqual(
        Object.keys(rules.NPC_BIRTHDAYS).sort(),
        dialogues.npcs.map((npc) => npc.id).sort()
    );
    assert.equal(rules.getCalendarDay(1), 1);
    assert.equal(rules.getCalendarDay(29), 1);
    assert.equal(rules.getNpcBirthdayDay('granjera'), 3);
    assert.equal(rules.isNpcBirthday('granjera', 31), true);
    assert.equal(rules.isNpcBirthday('granjera', 30), false);
    assert.equal(rules.getNpcBirthdayDay('guia_bosque'), null);
});

test('las estaciones duran siete días y se conservan al guardar y cargar el calendario', () => {
    assert.deepEqual([1, 8, 15, 22, 29].map((day) => rules.getSeasonForDay(day).id), [
        'primavera', 'verano', 'otono', 'invierno', 'primavera'
    ]);
    assert.equal(rules.getSeasonForDay(0), null);
    assert.equal(rules.getSeasonForDay(-1), null);

    const state = rules.createInitialState(catalog.crops);
    state.day = 15;
    const savedSlot = rules.createSaveSlot([], state);
    const restored = rules.normalizeState(savedSlot.slot.state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.day, 15);
    assert.equal(rules.getSeasonForDay(restored.day).name, 'Otoño');

    state.day = 7;
    state.hour = 23;
    rules.advanceHours(state, 1, cropsById, evolutions);
    assert.equal(state.day, 8);
    assert.equal(rules.getSeasonForDay(state.day).id, 'verano');
});

test('la siembra exige temporada y las variedades del invernadero prosperan todo el año', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 8;
    state.inventory.semilla_calabaza = 1;

    const outOfSeason = rules.plantSeed(state, 0, 'calabaza', cropsById);
    assert.equal(outOfSeason.code, 'out-of-season');
    assert.equal(state.inventory.semilla_calabaza, 1);
    assert.equal(state.plots[0].cropId, null);
    assert.equal(rules.isCropInSeason('calabaza', state.day), false);
    assert.equal(rules.isCropInSeason('maiz', state.day), true);

    state.day = 15;
    assert.equal(rules.plantSeed(state, 0, 'calabaza', cropsById).ok, true);

    state.greenhouseBuilt = true;
    state.location = 'greenhouse';
    state.day = 8;
    state.inventory.semilla_fresa_invernal = 1;
    const greenhousePlotIndex = rules.ALL_PLOT_POSITIONS.findIndex((position) => position.location === 'greenhouse');
    assert.equal(rules.plantSeed(state, greenhousePlotIndex, 'fresa_invernal', cropsById).ok, true);
});

test('la regadera mejorada no riega cultivos vecinos fuera de temporada', () => {
    const state = rules.createInitialState(catalog.crops);
    state.upgrades.wateringCan = true;
    state.plots[0] = { cropId: 'lechuga', growthHours: 0, wateredDay: -1 };
    state.plots[1] = { cropId: 'sandia', growthHours: 0, wateredDay: -1 };

    const result = rules.waterPlot(state, 0, cropsById);

    assert.equal(result.wateredCount, 1);
    assert.equal(state.plots[0].wateredDay, state.day);
    assert.equal(state.plots[1].wateredDay, -1);
});

test('los cultivos fuera de temporada pausan su crecimiento y lo reanudan al volver su estación', () => {
    const state = rules.createInitialState(catalog.crops);
    const crop = cropsById.lechuga;
    state.plots[0] = { cropId: crop.id, growthHours: 0, wateredDay: 1 };

    rules.advanceHours(state, 2, cropsById, evolutions);
    assert.equal(state.plots[0].growthHours, 2);

    state.day = 8;
    state.hour = 7;
    state.plots[0].wateredDay = state.day;
    rules.advanceHours(state, 2, cropsById, evolutions);
    assert.equal(state.plots[0].growthHours, 2);
    state.inventory.compost = 1;
    assert.equal(rules.waterPlot(state, 0, cropsById).code, 'out-of-season');
    assert.equal(rules.applyCompost(state, 0, cropsById).code, 'out-of-season');
    assert.equal(state.inventory.compost, 1);

    state.hour = 23;
    state.weather = 'sunny';
    state.plots[0].wateredDay = -1;
    rules.advanceHours(state, 1, cropsById, evolutions);
    assert.equal(state.day, 9);
    assert.equal(state.weather, 'rainy');
    assert.equal(state.plots[0].wateredDay, -1);

    state.day = 29;
    state.hour = 7;
    state.plots[0].wateredDay = state.day;
    rules.advanceHours(state, 2, cropsById, evolutions);
    assert.equal(state.plots[0].growthHours, 4);
});

test('el planificador calcula el margen de la estación sin modificar la partida', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 7;
    state.hour = 23;
    const originalInventory = structuredClone(state.inventory);
    const originalPlots = structuredClone(state.plots);
    const plan = rules.getSowingPlan(state, catalog.crops);
    const lettuce = plan.find((entry) => entry.cropId === 'lechuga');

    assert.equal(plan.length, catalog.crops.length);
    assert.deepEqual([
        lettuce.currentSeasonId,
        lettuce.growthHours,
        lettuce.seasonDaysRemaining,
        lettuce.seasonHoursRemaining,
        lettuce.marginHours,
        lettuce.canMatureThisSeason
    ], ['primavera', cropsById.lechuga.growth.hours, 1, 1, 1 - cropsById.lechuga.growth.hours, false]);
    assert.deepEqual(state.inventory, originalInventory);
    assert.deepEqual(state.plots, originalPlots);
});

test('el planificador confirma que una siembra puede madurar al inicio de su temporada', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 1;
    state.hour = 6;

    const lettuce = rules.getSowingPlan(state, catalog.crops).find((entry) => entry.cropId === 'lechuga');

    assert.equal(lettuce.currentSeasonId, 'primavera');
    assert.equal(lettuce.growthDays, Math.ceil(lettuce.growthHours / 18));
    assert.equal(lettuce.seasonHoursRemaining, 126);
    assert.equal(lettuce.marginHours, 126 - lettuce.growthHours);
    assert.equal(lettuce.canMatureThisSeason, true);
});

test('el planificador indica cuándo vuelve una semilla fuera de temporada', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 1;

    const watermelon = rules.getSowingPlan(state, catalog.crops).find((entry) => entry.cropId === 'sandia');

    assert.equal(watermelon.currentSeasonId, 'primavera');
    assert.equal(watermelon.seasonHoursRemaining, null);
    assert.equal(watermelon.marginHours, null);
    assert.equal(watermelon.nextSeasonId, 'verano');
    assert.equal(watermelon.daysUntilNextSeason, 7);
    assert.equal(watermelon.canMatureThisSeason, false);
});

test('el planificador identifica las semillas de invernadero durante todo el año', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 8;

    const lockedCrop = rules.getSowingPlan(state, catalog.crops)
        .find((entry) => entry.cropId === 'fresa_invernal');
    assert.equal(lockedCrop.greenhouseOnly, true);
    assert.equal(lockedCrop.greenhouseBuilt, false);
    assert.equal(lockedCrop.seasonHoursRemaining, null);
    assert.equal(lockedCrop.canMatureThisSeason, false);

    state.greenhouseBuilt = true;
    const availableCrop = rules.getSowingPlan(state, catalog.crops)
        .find((entry) => entry.cropId === 'fresa_invernal');
    assert.equal(availableCrop.greenhouseBuilt, true);
    assert.equal(availableCrop.canMatureThisSeason, true);
});

test('solo los productos de cultivo, pesca, recolección y cocina se pueden regalar', () => {
    const gifts = rules.getGiftItems(catalog.crops);
    const giftIds = gifts.map((item) => item.id);

    assert.ok(catalog.crops.every((crop) => giftIds.includes(crop.product.id)));
    assert.ok(rules.FISH_DEFINITIONS.every((fish) => giftIds.includes(fish.id)));
    assert.ok(rules.WILD_RESOURCE_DEFINITIONS.every((resource) => giftIds.includes(resource.id)));
    assert.ok(giftIds.includes('ensalada_campesina'));
    assert.ok(!giftIds.includes('compost'));
    assert.ok(!giftIds.includes('carta_granjero'));
});

test('preparar una cesta consume una manzana, una pera y una cereza', () => {
    const state = newState();
    state.inventory.manzana = 2;
    state.inventory.pera = 1;
    state.inventory.cereza = 3;

    const result = rules.craftFruitBasket(state);

    assert.equal(result.ok, true);
    assert.equal(state.inventory.manzana, 1);
    assert.equal(state.inventory.pera, 0);
    assert.equal(state.inventory.cereza, 2);
    assert.equal(state.inventory.cesta_frutal, 1);
    assert.ok(rules.getGiftItems(catalog.crops).some((item) => item.id === 'cesta_frutal'));
});

test('cada vecino tiene una preferencia de fruta y se representan las tres variedades', () => {
    assert.deepEqual(Object.keys(rules.FRUIT_BASKET_PREFERENCES).sort(), Object.keys(rules.NPC_BIRTHDAYS).sort());
    assert.deepEqual([...new Set(Object.values(rules.FRUIT_BASKET_PREFERENCES))].sort(), ['cereza', 'manzana', 'pera']);
});

test('una cesta no se prepara si falta alguna fruta y no consume ingredientes', () => {
    const state = newState();
    state.inventory.manzana = 2;
    state.inventory.pera = 1;
    state.inventory.cereza = 0;

    const result = rules.craftFruitBasket(state);

    assert.equal(result.code, 'insufficient-fruit');
    assert.equal(state.inventory.manzana, 2);
    assert.equal(state.inventory.pera, 1);
    assert.equal(state.inventory.cereza, 0);
    assert.equal(state.inventory.cesta_frutal, 0);
});

test('una cesta respeta el regalo diario y queda disponible si ya se regaló otro producto', () => {
    const state = newState();
    state.day = 2;
    state.inventory.manzana = 1;
    state.inventory.pera = 1;
    state.inventory.cereza = 1;
    assert.equal(rules.craftFruitBasket(state).ok, true);
    const regularGift = catalog.crops[0].product.id;
    state.inventory[regularGift] = 1;
    assert.equal(rules.giveGift(state, 'granjero', regularGift, catalog.crops).ok, true);

    const basket = rules.giveGift(state, 'granjero', 'cesta_frutal', catalog.crops);

    assert.equal(basket.code, 'already-gifted');
    assert.equal(state.inventory.cesta_frutal, 1);
    assert.equal(state.fruitBasketDeliveries.granjero, undefined);
});

test('la cesta revela gustos distintos y solo recompensa una vez a cada vecino', () => {
    const state = newState();
    state.day = 2;
    state.inventory.manzana = 2;
    state.inventory.pera = 2;
    state.inventory.cereza = 2;
    rules.craftFruitBasket(state);
    rules.craftFruitBasket(state);

    const appleLover = rules.giveGift(state, 'granjero', 'cesta_frutal', catalog.crops);
    const pearLover = rules.giveGift(state, 'tendero', 'cesta_frutal', catalog.crops);

    assert.equal(appleLover.ok, true);
    assert.equal(appleLover.favoriteFruit, 'manzana');
    assert.equal(pearLover.ok, true);
    assert.equal(pearLover.favoriteFruit, 'pera');
    assert.notEqual(appleLover.reaction, pearLover.reaction);
    assert.equal(rules.getGiftReactionJournal(state, dialogues, catalog.crops)
        .find((neighbor) => neighbor.id === 'granjero').reactions[0].note, appleLover.reaction);
    assert.equal(state.friendship.granjero, 1);
    assert.equal(state.friendship.tendero, 1);
    assert.equal(state.inventory.cesta_frutal, 0);

    state.day = 3;
    state.inventory.cesta_frutal = 1;
    const repeatedDelivery = rules.giveGift(state, 'granjero', 'cesta_frutal', catalog.crops);
    assert.equal(repeatedDelivery.code, 'already-delivered');
    assert.equal(state.inventory.cesta_frutal, 1);
    assert.equal(state.friendship.granjero, 1);
});

test('el registro de cestas entregadas se conserva y sanea al cargar', () => {
    const state = newState();
    state.day = 4;
    state.inventory.manzana = 2;
    state.inventory.pera = 2;
    state.inventory.cereza = 2;
    assert.equal(rules.craftFruitBasket(state).ok, true);
    assert.equal(rules.craftFruitBasket(state).ok, true);
    assert.equal(rules.giveGift(state, 'granjero', 'cesta_frutal', catalog.crops).ok, true);

    const serialized = JSON.parse(JSON.stringify(state));
    const restored = rules.normalizeState(serialized, catalog.crops, evolutions, dialogues);
    const corrupted = rules.normalizeState({
        ...serialized,
        fruitBasketDeliveries: {
            ...serialized.fruitBasketDeliveries,
            granjero: { day: 4, favoriteFruit: 'cereza' },
            tendero: { day: 8 },
            npc_inexistente: { day: 3 }
        }
    }, catalog.crops, evolutions, dialogues);
    const legacy = rules.normalizeState({ version: 1, day: 4 }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.fruitBasketDeliveries, { granjero: { day: 4, favoriteFruit: 'manzana' } });
    assert.deepEqual(corrupted.fruitBasketDeliveries, { granjero: { day: 4, favoriteFruit: 'manzana' } });
    assert.equal(restored.inventory.cesta_frutal, 1);
    assert.deepEqual(legacy.fruitBasketDeliveries, {});
});

test('regalar consume un producto, da un punto normal y no se repite el mismo día', () => {
    const state = rules.createInitialState(catalog.crops);
    const productId = catalog.crops[0].product.id;
    state.day = 2;
    state.inventory[productId] = 2;

    const firstGift = rules.giveGift(state, 'granjero', productId, catalog.crops);
    assert.equal(firstGift.ok, true);
    assert.equal(firstGift.friendship, 1);
    assert.equal(firstGift.gained, 1);
    assert.equal(firstGift.birthday, false);
    assert.equal(state.inventory[productId], 1);

    const repeatedGift = rules.giveGift(state, 'granjero', productId, catalog.crops);
    assert.equal(repeatedGift.code, 'already-gifted');
    assert.equal(state.inventory[productId], 1);
    assert.equal(state.friendship.granjero, 1);
});

test('la pizarra genera una petición diaria de un vecino y una pista rara según el clima', () => {
    const first = rules.createDailyRumors(1, catalog.crops);
    const second = rules.createDailyRumors(2, catalog.crops);
    const rainyRumor = rules.getRareSpeciesRumor({ day: 3, hour: 7, weather: 'rainy', rainbowDay: null });
    const rainbowRumor = rules.getRareSpeciesRumor({ day: 4, hour: 7, weather: 'sunny', rainbowDay: 4 });

    assert.equal(first.day, 1);
    assert.equal(first.weather, 'sunny');
    assert.ok(Object.hasOwn(rules.NPC_BIRTHDAYS, first.request.npcId));
    assert.ok(rules.getGiftItems(catalog.crops).some((item) => item.id === first.request.itemId));
    assert.notDeepEqual(first.request, second.request);
    assert.match(rainyRumor, /Marea/);
    assert.match(rainbowRumor, /Marea/);
    assert.notEqual(rainyRumor, rainbowRumor);
});

test('las noticias del pueblo son reproducibles y alternan cumpleaños, clima, rumores y acontecimientos', () => {
    const birthdayNews = rules.createDailyVillageNews(1, catalog.crops, dialogues);
    const rainyNews = rules.createDailyVillageNews(6, catalog.crops, dialogues);
    const rumorNews = rules.createDailyVillageNews(2, catalog.crops, dialogues);
    const fairNews = rules.createDailyVillageNews(7, catalog.crops, dialogues);

    assert.deepEqual(rules.createDailyVillageNews(1, catalog.crops, dialogues), birthdayNews);
    assert.equal(birthdayNews.category, 'cumpleanos');
    assert.match(birthdayNews.text, /granjero/i);
    assert.equal(rainyNews.category, 'clima');
    assert.match(rainyNews.text, /lluvia/i);
    assert.equal(rumorNews.category, 'rumor');
    assert.match(rumorNews.text, /busca/i);
    assert.equal(fairNews.category, 'acontecimiento');
    assert.match(fairNews.text, /feria/i);
});

test('leer las noticias solo registra una lectura diaria y no entrega recompensas', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 2;
    const startingCoins = state.coins;
    const startingInventory = structuredClone(state.inventory);
    const startingFriendship = structuredClone(state.friendship);
    const expectedNews = rules.createDailyVillageNews(state.day, catalog.crops, dialogues);

    const firstRead = rules.readVillageNews(state, catalog.crops, dialogues);
    const repeatedRead = rules.readVillageNews(state, catalog.crops, dialogues);

    assert.deepEqual(firstRead, { ok: true, code: 'read', news: expectedNews });
    assert.deepEqual(repeatedRead, { ok: false, code: 'already-read', news: expectedNews });
    assert.deepEqual(state.lastVillageNewsRead, expectedNews);
    assert.equal(state.coins, startingCoins);
    assert.deepEqual(state.inventory, startingInventory);
    assert.deepEqual(state.friendship, startingFriendship);

    state.day = 3;
    assert.equal(rules.readVillageNews(state, catalog.crops, dialogues).ok, true);
    assert.equal(state.lastVillageNewsRead.day, 3);
});

test('la última noticia leída persiste y se sanea al cargar partidas antiguas o alteradas', () => {
    const state = rules.createInitialState(catalog.crops);
    const read = rules.readVillageNews(state, catalog.crops, dialogues);
    const savedState = rules.createSaveSlot([], state).slot.state;
    const restored = rules.normalizeState(savedState, catalog.crops, evolutions, dialogues);
    const oldSave = { ...state };
    delete oldSave.lastVillageNewsRead;
    const legacy = rules.normalizeState(oldSave, catalog.crops, evolutions, dialogues);
    const corrupted = {
        ...state,
        lastVillageNewsRead: { day: state.day + 1, category: 'reward', text: 'Regalo gratis' }
    };

    assert.equal(read.ok, true);
    assert.deepEqual(restored.lastVillageNewsRead, read.news);
    assert.deepEqual(rules.readVillageNews(restored, catalog.crops, dialogues), {
        ok: false,
        code: 'already-read',
        news: read.news
    });
    assert.equal(legacy.lastVillageNewsRead, null);
    assert.equal(rules.normalizeState(corrupted, catalog.crops, evolutions, dialogues).lastVillageNewsRead, null);
});

test('el regalo pedido por la pizarra da amistad adicional al vecino correcto', () => {
    const state = rules.createInitialState(catalog.crops);
    const rumor = state.dailyRumors;
    const wrongNpc = Object.keys(rules.NPC_BIRTHDAYS).find((npcId) => npcId !== rumor.request.npcId);
    state.inventory[rumor.request.itemId] = 2;

    const wrongDelivery = rules.giveGift(state, wrongNpc, rumor.request.itemId, catalog.crops);
    assert.equal(wrongDelivery.rumorBonus, 0);
    assert.equal(state.dailyRumors.completed, false);

    const rightDelivery = rules.giveGift(state, rumor.request.npcId, rumor.request.itemId, catalog.crops);
    assert.equal(rightDelivery.ok, true);
    assert.equal(rightDelivery.rumorBonus, 1);
    assert.equal(rightDelivery.gained, (rightDelivery.birthday ? 2 : 1) + 1);
    assert.equal(state.dailyRumors.completed, true);
    assert.equal(state.inventory[rumor.request.itemId], 0);
});

test('la petición diaria se conserva al cargar y se regenera al cambiar el día', () => {
    const state = rules.createInitialState(catalog.crops);
    state.dailyRumors.completed = true;

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.dailyRumors, state.dailyRumors);

    state.day = 2;
    const nextDay = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(nextDay.dailyRumors.day, 2);
    assert.equal(nextDay.dailyRumors.completed, false);

    state.dailyRumors.request.itemId = 'objeto_inexistente';
    const sanitized = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(sanitized.dailyRumors.completed, false);
    assert.notEqual(sanitized.dailyRumors.request.itemId, 'objeto_inexistente');
});

test('un regalo de cumpleaños duplica la amistad y respeta el máximo', () => {
    const state = rules.createInitialState(catalog.crops);
    const productId = catalog.crops[0].product.id;
    state.day = 3;
    state.inventory[productId] = 1;

    const birthdayGift = rules.giveGift(state, 'granjera', productId, catalog.crops);
    assert.equal(birthdayGift.ok, true);
    assert.equal(birthdayGift.birthday, true);
    assert.equal(birthdayGift.gained, 2);
    assert.equal(birthdayGift.friendship, 2);
    assert.equal(state.inventory[productId], 0);

    state.day = 31;
    state.friendship.granjera = rules.MAX_FRIENDSHIP - 1;
    state.inventory[productId] = 1;
    const cappedGift = rules.giveGift(state, 'granjera', productId, catalog.crops);
    assert.equal(cappedGift.gained, 1);
    assert.equal(cappedGift.friendship, rules.MAX_FRIENDSHIP);
});

test('regalos inválidos o sin existencias no consumen productos y los días regalados persisten', () => {
    const state = rules.createInitialState(catalog.crops);
    const productId = catalog.crops[0].product.id;
    state.inventory[productId] = 1;

    assert.equal(rules.giveGift(state, 'npc-inexistente', productId, catalog.crops).code, 'invalid-npc');
    assert.equal(rules.giveGift(state, 'granjero', 'carta_granjero', catalog.crops).code, 'invalid-item');
    assert.equal(rules.giveGift(state, 'granjero', productId, catalog.crops).ok, true);
    assert.equal(rules.giveGift(state, 'granjera', productId, catalog.crops).code, 'no-item');

    state.friendshipGiftedDay.granjero = state.day;
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.friendshipGiftedDay.granjero, state.day);
    state.friendshipGiftedDay.granjero = state.day + 1;
    state.friendshipGiftedDay.npc_inexistente = state.day;
    const sanitized = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(sanitized.friendshipGiftedDay, {});
});

test('el correo se recoge en la posada, llega al vecino correcto y no duplica recompensas', () => {
    let state = rules.createInitialState(catalog.crops);
    const innkeeper = dialogues.npcs.find((npc) => npc.id === 'posadera');
    const route = [
        { quest: 'correo_granjero', item: 'carta_granjero', recipient: 'granjero' },
        { quest: 'correo_guardia', item: 'carta_guardia', recipient: 'guardia' },
        { quest: 'correo_pescador', item: 'carta_pescador', recipient: 'pescador' }
    ];
    const startingCoins = state.coins;

    for (const [index, letter] of route.entries()) {
        const pickup = rules.selectDialogue(innkeeper, state);
        assert.equal(pickup.id, letter.quest);
        rules.applyDialogueActions(state, pickup.actions);
        assert.equal(state.quests[letter.quest], 'active');
        assert.equal(state.inventory[letter.item], 1);

        if (index === 0) {
            const wrongRecipient = dialogues.npcs.find((npc) => npc.id === 'guardia');
            const refused = rules.selectDialogue(wrongRecipient, state);
            assert.notEqual(refused.id, `entrega_${letter.recipient}`);
            rules.applyDialogueActions(state, refused.actions);
            assert.equal(state.quests[letter.quest], 'active');
            assert.equal(state.inventory[letter.item], 1);
            assert.equal(state.coins, startingCoins);
        }

        const recipient = dialogues.npcs.find((npc) => npc.id === letter.recipient);
        const delivery = rules.selectDialogue(recipient, state);
        assert.equal(delivery.id, `entrega_${letter.recipient}`);
        rules.applyDialogueActions(state, delivery.actions);
        assert.equal(state.quests[letter.quest], 'done');
        assert.equal(state.inventory[letter.item], 0);
        assert.equal(state.friendship[letter.recipient], 1);
        assert.equal(state.coins, startingCoins + 15 * (index + 1));

        const repeatedDelivery = rules.selectDialogue(recipient, state);
        assert.notEqual(repeatedDelivery.id, delivery.id);
        rules.applyDialogueActions(state, repeatedDelivery.actions);
        assert.equal(state.coins, startingCoins + 15 * (index + 1));

        state = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    }

    assert.ok(route.every((letter) => state.quests[letter.quest] === 'done'));
    assert.ok(route.every((letter) => state.inventory[letter.item] === 0));
    assert.equal(rules.selectDialogue(innkeeper, state).id, 'descansar');
});

test('los diálogos seleccionan la condición de mayor prioridad y usan su alternativa', () => {
    const state = rules.createInitialState(catalog.crops);
    const farmer = dialogues.npcs.find((npc) => npc.id === 'granjero');
    const mayor = dialogues.npcs.find((npc) => npc.id === 'alcalde');
    const blacksmith = dialogues.npcs.find((npc) => npc.id === 'herrera');

    assert.equal(rules.selectDialogue(farmer, state).id, 'primer_dia');
    assert.equal(rules.selectDialogue(mayor, state).id, 'mision_nueva');
    state.quests.molino = 'active';
    assert.equal(rules.selectDialogue(blacksmith, state).id, 'molino');
    state.quests.molino = 'done';
    assert.equal(rules.selectDialogue(blacksmith, state).id, 'saludo');
});

test('la conversación con el alcalde y la herrera completa el encargo y paga una sola vez', () => {
    const state = rules.createInitialState(catalog.crops);
    const mayor = dialogues.npcs.find((npc) => npc.id === 'alcalde');
    const blacksmith = dialogues.npcs.find((npc) => npc.id === 'herrera');
    const startingCoins = state.coins;

    rules.applyDialogueActions(state, rules.selectDialogue(mayor, state).actions);
    assert.equal(state.quests.molino, 'active');
    rules.applyDialogueActions(state, rules.selectDialogue(blacksmith, state).actions);
    assert.equal(state.quests.molino, 'done');

    const rewardDialogue = rules.selectDialogue(mayor, state);
    assert.equal(rewardDialogue.id, 'mision_hecha');
    rules.applyDialogueActions(state, rewardDialogue.actions);
    assert.equal(state.coins, startingCoins + 50);
    assert.equal(rules.selectDialogue(mayor, state).id, 'despues');
    assert.equal(state.friendship.herrera, 1);
});

test('las acciones de diálogo actualizan la partida y devuelven efectos de interfaz', () => {
    const state = rules.createInitialState(catalog.crops);
    const effects = rules.applyDialogueActions(state, [
        { type: 'set_flag', key: 'primera_charla', value: true },
        { type: 'give_item', key: 'semilla_lechuga', value: 3 },
        { type: 'give_coins', value: 50 },
        { type: 'start_quest', key: 'molino' },
        { type: 'complete_quest', key: 'molino' },
        { type: 'open_shop', key: 'semillas' },
        { type: 'sleep' }
    ]);

    assert.equal(state.flags.primera_charla, true);
    assert.equal(state.inventory.semilla_lechuga, 3);
    assert.equal(state.coins, 74);
    assert.equal(state.quests.molino, 'done');
    assert.deepEqual(effects, [
        { type: 'open_shop', key: 'semillas' },
        { type: 'sleep' }
    ]);
});

test('la normalización del guardado descarta datos inválidos y conserva datos de diálogo', () => {
    const raw = {
        version: 1,
        day: -4,
        hour: 99,
        coins: -10,
        inventory: { semilla_lechuga: 2, unknown_item: 500 },
        plots: [{ cropId: 'desconocido', growthHours: 90, wateredDay: 1 }],
        selectedSeed: 'desconocida'
    };

    const dialogueItem = dialogues.npcs.flatMap((npc) => npc.dialogues)
        .flatMap((entry) => entry.actions)
        .find((action) => action.type === 'give_item');
    raw.inventory[dialogueItem.key] = 3;
    const state = rules.normalizeState(raw, catalog.crops, evolutions, dialogues);

    assert.equal(state.day, 1);
    assert.equal(state.hour, 7);
    assert.equal(state.coins, 0);
    assert.equal(state.inventory.semilla_lechuga, dialogueItem.key === 'semilla_lechuga' ? 3 : 2);
    assert.equal(state.inventory[dialogueItem.key], 3);
    assert.equal(state.inventory.unknown_item, undefined);
    assert.equal(state.plots[0].cropId, null);
    assert.equal(state.selectedSeed, 'lechuga');
    assert.deepEqual(state.friendship, Object.fromEntries([
        ...dialogues.npcs.map((npc) => [npc.id, 0]),
        [rules.FOREST_GUIDE.id, 0]
    ]));
});

test('la amistad y el último día de conversación se conservan y normalizan al cargar', () => {
    const raw = rules.createInitialState(catalog.crops);
    raw.day = 3;
    raw.friendship = { granjero: 2, herrera: 99, desconocido: 50 };
    raw.friendshipTalkedDay = { granjero: 3, herrera: 7, desconocido: 3 };

    const restored = rules.normalizeState(raw, catalog.crops, evolutions, dialogues);

    assert.equal(restored.friendship.granjero, 2);
    assert.equal(restored.friendship.herrera, rules.MAX_FRIENDSHIP);
    assert.equal(restored.friendship.desconocido, undefined);
    assert.equal(restored.friendshipTalkedDay.granjero, 3);
    assert.equal(restored.friendshipTalkedDay.herrera, undefined);
    assert.equal(restored.friendshipTalkedDay.desconocido, undefined);
});

test('los atuendos se desbloquean con logros y rechazan selecciones bloqueadas', () => {
    const state = newState();
    const outfits = rules.OUTFIT_DEFINITIONS;

    assert.deepEqual(outfits.map(({ id }) => id), ['tradicional', 'cosecha', 'celebracion', 'botanico']);
    assert.equal(rules.selectOutfit(state, 'desconocido').code, 'invalid-outfit');
    assert.equal(rules.selectOutfit(state, 'cosecha').code, 'locked');
    assert.equal(rules.selectOutfit(state, 'tradicional').code, 'selected');

    state.achievements.push('first-harvest', 'three-orders', 'three-varieties');
    for (const outfit of outfits.slice(1)) {
        assert.equal(rules.selectOutfit(state, outfit.id).ok, true, outfit.id);
        assert.equal(state.selectedOutfitId, outfit.id);
    }
});

test('el atuendo seleccionado persiste y las partidas antiguas o inválidas vuelven al atuendo base', () => {
    const state = newState();
    state.achievements = ['first-harvest', 'three-orders'];
    state.selectedOutfitId = 'celebracion';

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.selectedOutfitId, 'celebracion');

    const locked = rules.normalizeState({ ...state, selectedOutfitId: 'botanico' }, catalog.crops, evolutions, dialogues);
    assert.equal(locked.selectedOutfitId, 'tradicional');

    const legacy = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    assert.equal(legacy.selectedOutfitId, 'tradicional');
});

test('los sprites de cultivos y vecinos usados por el prototipo existen', () => {
    for (const crop of catalog.crops) {
        assert.ok(fs.existsSync(path.join(__dirname, '..', crop.sprite)), crop.sprite);
    }
    for (const npc of dialogues.npcs) {
        assert.ok(fs.existsSync(path.join(__dirname, '..', 'personajes', 'walk', `${npc.id}.bmp`)), npc.id);
    }
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'criaturas_originales', 'brota_idle.bmp')));
    for (const evolution of evolutions) {
        assert.ok(fs.existsSync(path.join(__dirname, '..', 'criaturas_originales', evolution.idle)), evolution.idle);
    }
});

test('el monumento se construye por etapas, descuenta semillas y conserva el progreso', () => {
    const state = rules.createInitialState(catalog.crops);
    const stages = rules.FARM_MONUMENT_STAGES;
    const crop = cropsById.lechuga;
    const blocker = rules.FARM_MONUMENT_BLOCKER;

    assert.equal(state.farmMonumentStage, 0);
    assert.equal(stages.length, 3);
    assert.equal(rules.getFarmMonumentProgress(state).bonusPercent, 0);
    assert.ok(rules.FARM_STATIC_BLOCKERS.includes(blocker));
    assert.equal(rules.isPlayerBlockedBy(blocker.x - 8, blocker.y - 22, rules.FARM_STATIC_BLOCKERS), true);
    assert.equal(rules.isPlayerBlockedBy(blocker.x - 8, blocker.y + blocker.h - 22, rules.FARM_STATIC_BLOCKERS), false);
    assert.equal(rules.upgradeFarmMonument(state).code, 'not-enough-coins');

    state.location = 'meadow';
    assert.equal(rules.upgradeFarmMonument(state).code, 'wrong-location');
    state.location = 'farm';
    state.coins = stages[0].cost;
    const missingMaterial = rules.upgradeFarmMonument(state);
    assert.equal(missingMaterial.code, 'not-enough-materials');
    assert.equal(state.farmMonumentStage, 0);
    assert.equal(state.coins, stages[0].cost);

    for (const stage of stages) {
        state.coins = stage.cost;
        for (const [itemId, quantity] of Object.entries(stage.materials)) {
            state.inventory[itemId] = quantity;
        }
        const result = rules.upgradeFarmMonument(state);
        assert.equal(result.ok, true);
        assert.equal(result.stage, stage.stage);
        assert.equal(state.farmMonumentStage, stage.stage);
        assert.equal(rules.getFarmMonumentProgress(state).bonusPercent, stage.bonusPercent);
        for (const [itemId] of Object.entries(stage.materials)) {
            assert.equal(state.inventory[itemId], 0);
        }
    }

    const discountedPrice = rules.getSeedPrice(state, crop, 2);
    assert.equal(discountedPrice, Math.max(1, Math.floor(crop.seed.buy * 2 * 0.85)));
    state.coins = discountedPrice;
    assert.equal(rules.buySeed(state, crop, 2).cost, discountedPrice);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.farmMonumentStage, 3);
    assert.equal(rules.getFarmMonumentProgress(restored).bonusPercent, 15);
    const coinsBeforeMaxStage = restored.coins;
    assert.equal(rules.upgradeFarmMonument(restored).code, 'max-stage');
    assert.equal(restored.coins, coinsBeforeMaxStage);

    assert.equal(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).farmMonumentStage, 0);
    assert.equal(rules.normalizeState({ ...state, farmMonumentStage: -1 }, catalog.crops, evolutions, dialogues).farmMonumentStage, 0);
    assert.equal(rules.normalizeState({ ...state, farmMonumentStage: 99 }, catalog.crops, evolutions, dialogues).farmMonumentStage, 3);
});

test('la especialización cuesta recursos, solo se elige una vez y persiste al cargar', () => {
    const state = newState();
    const specializations = rules.FARM_SPECIALIZATION_DEFINITIONS;
    const horticulture = specializations.find((item) => item.id === 'horticultura');

    assert.equal(state.farmSpecializationId, null);
    assert.equal(rules.chooseFarmSpecialization(state, horticulture.id).code, 'not-enough-coins');

    state.coins = horticulture.cost;
    assert.equal(rules.chooseFarmSpecialization(state, horticulture.id).code, 'not-enough-materials');
    assert.equal(state.coins, horticulture.cost);
    assert.equal(state.farmSpecializationId, null);
    for (const [itemId, quantity] of Object.entries(horticulture.materials)) {
        state.inventory[itemId] = quantity;
    }
    const chosen = rules.chooseFarmSpecialization(state, horticulture.id);
    assert.equal(chosen.ok, true);
    assert.equal(state.farmSpecializationId, horticulture.id);
    assert.equal(state.coins, 0);
    for (const [itemId] of Object.entries(horticulture.materials)) {
        assert.equal(state.inventory[itemId], 0);
    }

    assert.equal(rules.chooseFarmSpecialization(state, 'agricultura_artesanal').code, 'already-specialized');
    assert.equal(state.farmSpecializationId, horticulture.id);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.farmSpecializationId, horticulture.id);
    assert.equal(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).farmSpecializationId, null);
    assert.equal(rules.normalizeState({ ...state, farmSpecializationId: 'desconocida' }, catalog.crops, evolutions, dialogues)
        .farmSpecializationId, null);
});

test('cada especialización aplica su bonificación a una actividad concreta', () => {
    const horticulture = rules.createInitialState(catalog.crops);
    const lettuce = cropsById.lechuga;
    horticulture.farmSpecializationId = 'horticultura';
    horticulture.plots[0] = { cropId: lettuce.id, growthHours: lettuce.growth.hours, wateredDay: -1 };
    const harvest = rules.harvestPlot(horticulture, 0, cropsById);
    assert.equal(harvest.quantity, lettuce.growth.yield + 1);
    assert.equal(horticulture.inventory[lettuce.product.id], lettuce.growth.yield + 1);

    const livestock = rules.createInitialState(catalog.crops);
    livestock.day = 1;
    livestock.hour = 7;
    livestock.companion.species = 'broton';
    livestock.companion.task = 'harvest';
    livestock.farmSpecializationId = 'ganaderia_fantastica';
    livestock.plots[0] = { cropId: lettuce.id, growthHours: lettuce.growth.hours, wateredDay: -1 };
    livestock.plots[1] = { cropId: lettuce.id, growthHours: lettuce.growth.hours, wateredDay: -1 };
    const morningEvents = rules.advanceHours(livestock, 17, cropsById, evolutions, () => 0.99);
    assert.equal(morningEvents.filter((event) => event.type === 'companion-task' && event.action === 'harvested').length, 2);
    assert.equal(livestock.inventory[lettuce.product.id], lettuce.growth.yield * 2);

    const artisan = rules.createInitialState(catalog.crops);
    const recipe = rules.COOKING_RECIPES[0];
    artisan.location = 'house';
    artisan.farmSpecializationId = 'agricultura_artesanal';
    for (const [itemId, quantity] of Object.entries(recipe.ingredients)) {
        artisan.inventory[itemId] = quantity;
    }
    const cooking = rules.cookRecipe(artisan, recipe.id);
    assert.equal(cooking.quantity, 2);
    assert.equal(artisan.inventory[recipe.product.id], 2);
});

test('el museo reúne cultivos, peces, platos y productos especiales en una colección', () => {
    const products = rules.getMuseumProducts(catalog.crops);
    const categories = new Set(products.map((product) => product.category));

    assert.deepEqual(categories, new Set(['crop', 'fish', 'dish', 'special']));
    assert.ok(products.some((product) => product.id === cropsById.lechuga.product.id && product.category === 'crop'));
    assert.ok(products.some((product) => product.id === 'pescado_carpa' && product.category === 'fish'));
    assert.ok(products.some((product) => product.id === 'ensalada_campesina' && product.category === 'dish'));
    assert.ok(products.some((product) => product.id === 'bayas_silvestres' && product.category === 'special'));
});

test('la mochila filtra semillas, cosechas, peces, recursos y platos con sus cantidades actuales', () => {
    const state = rules.createInitialState(catalog.crops);
    state.inventory.semilla_lechuga = 3;
    state.inventory.lechuga = 2;
    state.inventory.pescado_carpa = 4;
    state.inventory.bayas_silvestres = 5;
    state.inventory.ensalada_campesina = 1;
    const originalInventory = { ...state.inventory };

    const items = rules.getInventoryItemsByCategory(state, catalog.crops);
    assert.deepEqual(items.map((item) => [item.id, item.count, item.category]), [
        ['semilla_lechuga', 3, 'seeds'],
        ['lechuga', 2, 'crops'],
        ['pescado_carpa', 4, 'fish'],
        ['bayas_silvestres', 5, 'resources'],
        ['ensalada_campesina', 1, 'dishes']
    ]);
    for (const category of ['seeds', 'crops', 'fish', 'resources', 'dishes']) {
        assert.deepEqual(
            rules.getInventoryItemsByCategory(state, catalog.crops, category),
            items.filter((item) => item.category === category)
        );
    }
    assert.deepEqual(state.inventory, originalInventory);
});

test('la mochila omite cantidades vacías o corruptas y rechaza categorías desconocidas', () => {
    const state = rules.createInitialState(catalog.crops);
    state.inventory.lechuga = 0;
    state.inventory.pescado_carpa = -2;
    state.inventory.bayas_silvestres = 1.5;

    assert.deepEqual(rules.getInventoryItemsByCategory(state, catalog.crops), []);
    assert.deepEqual(rules.getInventoryItemsByCategory(state, catalog.crops, 'minerales'), []);
    assert.deepEqual(rules.getInventoryItemsByCategory(null, catalog.crops), []);
});

test('la mochila mantiene un orden repetible por categoría y por nombre', () => {
    const items = [
        { id: 'barro', name: 'Barro', category: 'resources', count: 3 },
        { id: 'semilla_zanahoria', name: 'Zanahoria', category: 'seeds', count: 2 },
        { id: 'pescado_carpa', name: 'Carpa', category: 'fish', count: 1 },
        { id: 'semilla_alfalfa_2', name: 'Albahaca', category: 'seeds', count: 4 },
        { id: 'tomate', name: 'Tomate', category: 'crops', count: 5 },
        { id: 'sopa', name: 'Sopa', category: 'dishes', count: 1 },
        { id: 'semilla_alfalfa', name: 'Albahaca', category: 'seeds', count: 7 }
    ];
    const originalItems = items.map((item) => ({ ...item }));
    const byCategory = rules.sortInventoryItems(items, 'category');
    const byName = rules.sortInventoryItems(items, 'name');

    assert.deepEqual(byCategory.map((item) => item.id), [
        'semilla_alfalfa', 'semilla_alfalfa_2', 'semilla_zanahoria', 'tomate', 'pescado_carpa', 'barro', 'sopa'
    ]);
    assert.deepEqual(byName.map((item) => item.id), [
        'semilla_alfalfa', 'semilla_alfalfa_2', 'barro', 'pescado_carpa', 'sopa', 'tomate', 'semilla_zanahoria'
    ]);
    assert.deepEqual(rules.sortInventoryItems(items, 'category'), byCategory);
    assert.deepEqual(rules.sortInventoryItems(items, 'name'), byName);
    assert.deepEqual(items, originalItems);
    assert.deepEqual(rules.sortInventoryItems(null, 'name'), []);
    assert.deepEqual(rules.sortInventoryItems(items, 'unknown'), []);
});

test('ordenar la mochila no modifica las cantidades ni las calidades guardadas', () => {
    const state = rules.createInitialState(catalog.crops);
    state.inventory.semilla_lechuga = 3;
    state.inventory.lechuga = 2;
    state.inventory.pescado_carpa = 1;
    state.cropQualityInventory.lechuga = { normal: 1, buena: 1, excepcional: 0 };
    const originalInventory = { ...state.inventory };
    const originalQualities = Object.fromEntries(
        Object.entries(state.cropQualityInventory).map(([itemId, qualities]) => [itemId, { ...qualities }])
    );
    const items = rules.getInventoryItemsByCategory(state, catalog.crops).reverse();

    rules.sortInventoryItems(items, 'category');
    rules.sortInventoryItems(items, 'name');

    assert.deepEqual(state.inventory, originalInventory);
    assert.deepEqual(state.cropQualityInventory, originalQualities);
});

test('el museo consume una unidad, no acepta duplicados y exige estar junto a la entrada', () => {
    const state = rules.createInitialState(catalog.crops);
    state.location = 'village';
    state.player = { x: 468, y: 112 };
    const crop = cropsById.lechuga.product;
    state.inventory[crop.id] = 2;
    state.inventory.pescado_carpa = 1;
    state.inventory.ensalada_campesina = 1;
    state.inventory.bayas_silvestres = 1;
    state.inventory.compost = 1;

    const items = [crop.id, 'pescado_carpa', 'ensalada_campesina', 'bayas_silvestres', 'compost'];
    for (const itemId of items) {
        assert.equal(rules.donateMuseumProduct(state, itemId, catalog.crops).ok, true);
    }
    assert.equal(rules.getMuseumProgress(state, catalog.crops).donated, 5);
    assert.deepEqual(state.museumDonations, items);
    assert.equal(state.inventory[crop.id], 1);

    const duplicate = rules.donateMuseumProduct(state, crop.id, catalog.crops);
    assert.equal(duplicate.code, 'already-donated');
    assert.equal(state.inventory[crop.id], 1);

    state.player = { x: 0, y: 0 };
    assert.equal(rules.donateMuseumProduct(state, 'bayas_silvestres', catalog.crops).code, 'too-far');
    assert.equal(state.inventory.bayas_silvestres, 0);
    state.location = 'farm';
    state.player = { x: 468, y: 112 };
    assert.equal(rules.donateMuseumProduct(state, 'pescado_carpa', catalog.crops).code, 'wrong-location');
    assert.equal(state.inventory.pescado_carpa, 0);
});

test('las donaciones respetan la calidad cosechada y sobreviven a la normalización del guardado', () => {
    const state = rules.createInitialState(catalog.crops);
    state.location = 'village';
    state.player = { x: 468, y: 112 };
    state.inventory.lechuga = 2;
    state.cropQualityInventory.lechuga = { normal: 1, buena: 1, excepcional: 0 };

    assert.equal(rules.donateMuseumProduct(state, 'lechuga', catalog.crops).ok, true);
    assert.deepEqual(state.cropQualityInventory.lechuga, { normal: 0, buena: 1, excepcional: 0, dorada: 0 });

    const saved = {
        ...state,
        museumDonations: ['lechuga', 'lechuga', 'objeto-invalido']
    };
    const restored = rules.normalizeState(saved, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.museumDonations, ['lechuga']);
    assert.equal(rules.getMuseumProgress(restored, catalog.crops).donated, 1);
    assert.equal(restored.inventory.lechuga, 1);
    assert.deepEqual(restored.cropQualityInventory.lechuga, { normal: 0, buena: 1, excepcional: 0, dorada: 0 });
});

test('la feria aparece cada siete días del calendario de 28 días', () => {
    for (const day of [7, 14, 21, 28, 35, 42]) {
        assert.equal(rules.isSeasonalFairDay(day), true);
    }
    for (const day of [0, 1, 6, 8, 29, 34]) {
        assert.equal(rules.isSeasonalFairDay(day), false);
    }
});

test('el concurso de cosecha paga según el cultivo y solo admite una participación por feria', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 7;
    state.location = 'market-quarter';
    state.player = {
        x: rules.SEASONAL_FAIR_STALL.centerX - 16,
        y: rules.SEASONAL_FAIR_STALL.centerY - 24
    };
    state.inventory.lechuga = 2;
    state.inventory.tomate = 1;

    const lettuce = cropsById.lechuga.product;
    const entry = rules.submitSeasonalFairEntry(state, 'harvest', lettuce.id, catalog.crops);
    assert.equal(entry.ok, true);
    assert.equal(entry.reward, Math.ceil(lettuce.sell * 1.5));
    assert.equal(state.inventory.lechuga, 1);
    assert.deepEqual(state.cropQualityInventory.lechuga, { normal: 1, buena: 0, excepcional: 0, dorada: 0 });
    assert.equal(state.coins, 24 + entry.reward);
    assert.deepEqual(state.seasonalFairAwards, [{ day: 7, activityId: 'harvest' }]);

    const repeated = rules.submitSeasonalFairEntry(state, 'harvest', 'tomate', catalog.crops);
    assert.equal(repeated.code, 'already-participated');
    assert.equal(state.inventory.tomate, 1);

    state.day = 14;
    const nextFair = rules.submitSeasonalFairEntry(state, 'harvest', lettuce.id, catalog.crops);
    assert.equal(nextFair.ok, true);
    assert.equal(state.inventory.lechuga, 0);
});

test('la merienda de la feria acepta platos, no cultivos, y limita su premio al día del evento', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 7;
    state.location = 'market-quarter';
    state.player = {
        x: rules.SEASONAL_FAIR_STALL.centerX - 16,
        y: rules.SEASONAL_FAIR_STALL.centerY - 24
    };
    state.inventory.ensalada_campesina = 1;
    state.inventory.lechuga = 1;

    const dish = rules.COOKING_RECIPES.find((recipe) => recipe.id === 'ensalada_campesina').product;
    const entry = rules.submitSeasonalFairEntry(state, 'tasting', dish.id, catalog.crops);
    assert.equal(entry.ok, true);
    assert.equal(entry.reward, Math.ceil(dish.sell * 0.5));
    assert.equal(state.inventory.ensalada_campesina, 0);
    assert.equal(rules.submitSeasonalFairEntry(state, 'tasting', dish.id, catalog.crops).code, 'already-participated');
    assert.equal(state.inventory.lechuga, 1);

    state.day = 8;
    assert.equal(rules.submitSeasonalFairEntry(state, 'harvest', 'lechuga', catalog.crops).code, 'not-fair-day');
});

test('la feria del Mercado exige estar junto al puesto y conserva participaciones válidas al cargar', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 7;
    state.inventory.lechuga = 1;
    state.location = 'farm';
    assert.equal(rules.submitSeasonalFairEntry(state, 'harvest', 'lechuga', catalog.crops).code, 'wrong-location');

    state.location = 'market-quarter';
    state.player = { x: 0, y: 0 };
    assert.equal(rules.submitSeasonalFairEntry(state, 'harvest', 'lechuga', catalog.crops).code, 'too-far');
    state.player = {
        x: rules.SEASONAL_FAIR_STALL.centerX - 16,
        y: rules.SEASONAL_FAIR_STALL.centerY - 24
    };
    assert.equal(rules.submitSeasonalFairEntry(state, 'harvest', 'objeto-invalido', catalog.crops).code, 'invalid-item');
    assert.equal(rules.submitSeasonalFairEntry(state, 'harvest', 'lechuga', catalog.crops).ok, true);

    const restored = rules.normalizeState({
        ...state,
        day: 14,
        seasonalFairAwards: [
            { day: 7, activityId: 'harvest' },
            { day: 7, activityId: 'harvest' },
            { day: 8, activityId: 'tasting' },
            { day: 14, activityId: 'unknown' },
            { day: 21, activityId: 'tasting' }
        ]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.seasonalFairAwards, [{ day: 7, activityId: 'harvest' }]);
    assert.equal(rules.getSeasonalFairProgress(restored, catalog.crops).open, true);
    assert.equal(rules.getSeasonalFairProgress(restored, catalog.crops).activities
        .find((activity) => activity.id === 'harvest').claimed, false);
});

test('el concurso de calabazas vuelve el día fijo de otoño de cada ciclo', () => {
    for (const day of [18, 46, 74, 102]) {
        assert.equal(rules.isPumpkinContestDay(day), true);
    }
    for (const day of [0, 17, 19, 21, 28, 45]) {
        assert.equal(rules.isPumpkinContestDay(day), false);
    }
});

test('el concurso consume la calidad presentada y calcula premio por calidad y tamaño', () => {
    const state = rules.createInitialState(catalog.crops);
    const pumpkin = cropsById.calabaza.product;
    state.day = 18;
    state.location = 'market-quarter';
    state.player = {
        x: rules.SEASONAL_FAIR_STALL.centerX - 16,
        y: rules.SEASONAL_FAIR_STALL.centerY - 24
    };
    state.inventory[pumpkin.id] = 2;
    state.cropQualityInventory[pumpkin.id] = { normal: 1, buena: 1, excepcional: 0, dorada: 0 };

    const entry = rules.submitPumpkinContestEntry(state, 'buena', catalog.crops);

    assert.equal(entry.ok, true);
    assert.equal(entry.sizeKg, 3);
    assert.equal(entry.reward, Math.ceil(pumpkin.sell * 1.5 * 0.5 + entry.sizeKg * 5));
    assert.equal(state.inventory[pumpkin.id], 1);
    assert.deepEqual(state.cropQualityInventory[pumpkin.id], { normal: 1, buena: 0, excepcional: 0, dorada: 0 });
    assert.equal(state.coins, 24 + entry.reward);
    assert.deepEqual(state.pumpkinContestAwards, [{ day: 18, qualityId: 'buena', sizeKg: 3, reward: entry.reward }]);
    assert.equal(rules.getPumpkinContestProgress(state, catalog.crops).claimed, true);

    const repeated = rules.submitPumpkinContestEntry(state, 'normal', catalog.crops);
    assert.equal(repeated.code, 'already-participated');
    assert.equal(state.inventory[pumpkin.id], 1);
});

test('el concurso del Mercado rechaza fechas, lugar, distancia y calidades sin existencias', () => {
    const state = rules.createInitialState(catalog.crops);
    const pumpkinId = cropsById.calabaza.product.id;
    state.day = 17;
    assert.equal(rules.submitPumpkinContestEntry(state, 'normal', catalog.crops).code, 'not-contest-day');

    state.day = 18;
    state.inventory[pumpkinId] = 1;
    state.location = 'farm';
    assert.equal(rules.submitPumpkinContestEntry(state, 'normal', catalog.crops).code, 'wrong-location');

    state.location = 'market-quarter';
    state.player = { x: 0, y: 0 };
    assert.equal(rules.submitPumpkinContestEntry(state, 'normal', catalog.crops).code, 'too-far');

    state.player = {
        x: rules.SEASONAL_FAIR_STALL.centerX - 16,
        y: rules.SEASONAL_FAIR_STALL.centerY - 24
    };
    assert.equal(rules.submitPumpkinContestEntry(state, 'desconocida', catalog.crops).code, 'invalid-quality');
    assert.equal(rules.submitPumpkinContestEntry(state, 'buena', catalog.crops).code, 'not-enough-quality');

    state.inventory[pumpkinId] = 0;
    assert.equal(rules.submitPumpkinContestEntry(state, 'normal', catalog.crops).code, 'not-enough-pumpkins');
});

test('el historial de premios del concurso persiste y sanea entradas duplicadas o inválidas', () => {
    const state = rules.createInitialState(catalog.crops);
    const pumpkinId = cropsById.calabaza.product.id;
    state.location = 'village';
    state.player = {
        x: rules.SEASONAL_FAIR_STALL.centerX - 16,
        y: rules.SEASONAL_FAIR_STALL.centerY - 24
    };
    state.inventory[pumpkinId] = 2;
    state.cropQualityInventory[pumpkinId] = { normal: 2, buena: 0, excepcional: 0, dorada: 0 };
    state.day = 18;
    rules.submitPumpkinContestEntry(state, 'normal', catalog.crops);
    state.day = 46;
    rules.submitPumpkinContestEntry(state, 'normal', catalog.crops);
    const awards = structuredClone(state.pumpkinContestAwards);
    const savedSlot = rules.createSaveSlot([], state);
    const savedState = structuredClone(savedSlot.slot.state);
    savedState.pumpkinContestAwards = awards.concat([
        awards[0],
        { day: 19, qualityId: 'normal', sizeKg: 2, reward: 10 },
        { day: 74, qualityId: 'normal', sizeKg: 2, reward: 10 },
        { day: 18, qualityId: 'desconocida', sizeKg: 2, reward: 10 }
    ]);

    const restored = rules.normalizeState(savedState, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.pumpkinContestAwards, awards);
    assert.deepEqual(rules.getPumpkinContestProgress(restored, catalog.crops).history, awards);
});

test('la vitrina acepta cultivos y platos, consume uno y conserva la calidad de cosecha', () => {
    const state = newState();
    state.location = 'market-quarter';
    state.player = {
        x: rules.MARKET_QUARTER_HARVEST_SHOWCASE.centerX - 16,
        y: rules.MARKET_QUARTER_HARVEST_SHOWCASE.centerY - 24
    };
    state.inventory.lechuga = 2;
    state.cropQualityInventory.lechuga = { normal: 1, buena: 1, excepcional: 0 };
    state.inventory.ensalada_campesina = 1;

    const items = rules.getHarvestShowcaseItems(catalog.crops);
    assert.ok(items.some((item) => item.id === 'lechuga' && item.category === 'crop'));
    assert.ok(items.some((item) => item.id === 'ensalada_campesina' && item.category === 'dish'));
    assert.ok(!items.some((item) => item.id === 'compost'));

    const placed = rules.placeHarvestShowcase(state, 'lechuga', catalog.crops);
    assert.equal(placed.ok, true);
    assert.equal(state.inventory.lechuga, 1);
    assert.deepEqual(state.cropQualityInventory.lechuga, { normal: 0, buena: 1, excepcional: 0, dorada: 0 });
    assert.equal(state.harvestShowcase.itemId, 'lechuga');
    assert.equal(state.harvestShowcase.placedDay, state.day);
    assert.equal(rules.placeHarvestShowcase(state, 'ensalada_campesina', catalog.crops).code, 'display-occupied');
    assert.equal(state.inventory.ensalada_campesina, 1);
});

test('la vitrina exige el Mercado, proximidad y un cultivo o plato disponible', () => {
    const state = newState();
    state.inventory.lechuga = 1;
    state.player = {
        x: rules.MARKET_QUARTER_HARVEST_SHOWCASE.centerX - 16,
        y: rules.MARKET_QUARTER_HARVEST_SHOWCASE.centerY - 24
    };

    assert.equal(rules.placeHarvestShowcase(state, 'lechuga', catalog.crops).code, 'wrong-location');
    state.location = 'market-quarter';
    state.player = { x: 0, y: 0 };
    assert.equal(rules.placeHarvestShowcase(state, 'lechuga', catalog.crops).code, 'too-far');
    state.player = {
        x: rules.MARKET_QUARTER_HARVEST_SHOWCASE.centerX - 16,
        y: rules.MARKET_QUARTER_HARVEST_SHOWCASE.centerY - 24
    };
    assert.equal(rules.placeHarvestShowcase(state, 'compost', catalog.crops).code, 'invalid-item');
    state.inventory.lechuga = 0;
    assert.equal(rules.placeHarvestShowcase(state, 'lechuga', catalog.crops).code, 'not-enough-items');
});

test('los visitantes reaccionan según su gusto y la propina se cobra una vez al día siguiente', () => {
    const state = rules.createInitialState(catalog.crops);
    state.location = 'market-quarter';
    state.zoneUnlocks.marketQuarter = true;
    state.hour = 7;
    state.player = {
        x: rules.MARKET_QUARTER_HARVEST_SHOWCASE.centerX - 16,
        y: rules.MARKET_QUARTER_HARVEST_SHOWCASE.centerY - 24
    };
    state.inventory.lechuga = 1;
    assert.equal(rules.placeHarvestShowcase(state, 'lechuga', catalog.crops).ok, true);

    rules.advanceHours(state, 16, cropsById, evolutions);
    const progress = rules.getHarvestShowcaseProgress(state, catalog.crops);
    assert.deepEqual(progress.visitors.map((visitor) => visitor.npcId).sort(), ['alcalde', 'granjera', 'tendero']);
    assert.equal(progress.estimatedTip, 19);
    assert.equal(progress.ready, false);
    assert.equal(rules.collectHarvestShowcaseTip(state).code, 'not-ready');

    const saved = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(saved.harvestShowcase, state.harvestShowcase);
    rules.advanceHours(saved, 1, cropsById, evolutions);
    assert.equal(saved.day, 2);
    assert.equal(rules.getHarvestShowcaseProgress(saved, catalog.crops).ready, true);
    const restoredReady = rules.normalizeState(saved, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getHarvestShowcaseProgress(restoredReady, catalog.crops).tipAmount, 19);

    restoredReady.location = 'farm';
    assert.equal(rules.collectHarvestShowcaseTip(restoredReady).code, 'wrong-location');
    restoredReady.location = 'market-quarter';
    const playerPosition = { ...restoredReady.player };
    restoredReady.player = { x: 0, y: 0 };
    assert.equal(rules.collectHarvestShowcaseTip(restoredReady).code, 'too-far');
    restoredReady.player = playerPosition;

    const coinsBefore = restoredReady.coins;
    const collected = rules.collectHarvestShowcaseTip(restoredReady);
    assert.equal(collected.ok, true);
    assert.equal(collected.reward, 19);
    assert.equal(restoredReady.coins, coinsBefore + 19);
    assert.equal(restoredReady.harvestShowcase, null);
    assert.equal(rules.collectHarvestShowcaseTip(restoredReady).code, 'no-showcase');
    assert.equal(restoredReady.coins, coinsBefore + 19);
});

test('los árboles frutales maduran y rebrotan por días, y conservan su progreso al cargar', () => {
    assert.ok(Array.isArray(rules.FRUIT_TREE_DEFINITIONS));
    const tree = rules.FRUIT_TREE_DEFINITIONS.find((item) => item.id === 'manzano');
    assert.ok(tree);
    const fruitTreesById = Object.fromEntries(rules.FRUIT_TREE_DEFINITIONS.map((item) => [item.id, item]));
    const allCropsById = { ...cropsById, ...fruitTreesById };
    const state = rules.createInitialState(catalog.crops);
    state.inventory[tree.seed.id] = 1;

    assert.equal(rules.plantSeed(state, 0, tree.id, allCropsById).ok, true);
    assert.equal(rules.isReadyToHarvest(state.plots[0], tree), false);
    for (let day = 1; day < tree.fruitTree.maturationDays; day += 1) {
        advanceDayWithoutWeeds(state, allCropsById);
        assert.equal(rules.isReadyToHarvest(state.plots[0], tree), false);
    }
    advanceDayWithoutWeeds(state, allCropsById);
    assert.equal(rules.isReadyToHarvest(state.plots[0], tree), true);

    const harvest = rules.harvestPlot(state, 0, allCropsById);
    assert.equal(harvest.ok, true);
    assert.equal(harvest.quantity, tree.growth.yield);
    assert.equal(state.inventory[tree.product.id], tree.growth.yield);
    assert.equal(state.plots[0].cropId, tree.id);
    assert.equal(rules.isReadyToHarvest(state.plots[0], tree), false);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.plots[0].cropId, tree.id);
    assert.equal(restored.plots[0].fruitTreeDays, state.plots[0].fruitTreeDays);
    assert.equal(restored.inventory[tree.product.id], tree.growth.yield);
    for (let day = 1; day < tree.fruitTree.regrowDays; day += 1) {
        advanceDayWithoutWeeds(restored, allCropsById);
        assert.equal(rules.isReadyToHarvest(restored.plots[0], tree), false);
    }
    advanceDayWithoutWeeds(restored, allCropsById);
    assert.equal(rules.isReadyToHarvest(restored.plots[0], tree), true);

    const sanitized = rules.normalizeState({
        ...restored,
        plots: restored.plots.map((plot, index) => index === 0 ? { ...plot, fruitTreeDays: 999 } : plot)
    }, catalog.crops, evolutions, dialogues);
    assert.equal(sanitized.plots[0].fruitTreeDays, tree.fruitTree.maturationDays);
});

test('las hierbas retrasan un día los árboles frutales y la azada elimina el retraso', () => {
    const tree = rules.FRUIT_TREE_DEFINITIONS[0];
    const allCropsById = {
        ...cropsById,
        ...Object.fromEntries(rules.FRUIT_TREE_DEFINITIONS.map((item) => [item.id, item]))
    };
    const state = newState();
    state.inventory[tree.seed.id] = 1;

    assert.equal(rules.plantSeed(state, 0, tree.id, allCropsById).ok, true);
    state.plots[0].fruitTreeDays = tree.fruitTree.maturationDays - 1;
    state.plots[1].weed = true;
    rules.advanceHours(state, 24 - state.hour, allCropsById, evolutions, () => 0.99);
    assert.equal(state.plots[0].fruitTreeDays, tree.fruitTree.maturationDays);
    assert.equal(rules.harvestPlot(state, 0, allCropsById).code, 'not-ready');
    rules.advanceHours(state, 24 - state.hour, allCropsById, evolutions, () => 0.99);
    assert.equal(state.plots[0].fruitTreeDays, tree.fruitTree.maturationDays + 1);
    const restoredState = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restoredState.plots[0].fruitTreeDays, tree.fruitTree.maturationDays + 1);
    assert.equal(rules.harvestPlot(restoredState, 0, allCropsById).ok, true);

    const clearedState = newState();
    clearedState.inventory[tree.seed.id] = 1;
    assert.equal(rules.plantSeed(clearedState, 0, tree.id, allCropsById).ok, true);
    clearedState.plots[0].fruitTreeDays = tree.fruitTree.maturationDays;
    clearedState.plots[1].weed = true;
    assert.equal(rules.harvestPlot(clearedState, 0, allCropsById).code, 'not-ready');
    assert.equal(rules.removeWeed(clearedState, 1, allCropsById, () => 1).ok, true);
    assert.equal(rules.harvestPlot(clearedState, 0, allCropsById).ok, true);
});

test('cada frutal madura y vuelve a producir sin riego ni compost', () => {
    const allCropsById = {
        ...cropsById,
        ...Object.fromEntries(rules.FRUIT_TREE_DEFINITIONS.map((tree) => [tree.id, tree]))
    };

    for (const tree of rules.FRUIT_TREE_DEFINITIONS) {
        const state = newState();
        state.inventory[tree.seed.id] = 1;

        assert.equal(rules.plantSeed(state, 0, tree.id, allCropsById).ok, true);
        assert.equal(rules.waterPlot(state, 0, allCropsById).code, 'not-waterable');
        state.inventory.compost = 1;
        assert.equal(rules.applyCompost(state, 0, allCropsById).code, 'not-applicable');
        assert.equal(state.inventory.compost, 1);

        for (let day = 0; day < tree.fruitTree.maturationDays; day += 1) {
            assert.equal(rules.isReadyToHarvest(state.plots[0], tree), false);
            advanceDayWithoutWeeds(state, allCropsById);
        }
        assert.equal(rules.isReadyToHarvest(state.plots[0], tree), true);
        assert.equal(rules.harvestPlot(state, 0, allCropsById).ok, true);
        assert.equal(state.plots[0].cropId, tree.id);

        for (let day = 0; day < tree.fruitTree.regrowDays; day += 1) {
            assert.equal(rules.isReadyToHarvest(state.plots[0], tree), false);
            advanceDayWithoutWeeds(state, allCropsById);
        }
        assert.equal(rules.isReadyToHarvest(state.plots[0], tree), true);
    }
});

test('la regadera mejorada no riega árboles frutales en parcelas vecinas', () => {
    const tree = rules.FRUIT_TREE_DEFINITIONS[0];
    const state = newState();
    state.upgrades.wateringCan = true;
    state.inventory[tree.seed.id] = 1;
    state.inventory[cropsById.lechuga.seed.id] = 1;

    assert.equal(rules.plantSeed(state, 0, tree.id, { ...cropsById, [tree.id]: tree }).ok, true);
    assert.equal(rules.plantSeed(state, 1, 'lechuga', cropsById).ok, true);
    assert.equal(rules.waterPlot(state, 1, { ...cropsById, [tree.id]: tree }).ok, true);
    assert.equal(state.plots[0].wateredDay, -1);
    assert.equal(state.plots[0].wateringStreak, 0);
    assert.equal(state.plots[1].wateredDay, state.day);
});

test('el establo de cabras valida y consume materiales y respeta su capacidad', () => {
    const state = newState();
    placeAtGoatStable(state);
    state.coins = rules.GOAT_STABLE_DEFINITION.cost - 1;
    assert.equal(rules.buildGoatStable(state).code, 'not-enough-coins');
    state.coins = rules.GOAT_STABLE_DEFINITION.cost;
    assert.equal(rules.buildGoatStable(state).code, 'not-enough-materials');

    provideGoatStableMaterials(state);
    const materialsBefore = Object.fromEntries(Object.keys(rules.GOAT_STABLE_DEFINITION.materials)
        .map((itemId) => [itemId, state.inventory[itemId]]));
    state.location = 'village';
    assert.equal(rules.buildGoatStable(state).code, 'wrong-location');
    state.location = 'farm';
    state.player.x = 0;
    state.player.y = 0;
    assert.equal(rules.buildGoatStable(state).code, 'too-far');
    placeAtGoatStable(state);

    const built = rules.buildGoatStable(state);
    assert.equal(built.ok, true);
    assert.equal(built.capacity, rules.GOAT_STABLE_CAPACITY);
    assert.equal(state.goatStable.goats, rules.GOAT_STABLE_STARTING_GOATS);
    assert.equal(state.coins, 0);
    for (const [itemId, quantity] of Object.entries(rules.GOAT_STABLE_DEFINITION.materials)) {
        assert.equal(state.inventory[itemId], materialsBefore[itemId] - quantity);
    }
    assert.equal(rules.buildGoatStable(state).code, 'already-built');
});

test('alimentar cabras consume zanahorias y cada cabra produce leche una vez al amanecer', () => {
    const state = newState();
    placeAtGoatStable(state);
    state.coins = 500;
    provideGoatStableMaterials(state);
    assert.equal(rules.buildGoatStable(state).ok, true);
    assert.equal(rules.feedGoatStable(state, 1).code, 'not-enough-feed');

    state.inventory.zanahoria = 2;
    assert.equal(rules.feedGoatStable(state, 1).fed, 1);
    assert.equal(state.inventory.zanahoria, 1);
    assert.equal(rules.feedGoatStable(state, 1).fed, 1);
    assert.equal(state.inventory.zanahoria, 0);
    assert.equal(rules.feedGoatStable(state, 1).code, 'all-fed');

    const firstMorning = rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.day, 2);
    assert.equal(state.goatStable.milkReady, 2);
    assert.equal(firstMorning.filter((event) => event.type === 'goat-stable-milk-ready').length, 1);
    assert.equal(firstMorning.find((event) => event.type === 'goat-stable-milk-ready').quantity, 2);
    rules.advanceHours(state, 1, cropsById, evolutions, () => 0.99);
    assert.equal(state.goatStable.milkReady, 2);

    const collected = rules.collectGoatMilk(state);
    assert.deepEqual({ ok: collected.ok, quantity: collected.quantity }, { ok: true, quantity: 2 });
    assert.equal(state.inventory.leche_cabra, 2);
    assert.equal(state.goatStable.milkReady, 0);
    assert.equal(rules.collectGoatMilk(state).code, 'not-ready');
});

test('el establo y la leche se normalizan y conservan al restaurar guardados antiguos o dañados', () => {
    const state = newState();
    state.day = 5;
    state.inventory.leche_cabra = 2;
    state.goatStable = {
        built: true,
        goats: rules.GOAT_STABLE_CAPACITY + 4,
        feedDay: state.day,
        fedToday: 99,
        milkReady: 3,
        lastMilkDay: state.day
    };

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.goatStable.built, true);
    assert.equal(restored.goatStable.goats, rules.GOAT_STABLE_CAPACITY);
    assert.equal(restored.goatStable.fedToday, rules.GOAT_STABLE_CAPACITY);
    assert.equal(restored.goatStable.milkReady, 3);
    assert.equal(restored.goatStable.lastMilkDay, 5);
    assert.equal(restored.inventory.leche_cabra, 2);
    assert.equal(rules.getStorageItems(restored, catalog.crops)
        .some((item) => item.id === 'leche_cabra' && item.inventoryCount === 2), true);

    const reloaded = rules.normalizeState(restored, catalog.crops, evolutions, dialogues);
    const firstMorning = rules.advanceHours(reloaded, 24 - reloaded.hour, cropsById, evolutions, () => 0.99);
    assert.equal(reloaded.goatStable.milkReady, 6);
    assert.equal(firstMorning.filter((event) => event.type === 'goat-stable-milk-ready').length, 1);
    const followingMorning = rules.advanceHours(reloaded, 24 - reloaded.hour, cropsById, evolutions, () => 0.99);
    assert.equal(reloaded.goatStable.milkReady, 6);
    assert.equal(followingMorning.filter((event) => event.type === 'goat-stable-milk-ready').length, 0);

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(oldSave.goatStable.built, false);
    assert.equal(oldSave.goatStable.goats, 0);
    assert.equal(oldSave.inventory.leche_cabra, 0);
});

test('la conejera exige ubicación y materiales, se construye una vez y conserva su capacidad', () => {
    const state = newState();
    placeAtRabbitHutch(state);
    state.coins = rules.RABBIT_HUTCH_DEFINITION.cost - 1;
    assert.equal(rules.buildRabbitHutch(state).code, 'not-enough-coins');

    state.coins = rules.RABBIT_HUTCH_DEFINITION.cost;
    assert.equal(rules.buildRabbitHutch(state).code, 'not-enough-materials');
    provideRabbitHutchMaterials(state);
    state.location = 'meadow';
    assert.equal(rules.buildRabbitHutch(state).code, 'wrong-location');
    state.location = 'farm';
    state.player = { x: 0, y: 0 };
    assert.equal(rules.buildRabbitHutch(state).code, 'too-far');

    placeAtRabbitHutch(state);
    const built = rules.buildRabbitHutch(state);
    assert.equal(built.ok, true);
    assert.equal(built.capacity, rules.RABBIT_HUTCH_CAPACITY);
    assert.equal(state.rabbitHutch.built, true);
    assert.equal(state.rabbitHutch.rabbits.length, 0);
    assert.equal(state.coins, 0);
    assert.equal(rules.buildRabbitHutch(state).code, 'already-built');
});

test('cada conejo del prado se rescata una sola vez y ocupa una plaza de la conejera', () => {
    const state = newState();
    const [firstRabbit, secondRabbit, thirdRabbit] = rules.RABBIT_RESCUE_SITES;
    placeAtRabbitRescueSite(state, firstRabbit.id);
    assert.equal(rules.rescueRabbit(state, firstRabbit.id).code, 'hutch-not-built');

    placeAtRabbitHutch(state);
    state.coins = rules.RABBIT_HUTCH_DEFINITION.cost;
    provideRabbitHutchMaterials(state);
    assert.equal(rules.buildRabbitHutch(state).ok, true);
    placeAtRabbitHutch(state);
    assert.equal(rules.rescueRabbit(state, firstRabbit.id).code, 'wrong-location');
    placeAtRabbitRescueSite(state, firstRabbit.id);
    assert.equal(rules.rescueRabbit(state, 'desconocido').code, 'invalid-rabbit');
    state.player.x = 0;
    state.player.y = 0;
    assert.equal(rules.rescueRabbit(state, firstRabbit.id).code, 'too-far');

    placeAtRabbitRescueSite(state, firstRabbit.id);
    const rescue = rules.rescueRabbit(state, firstRabbit.id);
    assert.equal(rescue.ok, true);
    assert.equal(rescue.rabbit.name, firstRabbit.name);
    assert.equal(rules.rescueRabbit(state, firstRabbit.id).code, 'already-rescued');
    placeAtRabbitRescueSite(state, secondRabbit.id);
    assert.equal(rules.rescueRabbit(state, secondRabbit.id).ok, true);
    placeAtRabbitRescueSite(state, thirdRabbit.id);
    const finalRescue = rules.rescueRabbit(state, thirdRabbit.id);
    assert.equal(finalRescue.ok, true);
    assert.equal(finalRescue.remaining, 0);
    assert.equal(state.rabbitHutch.rabbits.length, rules.RABBIT_HUTCH_CAPACITY);
});

test('alimentar y acariciar conejos aumenta su vínculo y produce fibra al amanecer', () => {
    const state = newState();
    state.coins = rules.RABBIT_HUTCH_DEFINITION.cost;
    provideRabbitHutchMaterials(state);
    placeAtRabbitHutch(state);
    assert.equal(rules.buildRabbitHutch(state).ok, true);
    placeAtRabbitRescueSite(state, rules.RABBIT_RESCUE_SITES[0].id);
    const rescued = rules.rescueRabbit(state, rules.RABBIT_RESCUE_SITES[0].id);
    placeAtRabbitHutch(state);

    assert.equal(rules.feedRescuedRabbit(state, rescued.rabbit.id).code, 'not-enough-feed');
    const pet = rules.petRescuedRabbit(state, rescued.rabbit.id);
    assert.deepEqual({ ok: pet.ok, affinity: pet.affinity }, { ok: true, affinity: 1 });
    assert.equal(rules.petRescuedRabbit(state, rescued.rabbit.id).code, 'already-petted');
    state.inventory.zanahoria = 1;
    assert.equal(rules.feedRescuedRabbit(state, rescued.rabbit.id).ok, true);
    assert.equal(state.inventory.zanahoria, 0);
    assert.equal(rules.feedRescuedRabbit(state, rescued.rabbit.id).code, 'already-fed');

    const events = rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.day, 2);
    assert.equal(state.rabbitHutch.fiberReady, 1);
    assert.equal(events.filter((event) => event.type === 'rabbit-hutch-fiber-ready').length, 1);
    const collected = rules.collectRabbitFiber(state);
    assert.deepEqual({ ok: collected.ok, quantity: collected.quantity }, { ok: true, quantity: 1 });
    assert.equal(state.inventory[rules.RABBIT_FIBER_PRODUCT.id], 1);
    assert.equal(rules.collectRabbitFiber(state).code, 'not-ready');
});

test('los rescates, el cuidado y la fibra se normalizan y persisten sin duplicados', () => {
    const state = newState();
    state.coins = rules.RABBIT_HUTCH_DEFINITION.cost;
    provideRabbitHutchMaterials(state);
    placeAtRabbitHutch(state);
    assert.equal(rules.buildRabbitHutch(state).ok, true);
    for (const site of rules.RABBIT_RESCUE_SITES.slice(0, 2)) {
        placeAtRabbitRescueSite(state, site.id);
        assert.equal(rules.rescueRabbit(state, site.id).ok, true);
    }
    state.day = 5;
    state.rabbitHutch.fiberReady = 7;
    state.rabbitHutch.rabbits[0].affinity = 99;
    state.rabbitHutch.rabbits[0].lastFeedDay = state.day;
    state.rabbitHutch.rabbits[0].lastPetDay = state.day + 1;
    state.rabbitHutch.rabbits.push({ ...state.rabbitHutch.rabbits[0] }, { id: 'silvestre-desconocido' });

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.rabbitHutch.built, true);
    assert.equal(restored.rabbitHutch.rabbits.length, 2);
    assert.equal(restored.rabbitHutch.rabbits[0].affinity, 6);
    assert.equal(restored.rabbitHutch.rabbits[0].lastFeedDay, 5);
    assert.equal(restored.rabbitHutch.rabbits[0].lastPetDay, null);
    assert.equal(restored.rabbitHutch.fedToday, 1);
    assert.equal(restored.rabbitHutch.fiberReady, 7);

    const reloaded = rules.normalizeState(restored, catalog.crops, evolutions, dialogues);
    assert.equal(reloaded.rabbitHutch.rabbits.length, 2);
    assert.equal(reloaded.rabbitHutch.fiberReady, 7);
    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(oldSave.rabbitHutch.built, false);
    assert.deepEqual(oldSave.rabbitHutch.rabbits, []);
    assert.equal(oldSave.inventory[rules.RABBIT_FIBER_PRODUCT.id], 0);
});

test('el aprisco se construye una sola vez y la lana llega tras alimentar y cuidar el rebaño', () => {
    const state = newState();
    placeAtSheepPen(state);
    state.coins = rules.SHEEP_PEN_DEFINITION.cost - 1;
    assert.equal(rules.buildSheepPen(state).code, 'not-enough-coins');
    state.coins = rules.SHEEP_PEN_DEFINITION.cost;
    assert.equal(rules.buildSheepPen(state).code, 'not-enough-materials');

    provideSheepPenMaterials(state);
    state.location = 'village';
    assert.equal(rules.buildSheepPen(state).code, 'wrong-location');
    placeAtSheepPen(state);
    state.player = { x: 0, y: 0 };
    assert.equal(rules.buildSheepPen(state).code, 'too-far');
    placeAtSheepPen(state);

    const built = rules.buildSheepPen(state);
    assert.equal(built.ok, true);
    assert.equal(state.sheepPen.sheep, rules.SHEEP_PEN_STARTING_SHEEP);
    assert.equal(rules.buildSheepPen(state).code, 'already-built');
    assert.equal(rules.feedSheepPen(state, 1).code, 'not-enough-feed');

    const [firstSheep, secondSheep] = state.sheepPen.animals;
    state.inventory.zanahoria = 2;
    assert.equal(rules.petFarmAnimal(state, 'sheep', firstSheep.id).ok, true);
    assert.equal(rules.feedSheepPen(state, 1, firstSheep.id).ok, true);
    assert.equal(rules.petFarmAnimal(state, 'sheep', secondSheep.id).ok, true);
    assert.equal(rules.feedSheepPen(state, 1, secondSheep.id).ok, true);

    const morning = rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.sheepPen.woolReady, rules.SHEEP_PEN_STARTING_SHEEP);
    assert.equal(morning.find((event) => event.type === 'sheep-pen-wool-ready').quantity,
        rules.SHEEP_PEN_STARTING_SHEEP);
    const collected = rules.collectSheepWool(state);
    assert.equal(collected.quantity, rules.SHEEP_PEN_STARTING_SHEEP);
    assert.equal(state.inventory.lana, rules.SHEEP_PEN_STARTING_SHEEP);
    assert.equal(rules.collectSheepWool(state).code, 'not-ready');
});

test('la lana y el ciclo del aprisco se sanea al cargar y permiten fabricar una manta', () => {
    const state = newState();
    state.day = 4;
    state.inventory.lana = 2;
    state.inventory.hierba_aromatica = 1;
    state.sheepPen = {
        built: true,
        sheep: rules.SHEEP_PEN_CAPACITY + 4,
        feedDay: state.day,
        fedToday: 99,
        woolReady: 2,
        lastWoolDay: state.day,
        animals: [
            { id: 'oveja-falsa', affinity: 2, lastPetDay: state.day, lastFeedDay: state.day },
            { id: 'duplicada', affinity: -5, lastPetDay: 9, lastFeedDay: -1 },
            { id: 'extra', affinity: 6 }
        ]
    };

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(restored.sheepPen.built, true);
    assert.equal(restored.sheepPen.sheep, rules.SHEEP_PEN_CAPACITY);
    assert.equal(restored.sheepPen.fedToday, rules.SHEEP_PEN_CAPACITY);
    assert.equal(restored.sheepPen.woolReady, rules.SHEEP_PEN_CAPACITY);
    assert.deepEqual(restored.sheepPen.animals.map((animal) => animal.id), ['sheep-1', 'sheep-2']);
    assert.equal(restored.sheepPen.animals[0].lastPetDay, state.day);
    assert.equal(restored.sheepPen.animals[1].lastFeedDay, null);
    assert.equal(restored.inventory.lana, 2);
    assert.equal(rules.getStorageItems(restored, catalog.crops)
        .some((item) => item.id === 'lana' && item.inventoryCount === 2), true);

    assert.equal(rules.craftHouseFurniture(restored, 'manta_lana').ok, true);
    assert.equal(restored.inventory.lana, 0);
    assert.equal(restored.inventory.mueble_manta_lana, 1);

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(oldSave.sheepPen.built, false);
    assert.equal(oldSave.sheepPen.sheep, 0);
    assert.equal(oldSave.inventory.lana, 0);
});

test('las ovejas alimentadas pero no cuidadas no producen lana al amanecer', () => {
    const state = newState();
    placeAtSheepPen(state);
    state.coins = rules.SHEEP_PEN_DEFINITION.cost;
    provideSheepPenMaterials(state);
    assert.equal(rules.buildSheepPen(state).ok, true);
    state.inventory.zanahoria = 1;
    assert.equal(rules.feedSheepPen(state, 1, state.sheepPen.animals[0].id).ok, true);

    rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.sheepPen.woolReady, 0);});

test('cada mejora del establo añade cabras y capacidad hasta el nivel máximo', () => {
    const state = newState();
    placeAtGoatStable(state);
    prepareGoatStableUpgradeResources(state);
    assert.equal(rules.buildGoatStable(state).ok, true);

    const coinsBeforeFirstUpgrade = state.coins;
    const firstUpgradeMaterials = { ...state.inventory };
    const firstUpgrade = rules.upgradeGoatStable(state);
    assert.equal(firstUpgrade.ok, true);
    assert.equal(firstUpgrade.level, 1);
    assert.equal(firstUpgrade.goats, 4);
    assert.equal(firstUpgrade.capacity, 5);
    assert.equal(state.coins, coinsBeforeFirstUpgrade - rules.GOAT_STABLE_UPGRADES[0].cost);
    for (const [itemId, quantity] of Object.entries(rules.GOAT_STABLE_UPGRADES[0].materials)) {
        assert.equal(state.inventory[itemId], firstUpgradeMaterials[itemId] - quantity);
    }
    assert.equal(state.goatStable.upgradeLevel, 1);
    assert.equal(state.goatStable.capacity, 5);

    const coinsBeforeSecondUpgrade = state.coins;
    const secondUpgrade = rules.upgradeGoatStable(state);
    assert.equal(secondUpgrade.ok, true);
    assert.equal(secondUpgrade.level, 2);
    assert.equal(secondUpgrade.goats, 6);
    assert.equal(secondUpgrade.capacity, 7);
    assert.equal(state.coins, coinsBeforeSecondUpgrade - rules.GOAT_STABLE_UPGRADES[1].cost);
    assert.equal(state.goatStable.upgradeLevel, 2);
    assert.equal(rules.upgradeGoatStable(state).code, 'max-level');
    assert.equal(state.goatStable.goats, 6);
    assert.equal(state.goatStable.capacity, 7);
});

test('la mejora del establo no consume recursos si faltan monedas o materiales', () => {
    const state = newState();
    placeAtGoatStable(state);
    prepareGoatStableUpgradeResources(state);
    assert.equal(rules.upgradeGoatStable(state).code, 'stable-not-built');
    assert.equal(rules.buildGoatStable(state).ok, true);
    const firstUpgrade = rules.GOAT_STABLE_UPGRADES[0];
    const originalCoins = state.coins;
    const originalInventory = { ...state.inventory };
    state.location = 'village';
    assert.equal(rules.upgradeGoatStable(state).code, 'wrong-location');
    state.location = 'farm';
    state.player = { x: 0, y: 0 };
    assert.equal(rules.upgradeGoatStable(state).code, 'too-far');
    placeAtGoatStable(state);
    assert.equal(state.coins, originalCoins);
    assert.deepEqual(state.inventory, originalInventory);

    state.coins = firstUpgrade.cost - 1;
    const materialsBefore = { ...state.inventory };

    assert.equal(rules.upgradeGoatStable(state).code, 'not-enough-coins');
    assert.equal(state.coins, firstUpgrade.cost - 1);
    assert.deepEqual(state.inventory, materialsBefore);

    state.coins = firstUpgrade.cost;
    state.inventory[Object.keys(firstUpgrade.materials)[0]] = 0;
    const coinsBefore = state.coins;
    const inventoryBefore = { ...state.inventory };
    assert.equal(rules.upgradeGoatStable(state).code, 'not-enough-materials');
    assert.equal(state.coins, coinsBefore);
    assert.deepEqual(state.inventory, inventoryBefore);
    assert.equal(state.goatStable.upgradeLevel, 0);
});

test('la producción ampliada y la leche pendiente sobreviven al guardar y cargar', () => {
    const state = newState();
    placeAtGoatStable(state);
    prepareGoatStableUpgradeResources(state);
    assert.equal(rules.buildGoatStable(state).ok, true);
    assert.equal(rules.upgradeGoatStable(state).ok, true);
    assert.equal(rules.upgradeGoatStable(state).ok, true);
    state.inventory.zanahoria = 6;
    assert.equal(rules.feedGoatStable(state, 6).fed, 6);

    const firstMorning = rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(firstMorning.find((event) => event.type === 'goat-stable-milk-ready').quantity, 6);
    assert.equal(state.goatStable.milkReady, 6);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.goatStable.upgradeLevel, 2);
    assert.equal(restored.goatStable.capacity, 7);
    assert.equal(restored.goatStable.goats, 6);
    assert.equal(restored.goatStable.milkReady, 6);
    const nextMorning = rules.advanceHours(restored, 24 - restored.hour, cropsById, evolutions, () => 0.99);
    assert.equal(nextMorning.filter((event) => event.type === 'goat-stable-milk-ready').length, 0);
    assert.equal(restored.goatStable.milkReady, 6);
    assert.equal(rules.collectGoatMilk(restored).quantity, 6);
    assert.equal(rules.collectGoatMilk(restored).code, 'not-ready');
});

test('la leche de cabra se vende por el precio definido sin alterar el guardado del establo', () => {
    const state = newState();
    state.inventory.leche_cabra = 2;

    const sale = rules.sellProduce(state, catalog.crops);
    assert.equal(sale.quantity, 2);
    assert.equal(sale.total, 2 * rules.GOAT_STABLE_MILK_PRODUCT.sell);
    assert.equal(state.inventory.leche_cabra, 0);
    assert.equal(rules.isSellableProduct('leche_cabra', catalog.crops), true);
});

test('las colmenas cuestan recursos, se desbloquean por orden y respetan el límite de sitios', () => {
    const poorState = newState();
    assert.equal(rules.buildBeehive(poorState).code, 'not-enough-coins');
    poorState.coins = 500;
    assert.equal(rules.buildBeehive(poorState).code, 'not-enough-materials');
    assert.equal(poorState.coins, 500);

    const state = newState();
    state.coins = 500;
    for (const [itemId, quantity] of Object.entries(rules.BEEHIVE_DEFINITION.materials)) {
        state.inventory[itemId] = quantity * rules.BEEHIVE_SITES.length;
    }

    const first = rules.buildBeehive(state);
    assert.equal(first.ok, true);
    assert.equal(state.beehives.length, 1);
    assert.equal(first.beehive.siteId, rules.BEEHIVE_SITES[0].id);
    assert.equal(first.beehive.nextReadyDay, state.day + rules.BEEHIVE_CYCLE_DAYS);
    assert.equal(state.coins, 500 - rules.BEEHIVE_DEFINITION.cost);
    for (const [itemId, quantity] of Object.entries(rules.BEEHIVE_DEFINITION.materials)) {
        assert.equal(state.inventory[itemId], quantity * (rules.BEEHIVE_SITES.length - 1));
    }
    assert.equal(rules.getBeehiveProgress(state)[0].owned, true);

    for (let index = 1; index < rules.BEEHIVE_SITES.length; index += 1) {
        assert.equal(rules.buildBeehive(state).ok, true);
    }
    assert.equal(rules.buildBeehive(state).code, 'no-free-sites');
});

test('la miel madura cada tres días, se recoge cerca de la colmena y acumula ciclos pendientes', () => {
    const state = newState();
    state.coins = 500;
    for (const [itemId, quantity] of Object.entries(rules.BEEHIVE_DEFINITION.materials)) {
        state.inventory[itemId] = quantity;
    }
    const built = rules.buildBeehive(state);
    const site = rules.BEEHIVE_SITES.find((item) => item.id === built.beehive.siteId);
    state.location = 'farm';
    state.player = { x: site.x, y: site.y - 8 };
    state.location = 'village';
    assert.equal(rules.collectHoney(state, site.id).code, 'wrong-location');
    state.location = 'farm';
    state.player = { x: 0, y: 0 };
    assert.equal(rules.collectHoney(state, site.id).code, 'too-far');
    state.player = { x: site.x, y: site.y - 8 };

    state.day = 3;
    assert.equal(rules.collectHoney(state, site.id).code, 'not-ready');
    state.day = 4;
    const first = rules.collectHoney(state, site.id);
    assert.equal(first.ok, true);
    assert.equal(first.quantity, 1);
    assert.equal(state.inventory.miel, 1);
    assert.equal(rules.collectHoney(state, site.id).code, 'not-ready');

    state.day = 10;
    const accumulated = rules.collectHoney(state, site.id);
    assert.equal(accumulated.ok, true);
    assert.equal(accumulated.quantity, 2);
    assert.equal(state.inventory.miel, 3);
    assert.equal(state.beehives[0].nextReadyDay, 13);
});

test('el progreso de colmenas y la miel se normalizan al cargar guardados antiguos o dañados', () => {
    const state = newState();
    state.day = 9;
    state.inventory.miel = 4;
    state.beehives = [
        { siteId: rules.BEEHIVE_SITES[0].id, nextReadyDay: 7 },
        { siteId: 'sitio-invalido', nextReadyDay: 10 },
        { siteId: rules.BEEHIVE_SITES[0].id, nextReadyDay: 12 },
        { siteId: rules.BEEHIVE_SITES[1].id, nextReadyDay: -1 }
    ];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.inventory.miel, 4);
    assert.deepEqual(restored.beehives, [{ siteId: rules.BEEHIVE_SITES[0].id, nextReadyDay: 7 }]);

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.beehives, []);
    assert.equal(oldSave.inventory.miel, 0);
});

test('las abejas polinizan solo parcelas de la granja cercanas y aceleran su crecimiento', () => {
    const state = newState();
    state.beehives = [{ siteId: rules.BEEHIVE_SITES[0].id, nextReadyDay: 4 }];
    const pollinated = rules.getPollinatedPlotIndices(state);
    assert.ok(pollinated.includes(0));
    assert.ok(!pollinated.includes(3));
    assert.ok(pollinated.every((index) => rules.ALL_PLOT_POSITIONS[index].location === 'farm'));
    state.beehives = [{ siteId: rules.BEEHIVE_SITES[2].id, nextReadyDay: 4 }];
    const southPollinated = rules.getPollinatedPlotIndices(state);
    assert.ok(southPollinated.includes(11));
    assert.ok(!southPollinated.includes(0));
    state.beehives = [{ siteId: rules.BEEHIVE_SITES[0].id, nextReadyDay: 4 }];

    state.plots[0] = { ...state.plots[0], cropId: 'lechuga', growthHours: 0, wateredDay: state.day };
    state.plots[3] = { ...state.plots[3], cropId: 'lechuga', growthHours: 0, wateredDay: state.day };
    rules.advanceHours(state, 2, cropsById, evolutions, () => 0);
    assert.equal(state.plots[0].growthHours, 3);
    assert.equal(state.plots[3].growthHours, 2);
});

test('la miel aparece en el cofre y se vende como producto', () => {
    const state = newState();
    state.inventory.miel = 2;

    assert.ok(rules.getStorageItems(state, catalog.crops).some((item) => item.id === 'miel'));
    const deposited = rules.depositToStorageChest(state, 'miel', 1, catalog.crops);
    assert.equal(deposited.ok, true);
    assert.equal(state.storageChest.miel, 1);

    const sale = rules.sellProduce(state, catalog.crops);
    assert.equal(sale.quantity, 1);
    assert.equal(sale.total, rules.HONEY_PRODUCT.sell);
    assert.equal(state.inventory.miel, 0);
    assert.equal(state.storageChest.miel, 1);
});

test('las flores melíferas necesitan semillas y riego para crecer', () => {
    const flower = rules.MELIFEROUS_FLOWER_DEFINITIONS[0];
    const flowerCropsById = { ...cropsById, [flower.id]: flower };
    const state = newState();
    state.coins = 100;

    assert.equal(rules.plantSeed(state, 0, flower.id, flowerCropsById).code, 'no-seeds');
    assert.equal(rules.buySeed(state, flower, 1).ok, true);
    assert.equal(rules.plantSeed(state, 0, flower.id, flowerCropsById).ok, true);
    rules.advanceHours(state, 1, flowerCropsById, evolutions, () => 0.99);
    assert.equal(state.plots[0].growthHours, 0);

    assert.equal(rules.waterPlot(state, 0, flowerCropsById).ok, true);
    rules.advanceHours(state, 1, flowerCropsById, evolutions, () => 0.99);
    assert.equal(state.plots[0].growthHours, 1);
});

test('las flores maduras de variedades distintas aumentan la miel cercana y persisten al cargar', () => {
    const flowerCropsById = {
        ...cropsById,
        ...Object.fromEntries(rules.MELIFEROUS_FLOWER_DEFINITIONS.map((flower) => [flower.id, flower]))
    };
    const state = newState();
    const site = rules.BEEHIVE_SITES[0];
    state.day = 4;
    state.location = 'farm';
    state.player = { x: site.x, y: site.y - 8 };
    state.beehives = [{ siteId: site.id, nextReadyDay: 4 }];

    for (const flower of rules.MELIFEROUS_FLOWER_DEFINITIONS) {
        state.plots[0] = {
            ...state.plots[0],
            cropId: flower.id,
            growthHours: flower.growth.hours,
            wateredDay: state.day
        };
        const progress = rules.getBeehiveProgress(state)[0];
        assert.equal(progress.flowerBonus, flower.honeyBonus);
        assert.equal(progress.readyQuantity, 1 + flower.honeyBonus);
    }

    [0, 4, 8].forEach((plotIndex, index) => {
        const flower = rules.MELIFEROUS_FLOWER_DEFINITIONS[index];
        state.plots[plotIndex] = {
            ...state.plots[plotIndex],
            cropId: flower.id,
            growthHours: flower.growth.hours,
            wateredDay: state.day,
            weed: false
        };
    });
    assert.equal(rules.getMeliferaGardenProgress(state, site.id).flowerBonus, 3);

    [4, 8].forEach((plotIndex) => {
        state.plots[plotIndex] = { ...state.plots[plotIndex], cropId: null, growthHours: 0, wateredDay: null };
    });
    const flower = rules.MELIFEROUS_FLOWER_DEFINITIONS[1];
    state.plots[0] = { ...state.plots[0], cropId: flower.id, growthHours: flower.growth.hours };
    state.plots[3] = { ...state.plots[3], cropId: flower.id, growthHours: flower.growth.hours };
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.plots[0].cropId, flower.id);
    assert.equal(rules.getBeehiveProgress(restored)[0].flowerBonus, flower.honeyBonus);
    assert.equal(rules.getBeehiveProgress(restored)[0].readyQuantity, 1 + flower.honeyBonus);

    const collected = rules.collectHoney(restored, site.id);
    assert.equal(collected.quantity, 1 + flower.honeyBonus);
    assert.equal(restored.inventory.miel, 1 + flower.honeyBonus);
    assert.equal(restored.beehives[0].nextReadyDay, 7);
});

test('el colmenar conserva la inversión y recoge cada ciclo con la bonificación floral', () => {
    const flower = rules.MELIFEROUS_FLOWER_DEFINITIONS[0];
    const state = newState();
    state.coins = 500;
    for (const [itemId, quantity] of Object.entries(rules.BEEHIVE_DEFINITION.materials)) {
        state.inventory[itemId] = quantity;
    }

    const built = rules.buildBeehive(state);
    const site = rules.BEEHIVE_SITES.find((item) => item.id === built.beehive.siteId);
    state.day = built.beehive.nextReadyDay + rules.BEEHIVE_CYCLE_DAYS;
    state.location = 'farm';
    state.player = { x: site.x, y: site.y - 8 };
    state.plots[0] = {
        ...state.plots[0],
        cropId: flower.id,
        growthHours: flower.growth.hours,
        wateredDay: state.day,
        weed: false
    };

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    const collected = rules.collectHoney(restored, site.id);

    assert.equal(collected.ok, true);
    assert.equal(collected.readyCycles, 2);
    assert.equal(collected.quantity, 2 * (1 + flower.honeyBonus));
    assert.equal(rules.collectHoney(restored, site.id).code, 'not-ready');
    assert.equal(restored.beehives[0].nextReadyDay, state.day + rules.BEEHIVE_CYCLE_DAYS);

    const savedAgain = rules.normalizeState(JSON.parse(JSON.stringify(restored)), catalog.crops, evolutions, dialogues);
    assert.equal(savedAgain.inventory.miel, collected.quantity);
    assert.equal(savedAgain.beehives[0].nextReadyDay, restored.beehives[0].nextReadyDay);
    assert.equal(rules.getBeehiveProgress(savedAgain)[0].flowerBonus, flower.honeyBonus);
});

test('el historial de diálogos conserva las diez últimas líneas en orden cronológico', () => {
    const state = newState();
    const lines = Array.from({ length: 12 }, (_, index) => ({
        speaker: `Vecino ${index + 1}`,
        text: `Línea ${index + 1}`
    }));

    const history = rules.addDialogueHistory(state, lines);

    assert.deepEqual(history, lines.slice(-10));
    assert.deepEqual(state.dialogueHistory, lines.slice(-10));
    assert.equal(state.friendship.granjera, 0);
});

test('el historial de diálogos normaliza partidas antiguas y descarta entradas inválidas', () => {
    const validLines = Array.from({ length: 12 }, (_, index) => ({
        speaker: `Vecino ${index + 1}`,
        text: `Comentario ${index + 1}`
    }));
    const savedLines = [
        validLines[0],
        null,
        { speaker: 'Lira', text: '   ' },
        ...validLines.slice(1)
    ];

    const restored = rules.normalizeState({ version: 1, dialogueHistory: savedLines }, catalog.crops, evolutions, dialogues);
    const oldSave = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.dialogueHistory, validLines.slice(-10));
    assert.deepEqual(oldSave.dialogueHistory, []);

});

test('fabricar losetas de piedra consume minerales y rechaza materiales insuficientes', () => {
    const state = newState();
    state.inventory.mineral_cobre = 1;
    state.inventory.mineral_hierro = 1;

    const crafted = rules.craftStonePathTile(state);
    assert.equal(crafted.ok, true);
    assert.equal(state.inventory.mineral_cobre, 0);
    assert.equal(state.inventory.mineral_hierro, 0);
    assert.equal(state.inventory.loseta_piedra, 1);

    const poorState = newState();
    assert.equal(rules.craftStonePathTile(poorState).code, 'not-enough-materials');
    assert.equal(poorState.inventory.loseta_piedra, 0);
});

test('colocar senderos de piedra rechaza ubicaciones incorrectas, duplicados y parcelas', () => {
    const state = newState();
    state.inventory.loseta_piedra = 2;

    assert.equal(rules.placeStonePath(state, { x: 32, y: 160 }).ok, true);
    assert.equal(state.inventory.loseta_piedra, 1);
    assert.equal(rules.placeStonePath(state, { x: 32, y: 160 }).code, 'already-placed');
    assert.equal(rules.placeStonePath(state, { x: 737, y: 160 }).code, 'invalid-position');
    assert.equal(rules.placeStonePath(state, { x: 192, y: 192 }).code, 'occupied');

    const emptyState = newState();
    assert.equal(rules.placeStonePath(emptyState, { x: 32, y: 160 }).code, 'no-stone-path');
    state.location = 'meadow';
    assert.equal(rules.placeStonePath(state, { x: 64, y: 160 }).code, 'wrong-location');
    assert.equal(state.inventory.loseta_piedra, 1);
});

test('la velocidad aumenta solo al caminar sobre un sendero de piedra en la granja', () => {
    const state = newState();
    state.stonePaths = [{ x: 32, y: 160 }];
    state.player = { x: 32, y: 136 };

    assert.equal(rules.getStonePathSpeedMultiplier(state), rules.STONE_PATH_SPEED_MULTIPLIER);
    state.player.x = 96;
    assert.equal(rules.getStonePathSpeedMultiplier(state), 1);
    state.location = 'meadow';
    state.player.x = 32;
    assert.equal(rules.getStonePathSpeedMultiplier(state), 1);
});

test('el barro aparece el día después de llover solo en caminos de tierra', () => {
    const state = newState();
    const tile = rules.MUD_PATH_TILES[0];
    state.location = 'farm';
    state.player = { x: tile.x - 16, y: tile.y - 24 };

    state.day = 3;
    assert.equal(rules.getMudPathSpeedMultiplier(state), 1);
    state.day = 4;
    assert.equal(rules.getMudPathSpeedMultiplier(state), rules.MUD_PATH_SPEED_MULTIPLIER);
    assert.equal(rules.getMovementSpeedMultiplier(state), rules.MUD_PATH_SPEED_MULTIPLIER);

    state.player.x += 32;
    assert.equal(rules.getMudPathSpeedMultiplier(state), 1);
    state.player.x = tile.x - 16;
    state.day = 5;
    assert.equal(rules.getMudPathSpeedMultiplier(state), 1);
    state.location = 'meadow';
    state.day = 4;
    assert.equal(rules.getMudPathSpeedMultiplier(state), 1);
});

test('los senderos de piedra evitan el barro y el efecto se conserva al cargar', () => {
    const state = newState();
    const tile = rules.MUD_PATH_TILES[0];
    state.day = 4;
    state.location = 'farm';
    state.player = { x: tile.x - 16, y: tile.y - 24 };

    const restoredMud = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getMudPathSpeedMultiplier(restoredMud), rules.MUD_PATH_SPEED_MULTIPLIER);
    assert.equal(rules.getMovementSpeedMultiplier(restoredMud), rules.MUD_PATH_SPEED_MULTIPLIER);

    state.stonePaths = [{ x: tile.x, y: tile.y }];
    const restoredStone = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(rules.getMudPathSpeedMultiplier(restoredStone), 1);
    assert.equal(rules.getMovementSpeedMultiplier(restoredStone), rules.STONE_PATH_SPEED_MULTIPLIER);
});

test('el sonido de los pasos corresponde a tierra, piedra, madera y agua', () => {
    const state = newState();
    state.player = { x: 32, y: 136 };
    assert.equal(rules.getFootstepSurface(state), 'dirt');

    state.stonePaths = [{ x: 32, y: 160 }];
    assert.equal(rules.getFootstepSurface(state), 'stone');

    state.location = 'house';
    assert.equal(rules.getFootstepSurface(state), 'wood');
    state.location = 'grandma-house';
    assert.equal(rules.getFootstepSurface(state), 'wood');

    state.location = 'village';
    state.player = { x: 320, y: 150 };
    assert.equal(rules.getFootstepSurface(state), 'stone');

    state.location = 'meadow';
    state.player = { x: 704, y: 316 };
    assert.equal(rules.getFootstepSurface(state), 'water');
    state.player = { x: 500, y: 190 };
    assert.equal(rules.getFootstepSurface(state), 'dirt');
});

test('los senderos de piedra persisten y se sanea el guardado al cargar', () => {
    const state = newState();
    state.inventory.loseta_piedra = 2;
    state.stonePaths = [
        { x: 32, y: 160 },
        { x: 32, y: 160 },
        { x: 33, y: 160 },
        { x: 210, y: 207 },
        null
    ];
    state.player = { x: 32, y: 136 };

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.stonePaths, [{ x: 32, y: 160 }]);
    assert.equal(restored.inventory.loseta_piedra, 2);
    assert.equal(rules.getStonePathSpeedMultiplier(restored), rules.STONE_PATH_SPEED_MULTIPLIER);
    assert.deepEqual(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).stonePaths, []);

    const storedTile = rules.getStorageItems(restored, catalog.crops)
        .find((item) => item.id === 'loseta_piedra');
    assert.equal(storedTile.inventoryCount, 2);
    restored.player = { x: 154, y: 145 };
    assert.equal(rules.depositToStorageChest(restored, 'loseta_piedra', 1, catalog.crops).ok, true);
    assert.equal(restored.storageChest.loseta_piedra, 1);
    assert.equal(rules.withdrawFromStorageChest(restored, 'loseta_piedra', 1, catalog.crops).ok, true);

});

test('el gallinero se construye una vez y su capacidad se conserva al cargar', () => {
    const state = newState();
    state.player = { x: rules.CHICKEN_COOP_SITE.x - 16, y: rules.CHICKEN_COOP_SITE.y - 24 };

    const distantState = newState();
    distantState.coins = 200;
    assert.equal(rules.buildChickenCoop(distantState).code, 'too-far');
    const indoorState = newState();
    indoorState.location = 'house';
    indoorState.coins = 200;
    indoorState.player = state.player;
    assert.equal(rules.buildChickenCoop(indoorState).code, 'wrong-location');
    assert.equal(rules.buildChickenCoop(state).code, 'not-enough-coins');
    state.coins = 200;
    assert.equal(rules.buildChickenCoop(state).ok, true);
    assert.equal(state.chickenCoop.built, true);
    assert.equal(state.chickenCoop.chickens, rules.CHICKEN_COOP_CAPACITY);
    assert.equal(state.coins, 200 - rules.CHICKEN_COOP_COST);
    assert.equal(rules.buildChickenCoop(state).code, 'already-built');

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.chickenCoop, state.chickenCoop);
    assert.equal(restored.inventory.huevo, 0);
    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(oldSave.chickenCoop.built, false);
    assert.equal(oldSave.chickenCoop.capacity, rules.CHICKEN_COOP_CAPACITY);
    const legacyCoopSave = { ...state, chickenCoop: { ...state.chickenCoop } };
    delete legacyCoopSave.chickenCoop.incubationReadyDay;
    const migratedCoop = rules.normalizeState(legacyCoopSave, catalog.crops, evolutions, dialogues);
    assert.equal(migratedCoop.chickenCoop.incubationReadyDay, null);
    const corruptedSave = rules.normalizeState({
        ...state,
        inventory: { ...state.inventory, huevo: -4 },
        chickenCoop: {
            ...state.chickenCoop,
            chickens: 99,
            feedDay: state.day,
            fedToday: -2,
            eggsReady: 99,
            lastEggDay: state.day + 1
        }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(corruptedSave.chickenCoop.chickens, rules.CHICKEN_COOP_MAX_CHICKENS);
    assert.equal(corruptedSave.chickenCoop.fedToday, 0);
    assert.equal(corruptedSave.chickenCoop.eggsReady, rules.CHICKEN_COOP_CAPACITY);
    assert.equal(corruptedSave.chickenCoop.lastEggDay, null);
    assert.equal(corruptedSave.inventory.huevo, 0);
});

test('alimentar gallinas consume maíz y produce huevos al día siguiente una sola vez', () => {
    const state = newState();
    state.coins = 200;
    state.player = { x: rules.CHICKEN_COOP_SITE.x - 16, y: rules.CHICKEN_COOP_SITE.y - 24 };
    rules.buildChickenCoop(state);
    state.inventory.maiz = 1;

    assert.equal(rules.feedChickenCoop(state, 2).code, 'not-enough-feed');
    assert.equal(state.inventory.maiz, 1);
    state.inventory.maiz = 2;
    const fed = rules.feedChickenCoop(state, 2);
    assert.equal(fed.ok, true);
    assert.equal(fed.fed, 2);
    assert.equal(state.inventory.maiz, 0);
    assert.equal(rules.feedChickenCoop(state, 2).code, 'all-fed');
    assert.equal(rules.feedChickenCoop(state).code, 'not-enough-feed');

    rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.day, 2);
    assert.equal(state.chickenCoop.eggsReady, 2);
    const farAway = { ...state.player };
    state.player = { x: 0, y: 0 };
    assert.equal(rules.collectChickenCoopEggs(state).code, 'too-far');
    assert.equal(state.chickenCoop.eggsReady, 2);
    state.player = farAway;
    const collected = rules.collectChickenCoopEggs(state);
    assert.equal(collected.ok, true);
    assert.equal(collected.quantity, 2);
    assert.equal(state.inventory.huevo, 2);
    assert.equal(rules.collectChickenCoopEggs(state).code, 'not-ready');
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.inventory.huevo, 2);
    assert.equal(restored.chickenCoop.eggsReady, 0);
});

test('las gallinas sin alimento no producen y los huevos pendientes no se duplican entre días', () => {
    const state = newState();
    state.coins = 200;
    state.player = { x: rules.CHICKEN_COOP_SITE.x - 16, y: rules.CHICKEN_COOP_SITE.y - 24 };
    rules.buildChickenCoop(state);
    state.inventory.maiz = 1;
    rules.feedChickenCoop(state);
    rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.chickenCoop.eggsReady, 1);

    rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.day, 3);
    assert.equal(state.chickenCoop.eggsReady, 1);
    assert.equal(rules.collectChickenCoopEggs(state).quantity, 1);
});

test('la incubadora consume materiales y añade una gallina al tercer amanecer incluso tras cargar', () => {
    let state = newState();
    state.coins = 200;
    state.player = { x: rules.CHICKEN_COOP_SITE.x - 16, y: rules.CHICKEN_COOP_SITE.y - 24 };
    rules.buildChickenCoop(state);
    assert.deepEqual(state.chickenCoop.animals.map((animal) => animal.id), ['chicken-1', 'chicken-2', 'chicken-3']);
    state.location = 'house';
    assert.equal(rules.incubateChickenEgg(state).code, 'wrong-location');
    state.location = 'farm';
    state.player = { x: 0, y: 0 };
    assert.equal(rules.incubateChickenEgg(state).code, 'too-far');
    state.player = { x: rules.CHICKEN_COOP_SITE.x - 16, y: rules.CHICKEN_COOP_SITE.y - 24 };
    state.inventory.huevo = 1;
    state.inventory.maiz = 1;

    const incubation = rules.incubateChickenEgg(state);
    assert.equal(incubation.ok, true);
    assert.equal(incubation.readyDay, state.day + rules.CHICKEN_EGG_INCUBATION_DAYS);
    assert.equal(state.inventory.huevo, 0);
    assert.equal(state.inventory.maiz, 0);
    assert.equal(state.chickenCoop.chickens, rules.CHICKEN_COOP_CAPACITY);

    let hatchEvents = [];
    for (let day = 2; day <= 4; day += 1) {
        hatchEvents = rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
        assert.equal(state.day, day);
        assert.equal(state.chickenCoop.chickens, day === 4 ? rules.CHICKEN_COOP_CAPACITY + 1 : rules.CHICKEN_COOP_CAPACITY);
        if (day === 2) {
            state = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
            assert.equal(state.chickenCoop.incubationReadyDay, incubation.readyDay);
        }
    }
    assert.equal(state.chickenCoop.incubationReadyDay, null);
    assert.deepEqual(hatchEvents.filter((event) => event.type === 'chicken-coop-chick-hatched'), [
        { type: 'chicken-coop-chick-hatched', quantity: 1 }
    ]);
    assert.deepEqual(state.chickenCoop.animals.map((animal) => animal.id), [
        'chicken-1', 'chicken-2', 'chicken-3', 'chicken-4'
    ]);
    rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.chickenCoop.chickens, rules.CHICKEN_COOP_CAPACITY + 1);
});

test('la incubadora rechaza huevos o materiales ausentes, duplicados y gallinero lleno', () => {
    const state = newState();
    state.coins = 200;
    state.player = { x: rules.CHICKEN_COOP_SITE.x - 16, y: rules.CHICKEN_COOP_SITE.y - 24 };
    rules.buildChickenCoop(state);
    state.inventory.huevo = 1;

    assert.equal(rules.incubateChickenEgg(state).code, 'not-enough-material');
    assert.equal(state.inventory.huevo, 1);
    state.inventory.maiz = 1;
    state.inventory.huevo = 0;
    assert.equal(rules.incubateChickenEgg(state).code, 'no-egg');
    state.inventory.huevo = 1;
    assert.equal(rules.incubateChickenEgg(state).ok, true);
    state.inventory.huevo = 1;
    state.inventory.maiz = 1;
    assert.equal(rules.incubateChickenEgg(state).code, 'incubation-in-progress');
    assert.equal(state.inventory.huevo, 1);
    assert.equal(state.inventory.maiz, 1);

    const fullState = newState();
    fullState.coins = 200;
    fullState.player = state.player;
    rules.buildChickenCoop(fullState);
    fullState.chickenCoop.chickens = rules.CHICKEN_COOP_MAX_CHICKENS;
    fullState.inventory.huevo = 1;
    fullState.inventory.maiz = 1;
    assert.equal(rules.incubateChickenEgg(fullState).code, 'coop-full');
    assert.equal(fullState.inventory.huevo, 1);
    assert.equal(fullState.inventory.maiz, 1);

    const corrupted = rules.normalizeState({
        ...fullState,
        chickenCoop: { ...fullState.chickenCoop, chickens: 99, incubationReadyDay: fullState.day + 99 }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(corrupted.chickenCoop.chickens, rules.CHICKEN_COOP_MAX_CHICKENS);
    assert.equal(corrupted.chickenCoop.incubationReadyDay, null);
});

test('los huevos se pueden cocinar y vender', () => {
    const state = newState();
    rules.discoverCookingRecipesFromConversation(state, 'panadero');
    state.location = 'house';
    state.inventory.huevo = 1;
    state.inventory.patata = 1;

    const cooked = rules.cookRecipe(state, 'tortilla_gallinera');
    assert.equal(cooked.ok, true);
    assert.equal(state.inventory.huevo, 0);
    assert.equal(state.inventory.tortilla_gallinera, 1);

    state.inventory.huevo = 2;
    const sale = rules.sellProduce(state, catalog.crops);
    assert.equal(sale.quantity, 3);
    assert.equal(sale.total, 2 * rules.CHICKEN_EGG_PRODUCT.sell + cooked.recipe.product.sell);
    assert.equal(state.inventory.huevo, 0);
    assert.equal(state.inventory.tortilla_gallinera, 0);
});

test('las parcelas aceptan nombres breves y rechazan texto no válido', () => {
    const state = newState();

    const renamed = rules.setPlotName(state, 0, '  Sol de otoño  ');
    assert.equal(renamed.ok, true);
    assert.equal(renamed.name, 'Sol de otoño');
    assert.equal(state.plots[0].name, 'Sol de otoño');
    assert.equal(rules.setPlotName(state, 0, '   ').code, 'invalid-name');
    assert.equal(rules.setPlotName(state, 0, 'nombre demasiado largo').code, 'invalid-name');
    assert.equal(rules.setPlotName(state, 0, '<bancal>').code, 'invalid-name');
    assert.equal(rules.setPlotName(state, -1, 'Huerto').code, 'invalid-target');
    assert.equal(rules.setPlotName(state, state.plots.length, 'Huerto').code, 'invalid-target');
    const greenhousePlotIndex = rules.ALL_PLOT_POSITIONS.findIndex((position) => position.location === 'greenhouse');
    assert.equal(rules.setPlotName(state, greenhousePlotIndex, 'Huerto').code, 'locked');
    assert.equal(state.plots[0].name, 'Sol de otoño');
});

test('las etiquetas de bancal validan el color y permiten quitarlo sin tocar el cultivo', () => {
    const state = newState();
    state.plots[0].cropId = 'lechuga';
    assert.equal(rules.setPlotName(state, 0, 'Huerto').ok, true);

    const colored = rules.setPlotColor(state, 0, 'verde');
    assert.deepEqual(colored, { ok: true, code: 'colored', color: 'verde' });
    assert.equal(state.plots[0].labelColor, 'verde');
    assert.equal(rules.setPlotColor(state, 0, 'neon').code, 'invalid-color');
    assert.equal(state.plots[0].labelColor, 'verde');

    const removed = rules.setPlotColor(state, 0, null);
    assert.deepEqual(removed, { ok: true, code: 'color-removed', color: '' });
    assert.equal(state.plots[0].labelColor, '');
    assert.equal(state.plots[0].name, 'Huerto');
    assert.equal(state.plots[0].cropId, 'lechuga');
    assert.equal(rules.setPlotColor(state, -1, 'verde').code, 'invalid-target');
    assert.equal(rules.setPlotColor(state, state.plots.length, 'verde').code, 'invalid-target');
    const greenhousePlotIndex = rules.ALL_PLOT_POSITIONS.findIndex((position) => position.location === 'greenhouse');
    assert.equal(rules.setPlotColor(state, greenhousePlotIndex, 'verde').code, 'locked');
});

test('el color de la etiqueta persiste al cosechar y al cargar, y se sanea en guardados viejos o corruptos', () => {
    const state = newState();
    assert.equal(rules.setPlotName(state, 0, 'Bancal norte').ok, true);
    assert.equal(rules.setPlotColor(state, 0, 'azul').ok, true);

    const growingState = newState();
    growingState.plots[0].cropId = 'lechuga';
    assert.equal(rules.setPlotColor(growingState, 0, 'coral').ok, true);
    const growingRestored = rules.normalizeState(
        JSON.parse(JSON.stringify(growingState)), catalog.crops, evolutions, dialogues
    );
    assert.equal(growingRestored.plots[0].cropId, 'lechuga');
    assert.equal(growingRestored.plots[0].labelColor, 'coral');

    plantAndHarvest(state, 0, 'lechuga');
    assert.equal(state.plots[0].name, 'Bancal norte');
    assert.equal(state.plots[0].labelColor, 'azul');

    state.plots[1].labelColor = 'color-inexistente';
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(restored.plots[0].labelColor, 'azul');
    assert.equal(restored.plots[1].labelColor, '');

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(oldSave.plots[0].labelColor, '');
});

test('los nombres de parcela sobreviven a la cosecha y al guardado y se sanea texto corrupto', () => {
    const state = newState();
    assert.equal(rules.setPlotName(state, 0, 'Bancal norte').ok, true);
    plantAndHarvest(state, 0, 'lechuga');
    assert.equal(state.plots[0].name, 'Bancal norte');

    state.plots[1].name = '<etiqueta>';
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(restored.plots[0].name, 'Bancal norte');
    assert.equal(restored.plots[1].name, '');

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(oldSave.plots[0].name, '');
});

test('los motes de caracol se validan y limitan su longitud', () => {
    const state = newState();

    assert.equal(rules.MAX_SNAIL_NICKNAME_LENGTH, 12);
    assert.equal(rules.setSnailNickname(null, 'lima', 'Brisa').code, 'invalid-state');
    assert.equal(rules.setSnailNickname(state, 'caracol-inexistente', 'Brisa').code, 'invalid-snail');
    assert.equal(rules.setSnailNickname(state, 'lima', '   ').code, 'invalid-name');
    assert.equal(rules.setSnailNickname(state, 'lima', '<Brisa>').code, 'invalid-name');
    assert.equal(rules.setSnailNickname(state, 'lima', 'Caracol larguísimo').code, 'name-too-long');

    const renamed = rules.setSnailNickname(state, 'lima', "  Nácar O'Neil  ");
    assert.deepEqual(renamed, { ok: true, code: 'renamed', name: "Nácar O'Neil" });
    assert.equal(rules.getSnailRaceProgress(state).snails.find((snail) => snail.id === 'lima').name, "Nácar O'Neil");
    assert.equal(rules.selectSnailForRace(state, 'lima').snail.name, "Nácar O'Neil");
    assert.equal(rules.trainSnail(state, 'lima').snail.name, "Nácar O'Neil");
    assert.equal(rules.selectSnailShell(state, 'lima', 'natural').snail.name, "Nácar O'Neil");
});

test('los motes aparecen en la clasificación y carrera, persisten y no alteran resultados', () => {
    const original = newState();
    const renamed = newState();
    assert.equal(rules.setSnailNickname(renamed, 'canela', 'Chispa').ok, true);
    assert.equal(rules.setSnailNickname(renamed, 'musgo', 'Verde').ok, true);

    const progress = rules.getSnailRaceProgress(renamed);
    assert.equal(progress.snails.find((snail) => snail.id === 'canela').name, 'Chispa');
    assert.equal(progress.standings.find((snail) => snail.id === 'musgo').name, 'Verde');
    assert.equal(rules.selectSnailForRace(original, 'canela').ok, true);
    assert.equal(rules.selectSnailForRace(renamed, 'canela').snail.name, 'Chispa');
    const originalRace = rules.prepareSnailRace(original, 'sendero-hojas');
    const renamedRace = rules.prepareSnailRace(renamed, 'sendero-hojas');
    assert.equal(originalRace.snail.name, 'Canela');
    assert.equal(renamedRace.snail.name, 'Chispa');
    assert.deepEqual(originalRace.event, renamedRace.event);

    while (original.snailRace.activeRace || renamed.snailRace.activeRace) {
        assert.deepEqual(rules.advanceSnailRace(original), rules.advanceSnailRace(renamed));
    }
    assert.deepEqual(rules.getSnailRaceProgress(original).standings.map((snail) => snail.points),
        rules.getSnailRaceProgress(renamed).standings.map((snail) => snail.points));

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(renamed)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.snailRace.nicknames, { lima: 'Lima', canela: 'Chispa', musgo: 'Verde' });
    assert.equal(rules.getSnailRaceProgress(restored).snails.find((snail) => snail.id === 'canela').name, 'Chispa');

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.snailRace.nicknames, { lima: 'Lima', canela: 'Canela', musgo: 'Musgo' });
    const corruptedSave = rules.normalizeState({
        version: 1,
        day: 2,
        snailRace: { nicknames: { lima: '<texto>', canela: 'Este mote es demasiado largo', musgo: 'Luz' } }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corruptedSave.snailRace.nicknames, { lima: 'Lima', canela: 'Canela', musgo: 'Luz' });
});

test('entrenar caracoles mejora su paso una vez al día hasta el nivel máximo', () => {
    const state = newState();

    assert.equal(rules.trainSnail(state, 'caracol-inexistente').code, 'invalid-snail');
    assert.equal(rules.trainSnail(state, 'canela').training, 1);
    assert.equal(rules.trainSnail(state, 'canela').code, 'already-trained-today');
    state.day = 2;
    assert.equal(rules.trainSnail(state, 'canela').training, 2);
    state.day = 3;
    assert.equal(rules.trainSnail(state, 'canela').training, 3);
    state.day = 4;
    assert.equal(rules.trainSnail(state, 'canela').code, 'fully-trained');
    assert.equal(rules.getSnailRaceProgress(state).snails.find((snail) => snail.id === 'canela').training, 3);
});

test('el patrocinio consume un cultivo una vez y acelera solo la carrera patrocinada al cargar', () => {
    const state = newState();
    state.inventory.lechuga = 2;

    const sponsored = rules.sponsorSnailRace(state, 'lechuga', catalog.crops);
    assert.equal(sponsored.ok, true);
    assert.equal(sponsored.item.name, 'Lechuga');
    assert.equal(state.inventory.lechuga, 1);
    assert.deepEqual(state.snailRace.sponsorship, { snailId: 'lima', itemId: 'lechuga' });
    assert.equal(rules.sponsorSnailRace(state, 'lechuga', catalog.crops).code, 'sponsorship-pending');
    assert.equal(state.inventory.lechuga, 1);

    const savedPending = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(savedPending.snailRace.sponsorship, state.snailRace.sponsorship);
    assert.equal(rules.prepareSnailRace(savedPending, 'sendero-hojas').ok, true);
    assert.equal(savedPending.snailRace.sponsorship, null);
    assert.equal(savedPending.snailRace.activeRace.sponsorItemId, 'lechuga');
    assert.equal(savedPending.snailRace.activeRace.sponsorBonus, rules.SNAIL_RACE_SPONSOR_BONUS);
    assert.equal(rules.advanceSnailRace(savedPending).race.playerDistance, 1.05);

    const savedRace = rules.normalizeState(JSON.parse(JSON.stringify(savedPending)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(savedRace.snailRace.activeRace, savedPending.snailRace.activeRace);
    let result;
    while (savedRace.snailRace.activeRace) {
        result = rules.advanceSnailRace(savedRace);
    }
    assert.equal(result.code, 'race-finished');

    assert.equal(rules.prepareSnailRace(savedRace, 'vuelta-calabazas').ok, true);
    assert.equal(savedRace.snailRace.activeRace.sponsorItemId, null);
    assert.equal(rules.advanceSnailRace(savedRace).race.playerDistance, 0.9);
});

test('el patrocinio admite platos y rechaza objetos ajenos, sin existencias o durante una carrera', () => {
    const state = newState();

    assert.equal(rules.sponsorSnailRace(state, 'mineral_cobre', catalog.crops).code, 'invalid-item');
    assert.equal(rules.sponsorSnailRace(state, 'ensalada_campesina', catalog.crops).code, 'not-enough-items');
    state.inventory.ensalada_campesina = 1;
    const sponsored = rules.sponsorSnailRace(state, 'ensalada_campesina', catalog.crops);
    assert.equal(sponsored.ok, true);
    assert.equal(sponsored.item.name, 'Ensalada campesina');
    assert.equal(state.inventory.ensalada_campesina, 0);
    assert.equal(rules.selectSnailForRace(state, 'canela').code, 'sponsorship-pending');

    assert.equal(rules.prepareSnailRace(state, 'sendero-hojas').ok, true);
    assert.equal(rules.sponsorSnailRace(state, 'lechuga', catalog.crops).code, 'race-in-progress');
    assert.equal(rules.selectSnailForRace(state, 'canela').code, 'race-in-progress');

    const corrupted = rules.normalizeState({
        ...state,
        snailRace: {
            ...state.snailRace,
            activeRace: { ...state.snailRace.activeRace, sponsorItemId: 'objeto-falso', sponsorBonus: 99 }
        }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(corrupted.snailRace.activeRace.sponsorItemId, null);
    assert.equal(corrupted.snailRace.activeRace.sponsorBonus, 0);
});

test('una carrera concede su premio una sola vez y conserva el progreso terminado', () => {
    const state = newState();
    const startingCoins = state.coins;

    assert.equal(rules.prepareSnailRace(state, 'circuito-inexistente').code, 'invalid-event');
    assert.equal(rules.selectSnailForRace(state, 'canela').ok, true);
    const prepared = rules.prepareSnailRace(state, 'sendero-hojas');
    assert.equal(prepared.ok, true);
    assert.equal(prepared.snail.id, 'canela');
    assert.equal(rules.prepareSnailRace(state, 'vuelta-calabazas').code, 'race-in-progress');

    let result;
    while (state.snailRace.activeRace) {
        result = rules.advanceSnailRace(state);
    }
    assert.equal(result.code, 'race-finished');
    assert.equal(result.result.place, 1);
    assert.equal(result.result.reward, rules.SNAIL_RACE_EVENTS[0].reward);
    assert.equal(state.coins, startingCoins + result.result.reward);
    assert.deepEqual(rules.getFarmStatistics(state).find((item) => item.id === 'coinsEarned'), {
        id: 'coinsEarned', label: 'Monedas ganadas', total: result.result.reward, record: result.result.reward
    });
    assert.equal(rules.prepareSnailRace(state, 'sendero-hojas').code, 'already-completed');
    assert.equal(rules.advanceSnailRace(state).code, 'no-race');

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.snailRace, state.snailRace);
    assert.equal(restored.coins, state.coins);
});

test('una carrera en curso se reanuda al cargar y la normalización sanea datos inválidos', () => {
    const state = newState();
    rules.selectSnailForRace(state, 'musgo');
    rules.prepareSnailRace(state, 'gran-premio-huerto');
    rules.advanceSnailRace(state);
    rules.advanceSnailRace(state);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.snailRace.activeRace, state.snailRace.activeRace);
    assert.equal(restored.snailRace.selectedSnailId, 'musgo');
    assert.equal(rules.advanceSnailRace(restored).code, 'racing');

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(oldSave.snailRace.training.lima, 0);
    assert.equal(oldSave.snailRace.activeRace, null);
    const corruptedSave = rules.normalizeState({
        ...state,
        snailRace: {
            ...state.snailRace,
            selectedSnailId: 'desconocido',
            selectedEventId: 'circuito-falso',
            training: { lima: 99, canela: -2 },
            trainedDay: { lima: state.day + 1 },
            leaguePoints: { lima: 99, canela: -2, musgo: 1.5 },
            prizeHistory: [{ week: 1, winnerSnailId: 'canela', points: 3, reward: rules.SNAIL_RACE_WEEKLY_PRIZE }],
            completedEventIds: ['sendero-hojas', 'evento-falso'],
            activeRace: { eventId: 'sendero-hojas', snailId: 'desconocido', playerDistance: 1, rivalDistance: 1, turn: 1 }
        }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(corruptedSave.snailRace.selectedSnailId, 'lima');
    assert.equal(corruptedSave.snailRace.selectedEventId, 'sendero-hojas');
    assert.equal(corruptedSave.snailRace.training.lima, rules.SNAIL_RACE_MAX_TRAINING);
    assert.equal(corruptedSave.snailRace.training.canela, 0);
    assert.deepEqual(corruptedSave.snailRace.leaguePoints, { lima: 9, canela: 0, musgo: 0 });
    assert.deepEqual(corruptedSave.snailRace.prizeHistory, []);
    assert.deepEqual(corruptedSave.snailRace.completedEventIds, ['sendero-hojas']);
    assert.equal(corruptedSave.snailRace.activeRace, null);
});

test('la liga concede dos puntos al segundo puesto y uno al tercero', () => {
    const state = newState();
    rules.selectSnailForRace(state, 'lima');
    rules.prepareSnailRace(state, 'sendero-hojas');

    let result;
    while (state.snailRace.activeRace) {
        result = rules.advanceSnailRace(state);
    }
    assert.equal(result.result.place, 2);
    assert.equal(result.result.points, 2);

    rules.prepareSnailRace(state, 'vuelta-calabazas');
    while (state.snailRace.activeRace) {
        result = rules.advanceSnailRace(state);
    }
    assert.equal(result.result.place, 3);
    assert.equal(result.result.points, 1);
    assert.equal(rules.getSnailRaceProgress(state).standings.find((snail) => snail.id === 'lima').points, 3);
});

test('la liga semanal suma puestos una vez, premia al líder y conserva el historial al reiniciar', () => {
    const state = newState();
    rules.selectSnailForRace(state, 'canela');
    assert.equal(rules.prepareSnailRace(state, 'sendero-hojas').ok, true);

    let result;
    while (state.snailRace.activeRace) {
        result = rules.advanceSnailRace(state);
    }
    assert.equal(result.result.place, 1);
    assert.deepEqual(rules.getSnailRaceProgress(state).standings.map(({ id, points }) => ({ id, points })), [
        { id: 'canela', points: 3 },
        { id: 'lima', points: 0 },
        { id: 'musgo', points: 0 }
    ]);
    assert.equal(rules.prepareSnailRace(state, 'sendero-hojas').code, 'already-completed');

    const legacySnailRace = { ...state.snailRace };
    delete legacySnailRace.leagueWeek;
    delete legacySnailRace.leaguePoints;
    delete legacySnailRace.prizeHistory;
    const legacySave = rules.normalizeState({
        ...state,
        snailRace: legacySnailRace
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacySave.snailRace.completedEventIds, []);

    const saved = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(saved.snailRace, state.snailRace);
    const coinsBeforePrize = saved.coins;
    saved.day = 7;
    saved.hour = 23;
    rules.advanceHours(saved, 1, cropsById, evolutions, () => 0.99);

    const nextWeek = rules.getSnailRaceProgress(saved);
    assert.equal(saved.day, 8);
    assert.equal(nextWeek.week, 2);
    assert.deepEqual(nextWeek.standings.map(({ points }) => points), [0, 0, 0]);
    assert.deepEqual(nextWeek.completedEventIds, []);
    assert.deepEqual(nextWeek.prizeHistory, [{ week: 1, winnerSnailId: 'canela', points: 3, reward: rules.SNAIL_RACE_WEEKLY_PRIZE }]);
    assert.equal(saved.coins, coinsBeforePrize + rules.SNAIL_RACE_WEEKLY_PRIZE);
    assert.equal(rules.prepareSnailRace(saved, 'sendero-hojas').ok, true);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(saved)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.snailRace.prizeHistory, nextWeek.prizeHistory);
    assert.deepEqual(rules.getSnailRaceProgress(restored).standings.map(({ points }) => points), [0, 0, 0]);
});

test('la liga desbloquea una sola vez los caparazones conmemorativos y conserva la colección entre semanas', () => {
    const state = newState();
    rules.selectSnailForRace(state, 'canela');
    rules.trainSnail(state, 'canela');
    state.day = 2;
    rules.trainSnail(state, 'canela');
    state.day = 3;
    rules.trainSnail(state, 'canela');

    const unlockedByRace = [];
    for (const event of rules.SNAIL_RACE_EVENTS) {
        assert.equal(rules.prepareSnailRace(state, event.id).ok, true);
        let result;
        while (state.snailRace.activeRace) {
            result = rules.advanceSnailRace(state);
        }
        assert.equal(result.result.place, 1);
        unlockedByRace.push(result.unlockedShells.map((shell) => shell.id));
    }

    assert.deepEqual(unlockedByRace, [['bronce'], ['plata'], ['oro']]);
    assert.deepEqual(state.snailRace.unlockedShellIds, ['natural', 'bronce', 'plata', 'oro']);
    assert.equal(rules.selectSnailShell(state, 'canela', 'oro').ok, true);

    const legacySave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacySave.snailRace.unlockedShellIds, ['natural']);
    assert.deepEqual(legacySave.snailRace.selectedShellBySnail, { lima: 'natural', canela: 'natural', musgo: 'natural' });
    const corruptedSave = rules.normalizeState({
        ...state,
        snailRace: {
            ...state.snailRace,
            unlockedShellIds: ['natural', 'bronce', 'bronce', 'caparazon-invalido'],
            selectedShellBySnail: { lima: 'bronce', canela: 'plata', musgo: 'caparazon-invalido' }
        }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corruptedSave.snailRace.unlockedShellIds, ['natural', 'bronce']);
    assert.deepEqual(corruptedSave.snailRace.selectedShellBySnail, { lima: 'bronce', canela: 'natural', musgo: 'natural' });

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.snailRace.unlockedShellIds, state.snailRace.unlockedShellIds);
    assert.deepEqual(restored.snailRace.selectedShellBySnail, state.snailRace.selectedShellBySnail);

    restored.day = 7;
    restored.hour = 23;
    rules.advanceHours(restored, 1, cropsById, evolutions, () => 0.99);
    assert.equal(rules.getSnailRaceProgress(restored).week, 2);
    assert.deepEqual(restored.snailRace.unlockedShellIds, state.snailRace.unlockedShellIds);
    assert.equal(restored.snailRace.selectedShellBySnail.canela, 'oro');
});

test('cada caracol solo equipa caparazones desbloqueados y el diseño no altera la carrera', () => {
    const state = newState();
    rules.selectSnailForRace(state, 'canela');
    assert.equal(rules.selectSnailShell(state, 'canela', 'bronce').code, 'locked-shell');
    assert.equal(rules.selectSnailShell(state, 'caracol-inexistente', 'natural').code, 'invalid-snail');
    assert.equal(rules.selectSnailShell(state, 'canela', 'caparazon-inexistente').code, 'invalid-shell');

    assert.equal(rules.prepareSnailRace(state, 'sendero-hojas').ok, true);
    let firstResult;
    while (state.snailRace.activeRace) {
        firstResult = rules.advanceSnailRace(state);
    }
    assert.deepEqual(firstResult.unlockedShells.map((shell) => shell.id), ['bronce']);

    const plainState = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    const pointsBeforeSelection = state.snailRace.leaguePoints.canela;
    const trainingBeforeSelection = state.snailRace.training.canela;
    assert.equal(rules.selectSnailShell(state, 'canela', 'bronce').ok, true);
    assert.equal(state.snailRace.leaguePoints.canela, pointsBeforeSelection);
    assert.equal(state.snailRace.training.canela, trainingBeforeSelection);
    assert.equal(plainState.snailRace.selectedShellBySnail.canela, 'natural');

    assert.equal(rules.prepareSnailRace(state, 'vuelta-calabazas').ok, true);
    assert.equal(rules.prepareSnailRace(plainState, 'vuelta-calabazas').ok, true);
    assert.equal(rules.selectSnailShell(state, 'canela', 'natural').code, 'race-in-progress');
    let decoratedResult;
    let plainResult;
    while (state.snailRace.activeRace) {
        decoratedResult = rules.advanceSnailRace(state);
        plainResult = rules.advanceSnailRace(plainState);
    }
    assert.deepEqual(decoratedResult.result, plainResult.result);
});

test('el buzón cobra un paquete de semillas y lo entrega tras dos cambios de día', () => {
    const state = rules.createInitialState(catalog.crops);
    const crop = cropsById.lechuga;
    const packageSize = rules.SEED_ORDER_PACKAGE_SIZE;
    const price = rules.getSeedPrice(state, crop, packageSize);
    state.coins = price + 12;
    state.player = {
        x: rules.FARM_MAILBOX_POSITION.centerX - 16,
        y: rules.FARM_MAILBOX_POSITION.centerY - 24
    };

    const ordered = rules.orderSeedsByMail(state, crop.id, catalog.crops);
    assert.equal(ordered.ok, true);
    assert.equal(ordered.cost, price);
    assert.deepEqual(ordered.order, {
        cropId: crop.id,
        quantity: packageSize,
        placedDay: 1,
        deliveryDay: 3
    });
    assert.equal(state.coins, 12);
    assert.equal(state.inventory[crop.seed.id], 0);
    assert.deepEqual(state.seedOrders, [ordered.order]);

    rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.day, 2);
    assert.equal(state.inventory[crop.seed.id], 0);
    assert.equal(state.seedOrders.length, 1);

    const saved = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(saved.seedOrders, [ordered.order]);
    const deliveryEvents = rules.advanceHours(saved, 24 - saved.hour, cropsById, evolutions, () => 0.99);
    assert.equal(saved.day, 3);
    assert.equal(saved.inventory[crop.seed.id], packageSize);
    assert.deepEqual(saved.seedOrders, []);
    assert.equal(saved.coins, 12);
    assert.equal(deliveryEvents.filter((event) => event.type === 'seed-order-delivered').length, 1);

    rules.advanceHours(saved, 24 - saved.hour, cropsById, evolutions, () => 0.99);
    assert.equal(saved.inventory[crop.seed.id], packageSize);
});

test('la carga entrega pedidos de semillas vencidos sin duplicarlos al volver a cargar', () => {
    const crop = cropsById.lechuga;
    const packageSize = rules.SEED_ORDER_PACKAGE_SIZE;
    const orders = [
        { cropId: crop.id, quantity: packageSize, placedDay: 1, deliveryDay: 3 },
        { cropId: crop.id, quantity: packageSize, placedDay: 3, deliveryDay: 5 }
    ];
    const loaded = rules.normalizeState({
        version: 1,
        day: 5,
        inventory: { [crop.seed.id]: 2 },
        seedOrders: orders
    }, catalog.crops, evolutions, dialogues);

    assert.equal(loaded.inventory[crop.seed.id], 2 + packageSize * orders.length);
    assert.deepEqual(loaded.seedOrders, []);
    assert.deepEqual(rules.takeSeedOrderDeliveryNotices(loaded), orders.map(() => ({
        type: 'seed-order-delivered',
        cropId: crop.id,
        cropName: crop.name,
        quantity: packageSize
    })));

    const reloaded = rules.normalizeState(JSON.parse(JSON.stringify(loaded)), catalog.crops, evolutions, dialogues);
    assert.equal(reloaded.inventory[crop.seed.id], 2 + packageSize * orders.length);
    assert.deepEqual(reloaded.seedOrders, []);
    assert.deepEqual(reloaded.seedOrderDeliveryNotices, []);
});

test('el buzón rechaza pedidos lejanos, inválidos o sin monedas sin alterar el estado', () => {
    const state = rules.createInitialState(catalog.crops);
    const crop = cropsById.lechuga;
    const price = rules.getSeedPrice(state, crop, rules.SEED_ORDER_PACKAGE_SIZE);
    state.coins = price - 1;
    state.player = {
        x: rules.FARM_MAILBOX_POSITION.centerX - 16,
        y: rules.FARM_MAILBOX_POSITION.centerY - 24
    };

    assert.equal(rules.orderSeedsByMail(state, 'no-existe', catalog.crops).code, 'invalid-crop');
    assert.equal(rules.orderSeedsByMail(state, crop.id, catalog.crops).code, 'not-enough-coins');
    assert.equal(state.coins, price - 1);
    assert.deepEqual(state.seedOrders, []);

    state.coins = price;
    state.player = { x: 0, y: 0 };
    assert.equal(rules.orderSeedsByMail(state, crop.id, catalog.crops).code, 'too-far');
    assert.equal(state.coins, price);
    assert.deepEqual(state.seedOrders, []);

    state.location = 'meadow';
    state.player = {
        x: rules.FARM_MAILBOX_POSITION.centerX - 16,
        y: rules.FARM_MAILBOX_POSITION.centerY - 24
    };
    assert.equal(rules.orderSeedsByMail(state, crop.id, catalog.crops).code, 'wrong-location');
    assert.equal(state.coins, price);
    assert.deepEqual(state.seedOrders, []);
});

test('los pedidos de semillas antiguos se normalizan y los corruptos se descartan', () => {
    const legacy = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.seedOrders, []);
    assert.deepEqual(legacy.seedOrderDeliveryNotices, []);

    const crop = cropsById.lechuga;
    const untouched = rules.normalizeState({
        version: 1,
        day: 2,
        inventory: { [crop.seed.id]: 7 },
        seedOrders: []
    }, catalog.crops, evolutions, dialogues);
    assert.equal(untouched.inventory[crop.seed.id], 7);
    assert.deepEqual(untouched.seedOrderDeliveryNotices, []);

    const validOrder = {
        cropId: 'lechuga',
        quantity: rules.SEED_ORDER_PACKAGE_SIZE,
        placedDay: 2,
        deliveryDay: 4
    };
    const restored = rules.normalizeState({
        version: 1,
        day: 3,
        seedOrders: [
            validOrder,
            { ...validOrder, cropId: 'no-existe' },
            { ...validOrder, quantity: -4 },
            { ...validOrder, deliveryDay: 5 },
            { ...validOrder, deliveryDay: 3 }
        ]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.seedOrders, [validOrder]);
});

test('el buzón valida destinatario y límite diario antes de cobrar una carta', () => {
    const state = newState();
    state.coins = 30;
    state.player = {
        x: rules.FARM_MAILBOX_POSITION.centerX - 16,
        y: rules.FARM_MAILBOX_POSITION.centerY - 24
    };

    assert.equal(rules.sendCorrespondence(state, 'vecino-inexistente').code, 'invalid-recipient');
    assert.equal(state.coins, 30);
    const sent = rules.sendCorrespondence(state, 'granjero');
    assert.equal(sent.ok, true);
    assert.equal(sent.cost, rules.CORRESPONDENCE_COST);
    assert.equal(state.coins, 30 - rules.CORRESPONDENCE_COST);
    assert.deepEqual(state.correspondence.pending, [{ recipientId: 'granjero', sentDay: 1, deliveryDay: 3 }]);

    assert.equal(rules.sendCorrespondence(state, 'guardia').code, 'daily-limit');
    assert.equal(state.coins, 30 - rules.CORRESPONDENCE_COST);
    state.day = 2;
    assert.equal(rules.sendCorrespondence(state, 'granjero').code, 'already-sent');
    assert.equal(rules.sendCorrespondence(state, 'guardia').ok, true);
    assert.equal(state.coins, 30 - rules.CORRESPONDENCE_COST * 2);

    state.player = { x: 0, y: 0 };
    assert.equal(rules.sendCorrespondence(state, 'alcalde').code, 'too-far');
    assert.equal(state.coins, 30 - rules.CORRESPONDENCE_COST * 2);

    state.player = {
        x: rules.FARM_MAILBOX_POSITION.centerX - 16,
        y: rules.FARM_MAILBOX_POSITION.centerY - 24
    };
    state.day = 3;
    state.coins = rules.CORRESPONDENCE_COST - 1;
    assert.equal(rules.sendCorrespondence(state, 'alcalde').code, 'not-enough-coins');
    assert.equal(state.coins, rules.CORRESPONDENCE_COST - 1);
    state.location = 'village';
    assert.equal(rules.sendCorrespondence(state, 'alcalde').code, 'wrong-location');
    assert.equal(state.coins, rules.CORRESPONDENCE_COST - 1);
});

test('la respuesta del vecino llega tras dos días, persiste y entrega amistad una sola vez', () => {
    const state = newState();
    state.coins = 30;
    state.player = {
        x: rules.FARM_MAILBOX_POSITION.centerX - 16,
        y: rules.FARM_MAILBOX_POSITION.centerY - 24
    };
    const sent = rules.sendCorrespondence(state, 'granjero');
    assert.equal(sent.ok, true);
    assert.equal(sent.letter.deliveryDay, 1 + rules.CORRESPONDENCE_DELIVERY_DAYS);

    rules.advanceHours(state, 24 - state.hour, cropsById, evolutions, () => 0.99);
    assert.equal(state.day, 2);
    assert.equal(state.correspondence.pending.length, 1);
    assert.deepEqual(state.correspondence.received, []);

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.correspondence, state.correspondence);
    const events = rules.advanceHours(restored, 24 - restored.hour, cropsById, evolutions, () => 0.99);
    assert.equal(restored.day, 3);
    assert.deepEqual(restored.correspondence.pending, []);
    assert.equal(restored.correspondence.received.length, 1);
    assert.ok(restored.correspondence.received[0].text.length > 0);
    assert.equal(restored.friendship.granjero, 1);
    assert.equal(events.filter((event) => event.type === 'correspondence-delivered').length, 1);

    const received = rules.normalizeState(JSON.parse(JSON.stringify(restored)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(received.correspondence, restored.correspondence);
    rules.advanceHours(received, 24 - received.hour, cropsById, evolutions, () => 0.99);
    assert.equal(received.correspondence.received.length, 1);
    assert.equal(received.friendship.granjero, 1);
});

test('la correspondencia normaliza guardados antiguos y descarta cartas inválidas o duplicadas', () => {
    const legacy = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.correspondence, { lastSentDay: 0, pending: [], received: [] });

    const restored = rules.normalizeState({
        version: 1,
        day: 3,
        correspondence: {
            lastSentDay: 3,
            pending: [
                { recipientId: 'granjero', sentDay: 2, deliveryDay: 4 },
                { recipientId: 'vecino-inexistente', sentDay: 2, deliveryDay: 4 },
                { recipientId: 'alcalde', sentDay: 2, deliveryDay: 5 },
                { recipientId: 'guardia', sentDay: 2, deliveryDay: 4 }
            ],
            received: [
                { recipientId: 'guardia', sentDay: 1, deliveryDay: 3 },
                { recipientId: 'pescador', sentDay: 1, deliveryDay: 3 },
                { recipientId: 'pescador', sentDay: 1, deliveryDay: 2 }
            ]
        }
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.correspondence.pending, [
        { recipientId: 'granjero', sentDay: 2, deliveryDay: 4 }
    ]);
    assert.deepEqual(restored.correspondence.received.map((letter) => letter.recipientId), ['guardia', 'pescador']);
    assert.equal(restored.correspondence.received[0].text.length > 0, true);

    const repairedLimit = rules.normalizeState({
        version: 1,
        day: 2,
        correspondence: {
            lastSentDay: 0,
            pending: [{ recipientId: 'alcalde', sentDay: 2, deliveryDay: 4 }],
            received: []
        }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(repairedLimit.correspondence.lastSentDay, 2);
});

test('las luciérnagas solo aparecen en noches despejadas del prado y se capturan una vez por punto', () => {
    const state = newState();
    const [firefly] = rules.FIREFLY_LOCATIONS;

    assert.deepEqual(rules.getVisibleFireflies(state), []);
    state.location = 'meadow';
    state.weather = 'sunny';
    state.hour = 19.99;
    assert.deepEqual(rules.getVisibleFireflies(state), []);
    state.hour = 20;
    assert.equal(rules.getVisibleFireflies(state).length, rules.FIREFLY_LOCATIONS.length);

    state.player = { x: firefly.x - 16, y: firefly.y - 24 };
    const captured = rules.captureFirefly(state, firefly.id);
    assert.equal(captured.ok, true);
    assert.equal(state.inventory[rules.FIREFLY_ITEM.id], 1);
    assert.equal(rules.getVisibleFireflies(state).some((item) => item.id === firefly.id), false);
    assert.equal(rules.captureFirefly(state, firefly.id).code, 'already-captured');
    assert.equal(state.inventory[rules.FIREFLY_ITEM.id], 1);

    state.player = { x: 0, y: 0 };
    assert.equal(rules.captureFirefly(state, rules.FIREFLY_LOCATIONS[1].id).code, 'too-far');
    state.player = { x: rules.FIREFLY_LOCATIONS[1].x - 16, y: rules.FIREFLY_LOCATIONS[1].y - 24 };
    state.inventory[rules.FIREFLY_NET_ITEM.id] = 0;
    assert.equal(rules.captureFirefly(state, rules.FIREFLY_LOCATIONS[1].id).code, 'no-net');
    state.inventory[rules.FIREFLY_NET_ITEM.id] = 1;

    state.hour = 23;
    assert.deepEqual(rules.getVisibleFireflies(state), []);
    state.hour = 20;
    state.day = 2;
    assert.deepEqual(rules.getVisibleFireflies(state), []);
    state.weather = 'sunny';
    state.location = 'village';
    assert.deepEqual(rules.getVisibleFireflies(state), []);
});

test('los faroles guardan hasta tres luciérnagas y normalizan capturas antiguas o inválidas', () => {
    const state = newState();
    state.coins = 100;
    assert.equal(rules.buyDecoration(state, 'farol').ok, true);
    state.player = { x: 620, y: 350 };
    const placed = rules.placeDecoration(state, 'farol', { x: 32, y: 192 });
    assert.equal(placed.ok, true);
    assert.equal(placed.position.fireflies, 0);
    state.player = { x: 64, y: 184 };
    state.inventory[rules.FIREFLY_ITEM.id] = rules.FIREFLY_LANTERN_CAPACITY;

    for (let index = 0; index < rules.FIREFLY_LANTERN_CAPACITY; index += 1) {
        assert.equal(rules.placeFireflyInLantern(state, 0).ok, true);
    }
    assert.equal(rules.placeFireflyInLantern(state, 0).code, 'lantern-full');
    assert.equal(state.inventory[rules.FIREFLY_ITEM.id], 0);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.equal(restored.decorations[0].fireflies, rules.FIREFLY_LANTERN_CAPACITY);
    assert.equal(restored.inventory[rules.FIREFLY_ITEM.id], 0);
    assert.equal(restored.inventory[rules.FIREFLY_NET_ITEM.id], 1);
    assert.equal(rules.getInventoryItemsByCategory(restored, catalog.crops, 'resources')
        .some((item) => item.id === rules.FIREFLY_ITEM.id), false);

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(oldSave.inventory[rules.FIREFLY_NET_ITEM.id], 1);
    assert.deepEqual(oldSave.capturedFireflies, { day: 2, ids: [] });
    const invalidSave = rules.normalizeState({
        ...state,
        inventory: { ...state.inventory, [rules.FIREFLY_ITEM.id]: -2, [rules.FIREFLY_NET_ITEM.id]: -1 },
        capturedFireflies: { day: state.day, ids: [rules.FIREFLY_LOCATIONS[0].id, 'no-existe'] },
        decorations: [{ ...state.decorations[0], fireflies: 99 }]
    }, catalog.crops, evolutions, dialogues);
    assert.equal(invalidSave.inventory[rules.FIREFLY_ITEM.id], 0);
    assert.equal(invalidSave.inventory[rules.FIREFLY_NET_ITEM.id], 0);
    assert.deepEqual(invalidSave.capturedFireflies.ids, [rules.FIREFLY_LOCATIONS[0].id]);
    assert.equal(invalidSave.decorations[0].fireflies, rules.FIREFLY_LANTERN_CAPACITY);
});

test('la lista de luciérnagas capturadas se reinicia al cambiar de día', () => {
    const state = newState();
    const [firefly] = rules.FIREFLY_LOCATIONS;
    state.location = 'meadow';
    state.hour = 20;
    state.weather = 'sunny';
    state.player = { x: firefly.x - 16, y: firefly.y - 24 };
    assert.equal(rules.captureFirefly(state, firefly.id).ok, true);

    state.hour = 23.5;
    rules.advanceHours(state, 0.5, cropsById, evolutions, () => 0.99);

    assert.equal(state.day, 2);
    assert.deepEqual(state.capturedFireflies, { day: 2, ids: [] });
    assert.equal(state.inventory[rules.FIREFLY_ITEM.id], 1);
});

test('el teatro ambulante vuelve en fechas fijas y adapta la escena a los hitos conocidos', () => {
    const state = rules.createInitialState(catalog.crops);
    assert.equal(rules.getTravelingTheaterVisit(state), null);

    state.day = 5;
    const firstVisit = rules.getTravelingTheaterVisit(state);
    assert.equal(firstVisit.day, 5);
    assert.equal(firstVisit.sceneId, 'inicio');
    assert.equal(firstVisit.lines.length > 0, true);

    state.day = 12;
    state.greenhouseBuilt = true;
    assert.equal(rules.getTravelingTheaterVisit(state).sceneId, 'invernadero');

    state.day = 19;
    state.riverRestorationRewarded = true;
    assert.equal(rules.getTravelingTheaterVisit(state).sceneId, 'ribera');

    state.day = 33;
    assert.equal(rules.getTravelingTheaterVisit(state).day, 33);
    assert.equal(rules.getTravelingTheaterVisit(state).sceneId, 'ribera');
});

test('ver la función del teatro paga una vez y permite volver a consultar el guion', () => {
    const state = rules.createInitialState(catalog.crops);
    state.location = 'market-quarter';
    state.day = 5;
    const startingCoins = state.coins;

    const firstView = rules.attendTravelingTheater(state);
    assert.equal(firstView.ok, true);
    assert.equal(firstView.code, 'watched');
    assert.equal(firstView.reward, rules.THEATER_ATTENDANCE_REWARD);
    assert.deepEqual(state.watchedTheaterShows, [5]);
    assert.equal(state.coins, startingCoins + rules.THEATER_ATTENDANCE_REWARD);

    const repeatedView = rules.attendTravelingTheater(state);
    assert.equal(repeatedView.ok, true);
    assert.equal(repeatedView.code, 'already-watched');
    assert.equal(repeatedView.reward, 0);
    assert.equal(repeatedView.visit.watched, true);
    assert.deepEqual(state.watchedTheaterShows, [5]);
    assert.equal(state.coins, startingCoins + rules.THEATER_ATTENDANCE_REWARD);
});

test('el teatro no se puede ver fuera del Mercado ni en un día sin función', () => {
    const state = rules.createInitialState(catalog.crops);
    state.day = 5;
    assert.equal(rules.attendTravelingTheater(state).code, 'wrong-location');

    state.location = 'market-quarter';
    state.day = 6;
    assert.equal(rules.attendTravelingTheater(state).code, 'no-performance');
    assert.deepEqual(state.watchedTheaterShows, []);
});

test('las funciones vistas del teatro se guardan y descartan fechas duplicadas o inválidas', () => {
    const legacy = rules.normalizeState({ version: 1, day: 12 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.watchedTheaterShows, []);

    const restored = rules.normalizeState({
        version: 1,
        day: 12,
        watchedTheaterShows: [5, 5, 12, 11, 13, 35, -1, '5']
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.watchedTheaterShows, [5, 12]);
    assert.equal(rules.getTravelingTheaterVisit(restored).watched, true);
});

test('el cuaderno conserva el guion visto aunque cambie el progreso y se restaure la partida', () => {
    const state = rules.createInitialState(catalog.crops);
    state.location = 'market-quarter';
    state.day = 5;
    const startingCoins = state.coins;
    const performance = rules.attendTravelingTheater(state);

    assert.equal(performance.ok, true);
    assert.deepEqual(rules.getTravelingTheaterJournal(state), [{
        id: 'teatro-5',
        day: 5,
        calendarDay: 5,
        sceneId: 'inicio',
        title: 'La granja en escena',
        lines: performance.visit.lines
    }]);

    state.day = 12;
    state.greenhouseBuilt = true;
    const dayBeforeConsultation = state.day;
    const coinsBeforeConsultation = state.coins;
    const journal = rules.getTravelingTheaterJournal(state);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.equal(state.coins, startingCoins + rules.THEATER_ATTENDANCE_REWARD);
    assert.equal(state.day, dayBeforeConsultation);
    assert.equal(state.coins, coinsBeforeConsultation);
    assert.deepEqual(journal[0].lines, performance.visit.lines);
    assert.deepEqual(rules.getTravelingTheaterJournal(restored), journal);
});

test('el cuaderno normaliza guiones sin asistencia, fechas repetidas y contenido corrupto', () => {
    const restored = rules.normalizeState({
        version: 1,
        day: 19,
        watchedTheaterShows: [5, 12, 12, 19, 6, 20],
        theaterJournal: [
            {
                day: 12,
                sceneId: 'invernadero',
                title: 'Un techo para las semillas',
                lines: [{ speaker: 'Alcalde', text: 'Una función archivada.' }]
            },
            {
                day: 5,
                sceneId: 'inicio',
                title: 'La granja en escena',
                lines: [{ speaker: 'Narradora', text: 'La primera historia.' }]
            },
            {
                day: 12,
                sceneId: 'inicio',
                title: 'Duplicada',
                lines: [{ speaker: 'Narradora', text: 'No debe repetirse.' }]
            },
            {
                day: 19,
                sceneId: 'escena-inventada',
                title: 'No vista',
                lines: [{ speaker: 'Narradora', text: 'No debe aparecer.' }]
            },
            {
                day: 5,
                sceneId: 'inicio',
                title: 'Guion roto',
                lines: [{ speaker: '', text: 'Sin intérprete.' }]
            }
        ]
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.watchedTheaterShows, [5, 12, 19]);
    assert.deepEqual(rules.getTravelingTheaterJournal(restored).map((entry) => [entry.day, entry.title]), [
        [5, 'La granja en escena'],
        [12, 'Un techo para las semillas']
    ]);
    assert.deepEqual(rules.getTravelingTheaterJournal(null), []);
    const legacy = rules.normalizeState({ version: 1, day: 12, watchedTheaterShows: [5] },
        catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getTravelingTheaterJournal(legacy), []);
});

test('el libro de cuentas agrupa los movimientos por día sin alterar el saldo', () => {
    const state = newState();
    state.day = 3;

    assert.equal(rules.recordCoinChange(state, 18, 'Venta de productos'), true);
    assert.equal(rules.recordCoinChange(state, -7, 'Compra de semillas'), true);
    state.day = 4;
    assert.equal(rules.recordCoinChange(state, 5, 'Recompensa de encargo'), true);
    const coins = state.coins;

    assert.deepEqual(rules.getFarmLedger(state), [
        {
            day: 4,
            income: 5,
            expenses: 0,
            net: 5,
            entries: [{ day: 4, type: 'ingreso', amount: 5, reason: 'Recompensa de encargo' }]
        },
        {
            day: 3,
            income: 18,
            expenses: 7,
            net: 11,
            entries: [
                { day: 3, type: 'ingreso', amount: 18, reason: 'Venta de productos' },
                { day: 3, type: 'gasto', amount: 7, reason: 'Compra de semillas' }
            ]
        }
    ]);
    assert.equal(state.coins, coins);
});

test('el CSV del libro conserva cada movimiento, los encabezados españoles y el saldo', () => {
    const state = newState();
    state.day = 3;
    rules.recordCoinChange(state, 18, 'Venta de productos');
    rules.recordCoinChange(state, -7, 'Compra de semillas');
    state.day = 4;
    rules.recordCoinChange(state, 5, 'Recompensa de encargo');
    const snapshot = structuredClone(state);

    assert.equal(rules.exportFarmLedgerCsv(state), '\uFEFF"Día","Tipo","Importe (monedas)","Motivo"\r\n' +
        '"3","ingreso","18","Venta de productos"\r\n' +
        '"3","gasto","7","Compra de semillas"\r\n' +
        '"4","ingreso","5","Recompensa de encargo"');
    assert.deepEqual(state, snapshot);
});

test('el CSV del libro escapa delimitadores y comillas del motivo', () => {
    const state = newState();
    state.day = 2;
    rules.recordCoinChange(state, 9, 'Venta, "especial" de café');

    assert.equal(rules.exportFarmLedgerCsv(state), '\uFEFF"Día","Tipo","Importe (monedas)","Motivo"\r\n' +
        '"2","ingreso","9","Venta, ""especial"" de café"');
});

test('el CSV del libro vacío conserva los encabezados y el BOM de UTF-8', () => {
    assert.equal(rules.exportFarmLedgerCsv(newState()), '\uFEFF"Día","Tipo","Importe (monedas)","Motivo"');
});

test('el CSV del libro omite movimientos inválidos y de días futuros', () => {
    const state = newState();
    state.day = 2;
    state.farmLedger = [
        { day: 1, type: 'ingreso', amount: 4, reason: 'Venta válida' },
        { day: 3, type: 'gasto', amount: 2, reason: 'Día futuro' },
        { day: 2, type: 'otro', amount: 2, reason: 'Tipo inválido' },
        { day: 2, type: 'gasto', amount: 1.5, reason: 'Importe inválido' }
    ];

    assert.equal(rules.exportFarmLedgerCsv(state), '\uFEFF"Día","Tipo","Importe (monedas)","Motivo"\r\n' +
        '"1","ingreso","4","Venta válida"');
});

test('las compras y ventas anotan cada cambio de monedas una sola vez', () => {
    const state = newState();
    const crop = cropsById.lechuga;
    state.coins = 100;

    const purchase = rules.buySeed(state, crop, 2);
    assert.equal(purchase.ok, true);
    assert.deepEqual(state.farmLedger, [{
        day: state.day,
        type: 'gasto',
        amount: purchase.cost,
        reason: 'Compra de semillas en la tienda'
    }]);

    state.inventory[crop.product.id] = 2;
    state.cropQualityInventory[crop.product.id] = { normal: 2, buena: 0, excepcional: 0 };
    const sale = rules.sellProduce(state, catalog.crops);
    assert.equal(sale.total > 0, true);
    assert.deepEqual(state.farmLedger[1], {
        day: state.day,
        type: 'ingreso',
        amount: sale.total,
        reason: 'Venta de productos de la mochila'
    });
    assert.equal(rules.sellProduce(state, catalog.crops).total, 0);
    assert.equal(state.farmLedger.length, 2);
});

test('el libro persiste al normalizar y los guardados antiguos o corruptos se sanean', () => {
    const state = newState();
    state.day = 5;
    rules.recordCoinChange(state, 12, 'Venta de cosecha');
    rules.recordCoinChange(state, -3, 'Construcción');

    const restored = rules.normalizeState(structuredClone(state), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.farmLedger, state.farmLedger);
    assert.deepEqual(rules.normalizeState({ version: 1, day: 9, coins: 40 }, catalog.crops, evolutions, dialogues)
        .farmLedger, []);

    const corrupted = rules.normalizeState({
        version: 1,
        day: 2,
        farmLedger: [
            { day: 1, type: 'ingreso', amount: 8, reason: 'Venta' },
            { day: 3, type: 'gasto', amount: 2, reason: 'Día futuro' },
            { day: 2, type: 'otro', amount: 2, reason: 'Tipo inválido' },
            { day: 2, type: 'gasto', amount: -1, reason: 'Cantidad inválida' },
            { day: 2, type: 'gasto', amount: 2, reason: '   ' }
        ]
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupted.farmLedger, [{ day: 1, type: 'ingreso', amount: 8, reason: 'Venta' }]);
});

test('un movimiento inválido no cambia las monedas ni crea entradas', () => {
    const state = newState();
    const coins = state.coins;

    assert.equal(rules.recordCoinChange(state, 0, 'Sin cambio'), false);
    assert.equal(rules.recordCoinChange(state, 1.5, 'Importe fraccionario'), false);
    assert.equal(rules.recordCoinChange(state, -coins - 1, 'Gasto sin fondos'), false);
    assert.equal(rules.recordCoinChange(state, 5, ''), false);
    assert.equal(state.coins, coins);
    assert.deepEqual(state.farmLedger, []);
});

test('las mariposas aparecen de forma reproducible según estación, hora y flor madura cercana', () => {
    const seasonDays = { primavera: 1, verano: 8, otono: 15, invierno: 22 };

    for (const [index, butterfly] of rules.BUTTERFLY_SPECIES.entries()) {
        const state = newState();
        state.location = 'meadow';
        state.day = seasonDays[butterfly.season];
        state.hour = butterfly.fromHour;
        const plotIndex = 12 + index;
        state.plots[plotIndex] = { ...state.plots[plotIndex], cropId: butterfly.flowerCropId, growthHours: 100 };

        const getVisibleIds = () => rules.getVisibleButterflies(state).map((item) => item.id);
        assert.equal(getVisibleIds().includes(butterfly.id), true);
        assert.deepEqual(getVisibleIds(), getVisibleIds());

        state.hour = butterfly.untilHour;
        assert.equal(getVisibleIds().includes(butterfly.id), false);
        state.hour = butterfly.fromHour;
        state.day = seasonDays[butterfly.season === 'primavera' ? 'verano' : 'primavera'];
        assert.equal(getVisibleIds().includes(butterfly.id), false);
        state.day = seasonDays[butterfly.season];
        state.plots[plotIndex].cropId = 'lechuga';
        assert.equal(getVisibleIds().includes(butterfly.id), false);
        state.plots[plotIndex].cropId = butterfly.flowerCropId;
        state.plots[plotIndex].growthHours = 0;
        assert.equal(getVisibleIds().includes(butterfly.id), false);
    }
});

test('una flor madura lejana o situada en otra zona no atrae mariposas', () => {
    const butterfly = rules.BUTTERFLY_SPECIES[0];
    const state = newState();
    state.location = 'meadow';
    state.day = 1;
    state.hour = butterfly.fromHour;
    state.plots[19] = { ...state.plots[19], cropId: butterfly.flowerCropId, growthHours: 100 };

    assert.deepEqual(rules.getVisibleButterflies(state), []);
    state.plots[12] = { ...state.plots[12], cropId: butterfly.flowerCropId, growthHours: 100 };
    assert.deepEqual(rules.getVisibleButterflies(state).map((item) => item.id), [butterfly.id]);

    state.location = 'farm';
    assert.deepEqual(rules.getVisibleButterflies(state), []);
});

test('observar mariposas registra una especie una sola vez y la guía conserva pistas pendientes', () => {
    const butterfly = rules.BUTTERFLY_SPECIES[0];
    const state = newState();
    state.location = 'meadow';
    state.day = 1;
    state.hour = butterfly.fromHour;
    state.plots[12] = { ...state.plots[12], cropId: butterfly.flowerCropId, growthHours: 100 };

    assert.equal(rules.observeButterfly(state, 'mariposa-inexistente').code, 'invalid-butterfly');
    assert.equal(rules.observeButterfly(state, butterfly.id).ok, true);
    assert.equal(rules.observeButterfly(state, butterfly.id).code, 'already-observed');
    assert.deepEqual(state.discoveredButterflies, [butterfly.id]);

    const guide = rules.getButterflyGuide(state);
    const discovered = guide.find((entry) => entry.id === butterfly.id);
    const pending = guide.find((entry) => entry.id !== butterfly.id);
    assert.equal(discovered.discovered, true);
    assert.equal(discovered.name, butterfly.name);
    assert.equal(pending.discovered, false);
    assert.equal(pending.name, '???');
    assert.equal(typeof pending.hint, 'string');
});

test('los avistamientos de mariposas sobreviven al guardado y se sanea el progreso antiguo o corrupto', () => {
    const state = newState();
    const butterflyId = rules.BUTTERFLY_SPECIES[0].id;
    state.discoveredButterflies = [butterflyId, butterflyId, 'mariposa-inexistente'];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredButterflies, [butterflyId]);

    const legacy = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.discoveredButterflies, []);
});

test('las huellas nocturnas aparecen de forma reproducible por zona, hora y clima', () => {
    for (const species of rules.NOCTURNAL_TRACK_SPECIES) {
        const state = newState();
        state.location = species.location;
        state.hour = species.fromHour;
        state.day = [1, 2, 3].find((day) => rules.getLocalWeather(day, species.location) === species.weather);

        assert.deepEqual(rules.getVisibleNocturnalTracks(state).map((track) => track.id), [species.id]);
        state.hour = species.untilHour;
        assert.equal(rules.getVisibleNocturnalTracks(state).some((track) => track.id === species.id), false);
        state.hour = species.fromHour;
        state.day = [1, 2, 3].find((day) => rules.getLocalWeather(day, species.location) !== species.weather);
        assert.equal(rules.getVisibleNocturnalTracks(state).some((track) => track.id === species.id), false);
        state.day = [1, 2, 3].find((day) => rules.getLocalWeather(day, species.location) === species.weather);
        state.location = species.location === 'forest' ? 'farm' : 'forest';
        assert.equal(rules.getVisibleNocturnalTracks(state).some((track) => track.id === species.id), false);
    }

    assert.deepEqual(rules.getVisibleNocturnalTracks({ location: 'house', hour: 21, weather: 'sunny' }), []);
    assert.deepEqual(rules.getVisibleNocturnalTracks({ location: 'meadow', hour: 24, weather: 'rainy' }), []);
});

test('examinar huellas registra cada especie una sola vez y la guía conserva pistas pendientes', () => {
    const species = rules.NOCTURNAL_TRACK_SPECIES[0];
    const state = newState();
    state.location = species.location;
    state.hour = species.fromHour;

    assert.equal(rules.examineNocturnalTrack(state, 'fauna-inexistente').code, 'invalid-species');
    assert.equal(rules.examineNocturnalTrack(state, species.id).ok, true);
    assert.equal(rules.examineNocturnalTrack(state, species.id).code, 'already-examined');
    assert.deepEqual(state.discoveredNocturnalFauna, [species.id]);

    const guide = rules.getNocturnalFaunaGuide(state);
    const known = guide.find((entry) => entry.id === species.id);
    const pending = guide.find((entry) => entry.id !== species.id);
    assert.equal(known.discovered, true);
    assert.equal(known.name, species.name);
    assert.equal(pending.discovered, false);
    assert.equal(pending.name, '???');
    assert.equal(typeof pending.hint, 'string');

    state.day = 2;
    assert.equal(rules.examineNocturnalTrack(state, species.id).code, 'not-available');
});

test('el registro de huellas nocturnas persiste y sanea guardados antiguos o corruptos', () => {
    const speciesId = rules.NOCTURNAL_TRACK_SPECIES[0].id;
    const state = newState();
    state.discoveredNocturnalFauna = [speciesId, speciesId, 'fauna-inexistente'];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.discoveredNocturnalFauna, [speciesId]);

    const legacy = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(legacy.discoveredNocturnalFauna, []);
});

test('las estadísticas empiezan en cero y consultarlas no altera la partida', () => {
    const state = newState();
    const originalStatistics = structuredClone(state.farmStatistics);

    assert.deepEqual(rules.getFarmStatistics(state), [
        { id: 'harvests', label: 'Cosechas recogidas', total: 0, record: 0 },
        { id: 'fishCaught', label: 'Peces capturados', total: 0, record: 0 },
        { id: 'mineralsMined', label: 'Minerales extraídos', total: 0, record: 0 },
        { id: 'dishesCooked', label: 'Platos cocinados', total: 0, record: 0 },
        { id: 'coinsEarned', label: 'Monedas ganadas', total: 0, record: 0 }
    ]);
    rules.getFarmStatistics(state);
    assert.deepEqual(state.farmStatistics, originalStatistics);
});

test('las estadísticas cuentan una vez las cosechas, peces, minerales y platos exitosos', () => {
    const state = newState();
    const lettuce = cropsById.lechuga;
    const tomato = cropsById.tomate;

    assert.equal(rules.harvestPlot(state, 0, cropsById).code, 'empty');
    assert.equal(rules.catchFish(state).code, 'not-at-water');

    state.plots[0] = { cropId: lettuce.id, growthHours: lettuce.growth.hours, wateredDay: -1 };
    const lettuceHarvest = rules.harvestPlot(state, 0, cropsById);
    state.plots[1] = { cropId: tomato.id, growthHours: tomato.growth.hours, wateredDay: -1 };
    const tomatoHarvest = rules.harvestPlot(state, 1, cropsById);
    assert.equal(lettuceHarvest.ok, true);
    assert.equal(tomatoHarvest.ok, true);
    assert.equal(rules.harvestPlot(state, 0, cropsById).ok, false);

    state.location = 'meadow';
    state.player = { x: rules.FISHING_SPOT.x - 30, y: rules.FISHING_SPOT.y - 24 };
    assert.equal(rules.catchFish(state).ok, true);
    assert.equal(rules.catchFish(state).ok, true);

    const vein = rules.MINERAL_VEIN_DEFINITIONS[0];
    state.player = { x: vein.x - 16, y: vein.y - 24 };
    assert.equal(rules.mineMineral(state, vein.id).ok, true);
    assert.equal(rules.mineMineral(state, vein.id).code, 'not-ready');

    state.location = 'house';
    state.farmSpecializationId = 'agricultura_artesanal';
    const recipe = rules.COOKING_RECIPES[0];
    state.discoveredCookingRecipes = [...new Set([...state.discoveredCookingRecipes, recipe.id])];
    for (const [itemId, quantity] of Object.entries(recipe.ingredients)) {
        state.inventory[itemId] = (state.inventory[itemId] || 0) + quantity;
    }
    const cooked = rules.cookRecipe(state, recipe.id);
    assert.equal(cooked.ok, true);
    assert.equal(cooked.quantity, 2);
    for (const itemId of Object.keys(recipe.ingredients)) {
        state.inventory[itemId] = 0;
    }
    assert.equal(rules.cookRecipe(state, recipe.id).code, 'not-enough-ingredients');

    const statistics = Object.fromEntries(rules.getFarmStatistics(state).map((item) => [item.id, item]));
    assert.equal(statistics.harvests.total, lettuceHarvest.quantity + tomatoHarvest.quantity);
    assert.equal(statistics.harvests.record, Math.max(lettuceHarvest.quantity, tomatoHarvest.quantity));
    assert.deepEqual(statistics.fishCaught, {
        id: 'fishCaught', label: 'Peces capturados', total: 2, record: 1
    });
    assert.deepEqual(statistics.mineralsMined, {
        id: 'mineralsMined', label: 'Minerales extraídos', total: 1, record: 1
    });
    assert.deepEqual(statistics.dishesCooked, {
        id: 'dishesCooked', label: 'Platos cocinados', total: 2, record: 2
    });
});

test('las monedas ganadas suman ingresos confirmados y guardan el mayor ingreso individual', () => {
    const state = newState();
    state.inventory.lechuga = 3;

    const sale = rules.sellProduce(state, catalog.crops);
    const afterSale = rules.getFarmStatistics(state).find((item) => item.id === 'coinsEarned');
    assert.ok(sale.total > 0);
    assert.equal(afterSale.total, sale.total);
    assert.equal(afterSale.record, sale.total);

    assert.equal(rules.sellProduce(state, catalog.crops).total, 0);
    assert.deepEqual(rules.getFarmStatistics(state).find((item) => item.id === 'coinsEarned'), afterSale);
});

test('las estadísticas históricas persisten y normalizan guardados antiguos o inválidos', () => {
    const state = newState();
    state.farmStatistics = {
        harvests: { total: 9, record: 4 },
        fishCaught: { total: 3, record: 2 },
        mineralsMined: { total: 5, record: 3 },
        dishesCooked: { total: 7, record: 2 },
        coinsEarned: { total: 840, record: 210 }
    };

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.farmStatistics, state.farmStatistics);

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.farmStatistics, {
        harvests: { total: 0, record: 0 },
        fishCaught: { total: 0, record: 0 },
        mineralsMined: { total: 0, record: 0 },
        dishesCooked: { total: 0, record: 0 },
        coinsEarned: { total: 0, record: 0 }
    });

    const invalid = rules.normalizeState({
        ...state,
        farmStatistics: {
            harvests: { total: -5, record: 2 },
            fishCaught: { total: 2.9, record: 50 },
            mineralsMined: 'inválido',
            dishesCooked: { total: 7, record: -2 },
            coinsEarned: { total: 300, record: 125.8 }
        }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(invalid.farmStatistics, {
        harvests: { total: 0, record: 0 },
        fishCaught: { total: 2, record: 2 },
        mineralsMined: { total: 0, record: 0 },
        dishesCooked: { total: 7, record: 0 },
        coinsEarned: { total: 300, record: 125 }
    });
});

test('las rutas de montaña declaran duración y provisiones, y se desbloquean en orden', () => {
    const routes = rules.MOUNTAIN_EXPEDITION_ROUTES;

    assert.equal(routes.length, 3);
    assert.ok(routes.every((route) => route.durationDays > 1 && route.supplies.length > 0));
    assert.ok(routes.every((route) => route.events.length === route.durationDays));
    const state = newState();
    assert.deepEqual(rules.getMountainExpeditionProgress(state).routes.map((route) => route.unlocked), [true, false, false]);
});

test('una expedición rechaza provisiones insuficientes y consume las necesarias al partir', () => {
    const state = newState();
    const route = rules.MOUNTAIN_EXPEDITION_ROUTES[0];
    const suppliesBefore = structuredClone(state.inventory);

    assert.equal(rules.startMountainExpedition(state, route.id).code, 'not-enough-supplies');
    assert.deepEqual(state.inventory, suppliesBefore);
    assert.equal(rules.startMountainExpedition(state, rules.MOUNTAIN_EXPEDITION_ROUTES[1].id).code, 'route-locked');

    for (const supply of route.supplies) {
        state.inventory[supply.itemId] = supply.quantity;
    }
    assert.equal(rules.startMountainExpedition(state, route.id).ok, true);
    assert.equal(state.mountainExpedition.active.routeId, route.id);
    assert.ok(route.supplies.every((supply) => state.inventory[supply.itemId] === 0));
    assert.equal(rules.startMountainExpedition(state, route.id).code, 'expedition-active');
});

test('la decisión diaria de la expedición persiste y entrega su hallazgo una sola vez', () => {
    const state = newState();
    const route = rules.MOUNTAIN_EXPEDITION_ROUTES[0];
    for (const supply of route.supplies) {
        state.inventory[supply.itemId] = supply.quantity;
    }
    assert.equal(rules.startMountainExpedition(state, route.id).ok, true);

    rules.advanceMountainExpeditionDay(state);
    const event = rules.getMountainExpeditionProgress(state).active.event;
    assert.ok(event);
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getMountainExpeditionProgress(restored).active.event, event);

    const choice = event.choices[0];
    assert.equal(rules.resolveMountainExpeditionChoice(restored, choice.id).ok, true);
    assert.equal(restored.inventory[choice.rewardItemId], 1);
    assert.equal(rules.resolveMountainExpeditionChoice(restored, choice.id).code, 'no-pending-choice');
    assert.equal(restored.inventory[choice.rewardItemId], 1);
});

test('completar la ruta registra el descubrimiento y desbloquea la siguiente sin duplicar recompensas', () => {
    const state = newState();
    const route = rules.MOUNTAIN_EXPEDITION_ROUTES[0];
    for (const supply of route.supplies) {
        state.inventory[supply.itemId] = supply.quantity;
    }
    assert.equal(rules.startMountainExpedition(state, route.id).ok, true);

    let result;
    for (let day = 0; day < route.durationDays; day += 1) {
        rules.advanceMountainExpeditionDay(state);
        const event = rules.getMountainExpeditionProgress(state).active.event;
        result = rules.resolveMountainExpeditionChoice(state, event.choices[0].id);
    }

    assert.equal(result.code, 'expedition-completed');
    assert.deepEqual(state.mountainExpedition.completedRouteIds, [route.id]);
    assert.deepEqual(state.mountainExpedition.discoveredFindings, [route.finding.id]);
    assert.deepEqual(rules.getMountainExpeditionProgress(state).routes.map((item) => item.unlocked), [false, true, false]);
    assert.equal(rules.startMountainExpedition(state, route.id).code, 'route-completed');
    assert.deepEqual(rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues)
        .mountainExpedition, state.mountainExpedition);
});

test('el guardado de expediciones antiguas o corruptas se sanea', () => {
    const oldSave = rules.normalizeState({ version: 1, day: 4 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.mountainExpedition, {
        completedRouteIds: [],
        discoveredFindings: [],
        active: null,
        history: []
    });

    const corruptSave = rules.normalizeState({
        version: 1,
        day: 4,
        mountainExpedition: {
            completedRouteIds: ['ruta-inexistente', rules.MOUNTAIN_EXPEDITION_ROUTES[1].id],
            discoveredFindings: ['hallazgo-inexistente'],
            active: { routeId: 'ruta-inexistente', daysTravelled: 999, pendingEventId: 'evento-falso' },
            history: [{ routeId: 'ruta-inexistente', day: -3 }]
        }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corruptSave.mountainExpedition, {
        completedRouteIds: [],
        discoveredFindings: [],
        active: null,
        history: []
    });
});

test('el amanecer presenta un suceso reproducible y no permite dormir antes de decidir', () => {
    const state = newState();
    const route = rules.MOUNTAIN_EXPEDITION_ROUTES[0];
    for (const supply of route.supplies) {
        state.inventory[supply.itemId] = supply.quantity;
    }
    assert.equal(rules.startMountainExpedition(state, route.id).ok, true);
    state.hour = 22;

    const firstNight = rules.sleep(state, cropsById, evolutions, () => 0.99);
    assert.equal(firstNight.ok, true);
    assert.ok(firstNight.events.some((event) => event.type === 'mountain-expedition-event'));
    const activeEvent = rules.getMountainExpeditionProgress(state).active.event;
    assert.equal(activeEvent.id, route.events[0].id);
    assert.equal(rules.advanceMountainExpeditionDay(state).code, 'choice-pending');

    const unchangedState = structuredClone(state);
    assert.equal(rules.sleep(state, cropsById, evolutions, () => 0.99).code, 'expedition-choice-pending');
    assert.deepEqual(state, unchangedState);
});

test('el cuidado individual de gallinas y cabras aumenta la afinidad una vez al día', () => {
    const state = newState();
    state.coins = 200;
    state.player = { x: rules.CHICKEN_COOP_SITE.x - 16, y: rules.CHICKEN_COOP_SITE.y - 24 };
    assert.equal(rules.buildChickenCoop(state).ok, true);
    const [firstChicken, secondChicken] = state.chickenCoop.animals;

    assert.equal(rules.petFarmAnimal(state, 'chicken', firstChicken.id).affinity, 1);
    assert.equal(rules.petFarmAnimal(state, 'chicken', firstChicken.id).code, 'already-petted');
    assert.equal(rules.petFarmAnimal(state, 'chicken', secondChicken.id).affinity, 1);
    state.inventory.maiz = 2;
    assert.equal(rules.feedChickenCoop(state, 1, firstChicken.id).affinity, 2);
    assert.equal(rules.feedChickenCoop(state, 1, firstChicken.id).code, 'already-fed');
    assert.equal(rules.feedChickenCoop(state, 1, secondChicken.id).affinity, 2);
    assert.equal(firstChicken.affinity, 2);
    assert.equal(secondChicken.affinity, 2);

    const goatState = newState();
    placeAtGoatStable(goatState);
    goatState.coins = rules.GOAT_STABLE_DEFINITION.cost;
    provideGoatStableMaterials(goatState);
    assert.equal(rules.buildGoatStable(goatState).ok, true);
    const [firstGoat, secondGoat] = goatState.goatStable.animals;
    assert.equal(rules.petFarmAnimal(goatState, 'goat', firstGoat.id).affinity, 1);
    assert.equal(firstGoat.affinity, 1);
    assert.equal(secondGoat.affinity, 0);
    goatState.inventory.zanahoria = 1;
    assert.equal(rules.feedGoatStable(goatState, 1, secondGoat.id).affinity, 1);
    assert.equal(rules.feedGoatStable(goatState, 1, secondGoat.id).code, 'already-fed');
    firstGoat.affinity = rules.ANIMAL_AFFINITY_REWARD_THRESHOLDS[0] - 1;
    goatState.day += 1;
    const goatReward = rules.petFarmAnimal(goatState, 'goat', firstGoat.id);
    assert.equal(goatReward.reward.id, 'queso_cabra');
    assert.equal(goatState.inventory.queso_cabra, 1);
});

test('los premios de afinidad son únicos por umbral y sobreviven al guardar y cargar', () => {
    const state = newState();
    state.coins = 200;
    state.player = { x: rules.CHICKEN_COOP_SITE.x - 16, y: rules.CHICKEN_COOP_SITE.y - 24 };
    assert.equal(rules.buildChickenCoop(state).ok, true);
    const chicken = state.chickenCoop.animals[0];
    chicken.affinity = rules.ANIMAL_AFFINITY_REWARD_THRESHOLDS[0] - 1;

    const firstReward = rules.petFarmAnimal(state, 'chicken', chicken.id);
    assert.equal(firstReward.reward.id, 'pluma_dorada');
    assert.equal(state.inventory.pluma_dorada, 1);
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(rules.petFarmAnimal(restored, 'chicken', chicken.id).code, 'already-petted');
    assert.equal(restored.inventory.pluma_dorada, 1);

    let result;
    for (let affinity = firstReward.affinity + 1; affinity <= rules.ANIMAL_AFFINITY_MAX; affinity += 1) {
        restored.day += 1;
        result = rules.petFarmAnimal(restored, 'chicken', chicken.id);
        assert.equal(result.affinity, affinity);
    }
    assert.equal(result.reward.id, 'huevo_dorado');
    assert.equal(restored.inventory.huevo_dorado, 1);
    const reloaded = rules.normalizeState(JSON.parse(JSON.stringify(restored)), catalog.crops, evolutions, dialogues);
    assert.equal(reloaded.inventory.pluma_dorada, 1);
    assert.equal(reloaded.inventory.huevo_dorado, 1);
    assert.equal(reloaded.chickenCoop.animals[0].affinity, rules.ANIMAL_AFFINITY_MAX);
});

test('la afinidad individual se normaliza al cargar guardados antiguos o dañados', () => {
    const oldSave = rules.normalizeState({
        version: 1,
        day: 4,
        chickenCoop: { built: true, chickens: 2 },
        goatStable: { built: true, goats: 2 }
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(oldSave.chickenCoop.animals.map((animal) => animal.affinity), [0, 0]);
    assert.deepEqual(oldSave.goatStable.animals.map((animal) => animal.affinity), [0, 0]);

    const corruptedSave = rules.normalizeState({
        version: 1,
        day: 4,
        goatStable: {
            built: true,
            goats: 2,
            animals: [
                { id: 'cabrita-falsa', affinity: 99, lastPetDay: 8, rewardsClaimed: [3, 99] },
                { id: 'duplicada', affinity: -4, lastFeedDay: -1, rewardsClaimed: 'falso' },
                { id: 'extra', affinity: 6 }
            ]
        }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(corruptedSave.goatStable.animals.length, 2);
    assert.equal(corruptedSave.goatStable.animals[0].id, 'goat-1');
    assert.equal(corruptedSave.goatStable.animals[0].affinity, rules.ANIMAL_AFFINITY_MAX);
    assert.equal(corruptedSave.goatStable.animals[0].lastPetDay, null);
    assert.deepEqual(corruptedSave.goatStable.animals[0].rewardsClaimed, [3, 6]);
    assert.equal(corruptedSave.goatStable.animals[1].affinity, 0);
    assert.equal(corruptedSave.goatStable.animals[1].lastFeedDay, null);
    assert.deepEqual(corruptedSave.goatStable.animals[1].rewardsClaimed, []);
});

function stateAtFruitNursery() {
    const state = newState();
    state.location = 'farm';
    state.player = {
        x: rules.FARM_FRUIT_NURSERY_SITE.centerX - 16,
        y: rules.FARM_FRUIT_NURSERY_SITE.centerY - 24
    };
    return state;
}

test('el vivero muestra su coste, exige recursos completos y conserva la construcción', () => {
    const state = stateAtFruitNursery();
    const progress = rules.getFruitNurseryProgress(state);
    assert.equal(progress.built, false);
    assert.equal(progress.cost, rules.FRUIT_NURSERY_DEFINITION.cost);
    assert.ok(progress.materials.length > 0);

    state.coins = progress.cost;
    state.inventory.barro = progress.materials.find((item) => item.itemId === 'barro').quantity;
    state.inventory.hierba_aromatica = 0;
    const coinsBefore = state.coins;
    const mudBefore = state.inventory.barro;
    assert.equal(rules.buildFruitNursery(state).code, 'not-enough-materials');
    assert.equal(state.coins, coinsBefore);
    assert.equal(state.inventory.barro, mudBefore);

    state.inventory.hierba_aromatica = progress.materials.find((item) => item.itemId === 'hierba_aromatica').quantity;
    state.coins = progress.cost - 1;
    assert.equal(rules.buildFruitNursery(state).code, 'not-enough-coins');
    assert.equal(state.coins, progress.cost - 1);
    assert.equal(state.inventory.barro, mudBefore);
    state.coins = progress.cost;
    const built = rules.buildFruitNursery(state);
    assert.equal(built.ok, true);
    assert.equal(state.fruitNurseryBuilt, true);
    assert.equal(state.coins, coinsBefore - progress.cost);
    assert.equal(rules.buildFruitNursery(state).code, 'already-built');

    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(rules.getFruitNurseryProgress(restored).built, true);
    assert.equal(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).fruitNurseryBuilt, false);
});

test('el vivero solo se construye en la granja y junto a su emplazamiento', () => {
    const state = stateAtFruitNursery();
    state.location = 'village';
    assert.equal(rules.buildFruitNursery(state).code, 'wrong-location');
    state.location = 'farm';
    state.player.x = 0;
    state.player.y = 0;
    assert.equal(rules.buildFruitNursery(state).code, 'too-far');
    assert.equal(state.fruitNurseryBuilt, false);
});

test('el catálogo del vivero solo habilita frutales descubiertos y consultar no consume recursos', () => {
    const state = stateAtFruitNursery();
    state.fruitNurseryBuilt = true;
    state.discoveredCrops = ['manzano'];
    state.inventory.manzana = 2;
    state.inventory.hierba_aromatica = 0;
    const before = structuredClone(state);

    const catalogEntries = rules.getFruitNurseryCatalog(state).entries;
    assert.equal(catalogEntries.length, rules.FRUIT_TREE_DEFINITIONS.length);
    assert.equal(catalogEntries.find((item) => item.id === 'manzano').discovered, true);
    assert.equal(catalogEntries.find((item) => item.id === 'manzano').canReproduce, false);
    assert.equal(catalogEntries.find((item) => item.id === 'peral').discovered, false);
    assert.equal(catalogEntries.find((item) => item.id === 'peral').canReproduce, false);
    assert.deepEqual(state, before);
});

test('el vivero rechaza variedades desconocidas o materiales insuficientes sin consumir y no duplica plantones', () => {
    const state = stateAtFruitNursery();
    state.fruitNurseryBuilt = true;
    state.discoveredCrops = ['manzano'];
    state.inventory.manzana = 1;
    state.inventory.hierba_aromatica = 0;
    assert.equal(rules.reproduceFruitSapling(state, 'peral').code, 'not-discovered');
    assert.equal(rules.reproduceFruitSapling(state, 'manzano').code, 'not-enough-materials');
    assert.equal(state.inventory.manzana, 1);
    assert.equal(state.inventory.hierba_aromatica, 0);

    state.inventory.manzana = rules.FRUIT_NURSERY_REPRODUCTION_COST.fruitQuantity;
    state.inventory.hierba_aromatica = rules.FRUIT_NURSERY_REPRODUCTION_COST.herbQuantity;
    const reproduced = rules.reproduceFruitSapling(state, 'manzano');
    assert.equal(reproduced.ok, true);
    assert.equal(state.inventory.manzana, 0);
    assert.equal(state.inventory.hierba_aromatica, 0);
    assert.equal(state.inventory.semilla_manzano, 1);
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);
    assert.equal(restored.fruitNurseryBuilt, true);
    assert.equal(restored.inventory.semilla_manzano, 1);
    assert.equal(rules.reproduceFruitSapling(state, 'manzano').code, 'already-has-sapling');
    assert.equal(state.inventory.semilla_manzano, 1);
});

test('las elipses de sombra generan filas simétricas y deterministas', () => {
    const rows = rules.getShadowEllipseRows(4, 2);

    assert.deepEqual(rows, [
        { y: -2, halfWidth: 0 },
        { y: -1, halfWidth: 3 },
        { y: 0, halfWidth: 4 },
        { y: 1, halfWidth: 3 },
        { y: 2, halfWidth: 0 }
    ]);
    assert.deepEqual(rules.getShadowEllipseRows(4, 2), rows);
});

test('las sombras de edificios mantienen un desplazamiento fijo de seis por cuatro', () => {
    assert.deepEqual(rules.BUILDING_SHADOW_OFFSET, { x: 6, y: 4 });
});

test('la paleta del mundo contiene 32 colores únicos y cubre las estaciones', () => {
    const palette = rules.CANVAS_PALETTE;
    const colors = Object.values(palette);
    const seasonalColors = Object.values(rules.SEASON_GROUND_PALETTES).flatMap((season) => [
        ...season.tiles,
        season.highlight,
        season.shadow,
        season.accent
    ]);

    assert.equal(colors.length, 32);
    assert.equal(new Set(colors).size, 32);
    assert.ok(Object.isFrozen(palette));
    assert.ok(seasonalColors.every((color) => colors.includes(color)));
});

test('la luz por hora transiciona con suavidad y respeta el alto contraste', () => {
    assert.deepEqual(rules.getTimeLighting(6), {
        dawn: 0.12,
        sunset: 0,
        night: 0,
        vignette: 0.15
    });
    assert.equal(rules.getTimeLighting(17).sunset, 0.15);
    assert.equal(rules.getTimeLighting(22).night, 0.35);

    const dawnTransition = rules.getTimeLighting(9.5).dawn;
    const sunsetTransition = rules.getTimeLighting(20).sunset;
    const nightTransition = rules.getTimeLighting(19).night;
    assert.ok(dawnTransition > 0 && dawnTransition < 0.12);
    assert.ok(sunsetTransition > 0 && sunsetTransition < 0.15);
    assert.ok(nightTransition > 0 && nightTransition < 0.35);

    assert.deepEqual(rules.getTimeLighting(22, true), {
        dawn: 0,
        sunset: 0,
        night: 0,
        vignette: 0
    });
});

test('el terreno y los edificios mapean sus colores hex a la paleta', () => {
    const drawingRanges = [
        ['function drawGround()', 'function drawHouseInterior()'],
        ['function drawBuilding(', 'function drawFarmMonument()'],
        ['function drawBuildings()', 'function drawSprite(']
    ].map(([startMarker, endMarker]) => {
        const start = gameSource.indexOf(startMarker);
        const end = gameSource.indexOf(endMarker, start);
        assert.ok(start >= 0, `No se encontró ${startMarker}`);
        assert.ok(end > start, `No se encontró ${endMarker}`);
        return gameSource.slice(start, end);
    });
    const hexColors = drawingRanges.flatMap((source) => source.match(/#[0-9a-f]{6}\b/gi) || []);

    assert.equal(hexColors.length, 0, `Se encontraron ${hexColors.length} literales hex.`);
});

test('la dirección del jugador prioriza al granjero frente al cofre cercano', () => {
    const granjero = rules.getNpcLayout(newState().hour).find((npc) => npc.id === 'granjero');
    const target = rules.selectDirectionalInteractionTarget([
        { target: { type: 'storage-chest' }, x: rules.FARM_STORAGE_CHEST.x + 16, y: rules.FARM_STORAGE_CHEST.y + 24, range: 58 },
        { target: { type: 'npc', id: granjero.id }, x: granjero.x + 16, y: granjero.y + 24, range: 48 }
    ], 178, 168, 3);

    assert.deepEqual(target, { type: 'npc', id: 'granjero' });
});

test('desde el este, la dirección del jugador prioriza al granjero frente al buzón', () => {
    const granjero = rules.getNpcLayout(newState().hour).find((npc) => npc.id === 'granjero');
    const target = rules.selectDirectionalInteractionTarget([
        { target: { type: 'seed-mailbox' }, x: rules.FARM_MAILBOX_POSITION.centerX, y: rules.FARM_MAILBOX_POSITION.centerY, range: rules.FARM_MAILBOX_POSITION.interactionRadius },
        { target: { type: 'npc', id: granjero.id }, x: granjero.x + 16, y: granjero.y + 24, range: 48 }
    ], 210, 168, 1);

    assert.deepEqual(target, { type: 'npc', id: 'granjero' });
});

test('la pasarela norte se elige antes que el puente viejo cuando queda más cerca', () => {
    const bridge = rules.STREAM_BRIDGES.find((item) => item.id === 'pasarela_norte');
    const target = rules.selectDirectionalInteractionTarget([
        { target: { type: 'meadow-bridge' }, x: rules.MEADOW_BRIDGE_REPAIR_POSITION.x, y: rules.MEADOW_BRIDGE_REPAIR_POSITION.y, range: 48 },
        { target: { type: 'stream-bridge', id: bridge.id }, x: bridge.approachX, y: bridge.approachY, range: bridge.interactionRadius }
    ], 560, 273, 0);

    assert.deepEqual(target, { type: 'stream-bridge', id: 'pasarela_norte' });
});

test('el observatorio se elige antes que el depósito de lluvia cuando queda más cerca', () => {
    const target = rules.selectDirectionalInteractionTarget([
        { target: { type: 'rainwater-tank' }, x: rules.RAINWATER_TANK_POSITION.x + 16, y: rules.RAINWATER_TANK_POSITION.y + 24, range: 46 },
        { target: { type: 'weather-station' }, x: rules.WEATHER_STATION_POSITION.x + 16, y: rules.WEATHER_STATION_POSITION.y + 24, range: 46 }
    ], 442, 276, 0);

    assert.deepEqual(target, { type: 'weather-station' });
});

test('el selector ignora candidatos fuera de rango y conserva un desempate independiente del registro', () => {
    const candidates = [
        { target: { type: 'zeta' }, x: 90, y: 100, range: 20 },
        { target: { type: 'alfa' }, x: 90, y: 100, range: 20 },
        { target: { type: 'fuera-de-rango' }, x: 100, y: 140, range: 10 }
    ];

    assert.deepEqual(rules.selectDirectionalInteractionTarget(candidates, 100, 100, 3), { type: 'alfa' });
    assert.equal(rules.selectDirectionalInteractionTarget([candidates[2]], 100, 100, 3), null);
});

test('los seis edificios comparten la receta de tejado y detalles pixelados', () => {
    assert.deepEqual(rules.BUILDING_RENDER_METRICS, {
        roofRatio: 0.38,
        tileSpacing: 7,
        eaveOverhang: 10,
        beamWidth: 4,
        windowWidth: 16,
        windowHeight: 18,
        foundationHeight: 10
    });

    const styles = rules.BUILDING_STYLES;
    const buildingTypes = ['house', 'shop', 'chickenCoop', 'stable', 'greenhouse', 'smithy'];
    const roofColors = buildingTypes.map((type) => styles[type].roof);
    assert.ok(roofColors.every((color) => Object.values(rules.CANVAS_PALETTE).includes(color)));
    assert.equal(new Set(roofColors).size, buildingTypes.length);

    const buildingSources = [
        ['function drawBuildings()', 'function drawSprite('],
        ['function drawFarmChickenCoop()', 'function drawFarmGoatStable()'],
        ['function drawFarmGoatStable()', 'function drawSnailRaceStall()']
    ].map(([startMarker, endMarker]) => {
        const start = gameSource.indexOf(startMarker);
        const end = gameSource.indexOf(endMarker, start);
        assert.ok(start >= 0, `No se encontró ${startMarker}`);
        assert.ok(end > start, `No se encontró ${endMarker}`);
        return gameSource.slice(start, end);
    });

    for (const type of buildingTypes) {
        assert.ok(buildingSources.some((source) => source.includes(`BUILDING_STYLES.${type}`)),
            `El edificio ${type} debe utilizar su estilo en el dibujo común.`);
    }
});

test('la variación del suelo es estable y mantiene cuatro verdes, briznas y flores', () => {
    const palette = rules.CANVAS_PALETTE;
    const expectedGreens = [palette.pasto, palette.pastoClaro, palette.pastoSombra, palette.pastoProfundo];
    const tileVariations = [];

    for (let y = 0; y < 100; y += 1) {
        for (let x = 0; x < 100; x += 1) {
            const variation = rules.getGroundTileVariation(x, y, 'farm');
            assert.deepEqual(variation, rules.getGroundTileVariation(x, y, 'farm'));
            tileVariations.push(variation);
        }
    }

    assert.ok(Object.values(rules.SEASON_GROUND_PALETTES).every((season) =>
        expectedGreens.every((color) => season.tiles.includes(color))));
    assert.deepEqual(new Set(tileVariations.map((tile) => tile.variant)), new Set([0, 1, 2, 3]));
    const darkShadeRate = tileVariations.filter((tile) => tile.variant >= 2).length / tileVariations.length;
    const bladeRate = tileVariations.filter((tile) => tile.hasBlades).length / tileVariations.length;
    const flowerRate = tileVariations.filter((tile) => tile.hasFlower).length / tileVariations.length;
    assert.ok(darkShadeRate >= 0.08 && darkShadeRate <= 0.12, `Verdes oscuros: ${darkShadeRate}`);
    assert.ok(bladeRate >= 0.14 && bladeRate <= 0.16, `Briznas: ${bladeRate}`);
    assert.ok(flowerRate >= 0.02 && flowerRate <= 0.04, `Flores: ${flowerRate}`);
    assert.notDeepEqual(
        rules.getGroundTileVariation(8, 12, 'farm'),
        rules.getGroundTileVariation(8, 12, 'forest')
    );
});

test('el cuaderno registra vecinos una sola vez y muestra solo las fichas conocidas', () => {
    const state = newState();

    assert.deepEqual(rules.registerKnownNeighbor(null, 'alcalde'), { ok: false, code: 'invalid-state' });
    assert.deepEqual(rules.getNeighborNotebook(state, dialogues, catalog.crops), []);
    assert.deepEqual(rules.registerKnownNeighbor(state, 'alcalde'), { ok: true, code: 'discovered' });
    assert.deepEqual(rules.registerKnownNeighbor(state, 'alcalde'), { ok: true, code: 'already-discovered' });
    assert.deepEqual(rules.registerKnownNeighbor(state, 'fantasma'), { ok: false, code: 'invalid-npc' });
    state.knownNeighbors.push('alcalde', 'fantasma', 'guia_bosque');

    const notebook = rules.getNeighborNotebook(state, dialogues, catalog.crops);
    assert.deepEqual(notebook.map((neighbor) => neighbor.id), ['alcalde', 'guia_bosque']);
    assert.equal(notebook[0].name, 'Alcalde');
    assert.equal(notebook[0].birthdayDay, 7);
    assert.equal(notebook[0].portrait, 'personajes/retratos/alcalde.bmp');
    assert.deepEqual(notebook[0].giftReactions, []);
    assert.equal(notebook[1].name, 'Lira');
    assert.equal(notebook[1].birthdayDay, null);
    assert.equal(notebook[1].portrait, 'personajes/guia_bosque.bmp');
});

test('el diario registra una sola reacción por vecino y regalo y no mezcla partidas', () => {
    const state = newState();
    state.day = 3;

    const discovery = rules.recordGiftReaction(state, 'alcalde', 'cesta_frutal', 'liked', '¡Le encantó!', catalog.crops);
    const duplicate = rules.recordGiftReaction(state, 'alcalde', 'cesta_frutal', 'disliked', 'No le gustó.', catalog.crops);
    const diary = rules.getGiftReactionJournal(state, dialogues, catalog.crops);

    assert.deepEqual(discovery, { ok: true, code: 'discovered' });
    assert.deepEqual(duplicate, { ok: true, code: 'already-discovered' });
    assert.deepEqual(diary, [{
        id: 'alcalde',
        name: 'Alcalde',
        reactions: [{
            itemId: 'cesta_frutal',
            itemName: 'Cesta de fruta',
            reaction: 'liked',
            day: 3,
            note: '¡Le encantó!'
        }]
    }]);
    assert.deepEqual(rules.getGiftReactionJournal(newState(), dialogues, catalog.crops), []);
    const firstSlot = rules.createSaveSlot([], state);
    const secondSlot = rules.createSaveSlot(firstSlot.slots, newState());
    assert.deepEqual(secondSlot.slots.map((slot) => slot.state.giftReactions), [state.giftReactions, {}]);
    assert.deepEqual(rules.recordGiftReaction(state, 'fantasma', 'cesta_frutal', 'liked', 'Reacción', catalog.crops), {
        ok: false,
        code: 'invalid-npc'
    });
    assert.deepEqual(rules.recordGiftReaction(state, 'alcalde', 'objeto_invalido', 'liked', 'Reacción', catalog.crops), {
        ok: false,
        code: 'invalid-item'
    });
    assert.deepEqual(rules.recordGiftReaction(state, 'alcalde', 'cesta_frutal', 'neutral', 'Reacción', catalog.crops), {
        ok: false,
        code: 'invalid-reaction'
    });
});

test('el diario sanea reacciones guardadas antiguas o corruptas', () => {
    const valid = {
        version: 1,
        day: 4,
        giftReactions: {
            alcalde: {
                cesta_frutal: { reaction: 'liked', day: 3, note: '¡Le encantó!' },
                [catalog.crops[0].product.id]: { reaction: 'disliked', day: 2, note: 'No era de su gusto.' }
            },
            fantasma: { cesta_frutal: { reaction: 'liked', day: 2, note: 'No debe aparecer.' } },
            granjero: {
                objeto_invalido: { reaction: 'liked', day: 2, note: 'No debe aparecer.' },
                [catalog.crops[1].product.id]: { reaction: 'neutral', day: 2, note: 'No debe aparecer.' },
                [catalog.crops[2].product.id]: { reaction: 'liked', day: 5, note: 'Día futuro.' },
                [catalog.crops[3].product.id]: { reaction: 'liked', day: 2, note: '' }
            }
        }
    };

    const restored = rules.normalizeState(valid, catalog.crops, evolutions, dialogues);
    const legacy = rules.normalizeState({ version: 1, day: 4 }, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.giftReactions, {
        alcalde: {
            cesta_frutal: { reaction: 'liked', day: 3, note: '¡Le encantó!' },
            [catalog.crops[0].product.id]: { reaction: 'disliked', day: 2, note: 'No era de su gusto.' }
        }
    });
    assert.deepEqual(legacy.giftReactions, {});
    assert.deepEqual(legacy.knownNeighbors, []);
});

test('el diario de regalos tiene un botón y un diálogo modal accesibles', () => {
    const requiredIds = [
        'gift-reaction-journal-open',
        'gift-reaction-journal-panel',
        'gift-reaction-journal-title',
        'gift-reaction-journal-summary',
        'gift-reaction-journal-list',
        'gift-reaction-journal-close'
    ];

    for (const id of requiredIds) {
        assert.equal((htmlSource.match(new RegExp(`id="${id}"`, 'g')) || []).length, 1);
    }
    assert.match(htmlSource, /id="gift-reaction-journal-open"[^>]*aria-controls="gift-reaction-journal-panel"/);
    assert.match(htmlSource, /<dialog id="gift-reaction-journal-panel"[^>]*aria-labelledby="gift-reaction-journal-title"/);
    assert.match(htmlSource, /id="gift-reaction-journal-list"[^>]*role="list"/);
    assert.match(gameSource, /rules\.getGiftReactionJournal\(state, data\.dialogues, data\.crops\)/);
});

test('la normalización del cuaderno elimina ids inválidos y rescata vecinos de guardados antiguos', () => {
    const state = newState();
    delete state.knownNeighbors;
    state.friendship.alcalde = 2;
    state.friendshipTalkedDay.anciana = 1;
    state.friendshipGiftedDay.medica = 1;

    const normalized = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(normalized.knownNeighbors, ['alcalde', 'anciana', 'medica']);
    const corrupted = rules.normalizeState({
        ...state,
        knownNeighbors: ['posadera', 'posadera', 'fantasma']
    }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(corrupted.knownNeighbors, ['alcalde', 'anciana', 'medica', 'posadera']);
});

test('la guía de edificios oculta datos hasta descubrir y registra cada edificio una sola vez', () => {
    const state = newState();
    const guide = rules.getBuildingGuide(state);
    const shop = guide.entries.find((entry) => entry.id === 'village-shop');

    assert.equal(guide.discoveredCount, 1);
    assert.equal(shop.discovered, false);
    assert.equal(shop.name, '???');
    assert.equal(shop.locationName, 'Por descubrir');
    assert.equal(shop.service, 'Por descubrir');
    assert.ok(guide.entries.every((entry) => entry.illustration));
    assert.equal(rules.discoverBuilding(state, 'village-shop').code, 'wrong-location');

    state.location = 'village';
    const discovered = rules.discoverBuilding(state, 'village-shop');
    assert.equal(discovered.ok, true);
    assert.equal(discovered.building.name, 'Tienda de Villa Semilla');
    assert.equal(rules.discoverBuilding(state, 'village-shop').code, 'already-discovered');

    const updatedShop = rules.getBuildingGuide(state).entries.find((entry) => entry.id === 'village-shop');
    assert.equal(updatedShop.discovered, true);
    assert.equal(updatedShop.locationName, 'Villa Semilla');
    assert.match(updatedShop.service, /semillas/i);

    state.location = 'greenhouse';
    assert.equal(rules.discoverBuilding(state, 'community-greenhouse').code, 'locked');
    state.greenhouseBuilt = true;
    assert.equal(rules.discoverBuilding(state, 'community-greenhouse').ok, true);
});

test('la normalización conserva descubrimientos únicos y migra los lugares visitados', () => {
    const normalized = rules.normalizeState({
        version: 1,
        day: 4,
        location: 'village',
        greenhouseBuilt: false,
        exploredLocations: ['farm', 'village', 'greenhouse', 'village'],
        discoveredBuildings: ['village-forge', 'village-forge', 'unknown-building', 'community-greenhouse']
    }, catalog.crops, evolutions, dialogues);

    assert.deepEqual([...normalized.discoveredBuildings].sort(), ['farm-house', 'village-forge']);

    const legacy = rules.normalizeState({
        version: 1,
        day: 4,
        location: 'village',
        greenhouseBuilt: false,
        exploredLocations: ['farm', 'village', 'greenhouse']
    }, catalog.crops, evolutions, dialogues);

    assert.ok(legacy.discoveredBuildings.includes('village-shop'));
    assert.ok(legacy.discoveredBuildings.includes('village-forge'));
    assert.ok(!legacy.discoveredBuildings.includes('community-greenhouse'));
});

test('la guía de edificios conecta el botón y el diálogo modal accesible', () => {
    const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    const requiredIds = [
        'building-guide-open',
        'building-guide-panel',
        'building-guide-title',
        'building-guide-summary',
        'building-guide-list',
        'building-guide-close'
    ];

    for (const id of requiredIds) {
        assert.equal((html.match(new RegExp(`id="${id}"`, 'g')) || []).length, 1);
    }
    assert.match(html, /id="building-guide-open"[^>]*aria-controls="building-guide-panel"/);
    assert.match(html, /<dialog id="building-guide-panel"[^>]*aria-labelledby="building-guide-title"/);
    assert.match(html, /id="building-guide-list"[^>]*role="list"/);
});

test('la flora local es determinista y distingue los biomas principales', () => {
    const locations = ['farm', 'village', 'meadow', 'forest'];
    const floraByLocation = locations.map((location) => rules.getBiomeFlora(location));

    for (const [index, location] of locations.entries()) {
        const flora = floraByLocation[index];
        assert.ok(flora.length >= 10, `Falta flora visible en ${location}`);
        assert.deepEqual(flora, rules.getBiomeFlora(location));
        assert.equal(new Set(flora.map((plant) => plant.kind)).size, 1);
        assert.ok(flora.every((plant) => rules.isBiomeFloraPositionClear(location, plant.x, plant.y)));
    }

    assert.equal(new Set(floraByLocation.map((flora) => flora[0].kind)).size, locations.length);
    assert.deepEqual(rules.getBiomeFlora('greenhouse'), []);
});

test('la flora local evita caminos, interactuables y losetas de piedra colocadas', () => {
    const blockedPositions = [
        ['farm', 90, 133],
        ['village', 360, 196],
        ['meadow', 350, 152],
        ['forest', 352, 146],
        ['farm', 50, 64],
        ['village', 56, 64],
        ['meadow', 580, 260],
        ['forest', 48, 40]
    ];

    for (const [location, x, y] of blockedPositions) {
        assert.equal(rules.isBiomeFloraPositionClear(location, x, y), false,
            `La flora no debe cubrir ${location} (${x}, ${y})`);
    }

    const [plant] = rules.getBiomeFlora('farm');
    const state = { stonePaths: [{ x: plant.x, y: plant.y }], decorations: [] };
    assert.equal(rules.isBiomeFloraPositionClear('farm', plant.x, plant.y, state), false);
    assert.equal(rules.getBiomeFlora('farm', state).some((item) => item.x === plant.x && item.y === plant.y), false);
});

function placeAtValleyTreasureSite(state) {
    const site = rules.getValleyTreasureHuntProgress(state).site;
    state.location = site.location;
    state.player = { x: site.x - 16, y: site.y - 24 };
}

test('la búsqueda del tesoro exige ubicación, día, horario y proximidad', () => {
    const state = newState();
    state.day = 1;
    state.hour = 10;
    placeAtValleyTreasureSite(state);

    assert.deepEqual(rules.getValleyTreasureInteractionTarget(state), {
        type: 'valley-treasure-clue',
        id: 'hoja-del-prado'
    });
    state.hour = 5;
    assert.equal(rules.getValleyTreasureInteractionTarget(state), null);
    assert.equal(rules.searchValleyTreasure(state).code, 'wrong-time');

    state.hour = 10;
    state.location = 'forest';
    assert.equal(rules.searchValleyTreasure(state).code, 'wrong-location');
    state.location = 'meadow';
    state.day = 0;
    assert.equal(rules.searchValleyTreasure(state).code, 'too-early');
    state.day = 1;
    state.player.x += 100;
    assert.equal(rules.searchValleyTreasure(state).code, 'too-far');
});

test('las tres pistas del valle conducen a un cofre que solo entrega monedas una vez', () => {
    const state = newState();
    state.hour = 10;
    state.day = 1;
    placeAtValleyTreasureSite(state);
    assert.equal(rules.searchValleyTreasure(state).clue.id, 'hoja-del-prado');
    assert.equal(rules.getValleyTreasureHuntProgress(state).available, false);

    state.day = 2;
    placeAtValleyTreasureSite(state);
    assert.equal(rules.searchValleyTreasure(state).clue.id, 'agua-del-bosque');
    state.day = 3;
    placeAtValleyTreasureSite(state);
    assert.equal(rules.searchValleyTreasure(state).clue.id, 'estrella-del-mirador');

    state.day = 3;
    state.location = 'meadow-riverbank';
    state.meadowBridgeRepaired = true;
    placeAtValleyTreasureSite(state);
    const coinsBefore = state.coins;
    assert.deepEqual(rules.searchValleyTreasure(state), {
        ok: true,
        code: 'treasure-claimed',
        rewardCoins: rules.VALLEY_TREASURE_REWARD_COINS
    });
    assert.equal(state.coins, coinsBefore + rules.VALLEY_TREASURE_REWARD_COINS);
    assert.equal(state.valleyTreasureHunt.rewardClaimed, true);
    assert.equal(rules.searchValleyTreasure(state).code, 'already-claimed');
    assert.equal(state.coins, coinsBefore + rules.VALLEY_TREASURE_REWARD_COINS);
});

test('la migración conserva pistas ordenadas y descarta progreso inconsistente', () => {
    const state = newState();
    state.valleyTreasureHunt = {
        cluesFound: ['hoja-del-prado', 'inventada', 'agua-del-bosque'],
        rewardClaimed: true
    };

    const migrated = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(migrated.valleyTreasureHunt, {
        cluesFound: ['hoja-del-prado'],
        rewardClaimed: false
    });

    state.valleyTreasureHunt = {
        cluesFound: ['hoja-del-prado', 'agua-del-bosque'],
        rewardClaimed: false
    };
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.valleyTreasureHunt, {
        cluesFound: ['hoja-del-prado', 'agua-del-bosque'],
        rewardClaimed: false
    });
});

test('el cuaderno sonoro registra solo paisajes válidos y conserva los descubrimientos al cargar', () => {
    const state = newState();

    assert.deepEqual(state.discoveredSoundscapes, []);
    assert.equal(rules.recordSoundscapeDiscovery(state, { location: 'farm', hour: 7, weather: 'sunny' }), true);
    assert.equal(rules.recordSoundscapeDiscovery(state, { location: 'farm', hour: 7, weather: 'sunny' }), false);
    assert.equal(rules.recordSoundscapeDiscovery(state, { location: 'unknown', hour: 7, weather: 'sunny' }), false);
    assert.equal(rules.getSoundscapeKey({ location: 'meadow-riverbank', hour: 7, weather: 'sunny' }), 'farm:dawn:sunny');
    assert.deepEqual(rules.getDiscoveredSoundscapeKeys(state), ['farm:dawn:sunny']);

    state.discoveredSoundscapes.push('forest:night:rainy', 'inventado:night:sunny', null);
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);

    assert.deepEqual(rules.getDiscoveredSoundscapeKeys(restored), ['farm:dawn:sunny', 'forest:night:rainy']);
    const legacy = rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues);
    assert.deepEqual(rules.getDiscoveredSoundscapeKeys(legacy), []);
    assert.match(htmlSource, /id="soundscape-notebook-open"/);
    assert.match(htmlSource, /id="soundscape-notebook-list"/);
    assert.match(gameSource, /catalog\.filter\(\(entry\) => discovered\.has\(entry\.key\)\)/);
    assert.match(gameSource, /audio\.previewAmbience\(entry\.scene\)/);
    assert.match(gameSource, /butterflyGuideOpen \|\|\s*soundscapeNotebookOpen/);
});

test('las partituras de vecinos solo se descubren una vez y las bloqueadas no se pueden elegir', () => {
    const state = newState();

    assert.deepEqual(state.discoveredMelodies, ['brisa']);
    assert.equal(state.selectedMelodyId, 'brisa');
    assert.equal(rules.discoverMelodyFromNeighbor(state, 'maestro').code, 'discovered');
    assert.equal(rules.discoverMelodyFromNeighbor(state, 'maestro').code, 'already-discovered');
    assert.equal(state.discoveredMelodies.filter((id) => id === 'ronda').length, 1);
    assert.equal(rules.selectMelody(state, 'sendero').code, 'locked');
    assert.equal(rules.discoverMelodyFromNeighbor(state, 'guia_bosque').code, 'discovered');
    assert.equal(rules.discoverMelodyFromNeighbor(state, 'guia_bosque').code, 'already-discovered');
    assert.equal(state.selectedMelodyId, 'brisa');
    assert.equal(rules.selectMelody(state, 'ronda').code, 'selected');
    assert.equal(state.selectedMelodyId, 'ronda');
    assert.equal(rules.getMelodyCollection(state).discoveredCount, 3);
});

test('la colección musical se sanea y persiste al guardar y cargar', () => {
    const state = newState();
    state.discoveredMelodies = ['ronda', 'ronda', 'inventada'];
    state.selectedMelodyId = 'ronda';

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.deepEqual(restored.discoveredMelodies, ['brisa', 'ronda']);
    assert.equal(restored.selectedMelodyId, 'ronda');
    assert.equal(rules.selectMelody(restored, 'inventada').code, 'invalid-melody');
    assert.equal(rules.selectMelody(restored, 'orilla').code, 'locked');
    assert.equal(rules.normalizeState({ version: 1 }, catalog.crops, evolutions, dialogues).selectedMelodyId, 'brisa');
});

test('observar rincones del valle desbloquea partituras sin duplicarlas', () => {
    const state = newState();
    state.location = 'lookout';
    state.hour = 19;
    state.player = {
        x: rules.CONSTELLATION_VIEWPOINT.x - 16,
        y: rules.CONSTELLATION_VIEWPOINT.y - 24
    };
    const firstConstellation = rules.observeConstellation(state, 'semilla-del-norte');

    assert.equal(firstConstellation.ok, true);
    assert.ok(state.discoveredMelodies.includes('cielo'));
    assert.equal(rules.observeConstellation(state, 'semilla-del-norte').code, 'already-observed');
    assert.equal(state.discoveredMelodies.filter((id) => id === 'cielo').length, 1);
});

test('el selector de melodías solo aparece en casa y ofrece pistas pendientes', () => {
    assert.match(htmlSource, /<section id="house-melody-panel"[^>]*hidden>/);
    assert.match(htmlSource, /id="house-melody-select"/);
    assert.match(gameSource, /ui\.houseMelodyPanel\.hidden = state\.location !== 'house'/);
    assert.match(gameSource, /state\.location === 'house' \? state\.selectedMelodyId : audio\.getLocationTrack\(state\.location\)/);
});
test('el hotel de insectos exige recursos y una posición libre, y se construye una sola vez', () => {
    const state = newState();
    const position = { x: 480, y: 192 };

    assert.equal(rules.getInsectHotelProgress(state).built, false);
    assert.equal(rules.getInsectHotelProgress(state).canBuild, false);
    assert.equal(rules.buildInsectHotel(state, position).code, 'not-enough-coins');
    state.coins = 100;
    assert.equal(rules.buildInsectHotel(state, position).code, 'not-enough-materials');
    for (const [itemId, quantity] of Object.entries(rules.INSECT_HOTEL_DEFINITION.materials)) {
        state.inventory[itemId] = quantity;
    }
    assert.equal(rules.getInsectHotelProgress(state).canBuild, true);
    assert.equal(rules.buildInsectHotel(state, { x: 481, y: 192 }).code, 'invalid-position');

    const built = rules.buildInsectHotel(state, position);
    assert.equal(built.ok, true);
    assert.deepEqual(state.insectHotel, position);
    assert.equal(state.coins, 100 - rules.INSECT_HOTEL_DEFINITION.cost);
    for (const itemId of Object.keys(rules.INSECT_HOTEL_DEFINITION.materials)) {
        assert.equal(state.inventory[itemId], 0);
    }
    assert.equal(rules.buildInsectHotel(state, position).code, 'already-built');
});

test('las visitas del hotel se reproducen por estación, clima y horario', () => {
    const seasonDays = { primavera: 1, verano: 8, otono: 15, invierno: 22 };
    const state = newState();
    state.location = 'farm';
    state.insectHotel = { x: 480, y: 192 };

    for (const insect of rules.INSECT_SPECIES) {
        state.day = seasonDays[insect.season];
        state.hour = insect.fromHour;
        state.weather = insect.weather;
        const getVisibleIds = () => rules.getVisibleInsectVisits(state).map((visit) => visit.id);
        assert.equal(getVisibleIds().includes(insect.id), true);
        assert.deepEqual(getVisibleIds(), getVisibleIds());

        state.weather = insect.weather === 'sunny' ? 'rainy' : 'sunny';
        assert.equal(getVisibleIds().includes(insect.id), false);
        state.weather = insect.weather;
        state.hour = insect.untilHour;
        assert.equal(getVisibleIds().includes(insect.id), false);
    }

    state.insectHotel = null;
    assert.deepEqual(rules.getVisibleInsectVisits(state), []);
});

test('observar una visita registra cada insecto una vez y la guía oculta los pendientes', () => {
    const insect = rules.INSECT_SPECIES[0];
    const state = newState();
    state.location = 'farm';
    state.day = { primavera: 1, verano: 8, otono: 15, invierno: 22 }[insect.season];
    state.hour = insect.fromHour;
    state.weather = insect.weather;
    state.insectHotel = { x: 480, y: 192 };
    const [visit] = rules.getVisibleInsectVisits(state);
    state.player = { x: visit.x + 100, y: visit.y + 100 };
    assert.equal(rules.observeInsectVisitor(state, insect.id).code, 'too-far');
    assert.deepEqual(state.discoveredInsectVisitors, []);
    state.player = { x: visit.x - 16, y: visit.y - 24 };

    assert.equal(rules.observeInsectVisitor(state, 'insecto-inexistente').code, 'invalid-insect');
    assert.equal(rules.observeInsectVisitor(state, insect.id).ok, true);
    assert.equal(rules.observeInsectVisitor(state, insect.id).code, 'already-observed');
    assert.deepEqual(state.discoveredInsectVisitors, [insect.id]);

    const guide = rules.getInsectHotelGuide(state);
    const discovered = guide.find((entry) => entry.id === insect.id);
    const pending = guide.find((entry) => entry.id !== insect.id);
    assert.equal(discovered.discovered, true);
    assert.equal(discovered.name, insect.name);
    assert.equal(pending.discovered, false);
    assert.equal(pending.name, '???');
    assert.equal(typeof pending.hint, 'string');
});

test('el hotel y su registro sobreviven a la normalización y se sanea el progreso antiguo o dañado', () => {
    const insectId = rules.INSECT_SPECIES[0].id;
    const state = newState();
    state.insectHotel = { x: 480, y: 192 };
    state.discoveredInsectVisitors = [insectId, insectId, 'insecto-inexistente'];

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.insectHotel, state.insectHotel);
    assert.deepEqual(restored.discoveredInsectVisitors, [insectId]);

    const oldSave = rules.normalizeState({ version: 1, day: 2 }, catalog.crops, evolutions, dialogues);
    assert.equal(oldSave.insectHotel, null);
    assert.deepEqual(oldSave.discoveredInsectVisitors, []);

    const corrupted = rules.normalizeState({
        ...state,
        insectHotel: { x: 481, y: 192 }
    }, catalog.crops, evolutions, dialogues);
    assert.equal(corrupted.insectHotel, null);
});

test('la tienda y la guía de campo ofrecen controles para el hotel de insectos', () => {
    assert.match(htmlSource, /id="insect-hotel-list"/);
    assert.match(htmlSource, /id="insect-hotel-guide-panel"/);
    assert.match(htmlSource, /id="insect-hotel-guide-open"/);
    assert.match(gameSource, /function drawInsectVisits\(/);
    assert.match(styleSource, /assets\/insectos-valle\.svg/);
});

test('la etiqueta accesible del canvas anuncia el Bosque Profundo', () => {
    assert.match(htmlSource, /aria-label="Aventura de granja 2D[^\"]*Bosque Profundo/);
});

test('el Humedal exige el permiso y el puente reparado para viajar o registrar la visita', () => {
    const state = newState();
    state.location = 'meadow-riverbank';
    state.meadowBridgeRepaired = true;

    assert.equal(rules.travelToLocation(state, 'meadow-wetland').code, 'locked');
    assert.equal(rules.recordLocationVisit(state, 'meadow-wetland').code, 'locked');
    state.zoneUnlocks.wetland = true;
    state.meadowBridgeRepaired = false;
    assert.equal(rules.travelToLocation(state, 'meadow-wetland').code, 'locked');
    assert.equal(rules.recordLocationVisit(state, 'meadow-wetland').code, 'locked');
    state.meadowBridgeRepaired = true;

    assert.equal(rules.travelToLocation(state, 'meadow-wetland').ok, true);
    assert.equal(state.location, 'meadow-wetland');
    assert.equal(rules.recordLocationVisit(state, 'meadow-wetland').ok, true);
});

test('el Humedal enlaza ida y vuelta con sus llegadas y letrero previstos', () => {
    const state = newState();
    state.location = 'meadow-riverbank';
    state.meadowBridgeRepaired = true;
    state.zoneUnlocks.wetland = true;

    assert.deepEqual(rules.MAP_CONNECTIONS['meadow-riverbank']['meadow-wetland'], { x: 48, y: 302 });
    assert.deepEqual(rules.MAP_CONNECTIONS['meadow-wetland']['meadow-riverbank'], { x: 700, y: 302 });
    assert.deepEqual(rules.MAP_EXITS['meadow-riverbank'].find((exit) => exit.destination === 'meadow-wetland'), {
        x: 748, y: 324, destination: 'meadow-wetland', label: 'Humedal'
    });
    assert.deepEqual(rules.MAP_EXITS['meadow-wetland'].find((exit) => exit.destination === 'meadow-riverbank'), {
        x: 20, y: 324, destination: 'meadow-riverbank', label: 'Remanso'
    });
    assert.deepEqual(rules.HOMEWARD_LIGHT_DESTINATIONS['meadow-wetland'], {
        x: 20, y: 324, destination: 'meadow-riverbank', label: 'Remanso', range: 40
    });

    assert.equal(rules.travelToLocation(state, 'meadow-wetland').ok, true);
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 48, y: 302 });
    assert.equal(rules.travelToLocation(state, 'meadow-riverbank').ok, true);
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 700, y: 302 });
});

test('las llegadas al Humedal quedan libres y el Remanso conserva su lista vacía de bloqueadores', () => {
    const wetlandArrival = rules.MAP_CONNECTIONS['meadow-riverbank']['meadow-wetland'];
    const riverbankArrival = rules.MAP_CONNECTIONS['meadow-wetland']['meadow-riverbank'];

    assert.deepEqual(rules.MEADOW_WETLAND_BLOCKERS, [
        { x: 96, y: 96, w: 256, h: 144 },
        { x: 480, y: 80, w: 64, h: 48 },
        { x: 352, y: 120, w: 16, h: 64 },
        { x: 560, y: 160, w: 16, h: 64 }
    ]);
    assert.equal(rules.isPlayerBlockedBy(wetlandArrival.x, wetlandArrival.y, rules.MEADOW_WETLAND_BLOCKERS), false);
    assert.equal(rules.isPlayerBlockedBy(riverbankArrival.x, riverbankArrival.y, rules.LOCATION_BLOCKERS['meadow-riverbank']), false);
    assert.equal(rules.isPlayerBlockedBy(372, 220, rules.MEADOW_WETLAND_BLOCKERS), false);
    assert.equal(rules.isPlayerBlockedBy(372, 260, rules.MEADOW_WETLAND_BLOCKERS), false);
    assert.deepEqual(rules.LOCATION_BLOCKERS['meadow-riverbank'], []);
});

test('un guardado antiguo conserva los datos y deja el Humedal bloqueado', () => {
    const oldState = newState();
    oldState.location = 'village';
    oldState.coins = 73;
    oldState.exploredLocations = ['farm', 'village'];
    delete oldState.saveVersion;
    delete oldState.zoneUnlocks;

    const restored = rules.normalizeState(oldState, catalog.crops, evolutions, dialogues);

    assert.equal(restored.version, 1);
    assert.equal(restored.saveVersion, 2);
    assert.equal(restored.location, 'village');
    assert.equal(restored.coins, 73);
    assert.deepEqual(restored.exploredLocations, ['farm', 'village']);
    assert.deepEqual(restored.zoneUnlocks, {
        sheepHills: false,
        wetland: false,
        marketQuarter: false,
        deepForest: false
    });
});

test('la ubicación guardada en el Humedal requiere tanto permiso como puente reparado', () => {
    for (const requirements of [
        { wetland: false, bridge: true },
        { wetland: true, bridge: false }
    ]) {
        const raw = newState();
        raw.location = 'meadow-wetland';
        raw.exploredLocations = ['farm', 'meadow-wetland'];
        raw.zoneUnlocks.wetland = requirements.wetland;
        raw.meadowBridgeRepaired = requirements.bridge;

        const restored = rules.normalizeState(raw, catalog.crops, evolutions, dialogues);

        assert.equal(restored.location, 'farm');
        assert.equal(restored.exploredLocations.includes('meadow-wetland'), false);
    }

    const unlocked = newState();
    unlocked.location = 'meadow-wetland';
    unlocked.exploredLocations = ['farm', 'meadow-wetland'];
    unlocked.zoneUnlocks.wetland = true;
    unlocked.meadowBridgeRepaired = true;
    const restored = rules.normalizeState(unlocked, catalog.crops, evolutions, dialogues);
    assert.equal(restored.location, 'meadow-wetland');
    assert.equal(restored.exploredLocations.includes('meadow-wetland'), true);
});

test('el mapa de bolsillo incluye el Humedal, las dos salidas y sus marcadores', () => {
    const pocketMap = rules.getPocketMap('meadow-wetland');
    const state = newState();
    const marker = rules.addMapMarker(state, { name: 'Charca', location: 'meadow-wetland' });

    assert.deepEqual(pocketMap.areas.find((area) => area.id === 'meadow-wetland').exits.map((exit) => exit.destination), [
        'meadow-riverbank'
    ]);
    assert.ok(pocketMap.areas.find((area) => area.id === 'meadow-riverbank').exits
        .some((exit) => exit.destination === 'meadow-wetland'));
    assert.equal(marker.ok, true);
    assert.deepEqual(rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues)
        .mapMarkers, [{ id: 'marker-1', name: 'Charca', location: 'meadow-wetland' }]);
});

test('las rutas de Brota solo atraviesan el Humedal con ambos requisitos y se sanean al cargar', () => {
    const state = newState();
    state.exploredLocations.push('meadow', 'meadow-riverbank', 'meadow-wetland');
    state.zoneUnlocks.wetland = true;

    assert.equal(rules.setCompanionGuidedWalkRoute(state, 'meadow-wetland').code, 'unreachable');
    state.meadowBridgeRepaired = true;
    assert.deepEqual(rules.setCompanionGuidedWalkRoute(state, 'meadow-wetland').route, [
        'farm', 'meadow', 'meadow-riverbank', 'meadow-wetland'
    ]);

    const saved = JSON.parse(JSON.stringify(state));
    saved.zoneUnlocks.wetland = false;
    assert.deepEqual(rules.normalizeState(saved, catalog.crops, evolutions, dialogues).companion.guidedRoute, []);
    saved.zoneUnlocks.wetland = true;
    saved.meadowBridgeRepaired = false;
    assert.deepEqual(rules.normalizeState(saved, catalog.crops, evolutions, dialogues).companion.guidedRoute, []);
});

test('observar el nuevo punto del Remanso abre el Humedal una sola vez', () => {
    const state = newState();
    state.location = 'meadow-riverbank';
    state.player = { x: 488, y: 200 };

    assert.equal(rules.observeMeadowWetlandViewpoint(state).code, 'locked');
    state.meadowBridgeRepaired = true;
    assert.equal(rules.observeMeadowWetlandViewpoint(state).code, 'unlocked');
    assert.equal(state.zoneUnlocks.wetland, true);
    assert.equal(rules.observeMeadowWetlandViewpoint(state).code, 'already-unlocked');
});

test('los anfibios del Humedal siguen sus condiciones y se registran una sola vez', () => {
    const state = newState();
    state.location = 'meadow-wetland';
    state.day = 1;
    state.hour = 8;
    state.weather = 'sunny';
    state.player = { x: 130, y: 130 };
    const visible = rules.getVisibleAmphibians(state);

    assert.ok(visible.length > 0);
    assert.equal(visible[0].habitat, 'Charca del Humedal del Remanso');
    assert.equal(rules.observeAmphibian(state, visible[0].id).code, 'observed');
    assert.equal(rules.observeAmphibian(state, visible[0].id).code, 'already-observed');
});

test('el hotel existente ofrece avistamientos de insectos en el Humedal con registro único', () => {
    const state = newState();
    state.location = 'meadow-wetland';
    state.day = 1;
    state.hour = 8;
    state.weather = 'sunny';
    state.insectHotel = { x: 480, y: 192 };
    state.player = { x: 448, y: 106 };
    const [visit] = rules.getVisibleInsectVisits(state);

    assert.equal(visit.id, 'abeja_alba');
    assert.equal(visit.habitat, 'Hotel de insectos del Humedal del Remanso');
    assert.equal(rules.observeInsectVisitor(state, visit.id).code, 'observed');
    assert.equal(rules.observeInsectVisitor(state, visit.id).code, 'already-observed');
    assert.deepEqual(state.discoveredInsectVisitors, [visit.id]);

    state.hour = 16;
    assert.deepEqual(rules.getVisibleInsectVisits(state), []);
    state.insectHotel = null;
    state.hour = 8;
    assert.deepEqual(rules.getVisibleInsectVisits(state), []);
});

test('los recursos silvestres del Humedal se recogen con el sistema existente', () => {
    const state = newState();
    const resource = rules.WILD_RESOURCE_DEFINITIONS.find((item) => item.location === 'meadow-wetland');
    assert.ok(resource);
    state.location = 'meadow-wetland';
    state.player = { x: resource.x - 16, y: resource.y - 24 };

    assert.equal(rules.gatherWildResource(state, resource.id).code, 'gathered');
    assert.equal(state.inventory[resource.id], 1);
    assert.equal(state.discoveredWildResources.filter((resourceId) => resourceId === resource.id).length, 1);
});

test('el Bosque Profundo queda cerrado hasta seguir los rastros del tejón', () => {
    const state = newState();
    const tejon = rules.NOCTURNAL_TRACK_SPECIES.find((species) => species.id === 'tejon');
    state.location = 'forest';
    state.hour = tejon.fromHour;
    state.day = Array.from({ length: 28 }, (_, index) => index + 1)
        .find((day) => rules.getLocalWeather(day, 'forest') === tejon.weather);
    state.discoveredNocturnalFauna = [tejon.id];

    assert.equal(state.zoneUnlocks.deepForest, false);
    assert.equal(rules.examineNocturnalTrack(state, tejon.id).code, 'zone-unlocked');
    assert.equal(state.zoneUnlocks.deepForest, true);
    assert.equal(rules.examineNocturnalTrack(state, tejon.id).code, 'already-examined');
    assert.equal(rules.normalizeState(state, catalog.crops, evolutions, dialogues).zoneUnlocks.deepForest, true);
});

test('el viaje al Bosque Profundo exige permiso y lleva de ida y vuelta a sus llegadas', () => {
    const state = newState();
    state.location = 'forest';

    assert.equal(rules.travelToLocation(state, 'deep-forest').code, 'locked');
    assert.equal(rules.recordLocationVisit(state, 'deep-forest').code, 'locked');
    assert.equal(state.location, 'forest');

    state.zoneUnlocks.deepForest = true;
    assert.equal(rules.travelToLocation(state, 'deep-forest').ok, true);
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 48, y: 142 });
    assert.equal(rules.travelToLocation(state, 'forest').ok, true);
    assert.deepEqual({ x: state.player.x, y: state.player.y }, { x: 700, y: 142 });
    assert.deepEqual(rules.MAP_EXITS.forest.find((exit) => exit.destination === 'deep-forest'), {
        x: 748, y: 164, destination: 'deep-forest', label: 'Bosque'
    });
    assert.deepEqual(rules.MAP_EXITS['deep-forest'].find((exit) => exit.destination === 'forest'), {
        x: 20, y: 164, destination: 'forest', label: 'Bosque'
    });
});

test('las llegadas del Bosque Profundo y el bosque actual quedan libres de árboles y refugio', () => {
    const deepArrival = { x: 48, y: 142 };
    const forestArrival = { x: 700, y: 142 };

    assert.deepEqual(rules.DEEP_FOREST_BLOCKERS, [
        { x: 96, y: 40, w: 32, h: 32 },
        { x: 224, y: 40, w: 32, h: 32 },
        { x: 384, y: 40, w: 32, h: 32 },
        { x: 544, y: 40, w: 32, h: 32 },
        { x: 64, y: 344, w: 32, h: 32 },
        { x: 224, y: 344, w: 32, h: 32 },
        { x: 416, y: 344, w: 32, h: 32 },
        { x: 624, y: 344, w: 32, h: 32 },
        { x: 176, y: 208, w: 32, h: 32 },
        { x: 512, y: 208, w: 32, h: 32 },
        { x: 352, y: 272, w: 32, h: 32 },
        { x: 576, y: 248, w: 104, h: 64 }
    ]);
    assert.equal(rules.isPlayerBlockedBy(deepArrival.x, deepArrival.y, rules.DEEP_FOREST_BLOCKERS), false);
    assert.equal(rules.isPlayerBlockedBy(forestArrival.x, forestArrival.y, rules.FOREST_BLOCKERS), false);
});

test('un guardado antiguo conserva su progreso y mantiene cerrado el Bosque Profundo', () => {
    const oldState = newState();
    oldState.location = 'village';
    oldState.exploredLocations = ['farm', 'village'];
    oldState.coins = 73;
    delete oldState.saveVersion;
    delete oldState.zoneUnlocks;

    const restored = rules.normalizeState(oldState, catalog.crops, evolutions, dialogues);

    assert.equal(restored.version, 1);
    assert.equal(restored.saveVersion, 2);
    assert.equal(restored.location, 'village');
    assert.deepEqual(restored.exploredLocations, ['farm', 'village']);
    assert.equal(restored.coins, 73);
    assert.deepEqual(restored.zoneUnlocks, {
        sheepHills: false,
        wetland: false,
        marketQuarter: false,
        deepForest: false
    });
});

test('una ubicación guardada en el Bosque Profundo sin permiso vuelve a la granja', () => {
    const oldState = newState();
    oldState.location = 'deep-forest';
    oldState.exploredLocations = ['farm', 'forest', 'deep-forest'];

    const restored = rules.normalizeState(oldState, catalog.crops, evolutions, dialogues);

    assert.equal(restored.location, 'farm');
    assert.equal(restored.exploredLocations.includes('deep-forest'), false);
});

test('el mapa de bolsillo incluye el Bosque Profundo y sus dos salidas', () => {
    const state = newState();
    const pocketMap = rules.getPocketMap('deep-forest');
    const deepForest = pocketMap.areas.find((area) => area.id === 'deep-forest');
    const marker = rules.addMapMarker(state, { name: 'Sendero lunar', location: 'deep-forest' });
    const restored = rules.normalizeState(JSON.parse(JSON.stringify(state)), catalog.crops, evolutions, dialogues);

    assert.ok(deepForest);
    assert.equal(deepForest.name, 'Bosque Profundo');
    assert.equal(marker.ok, true);
    assert.deepEqual(deepForest.exits.map((exit) => exit.destination), ['forest']);
    assert.deepEqual(pocketMap.areas.find((area) => area.id === 'forest').exits
        .filter((exit) => exit.destination === 'deep-forest').map((exit) => exit.destination), ['deep-forest']);
    assert.deepEqual(restored.mapMarkers, [{ id: 'marker-1', name: 'Sendero lunar', location: 'deep-forest' }]);
});

test('las huellas nocturnas del Bosque Profundo se registran una sola vez', () => {
    const state = newState();
    const tejon = rules.NOCTURNAL_TRACK_SPECIES.find((species) => species.id === 'tejon');
    state.zoneUnlocks.deepForest = true;
    state.location = 'deep-forest';
    state.hour = tejon.fromHour;
    state.day = Array.from({ length: 28 }, (_, index) => index + 1)
        .find((day) => rules.getLocalWeather(day, 'deep-forest') === tejon.weather);

    assert.deepEqual(rules.getVisibleNocturnalTracks(state).map((track) => track.id), [tejon.id]);
    assert.equal(rules.examineNocturnalTrack(state, tejon.id).ok, true);
    assert.equal(rules.examineNocturnalTrack(state, tejon.id).code, 'already-examined');
    assert.deepEqual(state.discoveredNocturnalFauna, [tejon.id]);
});

test('la seta rara del Bosque Profundo se recoge y conserva su reaparición', () => {
    const state = newState();
    const mushroom = rules.WILD_RESOURCE_DEFINITIONS.find((resource) => resource.id === 'seta_lunar');
    state.zoneUnlocks.deepForest = true;
    state.location = 'deep-forest';
    state.exploredLocations.push('forest', 'deep-forest');
    state.day = Array.from({ length: 365 }, (_, index) => index + 1).find((day) =>
        rules.getSeasonForDay(day).id === 'invierno' && rules.getLocalWeather(day, 'deep-forest') === 'rainy'
    );
    state.player = { x: mushroom.x - 16, y: mushroom.y - 24 };

    const result = rules.gatherWildResource(state, mushroom.id);
    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);

    assert.equal(mushroom.location, 'deep-forest');
    assert.equal(mushroom.art, 'mushroom');
    assert.equal(result.code, 'gathered');
    assert.equal(rules.gatherWildResource(state, mushroom.id).code, 'not-ready');
    assert.deepEqual(state.discoveredWildResources.filter((resourceId) => resourceId === mushroom.id), [mushroom.id]);
    assert.deepEqual(state.discoveredWildPlants.filter((resourceId) => resourceId === mushroom.id), [mushroom.id]);
    assert.equal(restored.inventory[mushroom.id], 1);
    assert.equal(restored.wildResourceReadyDays[mushroom.id], result.nextAvailableDay);
});

test('el refugio de criaturas admite visitas en el Bosque Profundo sin añadir especies', () => {
    const state = newState();
    state.zoneUnlocks.deepForest = true;
    state.exploredLocations.push('deep-forest');
    state.creatureRefuge = { ...state.creatureRefuge, built: true, level: 2 };

    assert.equal(rules.setCreatureRefugeZone(state, 'deep-forest').code, 'zone-selected');
    const visit = rules.getCreatureRefugeVisit(state);

    assert.equal(visit.zone, 'deep-forest');
    assert.ok(rules.CREATURE_REFUGE_SPECIES.some((species) => species.id === visit.speciesId));
});

test('el acompañante solo recorre el Bosque Profundo con el permiso guardado', () => {
    const state = newState();
    state.exploredLocations.push('meadow', 'forest', 'deep-forest');

    assert.equal(rules.setCompanionGuidedWalkRoute(state, 'deep-forest').code, 'unreachable');
    state.zoneUnlocks.deepForest = true;
    assert.deepEqual(rules.setCompanionGuidedWalkRoute(state, 'deep-forest').route,
        ['farm', 'meadow', 'forest', 'deep-forest']);

    const restored = rules.normalizeState(state, catalog.crops, evolutions, dialogues);
    assert.deepEqual(restored.companion.guidedRoute, ['farm', 'meadow', 'forest', 'deep-forest']);
    restored.zoneUnlocks.deepForest = false;
    assert.deepEqual(rules.normalizeState(restored, catalog.crops, evolutions, dialogues).companion.guidedRoute, []);
});

test('cada punto de llegada entre mapas queda libre de obstaculos', () => {
    const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const blockersFor = (location) => location === 'farm'
        ? rules.FARM_STATIC_BLOCKERS
        : (rules.LOCATION_BLOCKERS[location] || []);
    const bloqueados = [];
    for (const [from, targets] of Object.entries(rules.MAP_CONNECTIONS)) {
        for (const [to, position] of Object.entries(targets)) {
            const feet = { x: position.x + 8, y: position.y + 22, w: 16, h: 9 };
            if (blockersFor(to).some((blocker) => overlap(feet, blocker))) {
                bloqueados.push(`${from}->${to} (${position.x},${position.y})`);
            }
        }
    }
    assert.deepEqual(bloqueados, []);
});

test('el tablon de avisos no tapa la tienda ni se queda la interaccion del tendero', () => {
    const tablon = rules.VILLAGE_RUMOR_BOARD;
    const tendero = rules.NPC_LAYOUT.find((npc) => npc.id === 'tendero');
    const distancia = Math.hypot(tendero.x + 16 - tablon.centerX, tendero.y + 24 - tablon.centerY);
    assert.ok(distancia > tablon.interactionRadius, `el tablon queda a ${distancia.toFixed(1)} px del tendero`);
});

test('cada ubicacion tiene su propia frase de ayuda sin mencionar parcelas fuera de lugar', () => {
    const ubicaciones = Object.keys(rules.LOCATION_NAMES);
    const faltan = ubicaciones.filter((id) => !rules.LOCATION_PROMPTS[id]);
    assert.deepEqual(faltan, []);
    assert.match(rules.LOCATION_PROMPTS.shop, /caja/);
    assert.doesNotMatch(rules.LOCATION_PROMPTS.shop, /parcela|orilla/);
    assert.equal(new Set(ubicaciones.map((id) => rules.LOCATION_PROMPTS[id])).size, ubicaciones.length);
});

test('la tienda agrupa sus secciones en pestanas y la venta tiene la suya', () => {
    assert.match(htmlSource, /class="shop-tabs"/);
    for (const tab of ['seeds', 'sell', 'decor', 'upgrades']) {
        assert.match(htmlSource, new RegExp('data-shop-tab="' + tab + '"'));
        assert.match(htmlSource, new RegExp('data-shop-panel="' + tab + '"'));
    }
    assert.match(gameSource, /setShopTab\(shopTab\)/);
});
