import { expect, it } from 'vitest';
import en from './en.json';
import he from './he.json';

type Tree = { [key: string]: string | Tree };

const keys = (tree: Tree, prefix = ''): string[] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? `${prefix}${key}` : keys(value, `${prefix}${key}.`),
  );

/** Languages have different plural forms (Hebrew also has "_two"), so compare without them. */
const messages = (tree: Tree) => [
  ...new Set(keys(tree).map((key) => key.replace(/_(one|two|few|many|other)$/, ''))),
];

it('Hebrew has exactly the same messages as English', () => {
  expect(messages(he).sort()).toEqual(messages(en).sort());
});
