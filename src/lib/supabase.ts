import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';
import { readEnv } from './env';
import { fetchWithTimeout } from './fetchWithTimeout';

const env = readEnv();
if (!env) throw new Error('Supabase is not configured. Copy .env.example to .env.');

export const supabase = createClient<Database>(env.supabaseUrl, env.supabaseKey, {
  global: { fetch: fetchWithTimeout },
});
