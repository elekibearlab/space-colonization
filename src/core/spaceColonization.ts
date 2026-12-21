import { createRandom } from './random';
import { MAX_NODES, type Params } from './params';

/** A point in space. A 2D tree keeps z = 0 for every point */
export type Point = { x: number; y: number; z: number };

/** A piece of branch. Its parent always has a smaller index, so a loop from the end visits children first */
export type TreeNode = Point & {
  /** Index of the parent. -1 for the root */
  parent: number;
  /** Step number when this node was made. The screen uses it to make new growth glow */
  birth: number;
};

export type Tree = {
  /** 2 keeps everything on the z = 0 plane */
  dims: 2 | 3;
  nodes: TreeNode[];
  /** Points that pull the branches. They disappear when a branch reaches them */
  attractors: Point[];
  /** Steps taken since the start */
  steps: number;
  random: () => number;
  /** Nodes sorted into cells, so finding the nearest node does not look at all of them */
  grid: Map<number, number[]>;
  /**
   * Whether any attractor has pulled a branch yet. Until then the trunk grows toward the nearest attractor by itself,
   * because an attractor farther than `influence` from every node would never pull anything
   */
  reached: boolean;
  /** Side of one cell. It is `influence`, so the neighbors (3 × 3 × 3 cells) always cover the radius */
  cellSize: number;
};

/** How much random direction is mixed in. Without it, branches pulled both ways stand still */
const JITTER = 0.15;

/**
 * Makes a tree with one root and the attractors it will grow toward.
 *
 * @param dims       2 or 3
 * @param root       Where the trunk starts
 * @param attractors Points to grow toward (the tree keeps its own copy)
 * @param seed       Seed for the random jitter
 */
export function createTree(dims: 2 | 3, root: Point, attractors: Point[], seed: number): Tree {
  return {
    dims,
    nodes: [{ ...root, parent: -1, birth: 0 }],
    attractors: attractors.map((point) => ({ ...point })),
    steps: 0,
    random: createRandom(seed),
    reached: false,
    grid: new Map(),
    // 0 means the grid is empty; the first step builds it from all nodes
    cellSize: 0,
  };
}

/** Cell key. The offset keeps negative cells positive, so the key is one number */
function cellKey(ix: number, iy: number, iz: number): number {
  return ((ix + 512) * 1024 + (iy + 512)) * 1024 + (iz + 512);
}

function addToGrid(tree: Tree, index: number): void {
  const node = tree.nodes[index];
  const key = cellKey(
    Math.floor(node.x / tree.cellSize),
    Math.floor(node.y / tree.cellSize),
    Math.floor(node.z / tree.cellSize),
  );
  const cell = tree.grid.get(key);
  if (cell) {
    cell.push(index);
  } else {
    tree.grid.set(key, [index]);
  }
}

/** Sorts all nodes into cells again. Needed when the influence radius changes */
function rebuildGrid(tree: Tree, cellSize: number): void {
  tree.cellSize = cellSize;
  tree.grid.clear();
  for (let i = 0; i < tree.nodes.length; i++) {
    addToGrid(tree, i);
  }
}

/**
 * Adds attractors, for example where the user drags. A branch that has stopped starts to grow again.
 *
 * @param tree   Tree to change
 * @param points Attractors to add
 */
export function addAttractors(tree: Tree, points: Point[]): void {
  for (const point of points) {
    tree.attractors.push({ ...point });
  }
}

/**
 * Moves the tree forward one step.
 *
 * 1. Each attractor looks for the nearest node within `influence`.
 *    If that node is closer than `kill`, the attractor is eaten. Otherwise it pulls that node.
 * 2. Each pulled node grows one piece of branch of `length` toward the average direction of its attractors.
 *
 * @param tree   Tree to change
 * @param params Influence, kill and length
 * @returns How many nodes were added. 0 means the tree has stopped
 */
export function step(tree: Tree, params: Params): number {
  if (tree.cellSize !== params.influence) {
    rebuildGrid(tree, params.influence);
  }

  const { influence, kill, length } = params;
  const reach = tree.dims === 3 ? 1 : 0;
  const count = tree.nodes.length;
  const pullX = new Float64Array(count);
  const pullY = new Float64Array(count);
  const pullZ = new Float64Array(count);
  const pullCount = new Uint16Array(count);
  const alive: Point[] = [];

  for (const a of tree.attractors) {
    const cx = Math.floor(a.x / influence);
    const cy = Math.floor(a.y / influence);
    const cz = Math.floor(a.z / influence);
    let nearest = -1;
    let nearestSquared = influence * influence;
    for (let ix = cx - 1; ix <= cx + 1; ix++) {
      for (let iy = cy - 1; iy <= cy + 1; iy++) {
        for (let iz = cz - reach; iz <= cz + reach; iz++) {
          const cell = tree.grid.get(cellKey(ix, iy, iz));
          if (!cell) {
            continue;
          }
          for (const index of cell) {
            const node = tree.nodes[index];
            const dx = a.x - node.x;
            const dy = a.y - node.y;
            const dz = a.z - node.z;
            const squared = dx * dx + dy * dy + dz * dz;
            if (squared < nearestSquared) {
              nearestSquared = squared;
              nearest = index;
            }
          }
        }
      }
    }
    if (nearest < 0) {
      alive.push(a);
      continue;
    }
    if (nearestSquared < kill * kill) {
      continue;
    }
    const distance = Math.sqrt(nearestSquared);
    const node = tree.nodes[nearest];
    pullX[nearest] += (a.x - node.x) / distance;
    pullY[nearest] += (a.y - node.y) / distance;
    pullZ[nearest] += (a.z - node.z) / distance;
    pullCount[nearest]++;
    alive.push(a);
  }
  tree.attractors = alive;

  tree.steps++;
  let added = 0;
  if (!tree.reached && alive.length > 0 && pullCount.every((n) => n === 0)) {
    return growTrunk(tree, length);
  }
  if (pullCount.some((n) => n > 0)) {
    tree.reached = true;
  }

  for (let i = 0; i < count && tree.nodes.length < MAX_NODES; i++) {
    if (pullCount[i] === 0) {
      continue;
    }
    // Average direction of the attractors, as a unit vector, plus a little random
    let dx = pullX[i] / pullCount[i] + (tree.random() - 0.5) * JITTER;
    let dy = pullY[i] / pullCount[i] + (tree.random() - 0.5) * JITTER;
    let dz = tree.dims === 3 ? pullZ[i] / pullCount[i] + (tree.random() - 0.5) * JITTER : 0;
    const size = Math.hypot(dx, dy, dz);
    if (size < 1e-6) {
      continue;
    }
    dx /= size;
    dy /= size;
    dz /= size;
    const parent = tree.nodes[i];
    tree.nodes.push({
      x: parent.x + dx * length,
      y: parent.y + dy * length,
      z: parent.z + dz * length,
      parent: i,
      birth: tree.steps,
    });
    addToGrid(tree, tree.nodes.length - 1);
    added++;
  }
  return added;
}

/** Grows the last node one piece toward the nearest attractor, until the first attractor is within reach */
function growTrunk(tree: Tree, length: number): number {
  const tip = tree.nodes.length - 1;
  const from = tree.nodes[tip];
  let best = tree.attractors[0];
  let bestSquared = Infinity;
  for (const a of tree.attractors) {
    const squared = (a.x - from.x) ** 2 + (a.y - from.y) ** 2 + (a.z - from.z) ** 2;
    if (squared < bestSquared) {
      bestSquared = squared;
      best = a;
    }
  }

  const distance = Math.sqrt(bestSquared) || 1;
  tree.nodes.push({
    x: from.x + ((best.x - from.x) / distance) * length,
    y: from.y + ((best.y - from.y) / distance) * length,
    z: from.z + ((best.z - from.z) / distance) * length,
    parent: tip,
    birth: tree.steps,
  });
  addToGrid(tree, tree.nodes.length - 1);
  return 1;
}

/**
 * How many pieces of branch each node holds up, itself included. Thick trunks have big weights.
 * Parents have smaller indices than children, so one pass from the end is enough.
 *
 * @param tree Tree to measure
 */
export function branchWeights(tree: Tree): Float32Array {
  const weights = new Float32Array(tree.nodes.length).fill(1);
  for (let i = tree.nodes.length - 1; i > 0; i--) {
    weights[tree.nodes[i].parent] += weights[i];
  }
  return weights;
}
