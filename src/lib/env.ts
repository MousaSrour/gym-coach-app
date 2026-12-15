export interface Env {
  supabaseUrl: string;
  supabaseKey: string;
}

/** Returns null when the app has not been configured yet (no .env file). */
export function readEnv(source: ImportMetaEnv = import.meta.env): Env | null {
  const supabaseUrl = source.VITE_SUPABASE_URL;
  const supabaseKey = source.VITE_SUPABASE_PUBLISHABLE_KEY;
  return supabaseUrl && supabaseKey ? { supabaseUrl, supabaseKey } : null;
}
