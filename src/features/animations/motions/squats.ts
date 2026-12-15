import type { Motion } from '../motion';
import type { WorkedMuscles } from '../muscles';
import { ball, barbell, box, crossBench, dumbbells, floorMarks, uprightDumbbell } from '../props';
import { bothArms, bothLegs, type Leg } from '../skeleton';
import {
  at,
  FORWARD,
  frameAt,
  handsOnHips,
  heelsUp,
  holding,
  lerp,
  spot,
  stand,
  STANDING,
  step,
  track,
  v,
  view,
  type Body,
} from './helpers';

const squatting: WorkedMuscles = {
  main: ['quads', 'glutes'],
  helping: ['adductors', 'lowerBack', 'core'],
};
const wide = bothLegs({ ...stand({ x: 0.2, z: 0, toesOut: 22 }), knee: v(0.5, 0.1, 1) });

/** Going down into a squat, with the weight above the middle of the feet. */
export const squat = (p: number, { depth = 0.46, lean = 32, back = 0.3 } = {}): Body => ({
  hips: v(0, lerp(0.915, depth, p), lerp(-0.03, -back, p)),
  lean: lerp(2, lean, p),
  look: 8 * p,
  legs: wide,
});

const frontSquat: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['core', 'upperBack', 'adductors'] },
  tempo: [1.9, 0.3, 1.4, 0.6],
  pose: (p) =>
    holding(
      squat(p, { lean: 20, back: 0.22 }),
      0.47,
      [0.25, 0.02, 0.15],
      [0.25, -0.1, 1],
      [-0.2, 0.5, 0.2],
    ),
  props: () => [barbell({ at: (body) => onShoulders(body.spine(0.47)) })],
  views: [
    view(
      'full',
      spot(0.88),
      [40, 8, 4],
      'The bar rests on the front of your shoulders. Sit down and stand up tall.',
      'המוט מונח על קדמת הכתפיים. יורדים לישיבה ועולים זקוף.',
    ),
    view(
      'elbows',
      at.chest,
      [35, 8, 2.5],
      'Elbows high and forward, so the bar stays in place.',
      'המרפקים גבוהים וקדימה, כדי שהמוט יישאר במקום.',
    ),
    view(
      'knees',
      at.knees,
      [18, 8, 2.4],
      'Knees go in the direction of your toes.',
      'הברכיים זזות בכיוון האצבעות.',
      'kneesOverToes',
    ),
  ],
};
const onShoulders = ({ origin, up, forward }: ReturnType<typeof frameAt>) =>
  origin.clone().addScaledVector(up, 0.02).addScaledVector(forward, 0.135);

const gobletSquat: Motion = {
  muscles: squatting,
  tempo: [1.8, 0.3, 1.3, 0.5],
  pose: (p) =>
    holding(
      squat(p, { lean: 26, back: 0.25 }),
      0.36,
      [0.065, -0.02, 0.2],
      [0.5, -1, 0.1],
      [-0.6, 0.8, 0],
    ),
  props: () => [uprightDumbbell()],
  views: [
    view(
      'full',
      spot(0.85),
      [38, 8, 3.8],
      'Hold the dumbbell close to your chest. Sit down between your knees and stand up.',
      'מחזיקים את המשקולת קרוב לחזה. יורדים בין הברכיים ועולים.',
    ),
    view(
      'back',
      at.core,
      [94, 5, 2.5],
      'Chest up and back straight.',
      'החזה למעלה והגב ישר.',
      'straightBack',
    ),
    view(
      'knees',
      at.knees,
      [12, 8, 2.4],
      'Open your knees in the direction of your toes.',
      'פותחים את הברכיים בכיוון האצבעות.',
      'kneesOverToes',
    ),
  ],
};

const armsForward = (p: number) =>
  bothArms({ swing: lerp(6, 112, p), out: 3, bend: lerp(8, 12, p), palm: 120 });

const bodyweightSquat: Motion = {
  muscles: squatting,
  tempo: [1.6, 0.3, 1.2, 0.4],
  pose: (p) => ({ ...squat(p), arms: armsForward(p) }),
  props: () => [],
  views: [
    view(
      'full',
      spot(0.82),
      [42, 8, 3.8],
      'Sit back and down as if to a chair, then stand up.',
      'יורדים לאחור ולמטה כמו לכיסא, ואז עולים.',
    ),
    view(
      'knees',
      at.knees,
      [15, 8, 2.4],
      'Knees in the direction of your toes, not inwards.',
      'הברכיים בכיוון האצבעות, לא פנימה.',
      'kneesOverToes',
    ),
    view(
      'feet',
      at.feet,
      [60, 14, 1.8],
      'Whole foot on the floor, with weight on your heels too.',
      'כל כף הרגל על הרצפה, עם משקל גם על העקבים.',
    ),
  ],
};

/** Crouching, jumping and landing softly, as a circle. */
const jumpSquat: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['calves', 'core'] },
  tempo: [2.3, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const down = track(t, [0, 0], [0.32, 1], [0.46, 0], [0.7, 0], [0.82, 0.62], [1, 0]);
    const inAir = t > 0.46 && t < 0.72 ? (t - 0.46) / 0.26 : 0;
    const height = 4 * 0.26 * inAir * (1 - inAir);
    const heel = track(t, [0.38, 0], [0.46, 48], [0.72, 40], [0.78, 0]);
    const body = squat(down, { depth: 0.55, lean: 36 });
    const legs = heelsUp(heel, { x: 0.15, z: 0 });
    legs.ankle.y += height;
    legs.knee = v(0.25, 0.1, 1);
    return {
      ...body,
      hips: body.hips.add(v(0, height + 0.075 * (heel / 48) * (1 - down), 0)),
      arms: bothArms({
        swing: track(t, [0, 0], [0.32, -30], [0.52, 45], [0.72, 30], [0.84, 10], [1, 0]),
        out: 5,
        bend: 22,
        palm: 90,
      }),
      legs: bothLegs(legs),
    };
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.95),
      [45, 5, 4.4],
      'Squat a little and jump up, then land softly into the next squat.',
      'יורדים מעט וקופצים למעלה, ונוחתים ברכות לסקוואט הבא.',
    ),
    view(
      'feet',
      spot(0.3),
      [60, 8, 2.6],
      'Land on the front of your feet, then the heels. Quietly.',
      'נוחתים על קדמת כף הרגל ואז על העקבים. בשקט.',
    ),
    view(
      'knees',
      spot(0.45),
      [15, 6, 2.8],
      "Bend your knees when you land. Don't let them fall inwards.",
      'מכופפים את הברכיים בנחיתה. לא נותנים להן ליפול פנימה.',
    ),
  ],
};

const WALL = -0.2;
const wall = (z: number) =>
  box({ size: [1.5, 2.05, 0.06], at: [0, 1.025, z - 0.03], kind: 'frame' });

const wallSit: Motion = {
  muscles: { main: ['quads'], helping: ['glutes', 'adductors'] },
  tempo: [1.6, 2.8, 1.4, 0.6],
  pose: (p) => ({
    hips: v(0, lerp(0.83, 0.53, p), WALL + 0.14),
    lean: 0,
    arms: bothArms({ swing: 4, out: 10, bend: 8, palm: 90 }),
    legs: bothLegs({ ...stand({ x: 0.13, z: 0.35, toesOut: 4 }), knee: v(0.03, 1, 1) }),
  }),
  props: () => [wall(WALL)],
  views: [
    view(
      'full',
      spot(0.85, 0.1),
      [58, 8, 4.1],
      'Slide down the wall, sit as if on a chair, and hold.',
      'מחליקים במורד הקיר, יושבים כמו על כיסא ומחזיקים.',
    ),
    view(
      'knees',
      at.knees,
      [88, 4, 2.3],
      'Knees bent about 90 degrees, above your ankles.',
      'הברכיים כפופות בערך ל־90 מעלות, מעל הקרסוליים.',
    ),
    view(
      'back',
      at.chest,
      [70, 8, 2.5],
      'The whole back stays against the wall. Keep breathing.',
      'כל הגב צמוד לקיר. ממשיכים לנשום.',
    ),
  ],
};

const BALL_WALL = -0.69;
const ballWallSquat: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['adductors', 'core'] },
  tempo: [1.7, 0.3, 1.3, 0.4],
  pose: (p) => ({
    hips: v(0, lerp(0.9, 0.5, p), BALL_WALL + 0.655),
    lean: lerp(-2, 0, p),
    arms: armsForward(p * 0.8),
    legs: bothLegs({ ...stand({ x: 0.15, z: 0.2, toesOut: 10 }), knee: v(0.12, 1, 1) }),
  }),
  props: () => [
    wall(BALL_WALL),
    // The ball rolls up the body while the body goes down.
    ball(0.27, ({ spine }) => v(0, 0.5 + 0.62 * spine(0).origin.y, BALL_WALL + 0.27)),
  ],
  views: [
    view(
      'full',
      spot(0.85, -0.2),
      [68, 8, 4.2],
      'Lean on the ball and let it roll while you sit down and stand up.',
      'נשענים על הכדור ונותנים לו להתגלגל בזמן הירידה והעלייה.',
    ),
    view(
      'knees',
      at.knees,
      [88, 5, 2.3],
      'Feet a step in front of you, so your knees stay above them.',
      'כפות הרגליים צעד קדימה, כדי שהברכיים יישארו מעליהן.',
    ),
    view(
      'back',
      at.core,
      [94, 4, 2.6],
      'The ball supports your lower back. Stay tall.',
      'הכדור תומך בגב התחתון. נשארים זקופים.',
    ),
  ],
};

/** Long steps, as a circle: one step with the left leg, then mirrored. */
const STRIDE = 0.78;
const lungeTravel = (t: number) => STRIDE * track(t, [0.08, 0], [0.46, 0.6], [0.64, 0.6], [1, 1]);
const walkingLunge: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'adductors', 'core'] },
  tempo: [2.6, 0, 0, 0],
  isCycle: true,
  alternates: true,
  // The body stays in the middle, and the floor moves backwards under it.
  pose: (t) => {
    const travel = lungeTravel(t);
    const down = track(t, [0.2, 0], [0.5, 1], [0.62, 1], [0.9, 0]);
    const hips = v(0, lerp(0.925, 0.53, down), -0.02);
    const landed = t >= 0.46;
    const reach = track(t, [0, 0], [0.46, 1]);
    const left: Leg = landed
      ? stand({ x: 0.1, z: STRIDE - travel - 0.03, toesOut: 3 })
      : {
          ankle: v(
            0.1,
            0.085 + 0.14 * Math.sin(Math.PI * reach),
            lerp(0, STRIDE - travel, reach) - 0.03,
          ),
          knee: FORWARD,
          toes: v(0, 0.25 * Math.sin(Math.PI * reach), 1),
        };
    // The right foot stays until the body is above the left one, then follows it.
    const follow = track(t, [0.66, 0], [1, 1]);
    const heel = track(t, [0.2, 0], [0.48, 62], [0.66, 62], [1, 0]);
    const back = heelsUp(heel, { x: 0.1 });
    const right: Leg = {
      ankle: v(
        -0.1,
        back.ankle.y + 0.06 * Math.sin(Math.PI * follow),
        back.ankle.z - travel + follow * STRIDE,
      ),
      knee: v(0, -0.15, 1),
      toes: back.toes,
    };
    return handsOnHips({
      hips,
      lean: 4,
      legs: [step(hips, 1, left), step(hips, -1, right)],
    });
  },
  props: () => [floorMarks(STRIDE / 2, (t) => -lungeTravel(t))],
  views: [
    view(
      'full',
      spot(0.82),
      [52, 8, 4],
      'Take a long step, go down, and bring the back leg straight into the next step.',
      'צעד גדול קדימה, יורדים, והרגל האחורית ממשיכה ישר לצעד הבא.',
    ),
    view(
      'knees',
      spot(0.35),
      [88, 6, 2.8],
      'Both knees bend to about 90 degrees. The back one almost touches the floor.',
      'שתי הברכיים מתכופפות לכ־90 מעלות. האחורית כמעט נוגעת ברצפה.',
    ),
    view(
      'back',
      at.core,
      [75, 6, 2.6],
      "Your upper body stays tall and doesn't fall forward.",
      'פלג הגוף העליון זקוף ולא נופל קדימה.',
    ),
  ],
};
const splitLegs = (back: Leg): [Leg, Leg] => [stand({ x: 0.1, z: 0.32, toesOut: 3 }), back];

const splitSquat: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'adductors', 'core'] },
  tempo: [1.6, 0.2, 1.2, 0.4],
  pose: (p) => ({
    hips: v(0, lerp(0.84, 0.53, p), -0.02),
    lean: 5,
    arms: bothArms({ swing: 5, out: 5, bend: 5 }),
    legs: splitLegs({
      ...heelsUp(lerp(40, 62, p), { x: -0.1, z: -0.56 }),
      knee: v(0, -0.15, 1),
    }),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.85),
      [55, 8, 3.8],
      'Stay in one long step and move straight down and up.',
      'נשארים בצעד אחד ארוך ונעים ישר למטה ולמעלה.',
    ),
    view(
      'knees',
      at.knees,
      [86, 6, 2.5],
      'The back knee goes down towards the floor, the front one stays above the foot.',
      'הברך האחורית יורדת לרצפה, והקדמית נשארת מעל כף הרגל.',
    ),
    view(
      'feet',
      at.feet,
      [35, 12, 2.4],
      'Front foot flat. Feet at hip width, not on one line.',
      'כף הרגל הקדמית שטוחה. הרגליים ברוחב האגן, לא על קו אחד.',
    ),
  ],
};
const bulgarianSplitSquat: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'adductors', 'core'] },
  tempo: [1.7, 0.2, 1.3, 0.4],
  pose: (p) => ({
    hips: v(0, lerp(0.87, 0.56, p), lerp(0.06, 0, p)),
    lean: lerp(6, 17, p),
    look: 6,
    arms: bothArms({ swing: lerp(6, 17, p), out: 5, bend: 5 }),
    legs: splitLegs({ ankle: v(-0.1, 0.52, -0.62), knee: v(0, -0.6, 1), toes: v(0, -0.25, -1) }),
  }),
  props: () => [dumbbells(), ...crossBench(-0.53)],
  views: [
    view(
      'full',
      spot(0.86, -0.1),
      [52, 8, 4],
      'Back foot on the bench. Go down on the front leg and push up.',
      'הרגל האחורית על הספסל. יורדים על הרגל הקדמית ודוחפים למעלה.',
    ),
    view(
      'knees',
      at.knees,
      [84, 6, 2.5],
      'The front leg does the work. Push through the heel.',
      'הרגל הקדמית עובדת. דוחפים דרך העקב.',
    ),
    view(
      'hips',
      at.hips,
      [8, 8, 2.5],
      'Hips stay level and face forward.',
      'האגן מאוזן ופונה קדימה.',
    ),
  ],
};

const lateralLunge: Motion = {
  muscles: { main: ['quads', 'glutes', 'adductors'], helping: ['hamstrings', 'core'] },
  tempo: [1.5, 0.2, 1.3, 0.4],
  alternates: true,
  pose: (p) => {
    const out = track(p, [0, 0], [0.75, 1]);
    const hips = v(lerp(0, 0.5, p), lerp(0.925, 0.56, p), lerp(-0.03, -0.24, p));
    const left = {
      ...stand({ x: lerp(0.1, 0.76, out), z: 0, toesOut: 8 }),
      knee: v(lerp(0.139, 0.3, p), 0.1 * p, 0.99),
    };
    left.ankle.y += 0.07 * Math.sin(Math.PI * out);
    return holding(
      {
        hips,
        lean: lerp(2, 34, p),
        look: 10 * p,
        legs: [step(hips, 1, left), step(hips, -1, stand({ x: -0.1, z: 0, toesOut: -8 }))],
      },
      0.34,
      [0.03, 0, 0.26],
      [0.8, -0.8, 0.2],
      [-1, 0, 0],
    );
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.8, 0),
      [18, 8, 4.3],
      'Step to the side, sit back on that leg, and push back to the middle.',
      'צעד לצד, יושבים לאחור על הרגל הזו ודוחפים חזרה לאמצע.',
    ),
    view(
      'knees',
      ({ legs }) => legs[0].joint.clone(),
      [8, 8, 2.5],
      'The bent knee goes in the direction of the toes.',
      'הברך הכפופה זזה בכיוון האצבעות.',
    ),
    view(
      'feet',
      at.feet,
      [12, 12, 2.6],
      'The other leg stays straight, with the whole foot on the floor.',
      'הרגל השנייה ישרה, עם כל כף הרגל על הרצפה.',
    ),
  ],
};

const STEP = 0.36;
const stepUp: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'calves'] },
  tempo: [1.4, 0.3, 1.5, 0.4],
  pose: (p) => {
    const hips = v(
      0,
      track(p, [0, 0.86], [1, STANDING + STEP]),
      track(p, [0, -0.06], [0.7, 0.27], [1, 0.29]),
    );
    const rise = track(p, [0.3, 0], [0.75, 1]);
    const left = stand({ x: 0.1, z: 0.28, toesOut: 3 });
    left.ankle.y += STEP;
    const back = heelsUp(track(p, [0, 20], [0.35, 45], [1, 0]), { z: -0.13 });
    return {
      hips,
      lean: track(p, [0, 12], [0.35, 24], [1, 2]),
      look: 5,
      arms: bothArms({ swing: track(p, [0, 12], [0.35, 24], [1, 2]), out: 5, bend: 5 }),
      legs: [
        step(hips, 1, left),
        step(hips, -1, {
          ankle: v(
            -0.1,
            back.ankle.y + STEP * rise + 0.06 * Math.sin(Math.PI * rise),
            lerp(back.ankle.z, 0.28, track(p, [0.45, 0], [1, 1])),
          ),
          toes: back.toes,
        }),
      ],
    };
  },
  props: () => [dumbbells(), box({ size: [0.66, STEP, 0.4], at: [0, STEP / 2, 0.36] })],
  views: [
    view(
      'full',
      spot(1.05, 0.15),
      [55, 8, 4.9],
      'Step up onto the box, stand tall, and step down slowly.',
      'עולים על הקופסה, עומדים זקוף ויורדים לאט.',
    ),
    view(
      'knees',
      at.knees,
      [80, 6, 2.5],
      'Push with the leg on the box, not with the one on the floor.',
      'דוחפים עם הרגל שעל הקופסה, לא עם זו שעל הרצפה.',
    ),
    view('feet', at.feet, [50, 16, 2.3], 'The whole foot is on the box.', 'כל כף הרגל על הקופסה.'),
  ],
};

const calfRaise: Motion = {
  muscles: { main: ['calves'], helping: [] },
  tempo: [1, 0.6, 1.4, 0.3],
  pose: (p) => {
    const leg = heelsUp(lerp(0, 45, p));
    return {
      hips: v(0, leg.ankle.y + 0.846, lerp(-0.03, 0.05, p)),
      lean: 0,
      arms: bothArms({ swing: 2, out: 6, bend: 5 }),
      legs: bothLegs(leg),
    };
  },
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.93),
      [55, 6, 3.9],
      'Rise up onto your toes, pause, and lower your heels slowly.',
      'עולים על קצות האצבעות, עוצרים ומורידים את העקבים לאט.',
    ),
    view(
      'feet',
      at.feet,
      [78, 8, 1.5],
      'Push straight up over your big toes.',
      'דוחפים ישר למעלה דרך הבהונות.',
    ),
    view(
      'knees',
      at.knees,
      [140, 6, 2.3],
      'Knees stay straight but not locked.',
      'הברכיים ישרות אבל לא נעולות.',
    ),
  ],
};

export const squats = {
  'front-squat': frontSquat,
  'goblet-squat': gobletSquat,
  'bodyweight-squat': bodyweightSquat,
  'jump-squat': jumpSquat,
  'wall-sit': wallSit,
  'stability-ball-wall-squat': ballWallSquat,
  'walking-lunge': walkingLunge,
  'split-squat': splitSquat,
  'bulgarian-split-squat': bulgarianSplitSquat,
  'lateral-lunge': lateralLunge,
  'step-up': stepUp,
  'standing-calf-raise': calfRaise,
} satisfies Record<string, Motion>;
