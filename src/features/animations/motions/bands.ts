// Exercises with a resistance band, fixed to a post or held by the hands.
import type { Vector3 } from 'three';
import type { Motion, Prop } from '../motion';
import type { WorkedMuscles } from '../muscles';
import { betweenHands, mat, rods } from '../props';
import { BODY, bothArms, bothLegs, type Leg, type Skeleton } from '../skeleton';
import { back } from './back';
import {
  at,
  both,
  degToRad,
  FORWARD,
  frameAt,
  grab,
  handsOnHips,
  holding,
  lerp,
  LYING,
  spot,
  stand,
  STANDING,
  v,
  view,
  type Body,
} from './helpers';
import { legs } from './legs';
import { upper } from './upper';

const PALMS_IN = v(-1, 0, 0);
const PALMS_DOWN = v(0, -1, 0.1);
const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };

/** One foot in front of the other. `front` is the side of the front foot: 1 = left. */
const staggered = (front: 1 | -1, lean = 4): Body => {
  const ahead: Leg = stand({ x: front * 0.1, z: 0.2, toesOut: front * 4 });
  const behind: Leg = {
    ankle: v(front * -0.12, 0.11, -0.33),
    knee: FORWARD,
    toes: v(front * -0.1, -0.15, 1),
  };
  return {
    hips: v(0, 0.89, -0.06),
    lean,
    legs: front === 1 ? [ahead, behind] : [behind, ahead],
  };
};

/** Upright on both knees. */
export const kneeling = (lean = 0): Body => ({
  hips: v(0, 0.48, -0.04),
  lean,
  legs: bothLegs({ ankle: v(0.095, 0.06, -0.47), knee: v(0, -1, 1), toes: v(0, -0.12, -1) }),
});

/** Posts with a band from each one to a part of the body. */
export const bands = (...parts: [from: Vector3, to: (body: Skeleton) => Vector3][]): Prop[] => [
  rods('band', 0.009, (body) => parts.map(([from, to]) => [from, to(body)])),
  rods('frame', 0.03, () =>
    parts.flatMap(([{ x, y, z }]): [Vector3, Vector3][] => [
      [v(x, y + 0.12, z), v(x, 0.02, z)],
      [v(x - 0.16, 0.02, z), v(x + 0.16, 0.02, z)],
    ]),
  ),
];
export const leftHand = ({ arms }: Skeleton) => arms[0].grip.clone();
export const rightHand = ({ arms }: Skeleton) => arms[1].grip.clone();
/** One post in front or behind, with a band to each hand. */
export const bandToHands = (y: number, z: number) =>
  bands([v(0, y, z), leftHand], [v(0, y, z), rightHand]);
const leftAnkle = ({ legs: [{ end }] }: Skeleton) => end.clone();
/** The loop around the left ankle. */
const cuff = () =>
  rods('band', 0.06, ({ legs: [{ end, joint }] }) => [
    [end.clone().lerp(joint, 0.04), end.clone().lerp(joint, 0.12)],
  ]);

// Chest ------------------------------------------------------------------------

const chestFly: Motion = {
  muscles: { main: ['chest'], helping: ['shoulders', 'core'] },
  tempo: [1.4, 0.4, 1.9, 0.3],
  pose: (p) => ({
    ...staggered(1, 8),
    look: 4,
    arms: bothArms({ swing: 80, out: lerp(74, 4, p), bend: 18, turn: 90, palm: 0 }),
  }),
  props: () => bands([v(0.75, 1.3, -0.95), leftHand], [v(-0.75, 1.3, -0.95), rightHand]),
  views: [
    view(
      'full',
      spot(0.95, -0.1),
      [30, 10, 4.4],
      'Bring your hands together in front of your chest, then open slowly.',
      'מקרבים את הידיים זו לזו מול החזה ופותחים לאט.',
    ),
    view(
      'elbows',
      at.chest,
      [10, 24, 2.5],
      'Elbows stay a little bent, always at the same angle.',
      'המרפקים כפופים מעט, תמיד באותה זווית.',
    ),
  ],
};

const singleArmPress: Motion = {
  muscles: { main: ['chest'], helping: ['triceps', 'shoulders', 'core'] },
  tempo: [1.2, 0.3, 1.7, 0.3],
  pose: (p) => {
    const body = staggered(-1);
    return {
      ...body,
      arms: [
        {
          grip: v(lerp(0.31, 0.22, p), lerp(1.2, 1.3, p), lerp(0.14, 0.55, p)),
          elbow: v(0.9, -0.5, -0.8),
          palm: PALMS_DOWN,
        },
        handsOnHips(body).arms[1],
      ],
    };
  },
  props: () => bands([v(0.32, 1, -0.95), leftHand]),
  views: [
    view(
      'full',
      spot(0.9, -0.1),
      [48, 8, 4.1],
      'Push one hand forward until the arm is straight, and return slowly.',
      'דוחפים יד אחת קדימה עד יישור וחוזרים לאט.',
    ),
    view(
      'core',
      at.core,
      [10, 10, 2.6],
      'The band wants to turn you. Keep your chest facing forward.',
      'הגומייה מנסה לסובב אתכם. החזה נשאר פונה קדימה.',
    ),
  ],
};

// Back ---------------------------------------------------------------------------

const highRow: Motion = {
  muscles: { main: ['upperBack', 'shoulders'], helping: ['biceps', 'lats'] },
  tempo: [1.2, 0.4, 1.7, 0.3],
  pose: (p) =>
    grab(
      { ...standing, hips: v(0, 0.91, -0.07), lean: -3, legs: bothLegs(stand({ x: 0.14 })) },
      both(lerp(0.15, 0.29, p), lerp(1.6, 1.46, p), lerp(0.44, 0.13, p)),
      v(0.9, lerp(-0.7, -0.35, p), lerp(-0.1, -0.5, p)),
      PALMS_DOWN,
    ),
  props: () => bandToHands(1.98, 1.1),
  views: [
    view(
      'full',
      spot(1, 0.3),
      [112, 8, 4.3],
      'Pull the band from above towards your face, with high elbows.',
      'מושכים את הגומייה מלמעלה לכיוון הפנים, עם מרפקים גבוהים.',
    ),
    view(
      'back',
      at.chest,
      [158, 14, 2.4],
      'Squeeze your shoulder blades together, then return slowly.',
      'מקרבים את השכמות זו לזו וחוזרים לאט.',
    ),
  ],
};

const kneelingPulldown: Motion = {
  muscles: { main: ['lats'], helping: ['biceps', 'upperBack', 'core'] },
  tempo: [1.3, 0.4, 1.8, 0.4],
  pose: (p) =>
    grab(
      kneeling(4),
      both(lerp(0.2, 0.28, p), lerp(1.42, 0.98, p), lerp(0.28, 0.14, p)),
      v(0.5, -1, lerp(0.3, -0.5, p)),
      PALMS_DOWN,
    ),
  props: () => [mat({ from: -0.8, to: 0.4 }), ...bandToHands(1.9, 0.95)],
  views: [
    view(
      'full',
      spot(0.98, 0.15),
      [112, 8, 4.5],
      'Kneel tall. Pull your elbows down to your sides, then let the band up slowly.',
      'כורעים זקוף. מושכים את המרפקים למטה לצדי הגוף ומחזירים לאט.',
    ),
    view(
      'back',
      at.chest,
      [160, 14, 2.3],
      'Start by pulling your shoulder blades down.',
      'מתחילים במשיכת השכמות למטה.',
    ),
  ],
};

const singleArmRow: Motion = {
  muscles: { main: ['upperBack', 'lats'], helping: ['biceps', 'forearms', 'core'] },
  tempo: [1.2, 0.4, 1.6, 0.3],
  pose: (p) => {
    const body = staggered(-1);
    return {
      ...body,
      arms: [
        {
          grip: v(lerp(0.17, 0.23, p), lerp(1.16, 1.04, p), lerp(0.53, 0.08, p)),
          elbow: v(0.3, -0.5, -1),
          palm: PALMS_IN,
        },
        handsOnHips(body).arms[1],
      ],
    };
  },
  props: () => bands([v(0.12, 1.12, 1.1), leftHand]),
  views: [
    view(
      'full',
      spot(0.9, 0.2),
      [68, 8, 4.1],
      'Pull one elbow back beside your body, pause, and return slowly.',
      'מושכים מרפק אחד לאחור לצד הגוף, עוצרים וחוזרים לאט.',
    ),
    view(
      'back',
      at.chest,
      [150, 16, 2.3],
      "Only the arm and shoulder blade move. Don't turn your body.",
      'רק היד והשכמה זזות. לא מסובבים את הגוף.',
    ),
  ],
};

const straightArmPulldown: Motion = {
  ...back['straight-arm-pulldown'],
  props: () => bandToHands(1.95, 0.85),
  views: [
    view(
      'full',
      spot(1, 0.2),
      [100, 8, 4.4],
      'Pull the band down to your thighs with almost straight arms.',
      'מושכים את הגומייה אל הירכיים בידיים כמעט ישרות.',
    ),
    view(
      'back',
      at.core,
      [125, 10, 2.4],
      'Your body stays still. Feel the sides of your back.',
      'הגוף לא זז. מרגישים את צדי הגב.',
      'straightBack',
    ),
  ],
};

// Shoulders ------------------------------------------------------------------------

const reverseFlyArms = (p: number) =>
  bothArms({ swing: 86, out: lerp(4, 78, p), bend: 8, palm: 90 });
const reverseFlying: WorkedMuscles = { main: ['upperBack', 'shoulders'], helping: [] };

const reverseFly: Motion = {
  muscles: reverseFlying,
  tempo: [1.2, 0.4, 1.7, 0.3],
  pose: (p) => ({ ...standing, legs: bothLegs(stand({ x: 0.14 })), arms: reverseFlyArms(p) }),
  props: () => bandToHands(1.38, 1.1),
  views: [
    view(
      'full',
      spot(0.95, 0.2),
      [130, 12, 4.2],
      'Open your almost straight arms to the sides, then return slowly.',
      'פותחים לצדדים ידיים כמעט ישרות וחוזרים לאט.',
    ),
    view(
      'shoulders',
      at.chest,
      [165, 12, 2.6],
      'Shoulders stay low while the shoulder blades come together.',
      'הכתפיים נשארות נמוכות והשכמות מתקרבות זו לזו.',
    ),
  ],
};

const kneelingReverseFly: Motion = {
  muscles: { ...reverseFlying, helping: ['core'] },
  tempo: [1.2, 0.4, 1.7, 0.3],
  pose: (p) => ({ ...kneeling(), arms: reverseFlyArms(p) }),
  props: () => [mat({ from: -0.8, to: 0.4 }), ...bandToHands(0.94, 1.1)],
  views: [
    view(
      'full',
      spot(0.6, 0.2),
      [130, 14, 3.9],
      'Kneel tall and open your arms to the sides. Return slowly.',
      'כורעים זקוף ופותחים את הידיים לצדדים. חוזרים לאט.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 2.6],
      "Tighten your belly and don't arch your back.",
      'אוספים את הבטן ולא מקשיתים את הגב.',
      'straightBack',
    ),
  ],
};

const internalRotation: Motion = {
  muscles: { main: ['shoulders'], helping: ['chest'] },
  tempo: [1.3, 0.4, 1.7, 0.4],
  pose: (p) => ({
    ...standing,
    arms: [
      { swing: 3, out: 3, bend: 90, turn: lerp(-38, 58, p), palm: 90 },
      handsOnHips(standing).arms[1],
    ],
  }),
  props: () => bands([v(0.95, 1.12, 0.26), leftHand]),
  views: [
    view(
      'full',
      spot(0.88),
      [350, 10, 3.9],
      'Turn your lower arm in towards your belly, and return slowly.',
      'מסובבים את האמה פנימה לכיוון הבטן וחוזרים לאט.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [15, 24, 1.8],
      'The elbow stays bent and close to your body.',
      'המרפק נשאר כפוף וצמוד לגוף.',
    ),
  ],
};

// Arms -------------------------------------------------------------------------------

const tricepsPressdown: Motion = {
  ...upper['triceps-pushdown'],
  props: () => bandToHands(1.95, 0.7),
  views: [
    view(
      'full',
      spot(1.05, 0.15),
      [68, 8, 4.6],
      'Push the band down until your arms are straight, and return slowly.',
      'דוחפים את הגומייה למטה עד יישור הידיים וחוזרים לאט.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [86, 8, 2.1],
      'Elbows stay beside your body. Only the lower arms move.',
      'המרפקים צמודים לגוף. רק האמות זזות.',
    ),
  ],
};

// Legs ---------------------------------------------------------------------------------

const antiRotationLunge: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['core', 'obliques', 'hamstrings'] },
  tempo: [1.6, 0.4, 1.4, 0.5],
  alternates: true,
  pose: (p) => {
    const body: Body = legs['reverse-lunge'].pose(p);
    const { y, z } = frameAt(body, BODY.shoulderHeight).origin;
    return grab(body, both(0.03, y - 0.1, z + 0.56), v(0.6, -1, 0), PALMS_IN);
  },
  props: () => bands([v(-1.05, 1.15, 0.3), betweenHands]),
  views: [
    view(
      'full',
      spot(0.86, 0),
      [35, 8, 4.3],
      'Arms straight in front of you. Step back into a lunge and come up.',
      'ידיים ישרות לפנים. צועדים לאחור למכרע ועולים חזרה.',
    ),
    view(
      'core',
      at.chest,
      [8, 12, 2.7],
      "The band pulls to the side. Don't let it turn you.",
      'הגומייה מושכת לצד. לא נותנים לה לסובב אתכם.',
    ),
  ],
};

const rightLeg = (): Leg => stand({ x: -0.08, z: -0.03, toesOut: -4 });

const standingLegCurl: Motion = {
  muscles: { main: ['hamstrings'], helping: ['calves', 'core'] },
  tempo: [1.2, 0.4, 1.7, 0.4],
  pose: (p) =>
    handsOnHips({
      hips: v(0, 0.925, -0.03),
      lean: 4,
      legs: [{ swing: lerp(8, 2, p), bend: lerp(22, 98, p), point: -8 }, rightLeg()],
    }),
  props: () => [
    cuff(),
    ...bands([v(0.36, 0.16, 1.05), (body) => leftAnkle(body).add(v(0.055, 0, 0))]),
  ],
  views: [
    view(
      'full',
      spot(0.86, 0.1),
      [70, 8, 4],
      'Pull your heel towards your glutes, then lower it slowly.',
      'מושכים את העקב לכיוון הישבן ומורידים לאט.',
    ),
    view(
      'knees',
      at.knees,
      [86, 8, 2.4],
      'The knee stays next to the other one. Only the lower leg moves.',
      'הברך נשארת ליד הברך השנייה. רק השוק זזה.',
    ),
  ],
};

const standingLegExtension: Motion = {
  muscles: { main: ['quads'], helping: ['core'] },
  tempo: [1.2, 0.5, 1.7, 0.4],
  pose: (p) =>
    handsOnHips({
      hips: v(0, 0.925, -0.03),
      lean: 0,
      legs: [{ swing: 42, bend: lerp(88, 8, p), point: 0 }, rightLeg()],
    }),
  props: () => [cuff(), ...bands([v(0.1, 0.22, -1.05), leftAnkle])],
  views: [
    view(
      'full',
      spot(0.86, -0.1),
      [70, 8, 4],
      'With your thigh lifted, straighten the knee forward and return slowly.',
      'הירך מורמת. מיישרים את הברך קדימה וחוזרים לאט.',
    ),
    view(
      'knees',
      at.knees,
      [86, 8, 2.4],
      'The thigh stays at the same height the whole time.',
      'הירך נשארת באותו גובה כל הזמן.',
    ),
  ],
};

const hipAdduction: Motion = {
  muscles: { main: ['adductors'], helping: ['core', 'glutes'] },
  tempo: [1.2, 0.4, 1.8, 0.4],
  pose: (p) =>
    handsOnHips({
      hips: v(0, 0.925, -0.03),
      lean: 0,
      legs: [{ swing: 13, out: lerp(25, -13, p), bend: 5, point: -6 }, rightLeg()],
    }),
  props: () => [cuff(), ...bands([v(1.1, 0.14, 0.2), leftAnkle])],
  views: [
    view(
      'full',
      spot(0.86, 0),
      [345, 8, 4.2],
      'Pull the leg near the post in front of the other one, then return slowly.',
      'מושכים את הרגל הקרובה לעמוד אל מול הרגל השנייה וחוזרים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [0, 8, 2.8],
      'Stand tall with level hips. Only the leg moves.',
      'עומדים זקוף עם אגן מאוזן. רק הרגל זזה.',
    ),
  ],
};

const lyingLegCurl: Motion = {
  muscles: { main: ['hamstrings'], helping: ['calves'] },
  tempo: [1.3, 0.4, 1.8, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, 0.12, 0.25),
        lean: 90,
        look: 2,
        legs: [
          { swing: -1, bend: lerp(8, 100, p), point: lerp(70, 10, p) },
          { swing: -1, bend: 3, point: 78 },
        ],
      },
      both(0.09, 0.035, 0.96),
      v(1, 0, 0.1),
      v(0, -1, 0),
    ),
  props: () => [mat({ from: -0.75, to: 1.2 }), cuff(), ...bands([v(0.1, 0.12, -1.2), leftAnkle])],
  views: [
    view(
      'full',
      spot(0.25, 0),
      [62, 14, 4.2],
      'Bend one knee and bring the heel towards your glutes. Lower slowly.',
      'מכופפים ברך אחת ומקרבים את העקב לישבן. מורידים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [95, 12, 2.5],
      "Hips stay on the floor. Don't let them rise.",
      'האגן נשאר על הרצפה ולא מתרומם.',
    ),
  ],
};

const ankleFlexion: Motion = {
  muscles: { main: ['calves'], helping: [] },
  tempo: [1.1, 0.5, 1.5, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, LYING, -0.4),
        lean: -4,
        legs: [
          { swing: 94, bend: 3, point: lerp(-14, 44, p) },
          { swing: 94, out: 4, bend: 3, point: 10 },
        ],
      },
      [v(0.17, 0.36, -0.02), v(-0.02, 0.36, -0.02)],
      [v(0.8, -0.4, -0.6), v(-0.8, -0.4, -0.6)],
      PALMS_IN,
    ),
  props: () => [
    mat({ from: -0.75, to: 0.75 }),
    rods('band', 0.009, ({ arms, legs: [{ end, toes, instep }] }) => {
      const sole = end.clone().addScaledVector(toes, 0.13).addScaledVector(instep, -0.07);
      const [outer, inner] = [sole.clone().add(v(0.05, 0, 0)), sole.clone().add(v(-0.05, 0, 0))];
      return [
        [arms[0].grip, outer],
        [arms[1].grip, inner],
        [outer, inner],
      ];
    }),
  ],
  views: [
    view(
      'full',
      spot(0.35, 0),
      [62, 14, 3.4],
      'Push your foot forward against the band, then return slowly.',
      'דוחפים את כף הרגל קדימה נגד הגומייה וחוזרים לאט.',
    ),
    view(
      'feet',
      at.feet,
      [75, 14, 1.8],
      'Only the ankle moves. The knee stays straight.',
      'רק הקרסול זז. הברך נשארת ישרה.',
    ),
  ],
};

// Core -----------------------------------------------------------------------------------

const trunkRotation: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['shoulders'] },
  tempo: [1.4, 0.3, 1.8, 0.4],
  pose: (p) => {
    const turn = lerp(-48, 48, p);
    const body: Body = {
      hips: v(0, 0.9, -0.05),
      lean: 3,
      twist: turn,
      legs: bothLegs(stand({ x: 0.2, toesOut: 12 })),
    };
    const a = degToRad(turn);
    const { x, y, z } = frameAt(body, BODY.shoulderHeight).origin;
    const hands = v(x + 0.56 * Math.sin(a), y - 0.1, z + 0.56 * Math.cos(a));
    const aside = v(Math.cos(a), 0, -Math.sin(a));
    return grab(
      body,
      [hands.clone().addScaledVector(aside, 0.03), hands.clone().addScaledVector(aside, -0.03)],
      [aside.clone().setY(-1), aside.clone().negate().setY(-1)],
      [aside.clone().negate(), aside],
    );
  },
  props: () => bands([v(-1.1, 1.25, 0.42), betweenHands]),
  views: [
    view(
      'full',
      spot(0.9, 0.05),
      [15, 12, 4.3],
      'With straight arms, turn your chest away from the post. Return slowly.',
      'בידיים ישרות, מסובבים את החזה הרחק מהעמוד. חוזרים לאט.',
    ),
    view(
      'core',
      at.core,
      [10, 14, 2.6],
      'Hands stay in front of your chest. The turn comes from your middle.',
      'הידיים נשארות מול החזה. הסיבוב מגיע ממרכז הגוף.',
    ),
  ],
};

const standingCrunch: Motion = {
  muscles: { main: ['core'], helping: ['obliques'] },
  tempo: [1.2, 0.4, 1.7, 0.4],
  pose: (p) =>
    holding(
      {
        hips: v(0, 0.91, lerp(-0.03, -0.09, p)),
        lean: lerp(0, 10, p),
        curl: 46 * p,
        legs: bothLegs(stand({ x: 0.14 })),
      },
      0.64,
      [0.16, 0, 0.08],
      [0.5, -0.6, 0.9],
      [-1, 0, 0],
    ),
  props: () => bands([v(0.2, 1.9, -0.95), leftHand], [v(-0.2, 1.9, -0.95), rightHand]),
  views: [
    view(
      'full',
      spot(0.95, -0.2),
      [66, 8, 4.3],
      'Curl your chest down towards your hips, then come up slowly.',
      'מגלגלים את החזה למטה לכיוון האגן ועולים לאט.',
    ),
    view(
      'core',
      at.core,
      [88, 6, 2.6],
      'The belly does the work. Arms only hold the band.',
      'הבטן עושה את העבודה. הידיים רק מחזיקות את הגומייה.',
    ),
  ],
};

export const bandExercises = {
  'band-chest-fly': chestFly,
  'band-single-arm-chest-press': singleArmPress,
  'band-high-row': highRow,
  'band-kneeling-lat-pulldown': kneelingPulldown,
  'band-single-arm-row': singleArmRow,
  'band-straight-arm-pulldown': straightArmPulldown,
  'band-reverse-fly': reverseFly,
  'band-kneeling-reverse-fly': kneelingReverseFly,
  'band-internal-rotation': internalRotation,
  'band-triceps-pressdown': tricepsPressdown,
  'anti-rotation-reverse-lunge': antiRotationLunge,
  'band-standing-leg-curl': standingLegCurl,
  'band-standing-leg-extension': standingLegExtension,
  'band-hip-adduction': hipAdduction,
  'band-lying-leg-curl': lyingLegCurl,
  'band-ankle-flexion': ankleFlexion,
  'band-trunk-rotation': trunkRotation,
  'band-standing-crunch': standingCrunch,
} satisfies Record<string, Motion>;
