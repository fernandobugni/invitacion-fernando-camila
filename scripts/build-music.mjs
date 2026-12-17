#!/usr/bin/env node
/**
 * Genera la música de fondo de la invitación (48 s, estéreo, 44.1 kHz).
 *
 * Es una pieza instrumental original de clima acústico y cálido en Sol mayor,
 * a 80 BPM: guitarra acústica punteada (Karplus-Strong), melodía suave de
 * piano/teclas, bajo redondo, colchón de cuerdas y percusión liviana
 * (bombo, shaker y palmas muy suaves).
 * Dura exactamente 16 compases de 4/4 (48 s) para que el loop sea perfecto.
 *
 * Escribe un WAV temporal y lo codifica a MP3 con ffmpeg.
 *
 * Uso: node scripts/build-music.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_MP3 = path.join(ROOT, "assets", "audio", "ambiente.mp3");
const TMP_WAV = path.join(ROOT, "build", "audio", "ambiente.wav");

const SR = 44100;
const DURATION = 48;
const TOTAL = SR * DURATION;
const BPM = 80;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const BARS = 16; // 16 compases * 3 s = 48 s exactos

const dryL = new Float32Array(TOTAL);
const dryR = new Float32Array(TOTAL);
const wetL = new Float32Array(TOTAL); // bus de reverb
const wetR = new Float32Array(TOTAL);

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

/* RNG determinista para que el resultado sea reproducible */
const mulberry32 = (seed) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rng = mulberry32(20261120);

const panGains = (pan) => {
  const a = ((pan + 1) * Math.PI) / 4;
  return [Math.cos(a), Math.sin(a)];
};

const mix = (buf, idx, value) => {
  if (idx >= 0 && idx < TOTAL) buf[idx] += value;
};

const mixStereo = (start, i, value, gl, gr, send = 0) => {
  const idx = start + i;
  if (idx < 0 || idx >= TOTAL) return;
  dryL[idx] += value * gl;
  dryR[idx] += value * gr;
  if (send) {
    wetL[idx] += value * gl * send;
    wetR[idx] += value * gr * send;
  }
};

/* ---------- instrumentos ---------- */

/* Cuerda pulsada (Karplus-Strong), timbre cálido tipo arpa/ukelele */
function addPluck(tStart, midi, gain, pan, dur = 1.15) {
  const f = midiToHz(midi);
  const delayLen = Math.max(2, Math.round(SR / f));
  const line = new Float32Array(delayLen);
  let lp = 0;
  for (let i = 0; i < delayLen; i++) {
    const noise = rng() * 2 - 1;
    lp += 0.5 * (noise - lp);
    line[i] = lp;
  }
  let mean = 0;
  for (let i = 0; i < delayLen; i++) mean += line[i];
  mean /= delayLen;
  for (let i = 0; i < delayLen; i++) line[i] -= mean;

  const [gl, gr] = panGains(pan);
  const start = Math.round(tStart * SR);
  const len = Math.floor(dur * SR);
  const damp = 0.9955;
  const fade = Math.floor(0.05 * SR);
  let idx = 0;

  for (let i = 0; i < len; i++) {
    const out = line[idx];
    const next = line[(idx + 1) % delayLen];
    line[idx] = damp * 0.5 * (out + next);
    idx = (idx + 1) % delayLen;
    const tail = i > len - fade ? (len - i) / fade : 1;
    const attack = i < 40 ? i / 40 : 1;
    mixStereo(start, i, out * gain * attack * tail, gl, gr, 0.55);
  }
}

/* Teclado cálido (tipo piano eléctrico suave) para la melodía */
function addKeys(tStart, midi, gain, pan, dur = 1.8) {
  const f = midiToHz(midi);
  const partials = [
    { ratio: 1, amp: 1, decay: 1.5 },
    { ratio: 2.0, amp: 0.24, decay: 2.6 },
    { ratio: 3.0, amp: 0.08, decay: 4.0 },
    { ratio: 4.02, amp: 0.03, decay: 5.8 },
  ];
  const [gl, gr] = panGains(pan);
  const start = Math.round(tStart * SR);
  const len = Math.floor(dur * SR);
  const fade = Math.floor(0.12 * SR);

  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const attack = Math.min(1, t / 0.014);
    let s = 0;
    for (const p of partials) {
      if (f * p.ratio > 12000) continue;
      s += p.amp * Math.sin(2 * Math.PI * f * p.ratio * t) * Math.exp(-t * p.decay);
    }
    const trem = 0.94 + 0.06 * Math.sin(2 * Math.PI * 4.6 * t);
    const tail = i > len - fade ? (len - i) / fade : 1;
    mixStereo(start, i, s * attack * trem * tail * gain, gl, gr, 0.7);
  }
}

/* Campanilla / celesta brillante para la melodía */
function addBell(tStart, midi, gain, pan, ring = 1.5) {
  const f = midiToHz(midi);
  const partials = [
    { ratio: 1, amp: 1, decay: 3.0 },
    { ratio: 2.0, amp: 0.34, decay: 4.8 },
    { ratio: 3.01, amp: 0.15, decay: 6.5 },
    { ratio: 4.2, amp: 0.06, decay: 8.5 },
  ];
  const [gl, gr] = panGains(pan);
  const start = Math.round(tStart * SR);
  const len = Math.floor(ring * SR);
  const fade = Math.floor(0.04 * SR);

  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const attack = Math.min(1, t / 0.004);
    let s = 0;
    for (const p of partials) {
      if (f * p.ratio > 15000) continue;
      s += p.amp * Math.sin(2 * Math.PI * f * p.ratio * t) * Math.exp(-t * p.decay);
    }
    const tail = i > len - fade ? (len - i) / fade : 1;
    mixStereo(start, i, s * attack * tail * gain, gl, gr, 0.75);
  }
}

/* Colchón de cuerdas: acordes suaves con dos osciladores desafinados */
function addPad(tStart, notes, gain) {
  const dur = BAR + 0.45;
  const len = Math.floor(dur * SR);
  const attack = 0.45 * SR;
  const release = 0.55 * SR;
  const pans = [-0.35, 0.28, -0.12, 0.38];

  notes.forEach((midi, n) => {
    const f = midiToHz(midi);
    const [gl, gr] = panGains(pans[n % pans.length]);
    const detune = 1.0025;
    const detune2 = 0.9975;
    const start = Math.round((tStart - 0.12) * SR);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      let env = 1;
      if (i < attack) env = 0.5 - 0.5 * Math.cos((Math.PI * i) / attack);
      else if (i > len - release) env = 0.5 - 0.5 * Math.cos((Math.PI * (len - i)) / release);
      const lfo = 0.88 + 0.12 * Math.sin(2 * Math.PI * 0.22 * (tStart + t) + n);
      const w1 = 2 * Math.PI * f * detune * t;
      const w2 = 2 * Math.PI * f * detune2 * t;
      const s1 = Math.sin(w1) + 0.35 * Math.sin(2 * w1) + 0.12 * Math.sin(3 * w1);
      const s2 = Math.sin(w2) + 0.35 * Math.sin(2 * w2) + 0.12 * Math.sin(3 * w2);
      const v = ((s1 + s2) * 0.5) * env * lfo * gain;
      mixStereo(start, i, v, gl, gr, 0.5);
    }
  });
}

/* Bajo cálido y redondito */
function addBass(tStart, midi, dur, gain) {
  const f = midiToHz(midi);
  const start = Math.round(tStart * SR);
  const len = Math.floor(dur * SR);
  const rel = Math.floor(0.045 * SR);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const attack = 1 - Math.exp(-t * 500);
    const env = attack * Math.exp(-t * 1.4);
    const w = 2 * Math.PI * f * t;
    const s = Math.sin(w) + 0.32 * Math.exp(-t * 7) * Math.sin(2 * w) + 0.08 * Math.exp(-t * 12) * Math.sin(3 * w);
    const tail = i > len - rel ? (len - i) / rel : 1;
    const v = s * env * tail * gain;
    mix(dryL, start + i, v * 0.72);
    mix(dryR, start + i, v * 0.72);
  }
}

/* Bombo suave */
function addKick(tStart, gain) {
  const start = Math.round(tStart * SR);
  const len = Math.floor(0.32 * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const f = 46 + 90 * Math.exp(-t * 34);
    phase += (2 * Math.PI * f) / SR;
    const env = Math.exp(-t * 15) * (1 - Math.exp(-t * 450));
    const click = (rng() * 2 - 1) * Math.exp(-t * 180) * 0.12;
    const v = (Math.sin(phase) * env + click) * gain;
    mix(dryL, start + i, v);
    mix(dryR, start + i, v);
  }
}

/* Palmas / chasquido: ruido con pequeños rebotes */
function addClap(tStart, gain, pan = 0) {
  const start = Math.round(tStart * SR);
  const len = Math.floor(0.24 * SR);
  const [gl, gr] = panGains(pan);
  let lp1 = 0;
  let lp2 = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const n = rng() * 2 - 1;
    lp1 += 0.55 * (n - lp1); // suaviza agudos
    const hp = n - lp1; // realza medios-altos
    lp2 += 0.5 * (hp - lp2);
    let env = Math.exp(-t * 26);
    if (t < 0.045) env *= 0.55 + 0.45 * Math.cos((2 * Math.PI * t) / 0.015);
    const v = lp2 * env * gain * 1.6;
    mixStereo(start, i, v, gl, gr, 0.35);
  }
}

/* Shaker: ruido agudo muy corto */
function addShaker(tStart, gain, pan) {
  const start = Math.round(tStart * SR);
  const len = Math.floor(0.085 * SR);
  const [gl, gr] = panGains(pan);
  let prev = 0;
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const n = rng() * 2 - 1;
    const hp = n - prev;
    prev = n;
    lp += 0.72 * (hp - lp);
    const env = (1 - Math.exp(-t * 260)) * Math.exp(-t * 58);
    const v = lp * env * gain;
    mixStereo(start, i, v, gl, gr, 0.18);
  }
}

/* ---------- arreglo ---------- */

const progression = [
  { root: 43, fifth: 50, voicing: [55, 59, 62, 67], pad: [55, 59, 62, 67] }, // G
  { root: 42, fifth: 50, voicing: [57, 62, 66, 69], pad: [54, 57, 62, 66] }, // D/F#
  { root: 40, fifth: 47, voicing: [55, 59, 64, 67], pad: [52, 55, 59, 64] }, // Em
  { root: 36, fifth: 43, voicing: [55, 60, 64, 67], pad: [48, 55, 60, 64] }, // C
];

const phraseA = [
  [[74, 0, 1.5], [76, 1.5, 0.5], [74, 2, 1], [71, 3, 1]],
  [[69, 0, 1.5], [71, 1.5, 0.5], [69, 2, 2]],
  [[71, 0, 1], [74, 1, 1], [76, 2, 1.5], [74, 3.5, 0.5]],
  [[72, 0, 1.5], [71, 1.5, 0.5], [69, 2, 2]],
];

const phraseB = [
  [[71, 0, 1], [74, 1, 1], [79, 2, 1.5], [78, 3.5, 0.5]],
  [[78, 0, 1], [76, 1, 1], [74, 2, 2]],
  [[76, 0, 0.5], [74, 0.5, 0.5], [71, 1, 1], [74, 2, 1], [76, 3, 1]],
  [[74, 0, 1.5], [72, 1.5, 0.5], [71, 2, 2]],
];

const arpA = [0, 1, 2, 3, 2, 1, 2, 3];
const arpB = [0, 2, 1, 3, 2, 3, 1, 2];

const barTime = (bar) => bar * BAR;

for (let bar = 0; bar < BARS; bar++) {
  const tBar = barTime(bar);
  const isIntro = bar < 2;
  const isOutro = bar >= 14;
  const cycle = bar < 2 ? -1 : Math.floor((bar - 2) / 4);
  const pos = bar < 2 ? bar % 4 : (bar - 2) % 4;
  const chord = progression[isOutro ? (bar - 14) : pos];

  /* --- pad de cuerdas --- */
  addPad(tBar, chord.pad, 0.036);

  /* --- guitarra acústica punteada (8 corcheas) --- */
  const pattern = bar % 2 === 0 ? arpA : arpB;
  for (let step = 0; step < 8; step++) {
    const onBeat = step % 2 === 0;
    const note = chord.voicing[pattern[step]];
    const t = tBar + step * (BEAT / 2) + (rng() - 0.5) * 0.014;
    const vel = (onBeat ? 0.175 : 0.115) * (0.9 + rng() * 0.2);
    addPluck(t, note, vel, (step % 2 === 0 ? -0.22 : 0.22) + (rng() - 0.5) * 0.1, 1.6);
  }

  /* --- bajo --- */
  if (!isIntro && !isOutro) {
    addBass(tBar, chord.root, BEAT * 1.4, 0.32);
    addBass(tBar + BEAT * 2.5, chord.root, BEAT * 0.9, 0.26);
    addBass(tBar + BEAT * 3.5, chord.fifth, BEAT * 0.45, 0.2);
  } else if (bar === 1) {
    addBass(tBar, chord.root, BEAT * 1.6, 0.24);
    addBass(tBar + BEAT * 2, chord.root, BEAT * 1.6, 0.24);
  } else if (isOutro) {
    addBass(tBar, chord.root, BEAT * 2.6, 0.24);
  }

  /* --- percusión liviana --- */
  if (bar === 1 || isOutro) {
    for (let s = 0; s < 8; s++) {
      addShaker(tBar + s * (BEAT / 2), s % 2 === 1 ? 0.04 : 0.018, s % 2 ? 0.3 : -0.3);
    }
  }
  if (!isIntro && !isOutro) {
    addKick(tBar, 0.22);
    addKick(tBar + BEAT * 2.5, 0.17);
    for (let s = 0; s < 8; s++) {
      addShaker(tBar + s * (BEAT / 2), s % 2 === 1 ? 0.05 : 0.022, s % 2 ? 0.3 : -0.3);
    }
    if (cycle >= 1) {
      addClap(tBar + BEAT, 0.07, -0.15);
      addClap(tBar + BEAT * 3, 0.07, 0.15);
    }
  }

  /* --- melodía cálida de teclado --- */
  if (!isIntro && !isOutro) {
    const phrase = cycle % 2 === 0 ? phraseA : phraseB;
    for (const [midi, beat, beats] of phrase[pos]) {
      const hold = Math.max(1.1, beats * BEAT * 1.5);
      const pan = (midi - 74) / 26; // leve paneo según la altura
      addKeys(tBar + beat * BEAT, midi, 0.12, Math.max(-0.4, Math.min(0.4, pan)), hold);
    }
  }

  /* --- destellos suaves de campana al final de algunas frases --- */
  if (bar === 1 || bar === 9 || bar === 13) {
    const notes = [74, 79, 83, 86];
    notes.forEach((midi, n) => {
      addBell(tBar + BEAT * 3 + n * (BEAT / 4), midi, 0.035, n % 2 ? 0.4 : -0.4, 1.1);
    });
  }
  if (bar === 15) {
    [[71, 0], [74, 0.75], [79, 1.5]].forEach(([midi, beat]) => {
      addKeys(tBar + beat * BEAT, midi, 0.085, 0.1, 1.6);
    });
  }
}

/* ---------- reverb (Freeverb simplificado) ---------- */

function allpass(input, delaySamples, feedback = 0.5) {
  const out = new Float32Array(TOTAL);
  const buf = new Float32Array(delaySamples);
  let idx = 0;
  for (let i = 0; i < TOTAL; i++) {
    const x = input[i];
    const bufout = buf[idx];
    out[i] = -x + bufout;
    buf[idx] = x + bufout * feedback;
    idx = (idx + 1) % delaySamples;
  }
  return out;
}

function reverbChannel(input, combDelays, allpassDelays, feedback, damp) {
  const out = new Float32Array(TOTAL);
  for (const delay of combDelays) {
    const buf = new Float32Array(delay);
    let idx = 0;
    let store = 0;
    for (let i = 0; i < TOTAL; i++) {
      const x = input[i];
      const y = buf[idx];
      store = y * (1 - damp) + store * damp;
      buf[idx] = x + store * feedback;
      out[i] += y * 0.25;
      idx = (idx + 1) % delay;
    }
  }
  let res = out;
  for (const d of allpassDelays) res = allpass(res, d);
  return res;
}

const wetLRev = reverbChannel(wetL, [1116, 1277, 1356, 1422], [556, 441], 0.76, 0.28);
const wetRRev = reverbChannel(wetR, [1139, 1300, 1379, 1445], [579, 464], 0.76, 0.28);

/* ---------- mezcla final y normalización ---------- */

const outL = new Float32Array(TOTAL);
const outR = new Float32Array(TOTAL);
let peak = 0;
for (let i = 0; i < TOTAL; i++) {
  const l = dryL[i] + wetLRev[i] * 0.9;
  const r = dryR[i] + wetRRev[i] * 0.9;
  outL[i] = l;
  outR[i] = r;
  peak = Math.max(peak, Math.abs(l), Math.abs(r));
}

const fadeIn = Math.floor(0.015 * SR);
const fadeOut = Math.floor(0.02 * SR);
// Normaliza dejando un margen cómodo y suaviza picos con tanh
const drive = 0.9 / peak;
let rms = 0;
for (let i = 0; i < TOTAL; i++) {
  let l = Math.tanh(outL[i] * drive * 1.05);
  let r = Math.tanh(outR[i] * drive * 1.05);
  let env = 1;
  if (i < fadeIn) env = i / fadeIn;
  else if (i > TOTAL - fadeOut) env = (TOTAL - i) / fadeOut;
  l *= env * 0.96;
  r *= env * 0.96;
  outL[i] = l;
  outR[i] = r;
  rms += l * l + r * r;
}
rms = Math.sqrt(rms / (TOTAL * 2));
console.log(
  `Pico original: ${peak.toFixed(3)} · RMS final: ${(20 * Math.log10(rms)).toFixed(1)} dBFS`
);

/* ---------- WAV 16-bit estéreo ---------- */

fs.mkdirSync(path.dirname(TMP_WAV), { recursive: true });
const dataSize = TOTAL * 4;
const wav = Buffer.alloc(44 + dataSize);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + dataSize, 4);
wav.write("WAVE", 8);
wav.write("fmt ", 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(dataSize, 40);
for (let i = 0; i < TOTAL; i++) {
  const l = Math.max(-1, Math.min(1, outL[i]));
  const r = Math.max(-1, Math.min(1, outR[i]));
  wav.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}
fs.writeFileSync(TMP_WAV, wav);

/* ---------- MP3 con ffmpeg ---------- */

const ff = spawnSync(
  "ffmpeg",
  ["-y", "-loglevel", "error", "-i", TMP_WAV, "-codec:a", "libmp3lame", "-b:a", "128k", "-ar", "44100", "-ac", "2", OUT_MP3],
  { stdio: "inherit" }
);
if (ff.status !== 0) {
  console.error("No se pudo codificar el MP3. ¿Está instalado ffmpeg?");
  process.exit(1);
}
fs.rmSync(path.join(ROOT, "build", "audio"), { recursive: true, force: true });
console.log(`Música generada: ${OUT_MP3}`);
