import { supabase } from "./supabaseClient.js";

const signupForm = document.getElementById("signup-form");

if (signupForm) {
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    const message = document.getElementById("auth-message");

    if (error) {
      message.textContent = error.message;
    } else {
      message.textContent =
        "Account created! Check your email for confirmation.";
    }
  });
}

const loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    const message = document.getElementById("auth-message");

    if (error) {
      message.textContent = error.message;
      return;
    }

    message.textContent = "Login successful!";

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      message.textContent = "Unable to verify your account.";
      return;
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError) {
      message.textContent = "Unable to verify admin access.";
      console.error(adminError);
      return;
    }

    if (admin) {
      window.location.href = "admin.html";
    } else {
      window.location.href = "index.html";
    }
  });
}
