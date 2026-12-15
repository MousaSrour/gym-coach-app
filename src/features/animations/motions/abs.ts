import type { Motion } from '../motion';
import { ramp } from '../muscles';
import { ball, betweenHands, cable, mat, pullUpBar, rods } from '../props';
import { BODY, bothArms, bothLegs } from '../skeleton';
import {
  at,
  both,
  degToRad,
  FORWARD,
  frameAt,
  grab,
  handsByEars,
  handsOnHips,
  holding,
  lerp,
  LYING,
  plank,
  spot,
  stand,
  step,
  v,
  view,
  within,
  type Body,
} from './helpers';
import { armsOnFloor, bridge } from './legMachines';

const DOWN = v(0, -1, 0);

const sidePlank: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['shoulders', 'glutes'] },
  tempo: [1.2, 2.6, 1.2, 0.5],
  pose: (p) => {
    const hips = v(0, lerp(0.19, 0.364, p), lerp(0.085, 0.05, p));
    const rise = (Math.asin((0.51 - hips.y) / 0.455) * 180) / Math.PI;
    const foot = (y: number) => ({ ankle: v(0, y, -0.73), knee: v(1, 0, 0), toes: v(1, 0.06, 0) });
    const body: Body = { hips, lean: 90 - rise, roll: 90, legs: [foot(0.15), foot(0.05)] };
    // The lower foot slides a little, because the hips tilt on the way up.
    const hip = hips.clone().addScaledVector(frameAt(body, 0).side, -BODY.hipWidth);
    const lower = foot(0.05);
    body.legs[1] = { ...lower, ankle: within(hip, lower.ankle, 0.842) };
    return {
      ...body,
      arms: [
        handsOnHips(body).arms[0],
        {
          grip: v(0.32, 0.04, 0.47),
          elbow: v(-0.4, -1, 0),
          palm: DOWN,
          fingers: v(1, 0, 0),
        },
      ],
    };
  },
  props: () => [mat({ from: -0.95, to: 0.95 })],
  views: [
    view(
      'full',
      spot(0.35),
      [58, 12, 3.9],
      'Lift your hips until your body is one straight line, and hold.',
      'מרימים את האגן עד שהגוף בקו ישר אחד, ומחזיקים.',
    ),
    view(
      'elbows',
      at.chest,
      [80, 12, 2.2],
      'The elbow is directly under your shoulder.',
      'המרפק נמצא בדיוק מתחת לכתף.',
    ),
    view(
      'hips',
      at.hips,
      [92, 6, 2.7],
      "Don't let your hips sink. Keep breathing.",
      'לא נותנים לאגן לצנוח. ממשיכים לנשום.',
    ),
  ],
};

const bicycleCrunch: Motion = {
  muscles: { main: ['core', 'obliques'], helping: [] },
  tempo: [1.25, 0, 0, 0],
  isCycle: true,
  alternates: true,
  // From the left knee to the right knee.
  pose: (t) => {
    const p = ramp(t, 0.12, 0.88);
    const leg = (near: number) => ({
      swing: lerp(24, 112, near),
      bend: lerp(12, 108, near),
      point: 25,
    });
    return handsByEars({
      hips: v(0, LYING, 0.05),
      lean: -90,
      curl: 48,
      twist: lerp(34, -34, p),
      legs: [leg(1 - p), leg(p)],
    });
  },
  props: () => [mat({ from: -0.95, to: 0.95 })],
  views: [
    view(
      'full',
      spot(0.35, 0.1),
      [60, 14, 3.9],
      'Turn your chest towards one knee while the other leg stretches, then switch.',
      'מסובבים את החזה לכיוון ברך אחת בזמן שהרגל השנייה נמתחת, ומחליפים.',
    ),
    view(
      'elbows',
      at.chest,
      [35, 26, 2.2],
      "Turn from your chest. Don't pull your head with your hands.",
      'הסיבוב מגיע מהחזה. לא מושכים את הראש עם הידיים.',
    ),
    view(
      'back',
      at.hips,
      [90, 6, 2.5],
      'Lower back stays on the floor. Go slowly.',
      'הגב התחתון צמוד לרצפה. עובדים לאט.',
    ),
  ],
};

const reverseCrunch: Motion = {
  muscles: { main: ['core'], helping: [] },
  tempo: [1.1, 0.4, 1.6, 0.3],
  pose: (p) => ({
    ...bridge(24 * p),
    arms: armsOnFloor,
    legs: bothLegs({ swing: lerp(88, 128, p), bend: lerp(92, 108, p), point: 20 }),
  }),
  props: () => [mat({ from: -0.95, to: 0.6 })],
  views: [
    view(
      'full',
      spot(0.35),
      [62, 12, 3.7],
      'Bring your knees towards your chest and lift your hips a little.',
      'מקרבים את הברכיים לחזה ומרימים מעט את האגן.',
    ),
    view(
      'hips',
      at.hips,
      [90, 6, 2.4],
      'Roll your hips up with your belly, without swinging your legs.',
      'מגלגלים את האגן למעלה בעזרת הבטן, בלי תנופה של הרגליים.',
    ),
    view(
      'hands',
      at.core,
      [35, 32, 2.5],
      "Arms rest on the floor. Don't push with them too hard.",
      'הידיים מונחות על הרצפה. לא דוחפים איתן חזק.',
    ),
  ],
};

const birdDog: Motion = {
  muscles: { main: ['core', 'lowerBack'], helping: ['glutes', 'shoulders'] },
  tempo: [1.3, 0.9, 1.3, 0.4],
  alternates: true,
  pose: (p) => {
    const hand = (x: number) => v(x, 0.032, 0.2);
    const kneel = (x: number) => ({
      ankle: v(x, 0.06, -0.67),
      knee: v(0, -1, 1),
      toes: v(0, -0.12, -1),
    });
    const hips = v(0, 0.48, -0.25);
    const elbow = v(0, 0, -1);
    return {
      hips,
      lean: 80,
      look: 6,
      arms: [
        {
          grip: hand(0.185).lerp(v(0.2, 0.6, 0.775), p),
          elbow: v(0.3 * p, -0.6 * p, -1),
          palm: DOWN.clone().lerp(v(-1, 0, 0), p * 0.8),
          fingers: FORWARD,
        },
        { grip: hand(-0.185), elbow, palm: DOWN, fingers: FORWARD },
      ],
      legs: [
        kneel(0.095),
        step(hips, -1, {
          ankle: v(-0.095, 0.06, -0.67).lerp(v(-0.1, 0.5, -1.09), p),
          knee: v(0, -1, lerp(1, 0.2, p)),
          toes: v(0, lerp(-0.12, -1, p), lerp(-1, -0.15, p)),
        }),
      ],
    };
  },
  props: () => [mat({ from: -1, to: 0.6 })],
  views: [
    view(
      'full',
      spot(0.4, -0.1),
      [60, 14, 3.9],
      'Stretch one arm and the opposite leg, hold, and switch sides.',
      'מותחים יד אחת ורגל נגדית, מחזיקים ומחליפים צד.',
    ),
    view(
      'back',
      at.core,
      [92, 8, 2.7],
      'Back stays flat like a table.',
      'הגב נשאר שטוח כמו שולחן.',
      'straightBack',
    ),
    view(
      'hips',
      at.hips,
      [165, 22, 2.8],
      "Hips face the floor. Don't turn them.",
      'האגן פונה לרצפה. לא מסובבים אותו.',
    ),
  ],
};

const legRaise: Motion = {
  muscles: { main: ['core'], helping: ['quads'] },
  tempo: [1.5, 0.3, 2.1, 0.2],
  pose: (p) => ({
    ...bridge(0),
    arms: armsOnFloor,
    legs: bothLegs({ swing: lerp(7, 86, p), bend: lerp(4, 10, p), point: 25 }),
  }),
  props: () => [mat({ from: -0.95, to: 0.9 })],
  views: [
    view(
      'full',
      spot(0.4, 0.1),
      [64, 12, 4],
      'Lift your straight legs up, then lower them slowly without touching the floor.',
      'מרימים רגליים ישרות למעלה ומורידים לאט בלי לגעת ברצפה.',
    ),
    view(
      'back',
      at.core,
      [90, 5, 2.3],
      'Lower back stays on the floor. If it lifts, go less low.',
      'הגב התחתון צמוד לרצפה. אם הוא מתרומם, יורדים פחות.',
    ),
    view(
      'hips',
      at.hips,
      [40, 20, 2.8],
      'Use your belly to move your legs, not a swing.',
      'מזיזים את הרגליים בעזרת הבטן, לא בתנופה.',
    ),
  ],
};

const hangingLegRaise: Motion = {
  muscles: { main: ['core'], helping: ['forearms', 'lats'] },
  tempo: [1.4, 0.4, 1.9, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, lerp(1.225, 1.25, p), lerp(-0.04, 0.09, p)),
        lean: lerp(0, -16, p),
        legs: bothLegs({ swing: lerp(3, 100, p), bend: lerp(8, 14, p), point: 25 }),
      },
      both(0.25, 2.25, 0),
      v(0.6, -0.4, 0.8),
      FORWARD,
    ),
  props: () => [pullUpBar({ height: 2.25 })],
  views: [
    view(
      'full',
      spot(1.28),
      [50, 2, 4.9],
      'Hang from the bar and lift your legs in front of you, then lower slowly.',
      'נתלים על המוט ומרימים את הרגליים לפנים, ואז מורידים לאט.',
    ),
    view(
      'core',
      at.core,
      [70, 6, 3],
      'Lift with your belly. To make it easier, bend your knees.',
      'מרימים עם הבטן. כדי להקל, מכופפים את הברכיים.',
    ),
    view(
      'shoulders',
      at.chest,
      [25, 4, 2.7],
      "Keep your shoulders active and don't swing.",
      'הכתפיים פעילות ולא מתנדנדים.',
    ),
  ],
};

const hollowHold: Motion = {
  muscles: { main: ['core'], helping: ['quads'] },
  tempo: [1.2, 2.8, 1.2, 0.5],
  pose: (p) => ({
    hips: v(0, LYING, 0),
    lean: -90,
    curl: 26 * p,
    arms: bothArms({ swing: lerp(179, 177, p), out: 4, bend: 4, palm: 100 }),
    legs: bothLegs({ swing: lerp(2, 20, p), bend: 3, point: 45 }),
  }),
  props: () => [mat({ from: -1.1, to: 1 })],
  views: [
    view(
      'full',
      spot(0.25),
      [62, 12, 4.4],
      'Lift your shoulders and legs a little and hold, like a boat.',
      'מרימים מעט את הכתפיים והרגליים ומחזיקים, כמו סירה.',
    ),
    view(
      'back',
      at.core,
      [90, 5, 2.3],
      'Press your lower back into the floor.',
      'מצמידים את הגב התחתון לרצפה.',
    ),
    view(
      'feet',
      at.knees,
      [75, 8, 2.6],
      'The higher your legs, the easier it is.',
      'ככל שהרגליים גבוהות יותר, כך קל יותר.',
    ),
  ],
};

const mountainClimber: Motion = {
  muscles: { main: ['core', 'shoulders'], helping: ['quads', 'triceps'] },
  tempo: [0.62, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const p = ramp(t, 0.05, 0.95);
    const back = v(0.085, 0.195, -0.76);
    const foot = (near: number, x: number) => ({
      ankle: v(
        x,
        lerp(back.y, 0.23, near) + 0.1 * Math.sin(Math.PI * near),
        lerp(back.z, 0.01, near),
      ),
      knee: v(0, lerp(-1, 0, near), 1.6 * near),
      toes: v(0, -0.94, 0.34),
    });
    return {
      // A little higher than in a plank, so that the knees can pass under the body.
      hips: v(0, 0.505, 0.02),
      lean: 81,
      look: 8,
      arms: bothArms({
        grip: v(0.2, 0.032, 0.49),
        elbow: v(0.5, 0.2, -1),
        palm: DOWN,
        fingers: FORWARD,
      }),
      legs: [foot(p, 0.085), foot(1 - p, -0.085)],
    };
  },
  props: () => [mat({ from: -1, to: 0.85 })],
  views: [
    view(
      'full',
      spot(0.35, -0.1),
      [62, 12, 3.8],
      'Hold a high plank and bring your knees to your chest one after the other, as if running.',
      'נשארים בפלאנק גבוה ומקרבים ברכיים לחזה לסירוגין, כמו בריצה.',
    ),
    view(
      'hips',
      at.hips,
      [90, 6, 2.8],
      "Hips stay low. Don't bounce up and down.",
      'האגן נשאר נמוך. לא קופצים למעלה ולמטה.',
    ),
    view(
      'shoulders',
      at.chest,
      [35, 14, 2.4],
      'Shoulders stay above your hands.',
      'הכתפיים נשארות מעל הידיים.',
    ),
  ],
};

const MEDICINE_BALL = 0.11;
const russianTwist: Motion = {
  muscles: { main: ['obliques', 'core'], helping: [] },
  tempo: [1.1, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const p = ramp(t, 0.12, 0.88);
    const hips = v(0, 0.12, -0.15);
    const away = 1 - Math.sin(Math.PI * p);
    const leg = (side: 1 | -1) =>
      step(hips, side, {
        ankle: v(side * 0.08, 0.27, 0.46),
        knee: v(0, 1, 0.2),
        toes: v(0, 0.35, 1),
      });
    return holding(
      { hips, lean: -42, curl: 22, twist: lerp(58, -58, p), legs: [leg(1), leg(-1)] },
      0.4,
      [MEDICINE_BALL + 0.015, -0.16 * away - 0.03, 0.34],
      [1, -0.7, -0.2],
      [-1, 0, 0],
    );
  },
  props: () => [mat({ from: -0.85, to: 0.85 }), ball(MEDICINE_BALL, betweenHands)],
  views: [
    view(
      'full',
      spot(0.4),
      [35, 14, 3.4],
      'Lean back a little and turn the ball from side to side.',
      'נשענים מעט לאחור ומסובבים את הכדור מצד לצד.',
    ),
    view(
      'chest',
      at.chest,
      [12, 22, 2.4],
      'Turn your whole chest, not only your arms.',
      'מסובבים את כל החזה, לא רק את הידיים.',
    ),
    view(
      'back',
      at.core,
      [100, 10, 2.5],
      "Chest open. Don't collapse your back.",
      'חזה פתוח. לא קורסים עם הגב.',
    ),
  ],
};

const cableCrunch: Motion = {
  muscles: { main: ['core'], helping: ['obliques'] },
  tempo: [1.3, 0.5, 1.9, 0.3],
  pose: (p) =>
    holding(
      {
        hips: v(0, 0.475, lerp(-0.14, -0.17, p)),
        lean: lerp(10, 40, p),
        curl: lerp(6, 72, p),
        legs: bothLegs({ ankle: v(0.1, 0.06, -0.53), knee: v(0, -1, 1), toes: v(0, -0.12, -1) }),
      },
      0.6,
      [0.12, 0.06, 0.08],
      [0.7, -0.5, 1],
      [-1, 0, 0],
    ),
  props: () => {
    const knot: typeof betweenHands = (body) => {
      const { up, forward } = body.spine(0.6);
      return betweenHands(body).addScaledVector(up, 0.16).addScaledVector(forward, 0.06);
    };
    return [
      mat({ from: -0.8, to: 0.35 }),
      cable({ from: v(0, 2, 0.5), handle: 0, post: 0.68, to: knot }),
      rods('rubber', 0.013, (body) => body.arms.map(({ grip }) => [knot(body), grip])),
    ];
  },
  views: [
    view(
      'full',
      spot(0.9, 0.05),
      [72, 6, 4.1],
      'Kneel and bend your upper body down towards your thighs, then rise slowly.',
      'כורעים ומכופפים את פלג הגוף העליון לכיוון הירכיים, ואז עולים לאט.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 2.5],
      'Round your back: bring your ribs to your hips.',
      'מעגלים את הגב: מקרבים את הצלעות לאגן.',
    ),
    view(
      'hips',
      at.hips,
      [108, 10, 2.5],
      "Hips stay in place. Don't sit back on your heels.",
      'האגן לא זז. לא מתיישבים על העקבים.',
    ),
  ],
};

const pallofPress: Motion = {
  muscles: { main: ['core', 'obliques'], helping: ['shoulders'] },
  tempo: [1.2, 0.9, 1.4, 0.4],
  pose: (p) =>
    grab(
      {
        hips: v(0, 0.89, -0.06),
        lean: 3,
        legs: bothLegs(stand({ x: 0.17, z: -0.03, toesOut: 10 })),
      },
      both(0.028, lerp(1.2, 1.26, p), lerp(0.19, 0.58, p)),
      v(1, -0.6, -0.3),
      v(-1, 0, 0),
    ),
  props: () => [cable({ from: v(-1.05, 1.22, 0.3), post: 0.2, handle: 0.03 })],
  views: [
    view(
      'full',
      spot(0.9),
      [24, 10, 4.3],
      'Stand sideways to the machine. Push the handle forward, hold, and return.',
      'עומדים לצד המכונה. דוחפים את הידית קדימה, מחזיקים וחוזרים.',
    ),
    view(
      'core',
      at.core,
      [10, 10, 2.5],
      "The cable wants to turn you. Don't let it.",
      'הכבל מנסה לסובב אתכם. לא נותנים לו.',
    ),
    view(
      'hands',
      at.hands,
      [45, 28, 2.3],
      'Hands move straight forward from the middle of your chest.',
      'הידיים נעות ישר קדימה ממרכז החזה.',
    ),
  ],
};

const cableWoodchop: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['shoulders', 'glutes'] },
  tempo: [1.2, 0.3, 1.8, 0.3],
  pose: (p) => {
    const hands = v(lerp(-0.36, 0.42, p), lerp(1.66, 0.74, p), 0.32 + 0.16 * Math.sin(Math.PI * p));
    return grab(
      {
        hips: v(lerp(-0.04, 0.04, p), lerp(0.885, 0.82, p), lerp(-0.05, -0.1, p)),
        lean: lerp(2, 20, p),
        twist: lerp(-42, 42, p),
        legs: bothLegs({ ...stand({ x: 0.22, z: -0.02, toesOut: 14 }) }),
      },
      [hands.clone().add(v(0.03, 0.02, 0)), hands.clone().add(v(-0.03, -0.02, 0))],
      [v(0.6, -0.6, -0.3), v(-0.6, -0.6, -0.3)],
      [v(-1, 0, 0), v(1, 0, 0)],
    );
  },
  props: () => [cable({ from: v(-1.05, 1.95, 0.15), post: 0.03, handle: 0.03 })],
  views: [
    view(
      'full',
      spot(1),
      [22, 8, 4.5],
      'Pull the handle down across your body, from high to the opposite hip.',
      'מושכים את הידית באלכסון, מלמעלה אל האגן בצד הנגדי.',
    ),
    view(
      'core',
      at.core,
      [10, 10, 2.8],
      'Turn your chest and hips. Arms stay almost straight.',
      'מסובבים את החזה והאגן. הידיים כמעט ישרות.',
    ),
    view(
      'feet',
      at.knees,
      [25, 12, 2.6],
      'Bend your knees a little and stay balanced.',
      'מכופפים מעט את הברכיים ושומרים על יציבות.',
    ),
  ],
};

const ballCrunch: Motion = {
  muscles: { main: ['core'], helping: ['obliques'] },
  tempo: [1.2, 0.4, 1.7, 0.3],
  pose: (p) =>
    handsByEars({
      hips: v(0, 0.65, 0.2),
      lean: lerp(-62, -60, p),
      curl: lerp(-48, -2, p),
      legs: bothLegs({ ...stand({ x: 0.19, z: 0.64, toesOut: 8 }), knee: v(0.08, 1, 0.8) }),
    }),
  props: () => [ball(0.3, () => v(0, 0.3, 0))],
  views: [
    view(
      'full',
      spot(0.55, 0.1),
      [64, 8, 3.8],
      'Lie with your back on the ball and lift your shoulders with your belly.',
      'שוכבים עם הגב על הכדור ומרימים את הכתפיים בעזרת הבטן.',
    ),
    view(
      'back',
      at.core,
      [90, 8, 2.4],
      'Lower back stays on the ball. Open up slowly on the way down.',
      'הגב התחתון נשאר על הכדור. נפתחים לאט בדרך למטה.',
    ),
    view(
      'feet',
      at.knees,
      [35, 12, 2.6],
      'Feet wide and flat, so the ball stays still.',
      'כפות הרגליים רחבות ושטוחות, כדי שהכדור לא יזוז.',
    ),
  ],
};

const ballRollout: Motion = {
  muscles: { main: ['core'], helping: ['lats', 'shoulders'] },
  tempo: [1.8, 0.4, 1.6, 0.4],
  pose: (p) => {
    const a = degToRad(lerp(4, 50, p));
    return {
      hips: v(0, 0.05 + 0.43 * Math.cos(a), -0.4 + 0.43 * Math.sin(a)),
      lean: lerp(30, 60, p),
      look: 6,
      arms: bothArms({
        grip: v(0.09, 0.615, lerp(0.2, 0.83, p)),
        elbow: v(0.7, -1, 0),
        palm: v(-0.4, -1, 0),
      }),
      legs: bothLegs({ ankle: v(0.095, 0.06, -0.82), knee: v(0, -1, 1), toes: v(0, -0.12, -1) }),
    };
  },
  props: () => [
    mat({ from: -1.05, to: 0.05 }),
    ball(0.3, (body) => v(0, 0.3, 0.32 + 0.6 * (betweenHands(body).z - 0.2))),
  ],
  views: [
    view(
      'full',
      spot(0.5, -0.05),
      [64, 10, 4],
      'Roll the ball forward as far as you can control, then pull it back.',
      'מגלגלים את הכדור קדימה כל עוד יש שליטה, ואז מושכים חזרה.',
    ),
    view(
      'back',
      at.core,
      [92, 6, 2.8],
      "Tighten your belly. Don't let your lower back sag.",
      'אוספים את הבטן. לא נותנים לגב התחתון לשקוע.',
      'straightBack',
    ),
    view(
      'hips',
      at.hips,
      [70, 10, 2.8],
      'Hips move forward together with the ball.',
      'האגן נע קדימה יחד עם הכדור.',
    ),
  ],
};

const ballKneeTuck: Motion = {
  muscles: { main: ['core'], helping: ['shoulders', 'quads'] },
  tempo: [1.4, 0.4, 1.7, 0.4],
  pose: (p) => {
    const start = plank(-4.5, -0.85, 0.665);
    return {
      hips: start.hips.lerp(v(0, 0.79, 0.12), p),
      lean: lerp(start.lean, 124, p),
      look: lerp(8, 0, p),
      arms: bothArms({
        grip: v(0.21, 0.032, 0.46),
        elbow: v(0.5, 0, -1),
        palm: DOWN,
        fingers: FORWARD,
      }),
      legs: bothLegs({
        ankle: v(0.08, lerp(0.665, 0.66, p), lerp(-0.85, -0.2, p)),
        knee: v(0, -1, lerp(0.1, 0.7, p)),
        toes: v(0, lerp(-0.1, 0.35, p), -1),
      }),
    };
  },
  props: () => [ball(0.3, ({ legs }) => v(0, 0.3, -0.3 + 0.62 * (legs[0].end.z + 0.2)))],
  views: [
    view(
      'full',
      spot(0.5, -0.1),
      [62, 10, 4],
      'Shins on the ball. Pull your knees to your chest and roll back out.',
      'השוקיים על הכדור. מושכים את הברכיים לחזה ומגלגלים חזרה.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 2.8],
      'Lift your hips with your belly when the ball comes in.',
      'מרימים את האגן בעזרת הבטן כשהכדור מתקרב.',
    ),
    view(
      'hands',
      at.chest,
      [40, 14, 2.5],
      'Hands under your shoulders. Arms stay straight.',
      'הידיים מתחת לכתפיים. הזרועות נשארות ישרות.',
    ),
  ],
};

export const abs = {
  'side-plank': sidePlank,
  'bicycle-crunch': bicycleCrunch,
  'reverse-crunch': reverseCrunch,
  'bird-dog': birdDog,
  'leg-raise': legRaise,
  'hanging-leg-raise': hangingLegRaise,
  'hollow-hold': hollowHold,
  'mountain-climber': mountainClimber,
  'russian-twist': russianTwist,
  'cable-crunch': cableCrunch,
  'pallof-press': pallofPress,
  'cable-woodchop': cableWoodchop,
  'stability-ball-crunch': ballCrunch,
  'stability-ball-rollout': ballRollout,
  'stability-ball-knee-tuck': ballKneeTuck,
} satisfies Record<string, Motion>;
