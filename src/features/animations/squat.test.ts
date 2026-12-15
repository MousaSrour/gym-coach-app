import { expect, it } from 'vitest';
import { Vector3 } from 'three';
import { bendLimb } from './limb';
import { BODY } from './mannequin';
import { squat } from './squat';

const moments = Array.from({ length: 60 }, (_, i) => (i / 60) * squat.seconds);

const legAt = (seconds: number) => {
  const { hips, ankle, kneeDirection } = squat.poseAt(seconds);
  const hip = hips.clone().setX(BODY.hipWidth);
  return { hip, ankle, ...bendLimb(hip, ankle, kneeDirection, BODY.thigh, BODY.shin) };
};

it('keeps the feet on the floor and the bar above the feet', () => {
  const bars = moments.map((t) => squat.poseAt(t).bar.z);
  expect(Math.max(...bars) - Math.min(...bars)).toBeLessThan(1e-6);
  for (const t of moments) {
    const { end, ankle } = legAt(t);
    expect(end.distanceTo(ankle)).toBeLessThan(1e-6);
  }
});

it('gets the hips down to knee height', () => {
  const gaps = moments.map((t) => legAt(t).hip.y - legAt(t).joint.y);
  expect(Math.min(...gaps)).toBeLessThan(0.02);
});

it('moves the knees in the direction of the toes', () => {
  const { joint, ankle } = legAt(2.6);
  const knee = joint.clone().sub(ankle).setY(0).normalize();
  const { toesOut } = squat.poseAt(0);
  const toes = new Vector3(Math.sin(toesOut), 0, Math.cos(toesOut));
  expect(knee.angleTo(toes)).toBeLessThan((15 * Math.PI) / 180);
});

it('ends where it starts, so the loop has no jump', () => {
  const [start, end] = [squat.poseAt(0), squat.poseAt(squat.seconds - 1e-6)];
  expect(start.hips.distanceTo(end.hips)).toBeLessThan(1e-3);
});
