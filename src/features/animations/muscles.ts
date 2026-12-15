export type Muscle =
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'adductors'
  | 'calves'
  | 'core'
  | 'lowerBack'
  | 'upperBack'
  | 'lats'
  | 'obliques'
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms';

/** The muscles an exercise works, from strongest colour to none. */
export interface WorkedMuscles {
  main: readonly Muscle[];
  helping: readonly Muscle[];
}

export const MUSCLE_COLORS: Record<keyof WorkedMuscles, string> = {
  main: '#e2492f',
  helping: '#f4c08a',
};

/** A point on the surface of a body part. */
export interface SurfacePoint {
  /** 0 where the part starts (the end nearest to the torso), 1 where it ends. */
  along: number;
  /** 1 = facing forward, 0 = the side, -1 = facing back. */
  front: number;
  /** 1 = facing away from the body's middle, -1 = facing the middle. */
  out: number;
}

/** How much a point belongs to each muscle, from 0 to 1. */
export type MuscleMap = (point: SurfacePoint) => Partial<Record<Muscle, number>>;

/** 0 below `from`, 1 above `to`, and a soft edge in between. */
export const ramp = (value: number, from: number, to: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/**
 * A soft oval on the surface, around a centre. `turned` is the angle between
 * the point and the centre in radians, so `width` is an angle too.
 */
const oval = (along: number, turned: number, centre: number, height: number, width: number) =>
  1 - ramp(Math.hypot((along - centre) / height, turned / width), 0.72, 1.08);

/** Angles from straight ahead and from straight behind. */
const fromFront = ({ front }: SurfacePoint) => Math.acos(Math.min(1, Math.max(-1, front)));
const fromBack = (point: SurfacePoint) => Math.PI - fromFront(point);

export const thigh: MuscleMap = (point) => {
  const { along, out } = point;
  const inside = ramp(-out, 0.6, 0.9) * (1 - ramp(along, 0.4, 0.7));
  const glute = (1 - ramp(along, 0.1, 0.3)) * ramp(-point.front, -0.1, 0.35);
  return {
    quads: oval(along, fromFront(point), 0.47, 0.46, 1.6) * (1 - inside),
    adductors: ramp(along, 0.02, 0.15) * inside * (1 - glute),
    hamstrings: oval(along, fromBack(point), 0.52, 0.42, 1.25) * (1 - inside) * (1 - glute),
    glutes: glute,
  };
};

export const shin: MuscleMap = (point) => ({
  calves: oval(point.along, fromBack(point), 0.3, 0.28, 1.4),
});

export const upperArm: MuscleMap = (point) => ({
  shoulders: 1 - ramp(point.along, 0.22, 0.38),
  biceps: oval(point.along, fromFront(point), 0.62, 0.32, 1.2),
  triceps: oval(point.along, fromBack(point), 0.6, 0.36, 1.3),
});

/** The torso starts at the crotch and ends at the neck. */
export const torso: MuscleMap = (point) => ({
  glutes: (1 - ramp(point.along, 0.18, 0.32)) * ramp(-point.front, 0.05, 0.4),
  core: oval(point.along, fromFront(point), 0.4, 0.24, 0.85),
  chest: oval(point.along, fromFront(point), 0.73, 0.13, 1.2),
  lowerBack: oval(point.along, fromBack(point), 0.46, 0.17, 0.6),
  upperBack: oval(point.along, fromBack(point), 0.78, 0.16, 1.1),
  // One on each side, so measured from the middle of either.
  lats: oval(point.along, Math.abs(fromBack(point) - 0.95), 0.58, 0.2, 0.75),
  obliques: oval(point.along, Math.abs(fromFront(point) - 1.25), 0.4, 0.2, 0.5),
});

export const forearm: MuscleMap = ({ along }) => ({ forearms: 1 - ramp(along, 0.55, 0.8) });

export const none: MuscleMap = () => ({});
