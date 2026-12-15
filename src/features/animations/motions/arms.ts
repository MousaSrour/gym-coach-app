import { Vector3 } from 'three';
import type { Motion } from '../motion';
import type { WorkedMuscles } from '../muscles';
import {
  backrest,
  barbell,
  bench,
  box,
  cable,
  crossBench,
  dumbbells,
  rods,
  seat,
  uprightDumbbell,
} from '../props';
import { bothArms, bothLegs } from '../skeleton';
import { onBench, onBenchArm } from './back';
import {
  at,
  both,
  FORWARD,
  grab,
  lerp,
  sitting,
  spot,
  stand,
  STANDING,
  v,
  view,
  type Body,
} from './helpers';

const curling: WorkedMuscles = { main: ['biceps'], helping: ['forearms'] };
const extending: WorkedMuscles = { main: ['triceps'], helping: ['shoulders'] };
const standing: Body = { hips: v(0, STANDING, -0.03), lean: 0, legs: bothLegs(stand()) };

const barbellCurl: Motion = {
  muscles: curling,
  tempo: [1.2, 0.4, 1.8, 0.3],
  pose: (p) => ({
    ...standing,
    arms: bothArms({ swing: lerp(3, 12, p), out: 4, bend: lerp(12, 130, p) }),
  }),
  props: () => [barbell({ plates: 0.13 })],
  views: [
    view(
      'full',
      spot(0.9),
      [38, 6, 3.9],
      'Curl the bar up to your shoulders and lower it all the way.',
      'מכופפים את המרפקים ומרימים את המוט לכתפיים, ויורדים עד הסוף.',
    ),
    view(
      'elbows',
      at.core,
      [20, 10, 2.5],
      'Elbows stay beside your body.',
      'המרפקים נשארים צמודים לצדי הגוף.',
    ),
    view(
      'back',
      at.chest,
      [140, 8, 2.8],
      "Stand tall. Don't swing your back to lift.",
      'עומדים זקוף. לא מתנדנדים עם הגב כדי להרים.',
    ),
  ],
};

const hammerCurl: Motion = {
  muscles: { main: ['biceps', 'forearms'], helping: [] },
  tempo: [1.1, 0.4, 1.7, 0.3],
  pose: (p) => ({
    ...standing,
    arms: bothArms({ swing: lerp(2, 9, p), out: 5, bend: lerp(8, 128, p), palm: 90 }),
  }),
  props: () => [dumbbells()],
  views: [
    view(
      'full',
      spot(0.88),
      [40, 6, 3.7],
      'Lift the dumbbells with palms facing each other, like holding a hammer.',
      'מרימים את המשקולות כשכפות הידיים זו מול זו, כמו אחיזה בפטיש.',
    ),
    view(
      'hands',
      at.hands,
      [25, 8, 2],
      'Thumbs up the whole way. Wrists straight.',
      'האגודלים פונים למעלה לאורך כל הדרך. שורש כף היד ישר.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [82, 6, 2],
      'Elbows stay in place, close to your body.',
      'המרפקים נשארים במקום, קרוב לגוף.',
    ),
  ],
};

const reclined: Body = { hips: v(0, 0.56, 0.1), lean: -38, legs: sitting(0.5) };

const inclineCurl: Motion = {
  muscles: curling,
  tempo: [1.2, 0.4, 2, 0.4],
  pose: (p) => ({
    ...reclined,
    look: 6,
    arms: bothArms({ swing: lerp(-38, -30, p), out: 8, bend: lerp(6, 125, p) }),
  }),
  props: () => [dumbbells(), ...seat(reclined.hips), backrest(reclined.hips, reclined.lean, 0.78)],
  views: [
    view(
      'full',
      spot(0.7),
      [55, 8, 3.7],
      'Let your arms hang down, then curl the dumbbells up.',
      'נותנים לידיים לתלות למטה, ואז מרימים את המשקולות.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [88, 6, 2.2],
      'Elbows stay behind your body and point to the floor.',
      'המרפקים נשארים מאחורי הגוף ופונים לרצפה.',
    ),
    view(
      'shoulders',
      at.chest,
      [35, 14, 2.3],
      'Shoulders stay back on the bench.',
      'הכתפיים נשארות צמודות לספסל.',
    ),
  ],
};

const concentrationCurl: Motion = {
  muscles: curling,
  tempo: [1.2, 0.5, 1.8, 0.4],
  pose: (p) => ({
    hips: v(0, 0.565, 0),
    lean: 44,
    look: 4,
    arms: [
      { swing: 44, out: 3, bend: lerp(10, 122, p), turn: 22, palm: 0 },
      { grip: v(-0.23, 0.625, 0.3), elbow: v(-1, 0.3, -0.3), palm: v(0, -1, 0), fingers: FORWARD },
    ],
    legs: bothLegs({ ...stand({ x: 0.31, z: 0.4, toesOut: 25 }), knee: v(0.65, 1, 1) }),
  }),
  props: () => [dumbbells({ hands: [0] }), bench({ from: -0.75, to: 0.14 })],
  views: [
    view(
      'full',
      spot(0.6, 0.1),
      [22, 10, 3.4],
      'Rest your arm against your inner thigh and curl the dumbbell up.',
      'משעינים את הזרוע על הירך הפנימית ומרימים את המשקולת.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [350, 10, 1.9],
      'Only the lower arm moves. The upper arm stays still.',
      'רק האמה זזה. הזרוע העליונה לא זזה.',
    ),
    view(
      'hands',
      at.hands,
      [30, 12, 2.2],
      'Squeeze at the top and lower slowly until the arm is almost straight.',
      'מכווצים למעלה ומורידים לאט עד שהיד כמעט ישרה.',
    ),
  ],
};

const preacherCurl: Motion = {
  muscles: curling,
  tempo: [1.2, 0.4, 2, 0.4],
  pose: (p) => ({
    hips: v(0, 0.6, -0.05),
    lean: 12,
    arms: bothArms({ swing: 60, out: -2, bend: lerp(10, 112, p) }),
    legs: bothLegs({ ...stand({ x: 0.2, z: 0.32 }), knee: v(0.1, 1, 1) }),
  }),
  props: () => [
    barbell({ plates: 0.11 }),
    ...seat(v(0, 0.6, -0.1)),
    box({ size: [0.56, 0.46, 0.07], at: [0, 0.79, 0.235], tilt: -45 }),
    rods('frame', 0.03, () => [
      [v(0, 0.75, 0.26), v(0, 0.02, 0.4)],
      [v(0.25, 0.02, 0.4), v(-0.25, 0.02, 0.4)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.75, 0.15),
      [58, 8, 3.7],
      'Rest your arms on the pad and curl the bar towards you.',
      'מניחים את הזרועות על הכרית ומרימים את המוט אליכם.',
    ),
    view(
      'elbows',
      at.elbows,
      [128, 24, 2.2],
      'The back of your upper arms stays on the pad.',
      'החלק האחורי של הזרועות נשאר על הכרית.',
    ),
    view(
      'hands',
      at.hands,
      [35, 14, 2.3],
      'Lower slowly. Stop just before your elbows lock.',
      'מורידים לאט. עוצרים רגע לפני שהמרפקים ננעלים.',
    ),
  ],
};

const cableCurl: Motion = {
  muscles: curling,
  tempo: [1.2, 0.4, 1.8, 0.3],
  pose: (p) => ({
    ...standing,
    lean: -1,
    arms: bothArms({ swing: lerp(10, 12, p), out: 2, bend: lerp(10, 126, p) }),
  }),
  props: () => [cable({ from: v(0, 0.14, 0.75), handle: 0.26, post: 0.92 })],
  views: [
    view(
      'full',
      spot(0.95, 0.2),
      [72, 8, 4.1],
      'Curl the bar up to your chest, against the pull of the cable.',
      'מרימים את המוט לחזה, נגד המשיכה של הכבל.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [88, 6, 2.1],
      'Elbows stay in one place beside your body.',
      'המרפקים נשארים במקום אחד לצד הגוף.',
    ),
    view(
      'back',
      at.chest,
      [150, 8, 2.7],
      'The cable pulls forward, so stand steady and tall.',
      'הכבל מושך קדימה, לכן עומדים יציב וזקוף.',
    ),
  ],
};

const bandCurl: Motion = {
  muscles: curling,
  tempo: [1.1, 0.4, 1.7, 0.3],
  pose: (p) => ({
    ...standing,
    legs: bothLegs(stand({ x: 0.15 })),
    arms: bothArms({ swing: lerp(6, 10, p), out: 5, bend: lerp(12, 128, p) }),
  }),
  props: () => [
    rods('band', 0.009, ({ arms, legs }) => {
      const under = (i: 0 | 1) => v(legs[i].end.x, 0.012, 0.03);
      return [
        [arms[0].grip, under(0)],
        [arms[1].grip, under(1)],
        [under(0), under(1)],
      ];
    }),
  ],
  views: [
    view(
      'full',
      spot(0.88),
      [36, 6, 3.7],
      'Stand on the band and curl your hands up to your shoulders.',
      'עומדים על הגומייה ומרימים את הידיים לכתפיים.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [84, 6, 2.1],
      'Elbows stay beside your body.',
      'המרפקים נשארים לצד הגוף.',
    ),
    view(
      'feet',
      at.feet,
      [30, 24, 1.7],
      'The band is under the middle of both feet, so it cannot slip.',
      'הגומייה מתחת לאמצע שתי כפות הרגליים, כדי שלא תחליק.',
    ),
  ],
};

const overheadCableExtension: Motion = {
  muscles: extending,
  tempo: [1.3, 0.4, 1.9, 0.4],
  pose: (p) => ({
    hips: v(0, 0.88, 0.02),
    lean: 24,
    look: 8,
    arms: bothArms({ swing: 152, out: -4, bend: lerp(112, 10, p), palm: 90 }),
    legs: [
      stand({ x: 0.1, z: 0.32, toesOut: 3 }),
      { ankle: v(-0.11, 0.115, -0.3), knee: FORWARD, toes: v(-0.05, -0.2, 1) },
    ],
  }),
  props: () => {
    const knot = ({ arms }: { arms: readonly { grip: Vector3; hand: Vector3 }[] }) =>
      arms[0]!.grip
        .clone()
        .setX(0)
        .add(v(0, 0.02, -0.09));
    return [
      cable({ from: v(0, 1.3, -1.05), handle: 0, post: -1.2, to: knot }),
      rods('rubber', 0.013, (body) => body.arms.map(({ grip }) => [knot(body), grip])),
    ];
  },
  views: [
    view(
      'full',
      spot(0.95, -0.2),
      [68, 6, 4.4],
      'With your back to the machine, straighten your arms forward and up.',
      'עם הגב למכונה, מיישרים את הידיים קדימה ולמעלה.',
    ),
    view(
      'elbows',
      at.elbows,
      [70, 10, 2.3],
      'Upper arms stay beside your head. Only the elbows open.',
      'הזרועות נשארות לצד הראש. רק המרפקים נפתחים.',
    ),
    view(
      'core',
      at.core,
      [92, 4, 2.7],
      "Tighten your belly, so your back doesn't arch.",
      'אוספים את הבטן כדי שהגב לא יתקשת.',
      'straightBack',
    ),
  ],
};

const lying: Body = {
  hips: v(0, 0.545, 0.25),
  lean: -90,
  legs: bothLegs({ ...stand({ x: 0.24, z: 0.58, toesOut: 15 }), knee: v(0.2, 1, 0.9) }),
};

const skullCrusher: Motion = {
  muscles: { main: ['triceps'], helping: ['forearms'] },
  tempo: [1.8, 0.3, 1.3, 0.4],
  pose: (p) => ({
    ...lying,
    arms: bothArms({ swing: lerp(94, 102, p), out: -2, bend: lerp(6, 102, p), palm: 180 }),
  }),
  props: () => [barbell({ plates: 0.11 }), bench({ from: -0.68, to: 0.4 })],
  views: [
    view(
      'full',
      spot(0.7),
      [56, 14, 3.9],
      'Bend your elbows and lower the bar towards your forehead, then straighten.',
      'מכופפים את המרפקים ומורידים את המוט לכיוון המצח, ואז מיישרים.',
    ),
    view(
      'elbows',
      at.elbows,
      [35, 26, 2.3],
      'Elbows point up and stay as wide as your shoulders.',
      'המרפקים פונים למעלה ונשארים ברוחב הכתפיים.',
    ),
    view(
      'head',
      at.head,
      [128, 22, 2.5],
      'Lower slowly and with control. Start with a light weight.',
      'מורידים לאט ובשליטה. מתחילים עם משקל קל.',
    ),
  ],
};

const closeGripBenchPress: Motion = {
  muscles: { main: ['triceps', 'chest'], helping: ['shoulders'] },
  tempo: [1.9, 0.3, 1.3, 0.5],
  pose: (p) =>
    grab(lying, both(0.17, lerp(1.14, 0.735, p), lerp(-0.2, -0.04, p)), v(0.45, -0.8, 1), FORWARD),
  props: () => [barbell(), bench({ from: -0.68, to: 0.4 })],
  views: [
    view(
      'full',
      spot(0.65),
      [48, 16, 3.9],
      'Hold the bar at shoulder width. Lower it to your chest and press up.',
      'אוחזים במוט ברוחב הכתפיים. מורידים לחזה ודוחפים למעלה.',
    ),
    view(
      'elbows',
      at.chest,
      [8, 36, 2.4],
      'Elbows stay close to your body.',
      'המרפקים נשארים קרוב לגוף.',
    ),
    view(
      'hands',
      at.hands,
      [160, 34, 2.4],
      'Hands about as wide as your shoulders, not closer.',
      'הידיים בערך ברוחב הכתפיים, לא צמודות יותר.',
    ),
  ],
};

const upright: Body = { hips: v(0, 0.555, 0), lean: -3, legs: sitting() };

const dumbbellOverheadExtension: Motion = {
  muscles: extending,
  tempo: [1.4, 0.4, 1.9, 0.3],
  pose: (p) => ({
    ...upright,
    arms: bothArms({ swing: 176, out: -13, bend: lerp(112, 10, p), turn: 6, palm: 20 }),
  }),
  props: () => [
    uprightDumbbell(),
    ...seat(upright.hips),
    backrest(v(0, 0.555, 0), upright.lean, 0.45),
  ],
  views: [
    view(
      'full',
      spot(0.95),
      [52, 6, 4.1],
      'Hold one dumbbell with both hands behind your head and straighten up.',
      'אוחזים משקולת אחת בשתי ידיים מאחורי הראש ומיישרים למעלה.',
    ),
    view(
      'elbows',
      at.elbows,
      [18, 6, 2.5],
      'Elbows stay close to your head and point up.',
      'המרפקים קרובים לראש ופונים למעלה.',
    ),
    view(
      'back',
      at.chest,
      [94, 4, 3.1],
      "Sit tall. Don't arch your back when you go up.",
      'יושבים זקוף. לא מקשיתים את הגב בעלייה.',
    ),
  ],
};

const tricepsKickback: Motion = {
  muscles: extending,
  tempo: [1.1, 0.5, 1.6, 0.3],
  pose: (p) => ({
    ...onBench,
    arms: [{ swing: -4, out: 4, bend: lerp(84, 6, p), palm: 90 }, onBenchArm],
  }),
  props: () => [dumbbells({ hands: [0] }), bench({ from: -0.66, to: 0.52 })],
  views: [
    view(
      'full',
      spot(0.65),
      [64, 12, 3.6],
      'Keep your upper arm beside your body and straighten your elbow back.',
      'הזרוע צמודה לגוף, ומיישרים את המרפק לאחור.',
    ),
    view(
      'elbows',
      at.leftElbow,
      [92, 10, 2.2],
      'The elbow stays high and in place. Only the lower arm moves.',
      'המרפק גבוה ולא זז. רק האמה נעה.',
    ),
    view(
      'back',
      at.core,
      [108, 24, 2.6],
      'Back stays flat. Use a light weight, without swinging.',
      'הגב שטוח. משקל קל, בלי תנופה.',
      'straightBack',
    ),
  ],
};

const benchDip: Motion = {
  muscles: { main: ['triceps'], helping: ['chest', 'shoulders'] },
  tempo: [1.6, 0.2, 1.2, 0.5],
  pose: (p) => ({
    hips: v(0, lerp(0.475, 0.26, p), lerp(0, 0.04, p)),
    lean: lerp(3, 6, p),
    arms: bothArms({
      grip: v(0.23, 0.462, -0.16),
      elbow: v(0.1, 0.1, -1),
      palm: v(0, -1, 0),
      fingers: FORWARD,
    }),
    legs: bothLegs({ ...stand({ x: 0.12, z: 0.56 }), knee: v(0.05, 1, 0.3) }),
  }),
  props: () => crossBench(-0.1),
  views: [
    view(
      'full',
      spot(0.5, 0.15),
      [62, 8, 3.4],
      'Hands on the bench behind you. Bend your elbows to go down, and push up.',
      'הידיים על ספסל מאחור. מכופפים מרפקים ויורדים, ואז דוחפים למעלה.',
    ),
    view(
      'elbows',
      at.elbows,
      [100, 10, 2.1],
      'Elbows point straight back.',
      'המרפקים פונים ישר לאחור.',
    ),
    view(
      'shoulders',
      at.chest,
      [80, 8, 2.1],
      "Stay close to the bench. Don't go lower than is comfortable for your shoulders.",
      'נשארים קרוב לספסל. לא יורדים מעבר למה שנוח לכתפיים.',
    ),
  ],
};

const dip: Motion = {
  muscles: { main: ['triceps', 'chest'], helping: ['shoulders'] },
  tempo: [1.8, 0.2, 1.4, 0.5],
  pose: (p) => ({
    hips: v(0, lerp(1.14, 0.92, p), lerp(-0.03, -0.14, p)),
    lean: lerp(6, 24, p),
    arms: bothArms({
      grip: v(0.27, 1.07, 0.02),
      elbow: v(0.25, 0.1, -1),
      palm: v(-0.2, -1, 0),
      fingers: FORWARD,
    }),
    legs: bothLegs({ swing: lerp(0, 12, p), bend: lerp(60, 80, p), point: 35 }),
  }),
  props: () => [
    rods('steel', 0.018, () => [
      [v(0.27, 1.04, -0.3), v(0.27, 1.04, 0.35)],
      [v(-0.27, 1.04, -0.3), v(-0.27, 1.04, 0.35)],
    ]),
    rods('frame', 0.025, () => [
      [v(0.27, 1.04, 0.35), v(0.27, 0.02, 0.45)],
      [v(-0.27, 1.04, 0.35), v(-0.27, 0.02, 0.45)],
      [v(0.27, 0.5, 0.4), v(-0.27, 0.5, 0.4)],
      [v(0.27, 0.025, 0.45), v(0.27, 0.025, -0.35)],
      [v(-0.27, 0.025, 0.45), v(-0.27, 0.025, -0.35)],
    ]),
  ],
  views: [
    view(
      'full',
      spot(0.95),
      [56, 6, 4.1],
      'Lower yourself between the bars, then push up until your arms are straight.',
      'יורדים בין המקבילים ואז דוחפים עד שהידיים ישרות.',
    ),
    view(
      'elbows',
      at.elbows,
      [88, 8, 2.3],
      'Go down until your elbows are bent about 90 degrees.',
      'יורדים עד שהמרפקים כפופים בערך ל־90 מעלות.',
    ),
    view(
      'shoulders',
      at.chest,
      [30, 12, 2.5],
      'Shoulders stay low, away from your ears.',
      'הכתפיים נשארות נמוכות, רחוק מהאוזניים.',
    ),
  ],
};

export const arms = {
  'barbell-curl': barbellCurl,
  'hammer-curl': hammerCurl,
  'incline-dumbbell-curl': inclineCurl,
  'concentration-curl': concentrationCurl,
  'preacher-curl': preacherCurl,
  'cable-curl': cableCurl,
  'band-curl': bandCurl,
  'overhead-cable-extension': overheadCableExtension,
  'skull-crusher': skullCrusher,
  'close-grip-bench-press': closeGripBenchPress,
  'dumbbell-overhead-extension': dumbbellOverheadExtension,
  'triceps-kickback': tricepsKickback,
  'bench-dip': benchDip,
  dip,
} satisfies Record<string, Motion>;
