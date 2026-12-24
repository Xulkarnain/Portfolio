import { getCurrentAdmin, logout } from "./js/auth.js";
import { loadDashboard } from "./js/dashboard.js";

const adminEmail = document.getElementById("admin-email");
const logoutButton = document.getElementById("logout-button");

async function initializeAdmin() {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      window.location.replace("./login.html");
      return;
    }

    adminEmail.textContent = admin.email;

    await loadDashboard();
  } catch (error) {
    console.error("Admin initialization failed:", error);
    window.location.replace("./login.html");
  }
}

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await logout();
    window.location.replace("./login.html");
  } catch (error) {
    console.error("Logout failed:", error);
    alert(error.message);
    logoutButton.disabled = false;
  }
});

initializeAdmin();
