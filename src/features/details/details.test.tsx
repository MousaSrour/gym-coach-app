import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '@/i18n/en.json';
import he from '@/i18n/he.json';
import { answeredDetails, finishedSignIn } from '@/test/clientAnswers';
import { backend, resetBackend, signIn, supabase } from '@/test/fakeSupabase';
import { renderApp } from '@/test/renderApp';
import type { Profile } from '@/types/models';
import { DECLARATION_VERSION } from './declaration';
import { aboutFields } from './rules';

vi.mock('@/lib/supabase', () => import('@/test/fakeSupabase'));

const coach = {
  id: 'coach-1',
  role: 'coach',
  full_name: 'Dana',
  coach_id: null,
  is_active: true,
  locale: 'en',
} as Profile;
const noa: Profile = {
  ...coach,
  id: 'noa',
  role: 'client',
  full_name: 'Noa',
  coach_id: coach.id,
};

beforeEach(() => {
  resetBackend();
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-15T10:00:00Z') });
  vi.stubGlobal('scrollTo', vi.fn());
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

type User = ReturnType<typeof renderApp>['user'];
const next = (user: User) => user.click(screen.getByRole('button', { name: 'Continue' }));
const pick = (user: User, question: string, answer: string) =>
  user.click(
    within(screen.getByRole('group', { name: question })).getByRole('radio', { name: answer }),
  );

async function fillAbout(user: User) {
  await user.type(await screen.findByLabelText('Date of birth'), '1990-05-17');
  await user.type(screen.getByLabelText('Height (cm)'), '168');
  await user.type(screen.getByLabelText('Weight (kg)'), '62.5');
  await next(user);
}

async function fillTraining(user: User) {
  await pick(user, 'What is your main goal?', 'Get stronger');
  await pick(user, 'How much have you trained before?', 'Up to a year');
  await user.selectOptions(screen.getByLabelText(/How many days a week/), '3');
  await pick(user, 'Where will you train?', 'At the gym and at home');
  await user.type(screen.getByLabelText(/What equipment/), 'Dumbbells');
  await next(user);
}

describe('a new client', () => {
  beforeEach(() => signIn(noa));

  it.each(['/', '/week', '/details'])('answers the questions before opening %s', async (path) => {
    const { router } = renderApp(path);
    expect(await screen.findByRole('heading', { name: 'Welcome, Noa!' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/welcome');
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  });

  it('gets into the app after the last step', async () => {
    const { user, router } = renderApp('/');
    await fillAbout(user);
    expect(screen.getByRole('heading', { name: 'Your training' })).toHaveFocus();
    await fillTraining(user);

    expect(screen.queryByRole('group', { name: 'Allergies' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox'));
    await pick(user, 'Injuries or pain', 'None');
    await pick(user, 'Medical conditions', 'None');
    await pick(user, 'Disabilities or limited movement', 'None');
    await pick(user, 'Allergies', 'Yes');
    await user.type(screen.getByLabelText('Allergies: please describe'), 'Latex');
    await next(user);

    expect(screen.getByRole('heading', { name: /I am responsible/ })).toBeInTheDocument();
    expect(screen.getByText(/To ask about this: fitnamo\.comp@gmail\.com/)).toBeInTheDocument();
    const accept = screen.getByRole('checkbox', { name: /read and understood/ });
    expect(accept).not.toBeChecked();
    const finish = screen.getByRole('button', { name: 'Finish' });
    await user.click(finish);
    expect(screen.getByText('Accept the declaration to finish')).toBeInTheDocument();
    expect(supabase.rpc).not.toHaveBeenCalled();

    await user.click(accept);
    await user.click(finish);

    expect(await screen.findByText('Hello, Noa')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
    expect(supabase.rpc).toHaveBeenCalledWith('save_my_details', {
      p_birth_date: '1990-05-17',
      p_height_cm: 168,
      p_weight_kg: 62.5,
      p_goal: 'get_stronger',
      p_experience: 'under_a_year',
      p_days_per_week: 3,
      p_place: 'both',
      p_home_equipment: 'Dumbbells',
      p_injuries: '',
      p_conditions: '',
      p_disabilities: '',
      p_allergies: 'Latex',
      p_other_notes: '',
      p_health_consent: true,
      p_declaration_accepted: true,
      p_declaration_version: DECLARATION_VERSION,
      p_declaration_language: 'en',
    });
  });

  it('is told what is missing or impossible', async () => {
    const { user } = renderApp('/');
    await user.type(await screen.findByLabelText('Date of birth'), '2026-01-01');
    await user.type(screen.getByLabelText('Height (cm)'), '1.7');
    await next(user);
    expect(screen.getByText('Check the date of birth')).toBeInTheDocument();
    expect(screen.getByText('Enter a whole number between 80 and 250')).toBeInTheDocument();
    expect(screen.getByText('This field is required')).toBeInTheDocument();
    expect(screen.getByLabelText('Date of birth')).toHaveFocus();
  });

  it('cannot go on without consent or with an unexplained health issue', async () => {
    const { user } = renderApp('/');
    await fillAbout(user);
    await fillTraining(user);
    await next(user);
    expect(screen.getByText('We need your consent to continue')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox'));
    for (const topic of [
      'Injuries or pain',
      'Medical conditions',
      'Disabilities or limited movement',
    ])
      await pick(user, topic, 'None');
    await next(user);
    expect(screen.getByText('Choose one of the options')).toBeInTheDocument();

    await pick(user, 'Allergies', 'Yes');
    await next(user);
    expect(screen.getByLabelText('Allergies: please describe')).toHaveFocus();

    // Taking the consent back hides the questions again.
    await user.click(screen.getByRole('checkbox'));
    expect(screen.queryByRole('group', { name: 'Allergies' })).not.toBeInTheDocument();
    await next(user);
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it('keeps the answers when going back, also unfinished ones', async () => {
    const { user } = renderApp('/');
    await fillAbout(user);
    await pick(user, 'What is your main goal?', 'Lose weight');
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText('Height (cm)')).toHaveValue(168);
    await next(user);
    expect(screen.getByRole('radio', { name: 'Lose weight' })).toBeChecked();
  });
});

describe('a client who answered', () => {
  beforeEach(() => {
    backend.tables = {
      ...finishedSignIn('noa', { injuries: 'Left knee' }),
      client_weights: [{ client_id: 'noa', measured_on: '2026-12-01', weight_kg: 62.5 }],
    };
    signIn(noa);
  });

  it('is not asked again', async () => {
    const { router } = renderApp('/welcome');
    expect(await screen.findByText('Hello, Noa')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('can look at the answers and change them', async () => {
    const { user, router } = renderApp('/details');
    expect(await screen.findByText('Left knee')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Edit' }));
    expect(screen.getByLabelText('Weight (kg)')).toHaveValue(62.5);
    await next(user);
    await next(user);
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await pick(user, 'Injuries or pain', 'None');
    await next(user);
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/details'));
    expect(screen.queryByText('Left knee')).not.toBeInTheDocument();
  });

  it('must accept again after going back and changing an answer', async () => {
    const { user } = renderApp('/details/edit');
    await screen.findByLabelText('Weight (kg)');
    for (let step = 0; step < 3; step++) await next(user);
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await user.type(screen.getByLabelText(/Anything else/), 'Bad sleep');
    await next(user);
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it.each([
    ['no declaration', []],
    ['an older declaration', [{ client_id: 'noa', version: 'older' }]],
  ])('with %s only has to accept the current one', async (_case, declarations) => {
    backend.tables.client_declarations = declarations;
    const { user } = renderApp('/week');
    await user.click(await screen.findByRole('checkbox', { name: /read and understood/ }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Hello, Noa')).toBeInTheDocument();
    expect(backend.tables.client_details).toMatchObject([{ injuries: 'Left knee' }]);
  });

  it('can read the accepted declaration again', async () => {
    backend.tables = { ...finishedSignIn('noa'), client_weights: [] };
    const { user } = renderApp('/details');
    await user.click(await screen.findByText('Read the declaration'));
    expect(screen.getByRole('heading', { name: /I am responsible/ })).toBeInTheDocument();
  });

  it('sees an error and keeps the form when saving fails', async () => {
    const { user } = renderApp('/details/edit');
    await screen.findByLabelText('Weight (kg)');
    for (let step = 0; step < 3; step++) await next(user);
    await user.click(screen.getByRole('checkbox'));
    supabase.rpc.mockReturnValueOnce({
      throwOnError: () => Promise.reject(new TypeError('Failed to fetch')),
    });
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server");
    expect(screen.getByRole('checkbox')).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByLabelText('Injuries or pain: please describe')).toHaveValue('Left knee');
  });
});

describe('a coach', () => {
  const client = (id: string, name: string) => ({ ...noa, id, full_name: name });

  beforeEach(() => {
    backend.tables = {
      profiles: [client('noa', 'Noa'), client('yossi', 'Yossi'), client('maya', 'Maya')],
      client_details: [answeredDetails('noa', { allergies: 'Latex' }), answeredDetails('yossi')],
      client_weights: [],
      plan_days: [{ client_id: 'yossi', day_of_week: 2, items: [{ id: 'item' }] }],
    };
    signIn(coach);
  });

  it('sees in the list who needs attention', async () => {
    renderApp('/coach/clients');
    const row = async (name: RegExp) => await screen.findByRole('link', { name });
    expect(await row(/^Noa/)).toHaveTextContent('Health noteWaiting for a plan');
    expect((await row(/^Yossi/)).textContent).toBe('Yossi');
    expect(await row(/^Maya/)).toHaveTextContent("Hasn't answered the questions yet");
  });

  it('is warned about a health issue above the plan and can read it', async () => {
    const { user } = renderApp('/coach/clients/noa');
    await user.click(await screen.findByRole('link', { name: 'Read it before you plan' }));
    expect(await screen.findByText('Latex')).toBeInTheDocument();
    expect(screen.getByText('Age').nextSibling).toHaveTextContent('36');
    expect(screen.getByText('The declaration has not been accepted yet')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('is told when there are no answers yet', async () => {
    renderApp('/coach/clients/maya/details');
    expect(await screen.findByRole('heading', { name: 'No answers yet' })).toBeInTheDocument();
  });
});

// Saved acceptances point to a version. If this fails because the meaning of the
// text changed, change DECLARATION_VERSION too and then update the snapshot.
it('keeps the declaration the same within one version', () => {
  expect({
    version: DECLARATION_VERSION,
    he: he.details.declaration,
    en: en.details.declaration,
  }).toMatchSnapshot();
});

it.each([
  ['2008-12-16', undefined],
  ['2008-12-17', 'errors.adultsOnly'],
  ['2026-01-01', 'errors.birthDate'],
])('someone born on %s on 2026-12-16: %s', (birthDate, error) => {
  vi.setSystemTime('2026-12-16T10:00:00Z');
  expect(aboutFields.birth_date(birthDate)?.key).toBe(error);
  vi.useRealTimers();
});
