import type { Vector3 } from 'three';
import type { Motion } from '../motion';
import { ramp } from '../muscles';
import { agilityLadder, cone, hurdle, passing, tape } from '../props';
import { bothArms, type Arm, type Leg, type Pose } from '../skeleton';
import { at, heelsUp, lerp, spot, step, track, v, view } from './helpers';

type Side = 1 | -1;

// ---------------------------------------------------------------- Running

interface Run {
  /** Where the body is on the floor, at a moment of the repetition from 0 to 1. */
  path: (time: number) => Vector3;
  /** Steps in one repetition, an even number. The left foot goes first. */
  steps: number;
  /** How long a foot stays down, where 1 is one step. Above 1 is walking. */
  stance: number;
  /** How high the foot swings. */
  lift: number;
  /** From the middle to each foot. */
  width: number;
  /** Where a foot lands, if not under the body. `count` is how many steps that foot did before. */
  place?: (side: Side, count: number) => Vector3;
  hips: number;
  lean: number;
  arms: { swing: number; bend: number };
}

const PUSH_OFF = 34;
const LANDING = 8;

/**
 * Running or walking along a path while facing forward, with feet that stay
 * where they land. When the path doesn't end where it starts, the floor moves
 * and the person stays in the picture.
 */
function run(t: number, { path, steps, stance, lift, width, place, hips, lean, arms }: Run): Pose {
  const each = path(1).sub(path(0));
  const onPath = (time: number) => {
    const whole = Math.floor(time);
    return path(time - whole).addScaledVector(each, whole);
  };
  const floor = each.clone().multiplyScalar(t);
  const bounce = Math.cos(2 * Math.PI * steps * t);
  const body = onPath(t).sub(floor);
  const pelvis = body.clone().setY(hips + 0.018 * bounce * (stance < 1 ? 1 : -1));

  const leg = (side: Side): Leg => {
    const landing = (count: number) => {
      if (place) return place(side, count);
      const time = (2 * count + (side === 1 ? 0.5 : 1.5)) / steps;
      return onPath(time).add(v(side * width, 0, 0));
    };
    // Counts this foot's steps. At a whole number it is in the middle of standing.
    const u = (t * steps - (side === 1 ? 0.5 : 1.5)) / 2;
    const half = stance / 4;
    const count = Math.floor(u + half);
    const since = u - count;
    const ankleAt = (angle: number, { x, z }: Vector3) =>
      heelsUp(angle, { x: 0, z: -0.04 }).ankle.add(v(x, 0, z));
    let angle: number;
    let ankle: Vector3;
    if (since < half) {
      angle =
        PUSH_OFF * ramp(since, half * 0.1, half) + LANDING * (1 - ramp(since, -half, -half * 0.4));
      ankle = ankleAt(angle, landing(count));
    } else {
      const swing = (since - half) / (1 - 2 * half);
      angle = lerp(PUSH_OFF, LANDING, ramp(swing, 0, 0.8));
      ankle = ankleAt(PUSH_OFF, landing(count)).lerp(
        ankleAt(LANDING, landing(count + 1)),
        ramp(swing, 0, 1),
      );
      ankle.y += lift * Math.sin(Math.PI * swing);
    }
    const { toes } = heelsUp(angle);
    return step(pelvis, side, { ankle: ankle.sub(floor), toes, knee: v(side * 0.08, 0, 1) });
  };
  // Each arm goes forward with the other leg.
  const swing = arms.swing * Math.cos(Math.PI * (t * steps - 0.5));
  const arm = (angle: number): Arm => ({ swing: angle + lean, out: 8, bend: arms.bend, palm: 90 });
  return {
    hips: pelvis,
    lean,
    look: lean * 0.5,
    twist: -swing * 0.2,
    arms: [arm(-swing), arm(swing)],
    legs: [leg(1), leg(-1)],
  };
}

const straight = (length: number) => (t: number) => v(0, 0, length * t);
const sideways = (length: number) => (t: number) => v(length * t, 0, 0);
const RUNNING = { stance: 0.8, hips: 0.85, lean: 9, arms: { swing: 34, bend: 88 } };
const SHUFFLING = { stance: 1, hips: 0.78, lean: 22, arms: { swing: 10, bend: 80 } };

const CELL = 0.42;
const ladderForward: Motion = {
  muscles: { main: ['calves', 'quads'], helping: ['hamstrings', 'glutes', 'core'] },
  tempo: [0.62, 0, 0, 0],
  isCycle: true,
  pose: (t) => run(t, { ...RUNNING, path: straight(2 * CELL), steps: 2, lift: 0.17, width: 0.085 }),
  props: () => agilityLadder({ axis: 'z', spacing: CELL, count: 6, offset: (t) => -2 * CELL * t }),
  views: [
    view(
      'full',
      spot(0.85, 0.05),
      [42, 14, 4.7],
      'Run along the ladder with one foot in each square. Light, quick steps.',
      'רצים לאורך הסולם עם כף רגל אחת בכל משבצת. צעדים קלים ומהירים.',
    ),
    view(
      'feet',
      spot(0.25),
      [35, 24, 2.8],
      'Land on the front of your foot. Try not to touch the ladder.',
      'נוחתים על קדמת כף הרגל. משתדלים לא לגעת בסולם.',
    ),
  ],
};

/** Both feet in every gap of a row that lies across, one after the other. */
const inEveryGap = (gap: number, apart: number) => (side: Side, count: number) =>
  v((count + 0.5) * gap + side * apart, 0, 0);

const ladderLateral: Motion = {
  muscles: { main: ['calves', 'quads', 'glutes'], helping: ['adductors', 'core'] },
  tempo: [0.66, 0, 0, 0],
  isCycle: true,
  pose: (t) =>
    run(t, {
      ...SHUFFLING,
      path: sideways(CELL),
      steps: 2,
      lift: 0.1,
      width: 0.1,
      place: inEveryGap(CELL, 0.1),
    }),
  props: () => agilityLadder({ axis: 'x', spacing: CELL, count: 6, offset: (t) => -CELL * t }),
  views: [
    view(
      'full',
      spot(0.8, 0.05),
      [20, 16, 4.7],
      'Move sideways along the ladder. Both feet touch every square.',
      'נעים הצידה לאורך הסולם. שתי הרגליים נוגעות בכל משבצת.',
    ),
    view(
      'feet',
      spot(0.2),
      [12, 26, 2.8],
      'Quick, light steps on the front of your feet. Then go back the other way.',
      'צעדים מהירים וקלים על קדמת כף הרגל. אחר כך חוזרים לצד השני.',
    ),
  ],
};

const WIDE_CELL = 0.46;
const ladderEveryWay: Motion = {
  muscles: { main: ['calves', 'quads', 'glutes'], helping: ['adductors', 'hamstrings', 'core'] },
  tempo: [1.3, 0, 0, 0],
  isCycle: true,
  // In, in, out, out: forward into a square, then sideways out of it.
  pose: (t) =>
    run(t, {
      ...SHUFFLING,
      stance: 1.1,
      path: straight(WIDE_CELL),
      steps: 4,
      lift: 0.1,
      width: 0.1,
      place: (side, count) =>
        v(side * (count % 2 === 0 ? 0.1 : 0.36), 0, (Math.floor(count / 2) + 0.5) * WIDE_CELL),
    }),
  props: () =>
    agilityLadder({ axis: 'z', spacing: WIDE_CELL, count: 6, offset: (t) => -WIDE_CELL * t }),
  views: [
    view(
      'full',
      spot(0.8, 0.05),
      [24, 18, 4.7],
      'Both feet in the square, then both feet out to the sides. Move forward and repeat.',
      'שתי רגליים בתוך המשבצת, ואז שתיהן החוצה לצדדים. מתקדמים וחוזרים.',
    ),
    view(
      'feet',
      spot(0.2),
      [12, 30, 2.8],
      'In, in, out, out. Start slowly and speed up later.',
      'פנימה, פנימה, החוצה, החוצה. מתחילים לאט ומגבירים בהמשך.',
    ),
  ],
};

const STRIDE = 0.56;
const coneStepOver: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['core', 'calves', 'hamstrings'] },
  tempo: [2.2, 0, 0, 0],
  isCycle: true,
  pose: (t) =>
    run(t, {
      path: straight(2 * STRIDE),
      steps: 2,
      stance: 1.1,
      lift: 0.32,
      width: 0.085,
      hips: 0.87,
      lean: 3,
      arms: { swing: 24, bend: 40 },
    }),
  props: () => [
    passing(() => cone().object, {
      axis: 'z',
      spacing: STRIDE,
      count: 4,
      offset: (t) => -2 * STRIDE * t,
    }),
  ],
  views: [
    view(
      'full',
      spot(0.9, 0.05),
      [58, 8, 4.6],
      'Walk slowly and step over each cone with a high knee.',
      'הולכים לאט וצועדים מעל כל קונוס עם ברך גבוהה.',
    ),
    view(
      'knees',
      at.knees,
      [85, 8, 2.9],
      'Lift your knee to hip height. Stand tall and keep your balance.',
      'מרימים את הברך עד גובה האגן. עומדים זקוף ושומרים על שיווי משקל.',
    ),
  ],
};

const HURDLE_GAP = 0.6;
const hurdleForward: Motion = {
  muscles: { main: ['quads', 'glutes', 'calves'], helping: ['hamstrings', 'core'] },
  tempo: [0.95, 0, 0, 0],
  isCycle: true,
  pose: (t) =>
    run(t, {
      ...RUNNING,
      path: straight(2 * HURDLE_GAP),
      steps: 2,
      lift: 0.36,
      width: 0.085,
      lean: 6,
    }),
  props: () => [
    passing(() => hurdle('x').object, {
      axis: 'z',
      spacing: HURDLE_GAP,
      count: 4,
      offset: (t) => -2 * HURDLE_GAP * t,
    }),
  ],
  views: [
    view(
      'full',
      spot(0.9, 0.05),
      [58, 9, 4.6],
      'Run over the hurdles with high knees, one step between each two.',
      'רצים מעל המשוכות עם ברכיים גבוהות, צעד אחד בין משוכה למשוכה.',
    ),
    view(
      'feet',
      spot(0.35),
      [80, 10, 3],
      'Land softly on the front of your foot.',
      'נוחתים ברכות על קדמת כף הרגל.',
    ),
  ],
};

const hurdleLateral: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['adductors', 'calves', 'core'] },
  tempo: [1.1, 0, 0, 0],
  isCycle: true,
  pose: (t) =>
    run(t, {
      path: sideways(HURDLE_GAP),
      steps: 2,
      stance: 0.95,
      lift: 0.34,
      width: 0.1,
      place: inEveryGap(HURDLE_GAP, 0.1),
      hips: 0.85,
      lean: 8,
      arms: { swing: 26, bend: 85 },
    }),
  props: () => [
    passing(() => hurdle('z').object, {
      axis: 'x',
      spacing: HURDLE_GAP,
      count: 4,
      offset: (t) => -HURDLE_GAP * t,
    }),
  ],
  views: [
    view(
      'full',
      spot(0.85),
      [18, 10, 4.7],
      'Move sideways over the hurdles with high knees. Both feet land in every gap.',
      'נעים הצידה מעל המשוכות עם ברכיים גבוהות. שתי הרגליים נוחתות בכל רווח.',
    ),
    view(
      'knees',
      at.knees,
      [8, 10, 3],
      "Lift your feet straight up. Don't cross your legs.",
      'מרימים את הרגליים ישר למעלה. לא מצליבים רגליים.',
    ),
  ],
};

const SHUFFLE = 0.5;
const lateralShuffle: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['adductors', 'calves', 'core'] },
  tempo: [3, 0, 0, 0],
  isCycle: true,
  pose: (t) =>
    run(t, {
      ...SHUFFLING,
      path: (time) =>
        v(track(time, [0, SHUFFLE], [0.48, -SHUFFLE], [0.52, -SHUFFLE], [1, SHUFFLE]), 0, 0),
      steps: 12,
      lift: 0.06,
      width: 0.19,
    }),
  props: () => [cone(1.02, 0), cone(-1.02, 0)],
  views: [
    view(
      'full',
      spot(0.75),
      [14, 10, 4.9],
      'Bend your knees a little and move quickly from cone to cone and back.',
      'מכופפים מעט את הברכיים ונעים מהר מקונוס לקונוס וחזרה.',
    ),
    view(
      'feet',
      spot(0.25),
      [8, 16, 3.9],
      'Your feet come close but never cross. Stay low.',
      'הרגליים מתקרבות אבל לא מצטלבות. נשארים נמוך.',
    ),
  ],
};

const ZIG = 0.7;
const zigZag: Motion = {
  muscles: { main: ['quads', 'glutes', 'calves'], helping: ['adductors', 'hamstrings', 'core'] },
  tempo: [2.6, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    const x = (time: number) => 0.36 * Math.cos(2 * Math.PI * time);
    const pose = run(t, {
      ...RUNNING,
      path: (time) => v(x(time), 0, 2 * ZIG * time),
      steps: 8,
      hips: 0.82,
      lift: 0.16,
      width: 0.11,
      lean: 13,
    });
    // The chest turns towards the next cone.
    return { ...pose, roll: -24 * Math.sin(2 * Math.PI * t) };
  },
  props: () => [
    passing((i) => cone(i % 2 === 0 ? 0.76 : -0.76).object, {
      axis: 'z',
      spacing: ZIG,
      count: 4,
      offset: (t) => -2 * ZIG * t,
    }),
  ],
  views: [
    view(
      'full',
      spot(0.75, 0.05),
      [22, 18, 4.9],
      'Run from cone to cone in a zigzag. Slow down before each turn and push off again.',
      'רצים בזיגזג מקונוס לקונוס. מאטים לפני כל פנייה ודוחפים שוב.',
    ),
    view(
      'feet',
      spot(0.3),
      [10, 18, 3.4],
      'Push off with the outside foot when you change direction.',
      'דוחפים עם הרגל החיצונית כשמשנים כיוון.',
    ),
  ],
};

const T = { back: -0.6, front: 0.45, side: 0.6 };
const tDrill: Motion = {
  muscles: { main: ['quads', 'glutes', 'calves'], helping: ['hamstrings', 'adductors', 'core'] },
  tempo: [7.5, 0, 0, 0],
  isCycle: true,
  // Forward, left, all the way right, back to the middle, and backwards.
  pose: (t) => {
    const across = (time: number) =>
      track(
        time,
        [0.22, 0],
        [0.36, T.side],
        [0.37, T.side],
        [0.63, -T.side],
        [0.64, -T.side],
        [0.78, 0],
      );
    const shuffling = ramp(t, 0.16, 0.24) - ramp(t, 0.76, 0.84);
    return run(t, {
      path: (time) =>
        v(across(time), 0, track(time, [0, T.back], [0.21, T.front], [0.79, T.front], [1, T.back])),
      steps: 26,
      stance: 0.9,
      lift: lerp(0.14, 0.06, shuffling),
      width: 0.16,
      hips: lerp(0.84, 0.78, shuffling),
      lean: lerp(8, 20, shuffling),
      arms: { swing: lerp(28, 10, shuffling), bend: 84 },
    });
  },
  props: () => [
    cone(0, T.back - 0.4),
    ...[-1, 0, 1].map((side) => cone(side * 1.02, T.front + 0.4)),
  ],
  views: [
    view(
      'full',
      spot(0.85, 0.1),
      [24, 20, 6],
      'Run forward, shuffle left, then right, back to the middle, and run backwards.',
      'רצים קדימה, דשדוש שמאלה, ימינה, חזרה לאמצע וריצה לאחור.',
    ),
    view(
      'feet',
      at.feet,
      [15, 20, 3.4],
      'Face forward the whole time. Short steps when you change direction.',
      'הפנים קדימה כל הזמן. צעדים קצרים כשמשנים כיוון.',
    ),
  ],
};

// ---------------------------------------------------------------- Jumping

interface Jump {
  from: Vector3;
  to: Vector3;
  /** How high the hips go, and how much further the feet are pulled up. */
  height: number;
  tuck: number;
  /** How far the arms swing, in degrees. */
  swing?: number;
}
export const inAir = (t: number) => Math.min(1, Math.max(0, (t - 0.3) / 0.4));
/** One jump with both feet together, from bent knees to bent knees. */
export function jump(t: number, { from, to, height, tuck, swing = 46 }: Jump): Pose {
  const air = inAir(t);
  const arc = 4 * air * (1 - air);
  const dip = track(t, [0, 0.8], [0.12, 1], [0.32, 0], [0.66, 0], [0.88, 1], [1, 0.8]);
  const hips = from.clone().lerp(to, ramp(t, 0.2, 0.8));
  hips.y = 0.93 - 0.19 * dip + height * arc;
  hips.z -= 0.07 * dip + 0.02;
  const feet = from.clone().lerp(to, air);
  const heel = track(t, [0.16, 0], [0.31, 36], [0.62, 12], [0.74, 12], [0.84, 0]);
  const leg = (side: Side): Leg => {
    const flat = heelsUp(heel, { x: side * 0.08, z: -0.05 });
    return step(hips, side, {
      ankle: flat.ankle.add(feet).add(v(0, (height + tuck) * arc, 0)),
      knee: v(side * 0.12, 0, 1),
      toes: flat.toes,
    });
  };
  return {
    hips,
    lean: 6 + 22 * dip,
    look: 6 + 8 * dip,
    arms: bothArms({ swing: swing * (0.8 - dip), out: 10, bend: 40, palm: 90 }),
    legs: [leg(1), leg(-1)],
  };
}

const JUMP = 0.66;
const coneForward: Motion = {
  muscles: { main: ['quads', 'glutes', 'calves'], helping: ['hamstrings', 'core'] },
  tempo: [1.25, 0, 0, 0],
  isCycle: true,
  // The person stays in the picture, so the cones move while the feet are in the air.
  pose: (t) => jump(t, { from: v(0, 0, 0), to: v(0, 0, 0), height: 0.16, tuck: 0.17 }),
  props: () => [
    passing(() => cone().object, {
      axis: 'z',
      spacing: JUMP,
      count: 4,
      offset: (t) => JUMP * (0.5 - inAir(t)) + 0.04,
    }),
  ],
  views: [
    view(
      'full',
      spot(0.85, 0.05),
      [62, 9, 4.6],
      'Jump over each cone with both feet together. Land softly and jump again.',
      'קופצים מעל כל קונוס ברגליים צמודות. נוחתים ברכות וקופצים שוב.',
    ),
    view(
      'knees',
      at.knees,
      [85, 8, 3],
      'Land with bent knees, on the front of your feet first.',
      'נוחתים עם ברכיים כפופות, קודם על קדמת כף הרגל.',
    ),
  ],
};

const coneLateral: Motion = {
  muscles: { main: ['quads', 'glutes', 'calves'], helping: ['adductors', 'core'] },
  tempo: [1.15, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => jump(t, { from: v(0.31, 0, 0), to: v(-0.31, 0, 0), height: 0.14, tuck: 0.17 }),
  props: () => [cone(0, 0.02)],
  views: [
    view(
      'full',
      spot(0.95),
      [18, 10, 4.9],
      'Jump sideways over the cone and back, with both feet together.',
      'קופצים הצידה מעל הקונוס וחזרה, ברגליים צמודות.',
    ),
    view(
      'feet',
      spot(0.3),
      [8, 12, 2.9],
      'Land softly on both feet at the same time, with bent knees.',
      'נוחתים ברכות על שתי הרגליים יחד, עם ברכיים כפופות.',
    ),
  ],
};

const HEXAGON = 0.3;
const around = (degrees: number, distance: number) =>
  v(Math.sin((degrees * Math.PI) / 180), 0, Math.cos((degrees * Math.PI) / 180)).multiplyScalar(
    distance,
  );
const hexagonDrill: Motion = {
  muscles: { main: ['calves', 'quads'], helping: ['glutes', 'adductors', 'core'] },
  tempo: [9, 0, 0, 0],
  isCycle: true,
  // Twelve jumps: out over each side and back to the middle.
  pose: (t) => {
    const count = Math.min(11, Math.floor(t * 12));
    const [middle, outside] = [v(0, 0, 0), around(-60 * Math.floor(count / 2), 0.54)];
    return jump(t * 12 - count, {
      from: count % 2 === 0 ? middle : outside,
      to: count % 2 === 0 ? outside : middle,
      height: 0.07,
      tuck: 0.06,
      swing: 12,
    });
  },
  props: () => [
    tape(
      Array.from({ length: 6 }, (_, i) =>
        around(30 + 60 * i, HEXAGON / Math.cos(Math.PI / 6)).setY(0.006),
      ),
    ),
  ],
  views: [
    view(
      'full',
      spot(0.85),
      [20, 22, 5.2],
      'Jump out over one side and back to the middle. Go around all six sides.',
      'קופצים החוצה מעל צלע אחת וחזרה למרכז. ממשיכים מסביב לכל שש הצלעות.',
    ),
    view(
      'feet',
      spot(0.2),
      [12, 32, 3.4],
      'Feet together, face forward the whole time. Small, quick jumps.',
      'רגליים צמודות והפנים קדימה כל הזמן. קפיצות קטנות ומהירות.',
    ),
  ],
};

export const agility = {
  'ladder-lateral-shuffle': ladderLateral,
  'ladder-forward-run': ladderForward,
  'ladder-multidirectional': ladderEveryWay,
  'cone-forward-jumps': coneForward,
  'cone-lateral-jumps': coneLateral,
  'cone-step-over': coneStepOver,
  'lateral-shuffle': lateralShuffle,
  'cone-zig-zag': zigZag,
  'hexagon-drill': hexagonDrill,
  't-drill': tDrill,
  'hurdle-forward-run': hurdleForward,
  'hurdle-lateral-run': hurdleLateral,
} satisfies Record<string, Motion>;
