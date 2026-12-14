'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const rules = require('./game.js');

const root = path.join(__dirname, '..');
const existe = (relativa) => fs.existsSync(path.join(root, relativa));
const juego = fs.readFileSync(path.join(root, 'juego', 'game.js'), 'utf8');

const catalogo = JSON.parse(
    fs.readFileSync(path.join(root, 'criaturas_originales', 'catalogo.json'), 'utf8')
).creatures;

const evoluciones = JSON.parse(
    fs.readFileSync(path.join(root, 'criaturas_originales', 'evoluciones.json'), 'utf8')
).evolutions;
const dialogos = JSON.parse(fs.readFileSync(path.join(root, 'dialogos.json'), 'utf8'));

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

const efectosPixelfx = [
    ['falling-leaves', 'weather/falling-leaves', 320, 180],
    ['cherry-blossoms', 'weather/cherry-blossoms', 320, 180],
    ['ripples', 'water/ripples', 136, 52],
    ['butterfly', 'critters/butterfly', 128, 88]
];

test('cada efecto ambiental de pixelfx tiene sheet y metadatos reproducibles', () => {
    for (const [nombre, id, anchoCuadro, altoCuadro] of efectosPixelfx) {
        const base = path.join('juego', 'fx', nombre, nombre);
        const imagen = `${base}.png`;
        const json = `${base}.json`;
        assert.ok(existe(imagen), `falta el sheet ${imagen}`);
        assert.ok(existe(json), `faltan los metadatos ${json}`);

        const atlas = JSON.parse(fs.readFileSync(path.join(root, json), 'utf8'));
        const pixelfx = atlas.meta && atlas.meta.pixelfx;
        assert.ok(pixelfx, `faltan los metadatos pixelfx de ${nombre}`);
        assert.equal(pixelfx.id, id, nombre);
        assert.ok(Number.isFinite(pixelfx.fps) && pixelfx.fps > 0, `fps inválidos en ${nombre}`);
        assert.equal(pixelfx.loop, true, `${nombre} debe ser un bucle`);
        assert.deepEqual(pixelfx.frameSize, [anchoCuadro, altoCuadro], nombre);
        assert.equal(pixelfx.frames, atlas.frames.length, `cantidad de cuadros de ${nombre}`);
        assert.equal(pixelfx.pivot.length, 2, `pivote de ${nombre}`);
        assert.deepEqual(dimensionesPng(imagen), {
            width: atlas.meta.size.w,
            height: atlas.meta.size.h
        }, `dimensiones del sheet ${nombre}`);

        for (const cuadro of atlas.frames) {
            assert.deepEqual(
                [cuadro.frame.w, cuadro.frame.h],
                pixelfx.frameSize,
                `tamaño de cuadro ${cuadro.filename}`
            );
            assert.ok(cuadro.frame.x >= 0 && cuadro.frame.y >= 0 &&
                cuadro.frame.x + cuadro.frame.w <= atlas.meta.size.w &&
                cuadro.frame.y + cuadro.frame.h <= atlas.meta.size.h,
            `cuadro fuera del sheet ${cuadro.filename}`);
        }
    }
});

test('cada especie del hotel tiene un marco en el atlas SVG', () => {
    const relativa = path.join('juego', 'assets', 'insectos-valle.svg');
    assert.ok(existe(relativa), `falta el atlas ${relativa}`);
    const atlas = fs.readFileSync(path.join(root, relativa), 'utf8');
    assert.match(atlas, /<svg[^>]*width="128"[^>]*height="16"[^>]*viewBox="0 0 128 16"/);
    const cuadros = atlas.match(/<g transform="translate\(\d+\)">/g) || [];
    assert.equal(cuadros.length, rules.INSECT_SPECIES.length);
    const indices = rules.INSECT_SPECIES.map((insect) => insect.spriteIndex);
    assert.deepEqual([...indices].sort((a, b) => a - b), Array.from({ length: cuadros.length }, (_, index) => index));
});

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

test('cada vecino del cuaderno tiene un retrato disponible en disco', () => {
    const perfiles = new Map(dialogos.npcs.map((npc) => [npc.id, npc]));
    perfiles.set(rules.FOREST_GUIDE.id, rules.FOREST_GUIDE);
    const faltan = [];

    for (const npc of rules.NPC_LAYOUT) {
        const perfil = perfiles.get(npc.id);
        if (!perfil || !perfil.portrait || !existe(perfil.portrait)) {
            faltan.push(`${npc.id}: ${perfil && perfil.portrait ? perfil.portrait : 'sin retrato'}`);
        }
    }
    assert.deepEqual(faltan, [], `retratos de vecino ausentes: ${faltan.join(', ')}`);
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

test('la seta lunar reutiliza el dibujo procedural de hongos', () => {
    const seta = rules.WILD_RESOURCE_DEFINITIONS.find((resource) => resource.id === 'seta_lunar');

    assert.ok(seta);
    assert.equal(seta.location, 'deep-forest');
    assert.equal(seta.art, 'mushroom');
    assert.match(juego, /resource\.art === 'mushroom'/);
});
