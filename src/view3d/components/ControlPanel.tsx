import type { Params } from '@/core/params';
import type { Preset } from '@/data/presets';
import { Button, ButtonGrid, ButtonRow, Section, Select, Slider, Stats, Toggle } from '@/ui';
import { t } from '@/shared/i18n';
import { PALETTES, type Palette } from '@/shared/palette';
import type { Display, TreeStats } from '../types';

type Props = {
  presets: Preset[];
  presetId: string;
  running: boolean;
  autoRotate: boolean;
  /** Steps per frame */
  speed: number;
  seed: number;
  params: Params;
  display: Display;
  stats: TreeStats;
  onPresetChange: (id: string) => void;
  onToggleRunning: () => void;
  onStep: () => void;
  onToggleRotate: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSpeedChange: (speed: number) => void;
  onSeedChange: (seed: number) => void;
  onParamsChange: (params: Params) => void;
  onRestart: () => void;
  onDisplayChange: (display: Display) => void;
};

/**
 * The control panel on the right. From the top: "Playback", "Shapes", "Numbers", "Seed", "Display".
 *
 * @param props.presets         Shapes to choose from
 * @param props.presetId        Selected shape
 * @param props.running         Whether it is playing
 * @param props.autoRotate      Whether the camera turns by itself
 * @param props.speed           Steps per frame
 * @param props.seed            Seed for the point positions and the jitter
 * @param props.params          Influence, kill and length
 * @param props.display         How the tree looks
 * @param props.stats           Step count and frame rate
 * @param props.onPresetChange  Changes the shape
 * @param props.onToggleRunning Plays or stops
 * @param props.onStep          Moves one frame
 * @param props.onToggleRotate  Turns auto rotation on or off
 * @param props.onZoomIn        Moves the camera closer
 * @param props.onZoomOut       Moves the camera away
 * @param props.onSpeedChange   Changes the steps per frame
 * @param props.onSeedChange    Changes the seed
 * @param props.onParamsChange  Changes a number
 * @param props.onRestart       Grows the tree again from the root
 * @param props.onDisplayChange Changes how the tree looks
 */
export function ControlPanel(props: Props) {
  const setParam = (key: keyof Params) => (value: number) =>
    props.onParamsChange({ ...props.params, [key]: value });

  return (
    <>
      <Section title={t({ ja: '再生', en: 'Playback' })}>
        <ButtonRow>
          <Button onClick={props.onToggleRunning} active={props.running} title="Space">
            {props.running ? t({ ja: '■ 停止', en: '■ Stop' }) : t({ ja: '▶ 再生', en: '▶ Play' })}
          </Button>
          <Button onClick={props.onStep} title="→">
            {t({ ja: '1コマ', en: 'Step' })}
          </Button>
        </ButtonRow>
        <ButtonRow>
          <Button onClick={props.onToggleRotate} active={props.autoRotate} title="A">
            {t({ ja: '自動回転', en: 'Auto rotate' })}
          </Button>
          <Button onClick={props.onZoomIn} title="+">
            +
          </Button>
          <Button onClick={props.onZoomOut} title="−">
            −
          </Button>
        </ButtonRow>
        <Slider
          label={t({ ja: '速さ', en: 'Speed' })}
          value={props.speed}
          min={1}
          max={12}
          format={(value) => t({ ja: `${value} 回/コマ`, en: `${value}/frame` })}
          onChange={props.onSpeedChange}
        />
        <Stats
          steps={props.stats.steps}
          countLabel={{ ja: '枝', en: 'Nodes' }}
          count={props.stats.nodes}
          fps={props.stats.fps}
        />
      </Section>

      <Section title={t({ ja: '点の形', en: 'Shapes' })}>
        <ButtonGrid>
          {props.presets.map((preset, i) => (
            <Button
              key={preset.id}
              onClick={() => props.onPresetChange(preset.id)}
              active={preset.id === props.presetId}
              title={String(i + 1)}
            >
              {t(preset.name)}
            </Button>
          ))}
        </ButtonGrid>
      </Section>

      <Section title={t({ ja: '数値', en: 'Numbers' })}>
        <Slider
          label={t({ ja: '影響の半径', en: 'Influence' })}
          value={props.params.influence}
          min={10}
          max={120}
          onChange={setParam('influence')}
        />
        <Slider
          label={t({ ja: '消す半径', en: 'Kill' })}
          value={props.params.kill}
          min={1}
          max={20}
          step={0.5}
          onChange={setParam('kill')}
        />
        <Slider
          label={t({ ja: '枝の長さ', en: 'Length' })}
          value={props.params.length}
          min={0.5}
          max={6}
          step={0.1}
          format={(value) => value.toFixed(1)}
          onChange={setParam('length')}
        />
      </Section>

      <Section title={t({ ja: 'シード', en: 'Seed' })}>
        <Slider
          label={t({ ja: '種', en: 'Seed' })}
          value={props.seed}
          min={1}
          max={99}
          onChange={props.onSeedChange}
        />
        <ButtonRow>
          <Button onClick={props.onRestart} title="R">
            {t({ ja: '育て直す', en: 'Grow again' })}
          </Button>
        </ButtonRow>
      </Section>

      <Section title={t({ ja: '表示（育ち方には影響しない）', en: 'Display (visual only)' })}>
        <Select
          label={t({ ja: '色', en: 'Colors' })}
          value={props.display.palette}
          onChange={(palette) =>
            props.onDisplayChange({ ...props.display, palette: palette as Palette })
          }
        >
          {PALETTES.map((palette) => (
            <option key={palette.id} value={palette.id}>
              {t(palette.name)}
            </option>
          ))}
        </Select>
        <Toggle
          label={t({ ja: '点を表示', en: 'Show points' })}
          checked={props.display.showAttractors}
          onChange={(showAttractors) => props.onDisplayChange({ ...props.display, showAttractors })}
        />
      </Section>
    </>
  );
}
