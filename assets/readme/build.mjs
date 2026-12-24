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

/* ---------- banner: a search floods around the letters of the name ---------- */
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
  const cols = 80, rows = 17, p = 15, ox = 0, oy = 46, W = 1200, H = 392;
  const letters = new Set();
  [..."ASHVATHRAM"].forEach((ch, i) => F[ch].forEach((row, y) => [...row].forEach((b, x) => {
    if (b === "1") letters.add(`${11 + i * 6 + x},${4 + y}`);
  })));
  const rand = rng(11);
  const rocks = new Set();
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const nearName = x > 8 && x < 72 && y > 2 && y < 13;
    if (!nearName && y !== 7 && rand() < 0.09) rocks.add(`${x},${y}`);
  }
  const wall = (x, y) => letters.has(`${x},${y}`) || rocks.has(`${x},${y}`);
  const start = [3, 7], goal = [76, 7];
  const { order, path } = search(cols, rows, wall, start, goal, false);
  const sq = (x, y) => `M${ox + x * p + 1.5} ${oy + y * p + 1.5}h12v12h-12z`;
  const step = 0.055, T = 15;
  const waves = new Map();
  for (const [x, y, d] of order) waves.set(d, (waves.get(d) ?? "") + sq(x, y));
  const maxD = Math.max(...waves.keys());
  const flood = [...waves].map(([d, s]) => {
    const t = d / maxD;
    return `<path class="w" d="${s}" fill="hsl(${r1(212 - 58 * t)} 80% 62%)" style="animation-delay:${r1(d * step * 100) / 100}s"/>`;
  }).join("");
  const byCol = new Map();
  for (const k of letters) { const [x, y] = k.split(",").map(Number); byCol.set(x, (byCol.get(x) ?? "") + sq(x, y)); }
  const name = `<path d="${[...byCol.values()].join("")}" fill="${C.green}"/>` + [...byCol].map(([x, s]) =>
    `<path class="l" d="${s}" fill="#eafff6" style="animation-delay:${r1((x - 1) * step * 100) / 100}s"/>`).join("");
  const at = ([x, y]) => [ox + x * p + 7.5, oy + y * p + 7.5];
  const line = path.map((c, i) => (i ? "L" : "M") + at(c).join(" ")).join("");
  const pin = (c, col) => { const [x, y] = at(c); return `<circle class="ring" cx="${x}" cy="${y}" r="9" fill="none" stroke="${col}" stroke-width="2" style="transform-origin:${x}px ${y}px"/><circle cx="${x}" cy="${y}" r="6" fill="${col}"/>`; };
  const t0 = r1(maxD * step);
  svg("banner.svg", W, H, "Ashvathram: a pathfinding search spreads around the letters of the name, then traces the shortest route past it", `
.w{opacity:.26;animation:w ${T}s linear infinite backwards}
@keyframes w{0%{opacity:0}.4%{opacity:1}7%{opacity:.26}84%{opacity:.26}89%,100%{opacity:0}}
.l{opacity:0;animation:l ${T}s ease-out infinite backwards}
@keyframes l{0%{opacity:0}1%{opacity:.95}9%,100%{opacity:0}}
.r{stroke-dasharray:1;stroke-dashoffset:0;animation:r ${T}s ease-in-out infinite}
@keyframes r{0%,${r1(t0 / T * 100)}%{stroke-dashoffset:1;opacity:1}${r1((t0 + 2) / T * 100)}%,90%{stroke-dashoffset:0;opacity:1}95%,100%{stroke-dashoffset:0;opacity:0}}
.ring{animation:p 2s ease-out infinite}@keyframes p{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.9);opacity:0}}
.c{animation:b 1s steps(1) infinite}@keyframes b{50%{opacity:0}}`,
  `<defs><clipPath id="k"><rect width="${W}" height="${H}" rx="16"/></clipPath><filter id="g" x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation="9"/></filter></defs>
<g clip-path="url(#k)"><rect width="${W}" height="${H}" fill="${C.bg}"/>
<path d="${[...rocks].map((k) => sq(...k.split(",").map(Number))).join("")}" fill="#1b2633"/>
${flood}
<path d="${[...byCol.values()].join("")}" fill="${C.green}" opacity=".45" filter="url(#g)"/>${name}
<path class="r" d="${line}" pathLength="1" fill="none" stroke="${C.amber}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
${pin(start, C.blue)}${pin(goal, C.pink)}
<rect width="${W}" height="44" fill="${C.bg2}"/><path d="M0 44.5H${W}" stroke="${C.border}"/>
<circle cx="26" cy="22" r="7" fill="#ff5f57"/><circle cx="48" cy="22" r="7" fill="#febc2e"/><circle cx="70" cy="22" r="7" fill="#28c840"/>
<text class="m" x="100" y="28" font-size="17" fill="${C.muted}"><tspan fill="${C.green}">~/ashvathram</tspan> $ ./search --from start --to goal --around name</text>
<rect y="303" width="${W}" height="89" fill="${C.bg2}"/><path d="M0 303.5H${W}" stroke="${C.border}"/>
<text class="s" x="36" y="358" font-size="31" font-weight="700" fill="#fff">ML &amp; Software Engineer</text>
<text class="m" x="${W - 36}" y="356" font-size="21" text-anchor="end" fill="${C.muted}">vision <tspan fill="${C.green}">/</tspan> reinforcement learning <tspan fill="${C.green}">/</tspan> full-stack <tspan class="c" fill="${C.green}">▍</tspan></text></g>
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

/* ---------- result tiles ---------- */
function tiles() {
  const w = 270, h = 150;
  const tile = (file, title, css, art, big, l1, l2, size = 30) => svg(file, w, h, title, css,
    `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="${C.card}" stroke="${C.border}"/>${art}
<text class="m" x="20" y="92" font-size="${size}" font-weight="700" fill="${C.green}">${big}</text>
<text class="s" x="20" y="115" font-size="13.5" fill="${C.text}">${l1}</text><text class="s" x="20" y="133" font-size="12.5" fill="${C.muted}">${l2}</text>`);
  // Zoomed axis, 90 to 92, so the gap to the benchmark can be seen; the ends are labelled.
  const ax = (v) => r1(20 + (v - 90) / 2 * 230);
  tile("t-map.svg", "FADNet reaches 91.51% mAP@0.5, against 90.8% for HOTSPOT-YOLO", `.f{transform-origin:20px 0;animation:f 10s ease-out infinite}@keyframes f{0%{transform:scaleX(0)}30%,100%{transform:scaleX(1)}}`,
    `<text class="m" x="20" y="22" font-size="10.5" fill="${C.muted}">90%</text><text class="m" x="250" y="22" font-size="10.5" text-anchor="end" fill="${C.muted}">92%</text>
<rect x="20" y="31" width="230" height="10" rx="5" fill="${C.bg}"/><rect class="f" x="20" y="31" width="${ax(91.51) - 20}" height="10" rx="5" fill="${C.green}"/><path d="M${ax(90.8)} 25v22" stroke="${C.amber}" stroke-width="2.5"/>
<text class="m" x="${ax(90.8)}" y="22" font-size="10.5" text-anchor="middle" fill="${C.amber}">90.8</text>`,
    "91.51%", "mAP@0.5 on FADNet", "HOTSPOT-YOLO benchmark: 90.8%");
  tile("t-f1.svg", "Isolated backbones reach 92.4% macro-F1, against 3.6% for a shared backbone", `.f{transform-origin:20px 0;animation:f 10s ease-out infinite}@keyframes f{0%,12%{transform:scaleX(0)}45%,100%{transform:scaleX(1)}}`,
    `<rect x="20" y="18" width="230" height="9" rx="4.5" fill="${C.bg}"/><rect x="20" y="18" width="${r1(230 * .036)}" height="9" rx="4" fill="${C.pink}"/><text class="m" x="36" y="26" font-size="10" fill="${C.muted}">shared</text>
<rect x="20" y="36" width="230" height="9" rx="4.5" fill="${C.bg}"/><rect class="f" x="20" y="36" width="${r1(230 * .924)}" height="9" rx="4.5" fill="${C.green}"/><text class="m" x="28" y="44" font-size="10" font-weight="700" fill="${C.bg}">isolated</text>`,
    "3.6→92.4%", "macro-F1 on TriModal-PVNet", "shared vs isolated backbones", 30);
  tile("t-5th.svg", "5th nationally at the GDG Stack Unknown Hackathon", `.f{transform-origin:0 50px;animation:f 10s ease-out infinite backwards}@keyframes f{0%{transform:scaleY(0)}10%,100%{transform:scaleY(1)}}.h{animation:h 2s ease-in-out infinite}@keyframes h{50%{opacity:.55}}`,
    [38, 33, 28, 23, 18].map((b, i) => `<rect class="f" x="${20 + i * 47}" y="${50 - b}" width="42" height="${b}" rx="4" fill="${i === 4 ? C.green : C.border}" style="animation-delay:${i * .15}s"/><text class="m${i === 4 ? " h" : ""}" x="${41 + i * 47}" y="46" font-size="11" font-weight="700" text-anchor="middle" fill="${i === 4 ? C.bg : C.muted}">${i + 1}</text>`).join(""),
    "5th", "nationally, with Grantha PG-OCR", "GDG Stack Unknown Hackathon");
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
  // Thermal view of three solar modules; boxes appear as the scan line passes.
  const rand = rng(5), heat = ["#1b1040", "#2c1160", "#45127a", "#5f187f", "#7b2382"];
  const spots = [[3, 4], [10, 2], [15, 6]];
  let cells = "";
  for (let m = 0; m < 3; m++) for (let x = 0; x < 6; x++) for (let y = 0; y < 8; y++) {
    const gx = m * 6 + x;
    const d = Math.min(...spots.map(([a, b]) => Math.hypot(a - gx, b - y)));
    const col = d < .5 ? "#fcffa4" : d < 1.1 ? "#fb9b06" : d < 1.5 ? "#dd513a" : heat[Math.floor(rand() * 5)];
    cells += `<rect x="${20 + m * 126 + x * 19.6}" y="${10 + y * 17.6}" width="18" height="16" rx="1.5" fill="${col}"/>`;
  }
  const boxes = spots.map(([gx, y]) => {
    const m = Math.floor(gx / 6), x = 20 + m * 126 + (gx % 6) * 19.6 - 24, yy = 10 + y * 17.6 - 21;
    return `<g class="b" style="animation-delay:${r1((x + 60) / CW * 4)}s"><rect x="${r1(x)}" y="${r1(yy)}" width="66" height="58" rx="3" fill="none" stroke="${C.green}" stroke-width="2.5"/><rect x="${r1(x - 1)}" y="${r1(yy)}" width="54" height="14" fill="${C.green}"/><text class="m" x="${r1(x + 4)}" y="${r1(yy + 11)}" font-size="10.5" font-weight="700" fill="${C.bg}">hotspot</text></g>`;
  }).join("");
  card("p-fadnet.svg", {
    title: "FADNet", tag: "live ↗", metric: "91.51% mAP@0.5 · beats HOTSPOT-YOLO", desc: ["Finds defects in thermal images of solar panels.", "YOLOv11m + attention · FastAPI · React · Docker"],
    alt: "FADNet: a scan line crosses thermal images of solar panels and draws boxes around hotspots",
    css: `.b{animation:b 8s linear infinite backwards}@keyframes b{0%{opacity:0}2%,45%{opacity:1}50%,100%{opacity:0}}.x{transform:translateX(-60px);animation:x 8s linear infinite}@keyframes x{0%{transform:translateX(-40px)}50%,100%{transform:translateX(${CW + 40}px)}}`,
    art: `<defs><linearGradient id="q"><stop offset="0" stop-color="${C.green}" stop-opacity="0"/><stop offset="1" stop-color="${C.green}" stop-opacity=".45"/></linearGradient></defs>${cells}${boxes}<g class="x"><rect x="-40" width="40" height="${AH}" fill="url(#q)"/><rect width="2" height="${AH}" fill="${C.green}"/></g>`,
  });
}

function trimodal() {
  const rows = [["EL", 98.5, C.blue], ["RGB", 94.1, C.green], ["IR", 84.5, C.amber]];
  card("p-trimodal.svg", {
    title: "TriModal-PVNet", metric: "macro-F1 98.5 EL · 94.1 RGB · 84.5 IR", desc: ["21 solar faults from three kinds of camera image.", "PyTorch · ConvNeXt V2 · CBAM attention"],
    alt: "TriModal-PVNet: three separate image streams, EL 98.5%, RGB 94.1% and IR 84.5% macro-F1",
    css: `.d{stroke-dasharray:4 10;animation:d 1.2s linear infinite}@keyframes d{to{stroke-dashoffset:-28}}.n{animation:n 2.4s ease-in-out infinite}@keyframes n{50%{opacity:.35}}`,
    art: rows.map(([l, v, col], i) => {
      const y = 32 + i * 48;
      let g = "";
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) g += `<rect class="n" x="${20 + a * 12}" y="${y - 17 + b * 12}" width="10" height="10" rx="1.5" fill="${col}" fill-opacity="${[.35, .6, .9][(a * 2 + b + i) % 3]}" style="animation-delay:${r1((a + b) * .3)}s"/>`;
      let net = "";
      [0, 1, 2, 3].forEach((k) => { const hh = 34 - k * 6; net += `<rect x="${112 + k * 20}" y="${y - hh / 2}" width="12" height="${hh}" rx="3" fill="${C.bg2}" stroke="${col}" stroke-width="1.6"/>`; });
      return `${g}<text class="m" x="64" y="${y + 5}" font-size="13" font-weight="700" fill="${col}">${l}</text><path class="d" d="M94 ${y}H110M186 ${y}H226" stroke="${col}" stroke-width="2.5"/>${net}
<rect x="232" y="${y - 6}" width="100" height="12" rx="6" fill="${C.bg2}"/><rect x="232" y="${y - 6}" width="${v}" height="12" rx="6" fill="${col}"/><text class="m" x="390" y="${y + 5}" font-size="14" font-weight="700" text-anchor="end" fill="#fff">${v}%</text>`;
    }).join(""),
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
  // Two rankings are fused into one with reciprocal rank fusion (k = 60).
  const vec = ["B", "A", "D", "C"], txt = ["A", "C", "B", "D"];
  const score = (d) => 1 / (61 + vec.indexOf(d)) + 1 / (61 + txt.indexOf(d));
  const out = [...vec].sort((a, b) => score(b) - score(a));
  const col = { A: C.green, B: C.blue, C: C.amber, D: C.pink };
  const y = (i) => 36 + i * 30;
  const pill = (x, d, i, w) => `<rect x="${x}" y="${y(i)}" width="${w}" height="22" rx="6" fill="${C.card}" stroke="${col[d]}" stroke-opacity=".7"/><text class="m" x="${x + 9}" y="${y(i) + 15.5}" font-size="12" font-weight="700" fill="${col[d]}">${d}</text><path d="M${x + 25} ${y(i) + 11}h${w - 36}" stroke="${C.border}" stroke-width="5" stroke-linecap="round"/>`;
  const links = ["A", "B", "C", "D"].map((d, i) => {
    const o = y(out.indexOf(d)) + 11;
    return `<path class="q" d="M112 ${y(vec.indexOf(d)) + 11}C136 ${y(vec.indexOf(d)) + 11} 132 ${o} 156 ${o}M298 ${y(txt.indexOf(d)) + 11}C274 ${y(txt.indexOf(d)) + 11} 278 ${o} 254 ${o}" fill="none" stroke="${col[d]}" stroke-width="2" style="animation-delay:${i * -.4}s"/>`;
  }).join("");
  card("p-rag.svg", {
    title: "Ask Your Documents", tag: "code ↗", metric: "recall@1 0.66 → 0.76 with hybrid search", desc: ["Document Q&amp;A with clickable citations.", "FastAPI · pgvector · React · TypeScript"],
    alt: "Ask Your Documents: vector and full-text rankings are fused into one ranking",
    css: `.q{stroke-dasharray:5 5;animation:q 1s linear infinite}@keyframes q{to{stroke-dashoffset:-10}}.z{animation:z 2s ease-in-out infinite}@keyframes z{50%{opacity:.25}}`,
    art: `<text class="m" x="20" y="24" font-size="12" fill="${C.muted}">vector</text><text class="m" x="205" y="24" font-size="12" text-anchor="middle" font-weight="700" fill="${C.green}">fused</text><text class="m" x="390" y="24" font-size="12" text-anchor="end" fill="${C.muted}">full-text</text>
${links}${vec.map((d, i) => pill(20, d, i, 92)).join("")}${txt.map((d, i) => pill(298, d, i, 92)).join("")}${out.map((d, i) => pill(156, d, i, 98)).join("")}<rect class="z" x="153" y="33" width="104" height="28" rx="9" fill="none" stroke="${C.green}" stroke-width="2.5"/>`,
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
  card("p-cheetah.svg", {
    title: "HalfCheetah RL", tag: "code ↗", metric: "PPO · MuJoCo · Stable-Baselines3", desc: ["Teaches a simulated two-legged cheetah to run,", "with a log of every setup problem and its fix."],
    alt: "HalfCheetah RL: a jointed stick-figure cheetah runs across a moving floor",
    css: `${rot("h1", 34, -30)}${rot("h2", -14, 26, -.15)}${rot("h3", 20, -22, -.25)}${rot("f1", -36, 30, -.2)}${rot("f2", 22, -20, -.35)}${rot("f3", -14, 18, -.4)}
.o{animation:o .7s ease-in-out infinite alternate}@keyframes o{from{transform:translateY(-4px) rotate(-2deg)}to{transform:translateY(3px) rotate(2deg)}}.o{transform-origin:200px 60px}
.g{animation:g .55s linear infinite}@keyframes g{to{transform:translateX(-41px)}}.t{stroke-dasharray:26 40;animation:t .8s linear infinite}@keyframes t{to{stroke-dashoffset:66}}`,
    art: `<path d="M0 128H${CW}" stroke="${C.green}" stroke-width="2" opacity=".7"/><g class="g">${grid}</g><path class="t" d="M12 44H96M30 66H112M8 88H88" stroke="${C.blue}" stroke-width="2" opacity=".5"/>
<g transform="translate(0 12)"><g class="o" fill="none" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">${leg("h", 150, 58, [[14, 26], [-20, 20], [13, 13]], C.blue)}${leg("f", 250, 58, [[-12, 25], [17, 21], [10, 10]], C.amber)}<path d="M150 58H250" stroke="${C.green}" stroke-width="14"/><path d="M250 58L275 34" stroke="${C.green}" stroke-width="13"/><path d="M275 34H290" stroke="${C.green}" stroke-width="13"/>
<g fill="${C.bg}" stroke="none"><circle cx="150" cy="58" r="3.5"/><circle cx="250" cy="58" r="3.5"/><circle cx="281" cy="32" r="2.5"/></g></g></g>`,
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

banner(); headers(); tiles();
fadnet(); trimodal(); pathfinder(); rag(); grantha(); cheetah(); spotify(); more();
console.log("SVGs written to", OUT);
