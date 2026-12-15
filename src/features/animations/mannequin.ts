import { Group, Matrix4, Mesh, MeshStandardMaterial, Vector3, type BufferGeometry } from 'three';
import { bendLimb } from './limb';
import { loft, type Ring } from './loft';
import * as muscleMaps from './muscles';
import type { MuscleMap, WorkedMuscles } from './muscles';

/** Body measurements in metres, for a person of about 1.75 m. */
export const BODY = {
  thigh: 0.43,
  shin: 0.42,
  ankleHeight: 0.085,
  hipWidth: 0.095,
  torso: 0.5,
  shoulderWidth: 0.185,
  upperArm: 0.29,
  forearm: 0.25,
} as const;

const SIDES = [1, -1] as const;
type Side = (typeof SIDES)[number];

/** Where the body is at one moment. Arms and legs follow from where hands and feet are. */
export interface Pose {
  /** The middle between the hip joints. */
  hips: Vector3;
  /** How far the straight back leans forward, in radians. */
  lean: number;
  /** How far the head tilts back compared with the torso, in radians. */
  headBack: number;
  /** For the left side (x > 0); the right side mirrors it. */
  ankle: Vector3;
  toesOut: number;
  kneeDirection: Vector3;
  wrist: Vector3;
  elbowDirection: Vector3;
  /** Which way the fingers continue from the wrist. */
  handDirection: Vector3;
}

const mirror = (vector: Vector3, side: Side) => new Vector3(vector.x * side, vector.y, vector.z);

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

/** Points on the body that helper lines can be drawn to. */
export interface Landmarks {
  knees: Vector3[];
  toes: Vector3[];
  /** The top and bottom of the back. */
  back: [Vector3, Vector3];
}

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
  private readonly torso: Mesh;
  private readonly neck: Mesh;
  private readonly head: Mesh;
  private readonly sides;

  constructor(worked: WorkedMuscles) {
    this.worked = worked;
    this.torso = this.part(TORSO, muscleMaps.torso, 1, { squareness: 2.5, roundness: 0.15 });
    this.neck = this.part(NECK, muscleMaps.none);
    this.head = this.part(HEAD, muscleMaps.none, 1, { roundness: 0.2 });
    this.sides = SIDES.map((side) => {
      // A limb hangs down, which turns its own x direction around.
      const outward = side === 1 ? -1 : 1;
      return {
        side,
        thigh: this.part(THIGH, muscleMaps.thigh, outward),
        shin: this.part(SHIN, muscleMaps.shin, outward),
        foot: this.part(FOOT, muscleMaps.none, 1, { squareness: 2.6 }),
        upperArm: this.part(UPPER_ARM, muscleMaps.upperArm, outward),
        forearm: this.part(FOREARM, muscleMaps.none),
        hand: this.part(HAND, muscleMaps.none),
      };
    });
  }

  setPose(pose: Pose): Landmarks {
    const landmarks: Landmarks = { knees: [], toes: [], back: [new Vector3(), new Vector3()] };
    const up = new Vector3(0, Math.cos(pose.lean), Math.sin(pose.lean));
    const forward = new Vector3(0, -Math.sin(pose.lean), Math.cos(pose.lean));
    const onTorso = (x: number, height: number, depth: number) =>
      pose.hips
        .clone()
        .add(new Vector3(x, 0, 0))
        .addScaledVector(up, height)
        .addScaledVector(forward, depth);

    place(this.torso, pose.hips, up, forward);
    landmarks.back = [onTorso(0, 0.49, -0.15), onTorso(0, 0.02, -0.17)];

    const headLean = pose.lean - pose.headBack;
    const headUp = new Vector3(0, Math.cos(headLean), Math.sin(headLean));
    const headForward = new Vector3(0, -Math.sin(headLean), Math.cos(headLean));
    const neckUp = up.clone().add(headUp);
    const neckStart = onTorso(0, 0.55, -0.004);
    place(this.neck, neckStart, neckUp, headForward);
    const headStart = neckStart.clone().addScaledVector(neckUp.normalize(), 0.18);
    place(this.head, headStart.addScaledVector(headForward, 0.018), headUp, headForward);

    for (const { side, thigh, shin, foot, upperArm, forearm, hand } of this.sides) {
      const hip = onTorso(side * BODY.hipWidth, 0, 0);
      const leg = bendLimb(
        hip,
        mirror(pose.ankle, side),
        mirror(pose.kneeDirection, side),
        BODY.thigh,
        BODY.shin,
      );
      const thighDirection = leg.joint.clone().sub(hip);
      const shinDirection = leg.end.clone().sub(leg.joint);
      place(thigh, hip, thighDirection, leg.hinge.clone().cross(thighDirection));
      place(shin, leg.joint, shinDirection, leg.hinge.clone().cross(shinDirection));
      const toes = new Vector3(side * Math.sin(pose.toesOut), 0, Math.cos(pose.toesOut));
      place(foot, leg.end.clone().setY(0.042), toes, new Vector3(0, 1, 0));
      landmarks.knees.push(leg.joint);
      landmarks.toes.push(leg.end.clone().setY(0.05).addScaledVector(toes, 0.19));

      const shoulder = onTorso(side * BODY.shoulderWidth, BODY.torso - 0.045, -0.005);
      const arm = bendLimb(
        shoulder,
        mirror(pose.wrist, side),
        mirror(pose.elbowDirection, side),
        BODY.upperArm,
        BODY.forearm,
      );
      const armDirection = arm.joint.clone().sub(shoulder);
      const forearmDirection = arm.end.clone().sub(arm.joint);
      // An elbow points backwards where a knee points forwards.
      place(upperArm, shoulder, armDirection, armDirection.clone().cross(arm.hinge));
      place(forearm, arm.joint, forearmDirection, forearmDirection.clone().cross(arm.hinge));
      place(hand, arm.end, mirror(pose.handDirection, side), forward);
    }
    return landmarks;
  }

  dispose(): void {
    this.object.traverse((child) => {
      if (child instanceof Mesh) (child.geometry as BufferGeometry).dispose();
    });
    this.material.dispose();
  }

  private part(
    rings: Ring[],
    muscles: MuscleMap,
    outward: Side = 1,
    shape: { squareness?: number; roundness?: number } = {},
  ): Mesh {
    const geometry = loft({ rings, muscles, worked: this.worked, outward, ...shape });
    const part = new Mesh(geometry, this.material);
    part.castShadow = true;
    part.receiveShadow = true;
    this.object.add(part);
    return part;
  }
}
