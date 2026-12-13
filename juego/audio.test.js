'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { createAudioManager, resolveAmbienceProfile } = require('./audio.js');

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
    setValueAtTime() {}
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