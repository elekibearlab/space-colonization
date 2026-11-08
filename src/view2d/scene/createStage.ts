import { Color, OrthographicCamera, Scene, Vector3, WebGLRenderer } from 'three';

/** Same color as --color-bg in styles.css */
const BACKGROUND = 0x05070f;
/** Space around the grid (CSS px). More at the top, so the grid doesn't go under the text on the top left */
const MARGIN_X = 16;
const MARGIN_TOP = 72;
const MARGIN_BOTTOM = 16;

/**
 * Base for drawing: the renderer and the camera together.
 */
export type Stage = {
  scene: Scene;
  /** Call this when the canvas size on screen changes (CSS px) */
  resize: (width: number, height: number) => void;
  render: () => void;
  /**
   * Turns a screen position (px, the top left of the canvas is 0) into a world position.
   * Returns null outside the board
   */
  toWorld: (px: number, py: number) => { x: number; y: number } | null;
  dispose: () => void;
};

/**
 * Makes an orthographic camera that shows the whole board. The board's center is (0, 0) and +y is up.
 *
 * @param canvas Where to draw
 * @param width  World units across
 * @param height World units up
 */
export function createStage(canvas: HTMLCanvasElement, width: number, height: number): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  const scene = new Scene();
  scene.background = new Color(BACKGROUND);

  const camera = new OrthographicCamera();
  camera.position.z = 10;

  const resize = (canvasWidth: number, canvasHeight: number) => {
    // The pixel ratio changes with the browser zoom or when the window moves to another monitor, so set it every time
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvasWidth, canvasHeight, false);

    // The largest scale (px per cell) that fits the whole grid inside the margins
    const pixelsPerUnit = Math.max(
      Math.min(
        (canvasWidth - MARGIN_X * 2) / width,
        (canvasHeight - MARGIN_TOP - MARGIN_BOTTOM) / height,
      ),
      0.01,
    );
    // Center the grid inside the margins. The top margin is bigger, so the grid sits lower and the camera center moves up
    const centerY = (MARGIN_BOTTOM - MARGIN_TOP) / 2 / pixelsPerUnit;
    camera.left = -canvasWidth / 2 / pixelsPerUnit;
    camera.right = canvasWidth / 2 / pixelsPerUnit;
    camera.top = canvasHeight / 2 / pixelsPerUnit - centerY;
    camera.bottom = -canvasHeight / 2 / pixelsPerUnit - centerY;
    camera.updateProjectionMatrix();
  };

  const toWorld = (px: number, py: number) => {
    const rect = canvas.getBoundingClientRect();
    const world = new Vector3((px / rect.width) * 2 - 1, -(py / rect.height) * 2 + 1, 0).unproject(
      camera,
    );
    if (Math.abs(world.x) > width / 2 || Math.abs(world.y) > height / 2) {
      return null;
    }
    return { x: world.x, y: world.y };
  };

  return {
    scene,
    resize,
    render: () => renderer.render(scene, camera),
    toWorld,
    dispose: () => renderer.dispose(),
  };
}
