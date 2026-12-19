import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ANIMATION_NAMES } from '../../src/features/animations/names';
import { TestDb } from './harness';

let db: TestDb;
let coachA: string;
let coachB: string;
let clientA: string; // belongs to coachA, has a plan
let clientA2: string; // belongs to coachA, no plan
let clientB: string; // belongs to coachB

let benchPress: string; // coachA's, in clientA's plan
let squat: string; // coachA's, not in any plan
let coachBExercise: string;
let todayPlanDay: string;
let todayPlanExercise: string;

const DENIED = /permission denied|row-level security/;

/** A date relative to today in Israel, as the database sees it. */
async function day(offset: number): Promise<string> {
  const [row] = await db.admin<{ d: string }>(`select (private.today() + $1::int)::text as d`, [
    offset,
  ]);
  return row!.d;
}

async function insertReturningId(user: string, sql: string, params: unknown[]): Promise<string> {
  const [row] = await db.as<{ id: string }>(user, `${sql} returning id`, params);
  return row!.id;
}

const addExercise = (coach: string, name: string) =>
  insertReturningId(coach, `insert into exercises (name_he) values ($1)`, [name]);

const addDay = (coach: string, client: string, dow: number) =>
  insertReturningId(
    coach,
    `insert into plan_days (client_id, day_of_week, title) values ($1, $2, 'Push')`,
    [client, dow],
  );

const addPlanExercise = (coach: string, planDay: string, exercise: string, position = 0) =>
  insertReturningId(
    coach,
    `insert into plan_exercises (plan_day_id, exercise_id, position, sets, reps_min, weight_kg)
     values ($1, $2, $3, 4, 8, 60)`,
    [planDay, exercise, position],
  );

const logSet = (user: string, planExercise: string, date: string, set: number, reps = 8) =>
  db.as(user, `select log_set($1, $2, $3::smallint, $4::smallint, null, 60)`, [
    planExercise,
    date,
    set,
    reps,
  ]);

beforeAll(async () => {
  db = await TestDb.create();
  coachA = await db.createCoach('a@coach.test');
  coachB = await db.createCoach('b@coach.test');
  clientA = await db.createClient(coachA, 'a@client.test');
  clientA2 = await db.createClient(coachA, 'a2@client.test');
  clientB = await db.createClient(coachB, 'b@client.test');

  benchPress = await addExercise(coachA, 'לחיצת חזה');
  squat = await addExercise(coachA, 'סקוואט');
  coachBExercise = await addExercise(coachB, 'מתח');

  const [row] = await db.admin<{ dow: number }>(
    `select extract(dow from private.today())::int as dow`,
  );
  todayPlanDay = await addDay(coachA, clientA, row!.dow);
  todayPlanExercise = await addPlanExercise(coachA, todayPlanDay, benchPress);
}, 60_000);

afterAll(() => db.close());

describe('signup', () => {
  it('rejects signups without a valid invite', async () => {
    await expect(db.signUp('x@evil.test')).rejects.toThrow('invalid_invite');
    await expect(db.signUp('x@evil.test', { invite_code: 'guess' })).rejects.toThrow(
      'invalid_invite',
    );
    expect(await db.admin(`select 1 from auth.users where email = 'x@evil.test'`)).toEqual([]);
  });

  it('ignores a role or coach sent by the client', async () => {
    const id = await db.signUp('sneaky@client.test', {
      invite_code: await db.createInvite(coachA),
      role: 'coach',
      coach_id: coachB,
    });
    expect(await db.admin(`select role, coach_id from profiles where id = $1`, [id])).toEqual([
      { role: 'client', coach_id: coachA },
    ]);
  });

  it('accepts each invite once, even after that client is deleted', async () => {
    const code = await db.createInvite(coachA);
    const id = await db.signUp('once@client.test', { invite_code: code });
    await expect(db.signUp('twice@client.test', { invite_code: code })).rejects.toThrow(
      'invalid_invite',
    );
    await db.admin(`delete from auth.users where id = $1`, [id]);
    await expect(db.signUp('twice@client.test', { invite_code: code })).rejects.toThrow(
      'invalid_invite',
    );
  });

  it('rejects an expired invite', async () => {
    const code = await db.createInvite(coachA);
    await db.admin(`update invites set expires_at = now() where code = $1`, [code]);
    expect(await db.as(null, `select * from check_invite($1)`, [code])).toEqual([]);
    await expect(db.signUp('late@client.test', { invite_code: code })).rejects.toThrow(
      'invalid_invite',
    );
  });

  it('lets a visitor check a code but not list invites', async () => {
    const code = await db.createInvite(coachA, 'Mousa');
    expect(await db.as(null, `select * from check_invite($1)`, [code])).toEqual([
      { coach_name: 'Coach', client_name: 'Mousa', role: 'client' },
    ]);
    await expect(db.as(null, `select * from invites`)).rejects.toThrow(DENIED);
  });
});

describe('visitors', () => {
  it.each(['profiles', 'invites', 'exercises', 'plan_days', 'plan_exercises', 'workout_logs'])(
    'cannot read %s',
    async (table) => {
      await expect(db.as(null, `select * from ${table}`)).rejects.toThrow(DENIED);
    },
  );

  it('can call ping', async () => {
    expect(await db.as(null, `select ping()`)).toEqual([{ ping: true }]);
  });
});

describe('coach', () => {
  it('sees only their own clients, exercises and plans', async () => {
    const profiles = await db.as<{ id: string }>(coachB, `select id from profiles`);
    expect(profiles.map((p) => p.id).sort()).toEqual([coachB, clientB].sort());
    expect(await db.as(coachB, `select id from exercises where animation is null`)).toEqual([
      { id: coachBExercise },
    ]);
    const [others] = await db.as<{ count: number }>(
      coachB,
      `select count(*)::int from exercises where coach_id <> $1`,
      [coachB],
    );
    expect(others!.count).toBe(0);
    expect(await db.as(coachB, `select id from plan_days`)).toEqual([]);
    expect(await db.as(coachB, `select id from plan_exercises`)).toEqual([]);
  });

  it("cannot plan for another coach's client", async () => {
    await expect(addDay(coachB, clientA2, 0)).rejects.toThrow(DENIED);
  });

  it("cannot use another coach's exercise", async () => {
    await expect(addPlanExercise(coachA, todayPlanDay, coachBExercise, 9)).rejects.toThrow(DENIED);
  });

  it("cannot change another coach's rows", async () => {
    await db.as(coachB, `update exercises set name_he = 'x' where id = $1`, [benchPress]);
    await db.as(coachB, `delete from plan_days where id = $1`, [todayPlanDay]);
    expect(await db.admin(`select name_he from exercises where id = $1`, [benchPress])).toEqual([
      { name_he: 'לחיצת חזה' },
    ]);
    expect(await db.admin(`select id from plan_days where id = $1`, [todayPlanDay])).toHaveLength(
      1,
    );
  });

  it('cannot delete an exercise that is used in a plan', async () => {
    await expect(
      db.as(coachA, `delete from exercises where id = $1`, [benchPress]),
    ).rejects.toThrow(/foreign key/);
  });
});

describe('client', () => {
  it('sees only their own and the coach’s profile, plan and planned exercises', async () => {
    const ids = (await db.as<{ id: string }>(clientA, `select id from profiles`)).map((p) => p.id);
    expect(ids.sort()).toEqual([clientA, coachA].sort());
    expect(await db.as(clientA, `select id from plan_days`)).toEqual([{ id: todayPlanDay }]);
    expect(await db.as(clientA, `select id from exercises`)).toEqual([{ id: benchPress }]);
    expect(await db.as(clientA2, `select id from plan_days`)).toEqual([]);
    expect(await db.as(clientA2, `select id from plan_exercises`)).toEqual([]);
    expect(await db.as(clientA2, `select id from exercises`)).toEqual([]);
  });

  it('cannot act as a coach', async () => {
    await expect(addExercise(clientA, 'x')).rejects.toThrow(DENIED);
    await expect(db.createInvite(clientA)).rejects.toThrow(DENIED);
    await expect(addDay(clientA, clientA, 0)).rejects.toThrow(DENIED);
    await expect(db.as(clientA, `select set_client_active($1, false)`, [clientA2])).rejects.toThrow(
      'not_allowed',
    );
  });

  it('can rename themself but not change role, coach or status', async () => {
    await db.as(clientA, `update profiles set full_name = 'New' where id = $1`, [clientA]);
    for (const change of [`role = 'coach'`, `coach_id = null`, `is_active = true`]) {
      await expect(db.as(clientA, `update profiles set ${change}`)).rejects.toThrow(DENIED);
    }
  });

  it('loses access when deactivated, and gets it back', async () => {
    await db.as(coachA, `select set_client_active($1, false)`, [clientA]);
    expect(await db.as(clientA, `select id from plan_days`)).toEqual([]);
    expect(await db.as(clientA, `select id from exercises`)).toEqual([]);
    await expect(logSet(clientA, todayPlanExercise, await day(0), 1)).rejects.toThrow(DENIED);
    expect(await db.as(clientA, `select is_active from profiles`)).toEqual([{ is_active: false }]);
    await db.as(coachA, `select set_client_active($1, true)`, [clientA]);
    expect(await db.as(clientA, `select id from plan_days`)).toHaveLength(1);
  });

  it('cannot be deactivated by a different coach', async () => {
    await expect(db.as(coachB, `select set_client_active($1, false)`, [clientA])).rejects.toThrow(
      'client_not_found',
    );
  });
});

describe('workout logs', () => {
  it('logs a set with a snapshot, and logging again updates it', async () => {
    await logSet(clientA, todayPlanExercise, await day(0), 1, 8);
    await logSet(clientA, todayPlanExercise, await day(0), 1, 6);
    expect(
      await db.as(
        clientA,
        `select reps_done, exercise_name_he, planned_sets, planned_reps_min, day_title
         from workout_logs where performed_on = $1`,
        [await day(0)],
      ),
    ).toEqual([
      {
        reps_done: 6,
        exercise_name_he: 'לחיצת חזה',
        planned_sets: 4,
        planned_reps_min: 8,
        day_title: 'Push',
      },
    ]);
  });

  it('accepts 7 days back, and nothing older or in the future', async () => {
    await logSet(clientA, todayPlanExercise, await day(-7), 1);
    await expect(logSet(clientA, todayPlanExercise, await day(-14), 1)).rejects.toThrow(DENIED);
    await expect(logSet(clientA, todayPlanExercise, await day(7), 1)).rejects.toThrow(DENIED);
  });

  it('rejects a date that is not the planned weekday', async () => {
    await expect(logSet(clientA, todayPlanExercise, await day(-1), 1)).rejects.toThrow(DENIED);
  });

  it("cannot log against someone else's plan", async () => {
    await expect(logSet(clientA2, todayPlanExercise, await day(0), 1)).rejects.toThrow(DENIED);
  });

  it('can be ticked without numbers and unticked again', async () => {
    const date = await day(0);
    const ticked = () =>
      db.as(
        clientA,
        `select reps_done, weight_done from workout_logs where performed_on = $1 and set_number = 4`,
        [date],
      );
    await db.as(clientA, `select log_set($1, $2, 4::smallint)`, [todayPlanExercise, date]);
    expect(await ticked()).toEqual([{ reps_done: null, weight_done: null }]);
    await db.as(clientA2, `delete from workout_logs where set_number = 4`);
    expect(await ticked()).toHaveLength(1);
    await db.as(clientA, `delete from workout_logs where set_number = 4`);
    expect(await ticked()).toEqual([]);
  });

  it('is visible to the own coach only, who cannot change it', async () => {
    expect((await db.as(coachA, `select id from workout_logs`)).length).toBeGreaterThan(0);
    expect(await db.as(coachB, `select id from workout_logs`)).toEqual([]);
    expect(await db.as(clientA2, `select id from workout_logs`)).toEqual([]);
    await db.as(coachA, `delete from workout_logs`);
    await db.as(coachA, `update workout_logs set reps_done = 99`);
    const logs = await db.admin<{ reps_done: number }>(`select reps_done from workout_logs`);
    expect(logs.length).toBeGreaterThan(0);
    expect(logs.every((log) => log.reps_done !== 99)).toBe(true);
  });

  it('survives when the coach removes the exercise from the plan', async () => {
    const planDay = await addDay(coachA, clientA2, new Date(await day(0)).getUTCDay());
    const planExercise = await addPlanExercise(coachA, planDay, squat);
    await logSet(clientA2, planExercise, await day(0), 1);
    await db.as(coachA, `delete from plan_days where id = $1`, [planDay]);
    await db.as(coachA, `delete from exercises where id = $1`, [squat]);
    expect(
      await db.as(clientA2, `select plan_exercise_id, exercise_name_he from workout_logs`),
    ).toEqual([{ plan_exercise_id: null, exercise_name_he: 'סקוואט' }]);
  });
});

describe('plan functions', () => {
  let source: string;
  let ids: string[];

  beforeAll(async () => {
    const [free] = await db.admin<{ dow: number }>(
      `select d as dow from generate_series(0, 6) d
       where d not in (select day_of_week from plan_days where client_id = $1) limit 1`,
      [clientA],
    );
    source = await addDay(coachA, clientA, free!.dow);
    ids = [];
    for (const position of [0, 1, 2]) {
      ids.push(await addPlanExercise(coachA, source, benchPress, position));
    }
  });

  const order = async (planDay: string) =>
    (
      await db.admin<{ id: string }>(
        `select id from plan_exercises where plan_day_id = $1 order by position`,
        [planDay],
      )
    ).map((row) => row.id);

  it('reorders, and refuses an incomplete list', async () => {
    const reversed = [...ids].reverse();
    await db.as(coachA, `select reorder_plan_exercises($1, $2)`, [source, reversed]);
    expect(await order(source)).toEqual(reversed);
    await expect(
      db.as(coachA, `select reorder_plan_exercises($1, $2)`, [source, ids.slice(1)]),
    ).rejects.toThrow('stale_order');
  });

  it('cannot be reordered by a different coach or by the client', async () => {
    const before = await order(source);
    await expect(
      db.as(coachB, `select reorder_plan_exercises($1, $2)`, [source, ids]),
    ).rejects.toThrow('stale_order');
    await expect(
      db.as(clientA, `select reorder_plan_exercises($1, $2)`, [source, ids]),
    ).rejects.toThrow('not_allowed');
    expect(await order(source)).toEqual(before);
  });

  it('copies to another client and only overwrites when told to', async () => {
    const copy = (coach: string, client: string, replace: boolean) =>
      db.as<{ id: string }>(
        coach,
        `select copy_plan_day($1, $2, 1::smallint, 3::smallint, $3) as id`,
        [source, client, replace],
      );

    const [target] = await copy(coachA, clientA2, false);
    expect(await order(target!.id)).toHaveLength(3);
    await expect(copy(coachA, clientA2, false)).rejects.toThrow('target_not_empty');
    expect(await copy(coachA, clientA2, true)).toEqual([target]);
    expect(await order(target!.id)).toHaveLength(3);

    await expect(copy(coachA, clientB, false)).rejects.toThrow(DENIED);
    await expect(copy(coachB, clientB, false)).rejects.toThrow('day_not_found');
    await expect(copy(clientA, clientA, false)).rejects.toThrow('not_allowed');
  });
});

describe('constraints', () => {
  it.each([
    ['neither reps nor duration', 'null, null, null'],
    ['both reps and duration', '8, null, 30'],
    ['a reversed range', '12, 8, null'],
  ])('rejects %s', async (_name, values) => {
    await expect(
      db.admin(
        `insert into plan_exercises
           (plan_day_id, exercise_id, position, sets, reps_min, reps_max, duration_seconds)
         values ($1, $2, 50, 3, ${values})`,
        [todayPlanDay, benchPress],
      ),
    ).rejects.toThrow(/reps_or_duration/);
  });

  it('rejects video links that are not http(s)', async () => {
    await expect(
      db.as(
        coachA,
        `insert into exercises (name_he, video_url) values ('x', 'javascript:alert(1)')`,
      ),
    ).rejects.toThrow(/video_url/);
  });
});

describe('exercise library', () => {
  // 120 from the first library, and 229 of the 246 that were added later. The
  // other 17 were taken out until they have an animation.
  const LIBRARY_SIZE = 349;
  const library = (coachId: string) =>
    db.as<{ id: string; name_en: string; difficulty: number }>(
      coachId,
      `select id, name_en, difficulty from exercises where animation is not null order by name_en`,
    );

  it('gives every coach a copy of their own', async () => {
    expect(await library(coachA)).toHaveLength(LIBRARY_SIZE);
    expect(await library(coachB)).toHaveLength(LIBRARY_SIZE);
    const [first] = await library(coachA);
    await db.as(coachA, `update exercises set difficulty = 5 where id = $1`, [first!.id]);
    expect((await library(coachA))[0]!.difficulty).toBe(5);
    expect((await library(coachB))[0]!.difficulty).toBe(first!.difficulty);
  });

  it('gives clients nothing', async () => {
    expect(await db.admin(`select 1 from exercises where coach_id = $1`, [clientA])).toEqual([]);
  });

  it('does not add exercises that the coach already has', async () => {
    await db.admin(`select private.copy_library_to($1)`, [coachA]);
    expect(await library(coachA)).toHaveLength(LIBRARY_SIZE);
  });

  it('contains every animation, and nothing without one', async () => {
    const names = (await db.admin(`select animation from private.exercise_library`)).map(
      ({ animation }) => animation,
    );
    expect(names.sort()).toEqual([...ANIMATION_NAMES].sort());
  });

  it('includes the newer kinds of equipment and stretching', async () => {
    const kinds = await db.as<{ equipment: string; muscle_group: string }>(
      coachA,
      `select distinct equipment, muscle_group from exercises
       where equipment in ('kettlebell', 'trx', 'bosu', 'plyo_box', 'battle_rope', 'agility')
          or muscle_group = 'mobility'`,
    );
    expect(new Set(kinds.map(({ equipment }) => equipment))).toEqual(
      new Set(['kettlebell', 'trx', 'bosu', 'plyo_box', 'battle_rope', 'agility', 'bodyweight']),
    );
    expect(kinds.some(({ muscle_group }) => muscle_group === 'mobility')).toBe(true);
  });

  it.each([0, 6])('rejects difficulty %i', async (difficulty) => {
    await expect(
      db.as(coachA, `insert into exercises (name_he, difficulty) values ('x', $1)`, [difficulty]),
    ).rejects.toThrow(/difficulty/);
  });
});
