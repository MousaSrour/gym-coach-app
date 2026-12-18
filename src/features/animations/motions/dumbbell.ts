// Exercises with dumbbells and single-leg or turning squats, added with the ACE list as a guide.
import type { Vector3 } from 'three';
import type { Motion, Prop } from '../motion';
import { bench, betweenHands, dumbbells, rods, uprightDumbbell } from '../props';
import { BODY, bothArms, bothLegs, type Arm, type Pose, type Skeleton } from '../skeleton';
import { chest } from './chest';
import {
  at,
  both,
  degToRad,
  frameAt,
  grab,
  handsOnHips,
  holding,
  lerp,
  pivot,
  spot,
  stand,
  STANDING,
  step,
  track,
  v,
  view,
  type Body,
} from './helpers';
import { legs } from './legs';
import { squat } from './squats';

const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };
const benchPress = chest['dumbbell-bench-press'];

/** A dumbbell in both hands, along the line of the arms. */
const alongArms = (): Prop[] => {
  const part = (kind: 'steel' | 'rubber', radius: number, from: number, to: number) =>
    rods(kind, radius, (body: Skeleton) => {
      const hands = betweenHands(body);
      const line = hands.clone().sub(body.spine(BODY.shoulderHeight).origin).normalize();
      return [[hands.clone().addScaledVector(line, from), hands.clone().addScaledVector(line, to)]];
    });
  return [
    part('steel', 0.016, -0.1, 0.1),
    part('rubber', 0.06, 0.05, 0.12),
    part('rubber', 0.06, -0.12, -0.05),
  ];
};

// Lying on a bench -----------------------------------------------------------------

const singleArmBenchPress: Motion = {
  muscles: { main: ['chest'], helping: ['triceps', 'shoulders', 'core', 'obliques'] },
  tempo: [1.9, 0.3, 1.3, 0.5],
  pose: (p) => {
    const pose = benchPress.pose(p);
    const resting = holding(pose, 0.14, [0.05, 0, 0.14], [1, -0.3, -0.2], [0, 0, -1]);
    return { ...pose, arms: [pose.arms[0], resting.arms[1]] };
  },
  props: () => [dumbbells({ hands: [0] }), ...benchPress.props().slice(1)],
  views: [
    view(
      'full',
      spot(0.65),
      [48, 18, 3.8],
      'Press one dumbbell up above your shoulder, and lower it slowly.',
      'דוחפים משקולת אחת למעלה מעל הכתף ומורידים לאט.',
    ),
    view(
      'core',
      at.core,
      [20, 34, 2.5],
      "The weight pulls to one side. Don't let your body roll.",
      'המשקל מושך לצד אחד. לא נותנים לגוף להתגלגל.',
    ),
  ],
};

const pullover: Motion = {
  muscles: { main: ['chest', 'lats'], helping: ['triceps', 'core'] },
  tempo: [2, 0.4, 1.6, 0.4],
  pose: (p) => {
    const body: Body = benchPress.pose(0);
    const { y, z } = frameAt(body, BODY.shoulderHeight).origin;
    const a = degToRad(lerp(-4, 72, p));
    return grab(
      body,
      both(0.045, y + 0.55 * Math.cos(a), z - 0.55 * Math.sin(a)),
      v(1, 0.3 * p, 0.3),
      v(-0.7, Math.cos(a), -Math.sin(a)),
    );
  },
  props: () => [...alongArms(), ...benchPress.props().slice(1)],
  views: [
    view(
      'full',
      spot(0.65, -0.2),
      [62, 14, 3.9],
      'Lower the dumbbell behind your head in an arc, then bring it back above your chest.',
      'מורידים את המשקולת בקשת אל מאחורי הראש ומחזירים אל מעל החזה.',
    ),
    view(
      'elbows',
      at.elbows,
      [84, 10, 2.5],
      'Elbows stay a little bent, always at the same angle.',
      'המרפקים כפופים מעט, תמיד באותה זווית.',
    ),
  ],
};

// Shoulders ------------------------------------------------------------------------

const diagonalRaise: Motion = {
  muscles: { main: ['shoulders'], helping: ['upperBack', 'core'] },
  tempo: [1.5, 0.4, 2, 0.4],
  pose: (p) => {
    const { y, z } = frameAt(standing, BODY.shoulderHeight).origin;
    // From the opposite hip, around the front, to above the shoulder.
    const line = v(-0.285, -0.485, 0.215)
      .lerp(v(0.36, 0.46, 0.1), p)
      .add(v(0, 0, 0.5 * Math.sin(Math.PI * p)))
      .setLength(0.585);
    const palm = v(-Math.sin(Math.PI * p), 0.1, -Math.cos(Math.PI * p));
    return {
      ...standing,
      arms: [
        { grip: line.add(v(BODY.shoulderWidth, y, z)), elbow: v(0.9, -0.6, 0), palm },
        handsOnHips(standing).arms[1],
      ],
    };
  },
  props: () => [dumbbells({ hands: [0] })],
  views: [
    view(
      'full',
      spot(1),
      [12, 7, 4.2],
      'From the opposite hip, raise the dumbbell diagonally above your shoulder.',
      'מהירך הנגדית, מרימים את המשקולת באלכסון אל מעל הכתף.',
    ),
    view(
      'shoulders',
      at.chest,
      [28, 10, 2.9],
      'Like drawing a sword: your hand turns on the way and your body stays still.',
      'כמו שליפת חרב: כף היד מסתובבת בדרך והגוף לא זז.',
    ),
  ],
};

/** A hand at a place that turns with the shoulders, measured from the shoulder joint. */
const atShoulder = (body: Body, sign: 1 | -1, [out, up, ahead]: number[]): Vector3 => {
  const { origin, side, forward } = frameAt(body, BODY.shoulderHeight);
  return origin
    .addScaledVector(side, sign * (BODY.shoulderWidth + out!))
    .addScaledVector(forward, ahead!)
    .add(v(0, up!, 0));
};
/** An elbow that points out, down and forward, as seen from the turned shoulders. */
const elbowOf = (body: Body, sign: 1 | -1, [out, up, ahead]: number[]): Vector3 => {
  const { side, forward } = frameAt(body, BODY.shoulderHeight);
  return v(0, up!, 0)
    .addScaledVector(side, sign * out!)
    .addScaledVector(forward, ahead!);
};
const palmIn = (body: Body, sign: 1 | -1) =>
  frameAt(body, BODY.shoulderHeight).side.multiplyScalar(-sign);

const rotationalPress: Motion = {
  muscles: { main: ['shoulders', 'obliques'], helping: ['triceps', 'glutes', 'core'] },
  tempo: [1.4, 0.3, 1.7, 0.3],
  alternates: true,
  pose: (p) => {
    const turn = track(p, [0, 0], [0.8, 1]);
    const body: Body = {
      hips: v(-0.03 * turn, lerp(0.9, 0.905, turn), -0.03),
      lean: 2,
      roll: -42 * turn,
      twist: -26 * turn,
      legs: [
        pivot({ x: 0.19, z: 0.16, turn: lerp(8, -58, turn), heel: 34 * turn }),
        pivot({ x: -0.19, z: 0.16, turn: lerp(-8, -20, turn) }),
      ],
    };
    const up = track(p, [0.25, 0], [1, 1]);
    const hand = (sign: 1 | -1, amount: number): Arm => ({
      grip: atShoulder(body, sign, [
        lerp(0.06, 0.02, amount),
        lerp(0.06, 0.588, amount),
        lerp(0.13, 0.03, amount) + 0.06 * Math.sin(Math.PI * amount),
      ]),
      elbow: elbowOf(body, sign, [0.6, -1, lerp(0.6, 0.3, amount)]),
      palm: palmIn(body, sign),
    });
    return { ...body, arms: [hand(1, up), hand(-1, 0)] };
  },
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(1.02),
      [350, 7, 4.5],
      'Turn your whole body to one side and press the opposite dumbbell up.',
      'מסובבים את כל הגוף לצד אחד ודוחפים את המשקולת הנגדית למעלה.',
    ),
    view(
      'feet',
      at.feet,
      [10, 16, 2.4],
      'Lift the back heel and turn on the toes, to protect your knee.',
      'מרימים את העקב האחורי ומסתובבים על האצבעות, כדי לשמור על הברך.',
    ),
  ],
};

const uppercut: Motion = {
  muscles: { main: ['shoulders', 'core'], helping: ['biceps', 'obliques'] },
  tempo: [0.75, 0.1, 0.65, 0.15],
  alternates: true,
  pose: (p) => {
    const turn = track(p, [0.2, 0], [1, 1]);
    const body: Body = {
      hips: v(0, track(p, [0, 0.9], [0.35, 0.87], [1, 0.905]), -0.04),
      lean: 5,
      roll: -16 * turn,
      twist: -24 * turn,
      legs: [
        pivot({ x: 0.17, z: 0.17, turn: lerp(8, -22, turn), heel: 20 * turn }),
        pivot({ x: -0.17, z: 0.17, turn: -8 }),
      ],
    };
    const guard = (sign: 1 | -1) => ({
      out: lerp(-0.03, -0.1, sign === 1 ? track(p, [0.3, 0], [1, 1]) : 0),
      up: sign === 1 ? track(p, [0, 0.04], [0.38, -0.2], [1, 0.2]) : 0.04,
      ahead: sign === 1 ? track(p, [0, 0.24], [0.38, 0.27], [1, 0.42]) : 0.24,
    });
    const hand = (sign: 1 | -1): Arm => {
      const { out, up, ahead } = guard(sign);
      return {
        grip: atShoulder(body, sign, [out, up, ahead]),
        elbow: elbowOf(body, sign, [0.35, -1, -0.1]),
        palm: frameAt(body, BODY.shoulderHeight)
          .forward.negate()
          .addScaledVector(palmIn(body, sign), 0.5),
      };
    };
    return { ...body, arms: [hand(1), hand(-1)] };
  },
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.95),
      [38, 7, 4.1],
      'Drop one hand a little and punch up, with a small turn of the body.',
      'מורידים מעט יד אחת ומכים למעלה, עם סיבוב קטן של הגוף.',
    ),
    view(
      'hands',
      at.chest,
      [70, 8, 2.6],
      'The other hand stays by your chin. Use light weights.',
      'היד השנייה נשארת ליד הסנטר. משתמשים במשקל קל.',
    ),
  ],
};

// Wrists -----------------------------------------------------------------------------

const seated: Body = {
  hips: v(0, 0.555, 0),
  lean: 31,
  look: -12,
  legs: bothLegs({ ...stand({ x: 0.17, z: 0.4, toesOut: 6 }), knee: v(0.05, 1, 1) }),
};
const WRIST = v(0.165, 0.635, 0.5);
/** The left forearm rests on the thigh, and only the hand moves. */
const onThigh = (hand: Vector3, palm: Vector3): Pose => ({
  ...seated,
  arms: [
    {
      grip: WRIST.clone().addScaledVector(hand, BODY.grip),
      elbow: v(0.05, -1, -1),
      palm,
      fingers: hand,
    },
    { grip: v(-0.165, 0.645, 0.34), elbow: v(-0.9, 0.1, -0.8), palm: v(0, -1, 0) },
  ],
});
const wristBench = () => bench({ from: -0.95, to: 0.16, height: 0.44 });
const forearms: Motion['muscles'] = { main: ['forearms'], helping: [] };
const hingeAt = (angle: number) => {
  const a = degToRad(angle);
  return { hand: v(0, Math.sin(a), Math.cos(a)), up: v(0, Math.cos(a), -Math.sin(a)) };
};
const WRIST_CAMERA: [number, number, number] = [56, 14, 2.9];
const leftHand = ({ arms }: Skeleton) => arms[0].end.clone();

const wristCurl: Motion = {
  muscles: forearms,
  tempo: [1.1, 0.4, 1.6, 0.4],
  pose: (p) => {
    const { hand, up } = hingeAt(lerp(-42, 50, p));
    return onThigh(hand, up);
  },
  props: () => [dumbbells({ hands: [0] }), wristBench()],
  views: [
    view(
      'full',
      spot(0.62, 0.15),
      WRIST_CAMERA,
      'Palm up. Curl your hand towards you and lower it slowly.',
      'כף היד למעלה. מכופפים את כף היד אליכם ומורידים לאט.',
    ),
    view(
      'hands',
      leftHand,
      [78, 12, 1.4],
      'Your forearm stays on your thigh. Only the hand moves.',
      'האמה נשארת על הירך. רק כף היד זזה.',
    ),
  ],
};

const wristExtension: Motion = {
  muscles: forearms,
  tempo: [1.1, 0.4, 1.6, 0.4],
  pose: (p) => {
    const { hand, up } = hingeAt(lerp(-42, 42, p));
    return onThigh(hand, up.negate());
  },
  props: () => [dumbbells({ hands: [0] }), wristBench()],
  views: [
    view(
      'full',
      spot(0.62, 0.15),
      WRIST_CAMERA,
      'Palm down. Lift the back of your hand and lower it slowly.',
      'כף היד למטה. מרימים את גב כף היד ומורידים לאט.',
    ),
    view(
      'hands',
      leftHand,
      [78, 12, 1.4],
      'Use a light weight. Your forearm stays on your thigh.',
      'משתמשים במשקל קל. האמה נשארת על הירך.',
    ),
  ],
};

const wristRotation: Motion = {
  muscles: forearms,
  tempo: [1.6, 0.3, 1.6, 0.3],
  pose: (p) => {
    const a = degToRad(lerp(8, 172, p));
    return onThigh(v(0, 0, 1), v(-Math.sin(a), Math.cos(a), 0));
  },
  props: () => {
    /** Held at one end, so the weight is on the side of the thumb. */
    const part = (kind: 'steel' | 'rubber', radius: number, from: number, to: number) =>
      rods(kind, radius, ({ arms: [{ grip, hand, palm }] }) => {
        const thumb = palm.clone().cross(hand).normalize();
        const middle = grip.clone().addScaledVector(palm, 0.012);
        return [[middle.clone().addScaledVector(thumb, from), middle.addScaledVector(thumb, to)]];
      });
    return [part('steel', 0.014, -0.06, 0.19), part('rubber', 0.05, 0.15, 0.22), wristBench()];
  },
  views: [
    view(
      'full',
      spot(0.62, 0.15),
      [34, 16, 2.9],
      'Hold a light dumbbell by one end. Turn your palm up and down slowly.',
      'מחזיקים משקולת קלה בקצה אחד. מסובבים לאט את כף היד למעלה ולמטה.',
    ),
    view(
      'hands',
      leftHand,
      [18, 18, 1.5],
      'The turn comes from the forearm. The elbow stays in place.',
      'הסיבוב מגיע מהאמה. המרפק נשאר במקום.',
    ),
  ],
};

// Legs ---------------------------------------------------------------------------------

const lungeRotation: Motion = {
  muscles: { main: ['quads', 'glutes', 'obliques'], helping: ['hamstrings', 'core'] },
  tempo: [2.3, 0.3, 2, 0.4],
  alternates: true,
  pose: (p) => {
    const {
      hips,
      lean,
      look,
      legs: steps,
    } = legs['reverse-lunge'].pose(track(p, [0, 0], [0.62, 1]));
    return holding(
      { hips, lean, look, legs: steps, twist: -46 * track(p, [0.55, 0], [1, 1]) },
      0.34,
      [0.065, -0.02, 0.25],
      [0.5, -1, 0.1],
      [-0.6, 0.8, 0],
    );
  },
  props: () => [uprightDumbbell()],
  views: [
    view(
      'full',
      spot(0.83, -0.15),
      [36, 8, 3.9],
      'Step back into a lunge, turn towards your front leg, and come back.',
      'צועדים לאחור למכרע, מסתובבים לכיוון הרגל הקדמית וחוזרים.',
    ),
    view(
      'core',
      at.core,
      [12, 12, 2.8],
      'Only your chest turns. Knees and hips keep facing forward.',
      'רק החזה מסתובב. הברכיים והאגן ממשיכים לפנות קדימה.',
    ),
  ],
};

/** Stepping with the left foot back and to the side, and turning towards it. */
export const transverse = (p: number): Body => {
  const out = track(p, [0, 0], [0.72, 1]);
  const turn = lerp(0, 100, p);
  const hips = v(0.34 * p, lerp(STANDING, 0.6, p), lerp(-0.03, -0.27, p));
  const left = pivot({
    x: lerp(0.11, 0.86, out),
    z: lerp(0.16, -0.47, out),
    turn: lerp(6, 105, out),
  });
  left.ankle.y += 0.08 * Math.sin(Math.PI * out);
  left.knee = v(Math.sin(degToRad(turn)), 0.1 * p, Math.cos(degToRad(turn)));
  return {
    hips,
    lean: 4 * Math.sin(Math.PI * p),
    roll: turn,
    legs: [left, pivot({ x: -0.11, z: 0.16, turn: lerp(-6, 55, p), heel: 10 * p })],
  };
};
const transverseLunge: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['adductors', 'hamstrings', 'core'] },
  tempo: [1.7, 0.3, 1.5, 0.5],
  alternates: true,
  pose: (p) => ({
    ...transverse(p),
    arms: bothArms({ swing: lerp(2, -6, p), out: 9 + 15 * track(p, [0.1, 0], [0.6, 1]), bend: 6 }),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.8, -0.1),
      [20, 10, 4.5],
      'Step back and to the side, turn towards that leg, lunge, and push back up.',
      'צועדים לאחור ולצד, מסתובבים אל הרגל, יורדים למכרע ודוחפים חזרה.',
    ),
    view(
      'feet',
      at.feet,
      [0, 40, 3.2],
      'Foot and knee point the same way. The other foot turns with you.',
      'כף הרגל והברך פונות לאותו כיוון. כף הרגל השנייה מסתובבת איתכם.',
    ),
  ],
};

const squatRaise: Motion = {
  muscles: { main: ['quads', 'glutes', 'shoulders'], helping: ['core', 'upperBack'] },
  tempo: [1.8, 0.4, 2.1, 0.3],
  pose: (p) => {
    const body = squat(track(p, [0, 1], [0.8, 0]), { depth: 0.5, lean: 30, back: 0.28 });
    const { y, z } = frameAt(body, BODY.shoulderHeight).origin;
    const a = degToRad(lerp(8, 174, p));
    return grab(
      body,
      both(0.05, y - 0.575 * Math.cos(a), z + 0.575 * Math.sin(a)),
      v(1, -0.2, -0.4),
      v(-1, 0, 0),
    );
  },
  props: alongArms,
  views: [
    view(
      'full',
      spot(1),
      [52, 7, 4.7],
      'Rise from the squat and lift your straight arms above your head.',
      'עולים מהסקוואט ומרימים את הידיים הישרות אל מעל הראש.',
    ),
    view(
      'back',
      at.core,
      [92, 6, 3],
      "Keep your back straight and don't lean back at the top.",
      'הגב נשאר ישר, ולמעלה לא נשענים לאחור.',
      'straightBack',
    ),
  ],
};

const pistolSquat: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'core', 'calves'] },
  tempo: [2.2, 0.3, 1.8, 0.6],
  alternates: true,
  pose: (p) => {
    const hips = v(0.05 * p, lerp(0.925, 0.345, p), lerp(-0.03, -0.19, p));
    const lean = 40 * p;
    // The other leg rises fast enough to stay clear of the floor.
    const a = degToRad(2 + 93 * p ** 0.6);
    const front = v(0, Math.sin(a), Math.cos(a));
    const straight = v(0, -Math.cos(a), Math.sin(a)).multiplyScalar(0.841);
    return {
      hips,
      lean,
      look: 22 * p,
      arms: bothArms({
        swing: lerp(6, 90, track(p, [0, 0], [0.6, 1])) + lean,
        out: 4,
        bend: 6,
        palm: 120,
      }),
      legs: [
        step(hips, 1, stand({ x: 0.1, z: 0, toesOut: 5 })),
        {
          ankle: hips
            .clone()
            .add(v(-0.1, 0, 0))
            .add(straight),
          knee: front,
          toes: front.clone(),
        },
      ],
    };
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.78, 0.1),
      [58, 8, 3.9],
      'Stand on one leg and sit all the way down, with the other leg straight in front.',
      'עומדים על רגל אחת ויורדים עד הסוף, כשהרגל השנייה ישרה לפנים.',
    ),
    view(
      'feet',
      at.knees,
      [84, 8, 2.5],
      'The heel stays on the floor. Arms forward help you balance.',
      'העקב נשאר על הרצפה. ידיים לפנים עוזרות לשיווי המשקל.',
    ),
  ],
};

const sumoRotation: Motion = {
  muscles: { main: ['glutes', 'quads', 'adductors'], helping: ['calves', 'obliques', 'core'] },
  tempo: [1.5, 0.3, 1.7, 0.4],
  alternates: true,
  pose: (p) => {
    const turn = track(p, [0.15, 0], [1, 1]);
    const foot = (sign: 1 | -1) => ({ x: sign * 0.43, z: 0.13 });
    return holding(
      {
        hips: v(0.06 * turn, lerp(0.56, 0.85, track(p, [0, 0], [0.85, 1])), lerp(-0.12, -0.01, p)),
        lean: lerp(14, 2, p),
        roll: 70 * turn,
        twist: 10 * turn,
        legs: [
          pivot({ ...foot(1), turn: lerp(38, 72, turn) }),
          pivot({ ...foot(-1), turn: lerp(-38, 66, turn), heel: 42 * turn }),
        ],
      },
      0.36,
      [0.03, 0, 0.27],
      [0.8, -0.8, 0.1],
      [-1, 0, 0],
    );
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.78),
      [14, 8, 4.2],
      'Sit into a wide squat. As you rise, turn to one side on your back toes.',
      'יורדים לסקוואט רחב. בעלייה מסתובבים לצד אחד על אצבעות הרגל האחורית.',
    ),
    view(
      'knees',
      at.knees,
      [0, 10, 2.8],
      'At the bottom, knees open in the direction of your toes.',
      'למטה, הברכיים נפתחות בכיוון האצבעות.',
      'kneesOverToes',
    ),
  ],
};

export const dumbbellExercises = {
  'single-arm-dumbbell-bench-press': singleArmBenchPress,
  'dumbbell-pullover': pullover,
  'dumbbell-diagonal-raise': diagonalRaise,
  'rotational-overhead-press': rotationalPress,
  'dumbbell-uppercut': uppercut,
  'wrist-curl': wristCurl,
  'wrist-extension-curl': wristExtension,
  'wrist-rotation': wristRotation,
  'reverse-lunge-rotation': lungeRotation,
  'transverse-lunge': transverseLunge,
  'squat-to-overhead-raise': squatRaise,
  'pistol-squat': pistolSquat,
  'sumo-rotational-squat': sumoRotation,
} satisfies Record<string, Motion>;
