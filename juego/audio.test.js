'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { createAudioManager } = require('./audio.js');

class FakeAudioParam {
    cancelScheduledValues() {}
    exponentialRampToValueAtTime() {}
    linearRampToValueAtTime() {}
    setTargetAtTime() {}
    setValueAtTime() {}
}

class FakeAudioContext {
    constructor() {
        this.currentTime = 0;
        this.destination = {};
        this.state = 'running';
        this.oscillators = [];
    }

    createGain() {
        return { connect() {}, gain: new FakeAudioParam() };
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

test('permite continuar sin Web Audio disponible', () => {
    class UnsupportedAudioContext {
        constructor() {
            throw new Error('Web Audio no disponible');
        }
    }

    const manager = createAudioManager(UnsupportedAudioContext);

    assert.equal(manager.start(), false);
    assert.equal(manager.play('confirm'), false);
    assert.equal(manager.isEnabled(), true);
    manager.destroy();
});