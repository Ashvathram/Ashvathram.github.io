<p align="center">
  <a href="https://ashvathram.github.io"><img src="assets/readme/banner.svg" width="100%" alt="Ashvathram, ML and Software Engineer. A pathfinding search spreads around the letters of the name, then traces the shortest route past it." /></a>
</p>

<p align="center">
  <a href="https://ashvathram.github.io"><b>ashvathram.github.io</b></a> &nbsp;·&nbsp;
  <a href="https://www.linkedin.com/in/ashvathram-b">LinkedIn</a> &nbsp;·&nbsp;
  <a href="mailto:ashvath004@gmail.com">Email</a>
</p>

I'm a Computer Science undergraduate at **SASTRA Deemed to be University**, graduating in July 2027. I build computer vision models, reinforcement learning agents and the full-stack apps around them. This repo is the source of my portfolio site.

**I'm looking for software engineering and ML internships.**

<p align="center">
  <img src="assets/readme/t-map.svg" width="270" alt="91.51% mAP@0.5 on FADNet, against 90.8% for the HOTSPOT-YOLO benchmark" />
  <img src="assets/readme/t-f1.svg" width="270" alt="TriModal-PVNet macro-F1: 3.6% with a shared backbone, 92.4% with isolated backbones" />
  <img src="assets/readme/t-5th.svg" width="270" alt="5th nationally at the GDG Stack Unknown Hackathon with Grantha PG-OCR" />
</p>

<h2><img src="assets/readme/h-projects.svg" height="46" alt="Projects" /></h2>

<p align="center">
  <a href="https://ashvathram.github.io/#projects"><img src="assets/readme/p-fadnet.svg" width="410" alt="FADNet: finds defects in thermal images of solar panels. 91.51% mAP@0.5." /></a>
  <a href="https://ashvathram.github.io/#projects"><img src="assets/readme/p-trimodal.svg" width="410" alt="TriModal-PVNet: classifies 21 solar faults. Macro-F1 98.5% EL, 94.1% RGB, 84.5% IR." /></a>
  <a href="https://ashvathram.github.io/PathFinder/"><img src="assets/readme/p-pathfinder.svg" width="410" alt="PathFinder: watch 18 pathfinding algorithms explore a map you draw. Live demo." /></a>
  <a href="https://github.com/Ashvathram/rag_project"><img src="assets/readme/p-rag.svg" width="410" alt="Ask Your Documents: document Q&A with citations. Hybrid search lifts recall@1 from 0.66 to 0.76." /></a>
  <a href="https://github.com/Ashvathram/grantha-pg-ocr"><img src="assets/readme/p-grantha.svg" width="410" alt="Grantha PG-OCR: reads palm-leaf manuscripts inside PostgreSQL. 5th nationally at GDG Stack Unknown." /></a>
  <a href="https://github.com/Ashvathram/Reinforcement_Learning"><img src="assets/readme/p-cheetah.svg" width="410" alt="HalfCheetah RL: a PPO agent trained in MuJoCo with Stable-Baselines3." /></a>
  <a href="https://spotify-taste-alxpezrachcakrprmwwyq5.streamlit.app/"><img src="assets/readme/p-spotify.svg" width="410" alt="Spotify Taste: clusters my listening history into five mood personas. Live demo." /></a>
  <a href="https://github.com/Ashvathram?tab=repositories"><img src="assets/readme/p-more.svg" width="410" alt="Everything else: browse all my public repositories." /></a>
</p>

<details>
<summary><b>More about each project</b></summary>
<br>

- **FADNet:** extends HOTSPOT-YOLO with a CoordAttention neck, SE attention and WIoU-v3 loss over four training stages. It ships as a FastAPI and React app in Docker on Hugging Face Spaces.
- **TriModal-PVNet:** gives electroluminescence, infrared and RGB images a separate ConvNeXt V2 branch each. A shared backbone collapses to 3.6% macro-F1 because of BatchNorm domain shift.
- **PathFinder:** covers classic search, changing maps, robotics planners and learning agents, with lessons and a benchmark that run in the browser. [Live](https://ashvathram.github.io/PathFinder/) · [Code](https://github.com/Ashvathram/PathFinder) · [API](https://github.com/Ashvathram/pathfinder-api)
- **Ask Your Documents:** merges pgvector and Postgres full-text results with reciprocal rank fusion. The recall figures come from a labelled eval on large chunks. [Code](https://github.com/Ashvathram/rag_project)
- **Grantha PG-OCR:** runs recognition in PL/Python and stores text and embeddings in the same database, ready to search. [Code](https://github.com/Ashvathram/grantha-pg-ocr)
- **HalfCheetah RL:** a PPO agent, plus a log of every setup problem and its fix. [Code](https://github.com/Ashvathram/Reinforcement_Learning)
- **Spotify Taste:** groups my listening history with KMeans and maps it with UMAP. [Live](https://spotify-taste-alxpezrachcakrprmwwyq5.streamlit.app/) · [Code](https://github.com/Ashvathram/spotify-taste)

</details>

<h2><img src="assets/readme/h-site.svg" height="46" alt="The site" /></h2>

<p align="center">
  <a href="https://ashvathram.github.io"><img src="assets/preview.png" width="100%" alt="The portfolio site: the home page and projects section on desktop, and the home page on a phone" /></a>
</p>

<h2><img src="assets/readme/h-code.svg" height="46" alt="How it works" /></h2>

The site is plain HTML, CSS and JavaScript, with no framework and no build step. It adapts to phones and turns animation off for visitors who prefer reduced motion. Every push to `main` publishes it through GitHub Pages.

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
| `assets/readme/build.mjs` | Draws the animated graphics in this README |

<details>
<summary><b>Edit the content</b></summary>
<br>

| To change | Edit |
|---|---|
| Rotating tagline | `phrases` at the top of `script.js` |
| Profile card | `<pre class="term-body">` in `index.html` |
| Headline numbers | `.stats` in `<section id="about">` |
| Skills | `<section id="skills">`, one `.skill-card` per group |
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

The graphics are SVGs animated with CSS, and need no packages. The searches in the banner and the PathFinder card are real runs, computed when the files are built.

```bash
node assets/readme/build.mjs
```

</details>

<h2><img src="assets/readme/h-contact.svg" height="46" alt="Contact" /></h2>

Have a role, a project, or just want to talk about RL? Email me at [ashvath004@gmail.com](mailto:ashvath004@gmail.com) or find me on [LinkedIn](https://www.linkedin.com/in/ashvathram-b).
