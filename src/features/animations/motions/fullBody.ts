import type { Vector3 } from 'three';
import type { Motion } from '../motion';
import { ball, barbell, betweenHands, box, dumbbells, floorMarks } from '../props';
import { bothArms, bothLegs, solve, type Pose } from '../skeleton';
import { gait } from './gait';
import { at, both, degToRad, frameAt, grab, heelsUp, lerp, spot, track, v, view } from './helpers';
import { squat } from './squats';

const burpee: Motion = {
  muscles: { main: ['quads', 'chest', 'core'], helping: ['shoulders', 'triceps', 'glutes'] },
  tempo: [4, 0, 0, 0],
  isCycle: true,
  // Stand, crouch (0.15), plank (0.3 to 0.4), crouch (0.53), jump (0.8), land.
  pose: (t) => {
    const heel = track(
      t,
      ...([
        [0, 0],
        [0.14, 35],
        [0.31, 70],
        [0.39, 70],
        [0.55, 35],
        [0.65, 0],
        [0.72, 45],
        [0.89, 40],
        [0.95, 0],
      ] as [number, number][]),
    );
    const back = track(t, [0.14, 0], [0.31, 1], [0.39, 1], [0.55, 0]);
    const inAir = t > 0.72 && t < 0.9 ? (t - 0.72) / 0.18 : 0;
    const jump = 4 * 0.2 * inAir * (1 - inAir);
    const leg = heelsUp(heel, { x: lerp(0.11, 0.08, back), z: lerp(-0.1, -1.02, back) });
    leg.ankle.y += jump + 0.05 * Math.sin(Math.PI * back);
    leg.knee = v(0.15, 0, 1);
    // From the crouch to the plank the hips go up and forward in an arc.
    const hop = 0.12 * Math.sin(Math.PI * back);

    const fingers = degToRad(track(t, [0, -85], [0.13, 0], [0.55, 0], [0.79, 85], [1, -85]));
    const standing = track(t, [0, 1], [0.14, 0], [0.55, 0], [0.7, 1]);
    const height = track(t, [0.55, 0.925], [0.7, 0.98], [0.89, 0.98], [0.95, 0.84], [1, 0.925]);
    return grab(
      {
        hips: v(
          0,
          lerp(lerp(0.45, 0.442, back) + hop, height, standing) + jump,
          lerp(lerp(-0.24, -0.015, back), -0.1, standing),
        ),
        lean: lerp(73, track(t, [0.89, 0], [0.95, 14], [1, 0]), standing),
        look: 8 * (1 - standing),
        legs: bothLegs(leg),
      },
      both(
        0.22,
        track(t, [0, 0.8], [0.14, 0.032], [0.54, 0.032], [0.8, 1.9], [0.83, 1.9], [1, 0.8]) + jump,
        track(t, [0, 0.02], [0.14, 0.42], [0.54, 0.42], [0.79, 0], [1, 0.02]),
      ),
      v(0.6, -0.1, -1).lerp(v(1, -0.8, 0.4), track(t, [0.55, 0], [0.7, 1], [0.86, 1], [1, 0])),
      v(0, -Math.cos(fingers), Math.sin(fingers)),
    );
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.95),
      [62, 8, 4.9],
      'Hands down, jump back to a plank, jump in again, and jump up.',
      'ידיים לרצפה, קופצים לאחור לפלאנק, קופצים חזרה ואז למעלה.',
    ),
    view(
      'core',
      at.core,
      [88, 8, 3.2],
      "In the plank, tighten your belly so your back doesn't sag.",
      'בפלאנק אוספים את הבטן כדי שהגב לא ישקע.',
    ),
    view(
      'feet',
      at.feet,
      [60, 14, 2.6],
      'Land softly. To make it easier, step back instead of jumping.',
      'נוחתים ברכות. כדי להקל, צועדים לאחור במקום לקפוץ.',
    ),
  ],
};

const thruster: Motion = {
  muscles: { main: ['quads', 'glutes', 'shoulders'], helping: ['triceps', 'core'] },
  tempo: [1.4, 0.4, 2, 0.3],
  pose: (p) => {
    const down = track(p, [0, 1], [0.62, 0]);
    const body = squat(down, { lean: 22, back: 0.24 });
    const { origin, up, forward } = frameAt(body, 0.47);
    const rack = origin.addScaledVector(up, 0.03).addScaledVector(forward, 0.11);
    const press = track(p, [0.42, 0], [1, 1]);
    const side = lerp(0.25, 0.19, press);
    return grab(
      body,
      both(side, lerp(rack.y, 1.97, press), lerp(rack.z, -0.02, press)),
      v(0.6, -1, lerp(0.7, 0.2, press)),
      v(-1, 0, 0),
    );
  },
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(1.02),
      [42, 6, 4.6],
      'Rise from the squat and press the dumbbells up in one movement.',
      'עולים מהסקוואט ודוחפים את המשקולות למעלה בתנועה אחת.',
    ),
    view(
      'knees',
      at.knees,
      [15, 8, 2.6],
      'Knees in the direction of your toes, heels on the floor.',
      'הברכיים בכיוון האצבעות, העקבים על הרצפה.',
      'kneesOverToes',
    ),
    view(
      'back',
      at.core,
      [94, 5, 3.2],
      'Use the push of your legs. Keep your back straight.',
      'משתמשים בדחיפה של הרגליים. הגב ישר.',
      'straightBack',
    ),
  ],
};

const CARRY = {
  speed: 0.52,
  front: 0.27,
  stance: 1.16,
  lift: 0.05,
  lean: 3,
  arms: { swing: 0, bend: 5 },
  hips: (t: number) => 0.878 + 0.038 * Math.sin(Math.PI * t),
};
const farmersCarry: Motion = {
  muscles: { main: ['forearms', 'core', 'upperBack'], helping: ['glutes', 'quads', 'calves'] },
  tempo: [0.72, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => gait(t, CARRY, bothArms({ swing: 3, out: 8, bend: 5 })),
  props: () => [dumbbells(), floorMarks(CARRY.speed / 2, (t) => -CARRY.speed * t)],
  views: [
    view(
      'full',
      spot(0.85),
      [42, 8, 4],
      'Hold heavy dumbbells and walk tall, with short steps.',
      'אוחזים משקולות כבדות והולכים זקוף, בצעדים קצרים.',
    ),
    view(
      'shoulders',
      at.chest,
      [12, 8, 2.4],
      'Shoulders back and low. Arms long at your sides.',
      'הכתפיים לאחור ונמוכות. הידיים ארוכות לצדי הגוף.',
    ),
    view(
      'core',
      at.core,
      [90, 5, 2.9],
      "Tighten your belly and don't lean to the side.",
      'אוספים את הבטן ולא נוטים הצידה.',
      'straightBack',
    ),
  ],
};

const powerClean: Motion = {
  muscles: {
    main: ['glutes', 'hamstrings', 'quads', 'upperBack'],
    helping: ['shoulders', 'calves', 'forearms', 'lowerBack'],
  },
  tempo: [2.5, 0.3, 2.5, 0.3],
  // Floor, straight body on the toes (0.5), under the bar (0.78), standing.
  pose: (p) => {
    const body = {
      hips: v(
        0,
        track(p, [0, 0.54], [0.5, 0.96], [0.78, 0.76], [1, 0.925]),
        track(p, [0, -0.32], [0.5, 0], [0.78, -0.18], [1, -0.04]),
      ),
      lean: track(p, [0, 52], [0.3, 46], [0.5, -4], [0.78, 14], [1, 2]),
      look: track(p, [0, 10], [0.5, 0]),
      legs: bothLegs({
        ...heelsUp(track(p, [0.36, 0], [0.5, 24], [0.62, 22], [0.74, 0]), { x: 0.14 }),
        knee: v(0.25, 0, 1),
      }),
    };
    const { origin, up, forward } = frameAt(body, 0.47);
    const rack = origin.addScaledVector(up, 0.02).addScaledVector(forward, 0.145);
    const caught = track(p, [0.56, 0], [0.78, 1]);
    const bar = v(
      0.26,
      track(p, [0, 0.225], [0.5, 0.86], [0.7, 1.28]),
      track(p, [0, 0.06], [0.5, 0.12], [0.7, 0.17]),
    );
    const grip = bar.lerp(rack.setX(0.26), caught);
    return grab(
      body,
      both(grip.x, grip.y, grip.z),
      v(
        1,
        track(p, [0.45, 0], [0.64, 0.3], [0.84, -0.1]),
        track(p, [0.42, -1], [0.64, -0.1], [0.84, 1.2]),
      ),
      v(-0.1 * caught, lerp(0.05, 1, caught), lerp(-1, 0.25, caught)),
    );
  },
  props: () => [barbell({ plates: 0.22 })],
  views: [
    view(
      'full',
      spot(0.9),
      [46, 8, 4.4],
      'Lift the bar close to your body, then jump under it and catch it on your shoulders.',
      'מרימים את המוט קרוב לגוף, ואז נכנסים מתחתיו ותופסים על הכתפיים.',
    ),
    view(
      'back',
      at.core,
      [132, 12, 3.3],
      'Start like a deadlift, with a flat back.',
      'מתחילים כמו בדדליפט, עם גב ישר.',
      'straightBack',
    ),
    view(
      'elbows',
      at.chest,
      [28, 8, 3],
      'Turn your elbows forward quickly to catch the bar.',
      'מעבירים את המרפקים קדימה מהר כדי לתפוס את המוט.',
    ),
  ],
};

export const HEAVY_BALL = 0.14;
/** The ball is in the hands, except between two moments, when it flies on its own. */
export function thrown(
  pose: (time: number) => Pose,
  leaves: number,
  returns: number,
  flight: (u: number, from: Vector3, to: Vector3) => Vector3,
) {
  const [from, to] = [leaves, returns].map((time) => betweenHands(solve(pose(time))));
  return ball(HEAVY_BALL, (body, time) =>
    time < leaves || time > returns
      ? betweenHands(body)
      : flight((time - leaves) / (returns - leaves), from!, to!),
  );
}
/** How far from the middle of the ball each hand is. */
export const onBall = HEAVY_BALL + 0.012;

const slamPose = (t: number): Pose => {
  const heel = track(t, [0.12, 0], [0.27, 30], [0.4, 0]);
  return grab(
    {
      hips: v(
        0,
        track(t, [0, 0.91], [0.27, 0.97], [0.47, 0.66], [0.7, 0.45], [0.96, 0.91]),
        track(t, [0, -0.05], [0.27, 0.02], [0.47, -0.24], [0.7, -0.3], [0.96, -0.05]),
      ),
      lean: track(t, [0, 6], [0.27, -7], [0.47, 52], [0.7, 64], [0.96, 6]),
      legs: bothLegs({ ...heelsUp(heel, { x: 0.18 }), knee: v(0.35, 0, 1) }),
    },
    both(
      onBall,
      track(t, [0, 1.08], [0.27, 1.95], [0.47, 0.75], [0.55, 0.62], [0.7, 0.15], [0.98, 1.08]),
      // Around the face on the way up.
      track(
        t,
        [0, 0.3],
        [0.14, 0.4],
        [0.27, 0],
        [0.38, 0.42],
        [0.47, 0.5],
        [0.7, 0.42],
        [0.98, 0.3],
      ),
    ),
    v(0.8, -0.6, 0),
    v(-1, 0, 0),
  );
};
const medicineBallSlam: Motion = {
  muscles: { main: ['core', 'lats'], helping: ['shoulders', 'glutes', 'quads'] },
  tempo: [2.8, 0, 0, 0],
  isCycle: true,
  pose: slamPose,
  props: () => [
    thrown(slamPose, 0.46, 0.7, (u, from, to) => {
      // Down to the floor, then one small bounce.
      const fall = Math.min(1, u / 0.25);
      const bounce = Math.max(0, (u - 0.25) / 0.75);
      const y = lerp(from.y, HEAVY_BALL, fall ** 1.4) + 0.5 * bounce * (1 - bounce);
      return v(0, lerp(y, to.y, bounce), lerp(from.z, to.z, u));
    }),
  ],
  views: [
    view(
      'full',
      spot(0.98),
      [55, 6, 4.6],
      'Lift the ball above your head and throw it hard at the floor.',
      'מרימים את הכדור מעל הראש וזורקים חזק לרצפה.',
    ),
    view(
      'core',
      at.core,
      [75, 8, 3.2],
      'The power comes from your belly and back, not only your arms.',
      'הכוח מגיע מהבטן ומהגב, לא רק מהידיים.',
    ),
    view(
      'knees',
      at.knees,
      [60, 8, 2.8],
      'Bend your knees to pick the ball up.',
      'מכופפים ברכיים כדי להרים את הכדור.',
    ),
  ],
};

const TARGET_WALL = 0.95;
const wallBallPose = (t: number): Pose => {
  const down = track(t, [0, 0], [0.24, 1], [0.42, 0]);
  const body = squat(down, { lean: 24, back: 0.24 });
  const { origin, up, forward } = frameAt(body, 0.38);
  const chest = origin.addScaledVector(up, 0.02).addScaledVector(forward, 0.28);
  const above = track(t, [0.32, 0], [0.46, 1], [0.74, 1], [0.94, 0]);
  return grab(
    body,
    both(onBall, lerp(chest.y, 1.88, above), lerp(chest.z, 0.2, above)),
    v(0.7, -1, 0.1),
    v(-1, 0, 0),
  );
};
const wallBall: Motion = {
  muscles: { main: ['quads', 'glutes', 'shoulders'], helping: ['core', 'triceps'] },
  tempo: [2.8, 0, 0, 0],
  isCycle: true,
  pose: wallBallPose,
  props: () => [
    box({ size: [1.3, 2.75, 0.06], at: [0, 1.375, TARGET_WALL + 0.03], kind: 'frame' }),
    thrown(wallBallPose, 0.46, 0.74, (u, from, to) => {
      const hit = v(0, 2.5, TARGET_WALL - HEAVY_BALL);
      const [a, b, part] = u < 0.5 ? [from, hit, u * 2] : [hit, to, u * 2 - 1];
      const height = u < 0.5 ? 1 - (1 - part) ** 2 : part ** 2;
      return v(0, lerp(a.y, b.y, height), lerp(a.z, b.z, part));
    }),
  ],
  views: [
    view(
      'full',
      spot(1.25, 0.25),
      [104, 4, 5.4],
      'Squat with the ball, stand up and throw it at the wall, then catch it.',
      'יורדים לסקוואט עם הכדור, עולים וזורקים אותו לקיר, ותופסים.',
    ),
    view(
      'knees',
      at.knees,
      [60, 8, 2.8],
      'Go down into a full squat every time.',
      'יורדים לסקוואט מלא בכל פעם.',
    ),
    view(
      'hands',
      at.chest,
      [112, 8, 3.2],
      'Catch the ball in front of your chest and go straight into the next squat.',
      'תופסים את הכדור מול החזה וממשיכים ישר לסקוואט הבא.',
    ),
  ],
};

export const fullBody = {
  burpee,
  'dumbbell-thruster': thruster,
  'farmers-carry': farmersCarry,
  'power-clean': powerClean,
  'medicine-ball-slam': medicineBallSlam,
  'wall-ball-throw': wallBall,
} satisfies Record<string, Motion>;
