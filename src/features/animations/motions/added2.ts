import type { Vector3 } from 'three';
import type { Motion } from '../motion';
import { ramp } from '../muscles';
import {
  battleRopes,
  bosu,
  box,
  dumbbells,
  floorMarks,
  inBothHands,
  inHand,
  kettlebell,
  mat,
  onBosu,
  BOSU_HEIGHT,
} from '../props';
import { BODY, bothArms, bothLegs, mirrorPose, type Arm, type Leg, type Pose } from '../skeleton';
import { gait } from './gait';
import {
  at,
  both,
  degToRad,
  FORWARD,
  frameAt,
  grab,
  handsOnHips,
  heelsUp,
  holding,
  lerp,
  LYING,
  REACH,
  spot,
  stand,
  STANDING,
  step,
  track,
  v,
  view,
  type Body,
} from './helpers';
import { legs as legMotions } from './legs';
import { squat, squats } from './squats';

const ANKLE = BODY.ankleHeight;
const DOWN = v(0, -1, 0);
const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };
const relaxed = (out = 8): Arm => ({ swing: 0, out, bend: 10, palm: 90 });

/** The shoulder joint, left (1) or right (-1). */
function shoulderOf(body: Body, side: 1 | -1): Vector3 {
  const { origin, side: across, up } = frameAt(body, BODY.shoulderHeight);
  return origin
    .clone()
    .addScaledVector(across, side * BODY.shoulderWidth)
    .addScaledVector(up, body.shrug ?? 0);
}
/** A straight arm, right above the shoulder. */
const overhead = (body: Body, side: 1 | -1) =>
  shoulderOf(body, side).add(v(side * 0.02, REACH - 0.03, -0.02));

/** From the front of the shoulder (0) to straight above it (1). */
function pressArm(body: Body, side: 1 | -1, k: number): Arm {
  const shoulder = shoulderOf(body, side);
  const rack = shoulder.clone().add(v(side * 0.02, -0.03, 0.19));
  return {
    grip: rack.lerp(overhead(body, side), k),
    elbow: v(side * lerp(0.2, 0.6, k), -1, lerp(0.5, 0, k)),
    palm: v(-side * (1 - k), 0, k).normalize(),
  };
}

/** Raises a whole pose, for standing on something. */
function raised(pose: Pose, height: number): Pose {
  const up = (point: Vector3) => point.clone().setY(point.y + height);
  return {
    ...pose,
    hips: up(pose.hips),
    arms: pose.arms.map((arm) => ('grip' in arm ? { ...arm, grip: up(arm.grip) } : arm)) as [
      Arm,
      Arm,
    ],
    legs: pose.legs.map((leg) => ('ankle' in leg ? { ...leg, ankle: up(leg.ankle) } : leg)) as [
      Leg,
      Leg,
    ],
  };
}

// ---------------------------------------------------------------- Kettlebells

const pressViews = (en: string, he: string) =>
  [
    view('full', spot(1.15), [35, 4, 4.4], en, he),
    view(
      'hands',
      at.hands,
      [40, 6, 2.2],
      'Keep your wrist straight, in line with your forearm.',
      'שורש כף היד ישר, בקו אחד עם האמה.',
    ),
    view(
      'back',
      at.core,
      [94, 4, 2.9],
      "Tighten belly and glutes. Don't lean back.",
      'מכווצים בטן וישבן. לא נשענים לאחור.',
      'straightBack',
    ),
  ] as const;

const bottomUpPress: Motion = {
  muscles: { main: ['shoulders'], helping: ['forearms', 'triceps', 'core'] },
  tempo: [2, 0.4, 2, 0.6],
  pose: (p) => ({ ...standing, arms: [pressArm(standing, 1, p), handsOnHips(standing).arms[1]] }),
  props: () => [kettlebell(inHand(0, 'hang'))],
  views: pressViews(
    'Hold the kettlebell bottom up and press it slowly overhead. Switch arms after the set.',
    'מחזיקים את הקטלבל כשהתחתית למעלה ודוחפים לאט מעל הראש. מחליפים יד אחרי הסט.',
  ),
};

const kettlebellPress: Motion = {
  muscles: { main: ['shoulders'], helping: ['triceps', 'upperBack', 'core'] },
  tempo: [1.5, 0.3, 1.9, 0.5],
  pose: (p) => ({ ...standing, arms: [pressArm(standing, 1, p), relaxed(10)] }),
  props: () => [kettlebell(inHand(0, 'rack'))],
  views: pressViews(
    'The kettlebell rests on your forearm. Press it overhead and lower it with control.',
    'הקטלבל מונח על האמה. דוחפים מעל הראש ומורידים בשליטה.',
  ),
};

const doublePushPress: Motion = {
  muscles: { main: ['shoulders', 'quads'], helping: ['triceps', 'glutes', 'core'] },
  tempo: [1.4, 0.4, 1.8, 0.5],
  pose: (p) => {
    const heel = track(p, [0.28, 0], [0.4, 16], [0.55, 0]);
    const body: Body = {
      hips: v(
        0,
        track(p, [0, STANDING], [0.2, STANDING - 0.09], [0.4, STANDING + 0.02], [0.6, STANDING]),
        -0.03,
      ),
      lean: 0,
      legs: bothLegs({ ...heelsUp(heel, { x: 0.13 }), knee: v(0.25, 0, 1) }),
    };
    const k = track(p, [0.3, 0], [0.85, 1]);
    return { ...body, arms: [pressArm(body, 1, k), pressArm(body, -1, k)] };
  },
  props: () => [kettlebell(inHand(0, 'rack')), kettlebell(inHand(1, 'rack'))],
  views: [
    view(
      'full',
      spot(1.1),
      [38, 5, 4.5],
      'Bend your knees a little, then push with your legs and press both kettlebells overhead.',
      'מכופפים מעט את הברכיים, דוחפים עם הרגליים וממשיכים לדחוף את הקטלבלים מעל הראש.',
    ),
    view(
      'knees',
      at.knees,
      [30, 6, 2.6],
      'A short, quick dip. The heels stay down until you push.',
      'ירידה קצרה ומהירה. העקבים על הרצפה עד הדחיפה.',
    ),
  ],
};

const halo: Motion = {
  muscles: { main: ['shoulders'], helping: ['core', 'upperBack', 'triceps'] },
  tempo: [3.2, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const a = 2 * Math.PI * t;
    const middle = v(0.21 * Math.sin(a), 1.42 - 0.12 * Math.cos(a), 0.03 + 0.2 * Math.cos(a));
    const up = (1 - Math.cos(a)) / 2;
    return grab(
      standing,
      [middle.clone().add(v(0.055, 0, 0)), middle.clone().add(v(-0.055, 0, 0))],
      v(1, lerp(-1, 0.4, up), 0.2),
      v(-1, 0, 0),
    );
  },
  props: () => [kettlebell(inBothHands('hang'))],
  views: [
    view(
      'full',
      spot(1.25),
      [30, 8, 3.8],
      'Hold the kettlebell upside down and circle it close around your head. Change direction.',
      'מחזיקים את הקטלבל הפוך ומסובבים אותו במעגל צמוד סביב הראש. מחליפים כיוון.',
    ),
    view(
      'core',
      at.core,
      [90, 5, 2.8],
      'Keep your belly tight, so your back does not arch.',
      'הבטן אסופה, כדי שהגב לא יתקמר.',
      'straightBack',
    ),
  ],
};

const CARRY = {
  speed: 0.5,
  front: 0.27,
  stance: 1.16,
  lift: 0.05,
  lean: 2,
  arms: { swing: 0, bend: 5 },
  hips: (t: number) => 0.878 + 0.038 * Math.sin(Math.PI * t),
};
/** Two steps, left then right, so that the arms can stay as they are. */
function walking(t: number): Body {
  return t < 0.5 ? gait(2 * t, CARRY) : mirrorPose(gait(2 * t - 1, CARRY));
}
const walkingFloor = () => floorMarks(CARRY.speed / 2, (t) => -CARRY.speed * 2 * t);

const waitersCarry: Motion = {
  muscles: { main: ['shoulders', 'core'], helping: ['upperBack', 'obliques', 'glutes'] },
  tempo: [1.44, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const body = walking(t);
    return {
      ...body,
      arms: [
        { grip: overhead(body, 1), elbow: v(0.6, 0, 0), palm: FORWARD },
        { swing: 8 * Math.cos(2 * Math.PI * t), out: 8, bend: 12, palm: 90 },
      ],
    };
  },
  props: () => [kettlebell(inHand(0, 'rack')), walkingFloor()],
  views: [
    view(
      'full',
      spot(1.1),
      [40, 6, 4.4],
      'Hold the kettlebell overhead with a straight arm and walk slowly. Switch arms.',
      'מחזיקים את הקטלבל ביד ישרה מעל הראש והולכים לאט. מחליפים יד.',
    ),
    view(
      'shoulders',
      at.chest,
      [20, 10, 2.6],
      "The arm stays straight above the shoulder. Don't let it lean.",
      'היד נשארת ישרה מעל הכתף. לא נותנים לה לנטות.',
    ),
  ],
};

const suitcaseCarry: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['forearms', 'upperBack', 'glutes'] },
  tempo: [1.44, 0, 0, 0],
  isCycle: true,
  pose: (t) => ({
    ...walking(t),
    arms: [
      { swing: 0, out: 6, bend: 4, palm: 90 },
      { swing: 8 * Math.cos(2 * Math.PI * t), out: 14, bend: 12, palm: 90 },
    ],
  }),
  props: () => [dumbbells({ hands: [0] }), walkingFloor()],
  views: [
    view(
      'full',
      spot(0.9),
      [25, 8, 4.2],
      'Hold a dumbbell in one hand and walk tall without leaning. Switch hands.',
      'מחזיקים משקולת ביד אחת והולכים זקוף בלי לנטות הצידה. מחליפים יד.',
    ),
    view(
      'core',
      at.core,
      [0, 6, 2.6],
      'Tighten your belly so your body stays straight.',
      'אוספים את הבטן כדי שהגוף יישאר ישר.',
      'straightBack',
    ),
  ],
};

/** Where the kettlebell's handle is in the figure eight, around the legs. */
function eight(t: number) {
  const a = 2 * Math.PI * t;
  return {
    at: v(0.36 * Math.sin(a), 0.62, 0.08 + 0.2 * Math.sin(2 * a)),
    axis: v(0.36 * Math.cos(a), 0, 0.4 * Math.cos(2 * a)),
  };
}
const figureEight: Motion = {
  muscles: { main: ['core', 'glutes'], helping: ['hamstrings', 'obliques', 'forearms'] },
  tempo: [3.2, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const body: Body = {
      hips: v(0, 0.76, -0.22),
      lean: 50,
      look: 20,
      legs: bothLegs({ ...stand({ x: 0.24, z: 0, toesOut: 15 }), knee: v(0.45, 0, 1) }),
    };
    const bell = eight(t).at;
    const holds = [
      Math.min(1, Math.max(0, 1 + bell.x / 0.12)),
      Math.min(1, Math.max(0, 1 - bell.x / 0.12)),
    ];
    const grips = ([1, -1] as const).map((side, i) =>
      v(side * 0.12, 0.72, 0.32).lerp(bell.clone().add(v(side * 0.025, 0, 0)), holds[i]!),
    ) as [Vector3, Vector3];
    return grab(body, grips, v(0.6, 0, -0.3), DOWN);
  },
  props: () => [kettlebell((_, time) => ({ ...eight(time), toBell: DOWN }))],
  views: [
    view(
      'full',
      spot(0.65),
      [30, 12, 3.6],
      'Pass the kettlebell from hand to hand between your legs, in the shape of an 8.',
      'מעבירים את הקטלבל מיד ליד בין הרגליים, בצורת הספרה 8.',
    ),
    view(
      'back',
      at.core,
      [92, 6, 2.8],
      'Bend at the hips and keep your back straight.',
      'מתכופפים מהאגן ושומרים על גב ישר.',
      'straightBack',
    ),
  ],
};

const halfGetUp: Motion = {
  muscles: { main: ['core', 'shoulders'], helping: ['obliques', 'triceps', 'glutes'] },
  tempo: [2.4, 0.8, 2.4, 0.6],
  pose: (p) => {
    const hips = v(0, LYING + 0.005, 0);
    const body: Body = {
      hips,
      lean: lerp(-90, -25, p),
      look: lerp(0, 10, p),
      legs: [
        { ...stand({ x: 0.17, z: 0.44, toesOut: 5 }), knee: v(0.1, 1, 0.3) },
        step(hips, -1, { ankle: v(-0.3, 0.08, 0.8), knee: v(0, 1, 0), toes: v(-0.2, 1, 0.2) }),
      ],
    };
    return grab(
      body,
      [overhead(body, 1), v(-0.45, 0.035, -0.32)],
      [v(0.6, 0, 0), v(-0.6, 0.5, -0.8)],
      [FORWARD, DOWN],
    );
  },
  props: () => [mat({ from: -0.9, to: 1 }), kettlebell(inHand(0, 'rack'))],
  views: [
    view(
      'full',
      spot(0.45, 0),
      [65, 15, 3.6],
      'Keep the kettlebell straight above your shoulder. Come up onto your forearm, then your hand, and back.',
      'הקטלבל ישר מעל הכתף. עולים על האמה ואז על כף היד, וחוזרים לאט.',
    ),
    view(
      'hands',
      at.hands,
      [40, 10, 2.6],
      'Look at the kettlebell all the way. The arm stays straight.',
      'המבט על הקטלבל כל הזמן. היד נשארת ישרה.',
    ),
  ],
};

/**
 * A windmill. The person faces to the side (x), so that leaning forward bends
 * the body sideways to the right. The left hand is up.
 */
function windmill(p: number, lowHand: (body: Body) => Vector3): Pose {
  const body: Body = {
    hips: v(0, lerp(0.92, 0.86, p), lerp(-0.03, -0.12, p)),
    lean: lerp(0, 58, p),
    roll: 90,
    look: lerp(0, 25, p),
    legs: [
      { ankle: v(0, ANKLE, -0.2), knee: v(1, 0, -0.15), toes: v(1, 0, -0.15) },
      { ankle: v(0, ANKLE, 0.2), knee: v(1, 0, 0.8), toes: v(1, 0, 0.8) },
    ],
  };
  return grab(
    body,
    [overhead(body, 1), lowHand(body)],
    [v(0, 0, -1), v(0.3, -1, 0.2)],
    [v(1, 0, 0), v(-1, 0, 0)],
  );
}
const windmillViews = (en: string, he: string) =>
  [
    view('full', spot(0.95), [115, 8, 4.4], en, he),
    view(
      'hands',
      at.hands,
      [95, 10, 3],
      'The top arm stays straight and still. Look at the kettlebell.',
      'היד העליונה ישרה ולא זזה. המבט אל הקטלבל.',
    ),
  ] as const;
const windmillMuscles = {
  main: ['obliques', 'core'],
  helping: ['hamstrings', 'glutes', 'shoulders'],
} as const;

const highWindmill: Motion = {
  muscles: { main: [...windmillMuscles.main], helping: [...windmillMuscles.helping] },
  tempo: [2.2, 0.5, 2, 0.6],
  pose: (p) => windmill(p, () => v(0.08, lerp(0.72, 0.3, p), 0.24)),
  props: () => [kettlebell(inHand(0, 'rack'))],
  views: windmillViews(
    'Hold the kettlebell straight up. Push your hips to the side and slide the other hand down your leg.',
    'מחזיקים את הקטלבל ביד ישרה למעלה. שולחים את האגן לצד ומורידים את היד השנייה לאורך הרגל.',
  ),
};

const lowWindmill: Motion = {
  muscles: { main: [...windmillMuscles.main], helping: [...windmillMuscles.helping] },
  tempo: [2.2, 0.5, 2, 0.6],
  pose: (p) => windmill(p, () => v(0.1, lerp(0.72, 0.36, p), 0.24)),
  props: () => [kettlebell(inHand(1, 'hang'))],
  views: windmillViews(
    'Raise the empty hand. Push your hips to the side and lower the kettlebell towards your foot.',
    'מרימים את היד הריקה. שולחים את האגן לצד ומורידים את הקטלבל לכיוון כף הרגל.',
  ),
};

const pulloverCrunch: Motion = {
  muscles: { main: ['core'], helping: ['lats', 'shoulders', 'obliques'] },
  tempo: [1.4, 0.4, 1.8, 0.5],
  pose: (p) => {
    const hips = v(0, LYING, 0);
    const leg = step(hips, 1, {
      ankle: v(0.12, lerp(ANKLE, 0.42, p), lerp(0.45, 0.3, p)),
      knee: v(0, 1, 0.3),
      toes: v(0, lerp(0, 0.3, p), 1),
    });
    const body: Body = { hips, lean: -90, curl: 36 * p, look: -10 * p, legs: bothLegs(leg) };
    const middle = v(0, lerp(0.14, 0.62, p), lerp(-0.86, 0.05, p));
    return grab(
      body,
      [middle.clone().add(v(0.055, 0, 0)), middle.clone().add(v(-0.055, 0, 0))],
      v(0.8, 0.3, 0),
      v(-1, 0, 0),
    );
  },
  props: () => [mat({ from: -1.05, to: 0.75 }), kettlebell(inBothHands('hang'))],
  views: [
    view(
      'full',
      spot(0.3, -0.15),
      [62, 16, 3.2],
      'Bring the kettlebell from behind your head over your chest, lifting shoulders and knees.',
      'מביאים את הקטלבל מאחורי הראש אל מעל החזה, תוך הרמת הכתפיים והברכיים.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 2],
      'Lower back stays on the floor. Go back slowly.',
      'הגב התחתון נשאר על הרצפה. חוזרים לאט.',
    ),
  ],
};

const wide = { ...stand({ x: 0.17, z: 0, toesOut: 12 }), knee: v(0.3, 0, 1) };
const cleanPlace = ({ arms }: { arms: { grip: Vector3 }[] }) =>
  Math.min(1, Math.max(0, (arms[0]!.grip.y - 0.95) / 0.35));

const cleanAndPress: Motion = {
  muscles: {
    main: ['glutes', 'shoulders', 'hamstrings'],
    helping: ['quads', 'triceps', 'core', 'forearms'],
  },
  tempo: [2.2, 0.4, 2.2, 0.5],
  pose: (p) => {
    const body: Body = {
      hips: v(
        0,
        track(p, [0, 0.78], [0.3, 0.92], [0.4, 0.89], [0.5, 0.915]),
        track(p, [0, -0.22], [0.3, -0.02], [0.4, -0.05], [0.5, -0.03]),
      ),
      lean: track(p, [0, 45], [0.3, -2], [0.4, 4], [0.5, 0]),
      look: track(p, [0, 12], [0.3, 0]),
      legs: bothLegs(wide),
    };
    const clean = ramp(p, 0.08, 0.42);
    const shoulder = shoulderOf(body, 1);
    const low = shoulder.clone().add(v(-0.12, -(REACH - 0.06), 0.08));
    const press = pressArm(body, 1, ramp(p, 0.5, 1));
    const arm: Arm =
      p < 0.5
        ? {
            grip: low.lerp((press as { grip: Vector3 }).grip, clean),
            elbow: v(0.6, -0.2, -1).lerp(v(0.2, -1, 0.5), clean),
            palm: v(0, 0, -1)
              .lerp(v(-1, 0, 0.01), clean)
              .normalize(),
          }
        : press;
    return { ...body, arms: [arm, { swing: lerp(30, 0, clean), out: 14, bend: 12, palm: 90 }] };
  },
  props: () => [kettlebell(inHand(0, cleanPlace))],
  views: [
    view(
      'full',
      spot(1),
      [40, 6, 4.5],
      'Swing the kettlebell from between your legs to your shoulder, then press it overhead.',
      'מניפים את הקטלבל מבין הרגליים אל הכתף בתנועה אחת, ואז דוחפים מעל הראש.',
    ),
    view(
      'hands',
      at.hands,
      [60, 6, 2.6],
      'Keep the kettlebell close to your body, so it lands softly on your forearm.',
      'הקטלבל קרוב לגוף, כדי שינחת ברכות על האמה.',
    ),
    view(
      'back',
      at.core,
      [94, 5, 3],
      'Straight back when you bend down.',
      'גב ישר כשמתכופפים.',
      'straightBack',
    ),
  ],
};

const pushJerk: Motion = {
  muscles: { main: ['shoulders', 'quads'], helping: ['triceps', 'glutes', 'core', 'calves'] },
  tempo: [2, 0.6, 1.8, 0.4],
  pose: (p) => {
    const heel = track(p, [0.2, 0], [0.32, 18], [0.45, 0]);
    const body: Body = {
      hips: v(
        0,
        track(
          p,
          [0, STANDING],
          [0.18, STANDING - 0.09],
          [0.32, STANDING + 0.03],
          [0.5, STANDING - 0.12],
          [0.62, STANDING - 0.12],
          [0.85, STANDING],
        ),
        -0.03,
      ),
      lean: 0,
      legs: bothLegs({ ...heelsUp(heel, { x: 0.14 }), knee: v(0.3, 0, 1) }),
    };
    return { ...body, arms: [pressArm(body, 1, track(p, [0.22, 0], [0.58, 1])), relaxed(14)] };
  },
  props: () => [kettlebell(inHand(0, 'rack'))],
  views: [
    view(
      'full',
      spot(1.05),
      [38, 5, 4.5],
      'Push with your legs, drop under the kettlebell with a straight arm, then stand up.',
      'דוחפים עם הרגליים, יורדים מתחת לקטלבל עם יד ישרה, ואז מתיישרים.',
    ),
    view(
      'knees',
      at.knees,
      [30, 6, 2.6],
      'Bend your knees twice: to push, and to catch.',
      'מכופפים ברכיים פעמיים: כדי לדחוף, וכדי לקבל את המשקל.',
    ),
  ],
};

/** A swing: the hips go back as the kettlebell goes between the legs, and forward as it floats up. */
function swingBody(t: number): { body: Body; angle: number } {
  const angle = 30 - 55 * Math.cos(2 * Math.PI * t);
  const hinge = (1 + Math.cos(2 * Math.PI * t)) / 2;
  return {
    angle,
    body: {
      hips: v(0, lerp(0.92, 0.8, hinge), lerp(-0.03, -0.25, hinge)),
      lean: lerp(0, 55, hinge),
      look: 12 * hinge,
      legs: bothLegs({ ...stand({ x: 0.18, z: 0, toesOut: 12 }), knee: v(0.3, 0, 1) }),
    },
  };
}
/** A straight arm from the shoulder, at some angle from hanging down, with the hand at `x`. */
function swingingArm(body: Body, side: 1 | -1, angle: number, x: number): Arm {
  const shoulder = shoulderOf(body, side);
  const across = x - shoulder.x;
  const length = Math.sqrt((REACH - 0.03) ** 2 - across ** 2);
  const a = degToRad(angle);
  return {
    grip: shoulder.clone().add(v(across, -length * Math.cos(a), length * Math.sin(a))),
    elbow: v(side * 0.3, -1, 0),
    palm: v(0, Math.sin(a), Math.cos(a)).negate(),
  };
}
const swingViews = (en: string, he: string) =>
  [
    view('full', spot(0.85), [70, 6, 4.2], en, he),
    view(
      'back',
      at.core,
      [92, 5, 3],
      'Push your hips back with a straight back, then snap them forward.',
      'שולחים את האגן לאחור עם גב ישר, ואז דוחפים אותו קדימה בחדות.',
      'straightBack',
    ),
    view(
      'hands',
      at.hands,
      [50, 6, 3],
      'The arms only guide it. The kettlebell goes up to chest height.',
      'הידיים רק מכוונות. הקטלבל עולה עד גובה החזה.',
    ),
  ] as const;

const kettlebellSwing: Motion = {
  muscles: {
    main: ['glutes', 'hamstrings'],
    helping: ['core', 'lowerBack', 'shoulders', 'forearms'],
  },
  tempo: [1.6, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const { body, angle } = swingBody(t);
    return {
      ...body,
      arms: [swingingArm(body, 1, angle, 0.04), swingingArm(body, -1, angle, -0.04)],
    };
  },
  props: () => [kettlebell(inBothHands('hang'))],
  views: swingViews(
    'Swing the kettlebell up to chest height with the power of your hips, not your arms.',
    'מניפים את הקטלבל עד גובה החזה בכוח הישבן, ולא בכוח הידיים.',
  ),
};

const singleArmSwing: Motion = {
  muscles: {
    main: ['glutes', 'hamstrings'],
    helping: ['core', 'obliques', 'shoulders', 'forearms'],
  },
  tempo: [1.6, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const { body, angle } = swingBody(t);
    return {
      ...body,
      arms: [
        swingingArm(body, 1, angle, 0.02),
        { swing: angle * 0.4, out: 14, bend: 20, palm: 90 },
      ],
    };
  },
  props: () => [kettlebell(inHand(0, 'hang'))],
  views: swingViews(
    'Like a swing with both hands, but with one. Shoulders level, belly tight. Switch hands.',
    'כמו סווינג רגיל, אבל ביד אחת. הכתפיים ישרות והבטן אסופה. מחליפים יד.',
  ),
};

const overheadSquat: Motion = {
  muscles: { main: ['quads', 'glutes', 'shoulders'], helping: ['core', 'upperBack'] },
  tempo: [2.2, 0.3, 1.6, 0.6],
  pose: (p) => {
    const body = squat(p, { depth: 0.52, lean: 16, back: 0.2 });
    return {
      ...body,
      arms: [
        { grip: overhead(body, 1), elbow: v(0.6, 0, 0), palm: FORWARD },
        { swing: lerp(10, 50, p), out: lerp(20, 40, p), bend: 10, palm: 90 },
      ],
    };
  },
  props: () => [kettlebell(inHand(0, 'rack'))],
  views: [
    view(
      'full',
      spot(0.95),
      [38, 6, 4.4],
      'Hold the kettlebell straight above your shoulder and squat down slowly.',
      'מחזיקים את הקטלבל ביד ישרה מעל הכתף ויורדים לסקוואט לאט.',
    ),
    view(
      'knees',
      at.knees,
      [15, 8, 2.6],
      'Knees in the direction of your toes, heels on the floor.',
      'הברכיים בכיוון האצבעות, העקבים על הרצפה.',
      'kneesOverToes',
    ),
  ],
};

// ---------------------------------------------------------------- Boxes

const BOX = 0.4;
const boxJump: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['calves', 'hamstrings', 'core'] },
  tempo: [4.8, 0, 0, 0],
  isCycle: true,
  // Dip, jump (0.2 to 0.36), land, stand up, step down with the right foot, then the left.
  pose: (t) => {
    const air = ramp(t, 0.2, 0.39);
    const arc = 0.3 * Math.sin(Math.PI * air);
    const hips = v(
      0,
      track(
        t,
        [0, 0.915],
        [0.16, 0.66],
        [0.22, 0.95],
        [0.39, BOX + 0.86],
        [0.42, BOX + 0.68],
        [0.55, BOX + 0.915],
        [0.62, BOX + 0.88],
        [0.7, 0.9],
        [0.8, 0.915],
      ) + arc,
      track(
        t,
        [0, -0.03],
        [0.16, -0.08],
        [0.39, 0.5],
        [0.45, 0.46],
        [0.55, 0.56],
        [0.7, 0.16],
        [0.8, -0.03],
      ),
    );
    const foot = (side: 1 | -1, down: number): Leg => {
      const back = ramp(t, down, down + 0.07);
      const drop = ramp(t, down + 0.03, down + 0.1);
      return step(hips, side, {
        ankle: v(
          side * 0.12,
          lerp(ANKLE, BOX + ANKLE, air) + arc - BOX * drop + 0.06 * Math.sin(Math.PI * drop),
          lerp(-0.03, 0.58, air) - 0.61 * back,
        ),
        knee: v(side * 0.25, 0, 1),
        toes: FORWARD,
      });
    };
    return {
      hips,
      lean: track(
        t,
        [0, 0],
        [0.16, 38],
        [0.23, 5],
        [0.39, 25],
        [0.42, 32],
        [0.55, 0],
        [0.62, 8],
        [0.75, 5],
        [0.85, 0],
      ),
      look: 10,
      arms: bothArms({
        swing: track(t, [0, 0], [0.14, -30], [0.32, 55], [0.44, 30], [0.56, 0]),
        out: 5,
        bend: 20,
        palm: 90,
      }),
      legs: [foot(1, 0.66), foot(-1, 0.58)],
    };
  },
  props: () => [box({ size: [0.6, BOX, 0.5], at: [0, BOX / 2, 0.6], kind: 'wood' })],
  views: [
    view(
      'full',
      spot(0.95, 0.25),
      [70, 8, 4.8],
      'Swing your arms and jump onto the box. Land softly, stand up, and step down.',
      'מניפים ידיים וקופצים על הקופסה. נוחתים ברכות, מתיישרים ויורדים בצעד.',
    ),
    view(
      'knees',
      at.knees,
      [30, 8, 3],
      'Land with bent knees, in the direction of your toes.',
      'נוחתים עם ברכיים כפופות, בכיוון האצבעות.',
    ),
  ],
};

const STEP = 0.2;
const stepCalfStretch: Motion = {
  muscles: { main: ['calves'], helping: [] },
  tempo: [2.5, 2.5, 2, 0.8],
  pose: (p) => {
    const body: Body = {
      hips: v(0, STANDING + STEP - 0.09 * p, -0.03),
      lean: 0,
      legs: bothLegs({ ...heelsUp(lerp(0, -24, p), { x: 0.11 }), knee: FORWARD }),
    };
    return raised(handsOnHips({ ...body, hips: body.hips.clone().setY(body.hips.y - STEP) }), STEP);
  },
  props: () => [box({ size: [0.7, STEP, 0.42], at: [0, STEP / 2, 0.27], kind: 'wood' })],
  views: [
    view(
      'full',
      spot(1),
      [70, 6, 4.2],
      'Stand on the front of your feet on a step. Lower your heels slowly and hold.',
      'עומדים בקצות כפות הרגליים על מדרגה. מורידים את העקבים לאט ומחזיקים.',
    ),
    view(
      'feet',
      at.feet,
      [80, 8, 1.8],
      'Heels go below the step. Hold on to something if you need.',
      'העקבים יורדים מתחת לגובה המדרגה. אפשר להיאחז במשהו.',
    ),
  ],
};

const PUSH_BOX = 0.3;
const onBox = (side: 1 | -1) => v(side * 0.1, PUSH_BOX + ANKLE, 0.3);
const onFloor = (side: 1 | -1) => v(side * 0.1, ANKLE, -0.12);
const driving = (side: 1 | -1) => v(side * 0.1, 0.45, 0.05);
/** A jump from one foot on the box: push (to 0.22), in the air (to 0.55), land. */
function pushOff(t: number, feet: (rise: number, swap: number) => [Vector3, Vector3]): Pose {
  const air = ramp(t, 0.22, 0.55);
  const lift = 0.16 * Math.sin(Math.PI * air);
  const rise = track(t, [0, 0], [0.22, 1], [0.55, 1], [0.8, 0]);
  const hips = v(0, lerp(0.8, 1.12, rise) + lift, 0.04);
  const [left, right] = feet(rise, ramp(t, 0.3, 0.55));
  const leg = (side: 1 | -1, ankle: Vector3) =>
    step(hips, side, {
      ankle: ankle.add(v(0, lift, 0)),
      knee: v(side * 0.15, 0, 1),
      toes: FORWARD,
    });
  return {
    hips,
    lean: lerp(14, 6, rise),
    look: 6,
    arms: bothArms({ swing: lerp(-10, 45, rise), out: 6, bend: 30, palm: 90 }),
    legs: [leg(1, left), leg(-1, right)],
  };
}
const pushOffProps = () => [
  box({ size: [0.6, PUSH_BOX, 0.45], at: [0, PUSH_BOX / 2, 0.375], kind: 'wood' }),
];
const pushOffViews = (en: string, he: string) =>
  [
    view('full', spot(0.85, 0.1), [70, 6, 4.4], en, he),
    view(
      'knees',
      at.knees,
      [25, 8, 2.8],
      'The knee on the box stays above the foot. Land softly.',
      'הברך על הקופסה נשארת מעל כף הרגל. נוחתים ברכות.',
    ),
  ] as const;

const singleLegPushOff: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['calves', 'hamstrings'] },
  tempo: [1.6, 0, 0, 0],
  isCycle: true,
  pose: (t) => pushOff(t, (rise) => [onBox(1), onFloor(-1).lerp(driving(-1), rise)]),
  props: pushOffProps,
  views: pushOffViews(
    'One foot on the box. Push through it, jump up and land the same way. Switch legs each set.',
    'רגל אחת על הקופסה. דוחפים בה, קופצים ונוחתים באותה תנוחה. מחליפים רגל בכל סט.',
  ),
};

const alternatingPushOff: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['calves', 'hamstrings', 'core'] },
  tempo: [2, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) =>
    pushOff(t, (rise, swap) => [
      onBox(1)
        .lerp(driving(1), swap)
        .lerp(onFloor(1), t > 0.55 ? 1 - rise : 0),
      onFloor(-1).lerp(driving(-1), rise).lerp(onBox(-1), swap),
    ]),
  props: pushOffProps,
  views: pushOffViews(
    'One foot on the box. Push through it, switch feet in the air and land softly.',
    'רגל אחת על הקופסה. דוחפים בה, מחליפים רגליים באוויר ונוחתים ברכות.',
  ),
};

// ---------------------------------------------------------------- Battle ropes

const ropeStance: Body = {
  hips: v(0, 0.78, -0.12),
  lean: 18,
  look: -6,
  legs: bothLegs({ ...stand({ x: 0.18, z: 0.02, toesOut: 10 }), knee: v(0.3, 0, 1) }),
};
const ropeHands = (body: Body, left: Vector3, right: Vector3, front = 0.42) => {
  const base = body.hips.clone().add(v(0, 0.1, front));
  return grab(
    body,
    [
      base
        .clone()
        .add(v(0.2, 0, 0))
        .add(left),
      base
        .clone()
        .add(v(-0.2, 0, 0))
        .add(right),
    ],
    v(0.8, -1, -0.4),
    v(-1, 0, 0),
  );
};
const ropeViews = (en: string, he: string) =>
  [
    view('full', spot(0.75, 0.6), [55, 14, 4.8], en, he),
    view(
      'back',
      at.core,
      [95, 6, 3],
      'Knees bent, chest up and belly tight.',
      'ברכיים כפופות, חזה למעלה ובטן אסופה.',
      'straightBack',
    ),
  ] as const;
const wave = (t: number, waves: number) => Math.sin(2 * Math.PI * waves * t);

const alternatingWaves: Motion = {
  muscles: { main: ['shoulders', 'core'], helping: ['forearms', 'upperBack', 'quads'] },
  tempo: [1, 0, 0, 0],
  isCycle: true,
  pose: (t) => ropeHands(ropeStance, v(0, 0.16 * wave(t, 2), 0), v(0, -0.16 * wave(t, 2), 0)),
  props: () => [battleRopes({ wave: 'up', together: false })],
  views: ropeViews(
    'Hold a rope end in each hand. Move your hands up and down one after the other.',
    'קצה חבל בכל יד. מניעים את הידיים למעלה ולמטה לסירוגין.',
  ),
};

const doubleWaves: Motion = {
  muscles: { main: ['shoulders', 'core'], helping: ['forearms', 'upperBack', 'quads', 'glutes'] },
  tempo: [1.2, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const up = wave(t, 2);
    const body = { ...ropeStance, hips: ropeStance.hips.clone().add(v(0, 0.025 * up, 0)) };
    return ropeHands(body, v(0, 0.24 * up, 0), v(0, 0.24 * up, 0));
  },
  props: () => [battleRopes({ wave: 'up' })],
  views: ropeViews(
    'Move both hands up and down together to make big waves.',
    'מניעים את שתי הידיים יחד למעלה ולמטה ויוצרים גלים גדולים.',
  ),
};

const lateralWaves: Motion = {
  muscles: { main: ['shoulders', 'obliques'], helping: ['core', 'forearms', 'quads'] },
  tempo: [1.2, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const side = 0.16 * wave(t, 2);
    return ropeHands(ropeStance, v(side, 0, 0), v(side, 0, 0));
  },
  props: () => [battleRopes({ wave: 'side' })],
  views: ropeViews(
    'Move both ropes from side to side together, like a snake on the floor.',
    'מניעים את שני החבלים יחד מצד לצד, כמו נחש על הרצפה.',
  ),
};

const ropeCircles: Motion = {
  muscles: { main: ['shoulders'], helping: ['core', 'forearms', 'upperBack'] },
  tempo: [1.2, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const a = 2 * Math.PI * 2 * t;
    const [x, y] = [0.11 * Math.cos(a), 0.11 * Math.sin(a)];
    return ropeHands(ropeStance, v(x, y, 0), v(-x, y, 0));
  },
  props: () => [battleRopes({ wave: 'circle' })],
  views: ropeViews(
    'Move your hands in circles, so the ropes make turning waves. Change direction.',
    'מניעים את הידיים במעגלים, כך שהחבלים יוצרים גלים מסתובבים. מחליפים כיוון.',
  ),
};

const waveLunge: Motion = {
  muscles: { main: ['shoulders', 'quads', 'glutes'], helping: ['core', 'hamstrings'] },
  tempo: [2.6, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const deep = track(t, [0.05, 0], [0.4, 1], [0.6, 1], [0.95, 0]);
    const body: Body = legMotions['reverse-lunge'].pose(deep);
    const up = 0.15 * wave(t, 4);
    return ropeHands(body, v(0, up, 0), v(0, up, 0), 0.4);
  },
  props: () => [battleRopes({ wave: 'up', waves: 4 })],
  views: ropeViews(
    'Make waves with both ropes while stepping back into a lunge, one leg after the other.',
    'יוצרים גלים בשני החבלים, ותוך כדי צועדים לאחור למכרע ברגליים לסירוגין.',
  ),
};

// ---------------------------------------------------------------- BOSU

const BOSU_TOP = onBosu(0.15);

const bosuSquatJump: Motion = {
  ...squats['jump-squat'],
  pose: (t) => raised(squats['jump-squat'].pose(t), BOSU_TOP),
  props: () => [bosu({ at: v(0, 0, 0.05) })],
  views: [
    view(
      'full',
      spot(1.05),
      [45, 6, 4.4],
      'Stand on the BOSU, squat down and jump up. Land back on it with control.',
      'עומדים על הבוסו, יורדים לסקוואט וקופצים. נוחתים בשליטה חזרה עליו.',
    ),
    view(
      'knees',
      at.knees,
      [15, 6, 2.8],
      'Land with bent knees, over your toes.',
      'נוחתים עם ברכיים כפופות, מעל האצבעות.',
      'kneesOverToes',
    ),
  ],
};

const groundAt = (x: number) => (Math.abs(x) < 0.32 ? onBosu(Math.abs(x)) : 0);
const bosuLateralJump: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['adductors', 'calves', 'core'] },
  tempo: [3.2, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const [first, second] = [ramp(t, 0.12, 0.34), ramp(t, 0.62, 0.84)];
    const x = 0.5 - 0.5 * first - 0.5 * second;
    const arc = 0.2 * (Math.sin(Math.PI * first) + Math.sin(Math.PI * second));
    const dip = track(
      t,
      [0, 0.2],
      [0.08, 1],
      [0.16, 0],
      [0.3, 0],
      [0.38, 1],
      [0.5, 0.3],
      [0.58, 1],
      [0.66, 0],
      [0.8, 0],
      [0.88, 1],
      [1, 0.2],
    );
    const feet = [x + 0.14, x - 0.14];
    const ground = (groundAt(feet[0]!) + groundAt(feet[1]!)) / 2;
    const hips = v(x, 0.915 - 0.16 * dip + ground + arc, -0.05 - 0.05 * dip);
    const leg = (side: 1 | -1, fx: number) =>
      step(hips, side, {
        ankle: v(fx, ANKLE + groundAt(fx) + arc, 0),
        knee: v(side * 0.3, 0, 1),
        toes: v(side * 0.1, 0, 1),
      });
    return {
      hips,
      lean: 5 + 14 * dip,
      look: 8,
      arms: bothArms({
        swing: 10 - 8 * dip + 12 * (Math.sin(Math.PI * first) + Math.sin(Math.PI * second)),
        out: 10,
        bend: 25,
        palm: 90,
      }),
      legs: [leg(1, feet[0]!), leg(-1, feet[1]!)],
    };
  },
  props: () => [bosu({ at: v(0, 0, 0.02) })],
  views: [
    view(
      'full',
      spot(0.8),
      [15, 10, 4.4],
      'Jump sideways onto the BOSU and over it to the other side. Land with bent knees.',
      'קופצים הצידה על הבוסו ומעבר לו. נוחתים עם ברכיים כפופות.',
    ),
    view(
      'feet',
      at.feet,
      [10, 14, 2.6],
      'Land softly on the front of your feet.',
      'נוחתים ברכות על קדמת כף הרגל.',
    ),
  ],
};

const DECLINE_ANKLE = onBosu(0.05) + 0.19;
const bosuDeclinePlank: Motion = {
  muscles: { main: ['core', 'shoulders'], helping: ['chest', 'glutes'] },
  tempo: [2, 1.5, 2, 0.5],
  pose: (p) => {
    const length = BODY.thigh + BODY.shin + BODY.shoulderHeight;
    const rise = (Math.asin((0.56 + 0.01 * p - DECLINE_ANKLE) / length) * 180) / Math.PI;
    const ankle = v(0.07, DECLINE_ANKLE, -0.86);
    const body = v(0, Math.sin(degToRad(rise)), Math.cos(degToRad(rise)));
    const hips = ankle
      .clone()
      .setX(0)
      .addScaledVector(body, BODY.thigh + BODY.shin - 0.004);
    const shoulders = hips.clone().addScaledVector(body, BODY.shoulderHeight);
    return grab(
      {
        hips,
        lean: 90 - rise,
        look: 8,
        legs: bothLegs({ ankle, knee: v(0, -1, 0), toes: v(0, -0.94, 0.34) }),
      },
      both(0.2, 0.032, shoulders.z),
      v(0.6, 0.2, -1),
      DOWN,
    );
  },
  props: () => [bosu({ at: v(0, 0, -0.8) }), mat({ from: -0.5, to: 1.1 })],
  views: [
    view(
      'full',
      spot(0.4, 0),
      [80, 10, 3.8],
      'Feet on the BOSU, hands on the floor. Keep your body straight and your belly tight.',
      'כפות הרגליים על הבוסו והידיים על הרצפה. הגוף ישר והבטן אסופה.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 2.6],
      "Don't let your hips sag or rise.",
      'לא נותנים לאגן לשקוע או לעלות.',
      'straightBody',
    ),
  ],
};

const bosuVTwist: Motion = {
  muscles: { main: ['obliques', 'core'], helping: [] },
  tempo: [1.2, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const p = ramp(t, 0.12, 0.88);
    const hips = v(0, 0.12 + BOSU_HEIGHT, -0.12);
    const away = 1 - Math.sin(Math.PI * p);
    const leg = (side: 1 | -1) =>
      step(hips, side, {
        ankle: v(side * 0.08, 0.5, 0.46),
        knee: v(0, 1, 0.2),
        toes: v(0, 0.35, 1),
      });
    return holding(
      { hips, lean: -42, curl: 22, twist: lerp(55, -55, p), legs: [leg(1), leg(-1)] },
      0.4,
      [0.03, -0.14 * away - 0.03, 0.34],
      [1, -0.7, -0.2],
      [-1, 0, 0],
    );
  },
  props: () => [bosu({ at: v(0, 0, -0.12) })],
  views: [
    view(
      'full',
      spot(0.55),
      [35, 14, 3.4],
      'Sit on the BOSU, lean back with your legs up and turn from side to side.',
      'יושבים על הבוסו, נשענים לאחור עם רגליים מורמות ומסובבים את הגו מצד לצד.',
    ),
    view(
      'chest',
      at.chest,
      [12, 22, 2.4],
      'Turn your whole chest, not only your arms.',
      'מסובבים את כל החזה, לא רק את הידיים.',
    ),
  ],
};

const TAP = v(0.06, onBosu(0.12) + ANKLE + 0.02, 0.4);
const bosuToeTaps: Motion = {
  muscles: { main: ['quads', 'calves'], helping: ['core', 'hamstrings'] },
  tempo: [0.7, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const up = Math.sin(Math.PI * t);
    const hips = v(0, STANDING - 0.03 * up, 0);
    const start = v(0.1, ANKLE, -0.03);
    const tap = start.clone().lerp(TAP, ramp(t, 0, 0.5) - ramp(t, 0.5, 1));
    tap.y += 0.08 * Math.sin(2 * Math.PI * Math.min(t, 0.5)) * (t < 0.5 ? 1 : 0);
    return {
      hips,
      lean: 6,
      look: -10,
      arms: [
        { swing: -28 * up, out: 6, bend: 70, palm: 90 },
        { swing: 28 * up, out: 6, bend: 70, palm: 90 },
      ],
      legs: [
        step(hips, 1, { ankle: tap, knee: v(0.1, 0, 1), toes: FORWARD }),
        { ...heelsUp(12 * up, { x: -0.1, z: -0.03 }), knee: v(-0.1, 0, 1) },
      ],
    };
  },
  props: () => [bosu({ at: v(0, 0, 0.5) })],
  views: [
    view(
      'full',
      spot(0.85, 0.2),
      [55, 10, 4.2],
      'Tap the top of the BOSU with one foot, then the other, quickly.',
      'נוגעים בבוסו בכף רגל אחת ואז בשנייה, בקצב מהיר.',
    ),
    view(
      'feet',
      at.feet,
      [40, 12, 2.2],
      'Light, quick taps on the front of the foot.',
      'נגיעות קלות ומהירות בקדמת כף הרגל.',
    ),
  ],
};

export const added2 = {
  'kettlebell-bottom-up-press': bottomUpPress,
  'double-kettlebell-push-press': doublePushPress,
  'kettlebell-halo': halo,
  'kettlebell-overhead-press': kettlebellPress,
  'waiters-carry': waitersCarry,
  'kettlebell-figure-eight': figureEight,
  'half-turkish-get-up': halfGetUp,
  'kettlebell-high-windmill': highWindmill,
  'kettlebell-low-windmill': lowWindmill,
  'kettlebell-pullover-crunch': pulloverCrunch,
  'kettlebell-clean-and-press': cleanAndPress,
  'kettlebell-push-jerk': pushJerk,
  'kettlebell-swing': kettlebellSwing,
  'kettlebell-single-arm-swing': singleArmSwing,
  'kettlebell-overhead-squat': overheadSquat,
  'box-jump': boxJump,
  'step-calf-stretch': stepCalfStretch,
  'box-single-leg-push-off': singleLegPushOff,
  'alternating-box-push-off': alternatingPushOff,
  'alternating-rope-waves': alternatingWaves,
  'rope-double-waves': doubleWaves,
  'rope-lateral-waves': lateralWaves,
  'rope-circles': ropeCircles,
  'rope-wave-reverse-lunge': waveLunge,
  'bosu-squat-jump': bosuSquatJump,
  'bosu-lateral-jump': bosuLateralJump,
  'bosu-decline-plank': bosuDeclinePlank,
  'bosu-v-twist': bosuVTwist,
  'bosu-toe-taps': bosuToeTaps,
  'suitcase-carry': suitcaseCarry,
} satisfies Record<string, Motion>;
