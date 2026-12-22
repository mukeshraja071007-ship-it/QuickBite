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

// Protect admin pages
export async function requireAdmin() {
  const authenticated = await requireAuth();

  if (!authenticated) return false;

  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    window.location.replace("login.html");
    return false;
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    console.log("Admin lookup error:", adminError);
    console.log("Logged-in user UID:", userData.user.id);
    console.log("Admin record:", admin);

    alert("Admin access failed. Check the browser console.");
    return false;
  }

  return true;
}
