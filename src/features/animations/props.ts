import {
  CylinderGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Prop } from './motion';
import { ramp } from './muscles';
import { middle, type Skeleton } from './skeleton';

const UP = new Vector3(0, 1, 0);

const steel = () => new MeshStandardMaterial({ color: '#8d9399', metalness: 0.7, roughness: 0.35 });
const rubber = () => new MeshStandardMaterial({ color: '#33383d', roughness: 0.7 });
const padding = () => new MeshStandardMaterial({ color: '#4b5560', roughness: 0.8 });
const frame = () => new MeshStandardMaterial({ color: '#b9bdc1', roughness: 0.6 });
const wood = () => new MeshStandardMaterial({ color: '#c9a27a', roughness: 0.75 });
const marker = () => new MeshStandardMaterial({ color: '#d9a514', roughness: 0.6 });
const iron = () => new MeshStandardMaterial({ color: '#2c3136', metalness: 0.35, roughness: 0.5 });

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
  kind?: 'padding' | 'frame' | 'wood';
}

/** A cushion or a piece of a machine. */
export function box({ size, at, tilt = 0, kind = 'padding' }: BoxOptions): Prop {
  const radius = Math.min(0.025, Math.min(...size) / 2.1);
  const object = solid(
    new RoundedBoxGeometry(...size, 4, radius),
    { padding, frame, wood }[kind](),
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

const MATERIALS = {
  steel,
  frame,
  padding,
  rubber,
  marker,
  band: () => new MeshStandardMaterial({ color: '#0f766e', roughness: 0.6 }),
};

/** Round parts between points that move: bands, machine arms, foam rollers and pedals. */
export function rods(
  kind: keyof typeof MATERIALS,
  radius: number,
  ends: (body: Skeleton, time: number) => [from: Vector3, to: Vector3][],
): Prop {
  const object = new Group();
  const material = MATERIALS[kind]();
  const parts: Mesh[] = [];
  return {
    object,
    follow: (body, time) =>
      ends(body, time).forEach(([from, to], i) => {
        if (!parts[i]) object.add((parts[i] = rod(from, to, radius, material)));
        stretch(parts[i], from, to);
      }),
  };
}

/** Moves a fixed prop, such as a cushion, along with the body. */
export const moving = (prop: Prop, at: (body: Skeleton, time: number) => Vector3): Prop => ({
  object: prop.object,
  follow: (body, time) => void prop.object.position.copy(at(body, time)),
});

/** A single upright dumbbell that both hands hold. */
export function uprightDumbbell(): Prop {
  const object = new Group();
  object.add(rod(new Vector3(0, -0.1, 0), new Vector3(0, 0.1, 0), 0.016, steel()));
  for (const side of [1, -1]) {
    const weight = disc(0.065, 0.075, 0);
    weight.rotation.z = 0;
    weight.position.y = side * 0.1;
    object.add(weight);
  }
  return { object, follow: (body) => void object.position.copy(betweenHands(body)) };
}

/** A seat on one leg, for a person whose hips are at `hips`. */
export function seat({ y, z }: Vector3): Prop[] {
  const top = y - 0.155;
  return [
    box({ size: [0.36, 0.08, 0.42], at: [0, top, z + 0.04] }),
    box({ size: [0.08, top, 0.28], at: [0, top / 2, z - 0.02], kind: 'frame' }),
    box({ size: [0.44, 0.04, 0.06], at: [0, 0.02, z - 0.2], kind: 'frame' }),
    box({ size: [0.44, 0.04, 0.06], at: [0, 0.02, z + 0.18], kind: 'frame' }),
  ];
}

/** A cushion behind the back of a person with the given hips and lean. */
export function backrest({ y, z }: Vector3, lean: number, length = 0.74): Prop {
  const a = (lean * Math.PI) / 180;
  const [along, behind] = [0.34, 0.175];
  return box({
    size: [0.29, length, 0.07],
    at: [
      0,
      y + along * Math.cos(a) + behind * Math.sin(a),
      z + along * Math.sin(a) - behind * Math.cos(a),
    ],
    tilt: lean,
  });
}

/** A bench that stands across, to lean or step on. `front` is its edge towards +z. */
export const crossBench = (front: number, top = 0.43): Prop[] => [
  box({ size: [1.1, 0.09, 0.32], at: [0, top - 0.045, front - 0.16] }),
  ...[1, -1].map((side) =>
    box({
      size: [0.06, top - 0.08, 0.26],
      at: [side * 0.42, (top - 0.08) / 2, front - 0.16],
      kind: 'frame',
    }),
  ),
];

/** Stripes on the floor that pass by under somebody who walks on the spot. */
export function floorMarks(
  spacing: number,
  /** How far the floor has moved, at a moment of the repetition from 0 to 1. */
  offset: (time: number) => number,
  { axis = 'z', width = 0.9, height = 0.004, reach = 1 }: FloorMarks = {},
): Prop {
  const object = new Group();
  const count = Math.floor((2 * reach) / spacing) + 1;
  const marks = Array.from({ length: count }, () => {
    const size: BoxOptions['size'] = axis === 'z' ? [width, 0.006, 0.025] : [0.025, 0.006, width];
    const mark = box({ size, at: [0, height, 0], kind: 'frame' }).object;
    object.add(mark);
    return mark;
  });
  return {
    object,
    follow: (_, time) =>
      marks.forEach((mark, i) => {
        const length = count * spacing;
        const place = offset(time) + i * spacing + length * 10.5;
        mark.position[axis] = (((place % length) + length) % length) - length / 2;
      }),
  };
}
interface FloorMarks {
  axis?: 'x' | 'z';
  width?: number;
  height?: number;
  /** How far the marks go from the middle. */
  reach?: number;
}

interface CableOptions {
  /** Where the cable leaves the machine. */
  from: Vector3;
  /** Half the width of the bar the hands hold. 0 leaves it out. */
  handle?: number;
  /** What the cable pulls on, when it isn't the middle between the hands. */
  to?: (body: Skeleton) => Vector3;
  /** Where the post stands on the z axis, so that it is not in the way of the person. */
  post?: number;
}

/** A cable machine with a straight handle that follows the hands. */
export function cable({
  from,
  handle = 0.2,
  to = betweenHands,
  post = from.z + 0.12,
}: CableOptions): Prop {
  const object = new Group();
  const line = rod(from, from.clone().add(UP), 0.005, rubber());
  const bar = rod(new Vector3(-handle, 0, 0), new Vector3(handle, 0, 0), 0.013, steel());
  object.add(line);
  if (handle > 0) object.add(bar);
  const wheel = disc(0.045, 0.025, 0);
  wheel.position.copy(from);
  object.add(wheel);
  const top = Math.max(2.05, from.y + 0.08);
  object.add(
    box({ size: [0.1, top, 0.08], at: [from.x, top / 2, post], kind: 'frame' }).object,
    box({ size: [0.5, 0.04, 0.4], at: [from.x, 0.02, post], kind: 'frame' }).object,
    rod(from.clone().setY(from.y + 0.05), new Vector3(from.x, from.y + 0.05, post), 0.022, frame()),
  );
  return {
    object,
    follow: (body) => {
      const end = to(body);
      bar.position.copy(end);
      stretch(line, from, end);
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
export function ball(radius: number, at: (body: Skeleton, time: number) => Vector3): Prop {
  const object = solid(new SphereGeometry(radius, 48, 32), padding());
  return { object, follow: (body, time) => void object.position.copy(at(body, time)) };
}

/** A thin exercise mat along the z axis. */
export const mat = ({ from = -0.95, to = 0.95 } = {}) =>
  box({ size: [0.62, 0.012, to - from], at: [0, 0.006, (from + to) / 2] });

/** Where a kettlebell is: its handle, the direction of the handle, and the way to the bell. */
export interface KettlebellHold {
  at: Vector3;
  axis: Vector3;
  toBell: Vector3;
}

/** A kettlebell, held by its handle. The bell has a radius of 0.09. */
export function kettlebell(hold: (body: Skeleton, time: number) => KettlebellHold): Prop {
  const object = new Group();
  const handle = solid(new TorusGeometry(0.055, 0.012, 12, 32, Math.PI), iron());
  handle.position.y = -0.055;
  object.add(
    handle,
    rod(new Vector3(0.055, -0.055, 0), new Vector3(0.05, -0.1, 0), 0.012, iron()),
    rod(new Vector3(-0.055, -0.055, 0), new Vector3(-0.05, -0.1, 0), 0.012, iron()),
  );
  const bell = solid(new SphereGeometry(0.09, 40, 24), iron());
  bell.position.y = -0.155;
  bell.scale.y = 0.92;
  object.add(bell);
  const basis = new Matrix4();
  return {
    object,
    follow: (body, time) => {
      const { at, axis, toBell } = hold(body, time);
      const x = axis.clone().normalize();
      const y = toBell.clone().projectOnPlane(x).normalize().negate();
      object.position.copy(at);
      object.quaternion.setFromRotationMatrix(basis.makeBasis(x, y, x.clone().cross(y)));
    },
  };
}

/** Held in one hand: hanging along the hand, or resting on the back of the forearm. */
export const inHand =
  (hand: 0 | 1, place: 'hang' | 'rack' | ((body: Skeleton) => number) = 'hang') =>
  (body: Skeleton): KettlebellHold => {
    const arm = body.arms[hand];
    const rack = arm.palm.clone().negate().addScaledVector(arm.hand, -0.6).normalize();
    const amount = place === 'hang' ? 0 : place === 'rack' ? 1 : place(body);
    return {
      at: arm.grip.clone(),
      axis: arm.hand.clone().cross(arm.palm),
      toBell: arm.hand.clone().lerp(rack, amount),
    };
  };

/** Held in both hands, by the handle or by its sides. `up` turns it bottom up. */
export const inBothHands =
  (place: 'hang' | 'up' = 'hang') =>
  ({ arms }: Skeleton): KettlebellHold => ({
    at: middle(arms.map(({ grip }) => grip)),
    axis: arms[0].grip.clone().sub(arms[1].grip),
    toBell:
      place === 'up'
        ? arms[0].hand.clone().add(arms[1].hand).negate()
        : arms[0].hand.clone().add(arms[1].hand),
  });

/** A BOSU: a half ball on a flat base. `at` is the middle of the base on the floor. Upside down, the base is on top. */
export function bosu({ at, upsideDown = false }: { at: Vector3; upsideDown?: boolean }): Prop {
  const object = new Group();
  const dome = solid(new SphereGeometry(0.32, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), padding());
  dome.scale.y = BOSU_HEIGHT / 0.32;
  dome.position.y = 0.03;
  const base = solid(new CylinderGeometry(0.33, 0.33, 0.03, 48), rubber());
  base.position.y = 0.015;
  object.add(dome, base);
  object.position.copy(at);
  if (upsideDown) {
    object.rotation.x = Math.PI;
    object.position.y += BOSU_HEIGHT + 0.03;
  }
  return { object };
}
/** How high the dome rises above its base. */
export const BOSU_HEIGHT = 0.2;
/** The height of the top of a BOSU at some distance from its middle. */
export const onBosu = (distance: number) =>
  0.03 + BOSU_HEIGHT * Math.sqrt(Math.max(0, 1 - (distance / 0.32) ** 2));

/** Two heavy ropes from the hands to an anchor far in front. */
export function battleRopes({
  wave,
  anchor = 3.2,
  waves = 2,
  together = true,
}: {
  /** How each rope moves: up and down, side to side, or in circles. */
  wave: 'up' | 'side' | 'circle';
  anchor?: number;
  /** Waves along the rope during one repetition. */
  waves?: number;
  /** Both hands move the same way at the same time, or one after the other. */
  together?: boolean;
}): Prop {
  const POINTS = 28;
  return rods('rubber', 0.022, ({ arms }, time) =>
    arms.flatMap(({ grip }, i) => {
      const end = new Vector3(i === 0 ? 0.2 : -0.2, 0.03, anchor);
      const points = Array.from({ length: POINTS + 1 }, (_, n) => {
        const s = n / POINTS;
        const point = grip.clone().lerp(end, s);
        point.y = lerpNumber(grip.y, 0.04, 1 - (1 - s) ** 3);
        const phase = 2 * Math.PI * (waves * time - 5 * s) + (together || i === 0 ? 0 : Math.PI);
        const size = 0.13 * Math.sin(Math.PI * s) * (1 - 0.5 * s);
        if (wave !== 'side') point.y += size * Math.sin(phase);
        if (wave !== 'up')
          point.x += size * Math.cos(phase) * (wave === 'circle' && i === 1 ? -1 : 1);
        point.y = Math.max(point.y, 0.025);
        return point;
      });
      return points.slice(1).map((point, n) => [points[n]!, point] as [Vector3, Vector3]);
    }),
  );
}
const lerpNumber = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where the two straps of a suspension trainer come together, below the bar it hangs from. */
export const strapTop = (z: number) => new Vector3(0, 2.05, z);

/** A suspension trainer (TRX) on a high bar, held by the hands or around the feet. */
export function suspension({
  z,
  holds = 'hands',
}: {
  /** Where the bar stands. */
  z: number;
  /** `oneHand` is the left hand and `oneFoot` the left foot. `heels` is for lying on the back. */
  holds?: 'hands' | 'oneHand' | 'feet' | 'oneFoot' | 'heels';
}): Prop[] {
  const top = strapTop(z);
  const bar = top.clone().setY(2.16);
  const side = (x: number, y: number) => new Vector3(x, y, z);

  /** The two ends of each handle or foot loop, and where the strap splits to hold both. */
  const ends = ({ arms, legs }: Skeleton) => {
    if (holds === 'hands' || holds === 'oneHand') {
      return (holds === 'hands' ? arms : arms.slice(0, 1)).map(({ grip, hand, palm }) => {
        const axis = hand.clone().cross(palm).normalize().multiplyScalar(0.065);
        return [grip.clone().add(axis), grip.clone().sub(axis)] as const;
      });
    }
    return (holds === 'oneFoot' ? legs.slice(0, 1) : legs).map(({ end, toes, instep }) => {
      const axis = toes.clone().cross(instep).normalize().multiplyScalar(0.052);
      const middleOfLoop = end.clone();
      // The top of the foot rests in the loop, or the heel when lying on the back.
      if (holds !== 'heels')
        middleOfLoop.addScaledVector(toes, 0.07).addScaledVector(instep, -0.04);
      return [middleOfLoop.clone().add(axis), middleOfLoop.sub(axis)] as const;
    });
  };
  const split = ([a, b]: readonly [Vector3, Vector3]) => {
    const centre = middle([a, b]);
    return centre.addScaledVector(top.clone().sub(centre).normalize(), 0.17);
  };

  const straps = rods('rubber', 0.008, (body) => [
    [bar, top],
    ...ends(body).flatMap((pair): [Vector3, Vector3][] => {
      const fork = split(pair);
      return [
        [top, fork],
        [fork, pair[0]],
        [fork, pair[1]],
      ];
    }),
  ]);
  const held = rods('marker', holds === 'hands' || holds === 'oneHand' ? 0.015 : 0.011, (body) =>
    ends(body).flatMap((pair): [Vector3, Vector3][] => {
      if (holds === 'hands' || holds === 'oneHand') return [[pair[0], pair[1]]];
      // Around the side of the foot that faces the floor.
      const down = middle(pair).sub(top).normalize().multiplyScalar(0.05);
      const [a, b] = [pair[0].clone().add(down), pair[1].clone().add(down)];
      return [
        [pair[0], a],
        [a, b],
        [b, pair[1]],
      ];
    }),
  );
  const stand = rods('frame', 0.024, () => [
    [side(-0.78, 2.16), side(0.78, 2.16)],
    [side(-0.78, 0), side(-0.78, 2.16)],
    [side(0.78, 0), side(0.78, 2.16)],
  ]);
  return [stand, straps, held];
}

/** A small training cone, 0.2 high. */
export function cone(x = 0, z = 0): Prop {
  const object = new Group();
  const body = solid(new CylinderGeometry(0.014, 0.07, CONE_HEIGHT, 32), marker());
  body.position.y = CONE_HEIGHT / 2;
  object.add(
    body,
    solid(new RoundedBoxGeometry(0.18, 0.014, 0.18, 2, 0.006), marker()).translateY(0.007),
  );
  object.position.set(x, 0, z);
  return { object };
}
export const CONE_HEIGHT = 0.2;

/** A low hurdle. Its bar runs along the given axis. */
export function hurdle(bar: 'x' | 'z'): Prop {
  const object = new Group();
  const point = (along: number, y: number, across = 0) =>
    bar === 'x' ? new Vector3(along, y, across) : new Vector3(across, y, along);
  object.add(rod(point(-0.32, HURDLE_HEIGHT), point(0.32, HURDLE_HEIGHT), 0.012, marker()));
  for (const end of [0.32, -0.32]) {
    object.add(
      rod(point(end, 0.01), point(end, HURDLE_HEIGHT), 0.012, marker()),
      rod(point(end, 0.012, -0.09), point(end, 0.012, 0.09), 0.012, marker()),
    );
  }
  return { object };
}
export const HURDLE_HEIGHT = 0.18;

interface Passing {
  axis: 'x' | 'z';
  spacing: number;
  count: number;
  /** How far they have moved, at a moment of the repetition from 0 to 1. */
  offset: (time: number) => number;
}

/** A row of things that pass by somebody who moves on the spot. They shrink away at both ends. */
export function passing(
  make: (index: number) => Object3D,
  { axis, spacing, count, offset }: Passing,
): Prop {
  const object = new Group();
  const items = Array.from({ length: count }, (_, i) => {
    const item = new Group();
    item.add(make(i));
    object.add(item);
    return item;
  });
  const length = count * spacing;
  return {
    object,
    follow: (_, time) =>
      items.forEach((item, i) => {
        const place = offset(time) + i * spacing + length / 2;
        item.position[axis] = (((place % length) + length) % length) - length / 2;
        const toEnd = length / 2 - Math.abs(item.position[axis]);
        item.scale.setScalar(Math.max(0.001, ramp(toEnd, 0, 0.16)));
      }),
  };
}

/** An agility ladder flat on the floor, 0.5 wide. The floor moves under the person. */
export function agilityLadder({ axis, spacing, count, offset }: Passing): Prop[] {
  const strip = (along: number, across: number) =>
    solid(
      new RoundedBoxGeometry(
        axis === 'x' ? along : across,
        0.012,
        axis === 'x' ? across : along,
        2,
        0.005,
      ),
      marker(),
    );
  const rails = [0.25, -0.25].map((side): Prop => {
    const object = strip(count * spacing - 0.1, 0.02);
    object.position.set(axis === 'x' ? 0 : side, 0.006, axis === 'x' ? side : 0);
    return { object };
  });
  return [...rails, passing(() => strip(0.035, 0.5), { axis, spacing, count, offset })];
}

/** Tape on the floor between the corners of a closed shape. */
export const tape = (corners: readonly Vector3[]): Prop =>
  rods('marker', 0.008, () =>
    corners.map((corner, i) => [corner, corners[(i + 1) % corners.length]!]),
  );
