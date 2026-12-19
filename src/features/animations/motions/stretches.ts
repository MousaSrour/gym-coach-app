// Standing and kneeling stretches, added with the ACE list as a guide.
import type { Vector3 } from 'three';
import type { Motion, Prop } from '../motion';
import { box, crossBench, floorMarks, mat } from '../props';
import { BODY, bothArms, bothLegs, type Arm, type LegTo } from '../skeleton';
import {
  at,
  both,
  degToRad,
  FORWARD,
  frameAt,
  grab,
  handsOnHips,
  heelsUp,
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

export const DOWN = v(0, -1, 0);
export const stretching: Motion['muscles'] = { main: [], helping: [] };
/** Into the stretch slowly, hold it, and come back. */
export const HOLD: Motion['tempo'] = [1.9, 2.4, 1.7, 0.6];
const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };
const relaxed = bothArms({ swing: 3, out: 7, bend: 7 });
const wall = (z: number): Prop => {
  const prop = box({ size: [1.3, 2.1, 0.06], at: [0, 1.05, z + 0.03], kind: 'frame' });
  // Its shadow would cover the whole person.
  prop.object.castShadow = false;
  return prop;
};

/** Lying back along the floor behind a knee that is on it. */
const KNEELING_TOES = v(0, -0.12, -1);
/** A leg with its knee on the floor at `z`. */
const kneel = (x: number, z: number): LegTo => ({
  ankle: v(x, 0.062, z - BODY.shin + 0.002),
  knee: v(0, -1, 1),
  toes: KNEELING_TOES,
});
/** The hips above knees that are on the floor, with the thighs `a` degrees forward. */
const aboveKnees = (angle: number, z: number) => {
  const a = degToRad(angle);
  return v(0, 0.06 + BODY.thigh * Math.cos(a), z + BODY.thigh * Math.sin(a));
};

export const shoulderOf = (body: Body, sign: 1 | -1) => {
  const { origin, side } = frameAt(body, BODY.shoulderHeight);
  return origin.addScaledVector(side, sign * BODY.shoulderWidth);
};
/** An arm with the elbow in the direction of a point, and the hand on from there. */
export const bentArm = (
  shoulder: Vector3,
  towards: Vector3,
  forearm: Vector3,
  palm?: Vector3,
): Arm => {
  const elbow = shoulder.clone().add(towards.clone().sub(shoulder).setLength(BODY.upperArm));
  const grip = elbow.clone().add(forearm.clone().setLength(BODY.forearm + BODY.grip));
  return { grip, elbow: elbow.sub(shoulder.clone().lerp(grip, 0.5)), palm };
};

// Back and shoulders -----------------------------------------------------------------

const latStretch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) =>
    grab(
      {
        hips: v(0, lerp(0.92, 0.885, p), lerp(-0.4, -0.6, p)),
        lean: lerp(50, 86, p),
        look: lerp(0, -4, p),
        legs: bothLegs(stand({ x: 0.13, z: -0.42 })),
      },
      both(0.2, 0.958, 0.42),
      v(0.5, -0.6, -0.4),
      DOWN,
    ),
  props: () => [
    box({ size: [1, 0.05, 0.42], at: [0, 0.9, 0.5], kind: 'wood' }),
    ...[0.42, -0.42].map((x) =>
      box({ size: [0.06, 0.88, 0.34], at: [x, 0.44, 0.5], kind: 'frame' }),
    ),
  ],
  views: [
    view(
      'full',
      spot(0.75, -0.1),
      [80, 10, 4.2],
      'Hands on a table. Move your hips back until your back is level with the floor.',
      'מניחים ידיים על שולחן. מרחיקים את האגן לאחור עד שהגב מקביל לרצפה.',
    ),
    view(
      'back',
      at.core,
      [55, 22, 2.8],
      'Feel the stretch along the sides of your back. Breathe slowly.',
      'מרגישים מתיחה לאורך צדי הגב. נושמים לאט.',
    ),
  ],
};

const kneelingLatStretch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const body: Body = {
      hips: aboveKnees(lerp(-14, -40, p), -0.25),
      lean: lerp(56, 83, p),
      curl: -14 * p,
      legs: [kneel(0.1, -0.25), kneel(-0.1, -0.25)],
    };
    const arm = (sign: 1 | -1) =>
      bentArm(
        shoulderOf(body, sign),
        v(sign * 0.17, 0.475, 0.17),
        v(sign * lerp(-0.28, -0.14, p), lerp(0.75, 0.95, p), lerp(0.6, 0.25, p)),
        v(-sign, 0, 0),
      );
    return { ...body, arms: [arm(1), arm(-1)] };
  },
  props: () => [mat({ from: -0.95, to: 0.05 }), ...crossBench(0.42)],
  views: [
    view(
      'full',
      spot(0.38, -0.15),
      [98, 12, 3.6],
      'Elbows on a bench. Sit back to your heels and let your chest sink.',
      'מניחים מרפקים על ספסל. שולחים את האגן לעקבים ונותנים לחזה לרדת.',
    ),
    view(
      'shoulders',
      at.chest,
      [128, 24, 2.3],
      'Go only as far as it feels good. Breathe deeply.',
      'יורדים רק עד כמה שנעים. נושמים עמוק.',
    ),
  ],
};

const upwardDog: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const hips = v(0, lerp(0.12, 0.25, p), 0);
    // The legs stay straight, with the tops of the feet on the floor.
    const back = Math.sqrt(0.845 ** 2 - (hips.y - 0.07) ** 2);
    return grab(
      {
        hips,
        lean: lerp(90, 56, p),
        curl: lerp(0, -48, p),
        look: lerp(2, 12, p),
        legs: bothLegs({
          ankle: v(0.095, 0.07, -back),
          knee: v(0, -1, 0.05),
          toes: v(0, -0.16, -1),
        }),
      },
      both(0.22, 0.034, 0.26),
      v(0.25, 0.4, -1),
      DOWN,
    );
  },
  props: () => [mat({ from: -1.08, to: 0.9 })],
  views: [
    view(
      'full',
      spot(0.35, -0.1),
      [68, 10, 3.9],
      'Straighten your arms and lift your chest and thighs off the floor.',
      'מיישרים את הידיים ומרימים את החזה והירכיים מהרצפה.',
    ),
    view(
      'shoulders',
      at.chest,
      [40, 10, 2.3],
      'Pull your shoulders down, away from your ears, and open your chest.',
      'מושכים את הכתפיים למטה, רחוק מהאוזניים, ופותחים את החזה.',
    ),
  ],
};

/** Hands together behind the back, at a height and distance behind the hips. */
const handsBehind = (body: Body, y: number, z: number, elbows = v(1, 0.1, -0.2)) =>
  grab(body, both(0.032, y, z), elbows, v(-1, 0, 0));

const chestStretch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) =>
    handsBehind(
      { ...standing, curl: -9 * p, look: 9 * p, shrug: -0.012 * p },
      lerp(0.88, 1, p),
      lerp(-0.2, -0.4, p),
    ),
  props: () => [],
  views: [
    view(
      'full',
      spot(0.95),
      [58, 8, 3.7],
      'Hold your hands behind your back and lift them a little. Open your chest.',
      'משלבים ידיים מאחורי הגב ומרימים מעט. פותחים את החזה.',
    ),
    view(
      'chest',
      at.chest,
      [22, 8, 2.3],
      'Take slow, deep breaths and feel your chest open.',
      'נושמים לאט ועמוק ומרגישים את החזה נפתח.',
    ),
  ],
};

const shoulderExtension: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) =>
    handsBehind(
      { ...standing, curl: -2 * p },
      lerp(0.84, 1.08, p),
      lerp(-0.2, -0.5, p),
      v(1, -0.3, 0),
    ),
  props: () => [],
  views: [
    view(
      'full',
      spot(0.95, -0.1),
      [106, 8, 3.7],
      'Hands together behind you. Move your straight arms away from your body.',
      'ידיים משולבות מאחור. מרחיקים את הידיים הישרות מהגוף.',
    ),
    view(
      'shoulders',
      at.chest,
      [140, 12, 2.3],
      "Stand tall. Don't lean forward to get your arms higher.",
      'עומדים זקוף. לא מתכופפים קדימה כדי להרים את הידיים.',
    ),
  ],
};

const tricepsStretch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const shoulder = shoulderOf(standing, 1);
    const upper = v(lerp(0.4, 0.02, p), 1, lerp(0.1, -0.14, p));
    const left = bentArm(
      shoulder,
      shoulder.clone().add(upper),
      v(lerp(-0.42, -0.3, p), -1, lerp(-0.55, -0.3, p)),
      v(0, 0, 1),
    );
    const elbow = shoulder.clone().add(upper.setLength(BODY.upperArm));
    return {
      ...standing,
      arms: [
        left,
        {
          grip: elbow.add(v(-0.02, 0.01, -0.07)),
          elbow: v(-0.8, 0.5, -0.75),
          palm: v(0.5, 0, 1),
        },
      ],
    };
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(1.15),
      [122, 12, 3.4],
      'Bend one arm behind your head and gently pull the elbow with your other hand.',
      'מכופפים יד אחת מאחורי הראש ומושכים בעדינות את המרפק ביד השנייה.',
    ),
    view(
      'elbows',
      at.head,
      [40, 10, 2.2],
      "Keep your head up. Don't push it forward with your arm.",
      'הראש נשאר זקוף. לא דוחפים אותו קדימה עם היד.',
    ),
  ],
};

// Neck -----------------------------------------------------------------------------------

const neckSide: Motion = {
  muscles: stretching,
  tempo: [1.8, 2, 1.8, 0.6],
  alternates: true,
  pose: (p) => ({ ...standing, tilt: 34 * p, shrug: -0.008, arms: relaxed }),
  props: () => [],
  views: [
    view(
      'full',
      spot(1.3),
      [12, 6, 2.5],
      'Slowly tilt your head towards your shoulder. Hold, and switch sides.',
      'מטים לאט את הראש לכיוון הכתף. מחזיקים ומחליפים צד.',
    ),
    view(
      'shoulders',
      at.chest,
      [0, 8, 1.9],
      'Both shoulders stay low. Only your head moves.',
      'שתי הכתפיים נשארות נמוכות. רק הראש זז.',
    ),
  ],
};

const neckFlexion: Motion = {
  muscles: stretching,
  tempo: [2.2, 1, 2.2, 0.8],
  pose: (p) => ({ ...standing, look: lerp(-42, 22, p), shrug: -0.008, arms: relaxed }),
  props: () => [],
  views: [
    view(
      'full',
      spot(1.3),
      [66, 6, 2.5],
      'Bring your chin to your chest, then slowly look up a little.',
      'מקרבים את הסנטר לחזה, ואז מרימים לאט את המבט מעט למעלה.',
    ),
    view(
      'head',
      at.head,
      [90, 4, 1.7],
      'Slow and easy. Stop if it hurts.',
      'לאט ובעדינות. עוצרים אם כואב.',
    ),
  ],
};

// Hips and legs -----------------------------------------------------------------------------

const hipFlexorStretch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const hips = aboveKnees(lerp(-3, 33, p), -0.12);
    return handsOnHips({
      hips,
      lean: lerp(0, -3, p),
      legs: [stand({ x: 0.1, z: 0.4, toesOut: 2 }), kneel(-0.095, -0.12)],
    });
  },
  props: () => [mat({ from: -0.85, to: 0.75 })],
  views: [
    view(
      'full',
      spot(0.55, 0),
      [72, 8, 3.7],
      'Kneel on one knee. Move your hips gently forward and hold.',
      'כורעים על ברך אחת. מזיזים את האגן בעדינות קדימה ומחזיקים.',
    ),
    view(
      'hips',
      at.hips,
      [96, 6, 2.5],
      "Tuck your hips under and stay tall. Don't arch your back.",
      'אוספים את האגן ונשארים זקופים. לא מקשיתים את הגב.',
    ),
  ],
};

const shinStretch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const angle = lerp(-2, -66, p);
    const body: Body = {
      hips: aboveKnees(angle, -0.05),
      lean: lerp(0, 4, p),
      legs: [kneel(0.095, -0.05), kneel(-0.095, -0.05)],
    };
    // On the front of the thighs.
    const a = degToRad(-angle);
    const onThigh = body.hips
      .clone()
      .lerp(v(0, 0.06, -0.05), lerp(0.2, 0.6, p))
      .add(v(0, Math.sin(a), Math.cos(a)).multiplyScalar(0.095));
    return grab(body, both(0.12, onThigh.y, onThigh.z), v(0.8, 0.1, -0.7), v(0, -1, -0.4));
  },
  props: () => [mat({ from: -0.85, to: 0.5 })],
  views: [
    view(
      'full',
      spot(0.5, -0.2),
      [66, 10, 3.5],
      'Kneel with the tops of your feet on the floor. Slowly sit back towards your heels.',
      'כורעים עם גב כפות הרגליים על הרצפה. יושבים לאט לכיוון העקבים.',
    ),
    view(
      'feet',
      at.feet,
      [100, 10, 2],
      'Stop when you feel the stretch in your shins. It should not hurt your knees.',
      'עוצרים כשמרגישים מתיחה בקדמת השוק. לא אמור לכאוב בברכיים.',
    ),
  ],
};

const elbowInstep: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const hips = v(0, lerp(0.45, 0.4, p), lerp(0.16, 0.2, p));
    const body: Body = {
      hips,
      lean: lerp(66, 76, p),
      look: 8,
      legs: [
        step(hips, 1, { ...stand({ x: 0.2, z: 0.56, toesOut: 6 }), knee: v(0.25, 0.5, 1) }),
        step(hips, -1, { ...heelsUp(52, { x: -0.1, z: -0.66 }), knee: v(0, -0.6, 1) }),
      ],
    };
    const shoulder = shoulderOf(body, 1);
    const low = bentArm(
      shoulder,
      v(0.07, 0.2, shoulder.z + 0.03),
      v(-0.85, -0.3, 0.35),
      DOWN,
    ) as Arm & { grip: Vector3; elbow: Vector3 };
    const [from] = both(0.07, 0.036, 0.66);
    return {
      ...body,
      arms: [
        {
          grip: from.lerp(low.grip, p),
          elbow: v(0.1, 0, -1).lerp(low.elbow.normalize(), p),
          palm: DOWN,
        },
        { grip: v(-0.22, 0.036, 0.68), elbow: v(-0.5, 0.2, -1), palm: DOWN },
      ],
    };
  },
  props: () => [mat({ from: -0.9, to: 0.95 })],
  views: [
    view(
      'full',
      spot(0.35, 0.05),
      [336, 16, 3.7],
      'In a deep lunge, lower your elbow to the inside of your front foot.',
      'במכרע עמוק, מורידים את המרפק אל הצד הפנימי של כף הרגל הקדמית.',
    ),
    view(
      'hips',
      at.hips,
      [270, 10, 2.9],
      'The back leg stays long. You can add a turn with one arm to the ceiling.',
      'הרגל האחורית נשארת ארוכה. אפשר להוסיף סיבוב עם יד לתקרה.',
    ),
  ],
};

const ankleMobilization: Motion = {
  muscles: { main: ['calves'], helping: [] },
  tempo: [1.4, 0.7, 1.4, 0.4],
  pose: (p) => {
    const hips = v(0, lerp(0.88, 0.82, p), lerp(-0.14, 0.03, p));
    return grab(
      {
        hips,
        lean: lerp(6, 3, p),
        legs: [
          step(hips, 1, stand({ x: 0.1, z: 0.1, toesOut: 2 })),
          step(hips, -1, { ...heelsUp(lerp(8, 34, p), { x: -0.11, z: -0.36 }) }),
        ],
      },
      both(0.2, 1.22, 0.415),
      v(0.5, -1, -0.2),
      v(0, 0.2, 1),
    );
  },
  props: () => [wall(0.45)],
  views: [
    view(
      'full',
      spot(0.8, 0.05),
      [84, 6, 3.9],
      'Face a wall. Push your front knee forward past your toes, and return.',
      'עומדים מול קיר. דוחפים את הברך הקדמית קדימה מעבר לבהונות וחוזרים.',
    ),
    view(
      'feet',
      ({ legs }) => legs[0].end.clone(),
      [82, 8, 1.7],
      'The heel stays on the floor the whole time.',
      'העקב נשאר על הרצפה כל הזמן.',
    ),
  ],
};

const calfStretch: Motion = {
  muscles: { main: ['calves'], helping: [] },
  tempo: HOLD,
  pose: (p) => {
    const hips = v(0, lerp(0.85, 0.82, p), lerp(-0.34, -0.215, p));
    return grab(
      {
        hips,
        lean: lerp(14, 20, p),
        legs: [
          step(hips, 1, stand({ x: 0.1, z: -0.62, toesOut: 0 })),
          step(hips, -1, stand({ x: -0.1, z: -0.05, toesOut: 0 })),
        ],
      },
      both(0.2, 1.24, 0.33),
      v(0.45, -1, -0.2),
      v(0, 0.2, 1),
    );
  },
  props: () => [wall(0.365)],
  views: [
    view(
      'full',
      spot(0.8, -0.1),
      [82, 6, 4],
      'Lean on a wall with one leg behind. Bend the front knee and hold.',
      'נשענים על קיר עם רגל אחת מאחור. מכופפים את הברך הקדמית ומחזיקים.',
    ),
    view(
      'feet',
      ({ legs }) => legs[0].end.clone(),
      [84, 8, 1.9],
      'The back heel stays on the floor and the back knee stays straight.',
      'העקב האחורי נשאר על הרצפה והברך האחורית ישרה.',
    ),
  ],
};

/** The hips this high let a straight leg reach the floor `STRIDE / 2` in front and behind. */
const KICK = { hips: 0.915, length: 0.843, angle: 10 };
const STRIDE = 2 * KICK.length * Math.sin(degToRad(KICK.angle));
const frankenstein: Motion = {
  muscles: { main: ['hamstrings'], helping: ['quads', 'core', 'calves'] },
  tempo: [1.5, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const hips = v(0, KICK.hips, 0);
    const angle = track(t, [0, -KICK.angle], [0.52, 82], [1, KICK.angle]);
    const raised = track(t, [0.05, 0], [0.52, 1], [0.95, 0]);
    const a = degToRad(angle);
    const toes = degToRad(Math.max(0, angle - KICK.angle));
    const floor = KICK.hips - KICK.length * Math.cos(degToRad(KICK.angle));
    const arm = (amount: number, back: number): Arm => ({
      swing: lerp(4, amount, raised),
      out: lerp(7, back, raised),
      bend: 6,
    });
    return {
      hips,
      lean: 7 * raised,
      twist: 14 * raised,
      look: 4 * raised,
      arms: [arm(-22, 12), arm(88, -8)],
      legs: [
        {
          ankle: v(0.095, hips.y - KICK.length * Math.cos(a), KICK.length * Math.sin(a)),
          knee: v(0, Math.sin(a), Math.cos(a)),
          toes: v(0, Math.sin(toes), Math.cos(toes)),
        },
        {
          ankle: v(-0.095, floor, STRIDE * (0.5 - t)),
          knee: FORWARD,
          toes: FORWARD,
        },
      ],
    };
  },
  props: () => [floorMarks(STRIDE, (t) => -STRIDE * t)],
  views: [
    view(
      'full',
      spot(0.9, 0.1),
      [60, 8, 4.3],
      'Walk forward and swing a straight leg up towards the opposite hand.',
      'הולכים קדימה ומניפים רגל ישרה לכיוון היד הנגדית.',
    ),
    view(
      'back',
      at.core,
      [92, 6, 3],
      'Your back stays tall. Swing only as high as it feels good.',
      'הגב נשאר זקוף. מניפים רק עד הגובה שנעים.',
    ),
  ],
};

const lungeStretch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const hips = v(0, lerp(0.8, 0.62, p), lerp(-0.04, 0.1, p));
    return handsOnHips({
      hips,
      lean: lerp(2, -2, p),
      legs: [
        step(hips, 1, stand({ x: 0.1, z: 0.36, toesOut: 2 })),
        step(hips, -1, { ...heelsUp(42, { x: -0.1, z: -0.68 }), knee: v(0, -0.4, 1) }),
      ],
    });
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.7, 0),
      [70, 8, 4],
      'Stand with one foot far in front. Bend the front knee and move your hips forward.',
      'עומדים בפיסוק צעד ארוך. מכופפים את הברך הקדמית ודוחפים את האגן קדימה.',
    ),
    view(
      'hips',
      at.hips,
      [94, 6, 2.7],
      'Stay tall and feel the stretch in front of the back thigh.',
      'נשארים זקופים ומרגישים מתיחה בקדמת הירך האחורית.',
    ),
  ],
};

const warriorOne: Motion = {
  muscles: stretching,
  tempo: [2.1, 2.6, 1.9, 0.6],
  pose: (p) => {
    const hips = v(0, lerp(0.73, 0.56, p), lerp(-0.09, 0.04, p));
    const raised = track(p, [0, 0], [0.9, 1]);
    return {
      hips,
      lean: 0,
      curl: -7 * p,
      look: 12 * raised,
      arms: bothArms({ swing: lerp(6, 178, raised), out: lerp(8, 5, raised), bend: 5 }),
      legs: [
        step(hips, 1, stand({ x: 0.09, z: 0.42, toesOut: 0 })),
        step(hips, -1, {
          ankle: v(-0.11, BODY.ankleHeight, -0.6),
          knee: v(-0.3, 0, 1),
          toes: v(-0.6, 0, 0.8),
        }),
      ],
    };
  },
  props: () => [mat({ from: -0.9, to: 0.85 })],
  views: [
    view(
      'full',
      spot(0.9, 0),
      [60, 8, 4.6],
      'From a long step, bend the front knee and raise your arms above your head.',
      'מפיסוק ארוך, מכופפים את הברך הקדמית ומרימים ידיים מעל הראש.',
    ),
    view(
      'feet',
      at.feet,
      [80, 14, 3],
      'The back heel stays down and the back foot points a little outwards.',
      'העקב האחורי נשאר למטה וכף הרגל האחורית פונה מעט החוצה.',
    ),
  ],
};

export const stretches = {
  'ninety-degree-lat-stretch': latStretch,
  'kneeling-lat-stretch': kneelingLatStretch,
  'upward-dog': upwardDog,
  'standing-chest-stretch': chestStretch,
  'standing-shoulder-extension': shoulderExtension,
  'overhead-triceps-stretch': tricepsStretch,
  'neck-side-stretch': neckSide,
  'neck-flexion-extension': neckFlexion,
  'kneeling-hip-flexor-stretch': hipFlexorStretch,
  'kneeling-shin-stretch': shinStretch,
  'lunge-elbow-instep': elbowInstep,
  'ankle-mobilization': ankleMobilization,
  'standing-calf-stretch': calfStretch,
  'frankenstein-walk': frankenstein,
  'standing-lunge-stretch': lungeStretch,
  'warrior-one': warriorOne,
} satisfies Record<string, Motion>;
