import { expect, it } from 'vitest';
import { filterExercises } from './filterExercises';

const bench = { name_he: 'לחיצת חזה במוט', name_en: 'Bench Press', muscle_group: 'chest' } as const;
const legPress = { name_he: 'לחיצת רגליים', name_en: 'Leg Press', muscle_group: 'legs' } as const;
const plank = { name_he: 'פלאנק', name_en: null, muscle_group: 'core' } as const;
const all = [bench, legPress, plank];

it.each([
  ['', '', all],
  ['לחיצת', '', [bench, legPress]],
  ['PRESS', '', [bench, legPress]],
  ['press bench', '', [bench]],
  ['לחיצת', 'legs', [legPress]],
  ['', 'core', [plank]],
  ['null', '', []],
] as const)('"%s" in group "%s"', (text, muscleGroup, expected) => {
  expect(filterExercises(all, { text, muscleGroup })).toEqual(expected);
});
