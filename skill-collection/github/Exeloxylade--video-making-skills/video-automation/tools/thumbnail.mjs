// thumbnail.mjs - make a 1280x720 YouTube thumbnail from a frame of the rendered video + 2-4 bold words.
// Usage:
//   node thumbnail.mjs --video <mp4> --at 12.5 --words "300 vs A LOT" [--accent "#f2c230"] [--big "7,000"]
//                      [--side left|right] [--out <png>] [--vertical]
// Rules baked in (research rule 12): 2-4 huge words, one accent word (last word), high contrast stroke,
// frame brightened + saturated, text on the emptier side. --big adds a giant number badge.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, writeFileSync, readFileSync, mkdtempSync } from "node:fs";
import { join, dirname, resolve, basename } from "node:path";
import { homedir, tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const puppeteer = require(join(homedir(), ".kiro", "crew", "skills", "map-video", "scripts", "node_modules", "puppeteer-core"));

const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const video = resolve(opt("--video") || join(opt("--project", "."), "renders", "thumb-source.mp4")), at = opt("--at", "3"), words = opt("--words", "WATCH THIS");
const accent = opt("--accent", "#f2c230"), big = opt("--big", ""), side = opt("--side", "left");
const vertical = a.includes("--vertical");
const W = vertical ? 1080 : 1280, H = vertical ? 1920 : 720;
const out = resolve(opt("--out", opt("--project") ? join(resolve(opt("--project")), "renders", "thumb.png")
                                                  : join(dirname(video), basename(video, ".mp4") + "-thumb.png")));
const tmp = mkdtempSync(join(tmpdir(), "thumb-"));
const frame = join(tmp, "f.jpg");
// --project <dir>: render the frame from the composition itself with captions + source chips hidden
// (a frame from the MP4 has the burned-in captions). Falls back to the video frame.
const proj = opt("--project");
let src = video;
if (proj) {
  const base0 = join(homedir(), ".cache", "hyperframes", "chrome", "chrome-headless-shell");
  let ex0; for (const v of readdirSync(base0)) for (const i of readdirSync(join(base0, v))) { const p = join(base0, v, i, "chrome-headless-shell.exe"); if (existsSync(p)) ex0 = p; }
  const b0 = await puppeteer.launch({ executablePath: ex0, headless: true, args: ["--no-sandbox", "--allow-file-access-from-files", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p0 = await b0.newPage();
  const root = readFileSync(join(resolve(proj), "index.html"), "utf8");
  const vw = /data-width="(\d+)"/.exec(root), vh = /data-height="(\d+)"/.exec(root);
  await p0.setViewport({ width: vw ? +vw[1] : 1920, height: vh ? +vh[1] : 1080 });
  await p0.goto(pathToFileURL(join(resolve(proj), "index.html")).href, { waitUntil: "networkidle0" });
  await p0.evaluate((t) => {
    window.dispatchEvent(new CustomEvent("hf-seek", { detail: { time: t, waitUntil() {} } }));
    if (window.__timelines && window.__timelines.main) window.__timelines.main.seek(t);
    // hide captions, source chips and photo credit chips (any id/class containing cap / src / cred)
    document.querySelectorAll("#capHost, #srcHost, #cap, #src, .credit, [id*='cred' i], [class*='cred' i]")
      .forEach((e) => { e.style.visibility = "hidden"; });
  }, +at);
  await new Promise((r) => setTimeout(r, 400));
  src = join(tmp, "raw.png"); await p0.screenshot({ path: src }); await b0.close();
}
execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...(proj ? [] : ["-ss", String(at)]), "-i", src, "-frames:v", "1",
  "-vf", `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},eq=saturation=1.35:contrast=1.08:brightness=0.03`, frame]);
const b64 = readFileSync(frame).toString("base64");
const ws = words.trim().split(/\s+/), last = ws.pop();
const fs = vertical ? 170 : Math.round(150 - Math.max(0, words.length - 12) * 4);
const html = `<!doctype html><html><head><style>
*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,"Segoe UI",sans-serif}
#bg{position:absolute;inset:0;background:url(data:image/jpeg;base64,${b64}) center/cover}
#shade{position:absolute;inset:0;background:linear-gradient(${side === "left" ? "90deg" : "270deg"},rgba(0,0,0,.72) 0%,rgba(0,0,0,.35) 45%,rgba(0,0,0,0) 70%)}
#t{position:absolute;${vertical ? "left:60px;right:60px;top:180px;text-align:center" : (side === "left" ? "left:56px" : "right:56px") + ";top:50%;transform:translateY(-50%);width:62%;" + (side === "left" ? "" : "text-align:right")};
  font-weight:900;font-size:${fs}px;line-height:.92;letter-spacing:-.03em;color:#fff;-webkit-text-stroke:${vertical ? 16 : 12}px #000;paint-order:stroke fill;text-transform:uppercase}
#t .a{color:${accent}}
#big{position:absolute;${vertical ? "left:0;right:0;bottom:260px;text-align:center" : (side === "left" ? "right:50px" : "left:50px") + ";bottom:40px"};
  font-weight:900;font-size:${Math.round((vertical ? 260 : 170) * Math.min(1, 5 / Math.max(5, big.length)))}px;max-width:${vertical ? W - 80 : Math.round(W * 0.36)}px;line-height:.9;color:${accent};-webkit-text-stroke:12px #000;paint-order:stroke fill;letter-spacing:-.04em}
</style></head><body><div id="bg"></div><div id="shade"></div>
<div id="t">${ws.join(" ")} <span class="a">${last}</span></div>${big ? `<div id="big">${big}</div>` : ""}</body></html>`;
const hp = join(tmp, "t.html"); writeFileSync(hp, html);
const base = join(homedir(), ".cache", "hyperframes", "chrome", "chrome-headless-shell");
let exe; for (const v of readdirSync(base)) for (const i of readdirSync(join(base, v))) { const p = join(base, v, i, "chrome-headless-shell.exe"); if (existsSync(p)) exe = p; }
const br = await puppeteer.launch({ executablePath: exe, headless: true, args: ["--no-sandbox", "--allow-file-access-from-files"] });
const pg = await br.newPage(); await pg.setViewport({ width: W, height: H });
await pg.goto(pathToFileURL(hp).href, { waitUntil: "load" }); await new Promise((r) => setTimeout(r, 300));
await pg.screenshot({ path: out }); await br.close();
console.log("thumbnail:", out);
