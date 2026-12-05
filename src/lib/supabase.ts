import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase connection.
 *
 * Only the public "anon" key is used here. It is safe in the app because
 * Row Level Security in the database decides what each person can see.
 * The service_role key must NEVER appear in this code.
 */

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('your-project-ref'));

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null;
