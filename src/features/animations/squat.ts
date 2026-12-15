import { MathUtils, Vector3 } from 'three';
import { BODY } from './mannequin';
import type { Motion, MotionPose } from './motion';
import { ramp } from './muscles';

const { degToRad, lerp } = MathUtils;

/** Seconds for lowering, staying down, standing up and breathing at the top. */
const TIMING = { down: 2.4, bottom: 0.4, up: 1.5, top: 0.9 };
const SECONDS = TIMING.down + TIMING.bottom + TIMING.up + TIMING.top;

const TOES_OUT = degToRad(22);
/** The bar rests on the upper back, seen from the hips along the torso. */
const BAR = { height: 0.5, behind: 0.115 };
const GRIP = 0.33;
/** The bar stays above the middle of the foot during the whole squat. */
const MID_FOOT = 0.045;

/** How deep the squat is at a moment: 0 = standing, 1 = at the bottom. */
export function squatDepth(seconds: number): number {
  const t = seconds % SECONDS;
  const standUp = TIMING.down + TIMING.bottom;
  return t < standUp ? ramp(t, 0, TIMING.down) : 1 - ramp(t, standUp, standUp + TIMING.up);
}

export function squatPose(depth: number): MotionPose {
  const lean = lerp(degToRad(9), degToRad(40), depth);
  const hipHeight = lerp(0.925, 0.44, depth);
  const [sin, cos] = [Math.sin(lean), Math.cos(lean)];

  const bar = new Vector3(0, hipHeight + BAR.height * cos + BAR.behind * sin, MID_FOOT);
  const hips = new Vector3(0, hipHeight, MID_FOOT - BAR.height * sin + BAR.behind * cos);
  // The hands come from below and behind the bar, with straight wrists.
  const handDirection = new Vector3(0.1, cos * 0.9 + 0.2, sin * 0.9);
  const wrist = bar
    .clone()
    .setX(GRIP)
    .addScaledVector(handDirection.clone().normalize(), -0.075)
    .add(new Vector3(0, 0, -0.018));

  return {
    bar,
    hips,
    lean,
    headBack: lean * 0.65,
    ankle: new Vector3(0.175, BODY.ankleHeight, -0.015),
    toesOut: TOES_OUT,
    // The knees travel in the same direction as the toes.
    kneeDirection: new Vector3(Math.sin(TOES_OUT), 0, Math.cos(TOES_OUT)),
    wrist,
    elbowDirection: new Vector3(0.1, -cos, -sin - 0.25),
    handDirection,
  };
}

export const squat: Motion = {
  name: 'squat',
  muscles: {
    main: ['quads', 'glutes'],
    helping: ['hamstrings', 'adductors', 'lowerBack', 'core'],
  },
  seconds: SECONDS,
  poseAt: (seconds) => squatPose(squatDepth(seconds)),
  views: [
    {
      id: 'full',
      camera: () => ({ around: 38, above: 8, distance: 3.75, target: new Vector3(0, 0.83, 0) }),
    },
    {
      id: 'knees',
      guide: 'kneesOverToes',
      camera: ({ hips }) => ({
        around: 12,
        above: 8,
        distance: 2.15,
        target: new Vector3(0, 0.25 + hips.y * 0.25, 0.05),
      }),
    },
    {
      id: 'back',
      guide: 'straightBack',
      camera: ({ hips, bar }) => ({
        around: 138,
        above: 10,
        distance: 2.3,
        target: hips.clone().lerp(bar, 0.5),
      }),
    },
    {
      id: 'feet',
      camera: () => ({ around: 62, above: 9, distance: 1.45, target: new Vector3(0, 0.17, 0.05) }),
    },
  ],
};
