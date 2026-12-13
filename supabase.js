// Supabase public client configuration.
// These are public browser credentials; never put a service_role key here.
export const SUPABASE_URL = "https://iteiqlxmllwmpgtbsqmg.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_Tih7fOP6wN55sFknkE0qIg_N6ZW_D36";
export const isConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const supabase = isConfigured
  ? (await import("https://esm.sh/@supabase/supabase-js@2")).createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { detectSessionInUrl: false } })
  : null;
