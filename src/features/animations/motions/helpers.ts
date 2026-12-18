import { MathUtils, Vector3 } from 'three';
import type { View, ViewId } from '../motion';
import { betweenHands } from '../props';
import { ramp } from '../muscles';
import { BODY, bothLegs, middle, solve } from '../skeleton';
import type { Arm, Frame, Leg, LegTo, Pose, Skeleton } from '../skeleton';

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
export function plank(
  rise: number,
  ankleZ = -0.75,
  ankleY = 0.195,
): { hips: Vector3; lean: number; leg: Leg } {
  const a = degToRad(rise);
  const ankle = v(0.07, ankleY, ankleZ);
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

export const FORWARD = v(0, 0, 1);

/** A pose before it is decided what the arms do. */
export type Body = Omit<Pose, 'arms'>;
export const frameAt = (body: Body, height: number): Frame =>
  solve({ ...body, arms: [{}, {}] }).spine(height);

type Triple = [side: number, up: number, forward: number];
const inFrame = ({ side, up, forward }: Frame, [s, u, f]: Triple, sign: 1 | -1) =>
  v(0, 0, 0)
    .addScaledVector(side, s * sign)
    .addScaledVector(up, u)
    .addScaledVector(forward, f);

/** Moves `target` closer to the shoulder or hip if the limb cannot reach it. */
export function within(start: Vector3, target: Vector3, length: number): Vector3 {
  return target.clone().sub(start).clampLength(0, length).add(start);
}

/** Hands on points in the room, or as close as the arms can get. Given as left, right. */
export function grab(
  body: Body,
  targets: [Vector3, Vector3],
  elbows: Vector3 | [Vector3, Vector3],
  palms?: Vector3 | [Vector3, Vector3],
): Pose {
  const frame = frameAt(body, BODY.shoulderHeight);
  const mirrored = (value: Vector3) => [value, v(-value.x, value.y, value.z)] as const;
  const elbow = Array.isArray(elbows) ? elbows : mirrored(elbows);
  const palm = Array.isArray(palms) ? palms : palms && mirrored(palms);
  const arm = (i: 0 | 1): Arm => {
    const shoulder = frame.origin
      .clone()
      .addScaledVector(frame.side, (i === 0 ? 1 : -1) * BODY.shoulderWidth)
      .addScaledVector(frame.up, body.shrug ?? 0);
    return { grip: within(shoulder, targets[i], REACH), elbow: elbow[i], palm: palm?.[i] };
  };
  return { ...body, arms: [arm(0), arm(1)] };
}

/** The same point for both hands, given for the left one. */
export const both = (x: number, y: number, z: number): [Vector3, Vector3] => [
  v(x, y, z),
  v(-x, y, z),
];

/** Hands that stay in place on the body, at some height of the spine. */
export function holding(body: Body, height: number, grip: Triple, elbow: Triple, palm?: Triple) {
  const frame = frameAt(body, height);
  const sides = (value: Triple): [Vector3, Vector3] => [
    inFrame(frame, value, 1),
    inFrame(frame, value, -1),
  ];
  const grips = sides(grip).map((point) => point.add(frame.origin)) as [Vector3, Vector3];
  return grab(body, grips, sides(elbow), palm && sides(palm));
}
export const handsOnChest = (body: Body) =>
  holding(body, 0.36, [-0.07, 0, 0.17], [0.9, -0.5, 0.5], [0, 0.2, -1]);
export const handsByEars = (body: Body) =>
  holding(body, 0.62, [0.12, 0.03, 0.03], [1, 0.1, 0.25], [-1, 0, 0]);
export const handsOnHips = (body: Body) =>
  holding(body, 0.06, [0.18, 0, 0.04], [1, 0.1, -0.5], [-1, 0, 0]);

/** A foot at a point in the room, or as close as the leg can get. Left is 1, right is -1. */
export function step(
  hips: Vector3,
  side: 1 | -1,
  { ankle, knee, toes }: Partial<LegTo> & Pick<LegTo, 'ankle'>,
): LegTo {
  const hip = hips.clone().add(v(side * BODY.hipWidth, 0, 0));
  return {
    ankle: within(hip, ankle, BODY.thigh + BODY.shin - 0.004),
    knee: knee ?? FORWARD,
    toes: toes ?? FORWARD,
  };
}

/** Standing on the toes, with the heels `angle` degrees up. `z` is where the ankle is when the foot is flat. */
export function heelsUp(angle: number, { x = 0.11, z = -0.03 } = {}): LegTo {
  const a = degToRad(angle);
  const [length, height] = [BODY.foot - 0.005, BODY.ankleHeight];
  return {
    ankle: v(
      x,
      height * Math.cos(a) + length * Math.sin(a),
      z + length * (1 - Math.cos(a)) + height * Math.sin(a),
    ),
    knee: FORWARD,
    toes: v(0, -Math.sin(a), Math.cos(a)),
  };
}

/**
 * A foot that turns on its toes. `x` and `z` are where the tip of the toes stays,
 * `turn` is where it points (positive = the person's left) and `heel` how far the heel is up.
 */
export function pivot({
  x,
  z,
  turn,
  heel = 0,
}: {
  x: number;
  z: number;
  turn: number;
  heel?: number;
}): LegTo {
  const [t, a] = [degToRad(turn), degToRad(heel)];
  const { ankle, toes } = heelsUp(heel, { x: 0, z: 0 });
  const ahead = v(Math.sin(t), 0, Math.cos(t));
  return {
    ankle: v(x, ankle.y, z).addScaledVector(ahead, ankle.z - BODY.foot + 0.005),
    knee: ahead.clone(),
    toes: ahead.multiplyScalar(Math.cos(a)).setY(toes.y),
  };
}

/** Sitting with the feet flat on the floor. */
export const sitting = (z = 0.42, x = 0.2) =>
  bothLegs({ ...stand({ x, z, toesOut: 12 }), knee: v(0.12, 1, 1) });

/** A value that moves smoothly through the given points: [moment, value]. */
export function track(p: number, ...points: [moment: number, value: number][]): number {
  const next = points.findIndex(([moment]) => moment > p);
  if (next === 0) return points[0]![1];
  if (next === -1) return points.at(-1)![1];
  const [[from, a], [to, b]] = [points[next - 1]!, points[next]!];
  return lerp(a, b, ramp(p, from, to));
}
