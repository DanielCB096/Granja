(function (global) {
    'use strict';

    const MELODY = [
        72, 76, 79, 84, 79, 76, 72, 76,
        77, 81, 84, 89, 84, 81, 77, null,
        76, 79, 84, 88, 84, 79, 76, 79,
        74, 79, 83, 86, 83, 79, 74, null
    ];
    const ARPEGGIOS = [
        [48, 55, 60, 64, 67, 64, 60, 55],
        [41, 48, 53, 57, 60, 57, 53, 48],
        [45, 52, 57, 60, 64, 60, 57, 52],
        [43, 50, 55, 59, 62, 59, 55, 50]
    ];
    const BASS_NOTES = [48, 41, 45, 43];
    const STEP_DURATION = 60 / 112 / 2;
    function createMusicTrack(transpose, phraseOffset) {
        const melody = MELODY.slice(phraseOffset).concat(MELODY.slice(0, phraseOffset))
            .map((note) => note === null ? null : note + transpose);
        return {
            melody,
            arpeggios: ARPEGGIOS.map((chord) => chord.map((note) => note + transpose)),
            bassNotes: BASS_NOTES.map((note) => note + transpose)
        };
    }
    const MUSIC_TRACKS = {
        brisa: { melody: MELODY, arpeggios: ARPEGGIOS, bassNotes: BASS_NOTES },
        ronda: createMusicTrack(2, 8),
        sendero: createMusicTrack(-5, 16),
        orilla: createMusicTrack(-2, 24),
        cielo: createMusicTrack(5, 4)
    };
    const EFFECTS = {
        confirm: { notes: [79, 84], interval: 0.07, duration: 0.09, wave: 'square', volume: 0.07 },
        dialogue: { notes: [76, 81], interval: 0.08, duration: 0.1, wave: 'square', volume: 0.055 },
        menu: { notes: [72, 79], interval: 0.06, duration: 0.1, wave: 'triangle', volume: 0.065 },
        plant: { notes: [60, 64, 67, 72], interval: 0.055, duration: 0.12, wave: 'triangle', volume: 0.08 },
        water: { notes: [84, 79, 76], interval: 0.085, duration: 0.11, wave: 'sine', volume: 0.07 },
        harvest: { notes: [72, 76, 79, 84], interval: 0.07, duration: 0.14, wave: 'square', volume: 0.08 },
        reward: { notes: [76, 81, 84, 88], interval: 0.065, duration: 0.13, wave: 'square', volume: 0.075 },
        buy: { notes: [67, 76, 84], interval: 0.08, duration: 0.12, wave: 'triangle', volume: 0.075 },
        cook: { notes: [67, 72, 76, 79], interval: 0.07, duration: 0.14, wave: 'triangle', volume: 0.075 },
        decorate: { notes: [60, 67, 76], interval: 0.075, duration: 0.12, wave: 'triangle', volume: 0.07 },
        travel: { notes: [72, 79, 84, 91], interval: 0.08, duration: 0.15, wave: 'square', volume: 0.07 },
        door: { notes: [55, 60], interval: 0.1, duration: 0.12, wave: 'triangle', volume: 0.065 },
        sleep: { notes: [72, 67, 64], interval: 0.16, duration: 0.28, wave: 'triangle', volume: 0.065 },
        evolve: { notes: [72, 79, 84, 91, 96], interval: 0.075, duration: 0.16, wave: 'square', volume: 0.08 },
        step: { notes: [48], interval: 0.04, duration: 0.045, wave: 'triangle', volume: 0.022 },
        stepDirt: { notes: [45], interval: 0.04, duration: 0.055, wave: 'triangle', volume: 0.026 },
        stepStone: { notes: [69], interval: 0.04, duration: 0.035, wave: 'square', volume: 0.018 },
        stepWood: { notes: [57], interval: 0.04, duration: 0.05, wave: 'triangle', volume: 0.023 },
        stepWater: { notes: [74], interval: 0.04, duration: 0.075, wave: 'sine', volume: 0.018 },
        error: { notes: [62, 58], interval: 0.12, duration: 0.16, wave: 'square', volume: 0.045 }
    };
    const AMBIENCE_ZONES = {
        farm: { tones: [196, 392], air: 0.11, cutoff: 950 },
        house: { tones: [110, 164.81], air: 0.025, cutoff: 360 },
        village: { tones: [146.83, 220], air: 0.065, cutoff: 560 },
        meadow: { tones: [261.63, 392], air: 0.16, cutoff: 1450 },
        forest: { tones: [164.81, 246.94], air: 0.13, cutoff: 820 },
        lookout: { tones: [130.81, 196], air: 0.18, cutoff: 1150 },
        greenhouse: { tones: [220, 329.63], air: 0.055, cutoff: 1000 },
        'grandma-house': { tones: [123.47, 185], air: 0.035, cutoff: 420 }
    };
    const AMBIENCE_PERIODS = {
        dawn: { frequency: 1.08, level: 0.92 },
        day: { frequency: 1, level: 1 },
        dusk: { frequency: 0.94, level: 0.78 },
        night: { frequency: 0.82, level: 0.58 }
    };
    const AMBIENCE_LOCATION_LABELS = {
        farm: 'Granja',
        house: 'Casa',
        village: 'Villa Semilla',
        meadow: 'Prado',
        forest: 'Bosque de los Susurros',
        lookout: 'Mirador de las constelaciones',
        greenhouse: 'Invernadero',
        'grandma-house': 'Casa de la abuela'
    };
    const AMBIENCE_PERIOD_DETAILS = {
        dawn: { hour: 7, label: 'Amanecer' },
        day: { hour: 12, label: 'Día' },
        dusk: { hour: 18, label: 'Atardecer' },
        night: { hour: 21, label: 'Noche' }
    };
    const AMBIENCE_WEATHER_LABELS = { sunny: 'Despejado', rainy: 'Lluvia' };

    const FOOTSTEP_EFFECTS = {
        dirt: 'stepDirt',
        stone: 'stepStone',
        wood: 'stepWood',
        water: 'stepWater'
    };

    function frequencyForMidi(note) {
        return 440 * Math.pow(2, (note - 69) / 12);
    }

    function resolveAmbienceProfile(scene) {
        const location = scene && Object.hasOwn(AMBIENCE_ZONES, scene.location) ? scene.location : 'farm';
        const hour = scene && Number.isFinite(scene.hour) ? ((scene.hour % 24) + 24) % 24 : 12;
        const period = hour >= 20 || hour < 6 ? 'night' : hour < 9 ? 'dawn' : hour < 17 ? 'day' : 'dusk';
        const weather = scene && scene.weather === 'rainy' ? 'rainy' : 'sunny';
        const zone = AMBIENCE_ZONES[location];
        const time = AMBIENCE_PERIODS[period];
        const rain = weather === 'rainy';
        const level = time.level * (rain ? 0.76 : 1);

        return {
            key: `${location}:${period}:${weather}`,
            location,
            period,
            weather,
            toneFrequencies: zone.tones.map((frequency) => frequency * time.frequency),
            toneLevel: 0.012 * level,
            airLevel: zone.air * level * (rain ? 0.68 : 1),
            airCutoff: zone.cutoff * (rain ? 0.72 : 1),
            rainLevel: rain ? (location === 'house' || location === 'grandma-house' ? 0.045 : 0.075) : 0
        };
    }

    function getAmbienceCatalog() {
        return Object.keys(AMBIENCE_ZONES).flatMap((location) => Object.keys(AMBIENCE_PERIODS).flatMap((period) =>
            Object.keys(AMBIENCE_WEATHER_LABELS).map((weather) => {
                const periodDetails = AMBIENCE_PERIOD_DETAILS[period];
                const scene = { location, hour: periodDetails.hour, weather };
                const profile = resolveAmbienceProfile(scene);
                return {
                    key: profile.key,
                    label: `${AMBIENCE_LOCATION_LABELS[location]} · ${periodDetails.label} · ${AMBIENCE_WEATHER_LABELS[weather]}`,
                    location,
                    period,
                    weather,
                    scene
                };
            })
        ));
    }

    function createFootstepPlayer(audio, interval = 0.34) {
        const stepInterval = Number.isFinite(interval) && interval > 0 ? interval : 0.34;
        let elapsed = 0;

        function update(delta, surface, moving) {
            if (!moving) {
                elapsed = 0;
                return false;
            }
            if (!Number.isFinite(delta) || delta <= 0) {
                return false;
            }

            elapsed += delta;
            if (elapsed < stepInterval) {
                return false;
            }
            elapsed %= stepInterval;

            const effect = FOOTSTEP_EFFECTS[surface];
            return Boolean(effect && audio && typeof audio.play === 'function' && audio.play(effect));
        }

        return {
            reset() {
                elapsed = 0;
            },
            update
        };
    }

    function createAudioManager(AudioContextConstructor) {
        const AudioContextClass = AudioContextConstructor || global.AudioContext || global.webkitAudioContext;
        let context = null;
        let masterGain = null;
        let musicGain = null;
        let effectsGain = null;
        let ambienceGain = null;
        let airGain = null;
        let rainGain = null;
        let toneGains = [];
        let toneOscillators = [];
        let airFilter = null;
        let rainFilter = null;
        let noiseSource = null;
        let timer = null;
        let enabled = true;
        let musicVolume = 100;
        let effectsVolume = 100;
        let ambienceVolume = 55;
        let started = false;
        let musicStep = 0;
        let musicTrackId = 'brisa';
        let nextNoteTime = 0;
        let ambienceKey = null;
        let ambienceUnavailable = false;
        let previewNodes = [];
        let previewGainNode = null;
        let previewTimer = null;

        function createAmbienceGraph() {
            ambienceGain = context.createGain();
            airGain = context.createGain();
            rainGain = context.createGain();
            ambienceGain.gain.value = ambienceVolume / 100;
            airGain.gain.value = 0;
            rainGain.gain.value = 0;
            ambienceGain.connect(masterGain);

            airFilter = context.createBiquadFilter();
            airFilter.type = 'lowpass';
            airFilter.frequency.value = 900;
            rainFilter = context.createBiquadFilter();
            rainFilter.type = 'highpass';
            rainFilter.frequency.value = 800;

            const sampleRate = context.sampleRate || 44100;
            const noiseBuffer = context.createBuffer(1, sampleRate * 2, sampleRate);
            const noise = noiseBuffer.getChannelData(0);
            for (let index = 0; index < noise.length; index += 1) {
                noise[index] = (Math.random() * 2 - 1) * 0.25;
            }
            noiseSource = context.createBufferSource();
            noiseSource.buffer = noiseBuffer;
            noiseSource.loop = true;
            noiseSource.connect(airFilter);
            airFilter.connect(airGain);
            airGain.connect(ambienceGain);
            noiseSource.connect(rainFilter);
            rainFilter.connect(rainGain);
            rainGain.connect(ambienceGain);
            noiseSource.start();

            toneOscillators = [];
            toneGains = [];
            for (const wave of ['sine', 'triangle']) {
                const oscillator = context.createOscillator();
                const gain = context.createGain();
                oscillator.type = wave;
                oscillator.frequency.value = 196;
                gain.gain.value = 0;
                oscillator.connect(gain);
                gain.connect(ambienceGain);
                oscillator.start();
                toneOscillators.push(oscillator);
                toneGains.push(gain);
            }
        }

        function ensureContext() {
            if (!AudioContextClass) {
                ambienceUnavailable = true;
                return false;
            }
            if (context) {
                return true;
            }

            try {
                context = new AudioContextClass();
                masterGain = context.createGain();
                musicGain = context.createGain();
                effectsGain = context.createGain();
                masterGain.gain.value = 0;
                musicGain.gain.value = 0.18 * musicVolume / 100;
                effectsGain.gain.value = 0.8 * effectsVolume / 100;
                musicGain.connect(masterGain);
                effectsGain.connect(masterGain);
                masterGain.connect(context.destination);
                createAmbienceGraph();
                return true;
            } catch (error) {
                context = null;
                ambienceUnavailable = true;
                return false;
            }
        }

        function rampGain(parameter, value, time, timeConstant = 0.045) {
            parameter.cancelScheduledValues(time);
            parameter.setTargetAtTime(value, time, timeConstant);
        }

        function stopAmbiencePreview() {
            if (previewTimer !== null) {
                global.clearTimeout(previewTimer);
                previewTimer = null;
            }
            for (const node of previewNodes) {
                if (typeof node.stop === 'function') {
                    try {
                        node.stop();
                    } catch {}
                }
                if (typeof node.disconnect === 'function') {
                    try {
                        node.disconnect();
                    } catch {}
                }
            }
            previewNodes = [];
            previewGainNode = null;
        }

        function previewAmbience(scene, durationSeconds = 2) {
            if (!enabled || ambienceVolume <= 0 || !scene || !ensureContext()) {
                return false;
            }
            stopAmbiencePreview();
            const profile = resolveAmbienceProfile(scene);

            try {
                const time = context.currentTime;
                if (context.state === 'suspended') {
                    Promise.resolve(context.resume()).catch(() => {});
                }
                const previewGain = context.createGain();
                previewGain.gain.value = 0;
                previewGain.connect(context.destination);
                rampGain(previewGain.gain, ambienceVolume / 100, time, 0.04);
                previewGainNode = previewGain;
                previewNodes.push(previewGain);

                profile.toneFrequencies.forEach((frequency, index) => {
                    const oscillator = context.createOscillator();
                    const gain = context.createGain();
                    previewNodes.push(oscillator, gain);
                    oscillator.type = index === 0 ? 'sine' : 'triangle';
                    oscillator.frequency.value = frequency;
                    gain.gain.value = profile.toneLevel * (index === 0 ? 1 : 0.55);
                    oscillator.connect(gain);
                    gain.connect(previewGain);
                    oscillator.start();
                });

                const airFilter = context.createBiquadFilter();
                airFilter.type = 'lowpass';
                airFilter.frequency.value = profile.airCutoff;
                const airGainNode = context.createGain();
                airGainNode.gain.value = profile.airLevel;
                const rainFilterNode = context.createBiquadFilter();
                rainFilterNode.type = 'highpass';
                rainFilterNode.frequency.value = 800;
                const rainGainNode = context.createGain();
                rainGainNode.gain.value = profile.rainLevel;
                const noise = context.createBufferSource();
                previewNodes.push(noise, airFilter, airGainNode, rainFilterNode, rainGainNode);
                noise.buffer = noiseSource.buffer;
                noise.loop = true;
                noise.connect(airFilter);
                airFilter.connect(airGainNode);
                airGainNode.connect(previewGain);
                noise.connect(rainFilterNode);
                rainFilterNode.connect(rainGainNode);
                rainGainNode.connect(previewGain);
                noise.start();

                const duration = Number.isFinite(durationSeconds)
                    ? Math.max(0.05, Math.min(5, durationSeconds))
                    : 2;
                previewTimer = global.setTimeout(stopAmbiencePreview, duration * 1000);
                return true;
            } catch (error) {
                stopAmbiencePreview();
                return false;
            }
        }

        function setAmbience(scene) {
            if (ambienceUnavailable) {
                return false;
            }
            const profile = resolveAmbienceProfile(scene);
            if (context && ambienceKey === profile.key) {
                return true;
            }
            if (!ensureContext()) {
                return false;
            }

            const time = context.currentTime;
            rampGain(airGain.gain, profile.airLevel, time, 0.65);
            rampGain(rainGain.gain, profile.rainLevel, time, 0.65);
            rampGain(airFilter.frequency, profile.airCutoff, time, 0.65);
            profile.toneFrequencies.forEach((frequency, index) => {
                rampGain(toneOscillators[index].frequency, frequency, time, 0.65);
                rampGain(toneGains[index].gain, profile.toneLevel * (index === 0 ? 1 : 0.55), time, 0.65);
            });
            ambienceKey = profile.key;
            return true;
        }

        function playTone(note, time, duration, wave, volume, destination) {
            const oscillator = context.createOscillator();
            const envelope = context.createGain();
            const endTime = time + duration;
            oscillator.type = wave;
            oscillator.frequency.setValueAtTime(frequencyForMidi(note), time);
            envelope.gain.setValueAtTime(0.0001, time);
            envelope.gain.linearRampToValueAtTime(volume, time + Math.min(0.012, duration / 4));
            envelope.gain.setValueAtTime(volume, time + duration * 0.65);
            envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);
            oscillator.connect(envelope);
            envelope.connect(destination);
            oscillator.start(time);
            oscillator.stop(endTime + 0.015);
        }

        function scheduleMusicStep(index, time) {
            const track = MUSIC_TRACKS[musicTrackId];
            const bar = Math.floor(index / 8);
            const beat = index % 8;
            const melodyNote = track.melody[index];
            if (melodyNote !== null) {
                playTone(melodyNote, time, STEP_DURATION * 0.72, 'square', 0.12, musicGain);
            }
            playTone(track.arpeggios[bar][beat], time, STEP_DURATION * 0.62, 'triangle', 0.045, musicGain);
            if (beat === 0 || beat === 4) {
                playTone(track.bassNotes[bar] - 12, time, STEP_DURATION * 1.65, 'triangle', 0.11, musicGain);
            }
        }

        function scheduleMusic() {
            if (!enabled || !context) {
                timer = null;
                return;
            }
            const horizon = context.currentTime + 0.12;
            while (nextNoteTime < horizon) {
                scheduleMusicStep(musicStep, nextNoteTime);
                nextNoteTime += STEP_DURATION;
                musicStep = (musicStep + 1) % MUSIC_TRACKS[musicTrackId].melody.length;
            }
            timer = global.setTimeout(scheduleMusic, 25);
        }

        function setMusicTrack(trackId) {
            if (!Object.hasOwn(MUSIC_TRACKS, trackId)) {
                return false;
            }
            if (musicTrackId !== trackId) {
                musicTrackId = trackId;
                musicStep = 0;
                if (context) {
                    nextNoteTime = context.currentTime + 0.03;
                }
            }
            return true;
        }

        function start() {
            if (!enabled || !ensureContext()) {
                return false;
            }
            if (context.state === 'suspended') {
                Promise.resolve(context.resume()).catch(() => {});
            }
            if (timer === null) {
                rampGain(masterGain.gain, 0.66, context.currentTime);
                if (!started) {
                    nextNoteTime = context.currentTime + 0.05;
                    started = true;
                }
                scheduleMusic();
            }
            return true;
        }

        function play(effectName) {
            const effect = EFFECTS[effectName];
            if (!enabled || !effect || !start()) {
                return false;
            }
            const startTime = context.currentTime + 0.015;
            effect.notes.forEach((note, index) => {
                playTone(
                    note,
                    startTime + index * effect.interval,
                    effect.duration,
                    effect.wave,
                    effect.volume,
                    effectsGain
                );
            });
            return true;
        }

        function setEnabled(value) {
            enabled = Boolean(value);
            if (!enabled) {
                stopAmbiencePreview();
                if (timer !== null) {
                    global.clearTimeout(timer);
                    timer = null;
                }
                if (context) {
                    rampGain(masterGain.gain, 0, context.currentTime);
                }
            } else {
                start();
            }
            return enabled;
        }

        function setMusicVolume(value) {
            musicVolume = Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 100;
            if (context && musicGain) {
                rampGain(musicGain.gain, 0.18 * musicVolume / 100, context.currentTime);
            }
            return musicVolume;
        }

        function setEffectsVolume(value) {
            effectsVolume = Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 100;
            if (context && effectsGain) {
                rampGain(effectsGain.gain, 0.8 * effectsVolume / 100, context.currentTime);
            }
            return effectsVolume;
        }

        function setAmbienceVolume(value) {
            ambienceVolume = Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 55;
            if (context && ambienceGain) {
                rampGain(ambienceGain.gain, ambienceVolume / 100, context.currentTime);
            }
            if (context && previewGainNode) {
                rampGain(previewGainNode.gain, ambienceVolume / 100, context.currentTime);
            }
            return ambienceVolume;
        }

        function pause() {
            stopAmbiencePreview();
            if (timer !== null) {
                global.clearTimeout(timer);
                timer = null;
            }
            if (context && context.state === 'running') {
                Promise.resolve(context.suspend()).catch(() => {});
            }
        }

        function destroy() {
            pause();
            if (context) {
                Promise.resolve(context.close()).catch(() => {});
                context = null;
            }
            ambienceKey = null;
        }

        return {
            destroy,
            getAmbienceVolume: () => ambienceVolume,
            getEffectsVolume: () => effectsVolume,
            getMusicVolume: () => musicVolume,
            getMusicTrack: () => musicTrackId,
            isEnabled: () => enabled,
            isAmbienceAudible: () => Boolean(enabled && started && ambienceVolume > 0 && context && context.state === 'running'),
            pause,
            play,
            previewAmbience,
            setAmbience,
            setAmbienceVolume,
            setEffectsVolume,
            setEnabled,
            setMusicTrack,
            setMusicVolume,
            start
        };
    }

    const api = { createAudioManager, getAmbienceCatalog, resolveAmbienceProfile, createFootstepPlayer };
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    global.FarmAudio = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);