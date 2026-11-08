import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Object3D,
  Points,
  PointsMaterial,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from 'three';
import { MAX_NODES } from '@/core/params';
import { branchWeights, type Tree } from '@/core/spaceColonization';
import { type Palette, paletteTable, TABLE_SIZE, tableIndex } from '@/shared/palette';

/** Most attractors drawn as dots */
const MAX_ATTRACTORS = 12000;
/** Radius of a branch tip, how fast it grows with the weight, and the power (world units) */
const TIP_RADIUS = 0.2;
const WEIGHT_GAIN = 0.05;
const WEIGHT_POWER = 0.42;
/** Attractor dot size (px) and color */
const DOT_SIZE = 3;
const DOT_COLOR = 0x6a7aaa;
/** Sides of a branch. 6 is enough to look round when the branches are thin */
const SIDES = 6;

const UP = new Vector3(0, 1, 0);

/**
 * The tree drawn as one InstancedMesh: each node is a cylinder from its parent, thicker toward the root.
 */
export type BranchInstances = {
  object: Group;
  /** Writes the tree into the instances. Call it after the tree changes or the palette changes */
  update: (tree: Tree, palette: Palette, showAttractors: boolean) => void;
  dispose: () => void;
};

export function createBranchInstances(): BranchInstances {
  // A unit cylinder along y. Each instance stretches it to the length of its branch
  const geometry = new CylinderGeometry(1, 1, 1, SIDES, 1, true);
  const material = new MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 });
  const mesh = new InstancedMesh(geometry, material, MAX_NODES);
  mesh.count = 0;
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

  const placer = new Object3D();
  const matrix = new Matrix4();
  const direction = new Vector3();
  const color = new Color();
  let table: { palette: string; colors: Color[] } = { palette: '', colors: [] };

  return {
    object,
    update: (tree, palette, showAttractors) => {
      if (table.palette !== palette) {
        const srgb = paletteTable(palette);
        const colors: Color[] = [];
        for (let i = 0; i < TABLE_SIZE; i++) {
          colors.push(
            new Color().setRGB(
              srgb[i * 3] / 255,
              srgb[i * 3 + 1] / 255,
              srgb[i * 3 + 2] / 255,
              SRGBColorSpace,
            ),
          );
        }
        table = { palette, colors };
      }
      const weights = branchWeights(tree);
      const { nodes } = tree;
      for (let i = 1; i < nodes.length; i++) {
        const node = nodes[i];
        const parent = nodes[node.parent];
        direction.set(node.x - parent.x, node.y - parent.y, node.z - parent.z);
        const length = direction.length() || 1;
        direction.divideScalar(length);
        const radius = TIP_RADIUS + WEIGHT_GAIN * weights[i] ** WEIGHT_POWER;
        placer.position.set(
          (node.x + parent.x) / 2,
          (node.y + parent.y) / 2,
          (node.z + parent.z) / 2,
        );
        placer.quaternion.copy(new Quaternion().setFromUnitVectors(UP, direction));
        placer.scale.set(radius, length, radius);
        placer.updateMatrix();
        matrix.copy(placer.matrix);
        mesh.setMatrixAt(i - 1, matrix);
        color.copy(table.colors[tableIndex(tree.steps - node.birth)]);
        mesh.setColorAt(i - 1, color);
      }
      mesh.count = Math.max(nodes.length - 1, 0);
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      const shown = showAttractors ? Math.min(tree.attractors.length, MAX_ATTRACTORS) : 0;
      for (let i = 0; i < shown; i++) {
        const a = tree.attractors[i];
        dotPositions.set([a.x, a.y, a.z], i * 3);
      }
      dotGeometry.attributes.position.needsUpdate = true;
      dotGeometry.setDrawRange(0, shown);
    },
    dispose: () => {
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      dotGeometry.dispose();
      dotMaterial.dispose();
    },
  };
}
