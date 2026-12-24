// Shared helpers for the interactive pieces.
const Lab = {
  C: {
    bg: "#0b0f14", bg2: "#111821", card: "#141c26", border: "#223041", text: "#d7e0ea",
    muted: "#8a9bb0", green: "#38e8a0", blue: "#5ab4ff", amber: "#ffb86b", pink: "#ff7ab2",
  },
  reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  font: (px, weight = 500) => `${weight} ${px}px "JetBrains Mono", ui-monospace, Consolas, monospace`,

  // Sizes a canvas to its box at the screen's pixel density. Calls onSize(width, height) on every change.
  fit(canvas, onSize) {
    const ctx = canvas.getContext("2d");
    let last = 0;
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || w * 1e5 + h === last) return;
      last = w * 1e5 + h;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      onSize(w, h);
    };
    new ResizeObserver(size).observe(canvas);
    size();
    return ctx;
  },

  // Runs step(now) once per frame while it returns true and the element is on screen.
  // Call the returned wake() after anything changes.
  loop(el, step) {
    let visible = false, wanted = true, frame = 0;
    const tick = (now) => {
      frame = 0;
      wanted = step(now) === true;
      if (wanted) request();
    };
    const request = () => { if (!frame && visible) frame = requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && wanted) request();
      else if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; wanted = true; }
    }).observe(el);
    return () => { wanted = true; request(); };
  },

  // Pointer position inside a canvas, in CSS pixels.
  at(canvas, e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * canvas.clientWidth / r.width, (e.clientY - r.top) * canvas.clientHeight / r.height];
  },

  box(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); },

  scrollTo(el) { el.scrollIntoView({ behavior: Lab.reduce ? "auto" : "smooth", block: "center" }); },
};
