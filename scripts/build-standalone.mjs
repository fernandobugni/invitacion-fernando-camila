#!/usr/bin/env node
/**
 * Genera invitacion-standalone.html: un único archivo con CSS, JS,
 * fuentes, fotos y audio embebidos en base64. Funciona sin internet
 * al abrirlo en un navegador.
 *
 * OJO: Google Drive no renderiza HTML, aunque esté todo inline.
 * Este archivo sirve para abrirlo localmente o subirlo a un hosting.
 *
 * Uso: node scripts/build-standalone.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const dataUri = (rel, mime) => {
  const buffer = fs.readFileSync(path.join(ROOT, rel));
  return `data:${mime};base64,${buffer.toString("base64")}`;
};

let html = read("index.html");

/* ---------- fuentes y estilos ---------- */

const fontsCss = read("assets/css/fonts.css").replace(
  /url\(\.\.\/fonts\/([^)]+\.woff2)\)/g,
  (_match, file) => `url("${dataUri(`assets/fonts/${file}`, "font/woff2")}")`
);
const stylesCss = read("assets/css/styles.css");

html = html.replace(/<link rel="preload"[^>]*>\s*/, "");
html = html.replace(
  /<link rel="stylesheet" href="assets\/css\/fonts\.css">\s*<link rel="stylesheet" href="assets\/css\/styles\.css">/,
  `<style>\n${fontsCss}\n${stylesCss}\n</style>`
);

/* ---------- hojas decorativas (se repiten en varios lugares) ---------- */

const ramaUri = dataUri("assets/img/rama.svg", "image/svg+xml");
html = html.replaceAll('src="assets/img/rama.svg"', `src="${ramaUri}"`);

/* Las fotos de historia las vuelve a setear main.js desde config;
   dejamos un GIF transparente para no duplicar el base64. */
const blank = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
html = html.replace(/src="assets\/photos\/[^"]+"/g, `src="${blank}"`);

/* ---------- mapa de assets para config.js ---------- */

const photoMime = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};
const assetMap = {};
const photosDir = path.join(ROOT, "assets", "photos");
for (const file of fs.readdirSync(photosDir).sort()) {
  const ext = path.extname(file).toLowerCase();
  if (!photoMime[ext]) continue;
  assetMap[`assets/photos/${file}`] = dataUri(`assets/photos/${file}`, photoMime[ext]);
}
assetMap["assets/audio/ambiente.mp3"] = dataUri("assets/audio/ambiente.mp3", "audio/mpeg");

const override = `
/* ---- assets embebidos (versión standalone) ---- */
window.__INLINE_ASSETS__ = ${JSON.stringify(assetMap)};
(() => {
  const map = window.__INLINE_ASSETS__;
  const cfg = window.CONFIG;
  if (!cfg) return;
  const fix = (value) => (typeof value === "string" && map[value]) ? map[value] : value;
  if (cfg.galeria && Array.isArray(cfg.galeria.fotos)) {
    cfg.galeria.fotos.forEach((foto) => { foto.src = fix(foto.src); });
  }
  if (cfg.historia) {
    cfg.historia.fotoGrande = fix(cfg.historia.fotoGrande);
    cfg.historia.fotoChica = fix(cfg.historia.fotoChica);
  }
  if (cfg.invitado && cfg.invitado.foto) cfg.invitado.foto = fix(cfg.invitado.foto);
  if (cfg.cita) cfg.cita.foto = fix(cfg.cita.foto);
  if (cfg.cierre && cfg.cierre.foto) cfg.cierre.foto = fix(cfg.cierre.foto);
  if (cfg.audio) cfg.audio.src = fix(cfg.audio.src);
})();
`;

/* ---------- config + main inline ---------- */

const configJs = read("assets/js/config.js").replace(/<\/script/gi, "<\\/script");
const mainJs = read("assets/js/main.js").replace(/<\/script/gi, "<\\/script");

html = html.replace(
  /<script src="assets\/js\/config\.js"><\/script>\s*<script src="assets\/js\/main\.js"><\/script>/,
  () => `<script>\n${configJs}\n</script>\n<script>\n${override}\n</script>\n<script>\n${mainJs}\n</script>`
);

/* ---------- aviso y salida ---------- */

html = html.replace(
  "<head>",
  "<head>\n  <!-- Versión standalone: todos los assets están embebidos. Para editar, usá config.js y regenerá con scripts/build-standalone.mjs. -->"
);

const leftovers = [...html.matchAll(/\s(?:src|href)="(assets\/[^"]+)"/g)].map((m) => m[1]);
const output = path.join(ROOT, "invitacion-standalone.html");
fs.writeFileSync(output, html);

const sizeMb = (fs.statSync(output).size / 1024 / 1024).toFixed(2);
console.log(`Standalone generado: ${output} (${sizeMb} MB)`);
if (leftovers.length) {
  console.warn("Quedaron referencias externas:", [...new Set(leftovers)]);
  process.exitCode = 1;
} else {
  console.log("Sin referencias a assets externos.");
}
