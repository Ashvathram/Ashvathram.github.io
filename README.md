<div align="center">

# `~/ashvathram`

**Personal portfolio of Ashvathram B — ML & Software Engineer**

[![Live site](https://img.shields.io/badge/live-ashvathram.github.io-38e8a0?style=for-the-badge&logo=githubpages&logoColor=white&labelColor=0b0f14)](https://ashvathram.github.io)
[![HTML5](https://img.shields.io/badge/HTML5-0b0f14?style=for-the-badge&logo=html5&logoColor=E34F26)](#tech-stack)
[![CSS3](https://img.shields.io/badge/CSS3-0b0f14?style=for-the-badge&logo=css3&logoColor=1572B6)](#tech-stack)
[![JavaScript](https://img.shields.io/badge/Vanilla_JS-0b0f14?style=for-the-badge&logo=javascript&logoColor=F7DF1E)](#tech-stack)

[**🌐 Visit the site →**](https://ashvathram.github.io)

<img src="assets/preview.png" alt="Screenshot of the portfolio homepage: dark theme, name in large type, a typing tagline, and a code-style profile card" width="900" />

</div>

---

## 📖 Table of contents

- [About](#-about)
- [Features](#-features)
- [Site sections](#-site-sections)
- [Tech stack](#-tech-stack)
- [Project structure](#-project-structure)
- [Running locally](#-running-locally)
- [Customizing the content](#-customizing-the-content)
- [Theming](#-theming)
- [Deployment](#-deployment)
- [Accessibility & performance](#-accessibility--performance)
- [Contact](#-contact)

---

## 👋 About

This repository holds the source for my personal portfolio at **[ashvathram.github.io](https://ashvathram.github.io)**.

I'm a Computer Science & Engineering undergraduate at **SASTRA Deemed to be University** (graduating July 2027). I combine full-stack development with production machine learning. My work covers computer vision for solar panel defect detection, reinforcement learning for legged locomotion, and PostgreSQL-native OCR for ancient manuscripts.

The site uses a dark, developer-style theme with a terminal feel. It is plain HTML, CSS and JavaScript, with no framework, no build step and no dependencies to install.

---

## ✨ Features

| | Feature | Details |
|---|---|---|
| 🖥️ | **Terminal aesthetic** | Monospace accents, a `$ whoami` prompt, a code-editor style profile card, and `./`-prefixed nav links |
| ⌨️ | **Typing tagline** | Hero tagline types and deletes through several roles in a loop |
| 🎞️ | **Scroll reveal** | Sections and cards fade in as they enter the viewport (`IntersectionObserver`) |
| 📱 | **Fully responsive** | Two-column desktop layout that collapses to one column, with a hamburger menu on mobile |
| ♿ | **Reduced-motion aware** | Animations and smooth scrolling turn off when the OS asks for reduced motion |
| 🔗 | **Social previews** | Open Graph tags so links shared on LinkedIn, Slack and other apps show a title, description and image |
| 🪶 | **Zero dependencies** | Three source files, no bundler, no `node_modules`; loads fast and is easy to edit |
| 🎨 | **Theme via CSS variables** | The whole color scheme is controlled from one `:root` block |

---

## 🗂️ Site sections

| # | Section | What it shows |
|---|---|---|
| — | **Hero** | Name, typing tagline, short pitch, buttons for projects, GitHub and LinkedIn, and the `profile.py` card |
| 01 | **About** | Background, research focus, photo, and headline results (91.51% mAP, 3.6% → 92.4% macro-F1, 5th nationally) |
| 02 | **Skills** | Grouped skill chips: Languages, Deep Learning & CV, Reinforcement Learning, MLOps & Deployment, Data & Databases |
| 03 | **Projects** | Project cards with a key metric, highlights, tech tags and code or live links |
| 04 | **Experience & Education** | Timeline (Robotics Club Core Team Lead, B.Tech at SASTRA) and a list of achievements |
| 05 | **Contact** | Email button plus GitHub and LinkedIn links |

### Featured projects

- **FADNet — Solar Thermal Defect Detection:** YOLOv11m with a CoordAttention neck, SE attention and WIoU-v3 loss. Reaches **91.51% mAP@0.5**, beating the published HOTSPOT-YOLO benchmark. Shipped as a FastAPI + React app in Docker on Hugging Face Spaces.
- **TriModal-PVNet:** 21-class solar fault classification from electroluminescence, thermal and RGB imagery using three modality-isolated ConvNeXtV2 + CBAM branches. Macro-F1 of **98.5% (EL), 94.1% (RGB) and 84.5% (IR)**; shows that a shared backbone collapses to 3.6% from BatchNorm domain shift.
- **[Grantha PG-OCR](https://github.com/Ashvathram/grantha-pg-ocr):** a PostgreSQL-native OCR pipeline for palm-leaf manuscripts using pgvector, TSVECTOR and JSONB. Placed **5th nationally** at the GDG Stack Unknown Hackathon.
- **[Ask Your Documents — Hybrid-Search RAG](https://github.com/Ashvathram/rag_project):** document Q&A with clickable citations, combining pgvector search and Postgres full-text search through reciprocal rank fusion. A labelled eval shows hybrid search lifting recall@1 from **0.66 to 0.76** on large chunks.
- **[MuJoCo RL](https://github.com/Ashvathram/Reinforcement_Learning):** PPO agents trained from scratch on HalfCheetah, Ant and Walker2d, matching Stable-Baselines3 baselines.

---

## 🛠️ Tech stack

| Layer | Choice |
|---|---|
| Markup | Semantic HTML5 (`nav`, `header`, `main`, `section`, `article`, `footer`) |
| Styling | Hand-written CSS3: custom properties, Grid, Flexbox, `clamp()` fluid type, media queries |
| Behavior | Vanilla JavaScript (ES6+): typing effect, mobile nav toggle, `IntersectionObserver` reveal |
| Fonts | [Inter](https://fonts.google.com/specimen/Inter) (body) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) (code accents), from Google Fonts |
| Avatar | Pulled from my GitHub profile image |
| Hosting | [GitHub Pages](https://pages.github.com/), deployed from the `main` branch |

---

## 📁 Project structure

```
Ashvathram.github.io/
├── index.html        # All page content and sections
├── style.css         # Theme variables, layout, components, responsive rules
├── script.js         # Typing effect, mobile menu, scroll reveal, footer year
├── assets/
│   └── preview.png   # Screenshot used in this README
└── README.md         # You are here
```

---

## 🚀 Running locally

There is nothing to install or build.

**Option 1: open the file directly**

Double-click `index.html`, or:

```powershell
start index.html
```

**Option 2: serve it locally** (closer to how GitHub Pages serves it)

```bash
# Python
python -m http.server 8000

# or Node
npx serve .
```

Then open <http://localhost:8000>.

---

## ✏️ Customizing the content

Everything visible on the page lives in **`index.html`**. Here's where to find each part:

| To change… | Edit |
|---|---|
| Page title, description, social preview | `<title>` and the `<meta>` tags in `<head>` |
| Name, pitch, hero buttons | `<header id="top" class="hero">` |
| Rotating tagline phrases | the `phrases` array at the top of `script.js` |
| Code-card contents | the `<pre class="term-body">` block in the hero |
| About text and stat tiles | `<section id="about">` (`.stats` holds the three numbers) |
| Skills | `<section id="skills">`, one `.skill-card` per group, one `<li>` per skill |
| Projects | `<section id="projects">`, one `<article class="project">` per project |
| Experience, education, achievements | `<section id="experience">` (`.tl-item` entries and the `.achievements` list) |
| Contact links | `<section id="contact">` and the hero buttons |

### Adding a project

Copy this into the `.projects` grid and fill it in:

```html
<article class="project">
  <div class="project-head">
    <span class="folder">▸</span>
    <h3>Project Name</h3>
    <a class="ext" href="https://github.com/Ashvathram/repo" target="_blank" rel="noopener">code ↗</a>
  </div>
  <p class="metric">Key result · headline number</p>
  <p>One or two sentences on what it does and how.</p>
  <p class="tags">Tech · Stack · Used</p>
</article>
```

Add `class="project featured"` and a `<ul>` of bullet points for a more detailed card.

---

## 🎨 Theming

All colors and fonts are CSS variables at the top of `style.css`:

```css
:root {
  --bg: #0b0f14;        /* page background */
  --bg-2: #111821;      /* nav, chips, terminal bar */
  --card: #141c26;      /* cards */
  --border: #223041;    /* borders and dividers */
  --text: #d7e0ea;      /* body text */
  --muted: #8a9bb0;     /* secondary text */
  --accent: #38e8a0;    /* primary green accent */
  --accent-2: #5ab4ff;  /* secondary blue accent */
  --warn: #ffb86b;      /* project metric highlight */
}
```

Change `--accent` to recolor buttons, links, prompts and highlights across the whole site.

---

## 🌍 Deployment

The site is served by **GitHub Pages**. Because the repository is named `<username>.github.io`, GitHub publishes the `main` branch root to `https://ashvathram.github.io` automatically.

To publish a change:

```bash
git add .
git commit -m "Describe the change"
git push
```

The live site usually updates within one or two minutes. You can watch each deployment under the repository's **Actions** tab, and the Pages settings are under **Settings → Pages**.

### Custom domain (optional)

1. Add a `CNAME` file to the repo root containing your domain, for example `ashvathram.dev`.
2. At your DNS provider, point the domain at GitHub Pages (`A` records for an apex domain, or a `CNAME` record to `ashvathram.github.io` for a subdomain).
3. Enable **Enforce HTTPS** in **Settings → Pages**.

---

## ♿ Accessibility & performance

- Semantic landmarks and a logical heading order for screen readers
- `alt` text on images and `aria-label`s on icon-style links and the menu button, with `aria-expanded` kept in sync
- Animations and smooth scrolling turn off with `prefers-reduced-motion`
- High-contrast text on the dark background
- No framework or bundle: three small files, plus fonts loaded with `preconnect` and `display=swap`
- Images load lazily, and external links open with `rel="noopener"`

---

## 📬 Contact

- **Portfolio:** [ashvathram.github.io](https://ashvathram.github.io)
- **GitHub:** [@Ashvathram](https://github.com/Ashvathram)
- **LinkedIn:** [ashvathram-b](https://www.linkedin.com/in/ashvathram-b)
- **Email:** [ashvath004@gmail.com](mailto:ashvath004@gmail.com)

I'm open to **software engineering and ML internships**. Feel free to reach out.

<div align="center">

<sub>Built with plain HTML, CSS & JavaScript · Hosted on GitHub Pages</sub>

</div>
