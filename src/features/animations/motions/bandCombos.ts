// Standing and whole-body exercises with a band or a cable, added with the ACE list as a guide.
import type { Vector3 } from 'three';
import type { Motion } from '../motion';
import { betweenHands, cable, mat } from '../props';
import { BODY, bothLegs, type Arm, type Pose } from '../skeleton';
import { abs } from './abs';
import { bands, bandToHands, kneeling, leftHand, rightHand } from './bands';
import { transverse } from './dumbbell';
import {
  at,
  both,
  degToRad,
  frameAt,
  grab,
  handsOnHips,
  lerp,
  pivot,
  spot,
  stand,
  track,
  v,
  view,
  type Body,
} from './helpers';
import { legs } from './legs';
import { squat, squats } from './squats';

/** Both hands around one handle. */
const together = (body: Body, hands: Vector3, elbows = v(0.7, -1, 0)): Pose => {
  const { side } = frameAt(body, BODY.shoulderHeight);
  const beside = (amount: number) => hands.clone().addScaledVector(side, amount);
  return grab(body, [beside(0.035), beside(-0.035)], elbows, [side.clone().negate(), side.clone()]);
};

/** The middle between the shoulders, and a point away from it in the room. */
const fromShoulder = (body: Body, sign: 1 | -1, offset: Vector3) => {
  const { origin, side } = frameAt(body, BODY.shoulderHeight);
  return origin.addScaledVector(side, sign * BODY.shoulderWidth).add(offset);
};

// Pulling and turning ------------------------------------------------------------------

const kneelingHayBaler: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['shoulders', 'upperBack'] },
  tempo: [1.4, 0.3, 1.9, 0.4],
  pose: (p) =>
    together(
      { ...kneeling(3), twist: lerp(-42, 42, p) },
      v(lerp(-0.28, 0.27, p), lerp(0.62, 1.24, p), 0.3 + 0.16 * Math.sin(Math.PI * p)),
    ),
  props: () => [mat({ from: -0.8, to: 0.4 }), ...bands([v(-1.15, 0.2, 0.3), betweenHands])],
  views: [
    view(
      'full',
      spot(0.72, 0.05),
      [12, 10, 4.1],
      'Pull the band from low on one side up past the opposite shoulder.',
      'מושכים את הגומייה מלמטה בצד אחד אל מעבר לכתף הנגדית.',
    ),
    view(
      'core',
      at.core,
      [14, 12, 2.7],
      'Hips face forward. The turn comes from your middle.',
      'האגן פונה קדימה. הסיבוב מגיע ממרכז הגוף.',
    ),
  ],
};

const sidePlankRow: Motion = {
  muscles: { main: ['obliques', 'upperBack'], helping: ['core', 'lats', 'biceps', 'shoulders'] },
  tempo: [1.2, 0.4, 1.6, 0.4],
  pose: (p) => {
    const body = abs['side-plank'].pose(1);
    return {
      ...body,
      arms: [
        {
          grip: v(lerp(0.57, 0.16, p), lerp(0.66, 0.67, p), lerp(0.45, 0.28, p)),
          elbow: v(-1, 0.25, -0.5),
          palm: v(0, -1, 0),
        },
        body.arms[1],
      ],
    };
  },
  props: () => [mat({ from: -0.95, to: 0.95 }), ...bands([v(1.35, 0.62, 0.45), leftHand])],
  views: [
    view(
      'full',
      spot(0.4, 0.05),
      [116, 14, 4.2],
      'Hold a side plank and pull the band to your ribs with your top hand.',
      'מחזיקים פלאנק צדי ומושכים את הגומייה אל הצלעות ביד העליונה.',
    ),
    view(
      'hips',
      at.hips,
      [118, 8, 2.9],
      "Hips stay high. Don't let your body turn while you pull.",
      'האגן נשאר גבוה. לא נותנים לגוף להסתובב בזמן המשיכה.',
    ),
  ],
};

const rotationalPress: Motion = {
  muscles: { main: ['obliques', 'chest', 'core'], helping: ['shoulders', 'triceps', 'glutes'] },
  tempo: [1.1, 0.3, 1.7, 0.4],
  pose: (p) => {
    const body: Body = {
      hips: v(0, 0.885, lerp(-0.1, -0.03, p)),
      lean: 4,
      roll: lerp(26, -28, p),
      twist: lerp(16, -22, p),
      legs: [
        pivot({ x: 0.14, z: -0.17, turn: lerp(38, -14, p), heel: lerp(6, 34, p) }),
        pivot({ x: -0.12, z: 0.36, turn: -6 }),
      ],
    };
    return {
      ...body,
      arms: [
        {
          grip: fromShoulder(
            body,
            1,
            v(lerp(0.12, -0.06, p), lerp(-0.12, -0.05, p), lerp(0.14, 0.57, p)),
          ),
          elbow: v(0.8, -0.5, -0.8),
          palm: v(0, -1, 0.1),
        },
        handsOnHips(body).arms[1],
      ],
    };
  },
  props: () => bands([v(0.42, 1.15, -1.2), leftHand]),
  views: [
    view(
      'full',
      spot(0.9, -0.15),
      [40, 8, 4.4],
      'Turn your hips and chest while you push one hand forward.',
      'מסובבים את האגן והחזה תוך כדי דחיפת יד אחת קדימה.',
    ),
    view(
      'feet',
      at.feet,
      [62, 14, 2.5],
      'The turn starts at the floor: the back heel lifts and turns.',
      'הסיבוב מתחיל מהרצפה: העקב האחורי עולה ומסתובב.',
    ),
  ],
};

const singleLegRotation: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['glutes', 'shoulders', 'calves'] },
  tempo: [1.5, 0.3, 1.9, 0.5],
  pose: (p) => {
    const turn = lerp(-40, 40, p);
    const body: Body = {
      hips: v(-0.06, 0.915, -0.04),
      lean: 3,
      twist: turn,
      legs: [
        { swing: 64, bend: 96, point: 14 },
        { ...stand({ x: -0.1, z: -0.03, toesOut: -4 }), knee: v(-0.05, 0, 1) },
      ],
    };
    const a = degToRad(turn);
    const { x, y, z } = frameAt(body, BODY.shoulderHeight).origin;
    return together(body, v(x + 0.52 * Math.sin(a), y - 0.13, z + 0.52 * Math.cos(a)));
  },
  props: () => [cable({ from: v(-1.2, 1.25, 0.38), handle: 0.05 })],
  views: [
    view(
      'full',
      spot(0.92, 0.05),
      [36, 10, 4.5],
      'Stand on one leg and turn your chest away from the cable. Return slowly.',
      'עומדים על רגל אחת ומסובבים את החזה הרחק מהכבל. חוזרים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [6, 8, 3],
      'Hips stay level and facing forward. The standing knee is a little bent.',
      'האגן מאוזן ופונה קדימה. הברך של הרגל העומדת כפופה מעט.',
    ),
  ],
};

// With a squat or a lunge ----------------------------------------------------------------

const lungeWoodchop: Motion = {
  muscles: { main: ['obliques', 'glutes', 'quads'], helping: ['core', 'shoulders', 'adductors'] },
  tempo: [1.6, 0.3, 1.8, 0.4],
  pose: (p) => {
    const { hips, lean, look, legs: steps } = squats['lateral-lunge'].pose(p);
    const body: Body = { hips, lean, look, legs: steps, twist: lerp(-34, 28, p) };
    return together(
      body,
      v(
        lerp(-0.25, 0.74, p),
        lerp(1.7, 0.62, p),
        lerp(0.24, 0.32, p) + 0.16 * Math.sin(Math.PI * p),
      ),
    );
  },
  props: () => bands([v(-1.1, 2, 0.25), betweenHands]),
  views: [
    view(
      'full',
      spot(0.95, 0.05),
      [8, 8, 5],
      'Step to the side and pull the band down diagonally to your bent knee.',
      'צועדים לצד ומושכים את הגומייה באלכסון למטה אל הברך הכפופה.',
    ),
    view(
      'core',
      at.core,
      [20, 10, 3.1],
      'Almost straight arms. Turn from your middle, with a straight back.',
      'ידיים כמעט ישרות. מסתובבים ממרכז הגוף, עם גב ישר.',
    ),
  ],
};

/** Lunge with a straight arm, then pull while standing up. The progress of both parts. */
const lungeThenRow = (t: number) => ({
  down: track(t, [0.02, 0], [0.36, 1], [0.43, 1], [0.7, 0]),
  row: track(t, [0.52, 0], [0.74, 1], [0.82, 1], [1, 0]),
});
const ROWING: Motion['muscles'] = {
  main: ['upperBack', 'lats', 'glutes', 'quads'],
  helping: ['biceps', 'core', 'hamstrings'],
};
const rowingArm = (body: Body, sign: 1 | -1, row: number): Arm => ({
  grip: fromShoulder(
    body,
    sign,
    v(sign * lerp(-0.03, 0.05, row), lerp(-0.2, -0.31, row), lerp(0.545, 0.11, row)),
  ),
  elbow: v(sign * 0.3, -0.6, -1),
  palm: v(-sign, 0, 0),
});

const lungeToRow: Motion = {
  muscles: ROWING,
  tempo: [4, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const { down, row } = lungeThenRow(t);
    const { hips, lean, look, legs: steps } = legs['reverse-lunge'].pose(down);
    const body: Body = { hips, lean, look, legs: steps };
    return { ...body, arms: [rowingArm(body, 1, row), handsOnHips(body).arms[1]] };
  },
  props: () => bands([v(0.16, 1.1, 1.35), leftHand]),
  views: [
    view(
      'full',
      spot(0.85, 0.2),
      [64, 8, 4.5],
      'Lunge back with a straight arm. As you stand up, pull your elbow back.',
      'יורדים למכרע לאחור עם יד ישרה. בעלייה מושכים את המרפק לאחור.',
    ),
    view(
      'back',
      at.chest,
      [148, 14, 2.7],
      'Finish standing tall, with your elbow beside your body.',
      'מסיימים בעמידה זקופה, עם המרפק לצד הגוף.',
    ),
  ],
};

const transverseLungeRow: Motion = {
  muscles: { ...ROWING, helping: ['biceps', 'core', 'adductors', 'obliques'] },
  tempo: [4.2, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const { down, row } = lungeThenRow(t);
    const body = transverse(down);
    return { ...body, arms: [handsOnHips(body).arms[0], rowingArm(body, -1, row)] };
  },
  props: () => bands([v(-0.1, 1.1, 1.35), rightHand]),
  views: [
    view(
      'full',
      spot(0.85, 0.15),
      [318, 10, 4.8],
      'Step back diagonally into a lunge. As you stand up, pull with the opposite hand.',
      'צועדים לאחור באלכסון למכרע. בעלייה מושכים ביד הנגדית.',
    ),
    view(
      'feet',
      at.feet,
      [285, 28, 3.4],
      'Both feet turn with your body. Push through the bent leg to come up.',
      'שתי כפות הרגליים מסתובבות עם הגוף. עולים בדחיפה מהרגל הכפופה.',
    ),
  ],
};

const pullToPress: Motion = {
  muscles: {
    main: ['upperBack', 'chest', 'obliques'],
    helping: ['shoulders', 'biceps', 'triceps', 'core'],
  },
  tempo: [1.2, 0.3, 1.6, 0.3],
  pose: (p) => {
    const body: Body = {
      hips: v(0, 0.9, -0.05),
      lean: 3,
      roll: lerp(-8, 8, p),
      twist: lerp(-24, 24, p),
      legs: bothLegs(stand({ x: 0.18, toesOut: 10 })),
    };
    return {
      ...body,
      arms: [
        rowingArm(body, 1, p),
        {
          grip: fromShoulder(
            body,
            -1,
            v(lerp(-0.07, 0.04, p), lerp(-0.14, -0.06, p), lerp(0.13, 0.57, p)),
          ),
          elbow: v(-0.8, -0.5, -0.8),
          palm: v(0, -1, 0.1),
        },
      ],
    };
  },
  props: () => bands([v(0.3, 1.12, 1.35), leftHand], [v(-0.46, 1.15, -1.3), rightHand]),
  views: [
    view(
      'full',
      spot(0.9, 0.05),
      [56, 10, 4.9],
      'Pull with one hand and push with the other at the same time.',
      'מושכים ביד אחת ודוחפים ביד השנייה בו בזמן.',
    ),
    view(
      'core',
      at.chest,
      [12, 20, 2.8],
      'Your chest turns with your hands, and your feet stay in place.',
      'החזה מסתובב עם הידיים, וכפות הרגליים נשארות במקום.',
    ),
  ],
};

const squatToRow: Motion = {
  muscles: { main: ['quads', 'glutes', 'upperBack'], helping: ['lats', 'biceps', 'core'] },
  tempo: [1.5, 0.4, 1.9, 0.4],
  pose: (p) => {
    const body = squat(track(p, [0, 1], [0.78, 0]), { depth: 0.5, lean: 28, back: 0.3 });
    const { y, z } = frameAt(body, BODY.shoulderHeight).origin;
    const row = track(p, [0.4, 0], [1, 1]);
    return grab(
      body,
      both(lerp(0.15, 0.24, row), y - lerp(0.12, 0.31, row), z + lerp(0.565, 0.12, row)),
      v(0.35, -0.6, -1),
      v(-1, 0, 0),
    );
  },
  props: () => bandToHands(1.02, 1.35),
  views: [
    view(
      'full',
      spot(0.85, 0.25),
      [66, 8, 4.5],
      'Squat with straight arms. As you stand up, pull your elbows back.',
      'יורדים לסקוואט עם ידיים ישרות. בעלייה מושכים את המרפקים לאחור.',
    ),
    view(
      'back',
      at.core,
      [100, 8, 3],
      'Chest up and a straight back, all the way down and up.',
      'החזה למעלה והגב ישר, לאורך כל הירידה והעלייה.',
      'straightBack',
    ),
  ],
};

export const bandCombos = {
  'band-kneeling-hay-baler': kneelingHayBaler,
  'side-plank-band-row': sidePlankRow,
  'band-rotational-press': rotationalPress,
  'single-leg-cable-rotation': singleLegRotation,
  'band-lateral-lunge-woodchop': lungeWoodchop,
  'band-lunge-to-row': lungeToRow,
  'band-transverse-lunge-row': transverseLungeRow,
  'band-pull-to-press': pullToPress,
  'band-squat-to-row': squatToRow,
} satisfies Record<string, Motion>;
