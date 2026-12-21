// Turns a backup into SQL that puts missing rows back. It changes nothing by
// itself; see "Backups" in docs/deployment.md for running the result.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { restoreSql, type Backup } from './backupSql.ts';

const [input] = process.argv.slice(2);
if (!input?.endsWith('.json.gz')) {
  console.error('Usage: npm run restore-file -- "path to fitnamo-….json.gz"');
  process.exit(1);
}
const backup = JSON.parse(gunzipSync(readFileSync(input)).toString()) as Backup;
const output = input.replace(/\.json\.gz$/, '.restore.sql');
writeFileSync(output, restoreSql(backup));
console.log(`Backup of ${backup.madeAt}, last migration ${backup.migrations.at(-1)}:`);
for (const { schema, name, count } of backup.tables) console.log(`  ${schema}.${name}: ${count}`);
console.log(`\nWritten to ${output}. Delete that file after use: it holds personal data.`);
