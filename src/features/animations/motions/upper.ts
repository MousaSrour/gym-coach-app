import type { Motion } from '../motion';
import { barbell, bench, box, cable, dumbbells, mat, pullUpBar } from '../props';
import { bothArms, bothLegs } from '../skeleton';
import { at, lerp, plank, REACH, shoulders, spot, stand, STANDING, v, view } from './helpers';

const FORWARD = v(0, 0, 1);

const benchPress: Motion = {
  muscles: { main: ['chest'], helping: ['triceps', 'shoulders'] },
  tempo: [2, 0.3, 1.4, 0.5],
  pose: (p) => ({
    hips: v(0, 0.545, 0.25),
    lean: -90,
    arms: bothArms({
      grip: v(0.31, lerp(1.135, 0.695, p), lerp(-0.2, -0.04, p)),
      elbow: v(1, -0.9, 0.45),
      palm: FORWARD,
    }),
    legs: bothLegs({ ...stand({ x: 0.24, z: 0.58, toesOut: 15 }), knee: v(0.2, 1, 0.9) }),
  }),
  props: () => [barbell(), bench({ from: -0.68, to: 0.4 })],
  views: [
    view(
      'full',
      spot(0.65, 0),
      [48, 18, 3.9],
      'Lower the bar slowly to the middle of your chest, then press up.',
      'מורידים את המוט לאט לאמצע החזה, ואז דוחפים למעלה.',
    ),
    view(
      'elbows',
      at.chest,
      [8, 38, 2.2],
      'Elbows at about 45 degrees to your body, not straight out.',
      'המרפקים בזווית של כ-45 מעלות לגוף, לא ישר לצדדים.',
    ),
    view(
      'feet',
      spot(0.3, 0.45),
      [60, 12, 1.9],
      'Feet flat on the floor. Hips stay on the bench.',
      'כפות הרגליים על הרצפה והישבן נשאר על הספסל.',
    ),
  ],
};

const pushUp: Motion = {
  muscles: { main: ['chest', 'triceps'], helping: ['shoulders', 'core'] },
  tempo: [1.8, 0.2, 1.2, 0.5],
  pose: (p) => {
    const { hips, lean, leg } = plank(lerp(15.4, -1, p));
    return {
      hips,
      lean,
      look: 8,
      arms: bothArms({
        grip: v(0.26, 0.032, 0.56),
        elbow: v(0.75, 0.35, -1),
        palm: v(0, -1, 0),
        fingers: FORWARD,
      }),
      legs: bothLegs(leg),
    };
  },
  props: () => [mat({ from: -1, to: 0.95 })],
  views: [
    view(
      'full',
      spot(0.3, -0.03),
      [58, 14, 4],
      'Lower your chest close to the floor, then push up in one piece.',
      'מורידים את החזה קרוב לרצפה ודוחפים למעלה כגוף אחד.',
    ),
    view(
      'back',
      spot(0.3, -0.03),
      [90, 4, 4.1],
      "One straight line from head to heels. Don't let your hips drop.",
      'קו ישר מהראש עד העקבים. לא לתת לאגן לצנוח.',
      'straightBody',
    ),
    view(
      'elbows',
      at.chest,
      [150, 42, 1.9],
      'Elbows point back at an angle, not straight out to the sides.',
      'המרפקים פונים לאחור באלכסון, לא ישר לצדדים.',
    ),
  ],
};

const latPulldown: Motion = {
  muscles: { main: ['lats'], helping: ['biceps', 'upperBack', 'forearms'] },
  tempo: [1.4, 0.3, 1.9, 0.4],
  pose: (p) => ({
    hips: v(0, 0.565, 0),
    lean: lerp(-2, -14, p),
    look: 6,
    arms: bothArms({
      grip: v(0.36, lerp(1.6, 1.1, p), lerp(0.08, 0.12, p)),
      elbow: v(0.45, -1, lerp(0.2, -0.25, p)),
      palm: FORWARD,
    }),
    legs: bothLegs({ ...stand({ x: 0.15, z: 0.42 }), knee: v(0.05, 1, 1) }),
  }),
  props: () => [
    cable({ from: v(0, 2.15, 0.16), handle: 0.46, post: 0.85 }),
    box({ size: [0.4, 0.09, 0.36], at: [0, 0.425, 0] }),
    box({ size: [0.09, 0.38, 0.09], at: [0, 0.19, 0], kind: 'frame' }),
    box({ size: [0.5, 0.1, 0.12], at: [0, 0.715, 0.28] }),
    box({ size: [0.05, 0.05, 0.5], at: [0, 0.79, 0.58], kind: 'frame' }),
  ],
  views: [
    view(
      'full',
      spot(1.05, 0.15),
      [132, 8, 4.3],
      'Pull the bar to your upper chest, then let it up slowly.',
      'מושכים את המוט לחזה העליון ומחזירים לאט.',
    ),
    view(
      'back',
      at.chest,
      [165, 12, 2.4],
      'Pull your shoulder blades down and together.',
      'מושכים את השכמות למטה ומקרבים אותן זו לזו.',
    ),
    view(
      'elbows',
      at.chest,
      [98, 6, 2.5],
      "Elbows go down towards your sides. Don't swing backwards.",
      'המרפקים יורדים לכיוון הצלעות. לא מתנדנדים לאחור.',
    ),
  ],
};

const seatedRow: Motion = {
  muscles: { main: ['upperBack', 'lats'], helping: ['biceps', 'lowerBack', 'forearms'] },
  tempo: [1.3, 0.4, 1.8, 0.3],
  pose: (p) => ({
    hips: v(0, 0.52, -0.3),
    lean: lerp(10, -3, p),
    arms: bothArms({
      grip: v(0.055, lerp(0.86, 0.75, p), lerp(0.35, -0.12, p)),
      elbow: v(0.22, -0.6, -1),
      palm: v(-1, 0, 0),
    }),
    legs: bothLegs({ ankle: v(0.12, 0.42, 0.47), knee: v(0, 1, 0.1), toes: v(0.05, 1, 0.28) }),
  }),
  props: () => [
    cable({ from: v(0, 0.68, 0.95), handle: 0.08, post: 1.1 }),
    box({ size: [0.36, 0.08, 0.62], at: [0, 0.365, -0.28] }),
    box({ size: [0.1, 0.06, 1.5], at: [0, 0.3, 0.3], kind: 'frame' }),
    box({ size: [0.08, 0.3, 0.3], at: [0, 0.15, -0.35], kind: 'frame' }),
    ...[1, -1].map((side) =>
      box({ size: [0.16, 0.34, 0.03], at: [side * 0.13, 0.47, 0.595], tilt: 15, kind: 'frame' }),
    ),
  ],
  views: [
    view(
      'full',
      spot(0.72, 0.25),
      [78, 10, 3.9],
      'Pull the handle to your belly, pause, and return slowly.',
      'מושכים את הידית לבטן, עוצרים לרגע ומחזירים לאט.',
    ),
    view(
      'back',
      at.chest,
      [155, 14, 2.2],
      'Squeeze your shoulder blades together at the end.',
      'מקרבים את השכמות זו לזו בסוף התנועה.',
    ),
    view(
      'core',
      at.core,
      [96, 6, 2.2],
      "Sit tall. Your body moves only a little, it doesn't rock.",
      'יושבים זקוף. הגוף זז רק מעט ולא מתנדנד.',
      'straightBack',
    ),
  ],
};

const pullUp: Motion = {
  muscles: { main: ['lats'], helping: ['biceps', 'upperBack', 'forearms', 'core'] },
  tempo: [1.6, 0.3, 2, 0.4],
  pose: (p) => ({
    hips: v(0, lerp(1.2, 1.64, p), lerp(-0.04, -0.1, p)),
    lean: lerp(0, -11, p),
    look: lerp(0, 12, p),
    arms: bothArms({
      grip: v(0.34, 2.25, 0),
      elbow: v(0.6, -1, lerp(0.35, -0.1, p)),
      palm: FORWARD,
    }),
    legs: bothLegs({ swing: lerp(4, 12, p), bend: lerp(22, 40, p), point: 35 }),
  }),
  props: () => [pullUpBar({ height: 2.25 })],
  views: [
    view(
      'full',
      spot(1.28),
      [146, 2, 4.9],
      'Pull until your chin is above the bar, then lower yourself slowly.',
      'מושכים עד שהסנטר מעל המוט, ואז יורדים לאט.',
    ),
    view(
      'back',
      at.chest,
      [172, 8, 2.5],
      'Start by pulling your shoulder blades down.',
      'מתחילים במשיכת השכמות למטה.',
    ),
    view(
      'core',
      at.hips,
      [52, 2, 3.1],
      "Keep your belly tight and don't swing your legs.",
      'הבטן אסופה, בלי להתנדנד עם הרגליים.',
    ),
  ],
};

const barbellRow: Motion = {
  muscles: {
    main: ['upperBack', 'lats'],
    helping: ['biceps', 'lowerBack', 'hamstrings', 'forearms'],
  },
  tempo: [1.2, 0.3, 1.7, 0.4],
  pose: (p) => {
    const hips = v(0, 0.81, -0.24);
    const lean = 54;
    const hanging = shoulders(hips, lean);
    return {
      hips,
      lean,
      look: 16,
      arms: bothArms({
        grip: v(0.27, lerp(hanging.y - REACH + 0.015, 0.8, p), lerp(hanging.z, 0.045, p)),
        elbow: v(0.3, 0.35, -1),
        palm: v(0, 0, -1),
      }),
      legs: bothLegs(stand({ x: 0.13 })),
    };
  },
  props: () => [barbell()],
  views: [
    view(
      'full',
      spot(0.75),
      [58, 8, 3.6],
      'Pull the bar to your belly and lower it with control.',
      'מושכים את המוט לבטן ומורידים בשליטה.',
    ),
    view(
      'back',
      at.core,
      [112, 12, 2.3],
      'Your back stays straight and still. Only the arms move.',
      'הגב נשאר ישר ולא זז. רק הידיים עובדות.',
      'straightBack',
    ),
    view(
      'elbows',
      at.chest,
      [150, 34, 2.2],
      'Elbows go up and back, close to your body.',
      'המרפקים עולים לאחור, קרוב לגוף.',
    ),
  ],
};

const shoulderPress: Motion = {
  muscles: { main: ['shoulders'], helping: ['triceps', 'upperBack', 'core'] },
  tempo: [1.4, 0.3, 1.9, 0.4],
  pose: (p) => ({
    hips: v(0, 0.555, 0),
    lean: -6,
    arms: bothArms({
      grip: v(lerp(0.36, 0.2, p), lerp(1.1, 1.6, p), lerp(0.03, -0.03, p)),
      elbow: v(0.8, -1, 0.25),
      palm: FORWARD,
    }),
    legs: bothLegs({ ...stand({ x: 0.2, z: 0.42, toesOut: 14 }), knee: v(0.15, 1, 1) }),
  }),
  props: () => [
    dumbbells(),
    box({ size: [0.36, 0.08, 0.42], at: [0, 0.4, 0.04] }),
    box({ size: [0.3, 0.72, 0.07], at: [0, 0.83, -0.21], tilt: -6 }),
    box({ size: [0.08, 0.36, 0.3], at: [0, 0.18, -0.04], kind: 'frame' }),
    box({ size: [0.4, 0.04, 0.06], at: [0, 0.02, -0.2], kind: 'frame' }),
    box({ size: [0.4, 0.04, 0.06], at: [0, 0.02, 0.18], kind: 'frame' }),
  ],
  views: [
    view(
      'full',
      spot(0.95, 0.05),
      [32, 8, 4],
      'Press the dumbbells above your head and lower them to shoulder height.',
      'דוחפים את המשקולות מעל הראש ומורידים עד גובה הכתפיים.',
    ),
    view(
      'elbows',
      at.chest,
      [8, 6, 2.5],
      'Keep your wrists straight above your elbows.',
      'שורש כף היד נשאר ישר מעל המרפק.',
    ),
    view(
      'back',
      at.core,
      [96, 6, 2.5],
      "Keep your belly tight. Don't arch your lower back.",
      'הבטן אסופה, בלי להקשית את הגב התחתון.',
    ),
  ],
};

const standing = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };

const lateralRaise: Motion = {
  muscles: { main: ['shoulders'], helping: ['upperBack'] },
  tempo: [1.4, 0.4, 2, 0.4],
  pose: (p) => ({
    ...standing,
    lean: 3,
    arms: bothArms({ swing: 10, out: lerp(8, 84, p), bend: 14 }),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.88),
      [24, 6, 3.7],
      'Raise your arms to the sides up to shoulder height, and lower slowly.',
      'מרימים את הידיים לצדדים עד גובה הכתפיים ומורידים לאט.',
    ),
    view(
      'shoulders',
      at.chest,
      [4, 8, 2.5],
      'Shoulders stay low, away from your ears.',
      'הכתפיים נשארות נמוכות, רחוק מהאוזניים.',
    ),
    view(
      'elbows',
      at.chest,
      [62, 12, 2.4],
      'Elbows bend a little and lead the movement. No swinging.',
      'המרפקים כפופים מעט ומובילים את התנועה. בלי תנופה.',
    ),
  ],
};

const dumbbellCurl: Motion = {
  muscles: { main: ['biceps'], helping: ['forearms'] },
  tempo: [1.2, 0.3, 1.9, 0.4],
  pose: (p) => ({
    ...standing,
    arms: bothArms({ swing: lerp(0, 8, p), out: 7, bend: lerp(8, 138, p), palm: 0 }),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.88),
      [32, 6, 3.6],
      'Lift the dumbbells without swinging, and lower them slowly.',
      'מרימים את המשקולות בלי תנופה ומורידים לאט.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [72, 6, 1.7],
      'Your elbows stay in place next to your body.',
      'המרפקים נשארים במקום, צמוד לגוף.',
    ),
    view(
      'back',
      at.core,
      [92, 4, 2.4],
      "Stand still. Don't lean back to help.",
      'עומדים יציב, בלי להישען לאחור כדי לעזור.',
      'straightBack',
    ),
  ],
};

const tricepsPushdown: Motion = {
  muscles: { main: ['triceps'], helping: ['forearms', 'core'] },
  tempo: [1.1, 0.4, 1.7, 0.3],
  pose: (p) => ({
    hips: v(0, 0.915, -0.1),
    lean: 10,
    look: 5,
    arms: bothArms({
      swing: lerp(14, 8, p),
      out: 2,
      bend: lerp(112, 6, p),
      turn: lerp(8, 10, p),
      palm: 180,
    }),
    legs: bothLegs(stand({ x: 0.12 })),
  }),
  props: () => [cable({ from: v(0, 2, 0.36), handle: 0.22, post: 0.75 })],
  views: [
    view(
      'full',
      spot(1, 0.12),
      [108, 8, 4],
      'Push the bar down until your arms are straight, and return slowly.',
      'דוחפים את המוט למטה עד יישור הידיים ומחזירים לאט.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [84, 6, 1.7],
      'Elbows stay close to your body. Only the lower arms move.',
      'המרפקים צמודים לגוף. רק האמות זזות.',
    ),
    view(
      'shoulders',
      at.chest,
      [125, 12, 2.2],
      "Shoulders stay low. Don't push with your body weight.",
      'הכתפיים נמוכות. לא דוחפים עם משקל הגוף.',
    ),
  ],
};

export const upper = {
  'bench-press': benchPress,
  'push-up': pushUp,
  'lat-pulldown': latPulldown,
  'seated-cable-row': seatedRow,
  'pull-up': pullUp,
  'barbell-row': barbellRow,
  'dumbbell-shoulder-press': shoulderPress,
  'lateral-raise': lateralRaise,
  'dumbbell-curl': dumbbellCurl,
  'triceps-pushdown': tricepsPushdown,
} satisfies Record<string, Motion>;
