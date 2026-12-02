import { createClient } from '@supabase/supabase-js';

// URL + anon key são PÚBLICAS. A proteção dos dados é o RLS no banco.
export function supabaseDoUsuario(supabaseToken) {
  return createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
    accessToken: async () => supabaseToken,
  });
}
