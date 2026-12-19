// Seated and lying stretches, added with the ACE list as a guide.
import type { Vector3 } from 'three';
import type { Motion, Prop } from '../motion';
import { ramp } from '../muscles';
import { bench, mat, rods } from '../props';
import {
  BODY,
  bothArms,
  bothLegs,
  type Arm,
  type LegTo,
  type Pose,
  type Skeleton,
} from '../skeleton';
import { LOWER_HIP, onSide, sideLeg } from './floorWork';
import {
  at,
  both,
  degToRad,
  frameAt,
  grab,
  lerp,
  LYING,
  spot,
  stand,
  track,
  v,
  view,
  within,
  type Body,
} from './helpers';
import { bentArm, DOWN, HOLD, shoulderOf, stretching } from './stretches';

const UP = v(0, 1, 0);
const LEG = BODY.thigh + BODY.shin - 0.003;

/** From one side to the other: 1 = left, -1 = right. Upright at the start, low in between. */
const sideToSide = (t: number) => ({
  side: track(t, [0, 0], [0.18, 1], [0.3, 1], [0.44, 0], [0.56, 0], [0.7, -1], [0.82, -1], [1, 0]),
  down: track(t, [0, 0], [0.18, 1], [0.82, 1], [1, 0]),
});

// Sitting on the floor ------------------------------------------------------------------

const SEAT = v(0, LYING, 0);

/** A straight leg on the floor, `out` degrees to the side. `flex` pulls the toes closer. */
const straightLeg = (sign: 1 | -1, out = 0, flex = 0): LegTo => {
  const a = degToRad(out);
  const ahead = v(sign * Math.sin(a), 0, Math.cos(a));
  const height = 0.07;
  return {
    ankle: v(sign * BODY.hipWidth, height, 0).addScaledVector(ahead, LEG - 0.003),
    knee: UP,
    toes: UP.clone().addScaledVector(ahead, 0.2 - flex),
  };
};
const straightLegs = (out = 0): Pose['legs'] => [straightLeg(1, out), straightLeg(-1, out)];

const toeTouch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) =>
    grab(
      {
        hips: SEAT,
        lean: lerp(2, 50, p),
        curl: lerp(0, 24, p),
        look: lerp(0, 6, p),
        legs: straightLegs(),
      },
      both(lerp(0.12, 0.1, p), lerp(0.225, 0.25, p), lerp(0.4, 0.8, p)),
      v(0.7, 0.1, -0.5),
      DOWN,
    ),
  props: () => [mat({ from: -0.35, to: 1.1 })],
  views: [
    view(
      'full',
      spot(0.32, 0.4),
      [78, 14, 3.4],
      'Sit with straight legs. Lean forward from your hips and reach for your toes.',
      'יושבים עם רגליים ישרות. נוטים קדימה מהאגן ושולחים ידיים לבהונות.',
    ),
    view(
      'back',
      at.core,
      [105, 14, 2.5],
      'Go only as far as feels comfortable. Breathe out on the way down.',
      'יורדים רק עד כמה שנוח. נושפים בירידה.',
    ),
  ],
};

const hurdler: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) =>
    grab(
      {
        hips: SEAT,
        lean: lerp(2, 52, p),
        curl: 8 * p,
        twist: 10 * p,
        look: lerp(0, 8, p),
        legs: [
          straightLeg(1),
          { ankle: v(-0.045, 0.085, 0.38), knee: v(-1, 0, 0.15), toes: v(0.15, 0.05, 1) },
        ],
      },
      [
        v(0.17, lerp(0.215, 0.15, p), lerp(0.4, 0.74, p)),
        v(lerp(0.04, 0.02, p), lerp(0.215, 0.16, p), lerp(0.36, 0.7, p)),
      ],
      v(0.8, 0.2, -0.4),
      [v(-0.6, -1, 0), v(0.6, -1, 0)],
    ),
  props: () => [mat({ from: -0.35, to: 1.1 })],
  views: [
    view(
      'full',
      spot(0.32, 0.36),
      [48, 20, 3.5],
      'One leg straight, the other foot against your thigh. Lean over the straight leg.',
      'רגל אחת ישרה וכף הרגל השנייה צמודה לירך. נוטים מעל הרגל הישרה.',
    ),
    view(
      'back',
      at.core,
      [92, 14, 2.5],
      'Keep your back long and lean from your hips.',
      'שומרים על גב ארוך ונוטים מהאגן.',
    ),
  ],
};

const bicepsStretch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const body: Body = {
      hips: v(0, LYING, lerp(0, 0.2, p)),
      lean: lerp(-24, -38, p),
      look: lerp(0, -8, p),
      legs: bothLegs({ ...stand({ x: 0.12, z: 0.6 }), knee: v(0.05, 1, 0.4) }),
    };
    const hand: Arm = {
      grip: v(0.21, 0.034, -0.44),
      elbow: v(0.3, 0.2, -1),
      palm: DOWN,
      fingers: v(0, -0.15, -1),
    };
    return { ...body, arms: bothArms(hand) };
  },
  props: () => [mat({ from: -0.75, to: 0.95 })],
  views: [
    view(
      'full',
      spot(0.32, 0.05),
      [82, 12, 3.3],
      'Hands behind you with the fingers pointing back. Slide your hips slowly forward.',
      'ידיים מאחור והאצבעות לאחור. מחליקים את האגן לאט קדימה.',
    ),
    view(
      'hands',
      at.hands,
      [130, 22, 2],
      'Hands stay in place. Stop when you feel a stretch in the front of your arms.',
      'הידיים נשארות במקום. עוצרים כשמרגישים מתיחה בקדמת הזרועות.',
    ),
  ],
};

const butterfly: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) =>
    grab(
      {
        hips: SEAT,
        lean: lerp(8, 40, p),
        curl: 6 * p,
        look: lerp(0, 6, p),
        legs: bothLegs({
          ankle: v(0.07, 0.08, 0.32),
          knee: v(1, lerp(0.4, 0.06, p), 0.1),
          toes: v(0.05, 0.1, 1),
        }),
      },
      both(0.075, 0.16, 0.44),
      v(1, 0.35, -0.4),
      DOWN,
    ),
  props: () => [mat({ from: -0.4, to: 0.8 })],
  views: [
    view(
      'full',
      spot(0.34, 0.12),
      [32, 18, 3],
      'Soles of your feet together and knees out. Lean forward with a straight back.',
      'כפות הרגליים צמודות והברכיים לצדדים. נוטים קדימה בגב ישר.',
    ),
    view(
      'knees',
      at.feet,
      [8, 34, 2.3],
      "Let your knees sink by themselves. Don't push them down.",
      'נותנים לברכיים לרדת לבד. לא דוחפים אותן.',
    ),
  ],
};

/** A towel around the left foot, with both ends in the hands. */
const towel = (): Prop =>
  rods('band', 0.014, ({ arms, legs }: Skeleton) => {
    const { end, toes, instep } = legs[0];
    const ball = end.clone().addScaledVector(toes, 0.12).addScaledVector(instep, -0.085);
    const across = toes.clone().cross(instep).setLength(0.05);
    // The end that is closest to each hand.
    if (across.x < 0) across.negate();
    const [left, right] = [ball.clone().add(across), ball.clone().sub(across)];
    return [
      [arms[0].grip, left],
      [left, right],
      [right, arms[1].grip],
    ];
  });

const calfTowel: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) =>
    grab(
      {
        hips: SEAT,
        lean: lerp(8, 2, p),
        legs: [straightLeg(1, 0, lerp(-0.25, 0.5, p)), straightLeg(-1, 6)],
      },
      [v(0.17, 0.37, lerp(0.42, 0.33, p)), v(0.02, 0.37, lerp(0.42, 0.33, p))],
      v(0.6, -0.7, -0.6),
      [v(-1, 0, 0), v(1, 0, 0)],
    ),
  props: () => [mat({ from: -0.35, to: 1.1 }), towel()],
  views: [
    view(
      'full',
      spot(0.32, 0.4),
      [62, 14, 3.4],
      'A towel around your foot. Pull your toes gently towards you.',
      'מגבת סביב כף הרגל. מושכים את הבהונות בעדינות אליכם.',
    ),
    view(
      'feet',
      ({ legs }) => legs[0].end.clone(),
      [70, 14, 2],
      'Knee stays straight. Feel the stretch in your calf.',
      'הברך נשארת ישרה. מרגישים מתיחה בתאומים.',
    ),
  ],
};

const straddle: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) =>
    grab(
      {
        hips: SEAT,
        lean: lerp(4, 48, p),
        curl: 8 * p,
        look: lerp(0, 8, p),
        legs: straightLegs(40),
      },
      both(0.14, 0.036, lerp(0.34, 0.74, p)),
      v(0.8, 0.5, -0.3),
      DOWN,
    ),
  props: () => [],
  views: [
    view(
      'full',
      spot(0.3, 0.3),
      [38, 20, 3.8],
      'Legs wide and straight. Walk your hands forward and keep your back straight.',
      'רגליים פתוחות וישרות. מתקדמים עם הידיים קדימה בגב ישר.',
    ),
    view(
      'back',
      at.core,
      [90, 12, 2.6],
      'Lean from your hips. Knees and toes keep pointing up.',
      'נוטים מהאגן. הברכיים והבהונות נשארות כלפי מעלה.',
    ),
  ],
};

const straddleReach: Motion = {
  muscles: stretching,
  tempo: [3, 3, 3, 1],
  isCycle: true,
  pose: (t) => {
    const { side, down } = sideToSide(t);
    const hand = (sign: 1 | -1) =>
      v(
        lerp(sign * 0.14, side * 0.45 + sign * 0.07, Math.abs(side)),
        lerp(0.036, 0.19, Math.abs(side)),
        lerp(lerp(0.34, 0.7, down), 0.52, Math.abs(side)),
      );
    return grab(
      {
        hips: SEAT,
        lean: lerp(4, 44, down),
        curl: 10 * down,
        twist: 34 * side,
        look: 8 * down,
        legs: straightLegs(38),
      },
      [hand(1), hand(-1)],
      v(0.3, 1, -0.2),
      DOWN,
    );
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.3, 0.3),
      [24, 24, 3.8],
      'Reach both hands to one leg, to the middle, and to the other leg.',
      'שולחים את שתי הידיים לרגל אחת, לאמצע ולרגל השנייה.',
    ),
    view(
      'back',
      at.core,
      [60, 18, 2.7],
      'Move slowly and keep your back long.',
      'זזים לאט ושומרים על גב ארוך.',
    ),
  ],
};

/** The person faces +x here, because the spine can only lean along the z axis. */
const straddleSide: Motion = {
  muscles: stretching,
  tempo: [3.4, 3.4, 3.4, 1],
  isCycle: true,
  pose: (t) => {
    const side = track(t, [0, 0], [0.18, 1], [0.36, 1], [0.5, 0], [0.68, -1], [0.86, -1], [1, 0]);
    const leg = (sign: 1 | -1): LegTo => {
      const { ankle, knee, toes } = straightLeg(sign, 42);
      const turn = ({ x, y, z }: Vector3) => v(z, y, -x);
      return { ankle: turn(ankle), knee: turn(knee), toes: turn(toes) };
    };
    const body: Body = {
      hips: SEAT,
      lean: -7 * side,
      curl: -44 * side,
      roll: 90,
      legs: [leg(1), leg(-1)],
    };
    const frame = frameAt(body, BODY.shoulderHeight);
    const hand = (sign: 1 | -1) => {
      const raised = ramp(-side * sign, 0, 1);
      const low = ramp(side * sign, 0, 1);
      const a = degToRad(lerp(26, 190, raised));
      const reach = lerp(0.41, 0.56, raised);
      const over = shoulderOf(body, sign)
        .addScaledVector(frame.side, sign * reach * Math.sin(a))
        .addScaledVector(frame.up, -reach * Math.cos(a))
        .addScaledVector(frame.forward, lerp(0.28, 0.05, raised));
      // On the shin of the leg that the body leans over.
      return over.lerp(v(0.46, 0.185, -sign * 0.48), low);
    };
    return grab(body, [hand(1), hand(-1)], [v(-0.1, 0.25, -1), v(-0.1, 0.25, 1)]);
  },
  props: () => [],
  views: [
    view(
      'full',
      () => v(0.25, 0.4, 0),
      [72, 14, 3.7],
      'Legs wide. Bend to one side over your leg, with the other arm over your head.',
      'רגליים פתוחות. נוטים לצד מעל הרגל, עם היד השנייה מעל הראש.',
    ),
    view(
      'core',
      at.core,
      [98, 10, 2.6],
      'Bend straight to the side. Both sides of your bottom stay on the floor.',
      'נוטים ישר לצד. שני צדי הישבן נשארים על הרצפה.',
    ),
  ],
};

// Standing ------------------------------------------------------------------------------

const standingStraddle: Motion = {
  muscles: stretching,
  tempo: [3, 3.4, 3, 1.2],
  isCycle: true,
  pose: (t) => {
    const { side, down } = sideToSide(t);
    const hand = (sign: 1 | -1) =>
      v(
        lerp(sign * lerp(0.24, 0.1, down), side * 0.42 + sign * 0.07, Math.abs(side)),
        lerp(lerp(0.74, 0.16, down), 0.24, Math.abs(side)),
        lerp(0.14, 0.2, down),
      );
    return grab(
      {
        hips: v(-0.04 * side, lerp(0.815, 0.785, down), lerp(-0.03, -0.2, down)),
        lean: lerp(0, 96, down),
        curl: 22 * down,
        twist: 26 * side,
        legs: bothLegs(stand({ x: 0.5, z: -0.03, toesOut: 10 })),
      },
      [hand(1), hand(-1)],
      v(1, 0.4, -0.2),
      [v(-0.6, -0.8, 0), v(0.6, -0.8, 0)],
    );
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.65, 0),
      [30, 10, 4.4],
      'Feet wide. Bend from your hips and reach to one leg, the middle and the other leg.',
      'רגליים רחבות. מתכופפים מהאגן לרגל אחת, לאמצע ולרגל השנייה.',
    ),
    view(
      'back',
      at.core,
      [80, 10, 3],
      'Bend from your hips with soft knees. Come up slowly.',
      'מתכופפים מהאגן עם ברכיים רכות. עולים לאט.',
    ),
  ],
};

// Lying on the side -----------------------------------------------------------------------

const quadStretch: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const ankle = v(lerp(-0.07, -0.22, p), 0.27, lerp(-0.17, -0.12, p));
    const pose = onSide([
      {
        ankle,
        knee: v(lerp(1, 0.3, p), 0, lerp(-0.7, -0.95, p)),
        toes: v(-1, 0, lerp(-0.5, 0.4, p)),
      },
      sideLeg(LOWER_HIP, -0.5),
    ]);
    return {
      ...pose,
      arms: [
        { grip: ankle.clone().add(v(-0.01, 0.06, 0)), elbow: v(-1, 0.5, 0), palm: DOWN },
        pose.arms[1],
      ],
    };
  },
  props: () => [mat({ from: -1.05, to: 1.05 })],
  views: [
    view(
      'full',
      spot(0.25, -0.05),
      [-58, 30, 3.8],
      'Lie on your side and hold your top ankle. Pull your heel to your bottom.',
      'שוכבים על הצד ואוחזים בקרסול העליון. מושכים את העקב לישבן.',
    ),
    view(
      'knees',
      at.knees,
      [-100, 40, 2.7],
      'Knees stay close together, one above the other.',
      'הברכיים נשארות צמודות, אחת מעל השנייה.',
    ),
  ],
};

/** Both knees bent in front of the body, one on the other. */
const bentSideLegs: Pose['legs'] = [0.25, 0.075].map((y) => ({
  ankle: v(0.1, y, -0.5),
  knee: v(1, 0, 0),
  toes: v(0.7, 0, -0.7),
})) as Pose['legs'];

const armCircle: Motion = {
  muscles: stretching,
  tempo: [2.4, 2.4, 2.4, 0],
  isCycle: true,
  pose: (t) => {
    const a = 2 * Math.PI * t;
    const { lean, arms } = onSide(bentSideLegs);
    const open = ramp((1 - Math.cos(a)) / 2, 0, 1);
    const body: Body = {
      hips: v(0, 0.168, -0.05),
      lean: lerp(lean, 88, open),
      roll: 90,
      twist: 62 * open,
      legs: bentSideLegs,
    };
    const shoulder = shoulderOf(body, 1);
    const hand = v(
      0.52 * Math.cos(a) - 0.06 * open,
      0.28 - 0.2 * Math.cos(2 * a),
      0.4 + 0.5 * Math.sin(a),
    );
    return {
      ...body,
      arms: [{ grip: within(shoulder, hand, 0.585), elbow: UP, palm: DOWN }, arms[1]],
    };
  },
  props: () => [mat({ from: -0.75, to: 1.05 })],
  views: [
    view(
      'full',
      spot(0.25, 0.2),
      [52, 34, 3.8],
      'Draw a big circle with your top arm: over your head, behind you and past your hip.',
      'מציירים מעגל גדול עם היד העליונה: מעל הראש, מאחורי הגב ולצד האגן.',
    ),
    view(
      'shoulders',
      at.chest,
      [80, 48, 2.8],
      'Follow your hand with your eyes. Knees stay together on the floor.',
      'עוקבים אחרי היד במבט. הברכיים נשארות יחד על הרצפה.',
    ),
  ],
};

const spinalTwist: Motion = {
  muscles: stretching,
  tempo: [2.4, 2.4, 2.2, 0.6],
  pose: (p) => {
    const body: Body = {
      hips: v(0, 0.168, -0.05),
      lean: lerp(81, 93, p),
      roll: 90,
      twist: 80 * p,
      legs: bentSideLegs,
    };
    const a = degToRad(lerp(-34, 187, p));
    const hand = shoulderOf(body, 1).add(v(Math.cos(a), Math.sin(a), 0).multiplyScalar(0.585));
    return {
      ...body,
      arms: [
        { grip: hand, elbow: v(0, 0, -1), palm: v(Math.sin(a), -Math.cos(a), 0) },
        { grip: v(0.58, 0.036, 0.4), elbow: v(0, 0.35, -1), palm: UP },
      ],
    };
  },
  props: () => [mat({ from: -0.75, to: 1.05 })],
  views: [
    view(
      'full',
      spot(0.25, 0.1),
      [48, 28, 3.7],
      'Lie on your side with bent knees. Open your top arm and chest to the other side.',
      'שוכבים על הצד עם ברכיים כפופות. פותחים את היד העליונה והחזה לצד השני.',
    ),
    view(
      'knees',
      at.knees,
      [78, 30, 2.7],
      'Knees stay together on the floor while your chest turns.',
      'הברכיים נשארות יחד על הרצפה בזמן שהחזה מסתובב.',
    ),
  ],
};

// Lying on the back -------------------------------------------------------------------------

const feetFlat = bothLegs({ ...stand({ x: 0.12, z: 0.42, toesOut: 4 }), knee: v(0, 1, 0.3) });
const onBack: Body = { hips: SEAT, lean: -90, legs: feetFlat };
const hipOf = (body: Omit<Body, 'legs'>, sign: 1 | -1) => {
  const { origin, side } = frameAt({ ...body, legs: feetFlat }, 0);
  return origin.addScaledVector(side, sign * BODY.hipWidth);
};

const crossover: Motion = {
  muscles: stretching,
  tempo: [2.8, 2.4, 2.6, 0.6],
  alternates: true,
  pose: (p) => {
    const over = ramp(p, 0.25, 1);
    const body = {
      hips: v(0, lerp(LYING, 0.155, over), 0),
      lean: lerp(-90, -95, over),
      roll: -56 * over,
      twist: 56 * over,
    };
    const up = degToRad(lerp(-3, -10, p) + 62 * Math.sin(Math.PI * p));
    const around = degToRad(-70 * over);
    const along = v(Math.sin(around) * Math.cos(up), Math.sin(up), Math.cos(around) * Math.cos(up));
    const front = UP.clone().lerp(v(0, 0.3, -1), ramp(p, 0, 0.6));
    const lower = hipOf(body, -1);
    return grab(
      {
        ...body,
        legs: [
          {
            ankle: hipOf(body, 1).addScaledVector(along, lerp(LEG, 0.8, ramp(p, 0, 0.4))),
            knee: front,
            toes: front.clone().addScaledVector(along, 0.2),
          },
          {
            ankle: within(lower, v(-0.1, 0.07, 0.85), LEG),
            knee: UP,
            toes: v(-0.15, 1, 0.2),
          },
        ],
      },
      both(0.75, 0.045, -0.4),
      v(0, 0.3, -1),
      DOWN,
    );
  },
  props: () => [mat({ from: -0.95, to: 1 })],
  views: [
    view(
      'full',
      spot(0.2, 0),
      [28, 34, 4],
      'Lie on your back and bring one leg over your body to the other side.',
      'שוכבים על הגב ומעבירים רגל אחת מעל הגוף לצד השני.',
    ),
    view(
      'shoulders',
      at.chest,
      [12, 52, 2.8],
      'Both shoulders stay on the floor.',
      'שתי הכתפיים נשארות על הרצפה.',
    ),
  ],
};

const figureFour: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const a = degToRad(lerp(96, 122, p));
    const thigh = v(0, Math.sin(a), Math.cos(a));
    const hip = hipOf(onBack, -1);
    const knee = hip.clone().addScaledVector(thigh, BODY.thigh);
    const shin = v(0, 0.05, 1).normalize();
    // Behind the thigh, on the side of the feet.
    const mid = hip
      .clone()
      .addScaledVector(thigh, 0.21)
      .add(v(0, 0, 0.085));
    return grab(
      {
        ...onBack,
        curl: 10,
        legs: [
          {
            ankle: knee
              .clone()
              .addScaledVector(thigh, -0.07)
              .add(v(-0.05, 0, -0.105)),
            knee: v(1, 0.35, 0.35),
            toes: v(-0.15, 1, -0.1),
          },
          {
            ankle: knee.clone().addScaledVector(shin, BODY.shin - 0.002),
            knee: v(0, 1, -0.6),
            toes: v(0, 1, 0.1),
          },
        ],
      },
      [mid.clone().add(v(0.045, 0, 0)), mid.clone().add(v(-0.045, 0, 0))],
      v(0.8, 0.5, 0),
      v(0, 0, -1),
    );
  },
  props: () => [mat({ from: -0.95, to: 0.75 })],
  views: [
    view(
      'full',
      spot(0.3, -0.05),
      [58, 20, 3.3],
      'Put one ankle on the other knee. Pull the lower leg towards you.',
      'מניחים קרסול אחד על הברך השנייה. מושכים את הרגל התחתונה אליכם.',
    ),
    view(
      'hips',
      at.hips,
      [38, 14, 2.3],
      'Your back stays on the floor. Feel the stretch in your bottom.',
      'הגב נשאר על הרצפה. מרגישים מתיחה בישבן.',
    ),
  ],
};

const itBand: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => {
    const body = { hips: v(0, lerp(LYING, 0.125, p), 0), lean: -90, roll: -20 * p, twist: 20 * p };
    const along = v(lerp(0, -0.62, p), 1, lerp(0.22, 0.12, p)).normalize();
    const back = v(0, 0, -1);
    return grab(
      {
        ...body,
        legs: [
          {
            ankle: hipOf(body, 1).addScaledVector(along, LEG - 0.004),
            knee: back,
            toes: back.clone().addScaledVector(along, 0.15),
          },
          {
            ankle: within(hipOf(body, -1), v(-0.1, 0.07, 0.85), LEG),
            knee: UP,
            toes: v(-0.1, 1, 0.2),
          },
        ],
      },
      [
        v(lerp(0.13, 0.02, p), 0.52, lerp(-0.26, -0.28, p)),
        v(lerp(0.03, -0.1, p), 0.52, lerp(-0.26, -0.28, p)),
      ],
      v(1, -0.4, 0.3),
      [v(-1, 0, 0), v(1, 0, 0)],
    );
  },
  props: () => [mat({ from: -0.95, to: 1 }), towel()],
  views: [
    view(
      'full',
      spot(0.42, 0),
      [44, 18, 4],
      'Lift a straight leg with a towel and pull it slowly across your body.',
      'מרימים רגל ישרה עם מגבת ומושכים אותה לאט מעל הגוף לצד הנגדי.',
    ),
    view(
      'hips',
      at.hips,
      [10, 20, 2.8],
      'Feel the stretch on the outside of your thigh. Your back stays down.',
      'מרגישים מתיחה בצד החיצוני של הירך. הגב נשאר על הרצפה.',
    ),
  ],
};

const cuffStretch: Motion = {
  muscles: stretching,
  tempo: [2.2, 1.3, 2.2, 1.3],
  pose: (p) => {
    // How far the forearm leans towards the feet.
    const a = degToRad(lerp(66, -74, p));
    const arm = (sign: 1 | -1) => {
      const shoulder = shoulderOf(onBack, sign);
      return bentArm(
        shoulder,
        shoulder.clone().add(v(sign, -0.13, 0.05)),
        v(0, Math.cos(a), Math.sin(a)),
        v(0, -Math.sin(a), Math.cos(a)),
      );
    };
    return { ...onBack, arms: [arm(1), arm(-1)] };
  },
  props: () => [mat({ from: -0.95, to: 0.75 })],
  views: [
    view(
      'full',
      spot(0.2, -0.1),
      [52, 26, 3.4],
      'Elbows out to the sides and bent. Let your forearms sink forward, then back.',
      'מרפקים לצדדים וכפופים. נותנים לאמות לרדת קדימה ואז לאחור.',
    ),
    view(
      'elbows',
      ({ arms }) => arms[0].joint.clone(),
      [70, 26, 2.1],
      'Elbows and shoulders stay on the floor. Only the forearms move.',
      'המרפקים והכתפיים נשארים על הרצפה. רק האמות זזות.',
    ),
  ],
};

const flexion: Motion = {
  muscles: stretching,
  tempo: [2.2, 1.4, 2, 0.6],
  pose: (p) => {
    const a = degToRad(lerp(-3, 176, p));
    const hand = (sign: 1 | -1) =>
      shoulderOf(onBack, sign).add(v(sign * 0.03, 0.59 * Math.sin(a), 0.59 * Math.cos(a)));
    return grab(onBack, [hand(1), hand(-1)], v(1, 0, 0), v(-1, 0, 0));
  },
  props: () => [mat({ from: -1.15, to: 0.75 })],
  views: [
    view(
      'full',
      spot(0.3, -0.2),
      [74, 14, 3.8],
      'Lift straight arms over your head, towards the floor behind you.',
      'מרימים ידיים ישרות מעל הראש, לכיוון הרצפה מאחור.',
    ),
    view(
      'back',
      at.core,
      [88, 10, 2.6],
      "Lower back stays on the floor. Don't arch it.",
      'הגב התחתון נשאר צמוד לרצפה. לא מקשתים אותו.',
    ),
  ],
};

const snowAngel: Motion = {
  muscles: stretching,
  tempo: [2.4, 0.8, 2.4, 0.6],
  pose: (p) => {
    const a = degToRad(lerp(14, 163, p));
    const body: Body = { ...onBack, legs: straightLegs(8) };
    const hand = (sign: 1 | -1) =>
      shoulderOf(body, sign)
        .add(v(sign * 0.6 * Math.sin(a), 0, 0.6 * Math.cos(a)))
        .setY(0.045);
    return grab(body, [hand(1), hand(-1)], UP, UP);
  },
  props: () => [],
  views: [
    view(
      'full',
      spot(0.1, 0),
      [20, 48, 4.2],
      'Slide your arms along the floor from your hips to over your head, and back.',
      'מחליקים את הידיים על הרצפה מהאגן עד מעל הראש, וחזרה.',
    ),
    view(
      'shoulders',
      at.chest,
      [60, 30, 2.8],
      'Arms and back stay on the floor all the way.',
      'הידיים והגב נשארים על הרצפה לאורך כל הדרך.',
    ),
  ],
};

// On the end of a bench -----------------------------------------------------------------------

const BENCH = 0.55;
const benchEnd = () => [bench({ from: -1.05, to: 0.04, height: BENCH })];

/** Hugs the right knee on the end of a bench. `lean` is 0 when sitting and -90 when lying. */
const kneeHug = (lean: number, hug: number, ankle: Vector3, knee: Vector3): Pose => {
  const hips = v(0, BENCH + LYING, 0);
  const frame = frameAt({ hips, lean, legs: feetFlat }, 0);
  /** A point beside the right hip, given along the body and in front of it. */
  const point = (up: number, forward: number, x = -BODY.hipWidth) =>
    hips.clone().setX(x).addScaledVector(frame.up, up).addScaledVector(frame.forward, forward);
  const a = degToRad(lerp(28, 43, hug));
  const bent = v(0, BODY.thigh * Math.sin(a), BODY.thigh * Math.cos(a));
  const b = degToRad(lerp(62, 70, hug));
  const shin = v(0, -Math.sin(b), -Math.cos(b));
  const front = v(0, -Math.cos(b), Math.sin(b));
  const hold = bent.clone().addScaledVector(shin, 0.11).addScaledVector(front, 0.08);
  const along = (d: Vector3) =>
    v(0, 0, 0).addScaledVector(frame.up, d.y).addScaledVector(frame.forward, d.z);
  const foot = bent.clone().addScaledVector(shin, BODY.shin);
  return grab(
    {
      hips,
      lean,
      legs: [
        { ankle, knee, toes: v(0, -0.15, 1) },
        {
          ankle: point(foot.y, foot.z),
          knee: along(v(0, 1, 1)),
          toes: along(front.clone().addScaledVector(shin, 0.5)),
        },
      ],
    },
    [point(hold.y, hold.z, -0.05), point(hold.y, hold.z, -0.14)],
    v(1, 0.1, 0.1),
    along(front.clone().negate()),
  );
};

const benchHipFlexor: Motion = {
  muscles: stretching,
  tempo: HOLD,
  pose: (p) => kneeHug(-90, p, v(0.1, lerp(0.34, 0.125, p), lerp(0.62, 0.53, p)), v(0, 1, 1)),
  props: benchEnd,
  views: [
    view(
      'full',
      spot(0.55, -0.1),
      [76, 12, 3.9],
      'Lie on the end of a bench and hug one knee. Let the other leg sink down.',
      'שוכבים על קצה ספסל ומחבקים ברך אחת. נותנים לרגל השנייה לרדת.',
    ),
    view(
      'hips',
      at.hips,
      [64, 10, 2.5],
      'Lower back stays on the bench. Feel the stretch at the front of your hip.',
      'הגב התחתון נשאר על הספסל. מרגישים מתיחה בקדמת הירך.',
    ),
  ],
};

const thomas: Motion = {
  muscles: stretching,
  tempo: [2.8, 2.4, 2.6, 0.8],
  pose: (p) => {
    const back = ramp(p, 0, 0.75);
    const low = ramp(p, 0.5, 1);
    return kneeHug(
      lerp(-4, -90, back),
      p,
      v(0.1, lerp(0.25, 0.125, low), lerp(0.46, 0.53, low)),
      v(0, 1, 1),
    );
  },
  props: benchEnd,
  views: [
    view(
      'full',
      spot(0.65, -0.1),
      [72, 12, 4.2],
      'Sit on the end of a bench and hug one knee. Lie back and let the other leg hang.',
      'יושבים על קצה ספסל ומחבקים ברך אחת. נשכבים לאחור והרגל השנייה תלויה.',
    ),
    view(
      'knees',
      ({ legs }) => legs[0].joint.clone(),
      [60, 10, 2.6],
      'Relax the hanging leg and let it get heavy.',
      'מרפים את הרגל התלויה ונותנים לה לרדת מעצמה.',
    ),
  ],
};

export const floorStretches = {
  'supine-leg-crossover-stretch': crossover,
  'modified-hurdlers-stretch': hurdler,
  'seated-biceps-stretch': bicepsStretch,
  'butterfly-stretch': butterfly,
  'seated-calf-stretch': calfTowel,
  'seated-side-straddle-stretch': straddleSide,
  'seated-straddle-stretch': straddle,
  'straddle-side-reach': straddleReach,
  'seated-toe-touch': toeTouch,
  'side-lying-quad-stretch': quadStretch,
  'side-lying-arm-circle': armCircle,
  'standing-straddle-bend': standingStraddle,
  'ninety-ninety-hip-stretch': figureFour,
  'supine-hip-flexor-stretch': benchHipFlexor,
  'supine-it-band-stretch': itBand,
  'supine-shoulder-rotation': cuffStretch,
  'supine-shoulder-flexion': flexion,
  'supine-snow-angel': snowAngel,
  'supine-spinal-twist': spinalTwist,
  'thomas-stretch': thomas,
} satisfies Record<string, Motion>;
