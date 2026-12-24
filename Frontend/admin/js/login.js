import { login, getCurrentAdmin } from "./auth.js";

const form = document.getElementById("login-form");
const errorMessage = document.getElementById("error-message");
const loginButton = document.getElementById("login-button");

async function checkExistingSession() {
  const admin = await getCurrentAdmin();

  if (admin) {
    window.location.replace("./index.html");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  errorMessage.textContent = "";
  loginButton.disabled = true;
  loginButton.querySelector("span").textContent = "Signing in...";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    await login(email, password);
    window.location.replace("./index.html");
  } catch (error) {
    errorMessage.textContent = error.message;
  } finally {
    loginButton.disabled = false;
    loginButton.querySelector("span").textContent = "Sign in";
  }
});

checkExistingSession().catch(console.error);
