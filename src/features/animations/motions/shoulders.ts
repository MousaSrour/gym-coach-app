import type { Motion } from '../motion';
import { ramp } from '../muscles';
import { backrest, barbell, betweenHands, cable, dumbbells, mat, rods, seat } from '../props';
import { bothArms, bothLegs } from '../skeleton';
import {
  at,
  both,
  FORWARD,
  grab,
  handsOnHips,
  lerp,
  sitting,
  spot,
  stand,
  STANDING,
  v,
  view,
  type Body,
} from './helpers';

const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };
export const chair: Body = { hips: v(0, 0.555, 0), lean: -6, legs: sitting() };
export const chairProps = () => [...seat(chair.hips), backrest(chair.hips, chair.lean)];

const overheadPress: Motion = {
  muscles: { main: ['shoulders'], helping: ['triceps', 'upperBack', 'core'] },
  tempo: [1.5, 0.3, 1.9, 0.5],
  pose: (p) =>
    grab(
      { ...standing, lean: lerp(-4, 2, p) },
      both(0.25, lerp(1.4, 1.96, p), 0.15 - 0.17 * ramp(p, 0.55, 1)),
      v(0.4, -1, 0.4),
      FORWARD,
    ),
  props: () => [barbell()],
  views: [
    view(
      'full',
      spot(1.1),
      [35, 4, 4.8],
      'Press the bar straight up over your head and lower it to your shoulders.',
      'דוחפים את המוט ישר מעל הראש ומורידים אל הכתפיים.',
    ),
    view(
      'head',
      at.head,
      [52, 2, 2.9],
      'The bar passes close to your face. At the top it is above your ears.',
      'המוט עובר קרוב לפנים. למעלה הוא מעל האוזניים.',
    ),
    view(
      'back',
      at.core,
      [94, 4, 2.9],
      "Tighten belly and glutes. Don't lean back.",
      'מכווצים בטן וישבן. לא נשענים לאחור.',
      'straightBack',
    ),
  ],
};

const arnoldPress: Motion = {
  muscles: { main: ['shoulders'], helping: ['triceps', 'upperBack'] },
  tempo: [1.7, 0.3, 2, 0.4],
  pose: (p) =>
    grab(
      chair,
      both(
        lerp(0.12, 0.2, p) + 0.2 * Math.sin(Math.PI * p),
        lerp(1.06, 1.59, p),
        lerp(0.22, -0.03, p),
      ),
      v(lerp(0.25, 0.8, p), -1, lerp(0.9, 0.2, p)),
      v(-Math.sin(Math.PI * p), 0, -Math.cos(Math.PI * p)),
    ),
  props: () => [dumbbells(), ...chairProps()],
  views: [
    view(
      'full',
      spot(0.95, 0.05),
      [28, 8, 4],
      'Turn your palms forward while you press up, and back on the way down.',
      'מסובבים את כפות הידיים קדימה בזמן הדחיפה, וחזרה בירידה.',
    ),
    view(
      'hands',
      at.hands,
      [12, 6, 2.5],
      'At the bottom your palms face you. At the top they face forward.',
      'למטה כפות הידיים פונות אליכם. למעלה הן פונות קדימה.',
    ),
    view(
      'back',
      at.core,
      [94, 6, 2.6],
      'Back stays on the backrest. Turn slowly, without swinging.',
      'הגב צמוד למשענת. מסובבים לאט, בלי תנופה.',
    ),
  ],
};

const frontRaise: Motion = {
  muscles: { main: ['shoulders'], helping: ['chest', 'core'] },
  tempo: [1.3, 0.4, 1.9, 0.4],
  pose: (p) => ({
    ...standing,
    arms: bothArms({ swing: lerp(16, 90, p), out: 5, bend: 8, palm: 180 }),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.88),
      [55, 6, 3.7],
      'Raise your arms forward up to shoulder height, and lower slowly.',
      'מרימים את הידיים קדימה עד גובה הכתפיים ומורידים לאט.',
    ),
    view(
      'shoulders',
      at.chest,
      [35, 10, 2.5],
      "Don't go above your shoulders. Keep them low.",
      'לא עולים מעל גובה הכתפיים. הכתפיים נשארות נמוכות.',
    ),
    view(
      'back',
      at.core,
      [92, 4, 2.6],
      "Stand still. Don't lean back to lift.",
      'עומדים יציב. לא נשענים לאחור כדי להרים.',
      'straightBack',
    ),
  ],
};

const rearDeltFly: Motion = {
  muscles: { main: ['upperBack', 'shoulders'], helping: ['lowerBack'] },
  tempo: [1.2, 0.4, 1.8, 0.4],
  pose: (p) => ({
    hips: v(0, 0.83, -0.26),
    lean: 62,
    look: 12,
    arms: bothArms({ swing: 64, out: lerp(4, 80, p), bend: 16, turn: 90, palm: 0 }),
    legs: bothLegs(stand({ x: 0.13 })),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.75),
      [36, 14, 3.7],
      'Open your arms to the sides like wings, then lower them slowly.',
      'פותחים את הידיים לצדדים כמו כנפיים ומורידים לאט.',
    ),
    view(
      'back',
      at.chest,
      [162, 34, 2.3],
      'Bring your shoulder blades together.',
      'מקרבים את השכמות זו לזו.',
    ),
    view(
      'core',
      at.core,
      [92, 6, 2.5],
      'Lean forward with a straight back and stay there.',
      'נוטים קדימה עם גב ישר ונשארים כך.',
      'straightBack',
    ),
  ],
};

const dumbbellShrug: Motion = {
  muscles: { main: ['upperBack'], helping: ['forearms', 'shoulders'] },
  tempo: [0.9, 0.5, 1.2, 0.4],
  pose: (p) => ({
    ...standing,
    shrug: 0.055 * p,
    arms: bothArms({ swing: 2, out: 7, bend: 4 }),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.88),
      [28, 6, 3.6],
      'Lift your shoulders towards your ears, hold, and lower slowly.',
      'מרימים את הכתפיים לכיוון האוזניים, מחזיקים ומורידים לאט.',
    ),
    view(
      'shoulders',
      at.chest,
      [12, 8, 2],
      "Straight up and down. Don't roll your shoulders.",
      'ישר למעלה ולמטה. לא מגלגלים את הכתפיים.',
    ),
    view(
      'elbows',
      at.core,
      [78, 6, 2.2],
      'Arms stay straight and only hold the weight.',
      'הידיים נשארות ישרות ורק מחזיקות את המשקל.',
    ),
  ],
};

const shoulderPressMachine: Motion = {
  muscles: { main: ['shoulders'], helping: ['triceps', 'upperBack'] },
  tempo: [1.3, 0.3, 1.8, 0.4],
  pose: (p) =>
    grab(
      chair,
      both(lerp(0.34, 0.27, p), lerp(1.1, 1.58, p), lerp(0.05, 0.02, p)),
      v(0.9, -1, 0.15),
      FORWARD,
    ),
  props: () => [
    ...chairProps(),
    rods('rubber', 0.018, ({ arms }) =>
      arms.map(({ grip }) => [grip.clone().add(v(0.08, 0, 0)), grip.clone().add(v(-0.08, 0, 0))]),
    ),
    rods('frame', 0.022, ({ arms }) =>
      arms.map(({ grip }, i) => {
        const side = i === 0 ? 1 : -1;
        return [v(side * 0.46, 1.25, -0.6), v(grip.x + side * 0.08, grip.y, grip.z)];
      }),
    ),
    rods('frame', 0.03, () => [
      [v(0.46, 1.25, -0.6), v(-0.46, 1.25, -0.6)],
      [v(0, 1.25, -0.6), v(0, 0.02, -0.6)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.95),
      [38, 8, 4],
      'Push the handles up and lower them to shoulder height.',
      'דוחפים את הידיות למעלה ומורידים עד גובה הכתפיים.',
    ),
    view(
      'elbows',
      at.chest,
      [10, 8, 2.5],
      "Elbows under your hands. Don't lock them at the top.",
      'המרפקים מתחת לידיים. לא נועלים אותם למעלה.',
    ),
    view('back', at.core, [80, 6, 2.6], 'Keep your back against the pad.', 'הגב נשאר צמוד למשענת.'),
  ],
};

const cableLateralRaise: Motion = {
  muscles: { main: ['shoulders'], helping: ['upperBack'] },
  tempo: [1.3, 0.4, 1.9, 0.4],
  pose: (p) => ({
    ...standing,
    arms: [
      { swing: lerp(26, 14, p), out: lerp(-14, 82, p), bend: 12 },
      handsOnHips(standing).arms[1],
    ],
  }),
  props: () => [
    cable({
      from: v(-0.85, 0.14, 0.24),
      post: 0.12,
      handle: 0.045,
      to: ({ arms }) => arms[0].grip.clone(),
    }),
  ],
  views: [
    view(
      'full',
      spot(0.88, 0),
      [14, 6, 4],
      'Raise your arm to the side up to shoulder height, and lower slowly.',
      'מרימים את היד לצד עד גובה הכתף ומורידים לאט.',
    ),
    view(
      'shoulders',
      at.chest,
      [4, 8, 2.5],
      'The shoulder stays low and only the arm moves.',
      'הכתף נשארת נמוכה ורק היד זזה.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [40, 10, 2],
      'The elbow is a little bent and leads the way.',
      'המרפק כפוף מעט ומוביל את התנועה.',
    ),
  ],
};

const facePull: Motion = {
  muscles: { main: ['upperBack', 'shoulders'], helping: ['biceps'] },
  tempo: [1.2, 0.5, 1.7, 0.3],
  pose: (p) =>
    grab(
      { hips: v(0, 0.91, -0.08), lean: -3, legs: bothLegs(stand({ x: 0.14, z: -0.02 })) },
      both(lerp(0.07, 0.25, p), lerp(1.45, 1.56, p), lerp(0.46, 0.14, p)),
      v(1, lerp(-0.6, -0.1, p), -0.2),
      PALMS_IN,
    ),
  props: () => [
    cable({
      from: v(0, 1.62, 1.1),
      handle: 0,
      to: (body) => betweenHands(body).add(v(0, 0.01, 0.1)),
    }),
    rods('rubber', 0.013, (body) => {
      const knot = betweenHands(body).add(v(0, 0.01, 0.1));
      return body.arms.map(({ grip }) => [knot, grip]);
    }),
  ],
  views: [
    view(
      'full',
      spot(0.95, 0.3),
      [112, 8, 4.1],
      'Pull the rope towards your face and spread its ends apart.',
      'מושכים את החבל לכיוון הפנים ופותחים את הקצוות לצדדים.',
    ),
    view(
      'elbows',
      at.chest,
      [150, 16, 2.5],
      'Elbows stay high, level with your shoulders.',
      'המרפקים גבוהים, בגובה הכתפיים.',
    ),
    view(
      'head',
      at.head,
      [70, 8, 2.3],
      'Hands end beside your ears. Squeeze, then return slowly.',
      'הידיים מסיימות ליד האוזניים. מכווצים וחוזרים לאט.',
    ),
  ],
};
const PALMS_IN = v(-1, 0, 0);

const pikePushUp: Motion = {
  muscles: { main: ['shoulders', 'triceps'], helping: ['upperBack', 'core'] },
  tempo: [1.8, 0.2, 1.4, 0.5],
  pose: (p) => ({
    hips: v(0, lerp(0.9, 0.81, p), lerp(-0.1, -0.03, p)),
    lean: lerp(149, 154, p),
    arms: bothArms({
      grip: v(0.25, 0.032, 0.42),
      elbow: v(0.8, 0.5, -0.5),
      palm: v(0, -1, 0),
      fingers: FORWARD,
    }),
    legs: bothLegs({ ankle: v(0.08, 0.195, -0.54), knee: v(0, -0.5, 1), toes: v(0, -0.94, 0.34) }),
  }),
  props: () => [mat({ from: -0.85, to: 0.8 })],
  views: [
    view(
      'full',
      spot(0.45, -0.05),
      [66, 10, 3.5],
      'Hips high. Lower your head towards the floor and push back up.',
      'האגן גבוה. מורידים את הראש לכיוון הרצפה ודוחפים חזרה.',
    ),
    view(
      'hips',
      at.hips,
      [90, 6, 3.4],
      'Keep the shape of a triangle the whole time.',
      'שומרים על צורת משולש לאורך כל התרגיל.',
    ),
    view(
      'elbows',
      at.elbows,
      [35, 22, 2],
      'Elbows point back at an angle. Head goes slightly in front of your hands.',
      'המרפקים פונים לאחור באלכסון. הראש מגיע מעט לפני הידיים.',
    ),
  ],
};

const bandExternalRotation: Motion = {
  muscles: { main: ['shoulders'], helping: ['upperBack'] },
  tempo: [1.3, 0.4, 1.7, 0.4],
  pose: (p) => ({
    ...standing,
    arms: [
      { swing: 3, out: 3, bend: 90, turn: lerp(58, -38, p), palm: 90 },
      handsOnHips(standing).arms[1],
    ],
  }),
  props: () => [
    rods('band', 0.009, ({ arms }) => [[v(-0.85, 1.12, 0.26), arms[0].grip]]),
    rods('frame', 0.03, () => [[v(-0.87, 1.35, 0.26), v(-0.87, 0.02, 0.26)]]),
  ],
  views: [
    view(
      'full',
      spot(0.88),
      [10, 10, 3.8],
      'Turn your lower arm outwards against the band, and return slowly.',
      'מסובבים את האמה החוצה כנגד הגומייה וחוזרים לאט.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [25, 24, 1.8],
      'The elbow stays bent and close to your body.',
      'המרפק נשאר כפוף וצמוד לגוף.',
    ),
    view(
      'shoulders',
      at.chest,
      [4, 8, 2.3],
      'A light band is enough. The movement is small.',
      'גומייה קלה מספיקה. התנועה קטנה.',
    ),
  ],
};

export const shoulders = {
  'overhead-press': overheadPress,
  'arnold-press': arnoldPress,
  'front-raise': frontRaise,
  'rear-delt-fly': rearDeltFly,
  'dumbbell-shrug': dumbbellShrug,
  'shoulder-press-machine': shoulderPressMachine,
  'cable-lateral-raise': cableLateralRaise,
  'face-pull': facePull,
  'pike-push-up': pikePushUp,
  'band-external-rotation': bandExternalRotation,
} satisfies Record<string, Motion>;
