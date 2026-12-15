import { expect, it } from 'vitest';
import { filterExercises, groupExercises } from './filterExercises';

const bench = {
  name_he: 'לחיצת חזה במוט',
  name_en: 'Bench Press',
  muscle_group: 'chest',
  equipment: 'barbell',
  difficulty: 3,
} as const;
const legPress = {
  name_he: 'לחיצת רגליים',
  name_en: 'Leg Press',
  muscle_group: 'legs',
  equipment: 'machine',
  difficulty: 2,
} as const;
const plank = {
  name_he: 'פלאנק',
  name_en: null,
  muscle_group: 'core',
  equipment: 'bodyweight',
  difficulty: 2,
} as const;
const all = [bench, legPress, plank];
const everything = { text: '', muscleGroup: '', equipment: '', difficulty: '' } as const;

it.each([
  [{}, all],
  [{ text: 'לחיצת' }, [bench, legPress]],
  [{ text: 'PRESS' }, [bench, legPress]],
  [{ text: 'press bench' }, [bench]],
  [{ text: 'לחיצת', muscleGroup: 'legs' }, [legPress]],
  [{ muscleGroup: 'core' }, [plank]],
  [{ equipment: 'barbell' }, [bench]],
  [{ difficulty: '2' }, [legPress, plank]],
  [{ difficulty: '2', equipment: 'machine' }, [legPress]],
  [{ text: 'null' }, []],
] as const)('filters by %o', (filter, expected) => {
  expect(filterExercises(all, { ...everything, ...filter })).toEqual(expected);
});

it('groups by body part and equipment, easy ones first', () => {
  const extension = { ...legPress, name_en: 'Leg Extension', difficulty: 1 };
  const squat = { ...bench, name_en: 'Back Squat', muscle_group: 'legs' } as const;
  expect(groupExercises([legPress, squat, extension, bench])).toEqual([
    { muscleGroup: 'chest', sections: [{ equipment: 'barbell', exercises: [bench] }] },
    {
      muscleGroup: 'legs',
      sections: [
        { equipment: 'barbell', exercises: [squat] },
        { equipment: 'machine', exercises: [extension, legPress] },
      ],
    },
  ]);
});
