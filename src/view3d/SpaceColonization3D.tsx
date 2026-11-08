import { useRef, useState } from 'react';
import { createTree } from '@/core/spaceColonization';
import {
  attractorsFor,
  FIRST_PRESET,
  FIRST_SEED,
  paramsFor,
  PRESETS_3D,
  type Preset,
} from '@/data/presets';
import { Workspace } from '@/ui';
import { t } from '@/shared/i18n';
import { useKeyboardShortcuts } from '@/shared/useKeyboardShortcuts';
import type { Display, TreeSceneHandle, TreeStats } from './types';
import { TreeCanvas } from './components/TreeCanvas';
import { ControlPanel } from './components/ControlPanel';

/** How much one press of zoom changes the camera distance */
const ZOOM_STEP = 1.25;

/** Makes the tree for a preset: the root, and the attractors placed with the seed */
const makeTree = (preset: Preset, seed: number) =>
  createTree(3, preset.root3d, attractorsFor(preset, 3, seed), seed);

/**
 * The 3D screen. It keeps the numbers, play state and display in state, and builds the canvas and panel.
 */
export function SpaceColonization3D() {
  const sceneRef = useRef<TreeSceneHandle>(null);
  const [preset, setPreset] = useState(FIRST_PRESET);
  const [params, setParams] = useState(() => paramsFor(FIRST_PRESET, 3));
  const [seed, setSeed] = useState(FIRST_SEED);
  // The canvas is made once, so keep the first tree for it
  const [initialTree] = useState(() => makeTree(FIRST_PRESET, FIRST_SEED));
  const [running, setRunning] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [speed, setSpeed] = useState(FIRST_PRESET.speed);
  const [display, setDisplay] = useState<Display>({
    palette: FIRST_PRESET.palette,
    showAttractors: true,
  });
  const [stats, setStats] = useState<TreeStats>({ steps: 0, nodes: 1, attractors: 0, fps: 0 });

  const actions = {
    choosePreset: (next: Preset) => {
      // Each shape starts from its own numbers, colors and speed, so what you see doesn't depend on what was chosen before
      setPreset(next);
      setSpeed(next.speed);
      setParams(paramsFor(next, 3));
      setDisplay((value) => ({ ...value, palette: next.palette }));
      sceneRef.current?.load(makeTree(next, seed));
    },
    toggleRunning: () => setRunning((value) => !value),
    toggleRotate: () => setAutoRotate((value) => !value),
    zoomIn: () => sceneRef.current?.zoom(1 / ZOOM_STEP),
    zoomOut: () => sceneRef.current?.zoom(ZOOM_STEP),
    step: () => {
      // Auto play while stepping one frame at a time is confusing, so stop it
      setRunning(false);
      sceneRef.current?.step();
    },
    restart: () => sceneRef.current?.load(makeTree(preset, seed)),
    changeSeed: (next: number) => {
      setSeed(next);
      sceneRef.current?.load(makeTree(preset, next));
    },
  };

  useKeyboardShortcuts({
    Space: actions.toggleRunning,
    ArrowRight: actions.step,
    KeyR: actions.restart,
    KeyA: actions.toggleRotate,
    Equal: actions.zoomIn,
    NumpadAdd: actions.zoomIn,
    Minus: actions.zoomOut,
    NumpadSubtract: actions.zoomOut,
    // 1–7 pick a shape
    ...Object.fromEntries(
      PRESETS_3D.map((item, i) => [`Digit${i + 1}`, () => actions.choosePreset(item)]),
    ),
  });

  return (
    <Workspace
      caption={
        <>
          <h2>{t(preset.name)}</h2>
          <p>
            {t(preset.description)}
            {t({ ja: ' · ドラッグで回せる', en: ' · drag to turn' })}
            {' · '}
            {t({ ja: `残りの点 ${stats.attractors}`, en: `${stats.attractors} points left` })}
          </p>
        </>
      }
      panel={
        <ControlPanel
          presets={PRESETS_3D}
          presetId={preset.id}
          running={running}
          autoRotate={autoRotate}
          speed={speed}
          seed={seed}
          params={params}
          display={display}
          stats={stats}
          onPresetChange={(id) => actions.choosePreset(PRESETS_3D.find((item) => item.id === id)!)}
          onToggleRunning={actions.toggleRunning}
          onStep={actions.step}
          onToggleRotate={actions.toggleRotate}
          onZoomIn={actions.zoomIn}
          onZoomOut={actions.zoomOut}
          onSpeedChange={setSpeed}
          onSeedChange={actions.changeSeed}
          onParamsChange={setParams}
          onRestart={actions.restart}
          onDisplayChange={setDisplay}
        />
      }
    >
      <TreeCanvas
        ref={sceneRef}
        initialTree={initialTree}
        running={running}
        autoRotate={autoRotate}
        speed={speed}
        params={params}
        display={display}
        onStats={setStats}
      />
    </Workspace>
  );
}
