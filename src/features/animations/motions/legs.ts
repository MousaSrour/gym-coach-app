import type { Motion } from '../motion';
import { barbell, box, dumbbells } from '../props';
import { BODY, bothArms, bothLegs } from '../skeleton';
import {
  at,
  degToRad,
  lerp,
  pin,
  REACH,
  shoulders,
  spot,
  stand,
  STANDING,
  v,
  view,
} from './helpers';

const backSquat: Motion = {
  muscles: {
    main: ['quads', 'glutes'],
    helping: ['hamstrings', 'adductors', 'lowerBack', 'core'],
  },
  tempo: [2.4, 0.4, 1.5, 0.9],
  pose: (p) => {
    const lean = lerp(9, 40, p);
    const [sin, cos] = [Math.sin(degToRad(lean)), Math.cos(degToRad(lean))];
    const hipHeight = lerp(0.925, 0.44, p);
    // The bar rests on the upper back and stays above the middle of the foot.
    const [height, behind, midFoot] = [0.5, 0.115, 0.045];
    const bar = v(0.33, hipHeight + height * cos + behind * sin, midFoot);
    return {
      hips: v(0, hipHeight, midFoot - height * sin + behind * cos),
      lean,
      look: lean * 0.65,
      arms: bothArms({ grip: bar, elbow: v(0.1, -cos, -sin - 0.25), palm: v(0, 0, 1) }),
      legs: bothLegs(stand({ x: 0.175, z: -0.015, toesOut: 22 })),
    };
  },
  props: () => [barbell()],
  views: [
    view(
      'full',
      spot(0.83),
      [38, 8, 3.75],
      'Sit down between your legs, slowly. Then stand up strongly.',
      'יורדים לאט בין הרגליים, ואז עולים בכוח.',
    ),
    view(
      'knees',
      at.knees,
      [12, 8, 2.15],
      "Knees move in the same direction as your toes. Don't let them fall inwards.",
      'הברכיים זזות בכיוון האצבעות. לא לתת להן לקרוס פנימה.',
      'kneesOverToes',
    ),
    view(
      'back',
      at.core,
      [138, 10, 2.3],
      'Keep your back straight and your chest up, all the way down.',
      'גב ישר וחזה פתוח לאורך כל הירידה.',
      'straightBack',
    ),
    view(
      'feet',
      spot(0.17, 0.05),
      [62, 9, 1.45],
      'Heels stay on the floor. Keep your weight over the middle of the foot.',
      'העקבים נשארים על הרצפה. המשקל מעל מרכז כף הרגל.',
    ),
  ],
};

const reverseLunge: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'adductors', 'core'] },
  tempo: [1.6, 0.3, 1.3, 0.5],
  alternates: true,
  pose: (p) => {
    const lean = 10 * p;
    // The left foot steps back, a little off the floor on the way.
    const lift = 0.07 * Math.sin(Math.PI * p);
    return {
      hips: v(0, lerp(STANDING, 0.5, p), -0.3 * p),
      lean,
      look: lean * 0.6,
      arms: bothArms({ swing: lean, out: 6, bend: 6 }),
      legs: [
        {
          ankle: v(0.1, lerp(BODY.ankleHeight, 0.2, p) + lift, -0.74 * p),
          knee: v(0, -0.9 * p, 1 - 0.6 * p),
          toes: v(0, -0.85 * p, lerp(1, 0.55, p)),
        },
        bothLegs(stand({ x: 0.1, z: 0, toesOut: 0 }))[1],
      ],
    };
  },
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.83, -0.15),
      [52, 8, 3.75],
      'Step back and lower straight down. Push through the front foot to come up.',
      'צעד לאחור וירידה ישרה למטה. עולים בדחיפה מהרגל הקדמית.',
    ),
    view(
      'knees',
      at.knees,
      [80, 6, 2.1],
      'The back knee comes close to the floor. The front heel stays down.',
      'הברך האחורית מתקרבת לרצפה. העקב הקדמי נשאר למטה.',
    ),
    view(
      'back',
      at.core,
      [100, 8, 2.2],
      'Keep your body tall, leaning forward only a little.',
      'הגוף נשאר זקוף, עם הטיה קלה בלבד קדימה.',
      'straightBack',
    ),
  ],
};

/** The sled of the leg press slides along this line. */
const SLED = v(0, 1, 1).normalize();

const legPress: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'adductors'] },
  tempo: [2.2, 0.3, 1.4, 0.5],
  pose: (p) => {
    const hips = v(0, 0.42, -0.15);
    const ankle = hips.clone().addScaledVector(SLED, lerp(0.81, 0.47, p));
    return {
      hips,
      lean: -48,
      look: -14,
      arms: bothArms({ grip: v(0.31, 0.42, -0.06), elbow: v(0.6, -0.4, -1), palm: v(-1, 0, 0) }),
      legs: bothLegs({
        ankle: ankle.setX(0.14),
        knee: v(0.22, 0.7, -0.7),
        toes: v(0.15, 0.7, -0.7),
      }),
    };
  },
  props: () => {
    const plate = box({ size: [0.62, 0.5, 0.05], at: [0, 0, 0], tilt: -45, kind: 'frame' });
    return [
      box({ size: [0.42, 0.85, 0.09], at: [0, 0.63, -0.62], tilt: -48 }),
      box({ size: [0.42, 0.1, 0.32], at: [0, 0.27, -0.06], tilt: -14 }),
      box({ size: [0.5, 0.2, 0.5], at: [0, 0.1, -0.2], kind: 'frame' }),
      ...[1, -1].flatMap((side) => [
        box({ size: [0.05, 1.35, 0.05], at: [side * 0.36, 0.72, 0.42], tilt: 45, kind: 'frame' }),
        box({ size: [0.03, 0.14, 0.03], at: [side * 0.31, 0.35, -0.06], kind: 'frame' }),
      ]),
      {
        object: plate.object,
        // The plate touches the soles of the feet.
        follow: ({ legs: [{ end, toes, instep }] }) => {
          plate.object.position
            .copy(end)
            .setX(0)
            .add(v(0, toes.y, toes.z).multiplyScalar(0.05))
            .add(v(0, instep.y, instep.z).multiplyScalar(-0.115));
        },
      },
    ];
  },
  views: [
    view(
      'full',
      spot(0.62, 0.02),
      [68, 12, 3.5],
      'Lower the sled slowly and push it back without locking your knees.',
      'מורידים את המשטח לאט ודוחפים חזרה בלי לנעול את הברכיים.',
    ),
    view(
      'knees',
      at.knees,
      [112, 48, 2.3],
      'Knees stay in line with your toes, not towards each other.',
      'הברכיים בקו אחד עם האצבעות, לא מתקרבות זו לזו.',
    ),
    view(
      'hips',
      at.hips,
      [88, 8, 1.9],
      'Your lower back and hips stay on the pad. Stop before they lift.',
      'הגב התחתון והאגן נשארים על המשענת. עוצרים לפני שהם מתרוממים.',
    ),
  ],
};

const deadlift: Motion = {
  muscles: {
    main: ['glutes', 'hamstrings', 'lowerBack'],
    helping: ['quads', 'upperBack', 'lats', 'forearms'],
  },
  tempo: [1.6, 0.4, 1.9, 0.6],
  pose: (p) => {
    // The legs start the lift; the back straightens later.
    const lean = lerp(60, 0, p ** 1.35);
    const hips = v(0, lerp(0.58, STANDING, p), lerp(-0.36, -0.03, p));
    return {
      hips,
      lean,
      look: lean * 0.35,
      arms: bothArms({
        grip: v(0.25, shoulders(hips, lean).y - REACH + 0.012, lerp(0.05, 0.085, p)),
        elbow: v(0.4, 0, -1),
        palm: v(0, 0, -1),
      }),
      legs: bothLegs(stand({ z: -0.05 })),
    };
  },
  props: () => [barbell({ plates: 0.2 })],
  views: [
    view(
      'full',
      spot(0.8),
      [48, 8, 3.75],
      'Push the floor away with your legs and stand up tall.',
      'דוחפים את הרצפה עם הרגליים ומתיישרים עד עמידה זקופה.',
    ),
    view(
      'back',
      at.core,
      [112, 8, 2.4],
      'Keep your back straight from the floor to the top.',
      'הגב נשאר ישר מהרצפה ועד למעלה.',
      'straightBack',
    ),
    view(
      'hands',
      at.hands,
      [32, 12, 2],
      'The bar stays close to your legs the whole way.',
      'המוט נשאר צמוד לרגליים לאורך כל הדרך.',
    ),
  ],
};

const romanianDeadlift: Motion = {
  muscles: { main: ['hamstrings', 'glutes'], helping: ['lowerBack', 'upperBack', 'forearms'] },
  tempo: [2.2, 0.3, 1.5, 0.5],
  pose: (p) => {
    const lean = 66 * p;
    const hips = v(0, lerp(STANDING, 0.85, p), lerp(-0.03, -0.32, p));
    return {
      hips,
      lean,
      look: lean * 0.25,
      arms: bothArms({
        grip: v(0.25, shoulders(hips, lean).y - REACH + 0.012, lerp(0.085, 0.07, p)),
        elbow: v(0.4, 0, -1),
        palm: v(0, 0, -1),
      }),
      legs: bothLegs(stand()),
    };
  },
  props: () => [barbell()],
  views: [
    view(
      'full',
      spot(0.83),
      [58, 8, 3.75],
      'Push your hips back and lower the bar along your legs.',
      'שולחים את האגן לאחור ומורידים את המוט לאורך הרגליים.',
    ),
    view(
      'hips',
      at.hips,
      [92, 6, 2.2],
      'The movement comes from the hips. The knees bend only a little.',
      'התנועה מגיעה מהאגן. הברכיים מתכופפות רק מעט.',
    ),
    view(
      'back',
      at.core,
      [118, 10, 2.3],
      'Keep your back straight. Stop when you feel a stretch in the back of your thighs.',
      'הגב ישר. עוצרים כשמרגישים מתיחה בירך האחורית.',
      'straightBack',
    ),
  ],
};

const hipThrust: Motion = {
  muscles: { main: ['glutes'], helping: ['hamstrings', 'quads', 'core'] },
  tempo: [1.3, 0.6, 1.8, 0.4],
  pose: (p) => {
    const lean = lerp(-52, -90, p);
    // The shoulder blades stay on the edge of the bench.
    const pose = pin(
      { hips: v(0, 0, 0), lean, look: lerp(0, -24, p), arms: [{}, {}], legs: [{}, {}] },
      0.4,
      v(0, 0.52, -0.42),
    );
    const a = degToRad(lean);
    const bar = pose.hips.clone().add(v(0, -Math.sin(a), Math.cos(a)).multiplyScalar(0.125));
    return {
      ...pose,
      arms: bothArms({ grip: bar.setX(0.31), elbow: v(1, 0.1, -0.3), palm: v(0, -1, 0.4) }),
      legs: bothLegs({ ...stand({ x: 0.14, z: 0.4, toesOut: 12 }), knee: v(0.12, 1, 0.4) }),
    };
  },
  props: () => [
    barbell({ plates: 0.2 }),
    box({ size: [1.15, 0.1, 0.32], at: [0, 0.35, -0.6] }),
    box({ size: [0.06, 0.3, 0.26], at: [0.45, 0.15, -0.6], kind: 'frame' }),
    box({ size: [0.06, 0.3, 0.26], at: [-0.45, 0.15, -0.6], kind: 'frame' }),
  ],
  views: [
    view(
      'full',
      spot(0.45, -0.1),
      [62, 14, 3.5],
      'Drive your hips up until your body is level, and squeeze.',
      'מרימים את האגן עד שהגוף ישר, ומכווצים את הישבן.',
    ),
    view(
      'hips',
      at.hips,
      [48, 20, 2.5],
      "Finish with your glutes. Don't arch your lower back.",
      'מסיימים עם הישבן, בלי להקשית את הגב התחתון.',
    ),
    view(
      'feet',
      spot(0.2, 0.35),
      [60, 12, 1.8],
      'At the top, your shins are upright and your heels push down.',
      'למעלה השוקיים זקופות והעקבים דוחפים לרצפה.',
    ),
  ],
};

export const legs = {
  'back-squat': backSquat,
  'reverse-lunge': reverseLunge,
  'leg-press': legPress,
  deadlift,
  'romanian-deadlift': romanianDeadlift,
  'hip-thrust': hipThrust,
} satisfies Record<string, Motion>;
