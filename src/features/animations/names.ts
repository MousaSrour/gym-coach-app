/**
 * The exercises that have an animation. Kept apart from the animations, which
 * need the large 3D library, so that lists can tell which ones exist.
 */
export const ANIMATION_NAMES = [
  'back-squat',
  'reverse-lunge',
  'leg-press',
  'deadlift',
  'romanian-deadlift',
  'hip-thrust',
  'bench-press',
  'push-up',
  'lat-pulldown',
  'seated-cable-row',
  'pull-up',
  'barbell-row',
  'dumbbell-shoulder-press',
  'lateral-raise',
  'dumbbell-curl',
  'triceps-pushdown',
  'glute-bridge',
  'plank',
  'crunch',
  'dead-bug',
] as const;

export type AnimationName = (typeof ANIMATION_NAMES)[number];

/** The animation that is stored with an exercise, if the app has it. */
export const findAnimation = (name: string | null) =>
  ANIMATION_NAMES.find((option) => option === name);

export const animationPicture = (name: AnimationName) => `/animations/${name}.webp`;
