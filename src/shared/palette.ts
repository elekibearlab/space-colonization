import type { LocalizedText } from './i18n';

/**
 * Colors of the branches. Both screens use them.
 * A table runs from the oldest wood (0) to the newest growth (1), so the tips glow while the trunk stays dark.
 * This file does not import three; each screen turns the table into vertex or instance colors.
 */
export type Palette = 'tree' | 'vein' | 'root' | 'neon';

/** Steps a new branch keeps glowing. After this it is the color of old wood */
export const GLOW_STEPS = 24;

/** Colors from old (0) to new (1). sRGB, 0–255 */
const STOPS: Record<Palette, [number, [number, number, number]][]> = {
  // Brown bark that turns into spring green at the growing tips
  tree: [
    [0, [122, 84, 54]],
    [0.5, [185, 140, 78]],
    [0.85, [150, 220, 80]],
    [1, [220, 255, 140]],
  ],
  // A leaf vein: deep teal, then bright mint, then white at the tips
  vein: [
    [0, [34, 120, 108]],
    [0.6, [60, 200, 160]],
    [1, [235, 255, 245]],
  ],
  // Soil colors, with the tips like a root hair in warm light
  root: [
    [0, [136, 80, 36]],
    [0.6, [230, 150, 52]],
    [1, [255, 238, 170]],
  ],
  neon: [
    [0, [120, 56, 190]],
    [0.6, [60, 130, 255]],
    [1, [160, 255, 255]],
  ],
};

/** Palettes in the menu */
export const PALETTES: { id: Palette; name: LocalizedText }[] = [
  { id: 'tree', name: { ja: '樹木', en: 'Tree' } },
  { id: 'vein', name: { ja: '葉脈', en: 'Leaf vein' } },
  { id: 'root', name: { ja: '根', en: 'Root' } },
  { id: 'neon', name: { ja: 'ネオン', en: 'Neon' } },
];

/** Number of entries in a table */
export const TABLE_SIZE = 64;

/**
 * Makes a table of colors from old wood to new growth.
 *
 * @param palette Which colors
 * @returns r, g, b (0–255, sRGB) for entry 0 … TABLE_SIZE − 1, side by side
 */
export function paletteTable(palette: Palette): Uint8Array {
  const stops = STOPS[palette];
  const table = new Uint8Array(TABLE_SIZE * 3);
  for (let i = 0; i < TABLE_SIZE; i++) {
    const t = i / (TABLE_SIZE - 1);
    const upper = stops.findIndex(([at]) => at >= t);
    const [toAt, to] = stops[upper];
    const [fromAt, from] = stops[Math.max(upper - 1, 0)];
    const mix = toAt === fromAt ? 1 : (t - fromAt) / (toAt - fromAt);
    for (let c = 0; c < 3; c++) {
      table[i * 3 + c] = Math.round(from[c] + (to[c] - from[c]) * mix);
    }
  }
  return table;
}

/**
 * Which table entry a node uses: new nodes get the last entry and fade to the first over GLOW_STEPS.
 *
 * @param age Steps since the node was made
 */
export function tableIndex(age: number): number {
  const fresh = Math.max(0, 1 - age / GLOW_STEPS);
  return Math.round(fresh * (TABLE_SIZE - 1));
}
