import { Group, Matrix4, Mesh, MeshStandardMaterial, Vector3, type BufferGeometry } from 'three';
import { loft, RING_POINTS, type Ring } from './loft';
import * as muscleMaps from './muscles';
import type { MuscleMap, WorkedMuscles } from './muscles';
import type { Skeleton } from './skeleton';

type Side = 1 | -1;

const TORSO: Ring[] = [
  [-0.062, 0.085, 0.06, 0.085],
  [-0.045, 0.128, 0.08, 0.115],
  [0, 0.162, 0.095, 0.135],
  [0.05, 0.166, 0.1, 0.13],
  [0.12, 0.15, 0.1, 0.1],
  [0.2, 0.134, 0.095, 0.083],
  [0.28, 0.143, 0.102, 0.092],
  [0.36, 0.166, 0.117, 0.108],
  [0.43, 0.178, 0.115, 0.11],
  [0.48, 0.165, 0.092, 0.1],
  [0.515, 0.125, 0.07, 0.085],
  [0.55, 0.082, 0.057, 0.066],
  [0.585, 0.056, 0.05, 0.054],
];
const NECK: Ring[] = [
  [0, 0.057, 0.052, 0.056],
  [0.05, 0.052, 0.051, 0.053],
  [0.12, 0.054, 0.052, 0.056],
];
const HEAD: Ring[] = [
  [-0.112, 0.012, 0.072, -0.04],
  [-0.1, 0.034, 0.086, -0.015],
  [-0.07, 0.052, 0.094, 0.03],
  [-0.03, 0.064, 0.098, 0.07],
  [0.02, 0.073, 0.097, 0.093],
  [0.065, 0.073, 0.088, 0.094],
  [0.095, 0.061, 0.07, 0.078],
  [0.115, 0.039, 0.044, 0.05],
  [0.122, 0.015, 0.018, 0.02],
];
const THIGH: Ring[] = [
  [0, 0.083, 0.083, 0.083],
  [0.09, 0.088, 0.092, 0.084],
  [0.19, 0.08, 0.088, 0.076],
  [0.3, 0.066, 0.072, 0.062],
  [0.38, 0.055, 0.058, 0.052],
  [0.43, 0.052, 0.055, 0.05],
];
const SHIN: Ring[] = [
  [0, 0.051, 0.054, 0.05],
  [0.05, 0.051, 0.05, 0.056],
  [0.13, 0.055, 0.044, 0.069],
  [0.23, 0.045, 0.039, 0.052],
  [0.34, 0.033, 0.033, 0.035],
  [0.42, 0.034, 0.034, 0.036],
];
const UPPER_ARM: Ring[] = [
  [0, 0.06, 0.062, 0.062],
  [0.06, 0.057, 0.058, 0.058],
  [0.14, 0.045, 0.053, 0.05],
  [0.23, 0.038, 0.042, 0.04],
  [0.29, 0.037, 0.036, 0.037],
];
const FOREARM: Ring[] = [
  [0, 0.037, 0.037, 0.037],
  [0.06, 0.042, 0.04, 0.038],
  [0.15, 0.033, 0.03, 0.03],
  [0.25, 0.026, 0.021, 0.021],
];
const HAND: Ring[] = [
  [0, 0.025, 0.018, 0.02],
  [0.04, 0.04, 0.02, 0.02],
  [0.09, 0.042, 0.025, 0.014],
  [0.12, 0.036, 0.034, 0.006],
];
/** Runs from the heel to the toes; "front" is the top of the foot. */
const FOOT: Ring[] = [
  [-0.04, 0.032, 0.042, 0.036],
  [0.01, 0.038, 0.06, 0.04],
  [0.07, 0.042, 0.032, 0.04],
  [0.13, 0.05, 0.008, 0.04],
  [0.175, 0.044, -0.006, 0.04],
];

/** The axis of the foot runs this far below the ankle joint. */
const FOOT_DROP = 0.043;

/** Puts a part at `from`, pointing along `direction` with its front towards `front`. */
function place(part: Mesh, from: Vector3, direction: Vector3, front: Vector3): void {
  const y = direction.clone().normalize();
  const x = y.clone().cross(front).normalize();
  const z = x.clone().cross(y);
  part.setRotationFromMatrix(new Matrix4().makeBasis(x, y, z));
  part.position.copy(from);
}

/** A faceless figure made of smooth parts that meet in round joints. */
export class Mannequin {
  readonly object = new Group();
  private readonly material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
  private readonly worked: WorkedMuscles;
  private readonly torso: Mesh<BufferGeometry>;
  /** The straight torso, from which every bent one is calculated. */
  private readonly straight: { positions: Float32Array; normals: Float32Array };
  private readonly neck: Mesh;
  private readonly head: Mesh;
  private readonly sides;

  constructor(worked: WorkedMuscles) {
    this.worked = worked;
    this.torso = this.part(TORSO, muscleMaps.torso, 1, { squareness: 2.5, roundness: 0.15 });
    this.torso.frustumCulled = false;
    const { position, normal } = this.torso.geometry.attributes;
    this.straight = {
      positions: Float32Array.from(position!.array),
      normals: Float32Array.from(normal!.array),
    };
    this.neck = this.part(NECK, muscleMaps.none);
    this.head = this.part(HEAD, muscleMaps.none, 1, { roundness: 0.2 });
    this.sides = ([1, -1] as const).map((side) => {
      // A limb hangs down, which turns its own x direction around.
      const outward = side === 1 ? -1 : 1;
      return {
        thigh: this.part(THIGH, muscleMaps.thigh, outward),
        shin: this.part(SHIN, muscleMaps.shin, outward),
        foot: this.part(FOOT, muscleMaps.none, 1, { squareness: 2.6 }),
        upperArm: this.part(UPPER_ARM, muscleMaps.upperArm, outward),
        forearm: this.part(FOREARM, muscleMaps.forearm),
        hand: this.part(HAND, muscleMaps.none),
      };
    });
  }

  show({ spine, look, tilt, arms, legs }: Skeleton): void {
    this.bendTorso(spine);

    const collar = spine(0.55);
    const headUp = collar.up
      .clone()
      .applyAxisAngle(collar.side, -look)
      .applyAxisAngle(collar.forward, -tilt);
    const headForward = collar.forward.clone().applyAxisAngle(collar.side, -look);
    const neckUp = collar.up.clone().add(headUp).normalize();
    place(this.neck, collar.origin, neckUp, headForward);
    const headStart = collar.origin
      .clone()
      .addScaledVector(neckUp, 0.18)
      .addScaledVector(headForward, 0.018);
    place(this.head, headStart, headUp, headForward);

    this.sides.forEach(({ thigh, shin, foot, upperArm, forearm, hand }, i) => {
      const leg = legs[i]!;
      place(thigh, leg.start, leg.joint.clone().sub(leg.start), leg.upperFront);
      place(shin, leg.joint, leg.end.clone().sub(leg.joint), leg.lowerFront);
      const footStart = leg.end.clone().addScaledVector(leg.instep, -FOOT_DROP);
      place(foot, footStart, leg.toes, leg.instep);

      const arm = arms[i]!;
      place(upperArm, arm.start, arm.joint.clone().sub(arm.start), arm.upperFront);
      place(forearm, arm.joint, arm.end.clone().sub(arm.joint), arm.lowerFront);
      place(hand, arm.end, arm.hand, arm.palm);
    });
  }

  dispose(): void {
    this.object.traverse((child) => {
      if (child instanceof Mesh) (child.geometry as BufferGeometry).dispose();
    });
    this.material.dispose();
  }

  /** Moves every ring of the torso to its place along the curve of the spine. */
  private bendTorso(spine: Skeleton['spine']): void {
    const { positions, normals } = this.straight;
    const { position, normal } = this.torso.geometry.attributes;
    const point = new Vector3();
    for (let i = 0; i < positions.length / 3; i += RING_POINTS) {
      const { origin, side, up, forward } = spine(positions[i * 3 + 1]!);
      for (let j = i; j < i + RING_POINTS; j++) {
        const [x, z] = [positions[j * 3]!, positions[j * 3 + 2]!];
        point.copy(origin).addScaledVector(side, x).addScaledVector(forward, z);
        position!.setXYZ(j, point.x, point.y, point.z);
        point
          .set(0, 0, 0)
          .addScaledVector(side, normals[j * 3]!)
          .addScaledVector(up, normals[j * 3 + 1]!)
          .addScaledVector(forward, normals[j * 3 + 2]!);
        normal!.setXYZ(j, point.x, point.y, point.z);
      }
    }
    position!.needsUpdate = true;
    normal!.needsUpdate = true;
  }

  private part(
    rings: Ring[],
    muscles: MuscleMap,
    outward: Side = 1,
    shape: { squareness?: number; roundness?: number } = {},
  ): Mesh<BufferGeometry> {
    const geometry = loft({ rings, muscles, worked: this.worked, outward, ...shape });
    const part = new Mesh(geometry, this.material);
    part.castShadow = true;
    part.receiveShadow = true;
    this.object.add(part);
    return part;
  }
}
