import { useEffect, useRef, type RefObject } from 'react';
import { addAttractors, step, type Tree } from '@/core/spaceColonization';
import { createStage } from './createStage';
import { createBranchMesh } from './branchMesh';
import { attachPointerPaint } from './pointerPaint';
import { BOARD, type TreeSceneHandle, type TreeSceneOptions } from '../types';

/** Seconds per frame of the simulation. Fixed, so the tree grows at the same pace at any frame rate */
const FRAME_SECONDS = 1 / 60;
/** Max time (seconds) for one frame. Keeps the tree from jumping when you come back to the tab */
const MAX_DELTA = 0.1;
/** Most simulation frames in one drawn frame. Past this a heavy tree plays slower instead of freezing */
const MAX_FRAMES_PER_FRAME = 2;
/** How often (seconds) the numbers on the panel are updated */
const STATS_INTERVAL = 0.5;
/** Attractors added per frame while dragging, and how far from the pointer they land (world units) */
const DRAG_COUNT = 6;
const DRAG_RADIUS = 6;

/**
 * Makes a Three.js scene on the canvas and grows the tree.
 *
 * The tree changes every step, so it is in a ref, not in React state.
 *
 * @param canvasRef   Canvas to draw on
 * @param initialTree Tree at the start
 * @param options     Play state, speed, numbers and display. Each render passes the latest values
 */
export function useTreeScene(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  initialTree: Tree,
  options: TreeSceneOptions,
): TreeSceneHandle {
  const treeRef = useRef(initialTree);
  const fpsRef = useRef(0);
  // Set when the tree changes, so the mesh is written again only then (or when the display changes)
  const dirtyRef = useRef(true);
  // The draw loop is made only once, so it reads the latest props through a ref
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const notify = () => {
    const tree = treeRef.current;
    optionsRef.current.onStats({
      steps: tree.steps,
      nodes: tree.nodes.length,
      attractors: tree.attractors.length,
      fps: fpsRef.current,
    });
  };

  const handleRef = useRef<TreeSceneHandle>({
    step: () => {
      const { speed, params } = optionsRef.current;
      for (let i = 0; i < speed; i++) {
        step(treeRef.current, params);
      }
      dirtyRef.current = true;
    },
    load: (tree) => {
      treeRef.current = tree;
      dirtyRef.current = true;
      notify();
    },
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const stage = createStage(canvas, BOARD.width, BOARD.height);
    const branches = createBranchMesh();
    stage.scene.add(branches.object);
    notify();

    const observer = new ResizeObserver(([entry]) =>
      stage.resize(entry.contentRect.width, entry.contentRect.height),
    );
    observer.observe(canvas);
    const pointer = attachPointerPaint(canvas);
    let lastDisplay = optionsRef.current.display;

    let frame = 0;
    let last = performance.now();
    let pending = 0;
    let sinceStats = 0;
    let frames = 0;
    const loop = (now: number) => {
      const delta = Math.min((now - last) / 1000, MAX_DELTA);
      last = now;
      const { running, display } = optionsRef.current;

      // Placing attractors works while stopped too, so you can draw first and then press play
      const at = pointer.current();
      const world = at ? stage.toWorld(at.px, at.py) : null;
      if (world) {
        const points = Array.from({ length: DRAG_COUNT }, () => {
          const angle = Math.random() * Math.PI * 2;
          const distance = Math.sqrt(Math.random()) * DRAG_RADIUS;
          return {
            x: world.x + Math.cos(angle) * distance,
            y: world.y + Math.sin(angle) * distance,
            z: 0,
          };
        });
        addAttractors(treeRef.current, points);
        dirtyRef.current = true;
      }

      if (running) {
        pending += delta;
        for (let i = 0; i < MAX_FRAMES_PER_FRAME && pending >= FRAME_SECONDS; i++) {
          pending -= FRAME_SECONDS;
          handleRef.current.step();
        }
        pending = Math.min(pending, FRAME_SECONDS);
      }
      frames++;
      sinceStats += delta;
      if (sinceStats >= STATS_INTERVAL) {
        fpsRef.current = frames / sinceStats;
        frames = 0;
        sinceStats = 0;
        notify();
      }

      // The glow of new growth fades with the step count, so a stopped tree needs no redraw
      if (dirtyRef.current || display !== lastDisplay) {
        branches.update(treeRef.current, display.palette, display.showAttractors);
        dirtyRef.current = false;
        lastDisplay = display;
      }
      stage.render();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      pointer.detach();
      branches.dispose();
      stage.dispose();
    };
  }, [canvasRef]);

  return handleRef.current;
}
