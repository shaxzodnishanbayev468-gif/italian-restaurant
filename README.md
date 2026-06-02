# AURELIO — Ristorante Italiano 🍝

A **premium, immersive 3D website** for a fine-dining Italian restaurant.
Built with vanilla HTML/CSS/JS and **Three.js** — no build step, no
framework, deploys anywhere.

![3D hero](https://img.shields.io/badge/3D-Three.js-c9a24b) ![No build step](https://img.shields.io/badge/build-none-6f9b53) ![Responsive](https://img.shields.io/badge/responsive-yes-7a1f2b)

---

## ✨ Features

- **Interactive 3D hero** — a glossy golden "pasta swirl", drifting
  ingredient orbs and a field of golden dust, with cinematic lighting,
  environment reflections and pointer-driven parallax (Three.js).
- **Cinematic preloader** with progress bar.
- **Custom cursor** with hover states (auto-disabled on touch devices).
- **Scroll-reveal animations** via `IntersectionObserver`.
- **Animated statistics** counters.
- **Filterable menu** (Antipasti / Primi / Secondi / Dolci).
- **Signature-dish gallery** with hover depth.
- **Testimonial carousel** (auto-rotating).
- **Reservation form** with floating labels + validation + confirmation.
- **Fully responsive** with a slide-in mobile menu.
- **Accessible**: respects `prefers-reduced-motion`, keyboard-friendly,
  graceful fallback if WebGL is unavailable.

## 🎓 PARLO — Italian-language tutor (`tutor.html`)

Alongside the restaurant, the repo ships a second, standalone page:
**PARLO** — a personal, adaptive **Italian tutor for Uzbek speakers**
(absolute beginner → fluency in 4 months). Everything is explained in
**Uzbek**. It reuses AURELIO's design system (same fonts, palette and
shared `app.js` chrome), so the two pages feel like one product.

- **Live pronunciation (TTS)** — every Italian word/phrase has a 🔊
  button using the browser's `SpeechSynthesis` (`it-IT`).
- **Speaking & Fluency** — speak into the mic (`SpeechRecognition`,
  `it-IT`); the page scores your pronunciation, highlights missed words
  and gives Uzbek feedback. Gracefully degrades to *listen & repeat*
  where speech recognition isn't available (Firefox/Safari).
- **8 interactive A1 lessons** — vocabulary, example sentences, an Uzbek
  grammar note and a mini-quiz each.
- **Flashcards** with lightweight **spaced repetition** (Leitner-style),
  saved to `localStorage`.
- **Level check**, a **4-month roadmap** (A1 → B2) and a **progress
  dashboard** (lessons, words, speaking, daily streak).

No backend, no build step — all client-side. The speech features need a
recent Chromium-based browser and microphone permission. Open it at
`/tutor.html` (linked from the restaurant footer too).

## 📂 Structure

```
italian-restaurant/
├── index.html        # Restaurant page (AURELIO)
├── tutor.html        # PARLO — Italian-language tutor (for Uzbek speakers)
├── css/
│   ├── style.css     # Shared styling, design tokens & responsive rules
│   └── tutor.css     # Tutor-only components (built on style.css tokens)
├── js/
│   ├── scene.js      # Three.js 3D hero scene (ES module)
│   ├── app.js        # Shared UI: preloader, cursor, nav, reveals, counters…
│   └── tutor.js      # Tutor logic: lessons, TTS/STT, flashcards, speaking
├── package.json
└── README.md
```

## 🚀 Run locally

The site is fully static. Because `scene.js` is an ES module, open it
through a local server (not `file://`):

```bash
# Option A — Node (recommended)
npm run dev          # serves on http://localhost:3000

# Option B — Python
python3 -m http.server 3000

# Option C — VS Code
# Right-click index.html → "Open with Live Server"
```

Then visit **http://localhost:3000**.

> Three.js and the fonts load from a CDN, so the 3D scene needs an
> internet connection on first load. Everything else works offline, and
> the hero degrades gracefully to its gradient backdrop if WebGL or the
> CDN is unavailable.

## ☁️ Deploy

Drop the folder onto any static host — **Netlify, Vercel, GitHub Pages,
Cloudflare Pages**. No configuration needed.

For GitHub Pages: push to `main`, then enable Pages → *Deploy from branch*.

## 🎨 Customise

Everything is centralised and easy to edit:

| What | Where |
|------|-------|
| Restaurant name / tagline | `index.html` (search `AURELIO`) |
| Colours, fonts, spacing | `:root` design tokens in `css/style.css` |
| Menu dishes & prices | `data` object in `js/app.js` → `menu()` |
| Reviews | `data` array in `js/app.js` → `quotes()` |
| Gallery dishes | `.gallery__grid` in `index.html` |
| 3D scene (colours, shapes, density) | `js/scene.js` |

**Swap in real food photos:** the gallery uses gradient + emoji cards by
design (zero external dependencies). To use photos instead, add a
`background-image` to each `.gcard` in `css/style.css`, or drop images in
an `assets/` folder and reference them.

**Hook the form to a backend:** `js/app.js` → `reserve()` currently shows
a local confirmation. Replace that block with a `fetch()` POST to your
API, a Formspree/Getform endpoint, or an email service.

## 🛠 Tech

- [Three.js](https://threejs.org/) `0.160` (via CDN import map)
- Google Fonts: Playfair Display, Cormorant Garamond, Jost
- Pure CSS animations & layout (Grid/Flex)

---

Made with ♥ and tanto basilico.
