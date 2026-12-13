# Mahan / Lab — GitHub Pages portfolio

A static graphics and computing portfolio with seven curated projects, a self-updating public repository catalog, and 19 interactive browser experiments. No framework, bundler, server or API key is required. The Tokyo Night palette, conceptual project thumbnails and original Invisible Cloth assets are retained.

## Preview / deploy

```sh
python -m http.server 8000
```

Open http://localhost:8000. Copy **the contents** of this folder into the root of `mahan-mohammadi.github.io`, commit and push to `main`. In GitHub Pages settings, use `main` and `/(root)` if not already configured.

## Interactive lab

Existing: double slit, thin film, chromatic aberration, terrain noise, Mandelbrot, Kuwahara, and WebGL raymarching.

Added: object momentum, particle disintegration, flocking, elastic mesh, orbital dynamics, wave propagation, reaction diffusion, vector flow, Conway's Game of Life, Voronoi, ray optics, and BVH traversal. Each new demo has adjustable controls, an action, reset and pause, keyboard activation, and pointer input. Models are simplified independent browser implementations, not ports of the native repos.

## Repository catalog

The page automatically fetches all public non-fork source repos (excluding this website and the profile README repo), ranks likely libraries/tools first using names, descriptions and topics, and supports search, category and sorting. The classification is heuristic, not a manually reviewed taxonomy. The catalog caches responses locally for six hours and falls back to the bundled snapshot when GitHub is unavailable. The initial snapshot contains the seven previously curated projects because the complete API list was unavailable in the build environment. Refresh the snapshot from a network-connected machine before deploying if desired:

```sh
python scripts/update_repositories.py
```

The site also has a Refresh catalog button. No tokens or private repositories are requested.

## Files

- `index.html`: navigation, projects, 19 tab panels, repository controls.
- `style.css`: responsive layout, 3D chapter planes, visual styling.
- `main.js`: original demos and tab controller.
- `labs.js`: 12 new simulations; lazy initialization and visibility-aware updates.
- `experience.js`: scroll progress, navigation and catalog.
- `flight.js`: native-scroll 3D chapter camera, procedural perspective corridors, motion preference toggle.
- `repositories.json`: offline repository snapshot.
- `scripts/update_repositories.py`: optional snapshot updater.
- `assets/`: existing demo media.

Reduced-motion preferences disable decorative motion and start the new simulations paused. Real-time WebGL depends on browser GPU support. Use your own project screenshots to replace conceptual thumbnails as they become available.

## 3D page flight

On desktop, scrolling controls the camera continuously in both directions. Each chapter moves in depth as it enters and exits, then returns to an untransformed reading plane. Three procedural 3D corridors use perspective projection of world-space geometry, with scroll-driven camera position. No animation library, scroll interception, or timed content reveal. Small screens and reduced-motion users retain the ordinary layout. Use the header motion toggle to disable the effect; the preference is stored locally.
