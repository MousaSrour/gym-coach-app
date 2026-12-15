// Creates four test clients in the linked Supabase project, through the same
// invite signup that real clients use. Run it with `npm run test-clients`.
//
// The passwords are random. They are saved only in test-clients.txt, which Git ignores.
import { execFileSync } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { appendFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';

const root = resolve(import.meta.dirname, '..');
const outputFile = join(root, 'test-clients.txt');

// The .test ending is reserved, so these addresses can never belong to a real person.
const clients = [
  { name: 'נועה בדיקה', email: 'noa@gym-demo.test' },
  { name: 'דניאל בדיקה', email: 'daniel@gym-demo.test' },
  { name: 'מאיה בדיקה', email: 'maya@gym-demo.test' },
  { name: 'יוסי בדיקה', email: 'yossi@gym-demo.test' },
].map((client) => ({
  ...client,
  password: `gym-${randomBytes(6).toString('hex')}`,
  inviteCode: randomUUID().replaceAll('-', ''),
}));

function createInvites() {
  const rows = clients.map((client) => `('${client.inviteCode}', '${client.name}')`).join(', ');
  const sql = `
    insert into public.invites (coach_id, code, client_name)
    select coach.id, invite.code, invite.name
    from (
      select id from public.profiles where role = 'coach' order by created_at limit 1
    ) as coach
    cross join (values ${rows}) as invite (code, name);
  `;
  const folder = mkdtempSync(join(tmpdir(), 'gym-invites-'));
  const file = join(folder, 'invites.sql');
  try {
    writeFileSync(file, sql);
    // npx is a .cmd file on Windows, so it needs a shell.
    execFileSync(`npx --yes supabase@3 db query --remote --yes --file "${file}"`, {
      cwd: root,
      shell: true,
      stdio: ['ignore', 'ignore', 'inherit'],
    });
  } finally {
    rmSync(folder, { recursive: true });
  }
}

async function signUp({ name, email, password, inviteCode }) {
  const supabase = createClient(
    process.env.VITE_SUPABASE_URL,
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false } },
  );
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name, invite_code: inviteCode, locale: 'he' } },
  });
  if (error) throw new Error(`Could not create ${email}: ${error.message}`);
  appendFileSync(outputFile, `${email}   ${password}\n`);
  console.log(`${email}   ${password}`);
}

if (existsSync(outputFile)) {
  console.error('test-clients.txt already exists, so the test clients were already created.');
  process.exit(1);
}

createInvites();
for (const client of clients) await signUp(client);
console.log('\nDone. These logins are also saved in test-clients.txt.');
