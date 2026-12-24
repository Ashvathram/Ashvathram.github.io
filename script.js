// Typing effect for the hero tagline
const phrases = [
  "ML engineer · computer vision",
  "reinforcement learning researcher",
  "FastAPI + React + Docker",
  "shipping models to production",
];
const typedEl = document.getElementById("typed");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion) {
  typedEl.textContent = phrases[0];
} else {
  let p = 0, i = 0, deleting = false;
  (function tick() {
    const word = phrases[p];
    typedEl.textContent = word.slice(0, i);
    if (!deleting && i < word.length) { i++; setTimeout(tick, 55); }
    else if (!deleting) { deleting = true; setTimeout(tick, 1600); }
    else if (i > 0) { i--; setTimeout(tick, 28); }
    else { deleting = false; p = (p + 1) % phrases.length; setTimeout(tick, 300); }
  })();
}

// Mobile nav
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Reveal on scroll
const revealTargets = document.querySelectorAll(".section, .project, .skill-card, .tl-item");
revealTargets.forEach((el) => el.classList.add("reveal"));
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
  }),
  { rootMargin: "0px 0px -60px" }
);
revealTargets.forEach((el) => io.observe(el));

document.getElementById("year").textContent = new Date().getFullYear();
