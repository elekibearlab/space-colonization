import {
  AmbientLight,
  Color,
  DirectionalLight,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/** Same color as --color-bg in styles.css */
const BACKGROUND = 0x05070f;
/** Distance from the camera to the point it turns around (world units) */
const CAMERA_DISTANCE = 240;
/** The point the camera turns around. A little above the root, about the middle of the tree */
const TARGET = new Vector3(0, 5, 0);

/**
 * Base for drawing: the renderer, camera and lights together.
 */
export type Stage = {
  scene: Scene;
  controls: OrbitControls;
  /** Call this when the canvas size on screen changes */
  resize: (width: number, height: number) => void;
  render: () => void;
  /** Moves the camera closer (scale < 1) or farther away (scale > 1). For the + / − buttons, because phones have no mouse wheel */
  zoom: (scale: number) => void;
  dispose: () => void;
};

/**
 * Makes a camera that looks at the tree from a little above, plus lights.
 *
 * @param canvas Where to draw
 */
export function createStage(canvas: HTMLCanvasElement): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true });

  const scene = new Scene();
  scene.background = new Color(BACKGROUND);

  const camera = new PerspectiveCamera(40, 1, 1, 2000);
  camera.position.set(0.7, 0.35, 1).setLength(CAMERA_DISTANCE).add(TARGET);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(TARGET);
  controls.enableDamping = true;
  controls.autoRotateSpeed = 1.2;

  // A strong key light and a bluish rim from behind, so the round branches show their shape on a dark page
  scene.add(new AmbientLight(0xffffff, 0.9));
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(1, 2, 1.5);
  scene.add(key);
  const rim = new DirectionalLight(0x6a7dff, 1.4);
  rim.position.set(-1.5, 0.5, -1);
  scene.add(rim);

  return {
    scene,
    controls,
    resize: (width, height) => {
      // The pixel ratio changes with the browser zoom or when the window moves to another monitor, so set it every time
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    render: () => {
      controls.update();
      renderer.render(scene, camera);
    },
    zoom: (scale) => {
      // Same as the mouse wheel: keep the direction to the point the camera turns around, and change only the distance
      camera.position.sub(controls.target).multiplyScalar(scale).add(controls.target);
    },
    dispose: () => {
      controls.dispose();
      renderer.dispose();
    },
  };
}
