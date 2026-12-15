import type { Motion, Prop } from '../motion';
import { betweenHands, box, floorMarks, moving, rods } from '../props';
import type { Leg, LegTo } from '../skeleton';
import { gait } from './gait';
import { at, both, grab, shoulders, spot, step, track, v, view } from './helpers';

const DECK = 0.15;
const treadmill = (speed: number): Prop[] => [
  box({ size: [0.78, 0.13, 1.75], at: [0, 0.065, -0.1], kind: 'frame' }),
  box({ size: [0.52, 0.14, 1.7], at: [0, 0.073, -0.1] }),
  floorMarks(speed / 4, (t) => -speed * t, {
    width: 0.48,
    height: DECK - 0.007,
    reach: 0.7,
  }),
  rods('frame', 0.03, () =>
    [0.36, -0.36].flatMap((x) => [
      [v(x, 0.1, 0.62), v(x, 1.22, 0.8)],
      [v(x, 1.08, 0.78), v(x, 1.08, 0.34)],
    ]),
  ),
  box({ size: [0.78, 0.26, 0.07], at: [0, 1.28, 0.8], tilt: 28 }),
];

const WALK = {
  speed: 0.58,
  front: 0.3,
  stance: 1.16,
  lift: 0.055,
  lean: 3,
  arms: { swing: 24, bend: 22 },
  hips: (t: number) => 0.872 + 0.04 * Math.sin(Math.PI * t),
  floor: DECK,
};
const treadmillWalk: Motion = {
  muscles: { main: ['quads', 'glutes', 'calves'], helping: ['hamstrings'] },
  tempo: [0.58, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => gait(t, WALK),
  props: () => treadmill(WALK.speed),
  views: [
    view(
      'full',
      spot(0.98, 0.05),
      [122, 8, 4.6],
      'Walk tall and let your arms swing naturally.',
      'הולכים זקוף ונותנים לידיים להתנדנד באופן טבעי.',
    ),
    view(
      'feet',
      spot(0.35, -0.05),
      [100, 8, 2.6],
      'Land on your heel and push off with your toes.',
      'נוחתים על העקב ודוחפים עם האצבעות.',
    ),
    view(
      'hands',
      at.chest,
      [128, 10, 2.8],
      "Don't hang on to the handles. Look ahead.",
      'לא נתלים על הידיות. מסתכלים קדימה.',
    ),
  ],
};

const RUN = {
  speed: 0.96,
  front: 0.2,
  stance: 0.62,
  lift: 0.3,
  lean: 8,
  arms: { swing: 38, bend: 88 },
  hips: (t: number) => 0.865 + 0.03 * Math.cos(2 * Math.PI * (t - 0.82)),
  floor: DECK,
};
const treadmillRun: Motion = {
  muscles: { main: ['quads', 'hamstrings', 'glutes', 'calves'], helping: ['core'] },
  tempo: [0.38, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => gait(t, RUN),
  props: () => treadmill(RUN.speed),
  views: [
    view(
      'full',
      spot(0.98, 0.05),
      [122, 8, 4.6],
      'Run with short, light steps and a tall body.',
      'רצים בצעדים קצרים וקלים עם גוף זקוף.',
    ),
    view(
      'feet',
      spot(0.4, -0.1),
      [100, 8, 2.8],
      'Your foot lands under your body, not far in front.',
      'כף הרגל נוחתת מתחת לגוף, לא רחוק לפנים.',
    ),
    view(
      'elbows',
      at.chest,
      [118, 10, 2.7],
      'Elbows bent about 90 degrees. Shoulders relaxed.',
      'המרפקים כפופים בערך ל־90 מעלות. הכתפיים רפויות.',
    ),
  ],
};

const CRANK = v(0, 0.33, 0.1);
/** A point on a pedal's circle. The right pedal is on the opposite side. */
const pedal = (time: number, side: 1 | -1) => {
  const a = 2 * Math.PI * time + (side === 1 ? 0 : Math.PI);
  return v(side * 0.12, CRANK.y + 0.165 * Math.cos(a), CRANK.z + 0.165 * Math.sin(a));
};
const BIKE_HIPS = v(0, 1, -0.2);
const exerciseBike: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'calves'] },
  tempo: [0.95, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const leg = (side: 1 | -1): Leg => {
      const under = pedal(t, side);
      // The heel drops a little at the top and rises at the bottom.
      const heel = 0.2 + 0.18 * Math.sin(2 * Math.PI * t + (side === 1 ? -1.2 : 1.9));
      return step(BIKE_HIPS, side, {
        ankle: under.clone().add(v(0, 0.1 + 0.12 * heel, -0.09)),
        knee: v(side * 0.06, 0.3, 1),
        toes: v(0, -heel, 1),
      });
    };
    return grab(
      { hips: BIKE_HIPS.clone(), lean: 36, look: 18, legs: [leg(1), leg(-1)] },
      both(0.21, 1.14, 0.47),
      v(0.5, -1, -0.2),
      v(0, -1, 0),
    );
  },
  props: () => [
    box({ size: [0.2, 0.07, 0.26], at: [0, BIKE_HIPS.y - 0.135, -0.2] }),
    rods('steel', 0.012, (_, t) => [
      [CRANK.clone().setX(0.1), pedal(t, 1).setX(0.1)],
      [CRANK.clone().setX(-0.1), pedal(t, -1).setX(-0.1)],
    ]),
    rods('steel', 0.02, () => [[CRANK.clone().setX(0.1), CRANK.clone().setX(-0.1)]]),
    rods('rubber', 0.02, (_, t) =>
      ([1, -1] as const).map((side) => [
        pedal(t, side).add(v(side * 0.04, 0, 0)),
        pedal(t, side).add(v(side * -0.02, 0, 0)),
      ]),
    ),
    rods('rubber', 0.23, () => [[v(0.025, 0.32, 0.55), v(-0.025, 0.32, 0.55)]]),
    rods('frame', 0.032, () => [
      [v(0, 0.86, -0.2), v(0, 0.33, 0.02)],
      [v(0, 0.33, 0.02), v(0, 0.06, -0.35)],
      [v(0, 0.36, 0.05), v(0, 0.76, 0.48)],
      [v(0, 1.08, 0.42), v(0, 0.06, 0.62)],
      [v(0.26, 0.04, 0.62), v(-0.26, 0.04, 0.62)],
      [v(0.26, 0.04, -0.35), v(-0.26, 0.04, -0.35)],
    ]),
    rods('rubber', 0.018, () => [
      [v(0.22, 1.1, 0.4), v(-0.22, 1.1, 0.4)],
      [v(0.21, 1.1, 0.4), v(0.21, 1.12, 0.55)],
      [v(-0.21, 1.1, 0.4), v(-0.21, 1.12, 0.55)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.85, 0.1),
      [66, 6, 4.1],
      'Pedal in a smooth circle, with a steady upper body.',
      'מדוושים במעגל חלק, עם פלג גוף עליון יציב.',
    ),
    view(
      'knees',
      at.knees,
      [88, 4, 2.7],
      'Set the seat so that your knee is still a little bent at the bottom.',
      'מכוונים את המושב כך שהברך עדיין כפופה מעט למטה.',
    ),
    view(
      'feet',
      spot(0.4, 0.1),
      [40, 10, 2.4],
      'The front of your foot is on the pedal. Knees point forward.',
      'קדמת כף הרגל על הדוושה. הברכיים פונות קדימה.',
    ),
  ],
};

/** The pedals of an elliptical move along a flat oval. */
const glide = (time: number, side: 1 | -1) => {
  const a = 2 * Math.PI * time + (side === 1 ? 0 : Math.PI);
  return v(side * 0.12, 0.25 + 0.075 * Math.cos(a), 0.24 * Math.sin(a) - 0.02);
};
const arm = (time: number, side: 1 | -1) => {
  const { z } = glide(time, side === 1 ? -1 : 1);
  return v(side * 0.25, 1.32, 0.4 + 0.55 * z);
};
const elliptical: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'shoulders', 'upperBack'] },
  tempo: [1.5, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const hips = v(0, 1.075 + 0.012 * Math.cos(4 * Math.PI * t), -0.05);
    const leg = (side: 1 | -1): Leg => {
      const under = glide(t, side);
      const heel = 0.22 * Math.max(0, -under.z / 0.24);
      return step(hips, side, {
        ankle: under.clone().add(v(0, 0.095 + 0.1 * heel, -0.05)),
        toes: v(0, -heel, 1),
      });
    };
    return grab(
      { hips, lean: 6, legs: [leg(1), leg(-1)] },
      [arm(t, 1), arm(t, -1)],
      v(0.5, -1, -0.5),
      v(-1, 0, 0),
    );
  },
  props: () => [
    rods('rubber', 0.02, (_, t) =>
      ([1, -1] as const).flatMap((side) => {
        const under = glide(t, side).add(v(0, -0.012, 0));
        return [0.05, 0, -0.05].map((x): [typeof under, typeof under] => [
          under.clone().add(v(x, 0, -0.16)),
          under.clone().add(v(x, 0, 0.14)),
        ]);
      }),
    ),
    rods('frame', 0.02, (_, t) =>
      ([1, -1] as const).flatMap((side) => {
        const under = glide(t, side).add(v(side * 0.05, -0.04, 0));
        const hand = arm(t, side);
        const pivot = v(side * 0.25, 0.85, 0.62);
        const low = pivot.clone().lerp(hand.clone().add(v(0, -0.1, 0)), -1.1);
        return [
          [under, low],
          [low, hand.clone().add(v(0, -0.1, 0))],
        ];
      }),
    ),
    rods('rubber', 0.02, (_, t) =>
      ([1, -1] as const).map((side) => [
        arm(t, side).add(v(0, -0.12, 0)),
        arm(t, side).add(v(0, 0.1, 0)),
      ]),
    ),
    rods('rubber', 0.24, () => [[v(0.05, 0.32, 0.9), v(-0.05, 0.32, 0.9)]]),
    rods('frame', 0.035, () => [
      [v(0, 0.06, 0.9), v(0, 1.35, 0.66)],
      [v(0.27, 0.85, 0.62), v(-0.27, 0.85, 0.62)],
      [v(0, 0.04, 1.05), v(0, 0.04, -0.7)],
      [v(0.28, 0.04, 1.05), v(-0.28, 0.04, 1.05)],
      [v(0.28, 0.04, -0.7), v(-0.28, 0.04, -0.7)],
    ]),
    box({ size: [0.3, 0.2, 0.05], at: [0, 1.42, 0.65], tilt: 24 }),
  ],
  views: [
    view(
      'full',
      spot(0.95, 0.15),
      [112, 6, 4.6],
      'Move your legs in a smooth oval and push and pull with your arms.',
      'מזיזים את הרגליים באליפסה חלקה ודוחפים ומושכים עם הידיים.',
    ),
    view(
      'feet',
      spot(0.35, 0),
      [92, 8, 2.6],
      'Keep your whole foot on the pedal.',
      'כל כף הרגל נשארת על המשטח.',
    ),
    view(
      'back',
      at.core,
      [100, 6, 3],
      "Stand tall. Don't lean on the handles.",
      'עומדים זקוף. לא נשענים על הידיות.',
      'straightBack',
    ),
  ],
};

const rowing: Motion = {
  muscles: {
    main: ['quads', 'upperBack', 'lats', 'glutes'],
    helping: ['biceps', 'hamstrings', 'core'],
  },
  tempo: [1.05, 0.15, 1.6, 0.1],
  // First the legs, then the body, then the arms. The way back is the other way round.
  pose: (p) => {
    const hips = v(0, 0.42, track(p, [0, 0.06], [0.68, -0.34]));
    const lean = track(p, [0, 28], [0.25, 26], [0.85, -20]);
    const shoulder = shoulders(hips, lean);
    const foot: LegTo = {
      ankle: v(0.1, 0.3, 0.485),
      knee: v(0.03, 1, 0.2),
      toes: v(0, 0.75, 0.66),
    };
    return grab(
      {
        hips,
        lean,
        legs: [
          step(hips, 1, foot),
          step(hips, -1, { ...foot, ankle: v(-0.1, 0.3, 0.485), knee: v(-0.03, 1, 0.2) }),
        ],
      },
      both(
        0.14,
        track(p, [0, 0.72], [1, 0.68]),
        shoulder.z + track(p, [0, 0.58], [0.55, 0.585], [1, 0.25]),
      ),
      v(0.6, -0.6, -1),
      v(0, -1, 0),
    );
  },
  props: () => [
    moving(box({ size: [0.3, 0.06, 0.24], at: [0, 0, 0] }), ({ spine }) =>
      v(0, 0.275, spine(0).origin.z - 0.01),
    ),
    box({ size: [0.08, 0.07, 1.75], at: [0, 0.205, -0.02], kind: 'frame' }),
    box({ size: [0.5, 0.05, 0.06], at: [0, 0.025, -0.82], kind: 'frame' }),
    box({ size: [0.06, 0.18, 0.06], at: [0, 0.11, -0.82], kind: 'frame' }),
    box({ size: [0.5, 0.05, 0.06], at: [0, 0.025, 0.95], kind: 'frame' }),
    ...[0.1, -0.1].map((x) =>
      box({ size: [0.12, 0.3, 0.025], at: [x, 0.32, 0.6], tilt: 41, kind: 'frame' }),
    ),
    rods('rubber', 0.26, () => [[v(0.08, 0.42, 0.92), v(-0.08, 0.42, 0.92)]]),
    rods('rubber', 0.005, (body) => [[v(0, 0.66, 0.78), betweenHands(body)]]),
    rods('steel', 0.014, (body) => [
      [betweenHands(body).add(v(0.24, 0, 0)), betweenHands(body).add(v(-0.24, 0, 0))],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.55, 0.12),
      [76, 10, 4.5],
      'Push with your legs, lean back a little, then pull the handle to your belly.',
      'דוחפים עם הרגליים, נשענים מעט לאחור ואז מושכים את הידית לבטן.',
    ),
    view(
      'back',
      at.core,
      [96, 8, 2.9],
      'Back stays straight in both directions.',
      'הגב נשאר ישר בשני הכיוונים.',
      'straightBack',
    ),
    view(
      'knees',
      at.knees,
      [70, 12, 2.7],
      'On the way back: arms first, then body, and only then bend your knees.',
      'בדרך חזרה: קודם הידיים, אחר כך הגוף, ורק אז מכופפים ברכיים.',
    ),
  ],
};

export const cardio = {
  'treadmill-walk': treadmillWalk,
  'treadmill-run': treadmillRun,
  'exercise-bike': exerciseBike,
  elliptical,
  'rowing-machine': rowing,
} satisfies Record<string, Motion>;
