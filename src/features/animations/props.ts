import {
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Prop } from './motion';
import { middle, type Skeleton } from './skeleton';

const UP = new Vector3(0, 1, 0);

const steel = () => new MeshStandardMaterial({ color: '#8d9399', metalness: 0.7, roughness: 0.35 });
const rubber = () => new MeshStandardMaterial({ color: '#33383d', roughness: 0.7 });
const padding = () => new MeshStandardMaterial({ color: '#4b5560', roughness: 0.8 });
const frame = () => new MeshStandardMaterial({ color: '#b9bdc1', roughness: 0.6 });

function solid(geometry: BufferGeometry, material: Material): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** A round bar between two points. */
function rod(from: Vector3, to: Vector3, radius: number, material: Material): Mesh {
  const mesh = solid(new CylinderGeometry(radius, radius, 1, 24), material);
  stretch(mesh, from, to);
  return mesh;
}
function stretch(mesh: Mesh, from: Vector3, to: Vector3): void {
  const line = to.clone().sub(from);
  mesh.scale.y = line.length();
  mesh.position.copy(from).addScaledVector(line, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, line.normalize());
}

/** Discs along the x axis, for barbells and dumbbells. */
function disc(radius: number, width: number, x: number): Mesh {
  const mesh = solid(new CylinderGeometry(radius, radius, width, 48), rubber());
  mesh.rotation.z = Math.PI / 2;
  mesh.position.x = x;
  return mesh;
}

export const betweenHands = ({ arms }: Skeleton) => middle(arms.map(({ grip }) => grip));

/** Follows the hands, unless it rests somewhere else. Real plates have a radius of 0.22. */
export function barbell({ plates = 0.15, at = betweenHands } = {}): Prop {
  const object = new Group();
  object.add(rod(new Vector3(-0.9, 0, 0), new Vector3(0.9, 0, 0), 0.014, steel()));
  for (const side of [1, -1]) {
    object.add(disc(plates, 0.045, side * 0.72), disc(plates * 0.73, 0.035, side * 0.765));
  }
  return { object, follow: (body) => void object.position.copy(at(body)) };
}

/** One dumbbell in each hand, or only in the left one. */
export function dumbbells({ hands = [0, 1] as readonly (0 | 1)[] } = {}): Prop {
  const object = new Group();
  const items = hands.map((hand) => {
    const item = new Group();
    item.add(rod(new Vector3(-0.1, 0, 0), new Vector3(0.1, 0, 0), 0.014, steel()));
    for (const side of [1, -1]) item.add(disc(0.052, 0.07, side * 0.095));
    object.add(item);
    return { hand, item };
  });
  return {
    object,
    follow: ({ arms }) => {
      for (const { hand, item } of items) {
        const arm = arms[hand];
        item.position.copy(arm.grip).addScaledVector(arm.palm, 0.012);
        const axis = arm.hand.clone().cross(arm.palm).normalize();
        item.quaternion.setFromUnitVectors(new Vector3(1, 0, 0), axis);
      }
    },
  };
}

interface BoxOptions {
  size: [x: number, y: number, z: number];
  at: [x: number, y: number, z: number];
  /** Degrees around the x axis; positive tips the top forward. */
  tilt?: number;
  kind?: 'padding' | 'frame';
}

/** A cushion or a piece of a machine. */
export function box({ size, at, tilt = 0, kind = 'padding' }: BoxOptions): Prop {
  const radius = Math.min(0.025, Math.min(...size) / 2.1);
  const object = solid(
    new RoundedBoxGeometry(...size, 4, radius),
    kind === 'padding' ? padding() : frame(),
  );
  object.position.set(...at);
  object.rotation.x = (tilt * Math.PI) / 180;
  return { object };
}

/** A flat bench along the z axis. The cushion's top is at `height`. */
export function bench({ from, to, height = 0.43 }: { from: number; to: number; height?: number }) {
  const object = new Group();
  const length = to - from;
  const cushion = box({ size: [0.27, 0.07, length], at: [0, height - 0.035, from + length / 2] });
  object.add(cushion.object);
  for (const z of [from + 0.12, to - 0.12]) {
    object.add(
      box({ size: [0.05, height - 0.07, 0.05], at: [0, (height - 0.07) / 2, z], kind: 'frame' })
        .object,
      box({ size: [0.36, 0.035, 0.05], at: [0, 0.018, z], kind: 'frame' }).object,
    );
  }
  return { object } satisfies Prop;
}

interface CableOptions {
  /** Where the cable leaves the machine. */
  from: Vector3;
  /** Half the width of the bar the hands hold. */
  handle?: number;
  /** Where the post stands on the z axis, so that it is not in the way of the person. */
  post?: number;
}

/** A cable machine with a straight handle that follows the hands. */
export function cable({ from, handle = 0.2, post = from.z + 0.12 }: CableOptions): Prop {
  const object = new Group();
  const line = rod(from, from.clone().add(UP), 0.005, rubber());
  const bar = rod(new Vector3(-handle, 0, 0), new Vector3(handle, 0, 0), 0.013, steel());
  object.add(line, bar);
  const wheel = disc(0.045, 0.025, 0);
  wheel.position.copy(from);
  object.add(wheel);
  const top = Math.max(2.05, from.y + 0.08);
  object.add(
    box({ size: [0.1, top, 0.08], at: [0, top / 2, post], kind: 'frame' }).object,
    box({ size: [0.5, 0.04, 0.4], at: [0, 0.02, post], kind: 'frame' }).object,
    rod(from.clone().setY(from.y + 0.05), new Vector3(0, from.y + 0.05, post), 0.022, frame()),
  );
  return {
    object,
    follow: (body) => {
      const hands = betweenHands(body);
      bar.position.copy(hands);
      stretch(line, from, hands);
    },
  };
}

/** A fixed bar to hang from, on two posts. */
export function pullUpBar({ height, z = 0 }: { height: number; z?: number }): Prop {
  const object = new Group();
  const end = (x: number, y = height) => new Vector3(x, y, z);
  object.add(rod(end(-0.62), end(0.62), 0.016, steel()));
  for (const side of [1, -1])
    object.add(rod(end(side * 0.62, 0), end(side * 0.62), 0.025, frame()));
  return { object };
}

/** A ball, such as a stability ball (radius 0.32) or a medicine ball (0.13). */
export function ball(radius: number, at: (body: Skeleton) => Vector3): Prop {
  const object = solid(new SphereGeometry(radius, 48, 32), padding());
  return { object, follow: (body) => void object.position.copy(at(body)) };
}

/** A thin exercise mat along the z axis. */
export const mat = ({ from = -0.95, to = 0.95 } = {}) =>
  box({ size: [0.62, 0.012, to - from], at: [0, 0.006, (from + to) / 2] });
