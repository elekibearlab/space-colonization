import { useImperativeHandle, useRef, type Ref } from 'react';
import type { Tree } from '@/core/spaceColonization';
import { useTreeScene } from '../scene/useTreeScene';
import type { TreeSceneHandle, TreeSceneOptions } from '../types';
import styles from './styles.module.css';

type Props = TreeSceneOptions & {
  ref: Ref<TreeSceneHandle>;
  initialTree: Tree;
};

/**
 * Canvas for the 3D tree. It fills its parent. Dragging turns the camera.
 *
 * @param props.ref         Gets commands: replace the tree, move one frame, zoom
 * @param props.initialTree Tree at the start
 * @param props.running     Whether the tree grows on its own
 * @param props.speed       Steps per frame
 * @param props.params      Influence, kill and length
 * @param props.autoRotate  Whether the camera turns by itself
 * @param props.display     How the tree looks
 * @param props.onStats     Gets the step count and frame rate
 */
export function TreeCanvas({ ref, initialTree, ...options }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useTreeScene(canvasRef, initialTree, options);
  useImperativeHandle(ref, () => handle, [handle]);
  return <canvas ref={canvasRef} className={styles.canvas} />;
}
