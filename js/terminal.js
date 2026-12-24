// The terminal in the hero. Everything is written with textContent, so typed text is never run as HTML.
(() => {
  const form = document.getElementById("term-form");
  if (!form) return;
  const input = form.querySelector("input"), log = document.getElementById("term-log");
  const past = [];
  let at = 0;

  const PROJECTS = {
    fadnet: "p-fadnet", trimodal: "p-trimodal", rag: "p-rag", rl: "p-rl",
    pathfinder: "p-pathfinder", grantha: "p-grantha", spotify: "p-spotify",
  };
  const go = (id) => Lab.scrollTo(document.getElementById(id));
  const COMMANDS = {
    help: () => [
      "projects      list my projects",
      "open <name>   jump to one, e.g. open rag",
      "train         teach an agent to balance a pole",
      "maze          build a new maze around my name",
      "skills        see what I work with",
      "whoami        the short version",
      "contact       ways to reach me",
      "clear         empty the screen",
    ],
    whoami: () => ["Ashvathram B, CSE at SASTRA, class of 2027.", "I build ML models and the apps around them.", "Open to SWE and ML internships."],
    projects: () => [Object.keys(PROJECTS).join("  "), "Try: open fadnet"],
    ls: () => COMMANDS.projects(),
    open: (name = "") => {
      const key = Object.keys(PROJECTS).find((k) => k === name.toLowerCase());
      if (!key) return [name ? `No project called ${name}.` : "Open which one?", ...COMMANDS.projects()];
      go(PROJECTS[key]); return [`Opening ${key}…`];
    },
    train: () => { Lab.train?.(); return ["Training started. Watch it learn."]; },
    maze: () => { Lab.maze?.(); return ["New maze built."]; },
    skills: () => { go("graph"); return ["Drag the network around."]; },
    contact: () => ["ashvath004@gmail.com", "linkedin.com/in/ashvathram-b", "github.com/Ashvathram"],
    clear: () => { log.textContent = ""; return []; },
    sudo: (...words) => words[0] === "hire"
      ? ["Permission granted. Email ashvath004@gmail.com to continue."]
      : ["Nice try."],
  };

  function print(text, cls) {
    const line = document.createElement("div");
    line.textContent = text;
    if (cls) line.className = cls;
    log.append(line);
  }
  function run(text) {
    const [name, ...args] = text.trim().split(/\s+/);
    if (!name) return;
    past.push(text); at = past.length;
    print(`$ ${text}`, "cmd");
    const command = Object.hasOwn(COMMANDS, name.toLowerCase()) && COMMANDS[name.toLowerCase()];
    (command ? command(...args) : [`${name}: command not found. Type help.`]).forEach((l) => print(l));
    log.parentElement.scrollTop = log.parentElement.scrollHeight;
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1)));
      input.value = past[at] ?? "";
    } else if (e.key === "Tab" && !e.shiftKey && input.value) {
      const [name, arg] = input.value.split(" ");
      const pool = arg === undefined ? Object.keys(COMMANDS) : name === "open" ? Object.keys(PROJECTS) : [];
      const hit = pool.find((c) => c.startsWith(arg ?? name) && c !== (arg ?? name));
      if (hit) { e.preventDefault(); input.value = arg === undefined ? hit : `open ${hit}`; }
    }
  });
  document.querySelectorAll("[data-run]").forEach((b) => b.addEventListener("click", () => run(b.dataset.run)));
})();
