import type { Params } from '@/core/params';
import type { Tree } from '@/core/spaceColonization';
import type { Palette } from '@/shared/palette';

/** Numbers shown on screen. Sent a few times a second, not every frame, so React doesn't re-render all the time */
export type TreeStats = {
  steps: number;
  nodes: number;
  attractors: number;
  /** Frames drawn per second. Shows how heavy the work is on the CPU */
  fps: number;
};

/** Size of the board in world units. 16:9, the same shape as the video */
export const BOARD = { width: 320, height: 180 } as const;

/** Lets other code control the scene. Passed to SpaceColonization2D through a React ref */
export type TreeSceneHandle = {
  /** Moves forward one frame (`speed` steps) */
  step: () => void;
  /** Replaces the tree and sets the step count back to 0 */
  load: (tree: Tree) => void;
};

/** How the tree looks. None of it changes how it grows */
export type Display = {
  palette: Palette;
  /** Draws the attractors as dots */
  showAttractors: boolean;
};

export type TreeSceneOptions = {
  /** Whether the tree grows on its own */
  running: boolean;
  /** Steps per frame (1/60 s) */
  speed: number;
  params: Params;
  display: Display;
  onStats: (stats: TreeStats) => void;
};
