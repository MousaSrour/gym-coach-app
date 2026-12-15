import type { Motion } from '../motion';
import { bench, box, cable, dumbbells, mat, moving, pullUpBar, rods, seat } from '../props';
import { bothArms, bothLegs } from '../skeleton';
import {
  at,
  both,
  degToRad,
  FORWARD,
  grab,
  handsOnChest,
  lerp,
  sitting,
  spot,
  stand,
  STANDING,
  v,
  view,
  type Body,
} from './helpers';

const PALMS_IN = v(-1, 0, 0);
const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };

const closeGripPulldown: Motion = {
  muscles: { main: ['lats'], helping: ['biceps', 'upperBack', 'forearms'] },
  tempo: [1.4, 0.3, 1.9, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, 0.565, 0),
        lean: lerp(-2, -14, p),
        look: 6,
        legs: bothLegs({ ...stand({ x: 0.15, z: 0.42 }), knee: v(0.05, 1, 1) }),
      },
      both(0.06, lerp(1.58, 1.04, p), lerp(0.12, 0.13, p)),
      v(0.3, -1, lerp(0.4, -0.3, p)),
      PALMS_IN,
    ),
  props: () => [
    cable({ from: v(0, 2.15, 0.16), handle: 0.1, post: 0.85 }),
    ...seat(v(0, 0.58, 0)),
    box({ size: [0.5, 0.1, 0.12], at: [0, 0.715, 0.28] }),
    box({ size: [0.05, 0.05, 0.5], at: [0, 0.79, 0.58], kind: 'frame' }),
  ],
  views: [
    view(
      'full',
      spot(1.15, 0.15),
      [122, 8, 4.3],
      'Pull the handle to your upper chest, then let it up slowly.',
      'מושכים את הידית לחזה העליון ומחזירים לאט.',
    ),
    view(
      'elbows',
      at.chest,
      [92, 6, 2.5],
      'Elbows pass close to your body on the way down.',
      'המרפקים עוברים קרוב לגוף בדרך למטה.',
    ),
    view(
      'back',
      at.chest,
      [165, 12, 2.4],
      'Let your back do the pulling, not only your arms.',
      'הגב עושה את המשיכה, לא רק הידיים.',
    ),
  ],
};

const rowSeat: Body = { hips: v(0, 0.555, 0), lean: 5, legs: sitting(0.4, 0.22) };

const seatedRowMachine: Motion = {
  muscles: { main: ['upperBack', 'lats'], helping: ['biceps', 'forearms'] },
  tempo: [1.2, 0.4, 1.7, 0.3],
  pose: (p) =>
    grab(rowSeat, both(0.24, lerp(0.96, 0.9, p), lerp(0.59, 0.18, p)), v(0.45, -0.5, -1), PALMS_IN),
  props: () => [
    ...seat(rowSeat.hips),
    box({ size: [0.24, 0.3, 0.07], at: [0, 0.88, 0.245], tilt: 5 }),
    rods('rubber', 0.018, ({ arms }) =>
      arms.map(({ grip }) => [grip.clone().add(v(0, 0.08, 0)), grip.clone().add(v(0, -0.08, 0))]),
    ),
    rods('frame', 0.022, ({ arms }) =>
      arms.map(({ grip }, i) => [
        v(i === 0 ? 0.24 : -0.24, 0.2, 0.72),
        grip.clone().add(v(0, -0.08, 0)),
      ]),
    ),
    rods('frame', 0.03, () => [
      [v(0, 0.9, 0.27), v(0, 0.2, 0.72)],
      [v(0.24, 0.2, 0.72), v(-0.24, 0.2, 0.72)],
      [v(0, 0.2, 0.72), v(0, 0.02, 0.72)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.75, 0.2),
      [112, 10, 3.7],
      'Pull the handles towards you, pause, and return slowly.',
      'מושכים את הידיות אליכם, עוצרים לרגע ומחזירים לאט.',
    ),
    view(
      'back',
      at.chest,
      [155, 14, 2.2],
      'Squeeze your shoulder blades together.',
      'מקרבים את השכמות זו לזו.',
    ),
    view(
      'chest',
      at.chest,
      [78, 8, 2.2],
      'Your chest stays against the pad.',
      'החזה נשאר צמוד לכרית.',
    ),
  ],
};

/** Right hand and knee on a bench along the z axis, left foot on the floor. */
export const onBench: Body = {
  hips: v(0.08, 0.895, -0.2),
  lean: 79,
  look: 8,
  legs: [
    stand({ x: 0.25, z: -0.18, toesOut: 4 }),
    { ankle: v(-0.02, 0.5, -0.5), knee: v(0, -1, 0.4), toes: v(0, -0.2, -1) },
  ],
};
export const onBenchArm = {
  grip: v(-0.1, 0.46, 0.33),
  elbow: v(-0.4, 0, -1),
  palm: v(0, -1, 0),
  fingers: FORWARD,
};

const dumbbellRow: Motion = {
  muscles: { main: ['lats', 'upperBack'], helping: ['biceps', 'forearms', 'core'] },
  tempo: [1.1, 0.3, 1.7, 0.4],
  pose: (p) => ({
    ...onBench,
    arms: [
      {
        grip: v(0.27, lerp(0.42, 0.83, p), lerp(0.25, -0.02, p)),
        elbow: v(0.12, 0.5, -1),
        palm: PALMS_IN,
      },
      onBenchArm,
    ],
  }),
  props: () => [dumbbells({ hands: [0] }), bench({ from: -0.66, to: 0.52 })],
  views: [
    view(
      'full',
      spot(0.65),
      [60, 12, 3.6],
      'Pull the dumbbell towards your hip, then lower it slowly.',
      'מושכים את המשקולת לכיוון האגן ומורידים לאט.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [95, 10, 2.2],
      'Lead with your elbow, close to your body.',
      'המרפק מוביל את התנועה, קרוב לגוף.',
    ),
    view(
      'back',
      at.core,
      [100, 22, 2.4],
      "Back stays flat. Don't turn your body to lift.",
      'הגב שטוח. לא מסובבים את הגוף כדי להרים.',
      'straightBack',
    ),
  ],
};

const chestSupportedRow: Motion = {
  muscles: { main: ['upperBack', 'lats'], helping: ['biceps', 'shoulders', 'forearms'] },
  tempo: [1.1, 0.4, 1.7, 0.3],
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
      both(lerp(0.23, 0.29, p), lerp(0.46, 0.78, p), lerp(0.08, -0.14, p)),
      v(0.5, 0.5, -1),
      PALMS_IN,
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
      spot(0.7, -0.1),
      [108, 12, 3.6],
      'Pull the dumbbells up beside your body and lower them slowly.',
      'מושכים את המשקולות לצדי הגוף ומורידים לאט.',
    ),
    view(
      'back',
      at.chest,
      [160, 26, 2.2],
      'Bring your shoulder blades together at the top.',
      'מקרבים את השכמות בסוף התנועה.',
    ),
    view(
      'chest',
      at.chest,
      [78, 6, 2.2],
      'Chest stays on the bench, so your lower back can rest.',
      'החזה נשאר על הספסל, וכך הגב התחתון נח.',
    ),
  ],
};

const chinUp: Motion = {
  muscles: { main: ['lats', 'biceps'], helping: ['upperBack', 'forearms', 'core'] },
  tempo: [1.6, 0.3, 2, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, lerp(1.22, 1.64, p), lerp(-0.05, -0.12, p)),
        lean: lerp(0, -10, p),
        look: lerp(0, 12, p),
        legs: bothLegs({ swing: lerp(4, 12, p), bend: lerp(22, 40, p), point: 35 }),
      },
      both(0.16, 2.25, 0),
      v(0.3, -1, lerp(0.6, 0.35, p)),
      v(0, 0, -1),
    ),
  props: () => [pullUpBar({ height: 2.25 })],
  views: [
    view(
      'full',
      spot(1.28),
      [38, 2, 4.9],
      'Palms towards you. Pull until your chin is above the bar.',
      'כפות הידיים אליכם. מושכים עד שהסנטר מעל המוט.',
    ),
    view(
      'elbows',
      at.chest,
      [28, 0, 2.7],
      'Pull your elbows down to your sides.',
      'מושכים את המרפקים למטה לצדי הגוף.',
    ),
    view(
      'back',
      at.chest,
      [172, 8, 2.5],
      'Lower yourself slowly until your arms are almost straight.',
      'יורדים לאט עד שהידיים כמעט ישרות.',
    ),
  ],
};

const assistedPullUp: Motion = {
  muscles: { main: ['lats'], helping: ['biceps', 'upperBack', 'forearms'] },
  tempo: [1.5, 0.3, 1.9, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, lerp(1.22, 1.64, p), lerp(-0.04, -0.1, p)),
        lean: lerp(0, -9, p),
        look: lerp(0, 10, p),
        legs: bothLegs({ swing: 4, bend: 92, point: 30 }),
      },
      both(0.34, 2.25, 0),
      v(0.6, -1, lerp(0.35, -0.1, p)),
      FORWARD,
    ),
  props: () => {
    const pad = ({ legs }: { legs: { joint: { y: number; z: number } }[] }) =>
      v(0, legs[0]!.joint.y - 0.105, legs[0]!.joint.z - 0.06);
    return [
      pullUpBar({ height: 2.25 }),
      moving(box({ size: [0.36, 0.07, 0.26], at: [0, 0, 0] }), pad),
      rods('frame', 0.025, (body) => {
        const under = pad(body).add(v(0, -0.04, 0));
        return [[under, v(0, under.y - 0.1, 0.62)]];
      }),
      box({ size: [0.1, 1.7, 0.1], at: [0, 0.85, 0.66], kind: 'frame' }),
      box({ size: [0.6, 0.04, 0.5], at: [0, 0.02, 0.6], kind: 'frame' }),
    ];
  },
  views: [
    view(
      'full',
      spot(1.25),
      [140, 3, 4.9],
      'Kneel on the pad. It pushes you up and makes the pull easier.',
      'כורעים על המשטח. הוא דוחף אתכם למעלה ומקל על המשיכה.',
    ),
    view(
      'back',
      at.chest,
      [172, 8, 2.5],
      'Start by pulling your shoulder blades down.',
      'מתחילים במשיכת השכמות למטה.',
    ),
    view(
      'knees',
      at.knees,
      [110, 8, 2.4],
      'Both knees stay on the pad. Go up and down slowly.',
      'שתי הברכיים נשארות על המשטח. עולים ויורדים לאט.',
    ),
  ],
};

const invertedRow: Motion = {
  muscles: { main: ['upperBack', 'lats'], helping: ['biceps', 'core', 'glutes'] },
  tempo: [1.3, 0.3, 1.7, 0.4],
  pose: (p) => {
    const rise = lerp(12.5, 31, p);
    const a = degToRad(rise);
    const ankle = v(0.08, 0.1, 1.2);
    return grab(
      {
        hips: ankle
          .clone()
          .setX(0)
          .add(v(0, Math.sin(a), -Math.cos(a)).multiplyScalar(0.846)),
        lean: rise - 90,
        look: -6,
        legs: bothLegs({ ankle, knee: v(0, 1, 0), toes: v(0.1, 1, 0.3) }),
      },
      both(0.31, 0.96, 0.14),
      v(0.6, -1, 0.2),
      FORWARD,
    );
  },
  props: () => [pullUpBar({ height: 0.96, z: 0.14 })],
  views: [
    view(
      'full',
      spot(0.5, 0.45),
      [52, 14, 3.8],
      'Hang under the bar and pull your chest up to it.',
      'נתלים מתחת למוט ומושכים אליו את החזה.',
    ),
    view(
      'back',
      spot(0.5, 0.45),
      [90, 5, 3.7],
      'Body straight from heels to head, like a plank.',
      'הגוף ישר מהעקבים עד הראש, כמו בפלאנק.',
      'straightBody',
    ),
    view(
      'shoulders',
      at.chest,
      [140, 20, 2.1],
      'Bring your shoulder blades together at the top.',
      'מקרבים את השכמות בסוף המשיכה.',
    ),
  ],
};

const straightArmPulldown: Motion = {
  muscles: { main: ['lats'], helping: ['triceps', 'core', 'upperBack'] },
  tempo: [1.4, 0.4, 1.9, 0.3],
  pose: (p) => ({
    hips: v(0, 0.9, -0.16),
    lean: lerp(24, 14, p),
    look: 8,
    arms: bothArms({ swing: lerp(134, 26, p), out: 3, bend: 12, palm: 180 }),
    legs: bothLegs(stand({ x: 0.13 })),
  }),
  props: () => [cable({ from: v(0, 2.05, 0.8), handle: 0.26, post: 1.0 })],
  views: [
    view(
      'full',
      spot(1.05, 0.2),
      [100, 8, 4.5],
      'Pull the bar down to your thighs with almost straight arms.',
      'מושכים את המוט אל הירכיים בידיים כמעט ישרות.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [84, 8, 2.2],
      'Elbows stay almost straight and do not bend more.',
      'המרפקים כמעט ישרים ולא מתכופפים יותר.',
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

const bandRow: Motion = {
  muscles: { main: ['upperBack', 'lats'], helping: ['biceps', 'forearms'] },
  tempo: [1.2, 0.4, 1.6, 0.3],
  pose: (p) =>
    grab(
      { ...standing, hips: v(0, 0.91, -0.05), lean: 4, legs: bothLegs(stand({ x: 0.14 })) },
      both(lerp(0.14, 0.23, p), lerp(1.2, 1.08, p), lerp(0.56, 0.1, p)),
      v(0.35, -0.6, -1),
      PALMS_IN,
    ),
  props: () => [
    rods('band', 0.009, ({ arms }) => arms.map(({ grip }) => [v(0, 1.1, 1.15), grip])),
    rods('frame', 0.03, () => [[v(0, 1.35, 1.17), v(0, 0.02, 1.17)]]),
  ],
  views: [
    view(
      'full',
      spot(0.9, 0.3),
      [108, 8, 4],
      'Pull your elbows back, pause, and let the band return slowly.',
      'מושכים את המרפקים לאחור, עוצרים ומחזירים את הגומייה לאט.',
    ),
    view(
      'back',
      at.chest,
      [155, 14, 2.3],
      'Squeeze your shoulder blades together.',
      'מקרבים את השכמות זו לזו.',
    ),
    view(
      'core',
      at.core,
      [90, 4, 2.6],
      "Stand tall and don't lean back.",
      'עומדים זקוף ולא נשענים לאחור.',
      'straightBack',
    ),
  ],
};

const bandPullApart: Motion = {
  muscles: { main: ['upperBack'], helping: ['shoulders'] },
  tempo: [1.1, 0.4, 1.5, 0.3],
  pose: (p) => ({
    ...standing,
    arms: bothArms({ swing: 86, out: lerp(2, 78, p), bend: 5, palm: 180 }),
  }),
  props: () => [rods('band', 0.011, ({ arms }) => [[arms[0].grip, arms[1].grip]])],
  views: [
    view(
      'full',
      spot(0.9),
      [32, 10, 3.8],
      'Stretch the band apart until it is close to your chest.',
      'מותחים את הגומייה לצדדים עד שהיא קרובה לחזה.',
    ),
    view(
      'back',
      at.chest,
      [165, 12, 2.5],
      'Feel your shoulder blades come together.',
      'מרגישים את השכמות מתקרבות זו לזו.',
    ),
    view(
      'shoulders',
      at.chest,
      [5, 10, 2.5],
      'Shoulders stay low, away from your ears.',
      'הכתפיים נמוכות, רחוק מהאוזניים.',
    ),
  ],
};

const backExtension: Motion = {
  muscles: { main: ['lowerBack', 'glutes'], helping: ['hamstrings'] },
  tempo: [1.6, 0.5, 2, 0.3],
  pose: (p) =>
    handsOnChest({
      hips: v(0, 0.92, 0),
      lean: lerp(122, 46, p),
      look: 6,
      legs: bothLegs({
        ankle: v(0.1, 0.33, -0.595),
        knee: v(0, -0.7, 0.7),
        toes: v(0.05, -0.7, 0.7),
      }),
    }),
  props: () => [
    box({ size: [0.4, 0.26, 0.1], at: [0, 0.73, 0.04], tilt: 45 }),
    box({ size: [0.4, 0.03, 0.3], at: [0, 0.19, -0.56], tilt: -45, kind: 'frame' }),
    rods('padding', 0.045, ({ legs }) => {
      const behind = legs[0].end.clone().add(v(-legs[0].end.x, 0.1, -0.06));
      return [[behind.clone().add(v(0.24, 0, 0)), behind.add(v(-0.24, 0, 0))]];
    }),
    rods('frame', 0.03, () => [
      [v(0, 0.7, 0.04), v(0, 0.04, -0.62)],
      [v(0, 0.7, 0.04), v(0, 0.04, 0.4)],
      [v(0, 0.03, -0.75), v(0, 0.03, 0.5)],
      [v(0.3, 0.03, 0.5), v(-0.3, 0.03, 0.5)],
      [v(0.3, 0.03, -0.75), v(-0.3, 0.03, -0.75)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.75),
      [72, 8, 3.8],
      'Bend forward from your hips, then rise to a straight line.',
      'מתכופפים קדימה מהאגן ועולים עד קו ישר.',
    ),
    view(
      'back',
      at.core,
      [115, 14, 2.5],
      "Back stays straight. Don't bend backwards at the top.",
      'הגב ישר. לא נוטים לאחור בסוף העלייה.',
      'straightBack',
    ),
    view(
      'hips',
      at.hips,
      [88, 6, 2.2],
      'The pad is just below your hips, so you can bend freely.',
      'הכרית מעט מתחת לאגן, כדי שאפשר יהיה להתכופף בחופשיות.',
    ),
  ],
};

const superman: Motion = {
  muscles: { main: ['lowerBack', 'glutes'], helping: ['upperBack', 'hamstrings', 'shoulders'] },
  tempo: [1.2, 0.8, 1.5, 0.5],
  pose: (p) => ({
    hips: v(0, 0.12, 0),
    lean: 90,
    curl: -17 * p,
    look: 4,
    arms: bothArms({ swing: lerp(173, 179, p), out: 8, bend: 4, palm: 180 }),
    legs: bothLegs({ swing: lerp(-1, -13, p), bend: 3, point: 78 }),
  }),
  props: () => [mat({ from: -1.02, to: 1.05 })],
  views: [
    view(
      'full',
      spot(0.2, 0.1),
      [62, 14, 4.4],
      'Lift your arms, chest and legs a little, hold, and lower slowly.',
      'מרימים מעט ידיים, חזה ורגליים, מחזיקים ומורידים לאט.',
    ),
    view(
      'back',
      at.core,
      [100, 20, 2.2],
      'A small lift is enough. It should not hurt your back.',
      'הרמה קטנה מספיקה. זה לא אמור להכאיב בגב.',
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

export const back = {
  'close-grip-lat-pulldown': closeGripPulldown,
  'seated-row-machine': seatedRowMachine,
  'dumbbell-row': dumbbellRow,
  'chest-supported-row': chestSupportedRow,
  'chin-up': chinUp,
  'assisted-pull-up': assistedPullUp,
  'inverted-row': invertedRow,
  'straight-arm-pulldown': straightArmPulldown,
  'band-row': bandRow,
  'band-pull-apart': bandPullApart,
  'back-extension': backExtension,
  superman,
} satisfies Record<string, Motion>;
