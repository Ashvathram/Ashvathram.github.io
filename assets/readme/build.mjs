// Generates the animated SVGs used in README.md.
// Run from the repo root: node assets/readme/build.mjs
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = dirname(fileURLToPath(import.meta.url));
const C = {
  bg: "#0b0f14", bg2: "#111821", card: "#141c26", border: "#223041", text: "#d7e0ea",
  muted: "#8a9bb0", green: "#38e8a0", blue: "#5ab4ff", amber: "#ffb86b", pink: "#ff7ab2",
};
const MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Consolas,Menlo,monospace";
const SANS = "Inter,'Segoe UI',system-ui,-apple-system,Roboto,sans-serif";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r1 = (n) => Math.round(n * 10) / 10;

// Small seeded generator, so every build gives the same picture.
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function svg(file, w, h, title, css, body) {
  writeFileSync(join(OUT, file), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>
.m{font-family:${MONO}}.s{font-family:${SANS}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${body}
</svg>
`);
}

// Grid search. Returns cells in the order they were expanded, plus the path.
function search(cols, rows, wall, start, goal, astar) {
  const id = (x, y) => y * cols + x;
  const h = (x, y) => (astar ? Math.abs(x - goal[0]) + Math.abs(y - goal[1]) : 0);
  const g = new Map([[id(...start), 0]]);
  const from = new Map();
  const open = [{ x: start[0], y: start[1], f: h(...start), n: 0 }];
  const done = new Set();
  const order = [];
  let n = 0;
  while (open.length) {
    open.sort((a, b) => a.f - b.f || b.n * astar - a.n * astar || a.n - b.n);
    const c = open.shift();
    const k = id(c.x, c.y);
    if (done.has(k)) continue;
    done.add(k);
    order.push([c.x, c.y, g.get(k)]);
    if (c.x === goal[0] && c.y === goal[1]) break;
    for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
      const x = c.x + dx, y = c.y + dy;
      if (x < 0 || y < 0 || x >= cols || y >= rows || wall(x, y)) continue;
      const d = g.get(k) + 1;
      if (d < (g.get(id(x, y)) ?? Infinity)) {
        g.set(id(x, y), d);
        from.set(id(x, y), k);
        open.push({ x, y, f: d + h(x, y), n: ++n });
      }
    }
  }
  const path = [];
  for (let k = id(...goal); k !== undefined; k = from.get(k)) path.unshift([k % cols, Math.floor(k / cols)]);
  return { order, path };
}

// A timeline of [seconds, value] steps for one attribute. Holds each value until the next.
const steps = (attr, T, list) => {
  const l = list.filter((e, i) => !i || e[1] !== list[i - 1][1]);
  return `<animate attributeName="${attr}" dur="${T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${l.map(([t], i) => i ? +(t / T).toFixed(4) : 0).join(";")}" values="${l.map((e) => e[1]).join(";")}"/>`;
};
// The same, but gliding between [seconds, value] keys.
const glide = (attr, T, list) => {
  const l = [...(list[0][0] > 0 ? [[0, list[0][1]]] : []), ...list, ...(list.at(-1)[0] < T ? [[T, list.at(-1)[1]]] : [])];
  return `<animate attributeName="${attr}" dur="${T}s" repeatCount="indefinite" keyTimes="${l.map(([t]) => +(t / T).toFixed(4)).join(";")}" values="${l.map((e) => e[1]).join(";")}"/>`;
};
// SVG timelines ignore the reduced-motion setting, so moving art gets a still twin.
const STILL = `.st{display:none}@media (prefers-reduced-motion:reduce){.mv{display:none}.st{display:inline}}`;

/* ---------- banner: someone plays the maze from the home page ---------- */
function banner() {
  const F = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  };
  const cols = 80, rows = 17, p = 15, oy = 46, W = 1200, H = 392, T = 17;
  const letters = new Set();
  [..."ASHVATHRAM"].forEach((ch, i) => F[ch].forEach((row, y) => [...row].forEach((b, x) => {
    if (b === "1") letters.add(`${11 + i * 6 + x},${5 + y}`);
  })));
  const rand = rng(11), rocks = new Set(), drawn = new Set();
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const nearName = x > 8 && x < 72 && y > 3 && y < 13;
    if (!nearName && Math.abs(y - 8) > 1 && rand() < 0.09) rocks.add(`${x},${y}`);
  }
  const wall = (x, y) => { const k = `${x},${y}`; return letters.has(k) || rocks.has(k) || drawn.has(k); };
  const start = [3, 8];
  let goal = [76, 8];
  const sq = (x, y) => `M${x * p + 1.5} ${oy + y * p + 1.5}h12v12h-12z`;
  const at = ([x, y]) => [x * p + 7.5, oy + y * p + 7.5];
  const line = (path) => path.map((c, i) => (i ? "L" : "M") + at(c).join(" ")).join("");
  const solve = () => {
    const r = search(cols, rows, wall, start, goal, false);
    if (r.path.length < 2) throw new Error("Banner maze has no route");
    return r;
  };

  // 1. The first search floods the grid.
  const first = solve(), FLOOD = 3.2, waves = new Map();
  for (const [x, y, d] of first.order) waves.set(d, (waves.get(d) ?? "") + sq(x, y));
  const maxD = Math.max(...waves.keys());
  // Everything in this banner uses SVG timelines: mixed with CSS ones, the two clocks can drift apart.
  const flood = [...waves].map(([d, s]) => {
    const t = d / maxD * FLOOD + .05;
    return `<path d="${s}" fill="hsl(${r1(212 - 58 * d / maxD)} 80% 62%)" opacity="0">${glide("opacity", T, [[t, 0], [t + .07, 1], [t + 1, .26]])}</path>`;
  }).join("");
  const route = [[0, line(first.path)]], count = [[0, 0], [FLOOD + .9, first.path.length - 1]];
  const hand = [[0, at([44, 15])]], pin = [[0, at(goal)]], blocks = [];
  let t = FLOOD + 1.6;
  const redo = () => { const r = solve(); route.push([t, line(r.path)]); count.push([t, r.path.length - 1]); };

  // 2. A wall goes up under the name, and the route bends, then flips over the top.
  hand.push([t - .5, at([41, 12])]);
  for (let y = 12; y < rows; y++) {
    drawn.add(`41,${y}`); hand.push([t, at([41, y])]);
    if (!rocks.has(`41,${y}`)) blocks.push([t, sq(41, y)]);
    redo(); t += .32;
  }
  // 3. The goal is dragged away, with the route following it.
  t += .7;
  hand.push([t, at(goal)]); t += .5;
  const trail = [];
  for (const [x, y] of [[76, 14], [58, 14], [45, 14]]) {
    let [a, b] = trail.at(-1) ?? goal;
    while (a !== x || b !== y) { a += Math.sign(x - a); b += Math.sign(y - b); trail.push([a, b]); }
  }
  for (const c of trail) {
    if (wall(...c)) { t += .05; continue; }
    goal = c; hand.push([t, at(c)]); pin.push([t, at(c)]); redo(); t += .075;
  }
  if (t > T - 2) throw new Error(`Banner timeline is too long: ${t}`);

  const move = (list, body, cls = "") => `<g${cls}>${`<animateTransform attributeName="transform" type="translate" dur="${T}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${list.map(([s], i) => i ? +(s / T).toFixed(4) : 0).join(";")}" values="${list.map((e) => e[1].join(" ")).join(";")}"/>`}${body}</g>`;
  const dot = (col) => `<circle class="ring" r="9" fill="none" stroke="${col}" stroke-width="2"/><circle r="7" fill="${col}"/>`;
  const cursor = `<path d="M0 0V21L5.4 16.2L9 24L12.8 22.3L9.3 14.8H16.4Z" fill="#fff" stroke="${C.bg}" stroke-width="1.6"/>`;
  const seen = [...new Set(count.map((c) => c[1]))].filter(Boolean);
  const label = (n, extra = "") => `<text class="m" x="${W - 28}" y="28" font-size="17" text-anchor="end" fill="${C.amber}"${extra}>route: ${n} steps`;
  const counter = seen.map((n) => `${label(n, ` opacity="0"`)}${steps("opacity", T, count.map(([s, v]) => [s, v === n ? 1 : 0]))}</text>`).join("");
  const all = glide("opacity", T, [[0, 1], [T - .7, 1], [T - .1, 0], [T, 0]]);
  const name = [...letters].map((k) => sq(...k.split(",").map(Number))).join("");
  const lineCss = `fill="none" stroke="${C.amber}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const still = (c, col) => `<g transform="translate(${at(c).join(" ")})"><circle r="7" fill="${col}"/></g>`;
  svg("banner.svg", W, H, "Ashvathram: a maze built from the letters of the name. A search finds a route, a wall is drawn across it, the goal is dragged away, and the route changes each time", `
${STILL}
.ring{animation:p 2s ease-out infinite}@keyframes p{0%{transform:scale(.7);opacity:1}100%{transform:scale(2.1);opacity:0}}
.c{animation:b 1s steps(1) infinite}@keyframes b{50%{opacity:0}}`,
  `<defs><clipPath id="k"><rect width="${W}" height="${H}" rx="16"/></clipPath><filter id="g" x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation="9"/></filter></defs>
<g clip-path="url(#k)"><rect width="${W}" height="${H}" fill="${C.bg}"/>
<path d="${[...rocks].map((k) => sq(...k.split(",").map(Number))).join("")}" fill="#2a3949"/>
<g class="mv"><g>${all}${flood}</g></g><g class="st" opacity=".26">${[...waves].map(([d, s]) => `<path d="${s}" fill="hsl(${r1(212 - 58 * d / maxD)} 80% 62%)"/>`).join("")}</g>
<path d="${name}" fill="${C.green}" opacity=".5" filter="url(#g)"/><path d="${name}" fill="${C.green}"/>
<g class="mv"><g>${all}${blocks.map(([s, d]) => `<path d="${d}" fill="#dbe7f3" opacity="0">${steps("opacity", T, [[0, 0], [s, 1]])}</path>`).join("")}
<path d="${route[0][1]}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity="0" ${lineCss}>${steps("d", T, route)}${glide("stroke-dashoffset", T, [[FLOOD, 1], [FLOOD + .9, 0]])}${steps("opacity", T, [[0, 0], [FLOOD + .02, 1]])}</path>
<g transform="translate(${at(start).join(" ")})">${dot(C.blue)}</g>${move(pin, dot(C.pink))}<g opacity="0">${glide("opacity", T, [[FLOOD + .9, 0], [FLOOD + 1.1, 1], [t + .4, 1], [t + .8, 0]])}${move(hand, cursor)}</g></g></g>
<g class="st"><path d="${route[0][1]}" ${lineCss}/>${still(start, C.blue)}${still([76, 8], C.pink)}</g>
<rect width="${W}" height="44" fill="${C.bg2}"/><path d="M0 44.5H${W}" stroke="${C.border}"/>
<circle cx="26" cy="22" r="7" fill="#ff5f57"/><circle cx="48" cy="22" r="7" fill="#febc2e"/><circle cx="70" cy="22" r="7" fill="#28c840"/>
<text class="m" x="100" y="28" font-size="17" fill="${C.muted}"><tspan fill="${C.green}">~/ashvathram</tspan> $ ./maze --draw walls --drag goal</text><g class="mv">${counter}</g><g class="st">${label(first.path.length - 1)}</text></g>
<rect y="303" width="${W}" height="89" fill="${C.bg2}"/><path d="M0 303.5H${W}" stroke="${C.border}"/>
<text class="s" x="36" y="358" font-size="31" font-weight="700" fill="#fff">ML &amp; Software Engineer</text>
<text class="m" x="${W - 36}" y="356" font-size="21" text-anchor="end" fill="${C.muted}">play it at <tspan fill="${C.green}">ashvathram.github.io</tspan> <tspan class="c" fill="${C.green}">▍</tspan></text></g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${C.border}"/>`);
}

/* ---------- section headers ---------- */
function headers() {
  for (const [file, cmd, arg] of [["h-projects", "ls", "projects"], ["h-site", "open", "site"], ["h-code", "cat", "how-it-works"], ["h-contact", "ping", "ashvathram"]]) {
    const w = 330, h = 46;
    svg(`${file}.svg`, w, h, arg, `.c{animation:b 1s steps(1) infinite}@keyframes b{50%{opacity:0}}`,
      `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="10" fill="${C.bg}" stroke="${C.border}"/><rect x="0" y="11" width="4" height="24" rx="2" fill="${C.green}"/>
<text class="m" x="20" y="30" font-size="19" font-weight="700" fill="#fff"><tspan fill="${C.green}">$</tspan> <tspan fill="${C.blue}">${cmd}</tspan> ${arg} <tspan class="c" fill="${C.green}">▍</tspan></text>`);
  }
}

/* ---------- results: one strip, plus a stacked version for phones ---------- */
function results() {
  const css = `.x{animation:x 10s ease-out infinite}@keyframes x{0%{transform:scaleX(0)}25%,100%{transform:scaleX(1)}}
.y{transform-origin:0 58px;animation:y 10s ease-out infinite backwards}@keyframes y{0%{transform:scaleY(0)}10%,100%{transform:scaleY(1)}}`;
  const bar = (y, w, col, cls = "") => `<rect y="${y}" width="240" height="12" rx="6" fill="${C.bg}"/><rect${cls} y="${y}" width="${r1(w)}" height="12" rx="${Math.min(6, w / 2)}" fill="${col}"/>`;
  // Zoomed axis, 90 to 92, so the gap to the benchmark can be seen; the ends are labelled.
  const ax = (v) => (v - 90) / 2 * 240, small = (x, y, s, col, end = "start") => `<text class="m" x="${r1(x)}" y="${y}" font-size="12" text-anchor="${end}" fill="${col}">${s}</text>`;
  const items = [
    ["91.51%", "mAP@0.5 on FADNet", "benchmark: 90.8%", small(0, 22, "90%", C.muted) + small(240, 22, "92%", C.muted, "end") + small(ax(90.8), 22, "90.8", C.amber, "middle") + bar(36, ax(91.51), C.green, ` class="x"`) + `<path d="M${ax(90.8)} 29v26" stroke="${C.amber}" stroke-width="3"/>`],
    ["3.6→92.4%", "macro-F1, TriModal-PVNet", "one shared network → one each", small(0, 18, "shared", C.pink) + bar(23, 240 * .036, C.pink) + small(0, 50, "one each", C.green) + bar(55, 240 * .924, C.green, ` class="x"`)],
    ["5th", "nationally, Grantha PG-OCR", "GDG Stack Unknown Hackathon", [46, 40, 34, 28, 22].map((h, i) => `<rect class="y" x="${i * 49}" y="${66 - h}" width="44" height="${h}" rx="5" fill="${i === 4 ? C.green : C.border}" style="animation-delay:${r1(i * .15)}s"/><text class="m" x="${22 + i * 49}" y="60" font-size="12" font-weight="700" text-anchor="middle" fill="${i === 4 ? C.bg : C.muted}">${i + 1}</text>`).join("")],
  ];
  const alt = "91.51% mAP@0.5 on FADNet against a 90.8% benchmark. TriModal-PVNet macro-F1 of 3.6% with a shared network and 92.4% with one each. 5th nationally with Grantha PG-OCR";
  const frame = (w, h) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${C.card}" stroke="${C.border}"/>`;
  svg("results.svg", 900, 190, alt, css, frame(900, 190) + items.map(([n, a, b, art], i) => `<g transform="translate(${30 + i * 300} 14)">${art}<text class="m" y="112" font-size="36" font-weight="700" fill="${C.green}">${n}</text><text class="s" y="138" font-size="16" fill="${C.text}">${a}</text><text class="s" y="158" font-size="14" fill="${C.muted}">${b}</text></g>${i ? `<path d="M${i * 300} 24V166" stroke="${C.border}"/>` : ""}`).join(""));
  svg("results-phone.svg", 400, 330, alt, css, frame(400, 330) + items.map(([n, a, b, art], i) => `<g transform="translate(20 ${i * 108 + 12})"><text class="m" y="36" font-size="${n.length > 7 ? 27 : 33}" font-weight="700" fill="${C.green}">${n}</text><text class="s" y="62" font-size="15" fill="${C.text}">${a}</text><text class="s" y="82" font-size="13" fill="${C.muted}">${b}</text><g transform="translate(224 10) scale(.57)">${art}</g></g>${i ? `<path d="M20 ${i * 108 + 3}H380" stroke="${C.border}"/>` : ""}`).join(""));
}

/* ---------- project cards ---------- */
const CW = 410, CH = 270, AH = 160;
function card(file, { title, metric, desc, tag, css = "", art, alt }) {
  svg(file, CW, CH, alt, css, `<defs><clipPath id="k"><rect width="${CW}" height="${CH}" rx="14"/></clipPath><clipPath id="a"><rect width="${CW}" height="${AH}"/></clipPath></defs>
<g clip-path="url(#k)"><rect width="${CW}" height="${CH}" fill="${C.card}"/><g clip-path="url(#a)"><rect width="${CW}" height="${AH}" fill="${C.bg}"/>${art}</g><path d="M0 ${AH}.5H${CW}" stroke="${C.border}"/>
<text class="s" x="20" y="191" font-size="18" font-weight="700" fill="#fff">${title}</text>${tag ? `<text class="m" x="390" y="190" font-size="13" text-anchor="end" fill="${C.green}">${tag}</text>` : ""}
<text class="m" x="20" y="214" font-size="12.5" fill="${C.amber}">${metric}</text>
${desc.map((d, i) => `<text class="s" x="20" y="${236 + i * 17}" font-size="13" fill="${C.muted}">${d}</text>`).join("")}</g>
<rect x=".5" y=".5" width="${CW - 1}" height="${CH - 1}" rx="14" fill="none" stroke="${C.border}"/>`);
}

function fadnet() {
  // The thermal lens from the site: it glides over the panels and marks what it finds.
  const rand = rng(5), heat = ["#1b1040", "#2c1160", "#45127a", "#5f187f", "#7b2382"], T = 12, R = 41;
  const spots = [[3, 5], [10, 2], [15, 5]];
  const px = (x) => 16 + x * 20.6 + Math.floor(x / 6) * 5, py = (y) => 9 + y * 18;
  let cold = "", hot = "";
  for (let x = 0; x < 18; x++) for (let y = 0; y < 8; y++) {
    const d = Math.min(...spots.map(([a, b]) => Math.hypot(a - x, b - y)));
    const col = d < .5 ? "#fcffa4" : d < 1.1 ? "#fb9b06" : d < 1.5 ? "#dd513a" : heat[Math.floor(rand() * 5)];
    const box = `x="${r1(px(x))}" y="${py(y)}" width="19" height="16.5"`;
    cold += `<rect ${box} fill="${(x + y) % 2 ? "#16283f" : "#1b304c"}"/>`; hot += `<rect ${box} fill="${col}"/>`;
  }
  const mid = ([x, y]) => [px(x) + 9.5, py(y) + 8];
  // A closed curve through all three hotspots.
  const stops = [[205, 128], ...[mid(spots[0]), [100, 40], mid(spots[1]), [300, 36], mid(spots[2])]], n = 72, pos = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n * stops.length, k = Math.floor(f) % stops.length, u = f - Math.floor(f);
    const q = [-1, 0, 1, 2].map((o) => stops[(k + o + stops.length) % stops.length]);
    pos.push([0, 1].map((a) => r1(.5 * (2 * q[1][a] + (q[2][a] - q[0][a]) * u + (2 * q[0][a] - 5 * q[1][a] + 4 * q[2][a] - q[3][a]) * u * u + (3 * q[1][a] - q[0][a] - 3 * q[2][a] + q[3][a]) * u ** 3))));
  }
  const glide = [0, 1].map((a) => `<animate attributeName="${["cx", "cy"][a]}" dur="${T}s" repeatCount="indefinite" values="${pos.map((q) => q[a]).join(";")}"/>`).join("");
  const box = (s, inner = "", o = 1) => { const [x, y] = mid(s); return `<g opacity="${o}"><rect x="${r1(x - 33)}" y="${r1(y - 28)}" width="66" height="56" rx="3" fill="none" stroke="${C.green}" stroke-width="2.5"/><rect x="${r1(x - 34)}" y="${r1(y - 29)}" width="54" height="14" fill="${C.green}"/><text class="m" x="${r1(x - 29)}" y="${r1(y - 18)}" font-size="10.5" font-weight="700" fill="${C.bg}">hotspot</text>${inner}</g>`; };
  const boxes = spots.map((s) => {
    const [a, b] = mid(s), i = pos.findIndex(([x, y]) => Math.hypot(x - a, y - b) < 10);
    return box(s, steps("opacity", T, [[0, 0], [i / n * T, 1], [T * .97, 0]]), 0);
  }).join("");
  card("p-fadnet.svg", {
    title: "FADNet", tag: "live ↗", metric: "91.51% mAP@0.5 · beats HOTSPOT-YOLO", desc: ["Finds defects in thermal images of solar panels.", "YOLOv11m + attention · FastAPI · React · Docker"],
    alt: "FADNet: a thermal lens glides over solar panels and marks three hotspots",
    css: STILL,
    art: `<defs><clipPath id="lens"><circle r="${R}">${glide}</circle></clipPath></defs>${cold}<g class="mv"><g clip-path="url(#lens)"><rect width="${CW}" height="${AH}" fill="${C.bg}"/>${hot}</g><circle r="${R}" fill="none" stroke="${C.green}" stroke-width="3">${glide}</circle>${boxes}</g><g class="st">${hot}${spots.map((s) => box(s)).join("")}</g>`,
  });
}

function trimodal() {
  // The site's switch: one network each, then all three forced through one.
  const T = 12, rows = [["EL", C.blue], ["RGB", C.green], ["IR", C.amber]], rand = rng(4), y = (i) => 32 + i * 48;
  const half = (n, a, b) => `.${n}{animation:${n} ${T}s ease-in-out infinite}@keyframes ${n}{0%,46%{${a}}52%,94%{${b}}100%{${a}}}`;
  const good = rows.map(([, col], i) => Array.from({ length: 9 }, (_, k) => `<circle class="go" cx="58" cy="${y(i)}" r="3.6" fill="${col}" style="animation-delay:${r1(-k * .44 - i * .15)}s"/>`).join("")).join("");
  const bad = rows.map(([, col], i) => Array.from({ length: 8 }, (_, k) => {
    const out = Math.round(16 + rand() * 128), d = r1(-k * .5 - i * .17);
    return `<circle r="3.6" fill="${col}"><animateMotion dur="4s" begin="${d}s" repeatCount="indefinite" path="M58 ${y(i)}C100 ${y(i)} 110 80 160 80H200C240 80 240 ${out} 296 ${out}"/><animate attributeName="fill" dur="4s" begin="${d}s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;.55" values="${col};#6b7b8e"/></circle>`;
  }).join("")).join("");
  card("p-trimodal.svg", {
    title: "TriModal-PVNet", metric: "macro-F1 98.5 EL · 94.1 RGB · 84.5 IR", desc: ["21 solar faults from three kinds of camera image.", "PyTorch · ConvNeXt V2 · CBAM attention"],
    alt: "TriModal-PVNet: with one network each, three image streams stay separate and score 92.4% macro-F1. Through one shared network they scramble and score 3.6%",
    css: `${STILL}.go{animation:go 4s linear infinite}@keyframes go{to{transform:translateX(238px)}}
${half("a", "opacity:1", "opacity:0")}${half("z", "opacity:0", "opacity:1")}${half("n0", "transform:none", "transform:translateY(48px)")}${half("n2", "transform:none", "transform:translateY(-48px)")}
@media (prefers-reduced-motion:reduce){.z{opacity:0}}`,
    art: `${rows.map(([l, col], i) => `<text class="m" x="16" y="${y(i) + 5}" font-size="14" font-weight="700" fill="${col}">${l}</text><path d="M56 ${y(i)}H296" stroke="${col}" stroke-width="2" opacity=".2"/>`).join("")}
<g class="a">${good}</g><g class="z"><g class="mv">${bad}</g></g>
${rows.map(([, col], i) => `<g class="n${i}"><rect x="136" y="${y(i) - 17}" width="84" height="34" rx="8" fill="${C.card}" stroke="${col}" stroke-width="2"/></g>`).join("")}
<g class="a">${rows.map((_, i) => `<text class="m" x="178" y="${y(i) + 5}" font-size="13" font-weight="700" text-anchor="middle" fill="${C.text}">own net</text>`).join("")}<text class="m" x="394" y="80" font-size="25" font-weight="700" text-anchor="end" fill="${C.green}">92.4%</text></g>
<g class="z"><rect x="130" y="52" width="96" height="56" rx="8" fill="${C.card}" stroke="${C.pink}" stroke-width="2.5"/><text class="m" x="178" y="85" font-size="13" font-weight="700" text-anchor="middle" fill="${C.text}">shared</text><text class="m" x="394" y="80" font-size="25" font-weight="700" text-anchor="end" fill="${C.pink}">3.6%</text></g>
<text class="m" x="394" y="101" font-size="12" text-anchor="end" fill="${C.muted}">macro-F1</text>`,
  });
}

function pathfinder() {
  // Both sides are real runs on the same map: breadth-first against A*.
  const cols = 21, rows = 15, p = 9, rand = rng(23), walls = new Set();
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (rand() < .24 && !(x < 4 && y > 5 && y < 9) && !(x > 17 && y > 5 && y < 9)) walls.add(`${x},${y}`);
  const wall = (x, y) => walls.has(`${x},${y}`), S = [2, 7], G = [18, 7];
  const T = 9, dt = 0.02;
  const runs = [["Breadth-first", false, 10, C.blue], ["A*", true, 211, C.green]].map(([name, a, ox, col]) => {
    const { order, path } = search(cols, rows, wall, S, G, a);
    if (path.length < 2) throw new Error("PathFinder map has no route");
    const oy = 21, sq = (x, y) => `M${ox + x * p} ${oy + y * p}h8v8h-8z`;
    const groups = [];
    order.forEach(([x, y], i) => { const k = Math.floor(i / 4); groups[k] = (groups[k] ?? "") + sq(x, y); });
    const end = r1(order.length * dt * 10) / 10;
    const c = ([x, y]) => `${ox + x * p + 4} ${oy + y * p + 4}`;
    const cls = a ? "ra" : "rb";
    return { css: `.${cls}{stroke-dasharray:1;animation:${cls} ${T}s linear infinite}@keyframes ${cls}{0%,${r1(end / T * 100)}%{stroke-dashoffset:1}${r1((end + .7) / T * 100)}%,100%{stroke-dashoffset:0}}`,
      art: `<text class="m" x="${ox}" y="15" font-size="11.5" font-weight="700" fill="${col}">${name}</text><text class="m" x="${ox + cols * p - 1}" y="15" font-size="11.5" text-anchor="end" fill="${C.muted}">${order.length} cells</text>
<rect x="${ox - 1}" y="${oy - 1}" width="${cols * p + 1}" height="${rows * p + 1}" fill="${C.bg2}"/><path d="${[...walls].map((k) => sq(...k.split(",").map(Number))).join("")}" fill="#33455a"/>
${groups.map((d, i) => `<path class="e" d="${d}" fill="${col}" style="animation-delay:${r1(i * 4 * dt * 100) / 100}s"/>`).join("")}
<path class="${cls}" d="M${path.map(c).join("L")}" pathLength="1" fill="none" stroke="${C.amber}" stroke-width="3" stroke-linejoin="round"/><circle cx="${c(S).split(" ")[0]}" cy="${c(S).split(" ")[1]}" r="4.5" fill="#fff"/><circle cx="${c(G).split(" ")[0]}" cy="${c(G).split(" ")[1]}" r="4.5" fill="${C.pink}"/>` };
  });
  card("p-pathfinder.svg", {
    title: "PathFinder", tag: "live ↗", metric: "18 algorithms · race two side by side", desc: ["Draw a map and watch algorithms explore it.", "React · TypeScript · Flask"],
    alt: "PathFinder: breadth-first search and A* race across the same map, and A* explores fewer cells",
    css: `.e{opacity:.4;animation:e ${T}s linear infinite backwards}@keyframes e{0%{opacity:0}1%{opacity:1}8%,100%{opacity:.4}}${runs.map((r) => r.css).join("")}`,
    art: runs.map((r) => r.art).join(""),
  });
}

function rag() {
  // The site's search slider, with the same example ranks and real rank fusion (k = 60).
  const docs = [["Stop overfitting with dropout", 2, 2], ["Why networks memorise their data", 1, 4], ["Fix: 3D model viewer won't stop", 4, 1], ["Picking a learning rate", 3, 3]];
  const T = 12, order = (w) => docs.map(([, v, k], i) => [w / (60 + v) + (1 - w) / (60 + k), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((e) => e[1]);
  // Slider positions with the share of the loop each one is held for.
  const stops = [[.5, 0, 14], [0, 24, 38], [.5, 48, 64], [1, 74, 88], [.5, 98, 100]];
  const frames = (f) => stops.map(([w, a, b]) => `${a}%,${b}%{${f(w)}}`).join("");
  const X = (w) => r1(84 + w * 226), row = 26;
  const css = docs.map((_, i) => `.d${i}{animation:d${i} ${T}s ease-in-out infinite}@keyframes d${i}{${frames((w) => `transform:translateY(${order(w).indexOf(i) * row}px)`)}}`).join("");
  const right = frames((w) => `opacity:${order(w)[0] === 0 ? 1 : 0}`), wrong = frames((w) => `opacity:${order(w)[0] === 0 ? 0 : 1}`);
  card("p-rag.svg", {
    title: "Ask Your Documents", tag: "code ↗", metric: "recall@1 0.66 → 0.76 with hybrid search", desc: ["Document Q&amp;A with clickable citations.", "FastAPI · pgvector · React · TypeScript"],
    alt: "Ask Your Documents: a slider moves between keyword and vector search. The right answer ranks first only when the two are blended. Example data",
    css: `${css}.k{transform:translateX(${X(.5)}px);animation:k ${T}s ease-in-out infinite}@keyframes k{${frames((w) => `transform:translateX(${X(w)}px)`)}}
.y{animation:y ${T}s linear infinite}@keyframes y{${right}}.n{opacity:0;animation:n ${T}s linear infinite}@keyframes n{${wrong}}
@media (prefers-reduced-motion:reduce){${docs.map((_, i) => `.d${i}{transform:translateY(${order(.5).indexOf(i) * row}px)}`).join("")}}`,
    art: `<text class="m" x="14" y="19" font-size="11.5" fill="${C.muted}"><tspan fill="${C.green}">?</tspan> stop my model overfitting</text>
<text class="m y" x="396" y="19" font-size="11.5" font-weight="700" text-anchor="end" fill="${C.green}">✓ right answer first</text><text class="m n" x="396" y="19" font-size="11.5" font-weight="700" text-anchor="end" fill="${C.pink}">✗ wrong page first</text>
${docs.map(([s], i) => `<g class="d${i}"><rect x="14" y="28" width="382" height="22" rx="6" fill="${C.card}" stroke="${i ? C.border : C.green}" stroke-width="${i ? 1 : 2}"/><text class="s" x="26" y="43.5" font-size="12.5" ${i ? `fill="${C.muted}"` : `font-weight="700" fill="#fff"`}>${esc(s)}</text></g>`).join("")}
<text class="m" x="14" y="150" font-size="12" fill="${C.muted}">keyword</text><text class="m" x="396" y="150" font-size="12" text-anchor="end" fill="${C.muted}">vector</text><path d="M84 146H310" transform="translate(4 0)" stroke="${C.border}" stroke-width="6" stroke-linecap="round"/><g class="k"><circle cx="4" cy="146" r="8.5" fill="${C.green}"/><circle cx="4" cy="146" r="3" fill="${C.bg}"/></g>`,
  });
}

function grantha() {
  // Abstract strokes stand in for writing; they are not real Grantha letters.
  const rand = rng(8);
  let ink = "", dots = "";
  for (let r = 0; r < 4; r++) for (let x = 34; x < 214; x += 13) {
    if (Math.abs(x - 78) < 13 || Math.abs(x - 168) < 13) if (r === 1 || r === 2) continue;
    const y = 53 + r * 18, a = r1(3 + rand() * 3), b = r1(3 + rand() * 3);
    ink += `M${x} ${y}c0 ${-a * 1.6} ${a * 1.5} ${-a * 1.6} ${a * 1.5} 0s${-a} ${b} ${-a * .4} ${b}s${b} ${-b} ${b * 1.3} ${-b * 1.4}`;
  }
  for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) dots += `<rect class="v" x="${270 + c * 15}" y="${28 + r * 15}" width="12" height="12" rx="2.5" fill="${[C.blue, C.green, C.green, C.border][Math.floor(rand() * 4)]}" style="animation-delay:${r1(1.4 + c * .22 + rand() * .3)}s"/>`;
  card("p-grantha.svg", {
    title: "Grantha PG-OCR", tag: "code ↗", metric: "5th nationally · GDG Stack Unknown", desc: ["Reads palm-leaf manuscripts inside PostgreSQL.", "PL/Python · pgvector · full-text search"],
    alt: "Grantha PG-OCR: a scan passes over a palm-leaf manuscript, which turns into a grid of vector values",
    css: `.x{transform:translateX(224px);animation:x 7s ease-in-out infinite}@keyframes x{0%{transform:translateX(20px)}40%,100%{transform:translateX(224px)}}.v{animation:v 7s linear infinite backwards}@keyframes v{0%{opacity:.08}8%,80%{opacity:1}92%,100%{opacity:.08}}.y{stroke-dasharray:4 6;animation:y 1s linear infinite}@keyframes y{to{stroke-dashoffset:-10}}`,
    art: `<path d="M20 44Q120 30 224 42Q230 80 224 120Q120 130 20 118Q14 80 20 44Z" fill="#c79a5b"/><path d="M22 62Q120 56 226 62M20 98Q120 104 226 98" stroke="#a87c40" fill="none" opacity=".6"/><path d="${ink}" fill="none" stroke="#3a2410" stroke-width="1.7" stroke-linecap="round"/><circle cx="80" cy="80" r="6" fill="${C.bg}"/><circle cx="170" cy="80" r="6" fill="${C.bg}"/>
<g class="x"><rect x="-1.5" y="26" width="3" height="110" rx="1.5" fill="${C.green}"/><rect x="-26" y="26" width="26" height="110" fill="${C.green}" opacity=".16"/></g><path class="y" d="M234 80H264" stroke="${C.green}" stroke-width="2.5"/>${dots}<text class="m" x="329" y="149" font-size="11.5" text-anchor="middle" fill="${C.muted}">embedding</text>`,
  });
}

function cheetah() {
  const leg = (cls, x, y, [a, b, c], col) => `<g transform="translate(${x} ${y})"><g class="${cls}1"><path d="M0 0L${a[0]} ${a[1]}" stroke="${col}"/><g transform="translate(${a[0]} ${a[1]})"><g class="${cls}2"><path d="M0 0L${b[0]} ${b[1]}" stroke="${col}"/><g transform="translate(${b[0]} ${b[1]})"><g class="${cls}3"><path d="M0 0L${c[0]} ${c[1]}" stroke="${col}"/></g></g></g></g></g></g>`;
  const rot = (n, a, b, d = 0) => `.${n}{transform:rotate(${(a + b) / 2}deg);transform-origin:0 0;animation:${n} .7s ease-in-out ${d}s infinite alternate}@keyframes ${n}{from{transform:rotate(${a}deg)}to{transform:rotate(${b}deg)}}`;
  let grid = "";
  for (let i = 0; i < 14; i++) grid += `<path d="M${i * 41} 128L${i * 41 - 60} 160" stroke="${C.border}" stroke-width="1.5"/>`;
  const runner = `<g class="o" fill="none" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">${leg("h", 150, 58, [[14, 26], [-20, 20], [13, 13]], C.blue)}${leg("f", 250, 58, [[-12, 25], [17, 21], [10, 10]], C.amber)}<path d="M150 58H250" stroke="${C.green}" stroke-width="14"/><path d="M250 58L275 34" stroke="${C.green}" stroke-width="13"/><path d="M275 34H290" stroke="${C.green}" stroke-width="13"/>
<g fill="${C.bg}" stroke="none"><circle cx="150" cy="58" r="3.5"/><circle cx="250" cy="58" r="3.5"/><circle cx="281" cy="32" r="2.5"/></g></g>`;
  card("p-cheetah.svg", {
    title: "HalfCheetah RL", tag: "code ↗", metric: "PPO · MuJoCo · Stable-Baselines3", desc: ["Teaches a simulated two-legged cheetah to run,", "with a log of every setup problem and its fix."],
    alt: "HalfCheetah RL: a jointed stick-figure cheetah sprints across a moving floor, trailing afterimages",
    css: `${rot("h1", 34, -30)}${rot("h2", -14, 26, -.15)}${rot("h3", 20, -22, -.25)}${rot("f1", -36, 30, -.2)}${rot("f2", 22, -20, -.35)}${rot("f3", -14, 18, -.4)}
.o{animation:o .7s ease-in-out infinite alternate}@keyframes o{from{transform:translateY(-4px) rotate(-2deg)}to{transform:translateY(3px) rotate(2deg)}}.o{transform-origin:200px 60px}
.g1 *{animation-delay:-.62s}.g2 *{animation-delay:-.54s}.g3 *{animation-delay:-.46s}
.g{animation:g .55s linear infinite}@keyframes g{to{transform:translateX(-41px)}}.t{stroke-dasharray:26 40;animation:t .8s linear infinite}@keyframes t{to{stroke-dashoffset:66}}`,
    art: `<path d="M0 128H${CW}" stroke="${C.green}" stroke-width="2" opacity=".7"/><g class="g">${grid}</g><path class="t" d="M12 44H96M30 66H112M8 88H88" stroke="${C.blue}" stroke-width="2" opacity=".5"/>
${[[-86, .1, "g3"], [-58, .2, "g2"], [-30, .36, "g1"], [0, 1, "g0"]].map(([x, o, k]) => `<g class="${k}" transform="translate(${x + 24} 12)" opacity="${o}">${runner}</g>`).join("")}`,
  });
}

function spotify() {
  const rand = rng(3), cs = [[62, 52, C.green], [150, 108, C.blue], [212, 44, C.pink], [290, 104, C.amber], [352, 50, "#b794ff"]];
  const pts = cs.map(([cx, cy, col], k) => {
    let s = "";
    for (let i = 0; i < 26; i++) {
      const a = rand() * 6.283, d = Math.sqrt(rand()) * 34, x = r1(cx + Math.cos(a) * d * 1.15), y = r1(cy + Math.sin(a) * d * .95);
      const sx = r1(205 + (rand() - .5) * 370 - x), sy = r1(80 + (rand() - .5) * 135 - y);
      s += `<circle class="u" cx="${x}" cy="${y}" r="${r1(2.2 + rand() * 2.2)}" fill="${col}" style="--c:${col};--x:${sx}px;--y:${sy}px;animation-delay:${r1(rand() * .5)}s"/>`;
    }
    return `<ellipse class="i" cx="${cx}" cy="${cy}" rx="46" ry="39" fill="${col}" fill-opacity=".09" stroke="${col}" stroke-opacity=".45" stroke-dasharray="3 4" style="animation-delay:${r1(k * .1)}s"/>${s}`;
  }).join("");
  card("p-spotify.svg", {
    title: "Spotify Taste", tag: "live ↗", metric: "five mood personas from my own listening", desc: ["Clusters my history and maps my taste in 2D.", "KMeans · UMAP · Streamlit"],
    alt: "Spotify Taste: scattered dots gather into five coloured clusters",
    css: `.u{animation:u 9s ease-in-out infinite backwards}@keyframes u{0%,8%{transform:translate(var(--x),var(--y));fill:#5b6b7e}34%,88%{transform:none;fill:var(--c)}100%{transform:translate(var(--x),var(--y));fill:#5b6b7e}}.i{animation:i 9s ease infinite backwards}@keyframes i{0%,32%{opacity:0}42%,86%{opacity:1}94%,100%{opacity:0}}`,
    art: pts,
  });
}

function more() {
  const lines = [["Ashvathram.github.io", "you are here"], ["pathfinder-api", "Python"], ["neetcode-submissions", "Python"], ["Ashvathram", "profile"], ["…", ""]];
  card("p-more.svg", {
    title: "Everything else", tag: "repos ↗", metric: "smaller tools and experiments", desc: ["Browse all my public repositories on GitHub."],
    alt: "Everything else: browse all public repositories on GitHub",
    css: `.n{animation:n 9s steps(1) infinite backwards}@keyframes n{0%{opacity:0}.5%,100%{opacity:1}}.c{animation:b 1s steps(1) infinite}@keyframes b{50%{opacity:0}}`,
    art: `<text class="m" x="20" y="30" font-size="14" fill="${C.text}"><tspan fill="${C.green}">$</tspan> ls ~/repos <tspan class="c" fill="${C.green}">▍</tspan></text>${lines.map(([a, b], i) => `<g class="n" style="animation-delay:${r1(.4 + i * .25)}s"><text class="m" x="20" y="${56 + i * 22}" font-size="13.5" fill="${C.blue}">${a}</text><text class="m" x="390" y="${56 + i * 22}" font-size="12.5" text-anchor="end" fill="${C.muted}">${b}</text></g>`).join("")}`,
  });
}

banner(); headers(); results();
fadnet(); trimodal(); pathfinder(); rag(); grantha(); cheetah(); spotify(); more();
console.log("SVGs written to", OUT);
