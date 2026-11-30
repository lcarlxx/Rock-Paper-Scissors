# Rock Paper Scissors

A responsive **Rock Paper Scissors** web game built with **plain HTML, CSS, and JavaScript** â€” no frameworks, bundlers, or external dependencies. Designed for phones, tablets, laptops, and large monitors across touch, mouse, and keyboard, with offline support as an installable Progressive Web App (PWA).

**Live Demo:** https://lcarlxx.github.io/Rock-Paper-Scissors/

---

## Screenshots

| Mobile Portrait (`390Ã—844`) | Mobile Landscape (`844Ã—390`) |
| :---: | :---: |
| ![Rock Paper Scissors on mobile portrait](docs/screenshots/mobile-portrait.png) | ![Rock Paper Scissors on mobile landscape](docs/screenshots/mobile-landscape.png) |

| Desktop Light (`1280Ã—800`) | Desktop Dark (`1280Ã—800`) |
| :---: | :---: |
| ![Rock Paper Scissors on desktop light theme](docs/screenshots/desktop-light.png) | ![Rock Paper Scissors on desktop dark theme](docs/screenshots/desktop-dark.png) |

---

## Features

- **Responsive Across Viewports:** Mobile-first CSS Grid and Flexbox layout on a 4px spacing scale with fluid `clamp()` sizing, safe-area inset padding (`env(safe-area-inset-*)`), dynamic viewport height (`100dvh` with `100vh` fallback), container queries (`@container`), and a two-column horizontal split for short landscape viewports (`max-height: 500px`).
- **Touch, Mouse & Keyboard Controls:**
  - **Touch & Pointer:** `>= 48Ã—48px` hit targets, `touch-action: manipulation`, `0.97` tactile press feedback, and hover states guarded behind `@media (hover: hover) and (pointer: fine)`.
  - **Keyboard Shortcuts:** Press `R` (Rock), `P` (Paper), `S` (Scissors) to play a round, `N` to start a new game, `Escape` to dismiss preferences, or `Tab` + `Enter` / `Space` on any control. Keycap hints appear only on fine-pointer devices.
- **Accessibility & Themes:**
  - Semantic landmarks (`<header>`, `<main>`, `<footer>`), ordered headings, and `aria-live="polite"` round announcements.
  - Warm paper-and-stone Light and Dark palettes (automatic via `prefers-color-scheme` plus manual Auto / Light / Dark switcher in Preferences), WCAG AA/AAA contrast ratios, `@media (prefers-reduced-motion: reduce)`, and `@media (forced-colors: active)` support.
- **Persistent Match State:** Automatically saves scores, streaks, best streak, draw/round counts, and theme/sound/vibration preferences in `localStorage` with safe fallbacks.
- **Installable Offline PWA:** Includes `manifest.webmanifest`, flat SVG + PNG/maskable icons, and a versioned app-shell service worker (`sw.js`) for offline play.

---

## How to Run Locally

Serve the directory over HTTP (recommended so the Service Worker and Web App Manifest register) or open `index.html` directly:

### Python HTTP server
```bash
git clone https://github.com/lcarlxx/Rock-Paper-Scissors.git
cd Rock-Paper-Scissors
python -m http.server 8080
```
Then open `http://localhost:8080`.

### Node.js (`npx serve`)
```bash
npx serve .
```

---

## Project Structure

```text
.
â”œâ”€â”€ index.html             # Semantic HTML5 document, metadata, shared vector symbols
â”œâ”€â”€ styles.css             # 4px design system tokens, concentric radii, themes, motion
â”œâ”€â”€ app.js                 # Match logic, popover & keyboard controller, localStorage state
â”œâ”€â”€ sw.js                  # Versioned offline app-shell Service Worker
â”œâ”€â”€ manifest.webmanifest   # Web App Manifest for standalone installation
â”œâ”€â”€ icons/                 # SVG favicon, PNG fallbacks, Apple touch & maskable icons
â”œâ”€â”€ docs/screenshots/      # Mobile and desktop viewport screenshots
â”œâ”€â”€ RESPONSIVE_AUDIT.md    # Initial responsive and accessibility audit
â””â”€â”€ LICENSE                # MIT License
```

---

## License

Released under the [MIT License](LICENSE).
