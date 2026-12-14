'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { createAudioManager, getAmbienceCatalog, resolveAmbienceProfile, createFootstepPlayer } = require('./audio.js');

const MUSIC_ZONES = [
    { location: 'farm', track: 'granja' },
    { location: 'village', track: 'ronda' },
    { location: 'meadow', track: 'sendero' },
    { location: 'forest', track: 'orilla' },
    { location: 'lookout', track: 'cielo' },
    { location: 'greenhouse', track: 'invernadero' },
    { location: 'grandma-house', track: 'abuela' },
    { location: 'house', track: 'brisa' }
];

class FakeAudioParam {
    cancelScheduledValues() {
        this.cancelled = true;
        this.cancelCount = (this.cancelCount || 0) + 1;
    }
    exponentialRampToValueAtTime() {}
    linearRampToValueAtTime() {}
    setTargetAtTime(value, time, timeConstant) {
        this.target = value;
        this.timeConstant = timeConstant;
    }
    setValueAtTime(value, time) {
        this.value = value;
        this.time = time;
    }
}

class FakeAudioContext {
    constructor() {
        this.currentTime = 0;
        this.destination = {};
        this.state = 'running';
        this.oscillators = [];
        this.gains = [];
        this.filters = [];
        this.bufferSources = [];
    }

    createGain() {
        const gain = { connect() {}, gain: new FakeAudioParam() };
        this.gains.push(gain);
        return gain;
    }

    createOscillator() {
        const oscillator = {
            connect() {},
            frequency: new FakeAudioParam(),
            start() {},
            stop() {},
            type: null
        };
        this.oscillators.push(oscillator);
        return oscillator;
    }

    createBiquadFilter() {
        const filter = { connect() {}, frequency: new FakeAudioParam(), type: null };
        this.filters.push(filter);
        return filter;
    }

    createBuffer() {
        return { getChannelData: () => new Float32Array(16) };
    }

    createBufferSource() {
        const source = { connect() {}, start() { this.started = true; }, loop: false };
        this.bufferSources.push(source);
        return source;
    }

    close() {
        this.state = 'closed';
        return Promise.resolve();
    }

    resume() {
        this.state = 'running';
        return Promise.resolve();
    }

    suspend() {
        this.state = 'suspended';
        return Promise.resolve();
    }
}

function captureMusicTrack(trackId) {
    let context;
    const callbacks = [];
    const originalSetTimeout = global.setTimeout;
    const originalClearTimeout = global.clearTimeout;
    let timerId = 0;
    class RecordingAudioContext extends FakeAudioContext {
        constructor() {
            super();
            context = this;
        }
    }

    const manager = createAudioManager(RecordingAudioContext);
    global.setTimeout = (callback) => {
        callbacks.push(callback);
        timerId += 1;
        return timerId;
    };
    global.clearTimeout = () => {};

    try {
        assert.equal(manager.setMusicTrack(trackId), true);
        assert.equal(manager.start(), true);
        const getStepTimes = () => [...new Set(context.oscillators
            .filter((oscillator) => Number.isFinite(oscillator.frequency.time))
            .map((oscillator) => oscillator.frequency.time))].sort((a, b) => a - b);
        let attempts = 0;
        while (getStepTimes().length < 32 && attempts < 200) {
            const callback = callbacks.shift();
            if (typeof callback !== 'function') {
                break;
            }
            context.currentTime += 0.2;
            callback();
            attempts += 1;
        }

        const stepTimes = getStepTimes().slice(0, 32);
        assert.equal(stepTimes.length, 32);
        const melody = stepTimes.map((time) => {
            const oscillator = context.oscillators.find((item) => item.type === 'square' && item.frequency.time === time);
            return oscillator
                ? Math.round(69 + 12 * Math.log2(oscillator.frequency.value / 440))
                : null;
        });
        return { melody, bpm: 30 / (stepTimes[1] - stepTimes[0]) };
    } finally {
        manager.destroy();
        global.setTimeout = originalSetTimeout;
        global.clearTimeout = originalClearTimeout;
    }
}

test('genera música y efectos, y detiene el audio al silenciarlo', () => {
    let context;
    class RecordingAudioContext extends FakeAudioContext {
        constructor() {
            super();
            context = this;
        }
    }

    const manager = createAudioManager(RecordingAudioContext);

    assert.equal(manager.start(), true);
    assert.equal(manager.play('harvest'), true);
    assert.ok(manager.play('plant'));
    assert.equal(manager.play('unknown'), false);
    assert.ok(context.oscillators.length >= 11);

    assert.equal(manager.setEnabled(false), false);
    assert.equal(manager.play('water'), false);
    assert.equal(manager.setEnabled(true), true);
    assert.equal(manager.isEnabled(), true);

    manager.destroy();
    assert.equal(context.state, 'closed');
});

test('ajusta música y efectos por separado y conserva el silencio global', () => {
    let context;
    class RecordingAudioContext extends FakeAudioContext {
        constructor() {
            super();
            context = this;
        }
    }

    const manager = createAudioManager(RecordingAudioContext);
    assert.equal(manager.setMusicVolume(35), 35);
    assert.equal(manager.setEffectsVolume(75), 75);
    assert.equal(manager.start(), true);
    assert.equal(manager.getMusicVolume(), 35);
    assert.equal(manager.getEffectsVolume(), 75);
    assert.ok(Math.abs(context.gains[1].gain.value - 0.063) < 0.000001);
    assert.ok(Math.abs(context.gains[2].gain.value - 0.6) < 0.000001);

    assert.equal(manager.setMusicVolume(-1), 0);
    assert.equal(manager.getEffectsVolume(), 75);
    assert.equal(manager.setEffectsVolume(101), 100);
    assert.equal(manager.getMusicVolume(), 0);
    assert.equal(manager.setEnabled(false), false);
    assert.equal(context.gains[0].gain.target, 0);
    assert.equal(manager.setEnabled(true), true);
    assert.equal(manager.getMusicVolume(), 0);
    assert.equal(manager.getEffectsVolume(), 100);
    manager.destroy();
});

test('los pasos reproducen un único efecto por cadencia y alternan su superficie', () => {
    const playedEffects = [];
    const footsteps = createFootstepPlayer({
        play(effect) {
            playedEffects.push(effect);
            return true;
        }
    });

    assert.equal(footsteps.update(0.17, 'dirt', true), false);
    assert.equal(footsteps.update(0.17, 'dirt', true), true);
    assert.equal(footsteps.update(0.34, 'stone', true), true);
    assert.equal(footsteps.update(0.34, 'wood', true), true);
    assert.equal(footsteps.update(0.34, 'water', true), true);
    assert.equal(footsteps.update(0.68, 'water', true), true);
    assert.deepEqual(playedEffects, ['stepDirt', 'stepStone', 'stepWood', 'stepWater', 'stepWater']);
});

test('detener el movimiento reinicia el ritmo y no genera pasos en reposo', () => {
    const playedEffects = [];
    const footsteps = createFootstepPlayer({
        play(effect) {
            playedEffects.push(effect);
            return true;
        }
    });

    assert.equal(footsteps.update(0.34, 'dirt', false), false);
    assert.equal(footsteps.update(0.17, 'wood', true), false);
    assert.equal(footsteps.update(0.17, 'wood', true), true);
    assert.deepEqual(playedEffects, ['stepWood']);
});

test('los pasos usan el canal de efectos y respetan su volumen y el silencio global', () => {
    let context;
    class RecordingAudioContext extends FakeAudioContext {
        constructor() {
            super();
            context = this;
        }
    }

    const manager = createAudioManager(RecordingAudioContext);
    assert.equal(manager.start(), true);
    manager.setEffectsVolume(0);
    const footsteps = createFootstepPlayer(manager);

    for (const surface of ['dirt', 'stone', 'wood', 'water']) {
        assert.equal(footsteps.update(0.34, surface, true), true);
    }
    assert.equal(context.gains[2].gain.target, 0);
    manager.setEffectsVolume(50);
    assert.equal(context.gains[2].gain.target, 0.4);
    assert.equal(manager.setEnabled(false), false);
    assert.equal(footsteps.update(0.34, 'water', true), false);
    manager.destroy();
});

test('permite continuar sin Web Audio disponible', () => {
    class UnsupportedAudioContext {
        constructor() {
            throw new Error('Web Audio no disponible');
        }
    }

    const manager = createAudioManager(UnsupportedAudioContext);

    assert.equal(manager.start(), false);
    assert.equal(manager.setMusicVolume(45), 45);
    assert.equal(manager.setEffectsVolume(20), 20);
    assert.equal(manager.getMusicVolume(), 45);
    assert.equal(manager.getEffectsVolume(), 20);
    assert.equal(manager.play('confirm'), false);
    assert.equal(manager.setAmbience({ location: 'forest', hour: 21, weather: 'rainy' }), false);
    assert.equal(manager.isEnabled(), true);
    manager.destroy();
});

test('cambia el paisaje sonoro según zona, hora y clima', () => {
    const granjaDeDia = resolveAmbienceProfile({ location: 'farm', hour: 8, weather: 'sunny' });
    const granjaLluviosa = resolveAmbienceProfile({ location: 'farm', hour: 8, weather: 'rainy' });
    const pradoDeNoche = resolveAmbienceProfile({ location: 'meadow', hour: 21, weather: 'sunny' });

    assert.notEqual(granjaDeDia.key, granjaLluviosa.key);
    assert.notEqual(granjaDeDia.key, pradoDeNoche.key);
    assert.ok(granjaLluviosa.rainLevel > granjaDeDia.rainLevel);
    assert.equal(resolveAmbienceProfile({ location: 'desconocido', hour: 12, weather: 'tormenta' }).location, 'farm');
});

test('define paisajes para todas las zonas, franjas del día y climas', () => {
    const locations = ['farm', 'house', 'village', 'meadow', 'forest', 'lookout', 'greenhouse', 'grandma-house'];
    const profiles = locations.flatMap((location) => [2, 7, 12, 18].flatMap((hour) => ['sunny', 'rainy']
        .map((weather) => resolveAmbienceProfile({ location, hour, weather }))));

    assert.equal(profiles.length, 64);
    assert.equal(new Set(profiles.map((profile) => profile.key)).size, 64);
    assert.ok(profiles.every((profile) => profile.toneFrequencies.length === 2 && profile.airLevel > 0));
    assert.ok(profiles.filter((profile) => profile.weather === 'sunny').every((profile) => profile.rainLevel === 0));
    assert.ok(profiles.filter((profile) => profile.weather === 'rainy').every((profile) => profile.rainLevel > 0));
});

test('mantiene una sola fuente ambiental y suaviza sus cambios', () => {
    let context;
    class RecordingAudioContext extends FakeAudioContext {
        constructor() {
            super();
            context = this;
        }
    }

    const manager = createAudioManager(RecordingAudioContext);

    assert.equal(manager.setAmbience({ location: 'farm', hour: 8, weather: 'sunny' }), true);
    assert.equal(context.bufferSources.length, 1);
    assert.equal(context.oscillators.length, 2);
    assert.ok(context.gains[4].gain.cancelled);
    const firstTransitionCount = context.gains[4].gain.cancelCount;
    assert.equal(manager.setAmbience({ location: 'farm', hour: 8, weather: 'sunny' }), true);
    assert.equal(context.gains[4].gain.cancelCount, firstTransitionCount);
    assert.equal(context.bufferSources.length, 1);
    assert.equal(manager.setAmbience({ location: 'meadow', hour: 21, weather: 'rainy' }), true);
    assert.equal(context.bufferSources.length, 1);
    assert.ok(context.gains[4].gain.cancelled);
    assert.equal(context.gains[4].gain.timeConstant, 0.65);
    assert.ok(context.filters.length >= 2);

    manager.destroy();
});

test('el volumen ambiental respeta su ajuste y el silencio global', () => {
    let context;
    class RecordingAudioContext extends FakeAudioContext {
        constructor() {
            super();
            context = this;
        }
    }

    const manager = createAudioManager(RecordingAudioContext);
    assert.equal(manager.setAmbience({ location: 'forest', hour: 22, weather: 'sunny' }), true);
    assert.equal(manager.setAmbienceVolume(42), 42);
    assert.equal(manager.getAmbienceVolume(), 42);
    assert.equal(context.gains[3].gain.target, 0.42);
    assert.equal(manager.setEnabled(false), false);
    assert.equal(context.gains[0].gain.target, 0);
    assert.equal(manager.setEnabled(true), true);
    assert.equal(manager.getAmbienceVolume(), 42);
    manager.destroy();
});

test('solo considera descubierto un ambiente cuando la reproducción normal está activa', () => {
    const manager = createAudioManager(FakeAudioContext);

    assert.equal(manager.setAmbience({ location: 'farm', hour: 8, weather: 'sunny' }), true);
    assert.equal(manager.isAmbienceAudible(), false);
    assert.equal(manager.start(), true);
    assert.equal(manager.isAmbienceAudible(), true);
    manager.setEnabled(false);
    assert.equal(manager.isAmbienceAudible(), false);
    manager.destroy();
});

test('el catálogo ambiental enumera las 64 combinaciones disponibles', () => {
    const catalog = getAmbienceCatalog();

    assert.equal(catalog.length, 64);
    assert.equal(new Set(catalog.map((entry) => entry.key)).size, 64);
    assert.ok(catalog.every((entry) => entry.label && entry.scene.location && Number.isFinite(entry.scene.hour)));
});

test('la preescucha ambiental no inicia música y respeta el silencio', () => {
    let context;
    class RecordingAudioContext extends FakeAudioContext {
        constructor() {
            super();
            context = this;
        }
    }

    const manager = createAudioManager(RecordingAudioContext);
    manager.setMusicVolume(37);
    manager.setAmbienceVolume(0);
    assert.equal(manager.previewAmbience({ location: 'forest', hour: 21, weather: 'rainy' }, 0.02), false);
    manager.setAmbienceVolume(42);

    assert.equal(manager.previewAmbience({ location: 'forest', hour: 21, weather: 'rainy' }, 0.02), true);
    assert.equal(context.oscillators.length, 4);
    assert.equal(manager.getMusicVolume(), 37);
    assert.equal(context.gains[0].gain.value, 0);
    assert.ok(Math.abs(context.gains[1].gain.value - 0.18 * 0.37) < 1e-12);
    assert.equal(manager.setEnabled(false), false);
    assert.equal(manager.previewAmbience({ location: 'farm', hour: 12, weather: 'sunny' }, 0.02), false);

    manager.setEnabled(true);
    manager.setEffectsVolume(65);
    manager.setAmbienceVolume(40);
    try {
        manager.setAmbience({ location: 'house', hour: 12, weather: 'sunny' });
        assert.equal(manager.start(), true);
        const effectsGain = context.gains[2].gain.target;
        const ambienceGain = context.gains[3].gain.target;

        assert.equal(manager.getMusicTrack(), 'brisa');
        assert.equal(manager.setMusicTrack('ronda'), true);
        assert.equal(manager.getMusicTrack(), 'ronda');
        assert.equal(manager.setMusicTrack('inventada'), false);
        assert.equal(manager.getMusicTrack(), 'ronda');
        assert.equal(context.gains[2].gain.target, effectsGain);
        assert.equal(context.gains[3].gain.target, ambienceGain);
        assert.equal(manager.play('confirm'), true);
        assert.equal(context.gains[2].gain.target, effectsGain);
    } finally {
        manager.destroy();
    }
});

test('asigna una pista distinta y disponible a cada zona', () => {
    const manager = createAudioManager(FakeAudioContext);
    const tracks = MUSIC_ZONES.map(({ location }) => manager.getLocationTrack(location));

    assert.deepEqual(tracks, MUSIC_ZONES.map(({ track }) => track));
    assert.equal(new Set(tracks).size, MUSIC_ZONES.length);
    assert.ok(tracks.every((track) => manager.setMusicTrack(track)));
    manager.destroy();
});

test('las melodías de las ocho zonas son distintas', () => {
    const melodies = MUSIC_ZONES.map(({ track }) => captureMusicTrack(track).melody);

    assert.equal(new Set(melodies.map((melody) => JSON.stringify(melody))).size, MUSIC_ZONES.length);
});

test('el tempo de cada tema está entre 58 y 84 bpm', () => {
    const tempos = MUSIC_ZONES.map(({ track }) => captureMusicTrack(track).bpm);

    assert.ok(tempos.every((bpm) => bpm >= 58 && bpm <= 84));
});