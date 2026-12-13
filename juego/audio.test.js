'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { createAudioManager } = require('./audio.js');

class FakeAudioParam {
    cancelScheduledValues() {}
    exponentialRampToValueAtTime() {}
    linearRampToValueAtTime() {}
    setTargetAtTime(value) { this.target = value; }
    setValueAtTime() {}
}

class FakeAudioContext {
    constructor() {
        this.currentTime = 0;
        this.destination = {};
        this.state = 'running';
        this.oscillators = [];
        this.gains = [];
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
    assert.equal(manager.isEnabled(), true);
    manager.destroy();
});