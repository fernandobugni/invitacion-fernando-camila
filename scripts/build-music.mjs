#!/usr/bin/env node
/**
 * Genera la música de fondo de la invitación (48 s, estéreo, 44.1 kHz).
 *
 * Pieza instrumental original inspirada en el clima de la intro de
 * "On Top of the World" (Imagine Dragons): solo guitarra acústica,
 * con arpegios brillantes, rasgueos saltarines y una melodía original
 * punteada. En Do mayor y a 100 BPM.
 * No reproduce ninguna melodía existente.
 * Dura exactamente 20 compases de 4/4 (48 s) para que el loop sea perfecto.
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
const BPM = 100;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const BARS = 20; // 20 compases * 2.4 s = 48 s exactos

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
const rng = mulberry32(20261225);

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

/* Cuerda pulsada (Karplus-Strong), con brillo de guitarra acústica */
function addPluck(tStart, midi, gain, pan, dur = 1.05, damp = 0.9962) {
  const f = midiToHz(midi);
  const delayLen = Math.max(2, Math.round(SR / f));
  const line = new Float32Array(delayLen);
  let lp = 0;
  for (let i = 0; i < delayLen; i++) {
    const noise = rng() * 2 - 1;
    lp += 0.68 * (noise - lp);
    line[i] = lp;
  }
  let mean = 0;
  for (let i = 0; i < delayLen; i++) mean += line[i];
  mean /= delayLen;
  for (let i = 0; i < delayLen; i++) line[i] -= mean;

  const [gl, gr] = panGains(pan);
  const start = Math.round(tStart * SR);
  const len = Math.floor(dur * SR);
  const fade = Math.floor(0.045 * SR);
  let idx = 0;

  for (let i = 0; i < len; i++) {
    const out = line[idx];
    const next = line[(idx + 1) % delayLen];
    line[idx] = damp * 0.5 * (out + next);
    idx = (idx + 1) % delayLen;
    const tail = i > len - fade ? (len - i) / fade : 1;
    const attack = i < 28 ? i / 28 : 1;
    mixStereo(start, i, out * gain * attack * tail, gl, gr, 0.45);
  }
}

/* Rasgueo de guitarra: varias cuerdas con un pequeño barrido */
function addStrum(tStart, notes, gain, pan, up = false, dur = 1.05) {
  const ordered = up ? [...notes].reverse() : notes;
  const spread = up ? 0.008 : 0.012;
  ordered.forEach((midi, i) => {
    const jitter = (rng() - 0.5) * 0.004;
    const vel = gain * (0.88 + rng() * 0.24);
    addPluck(tStart + i * spread + jitter, midi, vel, pan + (i - 2) * 0.025, dur);
  });
}

/* Silbato: seno con vibrato suave y un poco de aire */
function addWhistle(tStart, midi, gain, pan, dur = 0.8) {
  const f = midiToHz(midi);
  const [gl, gr] = panGains(pan);
  const start = Math.round(tStart * SR);
  const len = Math.floor(dur * SR);
  const attack = Math.max(1, Math.floor(0.028 * SR));
  const release = Math.max(1, Math.floor(0.075 * SR));
  const baseInc = (2 * Math.PI * f) / SR;
  let phase = 0;
  let noiseLp = 0;

  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let env = 1;
    if (i < attack) env = i / attack;
    else if (i > len - release) env = (len - i) / release;
    const decay = 0.72 + 0.28 * Math.exp(-t * 1.6);
    const vibDepth = 0.0055 * Math.min(1, t / 0.16);
    const vib = 1 + vibDepth * Math.sin(2 * Math.PI * 5.3 * t);
    phase += baseInc * vib;
    const tone =
      Math.sin(phase) +
      0.16 * Math.sin(2 * phase) +
      0.045 * Math.sin(3 * phase);
    const noise = rng() * 2 - 1;
    noiseLp += 0.16 * (noise - noiseLp);
    const breath = noiseLp * 0.14 * (Math.sin(phase) > 0 ? 1 : 0.35);
    const v = (tone + breath) * env * decay * gain;
    mixStereo(start, i, v * 0.85, gl, gr, 0.85);
  }
}

/* Teclado cálido (tipo piano eléctrico suave) para acentos */
function addKeys(tStart, midi, gain, pan, dur = 1.4) {
  const f = midiToHz(midi);
  const partials = [
    { ratio: 1, amp: 1, decay: 1.7 },
    { ratio: 2.0, amp: 0.22, decay: 2.8 },
    { ratio: 3.0, amp: 0.07, decay: 4.2 },
  ];
  const [gl, gr] = panGains(pan);
  const start = Math.round(tStart * SR);
  const len = Math.floor(dur * SR);
  const fade = Math.floor(0.1 * SR);

  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const attack = Math.min(1, t / 0.012);
    let s = 0;
    for (const p of partials) {
      if (f * p.ratio > 12000) continue;
      s += p.amp * Math.sin(2 * Math.PI * f * p.ratio * t) * Math.exp(-t * p.decay);
    }
    const tail = i > len - fade ? (len - i) / fade : 1;
    mixStereo(start, i, s * attack * tail * gain, gl, gr, 0.65);
  }
}

/* Campanilla brillante para destellos */
function addBell(tStart, midi, gain, pan, ring = 1.1) {
  const f = midiToHz(midi);
  const partials = [
    { ratio: 1, amp: 1, decay: 3.4 },
    { ratio: 2.0, amp: 0.3, decay: 5.2 },
    { ratio: 3.01, amp: 0.12, decay: 7.0 },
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

/* Bajo cálido y redondito */
function addBass(tStart, midi, dur, gain) {
  const f = midiToHz(midi);
  const start = Math.round(tStart * SR);
  const len = Math.floor(dur * SR);
  const rel = Math.floor(0.04 * SR);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const attack = 1 - Math.exp(-t * 500);
    const env = attack * Math.exp(-t * 2.1);
    const w = 2 * Math.PI * f * t;
    const s = Math.sin(w) + 0.32 * Math.exp(-t * 7) * Math.sin(2 * w) + 0.07 * Math.exp(-t * 12) * Math.sin(3 * w);
    const tail = i > len - rel ? (len - i) / rel : 1;
    const v = s * env * tail * gain;
    mix(dryL, start + i, v * 0.72);
    mix(dryR, start + i, v * 0.72);
  }
}

/* Pisada / bombo suave */
function addStomp(tStart, gain) {
  const start = Math.round(tStart * SR);
  const len = Math.floor(0.3 * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const f = 42 + 95 * Math.exp(-t * 30);
    phase += (2 * Math.PI * f) / SR;
    const env = Math.exp(-t * 14) * (1 - Math.exp(-t * 420));
    const click = (rng() * 2 - 1) * Math.exp(-t * 160) * 0.1;
    const v = (Math.sin(phase) * env + click) * gain;
    mix(dryL, start + i, v);
    mix(dryR, start + i, v);
  }
}

/* Palmas: ruido con pequeños rebotes */
function addClap(tStart, gain, pan = 0) {
  const start = Math.round(tStart * SR);
  const len = Math.floor(0.22 * SR);
  const [gl, gr] = panGains(pan);
  let lp1 = 0;
  let lp2 = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const n = rng() * 2 - 1;
    lp1 += 0.55 * (n - lp1);
    const hp = n - lp1;
    lp2 += 0.52 * (hp - lp2);
    let env = Math.exp(-t * 27);
    if (t < 0.04) env *= 0.55 + 0.45 * Math.cos((2 * Math.PI * t) / 0.014);
    const v = lp2 * env * gain * 1.7;
    mixStereo(start, i, v, gl, gr, 0.35);
  }
}

/* Shaker: ruido agudo muy corto */
function addShaker(tStart, gain, pan) {
  const start = Math.round(tStart * SR);
  const len = Math.floor(0.075 * SR);
  const [gl, gr] = panGains(pan);
  let prev = 0;
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const n = rng() * 2 - 1;
    const hp = n - prev;
    prev = n;
    lp += 0.72 * (hp - lp);
    const env = (1 - Math.exp(-t * 280)) * Math.exp(-t * 62);
    const v = lp * env * gain;
    mixStereo(start, i, v, gl, gr, 0.18);
  }
}

/* Pandereta / jingle brillante */
function addTambourine(tStart, gain, pan) {
  const start = Math.round(tStart * SR);
  const len = Math.floor(0.16 * SR);
  const [gl, gr] = panGains(pan);
  let prev = 0;
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const n = rng() * 2 - 1;
    const hp = n - prev;
    prev = n;
    lp += 0.6 * (hp - lp);
    const env = (1 - Math.exp(-t * 180)) * Math.exp(-t * 34);
    const v = lp * env * gain;
    mixStereo(start, i, v, gl, gr, 0.3);
  }
}

/* ---------- arreglo ---------- */

/* Progresión de la intro: C(add9) – F – G – Dm7 */
const chords = [
  { bass: 36, fifth: 43, notes: [48, 55, 62, 64, 67] },       // C(add9): C3 G3 D4 E4 G4
  { bass: 41, fifth: 48, notes: [41, 48, 53, 57, 60, 65] },   // F: F2 C3 F3 A3 C4 F4
  { bass: 43, fifth: 50, notes: [43, 50, 55, 59, 62, 67] },   // G: G2 D3 G3 B3 D4 G4
  { bass: 38, fifth: 45, notes: [38, 45, 50, 53, 57, 60] },   // Dm7: D2 A2 D3 F3 A3 C4
];

const arpPattern = [0, 2, 3, 4, 3, 2, 3, 1];

/* Rasgueo saltarín con acentos y "chks" apagados en los contratiempos */
const strumPattern = [
  [0, false, 0.95, 1.0],
  [0.5, true, 0.38, 0.16],
  [1, false, 0.7, 0.8],
  [1.5, true, 0.42, 0.16],
  [2, false, 0.88, 1.0],
  [2.5, true, 0.38, 0.16],
  [3, false, 0.65, 0.75],
  [3.5, true, 0.48, 0.16],
];

/* Melodías originales de guitarra ([tiempo, nota MIDI, duración en tiempos]) */
const phraseA = [
  [[0, 76, 0.5], [0.5, 79, 0.5], [1, 76, 0.5], [2, 72, 0.75], [2.75, 74, 0.5], [3.25, 76, 0.5]],
  [[0, 77, 0.5], [0.5, 81, 0.5], [1, 79, 0.5], [1.5, 77, 0.5], [2, 74, 0.75], [2.75, 72, 0.5], [3.25, 74, 0.5]],
  [[0, 74, 0.5], [0.5, 79, 0.5], [1, 83, 0.75], [1.75, 81, 0.5], [2.25, 79, 0.5], [2.75, 74, 0.5], [3.25, 79, 0.75]],
  [[0, 77, 0.5], [0.5, 81, 0.5], [1, 79, 0.5], [1.5, 77, 0.5], [2, 74, 0.75], [2.75, 72, 0.5], [3.25, 74, 0.5], [3.75, 76, 0.25]],
];

const phraseB = [
  [[0, 79, 0.5], [0.5, 76, 0.5], [1, 79, 0.5], [1.5, 84, 0.75], [2.25, 83, 0.5], [2.75, 79, 0.5], [3.25, 76, 0.75]],
  [[0, 81, 0.5], [0.5, 79, 0.5], [1, 77, 0.5], [1.5, 74, 0.5], [2, 72, 0.75], [2.75, 74, 0.5], [3.25, 77, 0.5], [3.75, 79, 0.25]],
  [[0, 79, 0.5], [0.5, 83, 0.5], [1, 86, 0.75], [1.75, 83, 0.5], [2.25, 79, 0.5], [2.75, 83, 0.5], [3.25, 81, 0.75]],
  [[0, 81, 0.5], [0.5, 79, 0.5], [1, 77, 0.5], [1.5, 74, 0.5], [2, 77, 0.75], [2.75, 79, 0.5], [3.25, 81, 0.5], [3.75, 79, 0.25]],
];

const phraseTag = [
  [[0, 76, 0.75], [0.75, 79, 0.5], [1.25, 76, 0.5], [2, 72, 1], [3, 74, 0.5], [3.5, 76, 0.5]],
  [[0, 77, 0.75], [0.75, 81, 0.5], [1.25, 79, 0.5], [2, 77, 0.75], [2.75, 74, 0.5], [3.25, 72, 0.5], [3.75, 74, 0.25]],
  [[0, 79, 0.5], [0.5, 83, 0.5], [1, 81, 0.5], [1.5, 79, 0.5], [2, 74, 0.75], [2.75, 79, 0.5], [3.25, 83, 0.75]],
  [[0, 81, 0.5], [0.5, 77, 0.5], [1, 74, 0.5], [1.5, 72, 0.5], [2, 74, 1], [3, 76, 0.25], [3.25, 77, 0.25], [3.5, 79, 0.25], [3.75, 81, 0.25]],
];

const barTime = (bar) => bar * BAR;

for (let bar = 0; bar < BARS; bar++) {
  const tBar = barTime(bar);
  const chord = chords[bar % 4];
  const isIntro = bar < 4;
  const isMain = bar >= 4 && bar < 16;
  const isTag = bar >= 16;
  const cycle = Math.floor((bar - 4) / 4);
  const pos = (bar - 4 + 4) % 4;

  /* --- guitarra: arpegio en intro/bridge y rasgueo en el resto --- */
  if (isIntro || isTag) {
    for (let step = 0; step < 8; step++) {
      const pat = arpPattern[step];
      const note = chord.notes[pat];
      const onBeat = step % 2 === 0;
      const t = tBar + step * (BEAT / 2) + (rng() - 0.5) * 0.014;
      const vel = (onBeat ? 0.19 : 0.125) * (0.9 + rng() * 0.2);
      addPluck(t, note, vel, (step % 2 === 0 ? -0.24 : 0.24) + (rng() - 0.5) * 0.08, 1.45);
    }
    if (bar === 3 || (isTag && bar >= 17)) {
      const [beat, up, vel, dur] = strumPattern[6];
      addStrum(tBar + beat * BEAT, chord.notes, 0.055 * vel, 0.1, up, dur * 0.8);
    }
  } else {
    for (const [beat, up, vel, dur] of strumPattern) {
      const t = tBar + beat * BEAT + (rng() - 0.5) * 0.01;
      addStrum(t, chord.notes, 0.078 * vel, up ? 0.18 : -0.12, up, dur);
    }
    if (cycle >= 1) {
      for (let step = 0; step < 8; step += 2) {
        const note = chord.notes[arpPattern[step]];
        addPluck(tBar + step * (BEAT / 2), note, 0.06, step % 4 === 0 ? -0.3 : 0.3, 1.05);
      }
    }
  }

  /* --- melodía original punteada en la guitarra --- */
  let phrase = null;
  if (bar >= 4 && bar < 8) phrase = phraseA;
  else if (bar >= 8 && bar < 12) phrase = phraseB;
  else if (bar >= 12 && bar < 16) phrase = phraseA;
  else if (isTag) phrase = phraseTag;

  if (phrase) {
    for (const [beat, midi, beats] of phrase[pos]) {
      const hold = Math.max(0.22, beats * BEAT * 0.95);
      const pan = ((midi - 77) / 20) * 0.3;
      addPluck(
        tBar + beat * BEAT,
        midi,
        0.125,
        Math.max(-0.3, Math.min(0.3, pan)),
        hold + 0.25,
        0.9972
      );
    }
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

const fadeIn = Math.floor(0.02 * SR);
const fadeOut = Math.floor(0.06 * SR);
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
