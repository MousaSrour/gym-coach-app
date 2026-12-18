// Exercises on a stability ball, added with the ACE list as a guide.
import type { Motion } from '../motion';
import { ball, betweenHands, mat } from '../props';
import { BODY, bothLegs, middle, type LegTo, type Pose, type Skeleton } from '../skeleton';
import { abs } from './abs';
import {
  at,
  both,
  degToRad,
  FORWARD,
  frameAt,
  grab,
  lerp,
  LYING,
  plank,
  spot,
  track,
  v,
  view,
  type Body,
} from './helpers';
import { legMachines } from './legMachines';

const DOWN = v(0, -1, 0);
/** A straight leg, with the knee not quite locked. */
const LEG = BODY.thigh + BODY.shin - 0.008;

const reverseHyper: Motion = {
  muscles: { main: ['glutes', 'lowerBack'], helping: ['hamstrings', 'core'] },
  tempo: [1.4, 0.6, 1.7, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, 0.775, -0.14),
        lean: 112,
        look: 10,
        legs: bothLegs({ swing: lerp(66, 16, p), bend: 4, point: lerp(0, 35, p) }),
      },
      both(0.27, 0.032, 0.4),
      v(1, 0, 0.1),
      DOWN,
    ),
  props: () => [ball(0.29, () => v(0, 0.29, 0))],
  views: [
    view(
      'full',
      spot(0.5, -0.2),
      [72, 10, 4.1],
      'Belly on the ball, hands on the floor. Lift both legs until they are in line with your body.',
      'הבטן על הכדור והידיים על הרצפה. מרימים את שתי הרגליים עד קו ישר עם הגוף.',
    ),
    view(
      'hips',
      at.hips,
      [95, 8, 2.8],
      "Squeeze your glutes. Don't swing the legs higher than your body.",
      'מכווצים את הישבן. לא מניפים את הרגליים מעל גובה הגוף.',
    ),
  ],
};

/** A plank with straight arms on a ball. The hands and the ball can be moved a little. */
function handsOnBall(x = 0, z = 0): Pose & { legs: [LegTo, LegTo] } {
  const { hips, lean, leg } = plank(40, -0.72);
  const hand = (side: 1 | -1) => ({
    grip: v(side * 0.235 + x, 0.55, 0.5 + z),
    elbow: v(side * 0.9, 0.2, -0.8),
    palm: v(side * -0.75, -0.65, 0),
    fingers: v(side * 0.25, -0.3, 1),
  });
  const foot = (side: 1 | -1) => ({
    ...(leg as LegTo),
    ankle: (leg as LegTo).ankle.clone().setX(side * 0.1),
  });
  return { hips, lean, look: 8, arms: [hand(1), hand(-1)], legs: [foot(1), foot(-1)] };
}
const ballUnderHands = () =>
  ball(0.32, (body) => {
    const { x, z } = betweenHands(body);
    return v(x, 0.32, z + 0.02);
  });

const shoulderStabilization: Motion = {
  muscles: { main: ['shoulders', 'core'], helping: ['upperBack', 'triceps'] },
  tempo: [2.6, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const a = 2 * Math.PI * t;
    return handsOnBall(0.055 * Math.sin(a), 0.045 * Math.cos(a));
  },
  props: () => [ballUnderHands()],
  views: [
    view(
      'full',
      spot(0.55, -0.05),
      [55, 12, 4],
      'Straight arms on the ball. Roll it in small circles while your body stays straight.',
      'ידיים ישרות על הכדור. מגלגלים אותו במעגלים קטנים והגוף נשאר ישר.',
    ),
    view(
      'shoulders',
      at.chest,
      [35, 16, 2.5],
      'The movement comes from your shoulders. Keep it small.',
      'התנועה מגיעה מהכתפיים. שומרים עליה קטנה.',
    ),
  ],
};

const singleLegCurl: Motion = {
  ...legMachines['stability-ball-leg-curl'],
  pose: (p) => {
    const pose = legMachines['stability-ball-leg-curl'].pose(p);
    return { ...pose, legs: [pose.legs[0], { swing: 62, bend: 12, point: 10 }] };
  },
  views: [
    view(
      'full',
      spot(0.4),
      [64, 12, 4],
      'One heel on the ball, hips up. Roll the ball in with one leg and back slowly.',
      'עקב אחד על הכדור והאגן למעלה. מגלגלים את הכדור ברגל אחת וחוזרים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [88, 8, 2.6],
      'Hips stay high and level. Switch legs after the set.',
      'האגן נשאר גבוה ומאוזן. מחליפים רגל אחרי הסט.',
    ),
  ],
};

/** Small letters that the arms write with the ball: a lying figure of eight. */
const letters = (t: number) => ({
  x: 0.065 * Math.sin(2 * Math.PI * t),
  z: 0.045 * Math.sin(4 * Math.PI * t),
});
const writing = (x: number, z: number, grip: [x: number, y: number, z: number]): Pose['arms'] => {
  const arm = (side: 1 | -1) => ({
    grip: v(side * grip[0] + x, grip[1], grip[2] + z),
    elbow: v(side * 0.7, -1, 0),
    palm: v(side * -0.4, -1, 0),
  });
  return [arm(1), arm(-1)];
};

const kneelingLetters: Motion = {
  muscles: { main: ['core'], helping: ['shoulders', 'obliques'] },
  tempo: [3.6, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const { x, z } = letters(t);
    return {
      ...abs['stability-ball-rollout'].pose(0.4),
      arms: writing(x, z, [0.09, 0.615, 0.45]),
    };
  },
  props: () => [
    mat({ from: -1.05, to: 0.05 }),
    ball(0.3, (body) => {
      const { x, z } = betweenHands(body);
      return v(x, 0.3, z + 0.02);
    }),
  ],
  views: [
    view(
      'full',
      spot(0.5, -0.05),
      [55, 12, 3.9],
      'Kneel with your forearms on the ball and write letters with small movements.',
      'כורעים עם האמות על הכדור וכותבים איתו אותיות בתנועות קטנות.',
    ),
    view(
      'back',
      at.core,
      [92, 6, 2.8],
      'Your back stays straight. Only the arms move.',
      'הגב נשאר ישר. רק הידיים זזות.',
      'straightBack',
    ),
  ],
};

const proneLetters: Motion = {
  muscles: { main: ['core', 'shoulders'], helping: ['obliques', 'glutes'] },
  tempo: [3.6, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const { x, z } = letters(t);
    const { hips, lean, leg } = plank(32, -0.8);
    return {
      hips,
      lean,
      look: 4,
      arms: writing(x, z, [0.09, 0.625, 0.58]),
      legs: bothLegs({ ...(leg as LegTo), ankle: (leg as LegTo).ankle.clone().setX(0.12) }),
    };
  },
  props: () => [
    ball(0.3, (body) => {
      const { x, z } = betweenHands(body);
      return v(x, 0.3, z - 0.12);
    }),
  ],
  views: [
    view(
      'full',
      spot(0.5, -0.1),
      [55, 12, 4],
      'Hold a plank with your forearms on the ball and write small letters with it.',
      'מחזיקים פלאנק עם האמות על הכדור וכותבים איתו אותיות קטנות.',
    ),
    view(
      'back',
      spot(0.5, -0.15),
      [90, 4, 4],
      "One straight line. Don't let your hips sink.",
      'קו ישר אחד. לא נותנים לאגן לשקוע.',
      'straightBody',
    ),
  ],
};

const proneRunner: Motion = {
  muscles: { main: ['core', 'shoulders'], helping: ['quads', 'triceps'] },
  tempo: [0.8, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const p = track(t, [0.05, 0], [0.95, 1]);
    const body = handsOnBall(0, 0.02);
    const foot = (near: number, side: 1 | -1): LegTo => ({
      ankle: v(
        side * 0.1,
        lerp(0.195, 0.3, near) + 0.07 * Math.sin(Math.PI * near),
        lerp(-0.72, -0.27, near),
      ),
      knee: v(0, lerp(-1, -0.3, near), 1.2 * near),
      toes: v(0, -0.94, 0.34),
    });
    return { ...body, legs: [foot(p, 1), foot(1 - p, -1)] };
  },
  props: () => [ballUnderHands()],
  views: [
    view(
      'full',
      spot(0.55, -0.05),
      [66, 10, 4],
      'Hands on the ball. Pull one knee in, then the other, as if running.',
      'ידיים על הכדור. מקרבים ברך אחת ואז את השנייה, כמו בריצה.',
    ),
    view(
      'core',
      at.core,
      [92, 6, 2.9],
      "Keep the ball still. Hips don't bounce.",
      'הכדור נשאר במקום. האגן לא קופץ.',
    ),
  ],
};

const pike: Motion = {
  muscles: { main: ['core'], helping: ['shoulders', 'hamstrings', 'quads'] },
  tempo: [1.8, 0.4, 2, 0.5],
  pose: (p) => {
    const start = plank(-2, -0.85, 0.665);
    const a = degToRad(lerp(start.lean, 150, p));
    const along = (angle: number) =>
      v(0, Math.cos(angle), Math.sin(angle)).multiplyScalar(BODY.shoulderHeight);
    // The shoulders stay above the hands while the hips go up.
    const hips = start.hips
      .clone()
      .add(along(degToRad(start.lean)))
      .sub(along(a));
    const ankleY = 0.665;
    const back = Math.sqrt(LEG ** 2 - (hips.y - ankleY) ** 2);
    return grab(
      {
        hips,
        lean: lerp(start.lean, 150, p),
        look: lerp(8, -6, p),
        legs: bothLegs({
          ankle: v(0.09, ankleY, hips.z - back),
          knee: v(0, -1, 0.5 * p),
          toes: v(0, lerp(-0.1, -0.75, p), lerp(-1, -0.5, p)),
        }),
      },
      both(0.21, 0.032, 0.46),
      v(0.5, 0, -1),
      DOWN,
    );
  },
  props: () => [
    mat({ from: -0.2, to: 0.9 }),
    ball(0.3, ({ legs }) => v(0, 0.3, -0.3 + 0.62 * (legs[0].end.z + 0.2))),
  ],
  views: [
    view(
      'full',
      spot(0.6, -0.1),
      [66, 10, 4.4],
      'Shins on the ball. Lift your hips high with straight legs, then roll back slowly.',
      'השוקיים על הכדור. מרימים את האגן גבוה ברגליים ישרות וחוזרים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [90, 6, 3.8],
      'Pull with your belly. Arms stay straight.',
      'מושכים בכוח הבטן. הידיים נשארות ישרות.',
    ),
  ],
};

// The walkout: the body travels forward and the ball rolls half as far.
const TRAVEL = 1.1;
const PACE = TRAVEL / 3;
const WALK_FROM = -0.5;
const WALK_BALL = 0.26;
/** Where a hand is, compared with the shoulders that have moved this far. */
function handStep(moved: number, phase: number) {
  const u = moved / PACE + phase;
  const whole = Math.floor(u + 1e-9);
  const swing = track(u - whole, [0.5, 0], [1, 1]);
  return { ahead: (whole + swing - u + 0.25) * PACE, lift: 0.07 * Math.sin(Math.PI * swing) };
}
const walkout: Motion = {
  muscles: { main: ['core', 'shoulders'], helping: ['chest', 'triceps', 'glutes'] },
  tempo: [7, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const p =
      t < 0.5
        ? Math.min(1, Math.max(0, (t - 0.03) / 0.42))
        : Math.min(1, Math.max(0, (0.97 - t) / 0.42));
    const hips = v(0, lerp(0.64, 0.6, p), WALK_FROM + TRAVEL * p);
    const shoulderY = 0.55;
    const lean = 90 + (Math.asin((hips.y - shoulderY) / BODY.shoulderHeight) * 180) / Math.PI;
    const hand = (side: 1 | -1) => {
      const { ahead, lift } = handStep(TRAVEL * p, side === 1 ? 0 : 0.5);
      return {
        grip: v(side * 0.21, 0.032 + lift, hips.z + BODY.shoulderHeight + 0.06 + ahead),
        elbow: v(side * 0.6, 0.1, -1),
        palm: DOWN,
        fingers: FORWARD,
      };
    };
    return {
      hips,
      lean,
      look: 10,
      arms: [hand(1), hand(-1)],
      legs: bothLegs({ swing: lean - 90 + 1, bend: 2, point: 70 }),
    };
  },
  props: () => [
    ball(WALK_BALL, ({ pose: { hips } }) =>
      v(0, WALK_BALL, WALK_FROM + 0.04 + (hips.z - WALK_FROM) / 2),
    ),
  ],
  views: [
    view(
      'full',
      spot(0.4, 0),
      [72, 12, 5],
      'Walk forward on your hands until the ball is under your shins, then walk back.',
      'הולכים קדימה על הידיים עד שהכדור מתחת לשוקיים, וחוזרים לאחור.',
    ),
    view(
      'core',
      at.core,
      [88, 8, 3.4],
      'Body straight and belly tight. Go only as far as you can stay straight.',
      'הגוף ישר והבטן אסופה. מתקדמים רק כל עוד נשארים ישרים.',
    ),
  ],
};

const PASS_BALL = 0.22;
/** Between the ankles, a little towards the knees and in front of the shins. */
const betweenFeet = ({ legs }: Skeleton) => {
  const [left, right] = legs;
  const shin = left.end.clone().sub(left.joint).normalize().setX(0);
  const front = left.lowerFront.clone().setX(0);
  return middle([left.end, right.end])
    .setX(0)
    .addScaledVector(shin, -0.142)
    .addScaledVector(front, 0.165);
};
const inFrontOfHands = (body: Skeleton) =>
  betweenHands(body).addScaledVector(body.arms[0].hand.clone().setX(0).normalize(), 0.06);
const ballPass: Motion = {
  muscles: { main: ['core'], helping: ['quads', 'adductors', 'shoulders'] },
  tempo: [8, 0, 0, 0],
  isCycle: true,
  // Up with the ball in the hands, down with it between the feet, and the other way round.
  pose: (t) => {
    const p = track(
      t,
      ...([
        [0.03, 0],
        [0.2, 1],
        [0.28, 1],
        [0.46, 0],
        [0.53, 0],
        [0.7, 1],
        [0.78, 1],
        [0.96, 0],
      ] as [number, number][]),
    );
    const body: Body = {
      hips: v(0, LYING, 0),
      lean: lerp(-90, -42, p),
      look: -8 * p,
      legs: bothLegs({ swing: lerp(10, 110, p), out: 7, bend: 4, point: 15 }),
    };
    const { y, z } = frameAt(body, BODY.shoulderHeight).origin;
    // The arms go over the face in a wide circle.
    const a = degToRad(lerp(164, 37, p));
    const length = lerp(0.545, 0.58, p);
    return grab(
      body,
      both(0.21, y + length * Math.sin(a), z + length * Math.cos(a)),
      v(1, -0.2, 0),
      v(-1, 0, 0),
    );
  },
  props: () => [
    mat({ from: -1, to: 0.95 }),
    ball(PASS_BALL, (body, t) => {
      const byFeet = track(t, [0.21, 0], [0.27, 1], [0.71, 1], [0.77, 0]);
      return inFrontOfHands(body).lerp(betweenFeet(body), byFeet);
    }),
  ],
  views: [
    view(
      'full',
      spot(0.45, -0.05),
      [66, 12, 4.4],
      'Lift your arms and legs together and pass the ball from your hands to your feet. Next time, pass it back.',
      'מרימים יחד ידיים ורגליים ומעבירים את הכדור מהידיים לרגליים. בפעם הבאה מחזירים אותו.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 3.7],
      'Lower slowly. Keep your lower back on the floor.',
      'מורידים לאט. הגב התחתון נשאר על הרצפה.',
    ),
  ],
};

export const stabilityBall = {
  'stability-ball-reverse-hyper': reverseHyper,
  'stability-ball-shoulder-stabilization': shoulderStabilization,
  'stability-ball-single-leg-curl': singleLegCurl,
  'stability-ball-kneeling-abc': kneelingLetters,
  'stability-ball-prone-abc': proneLetters,
  'stability-ball-prone-runner': proneRunner,
  'stability-ball-pike': pike,
  'stability-ball-walkout': walkout,
  'stability-ball-pass': ballPass,
} satisfies Record<string, Motion>;
