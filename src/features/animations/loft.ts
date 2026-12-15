import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Vector3 } from 'three';
import { MUSCLE_COLORS, type MuscleMap, type WorkedMuscles } from './muscles';

/** One cross-section: distance along the part, then its half width, front and back depth. */
export type Ring = readonly [along: number, side: number, front: number, back: number];

const SKIN = new Color('#dcdad6');
const MAIN = new Color(MUSCLE_COLORS.main);
const HELPING = new Color(MUSCLE_COLORS.helping);

const RINGS = 44;
/** Every cross-section has this many points, one after the other. */
export const RING_POINTS = 40;

/** How many extra rings close each end with a dome. */
const CAP = 8;

function smoothRings(rings: readonly Ring[]): Ring[] {
  const through = (index: 1 | 2 | 3) =>
    new CatmullRomCurve3(
      rings.map((ring) => new Vector3(ring[0], ring[index], 0)),
      false,
      'centripetal',
    ).getPoints(RINGS);
  const [side, front, back] = [through(1), through(2), through(3)];
  // The three curves run through the same distances, so any of them gives "along".
  return side.map((point, i) => [point.x, point.y, front[i]!.y, back[i]!.y]);
}

/** Rounds off one end, so that parts meet like the joints of a doll. */
function dome([along, side, front, back]: Ring, direction: 1 | -1, height: number): Ring[] {
  return Array.from({ length: CAP }, (_, i) => {
    const angle = ((i + 1) / CAP) * (Math.PI / 2);
    const scale = Math.max(Math.cos(angle), 0.001);
    const out = along + direction * height * Math.sin(angle);
    return [out, side * scale, front * scale, back * scale];
  });
}

interface LoftOptions {
  rings: readonly Ring[];
  muscles: MuscleMap;
  worked: WorkedMuscles;
  /** Which way is "away from the body's middle" in the part's own x direction. */
  outward: 1 | -1;
  /** 2 is an ellipse; higher values are boxier. */
  squareness?: number;
  /** How far the ends bulge out: 1 is a half ball, 0 is flat. */
  roundness?: number;
}

/** A smooth body part along the y axis, facing z, coloured by the muscles that work. */
export function loft({
  rings,
  muscles,
  worked,
  outward,
  squareness = 2,
  roundness = 1,
}: LoftOptions): BufferGeometry {
  const body = smoothRings(rings);
  const [first, last] = [body[0]!, body.at(-1)!];
  const capHeight = (ring: Ring) => roundness * Math.min(ring[1], (ring[2] + ring[3]) / 2);
  const all = [
    ...dome(first, -1, capHeight(first)).reverse(),
    ...body,
    ...dome(last, 1, capHeight(last)),
  ];
  const length = last[0] - first[0];

  const positions: number[] = [];
  const colors: number[] = [];
  const faces: number[] = [];
  const round = (value: number) => Math.sign(value) * Math.abs(value) ** (2 / squareness);

  all.forEach(([along, side, front, back], ring) => {
    for (let i = 0; i < RING_POINTS; i++) {
      const angle = (i / RING_POINTS) * 2 * Math.PI;
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      positions.push(side * round(sin), along, (cos > 0 ? front : back) * round(cos));

      const amounts = muscles({
        along: (along - first[0]) / length,
        front: cos,
        out: sin * outward,
      });
      const total = (names: WorkedMuscles['main']) =>
        Math.min(
          1,
          names.reduce((sum, name) => sum + (amounts[name] ?? 0), 0),
        );
      const color = SKIN.clone()
        .lerp(HELPING, total(worked.helping))
        .lerp(MAIN, total(worked.main));
      colors.push(color.r, color.g, color.b);

      if (ring === 0) continue;
      const next = (i + 1) % RING_POINTS;
      const [a, b] = [(ring - 1) * RING_POINTS + i, (ring - 1) * RING_POINTS + next];
      const [c, d] = [a + RING_POINTS, b + RING_POINTS];
      faces.push(a, b, c, b, d, c);
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}
