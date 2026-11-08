import { createRandom } from '@/core/random';
import { DEFAULT_PARAMS, type Params } from '@/core/params';
import type { Point } from '@/core/spaceColonization';
import type { LocalizedText } from '@/shared/i18n';
import type { Palette } from '@/shared/palette';

/** Makes `count` attractors from a seeded random function */
type Shape = (random: () => number, count: number) => Point[];

/**
 * A named shape for the attractors. 2D and 3D use the same list.
 * The 2D board is 320 × 180 units centered at (0, 0). The 3D shapes are about 100 units tall.
 */
export type Preset = {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  /** Colors that suit the shape. Choosing the preset selects them, and the menu can still change them */
  palette: Palette;
  /** Attractors to make. 0 means the user draws them */
  count: number;
  /** Where the trunk starts */
  root2d: Point;
  root3d: Point;
  shape2d: Shape;
  /** Missing for the preset that is only for drawing, which 3D does not have */
  shape3d?: Shape;
  params?: Partial<Params>;
  /** Numbers for 3D, which is smaller than the 2D board */
  params3d?: Partial<Params>;
  /** Steps per frame when this preset is chosen */
  speed: number;
};

export const FIRST_SEED = 7;

/** Rejection sampling: draws random points in a box until `count` of them are inside the shape */
function sampleInside(
  random: () => number,
  count: number,
  box: { x: [number, number]; y: [number, number]; z: [number, number] },
  inside: (x: number, y: number, z: number) => boolean,
): Point[] {
  const points: Point[] = [];
  while (points.length < count) {
    const x = box.x[0] + random() * (box.x[1] - box.x[0]);
    const y = box.y[0] + random() * (box.y[1] - box.y[0]);
    const z = box.z[0] + random() * (box.z[1] - box.z[0]);
    if (inside(x, y, z)) {
      points.push({ x, y, z });
    }
  }
  return points;
}

const FLAT: [number, number] = [0, 0];

/** Heart from the implicit curve (x² + y² − 1)³ = x²y³, scaled to fit the board */
const heart2d: Shape = (random, count) =>
  sampleInside(random, count, { x: [-78, 78], y: [-62, 75], z: FLAT }, (x, y) => {
    const u = x / 60;
    const v = y / 60;
    return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0;
  });

/** 3D heart: (x² + 9/4 y² + z² − 1)³ = (x² + 9/80 y²) z³, with the heart's z used as height */
const heart3d: Shape = (random, count) =>
  sampleInside(random, count, { x: [-52, 52], y: [-42, 52], z: [-52, 52] }, (x, y, z) => {
    const u = x / 35;
    const w = y / 35;
    const v = z / 35;
    return (u * u + (9 / 4) * v * v + w * w - 1) ** 3 - (u * u + (9 / 80) * v * v) * w ** 3 <= 0;
  });

export const PRESETS: Preset[] = [
  {
    id: 'crown',
    name: { ja: '樹冠', en: 'Tree crown' },
    description: {
      ja: '丸い葉の広がりに向かって、幹が枝分かれしながら伸びる',
      en: 'A trunk splits again and again as it reaches for a round crown of leaves',
    },
    palette: 'tree',
    count: 1400,
    root2d: { x: 0, y: -80, z: 0 },
    root3d: { x: 0, y: -50, z: 0 },
    shape2d: (random, count) =>
      sampleInside(random, count, { x: [-110, 110], y: [-35, 85], z: FLAT }, (x, y) => {
        return (x / 110) ** 2 + ((y - 25) / 60) ** 2 <= 1;
      }),
    shape3d: (random, count) =>
      sampleInside(random, count, { x: [-45, 45], y: [-5, 65], z: [-45, 45] }, (x, y, z) => {
        return (x / 45) ** 2 + ((y - 30) / 35) ** 2 + (z / 45) ** 2 <= 1;
      }),
    params3d: { influence: 24, kill: 3, length: 1.6 },
    speed: 1,
  },
  {
    id: 'umbrella',
    name: { ja: '傘（アカシア）', en: 'Umbrella' },
    description: {
      ja: '平たい樹冠へ、細い幹がまっすぐ伸びてから横に広がる',
      en: 'A thin trunk climbs straight, then spreads under a flat canopy',
    },
    palette: 'tree',
    count: 1100,
    root2d: { x: 0, y: -80, z: 0 },
    root3d: { x: 0, y: -50, z: 0 },
    shape2d: (random, count) =>
      sampleInside(random, count, { x: [-125, 125], y: [20, 70], z: FLAT }, (x, y) => {
        return (x / 125) ** 2 + ((y - 45) / 22) ** 2 <= 1;
      }),
    shape3d: (random, count) =>
      sampleInside(random, count, { x: [-60, 60], y: [18, 46], z: [-60, 60] }, (x, y, z) => {
        return (x / 60) ** 2 + ((y - 32) / 14) ** 2 + (z / 60) ** 2 <= 1;
      }),
    params: { influence: 60 },
    params3d: { influence: 32, kill: 3, length: 1.6 },
    speed: 1,
  },
  {
    id: 'root',
    name: { ja: '根', en: 'Roots' },
    description: {
      ja: '地面の下に向かって、根が水を探すように広がる',
      en: 'Roots reach under the ground, as if searching for water',
    },
    palette: 'root',
    count: 1500,
    root2d: { x: 0, y: 75, z: 0 },
    root3d: { x: 0, y: 45, z: 0 },
    shape2d: (random, count) =>
      sampleInside(random, count, { x: [-135, 135], y: [-80, 55], z: FLAT }, (x, y) => {
        return (x / 135) ** 2 + ((y + 20) / 60) ** 2 <= 1;
      }),
    shape3d: (random, count) =>
      sampleInside(random, count, { x: [-50, 50], y: [-50, 30], z: [-50, 50] }, (x, y, z) => {
        return (x / 50) ** 2 + ((y + 10) / 40) ** 2 + (z / 50) ** 2 <= 1;
      }),
    params: { influence: 34, kill: 5, length: 2 },
    params3d: { influence: 22, kill: 3, length: 1.4 },
    speed: 1,
  },
  {
    id: 'vein',
    name: { ja: '葉脈', en: 'Leaf vein' },
    description: {
      ja: '葉の形に敷き詰めた点へ向かい、主脈から細い脈が分かれていく',
      en: 'Fine veins branch off a midrib toward points filling the shape of a leaf',
    },
    palette: 'vein',
    count: 3200,
    root2d: { x: 0, y: -78, z: 0 },
    root3d: { x: 0, y: -45, z: 0 },
    shape2d: (random, count) =>
      sampleInside(random, count, { x: [-65, 65], y: [-75, 80], z: FLAT }, (x, y) => {
        const t = (y + 75) / 155;
        return Math.abs(x) <= 62 * Math.sin(Math.PI * t) ** 0.9;
      }),
    shape3d: (random, count) =>
      // A leaf bent into a shallow bowl: thin in z, and the edges curl up
      sampleInside(random, count, { x: [-35, 35], y: [-45, 55], z: [-35, 35] }, (x, y, z) => {
        const t = (y + 45) / 100;
        const width = 33 * Math.sin(Math.PI * t) ** 0.9;
        return Math.abs(z) <= width && Math.abs(x - (z * z) / 60) <= 2.5;
      }),
    params: { influence: 22, kill: 3.5, length: 1.6 },
    params3d: { influence: 16, kill: 2.5, length: 1.2 },
    speed: 2,
  },
  {
    id: 'coral',
    name: { ja: 'サンゴ', en: 'Coral' },
    description: {
      ja: '影響の半径を大きく、枝を短くすると、密に枝分かれするサンゴになる',
      en: 'A big influence radius and short branches make a densely branching coral',
    },
    palette: 'neon',
    count: 900,
    root2d: { x: 0, y: -80, z: 0 },
    root3d: { x: 0, y: -45, z: 0 },
    shape2d: (random, count) =>
      sampleInside(random, count, { x: [-80, 80], y: [-75, 85], z: FLAT }, (x, y) => {
        return x * x + (y - 5) * (y - 5) <= 78 * 78;
      }),
    shape3d: (random, count) =>
      sampleInside(random, count, { x: [-42, 42], y: [-30, 54], z: [-42, 42] }, (x, y, z) => {
        return x * x + (y - 12) * (y - 12) + z * z <= 42 * 42;
      }),
    params: { influence: 70, kill: 5, length: 2 },
    params3d: { influence: 34, kill: 3, length: 1.3 },
    speed: 1,
  },
  {
    id: 'heart',
    name: { ja: 'ハート', en: 'Heart' },
    description: {
      ja: 'ハートの形に点を置くと、枝がその輪郭を描いていく',
      en: 'Points laid out as a heart make the branches draw its outline',
    },
    palette: 'neon',
    count: 1800,
    root2d: { x: 0, y: -62, z: 0 },
    root3d: { x: 0, y: -38, z: 0 },
    shape2d: heart2d,
    shape3d: heart3d,
    params: { influence: 30, kill: 4, length: 2 },
    params3d: { influence: 20, kill: 2.5, length: 1.4 },
    speed: 2,
  },
  {
    id: 'draw',
    name: { ja: 'なぞる', en: 'Draw' },
    description: {
      ja: '何もない状態から始める。ドラッグで点を置くと、枝がそこへ伸びる',
      en: 'Start with nothing. Drag to place points and the tree grows toward them',
    },
    palette: 'tree',
    count: 0,
    root2d: { x: 0, y: -80, z: 0 },
    root3d: { x: 0, y: -50, z: 0 },
    shape2d: () => [],
    speed: 1,
  },
];

export const FIRST_PRESET = PRESETS[0];

/** Presets that have a 3D shape */
export const PRESETS_3D = PRESETS.filter((preset) => preset.shape3d);

/**
 * Numbers for a preset: the defaults with the preset's changes on top.
 *
 * @param preset Which preset
 * @param dims   2 or 3
 */
export function paramsFor(preset: Preset, dims: 2 | 3): Params {
  return { ...DEFAULT_PARAMS, ...preset.params, ...(dims === 3 ? preset.params3d : undefined) };
}

/**
 * Attractors for a preset.
 *
 * @param preset Which preset
 * @param dims   2 or 3
 * @param seed   Seed for the point positions
 */
export function attractorsFor(preset: Preset, dims: 2 | 3, seed: number): Point[] {
  const shape = dims === 3 ? (preset.shape3d ?? preset.shape2d) : preset.shape2d;
  return shape(createRandom(seed), preset.count);
}
