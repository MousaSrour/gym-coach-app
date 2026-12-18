import type { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { loopSeconds, poseAt } from './motion';
import { MOTIONS } from './motions';
import { ANIMATION_NAMES, type AnimationName } from './names';
import { BODY, solve } from './skeleton';

/** Moments to check in each animation. Long ones get more, so that fast parts are judged alike. */
const stepsIn = (seconds: number) => Math.max(48, Math.ceil(seconds * 12));
const bodiesOf = (name: AnimationName) => {
  const motion = MOTIONS[name];
  const seconds = loopSeconds(motion);
  const steps = stepsIn(seconds);
  return Array.from({ length: steps + 1 }, (_, i) =>
    solve(poseAt(motion, Math.min((i / steps) * seconds, seconds - 1e-6))),
  );
};

/** The longest distance that any of the points moved. */
const biggestMove = (from: Vector3[], to: Vector3[]) =>
  Math.max(...from.map((point, i) => point.distanceTo(to[i]!)));

describe.each(ANIMATION_NAMES)('%s', (name) => {
  const bodies = bodiesOf(name);

  it('reaches what the hands and feet should be on', () => {
    for (const { pose, arms, legs } of bodies) {
      pose.arms.forEach((arm, i) => {
        if ('grip' in arm) expect(arms[i]!.grip.distanceTo(arm.grip)).toBeLessThan(0.02);
      });
      pose.legs.forEach((leg, i) => {
        if ('ankle' in leg) expect(legs[i]!.end.distanceTo(leg.ankle)).toBeLessThan(0.015);
      });
    }
  });

  it('stays above the floor', () => {
    for (const { arms, legs, spine } of bodies) {
      for (const { joint, end, toeTip } of legs) {
        expect(Math.min(joint.y, end.y)).toBeGreaterThan(0.045);
        expect(toeTip.y).toBeGreaterThan(-0.01);
      }
      for (const { joint, end } of arms) expect(Math.min(joint.y, end.y)).toBeGreaterThan(0.025);
      for (const height of [0, 0.2, 0.45]) expect(spine(height).origin.y).toBeGreaterThan(0.1);
    }
  });

  it('moves smoothly and ends where it starts', () => {
    const points = bodies.map(({ arms, legs, spine }) => [
      ...arms.flatMap(({ joint, grip }) => [joint, grip]),
      ...legs.flatMap(({ joint, end }) => [joint, end]),
      spine(0).origin,
      spine(0.6).origin,
    ]);
    expect(biggestMove(points[0]!, points.at(-1)!)).toBeLessThan(0.01);
    for (let i = 1; i < points.length; i++) {
      expect(biggestMove(points[i - 1]!, points[i]!)).toBeLessThan(0.28);
    }
  });

  it('has a cue in every language for each view', () => {
    const { views } = MOTIONS[name];
    expect(views[0].id).toBe('full');
    expect(new Set(views.map(({ id }) => id)).size).toBe(views.length);
    for (const { cue } of views) {
      expect(cue.en).toMatch(/[a-z]/);
      expect(cue.he).toMatch(/[א-ת]/);
    }
  });
});

it('squats to knee height with the bar above the feet', () => {
  const bodies = bodiesOf('back-squat');
  const gaps = bodies.map(({ legs }) => legs[0].start.y - legs[0].joint.y);
  expect(Math.min(...gaps)).toBeLessThan(0.02);
  for (const { arms, legs } of bodies) {
    const overFoot = arms[0].grip.z - legs[0].end.z;
    expect(overFoot).toBeGreaterThan(0.02);
    expect(overFoot).toBeLessThan(BODY.foot / 2);
  }
});
