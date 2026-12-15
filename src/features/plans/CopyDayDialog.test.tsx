import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { supabase } from '@/test/fakeSupabase';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { PlanDay, Profile } from '@/types/models';
import { CopyDayDialog } from './CopyDayDialog';

vi.mock('@/lib/supabase', () => import('@/test/fakeSupabase'));

const source = { id: 'day-1', client_id: 'c1', day_of_week: 1 } as PlanDay;
const clients = [
  { id: 'c1', full_name: 'Mousa' },
  { id: 'c2', full_name: 'Noa' },
] as Profile[];

it('asks before replacing a day that already has exercises', async () => {
  const onCopied = vi.fn();
  const user = renderWithProviders(
    <CopyDayDialog source={source} clients={clients} onCopied={onCopied} onClose={vi.fn()} />,
  );
  supabase.rpc.mockReturnValueOnce({
    throwOnError: () =>
      Promise.reject(Object.assign(new Error('target_not_empty'), { code: 'P0001' })),
  } as never);

  await user.selectOptions(screen.getByLabelText('Client'), 'Noa');
  await user.click(screen.getByRole('button', { name: 'Copy' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/will replace them/);
  expect(onCopied).not.toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: 'Replace' }));
  expect(supabase.rpc).toHaveBeenLastCalledWith('copy_plan_day', {
    p_source_day_id: 'day-1',
    p_target_client_id: 'c2',
    p_target_day_of_week: 2,
    p_replace: true,
  });
  expect(onCopied).toHaveBeenCalledWith({ clientId: 'c2', dayOfWeek: 2, replace: true });
});

it('does not offer to copy a day onto itself', async () => {
  const user = renderWithProviders(
    <CopyDayDialog source={source} clients={clients} onCopied={vi.fn()} onClose={vi.fn()} />,
  );
  await user.selectOptions(screen.getByLabelText('Day'), 'Monday');
  expect(screen.getByRole('button', { name: 'Copy' })).toBeDisabled();
});
