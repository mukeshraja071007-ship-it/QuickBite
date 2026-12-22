import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://wsrxfauiyschqtfwvorh.supabase.co";
const SUPABASE_KEY = "sb_publishable_RktMCBPXlpzjnI2MeH_VZQ_cWIw8f0V";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Protect customer pages
export async function requireAuth() {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session) {
    window.location.replace("login.html");
    return false;
  }

  // Detect logout from another tab
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") {
      window.location.replace("login.html");
    }
  });

  return true;
}
