/** Returns a copy with the element at `index` moved by `offset`; stays put at the edges. */
export function moveItem<T>(items: readonly T[], index: number, offset: number): T[] {
  const target = index + offset;
  const result = [...items];
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) return result;
  const [moved] = result.splice(index, 1);
  result.splice(target, 0, moved!);
  return result;
}
