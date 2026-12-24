<p align="center">
  <a href="https://ashvathram.github.io"><img src="assets/readme/banner.svg" width="100%" alt="Ashvathram, ML and Software Engineer. A maze made from the letters of the name. A search finds a route, then a wall is drawn and the goal is dragged away, and the route changes each time." /></a>
</p>

<p align="center">
  <a href="https://ashvathram.github.io"><b>ashvathram.github.io</b></a> &nbsp;·&nbsp;
  <a href="https://www.linkedin.com/in/ashvathram-b">LinkedIn</a> &nbsp;·&nbsp;
  <a href="mailto:ashvath004@gmail.com">Email</a>
</p>

I'm a Computer Science undergraduate at **SASTRA Deemed to be University**, graduating in July 2027. I build computer vision models, reinforcement learning agents and the full-stack apps around them. This repo is the source of my portfolio site.

**I'm looking for software engineering and ML internships.**

<p align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="assets/readme/results-phone.svg" />
    <img src="assets/readme/results.svg" width="100%" alt="91.51% mAP@0.5 on FADNet, against a 90.8% benchmark. TriModal-PVNet macro-F1: 3.6% with one shared network, 92.4% with one each. 5th nationally at the GDG Stack Unknown Hackathon with Grantha PG-OCR." />
  </picture>
</p>

<h2><img src="assets/readme/h-site.svg" height="46" alt="The site" /></h2>

These are recordings of the real site. [**Play with it yourself →**](https://ashvathram.github.io)

<p align="center">
  <a href="https://ashvathram.github.io/#p-fadnet"><img src="assets/readme/clip-lens.gif" width="400" alt="Moving a thermal lens over solar panels until all three hotspots are found" /></a>
  <a href="https://ashvathram.github.io/#p-rag"><img src="assets/readme/clip-search.gif" width="400" alt="Dragging a slider between keyword and vector search. The right answer is first only when they are blended" /></a>
  <a href="https://ashvathram.github.io/#p-rl"><img src="assets/readme/clip-pole.gif" width="400" alt="Training an agent to balance a pole in the browser, then poking it" /></a>
  <a href="https://ashvathram.github.io/#skills"><img src="assets/readme/clip-skills.gif" width="400" alt="Dragging a network that links each project to the skills it uses" /></a>
</p>

<details>
<summary><b>Everything you can play with</b></summary>
<br>

<p align="center">
  <a href="https://ashvathram.github.io"><img src="assets/preview.png" width="100%" alt="The portfolio site: the maze on the home page and the project demos on desktop, and the home page on a phone" /></a>
</p>

Almost everything on it can be played with:

- **Solve a maze made of my name.** Draw walls, drag the start and goal, and compare breadth-first, A* and greedy search.
- **Find faults with a thermal lens** sweeping over solar panels.
- **Break a model on purpose** by switching TriModal-PVNet to one shared backbone.
- **Tune a search engine** between keyword and vector results.
- **Train an agent** to balance a pole. It learns in your browser in a few seconds, and then you can poke it.
- **Drag the skills network** to see which project used what.
- **Use the terminal.** Start with `help`.

</details>

The lens and search demos use made-up data, and the pole agent is a small one written for the site. None of them run my actual project models.

<h2><img src="assets/readme/h-projects.svg" height="46" alt="Projects" /></h2>

<p align="center">
  <a href="https://huggingface.co/spaces/Raminnit/FADNet-Thermal-Detection"><img src="assets/readme/p-fadnet.svg" width="400" alt="FADNet: finds defects in thermal images of solar panels. 91.51% mAP@0.5. Live demo." /></a>
  <a href="https://ashvathram.github.io/#projects"><img src="assets/readme/p-trimodal.svg" width="400" alt="TriModal-PVNet: classifies 21 solar faults. Macro-F1 98.5% EL, 94.1% RGB, 84.5% IR." /></a>
  <a href="https://ashvathram.github.io/PathFinder/"><img src="assets/readme/p-pathfinder.svg" width="400" alt="PathFinder: watch 18 pathfinding algorithms explore a map you draw. Live demo." /></a>
  <a href="https://github.com/Ashvathram/rag_project"><img src="assets/readme/p-rag.svg" width="400" alt="Ask Your Documents: document Q&A with citations. Hybrid search lifts recall@1 from 0.66 to 0.76." /></a>
  <a href="https://github.com/Ashvathram/grantha-pg-ocr"><img src="assets/readme/p-grantha.svg" width="400" alt="Grantha PG-OCR: reads palm-leaf manuscripts inside PostgreSQL. 5th nationally at GDG Stack Unknown." /></a>
  <a href="https://github.com/Ashvathram/Reinforcement_Learning"><img src="assets/readme/p-cheetah.svg" width="400" alt="HalfCheetah RL: a PPO agent trained in MuJoCo with Stable-Baselines3." /></a>
  <a href="https://spotify-taste-alxpezrachcakrprmwwyq5.streamlit.app/"><img src="assets/readme/p-spotify.svg" width="400" alt="Spotify Taste: clusters my listening history into five mood personas. Live demo." /></a>
  <a href="https://github.com/Ashvathram?tab=repositories"><img src="assets/readme/p-more.svg" width="400" alt="Everything else: browse all my public repositories." /></a>
</p>

<details>
<summary><b>More about each project</b></summary>
<br>

- **FADNet:** extends HOTSPOT-YOLO with a CoordAttention neck, SE attention and WIoU-v3 loss over four training stages. It ships as a FastAPI and React app in Docker on Hugging Face Spaces. [Live](https://huggingface.co/spaces/Raminnit/FADNet-Thermal-Detection)
- **TriModal-PVNet:** gives electroluminescence, infrared and RGB images a separate ConvNeXt V2 branch each. A shared backbone collapses to 3.6% macro-F1 because of BatchNorm domain shift.
- **PathFinder:** covers classic search, changing maps, robotics planners and learning agents, with lessons and a benchmark that run in the browser. [Live](https://ashvathram.github.io/PathFinder/) · [Code](https://github.com/Ashvathram/PathFinder) · [API](https://github.com/Ashvathram/pathfinder-api)
- **Ask Your Documents:** merges pgvector and Postgres full-text results with reciprocal rank fusion. The recall figures come from a labelled eval on large chunks. [Code](https://github.com/Ashvathram/rag_project)
- **Grantha PG-OCR:** runs recognition in PL/Python and stores text and embeddings in the same database, ready to search. [Code](https://github.com/Ashvathram/grantha-pg-ocr)
- **HalfCheetah RL:** a PPO agent, plus a log of every setup problem and its fix. [Code](https://github.com/Ashvathram/Reinforcement_Learning)
- **Spotify Taste:** groups my listening history with KMeans and maps it with UMAP. [Live](https://spotify-taste-alxpezrachcakrprmwwyq5.streamlit.app/) · [Code](https://github.com/Ashvathram/spotify-taste)

</details>

<h2><img src="assets/readme/h-code.svg" height="46" alt="How it works" /></h2>

The site is plain HTML, CSS and JavaScript, with no framework and no build step. The demos work by mouse, touch or keyboard, pause when they're off screen, and hold still for visitors who prefer reduced motion. Every push to `main` publishes it through GitHub Pages.

```bash
git clone https://github.com/Ashvathram/Ashvathram.github.io.git
cd Ashvathram.github.io
python -m http.server 8000   # then open http://localhost:8000
```

| File | What it holds |
|---|---|
| `index.html` | All the page content |
| `style.css` | Theme colours, layout and responsive rules |
| `script.js` | Typing tagline, mobile menu and scroll reveal |
| `js/maze.js` | The maze and its three search algorithms |
| `js/demos.js` | The demos inside the project cards |
| `js/cartpole.js` | The pole physics and the agent that learns to balance it |
| `js/skills.js` | The skills network |
| `js/terminal.js` | The terminal and its commands |
| `js/lab.js` | Drawing helpers the demos share |
| `assets/readme/build.mjs` | Draws the animated graphics in this README |
| `assets/readme/record.mjs` | Records the demo clips in this README |

<details>
<summary><b>Edit the content</b></summary>
<br>

| To change | Edit |
|---|---|
| Rotating tagline | `phrases` at the top of `script.js` |
| Profile card | `<pre class="term-body">` in `index.html` |
| Headline numbers | `.stats` in `<section id="about">` |
| Skills | `<section id="skills">`, plus `PROJECTS` in `js/skills.js` for the network |
| Terminal commands | `COMMANDS` in `js/terminal.js` |
| Projects | `<section id="projects">`, one `<article class="project">` each |
| Experience and awards | `<section id="experience">` |

</details>

<details>
<summary><b>Change the colours</b></summary>
<br>

The theme lives in the `:root` block of `style.css`. Changing `--accent` recolours most of the site.

```css
--bg: #0b0f14;        /* page background */
--card: #141c26;      /* cards */
--accent: #38e8a0;    /* green: buttons, links, prompts */
--accent-2: #5ab4ff;  /* blue: tags and skill headings */
--warn: #ffb86b;      /* amber: project results */
```

</details>

<details>
<summary><b>Redraw the README graphics</b></summary>
<br>

The graphics are animated SVGs, and need no packages. The searches in the banner and the PathFinder card are real runs, computed when the files are built.

```bash
node assets/readme/build.mjs
```

The clips are recorded from the site in a headless browser. That needs Edge or Chrome, and Python with Pillow.

```bash
node assets/readme/record.mjs
```

</details>

<h2><img src="assets/readme/h-contact.svg" height="46" alt="Contact" /></h2>

Have a role, a project, or just want to talk about RL? Email me at [ashvath004@gmail.com](mailto:ashvath004@gmail.com) or find me on [LinkedIn](https://www.linkedin.com/in/ashvathram-b).
