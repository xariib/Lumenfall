'use strict';

const fs = require('node:fs');
const path = require('node:path');
const scenes = require('./scenes.cjs');

const rate = 48000;
const duration = scenes.reduce((total, scene) => total + scene.seconds, 0);
const samples = Math.round(duration * rate);
const left = new Float32Array(samples);
const right = new Float32Array(samples);
const tau = 2 * Math.PI;
const hz = note => 440 * 2 ** ((note - 69) / 12);
let seed = 1931;
function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}

function add(start, length, volume, pan, oscillator) {
  const offset = Math.round(start * rate);
  const count = Math.min(samples - offset, Math.round(length * rate));
  const l = volume * Math.sqrt((1 - pan) / 2);
  const r = volume * Math.sqrt((1 + pan) / 2);
  for (let index = 0; index < count; index++) {
    const sample = oscillator(index / rate, length);
    left[offset + index] += l * sample;
    right[offset + index] += r * sample;
  }
}

function pad(at, length, note, volume, pan) {
  const frequency = hz(note);
  add(at, length, volume, pan, (t, d) => {
    const envelope = Math.min(t / .75, 1, (d - t) / .95);
    const detune = 1.1 + .26 * Math.sin(tau * .21 * t);
    return envelope * (
      .46 * Math.sin(tau * t * frequency) +
      .27 * Math.sin(tau * t * (frequency + detune)) +
      .13 * Math.sin(tau * t * (2 * frequency - .35)) +
      .08 * Math.sin(tau * t * (3 * frequency + .27))
    );
  });
}

function chime(at, note, volume, pan, tail = 1.6) {
  const frequency = hz(note);
  const oscillate = (t, d) => {
    const envelope = Math.min(t / .013, 1, (d - t) / .14);
    return envelope * (
      .65 * Math.sin(tau * t * frequency) * Math.exp(-t * 3.2) +
      .22 * Math.sin(tau * t * frequency * 2.003) * Math.exp(-t * 5.2) +
      .10 * Math.sin(tau * t * frequency * 3.01) * Math.exp(-t * 8.5) +
      .025 * Math.sin(tau * t * frequency * 4.17) * Math.exp(-t * 15)
    );
  };
  add(at, tail, volume, pan, oscillate);
  add(at + .22, tail, volume * .37, -pan * .8, oscillate);
  add(at + .47, tail, volume * .16, pan * .65, oscillate);
}

function drum(at, volume, tone = 49) {
  let hiss = 0;
  add(at, .70, volume, 0, (t, d) => {
    hiss += .22 * (noise() - hiss);
    const pitchSweep = 3.2 * (1 - Math.exp(-t * 25));
    return Math.min(t / .008, 1, (d - t) / .07) * (
      .87 * Math.sin(tau * (tone * t + pitchSweep)) * Math.exp(-t * 8) +
      .17 * hiss * Math.exp(-t * 44)
    );
  });
}

function sweep(at, length, volume) {
  let slow = 0;
  let fast = 0;
  add(at, length, volume, -.24, (t, d) => {
    const white = noise();
    slow += .013 * (white - slow);
    fast += .11 * (white - fast);
    const rise = Math.min((t / (d * .86)) ** 2, (d - t) / (d * .14), 1);
    return rise * (fast - slow);
  });
}

const harmony = [
  [38, 50, 57, 65, 64], [34, 50, 57, 65, 72], [41, 53, 60, 67, 69], [36, 48, 55, 62, 67],
  [38, 50, 57, 64, 65], [34, 46, 57, 62, 65], [36, 48, 55, 62, 67], [38, 50, 57, 65, 69],
  [34, 50, 57, 65, 72], [36, 48, 55, 62, 67], [38, 50, 57, 65, 69]
];
for (const [bar, notes] of harmony.entries()) {
  const start = bar * 4;
  for (const [index, note] of notes.entries()) {
    pad(Math.max(0, start - .13), bar === harmony.length - 1 ? duration - start + .13 : 4.58, note, index === 0 ? .09 : .037, (index - 2) * .27);
  }
  if (bar >= 2 && bar <= 9) {
    for (const [step, note] of [notes[1], notes[2], notes[3], notes[4] + 12, notes[2], notes[3], notes[4], notes[3]].entries()) {
      chime(start + .5 * step, note, bar >= 6 ? .055 : .038, step % 2 ? .54 : -.5, .95);
    }
  }
}

const melody = [
  [.0, 74], [1.50, 69], [3, 76], [3.75, 77],
  [5.50, 74], [6.25, 77], [7, 81], [8.5, 76], [10, 77], [11.5, 72], [12.5, 74], [14, 79],
  [15.50, 81], [17.25, 77], [18, 74], [19, 76], [20.25, 77], [21.5, 81], [22.25, 84], [23, 81],
  [24.5, 79], [25.25, 74], [26.5, 76], [27.5, 86], [28.5, 81], [29.5, 84], [30.5, 89],
  [31.25, 86], [32, 93], [32.75, 88], [33.5, 86], [34.5, 81],
  [35, 91], [35.75, 94], [36.5, 91], [37.25, 89], [38.5, 88],
  [39.5, 86], [40.25, 81], [41, 88], [42, 86]
];
for (const [index, [time, note]] of melody.entries()) {
  chime(time, note, time > 27 && time < 39.5 ? .155 : .125, (index % 3 - 1) * .22, time >= 39.5 ? 2.7 : 1.9);
}

for (const time of [0, 5.5, 10, 15.5, 21.5, 27.5, 31.5, 35, 39.5]) {
  drum(time, time >= 21.5 ? .28 : .20);
  if (time) sweep(time - .72, .79, time >= 21.5 ? .17 : .11);
}
for (const time of [8, 12, 14, 16.5, 18, 20, 22.5, 24, 26, 28.5, 29.5, 30, 31, 32, 32.5, 33.25, 34, 35.5, 36, 37, 37.5, 38.25, 39]) {
  drum(time, time >= 27.5 ? .15 : .10, time % 2 === 0 ? 53 : 78);
}
for (const [time, note] of [[6.5, 93], [11.25, 91], [16.4, 88], [23.15, 98], [23.26, 105], [27.6, 86], [32.4, 95]]) {
  chime(time, note, .071, .12, 1.15);
}

const wav = Buffer.alloc(44 + samples * 4);
wav.write('RIFF', 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(samples * 4, 40);
for (let index = 0; index < samples; index++) {
  const t = index / rate;
  const envelope = Math.max(0, Math.min(1, t / .055, (duration - t) / 1.15));
  wav.writeInt16LE(Math.round(32767 * envelope * Math.tanh(left[index] * 1.28)), 44 + 4 * index);
  wav.writeInt16LE(Math.round(32767 * envelope * Math.tanh(right[index] * 1.28)), 46 + 4 * index);
}
fs.writeFileSync(path.resolve(process.argv[2] || 'trailer-render', 'score.wav'), wav);
