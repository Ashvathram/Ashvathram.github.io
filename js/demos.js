// The playable demos inside the project cards.
(() => {
  const { C } = Lab;
  const $ = (id) => document.getElementById(id);

  /* ---------- FADNet: a thermal lens over solar panels ---------- */
  (() => {
    const canvas = $("lens");
    if (!canvas) return;
    const COLS = 18, ROWS = 7, HEAT = ["#1b1040", "#2c1160", "#45127a", "#5f187f", "#7b2382"];
    let W, H, cw, ch, noise, spots, found, all = false, lens = null, held = false;

    function deal() {
      noise = Array.from({ length: COLS * ROWS }, () => Math.floor(Math.random() * 5));
      spots = [0, 1, 2].map((m) => [m * 6 + 1 + Math.floor(Math.random() * 4), 1 + Math.floor(Math.random() * (ROWS - 2))]);
      found = new Set(); all = false; report();
    }
    function report() {
      $("lens-stats").textContent = found.size === 3 ? "All 3 hotspots found" : `${found.size} of 3 hotspots found`;
    }
    const cellX = (x) => 10 + x * cw + Math.floor(x / 6) * 8;
    const centre = ([x, y]) => [cellX(x) + cw / 2, 8 + (y + .5) * ch];
    const radius = () => Math.min(58, H * .33);

    function panels(thermal) {
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        if (thermal) {
          const d = Math.min(...spots.map(([a, b]) => Math.hypot(a - x, b - y)));
          ctx.fillStyle = d < .5 ? "#fcffa4" : d < 1.1 ? "#fb9b06" : d < 1.5 ? "#dd513a" : HEAT[noise[y * COLS + x]];
        } else ctx.fillStyle = (x + y) % 2 ? "#16283f" : "#182c46";
        ctx.fillRect(cellX(x), 8 + y * ch, cw - 1.5, ch - 1.5);
        if (!thermal) { ctx.fillStyle = "#2a4364"; ctx.fillRect(cellX(x) + cw / 2 - 1, 8 + y * ch, 1, ch - 1.5); }
      }
    }
    function draw(now) {
      if (!held && !all) {
        const t = Lab.reduce ? .6 : now / 1600;
        lens = [W / 2 + Math.sin(t) * W * .36, H / 2 + Math.sin(t * 1.7) * H * .24];
      }
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      panels(all);
      if (!all && lens) {
        const r = radius();
        ctx.save();
        ctx.beginPath(); ctx.arc(...lens, r, 0, 7); ctx.clip();
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); panels(true);
        ctx.restore();
        ctx.strokeStyle = C.green; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(...lens, r, 0, 7); ctx.stroke();
      }
      ctx.font = Lab.font(10.5, 700); ctx.textBaseline = "middle";
      for (const i of found) {
        const [x, y] = centre(spots[i]), w = cw * 3 + 6, h = ch * 3 + 4;
        ctx.strokeStyle = C.green; ctx.lineWidth = 2;
        ctx.strokeRect(x - w / 2, y - h / 2, w, h);
        ctx.fillStyle = C.green; ctx.fillRect(x - w / 2 - 1, y - h / 2 - 1, 54, 14);
        ctx.fillStyle = C.bg; ctx.fillText("hotspot", x - w / 2 + 4, y - h / 2 + 6.5);
      }
      return !held && !all && !Lab.reduce;
    }
    function look(x, y) {
      held = true; lens = [Math.max(0, Math.min(W, x)), Math.max(0, Math.min(H, y))];
      spots.forEach((s, i) => {
        const [a, b] = centre(s);
        if (!found.has(i) && Math.hypot(a - lens[0], b - lens[1]) < radius() * .45) { found.add(i); report(); }
      });
      wake();
    }
    deal();
    const wake = Lab.loop(canvas, draw);
    const ctx = Lab.fit(canvas, (w, h) => { W = w; H = h; cw = (w - 36) / COLS; ch = (h - 16) / ROWS; wake(); });
    canvas.addEventListener("pointermove", (e) => look(...Lab.at(canvas, e)));
    canvas.addEventListener("pointerdown", (e) => look(...Lab.at(canvas, e)));
    canvas.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { held = false; wake(); } });
    canvas.addEventListener("keydown", (e) => {
      const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!m) return;
      e.preventDefault(); look(lens[0] + m[0] * 16, lens[1] + m[1] * 16);
    });
    $("lens-all").addEventListener("click", () => { all = true; found = new Set([0, 1, 2]); report(); wake(); });
    $("lens-new").addEventListener("click", () => { deal(); held = false; wake(); });
  })();

  /* ---------- TriModal-PVNet: shared against isolated backbones ---------- */
  (() => {
    const canvas = $("streams");
    if (!canvas) return;
    const ROWS = [["EL", C.blue, "98.5%"], ["RGB", C.green, "94.1%"], ["IR", C.amber, "84.5%"]];
    let W, H, shared = false, mix = 0, score = 92.4, last = 0;
    const dots = Array.from({ length: 54 }, (_, i) => ({ row: i % 3, t: i / 54, wob: Math.random() * 6.28, out: Math.random() }));

    function draw(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const goal = shared ? 1 : 0, aim = shared ? 3.6 : 92.4, ease = Lab.reduce ? 1 : Math.min(1, dt * 5);
      mix += (goal - mix) * ease; score += (aim - score) * ease;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      const y = (r) => H * (.2 + r * .3), x0 = 48, bx = W * .36, bw = W * .16, x1 = W - 116;
      ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.font = Lab.font(13, 700);
      ROWS.forEach(([name, col], r) => {
        ctx.fillStyle = col; ctx.fillText(name, 12, y(r));
        ctx.strokeStyle = col; ctx.globalAlpha = .18; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0, y(r)); ctx.lineTo(x1, y(r)); ctx.stroke(); ctx.globalAlpha = 1;
      });
      for (const d of dots) {
        if (!Lab.reduce) { d.t += dt * .22; if (d.t > 1) { d.t -= 1; d.out = Math.random(); } }
        const x = x0 + d.t * (x1 - x0), home = y(d.row), mid = y(1);
        const into = Math.max(0, Math.min(1, (x - x0) / (bx - x0))), after = Math.max(0, Math.min(1, (x - bx - bw) / (x1 - bx - bw)));
        const jumbled = after > 0 ? mid + (H * (.12 + d.out * .76) - mid) * Math.min(1, after * 1.6) : home + (mid - home) * into * into;
        const yy = home + (jumbled - home) * mix + Math.sin(now / 400 + d.wob) * 3;
        ctx.fillStyle = after > 0 && mix > .5 ? "#6b7b8e" : ROWS[d.row][1];
        ctx.beginPath(); ctx.arc(x, yy, 3, 0, 7); ctx.fill();
      }
      ROWS.forEach(([, col], r) => {
        const h = H * .22 + mix * H * .1, yy = y(r) + (y(1) - y(r)) * mix;
        ctx.fillStyle = C.card; ctx.strokeStyle = mix > .5 ? C.pink : col; ctx.lineWidth = 2;
        Lab.box(ctx, bx, yy - h / 2, bw, h, 7); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = C.text; ctx.textAlign = "center"; ctx.font = Lab.font(Math.min(11.5, bw / 6.6), 700);
      if (mix > .6) ctx.fillText("shared", bx + bw / 2, y(1));
      else if (mix < .4) ROWS.forEach((_, r) => ctx.fillText("own net", bx + bw / 2, y(r)));
      ctx.textAlign = "right";
      ctx.fillStyle = mix > .5 ? C.pink : C.green; ctx.font = Lab.font(25, 700);
      ctx.fillText(score.toFixed(1) + "%", W - 10, H * .5 - 8);
      ctx.fillStyle = C.muted; ctx.font = Lab.font(11);
      ctx.fillText("macro-F1", W - 10, H * .5 + 14);
      return !Lab.reduce;
    }
    const wake = Lab.loop(canvas, draw);
    const ctx = Lab.fit(canvas, (w, h) => { W = w; H = h; wake(); });
    const buttons = document.querySelectorAll("[data-net]");
    buttons.forEach((b) => b.addEventListener("click", () => {
      shared = b.dataset.net === "shared";
      buttons.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      $("net-stats").textContent = shared
        ? "One shared backbone: 3.6% macro-F1. The three image types confuse its BatchNorm statistics."
        : "One backbone each: 92.4% macro-F1 (EL 98.5%, RGB 94.1%, IR 84.5%).";
      wake();
    }));
  })();

  /* ---------- RAG: rank fusion with a weight slider ---------- */
  (() => {
    const list = $("fusion");
    if (!list) return;
    // Example ranks, chosen to show why a hybrid helps.
    const docs = [
      { t: "Stop overfitting with dropout", vec: 2, key: 2, answer: true },
      { t: "Why networks memorise their data", vec: 1, key: 4 },
      { t: "Fix: 3D model viewer won't stop", vec: 4, key: 1 },
      { t: "Picking a learning rate", vec: 3, key: 3 },
    ];
    docs.forEach((d) => {
      d.el = document.createElement("li");
      const name = document.createElement("span"), bar = document.createElement("i");
      name.textContent = d.t; d.pos = document.createElement("b");
      d.el.append(d.pos, name, bar); d.bar = bar;
      list.append(d.el);
    });
    const slider = $("fusion-weight");
    function rank() {
      const w = slider.value / 100;
      docs.forEach((d) => { d.score = w / (60 + d.vec) + (1 - w) / (60 + d.key); });
      const order = [...docs].sort((a, b) => b.score - a.score);
      order.forEach((d, i) => {
        d.el.style.transform = `translateY(${i * 36}px)`;
        d.el.classList.toggle("top", i === 0);
        d.pos.textContent = i + 1;
        d.bar.style.width = `${Math.max(4, (d.score - 1 / 64) / (1 / 61 - 1 / 64) * 100)}%`;
      });
      const label = w < .05 ? "Keyword only" : w > .95 ? "Vector only" : `${100 - slider.value}% keyword, ${slider.value}% vector`;
      const text = `${label}: ${order[0].answer ? "the right answer is first" : "a wrong page is first"}`;
      $("fusion-stats").textContent = text;
      slider.setAttribute("aria-valuetext", text);
    }
    slider.addEventListener("input", rank);
    rank();
  })();

  /* ---------- RL: an agent that learns to balance a pole ---------- */
  (() => {
    const canvas = $("pole");
    if (!canvas) return;
    const agent = createCartPole(), stats = $("pole-stats"), button = $("pole-train");
    let W, H, s = agent.fresh(), steps = 0, best = 0, training = false, rest = 0, kick = 0, clock = 0;

    function report() {
      if (training) stats.textContent = `Learning: attempt ${agent.episodes}`;
      else if (agent.trained) stats.textContent = `Trained after ${agent.episodes} attempts. Now poke it.`;
      else stats.textContent = "Untrained: it moves at random and drops the pole.";
    }
    function draw(now) {
      if (training) {
        for (let i = 0; i < 2 && !agent.trained && agent.episodes < 3000; i++) agent.episode();
        if (agent.trained || agent.episodes >= 3000) {
          agent.polish();
          training = false; button.disabled = false; button.textContent = "Train again"; s = agent.fresh(); steps = 0;
        }
        report();
      }
      // Real time is 50 steps a second, whatever the screen's refresh rate.
      clock = Math.min(clock + (now - (draw.last ?? now)) / 20, 6); draw.last = now;
      while (clock >= 1) {
        clock--;
        if (rest > 0) { if (--rest === 0) { s = agent.fresh(); steps = 0; } continue; }
        s = agent.step(s, agent.act(s)); steps++; best = Math.max(best, steps);
        if (agent.fallen(s)) rest = 35;
      }
      kick = Math.max(0, kick - .04);

      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
      const ground = H - 50, scale = W / 5.4, x = W / 2 + s[0] * scale, len = Math.min(92, H * .42);
      ctx.strokeStyle = C.border; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W / 2 - 2.4 * scale, ground); ctx.lineTo(W / 2 + 2.4 * scale, ground); ctx.stroke();
      ctx.fillStyle = C.blue; Lab.box(ctx, x - 26, ground - 20, 52, 16, 4); ctx.fill();
      ctx.beginPath(); ctx.arc(x - 14, ground - 3, 4, 0, 7); ctx.arc(x + 14, ground - 3, 4, 0, 7); ctx.fill();
      const a = rest ? Math.sign(s[2]) * Math.min(1.45, Math.abs(s[2]) + (35 - rest) * .06) : s[2];
      const tx = x + Math.sin(a) * len, ty = ground - 20 - Math.cos(a) * len;
      ctx.strokeStyle = rest ? C.pink : C.amber; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x, ground - 20); ctx.lineTo(tx, ty); ctx.stroke();
      if (kick) { ctx.strokeStyle = C.pink; ctx.globalAlpha = kick; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tx, ty, 10 + (1 - kick) * 26, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }

      const hist = agent.history;
      if (hist.length > 1) {
        const n = Math.min(hist.length, 120), every = hist.length / n;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const from = Math.floor(i * every), part = hist.slice(from, Math.max(from + 1, Math.floor((i + 1) * every)));
          const v = part.reduce((p, c) => p + c, 0) / part.length / agent.CAP;
          ctx.lineTo(12 + i / (n - 1) * (W - 24), H - 8 - v * 28);
        }
        ctx.strokeStyle = C.green; ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.font = Lab.font(11.5); ctx.textBaseline = "top"; ctx.fillStyle = C.muted;
      ctx.textAlign = "left"; ctx.fillText(`balanced ${(steps / 50).toFixed(1)}s`, 12, 12);
      ctx.textAlign = "right"; ctx.fillText(`best ${(best / 50).toFixed(1)}s`, W - 12, 12);
      return !Lab.reduce || training || agent.trained;
    }
    const wake = Lab.loop(canvas, (now) => { if (now - (draw.last ?? now) > 300) draw.last = now; return draw(now); });
    const ctx = Lab.fit(canvas, (w, h) => { W = w; H = h; wake(); });
    function train() {
      agent.reset(); best = 0; training = true; button.disabled = true; button.textContent = "Training…"; report(); wake();
    }
    function poke(side) {
      if (rest) return;
      s[3] += side * (.55 + Math.random() * .25); kick = 1; wake();
    }
    button.addEventListener("click", train);
    $("pole-left").addEventListener("click", () => poke(-1));
    $("pole-right").addEventListener("click", () => poke(1));
    canvas.addEventListener("click", (e) => poke(Lab.at(canvas, e)[0] < W / 2 + s[0] * W / 5.4 ? 1 : -1));
    Lab.train = () => { Lab.scrollTo(canvas); if (!training) train(); };
    report();
  })();
})();
