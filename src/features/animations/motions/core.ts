import type { Motion } from '../motion';
import { mat } from '../props';
import { bothArms, bothLegs } from '../skeleton';
import { at, lerp, LYING, pin, plank as straight, spot, stand, v, view } from './helpers';

/** Feet flat on the floor with bent knees, for exercises on the back. */
const kneesUp = bothLegs({ ...stand({ x: 0.12, z: 0.45 }), knee: v(0.02, 1, 0.1) });

const gluteBridge: Motion = {
  muscles: { main: ['glutes'], helping: ['hamstrings', 'core', 'lowerBack'] },
  tempo: [1.3, 0.7, 1.7, 0.4],
  pose: (p) =>
    pin(
      {
        hips: v(0, 0, 0),
        lean: lerp(-90, -117, p),
        curl: 8 * p,
        look: -19 * p,
        arms: bothArms({ swing: lerp(-8, -27, p), out: 16, bend: 4, palm: 180 }),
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
      [66, 14, 2.9],
      'Lift your hips until shoulders, hips and knees make one line.',
      'מרימים את האגן עד לקו ישר בין הכתפיים, האגן והברכיים.',
    ),
    view(
      'hips',
      at.hips,
      [90, 4, 1.9],
      'Squeeze your glutes at the top and hold for a moment.',
      'מכווצים את הישבן למעלה ומחזיקים לרגע.',
    ),
    view(
      'feet',
      spot(0.2, 0.4),
      [58, 14, 1.7],
      'Push through your heels. Knees stay hip-width apart.',
      'דוחפים מהעקבים. הברכיים ברוחב האגן.',
    ),
  ],
};

const plank: Motion = {
  muscles: { main: ['core'], helping: ['shoulders', 'glutes', 'quads', 'obliques'] },
  tempo: [1.8, 0.2, 1.8, 0.2],
  pose: (p) => {
    // Held still; only the breath moves the body a little.
    const { hips, lean, leg } = straight(lerp(6.2, 6.7, p));
    return {
      hips,
      lean,
      look: 4,
      arms: bothArms({ swing: lean, bend: 90, turn: 12, palm: 90 }),
      legs: bothLegs(leg),
    };
  },
  props: () => [mat({ from: -1, to: 0.95 })],
  views: [
    view(
      'full',
      spot(0.25, -0.03),
      [58, 14, 4],
      'Hold your body straight and keep breathing.',
      'מחזיקים את הגוף ישר וממשיכים לנשום.',
    ),
    view(
      'back',
      spot(0.3, -0.03),
      [90, 3, 4.1],
      "One straight line. Hips don't drop and don't rise.",
      'קו ישר אחד. האגן לא צונח ולא עולה.',
      'straightBody',
    ),
    view(
      'elbows',
      at.elbows,
      [60, 14, 1.7],
      'Elbows are right under your shoulders.',
      'המרפקים נמצאים בדיוק מתחת לכתפיים.',
    ),
  ],
};

const crunch: Motion = {
  muscles: { main: ['core'], helping: ['obliques'] },
  tempo: [1.2, 0.4, 1.6, 0.4],
  pose: (p) => ({
    hips: v(0, LYING, 0),
    lean: -90,
    curl: 38 * p,
    look: -8 * p,
    // The hands slide towards the knees.
    arms: bothArms({ swing: lerp(26, 34, p), out: 4, bend: 6, palm: 180 }),
    legs: kneesUp,
  }),
  props: () => [mat({ from: -0.95, to: 0.8 })],
  views: [
    view(
      'full',
      spot(0.25, -0.1),
      [62, 16, 2.8],
      'Curl your shoulders off the floor and lower them slowly.',
      'מרימים את הכתפיים מהרצפה בגלגול ומורידים לאט.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 1.8],
      'Your lower back stays on the floor. The belly does the work.',
      'הגב התחתון נשאר על הרצפה. הבטן עושה את העבודה.',
    ),
    view(
      'head',
      at.head,
      [70, 12, 1.6],
      "Keep space between chin and chest. Don't pull with your neck.",
      'משאירים רווח בין הסנטר לחזה. לא מושכים עם הצוואר.',
    ),
  ],
};

const deadBug: Motion = {
  muscles: { main: ['core'], helping: ['obliques', 'quads', 'shoulders'] },
  tempo: [1.8, 0.3, 1.6, 0.3],
  alternates: true,
  pose: (p) => ({
    hips: v(0, LYING, 0),
    lean: -90,
    arms: [
      { swing: lerp(90, 166, p), bend: 4 },
      { swing: 90, bend: 4 },
    ],
    legs: [
      { swing: 90, bend: 90 },
      { swing: lerp(90, 14, p), bend: lerp(90, 6, p), point: 15 * p },
    ],
  }),
  props: () => [mat()],
  views: [
    view(
      'full',
      spot(0.3),
      [58, 18, 4.1],
      'Lower one arm and the opposite leg, then switch sides.',
      'מורידים יד ורגל נגדיות, ואז מחליפים צד.',
    ),
    view(
      'back',
      at.core,
      [90, 3, 1.9],
      'Press your lower back into the floor the whole time.',
      'מצמידים את הגב התחתון לרצפה לאורך כל התרגיל.',
    ),
    view(
      'knees',
      at.knees,
      [40, 22, 2.4],
      'Move slowly. The other knee stays above the hip.',
      'זזים לאט. הברך השנייה נשארת מעל האגן.',
    ),
  ],
};

export const core = {
  'glute-bridge': gluteBridge,
  plank,
  crunch,
  'dead-bug': deadBug,
} satisfies Record<string, Motion>;
