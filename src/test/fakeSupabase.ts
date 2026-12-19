import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { vi } from 'vitest';
import type { InviteInfo } from '@/features/auth/api';
import type { Person } from '@/features/admin/api';
import type { Profile } from '@/types/models';

type Row = Record<string, unknown>;
type Listener = (event: AuthChangeEvent, session: Session | null) => void;

/** What the fake backend currently holds. Tests change this directly. */
export const backend = {
  session: null as Session | null,
  profile: null as Profile | null,
  invite: null as InviteInfo | null,
  /** What an admin gets to see. */
  people: [] as Person[],
  /** Rows per table. Filters work; embedded rows must already be in place. */
  tables: {} as Record<string, Row[]>,
  /** "aal2" once the code from an authenticator app was entered. */
  level: 'aal2' as 'aal1' | 'aal2',
  factors: [] as { id: string; status: 'verified' | 'unverified' }[],
};

const listeners = new Set<Listener>();

export function signIn(profile: Profile): void {
  backend.profile = profile;
  backend.session = { user: { id: profile.id } } as Session;
  listeners.forEach((listener) => listener('SIGNED_IN', backend.session));
}

/** A plan of one week, unless a test says otherwise. */
const PLAN_DEFAULTS = { plan_weeks: 1, plan_starts_on: '2026-12-13', awaiting_approval: false };

/** Supports the filters the app uses, on the rows in `backend.tables`. */
const query = (table: string) => {
  const filters: ((row: Row) => boolean)[] = [];
  let isSingle = false;
  let isDelete = false;
  const where = (filter: (row: Row) => boolean) => {
    filters.push(filter);
    return builder;
  };
  const builder = {
    select: () => builder,
    update: () => builder,
    delete: () => {
      isDelete = true;
      return builder;
    },
    eq: (column: string, value: unknown) => where((row) => row[column] === value),
    gte: (column: string, value: string) => where((row) => String(row[column]) >= value),
    lte: (column: string, value: string) => where((row) => String(row[column]) <= value),
    is: () => builder,
    order: () => builder,
    limit: () => builder,
    single: () => {
      isSingle = true;
      return builder;
    },
    throwOnError: async () => {
      await Promise.resolve();
      if (table === 'profiles' && isSingle) {
        const row = (backend.tables.profiles ?? []).find((profile) =>
          filters.every((filter) => filter(profile)),
        );
        if (!row && !backend.profile) throw new Error('no profile');
        return { data: { ...PLAN_DEFAULTS, ...(row ?? backend.profile) } };
      }
      // Rows written before plans had weeks belong to week 1.
      const rows = (backend.tables[table] ?? []).map((row) =>
        table === 'plan_days' ? { week_number: 1, ...row } : row,
      );
      const matches = (row: Row) => filters.every((filter) => filter(row));
      if (isDelete)
        backend.tables[table] = (backend.tables[table] ?? []).filter((row) => !matches(row));
      return { data: rows.filter(matches) };
    },
  };
  return builder;
};

/** Stores a set like the database function does. */
function logSet(args: Record<string, unknown>) {
  const key = {
    client_id: backend.profile?.id,
    plan_exercise_id: args.p_plan_exercise_id,
    performed_on: args.p_performed_on,
    set_number: args.p_set_number,
  };
  const others = (backend.tables.workout_logs ?? []).filter((row) =>
    Object.entries(key).some(([column, value]) => row[column] !== value),
  );
  const result = {
    reps_done: args.p_reps_done ?? null,
    duration_done: args.p_duration_done ?? null,
    weight_done: args.p_weight_done ?? null,
  };
  backend.tables.workout_logs = [...others, { ...key, ...result }];
}

/** Stores the answers like the database function does. */
function saveMyDetails(args: Record<string, unknown>) {
  const answers = Object.fromEntries(
    Object.entries(args).map(([name, value]) => [name.replace('p_', ''), value]),
  );
  const key = { client_id: backend.profile?.id };
  backend.tables.client_details = [{ ...key, ...answers, updated_at: new Date().toISOString() }];
  backend.tables.client_weights = [
    { ...key, measured_on: '2026-12-15', weight_kg: answers.weight_kg },
  ];
  backend.tables.client_declarations = [
    { ...key, version: answers.declaration_version, accepted_at: new Date().toISOString() },
  ];
}

/** Covers only the calls the tested screens make. */
export const supabase = {
  auth: {
    onAuthStateChange: (listener: Listener) => {
      listeners.add(listener);
      queueMicrotask(() => listener('INITIAL_SESSION', backend.session));
      return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
    },
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    updateUser: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    mfa: {
      getAuthenticatorAssuranceLevel: vi.fn(() =>
        Promise.resolve({ data: { currentLevel: backend.level }, error: null }),
      ),
      listFactors: vi.fn(() =>
        Promise.resolve({
          data: {
            all: backend.factors,
            totp: backend.factors.filter(({ status }) => status === 'verified'),
          },
          error: null,
        }),
      ),
      unenroll: vi.fn(() => Promise.resolve({ error: null })),
      enroll: vi.fn(),
      challengeAndVerify: vi.fn(),
    },
    signOut: vi.fn(() => {
      backend.session = null;
      listeners.forEach((listener) => listener('SIGNED_OUT', null));
      return Promise.resolve({ error: null });
    }),
  },
  from: vi.fn(query),
  rpc: vi.fn((name: string, args: Record<string, unknown> = {}) => ({
    throwOnError: async () => {
      await Promise.resolve();
      if (name === 'log_set') logSet(args);
      if (name === 'save_my_details') saveMyDetails(args);
      if (name === 'admin_people') return { data: backend.people };
      return { data: name === 'check_invite' && backend.invite ? [backend.invite] : [] };
    },
  })),
};

export function resetBackend(): void {
  Object.assign(backend, {
    session: null,
    profile: null,
    invite: null,
    people: [],
    tables: {},
    level: 'aal2',
    factors: [],
  });
  listeners.clear();
  vi.clearAllMocks();
}
