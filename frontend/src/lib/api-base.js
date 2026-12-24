const DEFAULT_REMOTE_API = "https://myblogbackend-njns.onrender.com";

/**
 * Resolve the backend API origin cleanly across environments:
 * - Build-time override via VITE_API_BASE when configured
 * - Same-origin ("") on localhost / 127.0.0.1 (Vite proxy) and *.onrender.com
 * - Remote Render backend on external static domains (e.g. Vercel) or Node unit tests
 */
export function getApiBase() {
  const configured =
    typeof import.meta !== "undefined" &&
    import.meta.env &&
    typeof import.meta.env.VITE_API_BASE === "string"
      ? import.meta.env.VITE_API_BASE.trim().replace(/\/+$/, "")
      : "";
  if (configured) return configured;

  if (typeof location !== "undefined" && typeof location.hostname === "string") {
    const host = location.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".onrender.com")) {
      return "";
    }
  }
  return DEFAULT_REMOTE_API;
}

export function apiUrl(path) {
  return getApiBase() + path;
}
