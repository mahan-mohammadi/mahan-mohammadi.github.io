# Mahan Mohammadi — portfolio

An editorial software engineering portfolio with seven selected projects, a searchable public repository index and 19 interactive browser experiments. No runtime framework, bundler, server, web font or API key is required.

## Preview / deploy

```sh
python -m http.server 8000
```

Open http://localhost:8000. Copy the contents of this folder into the root of `mahan-mohammadi.github.io`, commit and push to `main`. Remove the obsolete `flight.js` from older versions if present; the new site no longer references it. GitHub Pages should publish from `main` and `/(root)`.

## Design and motion

Warm paper, charcoal, one rust accent, system typography and editorial spacing. Project case studies lead into a compact project index. The lab has a dedicated experiment navigator, viewport and parameter inspector; the repository archive uses rows instead of cards. Native scrolling and anchor links remain intact. There are no clip-path reveals, fake camera corridors, card tilts, decorative particle overlays or scroll interceptors. Motion is confined to the actual live interference surface, simulation output, brief viewport crossfades and small interaction cues. The hero can be paused and only animates while visible; reduced-motion preferences pause it automatically and disable decorative transitions.

The material and wave studies in `assets/` are independent computed illustrations, **not** screenshots of the C/C++ projects. They are labeled on the site. The chroma-key demonstration is retained from the original upload. To regenerate the independent stills, install NumPy and Pillow locally and run `python scripts/render_studies.py`; neither package is required to serve the site. Replace the illustrative assets with real repository screenshots when available.

## Interactive lab

Double slit, thin film, chromatic aberration, terrain noise, Mandelbrot, Kuwahara, WebGL raymarching, object momentum, particle disintegration (sampled torus), flocking, elastic mesh, orbital dynamics, wave propagation, reaction diffusion, vector flow, Conway's Game of Life, Voronoi, ray optics and BVH traversal. Browser models are simplified, independent implementations, not ports of the native code. Tabs support arrow-key navigation. Newer simulations have parameter controls, action, reset, pause and pointer/keyboard interactions. WebGL requires a compatible browser/GPU.

## Repository catalog

The catalog fetches public non-fork source repositories, excluding the website and profile README, and sorts likely libraries/tools first using a heuristic based on names, descriptions and topics. Search, category and sorting work on both cached and fetched data. The bundled snapshot contains seven verified-from-input project entries; if the API is unavailable, the site falls back to this snapshot. To refresh the bundled list on a network-connected machine:

```sh
python scripts/update_repositories.py
```

No tokens or private repositories are requested.

## Files

- `index.html` — structure and semantic content
- `style.css` — complete layout and motion redesign
- `main.js` — original experiments, tab controller and procedural hero
- `labs.js` — 12 additional simulations
- `experience.js` — navigation and repository catalog
- `repositories.json` — offline repository snapshot
- `scripts/` — optional repository and illustration generators
- `assets/` — original demo and generated illustrations

## Verification

Chromium browser tests used inline-loaded copies of the actual HTML, CSS and JavaScript with simulated GitHub responses. Verified all 19 tabs, momentum controls, keyboard navigation, project filters, repository filtering and fallback, hero pause, mobile layout and reduced-motion behavior. Live GitHub API and deployed GitHub Pages are not verified in this environment.

### V4.1 — unified instrument colors

`palette.js` defines shared charcoal, paper, oxide, sage and mineral tones. Canvas simulations, scalar-field ramps, charts, procedural test imagery, and the WebGL renderer use the revised visual language. Wavelength-dependent colors, channel-separation colors, and uploaded image colors remain intact; no blanket color filter is applied.
