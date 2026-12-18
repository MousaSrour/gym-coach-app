// The first batch of animations for the exercises added with the ACE list as a guide.
import type { Motion } from '../motion';
import type { WorkedMuscles } from '../muscles';
import { ball, barbell, bench, box, crossBench, dumbbells, mat } from '../props';
import { BODY, bothArms, bothLegs, type Leg, type LegTo, type Pose } from '../skeleton';
import { armsOnFloor, bridge } from './legMachines';
import {
  at,
  both,
  degToRad,
  FORWARD,
  grab,
  handsOnHips,
  heelsUp,
  holding,
  lerp,
  LYING,
  pin,
  plank,
  sitting,
  spot,
  stand,
  STANDING,
  track,
  v,
  view,
  type Body,
} from './helpers';
import { squats } from './squats';

const DOWN = v(0, -1, 0);
const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };
/** Feet flat on the floor with bent knees, lying on the back. */
const kneesUp = bothLegs({ ...stand({ x: 0.12, z: 0.45 }), knee: v(0.02, 1, 0.1) });
const lunging: WorkedMuscles = {
  main: ['quads', 'glutes'],
  helping: ['hamstrings', 'adductors', 'core'],
};

// Lower body -----------------------------------------------------------------

/** The left foot steps forward into a lunge and back again. */
export const forwardLungePose = (p: number): Body => {
  const lift = 0.06 * Math.sin(Math.PI * Math.min(1, p * 1.6));
  const reach = track(p, [0, 0], [0.6, 1]);
  const heel = track(p, [0.15, 0], [0.8, 1]);
  return {
    hips: v(0, track(p, [0, STANDING], [0.3, 0.86], [1, 0.52]), lerp(-0.02, 0.36, p)),
    lean: 8 * p,
    look: 5 * p,
    legs: [
      {
        ankle: v(0.1, BODY.ankleHeight + lift, lerp(0, 0.72, reach)),
        knee: v(0, 0.2, 1),
        toes: FORWARD,
      },
      { ...heelsUp(58 * heel, { x: -0.1, z: 0 }), knee: v(0, -0.9 * heel, 1 - 0.6 * heel) },
    ],
  };
};
const lungeViews = (en: string, he: string) =>
  [
    view('full', spot(0.83, 0.15), [55, 8, 3.9], en, he),
    view(
      'knees',
      at.knees,
      [82, 6, 2.2],
      'The front knee stays above the foot. The back knee comes close to the floor.',
      'הברך הקדמית נשארת מעל כף הרגל. הברך האחורית מתקרבת לרצפה.',
    ),
    view(
      'back',
      at.core,
      [100, 8, 2.3],
      'Keep your body tall, leaning forward only a little.',
      'הגוף זקוף, עם הטיה קלה בלבד קדימה.',
      'straightBack',
    ),
  ] as const;

const forwardLunge: Motion = {
  muscles: lunging,
  tempo: [1.5, 0.3, 1.4, 0.5],
  alternates: true,
  pose: (p) => ({ ...forwardLungePose(p), arms: bothArms({ swing: 4, out: 6, bend: 30 }) }),
  props: () => [],
  views: lungeViews(
    'Step forward and lower down. Push through the front foot to step back.',
    'צעד קדימה וירידה למטה. דוחפים מהרגל הקדמית וחוזרים לאחור.',
  ),
};

const dumbbellForwardLunge: Motion = {
  ...forwardLunge,
  pose: (p) => ({ ...forwardLungePose(p), arms: bothArms({ swing: 3, out: 6, bend: 5 }) }),
  props: () => [dumbbells()],
  views: lungeViews(
    'Hold the dumbbells at your sides, step forward and lower down.',
    'מחזיקים משקולות לצדי הגוף, צועדים קדימה ויורדים.',
  ),
};

const dumbbellFrontSquat: Motion = {
  ...squats['front-squat'],
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.88),
      [40, 8, 4],
      'Rest the dumbbells on your shoulders. Sit down and stand up tall.',
      'המשקולות מונחות על הכתפיים. יורדים לישיבה ועולים זקוף.',
    ),
    view(
      'elbows',
      at.chest,
      [35, 8, 2.5],
      'Elbows stay high and point forward.',
      'המרפקים גבוהים ומצביעים קדימה.',
    ),
    view(
      'knees',
      at.knees,
      [18, 8, 2.4],
      'Knees go in the direction of your toes.',
      'הברכיים זזות בכיוון האצבעות.',
      'kneesOverToes',
    ),
  ],
};

const barbellCalfRaise: Motion = {
  muscles: { main: ['calves'], helping: ['core'] },
  tempo: [1, 0.6, 1.4, 0.3],
  pose: (p) => {
    const leg = heelsUp(lerp(0, 42, p), { x: 0.13 });
    return holding(
      { hips: v(0, leg.ankle.y + 0.846, lerp(-0.03, 0.04, p)), lean: 0, legs: bothLegs(leg) },
      0.5,
      [0.33, 0.02, -0.115],
      [0.1, -1, -0.25],
      [0, 0, 1],
    );
  },
  props: () => [barbell()],
  views: [
    view(
      'full',
      spot(0.95),
      [50, 6, 4],
      'With the bar on your upper back, rise onto your toes and lower slowly.',
      'המוט על הגב העליון. עולים על קצות האצבעות ויורדים לאט.',
    ),
    view(
      'feet',
      at.feet,
      [78, 8, 1.5],
      'Push straight up over your big toes.',
      'דוחפים ישר למעלה דרך הבהונות.',
    ),
    view(
      'back',
      at.core,
      [120, 8, 2.5],
      'Stand tall and keep your belly tight.',
      'עומדים זקוף עם בטן אסופה.',
      'straightBack',
    ),
  ],
};

const singleLegSquat: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['adductors', 'core', 'calves'] },
  tempo: [1.8, 0.3, 1.4, 0.5],
  pose: (p) => ({
    hips: v(0, lerp(0.91, 0.66, p), lerp(-0.03, -0.2, p)),
    lean: lerp(3, 30, p),
    look: 12 * p,
    arms: bothArms({ swing: lerp(20, 85, p), out: 6, bend: 10, palm: 120 }),
    legs: [
      { ...stand({ x: 0.07, z: 0, toesOut: 4 }), knee: v(0.1, 0.1, 1) },
      {
        ankle: v(-0.1, lerp(0.3, 0.24, p), lerp(0.3, 0.45, p)),
        knee: v(0, 0.3, 1),
        toes: v(0, 0.3, 1),
      },
    ],
  }),
  props: () => [],
  views: [
    view(
      'full',
      spot(0.8),
      [50, 8, 3.9],
      'Stand on one leg and lower down slowly, then stand up. Switch legs after the set.',
      'עומדים על רגל אחת, יורדים לאט ועולים חזרה. מחליפים רגל אחרי הסט.',
    ),
    view(
      'knees',
      at.knees,
      [10, 8, 2.2],
      "The knee points the same way as your toes. Don't let it fall in.",
      'הברך בכיוון האצבעות. לא נותנים לה לקרוס פנימה.',
      'kneesOverToes',
    ),
    view(
      'hips',
      at.hips,
      [100, 6, 2.4],
      'Hips go back a little, as if sitting down.',
      'האגן יוצא מעט לאחור, כמו בהתיישבות.',
    ),
  ],
};

/** Crouching, jumping and landing, as a circle. `arms` gives the arm swing at each moment. */
function jump(
  t: number,
  { height = 0.26, arms }: { height?: number; arms: (t: number) => Pose['arms'] },
) {
  const down = track(t, [0, 0], [0.24, 1], [0.46, 0], [0.7, 0], [0.82, 0.62], [1, 0]);
  const air = t > 0.46 && t < 0.72 ? (t - 0.46) / 0.26 : 0;
  const rise = 4 * height * air * (1 - air);
  const heel = track(t, [0.34, 0], [0.46, 48], [0.72, 40], [0.78, 0]);
  const body = squatBody(down);
  const leg = heelsUp(heel, { x: 0.15, z: 0 });
  leg.ankle.y += rise;
  leg.knee = v(0.25, 0.1, 1);
  return {
    pose: {
      ...body,
      hips: body.hips.add(v(0, rise + 0.075 * (heel / 48) * (1 - down), 0)),
      arms: arms(t),
      legs: bothLegs(leg),
    } satisfies Pose,
    air,
  };
}
const squatBody = (p: number): Body => ({
  hips: v(0, lerp(0.915, 0.55, p), lerp(-0.03, -0.3, p)),
  lean: lerp(2, 36, p),
  look: 8 * p,
  legs: bothLegs(stand()),
});

const jumpAndReach: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['calves', 'shoulders', 'core'] },
  tempo: [3, 0, 0, 0],
  isCycle: true,
  pose: (t) =>
    jump(t, {
      height: 0.3,
      arms: (t) =>
        bothArms({
          swing: track(t, [0, 0], [0.24, -28], [0.6, 160], [0.7, 150], [1, 0]),
          out: 8,
          bend: 12,
          palm: 90,
        }),
    }).pose,
  props: () => [],
  views: [
    view(
      'full',
      spot(1.05),
      [45, 5, 4.6],
      'Swing your arms back, then jump and reach as high as you can.',
      'מניפים ידיים לאחור, קופצים ושולחים אותן גבוה ככל האפשר.',
    ),
    view(
      'feet',
      spot(0.3),
      [60, 8, 2.6],
      'Land softly on the front of your feet, with bent knees.',
      'נוחתים ברכות על קדמת כף הרגל, עם ברכיים כפופות.',
    ),
  ],
};

const tuckJump: Motion = {
  muscles: { main: ['quads', 'glutes', 'core'], helping: ['calves', 'hamstrings'] },
  tempo: [2.2, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const { pose, air } = jump(t, {
      height: 0.34,
      arms: (t) =>
        bothArms({
          swing: track(t, [0, 0], [0.28, -25], [0.56, 60], [0.74, 50], [0.9, 10], [1, 0]),
          out: 10,
          bend: track(t, [0.34, 20], [0.58, 60], [0.76, 30], [0.9, 20]),
          palm: 90,
        }),
    });
    // The knees come up towards the chest at the top of the jump.
    const tuck = Math.sin(Math.PI * air) ** 2;
    const legs = pose.legs.map((leg) => {
      const to = leg as LegTo;
      return {
        ...to,
        ankle: to.ankle.clone().add(v(0, 0.26 * tuck, 0.08 * tuck)),
        knee: v(0.2, 0.9 * tuck, 1),
      };
    }) as [Leg, Leg];
    return { ...pose, lean: pose.lean + 10 * tuck, legs };
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(1.1),
      [55, 5, 4.8],
      'Jump up and pull your knees towards your chest. Land softly.',
      'קופצים למעלה ומושכים את הברכיים לחזה. נוחתים ברכות.',
    ),
    view(
      'knees',
      spot(0.7),
      [88, 5, 3.2],
      'Bring the knees up, not the chest down.',
      'מעלים את הברכיים, לא מורידים את החזה.',
    ),
  ],
};

/** A long step with the left foot in front (1) or the right one (-1). */
function splitStance(side: number, depth: number, lift: number): Pose['legs'] {
  const foot = (x: number, front: boolean) => {
    const z = front ? 0.3 : -0.32;
    const leg = front ? stand({ x, z, toesOut: 2 }) : heelsUp(lerp(35, 60, depth), { x, z });
    return { ...leg, ankle: leg.ankle.clone().add(v(0, lift, 0)), knee: v(0, -0.15, 1) };
  };
  return [foot(0.1, side > 0), foot(-0.1, side < 0)];
}

const splitSquatJump: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'calves', 'core'] },
  tempo: [1.5, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    // Down in the lunge, jump, switch legs in the air and land in the other lunge.
    const air = t > 0.35 && t < 0.75 ? (t - 0.35) / 0.4 : 0;
    const rise = 4 * 0.22 * air * (1 - air);
    const depth = track(t, [0, 1], [0.3, 0.55], [0.35, 0.3], [0.75, 0.3], [1, 1]);
    const switched = track(t, [0.45, 0], [0.65, 1]);
    const [a, b] = splitStance(1, depth, rise);
    const [c, d] = splitStance(-1, depth, rise);
    const mix = (from: LegTo, to: LegTo): LegTo => ({
      ankle: from.ankle.clone().lerp(to.ankle, switched),
      knee: from.knee.clone().lerp(to.knee, switched),
      toes: from.toes.clone().lerp(to.toes, switched).normalize(),
    });
    const legs: Pose['legs'] = [mix(a as LegTo, c as LegTo), mix(b as LegTo, d as LegTo)];
    return {
      hips: v(0, lerp(0.84, 0.53, depth) + rise, -0.01),
      lean: 6,
      look: 4,
      arms: [
        { swing: lerp(-30, 40, switched), out: 6, bend: 60 },
        { swing: lerp(40, -30, switched), out: 6, bend: 60 },
      ],
      legs,
    };
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.85),
      [65, 8, 4],
      'From a lunge, jump up, switch legs in the air and land in a lunge.',
      'ממכרע קופצים למעלה, מחליפים רגליים באוויר ונוחתים במכרע.',
    ),
    view(
      'knees',
      at.knees,
      [88, 6, 2.6],
      'Land softly and lower straight down.',
      'נוחתים ברכות ויורדים ישר למטה.',
    ),
  ],
};

// Glutes and hips --------------------------------------------------------------

const glutes: WorkedMuscles = { main: ['glutes'], helping: ['hamstrings', 'core'] };
const bridgeBody = (p: number, legs: Pose['legs'], lean = lerp(-90, -117, p)): Body => ({
  hips: v(0, 0, 0),
  lean,
  curl: 8 * p,
  look: -19 * p,
  legs,
});

const barbellGluteBridge: Motion = {
  muscles: { main: ['glutes'], helping: ['hamstrings', 'core'] },
  tempo: [1.3, 0.7, 1.7, 0.4],
  pose: (p) => {
    const body = bridgeBody(p, kneesUp);
    const placed = pin({ ...body, arms: [{}, {}] }, 0.5, v(0, LYING + 0.02, -0.5));
    const a = degToRad(body.lean);
    const bar = placed.hips.clone().add(v(0, -Math.sin(a), Math.cos(a)).multiplyScalar(0.14));
    return {
      ...placed,
      arms: bothArms({ grip: bar.setX(0.31), elbow: v(1, 0.1, -0.3), palm: v(0, -1, 0.4) }),
    };
  },
  props: () => [mat({ from: -0.95, to: 0.8 }), barbell({ plates: 0.2 })],
  views: [
    view(
      'full',
      spot(0.3, -0.1),
      [62, 14, 3.2],
      'With the bar on your hips, lift them until your body is in one line.',
      'המוט על האגן. מרימים את האגן עד שהגוף בקו ישר.',
    ),
    view(
      'hips',
      at.hips,
      [90, 4, 1.9],
      'Squeeze your glutes at the top and hold for a moment.',
      'מכווצים את הישבן למעלה ומחזיקים לרגע.',
    ),
  ],
};

const elevatedGluteBridge: Motion = {
  muscles: glutes,
  tempo: [1.3, 0.7, 1.7, 0.4],
  pose: (p) =>
    pin(
      {
        ...bridgeBody(
          p,
          bothLegs({ ...stand({ x: 0.12, z: 0.5 }), knee: v(0.02, 1, 0.3) }).map((leg) => ({
            ...(leg as LegTo),
            ankle: (leg as LegTo).ankle.clone().add(v(0, 0.43, 0)),
          })) as Pose['legs'],
          lerp(-90, -108, p),
        ),
        arms: bothArms({ swing: lerp(-8, -22, p), out: 16, bend: 4, palm: 180 }),
      },
      0.5,
      v(0, LYING, -0.5),
    ),
  props: () => [mat({ from: -0.95, to: 0.2 }), ...crossBench(0.72)],
  views: [
    view(
      'full',
      spot(0.35, 0),
      [66, 14, 3.2],
      'Feet on the bench. Lift your hips until shoulders, hips and knees are in line.',
      'כפות הרגליים על הספסל. מרימים את האגן לקו ישר עם הכתפיים והברכיים.',
    ),
    view(
      'hips',
      at.hips,
      [90, 4, 2],
      'Squeeze your glutes at the top. Keep your lower back neutral.',
      'מכווצים את הישבן למעלה. הגב התחתון לא מוקשת.',
    ),
  ],
};

const BALL = 0.27;
const ballGluteBridge: Motion = {
  muscles: { main: ['glutes', 'hamstrings'], helping: ['core'] },
  tempo: [1.4, 0.6, 1.6, 0.5],
  pose: (p) => ({
    ...bridge(lerp(4, 30, p)),
    arms: armsOnFloor,
    legs: bothLegs({
      ankle: v(0.09, 0.58, 0.62),
      knee: v(0.05, 1, 0.1),
      toes: v(0.05, 1, 0.25),
    }),
  }),
  props: () => [mat({ from: -0.95, to: 0.35 }), ball(BALL, () => v(0, BALL, 0.66))],
  views: [
    view(
      'full',
      spot(0.35, 0.1),
      [66, 14, 3.4],
      'Heels on the ball. Lift your hips into a straight line, then lower slowly.',
      'העקבים על הכדור. מרימים את האגן לקו ישר ומורידים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [90, 4, 2],
      "Keep the ball still. Don't let it roll away.",
      'הכדור נשאר במקום. לא נותנים לו להתגלגל.',
    ),
  ],
};

/** On hands and knees. */
const HIPS_ON_FOURS = v(0, 0.48, -0.25);
const handOnFloor = (x: number) => ({
  grip: v(x, 0.032, 0.2),
  elbow: v(0, 0, -1),
  palm: DOWN,
  fingers: FORWARD,
});
/** A bent left leg on all fours, turned `out` degrees to the side and `back` degrees up behind. */
function bentLeg(out: number, back: number): LegTo {
  const hip = HIPS_ON_FOURS.clone().add(v(0.095, 0, 0));
  const [o, b] = [degToRad(out), degToRad(back)];
  const thigh = v(Math.sin(o), -Math.cos(o) * Math.cos(b), -Math.cos(o) * Math.sin(b));
  const shin = v(0, Math.sin(b), -Math.cos(b));
  const knee = hip.clone().addScaledVector(thigh, BODY.thigh);
  return {
    ankle: knee.clone().addScaledVector(shin, BODY.shin - 0.004),
    knee: thigh.clone().add(v(0, 0, 0.3)),
    toes: v(0, -0.12, -1).lerp(v(0, 0.3, -1), b / 90),
  };
}
const mirrored = ({ ankle, knee, toes }: LegTo): LegTo => ({
  ankle: ankle.clone().setX(-ankle.x),
  knee: knee.clone().setX(-knee.x),
  toes: toes.clone().setX(-toes.x),
});
const onFours = (left: LegTo): Pose => ({
  hips: HIPS_ON_FOURS.clone(),
  lean: 80,
  look: 6,
  arms: [handOnFloor(0.185), handOnFloor(-0.185)],
  legs: [left, mirrored(bentLeg(0, 0))],
});
const foursViews = (en: string, he: string) =>
  [
    view('full', spot(0.4, -0.1), [60, 14, 3.9], en, he),
    view(
      'back',
      at.core,
      [92, 8, 2.7],
      'Back stays flat like a table. Only the leg moves.',
      'הגב נשאר שטוח כמו שולחן. רק הרגל זזה.',
      'straightBack',
    ),
  ] as const;

const fireHydrant: Motion = {
  muscles: { main: ['glutes'], helping: ['core', 'adductors'] },
  tempo: [1.1, 0.5, 1.3, 0.3],
  alternates: true,
  pose: (p) => onFours(bentLeg(lerp(0, 52, p), 0)),
  props: () => [mat({ from: -1, to: 0.6 })],
  views: foursViews(
    'Lift one bent knee out to the side, without turning your back, and lower it.',
    'מרימים ברך כפופה לצד בלי לסובב את הגב, ומורידים.',
  ),
};

const quadrupedHipExtension: Motion = {
  muscles: { main: ['glutes'], helping: ['hamstrings', 'core'] },
  tempo: [1.1, 0.5, 1.3, 0.3],
  alternates: true,
  pose: (p) => onFours(bentLeg(0, lerp(0, 88, p))),
  props: () => [mat({ from: -1, to: 0.6 })],
  views: foursViews(
    'Push one foot up towards the ceiling, with the knee bent, and lower it.',
    'דוחפים כף רגל אחת לכיוון התקרה, בברך כפופה, ומורידים.',
  ),
};

// Core -----------------------------------------------------------------------

const proneOppositeRaise: Motion = {
  muscles: { main: ['lowerBack', 'glutes'], helping: ['upperBack', 'shoulders'] },
  tempo: [1.1, 0.7, 1.3, 0.4],
  alternates: true,
  pose: (p) => ({
    hips: v(0, 0.12, 0),
    lean: 90,
    curl: -5 * p,
    look: 4,
    arms: [
      { swing: lerp(173, 180, p), out: 10, bend: 4, palm: 180 },
      { swing: 173, out: 10, bend: 4, palm: 180 },
    ],
    legs: [
      { swing: -1, bend: 3, point: 78 },
      { swing: lerp(-1, -16, p), bend: 3, point: 78 },
    ],
  }),
  props: () => [mat({ from: -1.02, to: 1.05 })],
  views: [
    view(
      'full',
      spot(0.2, 0.1),
      [62, 14, 4.4],
      'Lift one arm and the opposite leg a little, hold, and switch sides.',
      'מרימים מעט יד ורגל נגדיות, מחזיקים ומחליפים צד.',
    ),
    view(
      'head',
      at.head,
      [60, 12, 1.9],
      'Look at the floor and keep your neck long.',
      'מסתכלים על הרצפה ושומרים על צוואר ארוך.',
    ),
  ],
};

const modifiedSidePlank: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['shoulders', 'glutes'] },
  tempo: [1.6, 1.4, 1.6, 0.3],
  pose: (p) => {
    // Held; only the breath moves the hips a little.
    const hips = v(0, lerp(0.335, 0.345, p), 0.06);
    const rise = (Math.asin((0.51 - hips.y) / 0.455) * 180) / Math.PI;
    // The upper leg rests on the lower one, and the upper hand on the hip.
    const body: Body = {
      hips,
      lean: 90 - rise,
      roll: 90,
      legs: [
        { swing: 0, out: -4, bend: 95, point: 30 },
        { swing: 0, out: 0, bend: 95, point: 30 },
      ],
    };
    return {
      ...body,
      arms: [
        handsOnHips(body).arms[0],
        { grip: v(0.32, 0.04, 0.47), elbow: v(-0.4, -1, 0), palm: DOWN, fingers: v(1, 0, 0) },
      ],
    };
  },
  props: () => [mat({ from: -0.95, to: 0.95 })],
  views: [
    view(
      'full',
      spot(0.35),
      [58, 12, 3.6],
      'On your forearm and knees, lift your hips into a straight line and hold.',
      'על האמה והברכיים, מרימים את האגן לקו ישר ומחזיקים.',
    ),
    view(
      'elbows',
      at.chest,
      [80, 12, 2.2],
      'The elbow is directly under your shoulder.',
      'המרפק נמצא בדיוק מתחת לכתף.',
    ),
  ],
};

const singleArmPlank: Motion = {
  muscles: { main: ['core', 'shoulders'], helping: ['obliques', 'glutes'] },
  tempo: [1.1, 1, 1.1, 0.4],
  alternates: true,
  pose: (p) => {
    const { hips, lean, leg } = plank(15.4);
    const wide = (x: number): Leg => ({
      ...(leg as LegTo),
      ankle: (leg as LegTo).ankle.clone().setX(x),
    });
    const hand = (x: number) => ({
      grip: v(x, 0.032, 0.56),
      elbow: v(Math.sign(x) * 0.75, 0.35, -1),
      palm: DOWN,
      fingers: FORWARD,
    });
    return {
      hips,
      lean,
      look: 10,
      arms: [
        {
          grip: v(0.26, 0.032, 0.56).lerp(v(0.24, 0.6, 1.1), p),
          elbow: v(0.75, lerp(0.35, -0.5, p), lerp(-1, 0, p)),
          palm: DOWN.clone().lerp(v(-1, 0, 0), p),
          fingers: FORWARD,
        },
        hand(-0.26),
      ],
      legs: [wide(0.16), wide(-0.16)],
    };
  },
  props: () => [mat({ from: -1, to: 1 })],
  views: [
    view(
      'full',
      spot(0.4, -0.1),
      [55, 14, 3.9],
      'From a high plank, reach one arm forward without turning your hips.',
      'מפלאנק על ידיים ישרות, שולחים יד קדימה בלי לסובב את האגן.',
    ),
    view(
      'hips',
      at.hips,
      [170, 20, 2.6],
      'Feet a little apart help you stay steady.',
      'רגליים מעט פתוחות עוזרות לשמור על יציבות.',
    ),
  ],
};

const vUp: Motion = {
  muscles: { main: ['core'], helping: ['quads', 'obliques'] },
  tempo: [1, 0.3, 1.4, 0.4],
  pose: (p) => ({
    hips: v(0, LYING, 0),
    lean: lerp(-90, -42, p),
    curl: 12 * p,
    look: -10 * p,
    arms: bothArms({ swing: lerp(172, 80, p), out: 6, bend: 4, palm: 180 }),
    legs: bothLegs({ swing: lerp(0, 84, p), bend: 3, point: 30 }),
  }),
  props: () => [mat()],
  views: [
    view(
      'full',
      spot(0.3),
      [70, 12, 3.9],
      'Lift your straight arms and legs together to meet above your belly.',
      'מרימים יחד ידיים ורגליים ישרות עד שהן נפגשות מעל הבטן.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 2.2],
      'Lower slowly. If your back lifts, bend your knees a little.',
      'יורדים לאט. אם הגב מתרומם, מכופפים מעט את הברכיים.',
    ),
  ],
};

const verticalToeTouch: Motion = {
  muscles: { main: ['core'], helping: ['obliques'] },
  tempo: [1, 0.4, 1.3, 0.3],
  pose: (p) => ({
    hips: v(0, LYING, 0),
    lean: -90,
    curl: 36 * p,
    look: -6 * p,
    arms: bothArms({ swing: lerp(88, 70, p), out: 5, bend: 4, palm: 180 }),
    legs: bothLegs({ swing: 86, out: 3, bend: 6, point: 10 }),
  }),
  props: () => [mat()],
  views: [
    view(
      'full',
      spot(0.4),
      [66, 12, 3.6],
      'Legs straight up. Lift your shoulders and reach for your toes.',
      'הרגליים ישרות למעלה. מרימים את הכתפיים ושולחים ידיים לבהונות.',
    ),
    view(
      'head',
      at.head,
      [80, 10, 1.8],
      "Keep space between chin and chest. Don't pull with your neck.",
      'משאירים רווח בין הסנטר לחזה. לא מושכים עם הצוואר.',
    ),
  ],
};

const pelvicTilt: Motion = {
  muscles: { main: ['core'], helping: ['glutes'] },
  tempo: [1.2, 0.8, 1.2, 0.5],
  pose: (p) =>
    pin(
      {
        hips: v(0, 0, 0),
        lean: lerp(-90, -96, p),
        curl: lerp(0, 9, p),
        arms: bothArms({ swing: -8, out: 16, bend: 4, palm: 180 }),
        legs: kneesUp,
      },
      0.5,
      v(0, LYING, -0.5),
    ),
  props: () => [mat({ from: -0.95, to: 0.8 })],
  views: [
    view(
      'full',
      spot(0.25, -0.1),
      [70, 14, 2.9],
      'Press your lower back into the floor with your belly, then let go.',
      'מצמידים את הגב התחתון לרצפה בעזרת הבטן, ואז משחררים.',
    ),
    view(
      'hips',
      at.hips,
      [90, 3, 1.6],
      'A small, slow movement. The hips stay on the floor.',
      'תנועה קטנה ואיטית. האגן נשאר על הרצפה.',
    ),
  ],
};

const supineMarch: Motion = {
  muscles: { main: ['core'], helping: ['quads'] },
  tempo: [1, 0.5, 1, 0.3],
  alternates: true,
  pose: (p) => {
    const flat = kneesUp[0] as LegTo;
    return {
      hips: v(0, LYING, 0),
      lean: -90,
      arms: bothArms({ swing: -8, out: 16, bend: 4, palm: 180 }),
      legs: [
        {
          ankle: flat.ankle.clone().lerp(v(0.1, 0.545, 0.4), p),
          knee: v(0.02, 1, lerp(0.1, -0.1, p)),
          toes: flat.toes
            .clone()
            .lerp(v(0, -0.2, 1), p)
            .normalize(),
        },
        kneesUp[1],
      ],
    };
  },
  props: () => [mat({ from: -0.95, to: 0.8 })],
  views: [
    view(
      'full',
      spot(0.3, 0),
      [66, 14, 3.1],
      'Keep your belly tight and lift one knee up, then the other.',
      'שומרים על בטן מהודקת ומרימים ברך אחת, ואז את השנייה.',
    ),
    view(
      'back',
      at.core,
      [90, 3, 1.9],
      "Your lower back doesn't move while the leg goes up.",
      'הגב התחתון לא זז כשהרגל עולה.',
    ),
  ],
};

// Stretching and mobility --------------------------------------------------------

const stretching: WorkedMuscles = { main: [], helping: [] };

const catCow: Motion = {
  muscles: { main: ['lowerBack', 'upperBack'], helping: ['core'] },
  tempo: [2, 0.6, 2, 0.6],
  pose: (p) => {
    const body = { ...onFours(bentLeg(0, 0)), curl: lerp(-18, 26, p), look: lerp(26, -34, p) };
    return grab(body, both(0.185, 0.032, 0.2), v(0, 0, -1), DOWN);
  },
  props: () => [mat({ from: -1, to: 0.6 })],
  views: [
    view(
      'full',
      spot(0.45, -0.1),
      [80, 10, 3.6],
      'Round your back up, then let it sink down with your eyes forward. Slowly, with your breath.',
      'מעגלים את הגב למעלה, ואז מורידים אותו עם מבט קדימה. לאט, עם הנשימה.',
    ),
    view(
      'back',
      at.core,
      [92, 8, 2.5],
      'The whole spine moves, from the hips to the head.',
      'כל עמוד השדרה זז, מהאגן ועד הראש.',
    ),
  ],
};

const childsPose: Motion = {
  muscles: stretching,
  tempo: [2.2, 2, 2, 0.6],
  pose: (p) => {
    // The hips swing back around the knees, which stay on the floor.
    const a = degToRad(72 * p);
    return grab(
      {
        hips: v(0, 0.05 + 0.43 * Math.cos(a), -0.25 - 0.43 * Math.sin(a)),
        lean: lerp(80, 93, p),
        curl: 8 * p,
        look: lerp(6, -20, p),
        legs: [bentLeg(0, 0), mirrored(bentLeg(0, 0))],
      },
      both(0.2, 0.035, lerp(0.2, 0.42, p)),
      v(0.3, 0.2, -1),
      DOWN,
    );
  },
  props: () => [mat({ from: -1, to: 0.8 })],
  views: [
    view(
      'full',
      spot(0.35, -0.1),
      [72, 12, 3.6],
      'Sit back on your heels and stretch your arms forward on the floor. Breathe deeply.',
      'יושבים לאחור על העקבים ושולחים ידיים קדימה על הרצפה. נושמים עמוק.',
    ),
    view(
      'back',
      at.core,
      [92, 10, 2.4],
      'Let your back and shoulders relax.',
      'משחררים את הגב והכתפיים.',
    ),
  ],
};

const cobraStretch: Motion = {
  muscles: stretching,
  tempo: [1.8, 1.8, 1.6, 0.6],
  pose: (p) =>
    grab(
      {
        hips: v(0, 0.12, 0),
        lean: 90,
        curl: lerp(0, -52, p),
        look: lerp(4, 22, p),
        legs: bothLegs({ swing: -1, bend: 3, point: 78 }),
      },
      both(0.24, 0.035, 0.42),
      v(0.4, 0.2, -1),
      DOWN,
    ),
  props: () => [mat({ from: -1.02, to: 1.05 })],
  views: [
    view(
      'full',
      spot(0.25, 0.1),
      [65, 12, 4],
      'Push your chest up with your hands. The hips stay on the floor.',
      'דוחפים את החזה למעלה בעזרת הידיים. האגן נשאר על הרצפה.',
    ),
    view(
      'shoulders',
      at.chest,
      [70, 14, 2.2],
      'Shoulders down, away from your ears.',
      'הכתפיים למטה, רחוק מהאוזניים.',
    ),
  ],
};

const downwardDog: Motion = {
  muscles: stretching,
  tempo: [2, 2, 2, 0.6],
  pose: (p) =>
    grab(
      {
        hips: v(0, lerp(0.88, 0.9, p), -0.32),
        lean: 142,
        look: -40,
        legs: bothLegs({ ...heelsUp(lerp(34, 12, p), { x: 0.1, z: -0.66 }), knee: v(0, 0.2, 1) }),
      },
      both(0.24, 0.032, 0.36),
      v(0.6, 0.2, -1),
      DOWN,
    ),
  props: () => [mat({ from: -1, to: 1 })],
  views: [
    view(
      'full',
      spot(0.5, -0.1),
      [80, 10, 4.1],
      'Push your hips up and back into an upside-down V. Press your heels towards the floor.',
      'דוחפים את האגן למעלה ולאחור לצורת V הפוכה. מורידים את העקבים לכיוון הרצפה.',
    ),
    view(
      'back',
      at.core,
      [100, 10, 2.6],
      'Long, straight back. Bend your knees a little if you need to.',
      'גב ארוך וישר. אפשר לכופף מעט את הברכיים.',
      'straightBack',
    ),
  ],
};

const supineHamstringStretch: Motion = {
  muscles: stretching,
  tempo: [1.8, 2.2, 1.6, 0.6],
  pose: (p) => {
    const raise = lerp(25, 80, p);
    const a = degToRad(raise);
    // The hands hold the back of the raised thigh.
    const hip = v(0.095, LYING, 0);
    const hold = hip.clone().add(v(0, Math.sin(a), Math.cos(a)).multiplyScalar(0.36));
    const body: Body = {
      hips: v(0, LYING, 0),
      lean: -90,
      curl: 6 * p,
      legs: [
        { swing: raise, bend: lerp(20, 4, p), point: 5 },
        { swing: 2, bend: 3, point: 40 },
      ],
    };
    return grab(
      body,
      [hold.clone().add(v(0.06, 0, 0)), hold.clone().add(v(-0.06, 0, 0))],
      v(1, 0.2, 0),
    );
  },
  props: () => [mat({ from: -0.95, to: 0.95 })],
  views: [
    view(
      'full',
      spot(0.35),
      [70, 12, 3.6],
      'Lift one straight leg and hold the back of the thigh. Pull gently, then switch legs.',
      'מרימים רגל ישרה ואוחזים מאחורי הירך. מושכים בעדינות ומחליפים רגל.',
    ),
    view(
      'hips',
      at.hips,
      [90, 4, 2.2],
      'The other leg and the lower back stay on the floor.',
      'הרגל השנייה והגב התחתון נשארים על הרצפה.',
    ),
  ],
};

// Upper body -----------------------------------------------------------------

const barbellShrug: Motion = {
  muscles: { main: ['upperBack'], helping: ['forearms', 'shoulders'] },
  tempo: [0.9, 0.5, 1.2, 0.4],
  pose: (p) => {
    const shrug = 0.055 * p;
    const body = { ...standing, shrug };
    const grip = STANDING + 0.455 + shrug - 0.6;
    return grab(body, both(0.24, grip, 0.07), v(0.2, 0, -1), v(0, 0, -1));
  },
  props: () => [barbell({ plates: 0.15 })],
  views: [
    view(
      'full',
      spot(0.9),
      [40, 6, 3.8],
      'Lift your shoulders towards your ears, pause, and lower slowly.',
      'מרימים את הכתפיים לכיוון האוזניים, עוצרים ומורידים לאט.',
    ),
    view(
      'shoulders',
      at.chest,
      [10, 6, 2],
      "Straight up and down. Don't roll your shoulders.",
      'ישר למעלה ולמטה, בלי לגלגל את הכתפיים.',
    ),
  ],
};

const reverseBarbellCurl: Motion = {
  muscles: { main: ['biceps', 'forearms'], helping: [] },
  tempo: [1.2, 0.4, 1.8, 0.3],
  pose: (p) => ({
    ...standing,
    arms: bothArms({ swing: lerp(3, 14, p), out: 4, bend: lerp(12, 125, p), palm: 180 }),
  }),
  props: () => [barbell({ plates: 0.13 })],
  views: [
    view(
      'full',
      spot(0.9),
      [38, 6, 3.9],
      'Hold the bar with palms down and curl it up to your shoulders.',
      'אוחזים במוט כשכפות הידיים למטה, ומרימים אותו לכתפיים.',
    ),
    view(
      'elbows',
      at.core,
      [20, 10, 2.5],
      'Elbows stay beside your body.',
      'המרפקים נשארים צמודים לצדי הגוף.',
    ),
  ],
};

const seatedDumbbellCurl: Motion = {
  muscles: { main: ['biceps'], helping: ['forearms'] },
  tempo: [1.2, 0.4, 1.8, 0.3],
  pose: (p) => ({
    hips: v(0, 0.565, 0),
    lean: 2,
    arms: bothArms({ swing: lerp(2, 12, p), out: 8, bend: lerp(10, 130, p), palm: 0 }),
    legs: sitting(0.42, 0.22),
  }),
  props: () => [dumbbells(), bench({ from: -0.75, to: 0.14 })],
  views: [
    view(
      'full',
      spot(0.75),
      [35, 8, 3.6],
      'Sit tall and curl the dumbbells up, without moving your elbows.',
      'יושבים זקוף ומרימים את המשקולות בלי להזיז את המרפקים.',
    ),
    view(
      'back',
      at.chest,
      [100, 8, 2.4],
      "Your back stays still. Don't swing.",
      'הגב לא זז. לא מתנדנדים.',
    ),
  ],
};

const dumbbellVRaise: Motion = {
  muscles: { main: ['shoulders'], helping: ['upperBack', 'core'] },
  tempo: [1.3, 0.4, 1.9, 0.4],
  pose: (p) => ({
    ...standing,
    arms: bothArms({ swing: lerp(14, 82, p), out: lerp(6, 32, p), bend: 8, palm: 180 }),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.9),
      [25, 6, 3.9],
      'Raise the dumbbells forward and a little out, in a V, up to shoulder height.',
      'מרימים את המשקולות קדימה ומעט לצדדים, בצורת V, עד גובה הכתפיים.',
    ),
    view(
      'back',
      at.core,
      [100, 6, 2.5],
      "Stand still. Don't lean back to lift.",
      'עומדים יציב. לא נשענים לאחור כדי להרים.',
    ),
  ],
};

const inclineReverseFly: Motion = {
  muscles: { main: ['upperBack', 'shoulders'], helping: [] },
  tempo: [1.2, 0.4, 1.8, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, 0.74, -0.3),
        lean: 50,
        look: 14,
        legs: bothLegs({
          ankle: v(0.17, 0.15, -0.74),
          knee: v(0.1, -0.3, 1),
          toes: v(0.1, -0.45, 0.9),
        }),
      },
      both(lerp(0.21, 0.72, p), lerp(0.47, 0.86, p), lerp(0.1, -0.02, p)),
      v(0.3, 1, -0.3),
      v(0, -1, 0),
    ),
  props: () => [
    dumbbells(),
    box({ size: [0.27, 0.78, 0.07], at: [0, 0.78, 0.02], tilt: 50 }),
    box({ size: [0.07, 0.72, 0.07], at: [0, 0.36, 0.08], kind: 'frame' }),
    box({ size: [0.5, 0.04, 0.07], at: [0, 0.02, 0.3], kind: 'frame' }),
    box({ size: [0.5, 0.04, 0.07], at: [0, 0.02, -0.25], kind: 'frame' }),
    box({ size: [0.07, 0.04, 0.6], at: [0, 0.03, 0.02], kind: 'frame' }),
  ],
  views: [
    view(
      'full',
      spot(0.75, -0.1),
      [30, 14, 3.6],
      'Chest on the bench. Open your arms out to the sides, elbows a little bent.',
      'החזה על הספסל. פותחים את הידיים לצדדים, במרפקים כפופים מעט.',
    ),
    view(
      'back',
      at.chest,
      [175, 30, 2.3],
      'Bring your shoulder blades together at the top.',
      'מקרבים את השכמות בסוף התנועה.',
    ),
  ],
};

export const added1 = {
  'forward-lunge': forwardLunge,
  'dumbbell-forward-lunge': dumbbellForwardLunge,
  'dumbbell-front-squat': dumbbellFrontSquat,
  'barbell-calf-raise': barbellCalfRaise,
  'single-leg-squat': singleLegSquat,
  'jump-and-reach': jumpAndReach,
  'tuck-jump': tuckJump,
  'split-squat-jump': splitSquatJump,
  'barbell-glute-bridge': barbellGluteBridge,
  'elevated-glute-bridge': elevatedGluteBridge,
  'stability-ball-glute-bridge': ballGluteBridge,
  'fire-hydrant': fireHydrant,
  'quadruped-hip-extension': quadrupedHipExtension,
  'prone-opposite-limb-raise': proneOppositeRaise,
  'modified-side-plank': modifiedSidePlank,
  'single-arm-plank': singleArmPlank,
  'v-up': vUp,
  'vertical-toe-touch': verticalToeTouch,
  'pelvic-tilt': pelvicTilt,
  'supine-march': supineMarch,
  'cat-cow': catCow,
  'childs-pose': childsPose,
  'cobra-stretch': cobraStretch,
  'downward-dog': downwardDog,
  'supine-hamstring-stretch': supineHamstringStretch,
  'barbell-shrug': barbellShrug,
  'reverse-barbell-curl': reverseBarbellCurl,
  'seated-dumbbell-curl': seatedDumbbellCurl,
  'dumbbell-v-raise': dumbbellVRaise,
  'incline-reverse-fly': inclineReverseFly,
} satisfies Record<string, Motion>;
