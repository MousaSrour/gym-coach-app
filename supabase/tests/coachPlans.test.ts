import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TestDb } from './harness';

let db: TestDb;
let admin: string;
let coach: string;

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.createAdmin('admin@plans.test');
  coach = await db.createCoach('coach@plans.test');
}, 60_000);
afterAll(() => db.close());

const planOf = async (id: string) =>
  (await db.admin<{ plan: string }>(`select plan from coach_details where coach_id = $1`, [id]))[0]
    ?.plan;

describe('coaches who sign up alone', () => {
  it.each(['start', 'pro', 'studio'])('choose the %s plan and wait for approval', async (plan) => {
    const id = await db.signUp(`${plan}@plans.test`, { plan, full_name: 'Shir', phone: '050' });
    expect(
      await db.admin(
        `select role::text, full_name, coach_id, awaiting_approval from profiles where id = $1`,
        [id],
      ),
    ).toEqual([{ role: 'coach', full_name: 'Shir', coach_id: null, awaiting_approval: true }]);
    expect(await planOf(id)).toBe(plan);
    await expect(db.createInvite(id)).rejects.toThrow(/row-level security|permission denied/);
    expect(await db.as(id, `select id from exercises`)).toEqual([]);
  });

  it('can work and get the library once an admin approves them', async () => {
    const id = await db.signUp('approved@plans.test', { plan: 'pro' });
    const owned = () => db.admin(`select id from exercises where coach_id = $1`, [id]);
    // Fake sign-ups must not be able to fill the database.
    expect(await owned()).toEqual([]);
    await db.as(admin, `select admin_approve_coach($1)`, [id]);
    expect(await db.createInvite(id)).toBeTruthy();
    const library = await db.admin(`select 1 from private.exercise_library`);
    expect(await db.as(id, `select id from exercises`)).toHaveLength(library.length);
    expect(await owned()).toHaveLength(library.length);
  });

  it.each<Record<string, string>>([
    { plan: 'pilot' },
    { plan: 'gold' },
    { plan: '' },
    { role: 'admin' },
  ])('are refused with %j', async (metadata) => {
    await expect(db.signUp('no@plans.test', metadata)).rejects.toThrow('invalid_invite');
  });

  it("can't choose a role or skip approval", async () => {
    const id = await db.signUp('sneaky@plans.test', {
      plan: 'start',
      role: 'admin',
      awaiting_approval: 'false',
    });
    expect(
      await db.admin(`select role::text, awaiting_approval from profiles where id = $1`, [id]),
    ).toEqual([{ role: 'coach', awaiting_approval: true }]);
  });

  it("can't change their plan later", async () => {
    const id = await db.signUp('change@plans.test', { plan: 'start' });
    await expect(db.as(id, `update coach_details set plan = 'studio'`)).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe('declining a coach', () => {
  const decline = (by: string | null, id: string) =>
    db.as(by, `select admin_decline_coach($1)`, [id]);
  const exists = async (id: string) =>
    (await db.admin(`select id from auth.users where id = $1`, [id])).length === 1;

  it('deletes everything about them, and they can sign up again', async () => {
    const id = await db.signUp('declined@plans.test', { plan: 'pro', phone: '050' });
    await decline(admin, id);
    expect(await exists(id)).toBe(false);
    for (const [table, column] of [
      ['profiles', 'id'],
      ['coach_details', 'coach_id'],
      ['exercises', 'coach_id'],
    ]) {
      expect(await db.admin(`select 1 from ${table} where ${column} = $1`, [id])).toEqual([]);
    }
    expect(await db.signUp('declined@plans.test', { plan: 'start' })).toBeTruthy();
  });

  it('is for admins only', async () => {
    const id = await db.signUp('safe@plans.test', { plan: 'pro' });
    for (const someone of [coach, id, null]) {
      await expect(decline(someone, id)).rejects.toThrow(/not_allowed|permission denied/);
    }
    expect(await exists(id)).toBe(true);
  });

  it('never deletes an approved coach, a client or an admin', async () => {
    const client = await db.createClient(coach, 'kept@plans.test');
    for (const id of [coach, client, admin]) {
      await expect(decline(admin, id)).rejects.toThrow('user_not_found');
      expect(await exists(id)).toBe(true);
    }
  });

  it("doesn't make a used invite work again", async () => {
    const code = await db.createInvite(admin, 'Once');
    const id = await db.signUp('once@plans.test', { invite_code: code });
    await decline(admin, id);
    expect(await db.as(null, `select * from check_invite($1)`, [code])).toEqual([]);
  });
});

describe('invites', () => {
  it('from an admin make a free pilot coach, whatever the form sends', async () => {
    const code = await db.createInvite(admin, 'Pilot');
    const id = await db.signUp('pilot@plans.test', { invite_code: code, plan: 'studio' });
    expect(await planOf(id)).toBe('pilot');
  });

  it('that are invalid do not turn into an open sign-up', async () => {
    await expect(
      db.signUp('bad@plans.test', { invite_code: 'guess', plan: 'pro' }),
    ).rejects.toThrow('invalid_invite');
  });

  it('from a coach still make a client', async () => {
    const id = await db.createClient(coach, 'client@plans.test');
    expect(await db.admin(`select role::text, coach_id from profiles where id = $1`, [id])).toEqual(
      [{ role: 'client', coach_id: coach }],
    );
    expect(await planOf(id)).toBeUndefined();
  });
});
