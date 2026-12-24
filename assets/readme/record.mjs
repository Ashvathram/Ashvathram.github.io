// Records the demo clips in README.md from the real site, one frame at a time.
// Needs Node 22+, Edge or Chrome, and Python with Pillow.
// Run from the repo root: node assets/readme/record.mjs [lens search pole skills]
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, existsSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "../..");
const BROWSER = process.env.BROWSER_PATH ?? [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium",
].find(existsSync);
const FRAME = 80, WIDTH = 600; // milliseconds per frame, clip width in pixels
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Runs in the page before the site's own scripts: a clock we control, repeatable randomness, a visible cursor.
function harness() {
  let now = 0, queue = new Map(), ids = 0, seed = 7;
  window.__seed = (n) => { seed = n; };
  Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  performance.now = () => now;
  window.requestAnimationFrame = (f) => { queue.set(++ids, f); return ids; };
  window.cancelAnimationFrame = (i) => queue.delete(i);
  Element.prototype.setPointerCapture = () => {};
  window.__step = (ms, act) => {
    for (let left = ms; left > 0; left -= 16) {
      const dt = Math.min(16, left); now += dt; act?.(dt);
      for (const a of document.getAnimations()) {
        const end = a.effect.getComputedTiming().endTime;
        a.pause();
        if (a.currentTime + dt >= end && end !== Infinity) a.finish(); else a.currentTime += dt;
      }
      const run = queue; queue = new Map(); run.forEach((f) => f(now));
    }
  };
  window.__cursor = (el, x, y, down) => {
    let c = document.getElementById("__c");
    if (!c) { document.body.insertAdjacentHTML("beforeend", '<svg id="__c" width="26" height="30" style="position:absolute;left:0;top:0;z-index:99999;pointer-events:none"><circle r="0"/><path d="M1 1V20L6 15.6L9.4 23L13 21.4L9.6 14.4H15.6Z" fill="#fff" stroke="#0b0f14" stroke-width="1.5"/></svg>'); c = document.getElementById("__c"); }
    const r = el.getBoundingClientRect();
    c.style.transform = `translate(${r.left + scrollX + x}px,${r.top + scrollY + y}px) scale(${down ? .82 : 1})`;
  };
  window.__point = (el, type, x, y) => {
    const r = el.getBoundingClientRect();
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, pointerType: "mouse", clientX: r.left + x, clientY: r.top + y }));
  };
  // Eased position along [seconds, x, y] keys.
  window.__along = (keys, t) => {
    let i = keys.findIndex((k) => k[0] > t); if (i < 0) return keys.at(-1).slice(1); if (!i) return keys[0].slice(1);
    const a = keys[i - 1], b = keys[i], u = (t - a[0]) / (b[0] - a[0]), e = u * u * (3 - 2 * u);
    return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
  };
}

// Each clip: what to frame, how long it runs, and a script that returns what happens at time t.
const CLIPS = {
  lens: { box: "#p-fadnet .demo", hide: ".demo .hint", secs: 9, setup() {
    const cv = document.getElementById("lens"), W = cv.clientWidth, H = cv.clientHeight, d = cv.width / W;
    const deal = () => { __seed(21); document.getElementById("lens-new").click(); };
    deal(); document.getElementById("lens-all").click(); __step(32);
    const cw = (W - 36) / 18, ch = (H - 16) / 7, img = cv.getContext("2d"), spots = [];
    for (let x = 0; x < 18; x++) for (let y = 0; y < 7; y++) {
      const px = 10 + x * cw + Math.floor(x / 6) * 8 + cw * .8, py = 8 + (y + .25) * ch, c = img.getImageData(px * d, py * d, 1, 1).data;
      if (c[0] > 245 && c[1] > 245) spots.push([10 + x * cw + Math.floor(x / 6) * 8 + cw / 2, 8 + (y + .5) * ch]);
    }
    if (spots.length !== 3) throw new Error("expected 3 hotspots, saw " + spots.length);
    deal();
    const [a, b, c] = spots, keys = [[0, 30, H - 30], [1.7, ...a], [2.3, ...a], [3.2, W * .36, H - a[1]], [4.4, ...b], [5, ...b], [6, W * .7, H - b[1]], [7.2, ...c], [9, c[0] + 14, c[1] + 8]];
    return (t) => { const p = __along(keys, t); __point(cv, "pointermove", ...p); __cursor(cv, ...p); };
  } },
  search: { box: "#p-rag .demo", hide: ".demo .hint", secs: 9, setup() {
    const s = document.getElementById("fusion-weight");
    const keys = [[0, 50, 0], [1, 50, 0], [2.4, 0, 0], [3.9, 0, 0], [5, 50, 0], [6, 50, 0], [7, 100, 0], [8.2, 100, 0], [9, 50, 0]];
    return (t) => {
      const v = Math.round(__along(keys, t)[0]);
      if (+s.value !== v) { s.value = v; s.dispatchEvent(new Event("input")); }
      __cursor(s, 8 + v / 100 * (s.clientWidth - 16) - 1, 15, true);
    };
  } },
  pole: { box: "#p-rl .demo", hide: ".demo .hint", css: "#pole{height:195px!important}", secs: 13, setup() {
    const box = document.querySelector("#p-rl .demo"), b = box.getBoundingClientRect();
    const mid = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left - b.left + r.width * .6, r.top - b.top + r.height * .55]; };
    const go = mid("pole-train"), left = mid("pole-left"), right = mid("pole-right");
    const keys = [[0, 300, 150], [1.1, 300, 150], [1.8, ...go], [6.4, ...go], [7.4, ...right], [9, ...right], [9.7, ...left], [13, ...left]];
    const clicks = [[2, "pole-train"], [8, "pole-right"], [10.2, "pole-left"]];
    return (t) => { while (clicks.length && t >= clicks[0][0]) { const id = clicks.shift()[1]; if (id === "pole-train") __seed(356); document.getElementById(id).click(); } __cursor(box, ...__along(keys, t), [2, 8, 10.2].some((c) => t >= c && t < c + .2)); };
  } },
  skills: { box: ".graph", css: ".graph{margin:0}#graph{height:calc(100% - 66px)!important}.graph .stat{height:66px}", wide: true, secs: 9, setup() {
    const cv = document.getElementById("graph"), stat = document.getElementById("graph-stats"), W = cv.clientWidth, H = cv.clientHeight, seen = {};
    __step(4000);
    for (let x = 4; x < W; x += 6) for (let y = 4; y < H; y += 6) {
      __point(cv, "pointermove", x, y);
      const n = stat.textContent.split(/ uses | is used in /); if (n.length < 2) continue;
      const s = seen[n[0]] ??= [0, 0, 0]; s[0] += x; s[1] += y; s[2]++;
    }
    const at = (n) => { if (!seen[n]) throw new Error("no node " + n); return [seen[n][0] / seen[n][2], seen[n][1] / seen[n][2]]; };
    __point(cv, "pointerleave", 0, 0); __step(100);
    const f = at("FADNet"), a = at("Ask Your Documents"), py = at("PostgreSQL");
    const keys = [[0, W * .5, H - 6], [1, ...f], [2, ...f], [3.1, W * .5, H * .5], [4, W * .3, H * .3], [4.8, ...f], [6, ...a], [7.3, ...a], [8.2, ...py], [9, ...py]];
    let held = false;
    return (t) => {
      const p = __along(keys, t), want = t > 1.9 && t < 4.85;
      if (want && !held) __point(cv, "pointerdown", ...p);
      if (!want && held) __point(cv, "pointerup", ...p);
      held = want; __point(cv, "pointermove", ...p); __cursor(cv, ...p, held);
    };
  } },
};

async function record(name) {
  const clip = CLIPS[name], tmp = mkdtempSync(join(tmpdir(), "clip-")), shots = join(tmp, "f"); mkdirSync(shots);
  const child = spawn(BROWSER, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${join(tmp, "p")}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  try {
    const portFile = join(tmp, "p", "DevToolsActivePort");
    for (let i = 0; i < 100 && !existsSync(portFile); i++) await wait(100);
    await wait(200);
    const port = readFileSync(portFile, "utf8").split("\n")[0];
    const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
    const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
    let id = 0; const waiting = new Map();
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { waiting.get(m.id)(m); waiting.delete(m.id); } };
    const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, (m) => (m.error ? no(new Error(m.error.message)) : ok(m.result))); ws.send(JSON.stringify({ id, method, params })); });
    const run = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description}`); return r.result.value; };
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: clip.wide ? 700 : 540, height: 900, deviceScaleFactor: 2, mobile: false });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
    await send("Page.addScriptToEvaluateOnNewDocument", { source: `(${harness})()` });
    await send("Page.navigate", { url: pathToFileURL(join(ROOT, "index.html")).href });
    await wait(2500);
    await run(`document.head.insertAdjacentHTML("beforeend", ${JSON.stringify(`<style>html{scroll-behavior:auto!important}.nav,header{visibility:hidden}${clip.hide ? `${clip.hide}{display:none!important}` : ""}${clip.css ?? ""}</style>`)}); document.querySelector(${JSON.stringify(clip.box)}).scrollIntoView({block:"center"}); (() => { const b = document.querySelector(${JSON.stringify(clip.box)}); b.style.cssText += ";display:flex;flex-direction:column;justify-content:center;height:" + b.offsetWidth * .6 + "px"; b.scrollIntoView({block:"center"}); })()`);
    await wait(700);
    await run(`__step(1200)`); await wait(300); await run(`__step(200)`);
    await run(`window.__act = (${clip.setup.toString().replace(/^setup/, "function")})(); window.__t = 0; __act(0); __step(16); 1`);
    const box = await run(`(() => { const r = document.querySelector(${JSON.stringify(clip.box)}).getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; })()`);
    const n = Math.round(clip.secs * 1000 / FRAME);
    for (let i = 0; i < n; i++) {
      const { data } = await send("Page.captureScreenshot", { format: "png", clip: { ...box, scale: WIDTH / box.width / 2 } });
      writeFileSync(join(shots, `${String(i).padStart(4, "0")}.png`), Buffer.from(data, "base64"));
      await run(`__step(${FRAME}, (dt) => { __t += dt / 1000; __act(__t); }); 1`);
    }
    ws.close();
    const out = join(HERE, `clip-${name}.gif`);
    const py = spawnSync("python", ["-c", GIF, shots, out, String(FRAME)], { encoding: "utf8" });
    if (py.status) throw new Error(py.stderr);
    console.log(name, py.stdout.trim());
  } finally {
    child.kill(); await wait(800);
    try { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { console.warn("left temporary files in", tmp); }
  }
}

// One shared palette for the whole clip, so nothing flickers.
const GIF = `
import glob, os, sys
from PIL import Image
src, out, ms = sys.argv[1:]
fs = [Image.open(f).convert("RGB") for f in sorted(glob.glob(src + "/*.png"))]
w, h = fs[0].size
pick = fs[::max(1, len(fs) // 12)]
sheet = Image.new("RGB", (w, h * len(pick)))
for i, f in enumerate(pick): sheet.paste(f, (0, i * h))
# Adaptive colours, plus the theme's accents exactly.
accents = bytes.fromhex("38e8a05ab4ffffb86bff7ab2b794ff4fd8e8e8c07ad7e0eaffffff8a9bb00b0f14141c26223041")
base = sheet.quantize(112, method=Image.Quantize.MEDIANCUT).getpalette()[:336]
pal = Image.new("P", (1, 1)); pal.putpalette(base + list(accents))
fs = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in fs]
fs[0].save(out, save_all=True, append_images=fs[1:], duration=int(ms), loop=0, optimize=False, disposal=1)
print(w, h, len(fs), "frames", os.path.getsize(out) // 1024, "KB")
`;

if (!BROWSER) throw new Error("Set BROWSER_PATH to Edge or Chrome");
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLIPS);
const results = await Promise.allSettled(names.map(record));
for (const r of results) if (r.status === "rejected") { console.error(r.reason.message); process.exitCode = 1; }
