import { afterAll, beforeAll, expect, it } from 'vitest';
import { TestDb } from './harness';

let db: TestDb;
let admin: string;
let coach: string;
let waiting: string;

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.createAdmin('admin@step.test');
  coach = await db.createCoach('coach@step.test');
  waiting = await db.signUp('waiting@step.test', { plan: 'pro' });
}, 60_000);
afterAll(() => db.close());

it('an admin with only a password sees nobody and changes nothing', async () => {
  expect(await db.as(admin, `select * from admin_people()`, [], 'aal1')).toEqual([]);
  expect(await db.as(admin, `select * from coach_details`, [], 'aal1')).toEqual([]);
  for (const action of [
    `select admin_approve_coach('${waiting}')`,
    `select admin_decline_coach('${waiting}')`,
    `select admin_set_active('${coach}', false)`,
    `select admin_move_client('${coach}', '${coach}')`,
    `insert into invites (client_name) values ('x')`,
  ]) {
    await expect(db.as(admin, action, [], 'aal1')).rejects.toThrow(/not_allowed|row-level/);
  }
  expect(await db.admin(`select id from auth.users`)).toHaveLength(3);
});

it('an admin who entered the code can work', async () => {
  expect(await db.as(admin, `select * from admin_people()`)).toHaveLength(2);
  await db.as(admin, `select admin_approve_coach($1)`, [waiting]);
});

it('the code gives nobody else admin rights, and coaches need none', async () => {
  expect(await db.as(coach, `select * from admin_people()`)).toEqual([]);
  expect((await db.as(coach, `select id from exercises limit 1`, [], 'aal1')).length).toBe(1);
});
