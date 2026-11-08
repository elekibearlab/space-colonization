import { describe, expect, it } from 'vitest';
import { MAX_NODES } from '@/core/params';
import { branchWeights, createTree, step, type Point } from '@/core/spaceColonization';

const ROOT: Point = { x: 0, y: 0, z: 0 };
const PARAMS = { influence: 30, kill: 3, length: 2 };

function arc(count: number, radius: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI;
    return { x: Math.cos(angle) * radius, y: 10 + Math.sin(angle) * radius, z: 0 };
  });
}

function run(seed: number) {
  const tree = createTree(2, ROOT, arc(40, 20), seed);
  for (let i = 0; i < 80; i++) {
    step(tree, PARAMS);
  }
  return tree;
}

describe('space colonization', () => {
  it('gives the same tree for the same seed', () => {
    expect(run(1).nodes).toEqual(run(1).nodes);
  });

  it('gives a different tree for another seed', () => {
    expect(run(1).nodes).not.toEqual(run(2).nodes);
  });

  it('eats attractors and never adds them back', () => {
    const tree = createTree(2, ROOT, arc(40, 20), 1);
    let last = tree.attractors.length;
    for (let i = 0; i < 80; i++) {
      step(tree, PARAMS);
      expect(tree.attractors.length).toBeLessThanOrEqual(last);
      last = tree.attractors.length;
    }
    expect(last).toBeLessThan(40);
  });

  it('keeps a 2D tree on the z = 0 plane', () => {
    expect(run(1).nodes.every((node) => node.z === 0)).toBe(true);
  });

  it('uses z in a 3D tree', () => {
    const tree = createTree(3, ROOT, [{ x: 0, y: 5, z: 12 }], 1);
    for (let i = 0; i < 10; i++) {
      step(tree, PARAMS);
    }
    expect(tree.nodes.some((node) => node.z > 1)).toBe(true);
  });

  it('grows a trunk toward attractors that are out of reach at first', () => {
    const tree = createTree(2, ROOT, [{ x: 0, y: 200, z: 0 }], 1);
    for (let i = 0; i < 40; i++) {
      step(tree, PARAMS);
    }
    expect(tree.nodes.length).toBeGreaterThan(30);
    expect(tree.nodes.every((node) => Math.abs(node.x) < 1e-9)).toBe(true);
  });

  it('stops when the attractors left are out of reach', () => {
    const tree = createTree(2, ROOT, [{ x: 0, y: 5, z: 0 }], 1);
    for (let i = 0; i < 20; i++) {
      step(tree, PARAMS);
    }
    expect(tree.attractors).toHaveLength(0);
    tree.attractors.push({ x: 900, y: 900, z: 0 });
    const before = tree.nodes.length;
    expect(step(tree, PARAMS)).toBe(0);
    expect(tree.nodes).toHaveLength(before);
  });

  it('eats an attractor that is already inside the kill radius', () => {
    const tree = createTree(2, ROOT, [{ x: 1, y: 1, z: 0 }], 1);
    step(tree, PARAMS);
    expect(tree.attractors).toHaveLength(0);
  });

  it('puts every parent before its child', () => {
    expect(run(1).nodes.every((node, i) => i === 0 || node.parent < i)).toBe(true);
  });

  it('gives the root the weight of the whole tree', () => {
    const tree = run(1);
    expect(branchWeights(tree)[0]).toBe(tree.nodes.length);
  });

  it('does not grow past the node limit by more than one step', () => {
    // Attractors that can never be eaten (kill 0) keep every node growing
    const many = Array.from({ length: 100 }, (_, i) => ({ x: (i % 10) - 5, y: i / 10, z: 0 }));
    const tree = createTree(2, ROOT, many, 1);
    for (let i = 0; i < 40; i++) {
      step(tree, { influence: 30, kill: 0, length: 0.5 });
    }
    expect(tree.nodes.length).toBeGreaterThan(1000);
    expect(tree.nodes.length).toBeLessThanOrEqual(MAX_NODES);
  });
});
