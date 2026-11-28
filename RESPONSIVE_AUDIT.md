# Responsive & Cross-Device Audit (`RESPONSIVE_AUDIT.md`)

**Repository:** `https://github.com/lcarlxx/Rock-Paper-Scissors.git`  
**Audited commit:** `5e0d1a7` (`main`)  
**Files in repository at audit time:** `index.html` (115 lines, 3,796 bytes — the sole file in the repository)

---

## Executive Summary

The existing project is a single-file HTML/CSS/JS prototype (`index.html`) that implements valid Rock-Paper-Scissors round logic (`getComputerChoice()` and `playRound()`), but runs its entire user interaction synchronously on page load via blocking `prompt()`, `alert()`, and `confirm()` browser dialogs, styled with a universal `* { padding: 20px; background: skyblue; font-family: 'Press Start 2P', system-ui; }` rule and an obsolete `<marquee>` banner. Because there are no on-page controls, custom properties, fluid typography/layout rules, accessibility semantics, persistence, or PWA assets, a comprehensive responsive UI overhaul is needed while keeping the plain HTML/CSS/JS stack and preserving identical game rules and scoring.

---

## Section-by-Section Findings

### 1. Document Foundation
- **What's already good:**
  - Valid HTML5 `<!DOCTYPE html>`, `<html lang="en">`, and `<meta charset="UTF-8">` are present at the top of `index.html`.
  - `<meta name="viewport" content="width=device-width, initial-scale=1.0">` does **not** disable user zoom (`maximum-scale` and `user-scalable=no` are absent).
- **What's missing or broken:**
  - Viewport meta is missing `viewport-fit=cover` for notched/rounded displays.
  - `<title>Rock-paper-scissors</title>` is generic, and `<meta name="description">` is missing.
  - Missing `<meta name="theme-color">` (both light and dark media variants), SVG + PNG favicons, `apple-touch-icon`, and Open Graph / Twitter Card metadata.
  - Non-semantic document body: uses `<marquee>` and generic `<div>` containers instead of `<header>`, `<main>`, and `<footer>`, with zero heading elements (`<h1>`–`<h3>`).
  - Game JavaScript is an inline synchronous `<script>` block inside `<body>` rather than an external script loaded with `defer`.
- **Affected files:** `index.html` (plus new `app.js`, `icons/*`).

---

### 2. CSS Architecture
- **What's already good:**
  - Styles are lightweight with no legacy `float` layout hacks or `position: absolute` page layout traps.
- **What's missing or broken:**
  - Universal rule `* { background: skyblue; font-family: 'Press Start 2P', system-ui; padding: 20px; }` applies `20px` padding and background paint to *every* element (`html`, `body`, `marquee`, `div`), causing compound nested padding and horizontal overflow on 320px viewports.
  - Missing modern CSS reset (`box-sizing: border-box`, `margin: 0`, `img, svg { max-width: 100%; display: block }`, `-webkit-text-size-adjust: 100%` / `text-size-adjust: 100%`).
  - Zero CSS custom properties on `:root`; colours (`skyblue`, `green`, `red`, `blueviolet`), spacing (`20px`), and font size (`20px`) are hardcoded.
  - No mobile-first `min-width` breakpoints (480px, 768px, 1024px, 1440px), no CSS Grid/Flexbox layout, no `min-height: 100vh` / `100dvh`, no `env(safe-area-inset-*)` padding, and no centered `max-width` container (content stretches across ultra-wide monitors).
  - No `gap`, `aspect-ratio`, or `@container` queries for modular scoreboard/card adaptation.
- **Affected files:** `index.html` (inline `<style>` to be extracted to `styles.css`).

---

### 3. Typography and Spacing
- **What's already good:**
  - Existing Google Fonts `<link>` includes `&display=swap` and `system-ui` fallback.
- **What's missing or broken:**
  - Loading `Press Start 2P` from `fonts.googleapis.com` adds a render-blocking external stylesheet and fails offline; applying a wide bitmap pixel font to `*` causes severe wrapping/clipping at narrow widths and poor body readability.
  - Fixed `font-size: 20px` on `.final-score` and unscaled defaults elsewhere; no fluid `clamp()` type scale or fluid `clamp()` spacing tokens.
  - Missing comfortable body `line-height` (1.4–1.6) and explicit `>= 1rem` (`16px`) font size on interactive controls.
- **Affected files:** `index.html`, `styles.css`.

---

### 4. Game UI Components
- **What's already good:**
  - Core move generation (`getComputerChoice()`) and outcome rules (`playRound()`) are clean and deterministic.
- **What's missing or broken:**
  - **No interactive game UI components exist on the page:**
    - No `<button type="button">` controls for Rock, Paper, and Scissors (`>= 48x48px` hit targets, `>= 8px` gap, `clamp()` sizing so all three fit in one row at 320px).
    - No accessible move icons/SVGs or `role="img"` + `aria-label` wrappers.
    - No persistent live scoreboard (only `#finalScore`, which stays empty until the user declines `confirm("Do you want to play another round?")`).
    - No reserved `min-height` result message region to prevent layout shift when outcomes render.
    - No reachable Reset / New Game button.
  - Missing single-screen mobile layout constraints and compact horizontal layout rules for short landscape screens (`@media (max-height: 500px) and (orientation: landscape)`).
- **Affected files:** `index.html`, `styles.css`, `app.js`.

---

### 5. Input and Interaction
- **What's already good:**
  - No duplicate mouse + touch event listeners that could double-fire.
- **What's missing or broken:**
  - Synchronous `while (continueGame)` loop calls `prompt()`, `alert()`, and `confirm()` immediately on load — blocking page rendering, breaking mobile usability/accessibility, and triggering `alert("Not a string.")` if `prompt()` is cancelled (`null`).
  - Missing click/pointer button interactions, keyboard shortcuts (`R`, `P`, `S` for moves, `N` for new game/reset, `Enter`/`Space` on focused buttons), and fine-pointer-only keyboard hint badges.
  - Missing `@media (hover: hover) and (pointer: fine)` hover guards, `:active` touch states, `touch-action: manipulation`, deliberate `-webkit-tap-highlight-color`, `user-select: none` on game buttons, high-contrast `:focus-visible` outlines, and optional feature-detected `navigator.vibrate` haptics with a toggle.
- **Affected files:** `index.html`, `styles.css`, `app.js`.

---

### 6. Accessibility
- **What's already good:**
  - `<html lang="en">` is set and browser pinch-zoom is allowed.
- **What's missing or broken:**
  - **WCAG AA contrast failures** against `skyblue` (`#87CEEB`):
    - `.introduction` (`green` `#008000`): **2.95:1** (fails 4.5:1)
    - `.about` (`red` `#FF0000`): **2.57:1** (fails 4.5:1)
    - `.final-score` (`blueviolet` `#8A2BE2`): **3.59:1** (fails 4.5:1 normal text)
  - `<marquee>` scrolls continuously with no pause control and ignores `@media (prefers-reduced-motion: reduce)`.
  - Missing `aria-live="polite"` status announcements for round results and score changes.
  - Missing `@media (prefers-color-scheme: dark)` theme, `color-scheme` declaration, manual theme switcher, and `@media (forced-colors: active)` support.
  - 320px width and 200%/400% browser zoom overflow horizontally due to nested universal padding and wide pixel glyphs.
- **Affected files:** `index.html`, `styles.css`, `app.js`.

---

### 7. Animation and Performance
- **What's already good:**
  - Zero third-party JS dependencies or large media files.
- **What's missing or broken:**
  - `<marquee>` animates layout/scroll continuously instead of restricting motion to `transform` and `opacity`.
  - Render-blocking Google Fonts CSS request in `<head>`.
  - Blocking `prompt()`/`alert()`/`confirm()` execution in `<body>` stalls page load metrics (FCP/LCP/TBT).
  - Game state/rules and UI side effects (`alert`, `prompt`, `innerText`) are interleaved inside `game()` instead of cleanly separated pure game logic + cached DOM updates + delegated event listeners.
- **Affected files:** `index.html`, `styles.css`, `app.js`.

---

### 8. State and Persistence
- **What's already good:**
  - Tracks running `playerPoint` and `computerPoint` tallies within a session.
- **What's missing or broken:**
  - No `localStorage` persistence (wrapped in `try/catch`) for scores, win streaks, best streak, theme preference, or haptics preference.
  - No visible "Reset score" control.
- **Affected files:** `app.js`, `index.html`.

---

### 9. PWA (Installable, Offline)
- **What's already good:**
  - Pure static client-side game requires no backend API, making full offline play ideal.
- **What's missing or broken:**
  - Missing `manifest.webmanifest` (`name`, `short_name`, `start_url`, `display: "standalone"`, `theme_color`, `background_color`, 192px, 512px, and maskable icons).
  - Missing versioned service worker (`sw.js`) precaching the app shell and feature-detected registration (`'serviceWorker' in navigator`).
- **Affected files:** `index.html`, `app.js`, new `manifest.webmanifest`, `sw.js`, `icons/*`.

---

### 10. Cross-Browser and Device Quirks
- **What's already good:**
  - Uses standard ECMAScript primitives supported across every modern browser.
- **What's missing or broken:**
  - Missing `100vh` fallback paired with `100dvh` (`@supports`), `env(safe-area-inset-*)` notch padding, `overscroll-behavior-y: contain` / `none` where appropriate, `-webkit-tap-highlight-color`, and `-webkit-text-size-adjust: 100%`.
- **Affected files:** `styles.css`, `index.html`.

---

### 11. Repo Hygiene
- **What's already good:**
  - Clean repository history without extraneous build artifacts or `node_modules`.
- **What's missing or broken:**
  - Missing `README.md` (with mobile/desktop screenshots, local run instructions, feature overview, and live demo link).
  - Missing `.gitignore`.
  - Missing `LICENSE`.
- **Affected files:** new `README.md`, `.gitignore`, `LICENSE`, `docs/screenshots/*`.
