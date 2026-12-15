import { ramp } from '../muscles';
import { BODY, bothArms, type Arm, type Leg, type Pose } from '../skeleton';
import { degToRad, heelsUp, lerp, step, v } from './helpers';

interface Gait {
  /** How far the floor moves during one step. */
  speed: number;
  /** Where the foot lands, in front of the hips. */
  front: number;
  /** How long a foot stays on the floor, where 1 is one step. Above 1 is walking. */
  stance: number;
  /** How high the foot swings. */
  lift: number;
  hips: (time: number) => number;
  lean: number;
  arms: { swing: number; bend: number };
  /** Height of the floor, such as on a treadmill. */
  floor?: number;
}

/** One foot. `time` is 0 when it lands and 2 when it lands again. */
function foot(time: number, x: number, { speed, front, stance, lift, floor = 0 }: Gait) {
  const PUSH_OFF = 42;
  const toesUp = 14;
  if (time < stance) {
    const heel = PUSH_OFF * ramp(time, stance * 0.45, stance);
    const leg = heelsUp(heel, { x, z: front - speed * time });
    const a = degToRad(toesUp * (1 - ramp(time, 0, 0.16)));
    if (heel === 0) leg.toes = v(0, Math.sin(a), Math.cos(a));
    leg.ankle.y += floor;
    return leg;
  }
  const u = (time - stance) / (2 - stance);
  const from = heelsUp(PUSH_OFF, { x, z: front - speed * stance }).ankle;
  const a = degToRad(lerp(PUSH_OFF, -toesUp, ramp(u, 0.15, 1)));
  return {
    ankle: v(
      x,
      lerp(from.y, BODY.ankleHeight, ramp(u, 0, 1)) + lift * Math.sin(Math.PI * u ** 0.75) + floor,
      lerp(from.z, front, ramp(u, 0, 1)),
    ),
    knee: v(0, 0, 1),
    toes: v(0, -Math.sin(a), Math.cos(a)),
  };
}

/**
 * One step, in which the left leg swings forward. Use it with `alternates`, so
 * that the next step is done with the other leg.
 */
export function gait(time: number, options: Gait, arms?: [Arm, Arm]): Pose {
  const { hips: height, lean, floor = 0, arms: swinging } = options;
  const hips = v(0, height(time) + floor, 0);
  const swing = swinging.swing * Math.cos(Math.PI * time);
  const legs: [Leg, Leg] = [
    step(hips, 1, foot(1 + time, 0.085, options)),
    step(hips, -1, foot(time, -0.085, options)),
  ];
  const arm = (angle: number): Arm => ({
    ...bothArms({ swing: angle + lean, out: 5, bend: swinging.bend, palm: 90 })[0],
  });
  return {
    hips,
    lean,
    twist: -swing * 0.22,
    arms: arms ?? [arm(swing), arm(-swing)],
    legs,
  };
}
