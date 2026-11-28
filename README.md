# Rock Paper Scissors — Classic Arcade Web Game

A fast, accessible, responsive **Rock Paper Scissors** web game built with **plain HTML, CSS, and JavaScript** — zero frameworks, bundlers, or external dependencies. Designed to work seamlessly across small phones, tablets, laptops, and 4K monitors using touch, mouse, or keyboard, including full offline support as an installable Progressive Web App (PWA).

**Live Demo:** https://lcarlxx.github.io/Rock-Paper-Scissors/

---

## Screenshots

| Mobile Portrait (`390×844`) | Mobile Landscape (`844×390`) |
| :---: | :---: |
| ![Rock Paper Scissors on mobile portrait](docs/screenshots/mobile-portrait.png) | ![Rock Paper Scissors on mobile landscape](docs/screenshots/mobile-landscape.png) |

| Desktop Light (`1280×800`) | Desktop Dark (`1280×800`) |
| :---: | :---: |
| ![Rock Paper Scissors on desktop light theme](docs/screenshots/desktop-light.png) | ![Rock Paper Scissors on desktop dark theme](docs/screenshots/desktop-dark.png) |

---

## Features

- **Every Screen Size & Orientation:** Mobile-first CSS Grid and Flexbox layout with fluid `clamp()` typography and spacing, safe-area inset padding (`env(safe-area-inset-*)`), dynamic viewport height (`100dvh` with `100vh` fallback), container queries (`@container`), and a dedicated compact horizontal layout for short landscape screens (`max-height: 500px`).
- **Touch, Mouse & Keyboard Play:**
  - **Touch / Pointer:** `>= 48×48px` hit targets, `touch-action: manipulation`, active press feedback, and hover effects guarded behind `@media (hover: hover) and (pointer: fine)`.
  - **Keyboard Shortcuts:** Press `R` (Rock), `P` (Paper), `S` (Scissors) to play a round, `N` to reset the score and start a new game, or `Tab` + `Enter` / `Space` on any control. Shortcut badges appear automatically on devices with a fine pointer.
- **Accessible by Design:**
  - Semantic landmarks (`<header>`, `<main>`, `<footer>`) and ordered headings.
  - Live screen-reader announcements (`aria-live="polite"`) for every round result and score update.
  - WCAG AA/AAA contrast ratios in both Light and Dark themes, outcome badges + icons (never colour alone), `@media (prefers-reduced-motion: reduce)`, and Windows High Contrast (`@media (forced-colors: active)`) support.
- **Persistent State:** Automatically saves Player score, Computer score, win streak, best streak, draw/round counts, and user preferences (theme, sound effects, haptics) in `localStorage` with safe fallbacks.
- **Optional Audio & Haptics:** Zero-asset synthesized Web Audio chimes and feature-detected `navigator.vibrate` tactile feedback, each with its own header toggle.
- **Installable Offline PWA:** Includes `manifest.webmanifest`, crisp SVG + PNG/maskable icons, and a versioned app-shell service worker (`sw.js`) for instant offline play.

---

## How to Run Locally

Because the game uses zero build tools, you can open `index.html` directly or serve the folder over HTTP (recommended so the Service Worker and PWA manifest can register):

### Option 1: Python built-in HTTP server
```bash
git clone https://github.com/lcarlxx/Rock-Paper-Scissors.git
cd Rock-Paper-Scissors
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

### Option 2: Node.js (`npx serve`)
```bash
npx serve .
```

### Option 3: Direct file open
Double-click `index.html` in your file manager (gameplay, themes, keyboard controls, and `localStorage` work directly; Service Worker offline caching requires `http://localhost` or HTTPS).

---

## Project Structure

```text
.
├── index.html             # Semantic HTML5 document, metadata, inline SVG controls
├── styles.css             # Mobile-first CSS custom properties, themes, breakpoints
├── app.js                 # Pure game logic, DOM controller, keyboard & storage state
├── sw.js                  # Versioned offline app-shell Service Worker
├── manifest.webmanifest   # Web App Manifest for installable standalone play
├── icons/                 # SVG favicon, PNG fallbacks, Apple touch & maskable icons
├── docs/screenshots/      # Verified mobile & desktop viewport captures
├── RESPONSIVE_AUDIT.md    # Phase 0 audit of the original single-file implementation
└── LICENSE                # MIT License
```

---

## License

Released under the [MIT License](LICENSE).
