import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite, type Results } from '@electric-sql/pglite';

const supabaseDir = join(import.meta.dirname, '..');

/**
 * The parts of a Supabase project that our migrations rely on. Supabase grants
 * the API roles everything in `public` by default, so we do the same here: the
 * tests then prove that our own migrations take those rights away.
 */
const SUPABASE_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  grant usage on schema auth to anon, authenticated;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text unique,
    raw_user_meta_data jsonb not null default '{}'
  );
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  create function auth.jwt() returns jsonb language sql stable as $$
    select nullif(current_setting('request.jwt.claims', true), '')::jsonb
  $$;
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
`;

/** The real migrations, running in an in-memory Postgres. No Docker needed. */
export class TestDb {
  private readonly pg: PGlite;

  private constructor(pg: PGlite) {
    this.pg = pg;
  }

  static async create(): Promise<TestDb> {
    const pg = new PGlite();
    await pg.exec(SUPABASE_STUB);
    const dir = join(supabaseDir, 'migrations');
    for (const file of readdirSync(dir).sort()) {
      await pg.exec(readFileSync(join(dir, file), 'utf8'));
    }
    return new TestDb(pg);
  }

  /** Runs as the database owner, bypassing RLS. For arranging and inspecting. */
  async admin<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    return (await this.pg.query<T>(sql, params)).rows;
  }

  /** Runs the way the Supabase API does: as a limited role with the user's id. */
  async as<T = Record<string, unknown>>(
    userId: string | null,
    sql: string,
    params: unknown[] = [],
    /** "aal1" is a login with only a password. */
    level: 'aal1' | 'aal2' = 'aal2',
  ): Promise<T[]> {
    const result = await this.pg.transaction(async (tx): Promise<Results<T>> => {
      await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? '']);
      await tx.query(`select set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify(userId ? { sub: userId, aal: level } : {}),
      ]);
      await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`);
      return tx.query<T>(sql, params);
    });
    return result.rows;
  }

  async createCoach(email: string, name = 'Coach'): Promise<string> {
    return this.createStaff(email, name, 'coach');
  }

  async createAdmin(email: string): Promise<string> {
    return this.createStaff(email, 'Admin', 'admin');
  }

  private async createStaff(email: string, name: string, role: 'coach' | 'admin') {
    await this.admin(
      `insert into private.staff_allowlist (email, full_name, role) values ($1, $2, $3)`,
      [email, name, role],
    );
    return this.signUp(email);
  }

  async signUp(email: string, metadata: Record<string, string> = {}): Promise<string> {
    const [user] = await this.admin<{ id: string }>(
      `insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id`,
      [email, metadata],
    );
    return user!.id;
  }

  async createInvite(coachId: string, clientName = 'Client'): Promise<string> {
    const [invite] = await this.as<{ code: string }>(
      coachId,
      `insert into public.invites (client_name) values ($1) returning code`,
      [clientName],
    );
    return invite!.code;
  }

  async createClient(coachId: string, email: string): Promise<string> {
    return this.signUp(email, { invite_code: await this.createInvite(coachId) });
  }

  async close(): Promise<void> {
    await this.pg.close();
  }
}
