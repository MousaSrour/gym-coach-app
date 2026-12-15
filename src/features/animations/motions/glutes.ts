import type { Motion } from '../motion';
import { barbell, cable, dumbbells, floorMarks, mat, rods } from '../props';
import { bothArms, bothLegs } from '../skeleton';
import { at, both, grab, handsOnChest, lerp, spot, stand, track, v, view } from './helpers';
import { armsOnFloor, bridge, thighMachine } from './legMachines';

const dumbbellRomanianDeadlift: Motion = {
  muscles: { main: ['hamstrings', 'glutes'], helping: ['lowerBack', 'forearms'] },
  tempo: [1.9, 0.3, 1.5, 0.5],
  pose: (p) => ({
    hips: v(0, lerp(0.925, 0.865, p), lerp(-0.03, -0.27, p)),
    lean: lerp(2, 74, p),
    look: 8 * p,
    arms: bothArms({ swing: lerp(10, 74, p), out: 5, bend: 6, palm: 180 }),
    legs: bothLegs(stand({ x: 0.12 })),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.88),
      [62, 8, 3.8],
      'Push your hips back and slide the dumbbells down your legs, then stand up.',
      'דוחפים את האגן לאחור ומחליקים את המשקולות לאורך הרגליים, ואז עולים.',
    ),
    view(
      'back',
      at.core,
      [94, 6, 2.5],
      'Back stays flat from your hips to your head.',
      'הגב שטוח מהאגן עד הראש.',
      'straightBack',
    ),
    view(
      'knees',
      at.knees,
      [80, 6, 2.4],
      'Knees a little bent. The movement is in the hips.',
      'הברכיים כפופות מעט. התנועה היא מהאגן.',
    ),
  ],
};

const singleLegRomanianDeadlift: Motion = {
  muscles: { main: ['hamstrings', 'glutes'], helping: ['lowerBack', 'core'] },
  tempo: [1.9, 0.3, 1.6, 0.6],
  pose: (p) => ({
    hips: v(0, lerp(0.925, 0.9, p), lerp(-0.02, -0.1, p)),
    lean: lerp(2, 74, p),
    look: 6 * p,
    arms: bothArms({ swing: lerp(5, 74, p), out: 6, bend: 6, palm: lerp(90, 160, p) }),
    legs: [
      stand({ x: 0.07, z: -0.03, toesOut: 2 }),
      { swing: lerp(6, -2, p), bend: lerp(48, 8, p), point: 5 },
    ],
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.9, -0.1),
      [66, 8, 4.1],
      'Lean forward on one leg while the other one goes back, then stand up.',
      'נוטים קדימה על רגל אחת בזמן שהשנייה הולכת לאחור, ואז עולים.',
    ),
    view(
      'back',
      spot(0.85, -0.1),
      [90, 4, 3.8],
      'Body and back leg move together, like a seesaw.',
      'הגוף והרגל האחורית זזים יחד, כמו נדנדה.',
    ),
    view(
      'hips',
      at.hips,
      [170, 14, 2.7],
      "Hips stay level. Don't open them to the side.",
      'האגן מאוזן. לא פותחים אותו לצד.',
    ),
  ],
};

const sumoDeadlift: Motion = {
  muscles: { main: ['glutes', 'adductors', 'quads'], helping: ['hamstrings', 'lowerBack'] },
  tempo: [1.5, 0.4, 1.7, 0.6],
  pose: (p) =>
    grab(
      {
        hips: v(0, lerp(0.5, 0.855, p), lerp(-0.19, -0.02, p)),
        lean: lerp(46, 0, p),
        look: lerp(12, 0, p),
        legs: bothLegs({ ...stand({ x: 0.4, z: 0, toesOut: 34 }), knee: v(1, 0.1, 0.75) }),
      },
      both(0.14, lerp(0.225, 0.715, p), lerp(0.08, 0.11, p)),
      v(0.6, 0, -1),
      v(0, 0, -1),
    ),
  props: () => [barbell({ plates: 0.22 })],
  views: [
    view(
      'full',
      spot(0.75),
      [24, 8, 4.1],
      'Feet wide, hands between your knees. Push the floor away and stand up.',
      'רגליים רחבות, ידיים בין הברכיים. דוחפים את הרצפה ועולים.',
    ),
    view(
      'knees',
      at.knees,
      [6, 8, 2.8],
      'Knees open in the direction of your toes.',
      'הברכיים נפתחות בכיוון האצבעות.',
      'kneesOverToes',
    ),
    view(
      'back',
      at.core,
      [132, 14, 3],
      'Chest up and back straight before you start to lift.',
      'החזה למעלה והגב ישר עוד לפני ההרמה.',
      'straightBack',
    ),
  ],
};

const singleLegGluteBridge: Motion = {
  muscles: { main: ['glutes'], helping: ['hamstrings', 'core'] },
  tempo: [1.2, 0.6, 1.5, 0.4],
  pose: (p) => ({
    ...bridge(lerp(0, 29, p)),
    arms: armsOnFloor,
    legs: [
      { ...stand({ x: 0.1, z: 0.36, toesOut: 2 }), knee: v(0, 1, 0.1) },
      { swing: lerp(42, 4, p), bend: 6, point: 10 },
    ],
  }),
  props: () => [mat({ from: -0.95, to: 0.6 })],
  views: [
    view(
      'full',
      spot(0.3),
      [62, 12, 3.8],
      'Push through one heel and lift your hips. The other leg stays straight.',
      'דוחפים דרך עקב אחד ומרימים את האגן. הרגל השנייה ישרה.',
    ),
    view(
      'hips',
      at.hips,
      [86, 8, 2.4],
      'At the top: a straight line from shoulders to knee.',
      'למעלה: קו ישר מהכתפיים עד הברך.',
    ),
    view(
      'core',
      at.core,
      [12, 22, 2.8],
      'Both sides of your hips stay at the same height.',
      'שני צדי האגן נשארים באותו גובה.',
    ),
  ],
};

const cableKickback: Motion = {
  muscles: { main: ['glutes'], helping: ['hamstrings', 'core'] },
  tempo: [1.1, 0.4, 1.7, 0.3],
  pose: (p) =>
    grab(
      {
        hips: v(0, 0.915, -0.06),
        lean: 24,
        look: 10,
        legs: [
          { swing: lerp(50, -16, p), bend: lerp(44, 10, p * p), point: lerp(-18, 0, p) },
          stand({ x: -0.07, z: -0.08, toesOut: 0 }),
        ],
      },
      both(0.08, 1.12, 0.64),
      v(0.8, -0.8, 0),
      v(-1, 0, 0),
    ),
  props: () => [
    cable({ from: v(0, 0.13, 0.6), post: 0.72, handle: 0, to: ({ legs }) => legs[0].end.clone() }),
    rods('rubber', 0.016, () => [
      [v(0.12, 1.12, 0.66), v(-0.12, 1.12, 0.66)],
      [v(0, 1.12, 0.66), v(0, 1.12, 0.72)],
    ]),
    rods('rubber', 0.062, ({ legs: [{ end, joint }] }) => [
      [end.clone().lerp(joint, 0.02), end.clone().lerp(joint, 0.14)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.85, 0.05),
      [78, 8, 4],
      'Push one leg back against the cable, then return slowly.',
      'דוחפים רגל אחת לאחור נגד הכבל וחוזרים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [100, 10, 2.5],
      'Squeeze your glutes at the end. A small movement is enough.',
      'מכווצים את הישבן בסוף. תנועה קטנה מספיקה.',
    ),
    view(
      'back',
      at.core,
      [94, 6, 2.6],
      "Your back doesn't move. Only the leg does.",
      'הגב לא זז. רק הרגל זזה.',
      'straightBack',
    ),
  ],
};

const cablePullThrough: Motion = {
  muscles: { main: ['glutes', 'hamstrings'], helping: ['lowerBack', 'core'] },
  tempo: [1.4, 0.5, 1.8, 0.3],
  pose: (p) =>
    grab(
      {
        hips: v(0, lerp(0.82, 0.9, p), lerp(-0.28, 0.02, p)),
        lean: lerp(70, 0, p),
        look: lerp(8, 0, p),
        legs: bothLegs({ ...stand({ x: 0.22, z: 0, toesOut: 14 }) }),
      },
      both(0.045, lerp(0.56, 0.8, p), lerp(-0.14, 0.19, p)),
      v(1, -0.2, -0.3),
      v(-1, 0, 0),
    ),
  props: () => [cable({ from: v(0, 0.3, -1.05), post: -1.2, handle: 0.07 })],
  views: [
    view(
      'full',
      spot(0.8, -0.3),
      [64, 8, 4.4],
      'Let the cable pull your hips back, then push them forward and stand tall.',
      'נותנים לכבל למשוך את האגן לאחור, ואז דוחפים אותו קדימה ועומדים זקוף.',
    ),
    view(
      'hips',
      at.hips,
      [92, 6, 2.6],
      'The power comes from the hips. Arms only hold the rope.',
      'הכוח מגיע מהאגן. הידיים רק מחזיקות את החבל.',
    ),
    view(
      'back',
      at.core,
      [100, 8, 2.7],
      "Back straight. Don't lean back at the top.",
      'הגב ישר. לא נשענים לאחור בסוף.',
      'straightBack',
    ),
  ],
};

const hipAbduction: Motion = {
  muscles: { main: ['glutes'], helping: [] },
  tempo: [1.3, 0.4, 2, 0.3],
  ...thighMachine((p) => lerp(4, 38, p), 1),
  views: [
    view(
      'full',
      spot(0.75, 0.1),
      [26, 14, 3.8],
      'Push your knees apart, pause, and close slowly.',
      'דוחפים את הברכיים החוצה, עוצרים וסוגרים לאט.',
    ),
    view(
      'knees',
      at.knees,
      [4, 24, 2.6],
      'Press the pads with the outside of your thighs.',
      'לוחצים על הכריות עם החלק החיצוני של הירכיים.',
    ),
    view(
      'back',
      at.core,
      [75, 8, 2.6],
      'Back against the pad. Stay in control on the way back.',
      'הגב צמוד למשענת. שומרים על שליטה בדרך חזרה.',
    ),
  ],
};

const SIDE_STEP = 0.3;
const bandLateralWalk: Motion = {
  muscles: { main: ['glutes'], helping: ['quads', 'adductors'] },
  tempo: [1.7, 0, 0, 0],
  isCycle: true,
  // The person stays in the middle of the picture, so the floor moves instead.
  pose: (t) => {
    const half = SIDE_STEP / 2;
    const left = track(t, [0.05, 0], [0.45, 1]);
    const right = track(t, [0.55, 0], [0.95, 1]);
    const foot = (x: number, lifted: number) => ({
      ankle: v(x, 0.085 + 0.05 * Math.sin(Math.PI * lifted), 0.02),
      knee: v(x < 0 ? -0.25 : 0.25, 0, 1),
      toes: v(x < 0 ? -0.08 : 0.08, 0, 1),
    });
    return handsOnChest({
      hips: v(0, 0.79, -0.17),
      lean: 20,
      look: 8,
      legs: [
        foot(half + SIDE_STEP * (left - t), left),
        foot(-half + SIDE_STEP * (right - t), right),
      ],
    });
  },
  props: () => [
    floorMarks(SIDE_STEP, (t) => -SIDE_STEP * t, { axis: 'x', width: 0.7, reach: 1.1 }),
    rods('band', 0.014, ({ legs }) => {
      // Around both legs, a little above the knees.
      const [left, right] = legs.map(({ start, joint }) => joint.clone().lerp(start, 0.2));
      const corner = (middle: typeof left, x: number, z: number) => middle!.clone().add(v(x, 0, z));
      return [
        [corner(left, 0.04, 0.075), corner(right, -0.04, 0.075)],
        [corner(left, 0.04, -0.075), corner(right, -0.04, -0.075)],
        [corner(left, 0.04, 0.075), corner(left, 0.085, 0)],
        [corner(left, 0.085, 0), corner(left, 0.04, -0.075)],
        [corner(right, -0.04, 0.075), corner(right, -0.085, 0)],
        [corner(right, -0.085, 0), corner(right, -0.04, -0.075)],
      ];
    }),
  ],
  views: [
    view(
      'full',
      spot(0.78),
      [16, 8, 3.8],
      'Walk sideways in small steps, with the band around your legs.',
      'הולכים הצידה בצעדים קטנים, עם הגומייה סביב הרגליים.',
    ),
    view(
      'knees',
      at.knees,
      [6, 8, 2.3],
      "Push your knees out, so the band doesn't pull them in.",
      'דוחפים את הברכיים החוצה כדי שהגומייה לא תמשוך אותן פנימה.',
    ),
    view(
      'hips',
      at.hips,
      [90, 6, 2.7],
      'Stay low the whole way, with your hips at the same height.',
      'נשארים נמוך לאורך כל הדרך, עם אגן באותו גובה.',
    ),
  ],
};

export const glutes = {
  'dumbbell-romanian-deadlift': dumbbellRomanianDeadlift,
  'single-leg-romanian-deadlift': singleLegRomanianDeadlift,
  'sumo-deadlift': sumoDeadlift,
  'single-leg-glute-bridge': singleLegGluteBridge,
  'cable-kickback': cableKickback,
  'cable-pull-through': cablePullThrough,
  'hip-abduction-machine': hipAbduction,
  'band-lateral-walk': bandLateralWalk,
} satisfies Record<string, Motion>;
