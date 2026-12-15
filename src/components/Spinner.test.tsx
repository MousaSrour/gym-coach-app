import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { StartupSpinner } from './Spinner';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it('explains a slow start only after a while', () => {
  render(<StartupSpinner />);
  expect(screen.getByRole('status')).toHaveTextContent('Loading…');

  act(() => void vi.advanceTimersByTime(7_000));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();

  act(() => void vi.advanceTimersByTime(1_000));
  expect(screen.getByRole('alert')).toHaveTextContent('This is taking longer than usual');
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
});
