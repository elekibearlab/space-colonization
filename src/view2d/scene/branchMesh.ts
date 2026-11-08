import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  SRGBColorSpace,
} from 'three';
import { MAX_NODES } from '@/core/params';
import { branchWeights, type Tree } from '@/core/spaceColonization';
import { type Palette, paletteTable, TABLE_SIZE, tableIndex } from '@/shared/palette';

/** Most attractors drawn as dots. A drag adds more, but past this they just are not drawn */
const MAX_ATTRACTORS = 12000;
/** Half the width of a branch tip, and how fast it grows with the weight (world units). Weight ^ 0.4 thickens the trunk slowly */
const TIP_HALF_WIDTH = 0.25;
const WEIGHT_GAIN = 0.09;
const WEIGHT_POWER = 0.4;
/** Attractor dot size (px) and color */
const DOT_SIZE = 2.5;
const DOT_COLOR = 0x5a6a9a;

/**
 * The tree drawn as one mesh: each node is a flat quad from its parent, thicker toward the root.
 * Memory for the largest tree is reserved once, so growing never makes new buffers.
 */
export type BranchMesh = {
  object: Group;
  /** Writes the tree into the buffers. Call it after the tree changes or the palette changes */
  update: (tree: Tree, palette: Palette, showAttractors: boolean) => void;
  dispose: () => void;
};

export function createBranchMesh(): BranchMesh {
  const positions = new Float32Array(MAX_NODES * 4 * 3);
  const colors = new Float32Array(MAX_NODES * 4 * 3);
  // Two triangles per quad. The pattern is the same for every quad, so it is written once
  const indices = new Uint32Array(MAX_NODES * 6);
  for (let i = 0; i < MAX_NODES; i++) {
    const v = i * 4;
    indices.set([v, v + 1, v + 2, v + 2, v + 1, v + 3], i * 6);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.setDrawRange(0, 0);
  const material = new MeshBasicMaterial({ vertexColors: true });
  const mesh = new Mesh(geometry, material);
  // The bounding sphere would be empty at first and the mesh would be culled
  mesh.frustumCulled = false;

  const dotPositions = new Float32Array(MAX_ATTRACTORS * 3);
  const dotGeometry = new BufferGeometry();
  dotGeometry.setAttribute('position', new BufferAttribute(dotPositions, 3));
  dotGeometry.setDrawRange(0, 0);
  const dotMaterial = new PointsMaterial({
    color: DOT_COLOR,
    size: DOT_SIZE,
    sizeAttenuation: false,
  });
  const dots = new Points(dotGeometry, dotMaterial);
  dots.frustumCulled = false;

  const object = new Group();
  object.add(dots, mesh);

  let table = { palette: '', colors: new Float32Array(TABLE_SIZE * 3) };

  return {
    object,
    update: (tree, palette, showAttractors) => {
      if (table.palette !== palette) {
        // Vertex colors are read as linear, so convert from sRGB once per palette
        const srgb = paletteTable(palette);
        const linear = new Float32Array(TABLE_SIZE * 3);
        const color = new Color();
        for (let i = 0; i < TABLE_SIZE; i++) {
          color.setRGB(
            srgb[i * 3] / 255,
            srgb[i * 3 + 1] / 255,
            srgb[i * 3 + 2] / 255,
            SRGBColorSpace,
          );
          linear.set([color.r, color.g, color.b], i * 3);
        }
        table = { palette, colors: linear };
      }
      const weights = branchWeights(tree);
      const halfWidth = (index: number) =>
        TIP_HALF_WIDTH + WEIGHT_GAIN * weights[index] ** WEIGHT_POWER;
      const { nodes } = tree;
      for (let i = 1; i < nodes.length; i++) {
        const node = nodes[i];
        const parent = nodes[node.parent];
        const dx = node.x - parent.x;
        const dy = node.y - parent.y;
        const size = Math.hypot(dx, dy) || 1;
        // Unit vector at right angles to the branch, to give it width
        const nx = -dy / size;
        const ny = dx / size;
        const wp = halfWidth(node.parent);
        const wn = halfWidth(i);
        const v = (i - 1) * 12;
        positions.set(
          [
            parent.x + nx * wp,
            parent.y + ny * wp,
            0,
            parent.x - nx * wp,
            parent.y - ny * wp,
            0,
            node.x + nx * wn,
            node.y + ny * wn,
            0,
            node.x - nx * wn,
            node.y - ny * wn,
            0,
          ],
          v,
        );
        const from = tableIndex(tree.steps - parent.birth) * 3;
        const to = tableIndex(tree.steps - node.birth) * 3;
        const c = table.colors;
        colors.set(
          [
            c[from],
            c[from + 1],
            c[from + 2],
            c[from],
            c[from + 1],
            c[from + 2],
            c[to],
            c[to + 1],
            c[to + 2],
            c[to],
            c[to + 1],
            c[to + 2],
          ],
          v,
        );
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
      geometry.setDrawRange(0, Math.max(nodes.length - 1, 0) * 6);

      const shown = showAttractors ? Math.min(tree.attractors.length, MAX_ATTRACTORS) : 0;
      for (let i = 0; i < shown; i++) {
        const a = tree.attractors[i];
        dotPositions[i * 3] = a.x;
        dotPositions[i * 3 + 1] = a.y;
        dotPositions[i * 3 + 2] = 0;
      }
      dotGeometry.attributes.position.needsUpdate = true;
      dotGeometry.setDrawRange(0, shown);
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
      dotGeometry.dispose();
      dotMaterial.dispose();
    },
  };
}
