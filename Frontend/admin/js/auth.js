import { API_BASE_URL } from "./config.js";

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
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("admin_csrf_token="));

  return cookie ? decodeURIComponent(cookie.split("=")[1]) : null;
}

export async function logout() {
  const csrfToken = getCsrfToken();

  const response = await fetch(`${API_BASE_URL}/admin/auth/logout`, {
    method: "POST",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.detail || "Logout failed");
  }

  return response.json();
}
