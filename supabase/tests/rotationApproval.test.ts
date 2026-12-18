import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TestDb } from './harness';

let db: TestDb;
let admin: string;
let coach: string;
let otherCoach: string;
let client: string;

const DENIED = /permission denied|row-level security|not_allowed/;

async function one<T>(rows: Promise<T[]>): Promise<T> {
  return (await rows)[0]!;
}

const today = async () =>
  (await one(db.admin<{ d: string }>(`select private.today()::text as d`))).d;

const weekOf = async (user: string, offsetDays: number) =>
  (
    await one(
      db.as<{ w: number }>(
        user,
        `select private.plan_week(plan_weeks, plan_starts_on, private.today() + $1::int) as w
         from profiles where id = auth.uid()`,
        [offsetDays],
      ),
    )
  ).w;

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.createAdmin('admin@gym.test');
  coach = await db.createCoach('coach@gym.test', 'Coach');
  otherCoach = await db.createCoach('other@gym.test', 'Other');
  client = await db.createClient(coach, 'client@gym.test');
}, 60_000);

afterAll(() => db.close());

describe('plans of several weeks', () => {
  it('start as one week that repeats', async () => {
    expect(await weekOf(client, 0)).toBe(1);
    expect(await weekOf(client, 7)).toBe(1);
    expect(await weekOf(client, -30)).toBe(1);
  });

  it('rotate from the week the coach says is running now', async () => {
    await db.as(coach, `select set_plan_weeks($1, 3::smallint, 2::smallint)`, [client]);
    expect(await weekOf(client, 0)).toBe(2);
    expect(await weekOf(client, 7)).toBe(3);
    expect(await weekOf(client, 14)).toBe(1);
    expect(await weekOf(client, -7)).toBe(1);
    expect(await weekOf(client, -14)).toBe(3);
  });

  it('can only be set by the own coach, within 1 to 4 weeks', async () => {
    await expect(
      db.as(otherCoach, `select set_plan_weeks($1, 2::smallint, 1::smallint)`, [client]),
    ).rejects.toThrow(DENIED);
    await expect(
      db.as(client, `select set_plan_weeks($1, 2::smallint, 1::smallint)`, [client]),
    ).rejects.toThrow(DENIED);
    await expect(
      db.as(coach, `select set_plan_weeks($1, 5::smallint, 1::smallint)`, [client]),
    ).rejects.toThrow(/invalid_weeks/);
    await expect(
      db.as(coach, `select set_plan_weeks($1, 2::smallint, 3::smallint)`, [client]),
    ).rejects.toThrow(/invalid_weeks/);
  });

  it("refuse a day in a week the plan doesn't have", async () => {
    await expect(
      db.as(
        coach,
        `insert into plan_days (client_id, week_number, day_of_week) values ($1, 4, 0)`,
        [client],
      ),
    ).rejects.toThrow(DENIED);
  });

  it('accept sets only on the day of the running week', async () => {
    const date = await today();
    const exercise = await one(
      db.as<{ id: string }>(coach, `insert into exercises (name_he) values ('x') returning id`),
    );
    const add = async (week: number) => {
      const day = await one(
        db.as<{ id: string }>(
          coach,
          `insert into plan_days (client_id, week_number, day_of_week)
           values ($1, $2, extract(dow from private.today())) returning id`,
          [client, week],
        ),
      );
      return one(
        db.as<{ id: string }>(
          coach,
          `insert into plan_exercises (plan_day_id, exercise_id, position, sets, reps_min)
           values ($1, $2, 0, 3, 10) returning id`,
          [day.id, exercise.id],
        ),
      );
    };
    const running = await add(2);
    const other = await add(3);
    const log = (item: string) =>
      db.as(client, `select log_set($1, $2, 1::smallint)`, [item, date]);
    await log(running.id);
    await expect(log(other.id)).rejects.toThrow(DENIED);
  });

  it('copy a day into another week', async () => {
    const source = await one(
      db.as<{ id: string }>(coach, `select id from plan_days where week_number = 2`),
    );
    await db.as(coach, `select copy_plan_day($1, $2, 1::smallint, 0::smallint)`, [
      source.id,
      client,
    ]);
    expect(
      await db.as(coach, `select week_number, day_of_week from plan_days where week_number = 1`),
    ).toEqual([{ week_number: 1, day_of_week: 0 }]);
  });

  it('lose the days of removed weeks, but not the logged sets', async () => {
    await db.as(coach, `select set_plan_weeks($1, 1::smallint, 1::smallint)`, [client]);
    expect(await db.as(coach, `select week_number from plan_days order by 1`)).toEqual([
      { week_number: 1 },
    ]);
    expect(await db.as(client, `select exercise_name_he from workout_logs`)).toEqual([
      { exercise_name_he: 'x' },
    ]);
  });
});

describe('coaches invited by an admin', () => {
  let newCoach: string;

  beforeAll(async () => {
    const code = await db.createInvite(admin, 'Lior');
    newCoach = await db.signUp('lior@coach.test', {
      invite_code: code,
      full_name: 'Lior',
      phone: ' 050-1234567 ',
      certification: 'Wingate',
      certification_number: '123',
      gym: 'Gym',
      city: 'Haifa',
      bio: 'Hello',
    });
  });

  it('save their details, which only they and admins can read', async () => {
    expect(await db.as(newCoach, `select phone, certification, city from coach_details`)).toEqual([
      { phone: '050-1234567', certification: 'Wingate', city: 'Haifa' },
    ]);
    expect(await db.as(admin, `select coach_id from coach_details`)).toEqual([
      { coach_id: newCoach },
    ]);
    expect(await db.as(coach, `select coach_id from coach_details`)).toEqual([]);
    await expect(db.as(newCoach, `update coach_details set phone = '1'`)).rejects.toThrow(DENIED);
  });

  it("can't work or invite clients before approval", async () => {
    expect(
      await db.as(admin, `select awaiting_approval from admin_people() where id = $1`, [newCoach]),
    ).toEqual([{ awaiting_approval: true }]);
    await expect(db.createInvite(newCoach)).rejects.toThrow(DENIED);
    expect(await db.as(newCoach, `select id from exercises`)).toEqual([]);
  });

  it('can be approved by an admin only', async () => {
    await expect(db.as(coach, `select admin_approve_coach($1)`, [newCoach])).rejects.toThrow(
      DENIED,
    );
    await db.as(admin, `select admin_approve_coach($1)`, [newCoach]);
    const code = await db.createInvite(newCoach, 'Client');
    expect(await db.as(null, `select role from check_invite($1)`, [code])).toEqual([
      { role: 'client' },
    ]);
    await expect(db.as(admin, `select admin_approve_coach($1)`, [newCoach])).rejects.toThrow(
      /user_not_found/,
    );
  });

  it('are approved already when they come from the staff list', async () => {
    expect(await db.admin(`select awaiting_approval from profiles where id = $1`, [coach])).toEqual(
      [{ awaiting_approval: false }],
    );
  });
});
