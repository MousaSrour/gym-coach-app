// Crawls, balance and other exercises without equipment, added with the ACE list as a guide.
import type { Vector3 } from 'three';
import type { Motion } from '../motion';
import { ramp } from '../muscles';
import { floorMarks, mat, rods } from '../props';
import { BODY, bothArms, bothLegs, type LegTo, type Pose } from '../skeleton';
import { added1, forwardLungePose } from './added1';
import { inAir, jump } from './agility';
import {
  at,
  both,
  degToRad,
  FORWARD,
  frameAt,
  grab,
  handsOnHips,
  holding,
  lerp,
  spot,
  stand,
  STANDING,
  track,
  v,
  view,
  type Body,
} from './helpers';

const DOWN = v(0, -1, 0);
const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };

// Crawling -----------------------------------------------------------------------

/**
 * On hands and toes with the knees just above the floor. Each hand moves together
 * with the opposite foot, over a distance of `length` in one repetition.
 */
const crawl = (t: number, axis: 'x' | 'z', length: number): Pose => {
  const DOWN_FOR = 0.6;
  /** Where a hand or foot is, compared to the middle of its step. */
  const moved = (phase: number) => {
    const u = (t + phase) % 1;
    const half = (length * DOWN_FOR) / 2;
    const point = v(0, 0, 0);
    if (u < DOWN_FOR) point[axis] = lerp(half, -half, u / DOWN_FOR);
    else {
      const swing = (u - DOWN_FOR) / (1 - DOWN_FOR);
      point[axis] = lerp(-half, half, ramp(swing, 0, 1));
      point.y = 0.065 * Math.sin(Math.PI * swing);
    }
    return point;
  };
  const foot = (x: number, phase: number): LegTo => ({
    ankle: v(x, 0.195, -0.62).add(moved(phase)),
    knee: v(0, -0.6, 1),
    toes: v(0, -0.94, 0.34),
  });
  const sway = 0.012 * Math.sin(2 * Math.PI * t);
  return grab(
    {
      hips: v(sway, 0.54, -0.25),
      lean: 84,
      look: 12,
      legs: [foot(0.12, 0.5), foot(-0.12, 0)],
    },
    [v(0.2, 0.034, 0.2).add(moved(0)), v(-0.2, 0.034, 0.2).add(moved(0.5))],
    v(0.2, 0, -1),
    DOWN,
  );
};
const CRAWL = 0.4;
const crawling: Motion['muscles'] = {
  main: ['core', 'shoulders'],
  helping: ['quads', 'triceps', 'glutes', 'chest'],
};

const bearCrawl: Motion = {
  muscles: crawling,
  tempo: [1.7, 0, 0, 0],
  isCycle: true,
  pose: (t) => crawl(t, 'z', CRAWL),
  props: () => [floorMarks(CRAWL / 2, (t) => -CRAWL * t)],
  views: [
    view(
      'full',
      spot(0.35, -0.05),
      [56, 14, 3.9],
      'Crawl forward with the opposite hand and foot. Keep your knees just above the floor.',
      'זוחלים קדימה ביד ורגל נגדיות. הברכיים נשארות מעט מעל הרצפה.',
    ),
    view(
      'back',
      at.core,
      [90, 8, 2.8],
      'Flat back and quiet hips, as if a glass of water stands on them.',
      'גב ישר ואגן יציב, כאילו כוס מים עומדת עליו.',
      'straightBack',
    ),
  ],
};

const SIDE_CRAWL = 0.26;
const lateralCrawl: Motion = {
  muscles: { ...crawling, helping: ['quads', 'triceps', 'glutes', 'obliques'] },
  tempo: [1.5, 0, 0, 0],
  isCycle: true,
  pose: (t) => crawl(t, 'x', SIDE_CRAWL),
  props: () => [floorMarks(SIDE_CRAWL, (t) => -SIDE_CRAWL * t, { axis: 'x', width: 1.2 })],
  views: [
    view(
      'full',
      spot(0.35, -0.05),
      [28, 18, 3.9],
      'Crawl to the side with small steps, hands and feet together.',
      'זוחלים הצידה בצעדים קטנים, ידיים ורגליים יחד.',
    ),
    view(
      'hips',
      at.hips,
      [160, 20, 2.9],
      'Hips stay level and low. Repeat in the other direction.',
      'האגן נשאר מאוזן ונמוך. חוזרים גם לכיוון השני.',
    ),
  ],
};

// Shoulders ------------------------------------------------------------------------

const scapularPush: Motion = {
  muscles: { main: ['shoulders', 'upperBack'], helping: ['chest', 'core'] },
  tempo: [1.3, 0.6, 1.3, 0.5],
  pose: (p) => {
    const { hips, legs } = added1['cat-cow'].pose(0);
    const curl = lerp(-22, 24, p);
    const body = (lean: number): Body => ({ hips, legs, curl, lean, look: lerp(-14, 0, p) });
    // The arms stay straight, so the shoulders stay equally far from the hands.
    const hands = v(0, 0.032, 0.17);
    let [low, high] = [40, 110];
    for (let i = 0; i < 20; i++) {
      const lean = (low + high) / 2;
      if (frameAt(body(lean), BODY.shoulderHeight).origin.distanceTo(hands) > 0.604) low = lean;
      else high = lean;
    }
    return grab(body(low), both(0.185, hands.y, hands.z), v(0, 0, -1), DOWN);
  },
  props: () => [mat({ from: -1, to: 0.6 })],
  views: [
    view(
      'full',
      spot(0.42, -0.1),
      [78, 10, 3.5],
      'With straight arms, let your chest sink, then push the floor away.',
      'בידיים ישרות, נותנים לחזה לרדת ואז דוחפים את הרצפה הרחק מכם.',
    ),
    view(
      'shoulders',
      at.chest,
      [118, 24, 2.2],
      "Only the shoulder blades move. Elbows don't bend.",
      'רק השכמות זזות. המרפקים לא מתכופפים.',
    ),
  ],
};

const packing: Motion = {
  muscles: { main: ['upperBack'], helping: ['shoulders'] },
  tempo: [1.3, 2, 1.3, 0.5],
  pose: (p) => ({
    ...standing,
    curl: lerp(6, -5, p),
    shrug: lerp(0.032, -0.016, p),
    arms: bothArms({ swing: lerp(12, -5, p), out: 7, bend: 6, palm: lerp(130, 60, p) }),
  }),
  props: () => [],
  views: [
    view(
      'full',
      spot(1.1),
      [32, 8, 3.2],
      'Gently pull your shoulder blades back and down. Hold, and let go.',
      'מושכים בעדינות את השכמות לאחור ולמטה. מחזיקים ומשחררים.',
    ),
    view(
      'back',
      at.chest,
      [160, 10, 2.1],
      "Keep breathing, and don't push your ribs forward.",
      'ממשיכים לנשום ולא דוחפים את הצלעות קדימה.',
    ),
  ],
};

/** The letters, as where the left hand is compared to its shoulder: to the side and up. */
const LETTERS: [side: number, up: number][] = [
  [0.02, 0.6],
  [0.37, 0.473],
  [0.6, 0.03],
  [0.3, 0.2],
];
/** One letter after the other. The arms are lifted in each one and lowered in between. */
const letters = (t: number, bodyAt: (lifted: number) => Body, low: number, high: number): Pose => {
  const along = t * LETTERS.length;
  const index = Math.min(LETTERS.length - 1, Math.floor(along));
  const u = along - index;
  const lifted = ramp(u, 0.22, 0.45) * (1 - ramp(u, 0.68, 0.88));
  const letter = LETTERS[index]!;
  const before = LETTERS[(index + LETTERS.length - 1) % LETTERS.length]!;
  const after = LETTERS[(index + 1) % LETTERS.length]!;
  // The way to the next letter is half at the end of this one and half at the start of the next.
  const place = (i: 0 | 1) =>
    u < 0.5
      ? lerp(before[i], letter[i], ramp(u, -0.2, 0.2))
      : lerp(letter[i], after[i], ramp(u, 0.8, 1.2));
  const body = bodyAt(lifted);
  return holding(
    body,
    BODY.shoulderHeight,
    [BODY.shoulderWidth + place(0), place(1), -lerp(low, high, lifted)],
    [1, -0.7, 0.1],
    [0, 0, 1],
  );
};

const proneLetters: Motion = {
  muscles: { main: ['upperBack', 'shoulders'], helping: ['lowerBack'] },
  tempo: [10, 0, 0, 0],
  isCycle: true,
  pose: (t) =>
    letters(
      t,
      (lifted) => ({
        hips: v(0, 0.12, -0.15),
        lean: 90,
        curl: lerp(-3, -10, lifted),
        look: 4,
        legs: bothLegs({ swing: -1, bend: 3, point: 78 }),
      }),
      -0.075,
      0.05,
    ),
  props: () => [mat({ from: -1.15, to: 1 })],
  views: [
    view(
      'full',
      spot(0.15, 0.1),
      [28, 32, 4.3],
      'Lift your arms a little in the shape of I, then Y, T and W. Pause in each one.',
      'מרימים מעט את הידיים בצורת I, ואז Y,‏ T ו-W. עוצרים בכל אחת.',
    ),
    view(
      'back',
      at.chest,
      [150, 40, 2.8],
      'Pull your shoulder blades together and down, away from your ears.',
      'מקרבים את השכמות זו לזו ולמטה, רחוק מהאוזניים.',
    ),
  ],
};

const standingLetters: Motion = {
  muscles: { main: ['upperBack', 'shoulders'], helping: ['lowerBack', 'hamstrings'] },
  tempo: [10, 0, 0, 0],
  isCycle: true,
  pose: (t) =>
    letters(
      t,
      () => ({
        hips: v(0, 0.86, -0.22),
        lean: 56,
        look: 8,
        legs: bothLegs(stand({ x: 0.13 })),
      }),
      -0.2,
      0.02,
    ),
  props: () => [],
  views: [
    view(
      'full',
      spot(0.8, 0.1),
      [38, 14, 4.2],
      'Lean forward. Lift your arms in the shape of I, then Y, T and W.',
      'נוטים קדימה. מרימים את הידיים בצורת I, ואז Y,‏ T ו-W.',
    ),
    view(
      'back',
      at.core,
      [92, 6, 2.9],
      'Your back stays straight and still the whole time.',
      'הגב נשאר ישר ויציב כל הזמן.',
      'straightBack',
    ),
  ],
};

// Legs -------------------------------------------------------------------------------

const LEAP = 0.75;
/** The jump takes the first part of the repetition, and then there is a short stop. */
const leapTime = (t: number) => Math.min(1, t / 0.72);
const forwardJumps: Motion = {
  muscles: { main: ['quads', 'glutes', 'calves'], helping: ['hamstrings', 'core'] },
  tempo: [2.1, 0, 0, 0],
  isCycle: true,
  pose: (t) => jump(leapTime(t), { from: v(0, 0, 0), to: v(0, 0, 0), height: 0.2, tuck: 0.06 }),
  props: () => [floorMarks(LEAP / 2, (t) => -LEAP * inAir(leapTime(t)), { reach: 1.1 })],
  views: [
    view(
      'full',
      spot(0.85, 0.05),
      [64, 8, 4.3],
      'Swing your arms and jump forward. Land softly and stop before the next jump.',
      'מניפים ידיים וקופצים קדימה. נוחתים ברכות ועוצרים לפני הקפיצה הבאה.',
    ),
    view(
      'knees',
      at.knees,
      [30, 8, 2.8],
      'Land with bent knees that point the same way as your toes.',
      'נוחתים עם ברכיים כפופות, בכיוון האצבעות.',
      'kneesOverToes',
    ),
  ],
};

const armDriverLunge: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'core', 'shoulders'] },
  tempo: [1.5, 0.3, 1.4, 0.4],
  alternates: true,
  pose: (p) => {
    const body = forwardLungePose(p);
    const raised = track(p, [0.1, 0], [1, 1]);
    return {
      ...body,
      arms: bothArms({ swing: lerp(5, 172, raised) + body.lean, out: 8, bend: 6 }),
    };
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.95, 0.15),
      [56, 8, 4.6],
      'Step forward into a lunge while you swing both arms up. Return and switch legs.',
      'צועדים קדימה למכרע ומניפים את שתי הידיים למעלה. חוזרים ומחליפים רגל.',
    ),
    view(
      'core',
      at.core,
      [90, 6, 3],
      'Arms can also go to the sides or turn. Your body stays tall.',
      'אפשר להניע את הידיים גם לצדדים או בסיבוב. הגוף נשאר זקוף.',
    ),
  ],
};

const balance: Motion = {
  muscles: { main: ['glutes', 'calves'], helping: ['core', 'quads'] },
  tempo: [1.2, 3, 1.1, 0.5],
  alternates: true,
  pose: (p) =>
    handsOnHips({
      hips: v(-0.055 * p, lerp(STANDING, 0.915, p), -0.03),
      lean: 2 * p,
      legs: [
        {
          ankle: v(lerp(0.11, 0.07, p), lerp(0.085, 0.42, p), lerp(-0.03, -0.14, p)),
          knee: v(0.08, 0, 1),
          toes: v(0.1 * (1 - p), -0.45 * p, 1),
        },
        { ...stand(), ankle: v(-0.11, BODY.ankleHeight, -0.03), knee: FORWARD, toes: FORWARD },
      ],
    }),
  props: () => [],
  views: [
    view(
      'full',
      spot(0.88),
      [36, 8, 3.8],
      'Stand on one leg with the knee a little bent, and hold. Then switch legs.',
      'עומדים על רגל אחת עם ברך כפופה מעט ומחזיקים. אחר כך מחליפים רגל.',
    ),
    view(
      'hips',
      at.hips,
      [0, 6, 2.8],
      'Keep your hips level. Look at one point in front of you.',
      'שומרים על אגן מאוזן. מסתכלים על נקודה אחת מולכם.',
    ),
  ],
};

/**
 * Lying on the right side, facing the person's left. The legs point to -z and
 * the lower arm is stretched out under the head.
 */
export const onSide = (legs: Pose['legs']): Pose => {
  const body: Body = { hips: v(0, 0.168, -0.05), lean: 81, roll: 90, legs };
  const { z } = frameAt(body, BODY.shoulderHeight).origin;
  return {
    ...body,
    arms: [
      { grip: v(0.3, 0.036, z - 0.12), elbow: v(0.3, 1, -0.4), palm: DOWN },
      { grip: v(0.03, 0.06, z + 0.57), elbow: v(0.6, 0.2, 0), palm: v(0, 1, 0) },
    ],
  };
};
/** A straight leg lying on the side, `up` degrees from the floor and `back` metres behind. */
export const sideLeg = (hipY: number, up: number, back = 0): LegTo => {
  const a = degToRad(up);
  const length = 0.842;
  return {
    ankle: v(-back, hipY + length * Math.sin(a), -0.05 - length * Math.cos(a)),
    knee: v(1, 0, 0),
    toes: v(1, 0, -0.12),
  };
};
export const LOWER_HIP = 0.168 - 0.095;
const UPPER_HIP = 0.168 + 0.095;

const sideAbduction: Motion = {
  muscles: { main: ['glutes'], helping: ['core', 'obliques'] },
  tempo: [1.2, 0.5, 1.6, 0.4],
  pose: (p) => onSide([sideLeg(UPPER_HIP, lerp(-7, 34, p), 0.06 * p), sideLeg(LOWER_HIP, -0.5)]),
  props: () => [mat({ from: -1.05, to: 1.05 })],
  views: [
    view(
      'full',
      spot(0.3, -0.05),
      [56, 14, 4],
      'Lie on your side and lift the top leg up and a little back. Lower it slowly.',
      'שוכבים על הצד ומרימים את הרגל העליונה למעלה ומעט לאחור. מורידים לאט.',
    ),
    view(
      'hips',
      at.hips,
      [92, 12, 2.7],
      "Hips stay one above the other. Don't roll back.",
      'האגן נשאר ישר, צד מעל צד. לא מתגלגלים לאחור.',
    ),
  ],
};

const sideAdduction: Motion = {
  muscles: { main: ['adductors'], helping: ['core'] },
  tempo: [1.1, 0.5, 1.5, 0.4],
  pose: (p) =>
    onSide([
      { ankle: v(0.3, BODY.ankleHeight, -0.36), knee: v(0.6, 1, 0.3), toes: v(0.75, 0, -0.65) },
      sideLeg(LOWER_HIP, lerp(-0.5, 17, p)),
    ]),
  props: () => [mat({ from: -1.05, to: 1.05 })],
  views: [
    view(
      'full',
      spot(0.25, -0.05),
      [62, 14, 3.9],
      'Put the top foot in front of you. Lift the straight bottom leg and lower it slowly.',
      'מניחים את כף הרגל העליונה לפניכם. מרימים את הרגל התחתונה הישרה ומורידים לאט.',
    ),
    view(
      'knees',
      at.knees,
      [84, 16, 2.4],
      'A small movement. Feel the inside of your thigh.',
      'תנועה קטנה. מרגישים את החלק הפנימי של הירך.',
    ),
  ],
};

const STICK = 0.135;
const hipHinge: Motion = {
  muscles: { main: ['glutes', 'hamstrings'], helping: ['lowerBack', 'core'] },
  tempo: [1.7, 0.5, 1.4, 0.5],
  pose: (p) => {
    const body: Body = {
      hips: v(0, lerp(0.925, 0.87, p), lerp(-0.03, -0.24, p)),
      lean: lerp(0, 58, p),
      legs: bothLegs(stand({ x: 0.13 })),
    };
    const neck = frameAt(body, 0.57);
    const low = frameAt(body, 0.1);
    const onStick = ({ origin, forward }: typeof neck) =>
      origin.clone().addScaledVector(forward, -STICK - 0.005);
    const local = ({ side, up, forward }: typeof neck, x: number, y: number, z: number) =>
      v(0, 0, 0).addScaledVector(side, x).addScaledVector(up, y).addScaledVector(forward, z);
    return grab(
      body,
      [onStick(neck), onStick(low)],
      [local(neck, 1, 0.5, 0.3), local(low, -1, 0, -0.5)],
      [neck.forward.clone(), low.forward.clone().negate()],
    );
  },
  props: () => [
    rods('marker', 0.013, ({ spine }) => {
      const on = (height: number) => {
        const { origin, forward } = spine(height);
        return origin.addScaledVector(forward, -STICK);
      };
      return [[on(-0.12), on(0.86)] as [Vector3, Vector3]];
    }),
  ],
  views: [
    view(
      'full',
      spot(0.88, -0.05),
      [104, 8, 4],
      'Hold a stick along your back. Push your hips back and lean forward.',
      'מחזיקים מקל לאורך הגב. שולחים את האגן לאחור ונוטים קדימה.',
    ),
    view(
      'back',
      at.core,
      [140, 14, 2.8],
      'The stick keeps touching your head, upper back and hips.',
      'המקל ממשיך לגעת בראש, בגב העליון ובאגן.',
    ),
  ],
};

const airplane: Motion = {
  muscles: { main: ['glutes'], helping: ['hamstrings', 'core', 'calves'] },
  tempo: [1.9, 0.6, 1.9, 0.6],
  pose: (p) => {
    const roll = lerp(-14, 42, p);
    const body: Body = {
      hips: v(0, 0, 0),
      lean: 76,
      look: 4,
      roll,
      legs: [
        { swing: -6, bend: 6, point: 10 },
        { ...stand({ x: 0, z: 0, toesOut: 0 }), ankle: v(-0.07, BODY.ankleHeight, -0.02) },
      ],
    };
    // The body turns around the hip of the standing leg.
    const { side } = frameAt(body, 0);
    body.hips = v(-0.075, 0.885, -0.11).addScaledVector(side, BODY.hipWidth);
    return { ...body, arms: bothArms({ swing: 12, out: 86, bend: 5, palm: 180 }) };
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.85, 0),
      [34, 12, 4.4],
      'Lean forward on one leg with your arms out. Slowly turn your body open and closed.',
      'נוטים קדימה על רגל אחת עם ידיים לצדדים. מסובבים לאט את הגוף פתוח וסגור.',
    ),
    view(
      'hips',
      at.hips,
      [170, 14, 3],
      'Hips and chest turn together around the standing leg.',
      'האגן והחזה מסתובבים יחד סביב הרגל העומדת.',
    ),
  ],
};

const bracing: Motion = {
  muscles: { main: ['core'], helping: ['obliques'] },
  tempo: [1.6, 0.8, 1.6, 0.6],
  alternates: true,
  pose: (p) => {
    const body: Body = added1['supine-march'].pose(0.62 * p);
    return holding(body, 0.16, [0.09, 0, 0.135], [1, -0.1, -0.2], [0, 0, -1]);
  },
  props: () => [mat({ from: -0.95, to: 0.8 })],
  views: [
    view(
      'full',
      spot(0.3, 0),
      [64, 16, 3.2],
      'Tighten your belly, then lift one foot slowly and lower it.',
      'מהדקים את הבטן, ואז מרימים לאט כף רגל אחת ומורידים.',
    ),
    view(
      'core',
      at.core,
      [80, 22, 2.1],
      'Feel with your hands that your belly stays tight and your back stays down.',
      'מרגישים עם הידיים שהבטן נשארת מהודקת והגב צמוד לרצפה.',
    ),
  ],
};

export const floorWork = {
  'bear-crawl': bearCrawl,
  'lateral-bear-crawl': lateralCrawl,
  'quadruped-scapular-push': scapularPush,
  'shoulder-packing': packing,
  'prone-iytw': proneLetters,
  'standing-iytw': standingLetters,
  'forward-jumps': forwardJumps,
  'lunge-with-arm-drivers': armDriverLunge,
  'single-leg-balance': balance,
  'side-lying-hip-abduction': sideAbduction,
  'side-lying-hip-adduction': sideAdduction,
  'hip-hinge': hipHinge,
  'single-leg-airplane': airplane,
  'supine-core-bracing': bracing,
} satisfies Record<string, Motion>;
