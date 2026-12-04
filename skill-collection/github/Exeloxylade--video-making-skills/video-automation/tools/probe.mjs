// probe.mjs - open a HyperFrames index.html in headless Chrome, seek to times, and print JS errors
// plus the result of a JS expression. Fast debugging without a full check/snapshot.
// Usage: node probe.mjs <project-dir> "<js expression>" [t1,t2,...]
//   e.g. node probe.mjs . "document.getElementById('cap').innerHTML" 2,5
import { pathToFileURL } from "node:url";
import { join, resolve } from "node:path";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const puppeteer = require(join(homedir(), ".kiro", "crew", "skills", "map-video", "scripts", "node_modules", "puppeteer-core"));

const [dir = ".", expr = "1", times = "0"] = process.argv.slice(2);
function chrome() {
  const base = join(homedir(), ".cache", "hyperframes", "chrome", "chrome-headless-shell");
  for (const v of readdirSync(base)) for (const i of readdirSync(join(base, v))) {
    const p = join(base, v, i, "chrome-headless-shell.exe"); if (existsSync(p)) return p; }
}
const b = await puppeteer.launch({ executablePath: chrome(), headless: true, args: ["--allow-file-access-from-files", "--no-sandbox"] });
const page = await b.newPage();
await page.setViewport({ width: 1920, height: 1080 });
page.on("pageerror", (e) => console.log("PAGE ERROR:", e.message));
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warn") console.log("console." + m.type() + ":", m.text()); });
await page.goto(pathToFileURL(resolve(dir, "index.html")).href, { waitUntil: "networkidle0" });
for (const t of times.split(",").map(Number)) {
  const out = await page.evaluate((t, expr) => {
    window.dispatchEvent(new CustomEvent("hf-seek", { detail: { time: t, waitUntil() {} } }));
    if (window.__timelines && window.__timelines.main) window.__timelines.main.seek(t);
    try { return String(eval(expr)); } catch (e) { return "EVAL ERROR: " + e.message; }
  }, t, expr);
  console.log(`t=${t}: ${out.slice(0, 600)}`);
  if (process.env.SHOT) { const p = resolve(dir, `probe-${t}.png`); await page.screenshot({ path: p }); console.log("  shot", p); }
}
await b.close();
