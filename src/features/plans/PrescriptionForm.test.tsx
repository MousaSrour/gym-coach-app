import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/renderWithProviders';
import { PrescriptionForm } from './PrescriptionForm';

function setup() {
  const onSubmit = vi.fn(() => Promise.resolve());
  const onSuccess = vi.fn();
  const user = renderWithProviders(
    <PrescriptionForm submitLabel="Save" onSubmit={onSubmit} onSuccess={onSuccess} />,
  );
  const fill = async (label: string, value: string) => {
    const input = screen.getByRole('spinbutton', { name: label });
    await user.clear(input);
    if (value) await user.type(input, value);
  };
  const save = () => user.click(screen.getByRole('button', { name: 'Save' }));
  return { user, fill, save, onSubmit, onSuccess };
}

it('refuses values the database would reject', async () => {
  const { fill, save, onSubmit } = setup();
  await fill('Sets', '21');
  await fill('Reps', '');
  await save();
  expect(screen.getByText('Enter a whole number between 1 and 20')).toBeInTheDocument();
  expect(screen.getByText('This field is required')).toBeInTheDocument();

  await fill('Sets', '3');
  await fill('Reps', '12');
  await fill('Up to (optional)', '8');
  await save();
  expect(screen.getByText('Must be higher than the first number')).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

it('saves a timed exercise', async () => {
  const { user, fill, save, onSubmit, onSuccess } = setup();
  await user.click(screen.getByLabelText('Time'));
  expect(screen.queryByRole('spinbutton', { name: 'Reps' })).not.toBeInTheDocument();
  await fill('Time (seconds)', '45');
  await save();
  expect(onSubmit).toHaveBeenCalledWith({
    sets: 3,
    reps_min: null,
    reps_max: null,
    duration_seconds: 45,
    weight_kg: null,
    rest_seconds: 90,
    notes: '',
  });
  expect(onSuccess).toHaveBeenCalled();
});
