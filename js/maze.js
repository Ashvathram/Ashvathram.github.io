// Hero: the letters of the name are walls, and a real grid search finds its way around them.
(() => {
  const canvas = document.getElementById("maze");
  if (!canvas) return;
  const { C } = Lab;
  const stats = document.getElementById("maze-stats");
  const FONT = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  };
  const NAMES = { bfs: "Breadth-first", astar: "A*", greedy: "Greedy" };

  let cols, rows, cell, oy, W, H;
  let letters = new Set(), walls = new Set();
  let start, goal, algo = "bfs", result, began = 0, playing = false;
  let hover = null, drag = null, cursor = null;
  const id = (x, y) => y * cols + x;
  const xy = (k) => [k % cols, Math.floor(k / cols)];
  const blocked = (k) => letters.has(k) || walls.has(k);

  function search() {
    const gx = goal % cols, gy = Math.floor(goal / cols);
    const guess = (k) => Math.abs(k % cols - gx) + Math.abs(Math.floor(k / cols) - gy);
    const cost = new Map([[start, 0]]), from = new Map(), done = new Set(), order = [];
    const heap = [];
    let n = 0;
    const less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
    const push = (item) => {
      let i = heap.push(item) - 1;
      while (i) {
        const p = (i - 1) >> 1;
        if (!less(heap[i], heap[p])) break;
        [heap[i], heap[p]] = [heap[p], heap[i]]; i = p;
      }
    };
    const pop = () => {
      const top = heap[0], end = heap.pop();
      if (heap.length) {
        heap[0] = end;
        for (let i = 0; ;) {
          let s = i;
          for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && less(heap[c], heap[s])) s = c;
          if (s === i) break;
          [heap[i], heap[s]] = [heap[s], heap[i]]; i = s;
        }
      }
      return top;
    };
    // Second key: A* prefers the newest cell on a tie, the others the oldest.
    const add = (k, g) => push([algo === "bfs" ? g : algo === "astar" ? g + guess(k) : guess(k), algo === "astar" ? -(++n) : ++n, k]);
    add(start, 0);
    while (heap.length) {
      const k = pop()[2];
      if (done.has(k)) continue;
      done.add(k); order.push(k);
      if (k === goal) break;
      const [x, y] = xy(k);
      for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
        const a = x + dx, b = y + dy;
        if (a < 0 || b < 0 || a >= cols || b >= rows) continue;
        const m = id(a, b), g = cost.get(k) + 1;
        if (blocked(m) || g >= (cost.get(m) ?? Infinity)) continue;
        cost.set(m, g); from.set(m, k); add(m, g);
      }
    }
    const path = [];
    if (done.has(goal)) for (let k = goal; k !== undefined; k = from.get(k)) path.unshift(k);
    const far = Math.max(1, ...order.map((k) => cost.get(k)));
    result = { order, path, tint: order.map((k) => 212 - 58 * cost.get(k) / far) };
  }

  function report() {
    const { order, path } = result;
    stats.textContent = path.length
      ? `${NAMES[algo]}: explored ${order.length} cells, route is ${path.length - 1} steps`
      : `${NAMES[algo]}: no way through. Erase a wall.`;
  }

  function solve(animate) {
    search(); report();
    playing = animate && !Lab.reduce;
    began = performance.now();
    wake();
  }

  function layout(w, h) {
    W = w; H = h;
    const narrow = w < 700;
    cols = narrow ? 35 : Math.max(68, Math.floor(w / 16));
    cell = w / cols;
    rows = Math.floor(h / cell);
    oy = (h - rows * cell) / 2;
    letters = new Set(); walls = new Set();
    const lines = narrow ? ["ASHVA", "THRAM"] : ["ASHVATHRAM"];
    const top = Math.floor((rows - (lines.length * 9 - 2)) / 2);
    lines.forEach((line, l) => {
      const left = Math.floor((cols - (line.length * 6 - 1)) / 2);
      [...line].forEach((ch, i) => FONT[ch].forEach((row, y) => [...row].forEach((b, x) => {
        if (b === "1") letters.add(id(left + i * 6 + x, top + l * 9 + y));
      })));
    });
    const mid = Math.floor(rows / 2);
    start = id(1, narrow ? rows - 3 : mid); goal = id(cols - 2, narrow ? 2 : mid);
    scatter(0.07, 2);
    solve(true);
  }

  // Random walls that leave a margin around the letters and always leave a route.
  function scatter(density, margin) {
    for (let tries = 0; tries < 60; tries++) {
      walls = new Set();
      for (let k = 0; k < cols * rows; k++) {
        const [x, y] = xy(k);
        if (letters.has(k) || near(k, start, 1) || near(k, goal, 1) || Math.random() > density) continue;
        let close = false;
        for (let a = -margin; a <= margin && !close; a++) for (let b = -margin; b <= margin; b++) {
          if (x + a >= 0 && x + a < cols && letters.has(id(x + a, y + b))) { close = true; break; }
        }
        if (!close) walls.add(k);
      }
      search();
      if (result.path.length) return;
    }
    walls = new Set();
  }

  const near = (a, b, d) => {
    const [ax, ay] = xy(a), [bx, by] = xy(b);
    return Math.max(Math.abs(ax - bx), Math.abs(ay - by)) <= d;
  };
  const centre = (k) => { const [x, y] = xy(k); return [(x + .5) * cell, oy + (y + .5) * cell]; };

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const gap = Math.max(1, cell * .1), s = cell - 2 * gap;
    const square = (k) => { const [x, y] = xy(k); ctx.fillRect(x * cell + gap, oy + y * cell + gap, s, s); };
    const { order, path, tint } = result;
    const FLOOD = 2600, TRACE = 900, e = now - began;
    const shown = playing ? Math.min(order.length, order.length * e / FLOOD) : order.length;
    for (let i = 0; i < shown; i++) {
      const age = playing ? (shown - i) / (order.length * .12) : 1;
      ctx.globalAlpha = .24 + .7 * Math.max(0, 1 - age);
      ctx.fillStyle = `hsl(${tint[i]} 80% 62%)`;
      square(order[i]);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#3a4d63";
    walls.forEach(square);
    ctx.shadowColor = C.green; ctx.shadowBlur = cell * .7;
    ctx.fillStyle = C.green;
    letters.forEach(square);
    ctx.shadowBlur = 0;

    const part = playing ? Math.max(0, Math.min(1, (e - FLOOD) / TRACE)) : 1;
    if (path.length > 1 && part > 0) {
      ctx.beginPath();
      const upto = part * (path.length - 1);
      ctx.moveTo(...centre(path[0]));
      for (let i = 1; i <= upto; i++) ctx.lineTo(...centre(path[i]));
      ctx.strokeStyle = C.amber; ctx.lineWidth = Math.max(2.5, cell * .32);
      ctx.lineJoin = ctx.lineCap = "round"; ctx.stroke();
    }
    for (const [k, col] of [[start, C.blue], [goal, C.pink]]) {
      const [x, y] = centre(k);
      ctx.fillStyle = col; ctx.globalAlpha = .25;
      ctx.beginPath(); ctx.arc(x, y, cell * 1.1, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(x, y, cell * .55, 0, 7); ctx.fill();
    }
    const mark = document.activeElement === canvas && cursor !== null ? cursor : hover;
    if (mark !== null) {
      const [x, y] = xy(mark);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5;
      ctx.strokeRect(x * cell + .5, oy + y * cell + .5, cell - 1, cell - 1);
    }
    if (playing && e > FLOOD + TRACE) { playing = false; return true; }
    return playing;
  }

  const wake = Lab.loop(canvas, draw);
  const ctx = Lab.fit(canvas, layout);

  function cellAt(e) {
    const [px, py] = Lab.at(canvas, e);
    const x = Math.floor(px / cell), y = Math.floor((py - oy) / cell);
    return x < 0 || y < 0 || x >= cols || y >= rows ? null : id(x, y);
  }
  function setWall(k, on) {
    if (letters.has(k) || k === start || k === goal || walls.has(k) === on) return false;
    if (on) walls.add(k); else walls.delete(k);
    return true;
  }
  function movePin(pin, k) {
    if (blocked(k) || k === start || k === goal) return;
    if (pin === "start") start = k; else goal = k;
    solve(false);
  }
  const reach = (e) => (e.pointerType === "touch" || e.touches ? 2 : 1);

  // On touch screens a vertical swipe scrolls the page, unless it begins on a dot.
  canvas.addEventListener("touchstart", (e) => {
    const k = cellAt(e.touches[0]);
    if (k !== null && (near(k, start, reach(e)) || near(k, goal, reach(e)))) e.preventDefault();
  }, { passive: false });
  canvas.addEventListener("pointerdown", (e) => {
    const k = cellAt(e);
    if (k === null || e.button) return;
    canvas.setPointerCapture(e.pointerId);
    cursor = null;
    if (near(k, start, reach(e))) drag = { pin: "start" };
    else if (near(k, goal, reach(e))) drag = { pin: "goal" };
    else {
      drag = { on: !walls.has(k), last: k };
      if (setWall(k, drag.on)) solve(false);
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    const k = cellAt(e);
    if (k !== hover) { hover = k; wake(); }
    if (k === null) return;
    canvas.style.cursor = near(k, start, 1) || near(k, goal, 1) ? "grab" : "crosshair";
    if (!drag) return;
    if (drag.pin) return movePin(drag.pin, k);
    const [x0, y0] = xy(drag.last), [x1, y1] = xy(k);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    let changed = false;
    for (let i = 1; i <= n; i++) {
      changed = setWall(id(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)), drag.on) || changed;
    }
    drag.last = k;
    if (changed) solve(false);
  });
  const drop = () => { drag = null; };
  canvas.addEventListener("pointerup", drop);
  canvas.addEventListener("pointercancel", drop);
  canvas.addEventListener("pointerleave", () => { hover = null; wake(); });

  canvas.addEventListener("keydown", (e) => {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (cursor === null) cursor = start;
    if (move) {
      const [x, y] = xy(cursor), a = x + move[0], b = y + move[1];
      if (a >= 0 && b >= 0 && a < cols && b < rows) cursor = id(a, b);
      wake();
    } else if (e.key === " ") { if (setWall(cursor, !walls.has(cursor))) solve(false); }
    else if (e.key === "s") movePin("start", cursor);
    else if (e.key === "g") movePin("goal", cursor);
    else return;
    e.preventDefault();
  });
  canvas.addEventListener("focus", () => wake());
  canvas.addEventListener("blur", () => wake());

  const buttons = document.querySelectorAll("[data-algo]");
  buttons.forEach((b) => b.addEventListener("click", () => {
    algo = b.dataset.algo;
    buttons.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    solve(true);
  }));
  const act = {
    random() { scatter(.3, 0); solve(true); },
    clear() { walls = new Set(); solve(true); },
    replay() { solve(true); },
  };
  document.querySelectorAll("[data-maze]").forEach((b) => b.addEventListener("click", act[b.dataset.maze]));
  Lab.maze = () => { Lab.scrollTo(canvas); act.random(); };
})();
