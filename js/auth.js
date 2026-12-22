import { supabase } from "./supabaseClient.js";
const signupForm = document.getElementById("signup-form");

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("signup-email").value;
  const password = document.getElementById("signup-password").value;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  const message = document.getElementById("auth-message");

  if (error) {
    message.textContent = error.message;
  } else {
    message.textContent = "Account created! Check your email for confirmation.";
  }
});
const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  const message = document.getElementById("auth-message");

  if (error) {
    message.textContent = error.message;
  } else {
    message.textContent = "Login successful!";
    window.location.href = "index.html";
  }
});
