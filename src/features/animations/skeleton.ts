import { MathUtils, Vector3 } from 'three';
import { bendLimb } from './limb';
import { ramp } from './muscles';

const { degToRad } = MathUtils;

/** Body measurements in metres, for a person of about 1.75 m. */
export const BODY = {
  thigh: 0.43,
  shin: 0.42,
  /** From the floor to the ankle joint of a flat foot. */
  ankleHeight: 0.085,
  hipWidth: 0.095,
  shoulderHeight: 0.455,
  shoulderWidth: 0.185,
  upperArm: 0.29,
  forearm: 0.25,
  /** From the wrist to the middle of what the hand holds. */
  grip: 0.075,
  /** From the ankle joint to the tip of the toes. */
  foot: 0.19,
} as const;

/** A limb given by the angles of its joints, in degrees. All zero hangs straight down. */
interface Angles {
  /** Forwards from the body. */
  swing?: number;
  /** Sideways, away from the body. */
  out?: number;
  /** How far the elbow or knee is bent. */
  bend?: number;
}

/** A hand on a fixed point, such as a bar. The arm bends to fit. */
interface ArmTo {
  grip: Vector3;
  elbow: Vector3;
  /** Where the palm faces; only affects how the hand looks. */
  palm?: Vector3;
  /** Where the fingers point. Otherwise they continue the line of the forearm. */
  fingers?: Vector3;
}
interface ArmAngles extends Angles {
  /** Turns the lower arm inwards, so that it bends across the body instead of forwards. */
  turn?: number;
  /** 0 = palms up in a curl, 90 = palms facing each other, 180 = palms down. */
  palm?: number;
}
export type Arm = ArmTo | ArmAngles;

/** A foot on a fixed point. The leg bends to fit. */
export interface LegTo {
  ankle: Vector3;
  knee: Vector3;
  toes: Vector3;
}
interface LegAngles extends Angles {
  /** Points the toes, as in a calf raise. 0 is a right angle between foot and leg. */
  point?: number;
}
export type Leg = LegTo | LegAngles;

/**
 * Where the body is at one moment. x is the person's left, y is up and z is
 * forward when standing. Angles are in degrees.
 */
export interface Pose {
  /** The middle between the hip joints. */
  hips: Vector3;
  /** 0 = upright, 90 = face down, -90 = on the back. */
  lean: number;
  /** Rounds the back, as in a crunch. */
  curl?: number;
  /** Turns the shoulders to the person's left. */
  twist?: number;
  /** Turns the whole body around the spine. 90 = lying on the right side when face down. */
  roll?: number;
  /** Lifts the shoulders towards the ears, in metres. */
  shrug?: number;
  /** Tilts the head back, to look up. */
  look?: number;
  /** Tilts the head towards the person's left shoulder. */
  tilt?: number;
  /** Left, then right. */
  arms: [Arm, Arm];
  legs: [Leg, Leg];
}

/** The position and directions of the spine at some height above the hips. */
export interface Frame {
  origin: Vector3;
  side: Vector3;
  up: Vector3;
  forward: Vector3;
}

interface SolvedLimb {
  start: Vector3;
  joint: Vector3;
  end: Vector3;
  /** Which way the front of the upper and lower part face. */
  upperFront: Vector3;
  lowerFront: Vector3;
}
export interface SolvedArm extends SolvedLimb {
  hand: Vector3;
  palm: Vector3;
  grip: Vector3;
}
export interface SolvedLeg extends SolvedLimb {
  toes: Vector3;
  instep: Vector3;
  toeTip: Vector3;
}

export interface Skeleton {
  pose: Pose;
  spine: (height: number) => Frame;
  look: number;
  tilt: number;
  arms: [SolvedArm, SolvedArm];
  legs: [SolvedLeg, SolvedLeg];
}

const X = new Vector3(1, 0, 0);
const mix = (a: Vector3, amount: number, b: Vector3, other: number) =>
  a.clone().multiplyScalar(amount).addScaledVector(b, other);
export const middle = ([a, b]: readonly Vector3[]) => a!.clone().lerp(b!, 0.5);

/** The part of `vector` at a right angle to `axis`, with length 1. */
export const across = (vector: Vector3, axis: Vector3) =>
  vector
    .clone()
    .addScaledVector(axis, -vector.dot(axis) / axis.lengthSq())
    .normalize();

function spineOf({ hips, lean, curl = 0, twist = 0, roll = 0 }: Pose) {
  const bent = (height: number) => ramp(height, 0.05, 0.42);
  const angle = (height: number) => degToRad(lean + curl * bent(height));
  return (height: number): Frame => {
    const origin = hips.clone();
    // Follows the curve of the back in small steps. Below the hips it is straight.
    const steps = curl === 0 || height <= 0 ? 1 : 12;
    for (let i = 0; i < steps; i++) {
      const a = angle(((i + 0.5) / steps) * height);
      origin.add(new Vector3(0, Math.cos(a), Math.sin(a)).multiplyScalar(height / steps));
    }
    const a = angle(height);
    const up = new Vector3(0, Math.cos(a), Math.sin(a));
    const turned = degToRad(roll + twist * bent(height));
    const forward = new Vector3(0, -Math.sin(a), Math.cos(a)).applyAxisAngle(up, turned);
    return { origin, side: X.clone().applyAxisAngle(up, turned), up, forward };
  };
}

/** Swings a limb that hangs along the spine. Returns its direction, front and inner side. */
function swingLimb({ up, forward, side }: Frame, sign: 1 | -1, { swing = 0, out = 0 }: Angles) {
  const [s, o] = [degToRad(swing), degToRad(out)];
  const outward = side.clone().multiplyScalar(sign);
  const swung = mix(up, -Math.cos(s), forward, Math.sin(s));
  return {
    direction: mix(swung, Math.cos(o), outward, Math.sin(o)),
    front: mix(up, Math.sin(s), forward, Math.cos(s)),
    inward: mix(swung, Math.sin(o), outward, -Math.cos(o)),
  };
}

function solveArm(arm: Arm, frame: Frame, sign: 1 | -1): SolvedArm {
  const start = frame.origin.clone().addScaledVector(frame.side, sign * BODY.shoulderWidth);
  const { upperArm, forearm } = BODY;

  if ('grip' in arm) {
    // The hand continues in the direction of the forearm, which is only known
    // after solving, so this closes in on the answer.
    let limb = bendLimb(start, arm.grip, arm.elbow, upperArm, forearm);
    let hand = new Vector3();
    for (let i = 0; i < 8; i++) {
      hand = arm.fingers?.clone().normalize() ?? limb.end.clone().sub(limb.joint).normalize();
      const wrist = arm.grip.clone().addScaledVector(hand, -BODY.grip);
      limb = bendLimb(start, wrist, arm.elbow, upperArm, forearm);
    }
    const { joint, end, hinge } = limb;
    // An elbow points backwards where a knee points forwards.
    const front = (from: Vector3, to: Vector3) => to.clone().sub(from).cross(hinge).normalize();
    const lowerFront = front(joint, end);
    return {
      start,
      joint,
      end,
      upperFront: front(start, joint),
      lowerFront,
      hand,
      palm: across(arm.palm ?? lowerFront, hand),
      grip: end.clone().addScaledVector(hand, BODY.grip),
    };
  }

  const { bend = 0, turn = 0, palm = 90 } = arm;
  const swung = swingLimb(frame, sign, arm);
  const [b, t, p] = [degToRad(bend), degToRad(turn), degToRad(palm)];
  const upperFront = mix(swung.front, Math.cos(t), swung.inward, Math.sin(t));
  const hand = mix(swung.direction, Math.cos(b), upperFront, Math.sin(b));
  const lowerFront = mix(swung.direction, -Math.sin(b), upperFront, Math.cos(b));
  const inner = mix(swung.front, -Math.sin(t), swung.inward, Math.cos(t));
  const joint = start.clone().addScaledVector(swung.direction, upperArm);
  const end = joint.clone().addScaledVector(hand, forearm);
  return {
    start,
    joint,
    end,
    upperFront,
    lowerFront,
    hand,
    palm: mix(lowerFront, Math.cos(p), inner, Math.sin(p)),
    grip: end.clone().addScaledVector(hand, BODY.grip),
  };
}

function solveLeg(leg: Leg, frame: Frame, sign: 1 | -1): SolvedLeg {
  const start = frame.origin.clone().addScaledVector(frame.side, sign * BODY.hipWidth);
  const { thigh, shin } = BODY;
  let limb: SolvedLimb;
  let toes: Vector3;

  if ('ankle' in leg) {
    const { joint, end, hinge } = bendLimb(start, leg.ankle, leg.knee, thigh, shin);
    const front = (from: Vector3, to: Vector3) =>
      hinge.clone().cross(to.clone().sub(from)).normalize();
    limb = { start, joint, end, upperFront: front(start, joint), lowerFront: front(joint, end) };
    toes = leg.toes.clone().normalize();
  } else {
    const { bend = 0, point = 0 } = leg;
    const { direction, front } = swingLimb(frame, sign, leg);
    const [b, p] = [degToRad(bend), degToRad(point)];
    const lower = mix(direction, Math.cos(b), front, -Math.sin(b));
    const lowerFront = mix(direction, Math.sin(b), front, Math.cos(b));
    const joint = start.clone().addScaledVector(direction, thigh);
    const end = joint.clone().addScaledVector(lower, shin);
    limb = { start, joint, end, upperFront: front, lowerFront };
    toes = mix(lowerFront, Math.cos(p), lower, Math.sin(p));
  }
  const instep = across(limb.joint.clone().sub(limb.end), toes);
  const toeTip = limb.end
    .clone()
    .addScaledVector(toes, BODY.foot)
    .addScaledVector(instep, -BODY.ankleHeight + 0.02);
  return { ...limb, toes, instep, toeTip };
}

/** Works out where every joint is. */
export function solve(pose: Pose): Skeleton {
  const spine = spineOf(pose);
  const [shoulders, hips] = [spine(BODY.shoulderHeight), spine(0)];
  shoulders.origin.addScaledVector(shoulders.up, pose.shrug ?? 0);
  return {
    pose,
    spine,
    look: degToRad(pose.look ?? 0),
    tilt: degToRad(pose.tilt ?? 0),
    arms: [solveArm(pose.arms[0], shoulders, 1), solveArm(pose.arms[1], shoulders, -1)],
    legs: [solveLeg(pose.legs[0], hips, 1), solveLeg(pose.legs[1], hips, -1)],
  };
}

const flip = ({ x, y, z }: Vector3) => new Vector3(-x, y, z);

function mirrorArm(arm: Arm): Arm {
  if (!('grip' in arm)) return arm;
  return {
    grip: flip(arm.grip),
    elbow: flip(arm.elbow),
    palm: arm.palm && flip(arm.palm),
    fingers: arm.fingers && flip(arm.fingers),
  };
}
function mirrorLeg(leg: Leg): Leg {
  if (!('ankle' in leg)) return leg;
  return { ankle: flip(leg.ankle), knee: flip(leg.knee), toes: flip(leg.toes) };
}

/** The same for both sides, given for the left one. */
export const bothArms = (arm: Arm): [Arm, Arm] => [arm, mirrorArm(arm)];
export const bothLegs = (leg: Leg): [Leg, Leg] => [leg, mirrorLeg(leg)];

/** Swaps left and right, for exercises that alternate. */
export const mirrorPose = (pose: Pose): Pose => ({
  ...pose,
  hips: flip(pose.hips),
  twist: -(pose.twist ?? 0),
  roll: -(pose.roll ?? 0),
  tilt: -(pose.tilt ?? 0),
  arms: [mirrorArm(pose.arms[1]), mirrorArm(pose.arms[0])],
  legs: [mirrorLeg(pose.legs[1]), mirrorLeg(pose.legs[0])],
});
