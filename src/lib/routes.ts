/** Paths (without the locale prefix) that signed-out visitors may open. */
export const PUBLIC_AUTH_PATHS = ["/login", "/signup", "/forgot-password"] as const;

/** Reachable both signed in and signed out (the recovery link signs you in). */
export const NEUTRAL_PATHS = ["/reset-password"] as const;

export const HOME_PATH = "/dashboard";
export const LOGIN_PATH = "/login";
export const ONBOARDING_PATH = "/onboarding";

function matches(path: string, list: readonly string[]) {
  return list.some((p) => path === p || path.startsWith(`${p}/`));
}

export function isPublicAuthPath(path: string) {
  return matches(path, PUBLIC_AUTH_PATHS);
}

export function isNeutralPath(path: string) {
  return matches(path, NEUTRAL_PATHS);
}

/** Only allow same-site relative redirects, to prevent open redirects. */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return null;
  }
  return next;
}
