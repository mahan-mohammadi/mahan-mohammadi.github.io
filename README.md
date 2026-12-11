# Mahan / Lab — GitHub Pages portfolio

Static portfolio, themed with Tokyo Night colors, with seven curated projects, a tabbed lab of seven interactive demos (double slit, thin film, chromatic aberration, terrain noise, Mandelbrot, Kuwahara filter, WebGL real-time renderer), category filters, and an optional public GitHub repository browser. No frameworks, build step, API keys, or server required. The Invisible Cloth image and GIF are local assets. Other project card graphics are labeled conceptual illustrations, not claimed renderer outputs.

## Preview locally

```sh
python -m http.server 8000
```

Open http://localhost:8000 from your browser. The repository browser needs internet access and may be limited by GitHub API rate limits. The featured projects remain accessible without it.

## Deploy

Create a public GitHub repository named `mahan-mohammadi.github.io`. Copy the **contents** of this folder directly into the repository root (not the enclosing folder). Commit and push to `main`. In Settings → Pages, select Deploy from a branch, `main`, `/(root)`, and Save. The site should be available at https://mahan-mohammadi.github.io after GitHub deploys it.

## Edit

- `index.html`: copy, featured projects, navigation and links.
- `style.css`: responsive layout; Tokyo Night colors live in the `:root` variables at the top.
- `main.js`: generated conceptual graphics, project filter, slit simulation, optional live repository list.
- `assets/`: actual Invisible Cloth synthetic demonstration.

Use your own project screenshots to replace concept canvases as they become available. Verify all public information before publishing; do not include private details or credentials.
