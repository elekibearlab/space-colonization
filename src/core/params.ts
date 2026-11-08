/** The three numbers that decide how the tree grows. Lengths are in world units */
export type Params = {
  /** An attractor pulls only the nodes closer than this */
  influence: number;
  /** An attractor is eaten when a node comes closer than this */
  kill: number;
  /** How far a node grows in one step */
  length: number;
};

export const DEFAULT_PARAMS: Params = { influence: 40, kill: 6, length: 2.5 };

/** Most nodes one tree may have. Stops the browser from freezing when the numbers are extreme */
export const MAX_NODES = 40000;
