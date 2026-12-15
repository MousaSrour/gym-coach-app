import type { Object3D } from 'three';
import type { Vector3 } from 'three';
import type { Language } from '@/i18n/languages';
import { ramp, type WorkedMuscles } from './muscles';
import { mirrorPose, type Pose, type Skeleton } from './skeleton';

/** Where the camera is. Angles are in degrees; 0 is straight in front of the person. */
export interface Camera {
  around: number;
  above: number;
  distance: number;
  target: Vector3;
}

export type Guide = 'kneesOverToes' | 'straightBack' | 'straightBody';

/** Titles of the views, in the translations. */
export type ViewId =
  | 'full'
  | 'knees'
  | 'back'
  | 'feet'
  | 'hips'
  | 'elbows'
  | 'hands'
  | 'shoulders'
  | 'chest'
  | 'core'
  | 'head';

/** A part of the movement to look at closely, with one thing to pay attention to. */
export interface View {
  id: ViewId;
  cue: Record<Language, string>;
  camera: Omit<Camera, 'target'> & { target: (body: Skeleton) => Vector3 };
  /** Helper lines that show what the cue is about. */
  guide?: Guide;
}

/** Something in the scene besides the person. */
export interface Prop {
  object: Object3D;
  /** Moves it along with the person. `time` runs from 0 to 1 during each repetition. */
  follow?: (body: Skeleton, time: number) => void;
}

/** Everything that is specific to one exercise. */
export interface Motion {
  muscles: WorkedMuscles;
  /** Seconds to get from start to end, stay there, return, and rest at the start. */
  tempo: readonly [there: number, stay: number, back: number, rest: number];
  /**
   * The movement is a circle instead of there and back, such as walking. The
   * progress then goes evenly from 0 to 1 during the whole tempo, and the pose
   * at 1 has to continue into the one at 0.
   */
  isCycle?: boolean;
  /** Every other repetition is done with the other side. */
  alternates?: boolean;
  /** The body at any point between the start (0) and the end (1) of the movement. */
  pose: (progress: number) => Pose;
  props: () => Prop[];
  views: readonly [View, ...View[]];
}

const repSeconds = ({ tempo }: Motion) => tempo.reduce((sum, part) => sum + part, 0);

/** How far into the repetition it is, from 0 to 1. */
export const timeInRep = (motion: Motion, seconds: number) => (seconds / repSeconds(motion)) % 1;

/** The time after which the animation repeats. */
export const loopSeconds = (motion: Motion) => repSeconds(motion) * (motion.alternates ? 2 : 1);

export function poseAt(motion: Motion, seconds: number): Pose {
  const [there, stay, back] = motion.tempo;
  const rep = repSeconds(motion);
  const t = seconds % rep;
  const progress = t < there + stay ? ramp(t, 0, there) : 1 - ramp(t - there - stay, 0, back);
  const pose = motion.pose(motion.isCycle ? timeInRep(motion, seconds) : progress);
  const isOtherSide = motion.alternates && Math.floor(seconds / rep) % 2 === 1;
  return isOtherSide ? mirrorPose(pose) : pose;
}
