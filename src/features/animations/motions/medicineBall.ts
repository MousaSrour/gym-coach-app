// Exercises with a medicine ball, added with the ACE list as a guide.
import type { Vector3 } from 'three';
import type { Motion, Prop } from '../motion';
import { ball, betweenHands, box, mat } from '../props';
import { BODY, bothLegs, solve, type LegTo, type Pose } from '../skeleton';
import { added1 } from './added1';
import { HEAVY_BALL, onBall, thrown } from './fullBody';
import {
  at,
  both,
  FORWARD,
  frameAt,
  grab,
  heelsUp,
  holding,
  lerp,
  LYING,
  plank,
  spot,
  stand,
  step,
  track,
  v,
  view,
  type Body,
} from './helpers';
import { squat, squats } from './squats';

const PALMS_IN = v(-1, 0, 0);
const heldBall = () => ball(HEAVY_BALL, betweenHands);
/** Both hands on the sides of a ball that has its middle here, also when the chest is turned. */
const holdBall = (body: Body, middle: Vector3, elbows = v(0.8, -0.7, -0.1)): Pose => {
  const { side } = frameAt(body, BODY.shoulderHeight);
  const hand = (sign: 1 | -1) => middle.clone().addScaledVector(side, sign * onBall);
  return grab(body, [hand(1), hand(-1)], elbows, [side.clone().negate(), side.clone()]);
};
/** In front of the body, at some height of the spine. */
const infront = (body: Body, height: number, distance: number) => {
  const { origin, forward } = frameAt(body, height);
  return origin.addScaledVector(forward, distance);
};
const wall = (z: number): Prop =>
  box({ size: [1.3, 2.5, 0.06], at: [0, 1.25, z + 0.03], kind: 'frame' });

// Push-ups ----------------------------------------------------------------------

const ballPushUp: Motion = {
  muscles: { main: ['chest', 'triceps'], helping: ['shoulders', 'core'] },
  tempo: [1.8, 0.2, 1.3, 0.5],
  pose: (p) => {
    const { hips, lean, leg } = plank(lerp(25, 12, p), -0.7);
    return grab(
      {
        hips,
        lean,
        look: 8,
        legs: bothLegs({ ...(leg as LegTo), ankle: (leg as LegTo).ankle.clone().setX(0.13) }),
      },
      both(0.115, 0.235, 0.52),
      v(0.7, 0.2, -1),
      v(-0.75, -0.65, 0),
    );
  },
  props: () => [mat({ from: -0.95, to: 0.95 }), ball(HEAVY_BALL, () => v(0, HEAVY_BALL, 0.53))],
  views: [
    view(
      'full',
      spot(0.4, -0.05),
      [58, 14, 4],
      'Both hands on the ball. Lower your chest to it and push up.',
      'שתי הידיים על הכדור. מורידים אליו את החזה ודוחפים למעלה.',
    ),
    view(
      'hands',
      at.hands,
      [35, 22, 2.2],
      "Press the ball from both sides, so that it doesn't roll.",
      'לוחצים על הכדור משני הצדדים כדי שלא יתגלגל.',
    ),
  ],
};

const singleArmBallPushUp: Motion = {
  muscles: { main: ['chest', 'triceps'], helping: ['shoulders', 'core', 'obliques'] },
  tempo: [1.8, 0.2, 1.3, 0.5],
  pose: (p) => {
    const { hips, lean, leg } = plank(lerp(17.5, 7, p));
    const foot = (x: number) => ({
      ...(leg as LegTo),
      ankle: (leg as LegTo).ankle.clone().setX(x),
    });
    return {
      hips,
      lean,
      look: 8,
      arms: [
        {
          grip: v(0.33, 0.295, 0.55),
          elbow: v(0.9, 0.5, -0.8),
          palm: v(0, -1, 0),
          fingers: FORWARD,
        },
        {
          grip: v(-0.26, 0.032, 0.56),
          elbow: v(-0.75, 0.35, -1),
          palm: v(0, -1, 0),
          fingers: FORWARD,
        },
      ],
      legs: [foot(0.13), foot(-0.13)],
    };
  },
  props: () => [mat({ from: -1, to: 0.95 }), ball(HEAVY_BALL, () => v(0.33, HEAVY_BALL, 0.55))],
  views: [
    view(
      'full',
      spot(0.35, -0.03),
      [42, 18, 4],
      'One hand on the ball, the other on the floor. Lower and push up.',
      'יד אחת על הכדור והשנייה על הרצפה. יורדים ודוחפים למעלה.',
    ),
    view(
      'shoulders',
      at.chest,
      [8, 22, 2.8],
      'Shoulders stay level. Switch sides after the set.',
      'הכתפיים נשארות מאוזנות. מחליפים צד אחרי הסט.',
    ),
  ],
};

// Legs -----------------------------------------------------------------------------

const singleLegReach: Motion = {
  muscles: { main: ['glutes', 'core'], helping: ['quads', 'hamstrings', 'shoulders'] },
  tempo: [7.5, 0, 0, 0],
  isCycle: true,
  // Forward, to the side and down, and back to the chest each time.
  pose: (t) => {
    const forward = track(t, [0.02, 0], [0.13, 1], [0.18, 1], [0.3, 0]);
    const side = track(t, [0.34, 0], [0.46, 1], [0.51, 1], [0.63, 0]);
    const low = track(t, [0.66, 0], [0.8, 1], [0.84, 1], [0.98, 0]);
    const lean = 3 + 10 * forward + 52 * low;
    const body: Body = {
      hips: v(0.03, 0.915 - 0.1 * low, -0.03 - 0.04 * forward - 0.17 * low),
      lean,
      look: 8 * low,
      twist: 40 * side,
      legs: [
        { ...stand({ x: 0.07, z: -0.02, toesOut: 2 }), knee: v(0.1, 0.1, 1) },
        { swing: lean + 4 - 42 * low, bend: 55 - 30 * low, point: 10 },
      ],
    };
    const { z } = frameAt(body, 0.36).origin;
    return holdBall(
      body,
      v(0.4 * side, 1.2 - 0.02 * forward - 0.75 * low, z + 0.3 + 0.2 * forward + 0.02 * low),
    );
  },
  props: () => [heldBall()],
  views: [
    view(
      'full',
      spot(0.85),
      [48, 8, 4.2],
      'Stand on one leg. Reach the ball forward, to the side and down, coming back each time.',
      'עומדים על רגל אחת. שולחים את הכדור קדימה, לצד ולמטה, וחוזרים לאמצע בכל פעם.',
    ),
    view(
      'knees',
      at.knees,
      [20, 8, 2.6],
      'The knee stays a little bent and points forward. Switch legs after the set.',
      'הברך כפופה מעט ופונה קדימה. מחליפים רגל אחרי הסט.',
    ),
  ],
};

const ballSquat: Motion = {
  muscles: { main: ['quads', 'glutes'], helping: ['hamstrings', 'adductors', 'core'] },
  tempo: [2, 0.4, 1.4, 0.5],
  pose: (p) => {
    const body = squat(p, { lean: 24, back: 0.24 });
    return holdBall(body, infront(body, 0.34, 0.28));
  },
  props: () => [heldBall()],
  views: [
    view(
      'full',
      spot(0.83),
      [40, 8, 4],
      'Hold the ball in front of your chest. Sit down and stand up tall.',
      'מחזיקים את הכדור מול החזה. יורדים לישיבה ועולים זקוף.',
    ),
    view(
      'knees',
      at.knees,
      [15, 8, 2.5],
      'Knees go in the direction of your toes.',
      'הברכיים זזות בכיוון האצבעות.',
      'kneesOverToes',
    ),
    view(
      'back',
      at.core,
      [94, 5, 2.8],
      'Chest up and back straight.',
      'החזה פתוח והגב ישר.',
      'straightBack',
    ),
  ],
};

const walkingLungeTwist: Motion = {
  ...squats['walking-lunge'],
  muscles: { main: ['quads', 'glutes', 'obliques'], helping: ['hamstrings', 'core', 'adductors'] },
  tempo: [3.2, 0, 0, 0],
  pose: (t) => {
    const twist = 42 * track(t, [0.36, 0], [0.56, 1], [0.64, 1], [0.86, 0]);
    const body: Body = { ...squats['walking-lunge'].pose(t), twist };
    return holding(body, 0.35, [onBall, 0, 0.32], [1, -0.8, -0.2], PALMS_IN.toArray());
  },
  props: () => [heldBall(), ...squats['walking-lunge'].props()],
  views: [
    view(
      'full',
      spot(0.83),
      [48, 8, 4.1],
      'Step into a lunge and turn the ball over your front leg. Then take the next step.',
      'צועדים למכרע ומסובבים את הכדור מעל הרגל הקדמית. ואז ממשיכים לצעד הבא.',
    ),
    view(
      'core',
      at.core,
      [20, 12, 2.8],
      'Turn your chest with the ball. The front knee stays still.',
      'החזה מסתובב יחד עם הכדור. הברך הקדמית לא זזה.',
    ),
  ],
};

const lungePress: Motion = {
  muscles: { main: ['quads', 'glutes', 'shoulders'], helping: ['triceps', 'core', 'hamstrings'] },
  tempo: [1.8, 0.4, 1.8, 0.5],
  alternates: true,
  pose: (p) => {
    const body: Body = added1['forward-lunge'].pose(p);
    const press = track(p, [0.4, 0], [1, 1]);
    const chest = infront(body, 0.35, 0.28);
    const { origin, up } = frameAt(body, BODY.shoulderHeight);
    const above = origin.addScaledVector(up, 0.56);
    // Straight up in front of the face, and only then back above the head.
    return holdBall(
      body,
      v(
        0,
        lerp(chest.y, above.y, press),
        lerp(chest.z, above.z, press ** 4) + 0.06 * Math.sin(Math.PI * press),
      ),
      v(0.8, -0.8, 0.3),
    );
  },
  props: () => [heldBall()],
  views: [
    view(
      'full',
      spot(0.95, 0.15),
      [55, 8, 4.4],
      'Step into a lunge and press the ball above your head. Step back and switch legs.',
      'צועדים למכרע ודוחפים את הכדור מעל הראש. חוזרים ומחליפים רגל.',
    ),
    view(
      'back',
      at.core,
      [95, 6, 3.7],
      "Tighten your belly. Don't arch your back when the ball is up.",
      'אוספים את הבטן. לא מקשיתים את הגב כשהכדור למעלה.',
      'straightBack',
    ),
  ],
};

const PASS_WALL = 1.2;
const chestPassPose = (t: number): Pose => {
  const lunge = added1['forward-lunge'].pose(track(t, [0.02, 0], [0.32, 1], [0.7, 1], [0.97, 0]));
  // A little further back, to leave room in front of the wall.
  const back = v(0, 0, -0.5);
  const body: Body = {
    ...lunge,
    hips: lunge.hips.clone().add(back),
    legs: lunge.legs.map((leg) => ({
      ...(leg as LegTo),
      ankle: (leg as LegTo).ankle.clone().add(back),
    })) as Body['legs'],
  };
  const push = track(t, [0.33, 0], [0.43, 1], [0.64, 1], [0.76, 0]);
  return holdBall(body, infront(body, lerp(0.36, 0.42, push), lerp(0.27, 0.54, push)));
};
const lungeChestPass: Motion = {
  muscles: { main: ['quads', 'glutes', 'chest'], helping: ['triceps', 'shoulders', 'core'] },
  tempo: [4, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: chestPassPose,
  props: () => [
    wall(PASS_WALL),
    thrown(chestPassPose, 0.42, 0.65, (u, from, to) => {
      const hit = v(0, from.y + 0.06, PASS_WALL - HEAVY_BALL);
      return u < 0.45 ? from.clone().lerp(hit, u / 0.45) : hit.clone().lerp(to, (u - 0.45) / 0.55);
    }),
  ],
  views: [
    view(
      'full',
      spot(0.85, 0.2),
      [104, 6, 5],
      'Step into a lunge and push the ball hard from your chest to the wall. Catch it and step back.',
      'צועדים למכרע ומוסרים את הכדור בכוח מהחזה לקיר. תופסים וחוזרים.',
    ),
    view(
      'hands',
      at.chest,
      [110, 8, 3.2],
      'Push with both hands. Catch with soft elbows.',
      'דוחפים בשתי הידיים. תופסים במרפקים רכים.',
    ),
  ],
};

// Rotation and core ----------------------------------------------------------------

const halfKneelingLift: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['shoulders', 'glutes'] },
  tempo: [1.3, 0.3, 1.6, 0.4],
  pose: (p) => {
    const hips = v(0, 0.49, 0);
    const body: Body = {
      hips,
      lean: lerp(12, -2, p),
      twist: lerp(-38, 38, p),
      legs: [
        step(hips, 1, { ankle: v(0.12, BODY.ankleHeight, 0.4), knee: v(0.05, 1, 0.5) }),
        step(hips, -1, { ankle: v(-0.095, 0.06, -0.42), knee: v(0, -1, 1), toes: v(0, -0.12, -1) }),
      ],
    };
    const ahead = 0.17 * Math.sin(Math.PI * p);
    return holdBall(body, v(lerp(-0.33, 0.33, p), lerp(0.52, 1.36, p), lerp(0.16, 0.2, p) + ahead));
  },
  props: () => [mat({ from: -0.75, to: 0.2 }), heldBall()],
  views: [
    view(
      'full',
      spot(0.7),
      [18, 10, 4],
      'On one knee, swing the ball from your hip up over the opposite shoulder.',
      'על ברך אחת, מניפים את הכדור מהירך באלכסון מעל הכתף הנגדית.',
    ),
    view(
      'core',
      at.core,
      [10, 12, 3.3],
      'Turn your chest with the ball. Hips stay facing forward.',
      'החזה מסתובב עם הכדור. האגן נשאר פונה קדימה.',
    ),
  ],
};

/**
 * Wide on both feet, with the ball going from low next to the right knee (0) to
 * high above the left shoulder (1). The right foot turns on its toes.
 */
function diagonal(p: number): Pose {
  const right = heelsUp(34 * track(p, [0.35, 0], [1, 1]), { x: -0.25 });
  const body: Body = {
    hips: v(lerp(-0.05, 0.05, p), lerp(0.7, 0.9, p), lerp(-0.2, -0.02, p)),
    lean: lerp(38, -2, p),
    look: lerp(4, 6, p),
    twist: lerp(-36, 42, p),
    legs: [
      stand({ x: 0.25, toesOut: 14 }),
      { ...right, knee: v(lerp(-0.3, 0.25, p), 0, 1), toes: right.toes.setX(lerp(-0.2, 0.3, p)) },
    ],
  };
  const ahead = 0.2 * Math.sin(Math.PI * p);
  return holdBall(body, v(lerp(-0.4, 0.34, p), lerp(0.55, 1.78, p), lerp(0.38, 0.18, p) + ahead));
}

const standingLift: Motion = {
  muscles: { main: ['obliques', 'core', 'glutes'], helping: ['shoulders', 'quads'] },
  tempo: [1.3, 0.3, 1.7, 0.4],
  pose: diagonal,
  props: () => [heldBall()],
  views: [
    view(
      'full',
      spot(1),
      [18, 8, 4.6],
      'Swing the ball from your knee up over the opposite shoulder, turning on your back foot.',
      'מניפים את הכדור מהברך אל מעל הכתף הנגדית, תוך סיבוב על קצה הרגל.',
    ),
    view(
      'feet',
      at.knees,
      [30, 10, 2.8],
      'The power comes from your legs and hips. Let the heel lift.',
      'הכוח מגיע מהרגליים ומהאגן. נותנים לעקב להתרומם.',
    ),
  ],
};

const woodchop: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['glutes', 'quads', 'shoulders'] },
  tempo: [1.2, 0.3, 1.7, 0.4],
  pose: (p) => diagonal(1 - p),
  props: () => [heldBall()],
  views: [
    view(
      'full',
      spot(1),
      [342, 8, 4.6],
      'Bring the ball down from above one shoulder to the opposite knee, bending your knees.',
      'מורידים את הכדור מעל כתף אחת באלכסון לברך הנגדית, תוך כפיפת הברכיים.',
    ),
    view(
      'back',
      at.core,
      [80, 8, 3.6],
      'Bend your hips and knees. Your back stays long.',
      'מתכופפים מהאגן ומהברכיים. הגב נשאר ארוך.',
    ),
  ],
};

const trunkRotation: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['shoulders', 'glutes'] },
  tempo: [1.7, 0, 0, 0],
  isCycle: true,
  alternates: true,
  // From the left to the right, with the hips turning along.
  pose: (t) => {
    const turn = lerp(1, -1, track(t, [0.08, 0], [0.92, 1]));
    const foot = (side: 1 | -1) => {
      // The foot on the side that is turned away from lifts its heel.
      const away = Math.max(0, -side * turn);
      const leg = heelsUp(30 * away, { x: side * 0.2 });
      return { ...leg, knee: v(0.25 * turn, 0, 1), toes: leg.toes.setX(side * 0.15 + 0.4 * turn) };
    };
    const body: Body = {
      hips: v(0, 0.9, -0.03),
      lean: 2,
      roll: 26 * turn,
      twist: 28 * turn,
      legs: [foot(1), foot(-1)],
    };
    return holding(body, 0.4, [onBall, 0, 0.55], [1, -1, 0], PALMS_IN.toArray());
  },
  props: () => [heldBall()],
  views: [
    view(
      'full',
      spot(0.9),
      [12, 12, 4.3],
      'Arms straight in front of you. Turn the ball from side to side, with your hips turning along.',
      'ידיים ישרות לפנים. מסובבים את הכדור מצד לצד, והאגן מסתובב יחד.',
    ),
    view(
      'feet',
      at.feet,
      [30, 18, 2.2],
      'Turn on the toes of your back foot to protect your knee.',
      'מסתובבים על קצה הרגל האחורית כדי לשמור על הברך.',
    ),
  ],
};

const seatedRotation: Motion = {
  muscles: { main: ['obliques', 'core'], helping: [] },
  tempo: [1.8, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t) => {
    const hips = v(0, LYING, -0.2);
    const foot = (side: 1 | -1) =>
      step(hips, side, { ankle: v(side * 0.12, BODY.ankleHeight, 0.42), knee: v(0, 1, 0.1) });
    return holding(
      {
        hips,
        lean: -10,
        twist: lerp(46, -46, track(t, [0.1, 0], [0.9, 1])),
        legs: [foot(1), foot(-1)],
      },
      0.36,
      [onBall, 0.11, 0.32],
      [1, -0.7, -0.2],
      PALMS_IN.toArray(),
    );
  },
  props: () => [mat({ from: -0.7, to: 0.75 }), heldBall()],
  views: [
    view(
      'full',
      spot(0.4),
      [32, 14, 3.3],
      'Sit tall with your feet on the floor. Turn the ball slowly from side to side.',
      'יושבים זקוף עם כפות הרגליים על הרצפה. מסובבים את הכדור לאט מצד לצד.',
    ),
    view(
      'back',
      at.core,
      [100, 10, 2.5],
      'Keep your back long while you turn.',
      'הגב נשאר ארוך בזמן הסיבוב.',
    ),
  ],
};

// Throws -----------------------------------------------------------------------------

/** Around the face on the way up, and around the knees after picking the ball up. */
const SLAM_AHEAD: [number, number][] = [
  [0, 0.3],
  [0.14, 0.4],
  [0.27, 0],
  [0.38, 0.4],
  [0.47, 0.45],
  [0.7, 0.36],
  [0.82, 0.48],
  [0.98, 0.3],
];
const sideSlamPose = (t: number): Pose => {
  const body: Body = {
    hips: v(
      0,
      track(t, [0, 0.91], [0.27, 0.96], [0.47, 0.68], [0.7, 0.47], [0.96, 0.91]),
      track(t, [0, -0.05], [0.27, 0.02], [0.47, -0.22], [0.7, -0.28], [0.96, -0.05]),
    ),
    lean: track(t, [0, 6], [0.27, -7], [0.47, 48], [0.7, 60], [0.96, 6]),
    // Never quite zero, so that the ball knows which side it is thrown to.
    twist: track(t, [0, 0.01], [0.27, 4], [0.47, 34], [0.7, 34], [0.97, 0.01]),
    legs: bothLegs({
      ...heelsUp(track(t, [0.12, 0], [0.27, 28], [0.4, 0]), { x: 0.18 }),
      knee: v(0.35, 0, 1),
    }),
  };
  return holdBall(
    body,
    v(
      track(t, [0.24, 0], [0.47, 0.32], [0.7, 0.4], [0.96, 0]),
      track(t, [0, 1.08], [0.27, 1.93], [0.47, 0.8], [0.55, 0.62], [0.7, 0.16], [0.98, 1.08]),
      track(t, ...SLAM_AHEAD),
    ),
  );
};
const rotationalSlam: Motion = {
  muscles: { main: ['obliques', 'core', 'lats'], helping: ['shoulders', 'glutes', 'quads'] },
  tempo: [3.4, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: sideSlamPose,
  props: () => {
    const [from, to] = [0.46, 0.7].map((time) => betweenHands(solve(sideSlamPose(time))));
    return [
      ball(HEAVY_BALL, (body, time) => {
        if (time < 0.46 || time > 0.7) return betweenHands(body);
        const u = (time - 0.46) / 0.24;
        // Down to the floor next to the foot, then one small bounce.
        const bounce = Math.max(0, (u - 0.25) / 0.75);
        const y = lerp(from!.y, HEAVY_BALL, Math.min(1, u / 0.25) ** 1.4);
        return v(
          lerp(from!.x, to!.x, Math.min(1, 2 * u)) * Math.sign(body.pose.twist ?? 1),
          lerp(y + 0.5 * bounce * (1 - bounce), to!.y, bounce),
          lerp(from!.z, to!.z, u),
        );
      }),
    ];
  },
  views: [
    view(
      'full',
      spot(0.98),
      [35, 6, 4.6],
      'Lift the ball above your head, turn, and throw it at the floor next to your foot. Switch sides.',
      'מרימים את הכדור מעל הראש, מסתובבים וזורקים לרצפה ליד כף הרגל. מחליפים צד.',
    ),
    view(
      'core',
      at.core,
      [45, 8, 3.2],
      'The power comes from turning your middle.',
      'הכוח מגיע מסיבוב מרכז הגוף.',
    ),
  ],
};

const THROW_WALL = 0.95;
const overheadThrowPose = (t: number): Pose => {
  const z0 = -0.35;
  const body: Body = {
    hips: v(0, 0.915, z0 + track(t, [0, 0], [0.34, 0.06], [0.5, -0.03], [1, 0])),
    lean: track(t, [0, 2], [0.2, -2], [0.36, -10], [0.5, 14], [0.76, 8], [1, 2]),
    legs: bothLegs({ ...stand({ x: 0.16, z: z0, toesOut: 6 }) }),
  };
  return holdBall(
    body,
    v(
      0,
      track(
        t,
        [0, 1.2],
        [0.2, 1.93],
        [0.35, 1.78],
        [0.43, 1.93],
        [0.5, 1.8],
        [0.74, 1.3],
        [1, 1.2],
      ),
      z0 +
        track(
          t,
          ...([
            [0, 0.3],
            [0.08, 0.36],
            [0.22, 0.06],
            [0.35, -0.26],
            [0.43, 0.02],
            [0.5, 0.4],
            [0.74, 0.5],
            [1, 0.3],
          ] as [number, number][]),
        ),
    ),
    v(
      0.6,
      track(t, [0.1, -0.8], [0.22, 0], [0.5, 0], [0.7, -0.8]),
      track(t, [0, 0], [0.2, 1], [0.5, 1], [0.74, 0]),
    ),
  );
};
const overheadThrow: Motion = {
  muscles: { main: ['lats', 'core'], helping: ['shoulders', 'triceps'] },
  tempo: [3.4, 0, 0, 0],
  isCycle: true,
  pose: overheadThrowPose,
  props: () => [
    wall(THROW_WALL),
    thrown(overheadThrowPose, 0.5, 0.74, (u, from, to) => {
      const hit = v(0, 1.75, THROW_WALL - HEAVY_BALL);
      return u < 0.4 ? from.clone().lerp(hit, u / 0.4) : hit.clone().lerp(to, (u - 0.4) / 0.6);
    }),
  ],
  views: [
    view(
      'full',
      spot(1.1, 0.1),
      [104, 4, 5],
      'Take the ball behind your head and throw it hard at the wall. Catch it in front of you.',
      'לוקחים את הכדור אל מאחורי הראש וזורקים אותו חזק לקיר. תופסים לפנים.',
    ),
    view(
      'core',
      at.core,
      [94, 6, 3.9],
      "Throw with your whole body. Don't arch your lower back.",
      'זורקים עם כל הגוף. לא מקשיתים את הגב התחתון.',
    ),
  ],
};

export const medicineBall = {
  'medicine-ball-push-up': ballPushUp,
  'single-arm-medicine-ball-push-up': singleArmBallPushUp,
  'single-leg-reach': singleLegReach,
  'medicine-ball-squat': ballSquat,
  'medicine-ball-walking-lunge-twist': walkingLungeTwist,
  'medicine-ball-lunge-press': lungePress,
  'medicine-ball-lunge-chest-pass': lungeChestPass,
  'half-kneeling-hay-baler': halfKneelingLift,
  'standing-hay-baler': standingLift,
  'medicine-ball-woodchop': woodchop,
  'medicine-ball-trunk-rotation': trunkRotation,
  'seated-medicine-ball-rotation': seatedRotation,
  'medicine-ball-rotational-slam': rotationalSlam,
  'medicine-ball-overhead-throw': overheadThrow,
} satisfies Record<string, Motion>;
