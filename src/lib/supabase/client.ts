import { createBrowserClient } from '@supabase/ssr';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config';

export function createClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Supabase URL o Anon Key no configuradas.');
  }
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

