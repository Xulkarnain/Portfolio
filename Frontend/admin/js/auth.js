
import { API_BASE_URL } from "./config.js";

const CSRF_STORAGE_KEY = "admin_csrf_token";

export async function login(email, password) {
  const response = await fetch(`${API_BASE_URL}/admin/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Login failed");
  }

  if (!data.csrf_token) {
    throw new Error("Login succeeded but CSRF token was not received.");
  }

  // Store the token for subsequent admin requests.
  sessionStorage.setItem(CSRF_STORAGE_KEY, data.csrf_token);

  return data;
}

export async function getCurrentAdmin() {
  const response = await fetch(`${API_BASE_URL}/admin/auth/me`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export function getCsrfToken() {
  return sessionStorage.getItem(CSRF_STORAGE_KEY);
}

export async function logout() {
  const csrfToken = getCsrfToken();

  if (!csrfToken) {
    throw new Error("CSRF token missing. Please sign in again.");
  }

  const response = await fetch(`${API_BASE_URL}/admin/auth/logout`, {
    method: "POST",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Logout failed");
  }

  // Clear the token only after successful logout.
  sessionStorage.removeItem(CSRF_STORAGE_KEY);

  return data;
}
