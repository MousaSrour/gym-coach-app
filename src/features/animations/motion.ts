import type { Vector3 } from 'three';
import type { Pose } from './mannequin';
import type { WorkedMuscles } from './muscles';

export interface MotionPose extends Pose {
  /** The middle of the barbell. */
  bar: Vector3;
}

/** Where the camera is. Angles are in degrees; 0 is straight in front of the person. */
export interface Camera {
  around: number;
  above: number;
  distance: number;
  target: Vector3;
}

export type Guide = 'kneesOverToes' | 'straightBack';

/** A part of the movement to look at closely. Its texts are in the translations. */
export interface View {
  id: 'full' | 'knees' | 'back' | 'feet';
  camera: (pose: MotionPose) => Camera;
  /** Helper lines that show what to pay attention to. */
  guide?: Guide;
}

/** Everything that is specific to one exercise. */
export interface Motion {
  name: 'squat';
  muscles: WorkedMuscles;
  /** The length of one repetition, after which it starts again. */
  seconds: number;
  poseAt: (seconds: number) => MotionPose;
  views: readonly [View, ...View[]];
}
