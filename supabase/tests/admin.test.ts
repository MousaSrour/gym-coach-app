import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TestDb } from './harness';

let db: TestDb;
let admin: string;
let dana: string; // coach of noa
let avi: string; // another coach
let noa: string; // client with a plan for today
let planDay: string;
let planExercise: string;

const DENIED = /permission denied|row-level security|not_allowed/;

async function one<T>(rows: Promise<T[]>): Promise<T> {
  return (await rows)[0]!;
}

const addExercise = (coach: string, name: string) =>
  one(
    db.as<{ id: string }>(coach, `insert into exercises (name_he) values ($1) returning id`, [
      name,
    ]),
  );

const planIt = (coach: string, exercise: string, position: number) =>
  one(
    db.as<{ id: string }>(
      coach,
      `insert into plan_exercises (plan_day_id, exercise_id, position, sets, reps_min)
       values ($1, $2, $3, 3, 10) returning id`,
      [planDay, exercise, position],
    ),
  );

/** What the app shows on a plan: every exercise and who added it. */
const planWithNames = (user: string) =>
  db.as(
    user,
    `select e.name_he as exercise, p.full_name as added_by
     from plan_exercises pe
     join exercises e on e.id = pe.exercise_id
     join profiles p on p.id = pe.added_by
     order by pe.position`,
  );

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.createAdmin('admin@gym.test');
  dana = await db.createCoach('dana@coach.test', 'Dana');
  avi = await db.createCoach('avi@coach.test', 'Avi');
  noa = await db.createClient(dana, 'noa@client.test');
  const day = await one(
    db.as<{ id: string }>(
      dana,
      `insert into plan_days (client_id, day_of_week)
       values ($1, extract(dow from private.today())) returning id`,
      [noa],
    ),
  );
  planDay = day.id;
  planExercise = (await planIt(dana, (await addExercise(dana, 'סקוואט')).id, 0)).id;
  await db.as(noa, `select log_set($1, private.today(), 1::smallint, 8::smallint)`, [planExercise]);
}, 60_000);

afterAll(() => db.close());

describe('invites from an admin', () => {
  it('create a coach, whatever the signup asks for', async () => {
    const code = await db.createInvite(admin, 'Lior');
    expect(await db.as(null, `select * from check_invite($1)`, [code])).toEqual([
      { coach_name: 'Admin', client_name: 'Lior', role: 'coach' },
    ]);
    const id = await db.signUp('lior@coach.test', { invite_code: code, role: 'admin' });
    expect(await db.admin(`select role, coach_id from profiles where id = $1`, [id])).toEqual([
      { role: 'coach', coach_id: null },
    ]);
  });

  it('are invisible to coaches', async () => {
    const code = await db.createInvite(admin);
    expect(await db.as(dana, `select 1 from invites where code = $1`, [code])).toEqual([]);
  });
});

describe('the name of the coach who added an exercise', () => {
  it('is visible to the client and cannot be forged', async () => {
    expect(await planWithNames(noa)).toEqual([{ exercise: 'סקוואט', added_by: 'Dana' }]);
    await expect(
      db.as(dana, `update plan_exercises set added_by = $1 where id = $2`, [avi, planExercise]),
    ).rejects.toThrow(DENIED);
  });

  it('does not reveal other coaches', async () => {
    expect(await db.as(noa, `select 1 from profiles where id = $1`, [avi])).toEqual([]);
    expect(await db.as(dana, `select 1 from profiles where id = $1`, [avi])).toEqual([]);
  });
});

describe('admin', () => {
  it('sees everyone with a summary of their activity', async () => {
    const rows = await db.as(
      admin,
      `select full_name, role, email, coach_id, training_days, workouts_in_week,
              last_workout_on = private.today() as trained_today
       from admin_people() where id in ($1, $2) order by role`,
      [dana, noa],
    );
    expect(rows).toEqual([
      expect.objectContaining({ full_name: 'Dana', role: 'coach', training_days: 0 }),
      {
        full_name: 'Client',
        role: 'client',
        email: 'noa@client.test',
        coach_id: dana,
        training_days: 1,
        workouts_in_week: 1,
        trained_today: true,
      },
    ]);
  });

  it('cannot read plans, exercises or logged numbers directly', async () => {
    for (const table of ['plan_days', 'plan_exercises', 'exercises', 'workout_logs']) {
      expect(await db.as(admin, `select 1 from ${table}`)).toEqual([]);
    }
  });

  it('pauses and resumes a coach, but not an admin', async () => {
    await db.as(admin, `select admin_set_active($1, false)`, [dana]);
    expect(await db.as(dana, `select 1 from exercises`)).toEqual([]);
    await db.as(admin, `select admin_set_active($1, true)`, [dana]);
    expect(await db.as(dana, `select 1 from exercises where animation is null`)).toHaveLength(1);
    await expect(db.as(admin, `select admin_set_active($1, false)`, [admin])).rejects.toThrow(
      'user_not_found',
    );
  });

  it('is the only one who can use the admin functions', async () => {
    for (const user of [dana, noa]) {
      expect(await db.as(user, `select * from admin_people()`)).toEqual([]);
      await expect(db.as(user, `select admin_set_active($1, false)`, [avi])).rejects.toThrow(
        DENIED,
      );
      await expect(db.as(user, `select admin_move_client($1, $2)`, [noa, avi])).rejects.toThrow(
        DENIED,
      );
    }
    await expect(db.as(null, `select * from admin_people()`)).rejects.toThrow(DENIED);
  });
});

describe('moving a client', () => {
  it('only accepts an active coach', async () => {
    await expect(db.as(admin, `select admin_move_client($1, $1)`, [noa])).rejects.toThrow(
      'coach_not_found',
    );
    await expect(db.as(admin, `select admin_move_client($1, $1)`, [avi])).rejects.toThrow(
      'client_not_found',
    );
  });

  it('hands plan and history to the new coach and keeps who added what', async () => {
    await db.as(admin, `select admin_move_client($1, $2)`, [noa, avi]);

    expect(await db.as(dana, `select 1 from plan_days`)).toEqual([]);
    expect(await db.as(dana, `select 1 from workout_logs`)).toEqual([]);
    expect(await db.as(avi, `select 1 from workout_logs`)).toHaveLength(1);

    // The new coach can change the plan and add to it.
    await db.as(avi, `update plan_exercises set sets = 5 where id = $1`, [planExercise]);
    await planIt(avi, (await addExercise(avi, 'מתח')).id, 1);
    const plan = [
      { exercise: 'סקוואט', added_by: 'Dana' },
      { exercise: 'מתח', added_by: 'Avi' },
    ];
    expect(await planWithNames(noa)).toEqual(plan);
    expect(await planWithNames(avi)).toEqual(plan);
  });

  it('does not pile up copies when moving back and forth', async () => {
    for (const coach of [dana, avi, dana]) {
      await db.as(admin, `select admin_move_client($1, $2)`, [noa, coach]);
    }
    expect(
      await db.as(dana, `select name_he from exercises where animation is null order by 1`),
    ).toEqual([{ name_he: 'מתח' }, { name_he: 'סקוואט' }]);
    expect(await db.as(avi, `select 1 from exercises where animation is null`)).toHaveLength(2);
    expect(await planWithNames(noa)).toHaveLength(2);
  });
});
