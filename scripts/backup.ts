// Saves all rows of the linked Supabase project on this computer. It only reads
// the database. Run it with `npm run backup`; see "Backups" in docs/deployment.md.
import { execFileSync, spawnSync } from 'node:child_process';
import {
  appendFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { gzipSync } from 'node:zlib';
import { MIGRATIONS_SQL, rowsSql, TABLES_SQL, type Backup, type Table } from './backupSql.ts';

const KEEP = 30;
const WARN_AFTER_DAYS = 3;
/** Not on the Desktop or in Documents: OneDrive would copy it to the internet. */
const folder = process.env.GYM_BACKUP_DIR ?? join(homedir(), 'Fitnamo backups');

function query<T>(sql: string): T[] {
  const temp = mkdtempSync(join(tmpdir(), 'gym-backup-'));
  try {
    const file = join(temp, 'query.sql');
    writeFileSync(file, sql);
    // npx is a .cmd file on Windows, so it needs a shell. Without `--agent no`
    // the answer has another layout when an AI assistant runs this.
    const output = execFileSync(
      `npx --yes supabase@3 db query --remote --read-only --output-format json --agent no --file "${file}"`,
      {
        cwd: resolve(import.meta.dirname, '..'),
        shell: true,
        encoding: 'utf8',
        maxBuffer: 2 ** 30,
        timeout: 300_000,
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    return JSON.parse(output) as T[];
  } finally {
    rmSync(temp, { recursive: true });
  }
}

const saved = () =>
  readdirSync(folder)
    .filter((file) => /^fitnamo-[\d-]+\.json\.gz$/.test(file))
    .sort();

function makeBackup(): string {
  const tables = query<Table>(TABLES_SQL);
  const rows = query<{ schema: string; name: string; count: number; rows: string }>(
    rowsSql(tables),
  );
  const backup: Backup = {
    madeAt: new Date().toISOString(),
    migrations: query<{ version: string }>(MIGRATIONS_SQL).map(({ version }) => version),
    tables: tables.map((table) => {
      const found = rows.find((r) => r.schema === table.schema && r.name === table.name);
      if (!found || (JSON.parse(found.rows) as unknown[]).length !== found.count) {
        throw new Error(`${table.schema}.${table.name} did not arrive whole`);
      }
      if (!table.key.length) throw new Error(`${table.schema}.${table.name} has no primary key`);
      return { ...table, count: found.count, rows: found.rows };
    }),
  };
  const count = (schema: string, name: string) =>
    backup.tables.find((table) => table.schema === schema && table.name === name)?.count ?? 0;
  // Saving an empty database for a month would push out every good backup.
  if (!count('auth', 'users') || !count('public', 'profiles')) throw new Error('No people found');

  const file = `fitnamo-${backup.madeAt.slice(0, 16).replace(/[T:]/g, '-')}.json.gz`;
  // Renamed at the end, so a half-written file never looks like a backup.
  writeFileSync(join(folder, 'unfinished.tmp'), gzipSync(JSON.stringify(backup)));
  renameSync(join(folder, 'unfinished.tmp'), join(folder, file));
  for (const old of saved().slice(0, -KEEP)) rmSync(join(folder, old));
  return `${file}: ${count('public', 'profiles')} people, ${backup.tables.reduce((sum, table) => sum + table.count, 0)} rows`;
}

const log = (line: string) =>
  appendFileSync(join(folder, 'log.txt'), `${new Date().toISOString()}  ${line}\n`);

/** Says whether it worked. Every attempt ends up in the log. */
function attempt(): boolean {
  try {
    const result = makeBackup();
    log(result);
    console.log(`Saved in ${folder}\n${result}`);
    return true;
  } catch (error) {
    // The Supabase tool writes some errors to its normal output.
    const {
      stderr = '',
      stdout = '',
      message,
    } = error as Error & Record<'stderr' | 'stdout', string>;
    const reason = [message, stderr, stdout].join('\n').slice(0, 1500);
    log(`FAILED: ${reason.trim()}`);
    console.error(`No backup was made: ${reason}`);
    return false;
  }
}

const scheduled = process.argv.includes('--scheduled');
mkdirSync(folder, { recursive: true });
let done = attempt();
// Windows does not see that a hidden run failed, so it can't try again for us.
for (let i = 0; scheduled && !done && i < 2; i++) {
  await setTimeout(10 * 60_000);
  done = attempt();
}
if (!done) {
  process.exitCode = 1;
  const last = saved().at(-1);
  const days = last ? (Date.now() - statSync(join(folder, last)).mtimeMs) / 86_400_000 : Infinity;
  // One missed day is normal, for example without internet. Longer needs a person.
  if (scheduled && days > WARN_AFTER_DAYS) {
    const text = `Fitnamo has had no new backup for more than ${WARN_AFTER_DAYS} days. Please tell whoever looks after the app.`;
    spawnSync('powershell', [
      '-NoProfile',
      '-Command',
      `(New-Object -ComObject WScript.Shell).Popup('${text}', 0, 'Fitnamo backup', 48)`,
    ]);
  }
}
