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

const dimensionesBmp = (relativa) => {
    const imagen = fs.readFileSync(path.join(root, relativa));
    assert.equal(imagen.toString('ascii', 0, 2), 'BM');
    return { width: imagen.readInt32LE(18), height: Math.abs(imagen.readInt32LE(22)) };
};

const dimensionesPng = (relativa) => {
    const imagen = fs.readFileSync(path.join(root, relativa));
    assert.equal(imagen.toString('ascii', 1, 4), 'PNG');
    return { width: imagen.readUInt32BE(16), height: imagen.readUInt32BE(20) };
};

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

test('cada sprite de vecino usa cuadros de 32 por 32 en BMP, PNG y metadatos', () => {
    for (const npc of rules.NPC_LAYOUT) {
        for (const [directorio, cuadros] of [['personajes', 4], ['personajes/walk', 8]]) {
            const ruta = `${directorio}/${npc.id}`;
            const dimensionesEsperadas = { width: cuadros * 32, height: 32 };
            const metadatos = JSON.parse(fs.readFileSync(path.join(root, `${ruta}.json`), 'utf8'));

            assert.deepEqual(dimensionesBmp(`${ruta}.bmp`), dimensionesEsperadas, `${ruta}.bmp`);
            assert.deepEqual(dimensionesPng(`${ruta}.png`), dimensionesEsperadas, `${ruta}.png`);
            assert.deepEqual(metadatos, { type: 'sprite', width: 32, height: 32 }, `${ruta}.json`);
        }
    }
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
