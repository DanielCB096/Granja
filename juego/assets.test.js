'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const rules = require('./game.js');

const root = path.join(__dirname, '..');
const existe = (relativa) => fs.existsSync(path.join(root, relativa));

const catalogo = JSON.parse(
    fs.readFileSync(path.join(root, 'criaturas_originales', 'catalogo.json'), 'utf8')
).creatures;

const evoluciones = JSON.parse(
    fs.readFileSync(path.join(root, 'criaturas_originales', 'evoluciones.json'), 'utf8')
).evolutions;

test('cada vecino del mapa tiene sprite estático y de caminar', () => {
    const faltan = [];
    for (const npc of rules.NPC_LAYOUT) {
        for (const relativa of [`personajes/${npc.id}.bmp`, `personajes/walk/${npc.id}.bmp`]) {
            if (!existe(relativa)) {
                faltan.push(relativa);
            }
        }
    }
    assert.deepEqual(faltan, [], `sprites de vecino ausentes: ${faltan.join(', ')}`);
});

test('cada criatura base declara sprites que existen', () => {
    const faltan = [];
    for (const criatura of catalogo) {
        for (const relativa of [criatura.sprite, criatura.idle]) {
            if (!existe(path.join('criaturas_originales', relativa))) {
                faltan.push(relativa);
            }
        }
    }
    assert.deepEqual(faltan, [], `sprites de criatura ausentes: ${faltan.join(', ')}`);
});

test('cada evolución declara sprites que existen', () => {
    const faltan = [];
    for (const evolucion of evoluciones) {
        for (const relativa of [evolucion.sprite, evolucion.idle]) {
            if (!existe(path.join('criaturas_originales', relativa))) {
                faltan.push(relativa);
            }
        }
    }
    assert.deepEqual(faltan, [], `sprites de evolución ausentes: ${faltan.join(', ')}`);
});
