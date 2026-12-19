// Only return to known project routes after sign-in.
export function projectTarget(value) {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  try {
    const url = new URL(value, location.origin);
    if (url.origin !== location.origin || !/^\/(projects|project\/[^/]+)\/?$/i.test(url.pathname)) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

export function projectLoginUrl() {
  return "/welcome?next=" + encodeURIComponent(location.pathname + location.search + location.hash);
}
