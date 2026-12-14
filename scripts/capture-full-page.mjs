#!/usr/bin/env node
/**
 * Captura la invitación completa como una imagen vertical (1080 × alto total)
 * para después generar el video MP4 con un scroll continuo.
 *
 * Requiere: Google Chrome y ffmpeg.
 * Uso: node scripts/capture-full-page.mjs
 */

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "build", "fullpage");
const PORT = 9341;
const W = 1080;
const H = 1920;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const chromeBin = process.env.CHROME || "google-chrome";
const pageUrl = pathToFileURL(path.join(ROOT, "index.html")).href + "?abrir=1&video=1";

const chrome = spawn(chromeBin, [
  "--headless=new",
  "--no-sandbox",
  "--disable-gpu",
  "--hide-scrollbars",
  "--force-prefers-reduced-motion",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${path.join(OUT, "chrome-profile")}`,
  `--window-size=${W},${H}`,
  "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getTarget() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((target) => target.type === "page");
      if (page) return page;
    } catch {
      // Chrome todavía no está listo
    }
    await sleep(250);
  }
  throw new Error("Chrome no respondió en el puerto de depuración.");
}

const target = await getTarget();
const ws = new WebSocket(target.webSocketDebuggerUrl);
const pending = new Map();
let nextId = 1;

const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});

ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (!msg.id || !pending.has(msg.id)) return;
  const { resolve, reject } = pending.get(msg.id);
  pending.delete(msg.id);
  if (msg.error) reject(new Error(msg.error.message));
  else resolve(msg.result);
});

await new Promise((resolve) => ws.addEventListener("open", resolve, { once: true }));
await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: W, height: H, deviceScaleFactor: 1, mobile: false,
});
await send("Page.navigate", { url: pageUrl });
await sleep(5000);

const evalJS = async (expression, awaitPromise = false) => {
  const res = await send("Runtime.evaluate", { expression, awaitPromise, returnByValue: true });
  return res.result?.value;
};

await evalJS("document.fonts.ready.then(() => true)", true);
await evalJS(`new Promise((resolve) => {
  const imgs = [...document.images];
  let left = imgs.length;
  if (!left) return resolve(true);
  const done = () => { if (--left <= 0) resolve(true); };
  imgs.forEach((img) => {
    if (img.complete) done();
    else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  });
  setTimeout(() => resolve(true), 8000);
})`, true);

const info = await evalJS(`({
  pageHeight: document.documentElement.scrollHeight,
  maxScroll: document.documentElement.scrollHeight - window.innerHeight
})`);
console.log("Página:", info.pageHeight, "px de alto. Capturando", Math.ceil(info.pageHeight / H), "tramos…");

const { pageHeight, maxScroll } = info;
const positions = [];
for (let y = 0; y < maxScroll; y += H) positions.push(y);
if (positions[positions.length - 1] !== maxScroll) positions.push(maxScroll);

for (let i = 0; i < positions.length; i++) {
  const y = positions[i];
  await evalJS(`window.scrollTo(0, ${y})`);
  await sleep(700);
  await evalJS(`new Promise((resolve) => {
    const pending = [...document.images].filter((img) => !img.complete);
    if (!pending.length) return resolve(true);
    let left = pending.length;
    const done = () => { if (--left <= 0) resolve(true); };
    pending.forEach((img) => {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
    setTimeout(() => resolve(true), 3000);
  })`, true);
  await sleep(250);
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  fs.writeFileSync(path.join(OUT, `seg-${String(i).padStart(2, "0")}.png`), Buffer.from(shot.data, "base64"));
  console.log(`  tramo ${i + 1}/${positions.length} (y=${y})`);
}

ws.close();
chrome.kill("SIGTERM");
await sleep(500);
fs.rmSync(path.join(OUT, "chrome-profile"), { recursive: true, force: true });

/* ---------- unir los tramos con ffmpeg ---------- */

const fullSegments = positions.length - 1;
const covered = fullSegments * H;
const finalCropOffset = Math.max(0, covered - maxScroll);
const finalHeight = pageHeight - covered;

const inputs = [];
for (let i = 0; i <= fullSegments; i++) {
  inputs.push("-i", path.join(OUT, `seg-${String(i).padStart(2, "0")}.png`));
}

let filter;
if (finalHeight > 0) {
  const crop = `[${fullSegments}:v]crop=${W}:${finalHeight}:0:${finalCropOffset}[last]`;
  const stack = [];
  for (let i = 0; i < fullSegments; i++) stack.push(`[${i}:v]`);
  stack.push("[last]");
  filter = `${crop};${stack.join("")}vstack=inputs=${fullSegments + 1}[out]`;
} else {
  const stack = [];
  for (let i = 0; i < fullSegments; i++) stack.push(`[${i}:v]`);
  filter = `${stack.join("")}vstack=inputs=${fullSegments}[stacked];[stacked]crop=${W}:${pageHeight}:0:0[out]`;
}

const outFile = path.join(OUT, "full-page.png");
const ff = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", filter, "-map", "[out]", "-frames:v", "1", outFile], { stdio: "inherit" });
if (ff.status !== 0) {
  console.error("No se pudo unir la imagen completa con ffmpeg.");
  process.exit(1);
}

fs.writeFileSync(path.join(OUT, "info.json"), JSON.stringify({ pageHeight, viewport: H, width: W, maxScroll, positions }, null, 2));

// Los tramos ya están unidos: no hace falta conservarlos.
for (const file of fs.readdirSync(OUT)) {
  if (file.startsWith("seg-") && file.endsWith(".png")) {
    fs.rmSync(path.join(OUT, file), { force: true });
  }
}

console.log("Imagen completa:", outFile);
