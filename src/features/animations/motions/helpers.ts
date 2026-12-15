import { MathUtils, Vector3 } from 'three';
import type { View, ViewId } from '../motion';
import { betweenHands } from '../props';
import { BODY, middle, solve, type Leg, type Pose, type Skeleton } from '../skeleton';

export const { lerp, degToRad } = MathUtils;
export const v = (x: number, y: number, z: number) => new Vector3(x, y, z);

/** How far a hanging hand is from the shoulder joint, with the elbow not quite locked. */
export const REACH = BODY.upperArm + BODY.forearm + BODY.grip - 0.01;
/** Height of the hips when standing. */
export const STANDING = 0.93;
/** Height of the middle of the body when lying on the floor. */
export const LYING = 0.115;

/** Where to look, for close-ups that move along with the body. */
export const at = {
  knees: ({ legs }: Skeleton) => middle(legs.map(({ joint }) => joint)),
  feet: ({ legs }: Skeleton) => middle(legs.map(({ end }) => end)),
  hips: ({ spine }: Skeleton) => spine(0).origin,
  core: ({ spine }: Skeleton) => spine(0.2).origin,
  chest: ({ spine }: Skeleton) => spine(0.42).origin,
  elbows: ({ arms }: Skeleton) => middle(arms.map(({ joint }) => joint)),
  leftElbow: ({ arms }: Skeleton) => arms[0].joint.clone(),
  hands: betweenHands,
  head: ({ spine }: Skeleton) => spine(0.65).origin,
};

/** A fixed point to look at, for views that show the whole person. */
export const spot =
  (y: number, z = 0) =>
  () =>
    v(0, y, z);

/** One view. The camera is given as degrees around, degrees above and the distance. */
export const view = (
  id: ViewId,
  target: (body: Skeleton) => Vector3,
  [around, above, distance]: [around: number, above: number, distance: number],
  en: string,
  he: string,
  guide?: View['guide'],
): View => ({ id, cue: { en, he }, camera: { around, above, distance, target }, guide });

/** A left foot flat on the floor. */
export function stand({ x = 0.11, z = -0.03, toesOut = 8 } = {}) {
  const a = degToRad(toesOut);
  const forward = v(Math.sin(a), 0, Math.cos(a));
  return { ankle: v(x, BODY.ankleHeight, z), knee: forward, toes: forward } satisfies Leg;
}

/** Moves the whole body so that the spine passes through `to` at the given height. */
export function pin(pose: Pose, height: number, to: Vector3): Pose {
  const offset = to.clone().sub(solve(pose).spine(height).origin);
  return { ...pose, hips: pose.hips.clone().add(offset) };
}

/** The middle between the shoulders, for a straight back. */
export function shoulders(hips: Vector3, lean: number): Vector3 {
  const a = degToRad(lean);
  return hips.clone().add(v(0, Math.cos(a), Math.sin(a)).multiplyScalar(BODY.shoulderHeight));
}

/** A straight body on the toes, face down. `rise` is its angle with the floor. */
export function plank(rise: number, ankleZ = -0.75): { hips: Vector3; lean: number; leg: Leg } {
  const a = degToRad(rise);
  const ankle = v(0.07, 0.195, ankleZ);
  const body = v(0, Math.sin(a), Math.cos(a));
  return {
    hips: ankle
      .clone()
      .setX(0)
      .addScaledVector(body, BODY.thigh + BODY.shin - 0.004),
    lean: 90 - rise,
    leg: { ankle, knee: v(0, -1, 0), toes: v(0, -0.94, 0.34) },
  };
}
