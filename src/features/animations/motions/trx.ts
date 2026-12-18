import type { Vector3 } from 'three';
import type { Motion } from '../motion';
import { ramp } from '../muscles';
import { mat, strapTop, suspension } from '../props';
import { BODY, bothLegs, type Arm, type Leg, type Pose } from '../skeleton';
import {
  at,
  both,
  degToRad,
  FORWARD,
  frameAt,
  grab,
  handsOnChest,
  handsOnHips,
  heelsUp,
  lerp,
  plank,
  spot,
  stand,
  STANDING,
  step,
  track,
  v,
  view,
  type Body,
} from './helpers';
import { armsOnFloor, bridge } from './legMachines';
import { squats } from './squats';

const DOWN = v(0, -1, 0);
const LEG = BODY.thigh + BODY.shin - 0.004;

/** The straps don't stretch: the nearest point to `wanted` at this distance from their top. */
const onStrap = (topZ: number, length: number, wanted: Vector3) => {
  const top = strapTop(topZ);
  return top.add(wanted.clone().sub(top).setLength(length));
};

// ---------------------------------------------------------------- Holding the handles

/** A place beside the body: outwards, towards the head and forwards from between the shoulders. */
type Place = [out: number, up: number, forward: number];

interface Lean {
  /** 1 leans forward with the straps behind, -1 leans back with the straps in front. */
  facing: 1 | -1;
  footZ: number;
  topZ: number;
  /** The angle between the body and the floor at the start. */
  rise: number;
  /** Where the left hand is at the start and at the end. */
  hands: [from: Place, to: Place];
  /** Where the left elbow points, from the body. */
  elbow: [from: Place, to: Place];
  /** Where the left palm faces, from the body. */
  palm: [from: Place, to: Place];
  /** Between the feet, from the middle. */
  stance?: number;
}

/** A straight body that leans on its feet, at some angle with the floor. */
function leaning({ facing, footZ, stance = 0.1 }: Lean, rise: number) {
  const a = degToRad(rise);
  const up = v(0, Math.sin(a), facing * Math.cos(a));
  const forward = v(0, -facing * Math.cos(a), Math.sin(a));
  const tilt = 90 - rise;
  // Leaning forward lifts the heels, and leaning far back the toes.
  const leg =
    facing === 1
      ? heelsUp(Math.max(0, tilt - 14), { x: stance, z: footZ })
      : {
          ankle: v(stance, BODY.ankleHeight, footZ),
          knee: FORWARD,
          toes: v(0, Math.max(0, tilt - 25) / 60, 1).normalize(),
        };
  const hips = leg.ankle
    .clone()
    .setX(0)
    .addScaledVector(up, Math.sqrt(LEG ** 2 - stance ** 2 / 9));
  const body: Body = { hips, lean: facing * tilt, legs: bothLegs(leg) };
  const shoulders = hips.clone().addScaledVector(up, BODY.shoulderHeight);
  const direction = ([out, u, f]: Place, side: 1 | -1) =>
    v(side * out, 0, 0)
      .addScaledVector(up, u)
      .addScaledVector(forward, f);
  return {
    body,
    direction,
    hand: (place: Place, side: 1 | -1) => direction(place, side).add(shoulders),
  };
}

const between = ([from, to]: [Place, Place], p: number) =>
  from.map((value, i) => lerp(value, to[i]!, p)) as Place;

/**
 * The hands move beside the body, and the body leans just as far as the length
 * of the straps lets it.
 */
function onHandles(lean: Lean, p: number, hands: 'both' | 'left' = 'both'): Pose {
  const top = strapTop(lean.topZ);
  const length = leaning(lean, lean.rise).hand(lean.hands[0], 1).distanceTo(top);
  const place = between(lean.hands, p);
  // The more upright, the closer the hands are to the top of the straps.
  let [low, high] = [20, 89];
  for (let i = 0; i < 24; i++) {
    const rise = (low + high) / 2;
    if (leaning(lean, rise).hand(place, 1).distanceTo(top) > length) low = rise;
    else high = rise;
  }
  const { body, direction, hand } = leaning(lean, low);
  const sides = (value: [Place, Place]): [Vector3, Vector3] => [
    direction(between(value, p), 1),
    direction(between(value, p), -1),
  ];
  const pose = grab(body, [hand(place, 1), hand(place, -1)], sides(lean.elbow), sides(lean.palm));
  return hands === 'both' ? pose : { ...pose, arms: [pose.arms[0], handsOnHips(body).arms[1]] };
}

const PRESS: Lean = {
  facing: 1,
  footZ: -0.5,
  topZ: -0.85,
  rise: 64,
  hands: [
    [0.2, -0.06, 0.58],
    [0.31, -0.1, 0.1],
  ],
  elbow: [
    [1, -0.4, -0.6],
    [1, -0.4, -0.9],
  ],
  palm: [
    [0, -1, 0],
    [0, -1, 0],
  ],
};
const straightFromTheSide = (en: string, he: string, z = 0) =>
  view('back', spot(0.95, z), [90, 5, 4.9], en, he, 'straightBody');

const chestPress: Motion = {
  muscles: { main: ['chest'], helping: ['triceps', 'shoulders', 'core'] },
  tempo: [1.9, 0.2, 1.4, 0.5],
  pose: (p) => onHandles(PRESS, p),
  props: () => suspension({ z: PRESS.topZ }),
  views: [
    view(
      'full',
      spot(1, -0.05),
      [48, 8, 5.2],
      'Lean forward on the handles. Lower your chest between your hands and push back.',
      'נשענים קדימה על הידיות. מורידים את החזה בין הידיים ודוחפים חזרה.',
    ),
    straightFromTheSide(
      'One straight line from head to heels. The closer your feet are to the straps, the harder it is.',
      'קו ישר מהראש עד העקבים. ככל שהרגליים קרובות יותר לנקודת התלייה, קשה יותר.',
    ),
    view(
      'elbows',
      at.chest,
      [20, 24, 2.6],
      'Elbows at about 45 degrees to your body.',
      'המרפקים בזווית של כ־45 מעלות לגוף.',
    ),
  ],
};

const singleArmChestPress: Motion = {
  muscles: { main: ['chest', 'core'], helping: ['triceps', 'shoulders', 'obliques'] },
  tempo: [2, 0.2, 1.6, 0.5],
  pose: (p) => onHandles({ ...PRESS, rise: 69, stance: 0.2 }, p, 'left'),
  props: () => suspension({ z: PRESS.topZ, holds: 'oneHand' }),
  views: [
    view(
      'full',
      spot(1, -0.05),
      [48, 8, 5.2],
      'Press with one arm, with your feet apart. Switch arms after the set.',
      'לוחצים ביד אחת, ברגליים מפוסקות. מחליפים יד אחרי הסט.',
    ),
    view(
      'chest',
      at.chest,
      [10, 14, 2.8],
      "Shoulders stay level. Don't let your body turn.",
      'הכתפיים נשארות ישרות. לא נותנים לגוף להסתובב.',
    ),
  ],
};

const ROW: Lean = {
  facing: -1,
  footZ: 0.5,
  topZ: 0.75,
  rise: 43,
  hands: [
    [0.15, -0.07, 0.59],
    [0.22, -0.2, 0.1],
  ],
  elbow: [
    [0.3, -1, -0.3],
    [0.25, -0.3, -1],
  ],
  palm: [
    [-1, 0, 0],
    [-1, 0, 0],
  ],
};
const row: Motion = {
  muscles: { main: ['upperBack', 'lats'], helping: ['biceps', 'core', 'forearms'] },
  tempo: [1.4, 0.4, 1.9, 0.4],
  pose: (p) => onHandles(ROW, p),
  props: () => suspension({ z: ROW.topZ }),
  views: [
    view(
      'full',
      spot(1, 0.1),
      [118, 8, 5.2],
      'Lean back with straight arms. Pull your chest to the handles and go back slowly.',
      'נשענים לאחור בידיים ישרות. מושכים את החזה אל הידיות וחוזרים לאט.',
    ),
    straightFromTheSide(
      "Body straight like a plank. Don't let your hips drop.",
      'הגוף ישר כמו בפלאנק. לא נותנים לאגן לצנוח.',
    ),
    view(
      'shoulders',
      at.chest,
      [155, 16, 2.7],
      'Bring your shoulder blades together at the end.',
      'מקרבים את השכמות בסוף המשיכה.',
    ),
  ],
};

const singleArmRow: Motion = {
  muscles: { main: ['upperBack', 'lats'], helping: ['biceps', 'core', 'obliques', 'forearms'] },
  tempo: [1.5, 0.4, 2, 0.4],
  pose: (p) => onHandles({ ...ROW, rise: 44, stance: 0.18 }, p, 'left'),
  props: () => suspension({ z: ROW.topZ, holds: 'oneHand' }),
  views: [
    view(
      'full',
      spot(1, 0.1),
      [118, 8, 5.2],
      'Pull yourself up with one arm. Switch arms after the set.',
      'מושכים את הגוף למעלה ביד אחת. מחליפים יד אחרי הסט.',
    ),
    view(
      'shoulders',
      at.chest,
      [160, 14, 2.8],
      "Shoulders stay level. Don't let your body turn.",
      'הכתפיים נשארות ישרות. לא נותנים לגוף להסתובב.',
    ),
  ],
};

const CURL: Lean = {
  ...ROW,
  rise: 50,
  hands: [
    [0.15, -0.04, 0.59],
    [0.15, 0.2, 0.17],
  ],
  elbow: [
    [0.15, -1, 0.3],
    [0.1, -0.6, 0.8],
  ],
  palm: [
    [0, 1, 0],
    [0, 0.2, -1],
  ],
};
const bicepsCurl: Motion = {
  muscles: { main: ['biceps'], helping: ['forearms', 'upperBack', 'core'] },
  tempo: [1.5, 0.3, 1.9, 0.4],
  pose: (p) => onHandles(CURL, p),
  props: () => suspension({ z: CURL.topZ }),
  views: [
    view(
      'full',
      spot(1, 0.1),
      [112, 8, 5.2],
      'Lean back with palms up. Bend your elbows and pull your body to your hands.',
      'נשענים לאחור עם כפות ידיים למעלה. מכופפים מרפקים ומושכים את הגוף אל הידיים.',
    ),
    view(
      'elbows',
      at.elbows,
      [95, 8, 2.6],
      "Elbows stay at shoulder height. Don't let them drop.",
      'המרפקים נשארים בגובה הכתפיים ולא יורדים.',
    ),
  ],
};

const TRICEPS: Lean = {
  facing: 1,
  footZ: -0.4,
  topZ: -0.8,
  rise: 66,
  hands: [
    [0.15, 0.4, 0.42],
    [0.15, 0.36, 0.1],
  ],
  elbow: [
    [0.15, 0.3, 1],
    [0.15, 0.3, 1],
  ],
  palm: [
    [0, -1, 0.6],
    [0, 0.6, 1],
  ],
};
const tricepsExtension: Motion = {
  muscles: { main: ['triceps'], helping: ['core', 'shoulders'] },
  tempo: [1.8, 0.2, 1.5, 0.5],
  pose: (p) => onHandles(TRICEPS, p),
  props: () => suspension({ z: TRICEPS.topZ }),
  views: [
    view(
      'full',
      spot(1, 0),
      [62, 8, 5.2],
      'Arms in front of your head. Bend your elbows, lean forward, then straighten them.',
      'הידיים לפני הראש. מכופפים מרפקים ונוטים קדימה, ואז מיישרים אותם.',
    ),
    view(
      'elbows',
      at.elbows,
      [80, 10, 2.7],
      "Only your elbows move. Don't let them open to the sides.",
      'רק המרפקים זזים. לא נותנים להם להיפתח לצדדים.',
    ),
    straightFromTheSide(
      'Tighten your belly, so your lower back does not arch.',
      'אוספים את הבטן כדי שהגב התחתון לא יתקמר.',
    ),
  ],
};

const ROLLOUT: Lean = {
  facing: 1,
  footZ: -0.4,
  topZ: -0.65,
  rise: 76,
  hands: [
    [0.2, -0.04, 0.58],
    [0.2, 0.55, 0.16],
  ],
  elbow: [
    [0.5, -1, 0],
    [1, 0, -0.5],
  ],
  palm: [
    [0, -1, 0],
    [0, 0, 1],
  ],
};
const rollout: Motion = {
  muscles: { main: ['core'], helping: ['lats', 'shoulders', 'obliques'] },
  tempo: [2.2, 0.4, 1.8, 0.4],
  pose: (p) => {
    // The arms swing up as straight arms.
    const a = degToRad(lerp(-4, 74, p));
    const place: Place = [0.2, 0.58 * Math.sin(a), 0.58 * Math.cos(a)];
    return onHandles({ ...ROLLOUT, hands: [ROLLOUT.hands[0], place] }, p && 1);
  },
  props: () => suspension({ z: ROLLOUT.topZ }),
  views: [
    view(
      'full',
      spot(1, 0.1),
      [58, 8, 5.2],
      'Lean forward with straight arms and raise them overhead. Come back with your belly.',
      'נשענים קדימה בידיים ישרות ומרימים אותן מעל הראש. חוזרים בכוח הבטן.',
    ),
    straightFromTheSide(
      "Body straight. Go only as far as your back doesn't arch.",
      'הגוף ישר. מתקדמים רק עד שהגב עומד להתקמר.',
      0.1,
    ),
  ],
};

// ---------------------------------------------------------------- Handles for support

const SUPPORT = 0.8;
/** Both hands on the handles, with straps of a fixed length. Given for where the hands would like to be. */
function supported(body: Body, length: number, hands: [Vector3, Vector3], elbow: Vector3): Pose {
  const [left, right] = hands.map((hand) => onStrap(SUPPORT, length, hand)) as [Vector3, Vector3];
  return grab(body, [left, right], elbow, v(-1, 0, 0));
}
/** Arms that point to the straps when low, and up in a wide V when standing. `p` is how low. */
function raisedHands(body: Body, p: number): [Vector3, Vector3] {
  const { origin } = frameAt(body, BODY.shoulderHeight);
  const low = strapTop(SUPPORT).sub(origin).setLength(0.57);
  return both(0, 0, 0).map((_, i) =>
    origin
      .clone()
      .add(v(i === 0 ? 1 : -1, 0, 0).multiplyScalar(lerp(0.34, 0.16, p)))
      .add(v(0, 0.5, 0.2).lerp(low, p)),
  ) as [Vector3, Vector3];
}

const crossoverLunge: Motion = {
  muscles: { main: ['glutes', 'quads'], helping: ['adductors', 'hamstrings', 'shoulders', 'core'] },
  tempo: [1.6, 0.3, 1.4, 0.5],
  alternates: true,
  pose: (p) => {
    const hips = v(0.02 * p, lerp(STANDING, 0.54, p), lerp(-0.28, -0.4, p));
    const body: Body = {
      hips,
      lean: 12 * p,
      legs: [
        // The left foot goes back and across, behind the right one.
        step(hips, 1, {
          ankle: v(
            lerp(0.1, -0.36, p),
            lerp(BODY.ankleHeight, 0.195, p) + 0.07 * Math.sin(Math.PI * p),
            lerp(-0.25, -0.86, p),
          ),
          knee: v(0.1 * p, -0.9 * p, 1 - 0.6 * p),
          toes: v(0.15 * p, -0.85 * p, lerp(1, 0.55, p)),
        }),
        step(hips, -1, { ankle: v(-0.1, BODY.ankleHeight, -0.25), knee: v(-0.05, 0, 1) }),
      ],
    };
    return supported(body, 0.95, raisedHands(body, p), v(0.6, -1, 0));
  },
  props: () => suspension({ z: SUPPORT }),
  views: [
    view(
      'full',
      spot(1, 0),
      [140, 8, 5.2],
      'Step back and across behind the other leg. Come up and raise your arms.',
      'צועדים לאחור ובאלכסון מאחורי הרגל השנייה. עולים ומרימים ידיים.',
    ),
    view(
      'knees',
      at.knees,
      [60, 8, 2.8],
      'The front knee stays above the foot and the heel stays down.',
      'הברך הקדמית נשארת מעל כף הרגל והעקב על הרצפה.',
    ),
  ],
};

const sideLunge: Motion = {
  muscles: { main: ['quads', 'glutes', 'adductors'], helping: ['hamstrings', 'shoulders', 'core'] },
  tempo: [1.6, 0.3, 1.4, 0.5],
  alternates: true,
  pose: (p) => {
    const { hips, lean, legs } = squats['lateral-lunge'].pose(p);
    const back = v(0, 0, -0.28);
    const body: Body = {
      hips: hips.clone().add(back),
      lean: lean * 0.8,
      legs: legs.map((leg) =>
        'ankle' in leg ? { ...leg, ankle: leg.ankle.clone().add(back) } : leg,
      ) as [Leg, Leg],
    };
    return supported(body, 1.02, raisedHands(body, p), v(0.6, -1, 0));
  },
  props: () => suspension({ z: SUPPORT }),
  views: [
    view(
      'full',
      spot(1, 0),
      [152, 8, 5.2],
      'Step wide to the side and sit back. Come up and raise your arms overhead.',
      'צועדים רחב לצד ויושבים לאחור. עולים ומרימים ידיים מעל הראש.',
    ),
    view(
      'knees',
      ({ legs }) => legs[0].joint.clone(),
      [20, 8, 2.8],
      'The bent knee goes in the direction of the toes. Use your arms only a little.',
      'הברך הכפופה בכיוון האצבעות. נעזרים בידיים רק מעט.',
    ),
  ],
};

const golfSwing: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['shoulders', 'glutes'] },
  tempo: [1.9, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const p = ramp(t, 0.05, 0.95);
    const turn = lerp(1, -1, p);
    const low = 1 - turn ** 2;
    const body: Body = {
      hips: v(0.05 * turn, lerp(0.87, 0.82, low), lerp(-0.22, -0.3, low)),
      lean: lerp(12, 26, low),
      look: 8,
      twist: 48 * turn,
      legs: bothLegs({ ...stand({ x: 0.27, z: -0.18, toesOut: 14 }), knee: v(0.3, 0, 1) }),
    };
    const { origin } = frameAt(body, BODY.shoulderHeight);
    const a = degToRad(62 * turn);
    const hands = origin
      .clone()
      .add(v(0.56 * Math.sin(a), lerp(0.12, -0.2, low), 0.52 * Math.cos(a)));
    const length = 1.2;
    return supported(
      body,
      length,
      [hands.clone().add(v(0.05, 0, 0)), hands.clone().add(v(-0.05, 0, 0))],
      v(0.4, -1, 0),
    );
  },
  props: () => suspension({ z: SUPPORT }),
  views: [
    view(
      'full',
      spot(1, 0.1),
      [150, 10, 5.2],
      'Swing both straight arms to one side, then through the middle to the other.',
      'מניפים את שתי הידיים הישרות לצד אחד, ודרך האמצע לצד השני.',
    ),
    view(
      'core',
      at.core,
      [25, 12, 3],
      'Turn your whole chest. Your hips stay almost still.',
      'מסובבים את כל החזה. האגן כמעט לא זז.',
    ),
  ],
};

// ---------------------------------------------------------------- Feet in the straps

/** The bar stands a little towards the body from the feet. */
const FEET = { z: -0.7, length: 1.64 };
const TOES_BACK = v(0, -0.55, -0.85);
/** A foot that hangs in its loop, with its ankle at this place along the floor. */
const hanging = (z: number, knee: Vector3, toes = TOES_BACK): Leg => ({
  ankle: onStrap(FEET.z, FEET.length, v(0.07, 0.4, z)),
  knee,
  toes,
});
const palmsDown = { palm: DOWN, fingers: FORWARD };
const floorHands = (x: number, elbow: Vector3): [Arm, Arm] => [
  { grip: v(x, 0.032, 0.5), elbow, ...palmsDown },
  { grip: v(-x, 0.032, 0.5), elbow: v(-elbow.x, elbow.y, elbow.z), ...palmsDown },
];

/** Feet in the straps, hands on the floor. `p` is how low the chest is. */
function suspendedPushUp(p: number): Pose {
  const leg = hanging(-0.82, v(0, -1, 0));
  const { y, z } = (leg as { ankle: Vector3 }).ankle;
  const { hips, lean } = plank(lerp(6.9, -8.5, p), z, y);
  return { hips, lean, look: 10, arms: floorHands(0.25, v(0.75, 0.35, -1)), legs: bothLegs(leg) };
}
/** From the plank with straight arms to the knees under the belly. */
function tuck(p: number): Pose {
  const start = suspendedPushUp(0);
  return {
    hips: start.hips.clone().lerp(v(0, 0.8, 0.12), p),
    lean: lerp(start.lean, 122, p),
    look: lerp(10, 0, p),
    arms: start.arms,
    legs: bothLegs(hanging(lerp(-0.82, -0.2, p), v(0, lerp(-1, -0.5, p), p))),
  };
}
const feetStraps = () => [
  ...suspension({ z: FEET.z, holds: 'feet' }),
  mat({ from: -0.35, to: 0.95 }),
];
const onFloor = (en: string, he: string) => view('full', spot(0.72, -0.08), [58, 10, 4.9], en, he);

const trxPushUp: Motion = {
  muscles: { main: ['chest', 'triceps'], helping: ['shoulders', 'core'] },
  tempo: [1.8, 0.2, 1.3, 0.5],
  pose: suspendedPushUp,
  props: feetStraps,
  views: [
    onFloor(
      'Feet in the straps. Lower your chest close to the floor and push up.',
      'כפות הרגליים ברצועות. מורידים את החזה קרוב לרצפה ודוחפים למעלה.',
    ),
    view(
      'back',
      spot(0.4, -0.1),
      [90, 4, 3.9],
      "One straight line. Tighten your belly, so your hips don't sag.",
      'קו ישר אחד. אוספים את הבטן כדי שהאגן לא יצנח.',
      'straightBody',
    ),
  ],
};

const kneeTuck: Motion = {
  muscles: { main: ['core'], helping: ['shoulders', 'quads', 'obliques'] },
  tempo: [1.4, 0.4, 1.7, 0.5],
  pose: tuck,
  props: feetStraps,
  views: [
    onFloor(
      'From a plank, pull both knees to your chest and go back slowly.',
      'מתנוחת פלאנק מושכים את שתי הברכיים לחזה וחוזרים לאט.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 2.9],
      'Lift your hips a little when your knees come in.',
      'מרימים מעט את האגן כשהברכיים מתקרבות.',
    ),
  ],
};

const pike: Motion = {
  muscles: { main: ['core'], helping: ['shoulders', 'hamstrings', 'quads'] },
  tempo: [1.8, 0.4, 2, 0.5],
  pose: (p) => {
    const start = suspendedPushUp(0);
    // The arms stay straight above the hands while the hips go up.
    const lean = lerp(start.lean, 151, p);
    const a = degToRad(lean);
    const shoulder = frameAt(start, BODY.shoulderHeight).origin.add(v(0, 0, 0.02 * p));
    const hips = shoulder.sub(v(0, Math.cos(a), Math.sin(a)).multiplyScalar(BODY.shoulderHeight));
    // The straight legs decide how far the straps swing.
    let [far, near] = [-1.2, 0.2];
    for (let i = 0; i < 24; i++) {
      const z = (far + near) / 2;
      const { ankle } = hanging(z, DOWN) as { ankle: Vector3 };
      if (ankle.distanceTo(hips.clone().setX(BODY.hipWidth)) > LEG - 0.002) far = z;
      else near = z;
    }
    return {
      hips,
      lean,
      look: lerp(10, -6, p),
      arms: start.arms,
      legs: bothLegs(hanging(near, v(0, -1, 0.4 * p))),
    };
  },
  props: feetStraps,
  views: [
    view(
      'full',
      spot(0.8, -0.08),
      [62, 10, 5],
      'Lift your hips high with straight legs, then go back to the plank.',
      'מרימים את האגן גבוה ברגליים ישרות וחוזרים לפלאנק.',
    ),
    view(
      'hips',
      at.hips,
      [90, 6, 3.4],
      'Pull with your belly. Arms and legs stay straight.',
      'מושכים בכוח הבטן. הידיים והרגליים נשארות ישרות.',
    ),
  ],
};

const atomicPushUp: Motion = {
  muscles: { main: ['chest', 'core'], helping: ['triceps', 'shoulders', 'quads'] },
  tempo: [5, 0, 0, 0],
  isCycle: true,
  pose: (t) =>
    t < 0.48
      ? suspendedPushUp(track(t, [0.02, 0], [0.24, 1], [0.27, 1], [0.46, 0]))
      : tuck(track(t, [0.5, 0], [0.7, 1], [0.75, 1], [0.97, 0])),
  props: feetStraps,
  views: [
    onFloor(
      'Do one push-up, then pull your knees to your chest. That is one repetition.',
      'עושים שכיבת סמיכה, ואז מושכים את הברכיים לחזה. זו חזרה אחת.',
    ),
    view(
      'core',
      spot(0.45, -0.05),
      [90, 5, 3.9],
      'Come back to a straight plank before each push-up.',
      'חוזרים לפלאנק ישר לפני כל שכיבת סמיכה.',
    ),
  ],
};

const suspendedLunge: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'adductors', 'core'] },
  tempo: [1.8, 0.3, 1.5, 0.5],
  pose: (p) => {
    const hips = v(0, lerp(0.9, 0.53, p), lerp(0.16, 0.04, p));
    return handsOnChest({
      hips,
      lean: lerp(4, 16, p),
      look: 6 * p,
      legs: [
        step(hips, 1, {
          ankle: onStrap(-0.55, 1.6, v(0.09, 0.45, lerp(-0.3, -0.72, p))),
          knee: v(0, -1, lerp(1, 0.25, p)),
          toes: v(0, lerp(-0.8, -0.45, p), -0.8),
        }),
        step(hips, -1, { ankle: v(-0.1, BODY.ankleHeight, 0.18), knee: v(-0.05, 0, 1) }),
      ],
    });
  },
  props: () => suspension({ z: -0.55, holds: 'oneFoot' }),
  views: [
    view(
      'full',
      spot(1, -0.05),
      [58, 8, 5.2],
      'One foot in the strap behind you. Lower on the front leg and push up. Switch legs after the set.',
      'כף רגל אחת ברצועה מאחור. יורדים על הרגל הקדמית ועולים. מחליפים רגל אחרי הסט.',
    ),
    view(
      'knees',
      at.knees,
      [84, 6, 2.9],
      'The back leg moves backwards. The front heel stays down.',
      'הרגל האחורית נשלחת לאחור. העקב הקדמי נשאר על הרצפה.',
    ),
  ],
};

/** On the back, with the heels in the straps at this place along the floor. */
const HEELS = { z: 0.55, length: 1.6 };
function heelsHanging(z: number, knee: Vector3, toes: Vector3) {
  return bothLegs({ ankle: onStrap(HEELS.z, HEELS.length, v(0.09, 0.45, z)), knee, toes });
}
const heelStraps = () => [
  ...suspension({ z: HEELS.z, holds: 'heels' }),
  mat({ from: -0.98, to: 0.3 }),
];

const hamstringCurl: Motion = {
  muscles: { main: ['hamstrings', 'glutes'], helping: ['core', 'calves'] },
  tempo: [1.5, 0.3, 1.9, 0.5],
  pose: (p) => ({
    ...bridge(lerp(19, 30, p)),
    arms: armsOnFloor,
    legs: heelsHanging(lerp(0.74, 0.24, p), v(0.03, 1, 0.1), v(0, 1, lerp(0.25, 0.5, p))),
  }),
  props: heelStraps,
  views: [
    view(
      'full',
      spot(0.75, 0),
      [116, 12, 5],
      'Lift your hips, then pull your heels towards you and straighten slowly.',
      'מרימים את האגן, מושכים את העקבים אליכם ומיישרים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [88, 8, 2.8],
      "Hips stay up the whole time. Don't let them drop.",
      'האגן נשאר למעלה כל הזמן ולא יורד.',
    ),
  ],
};

const hipPress: Motion = {
  muscles: { main: ['glutes'], helping: ['hamstrings', 'core'] },
  tempo: [1.4, 0.8, 1.7, 0.5],
  pose: (p) => ({
    ...bridge(lerp(0.5, 20, p)),
    arms: armsOnFloor,
    legs: heelsHanging(lerp(0.62, 0.72, p), v(0.03, 1, 0.1), v(0, 1, 0.25)),
  }),
  props: heelStraps,
  views: [
    view(
      'full',
      spot(0.75, 0),
      [116, 12, 5],
      'Press your heels down and lift your hips until your body is straight. Lower slowly.',
      'לוחצים עם העקבים ומרימים את האגן עד קו ישר. יורדים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [88, 8, 2.8],
      "Squeeze your glutes at the top. Don't arch your lower back.",
      'מכווצים את הישבן למעלה, בלי להקשית את הגב התחתון.',
    ),
  ],
};

export const trx = {
  'trx-chest-press': chestPress,
  'trx-single-arm-chest-press': singleArmChestPress,
  'trx-push-up': trxPushUp,
  'trx-row': row,
  'trx-single-arm-row': singleArmRow,
  'trx-biceps-curl': bicepsCurl,
  'trx-triceps-extension': tricepsExtension,
  'trx-crossover-lunge': crossoverLunge,
  'trx-side-lunge': sideLunge,
  'trx-hamstring-curl': hamstringCurl,
  'trx-suspended-lunge': suspendedLunge,
  'trx-hip-press': hipPress,
  'trx-rollout': rollout,
  'trx-golf-swing': golfSwing,
  'trx-knee-tuck': kneeTuck,
  'trx-pike': pike,
  'trx-atomic-push-up': atomicPushUp,
} satisfies Record<string, Motion>;
