// Skills: a draggable network that links each project to what it was built with.
(() => {
  const canvas = document.getElementById("graph");
  if (!canvas) return;
  const { C } = Lab;
  const status = document.getElementById("graph-stats");
  const PROJECTS = [
    ["FADNet", "p-fadnet", C.amber, ["Python", "PyTorch", "OpenCV", "YOLOv11", "Hugging Face", "FastAPI", "React", "TypeScript", "Docker"]],
    ["TriModal-PVNet", "p-trimodal", C.pink, ["Python", "PyTorch", "ConvNeXt V2", "Multimodal Learning"]],
    ["Ask Your Documents", "p-rag", C.blue, ["Python", "SQL", "FastAPI", "PostgreSQL", "pgvector", "React", "TypeScript", "Docker"]],
    ["HalfCheetah RL", "p-rl", "#b794ff", ["Python", "PyTorch", "PPO", "MuJoCo", "Stable-Baselines3", "Gymnasium"]],
    ["PathFinder", "p-pathfinder", "#4fd8e8", ["Python", "React", "TypeScript", "Q-Learning"]],
    ["Grantha PG-OCR", "p-grantha", "#e8c07a", ["Python", "SQL", "PostgreSQL", "pgvector", "TSVECTOR", "JSONB", "HTR/OCR"]],
    ["Spotify Taste", "p-spotify", C.green, ["Python", "Streamlit"]],
  ];
  const nodes = [], links = [], byName = new Map();
  const node = (name, extra) => {
    if (!byName.has(name)) { const n = { name, x: 0, y: 0, vx: 0, vy: 0, near: new Set(), ...extra }; byName.set(name, n); nodes.push(n); }
    return byName.get(name);
  };
  PROJECTS.forEach(([name, target, col]) => node(name, { target, col }));
  PROJECTS.forEach(([name, , , skills]) => skills.forEach((k) => {
    const a = byName.get(name), b = node(k);
    links.push([a, b]); a.near.add(b); b.near.add(a);
  }));

  let W, H, heat = 1, focus = null, drag = null, moved = false, small = false;

  function place(w, h) {
    const first = !W; W = w; H = h; small = w < 560;
    if (first) nodes.forEach((n, i) => {
      const a = i * 2.4, r = Math.sqrt(i / nodes.length) * .42;
      n.x = w * (.5 + Math.cos(a) * r); n.y = h * (.5 + Math.sin(a) * r);
    });
    measure();
    heat = 1;
    for (let i = 0; i < 260; i++) relax();
    if (Lab.reduce) heat = 0; else heat = Math.max(heat, .25);
    wake();
  }
  function measure() {
    nodes.forEach((n) => {
      ctx.font = Lab.font(n.target ? (small ? 10.5 : 13) : (small ? 9.5 : 11.5), n.target ? 700 : 500);
      n.w = ctx.measureText(n.name).width + (n.target ? 20 : 14); n.h = n.target ? (small ? 23 : 28) : (small ? 18 : 22);
    });
  }
  function relax() {
    const kx = W / 900;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      let dx = b.x - a.x || .1, dy = b.y - a.y || .1;
      const d2 = dx * dx + dy * dy + 60, f = (small ? 900 : 3200) * (a.target && b.target ? (small ? 4 : 9) : 1) * heat / d2, d = Math.sqrt(d2);
      a.vx -= dx / d * f * 1.5; b.vx += dx / d * f * 1.5; a.vy -= dy / d * f; b.vy += dy / d * f;
      // Push overlapping labels apart along the shorter way out.
      const ox = (a.w + b.w) / 2 + 8 - Math.abs(dx), oy = (a.h + b.h) / 2 + 7 - Math.abs(dy);
      if (ox > 0 && oy > 0) {
        if (oy < ox) { const p = Math.sign(dy) * oy * .28; a.y -= p; b.y += p; } else { const p = Math.sign(dx) * ox * .28; a.x -= p; b.x += p; }
      }
    }
    for (const [a, b] of links) {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - (small ? 60 : 130 * Math.max(.7, kx))) * .025 * heat;
      a.vx += dx / d * f; a.vy += dy / d * f; b.vx -= dx / d * f; b.vy -= dy / d * f;
    }
    for (const n of nodes) {
      n.vx += (W / 2 - n.x) * (small ? .002 : .0006) * heat; n.vy += (H / 2 - n.y) * (small ? .0008 : .008) * heat;
      n.vx *= .82; n.vy *= .82;
      if (n !== drag) { n.x += n.vx; n.y += n.vy; }
      n.x = Math.max(n.w / 2 + 4, Math.min(W - n.w / 2 - 4, n.x));
      n.y = Math.max(n.h / 2 + 4, Math.min(H - n.h / 2 - 4, n.y));
    }
    heat *= .985;
  }
  function draw(now) {
    if (heat > .01) relax();
    ctx.clearRect(0, 0, W, H);
    const lit = (n) => !focus || n === focus || focus.near.has(n);
    for (const [a, b] of links) {
      const on = focus && (a === focus || b === focus);
      ctx.globalAlpha = on ? .95 : focus ? .07 : .28;
      ctx.strokeStyle = a.col; ctx.lineWidth = on ? 2 : 1.2;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      if (on && !Lab.reduce) {
        const t = (now / 1100 + b.x / 97) % 1, out = focus === a ? t : 1 - t;
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * out, a.y + (b.y - a.y) * out, 2.4, 0, 7); ctx.fill();
      }
    }
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const n of [...nodes].reverse()) {
      ctx.globalAlpha = lit(n) ? 1 : .22;
      ctx.fillStyle = n.target ? n.col : C.card; ctx.strokeStyle = n === focus ? "#fff" : n.target ? n.col : "#33485f"; ctx.lineWidth = n === focus ? 2 : 1.2;
      Lab.box(ctx, n.x - n.w / 2, n.y - n.h / 2, n.w, n.h, n.target ? n.h / 2 : 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = n.target ? C.bg : C.text;
      ctx.font = Lab.font(n.target ? (small ? 10.5 : 13) : (small ? 9.5 : 11.5), n.target ? 700 : 500);
      ctx.fillText(n.name, n.x, n.y + .5);
    }
    ctx.globalAlpha = 1;
    return heat > .01 || !!drag || (!!focus && !Lab.reduce);
  }
  const REST = status.textContent;
  function pick(n) {
    if (n === focus) return;
    focus = n;
    const names = n && [...n.near].map((m) => m.name).join(", ");
    status.textContent = !n ? REST : n.target ? `${n.name} uses ${names}` : `${n.name} is used in ${names}`;
    wake();
  }
  const wake = Lab.loop(canvas, draw);
  const ctx = Lab.fit(canvas, (w, h) => requestAnimationFrame(() => place(w, h)));
  document.fonts?.ready.then(() => { if (W) { measure(); heat = Math.max(heat, .2); wake(); } });

  const under = (e) => {
    const [x, y] = Lab.at(canvas, e);
    return nodes.find((n) => Math.abs(n.x - x) < n.w / 2 + 3 && Math.abs(n.y - y) < n.h / 2 + 3) ?? null;
  };
  const open = (n) => { if (n?.target) Lab.scrollTo(document.getElementById(n.target)); };
  canvas.addEventListener("touchstart", (e) => { if (under(e.touches[0])) e.preventDefault(); }, { passive: false });
  canvas.addEventListener("pointerdown", (e) => {
    drag = under(e); moved = false; pick(drag);
    if (drag) { drag.px = e.clientX; drag.py = e.clientY; canvas.setPointerCapture(e.pointerId); }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) { if (e.pointerType === "mouse") { const n = under(e); pick(n); canvas.style.cursor = n ? "pointer" : "default"; } return; }
    if (Math.hypot(e.clientX - drag.px, e.clientY - drag.py) > 5) moved = true;
    if (!moved) return;
    [drag.x, drag.y] = Lab.at(canvas, e); heat = Math.max(heat, .35); wake();
  });
  canvas.addEventListener("pointerup", () => { if (drag && !moved) open(drag); drag = null; });
  canvas.addEventListener("pointercancel", () => { drag = null; });
  canvas.addEventListener("pointerleave", () => { if (!drag) pick(null); });
  canvas.addEventListener("keydown", (e) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (by) { const i = focus ? nodes.indexOf(focus) + by : 0; pick(nodes[(i + nodes.length) % nodes.length]); }
    else if (e.key === "Enter" && focus) open(focus);
    else return;
    e.preventDefault();
  });
  canvas.addEventListener("blur", () => pick(null));

  // Pointing at a skill in the lists below lights it up here too.
  document.querySelectorAll(".skill-card li").forEach((li) => {
    const n = byName.get(li.textContent);
    if (!n) return;
    li.addEventListener("pointerenter", () => pick(n));
    li.addEventListener("pointerleave", () => pick(null));
  });
})();
