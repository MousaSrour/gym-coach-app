// The SQL behind the backups. The structure of the database is in the
// migrations, so a backup only holds the rows.

export interface Table {
  schema: string;
  name: string;
  columns: string[];
  /** The primary key: how a restore recognises rows that still exist. */
  key: string[];
}

export interface Backup {
  madeAt: string;
  /** The migrations the database had, so the rows fit when they are put back. */
  migrations: string[];
  /** `rows` is JSON text straight from Postgres, so no number or date changes on the way. */
  tables: (Table & { count: number; rows: string })[];
}

/** One-time links and codes. A backup must not bring them back to life. */
const TOKENS = new Set([
  'confirmation_token',
  'recovery_token',
  'email_change_token_new',
  'email_change_token_current',
  'phone_change_token',
  'reauthentication_token',
]);

const quote = (name: string) => `"${name.replaceAll('"', '""')}"`;
const fullName = ({ schema, name }: Table) => `${quote(schema)}.${quote(name)}`;

/**
 * All our own tables, also ones added later, and the logins. Open sessions and
 * authenticator apps are left out: people log in or connect again.
 */
export const TABLES_SQL = `
  select c.table_schema as schema, c.table_name as name,
    json_agg(c.column_name order by c.ordinal_position) as columns,
    (select coalesce(json_agg(a.attname), '[]') from pg_index i
      join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey)
      where i.indisprimary
        and i.indrelid = format('%I.%I', c.table_schema, c.table_name)::regclass) as key
  from information_schema.columns c
  join information_schema.tables t using (table_schema, table_name)
  where t.table_type = 'BASE TABLE' and c.is_generated = 'NEVER'
    and (c.table_schema in ('public', 'private')
      or (c.table_schema = 'auth' and c.table_name in ('users', 'identities')))
  group by 1, 2 order by 1, 2`;

export const MIGRATIONS_SQL = `
  select version from supabase_migrations.schema_migrations order by version`;

/** One statement, so all tables are read at the same moment. */
export const rowsSql = (tables: Table[]) =>
  tables
    .map((table) => {
      const columns = table.columns.map((column) =>
        table.schema === 'auth' && TOKENS.has(column)
          ? `'' as ${quote(column)}`
          : `${quote(column)}`,
      );
      return `select '${table.schema}' as schema, '${table.name}' as name, count(*)::int as count,
        coalesce(jsonb_agg(to_jsonb(r)), '[]')::text as rows
        from (select ${columns.join(', ')} from ${fullName(table)}) r`;
    })
    .join('\nunion all\n');

/**
 * Adds the rows that are missing. Rows that still exist are never changed or
 * deleted. If an old row and a newer one can't both exist, nothing is added.
 */
export function restoreSql(backup: Backup): string {
  const inserts = backup.tables.map((table) => {
    const columns = table.columns.map(quote).join(', ');
    const json = `'${table.rows.replaceAll("'", "''")}'::jsonb`;
    return `insert into ${fullName(table)} (${columns})
select ${columns} from jsonb_populate_recordset(null::${fullName(table)}, ${json})
on conflict (${table.key.map(quote).join(', ')}) do nothing;`;
  });
  return [
    'begin;',
    // Without this, adding a login would also create a new profile.
    'set local session_replication_role = replica;',
    'set local standard_conforming_strings = on;',
    ...inserts,
    'commit;',
    '',
  ].join('\n');
}
