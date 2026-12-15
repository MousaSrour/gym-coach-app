import { Vector3 } from 'three';

export interface Limb {
  /** Where the knee or elbow ends up. */
  joint: Vector3;
  /** The far end. Nearer than asked for when the limb is too short to reach. */
  end: Vector3;
  /** The line the joint bends around. */
  hinge: Vector3;
}

/**
 * Bends a two-part limb so that it reaches from `start` to `target`, with the
 * knee or elbow pointing towards `bend`. Hands and feet can then stay exactly
 * on the bar and the floor while the body moves.
 */
export function bendLimb(
  start: Vector3,
  target: Vector3,
  bend: Vector3,
  upper: number,
  lower: number,
): Limb {
  const line = target.clone().sub(start);
  const distance = Math.min(line.length(), upper + lower - 1e-4);
  line.normalize();
  const hinge = line.clone().cross(bend).normalize();
  const towardsBend = hinge.clone().cross(line);

  const along = (upper ** 2 - lower ** 2 + distance ** 2) / (2 * distance);
  const aside = Math.sqrt(Math.max(0, upper ** 2 - along ** 2));
  return {
    joint: start.clone().addScaledVector(line, along).addScaledVector(towardsBend, aside),
    end: start.clone().addScaledVector(line, distance),
    hinge,
  };
}
