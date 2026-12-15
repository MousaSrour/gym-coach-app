import { beforeEach, expect, it, vi } from 'vitest';
import { removeExercise } from './api';

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('@/lib/supabase', () => ({ supabase: { from } }));

const update = vi.fn();

/** Makes the delete fail with this Postgres error code, or succeed. */
function deleteAnswers(code?: string) {
  const answer = (result: Promise<unknown>) => ({ eq: () => ({ throwOnError: () => result }) });
  update.mockReturnValue(answer(Promise.resolve()));
  from.mockReturnValue({
    delete: () =>
      answer(code ? Promise.reject(Object.assign(new Error(), { code })) : Promise.resolve()),
    update,
  });
}

beforeEach(() => {
  update.mockReset();
});

it('deletes an unused exercise', async () => {
  deleteAnswers();
  await removeExercise('1');
  expect(update).not.toHaveBeenCalled();
});

it.each(['23503', '23001'])('archives an exercise that is still used (%s)', async (code) => {
  deleteAnswers(code);
  await removeExercise('1');
  expect(update).toHaveBeenCalledWith({ archived_at: expect.any(String) as string });
});

it('reports any other error', async () => {
  deleteAnswers('42501');
  await expect(removeExercise('1')).rejects.toThrow();
  expect(update).not.toHaveBeenCalled();
});
