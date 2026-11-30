# Rock Paper Scissors

A simple **Rock Paper Scissors** web game built with HTML, CSS, and JavaScript. Play against the computer on your phone, tablet, or desktop.

**Live Demo:** [lcarlxx.github.io/Rock-Paper-Scissors](https://lcarlxx.github.io/Rock-Paper-Scissors/)

## Preview

| Mobile Portrait | Mobile Landscape |
| :---: | :---: |
| ![Mobile portrait view](docs/screenshots/mobile-portrait.png) | ![Mobile landscape view](docs/screenshots/mobile-landscape.png) |

| Desktop (Light) | Desktop (Dark) |
| :---: | :---: |
| ![Desktop light view](docs/screenshots/desktop-light.png) | ![Desktop dark view](docs/screenshots/desktop-dark.png) |

## How to Play

- Pick **Rock**, **Paper**, or **Scissors** to play a round against the computer.
- **Rock** beats Scissors, **Scissors** beats Paper, and **Paper** beats Rock.
- On a keyboard, press `R`, `P`, or `S` to throw a move, and `N` to start a new game.
- Your score, win streak, and theme/sound preferences save automatically in your browser.

## Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/lcarlxx/Rock-Paper-Scissors.git
   cd Rock-Paper-Scissors
   ```
2. Open `index.html` directly in your browser, or run a local server:
   ```bash
   python -m http.server 8080
   ```
   Then open `http://localhost:8080`.

## Project Structure

| File / Folder | Description |
| :--- | :--- |
| `index.html` | Main game page and layout |
| `styles.css` | Styling, light/dark themes, and screen responsiveness |
| `app.js` | Game logic, score saving, and button/keyboard controls |
| `manifest.webmanifest` | App info for installing the game on a phone or computer |
| `sw.js` | Offline support so the game works without internet |
| `icons/` | Tab icons and app icons |
| `docs/screenshots/` | Preview images shown above |
| `LICENSE` | MIT License |

## License

Released under the [MIT License](LICENSE).
