import { ExerciseAnimation } from './ExerciseAnimation';
import { MOTIONS } from './motions';
import type { AnimationName } from './names';

/** Everything that needs the 3D library. Load it through LazyAnimation. */
export default function AnimationByName({ name }: { name: AnimationName }) {
  return <ExerciseAnimation key={name} motion={MOTIONS[name]} />;
}
