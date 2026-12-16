import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TestDb } from './harness';

let db: TestDb;
let admin: string;
let dana: string; // coach of noa and yossi
let avi: string; // another coach
let noa: string; // answered the questions
let yossi: string; // did not

const DENIED = /permission denied|row-level security|not_allowed/;

const answers = {
  birth_date: '1990-05-17',
  height_cm: 168,
  weight_kg: 62.5,
  goal: 'build_muscle',
  experience: 'none',
  days_per_week: 3,
  place: 'both',
  home_equipment: '',
  injuries: ' Left knee ',
  conditions: '',
  disabilities: '',
  allergies: 'Latex',
  other_notes: '',
  health_consent: true,
  declaration_accepted: true,
  declaration_version: 'v1',
  declaration_language: 'he',
};

const save = (
  user: string | null,
  changes: Partial<Record<keyof typeof answers, unknown>> = {},
) => {
  const values = { ...answers, ...changes };
  const args = Object.keys(values).map((name, index) => `p_${name} => $${index + 1}`);
  return db.as(user, `select save_my_details(${args.join(', ')})`, Object.values(values));
};
const details = (user: string | null) => db.as(user, `select * from client_details`);
const weights = (user: string | null) =>
  db.as<{ weight: number; day: string }>(
    user,
    `select weight_kg::float as weight, measured_on::text as day
     from client_weights order by measured_on`,
  );

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.createAdmin('admin@gym.test');
  dana = await db.createCoach('dana@coach.test', 'Dana');
  avi = await db.createCoach('avi@coach.test', 'Avi');
  noa = await db.createClient(dana, 'noa@client.test');
  yossi = await db.createClient(dana, 'yossi@client.test');
  await save(noa);
}, 60_000);

afterAll(() => db.close());

describe('reading the answers', () => {
  it('works for the client and their coach', async () => {
    for (const user of [noa, dana]) {
      expect(await details(user)).toMatchObject([
        { client_id: noa, injuries: 'Left knee', allergies: 'Latex', conditions: '' },
      ]);
      expect(await weights(user)).toMatchObject([{ weight: 62.5 }]);
    }
  });

  it('shows nothing to another coach, another client or an admin', async () => {
    for (const user of [avi, yossi, admin]) {
      expect(await details(user)).toEqual([]);
      expect(await weights(user)).toEqual([]);
    }
  });

  it('is refused without logging in', async () => {
    await expect(details(null)).rejects.toThrow(DENIED);
    await expect(weights(null)).rejects.toThrow(DENIED);
    await expect(save(null)).rejects.toThrow(DENIED);
  });

  it('stops for a paused client and a paused coach', async () => {
    for (const user of [noa, dana]) {
      await db.admin(`update profiles set is_active = false where id = $1`, [user]);
      expect(await details(user)).toEqual([]);
      expect(await weights(user)).toEqual([]);
      await db.admin(`update profiles set is_active = true where id = $1`, [user]);
    }
  });

  it('tells an admin only whether the questions were answered', async () => {
    const people = await db.as<Record<string, unknown>>(admin, `select * from admin_people()`);
    const byId = new Map(people.map((person) => [person.id, person]));
    expect(byId.get(noa)).toMatchObject({ has_details: true });
    expect(byId.get(yossi)).toMatchObject({ has_details: false });
    expect(JSON.stringify(people)).not.toMatch(/Latex|knee/);
    expect(await db.as(dana, `select * from admin_people()`)).toEqual([]);
  });
});

describe('the declaration', () => {
  const declarations = (user: string | null) =>
    db.as(user, `select client_id, version, language from client_declarations`);

  it('is needed to save the answers', async () => {
    for (const accepted of [false, null]) {
      await expect(save(yossi, { declaration_accepted: accepted })).rejects.toThrow(
        'declaration_required',
      );
    }
    await expect(save(yossi, { declaration_version: null })).rejects.toThrow();
    expect(await details(yossi)).toEqual([]);
  });

  it('is visible to the client and their coach only', async () => {
    for (const user of [noa, dana]) {
      expect(await declarations(user)).toEqual([{ client_id: noa, version: 'v1', language: 'he' }]);
    }
    for (const user of [avi, yossi, admin]) expect(await declarations(user)).toEqual([]);
    await expect(declarations(null)).rejects.toThrow(DENIED);
  });

  it('keeps a copy of the answers that the API does not return', async () => {
    const copies = await db.admin(`select answers from client_declarations where client_id = $1`, [
      noa,
    ]);
    expect(copies).toMatchObject([
      { answers: { injuries: 'Left knee', allergies: 'Latex', weight_kg: 62.5 } },
    ]);
    await expect(db.as(noa, `select answers from client_declarations`)).rejects.toThrow(DENIED);
    await expect(db.as(dana, `select * from client_declarations`)).rejects.toThrow(DENIED);
  });

  it('cannot be changed or removed afterwards', async () => {
    for (const user of [noa, dana]) {
      await expect(db.as(user, `update client_declarations set version = 'v0'`)).rejects.toThrow(
        DENIED,
      );
      await expect(db.as(user, `delete from client_declarations`)).rejects.toThrow(DENIED);
    }
  });
});

describe('saving the answers', () => {
  it('is only for clients aged 18 and over', async () => {
    const [dates] = await db.admin(
      `select (private.today() - interval '18 years')::date::text as adult,
              (private.today() - interval '18 years' + interval '1 day')::date::text as minor`,
    );
    await expect(save(yossi, { birth_date: dates!.minor })).rejects.toThrow('adults_only');
    expect(await details(yossi)).toEqual([]);
    await save(yossi, { birth_date: dates!.adult });
    expect(await details(yossi)).toHaveLength(1);
    await db.admin(`delete from client_details where client_id = $1`, [yossi]);
    await db.admin(`delete from client_weights where client_id = $1`, [yossi]);
    await db.admin(`delete from client_declarations where client_id = $1`, [yossi]);
  });

  it('is only for clients, and only through the function', async () => {
    await expect(save(dana)).rejects.toThrow(DENIED);
    await expect(save(admin)).rejects.toThrow(DENIED);
    for (const user of [noa, dana]) {
      await expect(db.as(user, `update client_details set injuries = ''`)).rejects.toThrow(DENIED);
      await expect(db.as(user, `delete from client_details`)).rejects.toThrow(DENIED);
      await expect(db.as(user, `update client_weights set weight_kg = 50`)).rejects.toThrow(DENIED);
    }
  });

  it('needs consent', async () => {
    await expect(save(yossi, { health_consent: false })).rejects.toThrow('consent_required');
    await expect(save(yossi, { health_consent: null })).rejects.toThrow('consent_required');
    expect(await details(yossi)).toEqual([]);
  });

  it.each([
    { birth_date: '2026-01-01' },
    { birth_date: '1901-01-01' },
    { birth_date: null },
    { height_cm: 17 },
    { weight_kg: 5 },
    { weight_kg: null },
    { days_per_week: 8 },
    { injuries: 'x'.repeat(1001) },
  ])('refuses %o and saves nothing', async (wrong) => {
    await expect(save(yossi, wrong)).rejects.toThrow();
    expect(await details(yossi)).toEqual([]);
    expect(await weights(yossi)).toEqual([]);
  });

  it('keeps a weight history without inventing measurements', async () => {
    await db.admin(`update client_weights set measured_on = measured_on - 30`);
    await save(noa, { allergies: '' });
    expect(await details(noa)).toMatchObject([{ allergies: '' }]);
    expect(await weights(noa)).toHaveLength(1);

    await save(noa, { weight_kg: 61 });
    await save(noa, { weight_kg: 60.5 }); // corrects the same day
    expect((await weights(noa)).map(({ weight }) => weight)).toEqual([62.5, 60.5]);
    // One per save, each with its own copy of the answers.
    expect(await db.admin(`select id from client_declarations`)).toHaveLength(4);
  });
});

// Last, because noa changes coach.
it('follows the client to a new coach', async () => {
  await db.as(admin, `select admin_move_client($1, $2)`, [noa, avi]);
  expect(await details(dana)).toEqual([]);
  expect(await weights(dana)).toEqual([]);
  expect(await details(avi)).toHaveLength(1);
});

it('is deleted together with the account', async () => {
  await db.admin(`delete from auth.users where id = $1`, [noa]);
  expect(await db.admin(`select * from client_details`)).toEqual([]);
  expect(await db.admin(`select * from client_weights`)).toEqual([]);
  expect(await db.admin(`select * from client_declarations`)).toEqual([]);
});
