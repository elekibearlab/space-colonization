English | [日本語](README.md)

# Space-Colonization — 2D / 3D

An algorithm where you place points (attractors) that branches grow toward.\
When a branch reaches a point the point disappears, and the tree keeps growing until no points are left. Trees, roots and leaf veins come out of a few lines of rules.\
The menu at the top switches between 2D and 3D.

- **Try it in your browser**
  - [lab.elekibear.com/en/demos/space-colonization/](https://lab.elekibear.com/en/demos/space-colonization/)

| | |
|---|---|
| ![2D](docs/images/2d.png) | ![3D](docs/images/3d.png) |
| **2D** — Branches reaching for a crown | **3D** — Branches growing in space |

## Features

- **Basics**
  - Shape presets: crown, umbrella, roots, leaf vein, coral, heart, draw (2D only; drag to place points)
  - 3D has auto-rotate and zoom
- **Parameters**
  - Influence radius, kill radius and branch length
  - Seed (the same seed grows the same tree, so a retake looks identical)
  - Colors: tree, leaf vein, root, neon (newly grown branches glow)

## Tech stack

- React 19
- TypeScript
- Vite
- Three.js
- Vitest
- Prettier

## Getting started

**Requirements**

- [Node.js](https://nodejs.org/) 22.12 or later

Run these commands in the repository folder.

```bash
npm install
npm run dev
```

Open the URL shown (usually `http://localhost:5173/`) in your browser.

Press "JA | EN" at the top right, or add `?lang=en` to the URL, to switch to English. Add `#3d` at the end to open the 3D screen.

## Reading the code

See [docs/code_guide.md](docs/code_guide.md) for the folder layout and a reading order (in Japanese).

## License

See [LICENSE](LICENSE).
