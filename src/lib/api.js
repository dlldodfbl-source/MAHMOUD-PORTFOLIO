export const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "https://localhost:7122" : "")).replace(/\/$/, "");
const SESSION_KEY = "portfolio-admin-session";
export function tokenExpiry(token) {
  try { return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000 || 0; } catch { return 0; }
}
export function readSession() {
  try { const session = JSON.parse(sessionStorage.getItem(SESSION_KEY)); return session && tokenExpiry(session.token) > Date.now() ? session : null; } catch { return null; }
}
export function storeSession(session) {
  if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else sessionStorage.removeItem(SESSION_KEY);
}
export async function api(path, { token, ...options } = {}) {
  let response;
  try { response = await fetch(API_BASE + path, { ...options, headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: "Bearer " + token } : {}) } }); }
  catch { throw new Error("Unable to reach the server. Check your connection before trying again."); }
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message = response.status === 429 ? "Too many attempts. Please wait a few minutes before trying again."
      : response.status === 401 ? (token ? "Your session has expired. Please sign in again." : "Unable to sign in. Check your credentials.")
      : response.status === 403 ? "You do not have permission to access this workspace."
      : Object.values(body?.errors || {}).flat().join(" ") || (response.status === 404 ? "This request no longer exists." : "The server could not complete the request. Please try again.");
    const error = new Error(message); error.status = response.status; throw error;
  }
  return body;
}
