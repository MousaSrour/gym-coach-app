import type { Motion } from '../motion';
import type { WorkedMuscles } from '../muscles';
import {
  backrest,
  ball,
  barbell,
  bench,
  cable,
  crossBench,
  dumbbells,
  mat,
  rods,
  seat,
} from '../props';
import { bothArms, bothLegs } from '../skeleton';
import {
  at,
  both,
  FORWARD,
  grab,
  lerp,
  plank,
  sitting,
  spot,
  stand,
  STANDING,
  v,
  view,
  type Body,
} from './helpers';

const pressing: WorkedMuscles = { main: ['chest'], helping: ['triceps', 'shoulders'] };

const flat: Body = {
  hips: v(0, 0.545, 0.25),
  lean: -90,
  legs: bothLegs({ ...stand({ x: 0.24, z: 0.58, toesOut: 15 }), knee: v(0.2, 1, 0.9) }),
};
const flatBench = () => bench({ from: -0.68, to: 0.4 });

const inclined: Body = { hips: v(0, 0.56, 0.12), lean: -58, legs: sitting(0.52, 0.22) };
const inclineBench = () => [...seat(inclined.hips), backrest(inclined.hips, inclined.lean, 0.82)];

const inclineBenchPress: Motion = {
  muscles: { main: ['chest', 'shoulders'], helping: ['triceps'] },
  tempo: [2, 0.3, 1.4, 0.5],
  pose: (p) =>
    grab(
      inclined,
      both(0.31, lerp(1.385, 0.915, p), lerp(-0.25, -0.08, p)),
      v(1, -0.9, 0.45),
      FORWARD,
    ),
  props: () => [barbell(), ...inclineBench()],
  views: [
    view(
      'full',
      spot(0.75),
      [48, 14, 3.9],
      'Lower the bar to your upper chest, then press it straight up.',
      'מורידים את המוט לחזה העליון ודוחפים ישר למעלה.',
    ),
    view(
      'elbows',
      at.chest,
      [10, 22, 2.4],
      'Elbows point down at an angle, under the bar.',
      'המרפקים פונים למטה באלכסון, מתחת למוט.',
    ),
    view(
      'back',
      at.core,
      [118, 14, 2.9],
      'Back and hips stay on the bench the whole time.',
      'הגב והישבן נשארים צמודים לספסל כל הזמן.',
    ),
  ],
};

const dumbbellBenchPress: Motion = {
  muscles: pressing,
  tempo: [1.9, 0.3, 1.3, 0.5],
  pose: (p) =>
    grab(
      flat,
      both(lerp(0.2, 0.37, p), lerp(1.14, 0.71, p), lerp(-0.2, -0.08, p)),
      v(1, -0.9, 0.45),
      FORWARD,
    ),
  props: () => [dumbbells(), flatBench()],
  views: [
    view(
      'full',
      spot(0.65),
      [48, 18, 3.8],
      'Lower the dumbbells beside your chest, then press them up.',
      'מורידים את המשקולות לצדי החזה ודוחפים למעלה.',
    ),
    view(
      'elbows',
      at.chest,
      [8, 36, 2.3],
      'Keep your wrists straight, above your elbows.',
      'שורש כף היד ישר, מעל המרפק.',
    ),
    view(
      'shoulders',
      at.chest,
      [70, 14, 2],
      'Shoulder blades stay together on the bench.',
      'השכמות נשארות צמודות זו לזו על הספסל.',
    ),
  ],
};

const inclineDumbbellPress: Motion = {
  muscles: { main: ['chest', 'shoulders'], helping: ['triceps'] },
  tempo: [1.9, 0.3, 1.3, 0.5],
  pose: (p) =>
    grab(
      inclined,
      both(lerp(0.2, 0.38, p), lerp(1.385, 0.93, p), lerp(-0.25, -0.1, p)),
      v(1, -0.9, 0.45),
      FORWARD,
    ),
  props: () => [dumbbells(), ...inclineBench()],
  views: [
    view(
      'full',
      spot(0.75),
      [42, 12, 3.8],
      'Press the dumbbells up above your upper chest, and lower them slowly.',
      'דוחפים את המשקולות מעל החזה העליון ומורידים לאט.',
    ),
    view(
      'elbows',
      at.chest,
      [8, 18, 2.4],
      'Go down until your elbows are a little below your chest, not deeper.',
      'יורדים עד שהמרפקים מעט מתחת לחזה, לא עמוק יותר.',
    ),
    view(
      'back',
      at.core,
      [80, 8, 2.4],
      "Don't arch your back off the bench.",
      'לא מקשיתים את הגב ומתרוממים מהספסל.',
    ),
  ],
};

const dumbbellFly: Motion = {
  muscles: { main: ['chest'], helping: ['shoulders', 'biceps'] },
  tempo: [2.2, 0.3, 1.6, 0.4],
  pose: (p) => ({
    ...flat,
    arms: bothArms({ swing: 90, out: lerp(6, 80, p), bend: lerp(16, 28, p), turn: 90, palm: 0 }),
  }),
  props: () => [dumbbells(), flatBench()],
  views: [
    view(
      'full',
      spot(0.65),
      [40, 20, 3.8],
      'Open your arms wide in an arc, then bring them together again.',
      'פותחים את הידיים לצדדים בקשת ומקרבים אותן חזרה.',
    ),
    view(
      'elbows',
      at.chest,
      [8, 34, 2.4],
      'Elbows stay a little bent, always at the same angle.',
      'המרפקים כפופים מעט, תמיד באותה זווית.',
    ),
    view(
      'chest',
      at.chest,
      [55, 20, 2],
      'Stop when you feel a stretch in your chest. Not lower than the bench.',
      'עוצרים כשמרגישים מתיחה בחזה. לא יורדים מתחת לספסל.',
    ),
  ],
};

const palmsOnFloor = { palm: v(0, -1, 0), fingers: FORWARD };

const kneePushUp: Motion = {
  muscles: { main: ['chest', 'triceps'], helping: ['shoulders', 'core'] },
  tempo: [1.8, 0.2, 1.2, 0.5],
  pose: (p) => {
    const rise = (lerp(33, 7, p) * Math.PI) / 180;
    return {
      hips: v(0, 0.06 + 0.43 * Math.sin(rise), -0.38 + 0.43 * Math.cos(rise)),
      lean: 90 - lerp(33, 7, p),
      look: 10,
      arms: bothArms({ grip: v(0.25, 0.032, 0.44), elbow: v(0.75, 0.35, -1), ...palmsOnFloor }),
      legs: bothLegs({ bend: lerp(62, 80, p), point: 25 }),
    };
  },
  props: () => [mat({ from: -0.85, to: 0.9 })],
  views: [
    view(
      'full',
      spot(0.3, 0.05),
      [60, 14, 3.4],
      'Lean on your knees. Lower your chest and push back up.',
      'נשענים על הברכיים. מורידים את החזה ודוחפים חזרה.',
    ),
    view(
      'hips',
      at.hips,
      [90, 6, 2.8],
      "Straight from head to knees. Don't leave your hips behind.",
      'קו ישר מהראש עד הברכיים. האגן לא נשאר מאחור.',
    ),
    view(
      'elbows',
      at.chest,
      [150, 42, 2],
      'Elbows point back at an angle.',
      'המרפקים פונים לאחור באלכסון.',
    ),
  ],
};

const inclinePushUp: Motion = {
  muscles: { main: ['chest', 'triceps'], helping: ['shoulders', 'core'] },
  tempo: [1.7, 0.2, 1.1, 0.5],
  pose: (p) => {
    const { hips, lean, leg } = plank(lerp(34.5, 17, p), -0.85);
    return {
      hips,
      lean,
      look: 10,
      arms: bothArms({ grip: v(0.25, 0.462, 0.36), elbow: v(0.75, 0.35, -1), ...palmsOnFloor }),
      legs: bothLegs(leg),
    };
  },
  props: () => crossBench(0.56),
  views: [
    view(
      'full',
      spot(0.5, -0.1),
      [62, 10, 3.9],
      'Hands on a steady bench. Lower your chest to it and push away.',
      'ידיים על ספסל יציב. מורידים אליו את החזה ודוחפים חזרה.',
    ),
    view(
      'back',
      spot(0.5, -0.1),
      [90, 4, 3.9],
      'Keep your body in one straight line.',
      'הגוף נשאר בקו ישר אחד.',
      'straightBody',
    ),
    view(
      'elbows',
      at.chest,
      [145, 40, 2.1],
      'Elbows point back at an angle, not straight out.',
      'המרפקים פונים לאחור באלכסון, לא ישר לצדדים.',
    ),
  ],
};

const declinePushUp: Motion = {
  muscles: { main: ['chest', 'shoulders', 'triceps'], helping: ['core'] },
  tempo: [1.8, 0.2, 1.3, 0.5],
  pose: (p) => {
    const { hips, lean, leg } = plank(lerp(-3.5, -17, p), -0.75, 0.625);
    return {
      hips,
      lean,
      look: 14,
      arms: bothArms({ grip: v(0.26, 0.032, 0.55), elbow: v(0.75, 0.35, -1), ...palmsOnFloor }),
      legs: bothLegs(leg),
    };
  },
  props: () => crossBench(-0.6),
  views: [
    view(
      'full',
      spot(0.4, -0.05),
      [60, 12, 3.9],
      'Feet on the bench. Lower your chest towards the floor and push up.',
      'רגליים על הספסל. מורידים את החזה לכיוון הרצפה ודוחפים.',
    ),
    view(
      'back',
      spot(0.4, -0.05),
      [90, 4, 3.9],
      "Tighten your belly, so your hips don't sag.",
      'אוספים את הבטן כדי שהאגן לא יצנח.',
      'straightBody',
    ),
    view(
      'head',
      at.head,
      [50, 14, 2.5],
      'Keep your neck long. Look at the floor ahead of you.',
      'הצוואר ארוך. מסתכלים על הרצפה לפניכם.',
    ),
  ],
};

const upright: Body = { hips: v(0, 0.555, 0), lean: -8, legs: sitting() };

const chestPressMachine: Motion = {
  muscles: pressing,
  tempo: [1.3, 0.3, 1.8, 0.4],
  pose: (p) =>
    grab(
      upright,
      both(lerp(0.33, 0.25, p), 0.94, lerp(0.13, 0.5, p)),
      v(0.9, -0.3, -0.7),
      v(0, -1, 0.1),
    ),
  props: () => [
    ...seat(upright.hips),
    backrest(upright.hips, upright.lean),
    rods('rubber', 0.018, ({ arms }) =>
      arms.map(({ grip }) => [grip.clone().add(v(0.07, 0, 0)), grip.clone().add(v(-0.07, 0, 0))]),
    ),
    rods('frame', 0.022, ({ arms }) =>
      arms.map(({ grip }, i) => {
        const side = i === 0 ? 1 : -1;
        return [v(side * 0.5, 1.7, -0.15), v(grip.x + side * 0.07, grip.y, grip.z)];
      }),
    ),
    rods('frame', 0.03, () => [
      [v(0.5, 1.7, -0.15), v(-0.5, 1.7, -0.15)],
      [v(0, 1.7, -0.15), v(0, 0.02, -0.42)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.85, 0.1),
      [52, 10, 3.9],
      'Push the handles forward, then let them come back slowly.',
      'דוחפים את הידיות קדימה ומחזירים לאט.',
    ),
    view(
      'hands',
      at.hands,
      [70, 10, 2.1],
      'Set the seat so that the handles are level with your chest.',
      'מכוונים את המושב כך שהידיות בגובה החזה.',
    ),
    view(
      'shoulders',
      at.chest,
      [20, 16, 2.1],
      "Shoulders stay low and back. Don't lock your elbows.",
      'הכתפיים נמוכות ולאחור. לא נועלים את המרפקים.',
    ),
  ],
};

const pecDeck: Motion = {
  muscles: { main: ['chest'], helping: ['shoulders'] },
  tempo: [1.4, 0.4, 2, 0.3],
  pose: (p) => ({
    ...upright,
    arms: bothArms({ swing: 82, out: lerp(74, 8, p), bend: 20, turn: 90, palm: 0 }),
  }),
  props: () => [
    ...seat(upright.hips),
    backrest(upright.hips, upright.lean),
    rods('rubber', 0.018, ({ arms }) =>
      arms.map(({ grip }) => [grip.clone().add(v(0, 0.09, 0)), grip.clone().add(v(0, -0.09, 0))]),
    ),
    rods('frame', 0.022, ({ arms }) =>
      arms.flatMap(({ grip }, i) => {
        const top = v(i === 0 ? 0.19 : -0.19, 1.6, -0.06);
        const corner = v(grip.x, 1.6, grip.z);
        return [
          [top, corner],
          [corner, grip.clone().add(v(0, 0.09, 0))],
        ];
      }),
    ),
    rods('frame', 0.03, () => [
      [v(0.2, 1.6, -0.06), v(-0.2, 1.6, -0.06)],
      [v(0, 1.6, -0.06), v(0, 1.6, -0.4)],
      [v(0, 1.6, -0.4), v(0, 0.02, -0.4)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.9, 0.05),
      [32, 14, 3.8],
      'Bring the handles together in front of your chest, and open slowly.',
      'מקרבים את הידיות מול החזה ופותחים לאט.',
    ),
    view(
      'chest',
      at.chest,
      [8, 24, 2.3],
      'Squeeze your chest for a moment when your hands meet.',
      'מכווצים את החזה לרגע כשהידיים נפגשות.',
    ),
    view(
      'shoulders',
      at.chest,
      [66, 14, 2.3],
      "Back stays on the pad. Don't open further than feels good.",
      'הגב צמוד למשענת. לא פותחים מעבר למה שנוח.',
    ),
  ],
};

const cableFly: Motion = {
  muscles: { main: ['chest'], helping: ['shoulders', 'core'] },
  tempo: [1.4, 0.4, 2, 0.3],
  pose: (p) => ({
    hips: v(0, 0.89, -0.06),
    lean: 12,
    look: 6,
    arms: bothArms({ swing: 74, out: lerp(72, 4, p), bend: 20, turn: 90, palm: 0 }),
    legs: [
      { ...stand({ x: 0.1, z: 0.2, toesOut: 4 }) },
      { ankle: v(-0.12, 0.11, -0.33), knee: FORWARD, toes: v(-0.1, -0.15, 1) },
    ],
  }),
  props: () =>
    ([0, 1] as const).map((hand) => {
      const side = hand === 0 ? 1 : -1;
      return cable({
        from: v(side * 1.05, 1.75, -0.3),
        post: -0.42,
        handle: 0.05,
        to: ({ arms }) => arms[hand].grip.clone(),
      });
    }),
  views: [
    view(
      'full',
      spot(0.95),
      [14, 8, 4.7],
      'Bring your hands together in front of your chest, in a wide arc.',
      'מקרבים את הידיים זו לזו מול החזה בקשת רחבה.',
    ),
    view(
      'elbows',
      at.chest,
      [10, 22, 2.5],
      'Elbows stay a little bent and do not change.',
      'המרפקים כפופים מעט ולא משנים זווית.',
    ),
    view(
      'core',
      at.core,
      [75, 6, 2.6],
      'Stand steady, one foot in front. Only the arms move.',
      'עומדים יציב עם רגל אחת קדימה. רק הידיים זזות.',
    ),
  ],
};

const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };

const bandChestPress: Motion = {
  muscles: pressing,
  tempo: [1.2, 0.3, 1.7, 0.3],
  pose: (p) =>
    grab(
      { ...standing, lean: 4 },
      both(lerp(0.31, 0.28, p), lerp(1.24, 1.32, p), lerp(0.16, 0.58, p)),
      v(0.9, -0.5, -0.8),
      v(0, -1, 0.1),
    ),
  props: () => [
    rods('band', 0.009, ({ arms }) =>
      arms.map(({ grip }, i) => [v(i === 0 ? 0.26 : -0.26, 1.25, -0.95), grip]),
    ),
    rods('frame', 0.03, () => [
      [v(0.36, 1.25, -0.97), v(-0.36, 1.25, -0.97)],
      [v(0, 1.25, -0.97), v(0, 0.02, -0.97)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.88, -0.1),
      [52, 8, 4],
      'Push the band forward until your arms are straight, and return slowly.',
      'דוחפים את הגומייה קדימה עד יישור הידיים וחוזרים לאט.',
    ),
    view(
      'hands',
      at.hands,
      [70, 10, 2.1],
      'Hands move level with your chest, wrists straight.',
      'הידיים נעות בגובה החזה, עם שורש כף יד ישר.',
    ),
    view(
      'core',
      at.core,
      [90, 4, 2.6],
      "Tighten your belly, so the band doesn't pull you back.",
      'אוספים את הבטן כדי שהגומייה לא תמשוך אתכם לאחור.',
      'straightBack',
    ),
  ],
};

const stabilityBallPushUp: Motion = {
  muscles: { main: ['chest', 'triceps'], helping: ['shoulders', 'core', 'obliques'] },
  tempo: [1.9, 0.2, 1.4, 0.5],
  pose: (p) => {
    const { hips, lean, leg } = plank(lerp(37, 27.5, p), -0.68);
    return {
      hips,
      lean,
      look: 10,
      arms: bothArms({
        grip: v(0.25, 0.52, 0.42),
        elbow: v(0.9, 0.2, -0.8),
        palm: v(-0.75, -0.65, 0),
        fingers: v(0.25, -0.3, 1),
      }),
      legs: bothLegs(leg),
    };
  },
  props: () => [ball(0.32, () => v(0, 0.32, 0.44))],
  views: [
    view(
      'full',
      spot(0.55, -0.05),
      [60, 10, 3.9],
      'Hold the sides of the ball. Lower your chest to it and push up.',
      'אוחזים בצדי הכדור. מורידים אליו את החזה ודוחפים.',
    ),
    view(
      'hands',
      at.hands,
      [35, 20, 2],
      "Squeeze the ball with your hands, so that it doesn't roll.",
      'לוחצים על הכדור משני הצדדים כדי שלא יתגלגל.',
    ),
    view(
      'back',
      spot(0.55, -0.1),
      [90, 4, 3.9],
      'Your body stays straight and steady.',
      'הגוף נשאר ישר ויציב.',
      'straightBody',
    ),
  ],
};

export const chest = {
  'incline-bench-press': inclineBenchPress,
  'dumbbell-bench-press': dumbbellBenchPress,
  'incline-dumbbell-press': inclineDumbbellPress,
  'dumbbell-fly': dumbbellFly,
  'knee-push-up': kneePushUp,
  'incline-push-up': inclinePushUp,
  'decline-push-up': declinePushUp,
  'chest-press-machine': chestPressMachine,
  'pec-deck': pecDeck,
  'cable-fly': cableFly,
  'band-chest-press': bandChestPress,
  'stability-ball-push-up': stabilityBallPushUp,
} satisfies Record<string, Motion>;
