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

## Folders

```
src/
  core/      The Space Colonization logic. Start reading here
  data/      Tree shape presets
  view2d/    The 2D screen
  view3d/    The 3D screen
  ui/        Parts shared by 2D and 3D
  shared/    Keyboard, language and colors
tests/       Tests
```

## Where to read

The logic is in `src/core/`. It doesn't depend on any framework or on three, so reading it shows how it all works.

1. **[`src/core/spaceColonization.ts`](src/core/spaceColonization.ts)** — attracting points → find the nearest branch → grow one piece toward the average direction → remove the points that were reached. 2D and 3D use the same code (2D keeps z = 0)
2. **[`src/core/params.ts`](src/core/params.ts)** — influence radius, kill radius, branch length and the node limit
3. **[`src/data/presets.ts`](src/data/presets.ts)** — tree shape presets (where the points are scattered, where the root is)
4. **[`src/shared/palette.ts`](src/shared/palette.ts)** — colors for old branches and for new ones
5. **[`src/view2d/scene/useTreeScene.ts`](src/view2d/scene/useTreeScene.ts)** and **[`src/view3d/scene/useTreeScene.ts`](src/view3d/scene/useTreeScene.ts)** — call `step` at a fixed 1/60 s and draw the new branches

A tree is an array of branch pieces (nodes) and an array of attracting points (attractors).\
One `step` does these two things.

```ts
// 1. Each attractor looks for the nearest node within the influence radius.
//    Closer than `kill`: it is eaten. Otherwise it pulls that node toward itself.
pullX[nearest] += (a.x - node.x) / distance;   // add up unit direction vectors
pullCount[nearest]++;

// 2. A pulled node grows `length` toward the average direction (with a little random)
const dx = pullX[i] / pullCount[i] + (tree.random() - 0.5) * JITTER;
tree.nodes.push({ x: parent.x + dx * length, /* ... */ parent: i, birth: tree.steps });
```

At the start the points can be so far away that no node is pulled. Only then, `growTrunk` grows the trunk toward the nearest point.\
To find the nearest node, it uses `grid`, which sorts the nodes into cells as large as `influence`, so it does not have to look at every node.

The branch thickness comes from `branchWeights`. It counts the nodes hanging beyond each node in one pass from the end, because a parent always has a smaller index than its children.\
New branches glow because the screen changes the color of the nodes whose `birth` (the step they were made in) is recent.

## References

- Adam Runions, Brendan Lane, Przemyslaw Prusinkiewicz, "Modeling Trees with a Space Colonization Algorithm", *Eurographics Workshop on Natural Phenomena* (2007)

## Documents

- [Code guide](docs/code_guide.md) (Japanese) — rules for changing the code

## License

See [LICENSE](LICENSE).
