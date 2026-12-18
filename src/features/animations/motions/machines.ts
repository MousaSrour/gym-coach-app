// Exercises on cables and machines, added with the ACE list as a guide.
import type { Vector3 } from 'three';
import type { Motion, Prop } from '../motion';
import { backrest, box, cable, moving, rods, seat } from '../props';
import { BODY, bothArms, bothLegs, type Skeleton } from '../skeleton';
import {
  at,
  both,
  FORWARD,
  frameAt,
  grab,
  handsOnHips,
  heelsUp,
  lerp,
  sitting,
  spot,
  stand,
  v,
  view,
  type Body,
} from './helpers';

const PALMS_IN = v(-1, 0, 0);
const upright: Body = { hips: v(0, 0.555, 0), lean: -8, legs: sitting() };
const chair = () => [...seat(upright.hips), backrest(upright.hips, upright.lean)];

/** A cable for each hand, from the same place on both sides. */
const twoCables = ({ x, y, z }: Vector3): Prop[] =>
  ([0, 1] as const).map((hand) =>
    cable({
      from: v(hand === 0 ? x : -x, y, z),
      post: z - 0.12,
      handle: 0.05,
      to: ({ arms }) => arms[hand].grip.clone(),
    }),
  );

// Chest ------------------------------------------------------------------------

/** Sitting with the back to two cables at `height`, pressing to a point in front. */
const seatedPress = (
  height: number,
  end: Vector3,
  muscles: Motion['muscles'],
  views: Motion['views'],
): Motion => ({
  muscles,
  tempo: [1.3, 0.3, 1.8, 0.4],
  pose: (p) => {
    const hand = v(0.34, 0.95, 0.12).lerp(end, p);
    return grab(upright, both(hand.x, hand.y, hand.z), v(0.9, -0.5, -0.7), v(0, -1, 0.1));
  },
  props: () => [...chair(), ...twoCables(v(0.62, height, -0.65))],
  views,
});

const seatedCablePress = seatedPress(
  1,
  v(0.17, 0.98, 0.49),
  { main: ['chest'], helping: ['triceps', 'shoulders'] },
  [
    view(
      'full',
      spot(0.8, -0.1),
      [50, 10, 4.2],
      'Push the handles straight forward at chest height, and return slowly.',
      'דוחפים את הידיות ישר קדימה בגובה החזה וחוזרים לאט.',
    ),
    view(
      'shoulders',
      at.chest,
      [20, 16, 2.3],
      'Shoulders stay low and against the pad.',
      'הכתפיים נשארות נמוכות וצמודות למשענת.',
    ),
  ],
);

const seatedInclinePress = seatedPress(
  0.3,
  v(0.17, 1.3, 0.4),
  { main: ['chest', 'shoulders'], helping: ['triceps'] },
  [
    view(
      'full',
      spot(0.8, -0.1),
      [50, 10, 4.2],
      'Push the handles forward and a little up, and return slowly.',
      'דוחפים את הידיות קדימה ומעט למעלה וחוזרים לאט.',
    ),
    view(
      'hands',
      at.hands,
      [75, 8, 2.4],
      'Hands finish at eye height. Wrists stay straight.',
      'הידיים מסיימות בגובה העיניים. שורש כף היד ישר.',
    ),
  ],
);

const seatedDeclinePress = seatedPress(
  1.8,
  v(0.17, 0.74, 0.44),
  { main: ['chest'], helping: ['triceps', 'shoulders'] },
  [
    view(
      'full',
      spot(0.9, -0.1),
      [50, 10, 4.4],
      'Push the handles forward and a little down, and return slowly.',
      'דוחפים את הידיות קדימה ומעט למטה וחוזרים לאט.',
    ),
    view(
      'chest',
      at.chest,
      [25, 14, 2.4],
      'Chest stays up. Feel the lower part of your chest work.',
      'החזה נשאר פתוח. מרגישים את החלק התחתון של החזה.',
    ),
  ],
);

const closeGripPress: Motion = {
  muscles: { main: ['chest', 'triceps'], helping: ['shoulders'] },
  tempo: [1.3, 0.3, 1.8, 0.4],
  pose: (p) => grab(upright, both(0.12, 0.94, lerp(0.19, 0.5, p)), v(0.35, -0.8, -0.8), PALMS_IN),
  props: () => [
    ...chair(),
    rods('rubber', 0.018, ({ arms }) =>
      arms.map(({ grip }) => [grip.clone().add(v(0, 0.08, 0)), grip.clone().add(v(0, -0.08, 0))]),
    ),
    rods('frame', 0.022, ({ arms }) =>
      arms.flatMap(({ grip }, i): [Vector3, Vector3][] => {
        const side = i === 0 ? 1 : -1;
        const corner = v(side * 0.42, grip.y + 0.08, grip.z + 0.05);
        return [
          [v(side * 0.42, 1.65, -0.15), corner],
          [corner, grip.clone().add(v(0, 0.08, 0))],
        ];
      }),
    ),
    rods('frame', 0.03, () => [
      [v(0.42, 1.65, -0.15), v(-0.42, 1.65, -0.15)],
      [v(0, 1.65, -0.15), v(0, 0.02, -0.42)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.85, 0.1),
      [52, 10, 3.9],
      'Hold the narrow handles and push them forward. Return slowly.',
      'אוחזים בידיות הצרות ודוחפים קדימה. חוזרים לאט.',
    ),
    view(
      'elbows',
      at.elbows,
      [40, 20, 2.3],
      'Elbows stay close to your body.',
      'המרפקים נשארים קרוב לגוף.',
    ),
  ],
};

const flyStance: Body = {
  hips: v(0, 0.89, -0.06),
  lean: 10,
  look: 6,
  legs: [
    stand({ x: 0.1, z: 0.2, toesOut: 4 }),
    { ankle: v(-0.12, 0.11, -0.33), knee: FORWARD, toes: v(-0.1, -0.15, 1) },
  ],
};

const highToLowFly: Motion = {
  muscles: { main: ['chest'], helping: ['shoulders', 'core'] },
  tempo: [1.4, 0.4, 2, 0.3],
  pose: (p) => ({
    ...flyStance,
    arms: bothArms({ swing: lerp(118, 48, p), out: lerp(64, 2, p), bend: 18, turn: 90, palm: 0 }),
  }),
  props: () => twoCables(v(1.05, 2, -0.3)),
  views: [
    view(
      'full',
      spot(1),
      [16, 8, 4.8],
      'Bring your hands down and together in front of your hips.',
      'מקרבים את הידיים זו לזו באלכסון למטה, מול האגן.',
    ),
    view(
      'elbows',
      at.chest,
      [12, 20, 2.7],
      'Elbows stay a little bent and do not change.',
      'המרפקים כפופים מעט ולא משנים זווית.',
    ),
  ],
};

const lowToHighFly: Motion = {
  muscles: { main: ['chest', 'shoulders'], helping: ['core'] },
  tempo: [1.4, 0.4, 2, 0.3],
  pose: (p) => ({
    ...flyStance,
    lean: 4,
    arms: bothArms({ swing: lerp(18, 94, p), out: lerp(42, 2, p), bend: 18, turn: 90, palm: 0 }),
  }),
  props: () => twoCables(v(1.05, 0.16, -0.3)),
  views: [
    view(
      'full',
      spot(0.95),
      [16, 8, 4.7],
      'Bring your hands up and together in front of your chest.',
      'מקרבים את הידיים זו לזו באלכסון למעלה, מול החזה.',
    ),
    view(
      'shoulders',
      at.chest,
      [12, 14, 2.6],
      "Shoulders stay low. Don't lift them with your hands.",
      'הכתפיים נשארות נמוכות ולא עולות יחד עם הידיים.',
    ),
  ],
};

// Back, shoulders and arms ---------------------------------------------------------

const rowSeat: Body = { hips: v(0, 0.555, 0), lean: 4, legs: sitting(0.4, 0.22) };

const highRowMachine: Motion = {
  muscles: { main: ['lats', 'upperBack'], helping: ['biceps', 'forearms'] },
  tempo: [1.2, 0.4, 1.8, 0.3],
  pose: (p) =>
    grab(
      rowSeat,
      both(lerp(0.26, 0.3, p), lerp(1.4, 1.05, p), lerp(0.42, 0.14, p)),
      v(0.45, -0.8, lerp(-0.2, -1, p)),
      PALMS_IN,
    ),
  props: () => {
    const along = v(0, 0.06, -0.05);
    return [
      ...seat(rowSeat.hips),
      box({ size: [0.24, 0.3, 0.07], at: [0, 0.86, 0.235], tilt: 4 }),
      rods('rubber', 0.018, ({ arms }) =>
        arms.map(({ grip }) => [grip.clone().add(along), grip.clone().sub(along)]),
      ),
      rods('frame', 0.022, ({ arms }) =>
        arms.map(({ grip }, i) => [v(i === 0 ? 0.3 : -0.3, 1.75, 0.8), grip.clone().add(along)]),
      ),
      rods('frame', 0.03, () => [
        [v(0.3, 1.75, 0.8), v(-0.3, 1.75, 0.8)],
        [v(0, 1.75, 0.8), v(0, 0.02, 0.8)],
        [v(0, 0.86, 0.26), v(0, 0.86, 0.8)],
        [v(0.25, 0.02, 0.8), v(-0.25, 0.02, 0.8)],
      ]),
    ];
  },
  views: [
    view(
      'full',
      spot(0.85, 0.25),
      [116, 10, 4],
      'Pull the handles down and back, pause, and return slowly.',
      'מושכים את הידיות למטה ולאחור, עוצרים וחוזרים לאט.',
    ),
    view(
      'back',
      at.chest,
      [155, 14, 2.4],
      'Squeeze your shoulder blades together. Chest stays on the pad.',
      'מקרבים את השכמות. החזה נשאר צמוד למשענת.',
    ),
  ],
};

const lateralRaiseMachine: Motion = {
  muscles: { main: ['shoulders'], helping: ['upperBack'] },
  tempo: [1.2, 0.4, 1.8, 0.3],
  pose: (p) => ({
    ...upright,
    lean: -2,
    arms: bothArms({ swing: 4, out: lerp(12, 84, p), bend: 88, palm: 90 }),
  }),
  props: () => {
    /** On the outside of each arm, just above the elbow. */
    const pads = ({ arms }: Skeleton) =>
      arms.map(({ start, joint }, i) => {
        const along = joint.clone().sub(start).normalize();
        const outside = v(-along.y, along.x, 0).multiplyScalar(i === 0 ? 1 : -1);
        return joint.clone().addScaledVector(along, -0.05).addScaledVector(outside, 0.09);
      });
    const pivot = (i: number) => v(i === 0 ? 0.2 : -0.2, 1.01, -0.27);
    return [
      ...seat(upright.hips),
      backrest(upright.hips, -2),
      rods('padding', 0.045, (body) =>
        pads(body).map((pad) => [pad.clone().add(v(0, 0, -0.08)), pad.clone().add(v(0, 0, 0.12))]),
      ),
      rods('frame', 0.02, (body) =>
        pads(body).flatMap((pad, i): [Vector3, Vector3][] => {
          const corner = pad.clone().setZ(-0.27);
          return [
            [pivot(i), corner],
            [corner, pad.clone().add(v(0, 0, -0.08))],
          ];
        }),
      ),
      rods('frame', 0.03, () => [
        [pivot(0), pivot(1)],
        [v(0, 1.01, -0.27), v(0, 0.02, -0.27)],
      ]),
    ];
  },
  views: [
    view(
      'full',
      spot(0.8),
      [25, 10, 3.8],
      'Push the pads out and up with your elbows, to shoulder height.',
      'דוחפים את הכריות עם המרפקים לצדדים ולמעלה, עד גובה הכתפיים.',
    ),
    view(
      'shoulders',
      at.chest,
      [8, 10, 2.5],
      'Shoulders stay away from your ears. Lower slowly.',
      'הכתפיים רחוקות מהאוזניים. מורידים לאט.',
    ),
  ],
};

const tricepsMachine: Motion = {
  muscles: { main: ['triceps'], helping: ['forearms'] },
  tempo: [1.2, 0.4, 1.9, 0.3],
  pose: (p) => ({
    hips: v(0, 0.6, -0.05),
    lean: 12,
    arms: bothArms({ swing: 60, out: -2, bend: lerp(112, 8, p), palm: 90 }),
    legs: bothLegs({ ...stand({ x: 0.2, z: 0.32 }), knee: v(0.1, 1, 1) }),
  }),
  props: () => [
    ...seat(v(0, 0.6, -0.1)),
    box({ size: [0.56, 0.46, 0.07], at: [0, 0.79, 0.235], tilt: -45 }),
    rods('rubber', 0.018, ({ arms }) =>
      arms.map(({ grip, lowerFront }) => [
        grip.clone().addScaledVector(lowerFront, 0.07),
        grip.clone().addScaledVector(lowerFront, -0.07),
      ]),
    ),
    // The arms of the machine turn around the same line as the elbows.
    rods('frame', 0.022, ({ arms }) =>
      arms.flatMap(({ joint, grip, lowerFront }, i): [Vector3, Vector3][] => {
        const x = i === 0 ? 0.34 : -0.34;
        const end = grip.clone().addScaledVector(lowerFront, -0.07);
        return [
          [joint.clone().setX(x), end.clone().setX(x)],
          [end.clone().setX(x), end],
        ];
      }),
    ),
    rods('frame', 0.03, ({ arms }) => [
      [arms[0].joint.clone().setX(0.34), v(0.34, 0.02, 0.36)],
      [arms[1].joint.clone().setX(-0.34), v(-0.34, 0.02, 0.36)],
      [v(0.34, 0.02, 0.36), v(-0.34, 0.02, 0.36)],
      [v(0, 0.75, 0.26), v(0, 0.02, 0.36)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.75, 0.15),
      [58, 8, 3.8],
      'Rest your arms on the pad and push the handles down until your arms are straight.',
      'מניחים את הזרועות על הכרית ודוחפים את הידיות עד יישור הידיים.',
    ),
    view(
      'elbows',
      at.elbows,
      [75, 14, 2.2],
      'Upper arms stay on the pad. Return slowly.',
      'הזרועות נשארות על הכרית. חוזרים לאט.',
    ),
  ],
};

// Legs and glutes ---------------------------------------------------------------------

const STEP = 0.14;
const calfRaiseMachine: Motion = {
  muscles: { main: ['calves'], helping: [] },
  tempo: [1, 0.6, 1.5, 0.3],
  pose: (p) => {
    const leg = heelsUp(lerp(-16, 38, p), { x: 0.11, z: -0.03 });
    leg.ankle.y += STEP;
    const body: Body = {
      hips: v(0, leg.ankle.y + 0.846, lerp(-0.05, 0.03, p)),
      lean: 0,
      legs: bothLegs(leg),
    };
    const { y, z } = frameAt(body, BODY.shoulderHeight).origin;
    return grab(body, both(0.2, y + 0.1, z + 0.27), v(0.6, -1, 0), PALMS_IN);
  },
  props: () => {
    const onShoulder = (side: number, forward: number) => (body: Skeleton) =>
      body.spine(BODY.shoulderHeight).origin.add(v(side * 0.18, 0.1, forward));
    return [
      box({ size: [0.5, STEP, 0.2], at: [0, STEP / 2, 0.19], kind: 'frame' }),
      ...[1, -1].map((side) =>
        moving(box({ size: [0.12, 0.07, 0.2], at: [0, 0, 0] }), onShoulder(side, 0)),
      ),
      rods('frame', 0.02, (body) =>
        [1, -1].map((side) => [onShoulder(side, 0.08)(body), v(side * 0.2, 1.5, 0.78)]),
      ),
      rods('frame', 0.03, () => [
        [v(0.2, 1.5, 0.78), v(-0.2, 1.5, 0.78)],
        [v(0, 1.75, 0.78), v(0, 0.02, 0.78)],
        [v(0, 0.02, 0.1), v(0, 0.02, 0.78)],
        [v(0.28, 0.02, 0.78), v(-0.28, 0.02, 0.78)],
      ]),
    ];
  },
  views: [
    view(
      'full',
      spot(0.95, 0.15),
      [66, 8, 4.4],
      'Push up high onto your toes, pause, and let your heels sink slowly.',
      'עולים גבוה על קצות האצבעות, עוצרים ומורידים את העקבים לאט.',
    ),
    view(
      'feet',
      at.feet,
      [80, 8, 1.7],
      'Only the front of your feet is on the step, so the heels can go low.',
      'רק קדמת כף הרגל על המדרגה, כדי שהעקבים ירדו נמוך.',
    ),
  ],
};

// The foot pushes a plate that slides back along a rail.
const KICK_FROM = v(0.1, 0.42, 0.05);
const KICK_TO = v(0.1, 0.33, -0.66);
const KICK_TOES = v(0, -0.8, 0.6);
/** From the ankle to the middle of the plate. */
const TO_PLATE = KICK_TOES.clone()
  .multiplyScalar(0.06)
  .add(v(0, -0.06, -0.08));
/** A point on the rail, a little before or after where the plate goes. */
const onRail = (ankle: Vector3, past: number) =>
  ankle
    .clone()
    .add(TO_PLATE)
    .setX(0.25)
    .addScaledVector(KICK_TO.clone().sub(KICK_FROM).normalize(), past);

const kickbackMachine: Motion = {
  muscles: { main: ['glutes'], helping: ['hamstrings', 'quads'] },
  tempo: [1.2, 0.4, 1.8, 0.3],
  pose: (p) =>
    grab(
      {
        hips: v(0, 0.9, -0.1),
        lean: 30,
        look: 8,
        legs: [
          { ankle: KICK_FROM.clone().lerp(KICK_TO, p), knee: v(0, 0.1, 1), toes: KICK_TOES },
          stand({ x: -0.08, z: -0.06, toesOut: -2 }),
        ],
      },
      both(0.2, 1.1, 0.5),
      v(0.7, -1, 0),
      PALMS_IN,
    ),
  props: () => {
    const plate = ({ legs }: Skeleton) => legs[0].end.clone().add(TO_PLATE);
    const [front, rear] = [onRail(KICK_FROM, -0.1), onRail(KICK_TO, 0.1)];
    return [
      moving(box({ size: [0.15, 0.25, 0.03], at: [0, 0, 0], tilt: -36.9 }), plate),
      rods('frame', 0.02, (body) => [[plate(body), plate(body).setX(0.25)]]),
      rods('steel', 0.016, () => [[front, rear]]),
      box({ size: [0.28, 0.4, 0.07], at: [0, 1.1, 0.22], tilt: 30 }),
      rods('rubber', 0.018, () => [
        [v(0.2, 1.03, 0.5), v(0.2, 1.17, 0.5)],
        [v(-0.2, 1.03, 0.5), v(-0.2, 1.17, 0.5)],
      ]),
      rods('frame', 0.028, () => [
        [v(0, 1.08, 0.24), v(0, 1.03, 0.55)],
        [v(0.2, 1.03, 0.52), v(-0.2, 1.03, 0.52)],
        [v(0, 1.2, 0.55), v(0, 0.02, 0.55)],
        [front, front.clone().setY(0.02)],
        [rear, rear.clone().setY(0.02)],
        [v(0.25, 0.02, 0.55), v(0.25, 0.02, -0.9)],
        [v(0.25, 0.02, 0.55), v(-0.25, 0.02, 0.55)],
      ]),
    ];
  },
  views: [
    view(
      'full',
      spot(0.75, -0.1),
      [74, 8, 4.1],
      'Push the plate back until your hip is straight, then return slowly.',
      'דוחפים את המשטח לאחור עד יישור הירך וחוזרים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [100, 10, 2.6],
      "Squeeze your glutes. Don't arch your lower back.",
      'מכווצים את הישבן. לא מקשיתים את הגב התחתון.',
    ),
  ],
};

const cableHipAbduction: Motion = {
  muscles: { main: ['glutes'], helping: ['core'] },
  tempo: [1.2, 0.4, 1.8, 0.3],
  pose: (p) =>
    handsOnHips({
      hips: v(0, 0.925, -0.03),
      lean: 0,
      legs: [
        { swing: 10, out: lerp(-2, 34, p), bend: 4, point: -6 },
        stand({ x: -0.08, z: -0.03, toesOut: -4 }),
      ],
    }),
  props: () => [
    cable({
      from: v(-1, 0.16, 0.22),
      post: 0.34,
      handle: 0,
      to: ({ legs }) => legs[0].end.clone(),
    }),
    rods('rubber', 0.06, ({ legs: [{ end, joint }] }) => [
      [end.clone().lerp(joint, 0.04), end.clone().lerp(joint, 0.12)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.85, 0),
      [14, 8, 4.4],
      'Move the leg that is far from the machine out to the side, and return slowly.',
      'מרחיקים לצד את הרגל הרחוקה מהמכונה וחוזרים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [4, 8, 2.8],
      "Stand tall. Don't lean to the other side.",
      'עומדים זקוף. לא נוטים לצד השני.',
    ),
  ],
};

export const machines = {
  'seated-cable-chest-press': seatedCablePress,
  'seated-incline-cable-press': seatedInclinePress,
  'seated-decline-cable-press': seatedDeclinePress,
  'close-grip-chest-press-machine': closeGripPress,
  'high-to-low-cable-fly': highToLowFly,
  'low-to-high-cable-fly': lowToHighFly,
  'high-row-machine': highRowMachine,
  'lateral-raise-machine': lateralRaiseMachine,
  'triceps-extension-machine': tricepsMachine,
  'standing-calf-raise-machine': calfRaiseMachine,
  'glute-kickback-machine': kickbackMachine,
  'cable-hip-abduction': cableHipAbduction,
} satisfies Record<string, Motion>;
