import { expect, it } from 'vitest';
import { moveItem } from './moveItem';

it.each([
  [0, 1, 'bac'],
  [2, -1, 'acb'],
  [0, -1, 'abc'],
  [2, 1, 'abc'],
])('moves index %i by %i', (index, offset, expected) => {
  expect(moveItem(['a', 'b', 'c'], index, offset).join('')).toBe(expected);
});
