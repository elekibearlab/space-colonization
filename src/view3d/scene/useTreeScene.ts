import { useEffect, useRef, type RefObject } from 'react';
import { step, type Tree } from '@/core/spaceColonization';
import { createStage, type Stage } from './createStage';
import { createBranchInstances } from './branchInstances';
import type { TreeSceneHandle, TreeSceneOptions } from '../types';

/** Seconds per frame of the simulation. Fixed, so the tree grows at the same pace at any frame rate */
const FRAME_SECONDS = 1 / 60;
/** Max time (seconds) for one frame. Keeps the tree from jumping when you come back to the tab */
const MAX_DELTA = 0.1;
/** Most simulation frames in one drawn frame. Past this a heavy tree plays slower instead of freezing */
const MAX_FRAMES_PER_FRAME = 2;
/** How often (seconds) the numbers on the panel are updated */
const STATS_INTERVAL = 0.5;

/**
 * Makes a Three.js scene on the canvas and grows the tree in space.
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
  // Set when the tree changes, so the instances are written again only then (or when the display changes)
  const dirtyRef = useRef(true);
  const stageRef = useRef<Stage | null>(null);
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
    zoom: (scale) => stageRef.current?.zoom(scale),
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const stage = createStage(canvas);
    stageRef.current = stage;
    const branches = createBranchInstances();
    stage.scene.add(branches.object);
    notify();

    const observer = new ResizeObserver(([entry]) =>
      stage.resize(entry.contentRect.width, entry.contentRect.height),
    );
    observer.observe(canvas);
    let lastDisplay = optionsRef.current.display;

    let frame = 0;
    let last = performance.now();
    let pending = 0;
    let sinceStats = 0;
    let frames = 0;
    const loop = (now: number) => {
      const delta = Math.min((now - last) / 1000, MAX_DELTA);
      last = now;
      const { running, autoRotate, display } = optionsRef.current;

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

      if (dirtyRef.current || display !== lastDisplay) {
        branches.update(treeRef.current, display.palette, display.showAttractors);
        dirtyRef.current = false;
        lastDisplay = display;
      }
      stage.controls.autoRotate = autoRotate;
      stage.render();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stageRef.current = null;
      branches.dispose();
      stage.dispose();
    };
  }, [canvasRef]);

  return handleRef.current;
}
