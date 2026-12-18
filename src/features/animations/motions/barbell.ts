// Exercises with a barbell, added with the ACE list as a guide.
import type { Vector3 } from 'three';
import type { Motion, Prop } from '../motion';
import { ramp } from '../muscles';
import { barbell, betweenHands, mat, rods } from '../props';
import { BODY, bothLegs, type Pose } from '../skeleton';
import {
  at,
  both,
  degToRad,
  FORWARD,
  frameAt,
  grab,
  heelsUp,
  lerp,
  spot,
  track,
  v,
  view,
  type Body,
} from './helpers';
import { chair, chairProps } from './shoulders';
import { squat } from './squats';

/** Where the bar rests on the front of the shoulders. */
const rackOf = (body: Body) => {
  const { origin, up, forward } = frameAt(body, 0.47);
  return origin.addScaledVector(up, 0.02).addScaledVector(forward, 0.145);
};
/** The bar anywhere between the front of the shoulders (0) and above the head (1). */
const pressed = (body: Body, amount: number, width = 0.25): Pose => {
  const rack = rackOf(body);
  const { origin } = frameAt(body, BODY.shoulderHeight);
  const around = 0.05 * Math.sin(Math.PI * Math.min(1, amount * 1.3));
  return grab(
    body,
    both(
      width,
      lerp(rack.y, origin.y + 0.588, amount),
      lerp(rack.z, origin.z + 0.02, ramp(amount, 0.5, 1)) + around,
    ),
    v(0.4, -1, lerp(0.7, 0.4, amount)),
    v(-0.1, 1 - ramp(amount, 0, 0.35), lerp(0.25, 1, ramp(amount, 0, 0.35))),
  );
};
/** Standing with the hips at some height, bending the knees and lifting the heels. */
const standingAt = (height: number, heel = 0, x = 0.13): Body => ({
  hips: v(0, height, -0.03 - 0.35 * Math.max(0, 0.925 - height)),
  lean: 1 + 25 * Math.max(0, 0.925 - height),
  legs: bothLegs({ ...heelsUp(heel, { x }), knee: v(0.22, 0, 1) }),
});

const pushPress: Motion = {
  muscles: { main: ['shoulders', 'quads'], helping: ['triceps', 'glutes', 'core'] },
  tempo: [1.7, 0.4, 2, 0.5],
  pose: (p) =>
    pressed(
      standingAt(
        track(p, [0, 0.925], [0.35, 0.83], [0.58, 0.94], [0.85, 0.925]),
        track(p, [0.4, 0], [0.58, 16], [0.85, 0]),
      ),
      track(p, [0.46, 0], [1, 1]),
    ),
  props: () => [barbell()],
  views: [
    view(
      'full',
      spot(1.1),
      [38, 5, 4.9],
      'Dip a little, push hard with your legs, and press the bar above your head.',
      'מכופפים מעט ברכיים, דוחפים חזק עם הרגליים ולוחצים את המוט מעל הראש.',
    ),
    view(
      'knees',
      at.knees,
      [60, 8, 2.8],
      'A short dip straight down, with your heels on the floor.',
      'כפיפה קצרה ישר למטה, עם העקבים על הרצפה.',
    ),
  ],
};

const seatedPress: Motion = {
  muscles: { main: ['shoulders'], helping: ['triceps', 'upperBack'] },
  tempo: [1.5, 0.3, 1.9, 0.5],
  pose: (p) =>
    grab(
      chair,
      both(0.27, lerp(1.05, 1.575, p), 0.16 - 0.17 * ramp(p, 0.5, 1)),
      v(0.5, -1, 0.35),
      FORWARD,
    ),
  props: () => [barbell(), ...chairProps()],
  views: [
    view(
      'full',
      spot(0.95),
      [36, 7, 4.5],
      'Press the bar up from your shoulders, and lower it with control.',
      'דוחפים את המוט מהכתפיים למעלה ומורידים בשליטה.',
    ),
    view(
      'back',
      at.core,
      [92, 6, 2.9],
      'Your back stays against the backrest. Feet flat on the floor.',
      'הגב צמוד למשענת. כפות הרגליים על הרצפה.',
    ),
  ],
};

const thruster: Motion = {
  muscles: { main: ['quads', 'glutes', 'shoulders'], helping: ['triceps', 'core', 'upperBack'] },
  tempo: [1.5, 0.4, 2.1, 0.3],
  pose: (p) =>
    pressed(
      squat(track(p, [0, 1], [0.62, 0]), { lean: 20, back: 0.22 }),
      track(p, [0.44, 0], [1, 1]),
    ),
  props: () => [barbell()],
  views: [
    view(
      'full',
      spot(1.02),
      [42, 6, 4.9],
      'Rise from a front squat and press the bar up in one movement.',
      'עולים מסקוואט קדמי ודוחפים את המוט למעלה בתנועה אחת.',
    ),
    view(
      'elbows',
      at.chest,
      [34, 8, 3],
      'In the squat the bar rests on your shoulders, and your chest stays up.',
      'בסקוואט המוט מונח על הכתפיים והחזה נשאר למעלה.',
    ),
  ],
};

const hangClean: Motion = {
  muscles: {
    main: ['glutes', 'hamstrings', 'quads', 'upperBack'],
    helping: ['shoulders', 'calves', 'forearms'],
  },
  tempo: [1.7, 0.4, 2, 0.5],
  // Above the knees, straight body on the toes (0.42), under the bar (0.75), standing.
  pose: (p) => {
    const body: Body = {
      hips: v(
        0,
        track(p, [0, 0.84], [0.42, 0.96], [0.75, 0.77], [1, 0.925]),
        track(p, [0, -0.25], [0.42, 0], [0.75, -0.18], [1, -0.04]),
      ),
      lean: track(p, [0, 38], [0.42, -4], [0.75, 14], [1, 2]),
      look: track(p, [0, 12], [0.42, 0]),
      legs: bothLegs({
        ...heelsUp(track(p, [0.26, 0], [0.42, 24], [0.55, 22], [0.7, 0]), { x: 0.14 }),
        knee: v(0.25, 0, 1),
      }),
    };
    const caught = track(p, [0.5, 0], [0.75, 1]);
    const grip = v(
      0.26,
      track(p, [0, 0.63], [0.42, 0.86], [0.65, 1.28]),
      track(p, [0, 0.17], [0.42, 0.13], [0.65, 0.18]),
    ).lerp(rackOf(body).setX(0.26), caught);
    return grab(
      body,
      both(grip.x, grip.y, grip.z),
      v(
        1,
        track(p, [0.36, 0], [0.58, 0.3], [0.82, -0.1]),
        track(p, [0.34, -1], [0.58, -0.1], [0.82, 1.2]),
      ),
      v(-0.1 * caught, lerp(0.05, 1, caught), lerp(-1, 0.25, caught)),
    );
  },
  props: () => [barbell({ plates: 0.2 })],
  views: [
    view(
      'full',
      spot(0.95),
      [46, 8, 4.4],
      'From above your knees, jump the bar up and catch it on your shoulders.',
      'מעל הברכיים, מקפיצים את המוט למעלה ותופסים אותו על הכתפיים.',
    ),
    view(
      'hips',
      at.hips,
      [86, 6, 3],
      'The power comes from your hips and legs. Arms only guide the bar.',
      'הכוח מגיע מהאגן ומהרגליים. הידיים רק מכוונות את המוט.',
    ),
  ],
};

const pushJerk: Motion = {
  muscles: { main: ['shoulders', 'quads', 'glutes'], helping: ['triceps', 'calves', 'core'] },
  tempo: [4.4, 0, 0, 0],
  isCycle: true,
  // Dip (0.14), drive (0.22), under the bar (0.32), standing (0.46), back to the shoulders (0.82).
  pose: (t) =>
    pressed(
      standingAt(
        track(
          t,
          [0.04, 0.925],
          [0.14, 0.82],
          [0.22, 0.95],
          [0.32, 0.79],
          [0.46, 0.925],
          [0.66, 0.925],
          [0.82, 0.86],
          [0.95, 0.925],
        ),
        track(t, [0.15, 0], [0.22, 22], [0.29, 0]),
        0.15,
      ),
      track(t, [0.18, 0], [0.32, 1], [0.6, 1], [0.82, 0]),
    ),
  props: () => [barbell()],
  views: [
    view(
      'full',
      spot(1.08),
      [40, 5, 4.9],
      'Drive the bar up with your legs, drop under it with straight arms, and stand.',
      'דוחפים את המוט עם הרגליים, צוללים מתחתיו בידיים ישרות ונעמדים.',
    ),
    view(
      'knees',
      at.knees,
      [58, 8, 3],
      'Bend your knees again to catch the bar, then stand up tall.',
      'מכופפים שוב ברכיים כדי לקבל את המוט, ואז נעמדים זקוף.',
    ),
  ],
};

const WIDE = 0.42;
const snatch: Motion = {
  muscles: {
    main: ['glutes', 'hamstrings', 'quads', 'shoulders'],
    helping: ['upperBack', 'calves', 'lowerBack', 'core'],
  },
  tempo: [2.8, 0.6, 2.8, 0.4],
  // Floor, straight body on the toes (0.48), under the bar (0.78), standing.
  pose: (p) => {
    const body: Body = {
      hips: v(
        0,
        track(p, [0, 0.5], [0.24, 0.74], [0.48, 0.96], [0.78, 0.64], [1, 0.925]),
        track(p, [0, -0.34], [0.24, -0.31], [0.48, 0], [0.78, -0.22], [1, -0.04]),
      ),
      lean: track(p, [0, 55], [0.28, 48], [0.48, -4], [0.78, 17], [1, 2]),
      look: track(p, [0, 10], [0.48, 0]),
      legs: bothLegs({
        ...heelsUp(track(p, [0.34, 0], [0.48, 24], [0.6, 20], [0.72, 0]), { x: 0.16 }),
        knee: v(0.32, 0, 1),
      }),
    };
    const { origin } = frameAt(body, BODY.shoulderHeight);
    const over = ramp(p, 0.56, 0.78);
    const bar = v(
      0,
      track(p, [0, 0.225], [0.48, 0.9], [0.66, 1.42]),
      track(p, [0, 0.09], [0.22, 0.14], [0.48, 0.13], [0.66, 0.25]),
    ).lerp(v(0, origin.y + 0.545, origin.z + 0.04), over);
    return grab(
      body,
      both(WIDE, bar.y, bar.z),
      v(
        1,
        track(p, [0.4, 0], [0.6, 0.4], [0.76, -0.6]),
        track(p, [0.4, -1], [0.6, -0.2], [0.76, -0.2]),
      ),
      v(0, 0.05, lerp(-1, 1, over)),
    );
  },
  props: () => [barbell({ plates: 0.22 })],
  views: [
    view(
      'full',
      spot(1),
      [44, 7, 4.9],
      'Lift the bar from the floor to above your head in one fast movement.',
      'מרימים את המוט מהרצפה אל מעל הראש בתנועה אחת מהירה.',
    ),
    view(
      'back',
      at.core,
      [96, 8, 3.5],
      'Start with a flat back and a wide grip. The bar stays close to you.',
      'מתחילים בגב ישר ובאחיזה רחבה. המוט נשאר קרוב לגוף.',
      'straightBack',
    ),
  ],
};

/** The end of the bar in the corner, and how far from it the hands are. */
const CORNER = v(0, 0.05, 2.12);
const TO_HANDS = 2.2;
const jammer: Motion = {
  muscles: { main: ['shoulders', 'quads', 'glutes'], helping: ['chest', 'triceps', 'core'] },
  tempo: [1.1, 0.4, 1.8, 0.4],
  pose: (p) => {
    const rise = track(p, [0, 0], [0.75, 1]);
    const a = degToRad(lerp(28.5, 46, track(p, [0.2, 0], [1, 1])));
    const body: Body = {
      hips: v(0, lerp(0.72, 0.945, rise), lerp(-0.2, 0.02, rise)),
      lean: lerp(22, 13, rise),
      legs: bothLegs({ ...heelsUp(12 * ramp(p, 0.4, 0.9), { x: 0.17 }), knee: v(0.3, 0, 1) }),
    };
    return grab(
      body,
      both(0.04, CORNER.y + TO_HANDS * Math.sin(a), CORNER.z - TO_HANDS * Math.cos(a)),
      v(0.7, -1, 0),
      v(-1, 0.3, 0),
    );
  },
  props: () => {
    const along = (from: number, to: number) => (body: Parameters<typeof betweenHands>[0]) => {
      const hands = betweenHands(body);
      const away = hands.clone().sub(CORNER).normalize();
      return [
        hands.clone().addScaledVector(away, from),
        hands.clone().addScaledVector(away, to),
      ] as [Vector3, Vector3];
    };
    const part = (kind: Parameters<typeof rods>[0], radius: number, from: number, to: number) =>
      rods(kind, radius, (body) => [along(from, to)(body)]);
    return [
      rods('steel', 0.015, (body) => [[CORNER, along(0, -0.3)(body)[1]]]),
      part('steel', 0.024, -0.3, 0.07),
      part('rubber', 0.14, -0.3, -0.255),
      rods('frame', 0.04, () => [
        [v(-0.2, 0.04, 2.14), v(0.2, 0.04, 2.14)],
        [v(0, 0.02, 2.14), v(0, 0.12, 2.14)],
      ]),
    ] satisfies Prop[];
  },
  views: [
    view(
      'full',
      spot(0.95, 0.6),
      [66, 8, 4.9],
      'From a half squat, stand up fast and push the end of the bar up and forward.',
      'מחצי סקוואט, נעמדים מהר ודוחפים את קצה המוט למעלה וקדימה.',
    ),
    view(
      'core',
      at.core,
      [86, 6, 3],
      "Legs first, arms after. Tighten your belly and don't arch your back.",
      'קודם הרגליים ואז הידיים. אוספים את הבטן ולא מקשיתים את הגב.',
    ),
  ],
};

const rollout: Motion = {
  muscles: { main: ['core'], helping: ['lats', 'shoulders', 'obliques'] },
  tempo: [2, 0.3, 1.9, 0.5],
  pose: (p) => {
    const thigh = degToRad(lerp(-6, 48, p));
    const body: Body = {
      hips: v(0, 0.06 + BODY.thigh * Math.cos(thigh), -0.45 + BODY.thigh * Math.sin(thigh)),
      lean: lerp(42, 74, p),
      curl: lerp(14, 5, p),
      look: -4,
      legs: bothLegs({
        ankle: v(0.095, 0.062, -0.45 - BODY.shin + 0.002),
        knee: v(0, -1, 1),
        toes: v(0, -0.12, -1),
      }),
    };
    const { origin } = frameAt(body, BODY.shoulderHeight);
    const [down, aside] = [origin.y - 0.2, 0.05];
    const ahead = Math.sqrt(Math.max(0, 0.592 ** 2 - aside ** 2 - down ** 2));
    return grab(
      body,
      both(BODY.shoulderWidth + aside, 0.2, origin.z + ahead),
      v(1, 0.1, -0.5),
      v(0, -1, 0.1),
    );
  },
  props: () => [barbell({ plates: 0.2 }), mat({ from: -1.05, to: -0.2 })],
  views: [
    view(
      'full',
      spot(0.4, 0),
      [58, 12, 4.1],
      'Roll the bar forward as far as your back stays straight, then pull back.',
      'מגלגלים את המוט קדימה כל עוד הגב ישר, ומושכים חזרה.',
    ),
    view(
      'core',
      at.core,
      [88, 8, 2.8],
      "Tighten belly and glutes. Don't let your lower back sink.",
      'מכווצים בטן וישבן. לא נותנים לגב התחתון לשקוע.',
    ),
  ],
};

export const barbellExercises = {
  'push-press': pushPress,
  'seated-barbell-shoulder-press': seatedPress,
  'barbell-thruster': thruster,
  'hang-clean': hangClean,
  'push-jerk': pushJerk,
  'barbell-snatch': snatch,
  'barbell-jammer': jammer,
  'barbell-rollout': rollout,
} satisfies Record<string, Motion>;
