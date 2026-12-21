import { afterAll, beforeAll, expect, it } from 'vitest';
import { restoreSql, rowsSql, TABLES_SQL, type Backup, type Table } from '../../scripts/backupSql';
import { TestDb } from './harness';

type Rows = Backup['tables'][number];
const open: TestDb[] = [];
const create = async () => {
  const db = await TestDb.create();
  open.push(db);
  await db.admin(`alter table auth.users add recovery_token text default ''`);
  await db.admin(
    `alter table auth.users add confirmed_at text generated always as (email || '!') stored`,
  );
  return db;
};

async function read(db: TestDb): Promise<Backup> {
  const tables = await db.admin<Table>(TABLES_SQL);
  const rows = await db.admin<Rows>(rowsSql(tables));
  return {
    madeAt: '',
    migrations: [],
    tables: tables.map((table, index) => ({ ...rows[index]!, ...table })),
  };
}
const restore = async (db: TestDb, backup: Backup) => {
  for (const statement of restoreSql(backup).split(/;\n/)) {
    if (statement.trim()) await db.admin(statement);
  }
};
const sorted = (backup: Backup) =>
  backup.tables.map(({ name, rows }) => [
    name,
    (JSON.parse(rows) as unknown[]).map((row) => JSON.stringify(row)).sort(),
  ]);

let db: TestDb;
let backup: Backup;
let coach: string;
let client: string;

beforeAll(async () => {
  db = await create();
  coach = await db.createCoach('coach@backup.test', "Dana O'Neil \\ דנה");
  client = await db.createClient(coach, 'client@backup.test');
  await db.admin(`update auth.users set recovery_token = 'secret-link'`);
  await db.admin(
    `insert into client_weights (client_id, measured_on, weight_kg) values ($1, '2026-12-01', 71.3)`,
    [client],
  );
  const [day] = await db.as<{ id: string }>(
    coach,
    `insert into plan_days (client_id, day_of_week) values ($1, 0) returning id`,
    [client],
  );
  await db.as(
    coach,
    `insert into plan_exercises (plan_day_id, exercise_id, position, sets, reps_min)
     select $1, id, row_number() over () - 1, 3, 8 from (select id from exercises limit 2) e`,
    [day!.id],
  );
  backup = await read(db);
}, 60_000);
afterAll(() => Promise.all(open.map((each) => each.close())));

it('holds every table and no working reset links', () => {
  const names = backup.tables.map(({ schema, name }) => `${schema}.${name}`);
  expect(names).toContain('auth.users');
  expect(names).toContain('private.staff_allowlist');
  expect(names).toContain('public.client_declarations');
  expect(JSON.stringify(backup)).not.toContain('secret-link');
});

it('fills an empty database with exactly the same rows', async () => {
  const empty = await create();
  await empty.admin(`delete from private.exercise_library`);
  await restore(empty, backup);
  expect(sorted(await read(empty))).toEqual(sorted(backup));
}, 60_000);

it('brings back a deleted client and leaves newer changes alone', async () => {
  await db.admin(`delete from auth.users where id = $1`, [client]);
  expect(await db.admin(`select id from profiles where id = $1`, [client])).toEqual([]);
  await db.admin(`update profiles set full_name = 'New name' where id = $1`, [coach]);

  await restore(db, backup);

  expect(await db.admin(`select id from profiles where id = $1`, [client])).toHaveLength(1);
  expect(await db.admin(`select id from plan_exercises`)).toHaveLength(2);
  expect(
    await db.admin(`select weight_kg::text as kg from client_weights where client_id = $1`, [
      client,
    ]),
  ).toEqual([{ kg: '71.3' }]);
  expect(await db.admin(`select full_name from profiles where id = $1`, [coach])).toEqual([
    { full_name: 'New name' },
  ]);
});
