// Supabase public client configuration. Replace both values with your project's URL and anon/public key.
// These are public browser credentials; never put a service_role key here.
export const SUPABASE_URL = "https://DEIN-PROJEKT.supabase.co";
export const SUPABASE_ANON_KEY = "DEIN_SUPABASE_ANON_KEY";
export const isConfigured = !SUPABASE_URL.includes("DEIN-PROJEKT") && !SUPABASE_ANON_KEY.includes("DEIN_");
export const supabase = isConfigured
  ? (await import("https://esm.sh/@supabase/supabase-js@2")).createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
