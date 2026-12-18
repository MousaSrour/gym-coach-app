// Push-ups and planks, added with the ACE list as a guide.
import type { Vector3 } from 'three';
import type { Motion } from '../motion';
import type { WorkedMuscles } from '../muscles';
import { dumbbells, mat } from '../props';
import { BODY, type Arm, type Leg, type LegTo, type Pose } from '../skeleton';
import {
  at,
  degToRad,
  FORWARD,
  frameAt,
  lerp,
  plank,
  spot,
  track,
  v,
  view,
  within,
  type Body,
} from './helpers';

const DOWN = v(0, -1, 0);
const LEG = BODY.thigh + BODY.shin - 0.004;

/** A hand flat on the floor. */
const planted = (x: number, z = 0.56): Arm => ({
  grip: v(x, 0.032, z),
  elbow: v(Math.sign(x) * 0.75, 0.35, -1),
  palm: DOWN,
  fingers: FORWARD,
});

/** The straight body of a plank with the feet this far to the sides. */
function straightBody(rise: number, feet = 0.07): Body & { legs: [LegTo, LegTo] } {
  const { hips, lean, leg } = plank(rise);
  const foot = (x: number) => ({ ...(leg as LegTo), ankle: (leg as LegTo).ankle.clone().setX(x) });
  return { hips, lean, look: 8, legs: [foot(feet), foot(-feet)] };
}

/** Shortens the way to the feet where turned hips would not let the legs reach. */
function reachable(body: Body & { legs: [LegTo, LegTo] }): Body {
  const { origin, side } = frameAt(body, 0);
  const leg = (i: 0 | 1): Leg => {
    const hip = origin.clone().addScaledVector(side, (i === 0 ? 1 : -1) * BODY.hipWidth);
    return { ...body.legs[i], ankle: within(hip, body.legs[i].ankle, LEG) };
  };
  return { ...body, legs: [leg(0), leg(1)] };
}

const floor = () => [mat({ from: -1, to: 1 })];
const pushing: WorkedMuscles = { main: ['chest', 'triceps'], helping: ['shoulders', 'core'] };

const singleLegPushUp: Motion = {
  muscles: { ...pressingWith('glutes') },
  tempo: [1.8, 0.2, 1.2, 0.5],
  pose: (p) => {
    const body = straightBody(lerp(15.4, 0, p));
    return {
      ...body,
      arms: [planted(0.26), planted(-0.26)],
      legs: [{ swing: -14, bend: 2, point: 12 }, body.legs[1]],
    };
  },
  props: floor,
  views: [
    view(
      'full',
      spot(0.35, -0.05),
      [58, 14, 4.1],
      'Keep one leg lifted while you lower your chest and push up.',
      'רגל אחת נשארת מורמת בזמן שמורידים את החזה ודוחפים למעלה.',
    ),
    view(
      'hips',
      at.hips,
      [150, 20, 2.8],
      'Hips stay level. Switch legs after the set.',
      'האגן נשאר מאוזן. מחליפים רגל אחרי הסט.',
    ),
  ],
};
function pressingWith(extra: 'glutes' | 'obliques'): WorkedMuscles {
  return { ...pushing, helping: [...pushing.helping, extra] };
}

const staggeredPushUp: Motion = {
  muscles: pressingWith('obliques'),
  tempo: [1.8, 0.2, 1.2, 0.5],
  pose: (p) => ({
    ...straightBody(lerp(15.4, 0, p)),
    arms: [planted(0.26, 0.67), planted(-0.26, 0.45)],
  }),
  props: floor,
  views: [
    view(
      'full',
      spot(0.3, -0.03),
      [52, 18, 4],
      'One hand a little forward, the other a little back. Lower and push up.',
      'יד אחת מעט קדימה והשנייה מעט אחורה. יורדים ודוחפים למעלה.',
    ),
    view(
      'hands',
      at.hands,
      [20, 34, 2.4],
      'Switch the place of your hands after the set.',
      'מחליפים את מיקום הידיים אחרי הסט.',
    ),
  ],
};

const renegadeRow: Motion = {
  muscles: { main: ['upperBack', 'lats', 'core'], helping: ['biceps', 'obliques', 'shoulders'] },
  tempo: [1.1, 0.4, 1.4, 0.4],
  alternates: true,
  pose: (p) => ({
    ...straightBody(19, 0.2),
    arms: [
      {
        grip: v(0.2, 0.065, 0.5).lerp(v(0.25, 0.47, 0.24), p),
        elbow: v(0.2, lerp(0.2, 0.8, p), -1),
        palm: v(-1, 0, 0),
        fingers: DOWN,
      },
      {
        grip: v(-0.2, 0.065, 0.5),
        elbow: v(-0.2, 0.2, -1),
        palm: v(1, 0, 0),
        fingers: DOWN,
      },
    ],
  }),
  props: () => [...floor(), dumbbells()],
  views: [
    view(
      'full',
      spot(0.35, -0.05),
      [56, 14, 4.1],
      'In a high plank, pull one dumbbell to your side, lower it, and switch.',
      'בפלאנק על ידיים ישרות, מושכים משקולת אחת לצד הגוף, מורידים ומחליפים.',
    ),
    view(
      'hips',
      at.hips,
      [165, 22, 2.9],
      'Hips face the floor. Feet wide apart help you stay steady.',
      'האגן פונה לרצפה. רגליים פתוחות רחב עוזרות לשמור על יציבות.',
    ),
  ],
};

const chestRotation: Motion = {
  muscles: { main: ['obliques', 'core', 'shoulders'], helping: ['upperBack', 'glutes'] },
  tempo: [1.5, 0.6, 1.5, 0.4],
  alternates: true,
  pose: (p) => {
    const ankleY = lerp(0.195, 0.12, p);
    const { hips, lean } = plank(lerp(15.4, 25, p), -0.75, ankleY);
    const roll = 80 * p;
    const turn = degToRad(roll);
    // The feet roll onto their sides together with the body.
    const over = 0.07 * Math.sin(Math.PI * p);
    const foot = (side: 1 | -1): LegTo => ({
      ankle: v(side * lerp(0.08, 0.02, p), ankleY + side * 0.05 * p + over, -0.75),
      knee: v(Math.sin(turn), -Math.cos(turn), 0),
      toes: v(0.94 * Math.sin(turn), -0.94 * Math.cos(turn) - 0.04 * p, 0.34 * (1 - p)),
    });
    const body = reachable({ hips, lean, roll, look: 4, legs: [foot(1), foot(-1)] });
    const { origin, side } = frameAt(body, BODY.shoulderHeight);
    const shoulder = origin.addScaledVector(side, BODY.shoulderWidth);
    // The free arm swings out to the side and up to the ceiling.
    const a = degToRad(lerp(-90, 80, p));
    const reach = v(Math.cos(a), Math.sin(a), 0).multiplyScalar(0.59).add(shoulder);
    const free = within(shoulder, v(0.2, 0.032, 0.56).lerp(reach, Math.min(1, 2.2 * p)), 0.595);
    const turned = Math.min(1, 5 * p);
    return {
      ...body,
      arms: [
        {
          grip: free,
          elbow: v(lerp(0.75, 0.3, p), lerp(0.35, 0.2, p), -1),
          // The hand soon points the way the arm does.
          palm: DOWN.clone().lerp(v(1, 0, 0), turned),
          fingers: FORWARD.clone().lerp(v(Math.cos(a), Math.sin(a), 0), turned),
        },
        planted(-0.2),
      ],
    };
  },
  props: floor,
  views: [
    view(
      'full',
      spot(0.55, -0.05),
      [42, 12, 4.4],
      'From a high plank, open your chest and reach one arm to the ceiling. Come back and switch.',
      'מפלאנק על ידיים ישרות, פותחים את החזה ושולחים יד לתקרה. חוזרים ומחליפים.',
    ),
    view(
      'shoulders',
      at.chest,
      [30, 12, 3],
      'The supporting hand stays under your shoulder. Push the floor away.',
      'היד התומכת נשארת מתחת לכתף. דוחפים את הרצפה.',
    ),
  ],
};

const hipRotation: Motion = {
  muscles: { main: ['obliques', 'core'], helping: ['shoulders', 'glutes'] },
  tempo: [3.4, 0, 0, 0],
  isCycle: true,
  pose: (t) => {
    // The hips turn under shoulders that stay level.
    const roll = 38 * Math.sin(2 * Math.PI * t);
    const a = degToRad(roll);
    const body = straightBody(16);
    const legs = body.legs.map((leg) => ({
      ...leg,
      knee: v(Math.sin(a), -Math.cos(a), 0),
      toes: v(0.5 * Math.sin(a), -0.94, 0.34),
    })) as [LegTo, LegTo];
    return {
      ...reachable({ ...body, roll, twist: -roll, legs }),
      arms: [planted(0.24), planted(-0.24)],
    };
  },
  props: floor,
  views: [
    view(
      'full',
      spot(0.35, -0.05),
      [135, 18, 4.1],
      'In a high plank, turn your hips slowly to one side and then to the other.',
      'בפלאנק על ידיים ישרות, מסובבים את האגן לאט לצד אחד ואז לשני.',
    ),
    view(
      'hips',
      at.hips,
      [160, 18, 2.7],
      "Shoulders stay level. Don't let your hips sink.",
      'הכתפיים נשארות מאוזנות. לא נותנים לאגן לשקוע.',
    ),
  ],
};

const armAndLegPlank: Motion = {
  muscles: { main: ['core', 'glutes', 'shoulders'], helping: ['obliques', 'lowerBack'] },
  tempo: [1.2, 1.1, 1.2, 0.5],
  alternates: true,
  pose: (p) => {
    const body = straightBody(15.4, 0.14);
    const foot = body.legs[1];
    // The straight leg turns around the hip.
    const a = degToRad(lerp(15.4, -7, p));
    const ankle = body.hips
      .clone()
      .setX(0)
      .sub(v(0, Math.sin(a), Math.cos(a)).multiplyScalar(LEG + 0.002));
    const lifted = { ...foot, ankle: ankle.setX(-0.14) };
    return {
      ...reachable({ ...body, look: 10, legs: [body.legs[0], lifted] }),
      arms: [
        {
          grip: v(0.26, 0.032, 0.56).lerp(v(0.22, 0.6, 1.115), p),
          elbow: v(0.75, lerp(0.35, -0.5, p), lerp(-1, 0, p)),
          palm: DOWN.clone().lerp(v(-1, 0, 0), p),
          fingers: FORWARD,
        },
        planted(-0.26),
      ],
    };
  },
  props: floor,
  views: [
    view(
      'full',
      spot(0.4, 0),
      [56, 14, 4.2],
      'From a high plank, lift one arm and the opposite leg. Hold, then switch.',
      'מפלאנק על ידיים ישרות, מרימים יד ורגל נגדיות. מחזיקים ומחליפים.',
    ),
    view(
      'hips',
      at.hips,
      [165, 22, 2.9],
      "Hips stay level and don't turn.",
      'האגן נשאר מאוזן ולא מסתובב.',
    ),
  ],
};

const plankUp: Motion = {
  muscles: { main: ['core', 'triceps', 'shoulders'], helping: ['chest', 'glutes'] },
  tempo: [4.6, 0, 0, 0],
  isCycle: true,
  alternates: true,
  pose: (t): Pose => {
    // How far each arm has gone from the forearm (0) to the straight arm (1).
    const left = track(t, [0.04, 0], [0.21, 1], [0.54, 1], [0.71, 0]);
    const right = track(t, [0.23, 0], [0.42, 1], [0.75, 1], [0.94, 0]);
    const arm = (side: 1 | -1, up: number): Arm => {
      const grip: Vector3 = v(0.2, 0.036, 0.86).lerp(v(0.24, 0.032, 0.56), up);
      grip.y += 0.07 * Math.sin(Math.PI * up);
      return {
        grip: grip.setX(side * grip.x),
        elbow: v(side * lerp(0.15, 0.6, up), lerp(-1, 0.2, up), lerp(-0.6, -1, up)),
        palm: DOWN,
        fingers: FORWARD,
      };
    };
    const body = straightBody(lerp(6.2, 15.4, (left + right) / 2), 0.14);
    return {
      ...reachable({ ...body, roll: 7 * (left - right) }),
      arms: [arm(1, left), arm(-1, right)],
    };
  },
  props: floor,
  views: [
    view(
      'full',
      spot(0.3, 0),
      [56, 14, 4],
      'From your forearms, push up onto one hand, then the other. Go down the same way.',
      'מהאמות, עולים על יד אחת ואז על השנייה. יורדים באותה דרך.',
    ),
    view(
      'hips',
      at.hips,
      [120, 16, 3],
      'Try not to swing your hips from side to side.',
      'משתדלים לא לנדנד את האגן מצד לצד.',
    ),
  ],
};

export const planks = {
  'single-leg-push-up': singleLegPushUp,
  'staggered-push-up': staggeredPushUp,
  'renegade-row': renegadeRow,
  'plank-t-spine-rotation': chestRotation,
  'plank-hip-rotation': hipRotation,
  'bird-dog-plank': armAndLegPlank,
  'plank-up': plankUp,
} satisfies Record<string, Motion>;
