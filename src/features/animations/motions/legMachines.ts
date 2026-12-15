import type { Motion, Prop } from '../motion';
import { backrest, ball, bench, box, mat, moving, rods, seat } from '../props';
import { bothArms, bothLegs, middle, type Skeleton } from '../skeleton';
import {
  at,
  both,
  degToRad,
  FORWARD,
  grab,
  heelsUp,
  lerp,
  spot,
  v,
  view,
  type Body,
} from './helpers';

/** A round pad across both shins, with an arm to the machine. Side 1 = in front of the shins. */
const shinPad = (side: 1 | -1): Prop[] => {
  const middleOf = ({ legs }: Skeleton) =>
    middle(
      legs.map(({ joint, end, lowerFront }) =>
        end
          .clone()
          .lerp(joint, 0.14)
          .addScaledVector(lowerFront, side * 0.1),
      ),
    );
  return [
    rods('padding', 0.05, (body) => [
      [middleOf(body).add(v(0.22, 0, 0)), middleOf(body).add(v(-0.22, 0, 0))],
    ]),
    rods('frame', 0.02, (body) => {
      const knee = at.knees(body).setX(0.28);
      return [
        [knee, middleOf(body).setX(0.28)],
        [middleOf(body).setX(0.28), middleOf(body).setX(0.2)],
      ];
    }),
  ];
};

const high: Body = { hips: v(0, 0.66, 0), lean: -12, legs: bothLegs({}) };
/** Hands on handles next to the seat. */
const holdingOn = (body: Body) =>
  grab(body, both(0.25, body.hips.y - 0.09, 0.02), v(0.4, 0, -1), v(-0.4, -1, 0));
const highChair = () => [
  ...seat(high.hips),
  backrest(high.hips, high.lean),
  rods('rubber', 0.016, () =>
    [0.25, -0.25].map((x) => [v(x, high.hips.y - 0.11, -0.05), v(x, high.hips.y - 0.11, 0.1)]),
  ),
];

const legExtension: Motion = {
  muscles: { main: ['quads'], helping: [] },
  tempo: [1.3, 0.5, 2, 0.4],
  pose: (p) =>
    holdingOn({ ...high, legs: bothLegs({ swing: 78, out: 2, bend: lerp(94, 6, p), point: 8 }) }),
  props: () => [...highChair(), ...shinPad(1)],
  views: [
    view(
      'full',
      spot(0.75, 0.15),
      [62, 8, 3.8],
      'Straighten your knees, pause at the top, and lower slowly.',
      'מיישרים את הברכיים, עוצרים למעלה ומורידים לאט.',
    ),
    view(
      'knees',
      at.knees,
      [85, 8, 2.2],
      'Your knees are at the edge of the seat, in line with the turning point of the machine.',
      'הברכיים בקצה המושב, בקו אחד עם ציר המכונה.',
    ),
    view(
      'back',
      at.core,
      [70, 8, 2.6],
      'Back and hips stay in the seat. Hold the handles.',
      'הגב והאגן צמודים למושב. אוחזים בידיות.',
    ),
  ],
};

const lyingLegCurl: Motion = {
  muscles: { main: ['hamstrings'], helping: ['calves'] },
  tempo: [1.3, 0.4, 2, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, 0.665, -0.1),
        lean: 90,
        look: 12,
        legs: bothLegs({ bend: lerp(6, 108, p), point: 5 }),
      },
      both(0.21, 0.44, 0.52),
      v(0.8, -0.2, -0.4),
      v(-1, 0, 0),
    ),
  props: () => [
    bench({ from: -0.46, to: 0.5, height: 0.55 }),
    ...shinPad(-1),
    rods('rubber', 0.016, () => [0.21, -0.21].map((x) => [v(x, 0.5, 0.52), v(x, 0.36, 0.52)])),
    rods('frame', 0.02, () => [[v(0.21, 0.5, 0.45), v(-0.21, 0.5, 0.45)]]),
  ],
  views: [
    view(
      'full',
      spot(0.6, -0.15),
      [66, 14, 4],
      'Pull your heels towards your glutes, then lower slowly.',
      'מושכים את העקבים לכיוון הישבן ומורידים לאט.',
    ),
    view(
      'knees',
      at.knees,
      [88, 8, 2.3],
      'Knees just past the edge of the bench. The pad sits above your heels.',
      'הברכיים מעט מעבר לקצה הספסל. הכרית מעל העקבים.',
    ),
    view(
      'hips',
      at.hips,
      [105, 12, 2.4],
      "Hips stay down. Don't let them rise when you pull.",
      'האגן נשאר צמוד למטה ולא מתרומם בזמן המשיכה.',
    ),
  ],
};

const seatedLegCurl: Motion = {
  muscles: { main: ['hamstrings'], helping: ['calves'] },
  tempo: [1.3, 0.4, 2, 0.4],
  pose: (p) =>
    holdingOn({ ...high, legs: bothLegs({ swing: 78, out: 2, bend: lerp(8, 96, p), point: 5 }) }),
  props: () => [
    ...highChair(),
    ...shinPad(-1),
    box({ size: [0.42, 0.08, 0.14], at: [0, 0.775, 0.3] }),
    rods('frame', 0.02, () => [
      [v(0.21, 0.775, 0.3), v(0.3, 0.775, 0.3)],
      [v(0.3, 0.775, 0.3), v(0.3, 0.45, 0)],
      [v(0.3, 0.45, 0), v(0.05, 0.45, 0)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.75, 0.15),
      [62, 8, 3.8],
      'Pull your heels down and back, then let them up slowly.',
      'מושכים את העקבים למטה ולאחור ומחזירים לאט.',
    ),
    view(
      'knees',
      at.knees,
      [85, 8, 2.3],
      'The pad holds your thighs down. The other one is behind your ankles.',
      'הכרית העליונה מחזיקה את הירכיים. השנייה מאחורי הקרסוליים.',
    ),
    view(
      'back',
      at.core,
      [70, 8, 2.6],
      'Sit all the way back and keep your hips in the seat.',
      'יושבים עמוק לאחור והאגן נשאר במושב.',
    ),
  ],
};

const BLOCK = 0.12;
const seatedCalfRaise: Motion = {
  muscles: { main: ['calves'], helping: [] },
  tempo: [1, 0.6, 1.5, 0.3],
  pose: (p) => {
    const leg = heelsUp(lerp(-16, 36, p), { x: 0.12, z: 0.39 });
    leg.ankle.y += BLOCK;
    leg.knee = v(0.03, 1, 0.6);
    const height = lerp(0.66, 0.75, p);
    return grab(
      { hips: v(0, 0.6, 0), lean: 4, legs: bothLegs(leg) },
      both(0.12, height + 0.06, 0.36),
      v(0.7, -0.6, -0.4),
      v(0, -1, 0),
    );
  },
  props: () => {
    const overKnees = (body: Skeleton) => at.knees(body).add(v(0, 0.105, -0.03));
    return [
      ...seat(v(0, 0.6, -0.04)),
      box({ size: [0.44, BLOCK, 0.16], at: [0, BLOCK / 2, 0.6], kind: 'frame' }),
      moving(box({ size: [0.42, 0.08, 0.14], at: [0, 0, 0] }), overKnees),
      rods('frame', 0.022, (body) => {
        const pad = overKnees(body).add(v(0, 0.03, 0.05));
        return [[pad, v(0, pad.y + 0.02, 0.82)]];
      }),
      rods('frame', 0.03, () => [
        [v(0, 0.66, 0.82), v(0, 0.02, 0.82)],
        [v(0.25, 0.02, 0.82), v(-0.25, 0.02, 0.82)],
      ]),
      rods('rubber', 0.11, (body) => {
        const y = overKnees(body).y + 0.05;
        return [
          [v(0.03, y, 0.7), v(0.08, y, 0.7)],
          [v(-0.03, y, 0.7), v(-0.08, y, 0.7)],
        ];
      }),
    ];
  },
  views: [
    view(
      'full',
      spot(0.65, 0.2),
      [66, 8, 3.7],
      'Push your heels up as high as you can, then let them sink slowly.',
      'מרימים את העקבים הכי גבוה שאפשר, ואז מורידים לאט.',
    ),
    view(
      'feet',
      at.feet,
      [84, 8, 1.7],
      'Only the front of your feet is on the step, so the heels can go low.',
      'רק קדמת כף הרגל על המדרגה, כדי שהעקבים ירדו נמוך.',
    ),
    view(
      'knees',
      at.knees,
      [45, 14, 2.1],
      'The pad rests just above your knees, not on them.',
      'הכרית מונחת מעט מעל הברכיים, לא עליהן.',
    ),
  ],
};

const low: Body = { hips: v(0, 0.56, 0), lean: -14, legs: bothLegs({}) };

/** Sitting with the knees pressing pads together (side -1) or apart (side 1). */
export const thighMachine = (open: (p: number) => number, side: 1 | -1) => ({
  pose: (p: number) =>
    holdingOn({ ...low, legs: bothLegs({ swing: 74, out: open(p), bend: 74, point: 0 }) }),
  props: (): Prop[] => [
    ...seat(low.hips),
    backrest(low.hips, low.lean),
    ...([0, 1] as const).flatMap((leg) => {
      const sign = (leg === 0 ? 1 : -1) * side;
      const pad = ({ legs }: Skeleton) => {
        const { start, joint } = legs[leg];
        const thigh = joint.clone().sub(start).normalize();
        const across = v(0, 1, 0).cross(thigh).normalize();
        return start
          .clone()
          .lerp(joint, 0.84)
          .addScaledVector(across, sign * 0.115)
          .add(v(0, 0.01, 0));
      };
      return [
        rods('padding', 0.045, (body: Skeleton) => {
          const { start, joint } = body.legs[leg];
          const along = joint.clone().sub(start).setLength(0.1);
          return [[pad(body).sub(along), pad(body).add(along)]];
        }),
        rods('frame', 0.02, (body: Skeleton) => [
          [pad(body), pad(body).setY(0.3)],
          [pad(body).setY(0.3), v(0, 0.3, 0.1)],
        ]),
        rods('rubber', 0.03, ({ legs }: Skeleton) => {
          const { end, toes } = legs[leg];
          const sole = end.clone().add(v(0, -0.115, 0));
          return [
            [sole.clone().addScaledVector(toes, -0.05), sole.clone().addScaledVector(toes, 0.14)],
          ];
        }),
        rods('frame', 0.018, ({ legs }: Skeleton) => {
          const sole = legs[leg].end.clone().add(v(0, -0.12, 0));
          return [[sole, v(0, 0.14, 0.1)]];
        }),
      ];
    }),
  ],
});

const hipAdduction: Motion = {
  muscles: { main: ['adductors'], helping: [] },
  tempo: [1.3, 0.4, 2, 0.3],
  ...thighMachine((p) => lerp(40, 10, p), -1),
  views: [
    view(
      'full',
      spot(0.75, 0.1),
      [26, 14, 3.8],
      'Press your knees together, pause, and open slowly.',
      'מקרבים את הברכיים זו לזו, עוצרים ופותחים לאט.',
    ),
    view(
      'knees',
      at.knees,
      [4, 24, 2.4],
      'Push with the inside of your thighs. The pads are above the knees.',
      'דוחפים עם החלק הפנימי של הירכיים. הכריות מעל הברכיים.',
    ),
    view(
      'back',
      at.core,
      [75, 8, 2.6],
      'Sit tall against the backrest and move without swinging.',
      'יושבים זקוף מול המשענת ונעים בלי תנופה.',
    ),
  ],
};

const SHOULDERS = v(0, 0.13, -0.5);
/** Lying on the shoulders, with the hips lifted until the back is at this angle. */
export const bridge = (angle: number) => {
  const a = degToRad(angle);
  return {
    hips: SHOULDERS.clone().add(v(0, Math.sin(a), Math.cos(a)).multiplyScalar(0.455)),
    lean: -90 - angle,
  };
};
export const armsOnFloor = bothArms({
  grip: v(0.34, 0.035, 0.05),
  elbow: v(1, 0.3, 0),
  palm: v(0, -1, 0),
  fingers: FORWARD,
});

const BALL = 0.27;
const ballLegCurl: Motion = {
  muscles: { main: ['hamstrings', 'glutes'], helping: ['core', 'calves'] },
  tempo: [1.5, 0.3, 1.7, 0.5],
  pose: (p) => ({
    ...bridge(lerp(24, 36, p)),
    arms: armsOnFloor,
    legs: bothLegs({
      ankle: v(0.09, lerp(0.655, 0.635, p), lerp(0.685, 0.28, p)),
      knee: v(0.05, 1, 0.1),
      toes: v(0.05, lerp(1, 0.5, p), lerp(0.25, 1, p)),
    }),
  }),
  props: () => [
    mat({ from: -0.95, to: 0.35 }),
    ball(BALL, ({ legs }) => v(0, BALL, 0.34 + 0.5 * (legs[0].end.z - 0.28))),
  ],
  views: [
    view(
      'full',
      spot(0.35),
      [64, 12, 3.9],
      'Lift your hips, then roll the ball towards you with your heels.',
      'מרימים את האגן ומגלגלים את הכדור אליכם עם העקבים.',
    ),
    view(
      'hips',
      at.hips,
      [88, 8, 2.5],
      "Hips stay up the whole time. Don't let them drop.",
      'האגן נשאר למעלה כל הזמן ולא יורד.',
    ),
    view(
      'feet',
      at.feet,
      [50, 16, 2.3],
      'Both heels press on the ball equally.',
      'שני העקבים לוחצים על הכדור באופן שווה.',
    ),
  ],
};

export const legMachines = {
  'leg-extension': legExtension,
  'lying-leg-curl': lyingLegCurl,
  'seated-leg-curl': seatedLegCurl,
  'seated-calf-raise': seatedCalfRaise,
  'hip-adduction-machine': hipAdduction,
  'stability-ball-leg-curl': ballLegCurl,
} satisfies Record<string, Motion>;
